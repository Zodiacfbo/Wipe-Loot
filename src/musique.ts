// Le lecteur de musique : une boucle à la fois, en fondu, chargée seulement quand on en a besoin (environ 1 Mo).
// La sortie audio et le volume sont dans son.ts.
import { airCourt, choixMusique, DU_DEBUT, DUREES, instant, type Choix, type Instant, type Piste } from './musique_choix';
import { audio, muetMusique, quandSon } from './son';
import type { RunState } from './engine/types';

const MARGE = 0.1; // le fichier commence et finit par 0,1 s de la boucle, pour un raccord sans blanc
const FONDU = 1;

interface Voix { piste: Piste; gain: GainNode; sources: AudioBufferSourceNode[]; debut: number; fort: GainNode | null; calme: GainNode }

/** La sortie de son.ts, connue au premier toucher. */
let ctx: AudioContext | null = null;
let sortie: GainNode | null = null;
/** « Danger » : la musique devient sourde et un cœur bat. « Folie » : la vitesse ondule, la musique tangue. */
let sourdine: BiquadFilterNode | null = null;
let tangage: GainNode | null = null;
let coeur: ReturnType<typeof setInterval> | null = null;
let voix: Voix | null = null;
let voulu: Choix | null = null;
let avant: Instant | null = null;
let air: AudioBufferSourceNode | null = null;
let chargement: Piste | null = null;
/** Où chaque morceau s'est arrêté : il reprend de là. */
const reprise = new Map<Piste, number>();
/** Ce qui attend la fin de l'air court (le son « niveau gagné »). */
let apres: (() => void)[] = [];
/** Les derniers morceaux décodés (un morceau décodé prend environ 35 Mo de mémoire : on en garde peu). */
const memoire = new Map<string, AudioBuffer>();

async function charger(nom: string): Promise<AudioBuffer | null> {
  const deja = memoire.get(nom);
  if (deja) { memoire.delete(nom); memoire.set(nom, deja); return deja; }
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}musique/${nom}.mp3`);
    if (!res.ok || !ctx) return null;
    const buf = await ctx.decodeAudioData(await res.arrayBuffer());
    memoire.set(nom, buf);
    while (memoire.size > 3) memoire.delete(memoire.keys().next().value!);
    return buf;
  } catch {
    return null; // hors connexion : pas de musique, le jeu continue
  }
}

function boucle(buf: AudioBuffer, piste: Piste, quand: number, position: number, vers: AudioNode): AudioBufferSourceNode {
  const s = ctx!.createBufferSource();
  s.buffer = buf;
  s.loop = true;
  s.loopStart = MARGE;
  s.loopEnd = MARGE + DUREES[piste];
  tangage?.connect(s.playbackRate);
  s.connect(vers);
  s.start(quand, MARGE + position);
  return s;
}

const position = (v: Voix): number => Math.max(0, ctx!.currentTime - v.debut) % DUREES[v.piste];

function eteindre(v: Voix, duree = FONDU): void {
  reprise.set(v.piste, position(v));
  v.gain.gain.setTargetAtTime(0, ctx!.currentTime, duree / 4);
  for (const s of v.sources) s.stop(ctx!.currentTime + duree * 1.5);
}

/** Deux coups sourds, comme un cœur. */
function battre(): void {
  if (!ctx || !sortie || ctx.state !== 'running' || muetMusique() || air) return;
  for (const [d, force] of [[0, 0.55], [0.24, 0.36]]) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + 0.03 + d;
    o.type = 'triangle';
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(48, t + 0.12);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(force, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    o.connect(g).connect(sortie);
    o.start(t);
    o.stop(t + 0.22);
  }
}

function reglerEffets(): void {
  if (!ctx || !sourdine || !tangage) return;
  const danger = !!voulu?.danger;
  sourdine.frequency.setTargetAtTime(danger ? 520 : 20000, ctx.currentTime, danger ? 0.25 : 0.12);
  tangage.gain.setTargetAtTime(0.022 * (voulu?.folie ?? 0), ctx.currentTime, 0.4);
  if (danger && !coeur) coeur = setInterval(battre, 1050);
  if (!danger && coeur) { clearInterval(coeur); coeur = null; }
}

function reglerFort(v: Voix, fort: boolean): void {
  if (!v.fort) return;
  v.fort.gain.setTargetAtTime(fort ? 1 : 0, ctx!.currentTime, 0.4);
  v.calme.gain.setTargetAtTime(fort ? 0 : 1, ctx!.currentTime, 0.4);
}

/** Met en route le morceau voulu, s'il ne joue pas déjà. */
async function accorder(): Promise<void> {
  if (!ctx || !sortie || !voulu || muetMusique() || ctx.state !== 'running' || air) return;
  const { piste } = voulu;
  if (voix?.piste === piste) { reglerFort(voix, voulu.fort); return; }
  if (chargement === piste) return;
  chargement = piste;
  const buf = await charger(piste);
  if (chargement === piste) chargement = null;
  // Pendant le chargement, l'écran a pu changer ou le son être coupé.
  if (!buf || !voulu || voulu.piste !== piste || muetMusique() || air || (voix as Voix | null)?.piste === piste) return;
  if (voix) eteindre(voix);
  const t = ctx.currentTime + 0.05;
  const depuis = DU_DEBUT.includes(piste) ? 0 : reprise.get(piste) ?? 0;
  const gain = ctx.createGain();
  const calme = ctx.createGain();
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(1, t + FONDU);
  calme.connect(gain).connect(sourdine ?? sortie);
  const v: Voix = { piste, gain, calme, fort: null, debut: t - depuis, sources: [boucle(buf, piste, t, depuis, calme)] };
  voix = v;
  // La couche forte (combat d'un chapitre, phase d'un seigneur) tourne en même temps, silencieuse : le passage se fait sans coupure.
  const forte = `${piste}_fort`;
  if (forte in DUREES) {
    const b2 = await charger(forte);
    if (!b2 || voix !== v) return;
    const t2 = ctx.currentTime + 0.05;
    v.fort = ctx.createGain();
    v.fort.gain.value = 0;
    v.fort.connect(gain);
    v.sources.push(boucle(b2, piste, t2, (t2 - v.debut) % DUREES[piste], v.fort));
    reglerFort(v, !!voulu?.fort);
  }
}

function suite(): void {
  const f = apres;
  apres = [];
  f.forEach((g) => g());
}
/** Un air court est en train de jouer. */
export const airEnCours = (): boolean => !!air;
/** Fait quelque chose après l'air court, ou tout de suite s'il n'y en a pas. */
export function apresAir(f: () => void): void { if (air) apres.push(f); else f(); }

/** Un air court : la musique se tait, l'air joue une fois, puis la musique de l'écran arrive. */
async function jouerAir(piste: Piste): Promise<void> {
  if (!ctx || !sortie || muetMusique() || ctx.state !== 'running') return;
  if (voix) { eteindre(voix, 0.4); voix = null; }
  if (piste !== 'air_legende') reprise.clear(); // un seigneur vaincu ou la fin de l'expédition : la suite repart du début
  const s = ctx.createBufferSource();
  air = s;
  const buf = await charger(piste);
  if (air !== s) return;
  if (!buf || muetMusique()) { air = null; suite(); void accorder(); return; }
  s.buffer = buf;
  s.connect(sortie);
  s.onended = () => { if (air === s) air = null; suite(); void accorder(); };
  s.start(0, MARGE);
}

/** Appelée à chaque affichage : choisit la musique de l'écran. */
export function suivreMusique(run: RunState | null | undefined): void {
  voulu = choixMusique(run);
  const maintenant = instant(run);
  const court = airCourt(avant, maintenant);
  avant = maintenant;
  reglerEffets();
  if (court) void jouerAir(court);
  else void accorder();
}

/** La sortie est prête, ou un réglage a changé. */
function brancher(): void {
  if (!audio) return;
  if (!ctx) {
    ctx = audio.ctx;
    sortie = audio.musique;
    sourdine = ctx.createBiquadFilter();
    sourdine.type = 'lowpass';
    sourdine.frequency.value = 20000;
    sourdine.connect(sortie);
    const lent = ctx.createOscillator();
    lent.frequency.value = 0.27;
    tangage = ctx.createGain();
    tangage.gain.value = 0;
    lent.connect(tangage);
    lent.start();
    reglerEffets();
  }
  // Musique à zéro mais effets audibles : elle s'arrête vraiment.
  if (muetMusique() && voix) { eteindre(voix, 0.3); voix = null; }
  void accorder();
}

export function initMusique(): void { quandSon(brancher); }

/** Pour les tests dans le navigateur : ce qui joue vraiment. */
export function etatMusique(): { etat: string; piste: string | null; fort: number; volume: number; air: boolean; position: number; danger: boolean; folie: number } {
  return { etat: ctx?.state ?? 'aucun', piste: voix?.piste ?? null, fort: voix?.fort?.gain.value ?? 0, volume: sortie?.gain.value ?? 0, air: !!air, position: voix ? position(voix) : 0, danger: (sourdine?.frequency.value ?? 20000) < 700, folie: tangage?.gain.value ?? 0 };
}
