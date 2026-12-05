// La progression entre les runs : le score d'une run, l'expérience et le niveau de chaque classe (1 à 10).
// Référence : docs/CONCEPT.md (§9.1, §15.2 et §15.3)
import { MAX_DIFFICULTY } from './difficulty';
import { ITEMS } from './items';
import { MAX_WIPES } from './run';
import type { RunState } from './types';
import { CATCHUP, levelFromXp, type LevelInfo } from './xp';

export { MAX_LEVEL, XP_PER_LEVEL, levelFromXp, type LevelInfo } from './xp';

export interface ClassProgress {
  xp: number;
  /** Expéditions gagnées avec cette classe (comptées depuis l'ajout de ce champ). */
  wins?: number;
  /** Le légendaire déjà forgé avec cette classe (id de l'objet), s'il y en a un. */
  legendary?: string;
}

/** La partie du profil qui concerne la progression. */
export interface ProgressProfile {
  classes: Record<string, ClassProgress>;
  stats: { runs: number; wins: number };
  /** Le plus haut niveau de difficulté débloqué, par classe (0 au départ). */
  difficulty?: Record<string, number>;
}

/** Le légendaire forgé de la classe, gardé au râtelier de la guilde (null s'il n'a jamais été forgé). */
export function rackLegendary(profile: ProgressProfile, classId: string): string | null {
  const id = profile.classes[classId]?.legendary;
  return id && ITEMS[id] ? id : null;
}

export function classLevel(profile: ProgressProfile, classId: string): LevelInfo {
  return levelFromXp(profile.classes[classId]?.xp ?? 0);
}

/** Le meilleur niveau atteint par une autre classe (pour le rattrapage). */
export function bestOtherLevel(profile: ProgressProfile, classId: string): number {
  return Math.max(1, ...Object.keys(profile.classes).filter((id) => id !== classId).map((id) => classLevel(profile, id).level));
}

export interface ScoreLine {
  label: string;
  points: number;
}

export interface RunSummary {
  victory: boolean;
  lines: ScoreLine[];
  score: number;
  xp: number;
  /** Rattrapage : expérience ×2. */
  catchup: boolean;
  levelBefore: number;
  levelAfter: number;
  /** Niveau de difficulté débloqué par cette victoire (null sinon). */
  newDifficulty: number | null;
  /** Niveau atteint après la run, pour la barre d'expérience. */
  into: number;
  needed: number;
  /** Hauts faits gagnés pendant l'expédition et à sa fin (ids), records battus (textes). */
  hf?: string[];
  records?: string[];
  /** Tenues gagnées par la classe pendant l'expédition (ids). */
  tenues?: string[];
  /** Maîtrise (au niveau 10) : le rang avant l'expédition, puis le rang et la barre après. */
  mastery?: { before: number; rank: number; into: number; needed: number };
}

/** Le bonus de score par niveau de difficulté. */
export const DIFFICULTY_SCORE = 0.1;

export function scoreRun(run: RunState): ScoreLine[] {
  const victory = run.screen === 'victory' && !run.retreated;
  // Les seigneurs vaincus : ceux des chapitres finis (en rentrant à la guilde, celui du chapitre en cours aussi).
  const lords = victory || run.retreated ? (run.act ?? 1) : (run.act ?? 1) - 1;
  const wipes = (run.maxWipes ?? MAX_WIPES) - run.wipesLeft;
  const floors = (run.floorsDone ?? 0) + run.path.length;
  const lines: ScoreLine[] = [
    { label: `Étapes franchies (${floors})`, points: floors * 10 },
    { label: `Combats gagnés (${run.stats.combats})`, points: run.stats.combats * 5 },
    { label: `Gardiens vaincus (${run.stats.elites})`, points: run.stats.elites * 25 },
  ];
  if (lords >= 1) lines.push({ label: 'Vulkhar vaincu', points: 100 });
  if (lords >= 2) lines.push({ label: 'Vhaeryx vaincu', points: 150 });
  if (lords >= 3) lines.push({ label: 'Yzhar vaincu', points: 200 });
  if (run.sourcesQuest === 'done') lines.push({ label: 'Quête : les Gardiens des Sources', points: 20 });
  if (victory && wipes === 0) lines.push({ label: 'Aucune chute', points: 30 });
  if (wipes > 0) lines.push({ label: `Chutes (${wipes})`, points: -15 * wipes });
  return lines.filter((l) => l.points !== 0);
}

/**
 * Fin de run : calcule le score, donne l'expérience à la classe, met à jour les statistiques.
 * À n'appeler qu'une fois par run (voir run.summary).
 */
export function awardRun(profile: ProgressProfile, run: RunState, classId = 'guerrier'): RunSummary {
  const lines = scoreRun(run);
  // Difficulté : +10 % de score par niveau (+100 % en difficulté 10, décembre 2026).
  const base = lines.reduce((a, l) => a + l.points, 0);
  if ((run.difficulty ?? 0) > 0 && base > 0) lines.push({ label: `Difficulté ${run.difficulty} (+${Math.round(run.difficulty * DIFFICULTY_SCORE * 100)} %)`, points: Math.round(base * DIFFICULTY_SCORE * run.difficulty) });
  const score = Math.max(10, lines.reduce((a, l) => a + l.points, 0));
  const before = classLevel(profile, classId);
  const catchup = before.level < bestOtherLevel(profile, classId);
  const xp = catchup ? Math.round(score * CATCHUP) : score;
  const entry = (profile.classes[classId] ??= { xp: 0 });
  entry.xp += xp;
  const after = classLevel(profile, classId);
  const victory = run.screen === 'victory' && !run.retreated;
  profile.stats.runs += 1;
  if (victory) profile.stats.wins += 1;
  if (victory) entry.wins = (entry.wins ?? 0) + 1;
  // Le légendaire forgé pendant l'expédition (pas celui emporté depuis le coffre).
  const weapon = run.equipment.arme;
  if (weapon && weapon !== run.heirloom && ITEMS[weapon]?.rarity === 'legendaire') entry.legendary = weapon;
  // Gagner au niveau de difficulté le plus haut débloque le suivant.
  let newDifficulty: number | null = null;
  const unlocked = (profile.difficulty ??= {})[classId] ?? 0;
  if (victory && (run.difficulty ?? 0) >= unlocked && unlocked < MAX_DIFFICULTY) {
    newDifficulty = (run.difficulty ?? 0) + 1;
    profile.difficulty[classId] = newDifficulty;
  }
  return {
    victory, lines, score, xp, catchup,
    levelBefore: before.level, levelAfter: after.level, into: after.into, needed: after.needed, newDifficulty,
  };
}
