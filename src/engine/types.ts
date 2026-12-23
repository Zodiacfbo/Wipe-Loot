// Types partagés par le moteur de jeu. Tout l'état est sérialisable en JSON,
// pour pouvoir être sauvegardé tel quel (navigateur aujourd'hui, Firebase plus tard).
import type { Encounter } from './enemies';
import type { Equipment, ItemEffects, SlotKey } from './items';
import type { ActMap } from './map';
import type { RunSummary } from './progression';

export type Rarity = 'depart' | 'commune' | 'peu_commune' | 'rare' | 'epique' | 'statut';
export type CardType = 'Attaque' | 'Compétence' | 'Pouvoir' | 'Sort' | 'Malédiction' | 'Statut';

/** Les familiers du Démoniste. */
export type PetId = 'diablotin' | 'rodeur';
/** Les démons majeurs (Démonologie) : temporaires, en plus du familier. */
export type MajorId = 'succube' | 'molosse' | 'rodeur';

/** Un effet de dégâts sur la durée du Démoniste (Corruption, Immolation, Malédiction de souffrance…). */
export interface Dot {
  id: string;
  dmg: number;
  turns: number;
  /** Dégâts en plus à chaque tick (Malédiction de souffrance). */
  grow?: number;
  /** PV rendus au lanceur à chaque tick (Toucher vampirique, Peste mentale). */
  heal?: number;
}
/** L'école de magie d'une carte du Mage. */
export type School = 'arcane' | 'feu' | 'givre' | 'sacre' | 'ombre';
export type Posture = 'combat' | 'berserker' | 'defensive';

export interface CardInstance {
  uid: number;
  id: string;
  upgraded: boolean;
  /** Hallucination (acte 3) : la carte du deck dont elle prend l'apparence. */
  mimic?: string;
  /** Nécropole (le Glas) : Gelée, elle coûte 1 de plus jusqu'à ce qu'elle soit jouée. */
  gele?: boolean;
}

export interface EnemyBuffs {
  puissance: number;
  demoralise: number; // tours restants : inflige 25 % de dégâts en moins
  ralenti: number; // tours restants : gagne 25 % de blocage en moins
  armureFracassee: number; // tours restants : subit 50 % de dégâts en plus
  saignement: number; // dégâts par tour
  saignementTours: number;
  /** Apeuré (Cri d'intimidation) : ne fait rien à son prochain tour. */
  peur?: number;
  /** Mage — Brûlure : dégâts au début du tour de l'ennemi, puis −1. */
  brulure?: number;
  /** Démoniste — Démoralisé est aussi utilisé par la Malédiction de faiblesse ; Ralenti par la Malédiction de fatigue. */
  /** Mage — Gel : à 5 cumuls, l'ennemi devient Gelé. */
  gel?: number;
  /** Voleur — Poison : dégâts en plus à chaque Attaque qui le touche, puis −1 à la fin de son tour. */
  poison?: number;
  /** Paladin — Censure : dégâts égaux aux cumuls au début de son tour (consommée par le Jugement du Sceau de vengeance). */
  censure?: number;
}

/** Chasseur : le compagnon, les Esprits animaux et les Pièges. */
export type CompanionId = 'loup' | 'ours' | 'raptor';
export type AspectId = 'aigle' | 'tortue' | 'guepard';
export type TrapId = 'givrant' | 'immolation' | 'venin' | 'explosif';
export interface Trap {
  id: TrapId;
  /** Les dégâts (ou le DoT) du Piège, amélioration comprise. */
  value: number;
}

/** Chaman : les éléments des totems, et les totems eux-mêmes. */
export type ElementId = 'terre' | 'feu' | 'eau' | 'air';
export interface Totem {
  id: string;
  /** La valeur principale du totem (dégâts, blocage, soin…), amélioration comprise. */
  value: number;
  /** Une seconde valeur (Totem de l'orage : bonus aux Sorts ; Totem de source : blocage). */
  value2?: number;
  /** Tours restants pour un totem temporaire (Totem de mana, Totem de glèbe). */
  turns?: number;
  /** Renforts : le même totem reposé (0 à 2), +50 % de ses valeurs par renfort. */
  stacks?: number;
}

/** Druide : les quatre formes. */
export type FormId = 'normale' | 'ours' | 'felin' | 'astrale';

/** Paladin : les trois Auras fixes (refonte « Puissance sacrée », 27 novembre 2026). */
export type AuraId = 'devotion' | 'vindicte' | 'concentration';

export type Intent =
  | {
      kind: 'attack'; dmg: number; times?: number; addZone?: number; cast?: string;
      /** Le nom de l'attaque (affiché sous l'intention). */
      label?: string;
      /** Acte 3 (Regard du dieu) : dégâts en plus si le joueur a 5 Folie ou plus. */
      madBonus?: number;
      /** Frappe perçante : ignore le blocage. */
      pierce?: boolean;
      /** Incantation impossible à interrompre. */
      uninterruptible?: boolean;
      /** Le joueur pioche autant de cartes en moins à son prochain tour. */
      drawPenalty?: number;
      /** Les dégâts augmentent de cette valeur à chaque utilisation. */
      grow?: number;
      /** Vole cet or si l'attaque fait perdre des PV (Gobelin mimique). */
      stealGold?: number;
      /** Un Souffle de dragon (acte 2) : non interruptible, réduit par l'Écaille d'Ysolde. */
      breath?: boolean;
      /** Un effet en plus des dégâts (Toxine, Peste, Ralenti…). */
      effect?: PlayerCurse & { label: string };
    }
  | { kind: 'block'; amount: number; cast?: string }
  | { kind: 'buff'; puissance: number; target: 'allies' | 'self'; cast?: string }
  | { kind: 'heal'; amount: number; cast?: string; self?: boolean; /** Soigne tous ses alliés (Soins royaux). */ all?: boolean }
  /** Une malédiction ou un effet sur le joueur, sans dégâts. */
  | { kind: 'curse'; label: string; cast?: string } & PlayerCurse
  /** Rappelle un add (jusqu'à `max` en vie). */
  | { kind: 'summon'; id: string; max: number; label: string; cast?: string; count?: number }
  /** L'ennemi ne peut plus être ciblé jusqu'à son prochain tour (Envol : seulement par les Attaques à cible unique). */
  | { kind: 'blink'; cast?: string; flight?: boolean }
  /** L'ennemi ne fait rien (Œuf de dragon). */
  | { kind: 'idle'; label: string; cast?: string }
  /** Des Œufs éclosent : l'ennemi lui-même (`self`), ou `count` Œufs du combat (`all` : tous). */
  | { kind: 'hatch'; label: string; self?: boolean; count?: number | 'all'; cast?: string }
  /** Grizzik : une potion tirée au hasard (annoncée un tour à l'avance). */
  | { kind: 'potion'; potion: string; label: string; cast?: string }
  /** Acte 3 : l'ennemi s'enfouit dans le sable pendant `turns` tours (Ensevelissement). */
  | { kind: 'burrow'; turns: number; label: string; cast?: string }
  /** La Nécropole céleste : une mécanique propre (necropole.ts). */
  | { kind: 'necro'; act: NecroAct; label: string; cast?: string; uninterruptible?: boolean; dmg?: number };

/** Les mécaniques de la Nécropole qui passent par une intention. */
export type NecroAct = 'glas' | 'couture' | 'injection' | 'embaumer' | 'devorer' | 'drain' | 'relever' | 'retourner' | 'domination' | 'detonation';

/** Ce qu'une malédiction ennemie fait au joueur. */
export interface PlayerCurse {
  demoralise?: number; // tours : tes Attaques infligent 25 % de dégâts en moins
  impie?: number; // tours : ta première carte de chaque tour coûte 1 de plus
  arcane?: number; // tours : tes Sorts coûtent 1 de plus
  manaBurn?: number; // énergie en moins au prochain tour
  panic?: number; // cartes Paniquées au prochain tour
  fardeau?: number; // Fardeaux ajoutés à la pioche
  bomb?: number; // Bombes vivantes ajoutées à la main
  // Acte 2
  toxine?: number; // tours : 2 dégâts au début de ton tour
  peste?: number; // tours : tes soins sont réduits de moitié
  ralenti?: number; // tours : tu gagnes 25 % de blocage en moins
  fracasse?: number; // tours : tu subis 50 % de dégâts en plus
  ombre?: number; // cumuls d'Ombre rongeuse : +2 dégâts par attaque reçue, jusqu'à la fin du combat
  discard?: number; // cartes défaussées au hasard au début de ton prochain tour
  cendres?: number; // cartes Cendres ajoutées à la main
  energyLoss?: number; // énergie en moins au prochain tour
  affliction?: boolean; // une Affliction de sang au hasard (Prismagor)
  lignee?: boolean; // Malédiction de lignée (Vhaeryx), selon la classe
  // Acte 3
  folie?: number; // Folie gagnée (voir folie.ts)
  sable?: number; // cartes Sable ajoutées à la pioche
  sableHand?: number; // cartes Sable ajoutées à la main (Tempête de sable)
  hallucinations?: number; // Hallucinations ajoutées à la main (Vision partagée)
  domination?: boolean; // Domination mentale : pendant ton prochain tour, ta première Attaque te vise toi-même
  // Nécropole
  givre?: number; // tours de Givremort en plus (il s'ajoute à celui en cours)
  larmes?: number; // Larmes ajoutées à la main (Morwen)
  // Yzhar
  petStun?: number; // le Rayon oculaire rebondit sur ton familier, qui est étourdi X tour
  regard?: number; // Regard sombre : X tours, 12 dégâts à la fin de ton tour si tu ne te mets pas à couvert
  swallow?: boolean; // Avaler : tu passes 2 tours dans les entrailles d'Yzhar
  /** Incantation impossible à interrompre (Regard sombre, Avaler). */
  uninterruptible?: boolean;
}

/** Les malédictions actives sur le joueur. */
export interface PlayerDebuffs {
  demoralise: number;
  impie: number;
  arcane: number;
  manaBurn: number;
  panic: number;
  toxine?: number;
  peste?: number;
  ralenti?: number;
  fracasse?: number;
  ombre?: number;
  discard?: number;
  /** Afflictions de sang portées (rouge, bleue, verte, noire, bronze). */
  afflictions?: string[];
  /** Transformé (les 5 Afflictions) : tu perds ton prochain tour. */
  transformed?: boolean;
  /** Malédiction de lignée : tours restants. */
  lignee?: number;
  /** Potion de transmutation de Grizzik : cartes de la prochaine main changées en Fioles instables. */
  transmute?: number;
}

/** Les contraintes de difficulté appliquées aux ennemis d'un combat. */
export interface CombatMods {
  normalHp: number;
  /** PV ajoutés à chaque ennemi normal avant le pourcentage (la Nécropole). */
  normalFlat?: number;
  minionFlat?: number;
  eliteHp: number;
  bossHp: number;
  normalDmg: number;
  eliteDmg: number;
  bossDmg: number;
  enrageEarlier: number;
  bossEnrageEarlier: number;
  normalPuissance: number;
  elitePuissance: number;
  bossPuissance: number;
  /** Nécropole : tours de Givremort au début de chaque combat (0 ailleurs). */
  frost?: number;
  /** Nécropole, niveau 9 : un sbire sur quatre se relève à la moitié de ses PV. */
  undeadRise?: boolean;
  /** Nécropole, niveau 10 : la mécanique des seigneurs arrive un tour plus tôt. */
  lordHaste?: boolean;
  /** Part de la hausse des PV de base des Profondeurs (« Le début du jeu ») ; absent = toute la hausse. */
  hpRaise?: number;
}

export interface EnemyState {
  uid: number;
  /** Mage, Gel endurci au froid : nombre de fois où il a été Gelé dans ce combat (+1 au seuil chaque fois). */
  freezes?: number;
  /** Chasseur : les Pièges posés sur cet ennemi (un seul de chaque type), dans l'ordre où ils partiront. */
  traps?: Trap[];
  /** Chasseur : pris par un Piège givrant, il perd l'action qu'il commençait. */
  trapFrozen?: boolean;
  defId: string;
  name: string;
  hp: number;
  maxHp: number;
  block: number;
  buffs: EnemyBuffs;
  step: number; // position dans la séquence d'intentions
  /** Le dernier tour où il a fini d'agir (les Flammes : ceux qui n'ont pas agi perdent leur action). */
  actedTurn?: number;
  intent: Intent;
  interrupted: boolean; // l'incantation en cours a été interrompue
  delayed: boolean; // l'incantation est retardée d'un tour
  dead: boolean;
  /** Phase du combat de boss (1 par défaut). */
  phase?: number;
  /** Tours restants sous la lave : l'ennemi ne peut pas être ciblé ni blessé. */
  submerged?: number;
  /** Yzhar : l'ennemi est resté dehors pendant que tu es dans ses entrailles. */
  outside?: boolean;
  /** Compteur d'utilisations (attaques qui grandissent). */
  counter?: number;
  /** Clignement : ne peut pas être ciblé jusqu'à son prochain tour. */
  untargetable?: boolean;
  /** Acte 3, Ensevelissement : tours restants sous le sable (ne peut pas être ciblé ; les DoT et les zones le touchent). */
  buried?: number;
  /** Molosse de Krâgg : se relève dans ce nombre de tours. */
  reviveIn?: number;
  /** Vulkhar affaibli par l'Eau des profondeurs : son premier Marteau des flammes arrive un tour plus tard. */
  delayHammer?: boolean;
  /** Saldris : bouclier actif (renvoie 50 % des dégâts de ce type). */
  shield?: 'coups' | 'sorts';
  /** Saldris s'est rendu, ou un Molosse s'est enfui : il n'est plus là. */
  gone?: boolean;
  /** Désarmement : n'attaque pas à son prochain tour (un boss : −30 % de dégâts). */
  disarmed?: boolean;
  /** Frappe mortelle : ne peut plus être soigné. */
  noHeal?: boolean;
  /** Acte 2 — Envol : ne peut pas être ciblé par une Attaque à cible unique jusqu'à son prochain tour. */
  flying?: boolean;
  /** Démoniste : ses DoT, ses Malédictions (ids) et leurs effets. */
  dots?: Dot[];
  curses?: string[];
  /** Malédiction de fatigue : ses attaques infligent X dégâts de moins (tours restants dans `fatigueTurns`). */
  fatigue?: number;
  fatigueTurns?: number;
  /** Malédiction des éléments : +X % de dégâts des Sorts (tours restants). */
  elements?: number;
  elementsTurns?: number;
  /** Malédiction des langages : ses prochaines Incantations prennent un tour de plus. */
  tongues?: number;
  /** Hantise : tes DoT infligent +50 % pendant ce nombre de tours. */
  haunted?: number;
  /** Asservissement : combat pour toi pendant ce nombre de tours. */
  enslaved?: number;
  /** Démoniste : une Graine de corruption (elle explose à sa mort ou quand le compte tombe à 0) et ce qu'elle laisse aux autres. */
  seed?: { turns: number; dmg: number; dot: number; dotTurns: number };
  /** Mutation (Chimère d'essai) : tirée au début du combat, active sous 50 % de PV. */
  mutations?: string[];
  mutated?: boolean;
  /** Serviteur rapiécé, Ossyrax : s'est déjà relevé une fois. */
  revived?: boolean;
  /** Prismagor : ses deux Souffles, tirés au début du combat. */
  breaths?: string[];
  /** Grizzik : effets de potion en cours. */
  giant?: number;
  haste?: boolean;
  /** Gelé : un ennemi normal perd son prochain tour ('skip'), un boss voit sa prochaine attaque réduite de moitié ('half'). */
  gele?: 'skip' | 'half';
  /** Métamorphose : transformé en mouton (ne fait rien) pendant ce nombre de tours, ou jusqu'à ce qu'il subisse des dégâts. */
  mouton?: number;
  /** Voleur — Contrôlé (Coup aux reins, Coup bas) : ne fait rien pendant ce nombre de tours. */
  stun?: number;
  /** Voleur — Assommé : ne fait rien pendant ce nombre de tours, ou jusqu'à ce qu'il subisse des dégâts. */
  sap?: number;
  /** Voleur — Vendetta : tes Attaques contre lui infligent +50 % et appliquent 2 Poison de plus. */
  vendetta?: boolean;
  // --- Acte 3 : les boss secondaires d'Irem ---
  /** Méhkar et ses Copies : on ne sait pas qui est qui tant qu'il n'a pas été touché. */
  masked?: boolean;
  /** Méhkar : paliers de Copies déjà franchis (75 %, 50 %, 25 %). */
  splits?: number;
  /** Rois-Jumeaux : immunité actuelle (elle s'échange tous les 3 tours). */
  immune?: 'attaques' | 'sorts';
  /** Rois-Jumeaux : se relève dans ce nombre de tours si son jumeau vit encore. */
  twinRevive?: number;
  /** Triade de la Ruche : Vengeance royale (+50 % de dégâts). */
  vengeance?: boolean;
  /** Limon : cumuls de Figeage, et tours Figé restants (n'agit plus, double dégâts). */
  figeage?: number;
  fige?: number;
  /** Les débuffs vus au dernier contrôle (Figeage, Fiole de limon, Bague primordiale). */
  debuffSnap?: Record<string, number>;
  /** Vient de resurgir du sable (Dent de Gharul). */
  surfaced?: boolean;
  /** Sartaq : Suprématie suspendue pendant ce nombre de tours (Cristal d'obsidienne). */
  suspended?: number;
  // --- La Nécropole céleste (necropole.ts) ---
  /** Niveau 9 : se relèvera à la moitié de ses PV la première fois qu'il meurt. */
  rise?: boolean;
  /** Un compte à rebours (le Glas du Sonneur, la Couture du Recouseur, la Domination de Sarvok, la Cloche fêlée). */
  timer?: number;
  /** La Cloche fêlée : tours avant qu'elle soit réparée. */
  cracked?: number;
  /** Intangible (Spectre du vent) : les Attaques ne le touchent pas. */
  intangible?: boolean;
  /** Nécropole : une résistance propre à cet ennemi, qui remplace celle de sa fiche ('aucune' : sans résistance). Les Gardiens de Sarvok. */
  resist?: 'sorts' | 'attaques' | 'aucune';
  /** Abomination : les ennemis cousus en lui (ids), dont il additionne les coups ; les deux sbires annoncés pour la Couture. */
  sewn?: string[];
  stitch?: number[];
  /** Morceau de Gruthak : tours avant de se recoudre à lui. */
  rejoin?: number;
  /** Gruthak : coutures déjà franchies (75, 50, 25 %). */
  seams?: number;
  /** La Sentinelle du pont : la carte retenue (uid) et les dégâts qu'elle a subis ce tour-ci. */
  held?: number;
  hurtThisTurn?: number;
  /** Sarvok : les morts de la phase 1. */
  deaths?: number;
}

export interface PlayerState {
  hp: number;
  maxHp: number;
  block: number;
  energy: number;
  maxEnergy: number;
  rage: number;
  maxRage: number;
  posture: Posture;
  postureChanged: boolean;
  puissance: number;
  ignorerDouleur: boolean;
  blockedFullAttack: boolean;
  /** Cartes en moins à piocher au prochain tour (Marteau des flammes). */
  drawPenalty: number;
  /** +1 blocage par point sur chaque carte qui donne du blocage. */
  robustesse: number;
  /** Malédictions des ennemis (Morvax, Croc-de-lave, Vossk, Zhaal). */
  debuffs?: PlayerDebuffs;
  /** Sorts de barre actifs jusqu'au prochain tour. */
  temerite?: boolean;
  rempart?: boolean;
  fearless?: boolean;
  /** Fureur suicidaire : tours restants (+50 % aux Attaques, +25 % de dégâts subis). */
  fureur?: number;
  /** Parade ripostée : dégâts renvoyés à la prochaine attaque reçue. */
  riposte?: number;
  /** Enragé : bonus de dégâts de la prochaine Attaque. */
  enrageReady?: number;
  /** Guerrier : blocage gagné ce tour-ci (Heurt de bouclier). */
  blockGained?: number;
  /** Mage — charges arcaniques (0 à `maxCharges`). */
  charges?: number;
  maxCharges?: number;
  /** Pouvoir des arcanes : Sorts +50 % ce tour-ci. */
  arcanePower?: boolean;
  /** Carapace de glace : immunisé à tous les dégâts jusqu'au prochain tour. */
  iceBlock?: boolean;
  /** Bouclier de mana : s'il reste du blocage au début du prochain tour, pioche 1 carte. */
  manaShield?: boolean;
  /** Distorsion temporelle : au prochain tour, +1 énergie et 2 cartes de plus. */
  distortion?: boolean;
  /** Réflexion des sorts : une incantation qui te frappe ce tour-ci renvoie la moitié de ses dégâts. */
  spellReflect?: boolean;
  /** Bouclier de feu ancestral : Brûlure appliquée à chaque attaquant jusqu'au prochain tour. */
  fireShield?: number;
  /** Voleur — Évasion : les Attaques ennemies infligent 50 % de dégâts en moins jusqu'au prochain tour. */
  evasion?: boolean;
  /** Paladin — Bouclier divin : tes Attaques infligent 50 % de dégâts en moins ce tour-ci. */
  divineShield?: boolean;
}

export interface SpellState {
  id: string;
  cooldown: number;
}

export type CombatPhase = 'player' | 'victory' | 'defeat';

/** Qui est concerné par un événement : le joueur, ou un ennemi (par son uid). */
export type FxTarget = 'player' | number;

/** Événements produits par le moteur pour que l'interface puisse les animer. */
export type FxEvent =
  | { kind: 'hit'; from: FxTarget; to: FxTarget; amount: number; blocked: number; ranged: boolean; /** Part absorbée par l'Égide du Prêtre (après le blocage). */ aegis?: number }
  | { kind: 'tick'; who: FxTarget; amount: number; label: string; /** Part encaissée par le blocage (joueur). */ blocked?: number; /** Part absorbée par l'Égide du Prêtre. */ aegis?: number }
  | { kind: 'block'; who: FxTarget; amount: number }
  | { kind: 'buff'; who: FxTarget; label: string }
  | { kind: 'heal'; from: FxTarget; to: FxTarget; amount: number }
  | { kind: 'interrupt'; who: number }
  | { kind: 'death'; who: number }
  | { kind: 'banner'; text: string };

export interface CombatState {
  /** La catégorie du combat pour la difficulté : un sbire appelé par un gardien ou un seigneur suit son taux (5 décembre 2026). */
  tier?: 'normal' | 'elite' | 'boss';
  /** Le bilan détaillé du combat (combatlog.ts) : cartes, sorts, potions, dégâts infligés et reçus. */
  cs?: import('./combatlog').CombatStats;
  /** Les hauts faits pendant le combat (hftrack.ts) : records et marques. */
  hf?: import('./hftrack').CombatHF;
  /** Acte 3 : la Folie du joueur (0 à 10), et la Crise de folie qui lui fera perdre son prochain tour. */
  folie?: number;
  crisis?: boolean;
  /** Domination mentale (Méhkar) : ta prochaine Attaque te vise toi-même. */
  dominated?: boolean;
  /** Yzhar : tours restants dans ses entrailles, Regard sombre, mise à couvert, Carapace tombée, familier étourdi. */
  swallowed?: number;
  /** Les dégâts dans le temps sont en train de tomber (ils passent sous la Carapace divine). */
  dotTicking?: boolean;
  regard?: number;
  covered?: boolean;
  carapaceDown?: number;
  petStunned?: number;
  /** Couronne d'Irem : le premier tour du combat est sauté. */
  skipTurn?: boolean;
  /** Butin d'Irem, une fois par tour ou par combat : Bague du lien royal, Bague des reflets, Larme du rêveur. */
  mixDrawUsed?: boolean;
  spellTwiceUsed?: boolean;
  dreamEnergyUsed?: boolean;
  turn: number;
  phase: CombatPhase;
  player: PlayerState;
  enemies: EnemyState[];
  draw: CardInstance[];
  hand: CardInstance[];
  discard: CardInstance[];
  exhaust: CardInstance[];
  spells: SpellState[];
  enrageTurn: number | null;
  log: string[];
  fx?: FxEvent[];
  /** Effets de l'équipement porté, calculés au début du combat. */
  gear?: ItemEffects;
  firstAttackDone?: boolean;
  /** Potion de protection contre le feu : les Zones de feu ne font plus de dégâts. */
  fireProof?: boolean;
  /** Cartes Paniquées (uid) : injouables ce tour-ci. */
  panicked?: number[];
  /** Cartes jouées ce tour-ci, et Sorts joués ce tour-ci (Contresort de Zhaal). */
  cardsThisTurn?: number;
  spellsThisTurn?: number;
  /** Une carte a déjà été jouée pendant ce combat (Bague du tisseur). */
  firstCardDone?: boolean;
  /** Malédictions durables : la 1re Malédiction du combat a été jouée. */
  firstCurseDone?: boolean;
  /** Égide en trop pas encore changée en dégâts (1 dégât pour 2 points). */
  aegisSpill?: number;
  /** L'ennemi qui agit en ce moment (Égide vengeresse). */
  actingUid?: number;
  /** Mage, Pleine charge : 1 pendant le Sort d'Arcane joué à 4 charges (avant son premier coup), 2 après. */
  fullCharge?: number;
  /** Mage, Mémoire arcanique : la carte gardée en main (elle coûte 1 de moins au tour suivant). */
  memoryUid?: number;
  /** L'Orbe de distorsion a déjà servi pendant ce combat. */
  orbUsed?: boolean;
  /** La carte en train d'être jouée (pour les bonus qui dépendent de son coût ou de son type). */
  playing?: { cost: number; type: CardType; id: string; school?: School; aoe?: boolean; opener?: boolean; form?: FormId };
  /** Les ennemis sont en train de jouer leur tour. */
  /** La relève (Flammes) : tombé pendant le tour des ennemis ; la fenêtre « Une Flamme te relève » à montrer. */
  fellOnEnemyTurn?: boolean;
  riseNotice?: { flames: number; hp: number; wound: number; puissance: number } | null;
  enemyActing?: boolean;
  /** Puissance déjà gagnée avec la Pierre de magma. */
  magmaGained?: number;
  /** Les Pouvoirs joués pendant ce combat (id → valeur cumulée). */
  powers?: Record<string, number>;
  /** Attaques jouées ce tour-ci (Frappe frénétique, Rafale). */
  attacksThisTurn?: number;
  /** Balayage : Attaques restantes qui touchent aussi un 2e ennemi, et l'Attaque en cours en profite-t-elle ? */
  cleave?: number;
  cleaving?: boolean;
  /** Guerrier : la pleine rage libérée par l'Attaque en cours (bonus du premier coup, coup en zone du Berserker). */
  fullRage?: { posture: Posture; bonus: number; first?: number; targetUid?: number };
  /** Or volé par le Gobelin mimique. */
  goldStolen?: number;
  /** Les contraintes de difficulté qui touchent les ennemis. */
  mods?: CombatMods;
  /** Le type de la dernière carte jouée (le Champion déchu la copie). */
  lastCardType?: string;
  /** Vaelith s'est libérée : le combat s'arrête, sans mort. */
  vaelithFreed?: boolean;
  /** Nécropole : les cartes retenues (Sentinelle du pont) ou emmaillotées (Matrone) jusqu'à leur libération. */
  bound?: CardInstance[];
  /** Nécropole : le Glas a sonné au moins une fois, la Couture a cousu, Sarvok a volé un sort (hauts faits). */
  necroMarks?: { glas?: number; glasSkipped?: number; sewn?: number; stolen?: number };
  /** Ysolde : Adrénaline ardente (PV perdus à la fin de ton prochain tour). */
  adrenaline?: number;
  /** Phylactère brisé : déjà utilisé pendant ce combat. */
  cheatedDeath?: boolean;
  /** Vhaeryx : les adds morts pendant le combat (pour la phase 3). */
  fallen?: number;
  /** Les œufs de l'événement ont été laissés : Vhaeryx appelle un add de plus. */
  extraAdds?: number;
  /** Sceptre du gardien : l'énergie de ce tour a déjà été gagnée. */
  killEnergyUsed?: boolean;
  /** Croc des trois souffles : l'effet de la prochaine Attaque (0, 1, 2). */
  fangStep?: number;
  /** Démoniste — éclats d'âme (0 à 5), repris de la run au début du combat. */
  shards?: number;
  /** Démoniste — le familier, et ses bonus pour ce combat. */
  pet?: PetId | null;
  petBonus?: number;
  petDouble?: boolean;
  /** Le Démoniste n'a pas de familier ce combat (Grimoire de sacrifice). */
  petSacrificed?: boolean;
  /** Le Seigneur infernal : dégâts à tous les ennemis à la fin de chacun de tes tours. */
  infernal?: number;
  /** Les tours qui restent au Seigneur infernal (3 depuis « Le début du jeu » ; absent : tout le combat, ancien combat en cours). */
  infernalTurns?: number;
  /** Démonologie : le démon majeur invoqué (Succube, Molosse, Rôdeur) et ses tours restants. */
  major?: { id: MajorId; turns: number };
  /** Démonologie : la Légion (diablotins, 0 au début de chaque combat), la Frénésie du tour, et le Tyran invoqué. */
  legion?: number;
  impFrenzy?: number;
  /** Les éclats déjà gagnés ce tour par une source « une fois par tour » (Trait de l'ombre, Pyromane). */
  shardTurn?: string[];
  tyran?: { turns: number; dmg: number };
  /** La dernière cible visée (Succube, Molosse infernal). */
  lastTarget?: number;
  /** Ennemis visés par Succion d'âme ou Brûlure de l'ombre ce tour-ci (uid → éclats gagnés s'il meurt). */
  soulSiphon?: Record<number, number>;
  /** Amplifier la malédiction, Pacte de destruction, Contrecoup. */
  amplify?: boolean;
  doubleNext?: boolean;
  shadowFree?: boolean;
  /** Pierre d'âme : prête à te relever. */
  soulstone?: boolean;
  /** Le Molosse infernal : son Verrou magique est prêt dans ce nombre de tours. */
  felhunterLock?: number;
  /** Pierres de vie créées pendant le combat (rangées dans les emplacements de potion par la run). */
  newPotions?: string[];
  /** Prêtre — l'Égide (bouclier qui reste d'un tour à l'autre) et son plafond. */
  aegis?: number;
  maxAegis?: number;
  /** Prêtre : mémoire du Sacré (soin reçu ce tour, nombre de soins reçus ce combat, premier soin du tour déjà converti). */
  healedThisTurn?: boolean;
  healsTaken?: number;
  firstHealUsed?: boolean;
  /** Prêtre : un soin de vampirisme est en cours (la Malédiction de lignée ne le blesse pas). */
  vampHealing?: boolean;
  /** Prêtre — en Forme d'Ombre jusqu'à la fin du combat. */
  shadowForm?: boolean;
  /** Grâce : PV rendus au début des prochains tours. */
  renew?: { amount: number; turns: number };
  /** Égide des anciens : chaque coup absorbé par l'Égide renvoie ces dégâts à l'attaquant. */
  aegisThorns?: number;
  /** Prêtre : Égide des anciens, chaque Sort qui blesse rend cette Égide ; Bouclier de discipline, la même chose ce tour-ci ; Expiation appliquée déjà servie ce tour. */
  aegisSiphon?: number;
  disciplineShield?: boolean;
  expiationUsed?: boolean;
  /** Ange gardien : déjà utilisé. */
  angelUsed?: boolean;
  /** Transfusion de puissance : tes cartes coûtent 1 de moins ce tour-ci. */
  costDown?: boolean;
  /** PV max gagnés pour toute la run pendant ce combat (Bénédiction de vigueur). */
  maxHpGain?: number;
  /** Voleur — les points de combo (0 à 5) et le Camouflage (tours restants, celui-ci compris). */
  combo?: number;
  stealth?: boolean;
  stealthTurns?: number;
  /** Fumigène, Coup fourré : Camouflé au début du prochain tour. */
  stealthNext?: boolean;
  /** Bond de l'ombre : la prochaine Attaque de ce tour est jouée comme si tu étais Camouflé. */
  shadowStep?: boolean;
  /** Le Poison d'arme actif (un seul à la fois). */
  weaponPoison?: { id: 'mortel' | 'affaiblissant' | 'engourdissant'; amount: number };
  /** Poison engourdissant : déjà utilisé ce tour-ci. */
  numbUsed?: boolean;
  /** Danse des lames : +bonus aux Attaques pendant ce nombre de tours. */
  bladeDance?: { bonus: number; turns: number };
  /** Sang-froid : la prochaine Attaque inflige double dégâts. */
  coldBlood?: boolean;
  /** Riposte : la riposte donne aussi des points de combo. */
  riposteCombo?: number;
  /** Plan parfait : tes Ouvertures coûtent 0 ce tour-ci. */
  openersFree?: boolean;
  /** Ténèbres a été joué : le Camouflage durera 2 tours aux combats suivants (gardé par la run). */
  tenebres?: boolean;
  /** Sillon d'orage : Attaques jouées pendant le combat. */
  stormCount?: number;
  /** Paladin — la Puissance sacrée (0 à 5) ; sa présence marque un combat de Paladin. */
  holy?: number;
  /** L'Aura active (Dévotion par défaut), les changements d'Aura du tour, le gain passif de l'Aura déjà pris ce tour-ci. */
  aura?: AuraId;
  auraChanges?: number;
  auraGained?: boolean;
  /** Les Dépenses jouées ce tour-ci ; une Dépense est en cours (Aurore ardente) ; Bénédiction de puissance déjà utilisée. */
  spendsThisTurn?: number;
  spending?: boolean;
  blessingUsed?: boolean;
  /** Consécration : dégâts à tous les ennemis à la fin de tes tours. */
  consecration?: { dmg: number; turns: number };
  /** Faveur divine : ta prochaine Dépense de ce tour a son effet doublé. */
  favor?: boolean;
  /** Dégâts bloqués depuis ton dernier tour (Juste châtiment). */
  blockedSince?: number;
  /** Ferveur du gardien et Art de la guerre : déjà déclenchés ce tour-ci. */
  guardianUsed?: boolean;
  artUsed?: boolean;
  /** Dernier serment : déjà utilisé. */
  oathUsed?: boolean;
  /** Vengeance divine : bonus de la prochaine Attaque après un Jugement. */
  judgeBonus?: number;
  /** Zèle : Puissance déjà gagnée. */
  zealGained?: number;
  /** Ailes de justice : tours restants (+2 Puissance). Courroux vengeur : tours restants. Résistance sacrée : tours restants. */
  wings?: number;
  courroux?: number;
  holyResist?: number;
  /** Ardent défenseur : Robustesse gagnée ce tour-ci (retirée à la fin du tour). */
  ardentRob?: number;
  /** Œil de l'abîme : tu vois les intentions suivantes. */
  seeAll?: boolean;
  /** Le familier est en train d'agir (Éclat partagé). */
  petActing?: boolean;
  /** Chasseur — le compagnon (sa présence marque un combat de Chasseur), ses bonus et l'Esprit actif. */
  companion?: CompanionId;
  /** Bonus du compagnon ce tour-ci (Rappel, Hurlement, Bête intérieure), et pour sa prochaine attaque (Rage du compagnon). */
  compTurnBonus?: number;
  compNextBonus?: number;
  /** Frénésie : dégâts gagnés par le compagnon pendant ce combat. */
  frenzyStacks?: number;
  /** Corde-des-anciens : tours où la Flèche des anciens est restée en main (+5 dégâts chacun, 15 au plus). */
  flecheCharge?: number;
  aspect?: AspectId | null;
  /** Marque de la proie : l'ennemi marqué (uid) et le bonus de base de la Marque. */
  mark?: { uid: number; value: number } | null;
  /** Bête intérieure : tes Attaques +X ce tour-ci. Concentration : ta prochaine Attaque ce tour-ci +X. */
  huntTurnBonus?: number;
  focusNext?: number;
  /** Respiration lente : ta première Attaque du prochain tour +X (puis du tour en cours). */
  breathNext?: number;
  breathNow?: number;
  /** Feindre la mort : les Attaques ennemies t'infligent moitié moins jusqu'à ton prochain tour. */
  feign?: boolean;
  /** Tir rapide : tes Attaques coûtent 1 de moins ce tour-ci. Calme absolu : déjà utilisé ce tour-ci. */
  rapidFire?: boolean;
  calmUsed?: boolean;
  /** Esprit de meute : les dégâts du Loup spectral à la fin de tes tours. */
  spectral?: number;
  /** Contre-attaque : le prochain ennemi qui t'attaque ce tour-ci est Contrôlé. */
  counterStun?: boolean;
  /** Tu as bloqué une attaque depuis ton dernier tour (Riposte sauvage). */
  hunterBlocked?: boolean;
  /** Instinct du chasseur : énergie gagnée au prochain tour (un Piège s'est déclenché). */
  trapEnergyNext?: number;
  /** Flèche apaisante : le Berserk est suspendu pendant ce tour-ci (numéro du tour). */
  soothedTurn?: number;
  /** Chaman — les totems par élément (leur présence marque un combat de Chaman). */
  totems?: Partial<Record<ElementId, Totem | null>>;
  /** Les Armes élémentaires actives (une seule, deux avec Double arme) et leur valeur. */
  imbues?: { id: string; value: number; up: boolean }[];
  /** Réincarnation : encore disponible pour cette run, et déclenchée pendant ce combat. */
  ankh?: boolean;
  ankhUsed?: boolean;
  /** Orbe de foudre : dégâts au début de ton prochain tour, sur cet ennemi. */
  orbs?: { uid: number; dmg: number }[];
  /** Concentration élémentaire : le prochain Sort coûte 1 de moins. */
  clearcast?: boolean;
  /** Esprit combatif : bonus de la prochaine Attaque. */
  nextAttackBonus?: number;
  /** Arme tourbillonnante : charges (0 à 5). */
  maelstrom?: number;
  /** Frappe d'orage : tes Sorts +4 pendant ce nombre de tours. */
  stormstrike?: number;
  /** Totem de mana (sort) : +1 énergie au début de tes prochains tours (tours restants). */
  manaTide?: number;
  /** Cri des ancêtres : +1 énergie et +1 carte au prochain tour. */
  ancestorsNext?: boolean;
  /** Boucliers : coups reçus ce tour ennemi (foudre, eau), charges du Bouclier de terre. */
  shieldHits?: number;
  earthShield?: number;
  /** Druide — la forme active (sa présence marque un combat de Druide), la rage de l'Ours et le combo du Félin. */
  form?: FormId;
  bearRage?: number;
  catCombo?: number;
  /** Le premier changement de forme du combat est gratuit (avant la première carte). */
  formStartFree?: boolean;
  /** Métamorphose rapide : le changement gratuit du tour est déjà utilisé. */
  freeShiftUsed?: boolean;
  /** Enracinement : plus de changement de forme ce tour-ci. */
  rooted?: boolean;
  /** Robustesse donnée par la forme active (retirée en la quittant). */
  formRobustesse?: number;
  /** Rôder : la prochaine Attaque de ce tour inflige double dégâts. Fureur du tigre : +X aux Attaques ce tour-ci. */
  prowl?: boolean;
  tigerFury?: number;
  /** Le Balancier (Forme astrale) : le dernier astre joué, les Bascules comptées, l'Éclipse du tour déjà prise. */
  astre?: 'soleil' | 'lune';
  bascules?: number;
  eclipseTurn?: boolean;
  /** Lumière stellaire : la réduction du tour est utilisée. */
  starfireUsed?: boolean;
  /** Sylvains : dégâts par Sylvain, nombre et tours restants. */
  treants?: { dmg: number; count: number; turns: number; label?: string };
  /** Tranquillité : tours restants (6 PV et 6 blocage au début de tes tours). */
  tranquility?: number;
  /** Renaissance : prête (une fois par combat). */
  rebirth?: boolean;
  /** Écorce : les dégâts subis sont réduits de 30 % jusqu'à ton prochain tour. */
  barkskin?: boolean;
  /** Pacte de sang gratuit ce tour-ci (Bâton du Veilleur du Démoniste) déjà utilisé. */
  freePactUsed?: boolean;
  bleedDoneThisTurn?: boolean;
  /** La classe jouée (guerrier par défaut). */
  classId?: string;
  /** Inspiration : la prochaine carte coûte 0. Présence d'esprit : le prochain Sort coûte 0. */
  freeNext?: boolean;
  freeNextSpell?: boolean;
  /** Toucher glacial : la prochaine carte avec Fracasser agit comme si la cible avait 3 Gel. */
  shatterReady?: boolean;
  /** Sorts (cartes) joués ce tour-ci, pour Concentration arcanique. */
  mageSpellsThisTurn?: number;
  nextUid: number;
  rng: number;
}

export type Screen = 'act' | 'companion' | 'blessing' | 'map' | 'combat' | 'reward' | 'campfire' | 'event' | 'shop' | 'wipe' | 'victory' | 'gameover';

export interface ShopCard {
  id: string;
  price: number;
  sold: boolean;
}

export interface ShopState {
  cards: ShopCard[];
  items: ShopCard[];
  potions: ShopCard[];
  removeUsed: boolean;
  upgradeUsed: boolean;
}

export interface RunState {
  version: 34;
  /** L'expédition : les Profondeurs Ardentes (par défaut) ou la Nécropole céleste (chapitres 11 à 13, version 33). */
  expedition?: 'necropole';
  /** Nécropole : ce que l'expédition retient (le chien d'os, Vaelith libérée, les Attaques bénies de la chapelle). */
  necro?: { dog?: boolean; vaelith?: boolean; blessed?: number[] };
  /** Les hauts faits de l'expédition (hftrack.ts) : records, marques, hauts faits déjà accordés (version 32). */
  hf?: import('./hftrack').RunHF;
  /** La classe jouée pendant cette run. */
  classId: string;
  seed: number;
  rng: number;
  maxHp: number;
  hp: number;
  deck: CardInstance[];
  /** Les Flammes qui restent (« Flammes et butin », décembre 2026 ; avant : les relèves). */
  wipesLeft: number;
  /** Les chutes de l'expédition (une Flamme brûlée pour se relever). */
  falls: number;
  /** Blessure : les PV max retirés par les relèves, rendus au prochain repos. */
  woundHp: number;
  /** Les relances de récompense de l'expédition (le prix monte) et celles déjà faites sur l'écran en cours. */
  rerolls: number;
  rerolledHere: string[];
  /** Feu de camp : une action de plus (Flamme ravivée) ; le feu a été ravivé ici. */
  campExtra: number;
  rekindled: boolean;
  /** Une Flamme s'est rallumée après le dernier seigneur (écran des épiques). */
  flameGained?: boolean;
  gold: number;
  /** Or gagné au dernier combat (pour l'écran de récompense). */
  rewardGold: number;
  /** Nombre de retraits et d'améliorations achetés chez le vendeur pendant la run (le prix augmente). */
  removals: number;
  upgradesBought: number;
  shop: ShopState | null;
  equipment: Equipment;
  /** Objet trouvé, en attente de décision (équiper ou laisser). */
  pendingItem: string | null;
  /** Autres objets proposés au choix (Trousseau de l'intendant, Pari risqué) : on en garde un seul. */
  pendingAlts: string[];
  /** Bénédiction de Brégan : les 4 bonus proposés au début de la run. */
  blessings: string[];
  /** Événements déjà vus pendant la run (chacun n'apparaît qu'une fois). */
  seenEvents: string[];
  /** Ce qui vient de se passer dans un événement (affiché avant de revenir à la carte). */
  eventOutcome: string | null;
  /** Quête des Gardiens des Sources. */
  sourcesQuest: 'active' | 'rune' | 'done' | 'refused' | null;
  /** Quête légendaire Brisemonts (Guerrier). */
  brisemonts: 'lame' | 'coeur' | 'forged' | null;
  /** Objet de quête obtenu au dernier combat (affiché sur l'écran de victoire). */
  questNote: string | null;
  /** Quête légendaire sur la carte (4 décembre 2026) : l'étape en cours, et sa case (null : pas encore placée, elle attend le chapitre `act`). */
  questTarget: { key: string; node: number | null; act: number } | null;
  /** Une étape a été évitée ou refusée : la quête légendaire s'arrête pour cette expédition. */
  questLost: boolean;
  /** Message de quête affiché sur la carte (étape révélée, ou quête arrêtée), jusqu'au pas suivant. */
  questToast: { kind: 'next' | 'lost'; text: string } | null;
  /** Le Fantôme du forgeron a renforcé cette arme (+2 dégâts tant qu'elle est équipée). */
  weaponUpgrade: string | null;
  /** La rivière de lave : le prochain nœud devient un combat difficile. */
  detour: boolean;
  /** L'acte en cours (1 ou 2). */
  act: number;
  /** Étages franchis dans les actes précédents (pour le score). */
  floorsDone: number;
  /** Le boss de fin d'acte vient d'être vaincu : 'loot' (sa table), 'epic' (le butin de boss), puis l'écran de l'acte suivant. */
  bossStage: 'loot' | 'epic' | null;
  /** Bonus valables jusqu'à la fin de l'acte (Autel chromatique, sérum du marchand de cobayes). */
  actBuffs: ItemEffects;
  /** Les œufs de dragon ont été laissés (Vhaeryx aura un add de plus par vague). */
  eggsLeft: boolean;
  /** Observatoire : tu vois les intentions suivantes pendant ce nombre de combats. */
  stargazing: number;
  /** Quête légendaire du Mage : le Bâton du Veilleur. */
  veilleur: 'fragment' | 'tete' | 'forged' | null;
  /** Démoniste : les éclats d'âme, conservés d'un combat à l'autre. */
  shards: number;
  /** Démoniste : le familier choisi au dernier combat. */
  pet: PetId;
  /** Quête légendaire du Prêtre : Équinoxe. */
  equinoxe: 'baton' | 'larme' | 'forged' | null;
  /** Quête légendaire du Voleur : Sillon d'orage (les deux Fermoirs de l'orage, puis Ventor). */
  sillon: 'gauche' | 'droit' | 'deux' | 'forged' | null;
  /** Voleur : Ténèbres a été joué, le Camouflage de début de combat dure 2 tours jusqu'à la fin de la run. */
  tenebres: boolean;
  /** Chasseur : le compagnon choisi au départ de l'expédition. */
  companion: CompanionId;
  /** Quête légendaire du Chasseur : Corde-des-anciens (le Bois ancien, puis le Tendon de drake, puis l'arc façonné). */
  corde: 'bois' | 'tendon' | 'forged' | null;
  /** Chaman : la Réincarnation a déjà servi pendant cette run. */
  reincarnated: boolean;
  /** Quête légendaire du Chaman : le Marteau des ancêtres (la Tête, le Manche, puis l'épreuve des éléments). */
  marteau: 'tete' | 'manche' | 'forged' | null;
  /** Quête légendaire du Paladin : l'Aurore ardente (la Lame ternie, purifiée par la mort d'Ossyrax, puis forgée). */
  aurore: 'lame' | 'purifiee' | 'benie' | 'forged' | null;
  /** Acte 3 : bonus pour toute la run (bénédiction des Veilleurs de l'Aurore). */
  runBuffs: ItemEffects;
  /** Le Gong des Sables a été frappé : le prochain combat est un pack difficile avec un ennemi de plus. */
  gong: boolean;
  /** Le Rêve d'Yzhar : Folie au début du prochain combat. */
  nextFolie: number;
  /** Les monstres vaincus pendant la run (pour les archives de la guilde). */
  kills: Record<string, number>;
  /** Niveau de difficulté (0 à 20) et nombre de wipes autorisés au départ. */
  difficulty: number;
  maxWipes: number;
  /** Les talents choisis pour cette run (fixés pendant la run). */
  talents: string[];
  /** Combats et boss secondaires gagnés (pour le score). */
  stats: { combats: number; elites: number };
  /** Le bilan de fin de run, calculé une seule fois (score, expérience, niveau). */
  summary: RunSummary | null;
  /** Emplacements dont l'objet est brisé (effet désactivé jusqu'à la réparation). */
  broken: SlotKey[];
  /** Objet emporté du coffre de la guilde au début de la run (perdu si la run échoue). */
  heirloom: string | null;
  /** Le passage au coffre de la guilde après la victoire est fait. */
  chestDone: boolean;
  /** L'objet déposé au coffre (pour l'écran de fin). */
  chestDeposit: string | null;
  /** Le journal des choix de l'expédition (src/engine/choices.ts). */
  choix: import('./choices').Choice[];
  /** Rentré à la guilde après un seigneur (« victoire mineure ») : le coffre comme une victoire, mais ce n'en est pas une. */
  retreated: boolean;
  /** Les 3 emplacements de potion (null : vide). */
  potions: (string | null)[];
  /** Potion trouvée après un combat, en attente de décision. */
  pendingPotion: string | null;
  /** La barre de sorts (4 emplacements). */
  spells: string[];
  /** Les sorts connus mais pas sur la barre (sort remplacé ou laissé) : on les échange au feu de camp. */
  spellReserve: string[];
  /** Sort de barre trouvé sur un boss secondaire, en attente de décision. */
  pendingSpell: string | null;
  screen: Screen;
  /** La carte de l'acte (voir map.ts). */
  map: ActMap;
  /** Le nœud où se trouve le joueur (null : avant l'étage 1). */
  position: number | null;
  /** Les nœuds déjà visités, dans l'ordre. */
  path: number[];
  /** La rencontre en cours ou la dernière jouée (pour retenter après un wipe). */
  encounter: Encounter | null;
  combat: CombatState | null;
  entry: { hp: number; deck: CardInstance[]; potions: (string | null)[] } | null;
  rewardChoices: string[];
  rewardTitle: string;
  /** La rareté minimale des cartes proposées (pour la relance). */
  rewardMin?: Rarity;
  eventId: string | null;
  nextUid: number;
}
