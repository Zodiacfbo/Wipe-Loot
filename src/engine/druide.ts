// Les mécaniques du Druide : les quatre formes, la rage de l'Ours, le combo du Félin, les soins de la sève.
// Référence : docs/classes/DRUIDE.md (§2 et §3)
import { damageEnemy, drawCards, fx, gainBlock, healPlayer, livingEnemies, log, power } from './actions';
import { random } from './rng';
import { hfForm } from './hftrack';
import type { CombatState, EnemyState, FormId } from './types';

export const MAX_BEAR_RAGE = 10;
export const MAX_CAT_COMBO = 5;

export const FORMS: Record<FormId, { name: string; short: string; text: string }> = {
  normale: { name: 'Forme normale', short: 'Normale', text: 'Tes soins rendent +3 PV.' },
  ours: { name: 'Forme d\'ours', short: 'Ours', text: '+3 Robustesse. Rage : +1 quand tu es attaqué et à chaque Attaque d\'Ours.' },
  felin: { name: 'Forme de félin', short: 'Félin', text: 'Tes Attaques +2 dégâts. Points de combo (0 à 5).' },
  astrale: { name: 'Forme astrale', short: 'Astrale', text: 'Tes Sorts +3 dégâts. +2 Robustesse.' },
};
export const FORM_IDS = Object.keys(FORMS) as FormId[];

/** Un combat de Druide. */
export function isDruid(c: CombatState): boolean {
  return c.form !== undefined;
}

/** La Robustesse donnée par une forme (Cuir épais renforce l'Ours). */
function formRobustesse(c: CombatState, form: FormId): number {
  if (form === 'ours') return 3 + power(c, 'cuir_epais');
  if (form === 'astrale') return 2;
  return 0;
}

/** Ce que coûte le bouton de forme maintenant (0 : gratuit). */
export function shiftCost(c: CombatState): number {
  if (c.formStartFree && (c.cardsThisTurn ?? 0) === 0 && c.turn === 1) return 0;
  if (c.gear?.freeShiftAll) return 0; // Bâton du Veilleur (Druide)
  if (c.gear?.freeShift && !c.freeShiftUsed) return 0; // Métamorphose rapide
  return 1;
}

/** Peut-on changer de forme avec le bouton ? */
export function canShift(c: CombatState, form: FormId): boolean {
  if (!isDruid(c) || c.phase !== 'player' || c.form === form || c.rooted) return false;
  if ((c.player.debuffs?.lignee ?? 0) > 0) return false;
  return c.player.energy >= shiftCost(c);
}

/** Change de forme. `free` : une carte qui change de forme (Forme d'ours, Instinct sauvage…). */
export function enterForm(c: CombatState, form: FormId, free = true): boolean {
  if (!isDruid(c) || c.form === form) return false;
  if (!free) {
    if (!canShift(c, form)) return false;
    const startFree = c.formStartFree && (c.cardsThisTurn ?? 0) === 0 && c.turn === 1;
    const cost = shiftCost(c);
    if (cost === 0 && !startFree && !c.gear?.freeShiftAll) c.freeShiftUsed = true;
    c.player.energy -= cost;
  } else if (c.rooted || (c.player.debuffs?.lignee ?? 0) > 0) {
    return false;
  }
  setForm(c, form);
  hfForm(c);
  return true;
}

/** Le changement de forme lui-même (sans condition) : la ressource perdue, la Robustesse de la forme, les talents. */
export function setForm(c: CombatState, form: FormId): void {
  c.formStartFree = false;
  // Quitter une forme fait perdre sa ressource (sauf avec Cœur sauvage).
  const keep = power(c, 'coeur_sauvage') > 0;
  if (!keep) {
    if (c.form === 'ours') c.bearRage = 0;
    if (c.form === 'felin') c.catCombo = 0;
  }
  c.player.robustesse -= c.formRobustesse ?? 0;
  c.form = form;
  c.formRobustesse = formRobustesse(c, form);
  c.player.robustesse += c.formRobustesse;
  if (form === 'ours' && c.gear?.bearEnterRage) gainBearRage(c, c.gear.bearEnterRage);
  if (form === 'felin' && c.gear?.catEnterCombo) gainCatCombo(c, c.gear.catEnterCombo);
  fx(c, { kind: 'buff', who: 'player', label: FORMS[form].name });
  log(c, `Tu prends la ${FORMS[form].name.toLowerCase()}.`);
}

/** Le premier changement de forme du combat est gratuit, avant de jouer une carte. */
export function druidStartCombat(c: CombatState): void {
  if (!isDruid(c)) return;
  c.formStartFree = true;
}

/** Cuir épais posé en forme d'Ours : la Robustesse suit tout de suite. */
export function refreshFormRobustesse(c: CombatState): void {
  if (!isDruid(c) || !c.form) return;
  const want = formRobustesse(c, c.form);
  c.player.robustesse += want - (c.formRobustesse ?? 0);
  c.formRobustesse = want;
}

// --- La rage de l'Ours et le combo du Félin ---

export function gainBearRage(c: CombatState, n: number): void {
  if (!isDruid(c) || n <= 0) return;
  const before = c.bearRage ?? 0;
  c.bearRage = Math.min(MAX_BEAR_RAGE, before + n);
  const gained = c.bearRage - before;
  // Instinct protecteur : chaque point de rage donne du blocage.
  if (gained > 0 && power(c, 'instinct_protecteur')) gainBlock(c, gained * power(c, 'instinct_protecteur'), false);
}

export function gainCatCombo(c: CombatState, n: number): void {
  if (!isDruid(c) || n <= 0) return;
  c.catCombo = Math.min(MAX_CAT_COMBO, (c.catCombo ?? 0) + n);
}

/** Un coup final [Félin] consomme tous les points de combo. */
export function spendCatCombo(c: CombatState): number {
  const n = c.catCombo ?? 0;
  c.catCombo = 0;
  return n;
}

// --- Les bonus de forme ---

/** Les bonus du Druide sur une Attaque ou un Sort de dégâts. */
export function druidDamageBonus(c: CombatState): number {
  if (!isDruid(c) || !c.playing) return 0;
  let n = 0;
  if (c.playing.type === 'Attaque') {
    if (c.form === 'felin') n += 2;
    n += c.tigerFury ?? 0;
    if (c.playing.form === 'ours' || c.playing.form === 'felin') n += c.gear?.feralBonus ?? 0;
    // Cœur sauvage : en Ours, les Attaques +3.
    if (c.form === 'ours' && power(c, 'coeur_sauvage')) n += 3;
  }
  if (c.playing.type === 'Sort') {
    if (c.form === 'astrale') n += 3 + power(c, 'puissance_astrale') + (c.gear?.starNight ?? 0);
    n += basculeNow(c) ? basculeAmount(c) : 0; // le Balancier : une Bascule
  }
  return n;
}

/** Le multiplicateur : Rôder (double l'Attaque). */
export function druidDamageMult(c: CombatState): number {
  if (!isDruid(c) || !c.playing) return 1;
  if (c.playing.type === 'Attaque' && c.prowl) return 2;
  return 1;
}

// --- Le Balancier (Forme astrale) : référence docs/classes/DRUIDE_ASTRALE.md ---

export type Astre = 'soleil' | 'lune';
const SOLAR = new Set(['colere', 'feu_stellaire', 'etoiles_filantes', 'typhon', 'ouragan']);
const LUNAR = new Set(['feu_de_lune', 'eclat_lunaire', 'rayon_lunaire', 'nuee_insectes']);
/** La Bascule de base, et le nombre de Bascules pour une Éclipse. */
export const BASCULE = 4;
export const ECLIPSE_AT = 3;
/** Une Bascule vers la Lune soigne (« la Lune apaise »). */
export const LUNE_SOIN = 2;

/** L'astre d'une carte du Druide (seulement ses Sorts). */
export function astreOf(id: string): Astre | null {
  return SOLAR.has(id) ? 'soleil' : LUNAR.has(id) ? 'lune' : null;
}

/** Une Bascule en jouant cette carte : en Forme astrale, un Sort de l'autre astre que le dernier joué. */
export function isBascule(c: CombatState, id: string): boolean {
  if (!isDruid(c) || c.form !== 'astrale' || !c.astre) return false;
  const a = astreOf(id);
  return !!a && a !== c.astre;
}

/** La carte en train d'être jouée est-elle une Bascule ? */
export function basculeNow(c: CombatState): boolean {
  return !!c.playing && c.playing.type === 'Sort' && isBascule(c, c.playing.id);
}

/** Les dégâts en plus d'une Bascule : 4, + Éclipse (carte), + Marée haute. */
export function basculeAmount(c: CombatState): number {
  return BASCULE + power(c, 'eclipse') + (c.gear?.basculeBonus ?? 0);
}

/** Le nombre de Bascules pour une Éclipse (Cycle céleste : 2). */
export function eclipseAt(c: CombatState): number {
  return c.gear?.eclipseAfter ?? ECLIPSE_AT;
}

/** Après un Sort : la Bascule (Grâce de la nature, compteur, Éclipse), puis le nouvel astre. */
function balancierAfter(c: CombatState, id: string): void {
  const a = astreOf(id);
  if (!a) return;
  if (isBascule(c, id)) {
    if (power(c, 'grace_nature')) gainBlock(c, power(c, 'grace_nature'), false);
    if (a === 'lune') healPlayer(c, LUNE_SOIN); // la Lune apaise
    c.bascules = Math.min(eclipseAt(c), (c.bascules ?? 0) + 1);
    if (c.bascules >= eclipseAt(c) && !c.eclipseTurn) {
      // L'Éclipse : +1 énergie, 1 carte, une fois par tour (Équilibre parfait : du blocage en plus).
      c.bascules = 0;
      c.eclipseTurn = true;
      c.player.energy += 1;
      if (c.gear?.eclipseBlock) gainBlock(c, c.gear.eclipseBlock, false);
      fx(c, { kind: 'buff', who: 'player', label: 'Éclipse' });
      log(c, 'Éclipse : +1 énergie, tu pioches 1 carte.');
      drawCards(c, 1);
    }
  }
  c.astre = a;
}

/** Après une carte du Druide : rage des Attaques d'Ours, Rôder, le Balancier, Convergence céleste. */
export function afterDruidCard(c: CombatState, def: { type: string; id: string; form?: FormId }, _cost: number, dealt: boolean): void {
  if (!isDruid(c)) return;
  if (def.type === 'Attaque') {
    if (c.form === 'ours' && def.form === 'ours') gainBearRage(c, 1);
    if (dealt) c.prowl = false;
  }
  if (def.type === 'Sort') {
    if (c.gear?.starfireDiscount && SOLAR.has(def.id)) c.starfireUsed = true;
    balancierAfter(c, def.id); // le Balancier : Bascule, Éclipse, nouvel astre
    if (power(c, 'convergence') && c.phase === 'player') {
      for (const e of livingEnemies(c)) {
        if (e.submerged || c.phase !== 'player') continue;
        fx(c, { kind: 'tick', who: e.uid, amount: power(c, 'convergence'), label: 'Convergence' });
        damageEnemy(c, e, power(c, 'convergence'));
      }
    }
  }
}

/** Le surcoût d'une carte taguée jouée hors de sa forme, et les réductions du Druide. */
export function druidCostDelta(c: CombatState, id: string, form: FormId | undefined): number {
  if (!isDruid(c)) return 0;
  let d = form && c.form !== form ? 1 : 0;
  // Lumière stellaire : ton premier Sort Solaire de chaque tour coûte 1 de moins.
  if (c.gear?.starfireDiscount && !c.starfireUsed && SOLAR.has(id)) d -= 1;
  return d;
}

// --- Les soins ---

/** Le montant d'un soin du Druide : Forme normale (+3), Soins améliorés, Arbre de vie (+50 %). */
export function druidHealAmount(c: CombatState, base: number): number {
  let heal = base + (c.form === 'normale' ? 3 : 0) + (c.gear?.healBonus ?? 0);
  if (power(c, 'arbre_vie')) heal = Math.floor(heal * 1.5);
  return heal;
}

/** Après un soin : Arbre de vie (2 blocage), Harmonie (la moitié en blocage, dans toutes les formes), Symbiose (dégâts). */
export function druidOnHeal(c: CombatState, healed: number): void {
  if (!isDruid(c) || healed <= 0) return;
  if (power(c, 'arbre_vie')) gainBlock(c, 2, false);
  if (c.gear?.harmony) gainBlock(c, Math.floor(healed / 2), false);
  const sym = power(c, 'symbiose');
  if (sym && c.phase === 'player') {
    const pool = livingEnemies(c).filter((e) => !e.submerged);
    if (pool.length > 0) {
      const t = pool[Math.floor(random(c) * pool.length)];
      fx(c, { kind: 'tick', who: t.uid, amount: sym, label: 'Symbiose' });
      damageEnemy(c, t, sym);
    }
  }
}

// --- Les tours ---

/** Au début de ton tour : la fin des effets d'un tour (Rôder, Fureur du tigre, Écorce…), puis Tranquillité.
 *  Renvoie les PV que Tranquillité soigne (le soin passe par healPlayer, dans combat.ts). */
export function druidStartTurn(c: CombatState): number {
  if (!isDruid(c)) return 0;
  c.freeShiftUsed = false;
  c.rooted = false;
  c.prowl = false;
  c.tigerFury = 0;
  c.barkskin = false;
  c.starfireUsed = false;
  c.eclipseTurn = false;
  if (c.form === 'ours' && c.gear?.wildHide) gainBlock(c, c.gear.wildHide, false); // Peau de fauve
  let heal = power(c, 'esprit_foret'); // Esprit de la forêt
  if ((c.tranquility ?? 0) > 0) {
    c.tranquility! -= 1;
    gainBlock(c, 6, false);
    heal += 6;
  }
  return heal;
}

/** À la fin de ton tour : les Sylvains frappent ta cible. */
export function druidEndTurn(c: CombatState): void {
  // Les invocations temporaires (Sylvains du Druide, Esprits des loups du Chaman) frappent ta cible.
  summonsAct(c);
  if (!isDruid(c)) return;
  // Rage instinctive : en Ours, la rage protège pendant le tour ennemi.
  if (c.form === 'ours' && c.gear?.rageBlock && (c.bearRage ?? 0) > 0) gainBlock(c, c.bearRage! * c.gear.rageBlock, false);
}

function summonsAct(c: CombatState): void {
  if (!c.treants || c.treants.turns <= 0) return;
  const pool = livingEnemies(c).filter((e) => !e.submerged && !(e.buried ?? 0));
  const t = pool.find((e) => e.uid === c.lastTarget) ?? pool[0];
  for (let i = 0; i < c.treants.count && t && !t.dead && c.phase === 'player'; i++) {
    fx(c, { kind: 'tick', who: t.uid, amount: c.treants.dmg, label: c.treants.label ?? 'Sylvain' });
    damageEnemy(c, t, c.treants.dmg);
  }
  c.treants.turns -= 1;
}

/** Un ennemi t'attaque : la rage de l'Ours, les Épines. */
export function druidOnAttacked(c: CombatState, e: EnemyState, dmg: number): void {
  if (!isDruid(c) || dmg <= 0) return;
  if (c.form === 'ours') gainBearRage(c, 1);
  const thorns = power(c, 'epines_druide');
  if (thorns && !e.dead && c.phase === 'player') {
    fx(c, { kind: 'tick', who: e.uid, amount: thorns, label: 'Épines' });
    damageEnemy(c, e, thorns);
  }
}

/** Écorce : −30 % de dégâts subis jusqu'à ton prochain tour. */
export function druidDamageTaken(c: CombatState, dmg: number): number {
  return isDruid(c) && c.barkskin ? dmg * 0.7 : dmg;
}
