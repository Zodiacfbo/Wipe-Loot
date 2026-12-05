// Les hauts faits pendant un combat (lot 1 de la progression, décembre 2026, docs/PROGRESSION.md §3) :
// les records (plus gros coup, dégâts en un tour, blocage), les ennemis achevés par une même carte,
// et les marques des défis de classe et des secrets. Rangé dans le combat (c.hf), puis versé dans la run
// à la fin du combat (foldCombat, appelé par afterCombatAction). Aucune règle du jeu ne change ici.
import type { CombatState, RunState } from './types';

export interface CombatHF {
  /** Le plus gros coup (dégâts d'un seul coup, avant le blocage de l'ennemi) et sa source (« c:id »…). */
  hit: number;
  hitSrc?: string;
  /** Dégâts infligés pendant ce tour, et le record du combat. */
  turn: number;
  maxTurn: number;
  /** Ennemis achevés par la carte (le sort, la potion) en cours, et le record. */
  kills: number;
  maxKills: number;
  /** Dégâts de la source en cours. */
  srcDmg: number;
  /** Le plus de blocage + Égide en même temps. */
  def: number;
  /** Guerrier : pleines rages ; a quitté la posture Défensive. */
  rage: number;
  leftDef?: boolean;
  /** Paladin : changements d'Aura. Chasseur : Pièges déclenchés ce tour-ci. */
  auras: number;
  traps: number;
  /** Druide : formes prises, changements de forme. */
  forms: string[];
  formChanges: number;
  /** Hallucinations jouées. */
  halluc: number;
  /** Marques gagnées pendant le combat (id de haut fait → 1). */
  f: Record<string, number>;
}

export function hfOf(c: CombatState): CombatHF {
  return (c.hf ??= { hit: 0, turn: 0, maxTurn: 0, kills: 0, maxKills: 0, srcDmg: 0, def: 0, rage: 0, auras: 0, traps: 0, forms: c.form ? [c.form] : [], formChanges: 0, halluc: 0, f: {} });
}

/** Marque un haut fait gagné pendant le combat. */
export function hfMark(c: CombatState, id: string): void {
  hfOf(c).f[id] = 1;
}

/** Des dégâts portés à un ennemi (après ses protections, avant son blocage). */
export function hfHit(c: CombatState, amount: number, src: string | undefined): void {
  if (amount <= 0) return;
  const h = hfOf(c);
  if (amount > h.hit) { h.hit = amount; h.hitSrc = src; }
  h.turn += amount;
  if (h.turn > h.maxTurn) h.maxTurn = h.turn;
  h.srcDmg += amount;
}

/** Un ennemi achevé. */
export function hfKill(c: CombatState, boss: boolean): void {
  const h = hfOf(c);
  h.kills += 1;
  if (h.kills > h.maxKills) h.maxKills = h.kills;
  // Chasseur : le compagnon achève un seigneur.
  if (boss && c.petActing && c.companion) hfMark(c, 'cl_chasseur_2');
}

/** Une carte, un sort ou une potion commence. */
export function hfSourceStart(c: CombatState, src: string): void {
  const h = hfOf(c);
  h.kills = 0;
  h.srcDmg = 0;
  if (src.startsWith('p:')) h.f.potion = 1;
}

/** Fin de la source : `spell` si c'était une carte de type Sort du Mage. */
export function hfSourceEnd(c: CombatState, mageSpell: boolean): void {
  const h = hfOf(c);
  if (mageSpell && h.srcDmg >= 60) hfMark(c, 'cl_mage_2');
  h.kills = 0;
  h.srcDmg = 0;
  hfCheck(c);
}

/** Début du tour du joueur. */
export function hfTurnStart(c: CombatState): void {
  const h = hfOf(c);
  h.turn = 0;
  h.traps = 0;
}

/** Du blocage ou de l'Égide gagnés. */
export function hfDefense(c: CombatState): void {
  const h = hfOf(c);
  const total = c.player.block + (c.aegis ?? 0);
  if (total > h.def) h.def = total;
  if ((c.aegis ?? 0) >= 40) hfMark(c, 'cl_pretre_1');
}

/** Guerrier : une pleine rage. */
export function hfFullRage(c: CombatState): void {
  const h = hfOf(c);
  h.rage += 1;
  if (h.rage >= 3) hfMark(c, 'cl_guerrier_1');
}

/** Guerrier : changement de posture. */
export function hfPosture(c: CombatState): void {
  if (c.player.posture !== 'defensive') hfOf(c).leftDef = true;
}

/** Paladin : changement d'Aura. */
export function hfAura(c: CombatState): void {
  hfOf(c).auras += 1;
}

/** Chasseur : un Piège déclenché. */
export function hfTrap(c: CombatState): void {
  const h = hfOf(c);
  h.traps += 1;
  if (h.traps >= 3) hfMark(c, 'cl_chasseur_1');
}

/** Druide : une forme prise. */
export function hfForm(c: CombatState): void {
  const h = hfOf(c);
  h.formChanges += 1;
  if (c.form && !h.forms.includes(c.form)) h.forms.push(c.form);
  if (h.forms.length >= 4) hfMark(c, 'cl_druide_1');
}

/** Une Hallucination jouée. */
export function hfHallucination(c: CombatState): void {
  hfOf(c).halluc += 1;
}

/** Le joueur vient de tomber à 0 PV : de quoi ? */
export function hfDeath(c: CombatState, label: string | null): void {
  if (label === 'Bombe') hfMark(c, 'sc_boum');
  if (c.enrageTurn !== null && c.turn === c.enrageTurn) hfMark(c, 'sc_trop_tard');
}

/** Ce qui se lit sur l'état du combat, après chaque action. */
export function hfCheck(c: CombatState): void {
  const living = c.enemies.filter((e) => !e.dead);
  if (living.filter((e) => e.gele).length >= 3) hfMark(c, 'cl_mage_1');
  if ((c.spendsThisTurn ?? 0) >= 4) hfMark(c, 'cl_paladin_1');
  if ((c.legion ?? 0) >= 6) hfMark(c, 'cl_demoniste_1');
  if (c.totems && Object.values(c.totems).filter(Boolean).length >= 4) hfMark(c, 'cl_chaman_1');
  for (const e of living) {
    const kinds = new Set((e.dots ?? []).map((d) => d.id));
    if ((e.buffs.brulure ?? 0) > 0) kinds.add('brulure');
    if (kinds.size >= 5) hfMark(c, 'cl_demoniste_2');
  }
}

/** Ce que la run garde des combats (run.hf). */
export interface RunHF {
  hit: number;
  hitSrc?: string;
  turn: number;
  kills: number;
  def: number;
  /** Le plus d'or en même temps, les cartes retirées du paquet, les Hallucinations jouées. */
  gold: number;
  removed: number;
  halluc: number;
  /** Le seigneur vaincu le plus vite (id d'ennemi, tours). */
  fast?: { id: string; t: number };
  /** Marques gagnées pendant la run (id → 1), plus « potion » (une potion bue) et « abandon ». */
  f: Record<string, number>;
  /** Hauts faits déjà accordés pendant la run (pour l'écran de fin). */
  got: string[];
}

export function runHfOf(run: RunState): RunHF {
  return (run.hf ??= { hit: 0, turn: 0, kills: 0, def: 0, gold: run.gold, removed: 0, halluc: 0, f: {}, got: [] });
}

/** Une marque gagnée hors combat (potion bue sur la carte, Druide qui rend un objet à la terre…). */
export function runMark(run: RunState, id: string): void {
  runHfOf(run).f[id] = 1;
}

/** Ce qui se lit sur la run hors combat. */
export function runCheck(run: RunState): void {
  const r = runHfOf(run);
  if (run.gold > r.gold) r.gold = run.gold;
}

/**
 * Fin d'un combat : ses records et ses marques passent dans la run.
 * `lord` : l'id du seigneur si c'était un combat de seigneur ; `first` : c'était le premier combat de l'expédition.
 */
export function foldCombat(run: RunState, c: CombatState, lord: string | null, first: boolean): void {
  const r = runHfOf(run);
  const h = hfOf(c);
  if (h.hit > r.hit) { r.hit = h.hit; r.hitSrc = h.hitSrc; }
  r.turn = Math.max(r.turn, h.maxTurn);
  r.kills = Math.max(r.kills, h.maxKills);
  r.def = Math.max(r.def, h.def);
  r.halluc += h.halluc;
  for (const k of Object.keys(h.f)) r.f[k] = 1;
  const won = c.phase === 'victory';
  if (!won && first) r.f.sc_faux_depart = 1;
  if (won && c.player.hp === 1) r.f.sc_au_bord = 1;
  if (won && h.auras >= 3) r.f.cl_paladin_2 = 1;
  // Voleur : un combat gagné sans jamais être touché.
  if (won && run.classId === 'voleur' && Object.keys(c.cs?.dr ?? {}).length === 0) r.f.cl_voleur_2 = 1;
  if (won && lord) {
    if (c.turn <= 6) r.f.ex_expeditif = 1;
    if (c.player.hp <= 5) r.f.ex_fil_rasoir = 1;
    if (!r.fast || c.turn < r.fast.t) r.fast = { id: lord, t: c.turn };
    if (lord === 'vulkhar' && run.classId === 'guerrier' && !h.leftDef && c.player.posture === 'defensive') r.f.cl_guerrier_2 = 1;
    if (run.classId === 'pretre' && c.shadowForm) r.f.cl_pretre_2 = 1;
    if (run.classId === 'druide' && h.formChanges === 0) r.f.cl_druide_2 = 1;
  }
  // Nécropole céleste : les exploits des seigneurs, et Vaelith libérée.
  const m = c.necroMarks ?? {};
  if (won && lord === 'sonneur' && (m.glasSkipped ?? 0) > 0) r.f.ne_cloche = 1;
  if (won && lord === 'recouseur' && !m.sewn) r.f.ne_sans_couture = 1;
  if (won && lord === 'sarvok' && !m.stolen) r.f.ne_rien_a_prendre = 1;
  if (c.vaelithFreed) r.f.sc_vaelith = 1;
  if (r.halluc >= 5) r.f.sc_halluc = 1;
  runCheck(run);
}
