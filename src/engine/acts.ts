// Les actes d'une run : leurs ennemis, leurs boss, et la forme de leur carte.
// Référence : docs/CONCEPT.md (§4) et docs/actes/
import { BOSS_ENCOUNTER, EASY_ENCOUNTERS, ELITE_ENCOUNTERS, HARD_ENCOUNTERS, type Encounter } from './enemies';
import { BOSS_ENCOUNTER_2, EASY_ENCOUNTERS_2, ELITE_ENCOUNTERS_2, HARD_ENCOUNTERS_2, HIDDEN_FIGHTS_2 } from './enemies_acte2';
import { BOSS_ENCOUNTER_3, EASY_ENCOUNTERS_3, ELITE_ENCOUNTERS_3, HARD_ENCOUNTERS_3, HIDDEN_FIGHTS_3 } from './enemies_acte3';
import {
  BOSS_ENCOUNTER_11, BOSS_ENCOUNTER_12, BOSS_ENCOUNTER_13, EASY_ENCOUNTERS_11, EASY_ENCOUNTERS_12, EASY_ENCOUNTERS_13,
  ELITE_ENCOUNTERS_11, ELITE_ENCOUNTERS_12, ELITE_ENCOUNTERS_13, HARD_ENCOUNTERS_11, HARD_ENCOUNTERS_12, HARD_ENCOUNTERS_13,
  HIDDEN_FIGHTS_11, HIDDEN_FIGHTS_12, HIDDEN_FIGHTS_13,
} from './enemies_necropole';
import type { NodeType } from './map';

export interface ActDef {
  num: number;
  name: string;
  /** Ce que l'on voit dans le hall et à l'entrée de l'acte. */
  intro: string;
  easy: Encounter[];
  hard: Encounter[];
  elites: Encounter[];
  boss: Encounter;
  /** Les combats cachés derrière un « ? » (ceux du chapitre I sont dans events.ts). */
  hidden?: Encounter[];
  /** La part de chaque type de nœud aux étages 2 à 4, puis 6 à 8 (le poids des gardiens vient de la difficulté). */
  earlyNodes: [NodeType, number][];
  lateNodes: [NodeType, number][];
}

export const ACTS: Record<number, ActDef> = {
  1: {
    num: 1, name: 'Les Profondeurs Ardentes',
    intro: '10 étages de lave et de cendres, 9 boss secondaires possibles, et Vulkhar, le Souverain des flammes, au bout du chemin.',
    easy: EASY_ENCOUNTERS, hard: HARD_ENCOUNTERS, elites: ELITE_ENCOUNTERS, boss: BOSS_ENCOUNTER,
    earlyNodes: [['combat', 52], ['event', 34], ['shop', 14]],
    lateNodes: [['combat', 36], ['event', 22], ['shop', 10], ['campfire', 10]],
  },
  2: {
    num: 2, name: 'L\'Aire de Vhaeryx',
    intro: 'Au sommet du mont Durgal, le dragon-alchimiste Vhaeryx fusionne le sang des dragons. Ses Souffles ne s\'interrompent pas : il faudra les encaisser.',
    easy: EASY_ENCOUNTERS_2, hard: HARD_ENCOUNTERS_2, elites: ELITE_ENCOUNTERS_2, boss: BOSS_ENCOUNTER_2, hidden: HIDDEN_FIGHTS_2,
    earlyNodes: [['combat', 50], ['event', 36], ['shop', 14]],
    lateNodes: [['combat', 40], ['event', 26], ['shop', 8], ['campfire', 8]],
  },
  3: {
    num: 3, name: 'Irem, la cité ensevelie',
    intro: 'Sous les sables, la cité d\'Irem prie un dieu qui dort. Ses murmures rendent fou : garde la tête froide jusqu\'à Yzhar, le Dieu dormant.',
    easy: EASY_ENCOUNTERS_3, hard: HARD_ENCOUNTERS_3, elites: ELITE_ENCOUNTERS_3, boss: BOSS_ENCOUNTER_3, hidden: HIDDEN_FIGHTS_3,
    earlyNodes: [['combat', 48], ['event', 38], ['shop', 14]],
    lateNodes: [['combat', 42], ['event', 26], ['shop', 8], ['campfire', 8]],
  },
  // --- La Nécropole céleste (une expédition à part : chapitres 11 à 13 dans le moteur, I à III à l'écran) ---
  11: {
    num: 11, name: 'Les Ponts d\'os',
    intro: 'Des passerelles de vertèbres tendues au-dessus des nuages, et au bout, un clocher qui sonne pour les morts.',
    easy: EASY_ENCOUNTERS_11, hard: HARD_ENCOUNTERS_11, elites: ELITE_ENCOUNTERS_11, boss: BOSS_ENCOUNTER_11, hidden: HIDDEN_FIGHTS_11,
    earlyNodes: [['combat', 50], ['event', 36], ['shop', 14]],
    lateNodes: [['combat', 45], ['event', 30], ['shop', 10], ['campfire', 7]],
  },
  12: {
    num: 12, name: 'Les Salles d\'embaumement',
    intro: 'Des tables de pierre, des crochets, des fils d\'argent. Ici, on ne laisse rien se perdre : tout se recoud.',
    easy: EASY_ENCOUNTERS_12, hard: HARD_ENCOUNTERS_12, elites: ELITE_ENCOUNTERS_12, boss: BOSS_ENCOUNTER_12, hidden: HIDDEN_FIGHTS_12,
    earlyNodes: [['combat', 50], ['event', 36], ['shop', 14]],
    lateNodes: [['combat', 45], ['event', 30], ['shop', 10], ['campfire', 7]],
  },
  13: {
    num: 13, name: 'La Cime de Sarvok',
    intro: 'Au sommet, un trône taillé dans un glacier. Sarvok attend, entouré des champions morts qu\'il a déjà pris.',
    easy: EASY_ENCOUNTERS_13, hard: HARD_ENCOUNTERS_13, elites: ELITE_ENCOUNTERS_13, boss: BOSS_ENCOUNTER_13, hidden: HIDDEN_FIGHTS_13,
    earlyNodes: [['combat', 50], ['event', 36], ['shop', 14]],
    lateNodes: [['combat', 45], ['event', 30], ['shop', 10], ['campfire', 7]],
  },
};

/** Les expéditions : les Profondeurs Ardentes (chapitres 1 à 3) et la Nécropole céleste (11 à 13). */
export type Expedition = 'profondeurs' | 'necropole';
export const EXPEDITIONS: Record<Expedition, { name: string; first: number; last: number; lords: string[]; intro: string }> = {
  profondeurs: {
    name: 'Les Profondeurs Ardentes', first: 1, last: 3, lords: ['vulkhar', 'vhaeryx', 'yzhar'],
    intro: 'Les Profondeurs Ardentes, l\'Aire de Vhaeryx, puis Irem : trois seigneurs, trois chapitres.',
  },
  necropole: {
    name: 'La Nécropole céleste', first: 11, last: 13, lords: ['sonneur', 'recouseur', 'sarvok'],
    intro: 'Une citadelle d\'os flotte au-dessus d\'Eldrava. Le Givre de la mort pèse sur chaque combat : ta première carte de chaque tour coûte 1 de plus pendant 2 tours.',
  },
};

/** L'expédition d'une run (les Profondeurs par défaut). */
export function expeditionOf(run: { expedition?: string }): Expedition {
  return run.expedition === 'necropole' ? 'necropole' : 'profondeurs';
}

/** Le dernier chapitre de l'expédition de la run : elle se termine après son seigneur. */
export function lastActOf(run: { expedition?: string }): number {
  return EXPEDITIONS[expeditionOf(run)].last;
}

/** Le numéro du chapitre dans son expédition (1 à 3), pour l'affichage et le score. */
export function chapterIndex(act: number): number {
  return act > 10 ? act - 10 : act;
}

/** Le dernier acte jouable dans cette version : la run se termine après son boss. */
export const LAST_ACT = 3;

/** « chapitre II » : un acte, dans le vocabulaire du jeu (issue #8). */
export function chapterName(num: number): string {
  num = chapterIndex(num);
  return `chapitre ${['', 'I', 'II', 'III', 'IV', 'V'][num] ?? num}`;
}

export function actDef(num: number): ActDef {
  return ACTS[num] ?? ACTS[1];
}
