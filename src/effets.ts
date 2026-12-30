// Le lecteur des effets sonores : un seul petit fichier (420 Ko), chargé au premier toucher.
import { CREUX, etat, sonsChangement, SONS, type Bruit, type Etat, type Son } from './effets_choix';
import { airEnCours, apresAir } from './musique';
import { audio, baisserMusique, muetEffets, quandSon } from './son';
import type { RunState } from './engine/types';

/** Deux fois le même son plus rapprochés que ça n'en font qu'un (attaque de zone, cartes piochées). */
const ECART = 0.07;
/** Au-delà, un son de plus ne ferait que du brouillard. */
const ENSEMBLE = 7;

let fichier: AudioBuffer | null = null;
let demande = false;
let enCours = 0;
const dernier = new Map<Son, number>();
const journal: string[] = [];

async function charger(): Promise<void> {
  if (demande || muetEffets() || !audio) return;
  demande = true;
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}sons/effets.mp3`);
    if (!res.ok) throw new Error(String(res.status));
    fichier = await audio.ctx.decodeAudioData(await res.arrayBuffer());
  } catch {
    demande = false; // hors connexion : pas d'effets, on réessaiera
  }
}

/** Joue un son. `dans` : dans combien de secondes. */
export function jouer(son: Son, { force = 1, hauteur = 1, dans = 0 }: { force?: number; hauteur?: number; dans?: number } = {}): void {
  if (!audio || !fichier || muetEffets() || audio.ctx.state !== 'running' || enCours >= ENSEMBLE) return;
  const { ctx } = audio, t = ctx.currentTime + dans;
  if (Math.abs(t - (dernier.get(son) ?? -1)) < ECART) return;
  dernier.set(son, t);
  const [debut, duree] = SONS[son];
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = fichier;
  // Jamais deux fois exactement le même : un peu plus haut ou plus bas, un peu plus fort ou moins fort.
  const mobile = /^(carte|pioche|coup|gros_coup|lame|bloque|recu|poison|mort)$/.test(son);
  const vitesse = hauteur * (mobile ? 0.95 + Math.random() * 0.1 : 1);
  s.playbackRate.value = vitesse;
  g.gain.value = force * (mobile ? 0.88 + Math.random() * 0.12 : 1);
  s.connect(g).connect(audio.effets);
  enCours++;
  s.onended = () => { enCours--; };
  s.start(t, debut, duree + 0.04);
  const creux = CREUX[son];
  if (creux && force >= 0.6 && dans === 0) baisserMusique(...creux);
  journal.push(son);
  if (journal.length > 60) journal.shift();
}

export function jouerTous(bruits: readonly (Bruit | null)[]): void {
  for (const b of bruits) if (b) jouer(b.son, b);
}

let avant: Etat | null = null;
/** À chaque affichage : l'or, les objets, les potions… qui ont changé depuis le précédent. */
export function suivreEffets(run: RunState | null | undefined): void {
  const maintenant = etat(run);
  const sons = sonsChangement(avant, maintenant);
  avant = maintenant;
  // Pendant un air de victoire, l'air suffit.
  if (!airEnCours()) sons.forEach((s, i) => jouer(s, { dans: i * 0.22 }));
}

/** « Niveau gagné » : après l'air de fin d'expédition, si on regarde encore l'écran. */
export function niveauGagne(encore: () => boolean): void {
  apresAir(() => { if (encore()) jouer('niveau'); });
}

export function initEffets(): void { quandSon(() => void charger()); }

/** Pour les tests dans le navigateur : les derniers sons joués. */
export const etatEffets = (): { pret: boolean; joues: string[] } => ({ pret: !!fichier, joues: [...journal] });
