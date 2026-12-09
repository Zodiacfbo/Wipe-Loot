// Les niveaux de difficulté, 0 à 10 (l'équivalent de l'Ascension de Slay the Spire) : un défi optionnel.
// Chaque niveau ajoute une contrainte, qui s'ajoute à toutes celles des niveaux précédents.
// Gagner une run avec une classe débloque le niveau suivant pour cette classe.
// Référence : docs/CONCEPT.md (§15.2)

import { hpRaiseShare } from './hp_raise';

export const MAX_DIFFICULTY = 10;

/**
 * Refonte de décembre 2026 : 10 niveaux. Chaque niveau donne un pourcentage de PV et de dégâts, toujours calculé sur la
 * valeur de base (rien ne se cumule d'un niveau à l'autre). Gardiens et seigneurs (et leurs sbires) : `SCALING`.
 * Ennemis normaux (5 décembre 2026, l'usure) : `NORMAL_SCALING`, plus fort, dégâts arrondis vers le haut.
 */
export const SCALING = { hpPerLevel: 0.02, dmgPerLevel: 0.015 };
// 6 décembre 2026 : PV 4 → 6 % par niveau (les combats normaux raccourcissaient en montant, export du 6 décembre).
export const NORMAL_SCALING = { hpPerLevel: 0.06, dmgPerLevel: 0.03 };
/** La Nécropole : les ennemis normaux ont +20 % de PV à tous les niveaux (un combat sur deux fini au premier tour). */
export const NECRO_NORMAL_HP = 1.2;
/** La Nécropole : +10 PV de base à chaque ennemi normal, avant le pourcentage (les petits ennemis tombaient d'un coup de zone). */
export const NECRO_NORMAL_FLAT = 10;
/** La Nécropole : PV de base en plus pour les sbires d'un gardien ou d'un seigneur (7 décembre 2026). */
export const NECRO_MINION_FLAT = 10; // les rats du Charnier : +5 (`minionFlat` de leur fiche)
const pctText = (x: number) => (x * 100).toString().replace('.', ',');
/** La ligne affichée en haut de la liste des niveaux. */
export function lordScalingText(): string {
  return `Chaque niveau : les ennemis normaux ont +${pctText(NORMAL_SCALING.hpPerLevel)} % de PV et +${pctText(NORMAL_SCALING.dmgPerLevel)} % de dégâts ; les gardiens, les seigneurs et leurs sbires +${pctText(SCALING.hpPerLevel)} % et +${pctText(SCALING.dmgPerLevel)} %.`;
}

export const DIFFICULTY_TEXT: string[] = [
  'Difficulté normale.',
  'Les gardiens sont plus fréquents sur la carte.',
  'Les gardiens et les seigneurs se déchaînent 1 tour plus tôt.',
  'Le feu de camp soigne 25 % des PV max au lieu de 30 %.',
  'Tu commences l\'expédition avec 80 % de tes PV.',
  'Une relève de moins (2). Gardiens et seigneurs se déchaînent encore 1 tour plus tôt.',
  'Ton paquet de départ contient une Malédiction.',
  'Tu gagnes 25 % d\'or en moins, et le vendeur gobelin est 20 % plus cher.',
  'Les récompenses de combat proposent 2 cartes au lieu de 3. Gardiens et seigneurs se déchaînent encore 1 tour plus tôt.',
  'Les gardiens commencent chaque combat avec 1 Puissance.',
  'Les seigneurs se renforcent : ils commencent chaque combat avec 2 Puissance.',
];

/** La Nécropole céleste (décembre 2026) : les mêmes niveaux, sauf trois contraintes changées pour le thème des morts. */
export const DIFFICULTY_TEXT_NECRO: string[] = DIFFICULTY_TEXT.map((t, i) =>
  i === 6 ? 'Le froid s\'installe : le Givremort dure 3 tours au lieu de 2.'
    : i === 9 ? 'Les morts se relèvent : un sbire sur quatre revient à la moitié de ses PV la première fois qu\'il meurt.'
    : i === 10 ? 'Le glas presse : la mécanique de chaque seigneur arrive un tour plus tôt.'
    : t);

/** Le texte des niveaux d'une expédition. */
export function difficultyTexts(exp?: string): string[] {
  return exp === 'necropole' ? DIFFICULTY_TEXT_NECRO : DIFFICULTY_TEXT;
}

/** Tous les effets d'un niveau de difficulté, contraintes des niveaux précédents comprises. */
export interface DifficultyMods {
  eliteWeight: number; // poids des gardiens sur la carte (22 normalement)
  normalHp: number; // multiplicateur de PV
  normalFlat?: number; // PV ajoutés aux ennemis normaux avant le multiplicateur (la Nécropole)
  minionFlat?: number; // PV ajoutés aux sbires d'un gardien ou d'un seigneur (la Nécropole)
  eliteHp: number;
  bossHp: number;
  normalDmg: number; // multiplicateur de dégâts
  eliteDmg: number;
  bossDmg: number; // dégâts des seigneurs
  enrageEarlier: number; // tours d'avance de l'enrage (boss secondaires et boss) ; −1 en difficulté 0 (un tour de plus)
  /** Part de la hausse des PV de base des Profondeurs (« Le début du jeu ») : 0 en difficulté 0, 1/3, 2/3, puis 1 ; toujours 1 dans la Nécropole. */
  hpRaise: number;
  bossEnrageEarlier: number; // tours d'avance en plus pour les seigneurs
  campfireHeal: number; // part des PV max soignée au feu de camp
  startHpRatio: number; // PV au départ de la run
  wipes: number;
  startCurse: boolean;
  goldMult: number;
  shopMult: number;
  repairMult: number;
  potionChance: number;
  /** Cartes proposées en récompense de combat (3, ou 2 à partir du niveau 16). */
  rewardCards: number;
  normalPuissance: number;
  elitePuissance: number;
  bossPuissance: number;
  /** Nécropole : Givremort au début de chaque combat (tours), morts qui se relèvent, seigneurs pressés. */
  frost: number;
  undeadRise: boolean;
  lordHaste: boolean;
}

/** « Ce qui t'attend » (hall, maquette C du 25 novembre 2026) : les contraintes d'un niveau, regroupées par cible. */
export function difficultySummary(level: number, exp?: string): { icon: string; label: string; text: string }[] {
  if (level <= 0) return [];
  const m = difficultyMods(level, exp);
  const pct = (x: number) => `+${Math.round((x - 1) * 100)} %`;
  const at = (n: number) => level >= n;
  const out: { icon: string; label: string; text: string }[] = [];
  const add = (icon: string, label: string, parts: (string | false)[]) => {
    const kept = parts.filter((p): p is string => !!p);
    if (kept.length) out.push({ icon, label, text: kept.join(', ') });
  };
  add('⚔️', 'Seigneurs', [
    `${pct(m.bossHp)} de PV, ${pct(m.bossDmg)} de dégâts`,
    (m.enrageEarlier + m.bossEnrageEarlier) > 0 && `se déchaînent ${m.enrageEarlier + m.bossEnrageEarlier} tour${m.enrageEarlier + m.bossEnrageEarlier > 1 ? 's' : ''} plus tôt`,
    m.bossPuissance > 0 && `${m.bossPuissance} Puissance au départ`,
    m.lordHaste && 'leur mécanique arrive un tour plus tôt',
  ]);
  add('🛡', 'Gardiens', [
    at(1) && 'plus fréquents',
    m.eliteHp > 1 && `${pct(m.eliteHp)} de PV, ${pct(m.eliteDmg)} de dégâts`,
    m.enrageEarlier > 0 && 'se déchaînent plus tôt',
    m.elitePuissance > 0 && `${m.elitePuissance} Puissance au départ`,
  ]);
  add('👹', 'Ennemis', [m.normalHp > 1 && `${pct(m.normalHp)} de PV, ${pct(m.normalDmg)} de dégâts`, m.undeadRise && 'un sbire sur quatre se relève']);
  add('❤', 'Toi', [
    m.startHpRatio < 1 && `${Math.round(m.startHpRatio * 100)} % de PV au départ`,
    m.campfireHeal < 0.3 && `feu de camp ${Math.round(m.campfireHeal * 100)} %`,
    m.wipes < 3 && `${m.wipes} relève${m.wipes > 1 ? 's' : ''}`,
    m.startCurse && 'une Malédiction dans ton paquet',
    m.frost > 2 && `Givremort ${m.frost} tours`,
    m.rewardCards < 3 && `${m.rewardCards} cartes en récompense`,
  ]);
  add('💰', 'Or et vendeur', [
    m.goldMult < 1 && `${Math.round((1 - m.goldMult) * 100)} % d'or en moins`,
    m.shopMult > 1 && `vendeur ${pct(m.shopMult)}`,
    m.repairMult > 1 && `réparations ${pct(m.repairMult)}`,
    m.potionChance < 0.4 && 'moins de potions',
  ]);
  return out;
}

export function difficultyMods(level: number, exp?: string): DifficultyMods {
  const m = baseMods(level);
  if (exp !== 'necropole') return m;
  // La Nécropole : Givremort, vendeur gobelin plus cher, et les niveaux 6, 9 et 10 changés.
  const at = (n: number) => Math.min(level, MAX_DIFFICULTY) >= n;
  return {
    ...m,
    hpRaise: 1,
    normalHp: m.normalHp * NECRO_NORMAL_HP,
    normalFlat: NECRO_NORMAL_FLAT,
    minionFlat: NECRO_MINION_FLAT,
    startCurse: false, frost: at(6) ? 3 : 2,
    elitePuissance: 0, undeadRise: at(9),
    bossPuissance: 0, lordHaste: at(10),
    shopMult: m.shopMult * 1.25,
  };
}

function baseMods(level: number): DifficultyMods {
  level = Math.min(level, MAX_DIFFICULTY); // une expédition commencée à l'ancien niveau 11 à 20 vaut le niveau 10
  const at = (n: number) => level >= n;
  const lv = Math.max(0, level);
  const hp = 1 + SCALING.hpPerLevel * lv;
  const dmg = 1 + SCALING.dmgPerLevel * lv;
  return {
    eliteWeight: at(1) ? 34 : 22,
    normalHp: 1 + NORMAL_SCALING.hpPerLevel * lv,
    eliteHp: hp,
    bossHp: hp,
    normalDmg: 1 + NORMAL_SCALING.dmgPerLevel * lv,
    eliteDmg: dmg,
    bossDmg: dmg,
    // « Le début du jeu » (9 décembre 2026) : un tour de plus en difficulté 0, puis un tour de moins aux difficultés 2, 5 et 8.
    enrageEarlier: at(8) ? 3 : at(5) ? 2 : at(2) ? 1 : at(1) ? 0 : -1,
    hpRaise: hpRaiseShare(lv),
    bossEnrageEarlier: 0,
    campfireHeal: at(3) ? 0.25 : 0.3,
    startHpRatio: at(4) ? 0.8 : 1,
    // Une run fait deux ou trois actes : jamais de niveau sans relève.
    wipes: at(5) ? 2 : 3,
    startCurse: at(6),
    goldMult: at(7) ? 0.75 : 1,
    shopMult: at(7) ? 1.2 : 1,
    repairMult: 1,
    potionChance: 0.4,
    rewardCards: at(8) ? 2 : 3,
    elitePuissance: at(9) ? 1 : 0,
    normalPuissance: 0,
    bossPuissance: at(10) ? 2 : 0,
    frost: 0,
    undeadRise: false,
    lordHaste: false,
  };
}
