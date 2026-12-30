// Le lecteur de musique : une boucle à la fois, en fondu, chargée seulement quand on en a besoin (environ 1 Mo).
// Les navigateurs n'autorisent le son qu'après un premier toucher : tout démarre à ce moment-là.
import { airCourt, choixMusique, DU_DEBUT, DUREES, instant, type Choix, type Instant, type Piste } from './musique_choix';
import type { RunState } from './engine/types';

const CLE = 'wipe-and-loot:son';
const MARGE = 0.1; // le fichier commence et finit par 0,1 s de la boucle, pour un raccord sans blanc
const FONDU = 1;
const DEFAUT = 60;

/** Le réglage est propre à l'appareil (téléphone et PC n'ont pas le même volume). */
export const son = { volume: DEFAUT, coupe: false };
try {
  const s = JSON.parse(localStorage.getItem(CLE) ?? 'null') as Partial<typeof son> | null;
  if (typeof s?.volume === 'number') son.volume = Math.min(100, Math.max(0, s.volume));
  if (typeof s?.coupe === 'boolean') son.coupe = s.coupe;
} catch { /* stockage indisponible : réglages par défaut */ }

interface Voix { piste: Piste; gain: GainNode; sources: AudioBufferSourceNode[]; debut: number; fort: GainNode | null; calme: GainNode }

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
/** Les derniers morceaux décodés (un morceau décodé prend environ 35 Mo de mémoire : on en garde peu). */
const memoire = new Map<string, AudioBuffer>();

export const muet = (): boolean => son.coupe || son.volume === 0;
const niveau = (): number => (muet() ? 0 : (son.volume / 100) ** 1.5);

function garder(): void {
  try { localStorage.setItem(CLE, JSON.stringify(son)); } catch { /* rien */ }
}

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
  if (!ctx || !sortie || ctx.state !== 'running' || muet() || air) return;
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
  if (!ctx || !sortie || !voulu || muet() || ctx.state !== 'running' || air) return;
  const { piste } = voulu;
  if (voix?.piste === piste) { reglerFort(voix, voulu.fort); return; }
  if (chargement === piste) return;
  chargement = piste;
  const buf = await charger(piste);
  if (chargement === piste) chargement = null;
  // Pendant le chargement, l'écran a pu changer ou le son être coupé.
  if (!buf || !voulu || voulu.piste !== piste || muet() || air || (voix as Voix | null)?.piste === piste) return;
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

/** Un air court : la musique se tait, l'air joue une fois, puis la musique de l'écran arrive. */
async function jouerAir(piste: Piste): Promise<void> {
  if (!ctx || !sortie || muet() || ctx.state !== 'running') return;
  if (voix) { eteindre(voix, 0.4); voix = null; }
  if (piste !== 'air_legende') reprise.clear(); // un seigneur vaincu ou la fin de l'expédition : la suite repart du début
  const s = ctx.createBufferSource();
  air = s;
  const buf = await charger(piste);
  if (air !== s) return;
  if (!buf || muet()) { air = null; void accorder(); return; }
  s.buffer = buf;
  s.connect(sortie);
  s.onended = () => { if (air === s) air = null; void accorder(); };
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

/** Le volume suit le réglage ; coupée ou en arrière-plan, la musique s'arrête vraiment (batterie, données). */
function appliquer(): void {
  if (!ctx || !sortie) return;
  sortie.gain.setTargetAtTime(niveau(), ctx.currentTime, 0.05);
  if (muet() || document.visibilityState === 'hidden') void ctx.suspend().catch(() => {});
  else void ctx.resume().then(accorder).catch(() => {});
}

export function basculerSon(): void {
  // Volume à zéro : le bouton rend le son au volume de départ.
  if (muet()) { son.coupe = false; if (son.volume === 0) son.volume = DEFAUT; } else son.coupe = true;
  garder();
  reveiller();
  appliquer();
}

export function reglerVolume(v: number): void {
  son.volume = Math.min(100, Math.max(0, Math.round(v)));
  son.coupe = false;
  garder();
  reveiller();
  appliquer();
}

/** Au premier toucher : crée la sortie audio. Rien n'est créé tant que le son est coupé. */
function reveiller(): void {
  if (muet()) return;
  if (!ctx) {
    if (typeof AudioContext === 'undefined') return;
    // iPhone : respecter le bouton silencieux et ne pas couper la musique d'une autre application.
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'ambient';
    ctx = new AudioContext();
    sortie = ctx.createGain();
    sortie.gain.value = niveau();
    sortie.connect(ctx.destination);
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
    ctx.onstatechange = () => { if (ctx?.state === 'running') void accorder(); };
  }
  if (ctx.state !== 'running' && document.visibilityState !== 'hidden') void ctx.resume().catch(() => {});
}

export function initMusique(): void {
  for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(ev, reveiller, { capture: true, passive: true });
  document.addEventListener('visibilitychange', appliquer);
}

/** Pour les tests dans le navigateur : ce qui joue vraiment. */
export function etatMusique(): { etat: string; piste: string | null; fort: number; volume: number; air: boolean; position: number; danger: boolean; folie: number } {
  return { etat: ctx?.state ?? 'aucun', piste: voix?.piste ?? null, fort: voix?.fort?.gain.value ?? 0, volume: sortie?.gain.value ?? 0, air: !!air, position: voix ? position(voix) : 0, danger: (sourdine?.frequency.value ?? 20000) < 700, folie: tangage?.gain.value ?? 0 };
}
