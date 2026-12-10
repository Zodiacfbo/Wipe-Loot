// Les mécaniques du Prêtre : l'Égide, les trois conversions (soin → dégâts, dégâts → Égide, dégâts → soin),
// les dissipations et la Forme d'Ombre.
// Référence : docs/classes/PRETRE.md (« Le Triangle de la grâce », §1)
import { damageEnemy, drawCards, fx, healPlayer, livingEnemies, log, power } from './actions';
import { random } from './rng';
import { noteBlock } from './combatlog';
import { triggerDots } from './demoniste';
import { dispelFolie } from './folie';
import { hfDefense } from './hftrack';
import type { CombatState } from './types';

export const BASE_AEGIS = 30;

/** Le Prêtre gagne de l'Égide (plafonnée). `fromCard` : Égide améliorée s'applique. */
export function gainAegis(c: CombatState, amount: number, fromCard = true): void {
  if (c.aegis === undefined || amount <= 0) return;
  const bonus = fromCard ? c.gear?.aegisBonus ?? 0 : 0;
  const before = c.aegis;
  const raw = c.aegis + amount + bonus;
  c.aegis = Math.min(c.maxAegis ?? BASE_AEGIS, raw);
  if (c.aegis > before) fx(c, { kind: 'buff', who: 'player', label: `Égide +${c.aegis - before}` });
  noteBlock(c, c.aegis - before);
  hfDefense(c);
  // « Le début du jeu » (A) : au plafond, chaque paire de points d'Égide en trop inflige 1 dégât
  // à un ennemi au hasard (le point seul est gardé pour la suite du combat).
  const over = raw - c.aegis;
  if (over > 0) {
    const spill = (c.aegisSpill ?? 0) + over;
    c.aegisSpill = spill % 2;
    aegisOverflow(c, Math.floor(spill / 2));
  }
}

/** L'Égide en trop : des dégâts (pas une conversion : elle ne relance rien) à un ennemi au hasard. */
export function aegisOverflow(c: CombatState, amount: number): void {
  const pool = livingEnemies(c).filter((e) => !e.submerged);
  if (pool.length === 0 || amount <= 0) return;
  const t = pool[Math.floor(random(c) * pool.length)];
  fx(c, { kind: 'tick', who: t.uid, amount, label: 'Égide en trop' });
  damageEnemy(c, t, amount);
}

/** Forme d'Ombre (carte) : tes DoT agissent tout de suite, puis la forme dure jusqu'à la fin du combat. */
export function enterShadowForm(c: CombatState): void {
  if (c.shadowForm) return;
  c.shadowForm = true;
  fx(c, { kind: 'banner', text: 'Forme d\'Ombre !' });
  for (const e of livingEnemies(c)) triggerDots(c, e, false);
}

/** Début de chaque tour du Prêtre : remise à zéro de la mémoire du tour. */
export function priestTurnStart(c: CombatState): void {
  if (c.aegis === undefined) return;
  c.disciplineShield = false;
  c.expiationUsed = false;
  c.healedThisTurn = false;
  c.firstHealUsed = false;
}

/** Un soin reçu (Prêtre) : la conversion soin → dégâts (Sacrement, Lumière vive), Chant de lumière (soin → Égide), et la mémoire du Sacré.
 *  `heal` est le soin annoncé (avant le plafond des PV). Les dégâts d'une conversion ne relancent jamais une autre conversion. */
export function onPriestHealed(c: CombatState, heal: number): void {
  if (c.aegis === undefined || heal <= 0) return;
  c.healedThisTurn = true;
  c.healsTaken = (c.healsTaken ?? 0) + 1;
  const strike = (amount: number, label: string): void => {
    const pool = livingEnemies(c).filter((e) => !e.submerged);
    if (pool.length === 0 || amount <= 0) return;
    const t = pool[Math.floor(random(c) * pool.length)];
    fx(c, { kind: 'tick', who: t.uid, amount, label });
    damageEnemy(c, t, amount);
  };
  // Sacrement : chaque soin inflige une part de son montant (la moitié, les trois quarts améliorée).
  const sacrement = power(c, 'sacrement');
  if (sacrement) strike(Math.floor((heal * sacrement) / 100), 'Sacrement');
  // Lumière vive (talent) : le premier soin de chaque tour frappe.
  if (c.gear?.firstHealHit && !c.firstHealUsed) {
    c.firstHealUsed = true;
    strike(c.gear.firstHealHit, 'Lumière vive');
  }
  // Chant de lumière : chaque soin donne de l'Égide.
  if (power(c, 'chant_lumiere')) gainAegis(c, power(c, 'chant_lumiere'), false);
}

/** Un soin de vampirisme : soigne. La Malédiction de lignée ne le blesse pas : le vampirisme n'est pas un soin (fiche §9). Renvoie les PV rendus. */
export function vampiricHeal(c: CombatState, amount: number): number {
  c.vampHealing = true;
  try {
    return healPlayer(c, amount);
  } finally {
    c.vampHealing = false;
  }
}

/** Bague de l'esprit clair : une Dissipation pioche (une seule fois pour Lumière purificatrice). */
let dispelling = false;
export function dispelDraw(c: CombatState, fn: () => void): void {
  const outer = !dispelling;
  dispelling = true;
  try {
    fn();
  } finally {
    if (outer) dispelling = false;
  }
  if (outer && c.gear?.dispelDraw) drawCards(c, c.gear.dispelDraw);
}

/** Dissipation (Magie) : les malédictions des ennemis. */
export function dispelMagic(c: CombatState): boolean {
  let done = false;
  dispelDraw(c, () => (done = dispelMagicInner(c)));
  return done;
}

function dispelMagicInner(c: CombatState): boolean {
  const d = c.player.debuffs;
  if (!d) return false;
  const any = d.demoralise > 0 || d.impie > 0 || d.arcane > 0 || d.manaBurn > 0 || d.panic > 0 || (d.lignee ?? 0) > 0 || (d.fracasse ?? 0) > 0;
  Object.assign(d, { demoralise: 0, impie: 0, arcane: 0, manaBurn: 0, panic: 0, lignee: 0, fracasse: 0 });
  d.afflictions = (d.afflictions ?? []).filter((a) => a !== 'rouge' && a !== 'bleue');
  if (any) log(c, 'Tu dissipes la magie qui pèse sur toi.');
  // Acte 3 : la Dissipation (Magie) chasse aussi la Folie.
  return dispelFolie(c) || any;
}

/** Dissipation (Maladie et Poison) : Toxine, Peste, et les Afflictions verte et noire. */
export function dispelPoison(c: CombatState): boolean {
  let done = false;
  dispelDraw(c, () => (done = dispelPoisonInner(c)));
  return done;
}

function dispelPoisonInner(c: CombatState): boolean {
  const d = c.player.debuffs;
  if (!d) return false;
  const any = (d.toxine ?? 0) > 0 || (d.peste ?? 0) > 0;
  d.toxine = 0;
  d.peste = 0;
  d.afflictions = (d.afflictions ?? []).filter((a) => a !== 'verte' && a !== 'noire');
  if (any) log(c, 'Tu purifies ton sang.');
  return any;
}

/** L'Égide absorbe des dégâts (après le blocage). Renvoie ce qui reste. */
export function absorbAegis(c: CombatState, amount: number): number {
  if (!c.aegis || amount <= 0) return amount;
  const taken = Math.min(c.aegis, amount);
  c.aegis -= taken;
  // Esprit martyr : l'Égide entièrement détruite fait piocher.
  if (c.aegis === 0 && c.gear?.martyr) drawCards(c, c.gear.martyr);
  return amount - taken;
}

/** Sacrifie de l'Égide (Éclat de foi) : ce n'est pas un coup, donc pas d'Esprit martyr. */
export function sacrificeAegis(c: CombatState, amount: number): void {
  if (c.aegis === undefined || amount <= 0) return;
  const lost = Math.min(c.aegis, amount);
  c.aegis -= lost;
  fx(c, { kind: 'buff', who: 'player', label: `Égide −${lost}` });
}

/** Pourquoi une carte du Prêtre est grisée (null : elle se joue). Éclat de foi demande 4 Égide ; la Forme d'Ombre ne se cumule pas. */
export function priestCardBlock(c: CombatState, cardId: string): string | null {
  if (c.aegis === undefined) return null;
  if (cardId === 'eclat_foi') return c.aegis >= 4 ? null : `Il te faut au moins 4 Égide à sacrifier : tu en as ${c.aegis}.`;
  if (cardId === 'forme_noire' && c.shadowForm) return 'Tu es déjà en Forme d\'Ombre.';
  return null;
}

