// Quelle musique jouer, et où (docs/MUSIQUE.md §6). Ce fichier ne joue rien : il choisit, d'après l'écran et le combat.
// Le lecteur est dans musique.ts, les morceaux dans public/musique/, leurs scripts dans tools/musique/.
import { isEnraged } from './engine/combat';
import { LEGENDARY_QUEST } from './engine/quests';
import type { CombatState, EnemyState, RunState } from './engine/types';

/** Les morceaux et la durée exacte de leur boucle, en secondes (chaque fichier a 0,1 s de marge au début et à la fin). */
export const DUREES = {
  air_chute: 7.89474,
  air_legende: 7.77778,
  air_victoire: 6.72413,
  allees: 87.27272,
  aube: 85.33333,
  braises: 75.78948,
  couvoirs: 76.80000,
  dragonne: 73.84615,
  echiquier: 81.70213,
  garde: 73.84615,
  geant: 72.00000,
  givre: 81.70213,
  guilde: 62.60868,
  oeil: 68.57143,
  profondeurs: 68.57143,
  recouseur: 65.45454,
  recouseur_dechaine: 65.45454,
  sables: 80.00000,
  sarvok: 80.00000,
  sarvok_dechaine: 80.00000,
  sonneur: 84.70587,
  sonneur_dechaine: 84.70587,
  valse: 72.00000,
  veillee: 87.27272,
  vhaeryx: 64.28571,
  vhaeryx_dechaine: 64.28571,
  vulkhar: 80.00000,
  vulkhar_dechaine: 80.00000,
  yzhar: 82.28571,
  // Les variantes (tools/musique/variations.py) : à trier plus tard, elles alternent avec les premières versions.
  couvoirs_v: 86.40000,
  sables_v: 80.00000,
  allees_v: 87.27272,
  valse_v: 72.00000,
  givre_v: 81.70213,
  veillee_v: 98.18181,
  echiquier_v: 81.70213,
  aube_v: 74.66667,
} as const;
export type Piste = keyof typeof DUREES;

/** Ce qu'il faut entendre : un morceau et, pour un seigneur, sa version forte. */
export interface Choix { piste: Piste; fort: boolean }

/** Les combats ordinaires : le thème du chapitre et un morceau commun, en alternance, puis leurs variantes. */
const CHAPITRES: Record<number, [Piste, Piste]> = {
  1: ['profondeurs', 'veillee'], 2: ['couvoirs', 'echiquier'], 3: ['sables', 'echiquier'],
  11: ['allees', 'veillee'], 12: ['valse', 'echiquier'], 13: ['givre', 'veillee'],
};

/** Les gardiens : les colosses, les prisonniers, et tous les autres (« garde »). */
export const COLOSSES = ['croc', 'gorlok', 'kragg', 'skarn', 'prismagor', 'ossyrax', 'gharul', 'limon', 'sartaq', 'sentinelle_pont', 'gruthak', 'charnier', 'oeil_necropole'];
export const PRISONNIERS = ['ysolde', 'vaelith', 'morwen'];

/** À partir de quelle phase la version forte se lance (le Sonneur n'a pas de phase : à la moitié de ses PV). */
const SEIGNEURS: Partial<Record<string, number>> = { vulkhar: 2, vhaeryx: 2, sonneur: 2, recouseur: 2, sarvok: 3 };

function seigneurFort(c: CombatState, e: EnemyState): boolean {
  return isEnraged(c) || (e.phase ?? 1) >= SEIGNEURS[e.defId]! || (e.defId === 'sonneur' && e.hp <= e.maxHp / 2);
}

function choixCombat(run: RunState, c: CombatState): Choix {
  const yzhar = c.enemies.find((e) => e.defId === 'yzhar');
  if (yzhar) return { piste: (yzhar.phase ?? 1) >= 2 ? 'oeil' : 'yzhar', fort: false };
  const seigneur = c.enemies.find((e) => SEIGNEURS[e.defId] !== undefined);
  if (seigneur) return { piste: seigneur.defId as Piste, fort: seigneurFort(c, seigneur) };
  if (c.tier === 'elite' || c.tier === 'boss') {
    const a = (ids: string[]) => c.enemies.some((e) => ids.includes(e.defId));
    return { piste: a(PRISONNIERS) ? 'dragonne' : a(COLOSSES) ? 'geant' : 'garde', fort: false };
  }
  const paire = CHAPITRES[run.act ?? 1] ?? CHAPITRES[1];
  const n = combatsFinis(run);
  return { piste: version(paire[n % 2], n % 4 >= 2), fort: false };
}

const combatsFinis = (run: RunState): number => (run.choix ?? []).filter((x) => x.t === 'combat').length;

/** La variante d'un morceau, s'il en a une. */
function version(piste: Piste, variante: boolean): Piste {
  const v = `${piste}_v`;
  return variante && v in DUREES ? (v as Piste) : piste;
}

/** Le nom affiché dans le Menu de la version de test, pour faire le tri en jouant. */
export function nomPiste(piste: string): string {
  const noms: Record<string, string> = {
    guilde: 'La guilde', aube: 'Aube grise', braises: 'Braises', profondeurs: 'Profondeurs', couvoirs: 'Les Couvoirs', sables: "Sables d'Irem",
    allees: 'Les Allées du glas', valse: 'Valse des cendres', givre: 'Givre', veillee: 'Veillée', echiquier: 'Échiquier', geant: 'Pas de géant',
    garde: 'La Garde', dragonne: 'La Dragonne enchaînée', vulkhar: 'Vulkhar', vhaeryx: 'Vhaeryx', yzhar: "Yzhar, l'Œil", oeil: 'Yzhar, le Corps',
    sonneur: 'Le Sonneur de glas', recouseur: 'Le Recouseur', sarvok: 'Sarvok',
  };
  const base = piste.replace(/_v$/, '');
  return `${noms[base] ?? base}${piste.endsWith('_v') ? ' (variante)' : `${piste}_v` in DUREES ? ' (première version)' : ''}`;
}

/** La musique de l'écran affiché (pas d'expédition ouverte : le hall et l'accueil). */
export function choixMusique(run: RunState | null | undefined): Choix {
  if (!run) return { piste: 'guilde', fort: false };
  if (run.screen === 'combat' && run.combat) return choixCombat(run, run.combat);
  if (run.screen === 'campfire') return { piste: 'braises', fort: false };
  if (run.screen === 'victory' || run.screen === 'gameover') return { piste: 'guilde', fort: false };
  return { piste: version('aube', combatsFinis(run) % 2 === 1), fort: false };
}

/** Ce qu'on retient d'un affichage à l'autre, pour reconnaître les grands moments. */
export interface Instant { seed: number; screen: string; seigneur: boolean; forge: boolean }

export function instant(run: RunState | null | undefined): Instant | null {
  if (!run) return null;
  const quete = LEGENDARY_QUEST[run.classId];
  return { seed: run.seed, screen: run.screen, seigneur: run.screen === 'combat' && run.combat?.tier === 'boss', forge: !!quete && run[quete] === 'forged' };
}

/** L'air court à jouer entre deux affichages : seigneur vaincu, fin de l'expédition, légendaire forgé. */
export function airCourt(avant: Instant | null, apres: Instant | null): Piste | null {
  if (!avant || !apres || avant.seed !== apres.seed) return null;
  if (!avant.forge && apres.forge) return 'air_legende';
  if (avant.screen !== 'gameover' && apres.screen === 'gameover') return 'air_chute';
  if (avant.seigneur && (apres.screen === 'reward' || apres.screen === 'victory')) return 'air_victoire';
  return null;
}
