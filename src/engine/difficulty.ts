// Les niveaux de difficulté, 0 à 10 (l'équivalent de l'Ascension de Slay the Spire) : un défi optionnel.
// Chaque niveau ajoute une contrainte, qui s'ajoute à toutes celles des niveaux précédents.
// Gagner une run avec une classe débloque le niveau suivant pour cette classe.
// Référence : docs/CONCEPT.md (§15.2)

export const MAX_DIFFICULTY = 10;

/**
 * Refonte de décembre 2026 : 10 niveaux. Tous les ennemis (normaux, gardiens, seigneurs, sbires) gagnent le même
 * pourcentage de PV et de dégâts par niveau, toujours calculé sur la valeur de base (rien ne se cumule d'un niveau à l'autre).
 */
export const SCALING = { hpPerLevel: 0.03, dmgPerLevel: 0.02 };
/** La ligne affichée en haut de la liste des niveaux. */
export function lordScalingText(): string {
  return `Chaque niveau : tous les ennemis ont +${Math.round(SCALING.hpPerLevel * 100)} % de PV et +${Math.round(SCALING.dmgPerLevel * 100)} % de dégâts.`;
}

export const DIFFICULTY_TEXT: string[] = [
  'Difficulté normale.',
  'Les gardiens sont plus fréquents sur la carte.',
  'Les gardiens et les seigneurs se déchaînent 2 tours plus tôt.',
  'Le feu de camp soigne 25 % des PV max au lieu de 30 %.',
  'Tu commences l\'expédition avec 80 % de tes PV.',
  'Une relève de moins (2).',
  'Ton paquet de départ contient une Malédiction.',
  'Tu gagnes 25 % d\'or en moins, et le vendeur gobelin est 20 % plus cher.',
  'Les récompenses de combat proposent 2 cartes au lieu de 3.',
  'Les gardiens commencent chaque combat avec 1 Puissance.',
  'Les Souverains enragés : les seigneurs commencent avec 2 Puissance, et leurs sbires ont 25 % de PV en plus.',
];

/** Tous les effets d'un niveau de difficulté, contraintes des niveaux précédents comprises. */
export interface DifficultyMods {
  eliteWeight: number; // poids des gardiens sur la carte (22 normalement)
  normalHp: number; // multiplicateur de PV
  eliteHp: number;
  bossHp: number;
  normalDmg: number; // multiplicateur de dégâts
  eliteDmg: number;
  bossDmg: number; // dégâts des seigneurs
  enrageEarlier: number; // tours d'avance de l'enrage (boss secondaires et boss)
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
  /** PV des sbires dans le combat d'un seigneur (niveau 17). */
  lordAddHp: number;
  normalPuissance: number;
  elitePuissance: number;
  bossPuissance: number;
}

/** « Ce qui t'attend » (hall, maquette C du 25 novembre 2026) : les contraintes d'un niveau, regroupées par cible. */
export function difficultySummary(level: number): { icon: string; label: string; text: string }[] {
  if (level <= 0) return [];
  const m = difficultyMods(level);
  const pct = (x: number) => `+${Math.round((x - 1) * 100)} %`;
  const at = (n: number) => level >= n;
  const out: { icon: string; label: string; text: string }[] = [];
  const add = (icon: string, label: string, parts: (string | false)[]) => {
    const kept = parts.filter((p): p is string => !!p);
    if (kept.length) out.push({ icon, label, text: kept.join(', ') });
  };
  add('⚔️', 'Seigneurs', [
    `${pct(m.bossHp)} de PV, ${pct(m.bossDmg)} de dégâts`,
    (m.enrageEarlier + m.bossEnrageEarlier) > 0 && `se déchaînent ${m.enrageEarlier + m.bossEnrageEarlier} tours plus tôt`,
    m.bossPuissance > 0 && `${m.bossPuissance} Puissance au départ`,
    m.lordAddHp > 1 && `leurs sbires ${pct(m.lordAddHp)} de PV`,
  ]);
  add('🛡', 'Gardiens', [
    at(1) && 'plus fréquents',
    m.eliteHp > 1 && `${pct(m.eliteHp)} de PV, ${pct(m.eliteDmg)} de dégâts`,
    m.enrageEarlier > 0 && 'se déchaînent plus tôt',
    m.elitePuissance > 0 && `${m.elitePuissance} Puissance au départ`,
  ]);
  add('👹', 'Ennemis', [m.normalHp > 1 && `${pct(m.normalHp)} de PV, ${pct(m.normalDmg)} de dégâts`]);
  add('❤', 'Toi', [
    m.startHpRatio < 1 && `${Math.round(m.startHpRatio * 100)} % de PV au départ`,
    m.campfireHeal < 0.3 && `feu de camp ${Math.round(m.campfireHeal * 100)} %`,
    m.wipes < 3 && `${m.wipes} relève${m.wipes > 1 ? 's' : ''}`,
    m.startCurse && 'une Malédiction dans ton paquet',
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

export function difficultyMods(level: number): DifficultyMods {
  level = Math.min(level, MAX_DIFFICULTY); // une expédition commencée à l'ancien niveau 11 à 20 vaut le niveau 10
  const at = (n: number) => level >= n;
  const hp = 1 + SCALING.hpPerLevel * Math.max(0, level);
  const dmg = 1 + SCALING.dmgPerLevel * Math.max(0, level);
  return {
    eliteWeight: at(1) ? 34 : 22,
    normalHp: hp,
    eliteHp: hp,
    bossHp: hp,
    normalDmg: dmg,
    eliteDmg: dmg,
    bossDmg: dmg,
    enrageEarlier: at(2) ? 2 : 0,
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
    lordAddHp: at(10) ? 1.25 : 1,
  };
}
