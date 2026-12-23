// La run : la carte de l'acte, les combats, les récompenses, le feu de camp, les événements, les wipes.
import { CARDS, rewardPool } from './cards';
import { classInfo } from './classes';
import { createCombat, riseFromFall } from './combat';
import { setForm } from './druide';
import { type Encounter } from './enemies';
import { EXPEDITIONS, actDef, chapterName, expeditionOf, lastActOf, type Expedition } from './acts';
import { BLESSINGS, EVENTS, HIDDEN_FIGHTS, ownsChoice, tradeable } from './events';
import { BOSS_LOOT, COMMON_POOL, ITEMS, itemFor, uselessFor, LOOT_TABLES, REPAIR_PRICE, SLOT_KEYS, emptyEquipment, gearEffects, slotsFor, type ItemEffects, type SlotKey } from './items';
import { generateMap, reachable } from './map';
import { POTIONS, POTION_IDS, POTION_SLOTS, drinkInCombat } from './potions';
import { BAR_SLOTS, lootSpells } from './spells';
import { EPIC_CARDS, TALENTS, treesFor } from './talents';
import { difficultyMods } from './difficulty';
import { random } from './rng';
import { LEGENDARY_QUEST, QUEST_EVENTS, legendaryOpen, questEncounter, updateQuest } from './quests';
import { logChoice, stepOf } from './choices';
import { combatStats } from './combatlog';
import { foldCombat, runCheck, runHfOf, runMark } from './hftrack';
import { ENEMIES } from './enemies';
import type { AuraId, CardInstance, CompanionId, Posture, Rarity, RunState, ShopCard } from './types';

export const MAX_WIPES = 3;
/** Les Flammes (« Flammes et butin », décembre 2026) : 3 au plus, on se relève à 50 % des PV max, chaque relève laisse une Blessure de 10 % des PV max. */
export const MAX_FLAMES = 3;
export const RISE_HP = 0.5;
export const WOUND_SHARE = 0.1;
/** Les chutes de l'expédition (les anciennes runs : les relèves utilisées). */
export function fallsOf(run: RunState): number {
  return run.falls ?? Math.max(0, (run.maxWipes ?? MAX_WIPES) - run.wipesLeft);
}
export const SAVE_VERSION = 25;
/** Les légendaires ne se forgent pas avant cet acte. */
export const LEGENDARY_MIN_ACT = 2;
/** Chance de trouver une potion après un combat gagné (hors seigneurs). */
export const POTION_DROP_CHANCE = 0.4;
export const SERVICE_BASE_PRICE = 75;
export const SERVICE_PRICE_STEP = 25;

/**
 * `heirloom` : l'objet emporté du coffre de la guilde, équipé dès le départ.
 * `talents` : les talents choisis avant la run (ids, voir talents.ts).
 * `classId` : la classe jouée (le Guerrier par défaut).
 * `legendary` : le légendaire de la classe emporté depuis le râtelier de la guilde (jamais perdu).
 *   Il prend l'emplacement d'Arme, et sa quête est déjà faite pour cette expédition.
 */
export function newRun(seed: number = Date.now() % 2147483647, heirloom: string | null = null, talents: string[] = [], difficulty = 0, classId = 'guerrier', legendary: string | null = null, expedition: Expedition = 'profondeurs'): RunState {
  const mods = difficultyMods(difficulty, expedition);
  const info = classInfo(classId);
  let uid = 1;
  const deck: CardInstance[] = starterDeckFor(classId, talents).map((id) => ({ uid: uid++, id, upgraded: false }));
  const run: RunState = {
    version: 34, classId: info.id, seed, rng: seed, maxHp: info.hp, hp: info.hp, deck, wipesLeft: mods.wipes, falls: 0, woundHp: 0, rerolls: 0, rerolledHere: [], campExtra: 0, rekindled: false, gold: 99, rewardGold: 0, difficulty, maxWipes: mods.wipes, kills: {},
    removals: 0, upgradesBought: 0, shop: null, equipment: emptyEquipment(), pendingItem: null, pendingAlts: [], broken: [], heirloom, chestDone: false, chestDeposit: null, retreated: false, choix: [],
    potions: Array.from({ length: POTION_SLOTS }, () => null), pendingPotion: null, spells: [info.startSpell ?? 'charge'], spellReserve: [], pendingSpell: null, screen: 'map',
    map: { floors: 0, lanes: 0, nodes: [] }, position: null, path: [], encounter: null, combat: null, entry: null,
    rewardChoices: [], rewardTitle: '', eventId: null, nextUid: uid,
    blessings: [], seenEvents: [], eventOutcome: null, sourcesQuest: null, brisemonts: null, questNote: null, questTarget: null, questLost: false, questToast: null,
    weaponUpgrade: null, detour: false, act: 1, stats: { combats: 0, elites: 0 }, summary: null, talents: [],
    floorsDone: 0, bossStage: null, actBuffs: {}, eggsLeft: false, stargazing: 0, veilleur: null, shards: 0, pet: 'diablotin', equinoxe: null, sillon: null, tenebres: false, aurore: null,
    companion: 'loup', corde: null, reincarnated: false, marteau: null,
    runBuffs: {}, gong: false, nextFolie: 0,
  };
  // La Nécropole céleste : une expédition à part (chapitres 11 à 13), sans quête légendaire.
  if (expedition === 'necropole') {
    run.expedition = 'necropole';
    run.necro = {};
    run.act = EXPEDITIONS.necropole.first;
  }
  run.map = mapFor(run, run.act);
  applyTalents(run, talents);
  if (mods.startCurse) run.deck.push({ uid: run.nextUid++, id: 'malediction', upgraded: false });
  run.hp = Math.round(run.maxHp * mods.startHpRatio);
  if (heirloom && ITEMS[heirloom]) putOn(run, heirloom, slotsFor(heirloom)[0]);
  // Le légendaire du râtelier (si l'objet du coffre n'a pas déjà pris l'Arme : le hall l'empêche).
  if (legendary && ITEMS[legendary] && !run.equipment.arme) {
    putOn(run, legendary, 'arme');
    const quest = LEGENDARY_QUEST[run.classId];
    if (quest) run[quest] = 'forged';
  }
  updateQuest(run, 'carte');
  return run;
}

export { LEGENDARY_QUEST };

/** La carte d'un acte. */
function mapFor(run: RunState, act: number) {
  const def = actDef(act);
  return generateMap(run, mods(run).eliteWeight, { early: def.earlyNodes, late: def.lateNodes, elites: def.elites.length });
}

/** Le seigneurs est vaincu : sa table de butin, puis le butin de boss, puis l'acte suivant. */
function bossDefeated(run: RunState): void {
  run.bossStage = 'loot';
  offerCards(run, `${actDef(run.act).boss.name.split(',')[0]} est vaincu !`, 'rare');
  // Après le dernier seigneur, l'expédition s'arrête : une carte, une potion ou un sort ne serviraient plus à rien.
  // Seul l'équipement compte (il peut aller au coffre de la guilde). Décidé le 5 décembre 2026.
  const last = run.act >= lastActOf(run);
  if (last) {
    run.rewardChoices = [];
    run.pendingPotion = null;
  }
  const gold = Math.round((70 + Math.floor(random(run) * 31)) * mods(run).goldMult);
  run.gold += gold;
  run.rewardGold = gold;
  // Une Flamme se rallume (3 au plus), sauf après le dernier seigneur : l'expédition s'arrête.
  run.flameGained = !last && run.wipesLeft < MAX_FLAMES;
  if (run.flameGained) run.wipesLeft += 1;
  // Un objet du butin du chapitre, ou un sort de barre de ta classe.
  rollChapterLoot(run, last);
}

/** Un objet d'une table de boss, ou un sort de barre de ta classe. Les armes viennent dans la version de ta famille,
 * et un objet qui ne te sert à rien (bague du familier pour un Guerrier…) n'est pas tiré. */
/** L'emplacement où l'objet est déjà porté (null s'il ne l'est pas). Un objet ne se porte qu'en un exemplaire. */
export function wornSlot(run: RunState, id: string): SlotKey | null {
  return SLOT_KEYS.find((k) => run.equipment[k] === id) ?? null;
}

/** Où l'objet peut aller : un objet déjà porté ne peut que remplacer son propre exemplaire (objet unique). */
export function allowedSlots(run: RunState, id: string): SlotKey[] {
  const worn = wornSlot(run, id);
  if (worn) return [worn];
  // Pas deux bijoux d'énergie : un 2ᵉ ne peut que remplacer le premier.
  if (ITEMS[id]?.slot === 'bijou' && isEnergyItem(id)) {
    const energy = wornEnergyBijou(run);
    if (energy) return [energy];
  }
  // Deux armes (Guerrier Fureur) : le 2e bijou devient une main gauche, qui porte une arme de mêlée.
  if (hasOffhand(run) && ITEMS[id]?.slot === 'arme' && ITEMS[id].family !== 'incant') return ['arme', 'bijou2'];
  return slotsFor(id);
}

/** Le talent Deux armes : le 2e emplacement de bijou peut porter une arme. */
export function hasOffhand(run: RunState): boolean {
  return run.classId === 'guerrier' && (run.talents ?? []).includes('deux_armes');
}

/** Retire d'une liste les objets déjà portés (sauf si tout y passe). */
function notWorn(run: RunState, ids: string[]): string[] {
  const left = ids.filter((id) => !wornSlot(run, id));
  return left.length ? left : ids;
}

/**
 * Le butin du chapitre (« Flammes et butin », décembre 2026 : plus de table propre à chaque gardien) :
 * tous les objets des gardiens et du seigneur du chapitre, dans la version de ta famille d'armes.
 */
export function chapterLoot(run: RunState): string[] {
  return chapterLootOf(run.act);
}

export function chapterLootOf(actNum: number): string[] {
  const act = actDef(actNum);
  const keys = [...act.elites, ...(act.hidden ?? [])].map((e) => e.loot).filter((k): k is string => !!k);
  const ids = [...keys.flatMap((k) => LOOT_TABLES[k] ?? []), ...(BOSS_LOOT[actNum]?.table ?? [])];
  return [...new Set(ids)];
}

/** Un gardien ou un seigneur : un objet du butin du chapitre, ou (une fois sur cinq) un sort de barre de ta classe. */
function rollChapterLoot(run: RunState, itemsOnly = false): void {
  const pool = chapterLoot(run);
  const roll = random(run);
  const spells = itemsOnly ? [] : lootSpells(run.classId).filter((id) => !run.spells.includes(id) && !run.spellReserve.includes(id));
  if (roll < 0.2 && spells.length > 0) {
    run.pendingSpell = spells[Math.floor(random(run) * spells.length)];
    return;
  }
  const id = rollFrom(run, pool, []);
  if (id) run.pendingItem = id;
  else if (spells.length > 0) run.pendingSpell = spells[Math.floor(random(run) * spells.length)];
}

/** Un objet utile à ta classe, pas déjà porté, différent de `not` (null si la liste est vide). */
function rollFrom(run: RunState, pool: string[], not: (string | null)[]): string | null {
  const useful = notWorn(run, pool.map((id) => itemFor(id, run.classId, () => random(run))).filter((id) => !uselessFor(id, run.classId)));
  const left = useful.filter((id) => !not.includes(id));
  const list = left.length ? left : useful;
  return list.length ? list[Math.floor(random(run) * list.length)] : null;
}

function rollTable(run: RunState, table: string[], itemsOnly = false): void {
  const useful = notWorn(run, table.map((id) => itemFor(id, run.classId, () => random(run))).filter((id) => !uselessFor(id, run.classId)));
  const roll = Math.floor(random(run) * (useful.length + (itemsOnly ? 0 : 1)));
  const spells = itemsOnly ? [] : lootSpells(run.classId).filter((id) => !run.spells.includes(id) && !run.spellReserve.includes(id));
  if ((roll === useful.length || useful.length === 0) && spells.length > 0) run.pendingSpell = spells[Math.floor(random(run) * spells.length)];
  else if (useful.length > 0) run.pendingItem = useful[roll % useful.length];
}

/** Les épiques proposés après un seigneur (« Flammes et butin », décembre 2026 : 2 au lieu de 3). */
export const LORD_EPICS = 2;

/** Un objet « +1 énergie par tour ». */
export function isEnergyItem(id: string | null | undefined): boolean {
  return !!id && (ITEMS[id]?.fx.turnEnergy ?? 0) > 0;
}

/** Le bijou d'énergie déjà porté (on n'en porte qu'un ; une amulette d'énergie en plus reste permise). */
export function wornEnergyBijou(run: RunState): SlotKey | null {
  return (['bijou1', 'bijou2'] as SlotKey[]).find((k) => ITEMS[run.equipment[k] ?? '']?.slot === 'bijou' && isEnergyItem(run.equipment[k])) ?? null;
}

/** Le butin du seigneur : 2 épiques au choix (utiles à ta classe), au plus un objet d'énergie, jamais un 2ᵉ bijou d'énergie. */
function offerEpics(run: RunState, not: string[] = []): void {
  const energyBijou = !!wornEnergyBijou(run);
  const all = notWorn(run, [...new Set(BOSS_LOOT[run.act].epics.map((id) => itemFor(id, run.classId, () => random(run))))].filter((id) => !uselessFor(id, run.classId)))
    .filter((id) => !(energyBijou && ITEMS[id].slot === 'bijou' && isEnergyItem(id)));
  // La relance : d'autres épiques que ceux qu'on avait, s'il en reste assez.
  const fresh = all.filter((id) => !not.includes(id));
  const pool = fresh.length >= Math.min(LORD_EPICS, all.length) ? fresh : all;
  const picks: string[] = [];
  for (let i = 0; i < 60 && picks.length < LORD_EPICS && picks.length < pool.length; i++) {
    const id = pool[Math.floor(random(run) * pool.length)];
    if (picks.includes(id)) continue;
    if (isEnergyItem(id) && picks.some(isEnergyItem) && pool.some((x) => !isEnergyItem(x) && !picks.includes(x))) continue;
    picks.push(id);
  }
  run.rerolledHere = run.rerolledHere?.filter((k) => k === 'epiques') ?? [];
  run.rewardChoices = [];
  run.rewardTitle = 'Le butin du seigneur';
  run.rewardGold = 0;
  run.questNote = null;
  run.pendingItem = picks[0] ?? null;
  run.pendingAlts = picks.slice(1);
  run.bossStage = 'epic';
  run.screen = 'reward';
}

/** On entre dans l'acte suivant : nouvelle carte, PV au maximum, les bonus de l'acte précédent s'arrêtent. */
/**
 * Rentrer à la guilde après un seigneur (au lieu d'entrer dans le chapitre suivant) : l'expédition s'arrête,
 * l'objet emporté revient au coffre et on peut en déposer un. Ce n'est pas une victoire (ni difficulté ni bonus).
 */
export function returnToGuild(run: RunState): void {
  if (run.screen !== 'act') return;
  run.retreated = true;
  run.screen = 'victory';
}

/** L'expédition est-elle vraiment gagnée (Yzhar vaincu), et pas seulement rentrée à la guilde ? */
export function isFullVictory(run: RunState): boolean {
  return run.screen === 'victory' && !run.retreated;
}

export function startNextAct(run: RunState): boolean {
  if (run.screen !== 'act' || run.act >= lastActOf(run)) return false;
  run.floorsDone += run.path.length;
  run.act += 1;
  run.map = mapFor(run, run.act);
  run.position = null;
  run.path = [];
  updateQuest(run, 'carte');
  run.hp = run.maxHp;
  run.actBuffs = {};
  run.detour = false;
  run.bossStage = null;
  run.screen = 'map';
  return true;
}

/** L'arbre principal : celui qui a strictement le plus de points (null sans talent ou à égalité). */
export function mainTree(classId: string, talents: string[]): string | null {
  const counts = treesFor(classId).map((t) => ({ id: t.id, n: talents.filter((id) => t.tiers.flat().some((d) => d.id === id)).length }));
  const best = Math.max(0, ...counts.map((c) => c.n));
  const top = counts.filter((c) => c.n === best);
  return best > 0 && top.length === 1 ? top[0].id : null;
}

/** Guerrier : la posture de départ suit l'arbre principal (Armes ou aucun : Combat). */
export function startPosture(talents: string[]): Posture {
  const tree = mainTree('guerrier', talents);
  return tree === 'fureur' ? 'berserker' : tree === 'protection' ? 'defensive' : 'combat';
}

/** L'Aura de départ du Paladin, selon son arbre principal (Dévotion sans arbre principal). */
export function startAura(talents: string[]): AuraId {
  const tree = mainTree('paladin', talents);
  return tree === 'vindicte' ? 'vindicte' : tree === 'sacre_pal' ? 'concentration' : 'devotion';
}

/** Le paquet de départ, adapté à l'arbre principal (`starterSwaps` de la classe). */
export function starterDeckFor(classId: string, talents: string[]): string[] {
  const info = classInfo(classId);
  const deck = [...(info.starterDeck ?? [])];
  const tree = mainTree(classId, talents);
  const entry = tree ? info.starterSwaps?.[tree] : undefined;
  for (const swap of entry ? [entry].flat() : []) {
    for (let i = 0, n = 0; i < deck.length && n < swap.count; i++) {
      if (deck[i] === swap.from) {
        deck[i] = swap.to;
        n++;
      }
    }
  }
  return deck;
}

/** Les talents au début de la run : PV max, sorts de barre, carte épique dans le deck. */
function applyTalents(run: RunState, ids: string[]): void {
  run.talents = ids.filter((id) => TALENTS[id]);
  for (const id of run.talents) {
    const t = TALENTS[id];
    if (t.maxHp) {
      run.maxHp += t.maxHp;
      run.hp += t.maxHp;
    }
    if (t.spell && !run.spells.includes(t.spell)) run.spells.push(t.spell);
    if (t.card) run.deck.push({ uid: run.nextUid++, id: t.card, upgraded: false });
  }
}

/** La taille de la barre de sorts : 4 pour tout le monde ; jamais moins que les sorts donnés par les talents (ils ne sont pas retirés).
 *  Les anciens talents « Quatrième emplacement » (`barSlots`) n'ajoutent plus rien : à remplacer, une classe à la fois. */
export function barCapacity(run: RunState): number {
  const fromTalents = 1 + new Set(run.talents.map((id) => TALENTS[id]?.spell).filter(Boolean)).size;
  return Math.max(BAR_SLOTS, fromTalents);
}

/** Les effets de l'équipement porté, avec le renfort du Fantôme du forgeron. */
export function runGear(run: RunState): ItemEffects {
  const g = gearEffects(run.equipment, run.broken);
  // Les talents s'ajoutent aux effets de l'équipement.
  for (const id of run.talents ?? []) {
    for (const [k, v] of Object.entries(TALENTS[id]?.fx ?? {}) as [keyof ItemEffects, number][]) g[k] = (g[k] ?? 0) + v;
  }
  // Les bonus de l'acte en cours (Autel chromatique, sérum), ceux de la run (Veilleurs de l'Aurore) et l'Observatoire.
  for (const [k, v] of Object.entries(run.actBuffs ?? {}) as [keyof ItemEffects, number][]) g[k] = (g[k] ?? 0) + v;
  for (const [k, v] of Object.entries(run.runBuffs ?? {}) as [keyof ItemEffects, number][]) g[k] = (g[k] ?? 0) + v;
  // Un sort que deux talents donnent (les deux arbres) : une seule copie sur la barre, mais il se recharge 1 tour plus vite.
  const given = (run.talents ?? []).map((id) => TALENTS[id]?.spell).filter((s): s is string => !!s);
  const twice = (id: string) => given.filter((s) => s === id).length >= 2;
  // Sorts donnés par deux talents : recharge −1, et un bonus (« Le début du jeu »).
  if (twice('coup_de_pied')) { g.kickCd = 1; g.kickBonus = 6; }
  if (twice('marteau_jugement')) { g.hammerCd = 1; g.hammerStun = 1; }
  if (twice('feindre_mort')) { g.feignCd = 1; g.feignBlock = 8; }
  if ((run.stargazing ?? 0) > 0) g.seeTwoIntents = 1;
  if (run.tenebres) g.longStealth = 1; // Ténèbres (Voleur)
  if (run.weaponUpgrade && run.equipment.arme === run.weaponUpgrade && !run.broken.includes('arme')) {
    // Le renfort suit la famille de l'arme : les Sorts pour une arme d'incantation, les Attaques pour la mêlée.
    const fam = ITEMS[run.equipment.arme]?.family;
    if (fam === 'incant' || (!fam && ['mage', 'pretre', 'demoniste'].includes(run.classId))) g.spellBonus = (g.spellBonus ?? 0) + 2;
    else g.attackBonus = (g.attackBonus ?? 0) + 2;
  }
  return g;
}

/** Les contraintes de difficulté de la run. */
function mods(run: RunState) {
  return difficultyMods(run.difficulty ?? 0, run.expedition);
}

/** Ce que soigne le repos au feu de camp. */
export function campfireHealAmount(run: RunState): number {
  // Les Blessures s'effacent avant le soin : il se calcule sur les PV max rendus.
  const maxHp = run.maxHp + (run.woundHp ?? 0);
  return Math.min(maxHp - run.hp, Math.floor(maxHp * mods(run).campfireHeal));
}

export function currentNode(run: RunState) {
  return run.position === null ? null : run.map.nodes[run.position];
}

function pick<T>(run: RunState, list: T[]): T {
  return list[Math.floor(random(run) * list.length)];
}

// --- Déplacement sur la carte ---

export function chooseNode(run: RunState, nodeId: number): boolean {
  if (run.screen !== 'map') return false;
  if (!reachable(run.map, run.position).some((n) => n.id === nodeId)) return false;
  runCheck(run);
  run.position = nodeId;
  run.path.push(nodeId);
  const node = run.map.nodes[nodeId];
  logChoice(run, { t: 'noeud', e: stepOf(run), n: node.type });
  // Quête légendaire : une étape laissée derrière soi arrête la quête ; une case de quête porte son étape.
  run.questToast = null;
  updateQuest(run, 'pas');
  if (node.quest && legendaryOpen(run)) {
    const enc = questEncounter(node);
    if (enc) {
      // Comme tout gardien : s'il est le premier après la quête des Gardiens des Sources, il porte la rune.
      if (run.sourcesQuest === 'active') {
        run.sourcesQuest = 'rune';
        startEncounter(run, { ...enc, rune: true });
      } else {
        startEncounter(run, enc);
      }
    } else {
      run.eventId = node.quest.id;
      if (!run.seenEvents.includes(node.quest.id)) run.seenEvents.push(node.quest.id);
      run.eventOutcome = null;
      run.screen = 'event';
    }
    return true;
  }
  // La rivière de lave : le détour mène droit dans un pack difficile.
  const act = actDef(run.act);
  if (run.detour && node.type !== 'boss') {
    run.detour = false;
    startEncounter(run, { ...pick(run, act.hard), name: 'Le détour' });
    return true;
  }
  switch (node.type) {
    case 'combat':
      // Le Gong des Sables : la cité s'est réveillée, un pack difficile avec un ennemi de plus.
      if (run.gong) {
        run.gong = false;
        startEncounter(run, { ...pick(run, act.hard), name: 'Les échos du gong', extraEnemy: true });
        break;
      }
      startEncounter(run, pick(run, node.floor <= 3 ? act.easy : act.hard));
      break;
    case 'elite': {
      let enc = act.elites[(node.elite ?? Math.floor(random(run) * act.elites.length)) % act.elites.length];
      // Vaelith ne se libère qu'une fois par expédition.
      if (enc.loot === 'vaelith' && run.necro?.vaelith) enc = act.elites.find((e) => e.loot !== 'vaelith') ?? enc;
      // Quête des Gardiens des Sources : le premier boss secondaire affronté porte la rune.
      if (run.sourcesQuest === 'active') {
        run.sourcesQuest = 'rune';
        startEncounter(run, { ...enc, rune: true });
      } else {
        startEncounter(run, enc);
      }
      break;
    }
    case 'boss':
      if (run.act === 1 && run.sourcesQuest === 'done') startEncounter(run, { ...act.boss, weakened: true });
      else if (run.act === 2 && run.eggsLeft) startEncounter(run, { ...act.boss, extraAdds: 1 });
      else startEncounter(run, act.boss);
      break;
    case 'campfire':
      run.screen = 'campfire';
      run.campExtra = 0;
      run.rekindled = false;
      break;
    case 'shop':
      openShop(run);
      break;
    case 'chest':
      run.rewardChoices = [];
      run.rewardTitle = 'Coffre';
      run.rewardGold = 0;
      run.pendingItem = rollItem(run);
      // Trousseau de l'intendant : deux objets au choix.
      if (runGear(run).chestChoice) run.pendingAlts = [rollOther(run, [run.pendingItem])];
      run.screen = 'reward';
      break;
    case 'event': {
      // Un « ? » cache parfois un combat.
      const pool = Object.values(EVENTS).filter((e) => (e.act ?? 1) === run.act && !run.seenEvents.includes(e.id) && (e.available?.(run) ?? true) && !questHere(run, e.id));
      // Un événement de quête légendaire passe en premier (Ventor).
      const quest = pool.find((e) => !QUEST_EVENTS.includes(e.id) && (typeof e.quest === 'function' ? e.quest(run) : e.quest));
      if (quest) {
        run.eventId = quest.id;
        run.seenEvents.push(quest.id);
        run.eventOutcome = null;
        run.screen = 'event';
      } else if (node.hint !== 'event' && (node.hint === 'combat' || random(run) < 0.2 || pool.length === 0)) {
        startEncounter(run, pick(run, act.hidden ?? HIDDEN_FIGHTS));
      } else {
        const ev = pick(run, pool);
        run.eventId = ev.id;
        run.seenEvents.push(ev.id);
        run.eventOutcome = null;
        run.screen = 'event';
      }
      break;
    }
  }
  return true;
}

/** Un événement de quête légendaire ne sort pas d'un « ? » au hasard quand il est marqué sur la carte, ou quand c'est une étape de ta quête. */
function questHere(run: RunState, id: string): boolean {
  if (run.map.nodes.some((n) => n.quest?.id === id)) return true;
  // Ventor et l'Appel des éléments n'existent qu'en étape de quête.
  return (id === 'ventor' || id === 'appel') && legendaryOpen(run) && !!run.questTarget;
}

export function startEncounter(run: RunState, encounter: Encounter): void {
  // Le Rêve d'Yzhar : de la Folie au début du prochain combat.
  if (run.nextFolie) {
    encounter = { ...encounter, startFolie: (encounter.startFolie ?? 0) + run.nextFolie };
    run.nextFolie = 0;
  }
  run.encounter = encounter;
  run.entry = { hp: run.hp, deck: run.deck.map((c) => ({ ...c })), potions: [...run.potions] };
  run.combat = createCombat(encounter, run.deck, run.hp, run.maxHp, run.rng, run.nextUid, runGear(run), run.spells, mods(run), run.classId, { shards: run.shards ?? 0, pet: run.pet ?? 'diablotin' }, run.companion ?? 'loup', !run.reincarnated);
  // Guerrier : le combat commence dans la posture de l'arbre principal.
  if (run.classId === 'guerrier') run.combat.player.posture = startPosture(run.talents ?? []);
  if (run.classId === 'paladin') run.combat.aura = startAura(run.talents ?? []);
  // Druide : avec l'Équilibre en arbre principal, le combat commence en Forme astrale (le premier changement reste gratuit).
  if (run.classId === 'druide' && mainTree('druide', run.talents ?? []) === 'equilibre') {
    setForm(run.combat, 'astrale');
    run.combat.formStartFree = true;
    run.combat.log = run.combat.log.filter((l) => !l.startsWith('Tu prends la forme astrale'));
  }
  const braise = run.combat.gear?.flamePuissance ?? 0; // Braise du Souverain
  if (braise && run.wipesLeft > 0) {
    run.combat.player.puissance += braise * run.wipesLeft;
    run.combat.player.robustesse += braise * run.wipesLeft;
  }
  run.screen = 'combat';
}

function backToMap(run: RunState): void {
  // Après le seigneurs : le butin de boss, puis l'entrée dans l'acte suivant.
  if (run.bossStage === 'loot') {
    run.combat = null;
    run.pendingPotion = null;
    run.pendingSpell = null;
    offerEpics(run);
    return;
  }
  if (run.bossStage === 'epic') {
    run.pendingItem = null;
    run.pendingAlts = [];
    run.rewardChoices = [];
    run.bossStage = null;
    // Après le dernier boss : la victoire (son butin reste équipé, pour le coffre de la guilde).
    run.screen = run.act >= lastActOf(run) ? 'victory' : 'act';
    return;
  }
  run.combat = null;
  run.shop = null;
  run.rewardGold = 0;
  run.pendingItem = null;
  run.pendingAlts = [];
  run.pendingPotion = null;
  run.pendingSpell = null;
  run.questNote = null;
  run.rerolledHere = [];
  run.flameGained = false;
  run.rewardChoices = [];
  run.eventId = null;
  run.eventOutcome = null;
  run.screen = 'map';
  updateQuest(run, 'retour');
}

// --- Fin de combat ---

/** À appeler après chaque action de combat : gère la victoire et la défaite. */
export function afterCombatAction(run: RunState): void {
  const c = run.combat;
  if (!c || run.screen !== 'combat') return;
  run.rng = c.rng;
  run.nextUid = c.nextUid;
  // Démoniste : les éclats d'âme se gardent d'un combat à l'autre ; les Pierres de vie vont dans la ceinture.
  if (c.shards !== undefined) run.shards = c.shards;
  if (c.pet === 'diablotin' || c.pet === 'rodeur') run.pet = c.pet;
  // Chaman : la Réincarnation ne sert qu'une fois par run.
  if (c.ankhUsed) run.reincarnated = true;
  for (const id of c.newPotions ?? []) {
    const slot = run.potions.findIndex((p) => !p);
    if (slot >= 0) run.potions[slot] = id;
  }
  c.newPotions = [];
  // Voleur : Ténèbres reste active jusqu'à la fin de l\'expédition.
  if (c.tenebres) run.tenebres = true;
  // Prêtre : Bénédiction de vigueur (PV max pour toute la run).
  if (c.maxHpGain) {
    run.maxHp += c.maxHpGain;
    run.hp += c.maxHpGain;
    c.maxHpGain = 0;
  }
  // Les Flammes : tomber en brûle une, et on se relève dans le même combat.
  if (c.phase === 'defeat' && run.wipesLeft > 0) riseWithFlame(run, c);
  if (c.phase === 'victory' || c.phase === 'defeat') {
    // Les hauts faits : records et marques du combat (avant le journal, pour savoir si c'était le premier combat).
    // Le seigneur du combat (la Cloche est un « boss » qui accompagne le Sonneur : on prend le seigneur de l'expédition d'abord).
    const lords = EXPEDITIONS[expeditionOf(run)].lords;
    const lordId = c.enemies.find((e) => lords.includes(e.defId))?.defId ?? c.enemies.find((e) => ENEMIES[e.defId]?.boss)?.defId ?? null;
    foldCombat(run, c, lordId, !(run.choix ?? []).some((x) => x.t === 'combat'));
    // Le journal des choix : le résumé du combat.
    const kind = run.encounter?.kind ?? (currentNode(run)?.type ?? 'combat');
    logChoice(run, { t: 'combat', e: stepOf(run), n: run.encounter?.name ?? '?', k: String(kind), tours: c.turn, pv: Math.max(0, (run.entry?.hp ?? run.hp) - Math.max(0, c.player.hp)), fin: c.phase === 'victory' ? 'victoire' : 'chute', d: combatStats(c) });
    // Le Gobelin mimique a avalé de l'or.
    run.gold = Math.max(0, run.gold - (c.goldStolen ?? 0));
    c.goldStolen = 0;
  }
  if (c.phase === 'victory') {
    run.hp = Math.min(run.maxHp, c.player.hp + (runGear(run).healAfterCombat ?? 0));
    // Archives : les monstres vaincus.
    for (const e of c.enemies) if (e.dead && !e.gone) run.kills[e.defId] = (run.kills[e.defId] ?? 0) + 1;
    // Un boss secondaire (sa rencontre a une table de butin ; l'outil de test en lance hors de la carte).
    const eliteFight = currentNode(run)?.type === 'elite' || !!run.encounter?.loot;
    if (eliteFight) run.stats.elites += 1;
    else run.stats.combats += 1;
    // L'Observatoire : un combat de moins à voir les intentions. La fiole du laboratoire ne dure qu'un combat.
    if ((run.stargazing ?? 0) > 0) run.stargazing -= 1;
    delete run.actBuffs.startToxine;
    // Vaelith s'est libérée : elle te soigne et te laisse un objet rare (une fois par expédition).
    if (c.vaelithFreed) {
      (run.necro ??= {}).vaelith = true;
      run.hp = Math.min(run.maxHp, run.hp + 20);
    }
    if (currentNode(run)?.type === 'boss') {
      if (BOSS_LOOT[run.act]) {
        bossDefeated(run);
      } else {
        run.screen = 'victory';
        run.combat = null;
      }
    } else {
      const elite = eliteFight;
      const gold = Math.round((elite ? 25 + Math.floor(random(run) * 11) : 10 + Math.floor(random(run) * 11)) * mods(run).goldMult);
      run.gold += gold;
      offerCards(run, 'Victoire !', elite ? 'peu_commune' : 'commune');
      run.rewardGold = gold;
      // Un gardien : un objet du butin du chapitre, ou un sort de barre de ta classe.
      if (run.encounter?.loot) rollChapterLoot(run);
      if (random(run) < mods(run).potionChance) run.pendingPotion = rollPotion(run);
      const enc = run.encounter;
      if (enc?.goldReward) {
        const [min, max] = enc.goldReward;
        const extra = Math.round((min + Math.floor(random(run) * (max - min + 1))) * mods(run).goldMult);
        run.gold += extra;
        run.rewardGold += extra;
      }
      if (enc?.bonusItem && !run.pendingItem) run.pendingItem = rollItem(run, enc.bonusItem);
      // Quêtes
      if (enc?.rune && run.sourcesQuest === 'rune') {
        run.sourcesQuest = 'done';
        run.questNote = 'Eau des profondeurs : les Gardiens des Sources sont libres. Vulkhar commencera le combat affaibli.';
      }
      if (enc?.loot === 'ysolde' && run.classId === 'pretre' && run.equinoxe === 'baton' && legendaryOpen(run)) {
        run.equinoxe = 'larme';
        run.questNote = 'Larme d\'Ysolde : libérée, la dragonne laisse une pierre qui contient la lumière et l\'ombre. Au prochain feu de camp, tu pourras forger Équinoxe.';
      }
      // Le Marteau des ancêtres (Chaman) : Skarn laisse le Manche, l'épreuve des éléments bénit le marteau.
      if (enc?.loot === 'skarn' && run.classId === 'chaman' && run.marteau === 'tete' && legendaryOpen(run)) {
        run.marteau = 'manche';
        run.questNote = 'Manche en écaille de dragon : il s\'emboîte parfaitement dans la Tête du marteau. Les éléments t\'attendent derrière un « ? » du chapitre II pour l\'épreuve finale.';
      }
      if (enc?.marteau && run.classId === 'chaman' && run.marteau === 'manche' && legendaryOpen(run)) {
        putOn(run, 'marteau_ancetres', 'arme');
        run.marteau = 'forged';
        run.questNote = 'Le Marteau des ancêtres : les quatre éléments s\'inclinent et bénissent l\'arme. Elle remplace ton arme.';
      }
      // Corde-des-anciens (Chasseur) : les Trois Souffles laissent un Tendon de drake.
      if (enc?.loot === 'trois_souffles' && run.classId === 'chasseur' && run.corde === 'bois' && legendaryOpen(run)) {
        run.corde = 'tendon';
        run.questNote = 'Tendon de drake : le plus solide des trois Souffles. Au prochain feu de camp, tu pourras façonner Corde-des-anciens avec le Bois ancien.';
      }
      // L'Aurore ardente (Paladin) : la mort d'Ossyrax purifie la Lame ternie.
      if (enc?.loot === 'ossyrax' && run.classId === 'paladin' && run.aurore === 'lame' && legendaryOpen(run)) {
        run.aurore = 'purifiee';
        run.questNote = 'La Lame ternie : quand Ossyrax s\'effondre pour de bon, la nécromancie quitte la lame, qui se met à luire. Au prochain feu de camp, tu pourras rallumer l\'Aurore ardente.';
      }
      if (enc?.loot === 'zhaal' && ['mage', 'demoniste', 'druide'].includes(run.classId) && !run.veilleur && legendaryOpen(run)) {
        run.veilleur = 'fragment';
        run.questNote = 'Fragment du Veilleur : un éclat du bâton du premier gardien des arcanes. L\'esprit du Veilleur t\'attend dans un observatoire en ruine, au chapitre II.';
      }
      // Sillon d'orage (Voleur) : les deux Fermoirs de l'orage, sur Gorlok et sur le Baron Vossk.
      if ((enc?.loot === 'gorlok' || enc?.loot === 'vossk') && run.classId === 'voleur' && run.sillon !== 'deux' && run.sillon !== 'forged' && legendaryOpen(run)) {
        const side = enc.loot === 'gorlok' ? 'gauche' : 'droit';
        if (run.sillon !== side) {
          run.sillon = run.sillon ? 'deux' : side;
          run.questNote = run.sillon === 'deux'
            ? `Fermoir ${side} de l'orage : les deux fermoirs sont réunis. Ventor, le Prince des tempêtes, t'attend derrière un « ? » du ${chapterName(LEGENDARY_MIN_ACT)}.`
            : `Fermoir ${side} de l'orage : il en manque un, gardé par ${side === 'gauche' ? 'le Baron Vossk' : 'Gorlok le Fragmenté'}.`;
        }
      }
      // L'Aurore ardente (Paladin) : bénie par les Veilleurs, la lame s'embrase sur un gardien d'Irem.
      if (enc?.loot && run.act === 3 && run.classId === 'paladin' && run.aurore === 'benie' && legendaryOpen(run)) {
        putOn(run, 'aurore_ardente', 'arme');
        run.aurore = 'forged';
        run.questNote = 'L\'Aurore ardente : au dernier coup, la lame bénie par les Veilleurs s\'embrase d\'une lumière d\'aube. L\'Aurore ardente est équipée.';
      }
      if (enc?.loot === 'kragg' && run.brisemonts === 'lame' && legendaryOpen(run)) {
        run.brisemonts = 'coeur';
        run.questNote = `Cœur de la montagne : la pierre en fusion de Krâgg. Au premier feu de camp du ${chapterName(LEGENDARY_MIN_ACT)}, tu pourras reforger Brisemonts.`;
      }
    }
  } else if (c.phase === 'defeat') {
    // Plus de Flamme : l'expédition est finie.
    run.screen = 'gameover';
  }
}

/** Une Flamme brûle : Blessure (−10 % des PV max jusqu'au prochain repos), PV à 50 %, et le combat reprend. */
function riseWithFlame(run: RunState, c: NonNullable<RunState['combat']>): void {
  run.falls = fallsOf(run) + 1;
  run.wipesLeft -= 1;
  const phoenix = !!c.gear?.phoenix; // Cendre de phénix
  const wound = phoenix ? 0 : Math.max(1, Math.round(c.player.maxHp * WOUND_SHARE));
  c.player.maxHp -= wound;
  run.maxHp -= wound;
  run.woundHp = (run.woundHp ?? 0) + wound;
  const hp = Math.max(1, Math.ceil(c.player.maxHp * (phoenix ? 0.75 : RISE_HP)));
  riseFromFall(c, hp);
  const puissance = Math.max(0, ...c.enemies.filter((e) => !e.dead).map((e) => e.buffs.puissance ?? 0));
  c.riseNotice = { flames: run.wipesLeft, hp, wound, puissance };
  logChoice(run, { t: 'feu', e: stepOf(run), k: 'releve' });
}

// --- Récompenses ---

function rollRarity(run: RunState, min: Rarity): Rarity {
  const roll = random(run);
  // Boss secondaire : cartes peu communes et rares ; les épiques (normalement débloquées
  // par le dernier palier de talent) y apparaissent rarement, en attendant les talents.
  if (min === 'rare') return roll < 0.85 ? 'rare' : 'epique';
  if (min === 'peu_commune') return roll < 0.65 ? 'peu_commune' : roll < 0.92 ? 'rare' : 'epique';
  return roll < 0.6 ? 'commune' : roll < 0.9 ? 'peu_commune' : 'rare';
}

/** Une carte épique n'apparaît que si le palier 5 de son arbre est pris. */
function cardUnlocked(run: RunState, id: string): boolean {
  return !EPIC_CARDS.has(id) || run.talents.some((t) => TALENTS[t]?.card === id);
}

/** Les récompenses penchent vers les arbres où l'on a mis des points. */
function weightedCard(run: RunState, pool: string[]): string {
  const points = (id: string) => {
    const tree = treesFor(run.classId).find((t) => t.cards.includes(id));
    return tree ? run.talents.filter((t) => tree.tiers.flat().some((d) => d.id === t)).length : 0;
  };
  const weights = pool.map((id) => 1 + 0.5 * points(id));
  let r = random(run) * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

function offerCards(run: RunState, title: string, min: Rarity): void {
  const choices: string[] = [];
  let guard = 0;
  // Couronne de cendres : une carte de moins.
  // Niveau 16 de difficulté : 2 cartes au lieu de 3 (une au moins).
  const count = Math.max(1, (mods(run).rewardCards ?? 3) - (runGear(run).fewerCards ?? 0));
  while (choices.length < count && guard++ < 100) {
    const rarity = rollRarity(run, min);
    const pool = rewardPool(run.classId).filter((id) => CARDS[id].rarity === rarity && !choices.includes(id) && cardUnlocked(run, id));
    if (pool.length === 0) continue;
    choices.push(weightedCard(run, pool));
  }
  run.rewardChoices = choices;
  run.rewardTitle = title;
  run.rewardMin = min;
  run.rewardGold = 0;
  run.questNote = null;
  run.combat = null;
  run.screen = 'reward';
}

// --- Relances (« Flammes et butin », décembre 2026) ---

export type RerollKind = 'cartes' | 'objet' | 'epiques';
/** Le prix des relances successives de l'expédition ; au-delà, +35 or à chaque fois. */
export const REROLL_PRICES = [20, 35, 55, 80, 110];

/** Le prix de la prochaine relance (double pour les épiques d'un seigneur, +20 % comme le vendeur en difficulté 7). */
export function rerollPrice(run: RunState, kind: RerollKind): number {
  const n = run.rerolls ?? 0;
  const base = n < REROLL_PRICES.length ? REROLL_PRICES[n] : REROLL_PRICES[REROLL_PRICES.length - 1] + 35 * (n - REROLL_PRICES.length + 1);
  return Math.round(base * mods(run).shopMult) * (kind === 'epiques' ? 2 : 1);
}

/** Ce que l'écran propose et qu'on peut relancer (une fois par écran et par élément). */
export function rerollable(run: RunState, kind: RerollKind): boolean {
  if (run.screen !== 'reward' || (run.rerolledHere ?? []).includes(kind)) return false;
  if (kind === 'epiques') return run.bossStage === 'epic' && !!run.pendingItem;
  if (run.bossStage === 'epic') return false;
  if (kind === 'cartes') return run.rewardChoices.length > 0;
  const id = run.pendingItem;
  return !!id && run.pendingAlts.length === 0 && ITEMS[id]?.rarity !== 'legendaire';
}

export function canReroll(run: RunState, kind: RerollKind): boolean {
  return rerollable(run, kind) && run.gold >= rerollPrice(run, kind);
}

/** Relancer : de l'or contre un autre tirage (même rareté). Le prix monte pour toute l'expédition. */
export function rerollReward(run: RunState, kind: RerollKind): boolean {
  if (!canReroll(run, kind)) return false;
  const price = rerollPrice(run, kind);
  run.gold -= price;
  run.rerolls = (run.rerolls ?? 0) + 1;
  (run.rerolledHere ??= []).push(kind);
  logChoice(run, { t: 'relance', e: stepOf(run), k: kind, prix: price });
  if (kind === 'cartes') {
    const old = [...run.rewardChoices];
    const keep = { title: run.rewardTitle, gold: run.rewardGold, note: run.questNote, combat: run.combat };
    for (let i = 0; i < 5; i++) {
      offerCards(run, keep.title, run.rewardMin ?? 'commune');
      if (run.rewardChoices.some((id) => !old.includes(id))) break;
    }
    run.rewardGold = keep.gold;
    run.questNote = keep.note;
  } else if (kind === 'objet') {
    const cur = run.pendingItem!;
    const rarity = ITEMS[cur].rarity;
    const pool = chapterLoot(run).filter((id) => ITEMS[itemFor(id, run.classId)]?.rarity === rarity);
    const fromChapter = pool.some((id) => itemFor(id, run.classId) === cur);
    run.pendingItem = (fromChapter ? rollFrom(run, pool, [cur]) : null) ?? rollOther(run, [cur], rarity === 'epique' ? 'epique' : rarity === 'rare' ? 'rare' : 'commun');
  } else {
    const old = [run.pendingItem, ...run.pendingAlts].filter((x): x is string => !!x);
    offerEpics(run, old);
  }
  return true;
}

export function chooseReward(run: RunState, cardId: string | null): void {
  if (run.screen !== 'reward') return;
  if (run.rewardChoices.length) logChoice(run, { t: 'cartes', e: stepOf(run), o: [...run.rewardChoices], p: cardId && run.rewardChoices.includes(cardId) ? cardId : null });
  if (cardId && run.rewardChoices.includes(cardId)) {
    run.deck.push({ uid: run.nextUid++, id: cardId, upgraded: false });
  }
  backToMap(run);
}

// --- Vendeur gobelin ---

const PRICE_RANGE: Record<string, [number, number]> = {
  commune: [45, 55],
  peu_commune: [68, 82],
  rare: [135, 165],
};

export function servicePrice(count: number): number {
  return SERVICE_BASE_PRICE + SERVICE_PRICE_STEP * count;
}

function openShop(run: RunState): void {
  const rarities: Rarity[] = ['commune', 'commune', 'peu_commune', 'peu_commune', 'rare'];
  const cards: ShopCard[] = [];
  for (const rarity of rarities) {
    const pool = rewardPool(run.classId).filter((id) => CARDS[id].rarity === rarity && !cards.some((c) => c.id === id));
    if (pool.length === 0) continue;
    const id = pool[Math.floor(random(run) * pool.length)];
    const [min, max] = PRICE_RANGE[rarity];
    cards.push({ id, price: min + Math.floor(random(run) * (max - min + 1)), sold: false });
  }
  // La promo du jour : une carte à moitié prix.
  const promo = Math.floor(random(run) * cards.length);
  cards[promo].price = Math.floor(cards[promo].price / 2);
  const items: ShopCard[] = [];
  while (items.length < 2) {
    const id = rollItem(run);
    if (items.some((i) => i.id === id)) continue;
    const rare = ITEMS[id].rarity === 'rare';
    items.push({ id, price: rare ? 190 + Math.floor(random(run) * 41) : 120 + Math.floor(random(run) * 31), sold: false });
  }
  const potions: ShopCard[] = [];
  while (potions.length < 3) {
    const id = rollPotion(run);
    if (potions.some((p) => p.id === id)) continue;
    const rare = POTIONS[id].rarity === 'rare';
    potions.push({ id, price: rare ? 80 + Math.floor(random(run) * 21) : 50 + Math.floor(random(run) * 16), sold: false });
  }
  // Difficulté : le vendeur est plus cher.
  const m = mods(run).shopMult;
  if (m !== 1) for (const it of [...cards, ...items, ...potions]) it.price = Math.round(it.price * m);
  run.shop = { cards, items, potions, removeUsed: false, upgradeUsed: false };
  run.screen = 'shop';
}

export function buyCard(run: RunState, index: number): boolean {
  const item = run.shop?.cards[index];
  if (run.screen !== 'shop' || !item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price;
  item.sold = true;
  run.deck.push({ uid: run.nextUid++, id: item.id, upgraded: false });
  logChoice(run, { t: 'achat', e: stepOf(run), k: 'carte', id: item.id, prix: item.price });
  return true;
}

export function buyRemoval(run: RunState, uid: number): boolean {
  const price = servicePrice(run.removals);
  if (run.screen !== 'shop' || !run.shop || run.shop.removeUsed || run.gold < price) return false;
  const i = run.deck.findIndex((c) => c.uid === uid);
  if (i < 0) return false;
  logChoice(run, { t: 'achat', e: stepOf(run), k: 'retrait', id: run.deck[i].id, prix: price });
  runHfOf(run).removed += 1;
  run.deck.splice(i, 1);
  run.gold -= price;
  run.removals += 1;
  run.shop.removeUsed = true;
  return true;
}

export function buyUpgrade(run: RunState, uid: number): boolean {
  const price = servicePrice(run.upgradesBought);
  if (run.screen !== 'shop' || !run.shop || run.shop.upgradeUsed || run.gold < price) return false;
  const card = run.deck.find((c) => c.uid === uid);
  if (!card || card.upgraded) return false;
  card.upgraded = true;
  run.gold -= price;
  run.upgradesBought += 1;
  logChoice(run, { t: 'achat', e: stepOf(run), k: 'amelio', id: card.id, prix: price });
  run.shop.upgradeUsed = true;
  return true;
}

export function leaveShop(run: RunState): void {
  if (run.screen === 'shop') backToMap(run);
}

export function buyItem(run: RunState, index: number, slot: SlotKey): boolean {
  const item = run.shop?.items[index];
  if (run.screen !== 'shop' || !item || item.sold || run.gold < item.price) return false;
  if (!allowedSlots(run, item.id).includes(slot)) return false;
  run.gold -= item.price;
  item.sold = true;
  putOn(run, item.id, slot);
  logChoice(run, { t: 'achat', e: stepOf(run), k: 'objet', id: item.id, prix: item.price });
  return true;
}

// --- Équipement ---

/** Un objet au hasard parmi ceux des coffres et du vendeur (70 % communs, 30 % rares), ou un épique de boss. */
function rollItem(run: RunState, forced?: 'commun' | 'rare' | 'epique'): string {
  if (forced === 'epique') {
    const epics = notWorn(run, Object.values(BOSS_LOOT).flatMap((l) => l.epics).map((id) => itemFor(id, run.classId)).filter((id) => !uselessFor(id, run.classId)));
    return epics[Math.floor(random(run) * epics.length)];
  }
  const rarity = forced ?? (random(run) < 0.7 ? 'commun' : 'rare');
  // Les coffres et le vendeur ne proposent que des objets utiles à la classe.
  const pool = notWorn(run, COMMON_POOL.filter((id) => ITEMS[id].rarity === rarity && !uselessFor(id, run.classId)));
  return pool[Math.floor(random(run) * pool.length)];
}

/** Un objet différent de ceux de `not`. */
function rollOther(run: RunState, not: (string | null)[], forced?: 'commun' | 'rare' | 'epique'): string {
  let id = rollItem(run, forced);
  for (let i = 0; i < 30 && not.includes(id); i++) id = rollItem(run, forced);
  return id;
}

/** Ajuste le nombre d'emplacements de potion à l'équipement (Amulette de l'intendant). */
export function syncPotionSlots(run: RunState): void {
  const wanted = POTION_SLOTS + (runGear(run).potionSlots ?? 0);
  while (run.potions.length < wanted) run.potions.push(null);
  while (run.potions.length > wanted) {
    // On retire d'abord un emplacement vide ; sinon la dernière potion est perdue.
    const empty = run.potions.lastIndexOf(null);
    run.potions.splice(empty >= 0 ? empty : run.potions.length - 1, 1);
  }
}

/** Équipe un objet dans un emplacement, en remplaçant l'ancien. Ajuste les PV max. */
function putOn(run: RunState, itemId: string, slot: SlotKey): void {
  const old = run.equipment[slot];
  if (run.broken.includes(slot)) {
    // L'ancien objet était brisé : son bonus de PV max était déjà retiré.
    run.broken = run.broken.filter((k) => k !== slot);
  } else if (old) {
    const lost = ITEMS[old].fx.maxHp ?? 0;
    run.maxHp -= lost;
    run.hp = Math.min(run.hp, run.maxHp);
  }
  run.equipment[slot] = itemId;
  const gained = ITEMS[itemId].fx.maxHp ?? 0;
  run.maxHp += gained;
  run.hp += gained;
  syncPotionSlots(run);
}

/** Équipe l'objet trouvé (coffre ou butin de boss). */
/** `alt` : l'index de l'objet choisi parmi les autres propositions (Trousseau, Pari risqué). */
export function equipPending(run: RunState, slot: SlotKey, alt?: number): boolean {
  const id = alt === undefined ? run.pendingItem : run.pendingAlts[alt];
  if (!id || !allowedSlots(run, id).includes(slot)) return false;
  logChoice(run, { t: 'objet', e: stepOf(run), o: [run.pendingItem, ...run.pendingAlts].filter((x): x is string => !!x), p: id });
  putOn(run, id, slot);
  run.pendingItem = null;
  run.pendingAlts = [];
  return true;
}

/** Laisse l'objet trouvé. */
export function leavePending(run: RunState): void {
  if (run.pendingItem) logChoice(run, { t: 'objet', e: stepOf(run), o: [run.pendingItem, ...run.pendingAlts], p: null });
  run.pendingItem = null;
  run.pendingAlts = [];
}

/** Répare un objet brisé chez le vendeur. */
export function repairItem(run: RunState, slot: SlotKey): boolean {
  const id = run.equipment[slot];
  if (run.screen !== 'shop' || !id || !run.broken.includes(slot)) return false;
  const price = REPAIR_PRICE[ITEMS[id].rarity];
  if (run.gold < price) return false;
  logChoice(run, { t: 'achat', e: stepOf(run), k: 'reparation', id, prix: price });
  run.gold -= price;
  run.broken = run.broken.filter((k) => k !== slot);
  const gained = ITEMS[id].fx.maxHp ?? 0;
  run.maxHp += gained;
  run.hp += gained;
  syncPotionSlots(run);
  return true;
}

// --- Sorts de barre ---

/** Ajoute le sort trouvé à la barre : dans un emplacement libre, ou à la place du sort `replace` (qui part en réserve). */
export function learnSpell(run: RunState, replace?: number): boolean {
  const id = run.pendingSpell;
  if (!id) return false;
  if (replace === undefined) {
    if (run.spells.length >= barCapacity(run)) return false;
    run.spells.push(id);
  } else {
    if (!run.spells[replace]) return false;
    const out = run.spells[replace];
    run.spells[replace] = id;
    keepInReserve(run, out);
  }
  run.pendingSpell = null;
  return true;
}

/** Laisse le sort trouvé : il ne se perd pas, il part en réserve (on pourra le mettre sur la barre au feu de camp). */
export function leaveSpell(run: RunState): boolean {
  const id = run.pendingSpell;
  if (!id) return false;
  keepInReserve(run, id);
  run.pendingSpell = null;
  return true;
}

function keepInReserve(run: RunState, id: string): void {
  if (!run.spellReserve.includes(id) && !run.spells.includes(id)) run.spellReserve.push(id);
}

/** Au feu de camp (gratuit, ne compte pas comme l'action du feu) : met le sort de réserve `reserve` sur la barre.
 *  À la place du sort de l'emplacement `slot` (qui part en réserve), ou dans un emplacement libre (`slot` = nombre de sorts, barre non pleine). */
export function campfireSwapSpell(run: RunState, slot: number, reserve: number): boolean {
  if (run.screen !== 'campfire') return false;
  const incoming = run.spellReserve[reserve];
  if (!incoming) return false;
  if (run.spells[slot]) {
    const outgoing = run.spells[slot];
    run.spells[slot] = incoming;
    run.spellReserve[reserve] = outgoing;
  } else if (slot === run.spells.length && slot < barCapacity(run)) {
    run.spells.push(incoming);
    run.spellReserve.splice(reserve, 1);
  } else return false;
  return true;
}

// --- Potions ---

/** Une potion au hasard (75 % communes, 25 % rares). */
function rollPotion(run: RunState): string {
  const rarity = random(run) < 0.75 ? 'commun' : 'rare';
  const pool = POTION_IDS.filter((id) => POTIONS[id].rarity === rarity && !POTIONS[id].noDrop);
  return pool[Math.floor(random(run) * pool.length)];
}

function freePotionSlot(run: RunState): number {
  return run.potions.indexOf(null);
}

/** Peut-on boire cette potion maintenant ? En combat pendant son tour, ou hors combat pour un soin. */
export function canDrink(run: RunState, slot: number): boolean {
  const id = run.potions[slot];
  if (!id) return false;
  if (run.screen === 'combat') return run.combat?.phase === 'player';
  return !!POTIONS[id].heal && run.screen !== 'gameover' && run.screen !== 'victory' && run.hp < run.maxHp;
}

export function drinkPotion(run: RunState, slot: number): boolean {
  if (!canDrink(run, slot)) return false;
  const id = run.potions[slot]!;
  run.potions[slot] = null;
  if (run.screen === 'combat' && run.combat) {
    drinkInCombat(run.combat, id);
  } else {
    run.hp = Math.min(run.maxHp, run.hp + (POTIONS[id].heal ?? 0));
    runMark(run, 'potion');
  }
  return true;
}

export function discardPotion(run: RunState, slot: number): void {
  if (run.screen === 'combat' && run.combat?.phase !== 'player') return;
  run.potions[slot] = null;
}

/** Prend la potion trouvée : dans un emplacement libre, ou à la place de celle de `slot`. */
export function takePotion(run: RunState, slot?: number): boolean {
  const id = run.pendingPotion;
  if (!id) return false;
  const target = slot ?? freePotionSlot(run);
  if (target < 0 || target >= run.potions.length) return false;
  run.potions[target] = id;
  run.pendingPotion = null;
  return true;
}

export function buyPotion(run: RunState, index: number): boolean {
  const item = run.shop?.potions[index];
  if (run.screen !== 'shop' || !item || item.sold || run.gold < item.price) return false;
  const slot = freePotionSlot(run);
  if (slot < 0) return false;
  run.gold -= item.price;
  item.sold = true;
  run.potions[slot] = item.id;
  logChoice(run, { t: 'achat', e: stepOf(run), k: 'potion', id: item.id, prix: item.price });
  return true;
}

// --- Événements ---

/** Un choix d'événement est-il possible ? (null : oui ; sinon la raison) */
export function eventChoiceLock(run: RunState, choice: number): string | null {
  const ev = run.eventId ? EVENTS[run.eventId] : null;
  const ch = ev?.choices[choice];
  if (ch?.others && !ownsChoice(run, ch)) return null; // les autres classes ont leur petit gain
  return ch?.locked?.(run) ?? null;
}

function addCurse(run: RunState): void {
  run.deck.push({ uid: run.nextUid++, id: 'malediction', upgraded: false });
}

function upgradeRandom(run: RunState, count: number): string[] {
  const names: string[] = [];
  for (let i = 0; i < count; i++) {
    const pool = run.deck.filter((c) => !c.upgraded && !CARDS[c.id].unplayable);
    if (pool.length === 0) break;
    const card = pick(run, pool);
    card.upgraded = true;
    names.push(CARDS[card.id].name);
  }
  return names;
}

/** Un événement donne un objet : l'écran de butin s'ouvre. */
function itemReward(run: RunState, title: string, item: string, note: string): void {
  backToMap(run);
  run.rewardChoices = [];
  run.rewardTitle = title;
  run.rewardGold = 0;
  run.questNote = note || null;
  run.pendingItem = item;
  run.screen = 'reward';
}

/** Un événement propose 3 cartes rares de ta classe (une au choix). */
function rareCards(run: RunState, title: string): void {
  backToMap(run);
  const pool = rewardPool(run.classId).filter((id) => CARDS[id].rarity === 'rare');
  const choices: string[] = [];
  for (let i = 0; i < 30 && choices.length < 3 && choices.length < pool.length; i++) {
    const id = pick(run, pool);
    if (!choices.includes(id)) choices.push(id);
  }
  run.rewardChoices = choices;
  run.rewardTitle = title;
  run.rewardMin = 'rare';
  run.rewardGold = 0;
  run.screen = 'reward';
}

/** Affiche le résultat d'un événement avant de revenir à la carte. */
function outcome(run: RunState, text: string): void {
  run.eventOutcome = text;
}

export function resolveEvent(run: RunState, choice: number): void {
  if (run.screen !== 'event' || !run.eventId || run.eventOutcome) return;
  const ev = EVENTS[run.eventId];
  if (!ev?.choices[choice] || eventChoiceLock(run, choice)) return;
  logChoice(run, { t: 'evt', e: stepOf(run), id: ev.id, c: choice });
  const heal = (n: number) => { const before = run.hp; run.hp = Math.min(run.maxHp, run.hp + n); return run.hp - before; };
  const hurt = (n: number) => { run.hp = Math.max(1, run.hp - n); };

  const ch = ev.choices[choice];
  const other = !!ch.others && !ownsChoice(run, ch);
  switch (`${ev.id}:${choice}${other ? ':autre' : ''}`) {
    // Les choix de quête vus par les autres classes : un petit gain.
    case 'forge:0:autre':
      run.gold += 40;
      return outcome(run, 'Un vieux nain de passage reconnaît les runes et t\'achète la lame brisée : 40 or.');
    case 'trappeur:2:autre':
      return outcome(run, `Le vieux trappeur partage son ragoût de lézard. Tu récupères ${heal(12)} PV.`);
    case 'cercle:2:autre':
      run.maxHp += 4;
      run.hp += 4;
      return outcome(run, 'Les esprits acceptent ta prière et posent sur toi un souffle de vigueur. +4 PV max.');
    case 'chapelle:2:autre':
      run.gold += 40;
      return outcome(run, 'Sous les pierres de l\'autel, quelques pièces épargnées par la fonte : 40 or.');
    case 'fantome:1:autre':
      return outcome(run, `Tu salues le vieux forgeron. Son dernier souffle t'apaise : tu récupères ${heal(8)} PV.`);
    case 'fantome:1':
      return itemReward(run, 'Le fantôme du forgeron', rollItem(run, 'rare'), 'Ta prière libère le forgeron. En s\'effaçant, il laisse sur l\'enclume son dernier ouvrage.');
    case 'observatoire:0:autre':
      return outcome(run, `Le Veilleur te raconte les étoiles d'avant le feu. Tu récupères ${heal(15)} PV.`);
    case 'reliquaire:2:autre':
      run.gold += 60;
      return outcome(run, 'Au fond de la crypte, une relique oubliée par les pillards. Un marchand t\'en donnera 60 or.');
    case 'veilleurs:0:autre':
      return outcome(run, `Tu chasses avec les Veilleurs jusqu'à l'aube. Ils partagent leurs vivres : tu récupères ${heal(20)} PV.`);
    case 'sources:0':
      run.sourcesQuest = 'active';
      return outcome(run, 'Les Gardiens tracent une rune d\'eau sur ta lame. Le prochain gardien que tu affronteras portera la rune qui les enchaîne.');
    case 'sources:1':
      run.sourcesQuest = 'refused';
      return outcome(run, `Ils t'aspergent d'une eau fraîche. Tu récupères ${heal(10)} PV.`);
    case 'riviere:0':
      hurt(8);
      return outcome(run, 'Tu traverses en serrant les dents. Tu perds 8 PV.');
    case 'riviere:1':
      run.detour = true;
      return outcome(run, 'Le détour longe un nid de créatures de feu. Le prochain nœud sera un combat difficile.');
    case 'forge:0':
      run.brisemonts = 'lame';
      return outcome(run, 'Tu emportes la Lame brisée de Brisemonts. Pour la reforger, il te faut le Cœur de la montagne… que garde Krâgg le Mange-roche.');
    case 'forge:1': {
      hurt(6);
      const up = upgradeRandom(run, 2);
      return outcome(run, `Tu rallumes la forge et tu y passes un moment. Tu perds 6 PV. Cartes améliorées : ${up.join(', ') || 'aucune'}.`);
    }
    case 'forge:2':
      run.gold += 40;
      return outcome(run, 'Sous les gravats, une bourse oubliée : 40 or.');
    case 'trappeur:0': {
      const i = run.potions.findIndex((p) => p);
      if (i >= 0) run.potions[i] = null;
      run.maxHp += 6;
      run.hp += 6;
      return outcome(run, '« Merci, l\'ami. » Il te montre comment tenir dans le froid comme dans le feu. +6 PV max.');
    }
    case 'cercle:2':
      run.marteau = 'tete';
      return outcome(run, 'Les esprits des chamans d\'autrefois se rassemblent au centre du cercle. Quand ils s\'effacent, une lourde tête de marteau gravée des quatre éléments repose sur la pierre. « Il lui faut un manche digne de lui : l\'écaille d\'un gardien de couvée, dans l\'Aire de Vhaeryx. »');
    case 'appel:0':
      run.eventId = null;
      startEncounter(run, { kind: 'combat', name: 'L\'appel des éléments', enemies: ['gardien', 'etincelle', 'gardien'], marteau: true });
      return;
    case 'appel:1':
      return outcome(run, 'Tu laisses les éléments gronder sans toi. Le marteau reste muet dans ton sac.');
    case 'trappeur:2':
      run.corde = 'bois';
      return outcome(run, '« Un vrai chasseur, enfin ! » Il sort de sa besace un bâton noueux, dur comme la pierre : le Bois ancien, taillé dans le cœur d\'un arbre millénaire. « Il lui faut une corde digne de lui. Le tendon d\'un des Trois Souffles, dans l\'Aire de Vhaeryx, ferait l\'affaire. »');
    case 'cercle:0': {
      const i = run.deck.findIndex((c) => c.id === 'malediction');
      if (i >= 0) run.deck.splice(i, 1);
      return outcome(run, 'Les esprits murmurent, et le poids qui t\'accablait se dissipe. Une Malédiction quitte ton paquet.');
    }
    case 'cercle:1':
      return outcome(run, `Le silence des pierres t'apaise. Tu récupères ${heal(10)} PV.`);
    case 'chapelle:0':
      run.maxHp += 5;
      run.hp += 5;
      return outcome(run, 'Une chaleur douce t\'envahit. +5 PV max.');
    case 'chapelle:2':
      run.equinoxe = 'baton';
      return outcome(run, 'Sous les pierres de l\'autel, un bâton sans pierre, tiède sous les doigts : le Bâton nu. Il lui manque une pierre qui contient la lumière et l\'ombre… On dit qu\'une dragonne rouge, enchaînée dans l\'Aire de Vhaeryx, en garde une.');
    case 'chapelle:1':
      run.gold += 80;
      addCurse(run);
      return outcome(run, 'Tu remplis ta bourse : 80 or. Mais une ombre te suit désormais : une Malédiction rejoint ton paquet.');
    case 'fantome:0':
      hurt(10);
      run.weaponUpgrade = run.equipment.arme;
      return outcome(run, `Le forgeron guide tes mains. Tu perds 10 PV, mais ${ITEMS[run.equipment.arme!].name} inflige +2 dégâts pour le reste de la run.`);
    case 'gobelin:0':
      if (random(run) < 0.5) {
        backToMap(run);
        run.rewardChoices = [];
        run.rewardTitle = 'Le gobelin reconnaissant';
        run.rewardGold = 0;
        run.pendingItem = rollItem(run);
        run.screen = 'reward';
        return;
      }
      run.eventId = null;
      startEncounter(run, HIDDEN_FIGHTS.find((f) => f.enemies[0] === 'mimique')!);
      return;
    case 'gobelin:1':
      run.gold += 120;
      addCurse(run);
      return outcome(run, 'Tu repars avec le coffre sous le bras : 120 or. Les jurons du gobelin te suivent : une Malédiction rejoint ton paquet.');
    case 'fonceur:0':
      run.eventId = null;
      startEncounter(run, { ...pick(run, actDef(run.act).hard), name: 'Le joueur qui fonce', bonusItem: 'rare' });
      return;
    case 'source_chaude:0':
      return outcome(run, `L'eau brûlante te revigore. Tu récupères ${heal(15)} PV.`);
    case 'cadavre:0':
      hurt(6);
      run.eventId = null;
      offerCards(run, 'Le sac du raideur', 'commune');
      return;
    // --- Acte 2 ---
    case 'oeufs:0':
      run.eventId = null;
      startEncounter(run, { kind: 'combat', name: 'Les œufs de dragon', enemies: ['dragonnet', 'dragonnet', 'dragonnet', 'dragonnet'], bonusItem: 'commun' });
      return;
    case 'oeufs:1':
      run.eggsLeft = true;
      return outcome(run, 'Tu refermes doucement la porte. Derrière toi, une coquille craque.');
    case 'ventor:0':
      putOn(run, 'sillon_orage', 'arme');
      run.sillon = 'forged';
      return outcome(run, 'Tu brises les chaînes avec les deux fermoirs. Ventor se redresse, la foudre aux poings, et scelle l\'orage dans une lame : Sillon d\'orage. « Garde-la bien, petit voleur. Je viendrai la reprendre. »');
    case 'ventor:1':
      run.gold += 75;
      return outcome(run, 'Tu revends les fermoirs à un marchand peu regardant : 75 or. Au loin, le tonnerre gronde.');
    case 'observatoire:0':
      run.maxHp = Math.max(1, run.maxHp - 8);
      run.hp = Math.min(run.hp, run.maxHp);
      run.veilleur = 'tete';
      return outcome(run, '« Tu as su renoncer. C\'est le premier pas de la sagesse. » Le Veilleur te confie la Tête du bâton. Au prochain feu de camp, tu pourras lier les fragments. −8 PV max.');
    case 'observatoire:1':
      run.stargazing = 3;
      return outcome(run, 'Les étoiles s\'alignent. Pendant les 3 prochains combats, tu verras venir les coups de tes ennemis.');
    case 'observatoire:2':
      run.gold += 60;
      return outcome(run, 'Dans un tiroir du bureau de l\'astronome : 60 or.');
    case 'reliquaire:0': {
      const i = run.deck.findIndex((c) => c.id === 'malediction');
      if (i >= 0) run.deck.splice(i, 1);
      return outcome(run, 'Tu rends les reliques à leurs autels. Une Malédiction quitte ton paquet.');
    }
    case 'reliquaire:2':
      run.aurore = 'lame';
      return outcome(run, 'Au fond de la crypte, une épée dort sur un autel brisé, noircie par la nécromancie : la Lame ternie des Veilleurs de l\'Aurore. Elle frémit dans ta main. Pour la purifier, il faudra abattre le mort-vivant qui l\'a souillée : Ossyrax, le Drake ressuscité.');
    case 'reliquaire:1':
      run.gold += 100;
      addCurse(run);
      return outcome(run, 'Tu remplis ton sac : 100 or. Les prières oubliées te maudissent : une Malédiction rejoint ton paquet.');
    case 'laboratoire:0': {
      const roll = Math.floor(random(run) * 4);
      if (roll === 0) {
        run.maxHp += 6;
        run.hp += 6;
        return outcome(run, 'Une chaleur agréable : +6 PV max.');
      }
      if (roll === 1) return outcome(run, `Ton esprit s'éclaircit. Carte améliorée : ${upgradeRandom(run, 1).join(', ') || 'aucune'}.`);
      if (roll === 2) {
        hurt(8);
        return outcome(run, 'Ça brûle ! Tu perds 8 PV.');
      }
      run.actBuffs.startToxine = 3;
      return outcome(run, 'Un goût de métal… Tu auras la Toxine au début de ton prochain combat.');
    }
    case 'laboratoire:1': {
      let got = 0;
      for (let i = 0; i < 2; i++) {
        const slot = run.potions.findIndex((p) => !p);
        if (slot < 0) break;
        run.potions[slot] = rollPotion(run);
        got++;
      }
      return outcome(run, got > 0 ? `Tu glisses ${got} fiole${got > 1 ? 's' : ''} dans ta ceinture.` : 'Ta ceinture est pleine : tu ne peux rien emporter.');
    }
    case 'dragonnet_cage:0':
      backToMap(run);
      run.rewardChoices = [];
      run.rewardTitle = 'Le dragonnet libéré';
      run.rewardGold = 0;
      run.pendingItem = 'dragonnet_compagnie';
      run.screen = 'reward';
      return;
    case 'dragonnet_cage:1':
      run.gold += 90;
      return outcome(run, 'Le gobelin repart avec la cage sous le bras. Tu as 90 or, et un pincement au cœur.');
    case 'cobayes:0':
      run.maxHp = Math.max(1, run.maxHp - 6);
      run.hp = Math.min(run.hp, run.maxHp);
      run.gold += 100;
      return outcome(run, 'Le gobelin remplit ses fioles avec un sourire gourmand. −6 PV max, +100 or.');
    case 'cobayes:1':
      run.gold -= 60;
      run.actBuffs.startPuissance = (run.actBuffs.startPuissance ?? 0) + 1;
      return outcome(run, 'Le sérum pique. Jusqu\'à la fin du chapitre, tu commences chaque combat avec 1 Puissance.');
    case 'autel:0':
      run.actBuffs.startPuissance = (run.actBuffs.startPuissance ?? 0) + 1;
      run.maxHp = Math.max(1, run.maxHp - 5);
      run.hp = Math.min(run.hp, run.maxHp);
      return outcome(run, 'Le sang rouge te brûle les veines. +1 Puissance au début de chaque combat du chapitre, −5 PV max.');
    case 'autel:1':
      run.actBuffs.firstTurnDraw = (run.actBuffs.firstTurnDraw ?? 0) + 1;
      run.actBuffs.potionSlots = (run.actBuffs.potionSlots ?? 0) - 1;
      syncPotionSlots(run);
      return outcome(run, 'Le sang bleu t\'éclaircit l\'esprit. Pioche 1 carte de plus au premier tour, mais un emplacement de potion de moins, jusqu\'à la fin du chapitre.');
    case 'autel:2':
      run.actBuffs.healAfterCombat = (run.actBuffs.healAfterCombat ?? 0) + 3;
      return outcome(run, 'Le sang vert apaise tes blessures : 3 PV après chaque combat gagné, jusqu\'à la fin du chapitre.');
    case 'autel:3':
      run.actBuffs.attackBonus = (run.actBuffs.attackBonus ?? 0) + 2;
      run.actBuffs.spellBonus = (run.actBuffs.spellBonus ?? 0) + 2;
      run.actBuffs.extraHurt = (run.actBuffs.extraHurt ?? 0) + 2;
      return outcome(run, 'Le sang noir te rend féroce : +2 dégâts, mais tu subis 2 dégâts de plus par attaque, jusqu\'à la fin du chapitre.');
    case 'fantome_raideur:0':
      addCurse(run);
      backToMap(run);
      run.rewardChoices = [];
      run.rewardTitle = 'L\'équipement du raideur';
      run.rewardGold = 0;
      run.pendingItem = rollItem(run);
      run.screen = 'reward';
      return;
    case 'fantome_raideur:1':
      return outcome(run, `Le fantôme s'apaise et disparaît. Tu récupères ${heal(12)} PV.`);
    // --- Acte 3 ---
    case 'gong:0':
      run.gong = true;
      return itemReward(run, 'Le gong des Sables', rollItem(run, 'epique'), 'Le gong résonne dans toute la cité. Un éclat de bronze se détache… et quelque chose se réveille au loin.');
    case 'veilleurs:0':
      run.aurore = 'benie';
      return outcome(run, 'Les Veilleurs posent la Lame ternie sur leur autel et prient jusqu\'à l\'aube. La nécromancie recule, mais la flamme attend encore. Vaincs un gardien d\'Irem : la lame s\'embrasera.');
    case 'veilleurs:1':
      run.runBuffs.undeadBonus = (run.runBuffs.undeadBonus ?? 0) + 3;
      return outcome(run, 'Leur capitaine trace un soleil sur ton front. Tes Attaques infligent +3 dégâts aux Morts-vivants, jusqu\'à la fin de l\'expédition.');
    case 'veilleurs:2': {
      const options = run.map.nodes.filter((n) => n.type === 'event' && !run.path.includes(n.id) && !n.hint);
      if (options.length === 0) return outcome(run, 'Leur éclaireur hausse les épaules : il ne reste rien à révéler sur ton chemin.');
      const node = pick(run, options);
      node.hint = random(run) < 0.3 ? 'combat' : 'event';
      return outcome(run, `Leur éclaireur pointe un « ? » de l'étage ${node.floor + 1} : ${node.hint === 'combat' ? 'il cache un combat' : 'c\'est un vrai événement, sans combat'}. Il est marqué sur ta carte.`);
    }
    case 'oasis:0':
      return outcome(run, `L'eau est fraîche et douce. Tu récupères ${heal(20)} PV.`);
    case 'oasis:1': {
      let got = 0;
      for (let i = 0; i < 2; i++) {
        const slot = run.potions.findIndex((p) => !p);
        if (slot < 0) break;
        run.potions[slot] = 'potion_soins';
        got++;
      }
      return outcome(run, got > 0 ? `Tu remplis ${got} gourde${got > 1 ? 's' : ''} : ${got} Potion${got > 1 ? 's' : ''} de soins.` : 'Ta ceinture est pleine : tu ne peux rien emporter.');
    }
    case 'oasis:2': {
      const n = run.deck.filter((c) => c.id === 'malediction').length;
      run.deck = run.deck.filter((c) => c.id !== 'malediction');
      return outcome(run, `L'eau emporte ce qui te pesait : ${n} Malédiction${n > 1 ? 's quittent' : ' quitte'} ton paquet.`);
    }
    case 'bibliotheque:0':
      hurt(8);
      return rareCards(run, 'La bibliothèque engloutie');
    case 'bibliotheque:1': {
      let got = 0;
      for (let i = 0; i < 2; i++) {
        const slot = run.potions.findIndex((p) => !p);
        if (slot < 0) break;
        run.potions[slot] = rollPotion(run);
        got++;
      }
      return outcome(run, got > 0 ? `Derrière les tablettes, ${got} fiole${got > 1 ? 's' : ''} oubliée${got > 1 ? 's' : ''}.` : 'Ta ceinture est pleine : tu ne peux rien emporter.');
    }
    case 'statue:0': {
      const epics = Object.values(CARDS).filter((d) => d.rarity === 'epique' && (d.classId ?? 'guerrier') === run.classId).map((d) => d.id);
      const id = epics.length > 0 ? pick(run, epics) : null;
      if (id) run.deck.push({ uid: run.nextUid++, id, upgraded: false });
      run.actBuffs.startFolie = (run.actBuffs.startFolie ?? 0) + 3;
      return outcome(run, `La statue te murmure un secret : ${id ? CARDS[id].name : 'rien'} rejoint ton paquet. Mais sa voix ne te quitte plus : 3 Folie au début de chaque combat du chapitre.`);
    }
    case 'statue:1':
      hurt(6);
      run.gold += 80;
      return outcome(run, 'La pierre éclate. Des éclats t\'entaillent les bras (−6 PV), mais les yeux de la statue étaient en or : 80 or.');
    case 'marchand_sables:0': {
      const old = tradeable(run);
      if (!old) break;
      const key = SLOT_KEYS.find((k) => run.equipment[k] === old)!;
      const target = ITEMS[old].rarity === 'commun' ? 'rare' : 'epique';
      const slot = ITEMS[old].slot;
      const pool = target === 'epique'
        ? Object.values(BOSS_LOOT).flatMap((l) => l.epics).filter((id) => ITEMS[id].slot === slot && !uselessFor(id, run.classId))
        : COMMON_POOL.filter((id) => ITEMS[id].rarity === 'rare' && ITEMS[id].slot === slot && !uselessFor(id, run.classId));
      if (pool.length === 0) return outcome(run, 'Le nomade examine ton objet, puis secoue la tête : il n\'a rien de mieux pour cet emplacement.');
      const neu = pick(run, pool);
      run.equipment[key] = null;
      putOn(run, neu, key);
      return outcome(run, `Le nomade prend ${ITEMS[old].name} et te tend ${ITEMS[neu].name} (${target === 'epique' ? 'épique' : 'rare'}).`);
    }
    case 'marchand_sables:1':
      run.gold -= 120;
      return rareCards(run, 'Le marchand des sables');
    case 'tombeau:0':
      run.eventId = null;
      startEncounter(run, { kind: 'combat', name: 'Le tombeau du roi', enemies: ['momie', 'momie', 'momie'], bonusItem: 'rare', goldReward: [100, 100] });
      return;
    case 'tombeau:1':
      run.maxHp += 5;
      run.hp += 5;
      return outcome(run, 'Tu murmures une prière pour le roi oublié. Le grattement cesse, et une paix étrange t\'envahit : +5 PV max.');
    case 'reve:0': {
      const names = upgradeRandom(run, 3);
      run.nextFolie = (run.nextFolie ?? 0) + 4;
      return outcome(run, `Dans le rêve, tes gestes deviennent parfaits. Cartes améliorées : ${names.join(', ') || 'aucune'}. Mais tu te réveilles la tête pleine de murmures : 4 Folie au début du prochain combat.`);
    }
    case 'reve:1':
      hurt(6);
      return outcome(run, 'Tu te mords la langue jusqu\'au sang pour te réveiller. Tu perds 6 PV, mais tu gardes la tête claire.');
    // --- La Nécropole céleste ---
    case 'chapelle_veilleurs:0':
      run.runBuffs.undeadBonus = (run.runBuffs.undeadBonus ?? 0) + 3;
      return outcome(run, 'Tu passes tes armes dans la flamme de la lampe. Elles infligent +3 dégâts aux Morts-vivants, jusqu\'à la fin de l\'expédition.');
    case 'chapelle_veilleurs:1':
      return outcome(run, `Tu dors quelques heures à l'abri du vent. Tu récupères ${heal(20)} PV.`);
    case 'chien_os:0': {
      const starters = run.deck.filter((c) => CARDS[c.id].rarity === 'depart');
      const bone = starters.length ? pick(run, starters) : null;
      if (bone) run.deck.splice(run.deck.indexOf(bone), 1);
      run.actBuffs.startAoe = (run.actBuffs.startAoe ?? 0) + 3;
      (run.necro ??= {}).dog = true;
      return outcome(run, `${bone ? `Tu lui jettes ${CARDS[bone.id].name}. ` : ''}Le chien d'os te suit en remuant la queue : il mordra chaque ennemi (3 dégâts) au début de tes combats de ce chapitre.`);
    }
    case 'chien_os:1':
      run.gold += 30;
      return outcome(run, 'Le chien d\'os détale en laissant tomber une bourse rongée : 30 or.');
    case 'pont_effondre:0':
      if (random(run) < 0.5) return itemReward(run, 'De l\'autre côté du pont', rollItem(run, 'rare'), 'Tu retombes de justesse sur les vertèbres du pont. Le coffre d\'os s\'ouvre sous ta main.');
      hurt(10);
      return outcome(run, 'Ton pied glisse sur une vertèbre. Tu te rattrapes au dernier moment, mais tu perds 10 PV.');
    case 'pont_effondre:1':
      run.eventId = null;
      startEncounter(run, { kind: 'combat', name: 'Le sentier de la falaise', enemies: ['archer_os', 'squelette_pont', 'archer_os'], bonusItem: 'rare' });
      return;
    case 'table_dissection:0': {
      const names: string[] = [];
      for (let i = 0; i < 2; i++) {
        const starters = run.deck.filter((c) => CARDS[c.id].rarity === 'depart');
        if (!starters.length) break;
        const card = pick(run, starters);
        run.deck.splice(run.deck.indexOf(card), 1);
        names.push(CARDS[card.id].name);
      }
      return outcome(run, names.length ? `Deux coups de scalpel, propres. Retirées de ton paquet : ${names.join(', ')}.` : 'Il ne reste rien à retirer.');
    }
    case 'table_dissection:1': {
      const pool = run.deck.filter((c) => CARDS[c.id].rarity !== 'depart' && !CARDS[c.id].unplayable);
      const model = pool.length ? pick(run, pool) : pick(run, run.deck);
      run.deck.push({ uid: run.nextUid++, id: model.id, upgraded: model.upgraded });
      run.maxHp = Math.max(1, run.maxHp - 8);
      run.hp = Math.min(run.hp, run.maxHp);
      return outcome(run, `Le fil d'argent coud une copie de ${CARDS[model.id].name} dans ton paquet. Il t'en coûte 8 PV max.`);
    }
    case 'table_dissection:2':
      return outcome(run, 'Tu laisses les outils là où ils sont.');
    case 'cuves:0':
      run.eventId = null;
      startEncounter(run, { kind: 'combat', name: 'La cuve renversée', enemies: ['assemblage', 'assemblage'], bonusItem: 'epique' });
      return;
    case 'cuves:1':
      return outcome(run, 'Tu passes devant les cuves sans les regarder. Une silhouette te suit des yeux.');
    case 'apothicaire:0':
      run.maxHp += 6;
      return outcome(run, `La sève a un goût de terre et de fer. +6 PV max, et tu récupères ${heal(6)} PV.`);
    case 'apothicaire:1':
      run.gold += 50;
      return outcome(run, 'Un gobelin de passage t\'en donne 50 or sans poser de question.');
    case 'champion_glace:0':
      run.eventId = null;
      startEncounter(run, actDef(13).elites.find((e) => e.loot === 'vaelith')!);
      return;
    case 'champion_glace:1':
      addCurse(run);
      return itemReward(run, 'L\'arme gelée', rollItem(run, 'rare'), 'Tu arraches l\'arme à la glace. Le froid te mord la main, et il ne te lâche plus.');
    case 'trone_vide:0':
      run.runBuffs.startPuissance = (run.runBuffs.startPuissance ?? 0) + 1;
      run.maxHp = Math.max(1, run.maxHp - 10);
      run.hp = Math.min(run.hp, run.maxHp);
      return outcome(run, 'Le froid monte dans tes os et y reste. +1 Puissance au début de chaque combat, −10 PV max.');
    case 'trone_vide:1':
      run.gold += 70;
      return outcome(run, 'Le trône vole en éclats. Tu ramasses les plus beaux : 70 or.');
    case 'ames_perdues:0':
      run.maxHp += 4;
      return outcome(run, `Tu leur montres le chemin des ponts. En partant, elles te laissent un peu de chaleur : +4 PV max, et tu récupères ${heal(15)} PV.`);
    case 'ames_perdues:1': {
      hurt(8);
      const names = upgradeRandom(run, 2);
      return outcome(run, `Leur savoir te traverse comme une lame de froid. Tu perds 8 PV. Cartes améliorées : ${names.join(', ') || 'aucune'}.`);
    }
    case 'fantome_raideur3:0':
      addCurse(run);
      return itemReward(run, 'L\'équipement du raideur', rollItem(run), '');
    case 'fantome_raideur3:1':
      return outcome(run, `Le fantôme s'apaise et s'enfonce dans le sable. Tu récupères ${heal(15)} PV.`);
    case 'fonceur3:0':
      run.eventId = null;
      startEncounter(run, { ...pick(run, actDef(run.act).hard), name: 'Le joueur qui fonce', bonusItem: 'epique' });
      return;
    case 'fonceur2:0':
      run.eventId = null;
      startEncounter(run, { ...pick(run, actDef(run.act).hard), name: 'Le joueur qui fonce', bonusItem: 'rare' });
      return;
  }
  backToMap(run);
}

/** Quitte l'écran d'événement après avoir lu le résultat. */
export function leaveEvent(run: RunState): void {
  if (run.screen === 'event') backToMap(run);
}

// --- Le compagnon du Chasseur (avant Brégan) ---

/** Le Chasseur choisit son compagnon au départ de l'expédition, puis Brégan propose ses bonus. */
export function offerCompanion(run: RunState): void {
  if (run.classId !== 'chasseur') {
    offerBlessing(run);
    return;
  }
  run.screen = 'companion';
}

export function chooseCompanion(run: RunState, id: CompanionId): boolean {
  if (run.screen !== 'companion' || !['loup', 'ours', 'raptor'].includes(id)) return false;
  run.companion = id;
  offerBlessing(run);
  return true;
}

// --- Bénédiction d'entrée : Brégan le Passeur ---

/** Au tout début de la run, Brégan propose 4 bonus au hasard. */
export function offerBlessing(run: RunState): void {
  const ids = Object.keys(BLESSINGS);
  const choices: string[] = [];
  while (choices.length < 4) {
    const id = pick(run, ids);
    if (!choices.includes(id)) choices.push(id);
  }
  run.blessings = choices;
  run.screen = 'blessing';
}

/** Choisit un bonus de Brégan. `uid` : la carte retirée (Allègement). */
export function chooseBlessing(run: RunState, id: string, uid?: number): boolean {
  if (run.screen !== 'blessing' || !run.blessings.includes(id)) return false;
  if (id === 'allegement' && !run.deck.some((c) => c.uid === uid)) return false;
  run.blessings = [];
  run.screen = 'map';
  logChoice(run, { t: 'benediction', id });
  switch (id) {
    case 'provisions':
      run.maxHp += 8;
      run.hp += 8;
      break;
    case 'bourse':
      run.gold += 100;
      break;
    case 'potions':
      for (let i = 0; i < 2; i++) {
        const slot = run.potions.indexOf(null);
        if (slot >= 0) run.potions[slot] = rollPotion(run);
      }
      break;
    case 'entrainement':
      upgradeRandom(run, 2);
      break;
    case 'allegement':
      if (run.deck.some((c) => c.uid === uid)) runHfOf(run).removed += 1;
      run.deck = run.deck.filter((c) => c.uid !== uid);
      break;
    case 'marche':
      addCurse(run);
      run.gold += 200;
      break;
    case 'pret':
    case 'pari': {
      if (id === 'pari') {
        const lost = Math.floor(run.maxHp * 0.1);
        run.maxHp -= lost;
        run.hp = Math.min(run.hp, run.maxHp);
      }
      run.rewardChoices = [];
      run.rewardGold = 0;
      run.rewardTitle = id === 'pari' ? 'Le pari de Brégan' : 'L\'équipement de prêt';
      const rarity = id === 'pari' ? 'rare' : 'commun';
      run.pendingItem = rollItem(run, rarity);
      if (id === 'pari') {
        const second = rollOther(run, [run.pendingItem], 'rare');
        run.pendingAlts = [second, rollOther(run, [run.pendingItem, second], 'rare')];
      }
      run.screen = 'reward';
      break;
    }
  }
  return true;
}

// --- Feu de camp : reforger Brisemonts ---

/** Peut-on reforger Brisemonts ici ? Il faut la Lame et le Cœur, et être au moins au chapitre II. */
export function canReforge(run: RunState): boolean {
  return run.screen === 'campfire' && run.brisemonts === 'coeur' && run.act >= LEGENDARY_MIN_ACT;
}

/** Au feu de camp, avec la Lame brisée et le Cœur de la montagne : Brisemonts est reforgée et équipée. */
export function campfireReforge(run: RunState): boolean {
  if (!canReforge(run)) return false;
  putOn(run, 'brisemonts', 'arme');
  run.brisemonts = 'forged';
  leaveCampfire(run);
  return true;
}

// --- Feu de camp : lier les fragments du Bâton du Veilleur (Mage) ---

/** Peut-on lier les fragments ici ? Il faut la Tête du bâton, et une carte rare à sacrifier (Mage), 3 éclats d'âme (Démoniste)
 *  ou un objet porté (hors arme) à rendre à la terre (Druide). */
export function canBindStaff(run: RunState): boolean {
  if (run.screen !== 'campfire' || run.veilleur !== 'tete' || run.act < LEGENDARY_MIN_ACT) return false;
  if (run.classId === 'druide') return druidOfferings(run).length > 0;
  return run.classId === 'demoniste' ? run.shards >= 3 : run.deck.some((c) => CARDS[c.id].rarity === 'rare');
}

/** Les objets que le Druide peut rendre à la terre (tout ce qu'il porte, sauf l'arme : le bâton la remplace). */
export function druidOfferings(run: RunState): SlotKey[] {
  return SLOT_KEYS.filter((k) => k !== 'arme' && run.equipment[k]);
}

/** Le Druide rend un objet à la terre : le Bâton du Veilleur (version Druide) est équipé. */
export function campfireBindStaffDruid(run: RunState, slot: SlotKey): boolean {
  if (run.classId !== 'druide' || !canBindStaff(run) || !druidOfferings(run).includes(slot)) return false;
  const old = run.equipment[slot]!;
  // L'objet emporte ses PV max avec lui (sauf s'il était brisé : ils étaient déjà retirés).
  if (!run.broken.includes(slot)) {
    run.maxHp -= ITEMS[old].fx.maxHp ?? 0;
    run.hp = Math.min(run.hp, run.maxHp);
  }
  run.equipment[slot] = null;
  run.broken = run.broken.filter((k) => k !== slot);
  putOn(run, 'baton_veilleur_druide', 'arme');
  run.veilleur = 'forged';
  runMark(run, 'sc_retour_terre');
  leaveCampfire(run);
  return true;
}

/** Scelle le Bâton du Veilleur, qui est équipé : le Mage sacrifie une carte rare, le Démoniste 3 éclats d'âme. */
export function campfireBindStaff(run: RunState, uid?: number): boolean {
  if (!canBindStaff(run)) return false;
  if (run.classId === 'demoniste') {
    run.shards -= 3;
    putOn(run, 'baton_veilleur_demo', 'arme');
    run.veilleur = 'forged';
    leaveCampfire(run);
    return true;
  }
  const i = run.deck.findIndex((c) => c.uid === uid && CARDS[c.id].rarity === 'rare');
  if (i < 0) return false;
  run.deck.splice(i, 1);
  runHfOf(run).removed += 1;
  putOn(run, 'baton_veilleur', 'arme');
  run.veilleur = 'forged';
  leaveCampfire(run);
  return true;
}

// --- Feu de camp : le Rituel de l'équinoxe (Prêtre) ---

export function canForgeEquinoxe(run: RunState): boolean {
  return run.screen === 'campfire' && run.equinoxe === 'larme' && run.act >= LEGENDARY_MIN_ACT;
}

/** Le Prêtre sertit la Larme d'Ysolde : Équinoxe est équipée. */
export function campfireEquinoxe(run: RunState): boolean {
  if (!canForgeEquinoxe(run)) return false;
  putOn(run, 'equinoxe', 'arme');
  run.equinoxe = 'forged';
  leaveCampfire(run);
  return true;
}

// --- Feu de camp : l'Aurore ardente (Paladin) ---

export function canForgeAurore(run: RunState): boolean {
  return run.screen === 'campfire' && run.aurore === 'purifiee' && run.act >= LEGENDARY_MIN_ACT;
}

/** Le Paladin rallume la flamme de la lame purifiée : l'Aurore ardente est équipée. */
export function campfireAurore(run: RunState): boolean {
  if (!canForgeAurore(run)) return false;
  putOn(run, 'aurore_ardente', 'arme');
  run.aurore = 'forged';
  leaveCampfire(run);
  return true;
}

// --- Feu de camp : Corde-des-anciens (Chasseur) ---

export function canForgeCorde(run: RunState): boolean {
  return run.screen === 'campfire' && run.corde === 'tendon' && run.act >= LEGENDARY_MIN_ACT;
}

/** Le Chasseur tend le Tendon de drake sur le Bois ancien : Corde-des-anciens est équipée. */
export function campfireCorde(run: RunState): boolean {
  if (!canForgeCorde(run)) return false;
  putOn(run, 'corde_anciens', 'arme');
  run.corde = 'forged';
  leaveCampfire(run);
  return true;
}

// --- Ancienne chute (sauvegardes d'avant les Flammes) ---

/** Les PV au moment de se relever sur l'ancien écran de chute : ceux d'entrée dans le combat, 50 % des PV max au moins. */
export const RETRY_MIN_HP = 0.5;
export function retryHp(run: RunState): number {
  return Math.min(run.maxHp, Math.max(run.entry?.hp ?? run.maxHp, Math.ceil(run.maxHp * RETRY_MIN_HP)));
}

/**
 * Une expédition sauvegardée sur l'ancien écran « Tu es tombé ! » (avant les Flammes, décembre 2026) :
 * une Flamme brûle et le combat recommence, sans facture ni objet brisé.
 */
export function retryAfterWipe(run: RunState): void {
  if (run.screen !== 'wipe' || !run.entry || !run.encounter || run.wipesLeft <= 0) return;
  run.wipesLeft -= 1;
  run.hp = retryHp(run);
  run.deck = run.entry.deck.map((c) => ({ ...c }));
  if (run.entry.potions) run.potions = [...run.entry.potions];
  syncPotionSlots(run);
  startEncounter(run, run.encounter);
}

export function abandonRun(run: RunState): void {
  runMark(run, 'abandon');
  run.screen = 'gameover';
  run.combat = null;
}

// --- Feu de camp ---

/** Les Blessures s'effacent : les PV max reviennent. */
function healWounds(run: RunState): void {
  run.maxHp += run.woundHp ?? 0;
  run.woundHp = 0;
}

/** Après une action du feu de camp : une action de plus si le feu est ravivé, sinon on repart. */
function leaveCampfire(run: RunState): void {
  if (run.screen === 'campfire' && (run.campExtra ?? 0) > 0) {
    run.campExtra -= 1;
    return;
  }
  backToMap(run);
}

/** Raviver le feu : une Flamme pour une action de plus, une fois par feu de camp. */
export function canRekindle(run: RunState): boolean {
  return run.screen === 'campfire' && !run.rekindled && run.wipesLeft > 0;
}

export function rekindleFire(run: RunState): boolean {
  if (!canRekindle(run)) return false;
  run.wipesLeft -= 1;
  run.rekindled = true;
  run.campExtra = (run.campExtra ?? 0) + 1;
  logChoice(run, { t: 'feu', e: stepOf(run), k: 'raviver' });
  return true;
}

/** Flamme captive : on ne peut plus se reposer. */
export function canRest(run: RunState): boolean {
  return run.screen === 'campfire' && !runGear(run).noRest;
}

export function campfireRest(run: RunState): void {
  if (!canRest(run)) return;
  logChoice(run, { t: 'feu', e: stepOf(run), k: 'repos' });
  // Le repos efface les Blessures (les PV max reviennent), puis soigne.
  healWounds(run);
  run.hp = Math.min(run.maxHp, run.hp + campfireHealAmount(run));
  leaveCampfire(run);
}

export function campfireUpgrade(run: RunState, uid: number): void {
  if (run.screen !== 'campfire') return;
  const card = run.deck.find((c) => c.uid === uid);
  if (!card || card.upgraded) return;
  card.upgraded = true;
  logChoice(run, { t: 'feu', e: stepOf(run), k: 'amelio', id: card.id });
  leaveCampfire(run);
}
/** Pour les tests. */
export const rollTableForTest = rollTable;
