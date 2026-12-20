// La progression entre les runs : le score d'une run, l'expérience et le niveau de chaque classe (1 à 10).
// Référence : docs/CONCEPT.md (§9.1, §15.2 et §15.3)
import { chapterIndex, EXPEDITIONS, expeditionOf } from './acts';
import { MAX_DIFFICULTY } from './difficulty';
import { ENEMIES } from './enemies';
import { ITEMS } from './items';
import { fallsOf } from './run';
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
  /** La Nécropole céleste : sa propre échelle de difficulté, par classe (décembre 2026). */
  difficultyNecro?: Record<string, number>;
}

/** La Nécropole céleste s'ouvre après une première victoire contre Yzhar, avec n'importe quelle classe. */
export function necropoleOpen(profile: { stats: { wins: number }; classes: Record<string, ClassProgress>; kills?: Record<string, number> }): boolean {
  return (profile.kills?.yzhar ?? 0) > 0 || profile.stats.wins > 0 || Object.values(profile.classes).some((c) => (c.wins ?? 0) > 0);
}

/** Le niveau de difficulté débloqué d'une classe dans une expédition. */
export function unlockedDifficulty(profile: ProgressProfile, classId: string, exp?: string): number {
  return ((exp === 'necropole' ? profile.difficultyNecro : profile.difficulty) ?? {})[classId] ?? 0;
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
/** Le bonus de score par Flamme gardée. */
export const FLAME_SCORE = 0.05;

export function scoreRun(run: RunState): ScoreLine[] {
  const victory = run.screen === 'victory' && !run.retreated;
  // Les seigneurs vaincus : ceux des chapitres finis (en rentrant à la guilde, celui du chapitre en cours aussi).
  const ch = chapterIndex(run.act ?? 1);
  const lords = victory || run.retreated ? ch : ch - 1;
  const exp = EXPEDITIONS[expeditionOf(run)];
  const wipes = fallsOf(run);
  const floors = (run.floorsDone ?? 0) + run.path.length;
  const lines: ScoreLine[] = [
    { label: `Étapes franchies (${floors})`, points: floors * 10 },
    { label: `Combats gagnés (${run.stats.combats})`, points: run.stats.combats * 5 },
    { label: `Gardiens vaincus (${run.stats.elites})`, points: run.stats.elites * 25 },
  ];
  // Les seigneurs de la Nécropole valent un peu plus (elle commence plus dure), et la vaincre donne un bonus.
  const lordPoints = exp.first > 10 ? [120, 170, 250] : [100, 150, 200];
  for (let i = 0; i < Math.min(3, lords); i++) lines.push({ label: `${ENEMIES[exp.lords[i]].name.replace(/^L'Archiliche /, '').replace(/^Le /, 'Le ')} vaincu`, points: lordPoints[i] });
  if (victory && exp.first > 10) lines.push({ label: 'Vainqueur de la Nécropole', points: 100 });
  if (run.sourcesQuest === 'done') lines.push({ label: 'Quête : les Gardiens des Sources', points: 20 });
  if (victory && wipes === 0) lines.push({ label: 'Aucune chute', points: 30 });
  if (wipes > 0) lines.push({ label: `Chutes (${wipes})`, points: -15 * wipes });
  return lines.filter((l) => l.points !== 0);
}

/**
 * Fin de run : calcule le score, donne l'expérience à la classe, met à jour les statistiques.
 * À n'appeler qu'une fois par run (voir run.summary).
 */
export function awardRun(profile: ProgressProfile, run: RunState, classId = 'guerrier', boost = 1): RunSummary {
  const lines = scoreRun(run);
  // Difficulté : +10 % de score par niveau (+100 % en difficulté 10, décembre 2026).
  const base = lines.reduce((a, l) => a + l.points, 0);
  // Les Flammes gardées à la fin (victoire ou retour à la guilde) : +5 % de score chacune (« Flammes et butin », décembre 2026).
  const keptFlames = (run.screen === 'victory' || run.retreated) && run.falls !== undefined ? Math.min(3, run.wipesLeft) : 0;
  if (keptFlames > 0 && base > 0) lines.push({ label: `Flammes gardées (${keptFlames}) +${keptFlames * FLAME_SCORE * 100} %`, points: Math.round(base * FLAME_SCORE * keptFlames) });
  if ((run.difficulty ?? 0) > 0 && base > 0) lines.push({ label: `Difficulté ${run.difficulty} (+${Math.round(run.difficulty * DIFFICULTY_SCORE * 100)} %)`, points: Math.round(base * DIFFICULTY_SCORE * run.difficulty) });
  const score = Math.max(10, lines.reduce((a, l) => a + l.points, 0));
  const before = classLevel(profile, classId);
  const catchup = before.level < bestOtherLevel(profile, classId);
  // `boost` : le bonus d'expérience du panneau Organisateur (1 pour tous les autres joueurs).
  const xp = Math.round((catchup ? score * CATCHUP : score) * Math.max(1, boost));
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
  // La Nécropole a sa propre échelle (difficultyNecro).
  const scale = run.expedition === 'necropole' ? (profile.difficultyNecro ??= {}) : (profile.difficulty ??= {});
  const unlocked = scale[classId] ?? 0;
  if (victory && (run.difficulty ?? 0) >= unlocked && unlocked < MAX_DIFFICULTY) {
    newDifficulty = (run.difficulty ?? 0) + 1;
    scale[classId] = newDifficulty;
  }
  return {
    victory, lines, score, xp, catchup,
    levelBefore: before.level, levelAfter: after.level, into: after.into, needed: after.needed, newDifficulty,
  };
}
