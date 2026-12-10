// Les ennemis de la Nécropole céleste (une expédition à part, chapitres 11 à 13 dans le moteur, affichés I à III).
// Référence : docs/actes/NECROPOLE.md (§5, §6 et §7). Les mécaniques spéciales sont dans necropole.ts.
// Les chiffres portent déjà le « départ plus dur » (la difficulté 0 vaut à peu près la difficulté 2 des Profondeurs).
import type { EnemyDef, Encounter } from './enemies';

export const ENEMIES_NECROPOLE: Record<string, EnemyDef> = {
  // --- Chapitre I : les Ponts d'os ---
  squelette_pont: {
    id: 'squelette_pont', name: 'Squelette des ponts', hpMin: 16, hpMax: 17, tags: ['mortvivant'],
    cycle: [{ kind: 'attack', dmg: 8, label: 'Coup d\'épée' }],
  },
  archer_os: {
    id: 'archer_os', name: 'Archer d\'os', hpMin: 18, hpMax: 20, tags: ['mortvivant'],
    passive: 'Au fond : tes Attaques lui infligent 25 % de moins tant qu\'un autre ennemi est en vie.',
    cycle: [
      { kind: 'attack', dmg: 6, label: 'Flèche' },
      { kind: 'attack', dmg: 6, label: 'Flèche' },
      { kind: 'attack', dmg: 3, times: 3, label: 'Volée' },
    ],
  },
  goule: {
    id: 'goule', name: 'Goule affamée', hpMin: 28, hpMax: 30, tags: ['mortvivant'],
    passive: 'Dévorer : mange un cadavre (+8 PV, +1 Puissance), s\'il y en a un.',
    cycle: [
      { kind: 'attack', dmg: 7, label: 'Griffes' },
      { kind: 'necro', act: 'devorer', label: 'Dévorer' },
    ],
  },
  spectre_vent: {
    id: 'spectre_vent', name: 'Spectre du vent', hpMin: 23, hpMax: 25, tags: ['mortvivant'],
    passive: 'Intangible un tour sur deux : tes Attaques ne le touchent pas, tes Sorts oui.',
    cycle: [
      { kind: 'curse', label: 'Hurlement', givre: 1 },
      { kind: 'attack', dmg: 8, label: 'Toucher glacé' },
    ],
  },
  porte_cloche: {
    id: 'porte_cloche', name: 'Porte-cloche', hpMin: 34, hpMax: 37, tags: ['mortvivant'],
    cycle: [
      { kind: 'attack', dmg: 9, label: 'Coup de cloche' },
      { kind: 'buff', puissance: 1, target: 'allies', cast: 'Sonnerie' },
    ],
  },
  chevalier_nuees: {
    id: 'chevalier_nuees', name: 'Chevalier des nuées', hpMin: 55, hpMax: 57, tags: ['mortvivant'],
    cycle: [
      { kind: 'attack', dmg: 14, label: 'Charge' },
      { kind: 'block', amount: 12 },
      { kind: 'attack', dmg: 10, label: 'Taillade' },
    ],
  },
  // Gardiens du chapitre I
  sentinelle_pont: {
    id: 'sentinelle_pont', name: 'La Sentinelle du pont', hpMin: 126, hpMax: 126, elite: true, tags: ['mortvivant'],
    passive: 'Retient une carte de ta main à chaque tour. Lui infliger 20 dégâts en un tour libère les cartes retenues.',
    cycle: [
      { kind: 'attack', dmg: 13, label: 'Os du pont' },
      { kind: 'block', amount: 14 },
      { kind: 'attack', dmg: 7, times: 2, label: 'Double garde' },
    ],
  },
  jumeau_suaire: {
    id: 'jumeau_suaire', name: 'Jumeau de suaire', hpMin: 69, hpMax: 69, elite: true, tags: ['mortvivant'],
    passive: 'Lié : quand un jumeau meurt, l\'autre récupère 30 PV et devient Enragé (+3 Puissance).',
    cycle: [
      { kind: 'attack', dmg: 9, label: 'Suaire' },
      { kind: 'curse', label: 'Souffle froid', givre: 1 },
      { kind: 'attack', dmg: 5, times: 2, label: 'Étreinte' },
    ],
  },
  morwen: {
    id: 'morwen', name: 'Morwen, la Pleureuse', hpMin: 109, hpMax: 109, elite: true, tags: ['mortvivant'],
    passive: 'Ses Lamentations ajoutent des Larmes à ta main (1 PV perdu par Larme gardée en fin de tour).',
    cycle: [
      { kind: 'curse', label: 'Lamentations', larmes: 2, cast: 'Lamentations' },
      { kind: 'attack', dmg: 11, label: 'Cri perçant' },
      { kind: 'heal', amount: 10, all: true, cast: 'Pleurs' },
      { kind: 'attack', dmg: 6, times: 2, label: 'Griffes' },
    ],
  },
  // Le seigneur du chapitre I et sa Cloche
  sonneur: {
    id: 'sonneur', name: 'Le Sonneur de glas', hpMin: 240, hpMax: 240, boss: true, tags: ['mortvivant'],
    passive: 'Glas : les cartes restées dans ta main gèlent (+1 coût), et il gagne 1 Puissance par carte. Une Cloche fêlée fait sauter le Glas.',
    cycle: [
      { kind: 'attack', dmg: 14, label: 'Coup de chaîne' },
      { kind: 'attack', dmg: 8, label: 'Fauche', effect: { label: 'Ralenti', ralenti: 1 } },
      { kind: 'necro', act: 'glas', label: 'Glas', uninterruptible: true },
    ],
  },
  cloche: {
    id: 'cloche', name: 'La Cloche', hpMin: 60, hpMax: 60, tags: ['construct'],
    passive: 'Ne meurt pas : à 0 PV elle est fêlée (2 tours), et le prochain Glas est sauté.',
    cycle: [{ kind: 'idle', label: 'Sonne pour les morts' }],
  },

  // --- Chapitre II : les Salles d'embaumement ---
  momie_garde: {
    id: 'momie_garde', name: 'Momie de garde', hpMin: 39, hpMax: 41, tags: ['mortvivant'],
    cycle: [
      { kind: 'attack', dmg: 6, label: 'Bandelettes', effect: { label: 'Ralenti', ralenti: 1 } },
      { kind: 'attack', dmg: 10, label: 'Coup' },
    ],
  },
  embaumeur: {
    id: 'embaumeur', name: 'Embaumeur', hpMin: 30, hpMax: 32, tags: ['humanoide'],
    passive: 'Embaumer : un allié gagne 12 blocage et 4 PV max (seul, il frappe).',
    cycle: [
      { kind: 'necro', act: 'embaumer', label: 'Embaumer' },
      { kind: 'attack', dmg: 7, label: 'Scalpel' },
    ],
  },
  rat_crypte: {
    id: 'rat_crypte', name: 'Rat de crypte', hpMin: 9, hpMax: 10, tags: [], minionFlat: 5, // le Charnier en appelle sans cesse
    cycle: [{ kind: 'attack', dmg: 3, label: 'Morsure', effect: { label: 'Peste', peste: 2 } }],
  },
  assemblage: {
    id: 'assemblage', name: 'Assemblage mineur', hpMin: 46, hpMax: 48, tags: ['assemblage'],
    cycle: [
      { kind: 'attack', dmg: 12, label: 'Hachoir' },
      { kind: 'heal', amount: 10, self: true, cast: 'Recousu' },
      { kind: 'attack', dmg: 12, label: 'Hachoir' },
    ],
  },
  porte_cercueil: {
    id: 'porte_cercueil', name: 'Porte-cercueil', hpMin: 57, hpMax: 60, tags: ['mortvivant'],
    cycle: [
      { kind: 'attack', dmg: 13, label: 'Charge' },
      { kind: 'summon', id: 'momie_garde', max: 2, label: 'Ouvrir le cercueil' },
    ],
  },
  liche_novice: {
    id: 'liche_novice', name: 'Liche novice', hpMin: 34, hpMax: 37, tags: ['mortvivant'],
    cycle: [
      { kind: 'attack', dmg: 9, label: 'Trait de givre' },
      { kind: 'curse', label: 'Mort lente', givre: 2, cast: 'Mort lente' },
    ],
  },
  // Gardiens du chapitre II
  gruthak: {
    id: 'gruthak', name: 'Gruthak, l\'Abomination', hpMin: 195, hpMax: 195, elite: true, tags: ['assemblage'],
    passive: 'Coutures à 75, 50 et 25 % : un morceau tombe ; s\'il vit 2 tours, il se recoud et rend 30 PV à Gruthak.',
    cycle: [
      { kind: 'attack', dmg: 14, label: 'Crochet' },
      { kind: 'attack', dmg: 8, times: 2, label: 'Hachoirs' },
      { kind: 'attack', dmg: 18, label: 'Écrasement' },
    ],
  },
  morceau: {
    id: 'morceau', name: 'Morceau de Gruthak', hpMin: 20, hpMax: 20, tags: ['assemblage'],
    passive: 'Rampe vers Gruthak : s\'il vit 2 tours, il se recoud et lui rend 30 PV.',
    cycle: [{ kind: 'idle', label: 'Rampe vers Gruthak' }],
  },
  matrone: {
    id: 'matrone', name: 'La Matrone des bandelettes', hpMin: 138, hpMax: 138, elite: true, tags: ['mortvivant'],
    passive: 'Emmaillote une carte de ta pioche à chaque tour. Tuer ses Momies de garde te rend les cartes.',
    cycle: [
      { kind: 'attack', dmg: 11, label: 'Bandelettes' },
      { kind: 'heal', amount: 15, cast: 'Soins des embaumeurs' },
      { kind: 'attack', dmg: 6, times: 2, label: 'Gifle' },
    ],
  },
  charnier: {
    id: 'charnier', name: 'Le Gardien du charnier', hpMin: 161, hpMax: 161, elite: true, tags: ['mortvivant'],
    passive: '+3 blocage par cadavre au début de son tour. Une carte de zone disperse les cadavres.',
    cycle: [
      { kind: 'attack', dmg: 14, label: 'Pelle' },
      { kind: 'summon', id: 'rat_crypte', max: 4, count: 2, label: 'Fouille le charnier' },
      { kind: 'attack', dmg: 8, times: 2, label: 'Ossements' },
    ],
  },
  // Le seigneur du chapitre II
  recouseur: {
    id: 'recouseur', name: 'Le Recouseur', hpMin: 276, hpMax: 276, boss: true, tags: ['mortvivant'],
    passive: 'Couture : coud les deux sbires marqués en une Abomination. Il subit +50 % de dégâts le tour où il coud.',
    passive2: 'Cousu à son Abomination : un seul corps, plus fort.',
    cycle: [
      { kind: 'attack', dmg: 6, times: 2, label: 'Scalpels' },
      { kind: 'necro', act: 'couture', label: 'Couture', uninterruptible: true },
      { kind: 'necro', act: 'injection', label: 'Injection' },
      { kind: 'necro', act: 'couture', label: 'Couture', uninterruptible: true },
    ],
    cycle2: [
      { kind: 'attack', dmg: 16, label: 'Six bras' },
      { kind: 'attack', dmg: 8, times: 3, label: 'Scalpels' },
      { kind: 'heal', amount: 15, self: true, cast: 'Points de suture' },
    ],
  },
  abomination: {
    id: 'abomination', name: 'Abomination', hpMin: 1, hpMax: 1, tags: ['assemblage'],
    passive: 'Deux sbires cousus ensemble : leurs PV restants et leurs coups additionnés.',
    cycle: [{ kind: 'attack', dmg: 0, label: 'Coups cousus' }],
  },

  // --- Chapitre III : la Cime de Sarvok ---
  champion_dechu: {
    id: 'champion_dechu', name: 'Champion déchu', hpMin: 63, hpMax: 66, tags: ['mortvivant'],
    passive: 'Copie ta dernière carte : après une Attaque, +3 dégâts ; après une Compétence, +6 blocage.',
    cycle: [
      { kind: 'attack', dmg: 14, label: 'Frappe' },
      { kind: 'block', amount: 15 },
      { kind: 'attack', dmg: 8, times: 2, label: 'Frappe double' },
    ],
  },
  gardien_glace: {
    id: 'gardien_glace', name: 'Gardien de glace', hpMin: 46, hpMax: 48, tags: ['construct'], resist: 'attaques',
    cycle: [{ kind: 'attack', dmg: 10, label: 'Coup glacé', effect: { label: 'Ralenti', ralenti: 1 } }],
  },
  ame_liee: {
    id: 'ame_liee', name: 'Âme liée', hpMin: 21, hpMax: 22, tags: ['mortvivant'],
    passive: 'Son Drain soigne Sarvok de 6 PV, s\'il est là.',
    cycle: [
      { kind: 'curse', label: 'Plainte', givre: 1 },
      { kind: 'necro', act: 'drain', label: 'Drain', dmg: 6 },
    ],
  },
  necromancien: {
    id: 'necromancien', name: 'Nécromancien', hpMin: 39, hpMax: 41, tags: ['humanoide'],
    cycle: [
      { kind: 'attack', dmg: 9, label: 'Trait de l\'ombre' },
      { kind: 'necro', act: 'relever', label: 'Relever', cast: 'Relever' },
    ],
  },
  wyrm_os: {
    id: 'wyrm_os', name: 'Wyrm d\'os', hpMin: 80, hpMax: 85, tags: ['mortvivant', 'dragon'],
    cycle: [
      { kind: 'attack', dmg: 6, label: 'Souffle glacé', effect: { label: 'Givremort', givre: 1 } },
      { kind: 'attack', dmg: 16, label: 'Morsure' },
    ],
  },
  // Gardiens du chapitre III
  garde_trone: {
    id: 'garde_trone', name: 'Garde du trône', hpMin: 80, hpMax: 80, elite: true, tags: ['mortvivant'],
    passive: 'Tant que les trois gardes vivent, ils ont 1 Puissance chacun.',
    cycle: [
      { kind: 'attack', dmg: 8, label: 'Hallebarde' },
      { kind: 'block', amount: 8 },
      { kind: 'attack', dmg: 5, times: 2, label: 'Frappe du trône' },
    ],
  },
  vaelith: {
    id: 'vaelith', name: 'Vaelith, la Captive de glace', hpMin: 172, hpMax: 172, elite: true, tags: ['humanoide'],
    passive: 'Sous 50 % de PV, elle se libère : le combat s\'arrête, elle te soigne de 20 PV et te donne un objet rare.',
    cycle: [
      { kind: 'attack', dmg: 14, label: 'Lame gelée' },
      { kind: 'curse', label: 'Chaînes de glace', givre: 2 },
      { kind: 'attack', dmg: 7, times: 3, label: 'Tourbillon' },
    ],
  },
  oeil_necropole: {
    id: 'oeil_necropole', name: 'L\'Œil de la Nécropole', hpMin: 150, hpMax: 150, elite: true, tags: ['aberration'],
    passive: 'Retourne la carte du dessus de ta pioche contre toi : une Attaque te frappe (8), sinon il gagne 10 blocage.',
    cycle: [
      { kind: 'necro', act: 'retourner', label: 'Retourner' },
      { kind: 'attack', dmg: 12, label: 'Regard' },
      { kind: 'necro', act: 'retourner', label: 'Retourner' },
      { kind: 'attack', dmg: 5, times: 3, label: 'Rayons' },
    ],
  },
  // Le seigneur du chapitre III
  sarvok: {
    id: 'sarvok', name: 'L\'Archiliche Sarvok', hpMin: 340, hpMax: 340, boss: true, tags: ['mortvivant'],
    passive: 'L\'armée de la Nécropole : il ne peut pas être ciblé pendant 4 tours, ou jusqu\'à 12 morts.',
    passive2: 'Domination : il s\'empare d\'un de tes sorts et le retourne contre toi. Sous 40 %, ses Gardiens de glace le protègent.',
    cycle: [{ kind: 'summon', id: 'squelette_pont', max: 6, count: 2, label: 'Lever l\'armée' }],
    cycle2: [
      { kind: 'attack', dmg: 18, label: 'Éclair de givre', cast: 'Éclair de givre' },
      { kind: 'attack', dmg: 12, label: 'Trait de l\'ombre' },
      { kind: 'necro', act: 'domination', label: 'Domination', uninterruptible: true },
      { kind: 'necro', act: 'detonation', label: 'Détonation de mana', dmg: 6 },
    ],
  },
};

// --- Les rencontres ---

/** Chapitre I : packs faciles (étapes 1 à 4). */
export const EASY_ENCOUNTERS_11: Encounter[] = [
  { kind: 'combat', name: 'Les squelettes des ponts', enemies: ['squelette_pont', 'squelette_pont', 'squelette_pont'] },
  { kind: 'combat', name: 'Les archers d\'os', enemies: ['squelette_pont', 'archer_os', 'archer_os'] },
  { kind: 'combat', name: 'La goule et ses proies', enemies: ['squelette_pont', 'goule', 'squelette_pont'] },
  { kind: 'combat', name: 'Le spectre du vent', enemies: ['spectre_vent', 'squelette_pont'] },
];
/** Chapitre I : packs difficiles (étapes 6 à 8). */
export const HARD_ENCOUNTERS_11: Encounter[] = [
  { kind: 'combat', name: 'Le chevalier des nuées', enemies: ['archer_os', 'chevalier_nuees', 'squelette_pont'] },
  { kind: 'combat', name: 'Le porte-cloche', enemies: ['squelette_pont', 'porte_cloche', 'squelette_pont', 'archer_os'] },
  { kind: 'combat', name: 'Les spectres et la goule', enemies: ['spectre_vent', 'goule', 'spectre_vent'] },
  { kind: 'combat', name: 'La garde du pont', enemies: ['chevalier_nuees', 'porte_cloche'] },
];
export const ELITE_ENCOUNTERS_11: Encounter[] = [
  { kind: 'combat', name: 'La Sentinelle du pont', enemies: ['sentinelle_pont'], enrageTurn: 9, loot: 'sentinelle_pont' },
  { kind: 'combat', name: 'Les Jumeaux de suaire', enemies: ['jumeau_suaire', 'jumeau_suaire'], enrageTurn: 9, loot: 'jumeaux_suaire' },
  { kind: 'combat', name: 'Morwen, la Pleureuse', enemies: ['squelette_pont', 'morwen', 'squelette_pont'], enrageTurn: 9, loot: 'morwen' },
];
export const BOSS_ENCOUNTER_11: Encounter = { kind: 'combat', name: 'Le Sonneur de glas', enemies: ['cloche', 'sonneur'], enrageTurn: 14 };
export const HIDDEN_FIGHTS_11: Encounter[] = [
  { kind: 'combat', name: 'L\'embuscade du pont', enemies: ['squelette_pont', 'squelette_pont', 'archer_os'], ambush: true },
  { kind: 'combat', name: 'Le fantôme du sonneur', enemies: ['spectre_vent', 'spectre_vent'], bonusItem: 'rare' },
];

/** Chapitre II. */
export const EASY_ENCOUNTERS_12: Encounter[] = [
  { kind: 'combat', name: 'Les rats de crypte', enemies: ['rat_crypte', 'rat_crypte', 'rat_crypte', 'rat_crypte'] },
  { kind: 'combat', name: 'Les momies de garde', enemies: ['momie_garde', 'momie_garde'] },
  { kind: 'combat', name: 'L\'embaumeur', enemies: ['momie_garde', 'embaumeur'] },
  { kind: 'combat', name: 'L\'assemblage mineur', enemies: ['rat_crypte', 'assemblage', 'rat_crypte'] },
];
export const HARD_ENCOUNTERS_12: Encounter[] = [
  { kind: 'combat', name: 'Le porte-cercueil', enemies: ['porte_cercueil', 'embaumeur'] },
  { kind: 'combat', name: 'La liche novice', enemies: ['momie_garde', 'liche_novice', 'momie_garde'] },
  { kind: 'combat', name: 'Les assemblages', enemies: ['assemblage', 'embaumeur', 'assemblage'] },
  { kind: 'combat', name: 'La nuée et la liche', enemies: ['rat_crypte', 'rat_crypte', 'liche_novice', 'rat_crypte', 'rat_crypte'] },
];
export const ELITE_ENCOUNTERS_12: Encounter[] = [
  { kind: 'combat', name: 'Gruthak, l\'Abomination', enemies: ['gruthak'], enrageTurn: 9, loot: 'gruthak' },
  { kind: 'combat', name: 'La Matrone des bandelettes', enemies: ['momie_garde', 'matrone', 'momie_garde'], enrageTurn: 9, loot: 'matrone' },
  { kind: 'combat', name: 'Le Gardien du charnier', enemies: ['rat_crypte', 'charnier', 'rat_crypte'], enrageTurn: 9, loot: 'charnier' },
];
export const BOSS_ENCOUNTER_12: Encounter = {
  kind: 'combat', name: 'Le Recouseur', enemies: ['momie_garde', 'recouseur', 'assemblage', 'momie_garde'], enrageTurn: 16,
};
export const HIDDEN_FIGHTS_12: Encounter[] = [
  { kind: 'combat', name: 'La table renversée', enemies: ['assemblage', 'rat_crypte', 'rat_crypte'], ambush: true },
  { kind: 'combat', name: 'Les cuves', enemies: ['assemblage', 'assemblage'], bonusItem: 'rare' },
];

/** Chapitre III. */
export const EASY_ENCOUNTERS_13: Encounter[] = [
  { kind: 'combat', name: 'Les âmes liées', enemies: ['ame_liee', 'ame_liee', 'ame_liee'] },
  { kind: 'combat', name: 'Le gardien de glace', enemies: ['gardien_glace', 'ame_liee'] },
  { kind: 'combat', name: 'Le nécromancien', enemies: ['squelette_pont', 'necromancien', 'squelette_pont'] },
  { kind: 'combat', name: 'Le champion déchu', enemies: ['champion_dechu'] },
];
export const HARD_ENCOUNTERS_13: Encounter[] = [
  { kind: 'combat', name: 'Le wyrm d\'os', enemies: ['ame_liee', 'wyrm_os', 'ame_liee'] },
  { kind: 'combat', name: 'Les champions déchus', enemies: ['champion_dechu', 'necromancien'] },
  { kind: 'combat', name: 'La garde de glace', enemies: ['gardien_glace', 'necromancien', 'gardien_glace'] },
  { kind: 'combat', name: 'Le champion et le wyrm', enemies: ['champion_dechu', 'wyrm_os'] },
];
export const ELITE_ENCOUNTERS_13: Encounter[] = [
  { kind: 'combat', name: 'La Garde du trône', enemies: ['garde_trone', 'garde_trone', 'garde_trone'], enrageTurn: 9, loot: 'garde_trone' },
  { kind: 'combat', name: 'Vaelith, la Captive de glace', enemies: ['vaelith'], enrageTurn: 9, loot: 'vaelith' },
  { kind: 'combat', name: 'L\'Œil de la Nécropole', enemies: ['oeil_necropole'], enrageTurn: 9, loot: 'oeil_necropole' },
];
export const BOSS_ENCOUNTER_13: Encounter = { kind: 'combat', name: 'L\'Archiliche Sarvok', enemies: ['sarvok'], enrageTurn: 17 };
export const HIDDEN_FIGHTS_13: Encounter[] = [
  { kind: 'combat', name: 'Les morts se lèvent', enemies: ['squelette_pont', 'necromancien', 'goule'], ambush: true },
  { kind: 'combat', name: 'Le champion gelé', enemies: ['champion_dechu', 'gardien_glace'], bonusItem: 'rare' },
];

/** Le chapitre (11 à 13) d'un ennemi de la Nécropole, pour les archives : le premier où il apparaît. */
export function necroChapter(id: string): number {
  const lists: [number, Encounter[]][] = [
    [11, [...EASY_ENCOUNTERS_11, ...HARD_ENCOUNTERS_11, ...ELITE_ENCOUNTERS_11, BOSS_ENCOUNTER_11]],
    [12, [...EASY_ENCOUNTERS_12, ...HARD_ENCOUNTERS_12, ...ELITE_ENCOUNTERS_12, BOSS_ENCOUNTER_12]],
    [13, [...EASY_ENCOUNTERS_13, ...HARD_ENCOUNTERS_13, ...ELITE_ENCOUNTERS_13, BOSS_ENCOUNTER_13]],
  ];
  for (const [act, encs] of lists) if (encs.some((e) => e.enemies.includes(id))) return act;
  // Ceux qui n'arrivent qu'en cours de combat : les morceaux de Gruthak, les Abominations du Recouseur.
  return id === 'morceau' || id === 'abomination' ? 12 : 13;
}
