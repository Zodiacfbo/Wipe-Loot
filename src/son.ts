// La sortie audio, commune à la musique (musique.ts) et aux effets (effets.ts), et les réglages du joueur.
// Les navigateurs n'autorisent le son qu'après un premier toucher : tout démarre à ce moment-là.
//   musique → son volume → « creux » (elle baisse un instant sur les moments forts) → limiteur → haut-parleur
//   effets  → leur volume ────────────────────────────────────────────────────────→ limiteur

const CLE = 'wipe-and-loot:son';
const DEFAUT = 60;

/** Les réglages sont propres à l'appareil (téléphone et PC n'ont pas le même volume). `volume` : la musique ; `coupe` : tout le son. */
export const son = { volume: DEFAUT, effets: DEFAUT, coupe: false };
try {
  const s = JSON.parse(localStorage.getItem(CLE) ?? 'null') as Partial<typeof son> | null;
  for (const k of ['volume', 'effets'] as const) if (typeof s?.[k] === 'number') son[k] = Math.min(100, Math.max(0, s[k]!));
  if (typeof s?.coupe === 'boolean') son.coupe = s.coupe;
} catch { /* stockage indisponible : réglages par défaut */ }

export interface Audio { ctx: AudioContext; musique: GainNode; creux: GainNode; effets: GainNode }
export let audio: Audio | null = null;

export const muetMusique = (): boolean => son.coupe || son.volume === 0;
export const muetEffets = (): boolean => son.coupe || son.effets === 0;
/** Plus rien ne s'entend : la sortie est mise en pause (batterie, données). */
export const muet = (): boolean => muetMusique() && muetEffets();
const courbe = (v: number): number => (v / 100) ** 1.5;

/** Appelées dès que la sortie marche, puis à chaque changement de réglage. */
const suivis: (() => void)[] = [];
export function quandSon(f: () => void): void { suivis.push(f); }

function appliquer(): void {
  if (!audio) return;
  const { ctx } = audio;
  audio.musique.gain.setTargetAtTime(muetMusique() ? 0 : courbe(son.volume), ctx.currentTime, 0.05);
  audio.effets.gain.setTargetAtTime(muetEffets() ? 0 : courbe(son.effets), ctx.currentTime, 0.05);
  if (muet() || document.visibilityState === 'hidden') { void ctx.suspend().catch(() => {}); return; }
  void ctx.resume().catch(() => {});
  if (ctx.state === 'running') suivis.forEach((f) => f());
}

function change(): void {
  try { localStorage.setItem(CLE, JSON.stringify(son)); } catch { /* rien */ }
  reveiller();
  appliquer();
}

/** Le bouton 🔊 : coupe ou remet tout le son. Si les deux volumes sont à zéro, il les rend au volume de départ. */
export function basculerSon(): void {
  if (muet()) { son.coupe = false; if (son.volume === 0 && son.effets === 0) son.volume = son.effets = DEFAUT; } else son.coupe = true;
  change();
}

export function reglerVolume(quoi: 'volume' | 'effets', v: number): void {
  son[quoi] = Math.min(100, Math.max(0, Math.round(v)));
  son.coupe = false;
  change();
}

/** La musique baisse un instant, pour laisser passer un son important. */
export function baisserMusique(niveau: number, duree: number): void {
  if (!audio) return;
  const g = audio.creux.gain, t = audio.ctx.currentTime;
  g.cancelScheduledValues(t);
  g.setTargetAtTime(niveau, t, 0.025);
  g.setTargetAtTime(1, t + duree, 0.22);
}

/** Au premier toucher : crée la sortie audio. Rien n'est créé tant que le son est coupé. */
function reveiller(): void {
  if (muet()) return;
  if (!audio) {
    if (typeof AudioContext === 'undefined') return;
    // iPhone : respecter le bouton silencieux et ne pas couper la musique d'une autre application.
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'ambient';
    const ctx = new AudioContext();
    const musique = ctx.createGain(), creux = ctx.createGain(), effets = ctx.createGain(), limiteur = ctx.createDynamicsCompressor();
    musique.gain.value = muetMusique() ? 0 : courbe(son.volume);
    effets.gain.value = muetEffets() ? 0 : courbe(son.effets);
    limiteur.threshold.value = -4;
    limiteur.knee.value = 2;
    limiteur.ratio.value = 20;
    limiteur.attack.value = 0.002;
    limiteur.release.value = 0.12;
    musique.connect(creux).connect(limiteur).connect(ctx.destination);
    effets.connect(limiteur);
    audio = { ctx, musique, creux, effets };
    ctx.onstatechange = () => { if (ctx.state === 'running') suivis.forEach((f) => f()); };
  }
  if (audio.ctx.state !== 'running' && document.visibilityState !== 'hidden') void audio.ctx.resume().catch(() => {});
}

export function initSon(): void {
  for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(ev, reveiller, { capture: true, passive: true });
  document.addEventListener('visibilitychange', appliquer);
}
