// L'interface : affiche l'état de la run et transmet les actions du joueur au moteur.
import { sacrificeText } from './engine/sacrifice';
import { CARDS, energyCost, rewardPool, seenId, shardCost, starterCards } from './engine/cards';
import { DOT_LABEL, legionMax, MAJORS, MAX_SHARDS, PETS } from './engine/demoniste';
import {
  SPELLS,
  canPlayCard,
  canUseSpell,
  cardBlockReason,
  changePosture,
  fullRageReady,
  cardNeedsTarget,
  changeForm,
  choosePet,
  endTurn,
  isEnraged,
  playCard,
  previewIntentDamage,
  useSpell,
} from './engine/combat';
import { ENEMIES, TUNING, intentAt, isInterruptible } from './engine/enemies';
import { AFFLICTIONS, ENEMIES_ACTE2, GRIZZIK_POTIONS } from './engine/enemies_acte2';
import { ENEMIES_ACTE3, IREM, YZHAR } from './engine/enemies_acte3';
import { ENEMIES_NECROPOLE, necroChapter } from './engine/enemies_necropole';
import { turnsBeforeSwap } from './engine/irem';
import { isNecro, necroChips, necroIntentText } from './engine/necropole';
import { MUTATION_LABEL } from './engine/actions';
import { cardBlockValue, cardHitValue } from './engine/preview';
import { DIFF_CLOSE, DIFF_OPEN, markDiff, placeBlock, placeHit, splitRibbon } from './cardtext';
import { afterRender, explainCard, initAides } from './aides';
import { closeMini, combatTutoDone, howToPlayHtml, miniHtml, placeTuto, startCombatTuto, startHallTuto, tutoActive, tutoFinish, tutoHtml, tutoMove, tutoStop } from './tuto';
import { cardReady, chargesUseful } from './engine/hints';
import { GLOSSARY_EXTRA, KEYWORDS, markKeywords } from './keywords';
import { ACTS, EXPEDITIONS, actDef, chapterIndex, lastActOf } from './engine/acts';
import { BLESSINGS, EVENTS, choiceView } from './engine/events';
import { FLOORS, reachable, type MapNode, type NodeType } from './engine/map';
import {
  MAX_FLAMES,
  chapterLootOf,
  fallsOf,
  canReroll,
  rerollable,
  rerollPrice,
  rerollReward,
  type RerollKind,
  canRekindle,
  rekindleFire,
  isEnergyItem,
  wornEnergyBijou,
  abandonRun,
  afterCombatAction,
  buyCard,
  buyItem,
  buyRemoval,
  buyUpgrade,
  campfireRest,
  campfireSwapSpell,
  leaveSpell,
  campfireUpgrade,
  chooseNode,
  chooseReward,
  currentNode,
  equipPending,
  leavePending,
  leaveShop,
  newRun,
  resolveEvent,
  eventChoiceLock,
  leaveEvent,
  chooseBlessing,
  campfireReforge,
  canReforge,
  canBindStaff,
  canForgeEquinoxe,
  campfireEquinoxe,
  canForgeAurore,
  campfireAurore,
  canForgeCorde,
  campfireCorde,
  campfireBindStaffDruid,
  druidOfferings,
  offerCompanion,
  chooseCompanion,
  campfireBindStaff,
  canRest,
  startNextAct,
  returnToGuild,
} from './engine/run';
import { LEGENDARY_MIN_DIFFICULTY, LEGENDARY_NAME, LEGENDARY_QUEST, legendaryOpen, nextQuestStep } from './engine/quests';
import {
  retryAfterWipe,
  allowedSlots,
  hasOffhand,
  wornSlot,
  retryHp,
  servicePrice,
  buyPotion,
  canDrink,
  discardPotion,
  drinkPotion,
  takePotion,
  barCapacity,
  campfireHealAmount,
  runGear,
  learnSpell,
  repairItem,
} from './engine/run';
import { POTIONS } from './engine/potions';
import { siteOf, versionLabel } from './version';
import { CHECK_EVERY_MS, checkUpdate, update } from './update';
import { changePassword, cloud, initCloud, logRun, markMessagesSeen, markNewsRead, messagesUnread, newsLastRead, newsUnread, refreshNews, sendMessage, shownNews, signIn, signOut, signUp } from './cloud';
import { MESSAGE_MAX, MESSAGE_STATES, MESSAGE_TYPES, PASSWORD_MIN, PSEUDO_MAX, PSEUDO_MIN, confirmError, passwordError, pseudoError, type MessageType } from './cloud_logic';
import { EPIC_TIER_COST, SECONDARY_MAX_POINTS, clampAlloc, emptyAlloc, pointsUsed, talentBlockReason, talentIds, talentPointsAt, tierCost, toggleTalent, treePoints, treesFor, type Choice, type TalentAlloc, type TreeId } from './engine/talents';
import { TALENT_REFS, talentIcon } from './engine/talent_icons';
import { BURN_CAP, freezeThreshold } from './engine/actions';
import { CLASSES, CLASS_BY_ID, chooseStartClass, classInfo, nextUnlockLevel, unlockClass, unlocksAvailable } from './engine/classes';
import { difficultySummary, difficultyTexts, lordScalingText, MAX_DIFFICULTY } from './engine/difficulty';
import { LORE, recordKills, recordSeen } from './engine/archives';
import { COMMON_POOL } from './engine/items';
import { POTION_IDS } from './engine/potions';
import { NOTES, noteCount, notesByNews } from './notes';
import { decorHtml, decorKey, DECOR_FILES } from './decor';
import { etatMusique, initMusique, suivreMusique } from './musique';
import { basculerSon, initSon, muet, reglerVolume, son } from './son';
import { etatEffets, initEffets, jouer, niveauGagne, suivreEffets } from './effets';
import { sonCarte, sonSort, type Son } from './effets_choix';
import { nomPiste } from './musique_choix';
import { MAX_LEVEL, awardRun, classLevel, necropoleOpen, rackLegendary, unlockedDifficulty, type RunSummary } from './engine/progression';
import { HERO_FILES, LEG_ITEMS, MASTERY_MAX, MASTERY_REWARDS, TENUES, dressedFile, legendaryShown, masteryOfXp, masteryRank, ownedTenues, tenueCondition, wornTenue, type MasteryInfo } from './engine/tenues';
import { CLASS_NAME, HAUTS_FAITS, HF_BY_ID, HF_GROUPS, emptyTally, necroWonAt, grant, grantDuringRun, hfProgress, profileAchievements, recordRun, type HautFait, type Tally } from './engine/hautsfaits';
import { CHEST_SIZE, chestRoomAfterReturn, depositableSlots, heirloomSlot, settleChest, takeHeirloom } from './engine/guild';
import { emptyProfile, loadProfile, localSave, saveProfile } from './engine/save';
// Outil de test (version dev seulement)
import { DEV_IREM_FIGHTS, devFightIrem, devGold, devHeal, devNextAct, devResetClass, devSetLevel, devUnlockClasses, devUnlockDifficulties, devUnlockNecropole, devWinCombat } from './engine/devtools';
import { AURA_IDS, AURAS, auraChangeCost, auraOf, canChangeAura, changeAura, holyCostOf, MAX_HOLY } from './engine/paladin';
import { ELEMENTS, ELEMENT_NAME, IMBUES, TOTEMS, totemDescription } from './engine/chaman';
import { FORMS, FORM_IDS, MAX_BEAR_RAGE, MAX_CAT_COMBO, astreOf, basculeAmount, canShift, eclipseAt, isBascule, shiftCost } from './engine/druide';
import { ASPECTS, COMPANIONS, COMPANION_IDS, TRAPS, actionOrder, companionDamage, companionTarget, markBonus, trapDotBonus, trapTargetBlock } from './engine/chasseur';
import { BOSS_LOOT, FAMILY_LABEL, ITEMS, REPAIR_PRICE, SLOT_KEYS, SLOT_LABEL, slotOf, slotsFor, uselessFx, withTwins, type Slot, type SlotKey } from './engine/items';
import { XP_BOOSTS, isOrganizer } from './organisateur';
import { cardFlight, dealCards, discardCards, initFx, playFx, transformation, type CardDest } from './fx';
import type { AuraId, CardInstance, CombatState, CompanionId, EnemyState, FormId, Intent, PlayerCurse, Posture, RunState, Trap } from './engine/types';

const A = (file: string) => `${import.meta.env.BASE_URL}assets/${file}`;

// Sprites animés : pour ces images, une planche anim_<fichier> de N images côte à côte
// (tools/pixel/animations.py) est jouée en boucle par le CSS, comme le feu de camp.
// Tous les ennemis (ennemi_*.png) sont animés, sur 4 images (vérifié par tests/animations.test.ts).
const ANIMES: Record<string, number> = {
  'guerrier.png': 4,
  'mage.png': 4,
  'paladin.png': 4,
  'voleur.png': 4,
  'demoniste.png': 4,
  'chasseur.png': 4,
  'chaman.png': 4,
  'druide.png': 4,
  'druide_ours.png': 4,
  'druide_felin.png': 4,
  'druide_astrale.png': 4,
  'familier_loup.png': 4,
  'familier_ours.png': 4,
  'familier_raptor.png': 4,
  'familier_diablotin.png': 4,
  'familier_rodeur.png': 4,
  'familier_succube.png': 4,
  'familier_molosse.png': 4,
  'familier_seigneur.png': 4,
  'familier_ombrefiel.png': 4,
  'pretre.png': 4,
  'pretre_ombre.png': 4,
  'ennemi_molosse.png': 4,
  'ennemi_etincelle.png': 4,
  'ennemi_vulkhar.png': 4,
};

/** Le sprite du héros en combat : le Prêtre change de tenue en Forme d'Ombre. */
function heroSprite(sprite: string | undefined, c: CombatState): string {
  if (sprite === 'pretre.png' && c.shadowForm) return 'pretre_ombre.png';
  // Le Druide change de sprite avec sa forme.
  if (sprite === 'druide.png' && c.form && c.form !== 'normale') return `druide_${c.form}.png`;
  return sprite ?? 'guerrier.png';
}

/** Couleur du flash quand le héros change de tenue, selon la nouvelle tenue. */
const FLASH_TENUE: Record<string, string> = { 'pretre_ombre.png': '#9a5af0', 'pretre.png': '#ffe27a', 'druide.png': '#8fd49a', 'druide_ours.png': '#c8a070', 'druide_felin.png': '#e8b84a', 'druide_astrale.png': '#8fb8e8' };
let tenueHeros: string | null = null;

/** Après chaque affichage : si la tenue du héros a changé depuis le dernier, flash de transformation. */
function verifierTenue(): void {
  const el = stage.querySelector<HTMLElement>('[data-fx="player"]');
  const tenue = el?.dataset.tenue ?? null;
  if (el && tenue && tenueHeros && tenue !== tenueHeros) transformation(el, FLASH_TENUE[tenue] ?? '#ffffff');
  tenueHeros = tenue;
}

/** Les tenues portées (lot 2 de la progression) et le légendaire visible (lot 3), relus à chaque dessin de l'écran. */
let wornCache: Record<string, string> | null = null;
let legCache: Record<string, boolean> | null = null;
/** L'arme d'une classe : celle de l'expédition en cours si c'est la sienne, sinon le légendaire forgé (au râtelier). */
function heroWeapon(p: ReturnType<typeof loadProfile>, cls: string): string | null | undefined {
  const run = ui.run;
  if (run && run.classId === cls) return run.equipment.arme;
  return p.classes[cls]?.legendary;
}
/** Un sprite de héros dans la tenue portée par sa classe, avec son légendaire s'il le tient. */
function dressed(file: string): string {
  const cls = HERO_FILES[file];
  if (!cls) return file;
  wornCache ??= {};
  legCache ??= {};
  if (wornCache[cls] === undefined) {
    const p = loadProfile();
    wornCache[cls] = wornTenue(p, cls);
    legCache[cls] = legendaryShown(p, cls, heroWeapon(p, cls));
  }
  return dressedFile(file, wornCache[cls], legCache[cls]);
}

/** Le src, la classe et le style d'un sprite : la planche animée s'il y en a une, sinon l'image fixe.
 *  `decale` décale le début de la boucle, pour que deux ennemis ne respirent pas en même temps. */
function spriteAttrs(file: string, decale = 0): string {
  const n = ANIMES[file] ?? (file.startsWith('ennemi_') ? 4 : 0);
  const f = dressed(file);
  if (!n) return `src="${A(f)}"`;
  return `src="${A(`anim_${f}`)}" data-anime style="--images:${n};--decalage:-${((decale * 0.37) % 1).toFixed(2)}"`;
}

type Selection = { kind: 'card'; index: number } | { kind: 'spell'; index: number } | null;

interface UiState {
  run: RunState | null;
  /** Chasseur : le compagnon sélectionné sur l'écran du choix (avant de partir). */
  companion?: CompanionId | null;
  selection: Selection;
  /** « Plus tard » sur la fenêtre de nouvelle version : cachée jusqu'au prochain retour au hall. */
  updateLater?: boolean;
  overlay: 'deck' | 'menu' | 'talents-run' | 'equipement' | 'loot' | 'potion' | 'coffre' | 'pile' | 'abandon' | 'attente' | 'test' | 'connexion' | 'compte' | 'roue' | 'saison' | 'news' | 'notes' | 'messages' | 'avis' | 'organisateur' | null;
  /** Fenêtre des messages : l'onglet, le type choisi, le texte tapé, le message d'erreur, l'envoi en cours. */
  /** News : le dernier numéro lu avant d'ouvrir la fenêtre (pour marquer « Nouveau »). Messages : ceux qui avaient du nouveau. */
  newsBefore?: number;
  /** « Toutes les modifications » : la catégorie ouverte, la mise à jour montrée, le détail en grand, le choix ouvert. */
  notesTab?: string;
  notesIdx?: number;
  notesWide?: boolean;
  notesPick?: boolean;
  /** Les news dépliées (sinon : la plus récente et celles pas encore lues). */
  newsOpen?: number[];
  msgFresh?: Set<string>;
  msg?: { tab: 'ecrire' | 'liste'; type: MessageType; texte: string; error: string | null; busy: boolean; sent: boolean };
  /** Fenêtre de connexion : l'onglet, le pseudo tapé, le message d'erreur, l'attente de Firebase. */
  login?: { tab: 'connexion' | 'creation'; pseudo: string; error: string | null; busy: boolean; hold?: boolean; step?: 'noted'; password?: string };
  /** Fenêtre « Mon compte » : le menu, le formulaire de changement de mot de passe, ou le résultat (avec le mot de passe à noter). */
  compte?: { step: 'menu' | 'form' | 'done'; error: string | null; busy: boolean; needCurrent: boolean; password: string | null };
  /** Outil de test : la classe choisie dans le panneau. */
  devClass?: string;
  /** Objet du coffre choisi dans le hall pour la prochaine expédition (index). */
  heirloom: number | null;
  /** Le légendaire du râtelier reste à la guilde pour la prochaine expédition (il part par défaut). */
  leaveLegendary?: boolean;
  pileKind: 'draw' | 'discard' | 'exhaust';
  /** Potion ouverte (emplacement du joueur), ou potion du vendeur regardée. */
  potionSlot: number | null;
  shopPotion: number | null;
  campfireUpgrade: boolean;
  /** Feu de camp : l'écran « Ta barre de sorts » (emplacement de la barre et sort de réserve choisis), ou absent s'il est fermé. */
  spellSwap?: { slot: number | null; res: number | null };
  /** Feu de camp : choisir la carte rare à sacrifier pour le Bâton du Veilleur. */
  bindStaff?: boolean;
  shopMode: 'remove' | 'upgrade' | null;
  shopItem: number | null;
  /** Vendeur : la carte regardée (sa fiche s'ouvre en fenêtre). */
  shopCard?: number | null;
  /** Brégan : choix de la carte à retirer (Allègement). */
  blessingRemove: boolean;
  /** Carte touchée dans une liste où le choix est définitif (retirer, sacrifier) : on demande confirmation. */
  cardConfirm?: number | null;
  /** Écran des talents (avant une run). */
  talentScreen: boolean;
  /** Talent regardé (sa fiche s'affiche à droite). */
  talentSel: { tree: TreeId; tier: number; choice: Choice } | null;
  /** Écran des classes : choix de la classe de départ, ou consultation. */
  classScreen: boolean;
  /** Classe regardée sur l'écran des classes. */
  classSel: string | null;
  /** Comptes en ligne : le joueur a passé l'écran d'accueil pendant cette visite (« Entrer dans la guilde »). */
  entered?: boolean;
  /** Écran de chute : l'objet choisi pour être brisé (le moins précieux par défaut). */
  /** Raviver le feu avec sa dernière Flamme : la confirmation. */
  rekindleConfirm?: boolean;
  /** Premier lancement : la classe de départ dont on confirme le choix (fenêtre), ou null. */
  startConfirm?: string | null;
  /** Archives de la guilde : écran ouvert et onglet. */
  archivesScreen: boolean;
  archiveTab: 'cartes' | 'objets' | 'potions' | 'monstres' | 'mots';
  /** La vue du deck : le type de cartes montré (null : toutes) et le tri. */
  deckType?: string | null;
  deckSort?: 'deck' | 'cout' | 'nom';
  /** Archives : l'icône regardée (sa fiche s'affiche à droite). */
  archiveSel?: string | null;
  /** Le carnet du héros (lot 1 de la progression) : onglet, filtre de classe, haut fait touché. */
  carnetScreen?: boolean;
  carnetTab?: 'carnet' | 'hf' | 'robe';
  carnetClass?: string | null;
  hfSel?: string | null;
  /** Les hauts faits encore « nouveaux » à l'ouverture du carnet (pastille dans la grille). */
  hfFresh?: string[];
  /** La garde-robe : la classe regardée. */
  robeClass?: string | null;
  /** Coffre détaillé et tables de loot : l'objet regardé. */
  itemSel?: string | null;
  /** Équipement : la case regardée (emplacement d'objet, ou « sort-<index> » pour la barre de sorts). */
  equipSel?: string | null;
  /** Carte dont on regarde l'amélioration avant de la confirmer. */
  upgradeUid: number | null;
  /** Objet choisi pour le dépôt, quand le coffre est plein (on choisit ensuite quoi remplacer). */
  depositSlot: SlotKey | null;
}

const ui: UiState = { run: null, selection: null, overlay: null, campfireUpgrade: false, shopMode: null, shopItem: null, potionSlot: null, shopPotion: null, depositSlot: null, blessingRemove: false, talentScreen: false, talentSel: null, classScreen: false, classSel: null, upgradeUid: null, pileKind: 'draw', heirloom: null, archivesScreen: false, archiveTab: 'monstres' };
let stage: HTMLElement;
/** Un texte écrit par un joueur, sans risque d'injecter du HTML. */
const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
let busy = false; // une animation est en cours : on ignore les clics

// ---------- Icônes ----------

const ICON = {
  epee: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/></svg>',
  bouclier: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/></svg>',
  hausse: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
  coeur: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/></svg>',
  piece: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v8"/></svg>',
  sablier: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/></svg>',
  crane: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a8 8 0 0 0-8 8c0 3 1.5 4.5 3 5.5V20h10v-3.5c1.5-1 3-2.5 3-5.5a8 8 0 0 0-8-8z"/><circle cx="9" cy="11" r="1.6" fill="currentColor"/><circle cx="15" cy="11" r="1.6" fill="currentColor"/><path d="M10 20v-2M14 20v-2"/></svg>',
  charge: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h12M13 6l6 6-6 6"/></svg>',
  flamme: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-4 3-5 0 2 1 3 2 3 0-3-1-5 0-8z"/></svg>',
  flocon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2"/></svg>',
  etoile: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.6 6.2L21 10l-5 4.4L17.5 21 12 17.6 6.5 21 8 14.4 3 10l6.4-.8z"/></svg>',
};

const RARITY_FRAME: Record<string, string> = {
  depart: 'depart', commune: 'commune', peu_commune: 'peu_commune', rare: 'rare', epique: 'epique', statut: 'statut',
};

// 27 novembre 2026 : chaque posture dit aussi ce que fera la pleine rage (fiche du Guerrier §12).
const POSTURES: { id: Posture; label: string; aide: string; pleine: string }[] = [
  { id: 'combat', label: 'Combat', aide: 'Cartes à rage : +3 dégâts', pleine: '+6 dégâts' },
  { id: 'berserker', label: 'Berserker', aide: '+1 rage par Attaque, +20 % de dégâts subis', pleine: '+3, et la moitié du coup à tous les autres' },
  { id: 'defensive', label: 'Défensive', aide: '+3 blocage, rage même bloqué, −20 % dégâts', pleine: '+8 blocage' },
];

// ---------- Rendu d'une carte ----------

const SCHOOL_LABEL = { arcane: 'Arcane', feu: 'Feu', givre: 'Givre', sacre: 'Sacré', ombre: 'Ombre' } as const;

/**
 * Le texte d'une carte : mots-clés soulignés (infobulles) et, en combat, le chiffre de dégâts corrigé
 * (Puissance, posture, objets, cible…), en vert s'il monte et en rouge s'il baisse.
 */
function cardText(text: string, hit: number | null | undefined, block?: number | null): string {
  // Le blocage corrigé (Robustesse, posture, objets…), dans la partie du texte qui le contient.
  const withBlock = (part: string): string => {
    const b = placeBlock(part, block);
    if (!b) return markKeywords(part);
    const cls = block! > b.base ? 'plus' : block! < b.base ? 'moins' : '';
    return `${markKeywords(b.before)}<span class="valeur ${cls}">${block}</span>${markKeywords(b.after)}`;
  };
  const place = placeHit(text, hit);
  if (!place) return withBlock(text);
  const cls = hit! > place.base ? 'plus' : hit! < place.base ? 'moins' : '';
  return `${withBlock(place.before)}<span class="valeur ${cls}">${hit}</span>${withBlock(place.after)}`;
}

/** Le texte amélioré, avec ce qui change en vert (aperçu de l'amélioration). */
function diffText(base: string, up: string): string {
  return markKeywords(markDiff(base, up))
    .split(DIFF_OPEN).join('<span class="valeur plus">')
    .split(DIFF_CLOSE).join('</span>');
}

function cardHtml(real: CardInstance, opts: { action?: string; disabled?: boolean; selected?: boolean; combat?: CombatState | null; panicked?: boolean; hit?: number | null; block?: number | null; disguise?: boolean; reason?: string | null; ready?: boolean; diffFrom?: string } = {}): string {
  // Acte 3 : dans la main, une Hallucination a exactement l'apparence de la carte qu'elle imite.
  // Seul l'Œil du prophète la dévoile (cadre violacé, texte qui tremble, tampon « Hallucination »).
  const fake = !!opts.disguise && real.id === 'hallucination' && !!real.mimic && !!CARDS[real.mimic];
  const card = fake ? { ...real, id: real.mimic! } : real;
  const unmasked = fake && !!opts.combat?.gear?.seeHallucinations;
  const def = CARDS[card.id];
  const frame = `cadre_${RARITY_FRAME[def.rarity]}${def.rageCost !== undefined ? '_rage' : ''}.png`;
  const cost = opts.combat ? energyCost(opts.combat, card.id, card.upgraded, card) : card.upgraded && def.costUp !== undefined ? def.costUp : def.cost;
  const reduced = cost < def.cost;
  const rage = def.rageCost === 'all' ? 'X' : def.rageCost ?? '';
  const gear = opts.combat?.gear ?? (ui.run ? runGear(ui.run) : undefined);
  // « Finisher : », « Sceau : », « Aura : »… : le mot passe dans le bandeau, le texte commence par l'effet (place sur téléphone).
  const fullText = opts.combat && card.id === 'eclat_foi' && !opts.disguise ? sacrificeText(opts.combat, card.upgraded) : def.text(card.upgraded, gear);
  const { ribbon, text } = splitRibbon(fullText);
  // Chaman : une carte Totem montre l'élément de son emplacement (bandeau coloré et pastille).
  const totemEl = def.id.startsWith('totem_') ? TOTEMS[def.id.slice(6)]?.element : undefined;
  // Druide : l'astre d'un Sort (☀ Solaire, ☾ Lunaire) dans le bandeau, et « ⇄ +N » s'il ferait une Bascule.
  const astre = def.type === 'Sort' && def.classId === 'druide' ? astreOf(card.id) : null;
  const bascule = !!astre && !!opts.combat && isBascule(opts.combat, card.id);
  const classes = ['carte', totemEl ? `totem-${totemEl}` : '', astre ? `astre-${astre}` : '', opts.disabled ? 'injouable' : '', opts.selected ? 'choisie' : '', opts.panicked ? 'paniquee' : '', unmasked ? 'hallucination' : '', opts.ready && !opts.disabled ? 'prete' : ''].join(' ');
  return `<button type="button" class="${classes}" ${opts.action ?? ''} ${opts.disabled && opts.reason ? `data-raison="${opts.reason.replace(/"/g, '&quot;')}"` : ''} aria-label="${def.name}${card.upgraded ? ' améliorée' : ''}, coût ${cost}. ${fullText}">
    <img class="cadre px" src="${A(frame)}" alt="">
    <img class="icone px" src="${A(`carte_${card.id}.png`)}" alt="">
    <span class="cout ${reduced ? 'reduit' : cost > def.cost ? 'augmente' : ''}">${def.unplayable ? '–' : cost}</span>
    ${opts.panicked ? '<span class="tampon-panique">Paniquée</span>' : ''}
    ${unmasked ? '<span class="tampon-panique tampon-hallucination">Hallucination</span>' : ''}
    ${rage !== '' ? `<span class="cout-rage">${rage}</span>` : ''}
    ${def.holyCost !== undefined ? `<span class="cout-rage cout-ps" title="Puissance sacrée">${opts.combat ? holyCostOf(opts.combat, card.id, def.holyCost) : def.holyCost}</span>` : ''}
    ${def.shardCost !== undefined && shardCost(opts.combat ?? null, card.id, card.upgraded) !== 0 ? `<span class="cout-rage cout-eclat" title="Éclats d'âme">${shardCost(opts.combat ?? null, card.id, card.upgraded) === 'all' ? 'X' : shardCost(opts.combat ?? null, card.id, card.upgraded)}</span>` : ''}
    <span class="titre ${card.upgraded ? 'ameliore' : ''} ${def.name.length + (card.upgraded ? 1 : 0) > 14 ? 'long' : ''}">${def.name}${card.upgraded ? '+' : ''}</span>
    ${totemEl ? `<span class="pastille-element" title="Totem de ${ELEMENT_NAME[totemEl]}">${ICON_ELEMENT[totemEl]}</span>` : ''}
    ${bascule ? (card.id === 'nuee_insectes' ? '<span class="bascule-tag" title="Bascule : DoT +2, soigne 2 PV">⇄ DoT +2 · ❤2</span>' : `<span class="bascule-tag" title="Bascule : +${basculeAmount(opts.combat!)} dégâts${astre === 'lune' ? ', soigne 2 PV' : ''}">⇄ +${basculeAmount(opts.combat!)}${astre === 'lune' ? ' · ❤2' : ''}</span>`) : ''}
    <span class="type" ${ribbon || astre ? `data-type="${def.type}${astre ? ` · ${astre === 'soleil' ? 'Solaire' : 'Lunaire'}` : ''}"` : ''}>${astre ? (astre === 'soleil' ? '☀ ' : '☾ ') : ''}${totemEl ? `Totem · ${ELEMENT_NAME[totemEl]}` : ribbon ?? `${def.type}${def.school ? ` · ${SCHOOL_LABEL[def.school]}` : ''}`}</span>
    <span class="texte ${text.length > 56 ? 'tres-long' : text.length > 42 ? 'long' : ''}"><span>${opts.diffFrom !== undefined ? diffText(opts.diffFrom, text) : cardText(text, opts.hit, opts.block)}</span></span>
  </button>`;
}

/** La fenêtre de confirmation d'un choix de carte définitif (retirer, sacrifier) : la carte en grand, le bouton et « Retour ». */
function cardConfirmWindow(run: RunState, verb: string, button: string, action: string, note: string): string {
  const card = ui.cardConfirm != null ? run.deck.find((k) => k.uid === ui.cardConfirm) : undefined;
  if (!card) return '';
  const def = CARDS[card.id];
  const name = `${def.name}${card.upgraded ? '+' : ''}`;
  const copies = run.deck.filter((k) => k.id === card.id && k.upgraded === card.upgraded).length;
  const tag = (text: string) => `<span class="type-talent">${text}</span>`;
  return `<div class="fenetre-boutique"><aside class="fiche-talent fiche-boutique">
    <div class="titre-fiche">${verb} ${name} ?</div>
    <div class="etiquettes">${tag(def.type)}${tag(CARD_RARITY_LABEL[def.rarity] ?? def.rarity)}${copies > 1 ? tag(`×${copies} dans ton paquet`) : ''}</div>
    <div class="cartes-rappel">${cardHtml(card, { action: 'disabled' })}</div>
    <p class="note">${note}</p>
    <div class="boutons-fiche"><button type="button" class="gros-bouton" data-action="${action}" data-uid="${card.uid}">${button}</button><button type="button" class="gros-bouton secondaire" data-action="annuler-confirmation">Retour</button></div>
  </aside></div>`;
}

/** Un deck affiché en regroupant les cartes identiques (même carte, même amélioration) : une seule carte, avec « ×N ».
 * Les copies sont interchangeables : choisir la carte du groupe choisit la première copie. */
function deckList(deck: CardInstance[], render: (card: CardInstance) => string): string {
  const groups = new Map<string, { card: CardInstance; count: number }>();
  for (const card of deck) {
    const key = `${card.id}${card.upgraded ? '+' : ''}`;
    const g = groups.get(key);
    if (g) g.count++;
    else groups.set(key, { card, count: 1 });
  }
  return [...groups.values()].map(({ card, count }) => count > 1
    ? `<div class="groupe-cartes">${render(card)}<span class="nombre-cartes">×${count}</span></div>`
    : render(card)).join('');
}

// ---------- Musique et effets ----------

/** Le bouton de la barre du haut : il coupe ou remet tout le son d'un geste (maquette A). */
function sonButton(): string {
  const t = muet() ? 'Remettre le son' : 'Couper le son';
  return `<button type="button" class="bouton bouton-son" data-action="son" aria-label="${t}" title="${t}">${muet() ? '🔇' : '🔊'}</button>`;
}

/** Les deux volumes, dans le Menu de l'expédition et dans la roue ⚙ du hall. */
function volumeRow(): string {
  const ligne = (quoi: 'volume' | 'effets', nom: string, aide: string) =>
    `<label class="volume"><span>${nom}</span><input type="range" min="0" max="100" step="5" value="${son.coupe ? 0 : son[quoi]}" data-volume="${quoi}" aria-label="${aide}"><b data-volume-texte="${quoi}">${volumeText(quoi)}</b></label>`;
  return ligne('volume', '🎵 Musique', 'Volume de la musique') + ligne('effets', '⚔ Effets', 'Volume des effets sonores');
}
const volumeText = (quoi: 'volume' | 'effets'): string => (son.coupe || son[quoi] === 0 ? (quoi === 'volume' ? 'Coupée' : 'Coupés') : `${son[quoi]} %`);

// ---------- Plein écran ----------

function canFullscreen(): boolean {
  const standalone = window.matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
  return !standalone && !!document.fullscreenEnabled;
}

function fullscreenButton(cls: string): string {
  if (!canFullscreen()) return '';
  const on = !!document.fullscreenElement;
  return `<button type="button" class="${cls}" data-action="plein-ecran">${on ? 'Quitter le plein écran' : 'Plein écran'}</button>`;
}

async function toggleFullscreen(): Promise<void> {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      const orientation = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
      await orientation.lock?.('landscape').catch(() => {});
    }
  } catch {
    // Le navigateur refuse le plein écran (iPhone, navigateur intégré à une autre appli…).
  }
}

// ---------- Objets ----------

const SLOT_ICON: Record<Slot, string> = {
  arme: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/></svg>',
  amulette: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3c0 5 2.5 8 6 9 3.5-1 6-4 6-9"/><circle cx="12" cy="16" r="4"/></svg>',
  bague: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="15" r="6"/><path d="M9 6l3-3 3 3-3 3z"/></svg>',
  bijou: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4l3 16 3-16"/></svg>',
};

function itemHtml(id: string | null, slotLabel = '', extra = '', broken = false): string {
  if (!id) {
    return `<div class="objet vide"><span class="objet-icone">${SLOT_ICON[(slotLabel.toLowerCase() as Slot)] ?? ''}</span><div><b>${slotLabel}</b><span>Emplacement vide</span></div></div>`;
  }
  const it = ITEMS[id];
  // Effets qui ne servent pas à la classe jouée : on le dit clairement.
  const useless = uselessNote(id);
  const note = useless ? `<i class="note-objet">${useless}</i>` : '';
  return `<div class="objet ${it.rarity} ${broken ? 'brise' : ''}"><span class="objet-icone">${SLOT_ICON[it.slot]}</span><div><b>${it.name}</b><em>${it.family ? FAMILY_LABEL[it.family] : it.slot === 'arme' && it.rarity !== 'legendaire' ? 'Arme (trophée)' : SLOT_LABEL[slotsFor(id)[0]]} · ${it.rarity === 'commun' ? 'commun' : it.rarity === 'rare' ? 'rare' : it.rarity === 'epique' ? 'épique' : 'légendaire'}${broken ? ' · <strong class="mention-brise">brisé</strong>' : ''}</em><span>${broken ? `Effet désactivé jusqu'à la réparation (${REPAIR_PRICE[it.rarity]} or chez le vendeur gobelin). ` : ''}${it.text}</span>${note}</div>${extra}</div>`;
}

const RARITY_LABEL: Record<string, string> = { commun: 'commun', rare: 'rare', epique: 'épique', legendaire: 'légendaire' };

/** La remarque « sans effet pour ta classe » d'un objet (vide si tout lui sert). */
function uselessNote(id: string): string {
  const cls = ui.run?.classId ?? activeClass();
  const name = classInfo(cls).name;
  const useless = uselessFx(id, cls);
  if (useless.length === 0) return '';
  if (useless.length === Object.keys(ITEMS[id].fx).length) return `Sans effet pour le ${name}.`;
  // On nomme ce qui ne sert pas (avant, la phrase disait toujours « aux Attaques » ou « aux Sorts », parfois à tort).
  const labels = [...new Set(useless.map((k) => USELESS_LABEL[k] ?? 'Une partie de l\'effet'))];
  return `${labels.join(' et ')} ne ${labels.length > 1 ? 'servent' : 'sert'} pas au ${name}.`;
}

/** Le nom d'un effet d'objet propre à certaines classes, pour dire qu'il ne sert pas. */
const USELESS_LABEL: Partial<Record<string, string>> = {
  attackBonus: 'Le bonus aux Attaques', lowHpBonus: 'Le bonus aux Attaques', firstAttackBonus: 'Le bonus aux Attaques', heavyAttackBonus: 'Le bonus aux Attaques',
  spellBonus: 'Le bonus aux Sorts', firstSpellTwice: 'Le bonus aux Sorts', firstSpellFree: 'Le bonus aux Sorts',
  burnBonus: 'Le bonus aux Brûlures', startCharges: 'Les charges arcaniques', fireballBonus: 'Le bonus à Boule de feu',
  startRage: 'La rage', rageOnHpLoss: 'La rage', maxRage: 'La rage', turnRage: 'La rage', executeAlways: 'Le bonus à Exécution',
  bleedFirstAttack: 'Le Saignement', bleedBonus: 'Le Saignement', attackBurn: 'La Brûlure des Attaques', healOnAttack: 'Le soin des Attaques',
  healBonus: 'Le bonus aux soins', allyBonus: 'Le bonus aux alliés', dotDuration: 'Le bonus aux DoT',
};

/** Où se place chaque emplacement autour du héros (colonne gauche ou droite, rang 1 à 3). */
const EQUIP_LAYOUT: Record<SlotKey, [string, number]> = {
  arme: ['g', 1], bague1: ['g', 2], bijou1: ['g', 3], amulette: ['d', 1], bague2: ['d', 2], bijou2: ['d', 3],
};

/** Le nom d'un emplacement : avec Deux armes (Guerrier Fureur), le 2e bijou devient une main gauche. */
function slotLabel(run: RunState, k: SlotKey): string {
  return k === 'bijou2' && hasOffhand(run) ? 'Main gauche' : SLOT_LABEL[k];
}

/** L'équipement : le héros entouré de ses 6 emplacements, la barre de sorts dessous, et la fiche de la case touchée à droite. */
function equipmentOverlay(run: RunState): string {
  const hero = classInfo(run.classId);
  const cap = barCapacity(run);
  const sel = ui.equipSel ?? 'arme';
  const slots = SLOT_KEYS.map((k) => {
    const id = run.equipment[k];
    const broken = run.broken.includes(k);
    const [col, row] = EQUIP_LAYOUT[k];
    const cls = id ? `${ITEMS[id].rarity}${broken ? ' brise' : ''}` : 'vide';
    return `<button type="button" class="case-equipement ${cls} ${sel === k ? 'choisie' : ''}" style="grid-area:${row} / ${col === 'g' ? 1 : 3}" data-action="equip-voir" data-id="${k}" aria-label="${slotLabel(run, k)}${id ? ` : ${ITEMS[id].name}` : ' : vide'}">
      ${SLOT_ICON[id ? ITEMS[id].slot : slotOf(k)]}${broken ? '<span class="pastille-brise">!</span>' : ''}<span class="nom-case">${k === heirloomSlot(run) ? 'Coffre' : slotLabel(run, k)}</span></button>`;
  }).join('');
  const spells = Array.from({ length: cap }, (_, i) => {
    const id = run.spells[i];
    const key = `sort-${i}`;
    return id
      ? `<button type="button" class="case-equipement case-sort ${sel === key ? 'choisie' : ''}" data-action="equip-voir" data-id="${key}" aria-label="${SPELLS[id].name}">${ICON[SPELLS[id].icon]}</button>`
      : `<button type="button" class="case-equipement case-sort vide ${sel === key ? 'choisie' : ''}" data-action="equip-voir" data-id="${key}" aria-label="Emplacement de sort libre"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg></button>`;
  }).join('');
  // La réserve : les sorts connus qui ne sont pas sur la barre (on les échange au feu de camp).
  const reserve = run.spellReserve.map((id, i) => {
    const key = `reserve-${i}`;
    return `<button type="button" class="case-equipement case-sort ${sel === key ? 'choisie' : ''}" data-action="equip-voir" data-id="${key}" aria-label="${SPELLS[id].name} (en réserve)">${ICON[SPELLS[id].icon]}</button>`;
  }).join('');
  return `<div class="overlay"><div class="ecran-equipement">
    <section class="poupee">
      <h2>Équipement</h2>
      <div class="poupee-grille">${slots}<img class="px poupee-heros" ${spriteAttrs(hero.sprite ?? 'guerrier.png')} alt="Le ${hero.name}"></div>
      <div class="poupee-sorts"><span class="titre-rappel">Barre de sorts · ${run.spells.length}/${cap}</span><div>${spells}</div></div>
      ${reserve ? `<div class="poupee-sorts"><span class="titre-rappel">Réserve · ${run.spellReserve.length} sort${run.spellReserve.length > 1 ? 's' : ''}</span><div>${reserve}</div></div>` : ''}
    </section>
    ${equipmentSheet(run, sel)}
  </div></div>`;
}

/** La fiche de la case touchée dans l'équipement. */
function equipmentSheet(run: RunState, sel: string): string {
  const close = '<div class="bas-fiche"><button type="button" class="gros-bouton secondaire" data-action="fermer">Fermer</button></div>';
  if (sel.startsWith('reserve-')) {
    const d = SPELLS[run.spellReserve[Number(sel.slice(8))]];
    if (!d) return equipmentSheet(run, 'arme');
    return `<aside class="fiche-talent fiche-equipement"><div class="haut-fiche"><span class="case-equipement case-sort grande">${ICON[d.icon]}</span><div><div class="titre-fiche">${d.name}</div>
      <div class="etiquettes"><span class="type-talent k-sort">En réserve</span><span class="type-talent">${d.cost > 0 ? `${d.cost} énergie` : 'gratuit'}</span><span class="type-talent">${d.once ? 'une fois par combat' : `recharge ${d.cooldown} tours`}</span></div></div></div>
      <div class="texte-fiche"><p>${d.text}</p><p class="note">Ce sort n'est pas sur ta barre. Au feu de camp, tu peux l'y mettre (touche « ⇄ Changer »).</p></div>${close}</aside>`;
  }
  if (sel.startsWith('sort-')) {
    const id = run.spells[Number(sel.slice(5))];
    if (!id) {
      return `<aside class="fiche-talent fiche-equipement"><div class="haut-fiche"><span class="case-equipement case-sort vide grande"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg></span><div class="titre-fiche">Emplacement libre</div></div>
        <div class="texte-fiche"><p>Un sort de barre de ta classe peut tomber des gardiens : il se range ici.</p></div>${close}</aside>`;
    }
    const d = SPELLS[id];
    return `<aside class="fiche-talent fiche-equipement"><div class="haut-fiche"><span class="case-equipement case-sort grande">${ICON[d.icon]}</span><div><div class="titre-fiche">${d.name}</div>
      <div class="etiquettes"><span class="type-talent k-sort">Sort de barre</span><span class="type-talent">${d.cost > 0 ? `${d.cost} énergie` : 'gratuit'}</span><span class="type-talent">${d.once ? 'une fois par combat' : `recharge ${d.cooldown} tours`}</span></div></div></div>
      <div class="texte-fiche"><p>${d.text}</p></div>${close}</aside>`;
  }
  const key = sel as SlotKey;
  const id = run.equipment[key];
  const icon = SLOT_ICON[slotOf(key)];
  if (!id) {
    const what = slotOf(key) === 'bague' || slotOf(key) === 'bijou' ? `Tu peux porter 2 ${SLOT_LABEL[key].toLowerCase()}x.` : '';
    return `<aside class="fiche-talent fiche-equipement"><div class="haut-fiche"><span class="case-equipement vide grande">${icon}</span><div class="titre-fiche">${SLOT_LABEL[key]} · vide</div></div>
      <div class="texte-fiche"><p>${what} On trouve des objets chez les gardiens, dans les coffres et chez le vendeur gobelin.</p></div>${close}</aside>`;
  }
  const it = ITEMS[id];
  const broken = run.broken.includes(key);
  const note = uselessNote(id);
  return `<aside class="fiche-talent fiche-equipement ${broken ? 'brisee' : ''}"><div class="haut-fiche"><span class="case-equipement ${it.rarity}${broken ? ' brise' : ''} grande">${icon}</span><div><div class="titre-fiche">${it.name}</div>
    <div class="etiquettes"><span class="type-talent">${SLOT_LABEL[key]}</span><span class="type-talent r-${it.rarity}">${RARITY_LABEL[it.rarity]}</span>${broken ? '<span class="type-talent k-brise">brisé</span>' : ''}${key === heirloomSlot(run) ? '<span class="type-talent">du coffre</span>' : ''}</div></div></div>
    <div class="texte-fiche"><p>${it.text}</p>${key === heirloomSlot(run) ? '<p class="note">Emporté du coffre de la guilde : il y retourne si l\'expédition finit bien. S\'il est remplacé, ou si tu tombes pour de bon, il est perdu.</p>' : ''}${broken ? `<p class="alerte-brise">Effet désactivé jusqu'à la réparation : ${REPAIR_PRICE[it.rarity]} or chez le vendeur gobelin.</p>` : ''}${note ? `<p class="note">${note}</p>` : ''}</div>${close}</aside>`;
}

/** Une fenêtre « grille d'objets + fiche à droite » (coffre détaillé, tables de loot), comme les archives. */
function itemGridOverlay(title: string, intro: string, groups: { title: string; entries: { key: string; id: string; seen: boolean }[]; spell?: boolean }[]): string {
  const sel = groups.flatMap((g) => g.entries).find((e) => e.key === ui.itemSel);
  const body = groups.map((g) => `<section class="groupe-archives"><h3>${g.title}</h3><div class="tuiles-archives">${g.entries.map((e) => {
    const it = ITEMS[e.id];
    return `<button type="button" class="tuile-archive ${it.rarity} ${e.seen ? '' : 'inconnue'} ${ui.itemSel === e.key ? 'choisie' : ''}" data-action="objet-voir" data-id="${e.key}" aria-label="${e.seen ? it.name : 'Pas encore découvert'}">${SLOT_ICON[it.slot]}${e.seen ? '' : '<span class="compteur-archive">?</span>'}</button>`;
  }).join('')}${g.spell ? `<button type="button" class="tuile-archive case-sort ${ui.itemSel === `sort|${g.title}` ? 'choisie' : ''}" data-action="objet-voir" data-id="sort|${g.title}" aria-label="Sort de barre">${ICON.charge}</button>` : ''}</div></section>`).join('') || '<p><i>Rien pour l\'instant.</i></p>';
  let sheet = `<aside class="fiche-talent vide"><p>${intro}</p><p>Touche une icône pour voir sa fiche.</p></aside>`;
  if (ui.itemSel?.startsWith('sort|')) {
    sheet = `<aside class="fiche-talent"><div class="haut-fiche"><span class="tuile-archive case-sort grande">${ICON.charge}</span><div class="titre-fiche">Sort de barre</div></div><div class="texte-fiche"><p>Un sort de barre de ta classe que tu n'as pas encore. Il tombe une fois sur cinq environ.</p></div></aside>`;
  } else if (sel) {
    const it = ITEMS[sel.id];
    const tags = `<span class="type-talent">${SLOT_LABEL[slotsFor(sel.id)[0]]}</span><span class="type-talent r-${it.rarity}">${RARITY_LABEL[it.rarity]}</span>`;
    const note = sel.seen ? uselessNote(sel.id) : '';
    sheet = `<aside class="fiche-talent"><div class="haut-fiche"><span class="tuile-archive grande ${it.rarity} ${sel.seen ? '' : 'inconnue'}">${SLOT_ICON[it.slot]}</span><div><div class="titre-fiche">${sel.seen ? it.name : '???'}</div><div class="etiquettes">${tags}</div></div></div>
      <div class="texte-fiche">${sel.seen ? `<p>${it.text}</p>${note ? `<p class="note">${note}</p>` : ''}` : '<p class="note">Pas encore découvert.</p>'}</div></aside>`;
  }
  return `<div class="overlay"><div class="ecran ecran-archives">
    <div class="archives-gauche"><div class="tete-talents"><h2>${title}</h2></div><div class="contenu-archives" data-scroll="table:${title}">${body}</div></div>
    <div class="archives-droite">${sheet}<button type="button" class="gros-bouton secondaire" data-action="fermer">Fermer</button></div>
  </div></div>`;
}

/** Les boutons pour équiper un objet : un par emplacement possible, plus « Laisser ». L'objet porté s'affiche avant, pour comparer. */
function equipChoices(run: RunState, id: string, action: string, leave: string): string {
  const carried = heirloomSlot(run);
  const slots = allowedSlots(run, id);
  // Deux emplacements libres du même type : un seul bouton « Équiper ».
  const seen = new Set<string>();
  const buttons = slots.map((k) => {
    const current = run.equipment[k];
    const label = current ? `Remplacer : ${ITEMS[current].name}${k === carried ? ' <span class="mention-coffre">· Coffre</span>' : ''}` : `Équiper (${slotLabel(run, k).toLowerCase()} libre)`;
    if (!current && seen.has(label)) return '';
    seen.add(label);
    return `<button type="button" class="bouton-objet" ${action} data-slot="${k}">${label}</button>`;
  }).join('');
  // L'effet des objets qui seraient remplacés, pour comparer.
  const worn = slots.map((k) => run.equipment[k]).filter((x, i, a): x is string => !!x && a.indexOf(x) === i);
  const compare = worn.length ? `<p class="comparaison">${worn.map((w) => `Tu portes <b>${ITEMS[w].name}</b> : ${ITEMS[w].text}`).join('<br>')}</p>` : '';
  // L'objet emporté du coffre serait remplacé : il serait perdu pour de bon.
  const twin = wornSlot(run, id) ? '<p class="note">Tu portes déjà cet objet : un seul exemplaire à la fois.</p>'
    : ITEMS[id]?.slot === 'bijou' && isEnergyItem(id) && wornEnergyBijou(run) ? '<p class="note">Tu portes déjà un bijou d\'énergie : un seul à la fois, celui-ci ne peut que le remplacer.</p>' : '';
  const warn = carried && slots.includes(carried) ? `<p class="mention-brise alerte-coffre">⚠ ${ITEMS[run.equipment[carried]!].name} vient du coffre de la guilde : le remplacer, c'est le perdre pour de bon.</p>` : '';
  return `${compare}<div class="choix-objet">${buttons}${leave}</div>${twin}${warn}`;
}

/** Une fiole, teintée de la couleur de la potion. */
function potionIcon(id: string | null, size = 22): string {
  if (!id) return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2 2" aria-hidden="true"><path d="M9 3h6M10 3v5l-5 9a3 3 0 0 0 2.6 4h8.8A3 3 0 0 0 19 17l-5-9V3"/></svg>`;
  const color = POTIONS[id].color;
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 13h9.6l2.2 4a3 3 0 0 1-2.6 4H7.6A3 3 0 0 1 5 17z" fill="${color}"/><path d="M9 3h6M10 3v5l-5 9a3 3 0 0 0 2.6 4h8.8A3 3 0 0 0 19 17l-5-9V3" fill="none" stroke="#f0e6d8" stroke-width="1.6" stroke-linejoin="round"/><circle cx="10" cy="16" r="1" fill="#fff" opacity=".7"/></svg>`;
}

function potionHtml(id: string, extra = ''): string {
  const p = POTIONS[id];
  return `<div class="objet potion-fiche ${p.rarity}"><span class="objet-icone">${potionIcon(id, 30)}</span><div><b>${p.name}</b><em>Potion · ${p.rarity}</em><span>${p.text}</span></div>${extra}</div>`;
}

/** Les archives de la guilde : cartes, monstres et potions vus pendant la run. */
function rememberArchives(run: RunState): void {
  const profile = loadProfile();
  const cards = [...run.deck.map((k) => k.id), ...run.rewardChoices, ...(run.shop?.cards.map((k) => k.id) ?? [])].filter((id) => CARDS[id] && !['statut'].includes(CARDS[id].rarity));
  const enemies = run.combat?.enemies.map((e) => e.defId) ?? [];
  const potions = [...run.potions, run.pendingPotion, ...(run.shop?.potions.map((x) => x.id) ?? [])];
  if (recordSeen(profile, cards, enemies, potions)) saveProfile(profile);
}

function rememberItems(run: RunState): void {
  const profile = loadProfile();
  const ids = [run.pendingItem, ...run.pendingAlts, ...SLOT_KEYS.map((k) => run.equipment[k])].filter((x): x is string => !!x);
  const fresh = ids.filter((id) => !profile.discoveredItems.includes(id));
  if (fresh.length > 0) {
    profile.discoveredItems.push(...fresh);
    saveProfile(profile);
  }
}

// ---------- Barre du haut ----------

/** Le compte à rebours avant que le boss se déchaîne, dans la barre du haut (il clignote au dernier tour). */
function enrageChip(run: RunState): string {
  const c = run.combat;
  if (!c || run.screen !== 'combat' || c.enrageTurn === null) return '';
  if (isEnraged(c)) return `<b class="enrage-haut actif" title="Ses coups sont doublés">${ICON.sablier}Déchaîné : coups doublés</b>`;
  const n = c.enrageTurn - c.turn;
  return `<b class="enrage-haut ${n <= 1 ? 'imminent' : ''}" title="Quand il se déchaîne, ses coups doublent">${ICON.sablier}Se déchaîne dans ${n} tour${n > 1 ? 's' : ''}</b>`;
}

/** Les Flammes dans la barre du haut : 🔥 allumées, puis éteintes jusqu'à 3. */
function flamesHtml(run: RunState): string {
  const n = Math.max(0, run.wipesLeft);
  const icons = Array.from({ length: Math.max(MAX_FLAMES, n) }, (_, i) => `<i class="flamme ${i < n ? '' : 'eteinte'}">🔥</i>`).join('');
  return `<span class="flammes aide" title="Flammes : tomber en brûle une et tu te relèves dans le combat. Au feu de camp, une Flamme donne une action de plus. +1 après chaque seigneur vaincu (3 au plus).">${icons} <span>Flammes ${n}/${MAX_FLAMES}</span></span>`;
}

/** La Blessure laissée par les relèves : PV max en moins jusqu'au prochain repos. */
function woundChip(run: RunState): string {
  const w = run.woundHp ?? 0;
  if (w <= 0) return '';
  const pct = Math.max(10, Math.round((w / (run.maxHp + w)) * 10) * 10);
  return `<span class="chip blessure" title="Blessure : ${w} PV max en moins jusqu'à ton prochain repos au feu de camp">Blessure −${pct} %</span>`;
}

function topbar(run: RunState, hp: number): string {
  return `<div class="topbar">
    <div class="groupe">
      <span class="nom-classe">${classInfo(run.classId).name}</span>
      <span class="stat pv">${ICON.coeur}<span>${hp} / ${run.maxHp}</span></span>
      ${woundChip(run)}
      <span class="stat or">${ICON.piece}<span>${run.gold}</span></span>
      ${run.classId === 'demoniste' ? `<span class="stat eclats" title="Éclats d'âme (conservés d'un combat à l'autre)">◆ <span>${run.combat?.shards ?? run.shards}/${MAX_SHARDS}</span></span>` : ''}
      <span class="potions">${run.potions.map((id, i) => `<button type="button" class="potion-slot ${id ? '' : 'vide'}" ${id ? `data-action="potion" data-slot="${i}" aria-label="${POTIONS[id].name}" title="${POTIONS[id].name}"` : 'disabled aria-label="Emplacement de potion vide"'}>${potionIcon(id)}</button>`).join('')}</span>
    </div>
    <div style="display:flex;flex-direction:column;align-items:center;gap:4px">
      <span class="etape">${chapitre(run.act)} · ${actDef(run.act).name} · ${etageLabel(run)}</span>
      <span class="pips">${run.difficulty ? `<b class="badge-difficulte">Difficulté ${run.difficulty}</b>` : ''}${flamesHtml(run)}${enrageChip(run)}</span>
    </div>
    <div class="groupe">
      <button type="button" class="bouton" data-action="equipement">Équipement · ${SLOT_KEYS.filter((k) => run.equipment[k]).length}/6</button>
      ${run.talents.length ? '<button type="button" class="bouton" data-action="talents-run">Talents</button>' : ''}
      <button type="button" class="bouton" data-action="deck">Paquet · ${run.deck.length}</button>
      ${run.screen === 'combat' ? `<button type="button" class="bouton tuto-bouton ${combatTutoDone(loadProfile(), run.classId) ? '' : 'brille'}" data-action="tuto" aria-label="Tutoriel du combat" title="Tutoriel du combat">?</button>` : ''}
      ${sonButton()}
      <button type="button" class="bouton" data-action="menu">Menu</button>
    </div>
  </div>`;
}

function etageLabel(run: RunState): string {
  const node = currentNode(run);
  if (!node) return 'Entrée';
  const where = run.screen === 'combat' && run.encounter ? ` · ${run.encounter.name}` : '';
  return `Étape ${node.floor + 1}/${FLOORS}${where}`;
}

// ---------- Carte de l'acte ----------

const ROMAINS = ['', 'I', 'II', 'III', 'IV', 'V'];
/** « Chapitre II » : un acte, dans le vocabulaire du jeu (issue #8). */
function chapitre(act: number): string {
  act = chapterIndex(act);
  return `Chapitre ${ROMAINS[act] ?? act}`;
}

const NODE_LABEL: Record<NodeType, string> = {
  combat: 'Combat', elite: 'Gardien', event: '?', shop: 'Vendeur', campfire: 'Feu de camp', chest: 'Coffre', boss: 'Seigneur',
};

const NODE_ICON: Record<NodeType, string> = {
  combat: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/></svg>',
  elite: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a7 7 0 0 0-7 7c0 2.5 1.3 4 3 5v3h8v-3c1.7-1 3-2.5 3-5a7 7 0 0 0-7-7z"/><circle cx="9.5" cy="10.5" r="1.5"/><circle cx="14.5" cy="10.5" r="1.5"/><path d="M10 18v3M14 18v3"/></svg>',
  event: '<span class="noeud-q">?</span>',
  shop: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M6 8h12l1 12H5L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/><circle cx="12" cy="14" r="2"/></svg>',
  campfire: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c1 3 4 5 4 9a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-8z"/><path d="M5 21l14-3M19 21L5 18"/></svg>',
  chest: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="9" width="18" height="11" rx="1"/><path d="M3 9a9 5 0 0 1 18 0M3 13h18M12 12v3"/></svg>',
  boss: '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 8l4 4 5-7 5 7 4-4-2 11H5L3 8z"/></svg>',
};

function nodePos(n: MapNode): { x: number; y: number } {
  const jitter = n.type === 'boss' ? 0 : ((n.id * 37) % 21) - 10;
  return { x: 80 + n.floor * 124, y: 170 + n.lane * 118 + jitter };
}

/** Les quêtes en cours, affichées sur la carte. */
function questTracker(run: RunState): string {
  const lines: string[] = [];
  const legend = legendaryLine(run);
  if (legend) lines.push(legend);
  if (run.sourcesQuest === 'active') lines.push('<p><b>Gardiens des Sources</b> : bats le prochain gardien, il portera la rune.</p>');
  if (run.sourcesQuest === 'rune') lines.push('<p><b>Gardiens des Sources</b> : bats le gardien qui porte la rune.</p>');
  if (run.sourcesQuest === 'done') lines.push('<p><b>Eau des profondeurs</b> : Vulkhar commencera affaibli.</p>');
  if (run.eggsLeft && run.act === 2) lines.push('<p><b>Les œufs de dragon</b> : Vhaeryx aura un add de plus à chaque vague.</p>');
  if ((run.stargazing ?? 0) > 0) lines.push(`<p><b>Les étoiles</b> : tu vois les intentions suivantes pendant ${run.stargazing} combat${run.stargazing > 1 ? 's' : ''}.</p>`);
  return lines.length ? `<div class="quetes"><span class="butin-titre">Quêtes</span>${lines.join('')}</div>` : '';
}

/** La quête légendaire dans le panneau des quêtes : l'étape en cours et ses pastilles (✔ faites, en cours, ??? à venir). */
function legendaryLine(run: RunState): string {
  const field = LEGENDARY_QUEST[run.classId ?? 'guerrier'];
  if (!field || run[field] === 'forged') return '';
  const name = LEGENDARY_NAME[field];
  const step = nextQuestStep(run);
  if (run.questLost) return `<div class="quete-legendaire finie"><span class="q-ico">⚔</span><div><b>${name}</b> : tu es passé à côté d'une étape. La quête s'arrête pour cette expédition.</div></div>`;
  if (!step || !legendaryOpen(run)) return '';
  const t = run.questTarget;
  const node = t?.node != null ? run.map.nodes[t.node] : null;
  const where = step.kind === 'free' ? step.label
    : node ? `${step.label}, étape ${node.floor + 1}`
      : `${step.label}, au ${chapitre(t?.act ?? step.act).toLowerCase()}`;
  const pips = [1, 2, 3].map((i) => i < step.n ? `<span class="q-pip ok">✔ Étape ${i}</span>`
    : i === step.n ? `<span class="q-pip now">${i} · ${where}</span>` : `<span class="q-pip">${i} · ???</span>`).join('');
  const warn = step.kind === 'free' ? '' : ' Si tu passes à côté, la quête s\'arrête.';
  return `<div class="quete-legendaire"><span class="q-ico">⚔</span><div><b>${name}</b> · étape ${step.n} sur 3.${warn}<div class="q-pips">${pips}</div></div></div>`;
}


function mapScreen(run: RunState): string {
  const nodes = run.map.nodes;
  const can = new Set(reachable(run.map, run.position).map((n) => n.id));
  const visited = new Set(run.path);
  const walked = new Set<string>();
  for (let i = 1; i < run.path.length; i++) walked.add(`${run.path[i - 1]}-${run.path[i]}`);

  const lines = nodes.flatMap((n) => n.next.map((m) => {
    const a = nodePos(n);
    const b = nodePos(nodes[m]);
    const done = walked.has(`${n.id}-${m}`);
    const next = run.position === n.id;
    const cls = done ? 'fait' : next ? 'possible' : '';
    return `<line class="${cls}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`;
  })).join('');

  const buttons = nodes.map((n) => {
    const { x, y } = nodePos(n);
    const state = can.has(n.id) ? 'accessible' : visited.has(n.id) ? 'visite' : run.position === n.id ? 'ici' : '';
    const size = n.type === 'boss' ? 84 : 58;
    const label = n.type === 'boss' ? 'Boss' : NODE_LABEL[n.type];
    // L'indice des Veilleurs de l'Aurore : ce « ? » cache un combat, ou un vrai événement.
    const hint = n.hint ? `<span class="indice ${n.hint}" title="${n.hint === 'combat' ? 'Indice des Veilleurs : un combat' : 'Indice des Veilleurs : un vrai événement'}">${n.hint === 'combat' ? '⚔' : '✓'}</span>` : '';
    // Une étape de quête légendaire : en surbrillance, avec son nom dessous.
    const quest = n.quest && legendaryOpen(run) ? `<span class="badge-quete" aria-hidden="true">⚔</span><span class="etiquette-quete">${n.quest.label}</span>` : '';
    return `<button type="button" class="noeud ${n.type} ${state} ${run.position === n.id ? 'ici' : ''} ${quest ? 'quete' : ''}" style="left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px"
      ${can.has(n.id) ? `data-action="noeud" data-id="${n.id}"` : 'disabled'} aria-label="Étape ${n.floor + 1} : ${label}${n.hint ? (n.hint === 'combat' ? ' (un combat)' : ' (un événement)') : ''}${quest ? ` (quête : ${n.quest!.label})` : ''}">${NODE_ICON[n.type]}${hint}${quest}</button>`;
  }).join('');

  const floorsLabels = Array.from({ length: FLOORS }, (_, f) => `<span class="etage-num" style="left:${80 + f * 124 - 30}px">${f + 1}</span>`).join('');

  const legend = (['combat', 'elite', 'event', 'shop', 'chest', 'campfire', 'boss'] as NodeType[])
    .map((t) => `<span class="legende-item"><span class="noeud mini ${t}">${NODE_ICON[t]}</span>${NODE_LABEL[t] === '?' ? 'Inconnu' : NODE_LABEL[t]}</span>`).join('');

  return `${topbar(run, run.hp)}
    <div class="carte-acte">
      <h2 class="carte-titre">${run.position === null ? 'Choisis ton point de départ' : 'Choisis ton chemin'}</h2>
      ${floorsLabels}
      <svg class="liens" width="1280" height="720" aria-hidden="true">${lines}</svg>
      ${buttons}
      <div class="legende">${legend}</div>
      ${questTracker(run)}
      ${run.questToast ? `<div class="toast-quete ${run.questToast.kind}" role="status">${run.questToast.text}</div>` : ''}

    </div>`;
}

function eventScreen(run: RunState): string {
  const ev = run.eventId ? EVENTS[run.eventId] : null;
  if (!ev) return '';
  if (run.eventOutcome) {
    return `${topbar(run, run.hp)}<div class="ecran">
      <h2>${ev.title}</h2>
      <p class="texte-evenement">${run.eventOutcome}</p>
      <button type="button" class="gros-bouton" data-action="evenement-fin">Continuer</button>
    </div>`;
  }
  const choices = ev.choices.map((ch, i) => {
    const lock = eventChoiceLock(run, i);
    // Une quête d'une autre classe : son petit gain, avec un clin d'œil à la quête.
    const v = choiceView(run, ch);
    const hint = v.hint ? `<i class="indice-classe">${v.hint}</i>` : '';
    return lock
      ? `<button type="button" class="choix-evenement verrouille" disabled><b>${v.label}</b><span>${v.detail}</span><em>${lock}</em></button>`
      : `<button type="button" class="choix-evenement" data-action="choix" data-index="${i}"><b>${v.label}</b><span>${v.detail}</span>${hint}</button>`;
  }).join('');
  return `${topbar(run, run.hp)}<div class="ecran">
    <h2>${ev.title}</h2>
    <p class="texte-evenement">${ev.text}</p>
    ${ev.warriorText && run.classId === 'guerrier' ? `<p class="texte-evenement classe">${ev.warriorText}</p>` : ''}
    <div class="choix-liste">${choices}</div>
  </div>`;
}

/** Le choix du compagnon du Chasseur, au départ de l'expédition (le dernier choisi est proposé). */
function companionScreen(run: RunState): string {
  const chosen: CompanionId = ui.companion ?? loadProfile().lastCompanion ?? 'loup';
  const last = loadProfile().lastCompanion;
  const tiles = COMPANION_IDS.map((id) => {
    const d = COMPANIONS[id];
    return `<button type="button" class="choix-feu choix-compagnon ${id === chosen ? 'principal' : ''}" data-action="compagnon" data-id="${id}" aria-pressed="${id === chosen}">
      <img class="px" ${spriteAttrs(`familier_${id}.png`, COMPANION_IDS.indexOf(id))} alt="">
      <span class="texte-choix"><b>${d.name} <small>· ${d.role}</small></b><span>${d.text}</span>${id === last ? '<span class="effet-choix">Ton dernier compagnon</span>' : ''}</span></button>`;
  }).join('');
  return `${topbar(run, run.hp)}<div class="ecran">
    <h2>Ton compagnon</h2>
    <p class="texte-evenement">Il te suit pour toute l'expédition et agit seul à la fin de chacun de tes tours, sur ta dernière cible.</p>
    <div class="choix-compagnons">${tiles}</div>
    <button type="button" class="gros-bouton" data-action="compagnon-partir">Partir avec le ${COMPANIONS[chosen].name}</button>
  </div>`;
}

function blessingScreen(run: RunState): string {
  if (ui.blessingRemove) {
    const cards = deckList(run.deck, (card) => cardHtml(card, { action: `data-action="carte-a-confirmer" data-uid="${card.uid}"` }));
    return `${topbar(run, run.hp)}<div class="ecran" style="justify-content:flex-start;padding-top:70px;gap:14px">
      <h2>Allègement</h2>
      <p>Choisis la carte à retirer de ton paquet.</p>
      <div class="liste-deck">${cards}</div>
      <button type="button" class="gros-bouton secondaire" data-action="benediction-retour">Retour</button>
    </div>${cardConfirmWindow(run, 'Retirer', 'Retirer', 'benediction-carte', 'La carte disparaît de ton paquet pour toute l\'expédition.')}`;
  }
  const choices = run.blessings.map((id) => {
    const b = BLESSINGS[id];
    return `<button type="button" class="choix-evenement" data-action="benediction" data-id="${id}"><b>${b.name}</b><span>${b.text}</span></button>`;
  }).join('');
  return `${topbar(run, run.hp)}<div class="ecran">
    ${run.expedition === 'necropole' ? `<img class="px" src="${A('ilvane.png')}" alt="Ilvane, la dernière Veilleuse" style="width:144px;height:144px">
    <h2>Ilvane, la dernière Veilleuse</h2>
    <p class="texte-evenement">Au pied du premier pont d'os, une elfe en armure claire garde une lanterne allumée. « Brégan ne monte pas jusqu'ici. Moi, j'ai vu tomber tous ceux qui ont essayé. Prends ceci, et ne laisse pas le froid te gagner. »</p>`
    : `<img class="px" src="${A('bregan.png')}" alt="Brégan le Passeur" style="width:144px;height:144px">
    <h2>Brégan le Passeur</h2>
    <p class="texte-evenement">À l'entrée des Profondeurs Ardentes, un vieux nain t'attend près de sa barque. « Les profondeurs n'aiment pas les visiteurs. Prends ceci, ça pourrait te sauver la vie. »</p>`}
    <div class="choix-liste grille">${choices}</div>
  </div>`;
}

// ---------- Vendeur gobelin ----------

function shopScreen(run: RunState): string {
  const shop = run.shop;
  if (!shop) return '';

  if (ui.shopMode === 'upgrade' && ui.upgradeUid !== null) {
    return `${topbar(run, run.hp)}${upgradePreview(run, ui.upgradeUid, `Améliorer pour ${servicePrice(run.upgradesBought)} or`, 'data-action="service-carte"')}`;
  }
  if (ui.shopMode) {
    const remove = ui.shopMode === 'remove';
    const cards = deckList(run.deck, (card) => {
      const ok = remove || (!card.upgraded && !CARDS[card.id].unplayable);
      const action = remove ? 'carte-a-confirmer' : 'apercu-amelioration';
      return cardHtml(card, { action: ok ? `data-action="${action}" data-uid="${card.uid}"` : 'disabled', disabled: !ok });
    });
    return `${topbar(run, run.hp)}<div class="ecran" style="justify-content:flex-start;padding-top:70px;gap:14px">
      <h2>${remove ? 'Retirer une carte' : 'Améliorer une carte'}</h2>
      <p>${remove ? 'Choisis la carte à retirer définitivement de ton paquet.' : 'Choisis la carte à améliorer.'} Prix : ${servicePrice(remove ? run.removals : run.upgradesBought)} or.</p>
      <div class="liste-deck">${cards}</div>
      <button type="button" class="gros-bouton secondaire" data-action="boutique-retour">Retour</button>
    </div>${remove ? cardConfirmWindow(run, 'Retirer', `Retirer · ${servicePrice(run.removals)} or`, 'service-carte', 'La carte disparaît de ton paquet pour toute l\'expédition.') : ''}`;
  }

  const piece = (price: number, ok: boolean, promo = false) => `<span class="prix ${ok ? '' : 'trop-cher'} ${promo ? 'promo' : ''}">${ICON.piece}${price}${promo ? ' · promo' : ''}</span>`;
  const isPromo = (id: string, price: number) => price < (CARDS[id].rarity === 'commune' ? 45 : CARDS[id].rarity === 'peu_commune' ? 68 : 135);

  // L'étal : toucher un article ouvre sa fiche (en fenêtre), l'achat se confirme dans la fiche.
  const cards = shop.cards.map((item, i) => item.sold
    ? '<div class="article vendu"><div class="vendu-texte">Vendu</div></div>'
    : `<div class="article">
      ${cardHtml({ uid: 0, id: item.id, upgraded: false }, { action: `data-action="carte-boutique" data-index="${i}"`, disabled: run.gold < item.price })}
      ${piece(item.price, run.gold >= item.price, isPromo(item.id, item.price))}
    </div>`).join('');
  const shopItems = shop.items.map((item, i) => item.sold
    ? '<div class="article-tuile"><span class="case-equipement vide vendu-tuile">Vendu</span></div>'
    : `<button type="button" class="article-tuile" data-action="objet-boutique" data-index="${i}" aria-label="${ITEMS[item.id].name}">
      <span class="case-equipement ${ITEMS[item.id].rarity}">${SLOT_ICON[ITEMS[item.id].slot]}</span>${piece(item.price, run.gold >= item.price)}</button>`).join('');
  const shopPotions = shop.potions.map((item, i) => item.sold
    ? '<div class="article-tuile"><span class="case-equipement vide vendu-tuile">Vendu</span></div>'
    : `<button type="button" class="article-tuile" data-action="potion-boutique" data-index="${i}" aria-label="${POTIONS[item.id].name}">
      <span class="case-equipement ${POTIONS[item.id].rarity}">${potionIcon(item.id, 44)}</span>${piece(item.price, run.gold >= item.price)}</button>`).join('');

  const service = (kind: 'remove' | 'upgrade', label: string, used: boolean, count: number) => {
    const price = servicePrice(count);
    const ok = !used && run.gold >= price;
    return `<button type="button" class="service" ${ok ? `data-action="service" data-service="${kind}"` : 'disabled'}>
      <b>${label}</b><span>${used ? 'Déjà utilisé lors de cette visite' : `${ICON.piece} ${price} or`}</span>
    </button>`;
  };

  return `${topbar(run, run.hp)}
    <div class="boutique">
      <div class="vendeur">
        <img class="px" src="${A('vendeur_gobelin.png')}" alt="Le vendeur gobelin" style="width:192px;height:192px">
        <p class="replique">« Tout est à vendre, champion ! Même ce qui ne m'appartient pas. »</p>
        <div class="services">
          ${service('remove', 'Retirer une carte', shop.removeUsed, run.removals)}
          ${service('upgrade', 'Améliorer une carte', shop.upgradeUsed, run.upgradesBought)}
          ${run.broken.map((k) => {
            const id = run.equipment[k]!;
            const price = REPAIR_PRICE[ITEMS[id].rarity];
            const ok = run.gold >= price;
            return `<button type="button" class="service reparation" ${ok ? `data-action="reparer" data-slot="${k}"` : 'disabled'}><b>Réparer : ${ITEMS[id].name}</b><span>${ICON.piece} ${price} or</span></button>`;
          }).join('')}
          <button type="button" class="gros-bouton secondaire" data-action="partir">Partir</button>
        </div>
      </div>
      <div class="etal">
        <h2 class="titre-boutique">Le vendeur gobelin</h2>
        <div class="articles">${cards}</div>
        <div class="rayons">
          <div class="rayon"><span class="titre-rappel">Objets</span><div>${shopItems}</div></div>
          <div class="rayon"><span class="titre-rappel">Potions</span><div>${shopPotions}</div></div>
        </div>
      </div>
    </div>
    ${shopSheet(run)}`;
}

/** La fiche d'un article du vendeur, en fenêtre par-dessus l'étal, avec le bouton d'achat (la confirmation). */
function shopSheet(run: RunState): string {
  const shop = run.shop!;
  const tag = (text: string, cls = '') => `<span class="type-talent ${cls}">${text}</span>`;
  const back = (action: string) => `<button type="button" class="gros-bouton secondaire" data-action="${action}">Retour</button>`;
  const noGold = '<p class="note">Pas assez d\'or.</p>';
  let body = '';
  if (ui.shopCard != null && shop.cards[ui.shopCard] && !shop.cards[ui.shopCard].sold) {
    const item = shop.cards[ui.shopCard];
    const def = CARDS[item.id];
    const ok = run.gold >= item.price;
    body = `<div class="titre-fiche">${def.name}</div>
      <div class="etiquettes">${tag(def.type)}${tag(CARD_RARITY_LABEL[def.rarity] ?? def.rarity)}</div>
      <div class="cartes-rappel">${cardHtml({ uid: 0, id: item.id, upgraded: false }, { action: 'disabled' })}</div>
      ${ok ? '' : noGold}
      <div class="boutons-fiche"><button type="button" class="gros-bouton" ${ok ? `data-action="acheter" data-index="${ui.shopCard}"` : 'disabled'}>Acheter · ${item.price} or</button>${back('annuler-carte')}</div>`;
  } else if (ui.shopItem !== null && shop.items[ui.shopItem] && !shop.items[ui.shopItem].sold) {
    const item = shop.items[ui.shopItem];
    const it = ITEMS[item.id];
    const ok = run.gold >= item.price;
    const note = uselessNote(item.id);
    body = `<div class="haut-fiche"><span class="case-equipement ${it.rarity} grande">${SLOT_ICON[it.slot]}</span><div><div class="titre-fiche">${it.name}</div>
      <div class="etiquettes">${tag(SLOT_LABEL[slotsFor(item.id)[0]])}${tag(RARITY_LABEL[it.rarity], `r-${it.rarity}`)}</div></div></div>
      <div class="texte-fiche"><p>${it.text}</p>${note ? `<p class="note">${note}</p>` : ''}</div>
      ${ok
        ? `<p class="note">Acheter pour <b>${item.price} or</b> : choisis l'emplacement. Un objet remplacé est perdu.</p>${equipChoices(run, item.id, `data-action="acheter-objet" data-index="${ui.shopItem}"`, back('annuler-objet'))}`
        : `${noGold}<div class="boutons-fiche"><button type="button" class="gros-bouton" disabled>Acheter · ${item.price} or</button>${back('annuler-objet')}</div>`}`;
  } else if (ui.shopPotion !== null && shop.potions[ui.shopPotion] && !shop.potions[ui.shopPotion].sold) {
    const item = shop.potions[ui.shopPotion];
    const d = POTIONS[item.id];
    const free = run.potions.includes(null);
    const ok = free && run.gold >= item.price;
    const why = !free ? 'Tes emplacements de potion sont pleins : jette ou bois une potion d\'abord.' : run.gold < item.price ? 'Pas assez d\'or.' : '';
    body = `<div class="haut-fiche"><span class="case-equipement ${d.rarity} grande">${potionIcon(item.id, 52)}</span><div><div class="titre-fiche">${d.name}</div>
      <div class="etiquettes">${tag('Potion')}${tag(d.rarity, `r-${d.rarity}`)}</div></div></div>
      <div class="texte-fiche"><p>${d.text}</p></div>
      ${why ? `<p class="note">${why}</p>` : ''}
      <div class="boutons-fiche"><button type="button" class="gros-bouton" ${ok ? `data-action="acheter-potion" data-index="${ui.shopPotion}"` : 'disabled'}>Acheter · ${item.price} or</button>${back('annuler-potion')}</div>`;
  }
  return body ? `<div class="fenetre-boutique"><aside class="fiche-talent fiche-boutique">${body}</aside></div>` : '';
}

// ---------- Écran de combat ----------

function enemyChips(e: EnemyState): string {
  const b = e.buffs;
  const chips: string[] = [];
  if (b.puissance > 0) chips.push(`<span class="chip">Puissance ${b.puissance}</span>`);
  if (b.demoralise > 0) chips.push(`<span class="chip debuff">Démoralisé ${b.demoralise}</span>`);
  if (b.ralenti > 0) chips.push(`<span class="chip debuff">Ralenti ${b.ralenti}</span>`);
  if (b.armureFracassee > 0) chips.push(`<span class="chip debuff">Armure fracassée ${b.armureFracassee}</span>`);
  if (b.saignement > 0) chips.push(`<span class="chip saigne">Saignement ${b.saignement}</span>`);
  if (b.brulure) chips.push(`<span class="chip brule" title="Dégâts au début de son tour, puis −1. 30 au plus.">Brûlure ${b.brulure}${b.brulure >= BURN_CAP ? ' · max' : ''}</span>`);
  const gelMax = ui.run?.combat ? freezeThreshold(ui.run.combat, e) : 5;
  if (b.gel) chips.push(`<span class="chip gel" title="À ${gelMax} cumuls : Gelé${e.freezes ? ` (endurci au froid : +${e.freezes})` : ''}">Gel ${b.gel}/${gelMax}</span>`);
  if (e.gele) chips.push(`<span class="chip gel" title="${e.gele === 'skip' ? 'Perd son prochain tour' : 'Prochaine attaque réduite de moitié'}">Gelé${e.gele === 'half' ? ' : attaque ÷ 2' : ''}</span>`);
  if (e.mouton) chips.push(`<span class="chip debuff" title="Ne fait rien ; reprend forme s'il est blessé">Mouton ${e.mouton}</span>`);
  if (e.defId === 'yzhar' && (e.phase ?? 1) >= 2) {
    const down = ui.run?.combat?.carapaceDown;
    chips.push(down ? `<span class="chip debuff" title="La Carapace est tombée : double dégâts">Carapace tombée · ×2</span>` : `<span class="chip" title="Le Corps ne subit que ${Math.round(100 * YZHAR.carapace)} % des dégâts. Fais-la tomber en tuant les 2 Tentacules intérieurs quand il t'avale">Carapace divine · −${Math.round(100 * (1 - YZHAR.carapace))} %</span>`);
  }
  if (e.buried) chips.push(`<span class="chip" title="Ne peut pas être ciblé ; les DoT et les zones le touchent. Resurgit dans ${e.buried} tour${e.buried > 1 ? 's' : ''}">Enseveli</span>`);
  else if (e.untargetable) chips.push('<span class="chip">Insaisissable</span>');
  const resist = e.resist ?? ENEMIES[e.defId].resist;
  if (resist && resist !== 'aucune') chips.push(`<span class="chip">Résistance (${resist === 'sorts' ? 'Sorts' : 'Attaques'})</span>`);
  for (const d of e.dots ?? []) chips.push(`<span class="chip ombre" title="${d.dmg} dégâts au début de son tour${d.grow ? `, +${d.grow} à chaque fois` : ''}, encore ${d.turns} tours">${DOT_LABEL[d.id] ?? 'DoT'} ${d.dmg} · ${d.turns}t</span>`);
  if (e.curses?.includes('fatigue')) chips.push(`<span class="chip ombre">Fatigue : −${e.fatigue} dégâts (${e.fatigueTurns}t)</span>`);
  if (e.curses?.includes('elements')) chips.push(`<span class="chip ombre">Éléments : Sorts +${e.elements} % (${e.elementsTurns}t)</span>`);
  if (e.tongues) chips.push(`<span class="chip ombre" title="Ses prochaines Incantations prennent un tour de plus">Langages ${e.tongues}</span>`);
  if (e.curses?.includes('faiblesse')) chips.push('<span class="chip ombre">Malédiction de faiblesse</span>');
  if (e.seed) chips.push(`<span class="chip ombre" title="Elle éclate à sa mort ou dans ${e.seed.turns} tour${e.seed.turns > 1 ? 's' : ''} : ${e.seed.dmg} dégâts et DoT ${e.seed.dot} aux autres ennemis">Graine · ${e.seed.turns}t</span>`);
  if (e.haunted) chips.push(`<span class="chip ombre">Hanté : DoT +50 % (${e.haunted}t)</span>`);
  if (e.enslaved) chips.push(`<span class="chip">Asservi ${e.enslaved} : frappe ses alliés</span>`);
  if (e.flying) chips.push('<span class="chip" title="Tes Attaques à cible unique ne peuvent pas le viser (les Sorts et les zones, si)">En vol</span>');
  if (e.mutations?.length) chips.push(`<span class="chip ${e.mutated ? 'debuff' : ''}" title="${e.mutated ? 'Mutation active' : 'Sous 50 % de PV'}">${e.mutated ? 'Muté' : 'Mutation à 50 %'} : ${e.mutations.map((m) => MUTATION_LABEL[m]).join(', ')}</span>`);
  if (e.breaths) chips.push(`<span class="chip">Souffles : ${e.breaths.map((b) => ({ brulant: 'brûlant', corrosif: 'corrosif', glacial: 'glacial', foudre: 'de foudre', chair: 'de chair' } as Record<string, string>)[b]).join(' et ')}</span>`);
  if (e.giant) chips.push(`<span class="chip">Géant : +5 dégâts (${e.giant} tours)</span>`);
  if (e.haste) chips.push('<span class="chip">Vitesse : agit deux fois</span>');
  if (e.defId === 'ossyrax' && !e.revived) chips.push('<span class="chip">Deux vies</span>');
  // Acte 3 : les boss secondaires d'Irem.
  const c3 = ui.run?.combat;
  if (e.masked && c3?.gear?.seeHallucinations) chips.push(`<span class="chip">${e.defId === 'mehkar' ? 'Le vrai Méhkar' : 'Copie'}</span>`);
  if (e.immune) {
    const swap = c3 ? turnsBeforeSwap(c3) : 0;
    chips.push(`<span class="chip bouclier-saldris" title="Ne subit aucun dégât de ce type (les DoT et les effets de zone passent)">Immunisé (${e.immune === 'sorts' ? 'Sorts' : 'Attaques'})</span><span class="chip" title="Les Rois échangent leurs immunités">Échange ${swap === 0 ? 'à la fin de ce tour' : `dans ${swap} tour${swap > 1 ? 's' : ''}`}</span>`);
    const fallen = c3?.enemies.find((o) => o.dead && o.twinRevive && o !== e);
    if (fallen) chips.push(`<span class="chip alerte" title="Lien des jumeaux : tue-le avant, ou son frère se relève">Relève ${fallen.name} dans ${fallen.twinRevive} tour${fallen.twinRevive! > 1 ? 's' : ''}</span>`);
  }
  if (e.vengeance) chips.push('<span class="chip debuff" title="Il frappe 50 % plus fort jusqu\'à la fin du combat">Vengeance royale</span>');
  if (e.defId === 'limon') {
    chips.push((e.fige ?? 0) > 0
      ? `<span class="chip gel" title="N'agit plus et subit double dégâts">Figé ${e.fige}</span>`
      : `<span class="chip" title="Chaque débuff que tu lui appliques ajoute 1 cumul (pas les DoT)">Figeage ${e.figeage ?? 0}/${IREM.limonStacks}</span>`);
  }
  if (e.defId === 'sartaq' && (e.suspended ?? 0) > 0) chips.push('<span class="chip debuff" title="Pas de blocage à son prochain tour">Suprématie brisée</span>');
  if (e.surfaced && c3?.gear?.surfaceDouble) chips.push('<span class="chip">Vient de resurgir</span>');
  if (e.defId === 'skarn' && (e.phase ?? 1) === 1) chips.push('<span class="chip">Immunisé (Œufs)</span>');
  if (ui.run?.encounter?.rune && ENEMIES[e.defId].elite) chips.push('<span class="chip rune">Rune des Sources</span>');
  if (b.peur) chips.push('<span class="chip debuff">Apeuré</span>');
  if (ui.run?.classId === 'paladin' && ENEMIES[e.defId].tags?.includes('mortvivant')) chips.push('<span class="chip impie">Mort-vivant</span>');
  if (ui.run?.classId === 'paladin' && ENEMIES[e.defId].tags?.includes('demon')) chips.push('<span class="chip impie">Démon</span>');
  if (b.poison) chips.push(`<span class="chip poison" title="Chaque Attaque qui le touche : +${b.poison} dégâts. −1 à la fin de son tour">Poison ${b.poison}</span>`);
  if (e.vendetta) chips.push('<span class="chip debuff" title="Tes Attaques : +50 % et +2 Poison">Vendetta</span>');
  if (e.stun) chips.push(`<span class="chip debuff">Contrôlé ${e.stun}</span>`);
  if (e.sap) chips.push(`<span class="chip debuff" title="Ne fait rien ; se réveille s'il est blessé">Assommé ${e.sap}</span>`);
  if (e.disarmed) chips.push('<span class="chip debuff">Désarmé</span>');
  if (e.noHeal) chips.push('<span class="chip debuff">Insoignable</span>');
  // La Nécropole : se relèvera, intangible, coutures, cartes retenues…
  if (ui.run?.combat) for (const k of necroChips(ui.run.combat, e)) chips.push(`<span class="chip ${k.kind}" title="${attr(k.title)}">${k.text}</span>`);
  if (e.shield) chips.push(`<span class="chip bouclier-saldris">Anti-${e.shield} : renvoie 50 %</span><span class="chip">Ensuite : anti-${e.shield === 'coups' ? 'sorts' : 'coups'}</span>`);
  return chips.join('');
}

/** Résumé court d'une intention (Amulette de clairvoyance). */
function intentShort(i: Intent): string {
  if (i.cast) return `Incantation : ${i.cast}`;
  switch (i.kind) {
    case 'attack': return `Attaque ${i.dmg}${i.times && i.times > 1 ? ` × ${i.times}` : ''}`;
    case 'block': return `Blocage ${i.amount}`;
    case 'buff': return `Puissance +${i.puissance}`;
    case 'heal': return `Soin ${i.amount}`;
    case 'curse': return i.label;
    case 'summon': return i.label;
    case 'blink': return i.flight ? 'Envol' : 'Clignement';
    case 'idle': return i.label;
    case 'hatch': return i.label;
    case 'potion': return i.label;
    case 'burrow': return i.label;
    case 'necro': return i.label;
  }
}

/** Ce que fait une malédiction, en une phrase. */
function curseText(i: PlayerCurse): string {
  const parts: string[] = [];
  if (i.demoralise) parts.push(`Démoralisé ${i.demoralise} tours (tes Attaques −25 %)`);
  if (i.impie) parts.push(`ta 1re carte de chaque tour coûte 1 de plus (${i.impie} tours)`);
  if (i.arcane) parts.push('tes Sorts coûtent 1 de plus au prochain tour');
  if (i.manaBurn) parts.push(`${i.manaBurn} énergie de moins au prochain tour`);
  if (i.panic) parts.push(`${i.panic} cartes Paniquées au prochain tour`);
  if (i.fardeau) parts.push(`${i.fardeau} Fardeaux dans ta pioche`);
  if (i.bomb) parts.push('une Bombe vivante dans ta main');
  if (i.folie) parts.push(`+${i.folie} Folie`);
  if (i.sable) parts.push(`${i.sable} Sable dans ta pioche`);
  if (i.sableHand) parts.push(`${i.sableHand} Sable dans ta main`);
  if (i.hallucinations) parts.push(`${i.hallucinations} Hallucinations dans ta main`);
  if (i.domination) parts.push('pendant ton prochain tour, ta première Attaque te frappera toi-même');
  if (i.toxine) parts.push(`Toxine ${i.toxine} tours (2 dégâts au début de ton tour)`);
  if (i.peste) parts.push(`Peste ${i.peste} tours (tes soins réduits de moitié)`);
  if (i.ralenti) parts.push(`Ralenti ${i.ralenti} tour${i.ralenti > 1 ? 's' : ''} (25 % de blocage en moins)`);
  if (i.fracasse) parts.push(`Armure fracassée ${i.fracasse} tours (tu subis 50 % de dégâts en plus)`);
  if (i.ombre) parts.push(`+${i.ombre} Ombre rongeuse (+2 dégâts à chaque attaque reçue, tout le combat)`);
  if (i.discard) parts.push(`${i.discard} carte${i.discard > 1 ? 's' : ''} défaussée${i.discard > 1 ? 's' : ''} au hasard au début de ton tour`);
  if (i.cendres) parts.push(`${i.cendres} Cendres dans ta main`);
  if (i.energyLoss) parts.push(`${i.energyLoss} énergie de moins au prochain tour`);
  if (i.affliction) parts.push('une Affliction de sang au hasard (à 5, tu es Transformé)');
  if (i.petStun) parts.push(`ton compagnon ou ton familier est étourdi ${i.petStun} tour`);
  if (i.regard) parts.push(`Regard sombre ${i.regard} tours : mets-toi à couvert ou subis des dégâts`);
  if (i.swallow) parts.push('il t\'avale : 2 tours dans ses entrailles');
  if (i.givre) parts.push(`Givremort +${i.givre} tour${i.givre > 1 ? 's' : ''} (ta 1re carte de chaque tour coûte 1 de plus)`);
  if (i.larmes) parts.push(`${i.larmes} Larmes dans ta main (1 PV perdu par Larme gardée en fin de tour)`);
  if (i.lignee) {
    const cls = ui.run?.classId;
    parts.push(cls === 'mage' ? 'Malédiction de lignée : 1 carte de moins en main pendant 2 tours'
      : cls === 'chaman' ? 'Malédiction de lignée : tes totems s\'effondrent, plus de totem pendant 2 tours'
      : cls === 'druide' ? 'Malédiction de lignée : retour en forme normale, plus de changement pendant 2 tours'
      : cls === 'chasseur' ? 'Malédiction de lignée : ton compagnon s\'enfuit 2 tours'
      : cls === 'demoniste' ? 'Malédiction de lignée : ton familier se retourne contre toi 2 tours'
      : cls === 'pretre' ? 'Malédiction de lignée : tes soins te blessent 2 tours'
      : cls === 'voleur' ? 'Malédiction de lignée : tes points de combo s\'envolent, plus de combo pendant 2 tours'
      : cls === 'paladin' ? 'Malédiction de lignée : ta Puissance sacrée s\'éteint, plus de gain pendant 2 tours'
      : 'Malédiction de lignée : forcé en posture Berserker 2 tours');
  }
  const text = parts.join(', ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Un texte sûr dans un attribut HTML (title). */
function attr(t: string): string {
  return t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

/** Ce que l'attaque fait en plus des dégâts, en une phrase (vide si rien). */
function attackExtraText(i: Extract<Intent, { kind: 'attack' }>): string {
  const parts: string[] = [];
  if (i.pierce) parts.push('ignore ton blocage');
  if (i.addZone) parts.push(`${i.addZone > 1 ? `${i.addZone} Zones` : 'une Zone'} de feu dans ta main (joue-la pour Bouger, sinon 6 dégâts en fin de tour)`);
  if (i.stealGold) parts.push(`te vole ${i.stealGold} or s'il te blesse`);
  if (i.drawPenalty) parts.push(`tu pioches ${i.drawPenalty} cartes de moins`);
  if (i.grow) parts.push(`+${i.grow} dégâts à chaque fois`);
  if (i.effect) {
    const t = curseText(i.effect);
    if (t) parts.push(t.charAt(0).toLowerCase() + t.slice(1));
  }
  return parts.join(' ; ');
}

/** Ce que fait une incantation à la fin du tour. */
function castEffectText(c: CombatState, e: EnemyState, i: Intent): string {
  switch (i.kind) {
    case 'attack': {
      const extra = attackExtraText({ ...i, drawPenalty: undefined });
      return `${previewIntentDamage(c, e)} dégâts à la fin de ce tour${i.drawPenalty ? `, et tu pioches ${i.drawPenalty} cartes de moins` : ''}${extra ? `. En plus : ${extra}` : ''}`;
    }
    case 'heal': return `${i.all ? 'Soigne tous ses alliés' : 'Soigne un allié'} de ${i.amount} PV à la fin de ce tour`;
    case 'potion': return `${GRIZZIK_POTIONS[i.potion].split(' : ')[1]}, à la fin de ce tour`;
    case 'hatch': return 'Tous les Œufs éclosent à la fin de ce tour';
    case 'curse': return curseText(i);
    case 'buff': return `À la fin de ce tour : Puissance +${i.puissance} ${i.target === 'allies' ? 'à tous ses alliés (+' + i.puissance + ' dégâts par attaque)' : 'pour lui (+' + i.puissance + ' dégâts par attaque)'}`;
    case 'block': return `À la fin de ce tour : +${i.amount} blocage`;
    case 'summon': return `À la fin de ce tour : ${i.label}`;
    case 'blink': return i.flight ? 'À la fin de ce tour, il s\'envole : tes Attaques à cible unique ne pourront plus le viser' : 'À la fin de ce tour, il Cligne : tu ne pourras plus le cibler pendant ton prochain tour';
    case 'necro': return necroIntentText(c, e, i);
    case 'burrow': return `À la fin de ce tour, il s'enfouit dans le sable${i.turns > 1 ? ` pendant ${i.turns} tours` : ''}`;
    default: return 'Prend effet à la fin de ce tour';
  }
}

function intentHtml(c: CombatState, e: EnemyState): string {
  const next = c.gear?.seeTwoIntents || c.seeAll ? `<div class="intention-suivante">Ensuite : ${intentShort(intentAt(ENEMIES[e.defId], e.step + 1, e.phase ?? 1, e.hp < e.maxHp / 2))}</div>` : '';
  return intentNow(c, e) + next;
}

function intentNow(c: CombatState, e: EnemyState): string {
  const i = e.intent;
  if (e.mouton) return `<div class="intention interrompu">Mouton : ne fait rien</div>`;
  if (e.stun) return `<div class="intention interrompu">Contrôlé : ne fait rien</div>`;
  if (e.sap) return `<div class="intention interrompu">Assommé : ne fait rien</div>`;
  if (e.gele === 'skip') return `<div class="intention interrompu gele">Gelé : passe son tour</div>`;
  if (e.interrupted) return `<div class="intention interrompu">Interrompu</div>`;
  if (i.cast) {
    const effet = castEffectText(c, e, i);
    const locked = !isInterruptible(i);
    // Au-dessus de l'ennemi, une étiquette (son effet en bulle) ; le cadre complet (jauge, effet) passe sous sa barre de vie.
    return `<div class="intention ${locked ? '' : 'soutien'} incante aide" title="${attr(`${i.cast} : ${effet}.`)}">${ICON.sablier}<span>${i.cast}</span></div><!--detail--><div class="cast ${locked ? 'bloque' : ''}"><div class="tete"><span>${i.cast}${e.delayed ? ' (retardé)' : ''}</span><b>${locked ? 'Impossible à interrompre' : 'Interruptible'}</b></div><div class="jauge"><div></div></div><div class="effet">${effet}</div></div>`;
  }
  switch (i.kind) {
    case 'attack': {
      // Méhkar et ses Copies : leurs dégâts trahiraient le vrai.
      const hidden = e.masked && !c.gear?.seeHallucinations;
      const dmg = hidden ? '?' : previewIntentDamage(c, e) ?? 0;
      const times = i.times && i.times > 1 ? ` × ${i.times}` : '';
      const zone = i.addZone ? ' + Zone de feu' : i.stealGold ? ` + vole ${i.stealGold} or` : '';
      const extra = i.effect && i.effect.label !== i.label ? ` + ${i.effect.label}` : '';
      // Le nom de l'attaque en infobulle (une ligne de plus repousserait l'intention hors de l'écran).
      const name = i.label ? `${i.label}${i.madBonus ? ` : +${i.madBonus} dégâts si tu as 5 Folie ou plus` : ''}` : '';
      // L'explication de l'effet en plus (Zone de feu, Saignement…) : en bulle, au survol ou à l'appui long.
      const more = hidden ? '' : attackExtraText(i);
      const help = [name, more ? more.charAt(0).toUpperCase() + more.slice(1) : ''].filter(Boolean).join('. ');
      return `<div class="intention ${help ? 'aide' : ''}" ${help ? `title="${attr(help + '.')}"` : ''}>${ICON.epee}<span>${dmg}${times}${zone}${extra}</span></div>`;
    }
    case 'block':
      return `<div class="intention defense aide" title="Gagne ${i.amount} blocage.">${ICON.bouclier}<span>+${i.amount}</span></div>`;
    case 'buff':
      return `<div class="intention soutien aide" title="${i.target === 'allies' ? 'Tous ses alliés gagnent' : 'Il gagne'} Puissance +${i.puissance} : +${i.puissance} dégâts à chaque attaque.">${ICON.hausse}<span>Puissance +${i.puissance}</span></div>`;
    case 'heal':
      return `<div class="intention soutien">${ICON.coeur}<span>Soin ${i.amount}</span></div>`;
    case 'curse':
      return `<div class="intention malediction" title="${curseText(i)}">${ICON.crane}<span>${i.label}</span></div><div class="effet-intention">${curseText(i)}</div>`;
    case 'summon':
      return `<div class="intention soutien">${ICON.hausse}<span>${i.label}</span></div>`;
    case 'blink':
      if (i.flight) return `<div class="intention malediction">${ICON.charge}<span>Va s'envoler</span></div><div class="effet-intention">Pendant ton prochain tour, tes Attaques à cible unique ne pourront pas le viser (les Sorts et les zones, si)</div>`;
      return `<div class="intention malediction">${ICON.charge}<span>Va se dérober</span></div><div class="effet-intention">À la fin de ce tour, il Cligne : pendant ton prochain tour, tu ne pourras pas le cibler (les attaques de zone le touchent)</div>`;
    case 'idle':
      return `<div class="intention soutien"><span>${i.label}</span></div>`;
    case 'hatch':
      return `<div class="intention malediction">${ICON.hausse}<span>${i.label}</span></div><div class="effet-intention">${i.self ? 'Il éclôt en Dragonnet noir' : i.count === 'all' ? 'Tous les Œufs éclosent' : `${i.count} Œufs éclosent`}</div>`;
    case 'potion':
      return `<div class="intention soutien">${ICON.hausse}<span>${i.label}</span></div><div class="effet-intention">${GRIZZIK_POTIONS[i.potion].split(' : ')[1] ?? ''}</div>`;
    case 'necro':
      return `<div class="intention malediction aide" title="${attr(necroIntentText(c, e, i) + '.')}">${i.act === 'domination' || i.act === 'glas' || i.act === 'couture' ? ICON.sablier : ICON.crane}<span>${i.label}</span></div><div class="effet-intention">${necroIntentText(c, e, i)}</div>`;
    case 'burrow':
      return `<div class="intention malediction">${ICON.charge}<span>${i.label}</span></div><div class="effet-intention">Il s'enfouit dans le sable${i.turns > 1 ? ` pendant ${i.turns} tours` : ''} : tu ne pourras plus le cibler (les DoT et les zones le touchent), puis il resurgira</div>`;
  }
}

function needsEnemyTarget(c: CombatState): boolean {
  const sel = ui.selection;
  if (!sel) return false;
  if (sel.kind === 'card') {
    const card = c.hand[sel.index];
    return !!card && cardNeedsTarget(c, seenId(card));
  }
  return SPELLS[c.spells[sel.index].id].needsTarget;
}

/** Nom court et description des Pouvoirs actifs. */
const POWER_LABEL: Record<string, [string, string]> = {
  entaille_profonde: ['Entaille profonde', 'Tes Attaques à rage appliquent Saignement'],
  concentration: ['Concentration', '+1 énergie si tu as 5 rage ou plus'],
  maitre_armes: ['Maître d\'armes', 'Attaques à rage : +dégâts'],
  enrage: ['Enragé', 'Perdre des PV renforce ta prochaine Attaque'],
  rafale: ['Rafale', '3e Attaque du tour : pioche 1 carte'],
  ambidextrie: ['Ambidextrie', 'Une Frappe de la main gauche chaque tour'],
  furie_croissante: ['Furie croissante', 'Rage au maximum : +1 Puissance'],
  furie_inextinguible: ['Furie inextinguible', 'Rage max 15, rage à chaque tour'],
  tenacite: ['Ténacité', 'Blocage au début de chaque tour'],
  riposte_bouclier: ['Riposte au bouclier', 'Attaque bloquée : dégâts à l\'attaquant'],
  garde_de_fer: ['Garde de fer', 'Tu gardes la moitié de ton blocage'],
  bastion: ['Bastion', 'Carte de blocage : dégâts à tous'],
  erudition: ['Érudition', 'Pioche 1 carte de plus à chaque tour'],
  resonance: ['Résonance', '6 charges arcaniques au maximum'],
  concentration_arcanique: ['Concentration arcanique', '3e Sort du tour : +1 énergie'],
  esprit_vif: ['Esprit vif', '+1 charge au début de chaque tour'],
  embrasement: ['Embrasement', 'Sort de 10 dégâts ou plus : Brûlure'],
  armure_de_lave: ['Armure de lave', 'Tes attaquants reçoivent de la Brûlure'],
  chaleur_intense: ['Chaleur intense', 'La Brûlure des ennemis augmente à chaque tour'],
  pyromanie: ['Pyromanie', 'Sorts de Feu à 2 énergie : +dégâts'],
  armure_de_givre: ['Armure de givre', 'Tes attaquants reçoivent du Gel'],
  morsure_du_froid: ['Morsure du froid', 'Un ennemi Gelé subit des dégâts'],
  fragmentation: ['Fragmentation', 'Fracasser : triple dégâts'],
  coeur_de_glace: ['Cœur de glace', 'Gel 1 à tous au début de ton tour'],
  armure_demoniaque: ['Armure démoniaque', 'Soigne 1 PV au début de ton tour'],
  etreinte: ['Étreinte de l\'ombre', 'Tes DoT : +dégâts'],
  tourment: ['Tourment', 'Chaque tick de DoT te soigne'],
  liens_demoniaques: ['Liens démoniaques', 'Familier : effets +50 %'],
  eclat_partage: ['Éclat partagé', 'Ton familier tue : +1 éclat'],
  lien_ame: ['Lien de l\'âme', 'Dégâts du familier → blocage'],
  maitre_pactes: ['Maître des pactes', 'Pactes : moins de PV'],
  ombre_et_flammes: ['Ombre et flammes', 'Trait de l\'ombre, Incinérer, Immolation : +dégâts'],
  contrecoup: ['Contrecoup', 'Perdre des PV : Trait de l\'ombre gratuit'],
  ruine: ['Ruine', 'Sorts à 2 énergie : +dégâts'],
  feu_interieur: ['Feu intérieur', 'Puissance'],
  meditation_sacree: ['Méditation', 'Égide : 3 dégâts par tour'],
  lumiere_persistante: ['Lumière persistante', 'Égide à chaque tour'],
  expiation: ['Expiation', 'Sort qui touche : Égide'],
  sacrement: ['Sacrement', 'Soin : dégâts'],
  ame_inebranlable: ['Âme inébranlable', 'Égide max 50, +2 par tour'],
  sol_sacre: ['Sol sacré', 'Dégâts à tous et soin à chaque tour'],
  chant_lumiere: ['Chant de lumière', 'Soin : Égide'],
  ange_gardien: ['Ange gardien', 'À 0 PV : reste à 1, soigné de 15'],
  esprit_guerison: ['Esprit de guérison', 'Tout le soin en trop devient Égide'],
  ascension: ['Ascension lumineuse', 'Chaque soin frappe un ennemi'],
  etreinte_vampirique: ['Étreinte vampirique', 'Sort d\'Ombre : soin'],
  esprit_tourmente: ['Esprit tourmenté', 'DoT qui tue : pioche'],
  tenebres: ['Ténèbres intérieures', 'Tes DoT : +dégâts'],
  bagarreur: ['Bagarreur', 'Puissance'],
  toxines_virulentes: ['Toxines virulentes', 'Le Poison passe d\'un mort à un vivant'],
  lames_empoisonnees: ['Lames empoisonnées', 'Le Poison ne diminue plus'],
  opportunite: ['Opportunité', 'Coup final à 5 points : énergie et combo'],
  tourbillon_lames: ['Tourbillon de lames', 'Cible unique : un 2e ennemi à moitié'],
  second_souffle: ['Second souffle', 'Coup final : blocage'],
  ambidextrie_experte: ['Ambidextrie experte', '1re Attaque du tour jouée deux fois'],
  initiative: ['Initiative', 'Ouverture : +2 combo'],
  opportuniste: ['Opportuniste', 'Ennemis contrôlés : +dégâts'],
  seigneur_ombres: ['Seigneur des ombres', 'Camouflé à chaque tour'],
  rayonnement: ['Rayonnement', 'Chaque soin blesse tous les ennemis'],
  grace_croise: ['Grâce du croisé', 'Soin au début de chaque tour'],
  illumination: ['Illumination', '1re Dépense du tour : +1 énergie'],
  avatar_lumiere: ['Avatar de lumière', 'Soins +25 %, chaque soin frappe un ennemi'],
  sanctuaire: ['Sanctuaire', 'Attaques ennemies : −dégâts'],
  ferveur_gardien: ['Ferveur du gardien', '1re attaque entièrement bloquée du tour : +1 Puissance sacrée'],
  gardien_rois: ['Gardien des rois', 'Dépenses +6 blocage, attaque bloquée : 3 dégâts en retour'],
  benediction_puissance: ['Bénédiction de puissance', '1re Dépense du tour : bonus d\'Aura +3'],
  art_guerre: ['Art de la guerre', '2e Attaque du tour : +1 Puissance sacrée'],
  dernier_serment: ['Dernier serment', 'Sous 20 % des PV : soin de 15, une fois'],
  zele: ['Zèle', 'Dépense : +1 Puissance (5 max)'],
  vengeance_pal: ['Vengeance', 'Ennemi tué : +1 Puissance et +1 Puissance sacrée'],
  croisade: ['Croisade', 'Attaques +2, +4 contre Morts-vivants et Démons'],
  lien_sauvage: ['Lien sauvage', 'Ton compagnon agit : blocage'],
  frenesie_chasseur: ['Frénésie', 'Chaque attaque du compagnon donne +1 dégât aux suivantes, jusqu\'à la fin du tour'],
  dressage: ['Dressage', 'Les Ordres coûtent 1 de moins'],
  instinct_tueur: ['Instinct de tueur', 'Ton compagnon tue : +1 énergie, pioche 1'],
  fureur_primitive: ['Fureur primitive', 'Ton compagnon agit deux fois'],
  visee_assuree: ['Visée assurée', 'Attaques à 2 énergie ou plus : +dégâts'],
  calme_absolu: ['Calme absolu', '1er Tir ajusté ou Tir de précision du tour : −1 énergie'],
  maitre_tireur: ['Maître tireur', 'La Marque donne +2 dégâts'],
  maitre_pieges: ['Maître des pièges', 'Tes Pièges se déclenchent deux fois'],
  pieges_serie: ['Pièges en série', 'Un Piège se déclenche : pioche 1'],
  epines_druide: ['Épines', 'Tes attaquants subissent des dégâts'],
  grace_nature: ['Grâce de la nature', 'Chaque Bascule : blocage'],
  puissance_astrale: ['Puissance astrale', 'En Astrale : Sorts +dégâts'],
  eclipse: ['Éclipse', 'Tes Bascules : +dégâts'],
  convergence: ['Convergence céleste', 'Chaque Sort : dégâts à tous'],
  cuir_epais: ['Cuir épais', 'En Ours : +Robustesse'],
  instinct_protecteur: ['Instinct protecteur', 'Rage gagnée → blocage'],
  coeur_sauvage: ['Cœur sauvage', 'Rage et combo gardés en changeant de forme'],
  germination: ['Germination', 'Renouveau : +1 tour, +1 PV'],
  esprit_foret: ['Esprit de la forêt', 'Soin au début de ton tour'],
  symbiose: ['Symbiose', 'Chaque soin frappe un ennemi'],
  arbre_vie: ['Arbre de vie', 'Soins +50 %, 2 blocage par soin'],
  bouclier_foudre: ['Bouclier de foudre', '3 premiers attaquants du tour : dégâts'],
  concentration_elementaire: ['Concentration élémentaire', 'Après un Sort à 2 énergie : Sort suivant −1'],
  appel_foudre: ['Appel de la foudre', 'Résonance (Air) toujours active'],
  fureur_elementaire: ['Fureur élémentaire', '3 totems ou plus : Sorts +dégâts'],
  avatar_tempete: ['Avatar de la tempête', 'Chaque Sort : un éclair au hasard'],
  esprit_combatif: ['Esprit combatif', 'Totem posé : prochaine Attaque +dégâts'],
  arme_tourbillonnante: ['Arme tourbillonnante', '5 Attaques : prochain Sort gratuit'],
  bouclier_eau: ['Bouclier d\'eau', '2 premiers coups du tour : soin'],
  maree_montante: ['Marée montante', 'Soins +PV'],
  vigueur_ancestrale: ['Vigueur ancestrale', 'Chaque soin : autant de blocage'],
};

function playerChips(c: CombatState): string {
  const p = c.player;
  const d = p.debuffs;
  const chips: string[] = [];
  // Acte 3 : la Folie (à 5, des Hallucinations ; à 10, Crise de folie).
  if (c.dominated) chips.push('<span class="chip debuff alerte" title="Ce tour-ci, ta première Attaque te frappe toi-même : tu subis ses dégâts, ses autres effets sont perdus">Domination mentale</span>');
  if (c.folie || c.crisis) chips.push(`<span class="chip folie ${(c.folie ?? 0) >= 5 ? 'alerte' : ''}">Folie ${c.folie ?? 0}/10${c.crisis ? ' · Crise !' : ''}</span>`);
  // Yzhar : le Regard sombre, les entrailles, la Carapace tombée, le familier étourdi.
  if ((c.regard ?? 0) > 0) chips.push(`<span class="chip ${c.covered ? '' : 'debuff alerte'}" title="À la fin de ton tour : ${YZHAR.regardDmg} dégâts, sauf si tu joues « Se mettre à couvert ». Encore ${c.regard} tour${c.regard! > 1 ? 's' : ''}">${c.covered ? 'À couvert' : `Regard sombre · −${YZHAR.regardDmg}`}</span>`);
  if (c.swallowed) chips.push(`<span class="chip debuff alerte" title="Sucs digestifs : ${YZHAR.sucs} dégâts au début de chacun de tes tours ici. ${YZHAR.swallowHand} cartes en main, pas de sorts de barre. Tue les 2 Tentacules intérieurs : il te recrache aussitôt et sa Carapace divine tombe. Sinon, tu sors dans ${c.swallowed} tour${c.swallowed > 1 ? 's' : ''}">Entrailles · Sucs −${YZHAR.sucs} · ${c.swallowed}t</span>`);
  if (c.carapaceDown) chips.push(`<span class="chip alerte" title="Le Corps d'Yzhar subit double dégâts">Carapace tombée · ${c.carapaceDown}t</span>`);
  if (c.petStunned) chips.push(`<span class="chip debuff" title="Ton ${c.companion ? 'compagnon' : 'familier'} ne fera rien à la fin de ce tour">${c.companion ? 'Compagnon' : 'Familier'} étourdi</span>`);
  if (p.puissance > 0) chips.push(`<span class="chip">Puissance ${p.puissance}</span>`);
  if (p.robustesse > 0) chips.push(`<span class="chip">Robustesse ${p.robustesse}</span>`);
  if (d?.demoralise) chips.push(`<span class="chip debuff" title="Tes Attaques infligent 25 % de dégâts en moins">Démoralisé ${d.demoralise}</span>`);
  if (d?.impie) chips.push(ui.run?.combat && isNecro(ui.run.combat)
    ? `<span class="chip debuff gel" title="Givremort : ta première carte de chaque tour coûte 1 de plus">Givremort ${d.impie}</span>`
    : `<span class="chip debuff" title="Ta première carte de chaque tour coûte 1 de plus">Impie ${d.impie}</span>`);
  if (d?.arcane) chips.push(`<span class="chip debuff" title="Tes Sorts coûtent 1 de plus">Malédiction arcanique ${d.arcane}</span>`);
  if (d?.manaBurn) chips.push(`<span class="chip debuff" title="−${d.manaBurn} énergie au prochain tour">Mana brûlé −${d.manaBurn}</span>`);
  if (d?.panic) chips.push(`<span class="chip debuff" title="${d.panic} cartes Paniquées au prochain tour">Terreur ${d.panic}</span>`);
  if (c.fireProof) chips.push('<span class="chip">Protégé du feu</span>');
  if (d?.toxine) chips.push(`<span class="chip debuff" title="2 dégâts au début de tes prochains tours">Toxine ${d.toxine}</span>`);
  if (d?.peste) chips.push(`<span class="chip debuff" title="Tes soins sont réduits de moitié">Peste ${d.peste}</span>`);
  if (d?.ralenti) chips.push(`<span class="chip debuff" title="Tu gagnes 25 % de blocage en moins">Ralenti ${d.ralenti}</span>`);
  if (d?.fracasse) chips.push(`<span class="chip debuff" title="Tu subis 50 % de dégâts en plus">Armure fracassée ${d.fracasse}</span>`);
  if (d?.ombre) chips.push(`<span class="chip debuff" title="+2 dégâts par attaque reçue et par cumul, jusqu'à la fin du combat">Ombre rongeuse ${d.ombre}</span>`);
  if (d?.lignee) chips.push(`<span class="chip debuff" title="Vhaeryx vise ta classe">Malédiction de lignée ${d.lignee}</span>`);
  if (d?.discard) chips.push(`<span class="chip debuff" title="${d.discard} carte${d.discard > 1 ? 's' : ''} défaussée${d.discard > 1 ? 's' : ''} au prochain tour">Défausse ${d.discard}</span>`);
  for (const a of d?.afflictions ?? []) chips.push(`<span class="chip debuff affliction-${a}" title="${AFFLICTIONS[a]}">Sang ${a}</span>`);
  if (c.adrenaline && c.enemies.some((e) => e.defId === 'ysolde' && !e.dead)) chips.push(`<span class="chip brule" title="+3 énergie par tour, −${c.adrenaline} PV en fin de tour">Adrénaline −${c.adrenaline} PV</span>`);
  if (p.temerite) chips.push('<span class="chip" title="Tes Attaques +50 %, dégâts subis +25 %">Témérité</span>');
  if (p.rempart) chips.push('<span class="chip">Rempart : dégâts ÷ 2</span>');
  if (p.fearless) chips.push('<span class="chip">Sans peur</span>');
  if (p.fureur) chips.push(`<span class="chip" title="Tes Attaques +50 %, dégâts subis +25 %">Fureur ${p.fureur}</span>`);
  if (p.riposte) chips.push(`<span class="chip">Riposte ${p.riposte}</span>`);
  if (p.enrageReady) chips.push(`<span class="chip" title="+${p.enrageReady} à la prochaine Attaque">Enragé +${p.enrageReady}</span>`);
  if (c.cleave) chips.push(`<span class="chip">Balayage : ${c.cleave} Attaque${c.cleave > 1 ? 's' : ''}</span>`);
  if (p.arcanePower) chips.push('<span class="chip" title="Tes Sorts +50 %">Pouvoir des arcanes</span>');
  if (p.iceBlock) chips.push('<span class="chip gel" title="Immunisé">Carapace de glace</span>');
  if (p.manaShield) chips.push('<span class="chip" title="S\'il te reste du blocage au début de ton tour : pioche 1 carte">Bouclier de mana</span>');
  if (p.distortion) chips.push('<span class="chip" title="+1 énergie et +2 cartes au prochain tour">Distorsion</span>');
  if (p.spellReflect) chips.push('<span class="chip">Réflexion des sorts</span>');
  if (p.fireShield) chips.push(`<span class="chip brule" title="Brûlure ${p.fireShield} aux attaquants">Bouclier de feu ${p.fireShield}</span>`);
  if (c.freeNext) chips.push('<span class="chip" title="Ta prochaine carte est gratuite">Inspiration</span>');
  if (c.renew?.turns) chips.push(`<span class="chip" title="+${c.renew.amount} PV, encore ${c.renew.turns} tour${c.renew.turns > 1 ? 's' : ''}">Grâce +${c.renew.amount} PV · ${c.renew.turns}t</span>`);
  if (c.aegisThorns) chips.push(`<span class="chip" title="Chaque coup absorbé par ton Égide renvoie ${c.aegisThorns} dégâts à l'attaquant, et chaque Sort qui blesse te rend 1 Égide.">Égide des anciens : renvoi ${c.aegisThorns}</span>`);
  if (c.costDown) chips.push('<span class="chip">Transfusion : cartes −1</span>');
  if (c.shadowForm) chips.push('<span class="chip ombre">Forme d\'Ombre</span>');
  // Chaman
  if (c.stormstrike) chips.push(`<span class="chip" title="Tes Sorts +4">Frappe d'orage · ${c.stormstrike}t</span>`);
  if (c.earthShield) chips.push(`<span class="chip" title="Chaque attaque reçue : soigne 3 PV, 2 blocage">Bouclier de terre ${c.earthShield}</span>`);
  if (c.maelstrom) chips.push(`<span class="chip" title="À 5 : ton prochain Sort coûte 0">Tourbillon ${c.maelstrom}/5</span>`);
  if (c.clearcast) chips.push('<span class="chip">Prochain Sort −1</span>');
  if (c.freeNextSpell) chips.push('<span class="chip">Prochain Sort gratuit</span>');
  if (c.nextAttackBonus) chips.push(`<span class="chip">Esprit combatif : +${c.nextAttackBonus}</span>`);
  if (c.manaTide) chips.push(`<span class="chip" title="+1 énergie par tour">Totem de mana · ${c.manaTide}t</span>`);
  if (c.ancestorsNext) chips.push('<span class="chip" title="+1 énergie, +1 carte au prochain tour">Cri des ancêtres</span>');
  if (c.orbs?.length) chips.push(`<span class="chip" title="${c.orbs.reduce((a, o) => a + o.dmg, 0)} dégâts au prochain tour">Orbe de foudre ${c.orbs.reduce((a, o) => a + o.dmg, 0)}</span>`);
  // Druide
  if (c.prowl) chips.push('<span class="chip" title="Prochaine Attaque ×2">Rôder</span>');
  if (c.tigerFury) chips.push(`<span class="chip">Fureur du tigre : +${c.tigerFury}</span>`);
  if (c.treants?.turns) chips.push(`<span class="chip" title="${c.treants.count} × ${c.treants.dmg} dégâts à ta cible à la fin de tes tours">Sylvains (${c.treants.turns}t)</span>`);
  if (c.tranquility) chips.push(`<span class="chip">Tranquillité (${c.tranquility}t)</span>`);
  if (c.rebirth) chips.push('<span class="chip">Renaissance prête</span>');
  if (c.barkskin) chips.push('<span class="chip">Écorce : dégâts −30 %</span>');
  if (c.rooted) chips.push('<span class="chip">Enraciné</span>');
  // Chasseur
  if (c.feign) chips.push('<span class="chip" title="Les attaques ennemies t\'infligent 50 % de dégâts en moins jusqu\'à ton prochain tour">Feindre la mort</span>');
  if (c.rapidFire) chips.push('<span class="chip">Tir rapide : Attaques −1</span>');
  if (c.huntTurnBonus) chips.push(`<span class="chip">Bête intérieure : +${c.huntTurnBonus}</span>`);
  if (c.focusNext) chips.push(`<span class="chip" title="+${c.focusNext} à la prochaine Attaque">Concentration +${c.focusNext}</span>`);
  if (c.breathNow) chips.push(`<span class="chip" title="+${c.breathNow} à la 1re Attaque">Respiration +${c.breathNow}</span>`);
  if (c.breathNext) chips.push(`<span class="chip" title="+${c.breathNext} à la 1re Attaque du prochain tour">Respiration +${c.breathNext} · tour suivant</span>`);
  if (c.counterStun) chips.push('<span class="chip" title="Le prochain ennemi qui t\'attaque est Contrôlé 1 tour">Contre-attaque</span>');
  if (c.spectral) chips.push(`<span class="chip" title="${c.spectral} dégâts à ta cible à la fin de tes tours">Loup spectral ${c.spectral}</span>`);
  if (c.compNextBonus) chips.push(`<span class="chip">Rage du compagnon : +${c.compNextBonus}</span>`);
  // Paladin
  if (p.divineShield) chips.push('<span class="chip sacre" title="Immunisé, tes Attaques ÷ 2">Bouclier divin</span>');
  if (c.favor) chips.push('<span class="chip sacre" title="Ta prochaine Dépense de ce tour : effet doublé">Faveur divine</span>');
  if (c.courroux) chips.push(`<span class="chip sacre" title="Cartes ✦ : +1 Puissance sacrée ; Dépenses +4 dégâts">Courroux · ${c.courroux}t</span>`);
  if (c.holyResist) chips.push(`<span class="chip sacre" title="Zones de feu et DoT ennemis : −50 %">Résistance · ${c.holyResist}t</span>`);
  if (c.ardentRob) chips.push(`<span class="chip sacre" title="Robustesse jusqu'à la fin du tour">Ardent défenseur +${c.ardentRob}</span>`);
  if (c.consecration?.turns) chips.push(`<span class="chip sacre" title="${c.consecration.dmg} dégâts à tous les ennemis">Consécration ${c.consecration.dmg} · ${c.consecration.turns}t</span>`);
  if (c.wings) chips.push(`<span class="chip sacre" title="+2 Puissance">Ailes de justice · ${c.wings}t</span>`);
  if (c.judgeBonus) chips.push(`<span class="chip sacre" title="+${c.judgeBonus} à la prochaine Attaque">Vengeance divine +${c.judgeBonus}</span>`);
  if (c.weaponPoison) chips.push(`<span class="chip poison" title="Tes Attaques appliquent ce Poison">Poison ${c.weaponPoison.id} ${c.weaponPoison.amount}</span>`);
  if (c.bladeDance?.turns) chips.push(`<span class="chip">Danse des lames : +${c.bladeDance.bonus} (${c.bladeDance.turns}t)</span>`);
  if (c.coldBlood) chips.push('<span class="chip" title="Prochaine Attaque ×2">Sang-froid</span>');
  if (c.shadowStep) chips.push('<span class="chip ombre">Bond de l\'ombre</span>');
  if (c.stealth) chips.push(`<span class="chip ombre" title="Tu peux jouer tes Ouvertures. Une Attaque qui n'en est pas une te fait sortir de l'ombre.">Camouflé${(c.stealthTurns ?? 1) > 1 ? ` · ${c.stealthTurns}t` : ''}</span>`);
  if (c.stealthNext) chips.push('<span class="chip ombre">Camouflé au prochain tour</span>');
  if (c.openersFree) chips.push('<span class="chip" title="Tes Ouvertures sont gratuites">Plan parfait</span>');
  if (p.evasion) chips.push('<span class="chip">Évasion : dégâts ÷ 2</span>');
  if (c.tenebres || c.gear?.longStealth) chips.push('<span class="chip ombre" title="Ton Camouflage de début de combat dure 2 tours">Ombres profondes</span>');
  if (c.soulstone) chips.push('<span class="chip ombre" title="Si tu tombes à 0 PV, tu reviens à 30 %">Pierre d\'âme</span>');
  if (c.amplify) chips.push('<span class="chip ombre">Prochaine Malédiction ×2</span>');
  if (c.doubleNext) chips.push('<span class="chip ombre">Prochain Sort ×2</span>');
  if (c.shadowFree) chips.push('<span class="chip ombre">Trait de l\'ombre gratuit</span>');
  if (c.petDouble) chips.push('<span class="chip ombre">Familier : action doublée</span>');
  if (c.petBonus) chips.push(`<span class="chip ombre">Familier +${c.petBonus} dégâts</span>`);
  if (c.freeNextSpell) chips.push('<span class="chip" title="Prochain Sort gratuit">Présence d\'esprit</span>');
  if (c.shatterReady) chips.push('<span class="chip gel" title="Ton prochain Fracasser compte comme si la cible avait 3 Gel">Toucher glacial</span>');
  for (const [id, v] of Object.entries(c.powers ?? {})) {
    if (POWER_LABEL[id]) chips.push(`<span class="chip pouvoir" title="${POWER_LABEL[id][1]}">${POWER_LABEL[id][0]}${id === 'sacrement' ? ` ${v} %` : v > 1 ? ` ${v}` : ''}</span>`);
  }
  return chips.join('');
}

/** L'Égide du Prêtre (plus de jauge de Foi ni d'Insanité depuis le Triangle de la grâce). */
function priestResource(c: CombatState): string {
  const a = c.aegis ?? 0;
  const amax = c.maxAegis ?? 30;
  const egideTip = esc('Un bouclier qui reste d\'un tour à l\'autre. Il vient de tes cartes d\'Égide, de tes Sorts avec Expiation et de tes soins en trop (la moitié). Pleine, 2 points en trop font 1 dégât à un ennemi au hasard.');
  const full = a >= amax;
  return `<div class="ligne"><span class="rage-label egide-label aide" data-titre="Égide" title="${egideTip}">ÉGIDE</span><div class="barre-egide${full ? ' pleine' : ''}"><div style="width:${Math.min(100, (a / amax) * 100)}%"></div><span>${full ? `pleine · ${a}` : `${a} / ${amax}`}</span></div></div>
    <div class="aide-posture">${c.shadowForm ? '<b>Forme d\'Ombre</b> : Sorts d\'Ombre +50 %, DoT +2, vampirisme, mais +20 % de dégâts subis.' : 'Trois conversions : un soin frappe (Sacré), un Sort donne de l\'Égide (Discipline), un dégât te soigne (Ombre).'}</div>`;
}

/** Les points de combo et le Camouflage du Voleur. */
function rogueResource(c: CombatState): string {
  const n = c.combo ?? 0;
  const pips = Array.from({ length: 5 }, (_, i) => `<i class="${i < n ? 'plein' : ''}"></i>`).join('');
  const stealth = c.stealth
    ? `<b class="camoufle">Camouflé</b>${(c.stealthTurns ?? 1) > 1 ? ` (${c.stealthTurns} tours)` : ''} : tu peux jouer tes Ouvertures. Une Attaque qui n'en est pas une te fait sortir de l'ombre.`
    : 'Les générateurs donnent du combo, les coups finaux le dépensent.';
  return `<div class="ligne"><span class="rage-label combo-label">COMBO</span><div class="rage combo">${pips}</div><span class="rage-label" style="width:auto">${n}</span></div>
    <div class="aide-posture">${stealth}</div>`;
}

/** Les petites icônes des tuiles du Chasseur. */
const ICON_HUNT: Record<string, string> = {
  patte: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><ellipse cx="12" cy="16" rx="4.6" ry="3.8"/><circle cx="6" cy="10" r="2"/><circle cx="10" cy="6.5" r="2"/><circle cx="14" cy="6.5" r="2"/><circle cx="18" cy="10" r="2"/></svg>',
  aigle: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 9c4 0 6 2 10 2s6-2 10-2c-2 4-5 6-8 6l-2 5-2-5c-3 0-6-2-8-6z"/></svg>',
  tortue: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 15c0-5 4-8 8-8s8 3 8 8z"/><path d="M8 15l-1 3M16 15l1 3M20 13h2"/></svg>',
  guepard: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 14c3-1 5-5 9-5s7 2 9 0M5 18l2-4M17 18l-1-5"/><circle cx="10" cy="12" r=".8" fill="currentColor"/><circle cx="14" cy="11" r=".8" fill="currentColor"/></svg>',
  explosif: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 2l2 6 6-3-3 6 5 2-6 2 2 6-6-4-6 4 2-6-6-2 5-2-3-6 6 3z"/></svg>',
  givrant: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 2v20M3 7l18 10M21 7L3 17M9 4l3 3 3-3M9 20l3-3 3 3"/></svg>',
  immolation: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 5-2 8 0 4 3 7 7 7z"/></svg>',
  venin: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3c3 5 6 8 6 12a6 6 0 0 1-12 0c0-4 3-7 6-12z"/></svg>',
};

const ICON_ELEMENT: Record<string, string> = {
  terre: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 19l6-10 4 6 3-4 5 8z"/></svg>',
  feu: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 5-2 8 0 4 3 7 7 7z"/></svg>',
  eau: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3c3 5 6 8 6 12a6 6 0 0 1-12 0c0-4 3-7 6-12z"/></svg>',
  air: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 8h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 18h7"/></svg>',
};

/** Le Chaman : ses 4 emplacements de totem (toujours visibles) et son Arme élémentaire. */
function shamanResource(c: CombatState): string {
  const tiles = ELEMENTS.map((el) => {
    const t = c.totems?.[el];
    return t
      ? `<div class="chs-tuile aide actif totem-${el}" data-titre="${TOTEMS[t.id].name}" title="${esc(totemDescription(c, el)!)}">${ICON_ELEMENT[el]}<span>${TOTEMS[t.id].short}${t.stacks ? `<i class="renfort">+${t.stacks}</i>` : ''}</span></div>`
      : `<div class="chs-tuile aide vide totem-${el}" data-titre="Emplacement ${ELEMENT_NAME[el]}" title="Libre. Pose un totem de ${ELEMENT_NAME[el]} pour le remplir.">${ICON_ELEMENT[el]}<span>${ELEMENT_NAME[el]}</span></div>`;
  }).join('');
  const weapons = (c.imbues ?? []).map((w) => IMBUES[w.id].short).join(' + ');
  const weaponsText = (c.imbues ?? []).map((w) => `${IMBUES[w.id].name} : ${IMBUES[w.id].text(w)}`).join(' ');
  const stunned = (c.petStunned ?? 0) > 0 ? ' · totems étourdis' : '';
  return `<div class="ligne chs-tuiles">${tiles}<div class="chs-tuile aide ${weapons ? 'piege' : 'vide'}" data-titre="Arme élémentaire" title="${esc(weaponsText || 'Aucune. Joue une carte d\'Arme élémentaire.')}">${ICON.epee}<span>${weapons || 'Arme'}</span></div></div>
    <div class="aide-posture">${c.ankh ? 'Réincarnation prête' : 'Réincarnation utilisée'}${stunned}</div>`;
}

/** Le Druide : la jauge de la forme (rage de l'Ours, combo du Félin) et les quatre boutons de forme. */
function druidResource(c: CombatState): string {
  const form = c.form ?? 'normale';
  const pips = (n: number, max: number) => Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'plein' : ''}"></i>`).join('');
  const gauge = form === 'ours'
    ? `<div class="ligne"><span class="rage-label">RAGE</span><div class="rage">${pips(c.bearRage ?? 0, MAX_BEAR_RAGE)}</div><span class="rage-label" style="width:auto">${c.bearRage ?? 0}</span></div>`
    : form === 'felin'
      ? `<div class="ligne"><span class="rage-label combo-label">COMBO</span><div class="rage combo">${pips(c.catCombo ?? 0, MAX_CAT_COMBO)}</div><span class="rage-label" style="width:auto">${c.catCombo ?? 0}</span></div>`
      : '';
  const cost = shiftCost(c);
  const buttons = FORM_IDS.map((id) => {
    const actif = form === id;
    return `<button type="button" class="${actif ? 'actif' : ''}" data-action="forme" data-form="${id}" ${actif || canShift(c, id) ? '' : 'disabled'} aria-pressed="${actif}" title="${FORMS[id].name} : ${FORMS[id].text}">${FORMS[id].short}</button>`;
  }).join('');
  const why = c.rooted ? ' · enraciné ce tour-ci' : (c.player.debuffs?.lignee ?? 0) > 0 ? ' · forme bloquée' : cost === 0 ? ' · changer est gratuit' : ' · changer coûte 1 énergie';
  return `${gauge}
    <div class="postures formes" role="group" aria-label="Forme">${buttons}</div>
    ${form === 'astrale' ? balancierHtml(c) : `<div class="aide-posture"><b>${FORMS[form].short}</b> : ${FORMS[form].text}${why}</div>`}`;
}

/** Le Balancier de la Forme astrale (maquette A) : le dernier astre, les Bascules vers l'Éclipse, la prochaine Bascule. */
function balancierHtml(c: CombatState): string {
  const max = eclipseAt(c);
  const n = c.bascules ?? 0;
  const crans = Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'plein' : ''}"></i>`).join('');
  const next = !c.astre ? 'Joue un Sort ☀ ou ☾' : c.astre === 'soleil' ? 'prochaine Bascule : <b class="lune">☾ Lune</b>' : 'prochaine Bascule : <b class="soleil">☀ Soleil</b>';
  const done = n >= max && c.eclipseTurn ? ' · Éclipse prête (prochain tour)' : '';
  const title = `Astrale : ${FORMS.astrale.text} Alterne ☀ Solaire et ☾ Lunaire : chaque Bascule +${basculeAmount(c)} dégâts (vers la Lune : soigne aussi 2 PV) ; ${max} Bascules = Éclipse (+1 énergie, 1 carte, une fois par tour).`;
  return `<div class="balancier aide" data-titre="Le Balancier" title="${esc(title)}"><span class="astre ${c.astre === 'soleil' ? 'on' : ''}">☀</span><span class="crans">${crans}</span><span class="astre lune ${c.astre === 'lune' ? 'on' : ''}">☾</span><small>Éclipse ${n}/${max} · ${next}${done}</small></div>`;
}

/** Les cartes qui posent un Piège. */
const TRAP_CARD_IDS = ['piege_givrant', 'piege_immolation', 'piege_venin', 'piege_explosif', 'champ_pieges'];

/** Le chiffre d'un Piège posé (Pièges améliorés compris). */
function trapShown(c: CombatState, t: Trap): number {
  return t.id === 'explosif' ? t.value + (c.gear?.trapBonus ?? 0) : t.value + trapDotBonus(c.gear);
}

/** Ce que fera un Piège posé, pour sa bulle. */
function trapDescription(c: CombatState, t: Trap): string {
  const n = trapShown(c, t);
  switch (t.id) {
    case 'explosif': return `Piège explosif : ${n} dégâts à cet ennemi quand il agit, ${Math.ceil(n / 2)} aux autres.`;
    case 'venin': return `Piège à venin : DoT ${n} pendant 3 tours à tous les ennemis, quand il agit.`;
    case 'immolation': return `Piège immolation : DoT ${n} pendant 3 tours à cet ennemi, quand il agit.`;
    default: return 'Piège givrant : quand il agit, il perd son action (un boss : −50 %).';
  }
}

/** Le compagnon et l'Esprit du Chasseur : une rangée de tuiles (maquette C) ; les Pièges sont sous les ennemis. */
function hunterResource(c: CombatState): string {
  const comp = COMPANIONS[c.companion ?? 'loup'];
  const aspect = c.aspect ? ASPECTS[c.aspect] : null;
  const trapped = c.enemies.some((e) => !e.dead && e.traps?.length);
  const away = (c.player.debuffs?.lignee ?? 0) > 0 || (c.petStunned ?? 0) > 0;
  const tiles = [
    `<div class="chs-tuile aide actif ${away ? 'absent' : ''}" title="${comp.name} : ${comp.text}">${ICON_HUNT.patte}<span>${comp.name} · ${companionDamage(c)}</span></div>`,
    `<div class="chs-tuile aide ${aspect ? 'actif' : ''}" title="${aspect ? `${aspect.name} : ${aspect.text}` : 'Joue une carte Esprit (un seul à la fois)'}">${aspect ? ICON_HUNT[c.aspect!] : ICON_HUNT.aigle}<span>${aspect ? aspect.short : 'Esprit'}</span></div>`,
  ].join('');
  const sel = ui.selection?.kind === 'card' ? c.hand[ui.selection.index] : null;
  const help = sel && TRAP_CARD_IDS.includes(sel.id) && sel.id !== 'champ_pieges'
    ? `<b>${CARDS[sel.id].name}</b> : choisis l'ennemi à piéger.`
    : trapped ? 'Tes Pièges partent quand l\'ennemi piégé agit (ordre : 1, 2, 3).'
    : away ? `Ton ${comp.name} ne fera rien à la fin de ce tour.` : `${comp.name} : ${comp.text.replace('Fin de ton tour : ', '')}`;
  return `<div class="ligne chs-tuiles">${tiles}</div>
    <div class="aide-posture">${help}</div>`;
}

/** La Puissance sacrée du Paladin (5 losanges) et ses trois boutons d'Aura (refonte du 27 novembre 2026). */
function paladinResource(c: CombatState): string {
  const n = c.holy ?? 0;
  const pips = Array.from({ length: MAX_HOLY }, (_, i) => `<i class="${i < n ? 'plein' : ''}"></i>`).join('');
  const aura = auraOf(c);
  const cost = auraChangeCost(c);
  const buttons = AURA_IDS.map((id) => {
    const actif = aura === id;
    const a = AURAS[id];
    return `<button type="button" class="${actif ? 'actif' : ''}" data-action="aura" data-aura="${id}" ${actif || canChangeAura(c, id) ? '' : 'disabled'} aria-pressed="${actif}" title="${a.name} : ${a.gain} ; ${a.bonus}${a.cost ? ` ; ${a.cost}` : ''}">${a.short}</button>`;
  }).join('');
  const a = AURAS[aura];
  const cursed = (c.player.debuffs?.lignee ?? 0) > 0 ? ' · <b class="alerte">plus de gain (lignée)</b>' : '';
  return `<div class="ligne"><span class="rage-label ps-label">SACRÉE</span><div class="rage ps">${pips}</div><span class="rage-label" style="width:auto">${n}</span></div>
    <div class="postures auras" role="group" aria-label="Aura">${buttons}</div>
    <div class="aide-posture"><b>${a.short}</b> : ${a.bonus}${a.cost ? `, ${a.cost}` : ''}. ${a.gain[0].toUpperCase()}${a.gain.slice(1)}.${cursed}${cost === 0 ? ' · changer est gratuit' : ' · changer coûte 1 énergie'}</div>`;
}

/** Les éclats d'âme et le familier du Démoniste. */
function demonResource(c: CombatState): string {
  const n = c.shards ?? 0;
  const pips = Array.from({ length: MAX_SHARDS }, (_, i) => `<i class="${i < n ? 'plein' : ''}"></i>`).join('');
  const pet = c.pet && !c.petSacrificed ? PETS[c.pet] : null;
  const canSwap = !c.gear?.noFamiliar && c.turn === 1 && (c.cardsThisTurn ?? 0) === 0 && (c.pet === 'diablotin' || c.pet === 'rodeur');
  const swap = canSwap
    ? `<div class="postures" role="group" aria-label="Familier">${(['diablotin', 'rodeur'] as const).map((id) => `<button type="button" class="${c.pet === id ? 'actif' : ''}" data-action="familier" data-pet="${id}" aria-pressed="${c.pet === id}">${PETS[id].name}</button>`).join('')}</div>`
    : '';
  // La Légion (Démonologie) : visible dès qu'elle sert (diablotins présents, ou une carte de Légion dans le paquet).
  const LEGION_CARDS = ['main_abime', 'frenesie_legion', 'implosion', 'tyran', 'lien_ame', 'ordre_assaut'];
  const legionInDeck = [...c.hand, ...c.draw, ...c.discard, ...c.exhaust].some((k) => LEGION_CARDS.includes(k.id));
  const imps = c.legion ?? 0;
  const max = legionMax(c);
  const legion = imps > 0 || legionInDeck || c.tyran
    ? `<div class="ligne"><span class="rage-label legion-label">LÉGION</span><div class="rage legion" style="grid-template-columns: repeat(${max}, minmax(0, 1fr))" title="Chaque diablotin frappe à la fin de ton tour.">${Array.from({ length: max }, (_, i) => `<i class="${i < imps ? 'plein' : ''}"></i>`).join('')}</div><span class="rage-label" style="width:auto">${imps}/${max}</span></div>
      ${c.major ? `<div class="aide-posture"><b>${MAJORS[c.major.id].name}</b> : ${MAJORS[c.major.id].text} Encore ${c.major.turns} tour${c.major.turns > 1 ? 's' : ''}.</div>` : ''}
      ${c.tyran ? `<div class="aide-posture"><b>Tyran</b> : ${c.tyran.dmg} dégâts à l'ennemi le plus en forme, encore ${c.tyran.turns} tour${c.tyran.turns > 1 ? 's' : ''}</div>` : ''}`
    : c.major ? `<div class="aide-posture"><b>${MAJORS[c.major.id].name}</b> : ${MAJORS[c.major.id].text} Encore ${c.major.turns} tour${c.major.turns > 1 ? 's' : ''}.</div>` : '';
  const petHelp = pet ? `<b>${pet.name}</b> : ${pet.text.replace('À la fin de ton tour : ', '')}` : c.gear?.noFamiliar ? '<b>Grimoire de sacrifice</b> : pas de familier ; un tick de DoT peut rendre ton Trait de l\'ombre gratuit.' : '';
  return `<div class="ligne"><span class="rage-label eclats-label">ÉCLATS</span><div class="rage eclats">${pips}</div><span class="rage-label" style="width:auto">${n}</span></div>
    ${legion}
    ${swap}
    <div class="aide-posture">${petHelp}${canSwap ? ' · choisis ton familier avant de jouer' : ''}</div>`;
}

function combatScreen(run: RunState, c: CombatState): string {
  const p = c.player;
  const targeting = needsEnemyTarget(c);
  const hpPct = Math.max(0, (p.hp / p.maxHp) * 100);

  const mage = run.classId === 'mage';
  const hero = classInfo(run.classId);
  const mastery = masteryRank(loadProfile(), run.classId); // rang 4 : liseré des cartes, rang 5 : aura du héros
  const rage = Array.from({ length: p.maxRage }, (_, i) => `<i class="${i < p.rage ? 'plein' : ''}"></i>`).join('');
  const fullRage = fullRageReady(c);
  const charges = Array.from({ length: p.maxCharges ?? 4 }, (_, i) => `<i class="${i < (p.charges ?? 0) ? 'plein' : ''} ${i >= 3 ? 'surcharge' : ''}"></i>`).join('');
  const resource = mage
    ? (!chargesUseful(c) ? '' : `<div class="ligne"><span class="rage-label charges-label">CHARGES</span><div class="rage charges">${charges}</div><span class="rage-label" style="width:auto">${p.charges ?? 0}</span></div>
        <div class="aide-posture">Chaque charge : +${c.gear?.chargeBonus ? 2 : 1} dégât${c.gear?.chargeBonus ? 's' : ''} aux Sorts arcaniques.${(p.charges ?? 0) >= 4 ? ` <b class="alerte">Pleine charge : ton prochain Sort d'Arcane +${c.gear?.chargeBonus ? 12 : 8}, puis les charges partent</b>` : ' À 4 : Pleine charge.'}</div>`)
    : run.classId === 'demoniste' ? demonResource(c) : run.classId === 'pretre' ? priestResource(c) : run.classId === 'voleur' ? rogueResource(c) : run.classId === 'paladin' ? paladinResource(c) : run.classId === 'chasseur' ? hunterResource(c) : run.classId === 'druide' ? druidResource(c) : run.classId === 'chaman' ? shamanResource(c) : '';
  const postures = POSTURES.map((po) => {
    const actif = p.posture === po.id;
    const disabled = !actif && p.postureChanged;
    return `<button type="button" class="${actif ? 'actif' : ''}" data-action="posture" data-posture="${po.id}" ${disabled ? 'disabled' : ''} aria-pressed="${actif}">${po.label}</button>`;
  }).join('');
  const posture = POSTURES.find((po) => po.id === p.posture);
  const aidePosture = !posture ? '' : fullRage
    ? `<b class="pleine-rage">Pleine rage !</b> Ta prochaine Attaque : ${posture.pleine}.`
    : `${posture.aide} · <span class="mot-pleine">Pleine rage</span> : ${posture.pleine}`;

  // Chasseur : la cible du compagnon et l'ennemi qui déclenchera les Pièges.
  const compTarget = c.companion ? companionTarget(c) : null;
  const order = c.companion ? actionOrder(c) : null;
  const selCard = ui.selection?.kind === 'card' ? c.hand[ui.selection.index] : null;
  const enemies = c.enemies.filter((e) => !e.dead && !e.submerged).map((e) => {
    const def0 = ENEMIES[e.defId];
    // Une Copie a l'aspect de l'original (taille, cadre, sprite).
    const def = def0.copyOf ? ENEMIES[def0.copyOf] : def0;
    const masked = e.masked && !c.gear?.seeHallucinations;
    // La Triade de la Ruche : trois boss côte à côte, un peu plus petits pour laisser la place aux incantations.
    const big = e.defId === 'seigneur' || (def.elite && e.defId !== 'croc' && !['kesh', 'vorra', 'tazz'].includes(e.defId));
    const small = ['etincelle', 'rejeton', 'eclat', 'dragonnet', 'oeuf', 'oeuf_skarn', 'oeuf_vashka', 'serviteur_os'].includes(e.defId);
    const size = e.defId === 'vulkhar' ? 240 : e.defId === 'vhaeryx' || e.defId === 'yzhar' ? 208 : big ? 192 : small ? 96 : 144;
    // Les boss qui changent de forme : Vhaeryx en dragon, le Corps d'Yzhar.
    const sprite = e.defId === 'vhaeryx' && (e.phase ?? 1) >= 2 ? 'ennemi_vhaeryx_dragon.png'
      : e.defId === 'yzhar' && (e.phase ?? 1) >= 2 ? 'ennemi_yzhar_corps.png' : `ennemi_${def.id}.png`;
    const pct = masked ? 100 : Math.max(0, (e.hp / e.maxHp) * 100);
    // Chasseur : un ennemi qui porte déjà ce type de Piège ne peut pas être visé.
    const trapBlock = targeting && selCard ? trapTargetBlock(seenId(selCard), e) : null;
    const canTarget = targeting && !e.untargetable && !trapBlock;
    const tag = canTarget ? 'button' : 'div';
    // Au-dessus du sprite, seulement le nom de l'intention ; son explication passe sous la barre de vie.
    const intentAll = intentHtml(c, e);
    const split = intentAll.indexOf('<!--detail-->');
    const detailMatch = split < 0 ? intentAll.match(/<div class="effet-intention">[\s\S]*?<\/div>/) : null;
    const intent = split >= 0
      ? { badge: intentAll.slice(0, split), detail: intentAll.slice(split + '<!--detail-->'.length) }
      : { badge: detailMatch ? intentAll.replace(detailMatch[0], '') : intentAll, detail: detailMatch?.[0] ?? '' };
    // Un très grand seigneur avec une explication sous sa barre de vie : un peu plus petit, pour que tout tienne.
    const shown = intent.detail && size >= 192 ? size - 40 : size;
    return `<${tag} ${canTarget ? 'type="button"' : ''} class="ennemi ${canTarget ? 'ciblable' : ''} ${e.untargetable ? 'insaisissable' : ''} ${trapBlock ? 'piege-bloque' : ''}" data-action="cible" data-uid="${e.uid}" aria-label="${e.name}${masked ? '' : `, ${e.hp} PV`}">
      ${intent.badge}
      ${e === compTarget ? `<span class="chs-cible" title="Ton ${COMPANIONS[c.companion!].name} attaquera cet ennemi à la fin de ton tour">${ICON_HUNT.patte}cible</span>` : ''}
      ${trapBlock ? `<span class="piege-deja">${trapBlock}</span>` : ''}
      <img class="px" data-fx="${e.uid}" ${spriteAttrs(sprite, e.uid)} alt="" width="${shown}" height="${shown}">
      <span class="nom ${def.elite ? 'elite' : ''}">${order?.has(e.uid) ? `<span class="ordre" title="Il agit en ${order.get(e.uid) === 1 ? '1er' : `${order.get(e.uid)}e`}">${order.get(e.uid)}</span>` : ''}${def.elite ? 'Gardien · ' : ''}${e.name}</span>
      <div class="barre-pv"><div style="width:${pct}%"></div><span>${masked ? '? / ?' : `${e.hp} / ${e.maxHp}`}</span></div>
      ${e.traps?.length ? `<div class="pieges">${e.traps.map((t) => `<span class="piege aide" title="${trapDescription(c, t)} Un seul de ce type sur cet ennemi.">${ICON_HUNT[t.id]}${TRAPS[t.id].short}${t.id === 'givrant' ? '' : ` ${trapShown(c, t)}`}</span>`).join('')}</div>` : ''}
      ${intent.detail}
      <div class="infos">${e.block > 0 ? `<span class="bloc">${ICON.bouclier} ${e.block}</span>` : ''}${masked ? '<span class="chip" title="Le vrai Méhkar ou une Copie ? Il se révèle quand il est touché">Lequel est le vrai ?</span>' : enemyChips(e)}${c.mark?.uid === e.uid ? `<span class="chip marque" title="Tes Attaques et ton compagnon lui infligent +${markBonus(c, e)} dégâts">Marqué +${markBonus(c, e)}</span>` : ''}</div>
      ${def.passive ? `<div class="passif-ennemi">${(e.phase ?? 1) >= 2 && def.passive2 ? def.passive2 : def.passive}</div>` : ''}
    </${tag}>`;
  }).join('');

  const spells = c.spells.map((s, i) => {
    const def = SPELLS[s.id];
    const ready = canUseSpell(c, i);
    const selected = ui.selection?.kind === 'spell' && ui.selection.index === i;
    if (s.cooldown > 0) {
      return def.once
        ? `<button type="button" class="sort recharge" disabled aria-label="${def.name}, déjà utilisé"><b>✓</b>${def.name}</button>`
        : `<button type="button" class="sort recharge" disabled aria-label="${def.name}, recharge ${s.cooldown} tours"><b>${s.cooldown}</b>${def.name}</button>`;
    }
    return `<button type="button" class="sort ${selected ? 'choisi' : ''}" data-action="sort" data-index="${i}" ${ready ? '' : 'disabled'} aria-label="${def.name}, prêt. ${def.text}" title="${def.text}">${def.cost > 0 ? `<span class="cout-sort">${def.cost}</span>` : ''}${ICON[def.icon]}${def.name}</button>`;
  }).join('');

  const hand = c.hand.map((card, i) => cardHtml(card, {
    panicked: c.panicked?.includes(card.uid),
    action: `data-action="carte" data-index="${i}" data-uid="${card.uid}"`,
    disabled: !canPlayCard(c, i),
    reason: cardBlockReason(c, i),
    ready: cardReady(c, i),
    selected: ui.selection?.kind === 'card' && ui.selection.index === i,
    combat: c,
    hit: cardHitValue(c, i),
    block: cardBlockValue(c, i),
    disguise: true,
  })).join('');

  const journal = c.log.slice(-9).map((l) => `<p>${l}</p>`).join('');
  const underLava = c.enemies.find((e) => !e.dead && e.submerged && !e.outside);
  const reviving = c.enemies.filter((e) => e.dead && e.reviveIn);
  const selSpell = ui.selection?.kind === 'spell' ? SPELLS[c.spells[ui.selection.index].id] : null;
  const spellInfo = selSpell
    ? `<div class="info-sort"><b>${selSpell.name}</b><small>${selSpell.cost > 0 ? `${selSpell.cost} énergie` : 'Gratuit'} · ${selSpell.once ? 'une fois par combat' : `recharge ${selSpell.cooldown} tours`}</small><span>${selSpell.text}</span><em>${targeting ? 'Choisis une cible.' : 'Touche à nouveau le sort pour le lancer.'}</em></div>`
    : '';
  const consigne = selSpell
    ? ''
    : targeting
    ? `<div class="consigne">Choisis une cible</div>`
    : c.swallowed
      ? `<div class="consigne lave">Yzhar t'a avalé : tue les 2 Tentacules intérieurs avant d'être recraché (encore ${c.swallowed} tour${c.swallowed > 1 ? 's' : ''}). Sa Carapace tombera.</div>`
    : underLava
      ? `<div class="consigne lave">${underLava.name} est sous la lave : il refait surface dans ${underLava.submerged} tour${underLava.submerged! > 1 ? 's' : ''}. Chaque Rejeton encore en vie le soignera de ${TUNING.rejetonHeal} PV !</div>`
      : reviving.length > 0
        ? `<div class="consigne lave">${reviving.length} Molosse${reviving.length > 1 ? 's' : ''} enragé${reviving.length > 1 ? 's' : ''} se relèvera${reviving.length > 1 ? 'nt' : ''} dans ${Math.min(...reviving.map((e) => e.reviveIn!))} tour${Math.min(...reviving.map((e) => e.reviveIn!)) > 1 ? 's' : ''}, tant que Krâgg est en vie.</div>`
        : '';

  return `${decorHtml(decorKey(run.act, currentNode(run)?.type === 'boss'))}<div class="sol"></div>
    ${topbar(run, p.hp)}
    <div class="heros">
      <div class="buffs">${playerChips(c)}</div>
      <img class="px ${c.stealth ? 'camoufle-sprite' : ''} ${mastery >= 5 ? 'aura-maitre' : ''}" data-fx="player" data-tenue="${heroSprite(hero.sprite, c)}" ${spriteAttrs(heroSprite(hero.sprite, c))} alt="Le ${hero.name}" width="192" height="192">
      ${c.pet && !c.petSacrificed ? `<img class="px familier" ${spriteAttrs(`familier_${c.pet}.png`, 1)} alt="${PETS[c.pet].name}" title="${PETS[c.pet].name} : ${PETS[c.pet].text}">` : ''}
      ${c.companion ? `<img class="px familier compagnon ${(c.player.debuffs?.lignee ?? 0) > 0 ? 'enfui' : ''}" ${spriteAttrs(`familier_${c.companion}.png`, 1)} alt="${COMPANIONS[c.companion].name}" title="${COMPANIONS[c.companion].name} : ${COMPANIONS[c.companion].text}">` : ''}
      ${c.shadowForm && c.powers?.ombrefiel ? `<img class="px familier ombrefiel" ${spriteAttrs('familier_ombrefiel.png', 1)} alt="Ombrefiel" title="Ombrefiel : ${c.powers.ombrefiel} dégâts à un ennemi et 3 PV rendus à la fin de ton tour">` : ''}
      ${c.spectral ? `<img class="px familier loup-spectral" ${spriteAttrs('familier_loup.png', 3)} alt="Loup spectral" title="Loup spectral : ${c.spectral} dégâts à ta cible à la fin de tes tours">` : ''}
      ${(c.legion ?? 0) > 0 ? `<div class="legion-nuee" title="Légion : ${c.legion} diablotin${c.legion! > 1 ? 's' : ''}, 1 dégât chacun à la fin de ton tour">${Array.from({ length: c.legion! }, (_, i) => `<img class="px imp" style="--i:${i};--c:${i % 3};--r:${Math.floor(i / 3)}" ${spriteAttrs('familier_diablotin.png', 1)} alt="Diablotin">`).join('')}</div>` : ''}
      ${c.major ? `<img class="px major" ${spriteAttrs(MAJORS[c.major.id].sprite, 3)} alt="${MAJORS[c.major.id].name}" title="${MAJORS[c.major.id].name} : ${MAJORS[c.major.id].text} Encore ${c.major.turns} tour${c.major.turns > 1 ? 's' : ''}.">` : ''}
      ${c.tyran ? `<img class="px tyran" ${spriteAttrs('familier_seigneur.png', 2)} alt="Tyran" title="Tyran : ${c.tyran.dmg} dégâts à l'ennemi le plus en forme, encore ${c.tyran.turns} tour${c.tyran.turns > 1 ? 's' : ''}">` : ''}
      ${c.infernal ? `<img class="px seigneur-infernal" ${spriteAttrs('familier_seigneur.png', 2)} alt="Seigneur infernal" title="Seigneur infernal : ${c.infernal} dégâts à tous les ennemis à la fin de ton tour${c.infernalTurns ? ` (encore ${c.infernalTurns} tour${c.infernalTurns > 1 ? 's' : ''})` : ''}">` : ''}
      <div class="jauges">
        <div class="ligne">
          <div class="bouclier-badge" title="Blocage"><svg width="32" height="32" viewBox="0 0 24 24" fill="#1d2633" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/></svg><span>${p.block}</span></div>
          <div class="barre-pv"><div style="width:${hpPct}%"></div><span>${p.hp} / ${p.maxHp}</span></div>
        </div>
        ${run.classId !== 'guerrier' ? resource : `<div class="ligne"><span class="rage-label">RAGE</span><div class="rage${fullRage ? ' pleine' : ''}" style="grid-template-columns: repeat(${p.maxRage}, minmax(0, 1fr))" title="À ${p.maxRage} rage : pleine rage, ta prochaine Attaque la libère.">${rage}</div><span class="rage-label" style="width:auto">${p.rage}/${p.maxRage}</span></div>
        <div class="postures" role="group" aria-label="Posture">${postures}</div>
        <div class="aide-posture">${aidePosture}${p.postureChanged ? ' · déjà changée ce tour' : ''}</div>`}
      </div>
    </div>
    <div class="ennemis ${c.enemies.filter((e) => !e.dead && !e.submerged).length > 4 ? 'nombreux' : ''}" data-scroll="ennemis">${enemies}</div>
    ${consigne}
    <div class="barre-sorts"><span class="titre">SORTS</span>${spells}${selSpell ? spellInfo : ''}</div>
    <div class="energie ${p.energy === 0 ? 'vide' : ''}" aria-label="Énergie">${p.energy}/${p.maxEnergy}</div>
    <div class="piles"><button type="button" class="pile" data-action="pile" data-pile="draw">Pioche ${c.draw.length}</button><button type="button" class="pile" data-action="pile" data-pile="discard">Défausse ${c.discard.length}</button>${c.exhaust.length ? `<button type="button" class="pile" data-action="pile" data-pile="exhaust">Épuisées ${c.exhaust.length}</button>` : ''}</div>
    <div class="main ${mastery >= 4 ? 'lisere-maitre' : ''}" style="--chevauche:-${handOverlap(c.hand.length)}px">${hand}</div>
    <div class="journal" aria-live="polite">${journal}</div>
    <button type="button" class="fin-tour" data-action="fin-tour" ${c.phase === 'player' ? '' : 'disabled'}>Fin du tour</button>
    ${riseWindow(run, c)}`;
}

/** La relève (maquette A, à chaque fois) : la fenêtre « Une Flamme te relève », qui arrête le jeu. */
function riseWindow(run: RunState, c: CombatState): string {
  const r = c.riseNotice;
  if (!r) return '';
  const alive = c.enemies.filter((e) => !e.dead && !e.gone);
  const main = alive.find((e) => ENEMIES[e.defId]?.boss) ?? alive.reduce<EnemyState | null>((a, e) => (!a || e.maxHp > a.maxHp ? e : a), null);
  const pct = Math.max(10, Math.round(((run.woundHp ?? 0) / (run.maxHp + (run.woundHp ?? 0))) * 10) * 10);
  return `<div class="voile-releve"><div class="fenetre-releve">
    <div class="grosse-flamme">🔥</div>
    <h2>Une Flamme te relève</h2>
    <div class="note">${r.flames > 0 ? `Il te reste ${r.flames} Flamme${r.flames > 1 ? 's' : ''}.` : 'C\'était ta dernière Flamme : si tu tombes encore, l\'expédition est finie.'}</div>
    <ul>
      <li>Tu reviens à <b>${r.hp} PV</b> (${r.wound ? 'la moitié' : 'les trois quarts'} de tes PV max${r.wound ? '' : ', Cendre de phénix'}).</li>
      ${main ? `<li>${main.name} garde ses blessures : <b>${main.hp} / ${main.maxHp}</b>.</li>` : ''}
      <li>Les ennemis t'ont vu tomber : <b>+1 Puissance</b>${r.puissance > 1 ? ` (${r.puissance} en tout)` : ''}.</li>
      ${r.wound ? `<li><b>Blessure</b> : −${pct} % de PV max jusqu'à ton prochain repos.</li>` : '<li>Pas de Blessure : la Cendre de phénix t\'en protège.</li>'}
    </ul>
    <button type="button" class="gros-bouton" data-action="se-relever">Se relever</button>
  </div></div>`;
}

/** Chevauchement des cartes en main (px de chaque côté) : jusqu'à 5 cartes, comme avant ; au-delà, la main se resserre pour tenir dans sa zone (770 px), à droite des piles. */
function handOverlap(n: number): number {
  return Math.max(10, Math.ceil((n * 140 - 770) / (2 * Math.max(n, 1))));
}

/** Un ennemi très chargé (incantation, effets, passif) dépasserait sous la barre du haut et cacherait son intention : on réduit son sprite d'autant. */
function fitEnemies(root: HTMLElement): void {
  const zone = root.querySelector<HTMLElement>('.ennemis');
  if (!zone) return;
  for (const el of zone.querySelectorAll<HTMLElement>('.ennemi')) {
    const over = el.offsetHeight - zone.clientHeight;
    const img = el.querySelector<HTMLImageElement>(':scope > img');
    if (over <= 0 || !img) continue;
    const size = Math.max(96, img.width - over);
    img.width = size;
    img.height = size;
  }
}

/** Trop d'ennemis pour la largeur : la rangée défile, et une flèche avec le nombre d'ennemis cachés
 * apparaît du côté où il en reste (maquette B du 10 décembre 2026). Toucher la flèche fait défiler. */
function enemyArrows(root: HTMLElement): void {
  const zone = root.querySelector<HTMLElement>('.ennemis');
  const parent = zone?.parentElement;
  if (!zone || !parent || zone.scrollWidth <= zone.clientWidth + 2) return;
  zone.classList.add('defile');
  const arrows = (['gauche', 'droite'] as const).map((side) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `fleche-defile ${side}`;
    b.setAttribute('aria-label', side === 'gauche' ? 'Voir les ennemis à gauche' : 'Voir les ennemis à droite');
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      zone.scrollBy({ left: (side === 'gauche' ? -1 : 1) * zone.clientWidth * 0.7, behavior: 'smooth' });
    });
    parent.appendChild(b);
    return b;
  });
  const update = (): void => {
    const zr = zone.getBoundingClientRect();
    const items = [...zone.querySelectorAll<HTMLElement>(':scope > .ennemi')].map((e) => e.getBoundingClientRect());
    // Caché = moins de la moitié visible.
    const hiddenL = items.filter((r) => r.left + r.width / 2 < zr.left).length;
    const hiddenR = items.filter((r) => r.right - r.width / 2 > zr.right).length;
    arrows[0].style.left = `${zone.offsetLeft + 4}px`;
    arrows[1].style.left = `${zone.offsetLeft + zone.offsetWidth - 48}px`;
    arrows.forEach((a, k) => {
      const n = k === 0 ? hiddenL : hiddenR;
      a.hidden = n === 0;
      a.innerHTML = `${k === 0 ? '◀' : '▶'}<span class="compte">+${n}</span>`;
    });
  };
  zone.addEventListener('scroll', update, { passive: true });
  update();
}

// ---------- Autres écrans ----------

/** Le hall de la guilde : l'écran principal du jeu. */
function titleScreen(): string {
  const profile = loadProfile();
  // Avec les comptes en ligne, l'accueil s'affiche à chaque visite : « Se connecter », ou « Entrer dans la guilde ».
  if (cloud.enabled && (!cloud.user || !ui.entered)) return firstLaunchScreen();
  if (!profile.startClass) return firstLaunchScreen();
  const saved = localSave.load();
  const canContinue = saved && resumable(saved);
  const cls = activeClass(profile);
  const hero = classInfo(cls);
  const lvl = classLevel(profile, cls);
  const pct = lvl.needed ? Math.round((lvl.into / lvl.needed) * 100) : 100;
  const alloc = myAlloc();
  const unlocks = unlocksAvailable(profile);
  const chest = profile.guildChest;
  if (ui.heirloom !== null && !chest[ui.heirloom]) ui.heirloom = null;
  // Le râtelier : le légendaire forgé de la classe, emporté par défaut. Il prend l'emplacement d'Arme.
  const legendary = rackLegendary(profile, cls);
  const carried = legendary && !ui.leaveLegendary ? ITEMS[legendary] : null;
  if (carried && ui.heirloom !== null && ITEMS[chest[ui.heirloom]].slot === 'arme') ui.heirloom = null;
  const tiles = Array.from({ length: CHEST_SIZE }, (_, i) => {
    const id = chest[i];
    if (!id) return '<span class="case-equipement vide case-coffre"></span>';
    const it = ITEMS[id];
    const blocked = carried && it.slot === 'arme';
    return `<button type="button" class="case-equipement case-coffre ${it.rarity} ${ui.heirloom === i ? 'choisie' : ''} ${blocked ? 'bloquee' : ''}" data-action="heritage" data-index="${i}" aria-label="${it.name}${blocked ? ' (ton légendaire occupe l\'emplacement d\'Arme)' : ''}" ${blocked ? 'disabled' : ''}>
      ${SLOT_ICON[it.slot]}${ui.heirloom === i ? '<em>Emporté</em>' : ''}</button>`;
  }).join('');
  const chosen = ui.heirloom !== null ? ITEMS[chest[ui.heirloom]] : null;
  const rack = legendary ? `<span class="butin-titre">Râtelier · légendaire du ${hero.name}</span>
      <div class="ratelier">
        <button type="button" class="case-equipement legendaire ${carried ? 'choisie' : ''}" data-action="ratelier" aria-pressed="${!!carried}" aria-label="${ITEMS[legendary].name} : ${carried ? 'emporté' : 'laissé au râtelier'}">${SLOT_ICON[ITEMS[legendary].slot]}${carried ? '<em>Emporté</em>' : ''}</button>
        <div><b>${ITEMS[legendary].name}</b><span>${ITEMS[legendary].text}</span>
          <button type="button" class="lien" data-action="ratelier">${carried ? 'Le laisser au râtelier' : 'L\'emporter'}</button></div>
      </div>` : '';
  const takes = [carried ? `<b>${carried.name}</b>` : '', chosen ? `<b>${chosen.name}</b> (perdu si l'expédition échoue)` : ''].filter(Boolean);
  const takeText = takes.length
    ? `Tu emportes : ${takes.join(' et ')}.${carried && !chosen && chest.length ? ' Tu peux ajouter un objet du coffre (pas une arme).' : ''}`
    : chest.length ? 'Tu peux emporter un objet du coffre : touche-le.' : '';
  const run = canContinue && saved ? `<div class="run-en-cours">
      <span class="butin-titre">Expédition en cours · ${classInfo(saved.classId).name}</span>
      <p><span>${chapitre(saved.act ?? 1)} · ${saved.position === null ? 'Entrée' : `Étape ${saved.map.nodes[saved.position].floor + 1} sur ${FLOORS}`}</span><span class="pv">${ICON.coeur} ${saved.hp}/${saved.maxHp}</span><span class="or">${ICON.piece} ${saved.gold} or</span><span>${saved.wipesLeft} relève${saved.wipesLeft > 1 ? 's' : ''} restante${saved.wipesLeft > 1 ? 's' : ''}</span></p>
      <button type="button" class="gros-bouton" data-action="continuer">Continuer</button>
    </div>` : '';
  return `<div class="hall">
    <div class="hall-decor" aria-hidden="true" style="background-image:url(${A('hall_fond.png')})"></div>
    <header class="hall-tete"><span class="titre-jeu petit">Wipe &amp; Loot</span><span class="hall-nom">Hall de la guilde</span>
      <div class="hall-options"><button type="button" class="bouton tuto-bouton" data-action="tuto" aria-label="Revoir la visite du hall" title="Revoir la visite du hall">?</button>${isDevBuild() ? '<button type="button" class="bouton bouton-test" data-action="test">🛠 Test</button>' : ''}${cloud.user ? `<span class="hall-pseudo">👤 <b>${esc(cloud.user.pseudo)}</b></span>` : ''}<button type="button" class="bouton bouton-roue ${ui.overlay === 'roue' ? 'actif' : ''}" data-action="roue" aria-label="Menu" title="Menu">⚙${gearCount() > 0 ? `<span class="pastille">${gearCount()}</span>` : ''}</button></div></header>
    <section class="hall-heros">
      <img class="px" ${spriteAttrs(hero.sprite ?? 'guerrier.png')} alt="Le ${hero.name}" width="160" height="160">
      <h3>${hero.name} · niveau ${lvl.level} ${masteryMark(masteryRank(profile, cls))}</h3>
      <div class="description-hall">
        <div><span class="etoiles">${'★'.repeat(hero.difficulty)}<i>${'★'.repeat(3 - hero.difficulty)}</i></span> <em>Jeu ${COMPLEXITY_WORD[hero.difficulty]}</em></div>
        <span><img class="px" src="${A('icone_epee.png')}" alt="">${hero.role}</span>
        <span><img class="px" src="${A('icone_pouvoir.png')}" alt="">${hero.resource}</span>
      </div>
      ${lvl.needed ? `<div class="barre-xp"><div style="width:${pct}%"></div><span>${lvl.into} / ${lvl.needed} expérience</span></div>` : masteryBar(masteryOfXp(profile.classes[cls]?.xp ?? 0))}
      <button type="button" class="gros-bouton secondaire" data-action="talents">Talents · ${pointsUsed(alloc)}/${talentPointsAt(lvl.level)} points</button>
      <button type="button" class="gros-bouton secondaire" data-action="classes">Classes${unlocks > 0 ? ` · ${unlocks} à débloquer` : ''}</button>
    </section>
    <section class="hall-expedition">
      ${expeditionTabs(profile)}
      <h2>${EXPEDITIONS[chosenExpedition()].name}</h2>
      <p>${chosenExpedition() === 'necropole' ? `${EXPEDITIONS.necropole.intro} Trois seigneurs : le Sonneur de glas, le Recouseur et l'Archiliche Sarvok.` : 'Les Profondeurs Ardentes et Vulkhar, l\'Aire de Vhaeryx au sommet du mont Durgal, puis Irem et Yzhar. 10 étapes par chapitre, des gardiens différents à chaque expédition.'}</p>
      ${run}
      ${difficultyPicker()}
      <button type="button" class="gros-bouton ${canContinue ? 'secondaire' : ''}" data-action="nouvelle">${canContinue ? 'Nouvelle expédition' : 'Partir en expédition'}</button>
      <p class="emporte-texte">${takeText}</p>
    </section>
    <section class="hall-coffre">
      <div class="hall-cadre hall-cadre-coffre">
      ${rack}
      <span class="butin-titre">Coffre de la guilde · ${chest.length}/${CHEST_SIZE}</span>
      ${chest.length ? `<div class="grille-coffre">${tiles}</div>
      ${chosen ? `<div class="fiche-coffre ${chosen.rarity}"><b>${chosen.name}</b> <span class="type-talent r-${chosen.rarity}">${RARITY_LABEL[chosen.rarity]}</span><p>${chosen.text}</p><p class="emporte">Emporté pour la prochaine expédition : il revient au coffre si tu gagnes, il est perdu sinon.</p></div>`
        : '<p>Touche un objet pour l\'emporter (un seul).</p>'}
      <button type="button" class="bouton" data-action="voir-coffre">Voir le détail du coffre</button>`
        : '<p>Vide pour l\'instant : après une victoire ou un retour à la guilde, tu pourras y mettre un objet à l\'abri.</p>'}
      </div>
      <div class="hall-cadre">
      <span class="butin-titre">Ta progression</span>
      <div class="boutons-guilde">
        <button type="button" class="gros-bouton secondaire" data-action="carnet">📜 Carnet${(profile.hfNew?.length ?? 0) + (profile.tenueNew?.length ?? 0) > 0 ? `<span class="pastille">${(profile.hfNew?.length ?? 0) + (profile.tenueNew?.length ?? 0)}</span>` : ''}</button>
        <button type="button" class="gros-bouton secondaire" data-action="archives">Archives · ${archivesProgress()} %</button>
      </div>
      </div>
      <p class="hall-version">${versionLabel(siteOf(location.pathname, location.hostname))}</p>
    </section>
  </div>`;
}

// ---------- La maîtrise de classe (lot 2 de la progression, maquette B : les losanges) ----------

/** La marque de maîtrise : 5 losanges, les rangs gagnés en bleu (rien avant le rang 1). */
function masteryMark(rank: number): string {
  if (rank <= 0) return '';
  return `<span class="marque-maitrise" title="Maîtrise : rang ${rank} sur ${MASTERY_MAX}" aria-label="Maîtrise rang ${rank} sur ${MASTERY_MAX}">${'◆'.repeat(rank)}<i>${'◆'.repeat(MASTERY_MAX - rank)}</i></span>`;
}

/** La barre de maîtrise (remplace « Niveau maximum » au niveau 10). */
function masteryBar(m: MasteryInfo, small = false): string {
  const pct = m.needed ? Math.round((m.into / m.needed) * 100) : 100;
  const text = m.needed ? `Maîtrise · ${nb(m.into)} / ${nb(m.needed)} vers le rang ${m.rank + 1}` : `Maîtrise complète · rang ${MASTERY_MAX}`;
  return `<div class="barre-maitrise ${small ? 'petite' : ''}"><i style="width:${pct}%"></i><span>${text}</span></div>`;
}

// ---------- Le carnet du héros (lot 1 de la progression, docs/PROGRESSION.md §6) ----------

/** L'icône d'un haut fait : un emoji, un sprite d'ennemi (« e:id ») ou de classe (« c:id »). */
function hfIcon(h: HautFait): string {
  if (h.icon.startsWith('e:')) return `<img class="px" src="${A(`ennemi_${h.icon.slice(2)}.png`)}" alt="">`;
  if (h.icon.startsWith('c:')) return `<img class="px" src="${A(dressed(CLASS_BY_ID[h.icon.slice(2)]?.sprite ?? 'guerrier.png'))}" alt="">`;
  return h.icon;
}

/** Le nom d'une source de dégâts (« c:id », « s:id », « o:id », « p:id », « e:texte »). */
function sourceName(src: string | undefined): string {
  if (!src) return '';
  const id = src.slice(2);
  switch (src[0]) {
    case 'c': return CARDS[id]?.name ?? id;
    case 's': return SPELLS[id]?.name ?? id;
    case 'o': return ITEMS[id]?.name ?? id;
    case 'p': return POTIONS[id]?.name ?? id;
    default: return id;
  }
}

const frDate = (t: number, year = false) => new Date(t).toLocaleDateString('fr-FR', year ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'short' });
const nb = (n: number) => n.toLocaleString('fr-FR');

/** Le bandeau « 🏆 Haut fait » (fin de combat) : discret, ne bloque rien, part tout seul. */
function showHfToast(ids: string[]): void {
  const list = ids.map((id) => HF_BY_ID[id]).filter(Boolean);
  if (!list.length) return;
  document.querySelector('.bandeau-hf')?.remove();
  const div = document.createElement('div');
  div.className = 'bandeau-hf';
  div.setAttribute('role', 'status');
  div.innerHTML = `<span class="icone-hf">${hfIcon(list[0])}</span><div><small>🏆 Haut fait${list.length > 1 ? 's' : ''}</small><b>${list.map((h) => h.name).join(' · ')}</b></div>`;
  document.body.appendChild(div);
  setTimeout(() => div.classList.add('part'), 4000);
  setTimeout(() => div.remove(), 4600);
}

/** La ligne d'une expédition dans « Dernières expéditions ». */
function historyLine(h: import('./engine/hautsfaits').HistoryEntry): string {
  const issue = h.r === 'v' ? '🏆 Victoire'
    : h.r === 'r' ? `🏠 Retour · après ${h.x === 'n' ? (h.ch >= 3 ? 'le Recouseur' : 'le Sonneur') : h.ch >= 3 ? 'Vhaeryx' : 'Vulkhar'}`
    : h.r === 'a' ? `🏳 Abandon · ${chapitre(h.ch).replace(/^C/, 'c')}`
    : `💀 Tombé · ${chapitre(h.ch).replace(/^C/, 'c')}${h.by ? ` · ${esc(h.by)}` : ''}`;
  return `<div class="carnet-histo ${h.r}"><img class="px" src="${A(dressed(CLASS_BY_ID[h.c]?.sprite ?? 'guerrier.png'))}" alt="${CLASS_NAME[h.c] ?? ''}"><span class="carnet-diff ${h.x === 'n' ? 'necro' : ''}" title="${h.x === 'n' ? 'Nécropole céleste' : 'Profondeurs Ardentes'} · difficulté ${h.d}">${h.x === 'n' ? '❄' : 'D'}${h.d}</span><span class="carnet-issue">${issue}</span><span class="carnet-date">${frDate(h.t)}</span><b>${nb(h.s)}</b></div>`;
}

function carnetScreen(): string {
  const p = loadProfile();
  // Les hauts faits du profil (coffre plein, niveaux…) : accordés à l'ouverture s'il y a du nouveau.
  const fresh = grant(p, profileAchievements(p));
  if (fresh.length) saveProfile(p);
  const got = Object.keys(p.hf ?? {}).filter((id) => HF_BY_ID[id]).length;
  const tab = ui.carnetTab ?? 'carnet';
  const newRobes = (p.tenueNew ?? []).length;
  const tabs = `<button type="button" class="onglet ${tab === 'carnet' ? 'actif' : ''}" data-action="carnet-onglet" data-tab="carnet">📜 Carnet</button><button type="button" class="onglet ${tab === 'hf' ? 'actif' : ''}" data-action="carnet-onglet" data-tab="hf">🏆 Hauts faits · ${got}/${HAUTS_FAITS.length}</button><button type="button" class="onglet ${tab === 'robe' ? 'actif' : ''}" data-action="carnet-onglet" data-tab="robe">👘 Garde-robe${newRobes && tab !== 'robe' ? ` · ${newRobes} nouvelle${newRobes > 1 ? 's' : ''}` : ''}</button>`;
  if (tab === 'robe') {
    const html = robeTab(p, tabs);
    // Les tenues nouvelles sont vues : la pastille s'éteint (l'écran les a déjà marquées).
    if (newRobes) { const q = loadProfile(); q.tenueNew = []; saveProfile(q); }
    return html;
  }
  return tab === 'hf' ? hfTab(p, tabs) : carnetTab(p, tabs);
}

/** L'onglet Carnet (tableau de bord, maquette C) : les chiffres, une carte par classe, les records, les dernières expéditions. */
function carnetTab(p: ReturnType<typeof loadProfile>, tabs: string): string {
  const car = p.carnet;
  const cls = ui.carnetClass && CLASS_BY_ID[ui.carnetClass] ? ui.carnetClass : null;
  const t: Tally = (cls ? car?.cls[cls] : car?.all) ?? emptyTally();
  const kills = p.kills ?? {};
  // Les expéditions et victoires d'avant le carnet sont dans le profil : on garde le plus grand.
  const runs = cls ? t.runs : Math.max(t.runs, p.stats.runs);
  const wins = cls ? Math.max(t.wins, p.classes[cls]?.wins ?? 0) : Math.max(t.wins, p.stats.wins);
  const killed = Object.values(kills).reduce((a, b) => a + b, 0);
  const stat = (b: string, s: string) => `<div class="carnet-stat"><b>${b}</b><span>${s}</span></div>`;
  const stats = `<div class="carnet-stats">${stat(nb(runs), 'Expéditions')}${stat(nb(wins), `Victoires${runs ? ` · ${Math.round((wins / runs) * 100)} %` : ''}`)}${stat(nb(t.back), 'Retours')}${stat(nb(t.falls), 'Chutes')}${cls ? stat(nb(t.played), 'Cartes jouées') : stat(nb(killed), 'Ennemis vaincus')}</div>`;
  const cards = CLASSES.filter((c) => c.playable).map((c) => {
    const open = p.unlockedClasses.includes(c.id);
    const ct = car?.cls[c.id];
    const w = Math.max(ct?.wins ?? 0, p.classes[c.id]?.wins ?? 0);
    const best = Math.max(ct?.maxWon ?? -1, Math.min(9, (p.difficulty?.[c.id] ?? 0) - 1));
    return `<button type="button" class="carnet-classe ${open ? '' : 'verrou'} ${cls === c.id ? 'actif' : ''}" data-action="carnet-classe" data-id="${cls === c.id ? '' : c.id}" aria-label="${c.name}">
      <img class="px" src="${A(dressed(c.sprite ?? 'guerrier.png'))}" alt=""><b>${c.name}</b><span>${open ? `Niveau ${classLevel(p, c.id).level}` : '🔒'}</span>${masteryMark(masteryRank(p, c.id))}<span class="d">${w ? `🏆 ${w}${best >= 0 ? ` · D${best}` : ''}` : '—'}</span></button>`;
  }).join('');
  const rec: [string, string][] = [];
  rec.push(['Meilleur score', t.best ? nb(t.best) : '—']);
  const top = cls ? t.maxWon : Math.max(-1, ...CLASSES.filter((c) => c.playable).map((c) => Math.max(car?.cls[c.id]?.maxWon ?? -1, Math.min(9, (p.difficulty?.[c.id] ?? 0) - 1))));
  rec.push(['Plus haute difficulté battue', top >= 0 ? `D${top}` : '—']);
  if (necropoleOpen(p)) {
    const topN = cls ? necroWonAt(p, cls) : Math.max(-1, ...CLASSES.filter((c) => c.playable).map((c) => necroWonAt(p, c.id)));
    rec.push(['Nécropole : difficulté battue', topN >= 0 ? `❄${topN}` : '—']);
  }
  rec.push(['Plus gros coup', t.hit ? `${t.hit}${t.hitSrc ? ` · ${esc(sourceName(t.hitSrc))}` : ''}` : '—']);
  rec.push(['Dégâts en un tour', t.turn ? nb(t.turn) : '—']);
  rec.push(['Seigneur le plus vite', t.fast ? `${ENEMIES[t.fast.id]?.name ?? t.fast.id} · ${t.fast.t} tours` : '—']);
  if (cls) {
    const tree = Object.entries(t.trees).sort((a, b) => b[1] - a[1])[0];
    const card = Object.entries(t.cards).sort((a, b) => b[1] - a[1])[0];
    rec.push(['Arbre préféré', tree ? `${treesFor(cls).find((x) => x.id === tree[0])?.name ?? tree[0]} · ${tree[1]} exp.` : '—']);
    rec.push(['Carte la plus jouée', card ? `${CARDS[card[0]]?.name ?? card[0]} · ${nb(card[1])} fois` : '—']);
  } else {
    const nem = Object.entries(car?.nemesis ?? {}).sort((a, b) => b[1] - a[1])[0];
    rec.push(['Ta bête noire', nem ? `💀 ${esc(nem[0])} · ${nem[1]} chute${nem[1] > 1 ? 's' : ''}` : '—']);
  }
  const records = `<div class="carnet-records">${rec.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
  const lords = [...EXPEDITIONS.profondeurs.lords, ...(necropoleOpen(p) ? EXPEDITIONS.necropole.lords : [])].map((id) => {
    const n = cls ? (t.lords[id] ?? 0) : Math.max(kills[id] ?? 0, t.lords[id] ?? 0);
    return n ? `<div class="carnet-seigneur" title="${ENEMIES[id].name}"><img class="px" src="${A(`ennemi_${id}.png`)}" alt="${ENEMIES[id].name}"><span>×${n}</span></div>` : '<div class="carnet-seigneur vide">?</div>';
  }).join('');
  const hist = (car?.history ?? []).filter((h) => !cls || h.c === cls).slice(0, 10);
  const since = car ? `<p class="note">Records et dernières expéditions tenus depuis le ${frDate(car.since, true)}.</p>` : '';
  return `<div class="ecran ecran-carnet">
    <div class="tete-talents"><h2>Carnet${cls ? ` · ${CLASS_NAME[cls]}` : ''}</h2><div class="onglets">${tabs}</div><button type="button" class="bouton bouton-retour" data-action="titre">Retour</button></div>
    <div class="contenu-carnet" data-scroll="carnet">
      ${stats}
      <div class="carnet-classes">${cards}</div>
      <div class="carnet-bas">
        <div class="carnet-panneau"><h3>Records${cls ? ` du ${CLASS_NAME[cls]}` : ''}</h3>${records}<h3>Seigneurs vaincus</h3><div class="carnet-seigneurs">${lords}</div></div>
        <div class="carnet-panneau"><h3>Dernières expéditions</h3>${hist.length ? hist.map(historyLine).join('') : '<p class="note">Aucune pour l\'instant : elles s\'écrivent ici à la fin de chaque expédition.</p>'}${since}</div>
      </div>
    </div>
  </div>`;
}

/** L'onglet Garde-robe (maquette C, le vestiaire) : les 6 tenues de la classe, debout côte à côte ; toucher pour porter. */
function robeTab(p: ReturnType<typeof loadProfile>, tabs: string): string {
  const playable = CLASSES.filter((c) => c.playable);
  const cls = ui.robeClass && CLASS_BY_ID[ui.robeClass] ? ui.robeClass : activeClass(p);
  const hero = CLASS_BY_ID[cls];
  const file = hero.sprite ?? 'guerrier.png';
  const owned = ownedTenues(p, cls);
  const worn = wornTenue(p, cls);
  const fresh = p.tenueNew ?? [];
  const forged = p.classes[cls]?.legendary;
  const hasLeg = !!forged && (LEG_ITEMS[cls] ?? []).includes(forged);
  const legOn = hasLeg && legendaryShown(p, cls, forged);
  const classes = playable.map((c) => `<button type="button" class="carnet-classe ${p.unlockedClasses.includes(c.id) ? '' : 'verrou'} ${c.id === cls ? 'actif' : ''}" data-action="robe-classe" data-id="${c.id}" aria-label="${c.name}">
    <img class="px" src="${A(dressed(c.sprite ?? 'guerrier.png'))}" alt=""><b>${c.name}</b><span>${ownedTenues(p, c.id).length}/${TENUES.length}</span>${fresh.some((x) => x.startsWith(`${c.id}:`)) ? '<span class="nouveau-hf">Nouveau</span>' : ''}</button>`).join('');
  const tiles = TENUES.map((t) => {
    const ok = owned.includes(t.id);
    const on = t.id === worn;
    const f = dressedFile(file, t.id, legOn);
    const img = `<img class="px" src="${A(`anim_${f}`)}" data-anime style="--images:4;--decalage:-${((TENUES.indexOf(t) * 0.37) % 1).toFixed(2)}" alt="">`;
    const sub = !ok ? esc(tenueCondition(t.id, hero.name)) : on ? '<span class="portee">★ Portée</span>' : 'Toucher pour porter';
    return `<button type="button" class="tenue ${ok ? '' : 'verrou'} ${on ? 'portee' : ''}" data-action="tenue-porter" data-cls="${cls}" data-id="${t.id}" ${ok ? '' : 'disabled'} aria-label="${t.name}">
      <span class="tenue-heros">${img}</span><b>${ok ? '' : '🔒 '}${t.name}</b><span class="tenue-sous">${sub}</span>${fresh.includes(`${cls}:${t.id}`) ? '<span class="nouveau-hf">Nouvelle</span>' : ''}</button>`;
  }).join('');
  return `<div class="ecran ecran-carnet">
    <div class="tete-talents"><h2>Carnet</h2><div class="onglets">${tabs}</div><button type="button" class="bouton bouton-retour" data-action="titre">Retour</button></div>
    <div class="carnet-classes">${classes}</div>
    <div class="vestiaire">${tiles}</div>
    ${hasLeg ? `<button type="button" class="bouton option-leg ${legOn ? 'actif' : ''}" data-action="leg-montrer" data-cls="${cls}">${legOn ? '☑' : '☐'} Montrer le légendaire forgé sur le héros</button>` : ''}
    <p class="note">Des couleurs seulement, aucune puissance.</p>
  </div>`;
}

/** L'onglet Hauts faits (maquette A) : la grille par groupe, la fiche à droite, « Tout près du but ». */
function hfTab(p: ReturnType<typeof loadProfile>, tabs: string): string {
  const owned = p.hf ?? {};
  const freshIds = ui.hfFresh ?? [];
  const tile = (h: HautFait) => {
    const ok = owned[h.id] !== undefined;
    const pr = ok ? null : hfProgress(p, h.id);
    const hidden = !ok && h.secret;
    const pct = pr ? Math.round((pr[0] / pr[1]) * 100) : 0;
    const st = ok ? '' : hidden ? 'secret' : pr && pr[0] > 0 ? 'non prog' : 'non';
    return `<button type="button" class="tuile-hf ${st} ${ui.hfSel === h.id ? 'choisie' : ''}" data-action="hf-voir" data-id="${h.id}" aria-label="${hidden ? 'Secret' : h.name}"><span class="ic">${hidden ? '?' : hfIcon(h)}</span>${pr && pr[0] > 0 ? `<span class="barre-mini"><i style="width:${pct}%"></i></span>` : ''}${freshIds.includes(h.id) ? '<span class="nouveau-hf">Nouveau</span>' : ''}</button>`;
  };
  const body = HF_GROUPS.map((g) => {
    const list = HAUTS_FAITS.filter((h) => h.group === g.id);
    return `<section class="groupe-archives"><h3>${g.icon} ${g.name} · ${list.filter((h) => owned[h.id] !== undefined).length}/${list.length}</h3><div class="grille-hf">${list.map(tile).join('')}</div></section>`;
  }).join('');
  const sel = ui.hfSel ? HF_BY_ID[ui.hfSel] : null;
  let side: string;
  if (sel) {
    const ok = owned[sel.id] !== undefined;
    const hidden = !ok && sel.secret;
    const pr = ok ? null : hfProgress(p, sel.id);
    const group = HF_GROUPS.find((g) => g.id === sel.group)!;
    const tags = `<span class="type-talent">${group.name}</span>${sel.classId ? `<span class="type-talent">${CLASS_NAME[sel.classId]}</span>` : ''}`;
    const car = p.carnet;
    const extra = sel.id === 'ex_coup_maitre' && car?.all.hit ? `<p class="note">Ton record : <b>${car.all.hit}</b>${car.all.hitSrc ? ` (${esc(sourceName(car.all.hitSrc))})` : ''}.</p>` : '';
    side = `<aside class="fiche-talent"><div class="haut-fiche"><span class="tuile-hf grande ${ok ? '' : hidden ? 'secret' : 'non'}">${hidden ? '?' : hfIcon(sel)}</span><div><div class="titre-fiche">${hidden ? '???' : sel.name}</div><div class="etiquettes">${tags}</div></div></div>
      <div class="texte-fiche"><p>${hidden ? 'Un secret : il se découvre en jouant.' : sel.text}.</p>
      ${ok ? `<p class="hf-obtenu">✔ Obtenu le ${frDate(owned[sel.id], true)}</p>` : pr ? `<div class="barre-hf"><i style="width:${Math.round((pr[0] / pr[1]) * 100)}%"></i></div><p class="note">${nb(pr[0])} / ${nb(pr[1])}</p>` : ''}${extra}</div></aside>`;
  } else {
    // Tout près du but : les hauts faits chiffrés les plus avancés (pas encore obtenus).
    const near = HAUTS_FAITS.filter((h) => owned[h.id] === undefined && !h.secret)
      .map((h) => ({ h, pr: hfProgress(p, h.id) }))
      .filter((x): x is { h: HautFait; pr: [number, number] } => !!x.pr && x.pr[0] > 0)
      .sort((a, b) => b.pr[0] / b.pr[1] - a.pr[0] / a.pr[1]).slice(0, 3);
    side = `<aside class="fiche-talent"><div class="titre-fiche">Hauts faits</div><p>Pour la gloire, aucune puissance. Touche une icône.</p>
      ${near.length ? `<h3 class="titre-proche">Tout près du but</h3>${near.map(({ h, pr }) => `<button type="button" class="hf-proche" data-action="hf-voir" data-id="${h.id}"><span class="ic">${hfIcon(h)}</span><div><b>${h.name}</b><span>${nb(pr[0])} / ${nb(pr[1])}</span></div></button>`).join('')}` : ''}</aside>`;
  }
  return `<div class="ecran ecran-archives">
    <div class="archives-gauche">
      <div class="tete-talents"><h2>Carnet</h2><div class="onglets">${tabs}</div></div>
      <div class="contenu-archives" data-scroll="carnet:hf">${body}</div>
    </div>
    <div class="archives-droite">
      <button type="button" class="bouton bouton-retour" data-action="titre">Retour</button>
      ${side}
    </div>
  </div>`;
}

/** La progression des archives (en %), pour le hall. */
function archivesProgress(): number {
  const p = loadProfile();
  const all = archiveCards().flatMap(([, ids]) => ids);
  const total = all.length + Object.keys(ITEMS).length + POTION_IDS.length + Object.keys(ENEMIES).length;
  const seenCards = p.seenCards.filter((id) => all.includes(id)).length;
  const found = seenCards + p.discoveredItems.length + p.seenPotions.length + p.seenEnemies.length;
  return Math.min(100, Math.round((100 * found) / total));
}

/** Les cartes des archives, classe par classe (les classes jouables). */
function archiveCards(): [string, string[]][] {
  return CLASSES.filter((c) => c.playable).map((c) => [c.name, [...starterCards(c.id), ...rewardPool(c.id)]]);
}

/** Une entrée des archives : sa clé, si elle est découverte, et le contenu de son icône. */
interface ArchiveEntry { key: string; seen: boolean; icon: string; cls: string; badge?: string }
type ArchiveGroup = { title: string; entries: ArchiveEntry[] };

const CARD_RARITY_LABEL: Record<string, string> = { depart: 'départ', commune: 'commune', peu_commune: 'peu commune', rare: 'rare', epique: 'épique' };

/** Les groupes d'icônes d'un onglet des archives. */
function archiveGroups(tab: UiState['archiveTab']): ArchiveGroup[] {
  const p = loadProfile();
  if (tab === 'cartes') {
    return CLASSES.filter((c) => c.playable).map((c) => ({
      title: c.name,
      entries: [...starterCards(c.id), ...rewardPool(c.id)].map((id) => ({
        key: id, seen: p.seenCards.includes(id), cls: `r-${CARDS[id].rarity}`,
        icon: `<img class="px" src="${A(`carte_${id}.png`)}" alt="">`,
      })),
    }));
  }
  if (tab === 'objets') {
    // Chaque arme est suivie de sa jumelle (mêlée et incantation).
    const groups: [string, string[]][] = [['Coffres et vendeur gobelin', withTwins(COMMON_POOL)],
      // Le butin de chaque chapitre (gardiens et seigneur), puis les épiques de son seigneur (« Flammes et butin », décembre 2026).
      ...[1, 2, 3, 11, 12, 13].flatMap((n) => {
        const where = `${n > 10 ? 'Nécropole · ' : ''}${chapitre(n)}`;
        const lord = ACTS[n].boss.name.split(',')[0];
        return [[`${where} · butin des gardiens`, withTwins(chapterLootOf(n))], [`${where} · épiques de ${lord}`, withTwins(BOSS_LOOT[n].epics)]] as [string, string[]][];
      }),
      ['Légendaires', Object.keys(ITEMS).filter((id) => ITEMS[id].rarity === 'legendaire')]];
    return groups.map(([title, ids]) => ({
      title,
      entries: ids.map((id) => ({ key: `${title}|${id}`, seen: p.discoveredItems.includes(id), cls: ITEMS[id].rarity, icon: SLOT_ICON[ITEMS[id].slot] })),
    }));
  }
  if (tab === 'potions') {
    return [{ title: 'Potions', entries: POTION_IDS.map((id) => ({ key: id, seen: p.seenPotions.includes(id), cls: POTIONS[id].rarity, icon: potionIcon(p.seenPotions.includes(id) ? id : null, 44) })) }];
  }
  const groups: ArchiveGroup[] = [];
  for (const act of [1, 2, 3, 11, 12, 13]) {
    // Les Copies de Méhkar n'ont pas leur propre fiche.
    const ids = Object.keys(ENEMIES).filter((id) => enemyAct(id) === act && !ENEMIES[id].copyOf);
    const kinds: [string, (id: string) => boolean][] = [
      ['Monstres', (id) => !ENEMIES[id].elite && !ENEMIES[id].boss],
      ['Gardiens', (id) => !!ENEMIES[id].elite && !ENEMIES[id].boss],
      ['Seigneurs', (id) => !!ENEMIES[id].boss],
    ];
    for (const [kind, test] of kinds) {
      const list = ids.filter(test);
      if (list.length === 0) continue;
      groups.push({
        title: `${act > 10 ? 'Nécropole · ' : ''}${chapitre(act)} · ${kind}`,
        entries: list.map((id) => ({
          key: id, seen: p.seenEnemies.includes(id), cls: ENEMIES[id].boss ? 'boss' : ENEMIES[id].elite ? 'elite' : '',
          icon: `<img class="px" src="${A(`ennemi_${id}.png`)}" alt="">`,
          badge: p.kills[id] ? `×${p.kills[id]}` : undefined,
        })),
      });
    }
  }
  return groups;
}

/** La part découverte d'un onglet des archives (en %). */
function archiveTabProgress(tab: UiState['archiveTab']): { seen: number; total: number; pct: number } {
  const all = archiveGroups(tab).flatMap((g) => g.entries);
  // Un objet peut apparaître dans deux groupes : on le compte une fois.
  const unique = new Map(all.map((e) => [e.key.split('|').pop()!, e.seen]));
  const total = unique.size;
  const seen = [...unique.values()].filter(Boolean).length;
  return { seen, total, pct: total ? Math.floor((100 * seen) / total) : 0 };
}

/** Les archives de la guilde : une grille d'icônes par onglet, et la fiche de l'icône touchée à droite. */
function archivesScreen(): string {
  const tab = ui.archiveTab;
  const tabs = ([['cartes', 'Cartes'], ['objets', 'Objets'], ['potions', 'Potions'], ['monstres', 'Monstres']] as const)
    .map(([id, label]) => `<button type="button" class="onglet ${tab === id ? 'actif' : ''}" data-action="archives-onglet" data-tab="${id}">${label} · ${archiveTabProgress(id).pct} %</button>`).join('')
    + `<button type="button" class="onglet ${tab === 'mots' ? 'actif' : ''}" data-action="archives-onglet" data-tab="mots">Glossaire</button>`;
  if (tab === 'mots') return glossaryScreen(tabs);
  const groups = archiveGroups(tab);
  const body = groups.map((g) => `<section class="groupe-archives"><h3>${g.title} · ${g.entries.filter((e) => e.seen).length}/${g.entries.length}</h3><div class="tuiles-archives">${g.entries.map((e) =>
    `<button type="button" class="tuile-archive ${tab} ${e.cls} ${e.seen ? '' : 'inconnue'} ${ui.archiveSel === e.key ? 'choisie' : ''}" data-action="archives-voir" data-id="${e.key}" aria-label="${e.seen ? archiveName(tab, e.key) : 'Pas encore découvert'}">${e.icon}${e.seen && e.badge ? `<span class="compteur-archive">${e.badge}</span>` : ''}${!e.seen && tab !== 'monstres' ? '<span class="compteur-archive">?</span>' : ''}</button>`).join('')}</div></section>`).join('');
  const entry = groups.flatMap((g) => g.entries).find((e) => e.key === ui.archiveSel);
  return `<div class="ecran ecran-archives">
    <div class="archives-gauche">
      <div class="tete-talents"><h2>Archives</h2><div class="onglets">${tabs}</div></div>
      <div class="contenu-archives" data-scroll="archives:${tab}">${body}</div>
    </div>
    <div class="archives-droite">
      <button type="button" class="bouton bouton-retour" data-action="titre">Retour</button>
      ${entry ? archiveSheet(tab, entry) : `<aside class="fiche-talent vide"><div class="titre-fiche">Archives de la guilde</div><p>Touche une icône pour voir sa fiche.</p></aside>`}
    </div>
  </div>`;
}

/** Le glossaire des archives : tous les mots-clés expliqués, dans l'ordre alphabétique. */
function glossaryScreen(tabs: string): string {
  const words = [...KEYWORDS, ...GLOSSARY_EXTRA].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  const list = words.map((k) => `<div class="mot-glossaire"><b>${k.name}</b><span>${k.text}</span></div>`).join('');
  return `<div class="ecran ecran-archives">
    <div class="archives-gauche">
      <div class="tete-talents"><h2>Archives</h2><div class="onglets">${tabs}</div><span class="points-talent">${words.length} mots</span></div>
      <div class="contenu-archives glossaire" data-scroll="archives:mots">${list}</div>
    </div>
    <div class="archives-droite">
      <button type="button" class="bouton bouton-retour" data-action="titre">Retour</button>
      <aside class="fiche-talent vide"><div class="titre-fiche">Glossaire</div><p>Les mots en <span class="mot">or</span> sur les cartes et les pastilles s'expliquent en combat : reste appuyé dessus (téléphone) ou passe la souris (PC).</p><p>Ils sont tous réunis ici, pour les relire tranquillement.</p></aside>
    </div>
  </div>`;
}

/** L'acte d'un monstre. */
function enemyAct(id: string): number {
  if (id in ENEMIES_NECROPOLE) return necroChapter(id);
  return id in ENEMIES_ACTE3 ? 3 : id in ENEMIES_ACTE2 ? 2 : 1;
}

/** Le nom d'une entrée des archives (pour l'accessibilité). */
function archiveName(tab: UiState['archiveTab'], key: string): string {
  const id = key.split('|').pop()!;
  return tab === 'cartes' ? CARDS[id].name : tab === 'objets' ? ITEMS[id].name : tab === 'potions' ? POTIONS[id].name : ENEMIES[id].name;
}

/** La fiche d'une entrée des archives. */
function archiveSheet(tab: UiState['archiveTab'], e: ArchiveEntry): string {
  const p = loadProfile();
  const big = `<span class="tuile-archive grande ${tab} ${e.cls} ${e.seen ? '' : 'inconnue'}">${e.icon}</span>`;
  const head = (title: string, tags: string) => `<div class="haut-fiche">${big}<div><div class="titre-fiche">${title}</div><div class="etiquettes">${tags}</div></div></div>`;
  const tag = (text: string, cls = '') => `<span class="type-talent ${cls}">${text}</span>`;
  if (tab === 'cartes') {
    const def = CARDS[e.key];
    const cls = CLASSES.find((c) => c.playable && [...starterCards(c.id), ...rewardPool(c.id)].includes(e.key))?.name ?? '';
    if (!e.seen) return `<aside class="fiche-talent">${head('???', tag(cls) + tag(CARD_RARITY_LABEL[def.rarity] ?? def.rarity))}<div class="texte-fiche"><p class="note">Pas encore vue. Elle apparaîtra ici dès qu'elle te sera proposée (récompense, vendeur, deck).</p></div></aside>`;
    return `<aside class="fiche-talent fiche-archive-carte"><div class="titre-fiche">${def.name}</div><div class="etiquettes">${tag(cls)}${tag(CARD_RARITY_LABEL[def.rarity] ?? def.rarity)}</div><div class="cartes-rappel">${cardHtml({ uid: 0, id: e.key, upgraded: false }, { action: 'disabled' })}</div></aside>`;
  }
  if (tab === 'objets') {
    const [source, id] = e.key.split('|');
    const it = ITEMS[id];
    const tags = tag(SLOT_LABEL[slotsFor(id)[0]]) + tag(RARITY_LABEL[it.rarity], `r-${it.rarity}`);
    const where = `<p class="note">Où le trouver : <b>${source === 'Légendaires' ? 'à forger pendant une expédition' : source}</b>.</p>`;
    if (!e.seen) return `<aside class="fiche-talent">${head('???', tags)}<div class="texte-fiche"><p class="note">Pas encore découvert.</p>${where}</div></aside>`;
    const note = uselessNote(id);
    return `<aside class="fiche-talent">${head(it.name, tags)}<div class="texte-fiche"><p>${it.text}</p>${note ? `<p class="note">${note}</p>` : ''}${where}</div></aside>`;
  }
  if (tab === 'potions') {
    const d = POTIONS[e.key];
    if (!e.seen) return `<aside class="fiche-talent">${head('???', tag('Potion'))}<div class="texte-fiche"><p class="note">Pas encore découverte.</p></div></aside>`;
    return `<aside class="fiche-talent">${head(d.name, tag('Potion') + tag(d.rarity, `r-${d.rarity}`))}<div class="texte-fiche"><p>${d.text}</p></div></aside>`;
  }
  const d = ENEMIES[e.key];
  const act = enemyAct(e.key);
  const kind = d.boss ? 'Seigneur' : d.elite ? 'Gardien' : 'Monstre';
  const kindTag = tag(`${kind} · ${chapitre(act).toLowerCase()}`, d.boss ? 'r-legendaire' : d.elite ? 'r-epique' : '');
  if (!e.seen) return `<aside class="fiche-talent">${head('???', kindTag)}<div class="texte-fiche"><p class="note">Pas encore rencontré.</p></div></aside>`;
  const kills = p.kills[e.key] ?? 0;
  return `<aside class="fiche-talent">${head(d.name, kindTag + tag(`${d.hpMax} PV`) + tag(`vaincu ${kills} fois`))}<div class="texte-fiche">${LORE[e.key] ? `<p class="lore-archive">${LORE[e.key]}</p>` : ''}${d.passive ? `<p class="note"><b>Passif :</b> ${d.passive}</p>` : ''}</div></aside>`;
}

/** Le choix du niveau de difficulté, dans le hall. */
function difficultyPicker(): string {
  const max = maxDifficulty();
  const d = chosenDifficulty();
  const exp = chosenExpedition();
  const text = d === 0
    ? (max === 0 ? 'Gagne une expédition pour débloquer la difficulté 1.' : exp === 'necropole' ? 'Le Givremort, et des ennemis plus coriaces qu\'aux Profondeurs.' : 'Difficulté normale.')
    : `${difficultyTexts(exp)[d]}${d > 1 ? ` <i>(+ les ${d - 1} contrainte${d > 2 ? 's' : ''} précédente${d > 2 ? 's' : ''})</i>` : ''}`;
  return `<div class="choix-difficulte">
    <div class="ligne-difficulte">
      <button type="button" class="bouton" data-action="difficulte" data-delta="-1" ${d === 0 ? 'disabled' : ''} aria-label="Difficulté plus basse">◀</button>
      <b>Difficulté ${d}</b><span class="max-difficulte">/ ${max}</span>
      <button type="button" class="bouton" data-action="difficulte" data-delta="1" ${d >= max ? 'disabled' : ''} aria-label="Difficulté plus haute">▶</button>
    </div>
    <button type="button" class="attente-ligne" data-action="voir-attente">${d === 0 ? `<b>${text}</b>` : `<b>Ce qui t'attend en difficulté ${d}</b><span>${difficultySummary(d, exp).map((x) => x.icon).join(' ')}</span>`}<u>Voir le détail</u></button>
    ${exp === 'necropole' ? '<p class="note-necro">Pas de quête légendaire dans la Nécropole : ton légendaire forgé t\'accompagne.</p>' : hallLegendary(d)}
  </div>`;
}

/** Dans le hall : la quête légendaire de la classe, ouverte à partir de la difficulté 3 (rien si le légendaire est déjà au râtelier). */
function hallLegendary(d: number): string {
  const profile = loadProfile();
  const cls = activeClass(profile);
  const field = LEGENDARY_QUEST[cls];
  if (!field || rackLegendary(profile, cls)) return '';
  const name = LEGENDARY_NAME[field];
  return d >= LEGENDARY_MIN_DIFFICULTY
    ? `<button type="button" class="hall-quete" data-action="voir-attente"><span class="q-ico">⚔</span><span><b>Quête légendaire : ${name}</b> · étape 1 marquée sur ta carte</span><span class="q-i">ⓘ</span></button>`
    : `<button type="button" class="hall-quete fermee" data-action="voir-attente"><span class="q-ico">⚔</span><span><b>Quête légendaire : ${name}</b> · à partir de la difficulté ${LEGENDARY_MIN_DIFFICULTY}</span><span class="q-i">ⓘ</span></button>`;
}

/** La fenêtre « Ce qui t'attend » du hall : les contraintes du niveau choisi, puis la règle de la quête légendaire. */
function attenteHtml(): string {
  const d = chosenDifficulty();
  const profile = loadProfile();
  const cls = activeClass(profile);
  const exp = chosenExpedition();
  const field = exp === 'necropole' ? null : LEGENDARY_QUEST[cls];
  const list = d === 0 ? (exp === 'necropole' ? '<p>Le Givremort : ta première carte de chaque tour coûte 1 de plus pendant les 2 premiers tours de chaque combat.</p>' : '<p>Difficulté normale : aucune contrainte.</p>')
    : `<ul class="attente-detail">${difficultySummary(d, exp).map((x) => `<li><span>${x.icon}</span><div><b>${x.label}</b><br>${x.text}</div></li>`).join('')}</ul>`;
  const quest = field && !rackLegendary(profile, cls)
    ? `<div class="hall-quete ${d >= LEGENDARY_MIN_DIFFICULTY ? '' : 'fermee'}"><span class="q-ico">⚔</span><span><b>Quête légendaire : ${LEGENDARY_NAME[field]}</b><br>${d >= LEGENDARY_MIN_DIFFICULTY
      ? 'L\'étape 1 sera marquée sur ta carte. Chaque étape réussie révèle la suivante. Si tu passes à côté d\'une étape, la quête s\'arrête pour cette expédition.'
      : `Elle s'ouvre à partir de la <b>difficulté ${LEGENDARY_MIN_DIFFICULTY}</b>. L'étape 1 sera alors marquée sur ta carte.`}</span></div>` : '';
  const max = maxDifficulty();
  const rows = difficultyTexts(exp).map((t, i) => `<li class="${i <= max ? 'debloque' : ''} ${i === d ? 'choisi' : ''}"><b>${i}</b><span>${t}</span>${i > max ? '<em>verrouillé</em>' : ''}</li>`);
  return `<div class="overlay opaque"><div class="ecran fenetre-difficulte">
      <h2>Ce qui t'attend en difficulté ${d}</h2>
      ${list}
      ${quest}
      <div class="dix-niveaux">
        <p class="ligne-seigneurs">⚔️ ${lordScalingText()}</p>
        <div class="deux-colonnes"><ol class="liste-difficultes">${rows.slice(1, 7).join('')}</ol><ol class="liste-difficultes">${rows.slice(7).join('')}</ol></div>
      </div>
      <button type="button" class="gros-bouton secondaire" data-action="fermer">Fermer</button>
    </div></div>`;
}

/** L'écran d'accueil (maquette C épurée, 10 décembre 2026) : le héros de la dernière classe jouée au feu de camp,
 *  une nuit d'Eldrava (tools/pixel/accueil.py), le titre, une phrase et le bouton. Puis le choix de la classe. */
function firstLaunchScreen(): string {
  const hero = classInfo(loadProfile().currentClass).sprite ?? 'guerrier.png';
  // Étincelles du feu et lucioles : toujours à la même place (rien ne saute quand l'écran est redessiné).
  const etincelles = Array.from({ length: 12 }, (_, i) =>
    `<i class="etincelle" style="left:${400 + (i * 13) % 40}px;top:${560 - (i * 7) % 20}px;--dx:${(i * 17) % 40 - 20}px;animation-duration:${(2 + (i % 3) * 0.6).toFixed(1)}s;animation-delay:-${(i * 0.37).toFixed(2)}s"></i>`).join('');
  const lucioles = Array.from({ length: 7 }, (_, i) =>
    `<i class="luciole" style="left:${(i * 173 + 40) % 1240}px;top:${470 + (i * 41) % 150}px;--dx:${(i * 23) % 50 - 25}px;--dy:${(i * 31) % 40 - 30}px;animation-delay:-${(i * 1.3).toFixed(1)}s"></i>`).join('');
  const scintille = Array.from({ length: 16 }, (_, i) =>
    `<i class="scintille" style="left:${(i * 97 + 13) % 1280}px;top:${12 + (i * 53) % 380}px;animation-delay:-${(i * 0.41).toFixed(2)}s"></i>`).join('');
  return `<div class="ecran ecran-accueil">
    <div class="accueil-scene" aria-hidden="true" style="background-image:url(${A('accueil_fond.png')})">
      <span class="accueil-lueur volcan"></span>
      <span class="accueil-necropole" style="background-image:url(${A('accueil_necropole.png')})"></span>
      ${scintille}
      <span class="accueil-lueur feu"></span>
      <img class="px accueil-heros" ${spriteAttrs(hero)} alt="">
      <span class="accueil-feu" style="background-image:url(${A('feu_camp.png')})"></span>
      ${etincelles}${lucioles}
      <span class="accueil-voile"></span>
    </div>
    <div class="titre-jeu">Wipe &amp; Loot</div>
    <q class="accroche">Chaque chute te rend plus fort.</q>
    <div class="actions">
      ${!cloud.enabled ? '<button type="button" class="gros-bouton" data-action="nouvelle">Commencer</button>'
        : !cloud.ready ? '<button type="button" class="gros-bouton" disabled>Connexion…</button>'
        : cloud.user ? '<button type="button" class="gros-bouton" data-action="entrer">Entrer dans la guilde</button>'
        : '<button type="button" class="gros-bouton" data-action="nouvelle">Se connecter</button>'}
      ${fullscreenButton('gros-bouton secondaire')}
    </div>
  </div>`;
}

/** Confirmer l'abandon de l'expédition en cours. */
function confirmAbandonHtml(): string {
  const saved = localSave.load();
  return `<div class="overlay"><div class="ecran" style="gap:16px">
    <h2>Abandonner l'expédition en cours ?</h2>
    <p>Elle sera perdue${saved?.heirloom ? `, ainsi que l'objet emporté du coffre (${ITEMS[saved.heirloom].name})` : ''}. Tu ne gagneras pas d'expérience pour elle.</p>
    <div class="actions">
      <button type="button" class="gros-bouton" data-action="nouvelle-confirmee">Oui, partir en nouvelle expédition</button>
      <button type="button" class="gros-bouton secondaire" data-action="fermer">Non</button>
    </div>
  </div></div>`;
}

function potionReward(run: RunState, id: string): string {
  const free = run.potions.includes(null);
  const buttons = free
    ? '<button type="button" class="bouton-objet" data-action="prendre-potion">Prendre</button>'
    : run.potions.map((p, i) => `<button type="button" class="bouton-objet" data-action="prendre-potion" data-slot="${i}">Remplacer : ${POTIONS[p!].name}</button>`).join('');
  return `<div class="butin butin-potion"><span class="butin-titre">Potion</span>${potionHtml(id)}<div class="choix-objet">${buttons}<button type="button" class="bouton-objet secondaire" data-action="laisser-potion">Laisser</button></div></div>`;
}

function spellHtml(id: string): string {
  const d = SPELLS[id];
  return `<div class="objet sort-fiche"><span class="objet-icone">${ICON[d.icon]}</span><div><b>${d.name}</b><em>Sort de barre · ${d.cost > 0 ? `${d.cost} énergie` : 'gratuit'} · ${d.once ? 'une fois par combat' : `recharge ${d.cooldown} tours`}</em><span>${d.text}</span></div></div>`;
}

function spellReward(run: RunState, id: string): string {
  const full = run.spells.length >= barCapacity(run);
  const buttons = full
    ? run.spells.map((s, i) => `<button type="button" class="bouton-objet" data-action="apprendre" data-index="${i}">Remplacer : ${SPELLS[s].name}</button>`).join('')
    : '<button type="button" class="bouton-objet" data-action="apprendre">Ajouter à ta barre</button>';
  return `<div class="butin"><span class="butin-titre">Sort de barre</span>${spellHtml(id)}<div class="choix-objet">${buttons}<button type="button" class="bouton-objet secondaire" data-action="laisser-sort">Mettre en réserve</button></div></div>`;
}

function rewardScreen(run: RunState): string {
  const cards = run.rewardChoices.map((id) => cardHtml({ uid: 0, id, upgraded: false }, { action: `data-action="recompense" data-id="${id}"` })).join('');
  const crowded = (run.pendingItem || run.pendingPotion || run.pendingSpell) && run.rewardChoices.length > 0;
  // Un objet seul (coffre) : pas de bouton « Laisser », le bouton du bas suffit.
  const itemAlone = !!run.pendingItem && !run.pendingAlts.length && !run.pendingPotion && !run.pendingSpell && !run.rewardChoices.length;
  // Les relances : un objet et des cartes ensemble (gardien) → un petit bouton par élément ; sinon un grand bouton à côté de « Passer ».
  const epic = run.bossStage === 'epic';
  const split = !epic && rerollable(run, 'objet') && rerollable(run, 'cartes');
  const big = epic ? rerollButton(run, 'epiques', 'Relancer les épiques')
    : split ? '' : rerollable(run, 'cartes') ? rerollButton(run, 'cartes', 'Relancer') : rerollButton(run, 'objet', 'Relancer');
  return `${topbar(run, run.hp)}<div class="ecran ${crowded ? 'serre' : ''}">
    <h2>${run.rewardTitle}</h2>
    ${epic && run.flameGained ? `<div class="flamme-rallumee">🔥 Une Flamme se rallume : ${run.wipesLeft}/${MAX_FLAMES}</div>` : ''}
    ${run.rewardGold > 0 ? `<div class="gain-or">${ICON.piece}<span>+${run.rewardGold} or</span></div>` : ''}
    ${run.questNote ? `<div class="note-quete"><span class="butin-titre">Objet de quête</span><p>${run.questNote}</p></div>` : ''}
    ${run.pendingSpell ? spellReward(run, run.pendingSpell) : ''}
    ${run.pendingItem || run.pendingPotion ? `<div class="butins">
      ${run.pendingItem ? `<div class="butin"><span class="butin-titre">${run.pendingAlts.length ? 'Butin · au choix' : 'Butin'}</span>${itemHtml(run.pendingItem)}${equipChoices(run, run.pendingItem, 'data-action="equiper"', run.pendingAlts.length || itemAlone ? '' : '<button type="button" class="bouton-objet secondaire" data-action="laisser">Laisser</button>')}${split ? `<div class="choix-objet">${rerollButton(run, 'objet', 'Autre objet', true)}</div>` : ''}</div>` : ''}
      ${run.pendingItem ? run.pendingAlts.map((alt, i) => `<div class="butin"><span class="butin-titre">ou</span>${itemHtml(alt)}${equipChoices(run, alt, `data-action="equiper" data-alt="${i}"`, i === run.pendingAlts.length - 1 ? '<button type="button" class="bouton-objet secondaire" data-action="laisser">Aucun</button>' : '')}</div>`).join('') : ''}
      ${run.pendingPotion ? potionReward(run, run.pendingPotion) : ''}
    </div>` : ''}
    ${run.rewardChoices.length > 0 ? `<p class="${split && rerollable(run, 'cartes') ? 'ligne-relance' : ''}"><span>Choisis une carte à ajouter à ton paquet.</span>${split ? rerollButton(run, 'cartes', 'Autres cartes', true) : ''}</p>` : ''}
    ${run.rewardChoices.length > 0 ? `<div class="choix-cartes ${crowded ? 'compact' : ''}">${cards}</div>` : ''}
    <div class="actions-recompense">
      ${big}
      ${itemAlone
        ? '<button type="button" class="gros-bouton secondaire" data-action="laisser-continuer">Laisser et continuer</button>'
        : `<button type="button" class="gros-bouton secondaire" data-action="recompense" data-id="">${run.rewardChoices.length > 0 ? 'Passer' : 'Continuer'}</button>`}
    </div>
    ${big || split ? `<p class="note-relance">Une relance par ${split ? 'élément' : 'écran'} · la suivante coûtera ${nextRerollPrice(run)} or</p>` : ''}
  </div>`;
}

/** Le bouton « ↻ Relancer » d'un écran de récompense (rien si ce n'est pas relançable ici). */
function rerollButton(run: RunState, kind: RerollKind, label: string, small = false): string {
  if (!rerollable(run, kind)) return '';
  const price = rerollPrice(run, kind);
  const ok = canReroll(run, kind);
  return `<button type="button" class="bouton-relance ${small ? 'petit' : ''}" data-action="relancer" data-kind="${kind}" ${ok ? '' : 'disabled title="Pas assez d\'or"'}>↻ ${label} · ${price} or${kind === 'epiques' ? ' <small>(double)</small>' : ''}</button>`;
}

/** Le prix de la relance suivante (le prix monte à chaque relance de l'expédition). */
function nextRerollPrice(run: RunState): number {
  return rerollPrice({ ...run, rerolls: (run.rerolls ?? 0) + 1 }, 'cartes');
}

/** Avant d'améliorer : la carte telle qu'elle est, et telle qu'elle sera. */
function upgradePreview(run: RunState, uid: number, label: string, confirm: string): string {
  const card = run.deck.find((c) => c.uid === uid);
  if (!card) return '';
  return `<div class="ecran" style="gap:18px">
    <h2>Améliorer ${CARDS[card.id].name} ?</h2>
    <div class="apercu-amelioration">
      ${cardHtml(card, { action: 'disabled' })}
      <span class="fleche-amelioration">→</span>
      ${cardHtml({ ...card, upgraded: true }, { action: 'disabled', diffFrom: splitRibbon(CARDS[card.id].text(false, runGear(run))).text })}
    </div>
    <div class="actions">
      <button type="button" class="gros-bouton" ${confirm} data-uid="${uid}">${label}</button>
      <button type="button" class="gros-bouton secondaire" data-action="annuler-amelioration">Choisir une autre carte</button>
    </div>
  </div>`;
}

/** Entre deux actes : le boss est vaincu, on entre dans l'acte suivant. */
function actScreen(run: RunState): string {
  const next = actDef(run.act + 1);
  // L'objet emporté du coffre (s'il est encore porté) : ce qu'on risque, ou ce qui revient.
  const carried = heirloomSlot(run) ? ITEMS[run.heirloom!].name : '';
  return `${topbar(run, run.hp)}<div class="ecran ecran-acte">
    <span class="butin-titre">${chapitre(run.act)} terminé</span>
    <h1>${next.name}</h1>
    <p class="texte-evenement">${next.intro}</p>
    <div class="choix-fin-chapitre">
      <button type="button" class="choix-evenement" data-action="acte-suivant"><b>⚔ Entrer dans le ${chapitre(run.act + 1).replace('Chapitre', 'chapitre')}</b><span class="soin-acte">${run.hp < run.maxHp ? `❤ Tes PV remontent au maximum : ${run.hp} → ${run.maxHp}` : `❤ Tes PV sont au maximum (${run.maxHp})`}</span><span>Plus d'expérience et un meilleur butin.</span><span><b class="risque">Risque :</b> si tu tombes pour de bon, tu perds le butin de l'expédition${carried ? `, et l'objet emporté du coffre (${carried})` : ''}.</span></button>
      <button type="button" class="choix-evenement" data-action="rentrer-guilde"><b>🏰 Rentrer à la guilde</b><span>Dépose 1 objet au coffre.${carried ? ` L'objet emporté (${carried}) y retourne.` : ''}</span><span>L'expédition s'arrête là : pas de nouveau niveau de difficulté.</span></button>
    </div>
  </div>`;
}

/** Une case de sort avec son nom dessous (barre du feu de camp et écran d'échange). */
function spellCase(id: string | null, name: string, attrs = '', extra = ''): string {
  const inner = id ? ICON[SPELLS[id].icon] : '';
  return `<span class="sort-nomme"><button type="button" class="case-equipement case-sort ${id ? '' : 'vide'} ${extra}" ${attrs} aria-label="${name}">${inner}</button><small>${name}</small></span>`;
}

/** La barre de sorts sur la scène du feu de camp, avec « ⇄ Changer » quand la réserve n'est pas vide. */
function campSpellBar(run: RunState): string {
  const cap = barCapacity(run);
  const cases = Array.from({ length: Math.max(cap, run.spells.length) }, (_, i) => run.spells[i]
    ? spellCase(run.spells[i], SPELLS[run.spells[i]].name)
    : spellCase(null, 'libre')).join('');
  const change = run.spellReserve.length > 0 ? '<button type="button" class="bouton-objet" data-action="barre-ouvrir">⇄ Changer</button>' : '';
  return `<div class="barre-feu"><span class="barre-feu-titre">Ma barre<b>${run.spells.length}/${cap}</b></span>${cases}${change}</div>`;
}

/** L'écran d'échange : on touche un sort de la barre (ou un emplacement libre), puis un sort de la réserve. */
function spellSwapScreen(run: RunState): string {
  const sw = ui.spellSwap!;
  const cap = barCapacity(run);
  const freeSlot = run.spells.length < cap ? run.spells.length : -1;
  const bar = Array.from({ length: Math.max(cap, run.spells.length) }, (_, i) => run.spells[i]
    ? spellCase(run.spells[i], SPELLS[run.spells[i]].name, `data-action="barre-slot" data-index="${i}"`, sw.slot === i ? 'choisie' : '')
    : i === freeSlot
      ? spellCase(null, 'libre', `data-action="barre-slot" data-index="${i}"`, sw.slot === i ? 'choisie' : '')
      : spellCase(null, 'libre')).join('');
  const reserve = run.spellReserve.map((id, j) => spellCase(id, SPELLS[id].name, `data-action="barre-reserve" data-index="${j}"`, sw.res === j ? 'choisie' : '')).join('');
  const outId = sw.slot !== null ? run.spells[sw.slot] : undefined;
  const inId = sw.res !== null ? run.spellReserve[sw.res] : undefined;
  const ready = sw.slot !== null && inId !== undefined;
  const label = !ready ? 'Choisis un emplacement, puis un sort de la réserve'
    : outId ? `Échanger : ${SPELLS[outId].name} ⇄ ${SPELLS[inId!].name}` : `Mettre ${SPELLS[inId!].name} sur la barre`;
  const details = [outId, inId].filter((x): x is string => !!x).map(spellHtml).join('');
  return `${topbar(run, run.hp)}<div class="ecran" style="justify-content:flex-start;padding-top:70px;gap:14px">
    <h2>Ta barre de sorts</h2>
    <p>Touche un emplacement de la barre, puis un sort de la réserve. C'est gratuit : ça ne compte pas comme ton action du feu.</p>
    <div class="echange-sorts"><span class="titre-rappel">Barre · ${run.spells.length}/${cap}</span><div class="rangee-sorts">${bar}</div></div>
    <div class="echange-sorts"><span class="titre-rappel">Réserve · ${run.spellReserve.length} sort${run.spellReserve.length > 1 ? 's' : ''}</span><div class="rangee-sorts">${reserve || '<small>Aucun sort en réserve.</small>'}</div></div>
    ${details ? `<div class="echange-details">${details}</div>` : ''}
    <button type="button" class="gros-bouton" data-action="barre-echanger" ${ready ? '' : 'disabled'}>${label}</button>
    <button type="button" class="gros-bouton secondaire" data-action="barre-fermer">Terminé</button>
  </div>`;
}

function campfireScreen(run: RunState): string {
  if (ui.spellSwap) return spellSwapScreen(run);
  if (ui.campfireUpgrade && ui.upgradeUid !== null) {
    return `${topbar(run, run.hp)}${upgradePreview(run, ui.upgradeUid, 'Améliorer cette carte', 'data-action="ameliorer"')}`;
  }
  if (ui.campfireUpgrade) {
    const cards = deckList(run.deck, (card) => cardHtml(card, {
      action: card.upgraded || CARDS[card.id].unplayable ? 'disabled' : `data-action="apercu-amelioration" data-uid="${card.uid}"`,
      disabled: card.upgraded || CARDS[card.id].unplayable,
    }));
    return `${topbar(run, run.hp)}<div class="ecran" style="justify-content:flex-start;padding-top:70px;gap:14px">
      <h2>Le maître de classe</h2>
      <p>Choisis une carte à améliorer.</p>
      <div class="liste-deck">${cards}</div>
      <button type="button" class="gros-bouton secondaire" data-action="feu-retour">Retour</button>
    </div>`;
  }
  if (ui.bindStaff && run.classId === 'druide') {
    const items = druidOfferings(run).map((k) => {
      const it = ITEMS[run.equipment[k]!];
      return `<button type="button" class="choix-feu" data-action="offrande" data-slot="${k}"><span class="case-equipement ${it.rarity}">${SLOT_ICON[it.slot]}</span><span class="texte-choix"><b>${it.name}</b><span>${it.text}</span></span></button>`;
    }).join('');
    return `${topbar(run, run.hp)}<div class="ecran" style="justify-content:flex-start;padding-top:70px;gap:14px">
      <h2>Lier par la nature</h2>
      <p>Le bâton demande un don : choisis un objet à rendre à la terre. Il disparaît, et le Bâton du Veilleur remplace ton arme.</p>
      <div class="choix-liste">${items}</div>
      <button type="button" class="gros-bouton secondaire" data-action="feu-retour">Retour</button>
    </div>`;
  }
  if (ui.bindStaff) {
    const cards = deckList(run.deck, (card) => {
      const ok = CARDS[card.id].rarity === 'rare';
      return cardHtml(card, { action: ok ? `data-action="carte-a-confirmer" data-uid="${card.uid}"` : 'disabled', disabled: !ok });
    });
    return `${topbar(run, run.hp)}<div class="ecran" style="justify-content:flex-start;padding-top:70px;gap:14px">
      <h2>Lier les fragments</h2>
      <p>Le bâton exige un sacrifice : choisis une carte rare de ton paquet. Elle disparaît, et le Bâton du Veilleur remplace ton arme.</p>
      <div class="liste-deck">${cards}</div>
      <button type="button" class="gros-bouton secondaire" data-action="feu-retour">Retour</button>
    </div>${cardConfirmWindow(run, 'Sacrifier', 'Sacrifier', 'lier-baton', 'La carte est détruite, et le Bâton du Veilleur remplace ton arme.')}`;
  }
  // Le repos efface la Blessure (les PV max reviennent) avant de soigner.
  const wound = run.woundHp ?? 0;
  const restMax = run.maxHp + wound;
  const heal = campfireHealAmount(run);
  const pct = (n: number) => `${Math.round((100 * n) / restMax)}%`;
  const woundLine = wound > 0 ? `<span class="efface-blessure">Efface ta Blessure (PV max ${run.maxHp} → ${restMax})</span>` : '';
  // Les légendaires à forger : une tuile dorée chacun (le texte de l'étape et l'objet obtenu).
  const forges = [
    canReforge(run) && { action: 'reforger', label: 'Reforger Brisemonts', item: 'brisemonts', text: 'Tu poses la Lame brisée sur les braises, et le Cœur de la montagne se met à battre. Reforger Brisemonts prend toute la nuit : pas de repos ni d\'entraînement. L\'épée remplacera ton arme actuelle.' },
    canBindStaff(run) && { action: 'lier-fragments', label: run.classId === 'druide' ? 'Lier par la nature' : 'Lier les fragments', item: run.classId === 'druide' ? 'baton_veilleur_druide' : 'baton_veilleur', text: 'Tu poses le Fragment et la Tête du bâton près du feu. Les runes s\'éveillent : le Veilleur attend un dernier sacrifice.' },
    canForgeEquinoxe(run) && { action: 'equinoxe', label: 'Rituel de l\'équinoxe', item: 'equinoxe', text: 'Tu sertis la Larme d\'Ysolde au sommet du Bâton nu. La pierre s\'illumine, puis s\'assombrit, puis s\'illumine encore.' },
    canForgeCorde(run) && { action: 'corde', label: 'Façonner l\'arc', item: 'corde_anciens', text: 'Tu tends le Tendon de drake sur le Bois ancien, près des braises. Le bois chante quand la corde vibre pour la première fois.' },
    canForgeAurore(run) && { action: 'aurore', label: 'Rallumer l\'Aurore ardente', item: 'aurore_ardente', text: 'Tu poses la lame purifiée dans les braises. Une lueur d\'aube monte de l\'acier, comme si elle n\'attendait que ce feu-là.' },
  ].filter((f): f is { action: string; label: string; item: string; text: string } => !!f);
  const forgeTiles = forges.map((f) => `<button type="button" class="choix-feu legendaire" data-action="${f.action}">
      <span class="case-equipement legendaire">${SLOT_ICON[ITEMS[f.item].slot]}</span>
      <span class="texte-choix"><b>${f.label}</b><span>${f.text}</span><span class="effet-choix"><b>${ITEMS[f.item].name} :</b> ${ITEMS[f.item].text}</span></span></button>`).join('');
  const rest = !canRest(run)
    ? `<button type="button" class="choix-feu" disabled><img class="px" src="${A('icone_repos.png')}" alt=""><span class="texte-choix"><b>Se reposer</b><span>Repos impossible (Flamme captive).</span></span></button>`
    : heal <= 0 && wound <= 0
      ? `<button type="button" class="choix-feu" disabled><img class="px" src="${A('icone_repos.png')}" alt=""><span class="texte-choix"><b>Se reposer</b><span>Tu as déjà tous tes PV.</span></span></button>`
      : `<button type="button" class="choix-feu principal" data-action="repos"><img class="px" src="${A('icone_repos.png')}" alt=""><span class="texte-choix"><b>Se reposer</b><span>+${heal} PV : ${run.hp} → ${run.hp + heal}</span>${woundLine}
          <span class="apercu-pv"><i style="width:${pct(run.hp)}"></i><u style="left:${pct(run.hp)};width:${pct(heal)}"></u></span></span></button>`;
  const hero = classInfo(run.classId);
  return `${topbar(run, run.hp)}<div class="ecran-feu">
    <div class="scene-feu">
      <img class="px heros-feu" ${spriteAttrs(hero.sprite ?? 'guerrier.png')} alt="Le ${hero.name}">
      <span class="lueur-feu"></span>
      <span class="flammes-feu" style="background-image:url(${A('feu_camp.png')})"></span>
      ${campSpellBar(run)}
    </div>
    <div class="choix-du-feu">
      <h2>Feu de camp</h2>
      ${run.rekindled
        ? `<div class="feu-ravive">🔥 Le feu est ravivé : encore ${(run.campExtra ?? 0) + 1} action${(run.campExtra ?? 0) + 1 > 1 ? 's' : ''}</div>`
        : `<p>La chaleur de la montagne se fait oublier un instant. Une seule action avant de repartir${run.wipesLeft > 0 ? '… ou deux, si tu ravives le feu' : ''}.</p>`}
      ${run.spellReserve.length > 0 ? '<p class="note-feu">Changer ta barre de sorts est gratuit : ça ne compte pas comme ton action.</p>' : ''}
      ${forgeTiles}
      ${rest}
      <button type="button" class="choix-feu" data-action="feu-ameliorer"><img class="px" src="${A('icone_enclume.png')}" alt=""><span class="texte-choix"><b>Améliorer une carte</b><span>Le maître de classe améliore une carte de ton paquet.</span></span></button>
      ${canRekindle(run) ? `<button type="button" class="choix-feu raviver" data-action="raviver"><span class="icone-raviver">🔥</span><span class="texte-choix"><b>Raviver le feu</b><span>Brûle 1 Flamme (${run.wipesLeft} → ${run.wipesLeft - 1}) : une action de plus ce soir.</span></span></button>` : ''}
    </div>
  </div>${ui.rekindleConfirm ? `<div class="fenetre-boutique"><aside class="fiche-talent fiche-boutique">
    <div class="titre-fiche">Brûler ta dernière Flamme ?</div>
    <p class="note">C'est ta dernière Flamme : si tu tombes, l'expédition est finie.</p>
    <div class="boutons-fiche"><button type="button" class="gros-bouton" data-action="raviver">Raviver le feu</button><button type="button" class="gros-bouton secondaire" data-action="raviver-annuler">Retour</button></div>
  </aside></div>` : ''}`;
}

function wipeScreen(run: RunState): string {
  // Une expédition sauvegardée sur l'ancien écran de chute (avant les Flammes, décembre 2026).
  return `${topbar(run, 0)}<div class="ecran">
    <h1>Tu es tombé !</h1>
    <p>Une Flamme peut te relever : tu retentes le combat depuis le début avec <b>${retryHp(run)} PV</b>. Il te reste ${run.wipesLeft} Flamme${run.wipesLeft > 1 ? 's' : ''}.</p>
    <div class="actions">
      <button type="button" class="gros-bouton" data-action="retenter">Te relever · 1 Flamme</button>
      <button type="button" class="gros-bouton secondaire" data-action="abandonner">Abandonner l'expédition</button>
    </div>
  </div>`;
}

function chestGrid(ids: string[], action: (i: number) => string): string {
  return `<div class="grille-equipement">${ids.map((id, i) => `<button type="button" class="article-coffre" ${action(i)}>${itemHtml(id)}</button>`).join('')}</div>`;
}

/** Le passage au coffre de la guilde, sur l'écran de victoire. */
function chestPanel(run: RunState): string {
  const profile = loadProfile();
  const back = heirloomSlot(run) ? ITEMS[run.heirloom!].name : null;
  if (run.chestDone) {
    const lines = [
      back ? `${back} est revenu au coffre.` : '',
      run.chestDeposit ? `Tu as déposé ${ITEMS[run.chestDeposit].name} dans le coffre.` : 'Tu n\'as rien déposé.',
    ].filter(Boolean).join(' ');
    return `<div class="coffre-fin"><span class="butin-titre">Coffre de la guilde · ${profile.guildChest.length}/${CHEST_SIZE}</span><p>${lines}</p></div>`;
  }
  if (ui.depositSlot) {
    const id = run.equipment[ui.depositSlot]!;
    return `<div class="coffre-fin"><span class="butin-titre">Le coffre est plein</span>
      <p>Quel objet du coffre ${ITEMS[id].name} doit-il remplacer ? L'objet remplacé est perdu.</p>
      ${chestGrid(profile.guildChest, (i) => `data-action="remplacer-coffre" data-index="${i}"`)}
      <button type="button" class="bouton-objet secondaire" data-action="annuler-depot">Retour</button>
    </div>`;
  }
  const slots = depositableSlots(run);
  return `<div class="coffre-fin"><span class="butin-titre">Coffre de la guilde · ${profile.guildChest.length}/${CHEST_SIZE}</span>
    <p>${back ? `${back} reviendra au coffre. ` : ''}${slots.length > 0 ? 'Choisis un objet à mettre à l\'abri pour tes prochaines runs.' : 'Tu n\'as aucun objet à déposer.'}</p>
    ${slots.length > 0 ? `<div class="grille-equipement">${slots.map((k) => `<button type="button" class="article-coffre" data-action="deposer" data-slot="${k}">${itemHtml(run.equipment[k])}</button>`).join('')}</div>` : ''}
    <button type="button" class="bouton-objet secondaire" data-action="deposer">${slots.length > 0 ? 'Ne rien déposer' : 'Continuer'}</button>
  </div>`;
}

/** Le bilan de la run : le score ligne par ligne, puis l'expérience et le niveau de classe. */
function summaryHtml(sum: RunSummary, classId = 'guerrier'): string {
  const rows = sum.lines.map((l) => `<div class="ligne-score"><span>${l.label}</span><b class="${l.points < 0 ? 'negatif' : ''}">${l.points > 0 ? '+' : ''}${l.points}</b></div>`).join('');
  const up = sum.levelAfter > sum.levelBefore;
  const pct = sum.needed ? Math.round((sum.into / sum.needed) * 100) : 100;
  return `<div class="bilan">
    <div class="bilan-score">${rows}<div class="ligne-score total"><span>Score</span><b>${sum.score}</b></div></div>
    <div class="bilan-xp">
      <span class="butin-titre">${classInfo(classId).name}</span>
      <b class="gain-xp">+${sum.xp} expérience${sum.catchup ? ' <em>(×2 : rattrapage)</em>' : ''}</b>
      <div class="niveau">Niveau ${sum.levelAfter} ${sum.mastery ? masteryMark(sum.mastery.rank) : ''}</div>
      ${sum.mastery ? masteryBar(sum.mastery) : `<div class="barre-xp"><div style="width:${pct}%"></div><span>${sum.needed ? `${sum.into} / ${sum.needed}` : 'Niveau maximum'}</span></div>`}
      ${sum.mastery && sum.mastery.rank > sum.mastery.before ? `<p class="niveau-gagne">Maîtrise : rang ${sum.mastery.rank} ! ${MASTERY_REWARDS[sum.mastery.rank]}.</p>` : ''}
      ${up ? `<p class="niveau-gagne">Niveau supérieur ! +${sum.levelAfter - sum.levelBefore} point${sum.levelAfter - sum.levelBefore > 1 ? 's' : ''} de talent</p>` : ''}
      ${sum.newDifficulty ? `<p class="niveau-gagne">Difficulté ${sum.newDifficulty} débloquée : ${difficultyTexts(ui.run?.expedition)[sum.newDifficulty]}</p>` : ''}
    </div>
    ${gainedHtml(sum, classId)}
  </div>`;
}

/** Écran de fin (maquette A) : les hauts faits gagnés pendant l'expédition et les records battus. */
function gainedHtml(sum: RunSummary, classId: string): string {
  const hf = (sum.hf ?? []).map((id) => HF_BY_ID[id]).filter(Boolean);
  const rec = sum.records ?? [];
  const robes = (sum.tenues ?? []).map((id) => TENUES.find((t) => t.id === id)).filter((t): t is (typeof TENUES)[number] => !!t);
  if (!hf.length && !rec.length && !robes.length) return '';
  const file = CLASS_BY_ID[classId]?.sprite ?? 'guerrier.png';
  const shown = hf.slice(0, 3);
  return `<div class="bilan-gagne">
    <span class="butin-titre">Gagné cette fois</span>
    ${shown.map((h) => `<div class="gagne-hf"><span class="icone-hf">${hfIcon(h)}</span><div><b>${h.name}</b><span>${h.text}</span></div></div>`).join('')}
    ${hf.length > 3 ? `<p class="note">+ ${hf.length - 3} autre${hf.length - 3 > 1 ? 's' : ''} : à voir dans le 📜 Carnet</p>` : ''}
    ${robes.map((t) => `<div class="gagne-hf"><span class="icone-hf tenue-icone"><img class="px" src="${A(dressedFile(file, t.id))}" alt=""></span><div><b>Tenue ${t.name}</b><span>À porter dans la garde-robe du 📜 Carnet</span></div></div>`).join('')}
    ${rec.map((r) => `<div class="gagne-record">📈 Record · <b>${esc(r)}</b></div>`).join('')}
  </div>`;
}

/** L'état d'une classe sur l'écran des classes. */
type ClassStatus = 'libre' | 'jouee' | 'debloquee' | 'a-debloquer' | 'verrouillee' | 'bientot';
const CLASS_BADGE: Record<ClassStatus, string> = { libre: '', jouee: 'Jouée', debloquee: 'Débloquée', 'a-debloquer': 'À débloquer', verrouillee: '🔒 À débloquer', bientot: 'Bientôt' };
/** La richesse du jeu d'une classe (les étoiles) : le nombre de mécaniques à apprendre, pas les chances de gagner. */
const COMPLEXITY_WORD = ['', 'simple', 'intermédiaire', 'riche'];

/** L'écran des classes : une grille de sprites, et la fiche de la classe touchée à droite.
 *  Au premier lancement, on y choisit sa classe de départ ; ensuite, on y joue ou débloque une classe. */
function classScreen(): string {
  const profile = loadProfile();
  const first = !profile.startClass;
  const current = activeClass(profile);
  const status = (id: string): ClassStatus => {
    const c = CLASS_BY_ID[id];
    if (!c.playable) return 'bientot';
    if (first) return 'libre';
    if (profile.unlockedClasses.includes(id)) return id === current ? 'jouee' : 'debloquee';
    return unlocksAvailable(profile) > 0 ? 'a-debloquer' : 'verrouillee';
  };
  const selId = ui.classSel && CLASS_BY_ID[ui.classSel] ? ui.classSel : first ? 'guerrier' : current;
  const sprite = (c: (typeof CLASSES)[number]) => (c.sprite ? `<img class="px" ${spriteAttrs(c.sprite)} alt="">` : '<span class="sprite-inconnu">?</span>');
  const cards = CLASSES.map((c) => {
    const st = status(c.id);
    const hidden = st === 'bientot' || st === 'verrouillee' || st === 'a-debloquer';
    const stars = '★'.repeat(c.difficulty) + '<i>' + '★'.repeat(3 - c.difficulty) + '</i>';
    return `<button type="button" class="carte-classe ${st} ${hidden ? 'silhouette' : ''} ${c.id === selId ? 'choisie' : ''} ${!hidden && masteryRank(profile, c.id) >= 2 ? 'cadre-maitre' : ''}" data-action="classe-voir" data-id="${c.id}" style="--couleur:${c.color}">
      ${CLASS_BADGE[st] ? `<span class="badge-classe">${CLASS_BADGE[st]}</span>` : ''}
      <span class="sprite-classe">${sprite(c)}</span><b>${c.name}</b><span class="etoiles">${stars}</span>${hidden ? '' : masteryMark(masteryRank(profile, c.id))}
    </button>`;
  }).join('');
  const c = CLASS_BY_ID[selId];
  const st = status(selId);
  const next = nextUnlockLevel(profile);
  const n = unlocksAvailable(profile);
  const [button, note] = {
    libre: [`<button type="button" class="gros-bouton" data-action="classe-depart-voir" data-id="${c.id}">Choisir le ${c.name}</button>`, 'Tu arriveras ensuite au hall de la guilde, d\'où partent les expéditions. Les autres classes se débloqueront en montant de niveau.'],
    jouee: ['<button type="button" class="gros-bouton" disabled>Classe jouée</button>', ''],
    debloquee: [`<button type="button" class="gros-bouton" data-action="classe-active" data-id="${c.id}">Jouer le ${c.name}</button>`, ''],
    'a-debloquer': [`<button type="button" class="gros-bouton" data-action="debloquer" data-id="${c.id}">Débloquer le ${c.name}</button>`, `Tu peux débloquer ${n} classe${n > 1 ? 's' : ''} : c'est toi qui choisis.`],
    verrouillee: ['<button type="button" class="gros-bouton" disabled>À débloquer</button>', next ? `Prochaine classe quand l\'une de tes classes atteint le niveau ${next}.` : ''],
    bientot: ['<button type="button" class="gros-bouton" disabled>En préparation</button>', 'Cette classe arrive dans une prochaine version.'],
  }[st];
  const sub = first
    ? 'Choisis <b>une seule</b> classe pour commencer. Les autres se débloquent en montant de niveau.'
    : next ? `Prochaine classe au niveau ${next}` : '';
  return `<div class="ecran ecran-classes">
    <div class="tete-talents">
      <h2>${first ? 'Choisis ta classe' : 'Les classes'}</h2>
      <span class="points-talent">${sub}</span>
      <button type="button" class="bouton" data-action="titre">Retour</button>
    </div>
    <div class="corps-classes">
      <div class="colonne-classes">
        <div class="grille-classes">${cards}</div>
        <p class="legende-etoiles"><span>★</span> simple · <span>★★</span> intermédiaire · <span>★★★</span> riche : le nombre de mécaniques à apprendre. Chaque classe peut gagner.</p>
      </div>
      <aside class="fiche-classe-detail ${st === 'jouee' || st === 'debloquee' ? 'avec-progression' : ''}" style="--couleur:${c.color}">
        <div class="portrait-classe ${st === 'bientot' || st === 'verrouillee' ? 'silhouette' : ''}">${sprite(c)}</div>
        <div class="nom-classe"><b>${c.name}</b><span class="etoiles">${'★'.repeat(c.difficulty)}<i>${'★'.repeat(3 - c.difficulty)}</i></span><em>Jeu ${COMPLEXITY_WORD[c.difficulty]}</em></div>
        <div class="infos-classe">
          <span class="info"><img class="px" src="${A('icone_epee.png')}" alt="">${c.role}</span>
          <span class="info"><img class="px" src="${A('icone_pouvoir.png')}" alt="">${c.resource}</span>
          <span class="info"><img class="px" src="${A('icone_sang.png')}" alt="">${c.hp} PV</span>
        </div>
        ${howToPlayHtml(c.id, A)}
        ${st === 'jouee' || st === 'debloquee' ? classProgressHtml(profile, c.id) : ''}
        <div class="bas-fiche">${note ? `<p class="note">${note}</p>` : ''}${button}</div>
      </aside>
    </div>
    ${first && ui.startConfirm && CLASS_BY_ID[ui.startConfirm] ? confirmStartClassHtml(CLASS_BY_ID[ui.startConfirm]) : ''}
  </div>`;
}

/** Premier lancement : confirmer la classe de départ (le choix est définitif) et dire comment viennent les autres. */
function confirmStartClassHtml(c: (typeof CLASSES)[number]): string {
  return `<div class="overlay"><div class="ecran confirmation-depart" style="gap:12px">
    <h2>Commencer avec le ${c.name} ?</h2>
    <p>Tu ne choisis qu'<b>une classe</b> au départ.</p>
    <p>La première fois qu'une de tes classes atteint le <b>niveau 2</b>, tu en débloques une 2<sup>e</sup> au choix ; au <b>niveau 3</b>, une 3<sup>e</sup>… jusqu'aux 9.</p>
    <div class="actions">
      <button type="button" class="gros-bouton" data-action="classe-depart" data-id="${c.id}">Choisir le ${c.name}</button>
      <button type="button" class="gros-bouton secondaire" data-action="classe-depart-annuler">Changer</button>
    </div>
  </div></div>`;
}

/** La classe jouée depuis le hall : celle choisie, si elle est débloquée, sinon la classe de départ. */
function activeClass(profile = loadProfile()): string {
  const id = profile.currentClass;
  if (id && profile.unlockedClasses.includes(id) && CLASS_BY_ID[id]?.playable) return id;
  return profile.startClass ?? 'guerrier';
}

/** La répartition de talents de la classe jouée, ramenée aux points disponibles. */
/** La progression du joueur avec une classe (fiche de l'écran des classes). */
function classProgressHtml(profile: ReturnType<typeof loadProfile>, cls: string): string {
  const lvl = classLevel(profile, cls);
  const pct = lvl.needed ? Math.round((lvl.into / lvl.needed) * 100) : 100;
  const used = pointsUsed(clampAlloc(profile.talents[cls] ?? emptyAlloc(cls), talentPointsAt(lvl.level), cls));
  const entry = profile.classes[cls];
  const unlocked = profile.difficulty?.[cls] ?? 0;
  const tag = (text: string, cls2 = '') => `<span class="type-talent ${cls2}">${text}</span>`;
  const tags = [
    tag(`Talents ${used}/${talentPointsAt(lvl.level)}`),
    unlocked > 0 ? tag(`Meilleure victoire : difficulté ${unlocked - 1}`) : tag('Pas encore de victoire'),
    entry?.wins ? tag(`${entry.wins} victoire${entry.wins > 1 ? 's' : ''}`) : '',
    entry?.legendary && ITEMS[entry.legendary] ? tag(`Légendaire forgé : ${ITEMS[entry.legendary].name}`, 'r-legendaire') : '',
  ].join('');
  return `<div class="progression-classe"><span class="titre-rappel">Ta progression</span>
    <div class="ligne-niveau"><b>Niveau ${lvl.level}</b>${lvl.needed ? `<div class="barre-xp petite"><div style="width:${pct}%"></div><span>${lvl.into} / ${lvl.needed} expérience</span></div>` : masteryBar(masteryOfXp(profile.classes[cls]?.xp ?? 0), true)}</div>
    <div class="etiquettes">${tags}</div></div>`;
}

function myAlloc(): TalentAlloc {
  const profile = loadProfile();
  const cls = activeClass(profile);
  return clampAlloc(profile.talents[cls] ?? emptyAlloc(cls), talentPointsAt(classLevel(profile, cls).level), cls);
}

/** Les trois sortes de talents : la forme de l'icône change (rond, carré, grand cadre violet). */
type TalentKind = 'passif' | 'sort' | 'epique';
const TALENT_KIND_LABEL: Record<TalentKind, string> = { passif: 'Passif', sort: 'Sort de barre', epique: 'Carte épique' };
const talentKind = (d: { card?: string; spell?: string }): TalentKind => (d.card ? 'epique' : d.spell ? 'sort' : 'passif');

/** L'écran des talents : 3 arbres de 5 paliers en icônes ; la fiche du talent touché s'affiche à droite. */
/** Une run sauvegardée qu'on peut reprendre (une victoire dont le passage au coffre n'est pas fait aussi). */
function resumable(saved: RunState): boolean {
  return saved.screen !== 'gameover' && (saved.screen !== 'victory' || !saved.chestDone);
}

/**
 * L'encart de l'écran des talents quand une expédition de cette classe est en cours :
 * la run a gardé les talents de son départ, les changements comptent à la prochaine.
 */
function talentRunNotice(cls: string): string {
  const saved = localSave.load();
  if (!saved || !resumable(saved) || (saved.classId ?? 'guerrier') !== cls) return '';
  return `<div class="encart-expedition"><b>⚔ Expédition en cours</b><p>Ton ${classInfo(cls).name} est déjà parti avec ses talents. Ce que tu changes ici comptera à la <b>prochaine</b> expédition.</p></div>`;
}

/** Les talents d'une expédition (des ids) remis en arbres, pour les afficher. */
function allocOfRun(run: RunState): TalentAlloc {
  const alloc: TalentAlloc = {};
  for (const tree of treesFor(run.classId)) {
    const picks: Choice[] = [];
    for (const options of tree.tiers) {
      const i = options.findIndex((d) => run.talents.includes(d.id));
      if (i < 0) break;
      picks.push(i === 0 ? 'A' : 'B');
    }
    alloc[tree.id] = picks;
  }
  return alloc;
}

/** L'écran des talents. Avec une expédition : l'arbre de ses talents, en lecture seule (bouton « Talents » de la barre du haut). */
function talentScreen(run?: RunState): string {
  const profile = loadProfile();
  const cls = run ? run.classId : activeClass(profile);
  const alloc = run ? allocOfRun(run) : myAlloc();
  const points = run ? pointsUsed(alloc) : talentPointsAt(classLevel(profile, cls).level);
  const left = run ? 0 : points - pointsUsed(alloc);
  const trees = treesFor(cls);
  const sel = ui.talentSel && trees.some((tr) => tr.id === ui.talentSel!.tree) ? ui.talentSel : null;
  const cols = trees.map((tree) => {
    const picks = alloc[tree.id] ?? [];
    const tiers = tree.tiers.map((options, tier) => {
      const nodes = options.map((d, i) => {
        const choice: Choice = i === 0 ? 'A' : 'B';
        const blocked = tier === picks.length && !!talentBlockReason(alloc, tree.id, cls);
        const state = run ? (picks[tier] === choice ? 'pris' : tier < picks.length ? 'ecarte' : 'ferme') : picks[tier] === choice ? 'pris' : tier < picks.length ? 'ecarte' : tier === picks.length ? (blocked ? 'bloque' : left >= tierCost(tier) ? 'dispo' : '') : 'ferme';
        const chosen = sel?.tree === tree.id && sel.tier === tier && sel.choice === choice;
        return `<button type="button" class="noeud-talent k-${talentKind(d)} ${state} ${chosen ? 'choisi' : ''}" data-action="talent-voir" data-tree="${tree.id}" data-tier="${tier}" data-choice="${choice}">
          <span class="icone-talent"><img class="px" src="${A(talentIcon(d))}" alt="">${d.card ? `<span class="cout-palier">${EPIC_TIER_COST} pts</span>` : ''}</span><span class="nom-talent">${d.name}</span></button>`;
      }).join('');
      return `<div class="palier-icones">${tier ? `<span class="lien-palier ${tier <= picks.length ? 'ouvert' : ''}"></span>` : ''}${nodes}</div>`;
    }).join('');
    const pts = treePoints(picks);
    const role = pts > SECONDARY_MAX_POINTS ? 'Principal' : pts > 0 ? 'Secondaire' : '';
    return `<section class="arbre-icones"><h3>${tree.name} <span>${pts}/${treePoints(['A', 'A', 'A', 'A', 'A'])} points</span>${role ? `<em class="role-arbre">${role}</em>` : ''}</h3>${tiers}</section>`;
  }).join('');
  if (run) {
    return `<div class="ecran ecran-talents lecture-seule">
    <div class="tete-talents">
      <h2>Talents du ${classInfo(cls).name}</h2>
      <span class="points-talent">Fixés pour cette expédition · ${points} point${points > 1 ? 's' : ''}</span>
      <button type="button" class="bouton" data-action="fermer">Retour</button>
    </div>
    <div class="corps-talents"><div class="arbres-icones">${cols}</div>${talentCard(cls, alloc, 0, sel, true)}</div>
  </div>`;
  }
  return `<div class="ecran ecran-talents">
    <div class="tete-talents">
      <h2>Talents du ${classInfo(cls).name}</h2>
      <span class="points-talent">${left > 0 ? `● ${left} point${left > 1 ? 's' : ''} à placer` : 'Tous tes points sont placés'} · ${points} au total</span>
      <button type="button" class="bouton" data-action="talents-reset" ${pointsUsed(alloc) ? '' : 'disabled'}>Tout retirer</button>
      <button type="button" class="bouton" data-action="titre">Retour</button>
    </div>
    <div class="corps-talents"><div class="arbres-icones">${cols}</div>${talentCard(cls, alloc, left, sel)}</div>
  </div>`;
}

/** Le rappel des cartes et des sorts dont parle un talent (ex. Lame aiguisée → Frappe et Frappe héroïque). */
function talentRefs(id: string): string {
  const refs = TALENT_REFS[id];
  if (!refs) return '';
  const cards = (refs.cards ?? []).map((c) => cardHtml({ uid: 0, id: c, upgraded: false })).join('');
  const spells = (refs.spells ?? []).map(spellHtml).join('');
  // Au-delà de deux cartes, on les réduit pour qu'elles tiennent dans la fiche.
  return `<div class="rappel-talent"><span class="titre-rappel">Rappel</span>${cards ? `<div class="cartes-rappel ${(refs.cards?.length ?? 0) > 2 ? 'serrees' : ''}">${cards}</div>` : ''}${spells}</div>`;
}

/** La fiche d'un talent : ce qu'il fait, et le bouton qui le prend (c'est la confirmation). */
function talentCard(cls: string, alloc: TalentAlloc, left: number, sel: { tree: TreeId; tier: number; choice: Choice } | null, readOnly = false): string {
  if (!sel && readOnly) {
    return `<aside class="fiche-talent vide">
      <b class="titre-fiche">Touche un talent</b>
      <p>pour revoir ce qu'il fait.</p>
      <div class="legende-talents">
        <span><i class="forme k-passif"></i>Passif</span><span><i class="forme k-sort"></i>Sort de barre</span><span><i class="forme k-epique"></i>Carte épique</span>
      </div>
      <p class="resume-talents">Tes talents ne changent pas pendant l'expédition. Tu pourras les modifier au hall de la guilde.</p>
    </aside>`;
  }
  if (!sel) {
    return `<aside class="fiche-talent vide">
      ${talentRunNotice(cls)}
      <b class="titre-fiche">Touche un talent</b>
      <p>pour voir ce qu'il fait, puis le prendre.</p>
      <div class="legende-talents">
        <span><i class="forme k-passif"></i>Passif</span><span><i class="forme k-sort"></i>Sort de barre</span><span><i class="forme k-epique"></i>Carte épique</span>
      </div>
      <p class="resume-talents">2 points au niveau 1, puis 1 par niveau. Un talent par palier, de haut en bas. Deux arbres au plus. Gratuit à changer entre deux expéditions.</p>
      <details class="regles-talents"><summary>Toutes les règles</summary><ul>
        <li>2 points au niveau 1, puis 1 de plus par niveau de classe (10 au niveau 9).</li>
        <li>Un palier coûte 1 point, la carte épique ${EPIC_TIER_COST} : un arbre complet en coûte ${4 + EPIC_TIER_COST}, tu ne peux en finir qu'un seul.</li>
        <li>Un seul talent par palier.</li>
        <li>Deux arbres au plus : un principal (jusqu'à ${4 + EPIC_TIER_COST} points), un secondaire à ${SECONDARY_MAX_POINTS} points au plus.</li>
        <li>Un talent dans un palier ouvre le suivant.</li>
        <li>Changer ses talents est gratuit entre deux expéditions.</li>
      </ul></details>
    </aside>`;
  }
  const tree = treesFor(cls).find((tr) => tr.id === sel.tree)!;
  const picks = alloc[tree.id] ?? [];
  const i = sel.choice === 'A' ? 0 : 1;
  const d = tree.tiers[sel.tier][i];
  const other = tree.tiers[sel.tier][1 - i];
  const kind = talentKind(d);
  const cost = tierCost(sel.tier);
  const chips = [`<span class="type-talent k-${kind}">${TALENT_KIND_LABEL[kind]}</span>`, `<span class="type-talent">${tree.name} · palier ${sel.tier + 1}</span>`, `<span class="type-talent${cost > 1 ? ' k-epique' : ''}">${cost} point${cost > 1 ? 's' : ''}</span>`];
  let body: string;
  if (d.card) {
    const c = CARDS[d.card];
    chips.push(`<span class="type-talent">${c.type} · ${c.cost} énergie${c.rageCost ? ` + ${c.rageCost === 'all' ? 'toute ta' : c.rageCost} rage` : ''}</span>`);
    body = `<p>${c.text(false)}</p><p class="ameliore">Améliorée : ${c.text(true)}</p><p class="note">Un exemplaire dans ton paquet de départ.</p>`;
  } else if (d.spell) {
    // « Ajoute ce sort à ta barre (…) : effet » : le type est déjà dans l'étiquette, on garde l'effet.
    const m = /^Ajoute ce sort à ta barre(?: \(([^)]*)\))? : (.*)$/.exec(d.text);
    const spell = SPELLS[d.spell];
    if (spell) chips.push(`<span class="type-talent">${spell.cost ? `${spell.cost} énergie` : 'Gratuit'} · recharge ${spell.cooldown} tour${spell.cooldown > 1 ? 's' : ''}</span>`);
    body = m ? `<p>${m[2][0].toUpperCase()}${m[2].slice(1)}</p>${m[1] && !/énergie/.test(m[1]) ? `<p class="note">${m[1][0].toUpperCase()}${m[1].slice(1)}.</p>` : ''}` : `<p>${d.text}</p>`;
    // Un sort que l'autre arbre donne aussi : une seule copie sur la barre, mais il se recharge 1 tour plus vite si tu prends les deux.
    const also = treesFor(cls).find((tr) => tr.id !== tree.id && tr.tiers.some((opts) => opts.some((o) => o.spell === d.spell)));
    if (also) body += `<p class="note">Ce sort existe aussi dans ${also.name} : si tu prends les deux, tu l'as une seule fois, mais il se recharge 1 tour plus vite.</p>`;
  } else {
    body = `<p>${d.text}</p>`;
  }
  const taken = picks[sel.tier] === sel.choice;
  let button = '';
  let note = '';
  if (readOnly) {
    button = '';
    note = taken ? 'Pris pour cette expédition.' : 'Pas pris pour cette expédition.';
  }
  const act = `data-action="talent" data-tree="${tree.id}" data-tier="${sel.tier}" data-choice="${sel.choice}"`;
  if (readOnly) {
    // rien à prendre ni à retirer
  } else if (taken && sel.tier === picks.length - 1) {
    button = `<button type="button" class="gros-bouton secondaire" ${act}>Retirer ce talent</button>`;
    note = `Tu récupères ${cost} point${cost > 1 ? 's' : ''}.`;
  } else if (taken) {
    button = '<button type="button" class="gros-bouton" disabled>Talent pris</button>';
    note = `Pour le retirer, retire d'abord les paliers suivants de ${tree.name}.`;
  } else if (sel.tier < picks.length) {
    button = `<button type="button" class="gros-bouton" ${act}>Prendre à la place</button>`;
    note = `Remplace <b>${other.name}</b>, sans coûter de point.`;
  } else if (sel.tier === picks.length && talentBlockReason(alloc, tree.id, cls)) {
    button = '<button type="button" class="gros-bouton" disabled>Impossible pour l\'instant</button>';
    note = talentBlockReason(alloc, tree.id, cls)!;
  } else if (sel.tier === picks.length && left >= cost) {
    button = `<button type="button" class="gros-bouton" ${act}>Prendre · ${cost} point${cost > 1 ? 's' : ''}</button>`;
    note = other ? `Un seul talent par palier : l'autre choix est <b>${other.name}</b>.` : 'La carte épique de la spécialisation : un seul arbre peut aller jusque-là.';
  } else if (sel.tier === picks.length && left > 0) {
    button = `<button type="button" class="gros-bouton" disabled>Il te faut ${cost} points</button>`;
    note = `Il t'en reste ${left}. Retire des talents ailleurs pour finir cet arbre.`;
  } else if (sel.tier === picks.length) {
    button = '<button type="button" class="gros-bouton" disabled>Plus de point à placer</button>';
    note = 'Tu gagnes 1 point par niveau de classe, jusqu\'à 10.';
  } else {
    button = '<button type="button" class="gros-bouton" disabled>Palier fermé</button>';
    note = `Prends d'abord un talent du palier ${picks.length + 1} de ${tree.name}.`;
  }
  return `<aside class="fiche-talent">
    <button type="button" class="fermer-fiche" data-action="talent-fermer" aria-label="Fermer">✕</button>
    ${readOnly ? '' : talentRunNotice(cls)}
    <div class="haut-fiche"><span class="icone-talent grande k-${kind} ${taken ? 'pris' : ''}"><img class="px" src="${A(talentIcon(d))}" alt=""></span>
      <div><b class="titre-fiche">${d.name}</b><div class="etiquettes">${chips.join('')}</div></div></div>
    <div class="texte-fiche">${body}</div>
    ${talentRefs(d.id)}
    <div class="bas-fiche">${note ? `<p class="note">${note}</p>` : ''}${button}</div>
  </aside>`;
}

function endScreen(run: RunState, victory: boolean): string {
  const back = run.retreated;
  const necro = run.expedition === 'necropole';
  const ch = chapterIndex(run.act);
  const lord = necro ? (ch >= 2 ? 'Le Recouseur' : 'Le Sonneur de glas') : ch >= 2 ? 'Vhaeryx' : 'Vulkhar';
  const finalTitle = necro ? 'Sarvok est vaincu !' : 'Yzhar est vaincu !';
  if (victory && !run.chestDone) {
    return `<div class="ecran" style="gap:14px">
      <h1>${back ? 'Retour à la guilde' : finalTitle}</h1>
      ${back ? `<p>${lord} est vaincu. Tu rentres avec ton butin : choisis l'objet à déposer au coffre.</p>` : ''}
      ${chestPanel(run)}
    </div>`;
  }
  if (back) {
    return `<div class="ecran" style="gap:14px">
      <h1>Retour à la guilde</h1>
      <p>${lord} est vaincu, et tu rentres sain et sauf. La prochaine expédition repartira du ${chapitre(1).replace('Chapitre', 'chapitre')}.</p>
      ${run.summary ? summaryHtml(run.summary, run.classId) : ''}
      ${chestPanel(run)}
      <div class="actions"><button type="button" class="gros-bouton" data-action="titre">Retour au hall de la guilde</button></div>
    </div>`;
  }
  return `<div class="ecran" style="gap:14px">
    <h1>${victory ? finalTitle : 'Fin de l\'expédition'}</h1>
    <p>${victory ? `Bravo : ${necro ? 'la Nécropole céleste s\'écrase dans les nuages. Tu as traversé les Ponts d\'os, les Salles d\'embaumement et la Cime de Sarvok' : 'tu as traversé les Profondeurs Ardentes, l\'Aire de Vhaeryx et Irem'} avec ${run.hp} PV et ${fallsOf(run)} chute${fallsOf(run) > 1 ? 's' : ''}${run.difficulty ? `, en difficulté ${run.difficulty}` : ''}.` : `${actDef(run.act).name} ${run.act === 1 || run.act === 11 || run.act === 12 ? 'ont' : 'a'} eu raison de toi. La guilde enverra un autre champion.`}</p>
    ${run.summary ? summaryHtml(run.summary, run.classId) : ''}
    ${victory ? chestPanel(run) : run.heirloom ? `<p class="mention-brise">${ITEMS[run.heirloom].name}, emporté du coffre de la guilde, est perdu.</p>` : ''}
    <div class="actions"><button type="button" class="gros-bouton" data-action="titre">Retour au hall de la guilde</button></div>
  </div>`;
}

// ---------- Comptes en ligne (src/cloud.ts) ----------

/** Un champ de mot de passe avec son œil 👁 (voir ou cacher ce qu'on tape, sans redessiner la fenêtre). */
function passwordField(label: string, name: string, autocomplete: string, disabled: boolean, extra = ''): string {
  return `<label class="champ">${label}<span class="mdp"><input name="${name}" type="password" autocomplete="${autocomplete}" autocapitalize="off" spellcheck="false" ${disabled ? 'disabled' : ''}><button type="button" class="oeil" data-action="oeil" aria-label="Voir ou cacher le mot de passe" aria-pressed="false">👁</button></span>${extra}</label>`;
}

/** Le mot de passe à noter : grand, dans un cadre en pointillés. */
function passwordToNote(password: string): string {
  return `<div class="mdp-grand">${esc(password)}</div>`;
}

/** Fenêtre de connexion (maquette B) : deux onglets, pseudo et mot de passe. À la création : confirmation, puis l'écran « Note ton mot de passe ». */
function loginHtml(): string {
  const l = ui.login ?? { tab: 'connexion', pseudo: '', error: null, busy: false };
  if (l.step === 'noted') {
    return `<div class="overlay fenetre-centree"><div class="boite-connexion">
      <h2>Note ton mot de passe</h2>
      <p class="aide-connexion">Ton compte <b>${esc(l.pseudo.trim())}</b> est prêt. Il n'existe aucun moyen de retrouver ce mot de passe : écris-le maintenant (papier, notes du téléphone).</p>
      ${passwordToNote(l.password ?? '')}
      <label class="case"><input type="checkbox" name="note" data-note><span>Je l'ai noté.</span></label>
      <button type="button" class="gros-bouton" data-action="note-ok" data-note-bouton disabled>Entrer dans la guilde</button>
    </div></div>`;
  }
  const creation = l.tab === 'creation';
  return `<div class="overlay fenetre-centree" data-action="fermer-fond"><form class="boite-connexion" data-form="connexion" novalidate>
    <div class="onglets-connexion" role="tablist">
      <button type="button" role="tab" class="${creation ? '' : 'actif'}" aria-selected="${!creation}" data-action="connexion-onglet" data-tab="connexion">Se connecter</button>
      <button type="button" role="tab" class="${creation ? 'actif' : ''}" aria-selected="${creation}" data-action="connexion-onglet" data-tab="creation">Créer un compte</button>
    </div>
    <label class="champ">Pseudo<input name="pseudo" autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="${PSEUDO_MAX}" value="${esc(l.pseudo)}" ${l.busy ? 'disabled' : ''}></label>
    ${passwordField('Mot de passe', 'mdp', creation ? 'new-password' : 'current-password', l.busy)}
    ${creation ? passwordField('Confirme ton mot de passe', 'mdp2', 'new-password', l.busy, '<span class="concordance" data-concordance></span>') : ''}
    ${creation ? `<p class="aide-connexion">Pseudo : ${PSEUDO_MIN} à ${PSEUDO_MAX} lettres ou chiffres. Mot de passe : ${PASSWORD_MIN} caractères au moins. Il ne peut pas être retrouvé : tu le noteras à l'étape suivante.</p>` : ''}
    ${l.error ? `<p class="erreur-connexion" role="alert">${esc(l.error)}</p>` : ''}
    <button type="submit" class="gros-bouton" ${l.busy ? 'disabled' : ''}>${l.busy ? 'Un instant…' : creation ? 'Créer mon compte' : 'Entrer dans la guilde'}</button>
    ${creation ? '' : '<p class="aide-connexion">Mot de passe oublié ? Écris à l\'organisateur.</p>'}
    <p class="aide-connexion">Ta progression est gardée en ligne : tu la retrouves sur n'importe quel appareil.</p>
  </form></div>`;
}

/** Fenêtre « Mon compte » (maquette M2) : le menu, puis le formulaire de changement de mot de passe. */
function compteHtml(): string {
  const c = ui.compte ?? { step: 'menu', error: null, busy: false, needCurrent: false, password: null };
  const pseudo = esc(cloud.user?.pseudo ?? '');
  if (c.step === 'done') {
    return `<div class="overlay fenetre-centree"><div class="boite-connexion">
      <h2>Mot de passe changé</h2>
      <p class="aide-connexion">C'est fait. Il n'existe aucun moyen de retrouver ce mot de passe : écris-le maintenant.</p>
      ${passwordToNote(c.password ?? '')}
      <label class="case"><input type="checkbox" name="note" data-note><span>Je l'ai noté.</span></label>
      <button type="button" class="gros-bouton" data-action="compte-fermer" data-note-bouton disabled>Fermer</button>
    </div></div>`;
  }
  if (c.step === 'form') {
    return `<div class="overlay fenetre-centree"><form class="boite-connexion" data-form="compte" novalidate>
      <h2>Changer mon mot de passe</h2>
      ${c.needCurrent ? passwordField('Mot de passe actuel', 'actuel', 'current-password', c.busy) : ''}
      ${passwordField('Nouveau mot de passe', 'mdp', 'new-password', c.busy)}
      ${passwordField('Confirme le nouveau', 'mdp2', 'new-password', c.busy, '<span class="concordance" data-concordance></span>')}
      <p class="aide-connexion">${PASSWORD_MIN} caractères au moins. Tu le noteras à l'étape suivante.</p>
      ${c.error ? `<p class="erreur-connexion" role="alert">${esc(c.error)}</p>` : ''}
      <button type="submit" class="gros-bouton" ${c.busy ? 'disabled' : ''}>${c.busy ? 'Un instant…' : 'Changer mon mot de passe'}</button>
      <button type="button" class="lien" data-action="compte-retour" ${c.busy ? 'disabled' : ''}>Retour</button>
    </form></div>`;
  }
  return `<div class="overlay fenetre-centree" data-action="fermer-fond"><div class="boite-connexion">
    <h2>Mon compte</h2>
    <p>Pseudo : <b>${pseudo}</b></p>
    <div class="sep"></div>
    <button type="button" class="gros-bouton" data-action="compte-mdp">🔑 Changer mon mot de passe</button>
    <button type="button" class="lien" data-action="deconnexion">Se déconnecter</button>
  </div></div>`;
}

/** Le panneau Organisateur (7 décembre 2026) : seulement pour le compte de l'organisateur, sur tous les sites. */
function organizerHtml(): string {
  const profile = loadProfile();
  const playable = CLASSES.filter((c) => c.playable).map((c) => c.id);
  const locked = playable.filter((id) => !profile.unlockedClasses.includes(id)).length;
  const boost = profile.xpBoost ?? 1;
  const choix = XP_BOOSTS.map((b) => `<button type="button" class="bouton ${b === boost ? 'actif' : ''}" data-action="orga-boost" data-v="${b}">×${b}</button>`).join('');
  return `<div class="overlay fenetre-centree" data-action="fermer-fond"><div class="boite-connexion panneau-orga">
    <h2>🛡 Organisateur</h2>
    <p class="aide-connexion">Visible seulement sur ton compte.</p>
    <div class="sep"></div>
    <h3>Classes</h3>
    ${locked > 0 ? `<button type="button" class="gros-bouton" data-action="orga-classes">Débloquer les ${locked} classes restantes</button>` : '<p>✔ Toutes les classes sont débloquées.</p>'}
    <h3>Bonus d'expérience</h3>
    <div class="orga-boosts">${choix}</div>
    <p class="aide-connexion">Compté à la fin de chaque expédition.</p>
    <button type="button" class="lien" data-action="fermer">Fermer</button>
  </div></div>`;
}

/** Le menu de la roue ⚙ du hall. */
function gearMenuHtml(): string {
  const items: string[] = [volumeRow()];
  if (cloud.user) {
    const n = newsUnread();
    const m = messagesUnread();
    items.push(`<button type="button" data-action="ouvrir-news"><span>📰 Quoi de neuf ?<small>${n > 0 ? `${n} nouveauté${n > 1 ? 's' : ''}` : 'Les dernières nouvelles du jeu'}</small></span>${n > 0 ? `<span class="mini-pastille">${n}</span>` : ''}</button>`);
    items.push(`<button type="button" data-action="ouvrir-messages"><span>💡 Bugs, idées, messages<small>${m > 0 ? 'Du nouveau sur tes messages' : 'Écris à l\'organisateur'}</small></span>${m > 0 ? `<span class="mini-pastille">${m}</span>` : ''}</button>`);
  }
  if (canFullscreen()) items.push(`<button type="button" data-action="plein-ecran"><span>⛶ ${document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran'}</span></button>`);
  if (isOrganizer(cloud.user?.uid)) items.push(`<button type="button" data-action="ouvrir-organisateur"><span>🛡 Organisateur<small>Classes, bonus d'expérience ×${loadProfile().xpBoost ?? 1}</small></span></button>`);
  if (cloud.user) items.push(`<button type="button" data-action="ouvrir-compte"><span>👤 Mon compte<small>${esc(cloud.user.pseudo)} · mot de passe, déconnexion</small></span></button>`);
  else items.push('<p class="menu-roue-note">Sauvegarde sur cet appareil seulement.</p>');
  return `<div class="overlay transparent" data-action="fermer-fond"><div class="menu-roue" role="menu">${items.join('')}</div></div>`;
}

const VERSION_TEXT = versionLabel(siteOf(location.pathname, location.hostname));

/** Garde le texte tapé avant de redessiner la fenêtre. */
function keepMessageText(): void {
  const t = stage.querySelector<HTMLTextAreaElement>('textarea[name="texte"]');
  if (t && ui.msg) ui.msg = { ...ui.msg, texte: t.value };
}

/** Marque les messages comme vus, en gardant la mise en avant le temps de la visite. */
function markMessagesSeenLater(): void {
  ui.msgFresh = new Set(cloud.messages.filter((m) => !m.vu).map((m) => m.id));
  markMessagesSeen();
}

/** Le total sur la roue : news pas lues et messages avec du nouveau. */
function gearCount(): number {
  return cloud.user ? newsUnread() + messagesUnread() : 0;
}

/** « Quoi de neuf ? » (maquette A, puis 10 décembre 2026) : la plus récente et les news pas lues sont ouvertes,
 * les autres repliées sur une ligne (date et première phrase). Une news qui a sa liste de modifications porte le bouton
 * « Toutes les modifications » (ou l'étiquette « 📜 détail » quand elle est repliée). */
function newsHtml(): string {
  const list = shownNews();
  const fmt = (d: string) => d.split('-').reverse().join('/');
  const isNew = (n: { id: number }) => ui.newsBefore !== undefined && n.id > ui.newsBefore;
  const open = new Set(ui.newsOpen ?? list.filter((n, k) => k === 0 || isNew(n)).map((n) => n.id));
  const linked = notesByNews(list);
  const btn = (k: number) => `<button type="button" class="btn-notes" data-action="ouvrir-notes" data-note="${k}">📜 <span>Toutes les modifications<small>Le détail de cette mise à jour</small></span><span class="fl">›</span></button>`;
  const items = list.length
    ? list.map((n) => {
      const k = linked.get(n.id);
      if (!open.has(n.id)) return `<div class="news pliee"><button type="button" class="news-ligne" data-action="news-plier" data-id="${n.id}"><span class="chev">▸</span><small>${fmt(n.date)}</small><span class="titre">${esc(n.items[0] ?? '')}</span>${k !== undefined ? '<span class="det">📜 détail</span>' : ''}</button></div>`;
      return `<div class="news ${isNew(n) ? 'nouv' : ''}"><button type="button" class="tete" data-action="news-plier" data-id="${n.id}"><span class="chev">▾</span><small>${fmt(n.date)}</small>${isNew(n) ? '<span class="tag-nouveau">Nouveau</span>' : ''}</button><ul>${n.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>${k !== undefined ? btn(k) : ''}</div>`;
    }).join('')
    : '<p class="aide-connexion">Pas encore de nouvelles. Reviens bientôt !</p>';
  // Une liste qui n'a pas encore sa news (pas encore publiée) : le bouton reste en bas.
  const orphan = NOTES.length && ![...linked.values()].includes(0) ? btn(0) : '';
  return `<div class="overlay fenetre-centree" data-action="fermer-fond"><div class="boite-connexion fenetre-large">
    <h2>📰 Quoi de neuf ?</h2>${items}${orphan}
    <button type="button" class="gros-bouton secondaire" data-action="fermer">Fermer</button>
  </div></div>`;
}

/** « Toutes les modifications » (maquette B) : les catégories à gauche, le détail à droite, avant → après.
 * S'ouvre sur la classe jouée ; toucher une catégorie la montre en grand (la liste se replie), toucher son titre
 * ramène la liste. Avec plusieurs mises à jour, un choix en haut. « Retour » ramène aux news. */
function notesHtml(): string {
  const idx = Math.min(ui.notesIdx ?? 0, NOTES.length - 1);
  const note = NOTES[idx];
  const tab = note.sections.find((x) => x.id === ui.notesTab) ?? note.sections.find((x) => x.id === (ui.run?.classId ?? activeClass())) ?? note.sections[0];
  const fmt = (d: string) => d.split('-').reverse().join('/');
  const side = (l: string[], cls: string) => {
    // Une valeur courte se barre (« 6 blocage → 8 blocage ») ; un texte long reste lisible, en gris.
    const strike = cls === 'av' && l.length === 1 && l[0].length <= 40 ? ' barre' : '';
    return `<span class="${cls}${strike}">${l.map(esc).join('<br>')}</span>`;
  };
  const wide = !!ui.notesWide;
  const menu = note.sections.map((x) => `<button type="button" class="${x.id === tab.id ? 'actif' : ''}" data-action="notes-onglet" data-tab="${x.id}"><span>${x.icon} ${esc(x.label)}</span><span class="n">${noteCount(x)}</span></button>`).join('');
  const body = tab.groups.map((g) => `${g.title ? `<div class="sous-titre">${esc(g.title)}</div>` : ''}${g.intro ? `<p class="notes-intro">${esc(g.intro)}</p>` : ''}${g.lines.map((l) => `<div class="ligne-chg"><b>${esc(l.q)}${l.sub ? `<small>${esc(l.sub)}</small>` : ''}</b><span class="chg${l.a.length > 1 || l.b.length > 1 || l.a.join('').length + l.b.join('').length > 80 ? ' col' : ''}">${side(l.a, 'av')}<span class="fleche">→</span>${side(l.b, 'ap')}</span></div>`).join('')}`).join('');
  const label = (n: typeof note) => `Mise à jour du ${fmt(n.date)} · « ${esc(n.title)} »`;
  const pick = NOTES.length > 1
    ? `<div class="choix-maj"><button type="button" data-action="notes-choix">${label(note)} ▾</button>${ui.notesPick ? `<div class="liste">${NOTES.map((n, k) => `<button type="button" class="${k === idx ? 'actif' : ''}" data-action="notes-maj" data-note="${k}">${fmt(n.date)} · « ${esc(n.title)} »${k === 0 ? '<small>la plus récente</small>' : ''}</button>`).join('')}</div>` : ''}</div>`
    : `<span class="sous">${label(note)}</span>`;
  const head = wide
    ? `<button type="button" class="notes-titre" data-action="notes-large" title="Revoir toutes les catégories"><span class="chev">◂</span>${tab.icon} ${esc(tab.label)}<small>toutes les catégories</small></button>`
    : `<h3>${tab.icon} ${esc(tab.label)}<button type="button" class="notes-agrandir" data-action="notes-large" title="Agrandir le détail">⤢ Agrandir</button></h3>`;
  return `<div class="overlay opaque notes-page">
    <div class="notes-tete"><h2>📜 Toutes les modifications</h2>${pick}<button type="button" class="gros-bouton secondaire retour" data-action="ouvrir-news">Retour</button></div>
    <div class="notes-deux${wide ? ' large' : ''}">${wide ? '' : `<div class="notes-menu" data-scroll="notes-menu">${menu}</div>`}<div class="notes-droite" data-scroll="notes-${idx}-${tab.id}">${head}${body}</div></div>
  </div>`;
}

/** Bugs, idées, messages (maquette A) : un onglet pour écrire, un pour relire ses messages et les réponses. */
function messagesHtml(): string {
  const m = ui.msg ?? { tab: 'ecrire', type: 'bug', texte: '', error: null, busy: false, sent: false };
  const unread = messagesUnread();
  const tabs = `<div class="onglets-connexion" role="tablist">
      <button type="button" role="tab" class="${m.tab === 'ecrire' ? 'actif' : ''}" data-action="msg-onglet" data-tab="ecrire">✍ Écrire</button>
      <button type="button" role="tab" class="${m.tab === 'liste' ? 'actif' : ''}" data-action="msg-onglet" data-tab="liste">📬 Mes messages${unread > 0 ? ` · ${unread}` : ''}</button>
    </div>`;
  let body: string;
  if (m.tab === 'liste') {
    body = cloud.messages.length ? cloud.messages.map((x) => `<div class="msg ${ui.msgFresh?.has(x.id) ? 'nouv' : ''}">
        <div class="msg-entete"><span>${MESSAGE_TYPES[x.type]} · ${new Date(x.dateMs).toLocaleDateString('fr-FR')}</span><span class="etat etat-${x.etat}">${MESSAGE_STATES[x.etat]}</span></div>
        <p>${esc(x.texte)}</p>${x.reponse ? `<div class="reponse"><b>Réponse :</b> ${esc(x.reponse)}</div>` : ''}
      </div>`).join('') : '<p class="aide-connexion">Tu n\'as encore rien envoyé.</p>';
  } else if (m.sent) {
    body = '<p class="envoye">Merci, c\'est envoyé ! Tu verras ici quand l\'organisateur l\'aura lu ou t\'aura répondu.</p><button type="button" class="gros-bouton secondaire" data-action="msg-nouveau">Écrire un autre message</button>';
  } else {
    const ctx = ui.run ? `l'écran en cours (${ui.run.screen}) et une copie de ta partie pour retrouver le bug` : 'l\'écran en cours (hall)';
    body = `<div class="types-message">${(Object.keys(MESSAGE_TYPES) as MessageType[]).map((t) => `<button type="button" class="${m.type === t ? 'actif' : ''}" data-action="msg-type" data-type="${t}">${MESSAGE_TYPES[t]}</button>`).join('')}</div>
      <textarea name="texte" maxlength="${MESSAGE_MAX}" placeholder="${m.type === 'bug' ? 'Que s\'est-il passé ? Qu\'est-ce que tu faisais ?' : m.type === 'idee' ? 'Ton idée pour le jeu…' : 'Ton message…'}" ${m.busy ? 'disabled' : ''}>${esc(m.texte)}</textarea>
      <div class="compteur-message"><span data-compteur>${m.texte.length}</span> / ${MESSAGE_MAX}</div>
      ${m.type === 'bug' ? `<p class="aide-connexion">Joint automatiquement : la version (${VERSION_TEXT}), ton appareil, ${ctx}.</p>` : ''}
      ${m.error ? `<p class="erreur-connexion" role="alert">${esc(m.error)}</p>` : ''}
      <button type="button" class="gros-bouton" data-action="msg-envoyer" ${m.busy ? 'disabled' : ''}>${m.busy ? 'Envoi…' : 'Envoyer'}</button>`;
  }
  return `<div class="overlay fenetre-centree" data-action="fermer-fond"><div class="boite-connexion fenetre-large">${tabs}${body}
    <button type="button" class="lien-fermer" data-action="fermer">Fermer</button></div></div>`;
}

/** Un message de l'organisateur ou du jeu (compte bloqué, progression remise à zéro). */
function noticeHtml(): string {
  return `<div class="overlay fenetre-centree"><div class="boite-connexion"><p style="white-space: pre-line">${esc(cloud.notice ?? '')}</p>
    <div class="boutons-avis">${loadProfile().hfIntro ? '<button type="button" class="gros-bouton secondaire" data-action="avis-carnet">📜 Voir le carnet</button>' : ''}<button type="button" class="gros-bouton" data-action="avis-ok">Compris</button></div></div></div>`;
}

/** Nouvelle version en ligne : seulement dans le hall (jamais en expédition), sans fenêtre ni bulle de tuto ouverte. */
function updateHtml(): string {
  if (!update.available || ui.updateLater || ui.overlay || tutoActive()) return '';
  if (!loadProfile().startClass || (cloud.enabled && (!cloud.user || !ui.entered))) return '';
  return `<div class="overlay fenetre-centree fenetre-maj"><div class="boite-connexion">
    <h2>✨ Nouvelle version</h2>
    <p>Le jeu a été mis à jour. Recharge pour profiter des dernières corrections.</p>
    <p class="petit-texte">Ta progression et ton expédition en cours sont gardées.</p>
    <button type="button" class="gros-bouton" data-action="maj-recharger">Recharger maintenant</button>
    <button type="button" class="lien" data-action="maj-plus-tard">Plus tard</button>
  </div></div>`;
}

/** Une nouvelle saison a remis la sauvegarde à zéro. */
function seasonHtml(): string {
  return `<div class="overlay fenetre-centree"><div class="boite-connexion">
    <h2>Nouvelle saison !</h2>
    <p>Le jeu a beaucoup changé depuis ta dernière visite : ta progression repart de zéro pour la saison ${cloud.newSeason ?? ''}. Merci de tester à nouveau !</p>
    <button type="button" class="gros-bouton" data-action="saison-ok">En route</button>
  </div></div>`;
}

/** Firebase a changé d'état (connexion retrouvée, synchronisation faite, déconnexion). */
function cloudChanged(): void {
  if (cloud.user && ui.overlay === 'connexion' && !ui.login?.hold && ui.login?.step !== 'noted') {
    ui.overlay = null;
    ui.login = undefined; // la prochaine fois (après une déconnexion), on rouvre sur « Se connecter »
    ui.entered = true; // il vient de se connecter depuis l'accueil : on entre directement
    // Le joueur venait de toucher « Commencer » : un nouveau compte part au choix de la classe.
    if (!loadProfile().startClass) ui.classScreen = true;
  }
  if (cloud.user && cloud.newSeason !== null) { ui.overlay = 'saison'; ui.run = null; ui.classScreen = false; }
  if (!cloud.user && cloud.enabled) ui.run = null;
  if (cloud.notice && ui.overlay !== 'saison') { ui.overlay = 'avis'; ui.login = undefined; }
  render();
}

/** Remet dans les champs de mot de passe ce qui était tapé (la fenêtre vient d'être redessinée pour afficher une erreur). */
function refillPasswords(values: Record<string, string>): void {
  for (const [name, v] of Object.entries(values)) {
    const input = stage.querySelector<HTMLInputElement>(`input[name="${name}"]`);
    if (input) input.value = v;
  }
}

/** Envoi du formulaire de connexion (bouton ou touche Entrée). */
async function submitLogin(form: HTMLFormElement): Promise<void> {
  const l = ui.login ?? { tab: 'connexion', pseudo: '', error: null, busy: false };
  const pseudo = (form.elements.namedItem('pseudo') as HTMLInputElement).value;
  const mdp = (form.elements.namedItem('mdp') as HTMLInputElement).value;
  const creation = l.tab === 'creation';
  if (creation) {
    // Pseudo, longueur et confirmation sont vérifiés avant d'appeler Firebase, sans rien effacer.
    const mdp2 = (form.elements.namedItem('mdp2') as HTMLInputElement | null)?.value ?? '';
    const bad = pseudoError(pseudo) ?? passwordError(mdp) ?? confirmError(mdp, mdp2);
    if (bad) {
      ui.login = { ...l, pseudo, error: bad, busy: false };
      render();
      refillPasswords({ mdp, mdp2 });
      return;
    }
  }
  // `hold` : à la création, la fenêtre reste ouverte même quand Firebase annonce la connexion (l'écran « Note ton mot de passe » suit).
  ui.login = { ...l, pseudo, error: null, busy: true, hold: creation };
  render();
  const error = creation ? await signUp(pseudo, mdp) : await signIn(pseudo, mdp);
  if (creation && !error) {
    ui.login = { ...ui.login, tab: 'creation', pseudo, error: null, busy: false, hold: false, step: 'noted', password: mdp };
    render();
    return;
  }
  ui.login = { ...ui.login, error, busy: false, hold: false };
  // En cas de succès (connexion), cloudChanged() ferme la fenêtre quand la sauvegarde est prête.
  if (error) render();
}

/** Envoi du formulaire « Changer mon mot de passe ». */
async function submitCompte(form: HTMLFormElement): Promise<void> {
  const c = ui.compte;
  if (!c || c.busy) return;
  const val = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | null)?.value ?? '';
  const [actuel, mdp, mdp2] = [val('actuel'), val('mdp'), val('mdp2')];
  const bad = (c.needCurrent && !actuel ? 'Entre ton mot de passe actuel.' : null) ?? passwordError(mdp) ?? confirmError(mdp, mdp2);
  if (bad) {
    ui.compte = { ...c, error: bad };
    render();
    refillPasswords({ actuel, mdp, mdp2 });
    return;
  }
  ui.compte = { ...c, error: null, busy: true };
  render();
  const r = await changePassword(mdp, c.needCurrent ? actuel : null);
  if (r.ok) {
    ui.compte = { step: 'done', error: null, busy: false, needCurrent: false, password: mdp };
    render();
    return;
  }
  ui.compte = { step: 'form', error: r.error, busy: false, needCurrent: c.needCurrent || !!r.recent, password: null };
  render();
  refillPasswords({ actuel: '', mdp, mdp2 });
}

function overlayHtml(run: RunState | null): string {
  // Refonte du Paladin (27 novembre 2026) : ses points de talent ont été rendus, on le dit une fois, hors expédition.
  if (!ui.overlay && !run && !tutoActive()) {
    const prof = loadProfile();
    if ((prof.paladinRework || prof.pretreRework || prof.demonisteRework || prof.druideRework || prof.talentRule || prof.talentBonus || prof.hfIntro) && prof.startClass && (!cloud.enabled || (cloud.user && ui.entered))) {
      cloud.notice = [
        prof.paladinRework ? 'Le Paladin a changé : ses Sceaux deviennent la Puissance sacrée, avec trois Auras et des Dépenses. Tes points de talent du Paladin t\'ont été rendus : replace tes talents.' : '',
        prof.talentRule ? 'Nouvelle règle des talents : un arbre principal (jusqu\'à 7 points) et un arbre secondaire (3 points au plus), pas de troisième. Les talents en trop t\'ont été retirés et les points rendus : replace-les.' : '',
        prof.talentBonus ? 'Nouveau : un point de talent de plus à chaque niveau (2 au niveau 1, 10 au niveau 9). Un point t\'attend pour chaque classe : place-le dans l\'écran des talents.' : '',
        prof.pretreRework ? 'Le Prêtre a changé : plus de jauge de Foi ni d\'Insanité. Trois façons de convertir : le Sacré transforme les soins en dégâts, la Discipline les dégâts en Égide, l\'Ombre les dégâts en soins. Tes points de talent du Prêtre t\'ont été rendus : replace tes talents.' : '',
        prof.druideRework ? 'Le Druide a changé : en Forme astrale, alterne les Sorts ☀ Solaires et ☾ Lunaires. Chaque changement d\'astre est une Bascule (+4 dégâts, et 2 PV soignés vers la Lune), 3 Bascules font une Éclipse (+1 énergie, 1 carte). Tes points de talent du Druide t\'ont été rendus : replace tes talents.' : '',
        prof.hfIntro ? `🏆 La guilde tient maintenant tes hauts faits : ${prof.hfIntro} déjà gagné${prof.hfIntro > 1 ? 's' : ''} ! Retrouve-les avec tes records dans le 📜 Carnet.` : '',
      ].filter(Boolean).join('\n\n');
      ui.overlay = 'avis';
    }
  }
  if (ui.overlay === 'connexion') return loginHtml();
  if (ui.overlay === 'compte') return compteHtml();
  if (ui.overlay === 'organisateur' && isOrganizer(cloud.user?.uid)) return organizerHtml();
  if (ui.overlay === 'roue') return gearMenuHtml();
  if (ui.overlay === 'saison') return seasonHtml();
  if (ui.overlay === 'news') return newsHtml();
  if (ui.overlay === 'notes') return notesHtml();
  if (ui.overlay === 'messages') return messagesHtml();
  if (ui.overlay === 'avis') return noticeHtml();
  if (ui.overlay === 'test') return devPanelHtml(run); // Outil de test
  if (ui.overlay === 'abandon') return confirmAbandonHtml();
  if (ui.overlay === 'attente') return attenteHtml();
  if (ui.overlay === 'coffre') {
    const chest = loadProfile().guildChest;
    return itemGridOverlay(`Le coffre de la guilde · ${chest.length}/${CHEST_SIZE}`,
      'Après une expédition gagnée, tu y déposes un objet. Au début d\'une expédition, tu peux en emporter un.',
      [{ title: 'Objets', entries: chest.map((id, i) => ({ key: `${i}|${id}`, id, seen: true })) }]);
  }
  if (!run) return '';
  if (ui.overlay === 'pile' && run.combat) {
    const c = run.combat;
    const kind = ui.pileKind;
    // La pioche est montrée triée : on ne dévoile pas l'ordre des cartes.
    const list = kind === 'draw' ? [...c.draw].sort((a, b) => CARDS[a.id].name.localeCompare(CARDS[b.id].name)) : kind === 'discard' ? c.discard : c.exhaust;
    const title = kind === 'draw' ? 'Pioche' : kind === 'discard' ? 'Défausse' : 'Cartes épuisées';
    return `<div class="overlay"><div class="ecran" style="justify-content:flex-start;padding-top:40px;gap:14px">
      <h2>${title} (${list.length} carte${list.length > 1 ? 's' : ''})</h2>
      ${kind === 'draw' ? '<p>Dans le désordre : l\'ordre de la pioche reste secret.</p>' : ''}
      <div class="liste-deck">${list.map((card) => cardHtml(card, { action: 'disabled' })).join('') || '<p><i>Aucune carte.</i></p>'}</div>
      <button type="button" class="gros-bouton secondaire" data-action="fermer">Fermer</button>
    </div></div>`;
  }
  if (ui.overlay === 'deck') {
    // Trier et filtrer : par type (Attaque, Compétence…) et par coût ou par nom.
    const types = [...new Set(run.deck.map((card) => CARDS[card.id].type))];
    const shown = run.deck.filter((card) => !ui.deckType || CARDS[card.id].type === ui.deckType);
    const sort = ui.deckSort ?? 'deck';
    const sorted = sort === 'deck' ? shown : [...shown].sort((a, b) => sort === 'cout'
      ? CARDS[a.id].cost - CARDS[b.id].cost || CARDS[a.id].name.localeCompare(CARDS[b.id].name, 'fr')
      : CARDS[a.id].name.localeCompare(CARDS[b.id].name, 'fr'));
    const cards = deckList(sorted, (card) => cardHtml(card, { action: 'disabled' }));
    const count = (t: string) => run.deck.filter((card) => CARDS[card.id].type === t).length;
    const filters = [`<button type="button" class="${!ui.deckType ? 'actif' : ''}" data-action="deck-type" data-type="">Toutes · ${run.deck.length}</button>`,
      ...types.map((t) => `<button type="button" class="${ui.deckType === t ? 'actif' : ''}" data-action="deck-type" data-type="${t}">${t} · ${count(t)}</button>`)].join('');
    const sorts = ([['deck', 'Ordre du paquet'], ['cout', 'Coût'], ['nom', 'Nom']] as const)
      .map(([id, label]) => `<button type="button" class="${sort === id ? 'actif' : ''}" data-action="deck-tri" data-tri="${id}">${label}</button>`).join('');
    return `<div class="overlay"><div class="ecran" style="justify-content:flex-start;padding-top:28px;gap:10px">
      <h2>Ton paquet (${run.deck.length} cartes)</h2>
      <div class="filtres-deck"><div class="choix-filtre">${filters}</div><div class="choix-filtre">${sorts}</div></div>
      <div class="liste-deck">${cards || '<p><i>Aucune carte de ce type.</i></p>'}</div>
      <button type="button" class="gros-bouton secondaire" data-action="fermer">Fermer</button>
    </div></div>`;
  }
  if (ui.overlay === 'potion' && ui.potionSlot !== null && run.potions[ui.potionSlot]) {
    const slot = ui.potionSlot;
    const id = run.potions[slot]!;
    const drinkable = canDrink(run, slot);
    const why = drinkable ? '' : run.screen === 'combat' ? '' : POTIONS[id].heal ? 'Tu as déjà tous tes PV.' : 'Cette potion se boit en combat.';
    return `<div class="overlay" data-action="fermer"><div class="ecran" style="gap:16px">
      ${potionHtml(id)}
      ${why ? `<p>${why}</p>` : ''}
      <div class="choix-objet">
        <button type="button" class="bouton-objet" ${drinkable ? `data-action="boire" data-slot="${slot}"` : 'disabled'}>Boire</button>
        <button type="button" class="bouton-objet secondaire" data-action="jeter" data-slot="${slot}">Jeter</button>
        <button type="button" class="bouton-objet secondaire" data-action="fermer">Fermer</button>
      </div>
    </div></div>`;
  }
  if (ui.overlay === 'equipement') return equipmentOverlay(run);
  if (ui.overlay === 'talents-run' && run) return `<div class="overlay opaque">${talentScreen(run)}</div>`;
  if (ui.overlay === 'menu') {
    return `<div class="overlay"><div class="ecran">
      <h2>Menu</h2>
      ${volumeRow()}
      ${isDevBuild() && etatMusique().piste ? `<p class="piste-en-cours">En cours : ${nomPiste(etatMusique().piste!)}</p>` : ''}
      <div class="actions">
        <button type="button" class="gros-bouton" data-action="fermer">Reprendre</button>
        <button type="button" class="gros-bouton secondaire" data-action="titre">Retour au hall<small>la partie est gardée</small></button>
        ${fullscreenButton('gros-bouton secondaire')}
        ${cloud.user ? '<button type="button" class="gros-bouton secondaire" data-action="ouvrir-messages">💡 Signaler un bug</button>' : ''}
        ${isDevBuild() ? '<button type="button" class="gros-bouton secondaire bouton-test" data-action="test">🛠 Outil de test</button>' : ''}
      </div>
    </div></div>`;
  }
  return '';
}

// ---------- Outil de test (version dev seulement, à retirer avant la version 1.0) ----------

/** La version de test (/dev/) ou le jeu lancé en local : jamais la version officielle. */
function isDevBuild(): boolean {
  return location.pathname.includes('/dev/') || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
}

function devPanelHtml(run: RunState | null): string {
  const profile = loadProfile();
  const playable = CLASSES.filter((c) => c.playable);
  const cls = ui.devClass ?? activeClass(profile);
  const lvl = classLevel(profile, cls).level;
  const classes = playable.map((c) => `<button type="button" class="${c.id === cls ? 'actif' : ''}" data-action="test-classe" data-id="${c.id}" style="--couleur:${c.color}">${c.name}</button>`).join('');
  const levels = Array.from({ length: MAX_LEVEL }, (_, i) => `<button type="button" class="${i + 1 === lvl ? 'actif' : ''}" data-action="test-niveau" data-niveau="${i + 1}">${i + 1}</button>`).join('');
  const inRun = run && run.screen !== 'victory' && run.screen !== 'gameover';
  const runPart = inRun ? `<div class="test-bloc">
      <span class="butin-titre">Expédition en cours · acte ${run.act}</span>
      <div class="test-boutons">
        <button type="button" class="bouton" data-action="test-or">+500 or</button>
        <button type="button" class="bouton" data-action="test-pv">PV au maximum</button>
        ${run.screen === 'combat' && run.combat?.phase === 'player' ? '<button type="button" class="bouton" data-action="test-gagner">Gagner le combat</button>' : ''}
        ${run.act < lastActOf(run) && run.screen !== 'combat' ? `<button type="button" class="bouton" data-action="test-acte">Passer à l'acte ${run.act + 1}</button>` : ''}
      </div>
      ${run.screen === 'map' ? `<span class="butin-titre">Boss d'Irem (depuis la carte, sans changer d'acte)</span>
      <div class="test-boutons">${DEV_IREM_FIGHTS.map((e, i) => `<button type="button" class="bouton" data-action="test-irem" data-index="${i}">${e.name}</button>`).join('')}</div>` : ''}
    </div>` : '';
  return `<div class="overlay"><div class="ecran panneau-test">
    <h2>🛠 Outil de test</h2>
    <p>Visible seulement sur la version de test. Il sera retiré avant la version 1.0.</p>
    <div class="test-bloc">
      <span class="butin-titre">Classe</span>
      <div class="choix-classe-hall">${classes}</div>
      <span class="butin-titre">Niveau de ${classInfo(cls).name} : ${lvl}</span>
      <div class="test-niveaux">${levels}</div>
      <div class="test-boutons">
        <button type="button" class="bouton" data-action="test-difficultes">Débloquer toutes les difficultés (${classInfo(cls).name})</button>
        <button type="button" class="bouton" data-action="test-reset-classe">Remettre ${classInfo(cls).name} à zéro</button>
      </div>
    </div>
    <div class="test-bloc">
      <span class="butin-titre">Profil</span>
      <div class="test-boutons">
        <button type="button" class="bouton" data-action="test-classes">Débloquer toutes les classes jouables</button>
        ${necropoleOpen(profile) ? '' : '<button type="button" class="bouton" data-action="test-necropole">Débloquer la Nécropole céleste</button>'}
        <button type="button" class="bouton danger" data-action="test-reset-tout">Tout remettre à zéro (profil et expédition)</button>
      </div>
    </div>
    ${runPart}
    <button type="button" class="gros-bouton secondaire" data-action="fermer">Fermer</button>
  </div></div>`;
}

/** Les actions du panneau de test. Renvoie true si l'action a été traitée. */
function devAction(action: string, el: HTMLElement): boolean {
  if (!action.startsWith('test')) return false;
  const profile = loadProfile();
  const cls = ui.devClass ?? activeClass(profile);
  const run = ui.run;
  switch (action) {
    case 'test': ui.overlay = 'test'; break;
    case 'test-classe': ui.devClass = el.dataset.id; break;
    case 'test-niveau': devSetLevel(profile, cls, Number(el.dataset.niveau)); saveProfile(profile); break;
    case 'test-difficultes': devUnlockDifficulties(profile, cls); saveProfile(profile); break;
    case 'test-reset-classe': devResetClass(profile, cls); saveProfile(profile); break;
    case 'test-classes': devUnlockClasses(profile); saveProfile(profile); break;
    case 'test-necropole': devUnlockNecropole(profile); saveProfile(profile); break;
    case 'test-reset-tout':
      if (!confirm('Tout remettre à zéro : le profil (niveaux, talents, coffre, archives) et l\'expédition en cours ?')) return true;
      saveProfile(emptyProfile());
      localSave.clear();
      ui.run = null;
      ui.overlay = null;
      ui.devClass = undefined;
      break;
    case 'test-or': if (run) devGold(run); break;
    case 'test-pv': if (run) devHeal(run); break;
    case 'test-gagner':
      if (run && devWinCombat(run)) {
        ui.overlay = null;
        void commit();
        return true;
      }
      break;
    case 'test-acte': if (run && devNextAct(run)) ui.overlay = null; break;
    case 'test-irem': if (run && devFightIrem(run, Number(el.dataset.index))) ui.overlay = null; break;
    default: return false;
  }
  if (ui.run) localSave.save(ui.run);
  render();
  return true;
}

// ---------- Boucle de rendu ----------

/** Les listes marquées `data-scroll` gardent leur position quand l'écran est redessiné (même clé = même liste). */
function saveScroll(): Map<string, number> {
  const saved = new Map<string, number>();
  stage.querySelectorAll<HTMLElement>('[data-scroll]').forEach((el) => {
    saved.set(el.dataset.scroll!, el.scrollTop);
    if (el.scrollLeft) saved.set(`${el.dataset.scroll!}:x`, el.scrollLeft);
  });
  return saved;
}

function restoreScroll(saved: Map<string, number>): void {
  stage.querySelectorAll<HTMLElement>('[data-scroll]').forEach((el) => {
    const top = saved.get(el.dataset.scroll!);
    if (top) el.scrollTop = top;
    const left = saved.get(`${el.dataset.scroll!}:x`);
    if (left) el.scrollLeft = left;
  });
}

export function render(): void {
  wornCache = null;
  legCache = null;
  const scroll = saveScroll();
  const run = ui.run;
  suivreMusique(run);
  suivreEffets(run);
  if (!run || run.screen !== 'campfire') ui.spellSwap = undefined;
  if (!run) {
    stage.dataset.acte = '1';
    const hall = !ui.archivesScreen && !ui.classScreen && !ui.talentScreen && !ui.carnetScreen;
    if (hall) refreshNews(); // au plus une lecture toutes les 10 minutes
    if (hall) void checkUpdate(render); // au plus une lecture par minute
    else ui.updateLater = false;
    if (tutoActive()?.kind === 'combat' || (!hall && tutoActive())) tutoStop();
    // La visite du hall se lance toute seule la première fois qu'on y arrive (après le choix de la classe).
    if (hall && !ui.overlay && !tutoActive()) {
      const profile = loadProfile();
      if (profile.startClass && !profile.tuto?.hall) startHallTuto();
    }
    stage.innerHTML = (ui.carnetScreen ? carnetScreen() : ui.archivesScreen ? archivesScreen() : ui.classScreen ? classScreen() : ui.talentScreen ? talentScreen() : titleScreen()) + overlayHtml(null) + (hall ? tutoHtml() : '') + (hall ? updateHtml() : '');
    restoreScroll(scroll);
    afterRender();
    syncLoginMode();
    placeTuto(stage);
    return;
  }
  ui.updateLater = false;
  stage.dataset.acte = String(run.act ?? 1);
  let html = '';
  switch (run.screen) {
    case 'act': html = actScreen(run); break;
    case 'map': html = mapScreen(run); break;
    case 'event': html = eventScreen(run); break;
    case 'companion': html = companionScreen(run); break;
    case 'blessing': html = blessingScreen(run); break;
    case 'shop': html = shopScreen(run); break;
    case 'combat': html = run.combat ? combatScreen(run, run.combat) : ''; break;
    case 'reward': html = rewardScreen(run); break;
    case 'campfire': html = campfireScreen(run); break;
    case 'wipe': html = wipeScreen(run); break;
    case 'victory': html = endScreen(run, true); break;
    case 'gameover': html = endScreen(run, false); break;
  }
  if (tutoActive() && (tutoActive()!.kind !== 'combat' || run.screen !== 'combat' || ui.overlay)) tutoStop();
  const tuto = run.screen === 'combat' && !ui.overlay ? tutoHtml() + miniHtml(loadProfile(), run.classId) : '';
  stage.innerHTML = html + overlayHtml(run) + tuto;
  if (run.screen === 'combat') fitEnemies(stage);
  animateDraws(run.screen === 'combat' ? run.combat ?? undefined : undefined);
  if (run.screen === 'combat') enemyArrows(stage);
  restoreScroll(scroll);
  verifierTenue();
  afterRender();
  syncLoginMode();
  placeTuto(stage);
}

/** `bruit` : le son de la carte ou du sort joué quand il touche. */
async function commit(before?: Promise<void>, bruit?: Son): Promise<void> {
  const run = ui.run;
  let monte = false;
  const events = run?.combat?.fx?.splice(0) ?? [];
  // On sauvegarde tout de suite : fermer le jeu pendant une animation ne perd pas l'action.
  if (run) localSave.save(run);
  if (before || events.length > 0) {
    busy = true;
    try {
      if (before) await before; // la carte jouée vole vers sa cible avant ses effets
      await playFx(events, bruit);
    } finally {
      busy = false;
    }
  }
  if (run) {
    const before = run.choix?.[run.choix.length - 1];
    afterCombatAction(run);
    // Un combat vient de finir : les hauts faits gagnés pendant l'expédition, annoncés par un bandeau.
    const last = run.choix?.[run.choix.length - 1];
    if (last && last !== before && last.t === 'combat' && !run.summary) {
      const profile = loadProfile();
      const fresh = grantDuringRun(profile, run);
      if (fresh.length > 0) {
        profile.hfNew = [...new Set([...(profile.hfNew ?? []), ...fresh])];
        saveProfile(profile);
        showHfToast(fresh);
      }
    }
    // Fin de run : score, expérience et niveau de classe (une seule fois).
    if ((run.screen === 'victory' || run.screen === 'gameover') && !run.summary) {
      const profile = loadProfile();
      run.summary = awardRun(profile, run, run.classId, isOrganizer(cloud.user?.uid) ? profile.xpBoost ?? 1 : 1);
      {
        const xp = profile.classes[run.classId]?.xp ?? 0;
        const after = masteryOfXp(xp);
        if (run.summary.levelAfter >= MAX_LEVEL) run.summary.mastery = { before: masteryOfXp(xp - run.summary.xp).rank, ...after };
      }
      monte = run.summary.levelAfter > run.summary.levelBefore;
      recordKills(profile, run.kills ?? {});
      // Le carnet et les hauts faits (lot 1 de la progression).
      const owned = new Set(Object.keys(profile.hf ?? {}));
      const robes = ownedTenues(profile, run.classId);
      const got = recordRun(profile, run, run.summary);
      // Les tenues gagnées pendant l'expédition (un seigneur vaincu avec la classe).
      const newRobes = ownedTenues(profile, run.classId).filter((t) => !robes.includes(t));
      if (newRobes.length) {
        run.summary.tenues = newRobes;
        profile.tenueNew = [...new Set([...(profile.tenueNew ?? []), ...newRobes.map((t) => `${run.classId}:${t}`)])];
      }
      run.summary.hf = got.hf;
      run.summary.records = got.records;
      const fresh = got.hf.filter((id) => !owned.has(id));
      if (fresh.length) profile.hfNew = [...new Set([...(profile.hfNew ?? []), ...fresh])];
      saveProfile(profile);
      logRun(run, run.summary); // le journal de l'expédition, pour la page admin
    }
    rememberArchives(run);
    localSave.save(run);
    rememberItems(run);
  }
  render();
  if (monte) niveauGagne(() => ui.run === run);
}

/** Cache tout de suite la carte jouée, pendant que l'animation se joue. */
/** La couleur d'une carte jouée : rouge pour une Attaque, bleu pour une Compétence, or pour un Pouvoir, celle de l'école pour un Sort. */
const SCHOOL_COLOR: Record<string, string> = { arcane: '#c07bff', feu: '#ff8a2a', givre: '#8fdcff', sacre: '#ffe48a', ombre: '#a065e0' };
function cardColor(id: string): string {
  const def = CARDS[id];
  if (def.school) return SCHOOL_COLOR[def.school] ?? '#c07bff';
  switch (def.type) {
    case 'Attaque': return '#ff5a3a';
    case 'Sort': return '#c07bff';
    case 'Pouvoir': return '#e6c36a';
    default: return '#6fb4ff';
  }
}

/** La carte jouée s'envole (lot 1 des animations de cartes) : vers sa cible, vers les ennemis si elle frappe sans cible, sinon vers le héros (au-dessus de lui pour un Pouvoir).
 *  À appeler avant `playCard` : la main n'a pas encore changé. */
function flyCard(c: CombatState, index: number, targetUid?: number): Promise<void> {
  const card = c.hand[index];
  const el = stage.querySelector<HTMLElement>(`.main [data-index="${index}"]`);
  if (!card || !el) return Promise.resolve();
  const id = seenId(card);
  const def = CARDS[id];
  const alive = c.enemies.filter((e) => !e.dead && !e.submerged && !e.untargetable);
  let dest: CardDest;
  if (targetUid !== undefined) dest = targetUid;
  else if (def.type === 'Pouvoir') dest = 'pouvoir';
  else if (cardNeedsTarget(c, id) && alive.length === 1) dest = alive[0].uid;
  else if (cardHitValue(c, index) !== null || def.type === 'Attaque') dest = alive.length === 1 ? alive[0].uid : 'zone';
  else dest = 'player';
  return cardFlight(el, dest, cardColor(id));
}

/** Les cartes déjà vues dans la main : celles qui n'y étaient pas arrivent de la pioche. */
let handSeen: Set<number> | null = null;

function animateDraws(c: CombatState | undefined): void {
  if (!c) {
    handSeen = null;
    return;
  }
  const fresh: HTMLElement[] = [];
  stage.querySelectorAll<HTMLElement>('.main .carte[data-uid]').forEach((el) => {
    if (!handSeen?.has(Number(el.dataset.uid))) fresh.push(el);
  });
  handSeen = new Set(c.hand.map((k) => k.uid));
  dealCards(fresh);
}

/** Le plus haut niveau de difficulté débloqué pour la classe jouée. */
function maxDifficulty(): number {
  const profile = loadProfile();
  // Les anciens profils montaient jusqu'à 20 : on plafonne au nouveau maximum. La Nécropole a sa propre échelle.
  return Math.min(unlockedDifficulty(profile, activeClass(profile), chosenExpedition()), MAX_DIFFICULTY);
}

/** Le niveau de difficulté choisi dans le hall (le dernier utilisé, dans la limite de ce qui est débloqué). */
function chosenDifficulty(): number {
  const profile = loadProfile();
  return Math.min((chosenExpedition() === 'necropole' ? profile.lastDifficultyNecro : profile.lastDifficulty) ?? 0, maxDifficulty());
}

/** L'expédition choisie dans le hall (la Nécropole s'ouvre après une première victoire contre Yzhar). */
function chosenExpedition(): 'profondeurs' | 'necropole' {
  const profile = loadProfile();
  return profile.expedition === 'necropole' && necropoleOpen(profile) ? 'necropole' : 'profondeurs';
}

/** Les deux onglets d'expédition du hall. */
function expeditionTabs(profile: ReturnType<typeof loadProfile>): string {
  const exp = chosenExpedition();
  const open = necropoleOpen(profile);
  const tab = (id: 'profondeurs' | 'necropole', label: string) => `<button type="button" class="onglet-exp ${exp === id ? 'actif' : ''} ${id === 'necropole' && !open ? 'verrou aide' : ''}" data-action="expedition" data-exp="${id}" ${id === 'necropole' && !open ? 'title="Vaincs Yzhar une première fois pour ouvrir la Nécropole céleste."' : ''}>${label}</button>`;
  return `<div class="onglets-exp">${tab('profondeurs', '🔥 Profondeurs Ardentes')}${tab('necropole', `${open ? '💀' : '🔒'} Nécropole céleste`)}</div>`;
}

/** Lance une expédition depuis le hall, avec l'objet du coffre choisi. */
function launchFromHall(): void {
  let heirloom: string | null = null;
  if (ui.heirloom !== null) {
    const profile = loadProfile();
    heirloom = takeHeirloom(profile, ui.heirloom);
    saveProfile(profile); // retiré du coffre tout de suite : recharger la page ne le duplique pas
    ui.heirloom = null;
  }
  startNewRun(heirloom);
}

function startNewRun(heirloom: string | null = null): void {
  ui.depositSlot = null;
  const cls = activeClass();
  const legendary = ui.leaveLegendary ? null : rackLegendary(loadProfile(), cls);
  ui.run = newRun(undefined, heirloom, talentIds(myAlloc(), cls), chosenDifficulty(), cls, legendary, chosenExpedition());
  // Le Chasseur choisit d'abord son compagnon, puis Brégan propose ses bonus.
  offerCompanion(ui.run);
  ui.blessingRemove = false;
  ui.selection = null;
  ui.overlay = null;
  ui.campfireUpgrade = false;
  commit();
}

function onCard(index: number): void {
  const c = ui.run?.combat;
  if (!c) return;
  // Une carte grisée : on dit pourquoi.
  if (!canPlayCard(c, index)) {
    jouer('refus');
    const el = stage.querySelector<HTMLElement>(`.main .carte[data-index="${index}"]`);
    if (el) explainCard(el);
    return;
  }
  const sel = ui.selection;
  if (sel?.kind === 'card' && sel.index === index) {
    ui.selection = null;
    render();
    return;
  }
  const alive = c.enemies.filter((e) => !e.dead);
  if (cardNeedsTarget(c, seenId(c.hand[index])) && alive.length > 1) {
    ui.selection = { kind: 'card', index };
    render();
    return;
  }
  const flight = flyCard(c, index);
  const bruit = sonCarte(seenId(c.hand[index]));
  playCard(c, index);
  ui.selection = null;
  void commit(flight, bruit);
}

function onSpell(index: number): void {
  const c = ui.run?.combat;
  if (!c) return;
  if (!canUseSpell(c, index)) { jouer('refus'); return; }
  const sel = ui.selection;
  const def = SPELLS[c.spells[index].id];
  const targets = c.enemies.filter((e) => !e.dead && !e.submerged && !e.untargetable).length;
  // 1er appui : on affiche le sort (lisible aussi sur téléphone). 2e appui : on le lance.
  if (sel?.kind !== 'spell' || sel.index !== index) {
    ui.selection = { kind: 'spell', index };
    render();
    return;
  }
  if (def.needsTarget && targets > 1) {
    ui.selection = null;
    render();
    return;
  }
  jouer('carte', { force: 0.8 });
  useSpell(c, index);
  ui.selection = null;
  void commit(undefined, sonSort(def.id));
}

function onTarget(uid: number): void {
  const c = ui.run?.combat;
  const sel = ui.selection;
  if (!c || !sel) return;
  let flight: Promise<void> | undefined;
  const bruit = sel.kind === 'card' ? sonCarte(seenId(c.hand[sel.index])) : sonSort(c.spells[sel.index].id);
  if (sel.kind === 'card') {
    flight = flyCard(c, sel.index, uid);
    playCard(c, sel.index, uid);
  } else {
    jouer('carte', { force: 0.8 });
    useSpell(c, sel.index, uid);
  }
  ui.selection = null;
  void commit(flight, bruit);
}

/** Les boutons du tutoriel : « ? », Suivant, Retour, Passer, Tout revoir. */
function onTuto(action: string): boolean {
  const profile = loadProfile();
  const run = ui.run;
  switch (action) {
    case 'tuto':
      ui.selection = null;
      if (run?.screen === 'combat') startCombatTuto(profile, run.classId);
      else if (!run) startHallTuto();
      break;
    case 'tuto-tout':
      if (run?.screen === 'combat') startCombatTuto(profile, run.classId, true);
      break;
    case 'tuto-suivant':
      if (tutoMove(1)) { tutoFinish(profile, true); saveProfile(profile); }
      break;
    case 'tuto-retour': tutoMove(-1); break;
    case 'tuto-passer': tutoFinish(profile, false); saveProfile(profile); break;
    default: return false;
  }
  render();
  return true;
}

/** Ces gestes ont leur propre son : pas de petit bruit de bouton en plus. */
const SANS_CLIC = new Set(['carte', 'cible', 'sort', 'fin-tour', 'boire', 'repos', 'fermer-fond', 'acheter', 'acheter-objet', 'acheter-potion', 'ameliorer', 'equiper']);

function handleClick(ev: MouseEvent): void {
  if (busy) return;
  const el = (ev.target as HTMLElement).closest<HTMLElement>('[data-action]');
  if (!el || (el as HTMLButtonElement).disabled) return;
  const run = ui.run;
  const action = el.dataset.action;
  if (action && !SANS_CLIC.has(action)) jouer('bouton');
  if (action && isDevBuild() && devAction(action, el)) return; // Outil de test
  // La mini-bulle du « ? » se ferme au premier toucher en combat.
  if (run?.screen === 'combat' && stage.querySelector('.tuto-mini')) {
    const profile = loadProfile();
    if (closeMini(profile, run.classId)) saveProfile(profile);
    stage.querySelector('.tuto-mini')?.remove();
  }
  if (action?.startsWith('tuto') && onTuto(action)) return;
  switch (action) {
    case 'connexion-onglet':
      ui.login = { tab: el.dataset.tab === 'creation' ? 'creation' : 'connexion', pseudo: (stage.querySelector<HTMLInputElement>('input[name="pseudo"]')?.value ?? ''), error: null, busy: false };
      render();
      return;
    case 'fermer-fond':
      // Toucher le fond sombre ferme la fenêtre (pas un clic dans la fenêtre elle-même).
      if (ev.target === el && !ui.login?.busy && !ui.compte?.busy) { ui.overlay = null; ui.compte = undefined; render(); }
      return;
    case 'oeil': {
      // Voir ou cacher le mot de passe de ce champ, sans redessiner (ce qui est tapé reste).
      const input = el.closest('.mdp')?.querySelector<HTMLInputElement>('input');
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      el.textContent = show ? '🙈' : '👁';
      el.setAttribute('aria-pressed', String(show));
      return;
    }
    case 'note-ok':
      // Le mot de passe est noté : on entre dans la guilde (un nouveau compte part au choix de la classe).
      ui.login = undefined;
      ui.overlay = null;
      ui.entered = true;
      if (!loadProfile().startClass) ui.classScreen = true;
      render();
      return;
    case 'ouvrir-organisateur':
      if (isOrganizer(cloud.user?.uid)) ui.overlay = 'organisateur';
      render();
      return;
    case 'orga-classes': {
      if (!isOrganizer(cloud.user?.uid)) return;
      const p = loadProfile();
      devUnlockClasses(p);
      saveProfile(p);
      render();
      return;
    }
    case 'orga-boost': {
      if (!isOrganizer(cloud.user?.uid)) return;
      const p = loadProfile();
      const v = Number(el.dataset.v);
      if (XP_BOOSTS.includes(v)) p.xpBoost = v;
      saveProfile(p);
      render();
      return;
    }
    case 'ouvrir-compte':
      ui.compte = { step: 'menu', error: null, busy: false, needCurrent: false, password: null };
      ui.overlay = 'compte';
      render();
      return;
    case 'compte-mdp':
      ui.compte = { step: 'form', error: null, busy: false, needCurrent: false, password: null };
      render();
      return;
    case 'compte-retour':
      ui.compte = { step: 'menu', error: null, busy: false, needCurrent: false, password: null };
      render();
      return;
    case 'compte-fermer':
      ui.compte = undefined;
      ui.overlay = null;
      render();
      return;
    case 'ouvrir-notes':
      ui.notesIdx = Number(el.dataset.note ?? 0);
      ui.notesTab = undefined;
      ui.notesWide = false;
      ui.notesPick = false;
      ui.overlay = 'notes';
      render();
      return;
    case 'notes-onglet':
      // Toucher une catégorie la montre en grand : la liste se replie.
      ui.notesTab = el.dataset.tab;
      ui.notesWide = true;
      ui.notesPick = false;
      render();
      return;
    case 'notes-large':
      ui.notesWide = !ui.notesWide;
      render();
      return;
    case 'notes-choix':
      ui.notesPick = !ui.notesPick;
      render();
      return;
    case 'notes-maj':
      ui.notesIdx = Number(el.dataset.note ?? 0);
      ui.notesPick = false;
      render();
      return;
    case 'news-plier': {
      // Déplier ou replier une news (la première fois, on part de l'état par défaut).
      const id = Number(el.dataset.id);
      const list = shownNews();
      const open = ui.newsOpen ?? list.filter((n, k) => k === 0 || (ui.newsBefore !== undefined && n.id > ui.newsBefore)).map((n) => n.id);
      ui.newsOpen = open.includes(id) ? open.filter((x) => x !== id) : [...open, id];
      render();
      return;
    }
    case 'ouvrir-news':
      if (ui.overlay === 'notes') { ui.overlay = 'news'; render(); return; } // Retour depuis « Toutes les modifications »
      ui.newsOpen = undefined;
      ui.newsBefore = newsLastRead();
      markNewsRead();
      ui.overlay = 'news';
      render();
      return;
    case 'ouvrir-messages':
      ui.msg = { tab: messagesUnread() > 0 ? 'liste' : 'ecrire', type: 'bug', texte: '', error: null, busy: false, sent: false };
      if (ui.msg.tab === 'liste') markMessagesSeenLater();
      ui.overlay = 'messages';
      render();
      return;
    case 'msg-onglet':
      keepMessageText();
      ui.msg = { ...ui.msg!, tab: el.dataset.tab === 'liste' ? 'liste' : 'ecrire', error: null };
      if (ui.msg.tab === 'liste') markMessagesSeenLater();
      render();
      return;
    case 'msg-type': keepMessageText(); ui.msg = { ...ui.msg!, type: el.dataset.type as MessageType }; render(); return;
    case 'msg-nouveau': ui.msg = { ...ui.msg!, texte: '', sent: false, error: null }; render(); return;
    case 'msg-envoyer': {
      keepMessageText();
      const m = ui.msg!;
      ui.msg = { ...m, busy: true, error: null };
      render();
      const screen = ui.run ? ui.run.screen : 'hall';
      void sendMessage(m.type, m.texte, screen, ui.run).then((error) => {
        ui.msg = { ...ui.msg!, busy: false, error, sent: !error, texte: error ? ui.msg!.texte : '' };
        render();
      });
      return;
    }
    case 'avis-carnet':
    case 'avis-ok': {
      cloud.notice = null;
      ui.overlay = null;
      // Refonte du Paladin : le message n'est montré qu'une fois.
      const prof = loadProfile();
      if (prof.paladinRework || prof.pretreRework || prof.demonisteRework || prof.druideRework || prof.talentRule || prof.talentBonus || prof.hfIntro) {
        delete prof.hfIntro;
        delete prof.paladinRework;
        delete prof.pretreRework;
        delete prof.demonisteRework;
        delete prof.druideRework;
        delete prof.talentRule;
        delete prof.talentBonus;
        saveProfile(prof);
      }
      // « Voir le carnet » (message des hauts faits) : on ouvre le carnet sur les hauts faits.
      if (action === 'avis-carnet') {
        ui.carnetScreen = true; ui.carnetTab = 'hf'; ui.hfSel = null;
        ui.hfFresh = prof.hfNew ?? [];
        if (prof.hfNew?.length) { prof.hfNew = []; saveProfile(prof); }
      }
      render();
      return;
    }
    case 'maj-recharger':
      location.reload();
      return;
    case 'maj-plus-tard':
      ui.updateLater = true;
      render();
      return;
    case 'saison-ok':
      cloud.newSeason = null;
      ui.overlay = null;
      ui.entered = true;
      ui.classScreen = !loadProfile().startClass;
      render();
      return;
    case 'roue': ui.overlay = ui.overlay === 'roue' ? null : 'roue'; render(); return;
    case 'entrer':
      // Connecté : on passe l'accueil (au choix de la classe la première fois).
      ui.entered = true;
      ui.overlay = null;
      if (!loadProfile().startClass) ui.classScreen = true;
      render();
      return;
    case 'deconnexion':
      ui.overlay = null;
      ui.run = null;
      ui.entered = false;
      void signOut().then(render);
      return;
    case 'nouvelle': {
      if (cloud.enabled && !cloud.user) { ui.overlay = 'connexion'; ui.login ??= { tab: 'connexion', pseudo: '', error: null, busy: false }; render(); return; }
      if (!loadProfile().startClass) { ui.run = null; ui.overlay = null; ui.classScreen = true; render(); return; }
      const saved = localSave.load();
      const inProgress = saved && saved.screen !== 'gameover' && (saved.screen !== 'victory' || !saved.chestDone);
      // Depuis une run (menu) ou avec une run en cours : on revient au hall, ou on confirme l'abandon.
      if (ui.run && inProgress) { ui.run = null; ui.overlay = null; render(); return; }
      if (inProgress) { ui.run = null; ui.overlay = 'abandon'; render(); return; }
      launchFromHall();
      return;
    }
    case 'nouvelle-confirmee': {
      // L'expédition abandonnée laisse quand même son journal (cause « Abandon »).
      const old = localSave.load();
      if (old) logRun(old, undefined, true);
      ui.overlay = null;
      launchFromHall();
      return;
    }
    case 'difficulte': {
      const profile = loadProfile();
      const next = Math.max(0, Math.min(maxDifficulty(), chosenDifficulty() + Number(el.dataset.delta)));
      if (chosenExpedition() === 'necropole') profile.lastDifficultyNecro = next;
      else profile.lastDifficulty = next;
      saveProfile(profile);
      render();
      return;
    }
    case 'expedition': {
      const profile = loadProfile();
      // Verrouillée : sa bulle (appui long, survol) dit comment l'ouvrir.
      if (el.dataset.exp === 'necropole' && !necropoleOpen(profile)) return;
      profile.expedition = el.dataset.exp === 'necropole' ? 'necropole' : 'profondeurs';
      saveProfile(profile);
      render();
      return;
    }
    case 'voir-attente': ui.overlay = 'attente'; render(); return;
    case 'heritage': {
      const i = Number(el.dataset.index);
      ui.heirloom = ui.heirloom === i ? null : i;
      render();
      return;
    }
    case 'ratelier': ui.leaveLegendary = !ui.leaveLegendary; render(); return;
    case 'voir-coffre': ui.overlay = 'coffre'; ui.itemSel = null; render(); return;
    case 'objet-voir': ui.itemSel = el.dataset.id ?? null; render(); return;
    case 'continuer':
      ui.run = localSave.load();
      ui.overlay = null;
      // Une victoire ou un wipe sauvegardé pendant l'animation : commit() termine le combat et fait le bilan.
      void commit();
      return;
    case 'titre': ui.run = null; ui.overlay = null; ui.talentScreen = false; ui.classScreen = false; ui.archivesScreen = false; ui.carnetScreen = false; render(); return;
    case 'carnet': {
      ui.run = null; ui.overlay = null; ui.carnetScreen = true; ui.carnetTab ??= 'carnet'; ui.hfSel = null;
      const prof = loadProfile();
      ui.hfFresh = prof.hfNew ?? [];
      if (prof.hfNew?.length) { prof.hfNew = []; saveProfile(prof); }
      render(); return;
    }
    case 'carnet-onglet': ui.carnetTab = el.dataset.tab === 'hf' || el.dataset.tab === 'robe' ? el.dataset.tab : 'carnet'; ui.hfSel = null; render(); return;
    case 'robe-classe': ui.robeClass = el.dataset.id ?? null; render(); return;
    case 'tenue-porter': {
      const prof = loadProfile();
      const cls = el.dataset.cls ?? '';
      const t = el.dataset.id ?? 'origine';
      if (ownedTenues(prof, cls).includes(t)) { (prof.tenue ??= {})[cls] = t; saveProfile(prof); }
      render(); return;
    }
    case 'leg-montrer': {
      const prof = loadProfile();
      const cls = el.dataset.cls ?? '';
      const hidden = new Set(prof.legHidden ?? []);
      if (hidden.has(cls)) hidden.delete(cls); else hidden.add(cls);
      prof.legHidden = [...hidden];
      saveProfile(prof);
      render(); return;
    }
    case 'carnet-classe': ui.carnetClass = el.dataset.id || null; render(); return;
    case 'hf-voir': ui.hfSel = el.dataset.id ?? null; render(); return;
    case 'archives': ui.run = null; ui.overlay = null; ui.archivesScreen = true; ui.archiveSel = null; render(); return;
    case 'archives-onglet': ui.archiveTab = el.dataset.tab as UiState['archiveTab']; ui.archiveSel = null; render(); return;
    case 'archives-voir': ui.archiveSel = el.dataset.id ?? null; render(); return;
    case 'classes': ui.run = null; ui.overlay = null; ui.classScreen = true; ui.classSel = null; render(); return;
    case 'classe-voir': ui.classSel = el.dataset.id!; render(); return;
    case 'classe-depart-voir': ui.startConfirm = el.dataset.id!; render(); return;
    case 'classe-depart-annuler': ui.startConfirm = null; render(); return;
    case 'classe-depart': {
      ui.startConfirm = null;
      ui.entered = true;
      const profile = loadProfile();
      if (chooseStartClass(profile, el.dataset.id!)) saveProfile(profile);
      // Premier lancement : la classe choisie, on arrive au hall de la guilde (l'expédition se lance de là).
      ui.classScreen = false;
      ui.run = null;
      render();
      return;
    }
    case 'classe-active': {
      const profile = loadProfile();
      if (profile.unlockedClasses.includes(el.dataset.id!)) {
        profile.currentClass = el.dataset.id!;
        saveProfile(profile);
      }
      ui.classScreen = false;
      render();
      return;
    }
    case 'debloquer': {
      const profile = loadProfile();
      if (unlockClass(profile, el.dataset.id!)) {
        profile.currentClass = el.dataset.id!;
        saveProfile(profile);
      }
      render();
      return;
    }
    case 'talents': ui.run = null; ui.overlay = null; ui.talentScreen = true; ui.talentSel = null; render(); return;
    case 'talent-voir': ui.talentSel = { tree: el.dataset.tree as TreeId, tier: Number(el.dataset.tier), choice: el.dataset.choice as Choice }; render(); return;
    case 'talent-fermer': ui.talentSel = null; render(); return;
    case 'talent': {
      const profile = loadProfile();
      const cls = activeClass(profile);
      const alloc = myAlloc();
      if (toggleTalent(alloc, el.dataset.tree as TreeId, Number(el.dataset.tier), el.dataset.choice as Choice, talentPointsAt(classLevel(profile, cls).level), cls)) {
        profile.talents[cls] = alloc;
        saveProfile(profile);
      }
      render();
      return;
    }
    case 'talents-reset': {
      if (!confirm('Retirer tous tes talents ? Tu récupères tous tes points.')) return;
      const profile = loadProfile();
      const cls = activeClass(profile);
      profile.talents[cls] = emptyAlloc(cls);
      saveProfile(profile);
      render();
      return;
    }
    case 'deck': ui.overlay = 'deck'; render(); return;
    case 'deck-type': ui.deckType = el.dataset.type || null; render(); return;
    case 'deck-tri': ui.deckSort = el.dataset.tri as UiState['deckSort']; render(); return;
    case 'menu': ui.overlay = 'menu'; render(); return;
    case 'son': basculerSon(); render(); return;
    case 'talents-run': ui.overlay = 'talents-run'; ui.talentSel = null; render(); return;
    case 'fermer': ui.overlay = null; render(); return;
    case 'equipement': ui.overlay = 'equipement'; ui.equipSel = null; render(); return;
    case 'equip-voir': ui.equipSel = el.dataset.id ?? null; render(); return;
    case 'pile': ui.overlay = 'pile'; ui.pileKind = el.dataset.pile as 'draw' | 'discard' | 'exhaust'; render(); return;
    case 'potion': ui.overlay = 'potion'; ui.potionSlot = Number(el.dataset.slot); render(); return;
    case 'plein-ecran': if (ui.overlay === 'roue') ui.overlay = null; void toggleFullscreen(); return;
  }
  if (!run) return;
  switch (action) {
    case 'carte': onCard(Number(el.dataset.index)); break;
    case 'sort': onSpell(Number(el.dataset.index)); break;
    case 'cible': onTarget(Number(el.dataset.uid)); break;
    case 'familier':
      if (run.combat && choosePet(run.combat, el.dataset.pet as 'diablotin' | 'rodeur')) commit();
      break;
    case 'forme':
      if (run.combat) changeForm(run.combat, el.dataset.form as FormId);
      ui.selection = null;
      commit();
      break;
    case 'aura':
      if (run.combat) changeAura(run.combat, el.dataset.aura as AuraId);
      ui.selection = null;
      commit();
      break;
    case 'posture':
      if (run.combat) changePosture(run.combat, el.dataset.posture as Posture);
      ui.selection = null;
      commit();
      break;
    case 'fin-tour': {
      jouer('fin_tour');
      // La main part à la défausse avant le tour des ennemis.
      const flight = discardCards([...stage.querySelectorAll<HTMLElement>('.main .carte')]);
      if (run.combat) endTurn(run.combat);
      handSeen = new Set();
      ui.selection = null;
      void commit(flight);
      break;
    }
    case 'recompense': chooseReward(run, el.dataset.id || null); commit(); break;
    case 'noeud': chooseNode(run, Number(el.dataset.id)); render(); commit(); break; // le combat s'affiche avant ses animations (embuscade, rune)
    case 'choix': resolveEvent(run, Number(el.dataset.index)); render(); commit(); break;
    case 'evenement-fin': leaveEvent(run); commit(); break;
    case 'benediction':
      if (el.dataset.id === 'allegement') { ui.blessingRemove = true; render(); break; }
      chooseBlessing(run, el.dataset.id!); commit(); break;
    case 'carte-a-confirmer': ui.cardConfirm = Number(el.dataset.uid); render(); break;
    case 'annuler-confirmation': ui.cardConfirm = null; render(); break;
    case 'benediction-carte': chooseBlessing(run, 'allegement', Number(el.dataset.uid)); ui.blessingRemove = false; ui.cardConfirm = null; commit(); break;
    case 'benediction-retour': ui.blessingRemove = false; ui.cardConfirm = null; render(); break;
    case 'reforger': campfireReforge(run); commit(); break;
    case 'lier-fragments':
      if (run.classId === 'demoniste') { campfireBindStaff(run); commit(); } else { ui.bindStaff = true; render(); }
      break;
    case 'lier-baton': ui.bindStaff = false; ui.cardConfirm = null; campfireBindStaff(run, Number(el.dataset.uid)); commit(); break;
    case 'acte-suivant': startNextAct(run); commit(); break;
    case 'rentrer-guilde': returnToGuild(run); commit(); break;
    case 'equinoxe': campfireEquinoxe(run); commit(); break;
    case 'aurore': campfireAurore(run); commit(); break;
    case 'corde': campfireCorde(run); commit(); break;
    case 'offrande': ui.bindStaff = false; campfireBindStaffDruid(run, el.dataset.slot as SlotKey); commit(); break;
    case 'compagnon': ui.companion = el.dataset.id as CompanionId; render(); break;
    case 'compagnon-partir': {
      const id = ui.companion ?? loadProfile().lastCompanion ?? 'loup';
      const profile = loadProfile();
      profile.lastCompanion = id;
      saveProfile(profile);
      ui.companion = null;
      chooseCompanion(run, id);
      commit();
      break;
    }
    case 'carte-boutique': ui.shopCard = Number(el.dataset.index); render(); break;
    case 'annuler-carte': ui.shopCard = null; render(); break;
    case 'acheter': buyCard(run, Number(el.dataset.index)); ui.shopCard = null; commit(); break;
    case 'service': ui.shopMode = el.dataset.service as 'remove' | 'upgrade'; render(); break;
    case 'service-carte':
      if (ui.shopMode === 'remove') buyRemoval(run, Number(el.dataset.uid));
      else if (ui.shopMode === 'upgrade') buyUpgrade(run, Number(el.dataset.uid));
      ui.shopMode = null;
      ui.upgradeUid = null;
      ui.cardConfirm = null;
      commit();
      break;
    case 'apercu-amelioration': ui.upgradeUid = Number(el.dataset.uid); render(); break;
    case 'annuler-amelioration': ui.upgradeUid = null; render(); break;
    case 'boutique-retour': ui.shopMode = null; ui.upgradeUid = null; ui.cardConfirm = null; render(); break;
    case 'partir': ui.shopMode = null; ui.shopItem = null; ui.shopPotion = null; ui.shopCard = null; leaveShop(run); commit(); break;
    case 'equiper': equipPending(run, el.dataset.slot as SlotKey, el.dataset.alt === undefined ? undefined : Number(el.dataset.alt)); commit(); break;
    case 'laisser': leavePending(run); commit(); break;
    case 'laisser-continuer': leavePending(run); chooseReward(run, null); commit(); break;
    case 'boire': jouer('potion'); drinkPotion(run, Number(el.dataset.slot)); ui.overlay = null; ui.selection = null; commit(); break;
    case 'jeter': discardPotion(run, Number(el.dataset.slot)); ui.overlay = null; commit(); break;
    case 'prendre-potion': takePotion(run, el.dataset.slot === undefined ? undefined : Number(el.dataset.slot)); commit(); break;
    case 'laisser-potion': run.pendingPotion = null; commit(); break;
    case 'apprendre': learnSpell(run, el.dataset.index === undefined ? undefined : Number(el.dataset.index)); commit(); break;
    case 'laisser-sort': leaveSpell(run); commit(); break;
    case 'potion-boutique': ui.shopPotion = Number(el.dataset.index); render(); break;
    case 'annuler-potion': ui.shopPotion = null; render(); break;
    case 'acheter-potion': buyPotion(run, Number(el.dataset.index)); ui.shopPotion = null; commit(); break;
    case 'objet-boutique': ui.shopItem = Number(el.dataset.index); render(); break;
    case 'annuler-objet': ui.shopItem = null; render(); break;
    case 'acheter-objet': buyItem(run, Number(el.dataset.index), el.dataset.slot as SlotKey); ui.shopItem = null; commit(); break;
    case 'deposer': {
      const slot = (el.dataset.slot as SlotKey | undefined) ?? null;
      const profile = loadProfile();
      if (slot && chestRoomAfterReturn(profile, run) <= 0) { ui.depositSlot = slot; render(); break; }
      if (settleChest(profile, run, slot)) saveProfile(profile);
      commit();
      break;
    }
    case 'remplacer-coffre': {
      const profile = loadProfile();
      if (settleChest(profile, run, ui.depositSlot, Number(el.dataset.index))) saveProfile(profile);
      ui.depositSlot = null;
      commit();
      break;
    }
    case 'annuler-depot': ui.depositSlot = null; render(); break;
    case 'reparer': repairItem(run, el.dataset.slot as SlotKey); commit(); break;
    case 'repos': jouer('repos'); campfireRest(run); commit(); break;
    case 'barre-ouvrir': ui.spellSwap = { slot: null, res: null }; render(); break;
    case 'barre-fermer': ui.spellSwap = undefined; render(); break;
    case 'barre-slot': if (ui.spellSwap) { ui.spellSwap.slot = Number(el.dataset.index); render(); } break;
    case 'barre-reserve': if (ui.spellSwap) { ui.spellSwap.res = Number(el.dataset.index); render(); } break;
    case 'barre-echanger':
      if (ui.spellSwap && ui.spellSwap.slot !== null && ui.spellSwap.res !== null && campfireSwapSpell(run, ui.spellSwap.slot, ui.spellSwap.res)) {
        ui.spellSwap = { slot: null, res: null };
        commit();
      }
      break;
    case 'feu-ameliorer': ui.campfireUpgrade = true; render(); break;
    case 'feu-retour': ui.campfireUpgrade = false; ui.upgradeUid = null; ui.bindStaff = false; ui.cardConfirm = null; render(); break;
    case 'ameliorer': campfireUpgrade(run, Number(el.dataset.uid)); ui.campfireUpgrade = false; ui.upgradeUid = null; commit(); break;
    case 'retenter': retryAfterWipe(run); render(); commit(); break;
    case 'relancer': rerollReward(run, el.dataset.kind as RerollKind); commit(); break;
    case 'raviver': if (run.wipesLeft === 1 && !ui.rekindleConfirm) { ui.rekindleConfirm = true; render(); } else { ui.rekindleConfirm = false; jouer('flamme'); rekindleFire(run); commit(); } break;
    case 'raviver-annuler': ui.rekindleConfirm = false; render(); break;
    case 'se-relever': if (run.combat) run.combat.riseNotice = null; commit(); break;
    case 'abandonner': abandonRun(run); commit(); break;
  }
}

/**
 * La fenêtre de connexion s'affiche à la taille réelle de l'écran, en paysage comme en portrait
 * (sur téléphone, le jeu réduit à 1280 × 720 la rendait minuscule une fois le clavier ouvert).
 */
function syncLoginMode(): void {
  // Pas encore connecté : l'écran « Tourne ton téléphone » propose aussi de se connecter en portrait.
  document.body.classList.toggle('connexion-proposee', cloud.enabled && cloud.ready && !cloud.user && !ui.run);
  // Connecté : l'écran « Tourne ton téléphone » propose les messages (et le signalement d'un bug en expédition) et les news.
  document.body.classList.toggle('menu-propose', !!cloud.user);
  const rotMsg = document.getElementById('rotate-messages');
  if (rotMsg) rotMsg.textContent = ui.run ? '💡 Signaler un bug' : '💡 Bugs, idées, messages';
  // Les fenêtres de texte (connexion, messages, news, compte) et la roue ⚙ s'affichent à la taille réelle de l'écran.
  const on = !!stage.querySelector('.boite-connexion, .menu-roue');
  if (document.body.classList.contains('connexion-libre') === on) return;
  document.body.classList.toggle('connexion-libre', on);
  fit();
}

function fit(): void {
  const w = window.visualViewport?.width ?? document.documentElement.clientWidth;
  const h = window.visualViewport?.height ?? document.documentElement.clientHeight;
  if (document.body.classList.contains('connexion-libre')) {
    stage.style.transform = `translate(${window.visualViewport?.offsetLeft ?? 0}px, ${window.visualViewport?.offsetTop ?? 0}px)`;
    stage.style.width = `${w}px`;
    stage.style.height = `${h}px`;
    return;
  }
  stage.style.width = '';
  stage.style.height = '';
  // La zone de jeu fait 1280 × 720 ; on l'agrandit ou la réduit pour qu'elle tienne dans l'écran.
  const scale = Math.min(w / 1280, h / 720);
  const x = (w - 1280 * scale) / 2;
  const y = (h - 720 * scale) / 2;
  stage.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
}

const PRELOAD = [
  'guerrier.png', 'mage.png', 'demoniste.png', 'pretre.png', 'voleur.png', 'paladin.png', 'vendeur_gobelin.png', 'bregan.png',
  'feu_camp.png', 'icone_repos.png', 'icone_enclume.png', 'accueil_fond.png', 'accueil_necropole.png', 'hall_fond.png',
  ...DECOR_FILES,
  ...Object.keys(ANIMES).map((file) => `anim_${file}`),
  ...[...Object.keys(ENEMIES), 'vhaeryx_dragon', 'yzhar_corps'].map((id) => `anim_ennemi_${id}.png`),
  ...['diablotin', 'rodeur', 'succube', 'molosse', 'seigneur', 'loup', 'ours', 'raptor'].map((id) => `familier_${id}.png`),
  'chasseur.png', 'chaman.png',
  ...Object.keys(CARDS).map((id) => `carte_${id}.png`),
  ...Object.keys(ENEMIES).map((id) => `ennemi_${id}.png`), 'ennemi_vhaeryx_dragon.png', 'ennemi_yzhar_corps.png',
  ...Object.values(RARITY_FRAME).flatMap((r) => [`cadre_${r}.png`, `cadre_${r}_rage.png`]),
];

export function mount(root: HTMLElement): void {
  for (const file of PRELOAD) new Image().src = A(file);
  stage = root;
  initFx(root);
  initMusique();
  initEffets();
  initSon();
  if (isDevBuild()) Object.assign(window, { __musique: etatMusique, __effets: etatEffets }); // lus par les tests du navigateur
  initAides(root, () => ui.run?.combat, () => (ui.selection?.kind === 'card' ? ui.selection.index : null));
  stage.addEventListener('click', handleClick);
  // Case « Je l'ai noté » : elle active le bouton de l'écran « Note ton mot de passe ».
  stage.addEventListener('change', (ev) => {
    const t = ev.target as HTMLElement;
    if (t instanceof HTMLInputElement && t.dataset.volume === 'effets') jouer('coup'); // un exemple, pour régler à l'oreille
    if (t instanceof HTMLInputElement && t.hasAttribute('data-note')) {
      const b = stage.querySelector<HTMLButtonElement>('[data-note-bouton]');
      if (b) b.disabled = !t.checked;
    }
  });
  stage.addEventListener('input', (ev) => {
    const t = ev.target as HTMLElement;
    if (t instanceof HTMLInputElement && t.hasAttribute('data-volume')) {
      reglerVolume(t.dataset.volume === 'effets' ? 'effets' : 'volume', Number(t.value));
      for (const quoi of ['volume', 'effets'] as const) {
        const texte = stage.querySelector(`[data-volume-texte="${quoi}"]`);
        if (texte) texte.textContent = volumeText(quoi);
        const autre = stage.querySelector<HTMLInputElement>(`input[data-volume="${quoi}"]`);
        if (autre && autre !== t) autre.value = String(son[quoi]); // le son était coupé : l'autre volume revient aussi
      }
      const bouton = stage.querySelector('.bouton-son');
      if (bouton) bouton.textContent = muet() ? '🔇' : '🔊';
    }
    // Création de compte et changement de mot de passe : dit tout de suite si les deux mots de passe sont identiques.
    if (t instanceof HTMLInputElement && (t.name === 'mdp' || t.name === 'mdp2')) {
      const form = t.form;
      const hint = form?.querySelector<HTMLElement>('[data-concordance]');
      const second = form?.querySelector<HTMLInputElement>('input[name="mdp2"]');
      const first = form?.querySelector<HTMLInputElement>('input[name="mdp"]');
      if (hint && first && second) {
        const same = second.value !== '' && first.value === second.value;
        hint.textContent = second.value === '' ? '' : same ? '✔ Les deux sont identiques' : 'Pas encore identiques';
        hint.classList.toggle('ok-mini', same);
      }
    }
    if (t instanceof HTMLTextAreaElement && t.name === 'texte') {
      const c = stage.querySelector('[data-compteur]');
      if (c) c.textContent = String(t.value.length);
    }
  });
  stage.addEventListener('submit', (ev) => {
    const form = ev.target as HTMLFormElement;
    if (form.dataset.form !== 'connexion' && form.dataset.form !== 'compte') return;
    ev.preventDefault();
    if (form.dataset.form === 'compte') { void submitCompte(form); return; }
    if (!ui.login?.busy) void submitLogin(form);
  });
  initCloud(cloudChanged);
  // Nouvelle version : vérifiée au retour dans l'application et toutes les 10 minutes (le hall vérifie aussi à chaque affichage).
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void checkUpdate(render); });
  setInterval(() => void checkUpdate(render), CHECK_EVERY_MS);
  // Les boutons de l'écran « Tourne ton téléphone » (portrait) passent par les mêmes actions que le jeu.
  document.getElementById('rotate-menu')?.addEventListener('click', handleClick);
  document.getElementById('rotate-connexion')?.addEventListener('click', () => {
    ui.overlay = 'connexion';
    ui.login ??= { tab: 'connexion', pseudo: '', error: null, busy: false };
    render();
  });
  window.addEventListener('resize', fit);
  document.addEventListener('fullscreenchange', () => {
    fit();
    render();
  });
  window.visualViewport?.addEventListener('resize', fit);
  window.addEventListener('orientationchange', () => setTimeout(fit, 200));
  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && (ui.selection || ui.overlay)) {
      ui.selection = null;
      ui.overlay = null;
      render();
    }
  });
  fit();
  render();
}
