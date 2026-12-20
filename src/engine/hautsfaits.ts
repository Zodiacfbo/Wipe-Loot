// Les hauts faits et le carnet du héros (lot 1 de la progression, décembre 2026, docs/PROGRESSION.md).
// Aucune puissance : seulement des défis à remplir et des statistiques.
// - HAUTS_FAITS : la liste (80), par groupe.
// - profileAchievements : ceux qui se lisent sur le profil (donnés aussi aux joueurs actuels, une fois).
// - runAchievements : ceux d'une expédition (records et marques de hftrack.ts, et la fin de l'expédition).
// - recordRun : le carnet (compteurs, records, dernières expéditions) et les hauts faits, en fin d'expédition.
import { chapterIndex, EXPEDITIONS, expeditionOf } from './acts';
import { CLASSES } from './classes';
import { ENEMIES } from './enemies';
import { ENEMIES_ACTE2 } from './enemies_acte2';
import { ENEMIES_ACTE3 } from './enemies_acte3';
import { ENEMIES_NECROPOLE } from './enemies_necropole';
import { POTIONS } from './potions';
import { classLevel, type ProgressProfile, type RunSummary } from './progression';
import { fallsOf, mainTree } from './run';
import { runHfOf } from './hftrack';
import { MAX_LEVEL } from './xp';
import type { RunState } from './types';
import type { ArchiveProfile } from './archives';

export type HfGroup = 'parcours' | 'exploits' | 'difficulte' | 'necropole' | 'connaissance' | 'classes' | 'secrets';

export const HF_GROUPS: { id: HfGroup; name: string; icon: string }[] = [
  { id: 'parcours', name: 'Parcours', icon: '🗺' },
  { id: 'exploits', name: 'Exploits', icon: '⚔' },
  { id: 'difficulte', name: 'Difficulté', icon: '🛡' },
  { id: 'necropole', name: 'Nécropole céleste', icon: '❄' },
  { id: 'connaissance', name: 'Connaissance', icon: '📖' },
  { id: 'classes', name: 'Défis de classe', icon: '🎓' },
  { id: 'secrets', name: 'Secrets', icon: '❔' },
];

export interface HautFait {
  id: string;
  group: HfGroup;
  name: string;
  /** La condition, dite au joueur. */
  text: string;
  /** Une icône : un emoji, « e:id » (sprite d'ennemi) ou « c:id » (sprite de classe). */
  icon: string;
  /** Caché (« ??? ») tant qu'il n'est pas obtenu. */
  secret?: boolean;
  /** Le but chiffré, pour la barre de progression (voir hfProgress). */
  goal?: number;
  /** Défi de classe : la classe. */
  classId?: string;
}

const PLAYABLE = CLASSES.filter((c) => c.playable).map((c) => c.id);
const CLASS_NAME: Record<string, string> = Object.fromEntries(CLASSES.map((c) => [c.id, c.name]));

/** Les défis de classe (docs/PROGRESSION.md §3.5) : deux par classe. */
const CLASS_CHALLENGES: Record<string, [string, string, string, string]> = {
  guerrier: ['Furie', 'Déclencher 3 fois la pleine rage dans un combat', 'Inébranlable', 'Vaincre Vulkhar sans quitter la posture Défensive'],
  mage: ['Hiver éternel', 'Geler 3 ennemis en même temps', 'Arcane majeur', 'Infliger 60 dégâts avec un seul Sort'],
  paladin: ['Lumière débordante', 'Faire 4 Dépenses dans le même tour', 'Trois serments', 'Changer 3 fois d\'Aura dans un combat gagné'],
  voleur: ['Coup de grâce', 'Coup final avec 5 combos sur un seigneur', 'Insaisissable', 'Gagner un combat sans jamais être touché'],
  chasseur: ['Terrain miné', 'Déclencher 3 Pièges dans le même tour', 'Bon chien', 'Ton compagnon achève un seigneur'],
  pretre: ['Rempart de foi', 'Avoir 40 Égide', 'Ombre triomphante', 'Gagner un combat de seigneur en Forme d\'Ombre'],
  demoniste: ['Légion', 'Avoir 6 diablotins dans la Légion', 'Mille tourments', '5 DoT différents sur un même ennemi'],
  chaman: ['Cercle complet', '4 totems posés en même temps', 'Retour des ancêtres', 'Se réincarner puis gagner l\'expédition'],
  druide: ['Cycle complet', 'Prendre les 4 formes dans le même combat', 'Fidèle à soi', 'Vaincre un seigneur sans changer de forme'],
};

export const HAUTS_FAITS: HautFait[] = [
  // Parcours
  { id: 'pa_premier_pas', group: 'parcours', name: 'Premier pas', text: 'Finir une expédition, quelle qu\'en soit l\'issue', icon: '🥾' },
  { id: 'pa_vulkhar', group: 'parcours', name: 'Fléau des flammes', text: 'Vaincre Vulkhar', icon: 'e:vulkhar' },
  { id: 'pa_vhaeryx', group: 'parcours', name: 'Briseur d\'écailles', text: 'Vaincre Vhaeryx', icon: 'e:vhaeryx' },
  { id: 'pa_yzhar', group: 'parcours', name: 'L\'Œil fermé', text: 'Vaincre Yzhar (gagner une expédition)', icon: 'e:yzhar' },
  { id: 'pa_trois_voies', group: 'parcours', name: 'Trois voies', text: 'Gagner avec 3 classes différentes', icon: '🎖', goal: 3 },
  { id: 'pa_neuf_voies', group: 'parcours', name: 'Les neuf voies', text: 'Gagner avec les 9 classes', icon: '👑', goal: 9 },
  { id: 'pa_toute_guilde', group: 'parcours', name: 'Toute la guilde', text: 'Débloquer les 9 classes', icon: '🏰', goal: 9 },
  { id: 'pa_aguerri', group: 'parcours', name: 'Une voie accomplie', text: 'Une classe au niveau 10', icon: '⭐', goal: MAX_LEVEL },
  { id: 'pa_pilier', group: 'parcours', name: 'Pilier de la guilde', text: 'Les 9 classes au niveau 10', icon: '🏛', goal: 9 },
  { id: 'pa_premiere_forge', group: 'parcours', name: 'Première forge', text: 'Forger un légendaire', icon: '⚒' },
  { id: 'pa_maitre_forgeron', group: 'parcours', name: 'Maître forgeron', text: 'Forger le légendaire de chaque classe', icon: '🔨', goal: 9 },
  { id: 'pa_coffre_plein', group: 'parcours', name: 'Coffre plein', text: 'Avoir 6 objets dans le coffre de la guilde', icon: '🧰', goal: 6 },
  // Exploits (pendant une expédition)
  { id: 'ex_sans_egratignure', group: 'exploits', name: 'Sans une égratignure', text: 'Vaincre Vulkhar sans aucune chute dans le chapitre', icon: '🛡' },
  { id: 'ex_intouchable', group: 'exploits', name: 'Intouchable', text: 'Gagner une expédition sans aucune chute', icon: '✨' },
  { id: 'ex_sans_filet', group: 'exploits', name: 'Sans filet', text: 'Gagner une expédition sans aucun point de talent', icon: '🎯' },
  { id: 'ex_abstinent', group: 'exploits', name: 'Abstinent', text: 'Gagner une expédition sans boire une seule potion', icon: '🚱' },
  { id: 'ex_paquet_maigre', group: 'exploits', name: 'Paquet maigre', text: 'Gagner une expédition avec 15 cartes au plus', icon: '🃏' },
  { id: 'ex_paquet_obese', group: 'exploits', name: 'Paquet obèse', text: 'Gagner une expédition avec 40 cartes ou plus', icon: '📚' },
  { id: 'ex_ascete', group: 'exploits', name: 'Ascète', text: 'Retirer 5 cartes de ton paquet dans la même expédition', icon: '✂', goal: 5 },
  { id: 'ex_coup_maitre', group: 'exploits', name: 'Coup de maître', text: 'Infliger 100 dégâts en un seul coup', icon: '💥', goal: 100 },
  { id: 'ex_hecatombe', group: 'exploits', name: 'Hécatombe', text: 'Achever 3 ennemis avec une seule carte', icon: '☠', goal: 3 },
  { id: 'ex_mur_vivant', group: 'exploits', name: 'Mur vivant', text: 'Avoir 50 blocage (ou Égide) en même temps', icon: '🧱', goal: 50 },
  { id: 'ex_expeditif', group: 'exploits', name: 'Expéditif', text: 'Vaincre un seigneur en 6 tours ou moins', icon: '⚡' },
  { id: 'ex_fil_rasoir', group: 'exploits', name: 'Fil du rasoir', text: 'Vaincre un seigneur avec 5 PV ou moins', icon: '🩸' },
  { id: 'ex_dernier_souffle', group: 'exploits', name: 'Dernier souffle', text: 'Gagner une expédition après avoir brûlé toutes tes Flammes', icon: '🕯' },
  { id: 'ex_bourse', group: 'exploits', name: 'Bourse pleine', text: 'Avoir 500 or en même temps', icon: '💰', goal: 500 },
  { id: 'ex_bon_client', group: 'exploits', name: 'Bon client', text: 'Dépenser 600 or chez le vendeur pendant une expédition', icon: '🛒', goal: 600 },
  { id: 'ex_prudence', group: 'exploits', name: 'Prudence', text: 'Rentrer à la guilde après un seigneur', icon: '🏠' },
  // Difficulté
  { id: 'di_1', group: 'difficulte', name: 'Épreuve I', text: 'Gagner une expédition en difficulté 1', icon: 'Ⅰ' },
  { id: 'di_3', group: 'difficulte', name: 'Épreuve III', text: 'Gagner une expédition en difficulté 3', icon: 'Ⅲ' },
  { id: 'di_5', group: 'difficulte', name: 'Épreuve V', text: 'Gagner une expédition en difficulté 5', icon: 'Ⅴ' },
  { id: 'di_7', group: 'difficulte', name: 'Épreuve VII', text: 'Gagner une expédition en difficulté 7', icon: 'Ⅶ' },
  { id: 'di_10', group: 'difficulte', name: 'Épreuve X', text: 'Gagner une expédition en difficulté 10', icon: 'Ⅹ' },
  { id: 'di_trois_cinq', group: 'difficulte', name: 'Trois fois cinq', text: 'Gagner en difficulté 5 avec 3 classes', icon: '✋', goal: 3 },
  { id: 'di_legende', group: 'difficulte', name: 'Légende d\'Eldrava', text: 'Gagner en difficulté 10 avec les 9 classes', icon: '🌟', goal: 9 },
  { id: 'di_renforces', group: 'difficulte', name: 'Seigneurs renforcés', text: 'Vaincre Yzhar en difficulté 10 sans aucune chute', icon: '👁' },
  // Nécropole céleste (docs/actes/NECROPOLE.md §11)
  { id: 'ne_sonneur', group: 'necropole', name: 'Le glas s\'est tu', text: 'Vaincre le Sonneur de glas', icon: 'e:sonneur' },
  { id: 'ne_recouseur', group: 'necropole', name: 'Fil coupé', text: 'Vaincre le Recouseur', icon: 'e:recouseur' },
  { id: 'ne_sarvok', group: 'necropole', name: 'Le trône vide', text: 'Vaincre Sarvok (gagner la Nécropole)', icon: 'e:sarvok' },
  { id: 'ne_trois', group: 'necropole', name: 'Trois voies célestes', text: 'Gagner la Nécropole avec 3 classes', icon: '🎖', goal: 3 },
  { id: 'ne_neuf', group: 'necropole', name: 'Le ciel conquis', text: 'Gagner la Nécropole avec les 9 classes', icon: '👑', goal: 9 },
  { id: 'ne_cloche', group: 'necropole', name: 'Cloche fêlée', text: 'Fêler la cloche pour faire taire un Glas, puis vaincre le Sonneur', icon: 'e:cloche' },
  { id: 'ne_sans_couture', group: 'necropole', name: 'Sans couture', text: 'Vaincre le Recouseur sans qu\'il ait cousu un seul sbire', icon: '🧵' },
  { id: 'ne_rien_a_prendre', group: 'necropole', name: 'Rien à prendre', text: 'Vaincre Sarvok sans qu\'il te vole un sort', icon: '🔒' },
  { id: 'ne_di_1', group: 'necropole', name: 'Givre I', text: 'Gagner la Nécropole en difficulté 1', icon: 'Ⅰ' },
  { id: 'ne_di_5', group: 'necropole', name: 'Givre V', text: 'Gagner la Nécropole en difficulté 5', icon: 'Ⅴ' },
  { id: 'ne_di_10', group: 'necropole', name: 'Givre X', text: 'Gagner la Nécropole en difficulté 10', icon: 'Ⅹ' },
  { id: 'co_bestiaire_4', group: 'necropole', name: 'Bestiaire de la Nécropole', text: 'Voir tous les ennemis de la Nécropole (archives)', icon: 'e:goule' },
  // Connaissance
  { id: 'co_bestiaire_1', group: 'connaissance', name: 'Bestiaire des Profondeurs', text: 'Voir tous les ennemis du chapitre I (archives)', icon: 'e:morvax' },
  { id: 'co_bestiaire_2', group: 'connaissance', name: 'Bestiaire de l\'Aire', text: 'Voir tous les ennemis du chapitre II (archives)', icon: 'e:skarn' },
  { id: 'co_bestiaire_3', group: 'connaissance', name: 'Bestiaire d\'Irem', text: 'Voir tous les ennemis du chapitre III (archives)', icon: '📜' },
  { id: 'co_primes', group: 'connaissance', name: 'Chasseur de primes', text: 'Vaincre 500 ennemis au total', icon: '🗡', goal: 500 },
  { id: 'co_fleau', group: 'connaissance', name: 'Fléau d\'Eldrava', text: 'Vaincre 2 000 ennemis au total', icon: '☄', goal: 2000 },
  { id: 'co_alchimiste', group: 'connaissance', name: 'Alchimiste', text: 'Voir toutes les potions (archives)', icon: '⚗' },
  { id: 'co_sources', group: 'connaissance', name: 'Gardiens des Sources', text: 'Finir la quête des Gardiens des Sources', icon: '💧' },
  // Défis de classe
  ...PLAYABLE.flatMap((cls) => {
    const d = CLASS_CHALLENGES[cls];
    if (!d) return [];
    return [
      { id: `cl_${cls}_1`, group: 'classes' as const, name: d[0], text: d[1], icon: `c:${cls}`, classId: cls },
      { id: `cl_${cls}_2`, group: 'classes' as const, name: d[2], text: d[3], icon: `c:${cls}`, classId: cls },
    ];
  }),
  // Secrets
  { id: 'sc_boum', group: 'secrets', name: 'Boum', text: 'Tomber à cause d\'une Bombe vivante', icon: '💣', secret: true },
  { id: 'sc_halluc', group: 'secrets', name: 'Ça avait l\'air vrai', text: 'Jouer 5 Hallucinations dans la même expédition', icon: '🌀', secret: true },
  { id: 'sc_faux_depart', group: 'secrets', name: 'Faux départ', text: 'Tomber au premier combat de l\'expédition', icon: '🐌', secret: true },
  { id: 'sc_au_bord', group: 'secrets', name: 'Au bord du gouffre', text: 'Gagner un combat avec 1 PV', icon: '🫀', secret: true },
  { id: 'sc_trop_tard', group: 'secrets', name: 'Trop tard', text: 'Tomber pendant le tour où un seigneur se déchaîne', icon: '⏳', secret: true },
  { id: 'sc_vaelith', group: 'secrets', name: 'La championne libérée', text: 'Libérer Vaelith de sa prison de glace', icon: 'e:vaelith', secret: true },
  { id: 'sc_retour_terre', group: 'secrets', name: 'Retour à la terre', text: 'Druide : rendre un objet à la terre', icon: '🌱', secret: true },
];

export const HF_BY_ID: Record<string, HautFait> = Object.fromEntries(HAUTS_FAITS.map((h) => [h.id, h]));
export { CLASS_NAME };

// ---------- Le carnet ----------

/** Les compteurs et records d'une classe (ou de toutes). */
export interface Tally {
  runs: number;
  wins: number;
  /** Retours à la guilde, chutes. */
  back: number;
  falls: number;
  combats: number;
  elites: number;
  /** Cartes jouées. */
  played: number;
  /** Seigneurs vaincus : id → nombre. */
  lords: Record<string, number>;
  /** Meilleur score, plus haute difficulté gagnée (-1 : aucune). */
  best: number;
  maxWon: number;
  /** Plus haute difficulté gagnée dans la Nécropole céleste (absent : aucune). */
  maxWonN?: number;
  /** Plus gros coup (et sa source « c:id », « s:id »…), dégâts en un tour, seigneur le plus vite. */
  hit: number;
  hitSrc?: string;
  turn: number;
  fast?: { id: string; t: number };
  /** Arbre principal des expéditions (id d'arbre → nombre), cartes jouées (id → nombre). */
  trees: Record<string, number>;
  cards: Record<string, number>;
}

export interface HistoryEntry {
  /** Classe, difficulté, issue (victoire, chute, retour, abandon), chapitre atteint, ce qui a fait tomber. */
  c: string;
  d: number;
  r: 'v' | 'c' | 'r' | 'a';
  ch: number;
  /** L'expédition : 'n' pour la Nécropole céleste (absent : les Profondeurs Ardentes). */
  x?: 'n';
  by?: string;
  s: number;
  /** Date (ms). */
  t: number;
}

export interface Carnet {
  /** Le jour où le carnet a commencé (ms) : les compteurs partent de là. */
  since: number;
  all: Tally;
  cls: Record<string, Tally>;
  /** Chutes par rencontre (nom) : la bête noire. */
  nemesis: Record<string, number>;
  /** Les records d'une expédition (plus d'or, cartes retirées, or dépensé). */
  gold: number;
  removed: number;
  spent: number;
  /** Les 20 dernières expéditions, la plus récente en premier. */
  history: HistoryEntry[];
}

export const HISTORY_SIZE = 20;

export function emptyTally(): Tally {
  return { runs: 0, wins: 0, back: 0, falls: 0, combats: 0, elites: 0, played: 0, lords: {}, best: 0, maxWon: -1, hit: 0, turn: 0, trees: {}, cards: {} };
}

export function emptyCarnet(now = Date.now()): Carnet {
  return { since: now, all: emptyTally(), cls: {}, nemesis: {}, gold: 0, removed: 0, spent: 0, history: [] };
}

/** La partie du profil que lisent les hauts faits. */
export interface HfProfile extends ProgressProfile, ArchiveProfile {
  guildChest: string[];
  unlockedClasses: string[];
  /** Hauts faits obtenus : id → date (ms). */
  hf?: Record<string, number>;
  carnet?: Carnet;
}

/** Les ids d'ennemis d'un chapitre (comme les archives : sans les copies). 4 : toute la Nécropole céleste. */
export function bestiary(act: 1 | 2 | 3 | 4): string[] {
  if (act === 4) return Object.keys(ENEMIES_NECROPOLE).filter((id) => !ENEMIES[id].copyOf);
  return Object.keys(ENEMIES).filter((id) => !ENEMIES[id].copyOf && !(id in ENEMIES_NECROPOLE) && (id in ENEMIES_ACTE3 ? 3 : id in ENEMIES_ACTE2 ? 2 : 1) === act);
}

/** La plus haute difficulté gagnée dans la Nécropole avec une classe (-1 : aucune). */
export function necroWonAt(p: HfProfile, cls: string): number {
  const fromUnlock = Math.min(9, (p.difficultyNecro?.[cls] ?? 0) - 1);
  return Math.max(p.carnet?.cls[cls]?.maxWonN ?? -1, fromUnlock);
}

/** La plus haute difficulté gagnée avec une classe (-1 : aucune). Les anciens profils : débloquer N = avoir gagné en N − 1. */
export function wonAt(p: HfProfile, cls: string): number {
  const fromUnlock = Math.min(9, (p.difficulty?.[cls] ?? 0) - 1);
  return Math.max(p.carnet?.cls[cls]?.maxWon ?? -1, fromUnlock);
}

export function classWon(p: HfProfile, cls: string): boolean {
  return (p.classes[cls]?.wins ?? 0) > 0 || wonAt(p, cls) >= 0;
}

/** Où en est un haut fait chiffré : [fait, but], ou null. */
export function hfProgress(p: HfProfile, id: string): [number, number] | null {
  const n = (v: number, goal: number): [number, number] => [Math.min(v, goal), goal];
  const kills = Object.values(p.kills ?? {}).reduce((a, b) => a + b, 0);
  const car = p.carnet;
  switch (id) {
    case 'pa_trois_voies': return n(PLAYABLE.filter((c) => classWon(p, c)).length, 3);
    case 'pa_neuf_voies': return n(PLAYABLE.filter((c) => classWon(p, c)).length, 9);
    case 'pa_toute_guilde': return n(p.unlockedClasses.length, 9);
    case 'pa_aguerri': return n(Math.max(1, ...PLAYABLE.map((c) => classLevel(p, c).level)), MAX_LEVEL);
    case 'pa_pilier': return n(PLAYABLE.filter((c) => classLevel(p, c).level >= MAX_LEVEL).length, 9);
    case 'pa_maitre_forgeron': return n(PLAYABLE.filter((c) => p.classes[c]?.legendary).length, 9);
    case 'pa_coffre_plein': return n(p.guildChest.length, 6);
    case 'di_trois_cinq': return n(PLAYABLE.filter((c) => wonAt(p, c) >= 5).length, 3);
    case 'di_legende': return n(PLAYABLE.filter((c) => wonAt(p, c) >= 10).length, 9);
    case 'co_primes': return n(kills, 500);
    case 'co_fleau': return n(kills, 2000);
    case 'ne_trois': return n(PLAYABLE.filter((c) => necroWonAt(p, c) >= 0).length, 3);
    case 'ne_neuf': return n(PLAYABLE.filter((c) => necroWonAt(p, c) >= 0).length, 9);
    case 'co_bestiaire_1': case 'co_bestiaire_2': case 'co_bestiaire_3': case 'co_bestiaire_4': {
      const ids = bestiary(Number(id.slice(-1)) as 1 | 2 | 3 | 4);
      return [ids.filter((e) => p.seenEnemies.includes(e)).length, ids.length];
    }
    case 'co_alchimiste': { const ids = Object.keys(POTIONS); return [ids.filter((x) => p.seenPotions.includes(x)).length, ids.length]; }
    case 'ex_coup_maitre': return car ? n(car.all.hit, 100) : null;
    case 'ex_mur_vivant': return null;
    case 'ex_bourse': return car ? n(car.gold, 500) : null;
    case 'ex_ascete': return car ? n(car.removed, 5) : null;
    case 'ex_bon_client': return car ? n(car.spent, 600) : null;
    default: return null;
  }
}

/** Les hauts faits qui se lisent sur le profil (et sont donc aussi donnés aux joueurs actuels). */
export function profileAchievements(p: HfProfile): string[] {
  const got: string[] = [];
  const add = (id: string, ok: boolean) => { if (ok) got.push(id); };
  const kills = p.kills ?? {};
  const full = (id: string) => { const pr = hfProgress(p, id); return !!pr && pr[0] >= pr[1]; };
  add('pa_premier_pas', p.stats.runs >= 1);
  add('pa_vulkhar', (kills.vulkhar ?? 0) > 0);
  add('pa_vhaeryx', (kills.vhaeryx ?? 0) > 0);
  add('pa_yzhar', (kills.yzhar ?? 0) > 0 || p.stats.wins > 0);
  for (const id of ['pa_trois_voies', 'pa_neuf_voies', 'pa_toute_guilde', 'pa_aguerri', 'pa_pilier', 'pa_maitre_forgeron', 'pa_coffre_plein', 'di_trois_cinq', 'di_legende', 'co_primes', 'co_fleau', 'co_bestiaire_1', 'co_bestiaire_2', 'co_bestiaire_3', 'co_bestiaire_4', 'ne_trois', 'ne_neuf', 'co_alchimiste']) add(id, full(id));
  add('pa_premiere_forge', PLAYABLE.some((c) => p.classes[c]?.legendary));
  const best = Math.max(-1, ...PLAYABLE.map((c) => wonAt(p, c)));
  for (const d of [1, 3, 5, 7, 10]) add(`di_${d}`, best >= d);
  add('ne_sonneur', (kills.sonneur ?? 0) > 0);
  add('ne_recouseur', (kills.recouseur ?? 0) > 0);
  add('ne_sarvok', (kills.sarvok ?? 0) > 0);
  const bestN = Math.max(-1, ...PLAYABLE.map((c) => necroWonAt(p, c)));
  for (const d of [1, 5, 10]) add(`ne_di_${d}`, bestN >= d);
  return got;
}

/** Les hauts faits gagnés pendant une expédition (records, marques ; et, si elle est finie, sa fin). */
export function runAchievements(run: RunState): string[] {
  const r = runHfOf(run);
  const got = new Set<string>();
  for (const k of Object.keys(r.f)) if (HF_BY_ID[k]) got.add(k);
  if (r.hit >= 100) got.add('ex_coup_maitre');
  if (r.kills >= 3) got.add('ex_hecatombe');
  if (r.def >= 50) got.add('ex_mur_vivant');
  if (r.gold >= 500) got.add('ex_bourse');
  if (r.removed >= 5) got.add('ex_ascete');
  const spent = (run.choix ?? []).reduce((a, x) => a + (x.t === 'achat' ? x.prix : 0), 0);
  if (spent >= 600) got.add('ex_bon_client');
  // Vulkhar vaincu sans chute dans le chapitre I.
  const falls = (run.choix ?? []).filter((x) => x.t === 'combat' && x.fin === 'chute');
  const vulkharDown = !run.expedition && ((run.kills?.vulkhar ?? 0) > 0 || (run.act ?? 1) >= 2 || !!run.retreated);
  // Une chute : un combat perdu (avant les Flammes) ou une Flamme brûlée pour se relever.
  const risen = (run.choix ?? []).flatMap((x) => (x.t === 'feu' && x.k === 'releve' ? [x] : []));
  if (vulkharDown && !falls.some((x) => x.t === 'combat' && x.e <= 10) && !risen.some((x) => x.e <= 10)) got.add('ex_sans_egratignure');
  if (run.retreated) got.add('ex_prudence');
  if (run.sourcesQuest === 'done') got.add('co_sources');
  const victory = run.screen === 'victory' && !run.retreated;
  if (victory) {
    const wipes = fallsOf(run);
    if (wipes === 0) got.add('ex_intouchable');
    if (run.talents.length === 0) got.add('ex_sans_filet');
    if (!r.f.potion && !(run.choix ?? []).some((x) => x.t === 'combat' && (x.d?.po?.length ?? 0) > 0)) got.add('ex_abstinent');
    if (run.deck.length <= 15) got.add('ex_paquet_maigre');
    if (run.deck.length >= 40) got.add('ex_paquet_obese');
    if (run.wipesLeft === 0 && (run.falls !== undefined || (run.maxWipes ?? 0) > 0)) got.add('ex_dernier_souffle');
    if ((run.difficulty ?? 0) >= 10 && wipes === 0) got.add('di_renforces');
    if (run.classId === 'chaman' && run.reincarnated) got.add('cl_chaman_2');
  }
  // Une marque de défi de classe ne compte que pour sa classe.
  return [...got].filter((id) => !HF_BY_ID[id].classId || HF_BY_ID[id].classId === run.classId);
}

/** Accorde des hauts faits au profil : renvoie ceux qui sont nouveaux. */
export function grant(p: HfProfile, ids: string[], now = Date.now()): string[] {
  const owned = (p.hf ??= {});
  const fresh = ids.filter((id) => HF_BY_ID[id] && owned[id] === undefined);
  for (const id of fresh) owned[id] = now;
  return fresh;
}

/** Pendant l'expédition (après un combat, sur la carte) : les hauts faits déjà gagnés. Renvoie les nouveaux (pour le bandeau). */
export function grantDuringRun(p: HfProfile, run: RunState, now = Date.now()): string[] {
  const fresh = grant(p, runAchievements(run), now);
  const r = runHfOf(run);
  for (const id of fresh) if (!r.got.includes(id)) r.got.push(id);
  return fresh;
}

function bump(m: Record<string, number>, k: string, n = 1): void {
  m[k] = (m[k] ?? 0) + n;
}

/** Ce qui a fait tomber l'expédition (le dernier combat perdu), ou null. */
function fallenTo(run: RunState): string | null {
  const last = [...(run.choix ?? [])].reverse().find((x) => x.t === 'combat');
  return last && last.t === 'combat' && last.fin === 'chute' ? last.n : null;
}

/**
 * Fin d'une expédition (après awardRun) : le carnet et les hauts faits.
 * Renvoie les hauts faits gagnés pendant cette expédition (accordés avant ou maintenant) et les records battus.
 */
export function recordRun(p: HfProfile, run: RunState, sum: RunSummary, now = Date.now()): { hf: string[]; records: string[] } {
  const car = (p.carnet ??= emptyCarnet(now));
  const tally = (car.cls[run.classId] ??= emptyTally());
  const r = runHfOf(run);
  const choix = run.choix ?? [];
  const combats = choix.filter((x) => x.t === 'combat');
  const falls = combats.filter((x) => x.t === 'combat' && x.fin === 'chute');
  const victory = sum.victory;
  const back = !!run.retreated;
  const abandon = !!r.f.abandon;
  const lordsDown = victory || back ? chapterIndex(run.act ?? 1) : chapterIndex(run.act ?? 1) - 1;
  const LORDS = EXPEDITIONS[expeditionOf(run)].lords;
  const tree = mainTree(run.classId, run.talents);
  const records: string[] = [];
  for (const t of [car.all, tally]) {
    t.runs += 1;
    if (victory) t.wins += 1;
    if (back) t.back += 1;
    t.falls += falls.length;
    t.combats += run.stats.combats;
    t.elites += run.stats.elites;
    for (let i = 0; i < Math.min(lordsDown, LORDS.length); i++) bump(t.lords, LORDS[i]);
    if (victory && run.expedition === 'necropole') t.maxWonN = Math.max(t.maxWonN ?? -1, run.difficulty ?? 0);
    else if (victory && (run.difficulty ?? 0) > t.maxWon) t.maxWon = run.difficulty ?? 0;
    if (tree && t === tally) bump(t.trees, tree);
    for (const x of combats) {
      if (x.t !== 'combat' || !x.d) continue;
      for (const [id, v] of Object.entries(x.d.cj)) {
        if (!v[0]) continue;
        t.played += v[0];
        if (t === tally) bump(t.cards, id, v[0]);
      }
    }
  }
  // Les records (le carnet de toutes les classes annonce un nouveau record).
  if (sum.score > car.all.best) { if (car.all.best > 0) records.push(`Meilleur score : ${sum.score}`); car.all.best = sum.score; }
  tally.best = Math.max(tally.best, sum.score);
  if (r.hit > car.all.hit) { if (car.all.hit > 0) records.push(`Plus gros coup : ${r.hit}`); car.all.hit = r.hit; car.all.hitSrc = r.hitSrc; }
  if (r.hit > tally.hit) { tally.hit = r.hit; tally.hitSrc = r.hitSrc; }
  if (r.turn > car.all.turn) { if (car.all.turn > 0) records.push(`Dégâts en un tour : ${r.turn}`); car.all.turn = r.turn; }
  tally.turn = Math.max(tally.turn, r.turn);
  if (r.fast) {
    if (!car.all.fast || r.fast.t < car.all.fast.t) { if (car.all.fast) records.push(`Seigneur vaincu en ${r.fast.t} tours`); car.all.fast = { ...r.fast }; }
    if (!tally.fast || r.fast.t < tally.fast.t) tally.fast = { ...r.fast };
  }
  car.gold = Math.max(car.gold, r.gold);
  car.removed = Math.max(car.removed, r.removed);
  car.spent = Math.max(car.spent, choix.reduce((a, x) => a + (x.t === 'achat' ? x.prix : 0), 0));
  for (const x of falls) if (x.t === 'combat') bump(car.nemesis, x.n);
  const entry: HistoryEntry = { c: run.classId, d: run.difficulty ?? 0, r: victory ? 'v' : back ? 'r' : abandon ? 'a' : 'c', ch: chapterIndex(run.act ?? 1), s: sum.score, t: now };
  if (run.expedition === 'necropole') entry.x = 'n';
  const by = !victory && !back && !abandon ? fallenTo(run) : null;
  if (by) entry.by = by;
  car.history.unshift(entry);
  car.history.length = Math.min(car.history.length, HISTORY_SIZE);
  // Les hauts faits : ceux de l'expédition, puis ceux du profil (niveaux, victoires, coffre…).
  grantDuringRun(p, run, now);
  const fresh = grant(p, profileAchievements(p), now);
  for (const id of fresh) if (!r.got.includes(id)) r.got.push(id);
  return { hf: [...r.got], records };
}
