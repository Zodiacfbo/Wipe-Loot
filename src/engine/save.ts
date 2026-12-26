// Sauvegarde de la run et du profil dans le navigateur (localStorage). C'est la sauvegarde principale :
// le jeu marche sans réseau. La copie en ligne (src/cloud.ts) est prévenue à chaque écriture
// par `onLocalSave`, et passe par exportLocal / importLocal / clearLocal.
import type { ArchiveProfile } from './archives';
import { grant, profileAchievements, type Carnet } from './hautsfaits';
import type { ProgressProfile } from './progression';
import { convertOldXp } from './xp';
import { enforceTwoTrees, type TalentAlloc } from './talents';
import type { CompanionId, RunState } from './types';
import { OLD_PALADIN_CARDS } from './cards_paladin';
import { ITEMS } from './items';

// La clé dépend du chemin du site : la version officielle (/) et la version de test (/dev/)
// ont chacune leur sauvegarde.
const KEY = `wipe-and-loot:${import.meta.env.BASE_URL === './' ? location.pathname.replace(/[^/]*$/, '') : import.meta.env.BASE_URL}:run`;

/** Une clé de stockage propre à ce site (ex. « compte » pour le propriétaire de la sauvegarde). */
export function localKey(name: string): string {
  return KEY.replace(/:run$/, `:${name}`);
}

/** Met une ancienne sauvegarde au format actuel. Renvoie null si elle est trop ancienne. */
export function migrate(raw: unknown): RunState | null {
  const run = raw as Record<string, unknown>;
  if (!run || typeof run !== 'object') return null;
  if (run.version === 2) {
    run.gold = 99;
    run.rewardGold = 0;
    run.removals = 0;
    run.upgradesBought = 0;
    run.shop = null;
    run.version = 3;
  }
  if (run.version === 3) {
    run.equipment = { arme: null, amulette: null, bague1: null, bague2: null, bijou1: null, bijou2: null };
    run.pendingItem = null;
    if (run.shop) (run.shop as Record<string, unknown>).items = [];
    run.version = 4;
  }
  if (run.version === 4) {
    run.potions = [null, null, null];
    run.pendingPotion = null;
    if (run.shop) (run.shop as Record<string, unknown>).potions = [];
    if (run.entry) (run.entry as Record<string, unknown>).potions = [null, null, null];
    run.version = 5;
  }
  if (run.version === 5) {
    run.broken = [];
    run.version = 6;
  }
  if (run.version === 6) {
    run.heirloom = null;
    run.chestDone = false;
    run.chestDeposit = null;
    run.version = 7;
  }
  if (run.version === 7) {
    run.pendingAlt = null;
    run.version = 8;
  }
  if (run.version === 8) {
    run.spells = ['charge'];
    run.pendingSpell = null;
    run.version = 9;
  }
  if (run.version === 9) {
    run.pendingAlts = run.pendingAlt ? [run.pendingAlt] : [];
    delete run.pendingAlt;
    run.blessings = [];
    run.seenEvents = [];
    run.eventOutcome = null;
    run.sourcesQuest = null;
    run.brisemonts = null;
    run.questNote = null;
    run.weaponUpgrade = null;
    run.detour = false;
    if (run.eventId === 'source') run.eventId = 'source_chaude';
    run.version = 10;
  }
  if (run.version === 10) {
    run.act = 1;
    run.version = 11;
  }
  if (run.version === 11) {
    // Les cartes de profession ont été retirées du jeu.
    const keep = (cards: unknown) => (cards as { id: string }[]).filter((c) => c.id !== 'bandage_de_lin');
    run.deck = keep(run.deck);
    const entry = run.entry as Record<string, unknown> | null;
    if (entry) entry.deck = keep(entry.deck);
    const combat = run.combat as Record<string, unknown> | null;
    if (combat) for (const pile of ['draw', 'hand', 'discard', 'exhaust']) combat[pile] = keep(combat[pile]);
    run.version = 12;
  }
  if (run.version === 12) {
    run.stats = { combats: 0, elites: 0 };
    run.summary = null;
    run.version = 13;
  }
  if (run.version === 13) {
    run.talents = [];
    run.version = 14;
  }
  if (run.version === 14) {
    run.difficulty = 0;
    run.maxWipes = 3;
    run.version = 15;
  }
  if (run.version === 15) {
    run.kills = {};
    run.version = 16;
  }
  if (run.version === 16) {
    run.classId = 'guerrier';
    run.version = 17;
  }
  if (run.version === 17) {
    run.floorsDone = 0;
    run.bossStage = null;
    run.actBuffs = {};
    run.eggsLeft = false;
    run.stargazing = 0;
    run.veilleur = null;
    run.version = 18;
  }
  if (run.version === 18) {
    run.shards = 0;
    run.pet = 'diablotin';
    run.version = 19;
  }
  if (run.version === 19) {
    run.equinoxe = null;
    run.version = 20;
  }
  if (run.version === 20) {
    run.sillon = null;
    run.tenebres = false;
    run.version = 21;
  }
  if (run.version === 21) {
    run.aurore = null;
    run.version = 22;
  }
  if (run.version === 22) {
    run.runBuffs = {};
    run.gong = false;
    run.nextFolie = 0;
    run.version = 23;
  }
  if (run.version === 23) {
    // Le Chasseur : son compagnon et sa quête légendaire.
    run.companion = 'loup';
    run.corde = null;
    run.version = 24;
  }
  if (run.version === 24) {
    // Le Chaman : sa Réincarnation et sa quête légendaire.
    run.reincarnated = false;
    run.marteau = null;
    run.version = 25;
  }
  if (run.version === 25) {
    // Rentrer à la guilde après un seigneur.
    run.retreated = false;
    run.version = 26;
  }
  if (run.version === 26) {
    // Le journal des choix (commencé en cours d'expédition : vide).
    run.choix = [];
    run.version = 27;
  }
  if (run.version === 27) {
    // Chasseur (27 novembre 2026) : les Pièges se posent sur un ennemi. Ceux d'un combat en cours vont sur le premier ennemi.
    const c = run.combat as { traps?: unknown[]; enemies: { dead?: boolean; submerged?: number; traps?: unknown[] }[] } | null;
    if (c?.traps?.length) {
      const first = c.enemies.find((e) => !e.dead && !e.submerged);
      if (first) for (const t of c.traps as { id: string }[]) if (!(first.traps ??= []).some((o) => (o as { id: string }).id === t.id)) first.traps.push(t);
    }
    if (c) delete c.traps;
    run.version = 28;
  }
  if (run.version === 28) {
    if (run.classId === 'paladin') convertOldPaladin(run);
    run.version = 29;
  }
  if (run.version === 29) {
    // La réserve de sorts (1er décembre 2026) : vide au départ.
    run.spellReserve = [];
    run.version = 30;
  }
  if (run.version === 30) {
    // Les quêtes légendaires sur la carte (4 décembre 2026) : une expédition en cours garde l'ancienne règle (rien de marqué).
    run.questTarget = null;
    run.questLost = false;
    run.questToast = null;
    run.version = 31;
  }
  if (run.version === 31) {
    // Les hauts faits (décembre 2026) : une expédition en cours commence son suivi maintenant.
    run.hf = { hit: 0, turn: 0, kills: 0, def: 0, gold: (run.gold as number) ?? 0, removed: 0, halluc: 0, f: {}, got: [] };
    run.version = 32;
  }
  if (run.version === 32) {
    // La Nécropole céleste (décembre 2026) : une expédition en cours est dans les Profondeurs Ardentes.
    run.version = 33;
  }
  if (run.version === 33) {
    // « Flammes et butin » (décembre 2026) : les relèves restantes deviennent des Flammes, les objets brisés sont réparés.
    run.falls = Math.max(0, ((run.maxWipes as number) ?? 3) - ((run.wipesLeft as number) ?? 0));
    run.wipesLeft = Math.min(3, (run.wipesLeft as number) ?? 0);
    run.woundHp = 0;
    run.rerolls = 0;
    run.rerolledHere = [];
    run.campExtra = 0;
    run.rekindled = false;
    const eq = (run.equipment ?? {}) as Record<string, string | null>;
    for (const slot of (run.broken as string[] | undefined) ?? []) {
      const id = eq[slot];
      const lost = id ? ITEMS[id]?.fx.maxHp ?? 0 : 0;
      run.maxHp = (run.maxHp as number) + lost;
    }
    run.broken = [];
    run.version = 34;
  }
  // Talents renommés (1er décembre 2026) : Lumière bénie du Prêtre devient Soins débordants.
  if (Array.isArray(run.talents)) run.talents = (run.talents as string[]).map((id) => RENAMED_TALENTS[id] ?? id);
  // Renaissance devient passive (26 décembre 2026) : le sort quitte la barre et la réserve.
  for (const k of ['spells', 'spellReserve'] as const) if (Array.isArray(run[k])) run[k] = (run[k] as string[]).filter((id) => id !== 'renaissance');
  // Cartes converties : Forme d'Ombre (ancienne carte) → Ombrefiel (1er décembre 2026) ; Éveil du vide et Folie grandissante disparaissent (Triangle de la grâce, 2 décembre 2026).
  const CONVERTED_CARDS: Record<string, string> = { forme_ombre: 'ombrefiel', eveil_vide: 'murmures_neant', folie_grandissante: 'esprit_tourmente', tempete_afflictions: 'recolte_ames', cataclysme: 'pluie_feu_infernale', chaos_instable: 'incinerer', lien_vital: 'ordre_assaut', festin_demoniaque: 'pacte_ombres', sacrifice_demoniaque: 'frenesie_legion', invocation_diablotins: 'main_abime', feu_ame: 'trait_chaos' };
  const swap = (cards: unknown): void => { if (Array.isArray(cards)) for (const k of cards as { id: string }[]) if (CONVERTED_CARDS[k.id]) k.id = CONVERTED_CARDS[k.id]; };
  swap(run.deck);
  const piles = run.combat as { hand?: unknown; draw?: unknown; discard?: unknown; exhaust?: unknown } | null | undefined;
  if (piles) { swap(piles.hand); swap(piles.draw); swap(piles.discard); swap(piles.exhaust); }
  // Refonte du Démoniste (2 décembre 2026) : talents retirés ou remplacés, et un combat en cours reçoit une Légion vide.
  if (Array.isArray(run.talents)) run.talents = (run.talents as string[]).filter((id) => !REMOVED_TALENTS.includes(id));
  const dc = run.combat as { shards?: number; legion?: number; impFrenzy?: number; pet?: string } | null | undefined;
  // Succube et Molosse ne remplacent plus le familier (démons majeurs temporaires) : un combat en cours reprend son Diablotin.
  if (dc && (dc.pet === 'succube' || dc.pet === 'molosse')) dc.pet = 'diablotin';
  if (dc && dc.shards !== undefined && dc.legion === undefined) { dc.legion = 0; dc.impFrenzy = 0; }
  // Un combat de Prêtre commencé avant le Triangle : plus de Foi ni d'Insanité.
  if (run.combat) for (const k of ['faith', 'maxFaith', 'healedFlag', 'vampFaith', 'insanity', 'formTurns', 'tickInsanity', 'aegisInsanity']) delete (run.combat as Record<string, unknown>)[k];
  return run.version === 34 ? (run as unknown as RunState) : null;
}

/** Les talents du Démoniste retirés par la refonte « trois voies » (2 décembre 2026). */
const REMOVED_TALENTS = ['moisson_ames', 'demon_robuste', 'lien_maitre', 'maitre_invocateur', 't_cataclysme'];

const RENAMED_TALENTS: Record<string, string> = { ame_rapace: 'premier_appel', t_tempete_afflictions: 't_recolte_ames', invocation_rapide: 'demons_majeurs', lumiere_benie: 'soins_debordants', esprit_sombre: 'sang_noir', foi_ardente: 'lumiere_vive', emprise_vide: 'sang_noir', p_quatrieme_emplacement: 'expiation_appliquee', t_forme_ombre: 't_forme_noire', t_ombrefiel: 't_forme_noire', quatrieme_emplacement: 'mur_boucliers', m_quatrieme_emplacement: 'memoire_arcanique', d_quatrieme_emplacement_a: 'tourmenteur', d_quatrieme_emplacement_b: 'chasse_demon', v_quatrieme_emplacement_a: 'dose_mortelle', v_quatrieme_emplacement_f: 'voile_discret', pa_quatrieme_emplacement_s: 'lumiere_protectrice', h_quatrieme_emplacement_b: 'morsure_vorace', h_quatrieme_emplacement_p: 'oeil_acere', dr_quatrieme_emplacement_e: 'nuit_etoilee', dr_quatrieme_emplacement_f: 'peau_fauve', dr_quatrieme_emplacement_r: 'seve_persistante', ch_quatrieme_emplacement_e: 'totem_ardent', ch_quatrieme_emplacement_a: 'lame_impregnee', ch_quatrieme_emplacement_r: 'cercle_guerison', colere_amelioree: 'maree_haute', nature_implacable: 'cycle_celeste' };

/** Les talents de l'ancien Paladin et ceux qui les remplacent (même arbre). */
const OLD_PALADIN_TALENTS: Record<string, string> = {
  sagesse_accrue: 'sagesse_jugement', pa_lumiere_benie: 'lumiere_infusee', devotion_accrue: 'jugement_croise',
  consecration_durable: 'ardent_defenseur', t_bouclier_croise: 't_gardien_rois', jugements_rapides: 'elan_sacre',
  sceaux_benis: 'jugement_aiguise', double_sceau: 'fin_ere', t_verdict_cieux: 't_courroux_vengeur',
};

/**
 * Refonte du Paladin (27 novembre 2026) : une expédition en cours avec l'ancien Paladin (Sceaux) est convertie.
 * Chaque ancienne carte devient sa plus proche cousine (amélioration gardée), les talents de la run suivent,
 * et un combat en cours passe à la Puissance sacrée.
 */
function convertOldPaladin(run: Record<string, unknown>): void {
  type Card = { id: string };
  const fix = (cards: unknown) => {
    if (Array.isArray(cards)) for (const card of cards as Card[]) if (card && OLD_PALADIN_CARDS[card.id]) card.id = OLD_PALADIN_CARDS[card.id];
  };
  fix(run.deck);
  fix((run.entry as { deck?: unknown } | null)?.deck);
  if (Array.isArray(run.rewardChoices)) run.rewardChoices = (run.rewardChoices as string[]).map((id) => OLD_PALADIN_CARDS[id] ?? id);
  const shop = run.shop as { cards?: Card[] } | null;
  if (shop?.cards) fix(shop.cards);
  if (Array.isArray(run.talents)) run.talents = (run.talents as string[]).map((id) => OLD_PALADIN_TALENTS[id] ?? id);
  const c = run.combat as Record<string, unknown> | null;
  if (c) {
    for (const pile of ['draw', 'hand', 'discard', 'exhaust']) fix(c[pile]);
    const aura = c.aura as { id?: string } | null | undefined;
    if (aura && typeof aura === 'object' && aura.id === 'devotion') (c.player as { robustesse: number }).robustesse -= (aura as { value?: number }).value ?? 0;
    c.aura = 'devotion';
    c.holy = 0;
    for (const k of ['seals', 'lastJudged', 'pavois', 'crusaderShield', 'healFree', 'illumUsed', 'ferventNext', 'ferventUsed', 'palHealed']) delete c[k];
    for (const e of (c.enemies ?? []) as { buffs?: { censure?: number } }[]) if (e.buffs) e.buffs.censure = 0;
  }
}

/** Prévenu à chaque écriture locale (run ou profil) : sert à la sauvegarde en ligne. */
type SaveListener = (what: 'run' | 'profil', run?: RunState | null) => void;
let saveListener: SaveListener | null = null;
export function onLocalSave(fn: SaveListener | null): void {
  saveListener = fn;
}

/** La sauvegarde locale brute (textes JSON), pour l'envoyer en ligne. */
export function exportLocal(): { profil: string | null; run: string | null } {
  try {
    return { profil: localStorage.getItem(PROFILE_KEY), run: localStorage.getItem(KEY) };
  } catch {
    return { profil: null, run: null };
  }
}

/** Remplace la sauvegarde locale par celle reçue en ligne (sans prévenir l'écouteur). */
export function importLocal(data: { profil: string | null; run: string | null }): void {
  try {
    if (data.profil) localStorage.setItem(PROFILE_KEY, data.profil);
    else localStorage.removeItem(PROFILE_KEY);
    if (data.run) localStorage.setItem(KEY, data.run);
    else localStorage.removeItem(KEY);
  } catch {
    // stockage indisponible
  }
}

/** Efface la run et le profil de cet appareil (déconnexion, nouvelle saison). */
export function clearLocal(): void {
  importLocal({ profil: null, run: null });
}

export interface SaveBackend {
  load(): RunState | null;
  save(run: RunState): void;
  clear(): void;
}

export const localSave: SaveBackend = {
  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const run = JSON.parse(raw) as RunState;
      return migrate(run);
    } catch {
      return null;
    }
  },
  save(run) {
    try {
      localStorage.setItem(KEY, JSON.stringify(run));
      saveListener?.('run', run);
    } catch {
      // Stockage indisponible (navigation privée, quota…) : la partie continue sans sauvegarde.
    }
  },
  clear() {
    try {
      localStorage.removeItem(KEY);
      saveListener?.('run', null);
    } catch {
      // rien à faire
    }
  },
};

// --- Profil du joueur (gardé d'une run à l'autre) ---

const PROFILE_KEY = KEY.replace(/:run$/, ':profil');

export interface Profile extends ProgressProfile, ArchiveProfile {
  version: 16;
  /** Les hauts faits obtenus : id → date (ms) (hautsfaits.ts, décembre 2026). */
  hf?: Record<string, number>;
  /** Le carnet du héros : compteurs, records, dernières expéditions (depuis la version 14). */
  carnet?: Carnet;
  /** Hauts faits donnés d'un coup à la mise à jour (version 14) : un message le dit une fois dans le hall. */
  hfIntro?: number;
  /** Hauts faits pas encore vus dans le carnet (pastille du bouton « Carnet »). */
  hfNew?: string[];
  /** La tenue portée par classe (tenues.ts, lot 2 de la progression) : id de tenue. */
  tenue?: Record<string, string>;
  /** Tenues pas encore vues dans la garde-robe (« classe:tenue »), pour la pastille du Carnet. */
  tenueNew?: string[];
  /** Les classes dont le légendaire forgé n'est pas montré sur le héros (option de la garde-robe, lot 3). */
  legHidden?: string[];
  /** Refonte du Paladin (27 novembre 2026) : ses points de talent ont été rendus, un message le dit une fois. */
  paladinRework?: boolean;
  /** Refontes du Prêtre (1er décembre 2026, puis le Triangle de la grâce le 2 décembre) : ses points de talent ont été rendus, un message le dit une fois. */
  pretreRework?: boolean;
  /** Refonte « trois voies » du Démoniste (2 décembre 2026) : ses points de talent ont été rendus, un message le dit une fois. */
  demonisteRework?: boolean;
  /** Le Balancier du Druide (21 décembre 2026) : ses points rendus, un message une fois. */
  druideRework?: boolean;
  /** Règle des deux arbres (1er décembre 2026) : des talents ont été retirés (trois arbres ou 4 + 4), un message le dit une fois. */
  talentRule?: boolean;
  /** « Le début du jeu » (9 décembre 2026, version 15) : un point de talent de plus par niveau, un message le dit une fois. */
  talentBonus?: boolean;
  /** Le dernier niveau de difficulté choisi dans le hall. */
  lastDifficulty: number;
  /** La Nécropole céleste (décembre 2026) : l'expédition choisie dans le hall, et sa propre échelle de difficulté. */
  expedition?: 'profondeurs' | 'necropole';
  difficultyNecro?: Record<string, number>;
  lastDifficultyNecro?: number;
  /** La classe choisie au premier lancement, et les classes débloquées. */
  startClass: string | null;
  unlockedClasses: string[];
  /** La classe jouée depuis le hall (la classe de départ si absente). */
  currentClass?: string;
  /** Chasseur : le dernier compagnon choisi (proposé par défaut au départ). */
  lastCompanion?: CompanionId;
  /** Panneau Organisateur (7 décembre 2026) : multiplicateur d'expérience, appliqué seulement au compte de l'organisateur. */
  xpBoost?: number;
  /** La répartition des points de talent, par classe. */
  talents: Record<string, TalentAlloc>;
  /** Objets déjà obtenus au moins une fois : ils sont visibles dans les tables de loot. */
  discoveredItems: string[];
  /** Le coffre de la guilde (6 objets au plus). */
  guildChest: string[];
  /** Le tutoriel : visite du hall vue, classes dont le tuto du combat est fini (« Compris »), mini-bulles vues. */
  tuto?: { hall?: boolean; classes?: string[]; mini?: string[] };
}

export function loadProfile(): Profile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Record<string, unknown>;
      if (p.version === 1 && Array.isArray(p.discoveredItems)) {
        p.guildChest = [];
        p.version = 2;
      }
      if (p.version === 2) {
        p.classes = {};
        p.stats = { runs: 0, wins: 0 };
        p.version = 3;
      }
      if (p.version === 3) {
        p.talents = {};
        p.version = 4;
      }
      if (p.version === 4) {
        // Un joueur qui a déjà joué le Guerrier l'a de fait choisi comme classe de départ.
        const played = !!(p.classes as Record<string, unknown>).guerrier;
        p.startClass = played ? 'guerrier' : null;
        p.unlockedClasses = played ? ['guerrier'] : [];
        p.version = 5;
      }
      if (p.version === 5) {
        p.difficulty = {};
        p.lastDifficulty = 0;
        p.version = 6;
      }
      if (p.version === 6) {
        p.seenCards = [];
        p.seenEnemies = [];
        p.seenPotions = [];
        p.kills = {};
        p.version = 7;
      }
      if (p.version === 7) {
        // Nouvelle courbe d'expérience (24 novembre 2026) : chaque classe garde son niveau et son avancée.
        for (const c of Object.values((p.classes ?? {}) as Record<string, { xp: number }>)) c.xp = convertOldXp(c.xp ?? 0);
        p.version = 8;
      }
      if (p.version === 8) {
        // Refonte du Paladin (27 novembre 2026) : ses talents ont changé, ses points sont rendus.
        const talents = (p.talents ?? {}) as Record<string, Record<string, unknown[]>>;
        if (talents.paladin && Object.values(talents.paladin).some((picks) => picks.length > 0)) {
          delete talents.paladin;
          p.paladinRework = true;
        }
        p.version = 9;
      }
      if (p.version === 9) {
        // Refonte du Prêtre (1er décembre 2026) : trois moteurs, des talents changés ; ses points sont rendus (respec gratuit).
        const talents = (p.talents ?? {}) as Record<string, Record<string, unknown[]>>;
        if (talents.pretre && Object.values(talents.pretre).some((picks) => picks.length > 0)) {
          delete talents.pretre;
          p.pretreRework = true;
        }
        p.version = 10;
      }
      if (p.version === 10) {
        // Règle des deux arbres (1er décembre 2026) : un arbre principal, un secondaire à 3 points au plus. Les points en trop sont rendus.
        const talents = (p.talents ?? {}) as Record<string, TalentAlloc>;
        for (const [cls, alloc] of Object.entries(talents)) {
          const fixed = enforceTwoTrees(alloc, cls);
          if (Object.keys(fixed).some((id) => (alloc[id] ?? []).length !== fixed[id].length)) {
            talents[cls] = fixed;
            p.talentRule = true;
          }
        }
        p.version = 11;
      }
      if (p.version === 11) {
        // Le Triangle de la grâce (2 décembre 2026) : les talents du Prêtre ont changé encore, ses points sont rendus.
        const talents = (p.talents ?? {}) as Record<string, Record<string, unknown[]>>;
        if (talents.pretre && Object.values(talents.pretre).some((picks) => picks.length > 0)) {
          delete talents.pretre;
          p.pretreRework = true;
        }
        p.version = 12;
      }
      if (p.version === 12) {
        // Le Démoniste en trois voies (2 décembre 2026) : ses talents ont changé, ses points sont rendus.
        const talents = (p.talents ?? {}) as Record<string, Record<string, unknown[]>>;
        if (talents.demoniste && Object.values(talents.demoniste).some((picks) => picks.length > 0)) {
          delete talents.demoniste;
          p.demonisteRework = true;
        }
        p.version = 13;
      }
      if (p.version === 13 && Array.isArray(p.discoveredItems) && Array.isArray(p.guildChest)) {
        // Les hauts faits (décembre 2026) : ce que le profil sait déjà est donné tout de suite, un message le dit une fois.
        const prof = p as unknown as Profile;
        prof.seenCards ??= []; prof.seenEnemies ??= []; prof.seenPotions ??= []; prof.kills ??= {};
        const given = grant(prof, profileAchievements(prof));
        if (given.length) { prof.hfIntro = given.length; prof.hfNew = given; }
        p.version = 14;
      }
      if (p.version === 14) {
        // « Le début du jeu » (9 décembre 2026) : un point de talent de plus par niveau ; rien n'est retiré, un message le dit une fois.
        if (Object.keys((p.classes ?? {}) as object).length > 0) p.talentBonus = true;
        p.version = 15;
      }
      if (p.version === 15) {
        // Le Balancier du Druide (21 décembre 2026) : l'arbre Équilibre a changé, ses points sont rendus s'il en avait.
        const talents = (p.talents ?? {}) as Record<string, Record<string, unknown[]>>;
        if ((talents.druide?.equilibre ?? []).length > 0) {
          delete talents.druide;
          p.druideRework = true;
        }
        p.version = 16;
      }
      if (p.version === 16 && Array.isArray(p.discoveredItems) && Array.isArray(p.guildChest)) return p as unknown as Profile;
    }
  } catch {
    // profil illisible : on repart d'un profil vide
  }
  return emptyProfile();
}

/** Un profil tout neuf (premier lancement). */
export function emptyProfile(): Profile {
  return { version: 16, hf: {}, discoveredItems: [], guildChest: [], classes: {}, stats: { runs: 0, wins: 0 }, talents: {}, startClass: null, unlockedClasses: [], difficulty: {}, lastDifficulty: 0, seenCards: [], seenEnemies: [], seenPotions: [], kills: {} };
}

export function saveProfile(profile: Profile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    saveListener?.('profil');
  } catch {
    // stockage indisponible
  }
}
