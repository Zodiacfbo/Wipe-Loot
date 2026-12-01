// Les mécaniques du Prêtre : l'Égide, la Foi, les dissipations et la Forme d'Ombre.
// Référence : docs/classes/PRETRE.md (§2 et §3)
import { damageEnemy, drawCards, fx, healPlayer, livingEnemies, log, power } from './actions';
import { random } from './rng';
import { triggerDots } from './demoniste';
import { dispelFolie } from './folie';
import type { CombatState } from './types';

export const BASE_AEGIS = 30;
export const BASE_FAITH = 10;
/** L'Insanité va de 0 à 40. Mesuré le 1er décembre 2026 sur les premiers combats d'un Prêtre d'Ombre (bot, 40 combats) : seuil 100 → forme jamais atteinte, 50 → jamais, 40 → 55 %, 30 → 88 % (au tour 3). */
export const MAX_INSANITY = 40;
/** L'Insanité qui fond à chaque tour de Forme d'Ombre : −10, −15, −20, −25, puis −30. */
const INSANITY_DECAY = [10, 15, 20, 25, 30];

/** Le Prêtre gagne de l'Égide (plafonnée). `fromCard` : Égide améliorée s'applique. L'Égide ne donne plus de Foi (v0.3 : la Foi vient des soins). */
export function gainAegis(c: CombatState, amount: number, fromCard = true): void {
  if (c.aegis === undefined || amount <= 0) return;
  const bonus = fromCard ? c.gear?.aegisBonus ?? 0 : 0;
  const before = c.aegis;
  c.aegis = Math.min(c.maxAegis ?? BASE_AEGIS, c.aegis + amount + bonus);
  if (c.aegis > before) fx(c, { kind: 'buff', who: 'player', label: `Égide +${c.aegis - before}` });
}

/** Le Prêtre gagne de l'Insanité. Au maximum (40), la Forme d'Ombre s'enclenche toute seule. */
export function gainInsanity(c: CombatState, n: number): void {
  if (c.insanity === undefined || n <= 0) return;
  const before = c.insanity;
  c.insanity = Math.min(MAX_INSANITY, c.insanity + n);
  if (c.insanity > before) fx(c, { kind: 'buff', who: 'player', label: `Insanité +${c.insanity - before}` });
  if (c.insanity >= MAX_INSANITY && !c.shadowForm) enterShadowForm(c);
}

/** Forme d'Ombre : tes DoT agissent tout de suite, puis l'Insanité fond à chaque tour. */
export function enterShadowForm(c: CombatState): void {
  c.shadowForm = true;
  c.formTurns = 0;
  fx(c, { kind: 'banner', text: 'Forme d\'Ombre !' });
  for (const e of livingEnemies(c)) triggerDots(c, e, false);
}

/** Début de chaque tour du Prêtre : remise à zéro des plafonds du tour, et l'Insanité fond en Forme d'Ombre (à 0, la forme s'arrête). */
export function formTurnStart(c: CombatState): void {
  if (c.insanity === undefined) return;
  c.disciplineShield = false;
  c.expiationUsed = false;
  c.tickInsanity = 0;
  c.aegisInsanity = false;
  if (!c.shadowForm) return;
  const n = c.formTurns ?? 0;
  const loss = Math.max(0, INSANITY_DECAY[Math.min(n, INSANITY_DECAY.length - 1)] - (c.gear?.voidGrip ?? 0) - (c.gear?.equinoxe ? 5 : 0));
  c.formTurns = n + 1;
  c.insanity = Math.max(0, c.insanity - loss);
  if (loss > 0) fx(c, { kind: 'buff', who: 'player', label: `Insanité −${loss}` });
  if (c.insanity === 0) {
    c.shadowForm = false;
    fx(c, { kind: 'banner', text: 'La Forme d\'Ombre s\'achève.' });
  }
}

/** Un tick de DoT : +2 Insanité (10 au plus par tour), plus Folie grandissante. */
export function dotInsanity(c: CombatState): void {
  if (c.insanity === undefined) return;
  const used = c.tickInsanity ?? 0;
  const base = Math.min(2, 10 - used);
  c.tickInsanity = used + Math.max(0, base);
  gainInsanity(c, Math.max(0, base) + power(c, 'folie_grandissante'));
}

/** Pont Ombre + Sacré : le vampirisme compte comme un soin et donne 1 Foi, 1 fois par tour. */
export function vampiricFaith(c: CombatState): void {
  if (c.faith === undefined || c.vampFaith) return;
  c.vampFaith = true;
  fx(c, { kind: 'buff', who: 'player', label: '🔗 Vampirisme : +1 Foi' });
  gainFaith(c, 1);
}

/** Un soin de vampirisme : soigne, puis donne 1 Foi (1 fois par tour). Renvoie les PV rendus.
 *  La Malédiction de lignée ne le blesse pas : le vampirisme n'est pas un soin (fiche §10, décidé le 1er décembre 2026). */
export function vampiricHeal(c: CombatState, amount: number): number {
  c.vampHealing = true;
  let healed = 0;
  try {
    healed = healPlayer(c, amount);
  } finally {
    c.vampHealing = false;
  }
  if (amount > 0) vampiricFaith(c);
  return healed;
}

/** Le Prêtre gagne de la Foi (pas en Forme d'Ombre). Chant de lumière : chaque gain frappe un ennemi. */
export function gainFaith(c: CombatState, n: number): void {
  if (c.faith === undefined || n <= 0) return;
  const before = c.faith;
  c.faith = Math.min(c.maxFaith ?? BASE_FAITH, c.faith + n);
  const chant = power(c, 'chant_lumiere');
  if (chant && c.faith > before) {
    const pool = livingEnemies(c).filter((e) => !e.submerged);
    if (pool.length > 0) {
      const t = pool[Math.floor(random(c) * pool.length)];
      fx(c, { kind: 'tick', who: t.uid, amount: chant, label: 'Chant de lumière' });
      damageEnemy(c, t, chant);
    }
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
  // Pont Ombre + Discipline : en Forme d'Ombre, un coup absorbé par l'Égide rend 3 Insanité (1 fois par tour).
  if (taken > 0 && c.shadowForm && !c.aegisInsanity) {
    c.aegisInsanity = true;
    fx(c, { kind: 'buff', who: 'player', label: '🔗 Égide : +3 Insanité' });
    gainInsanity(c, 3);
  }
  // Esprit martyr : l'Égide entièrement détruite fait piocher.
  if (c.aegis === 0 && c.gear?.martyr) drawCards(c, c.gear.martyr);
  return amount - taken;
}
