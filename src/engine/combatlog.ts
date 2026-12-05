// Le bilan détaillé d'un combat (5 décembre 2026) : cartes jouées et piochées, sorts, potions, dégâts infligés
// (rendus à la carte qui les a posés : DoT, familier, totem, piège…) et dégâts reçus attaque par attaque.
// Rangé dans le combat (c.cs), puis copié dans le journal des choix à la fin du combat (choices.ts, champ `d`).
// Clés courtes : le journal part en ligne. Lu par la page admin (src/admin/stats.ts).
import { CARDS } from './cards';
import { SPELLS } from './spells';
import { ITEMS } from './items';
import { POTIONS } from './potions';
import { DOT_LABEL, MAJORS } from './demoniste';
import { hfSourceEnd, hfSourceStart } from './hftrack';
import type { CombatState, EnemyState, Intent } from './types';

export interface CombatStats {
  /** Cartes : id → [jouée, dégâts, blocage, piochée]. */
  cj: Record<string, number[]>;
  /** Sorts de la barre : id → [lancé, dégâts, blocage]. */
  sp: Record<string, number[]>;
  /** Dégâts infligés par autre chose qu'une carte ou un sort (objet « o:id », potion « p:id », effet « e:nom »). */
  ot: Record<string, number>;
  /** Dégâts reçus : « ennemi · attaque » (ou nom de l'effet) → [coups, dégâts annoncés, PV perdus]. */
  dr: Record<string, number[]>;
  /** Potions bues : id et tour (pas de liste dans une liste : Firestore les refuse). */
  po: { id: string; t: number }[];
  /** PV au début du combat. */
  pv0: number;
}

/** Ce qui reste dans le combat seulement : la source en cours et qui a posé quel effet. */
interface CombatStatsState extends CombatStats {
  /** La source en cours : « c:id » (carte), « s:id » (sort), « p:id » (potion). */
  src?: string;
  /** Qui fait agir l'ennemi : « nom · attaque ». */
  foe?: string;
  /** Qui a posé l'effet : « uid:champ » → source. */
  own: Record<string, string>;
}

/** Les effets posés sur un ennemi et rendus à la carte qui les a posés (le nom de leur « tick » → le champ). */
const EFFECT_FIELD: Record<string, string> = { 'Brûlure': 'brulure', 'Saignement': 'saignement', 'Poison': 'poison', 'Morsure du froid': 'gel' };
const FIELDS = Object.values(EFFECT_FIELD);

function st(c: CombatState): CombatStatsState {
  if (!c.cs) {
    const fresh: CombatStatsState = { cj: {}, sp: {}, ot: {}, dr: {}, po: [], pv0: c.player.hp, own: {} };
    c.cs = fresh;
  }
  return c.cs as CombatStatsState;
}

const row = (m: Record<string, number[]>, k: string, n: number): number[] => (m[k] ??= new Array(n).fill(0));

/** À la création du combat : les PV de départ. */
export function startStats(c: CombatState): void {
  st(c);
}

interface Snap {
  /** Par ennemi : les champs suivis (EFFECT_FIELD), et les DoT posés (nom → tours restants). */
  foes: Map<number, { f: number[]; dots: Record<string, number> }>;
  /** Les invocations : nom de leur coup → force (diablotins, démon majeur, Sylvains, Loup spectral). */
  summons: Record<string, number>;
}

function dotsOf(e: EnemyState): Record<string, number> {
  const r: Record<string, number> = {};
  for (const d of e.dots ?? []) { const l = DOT_LABEL[d.id] ?? 'Ombre'; r[l] = Math.max(r[l] ?? 0, d.turns * 100 + d.dmg); }
  return r;
}

function summonsOf(c: CombatState): Record<string, number> {
  const r: Record<string, number> = {};
  if (c.legion) r['Diablotin'] = c.legion;
  if (c.spectral) r['Loup spectral'] = c.spectral;
  if (c.treants) r[c.treants.label ?? 'Sylvain'] = c.treants.count * 1000 + c.treants.turns * 10 + c.treants.dmg;
  if (c.major) r[MAJORS[c.major.id]?.name ?? c.major.id] = c.major.turns + 1;
  return r;
}

/** Ce qu'il y a sur le terrain, pour savoir ce qu'une carte a posé. */
function snapshot(c: CombatState): Snap {
  const foes = new Map<number, { f: number[]; dots: Record<string, number> }>();
  for (const e of c.enemies) if (!e.dead) foes.set(e.uid, { f: FIELDS.map((f) => (e.buffs as unknown as Record<string, number>)[f] ?? 0), dots: dotsOf(e) });
  return { foes, summons: summonsOf(c) };
}

/** Une carte, un sort ou une potion commence : tout ce qu'il fait lui est rendu. Renvoie l'état d'avant, pour `endSource`. */
export function beginSource(c: CombatState, src: string): { prev?: string; snap: Snap } {
  const s = st(c);
  const prev = s.src;
  s.src = src;
  hfSourceStart(c, src);
  return { prev, snap: snapshot(c) };
}

/** Fin de la carte (ou du sort, de la potion) : compte l'usage si elle est passée, retient les effets qu'elle a posés. */
export function endSource(c: CombatState, b: { prev?: string; snap: Snap }, ok: boolean): void {
  const s = st(c);
  const src = s.src;
  s.src = b.prev;
  const [kind, id] = [src?.slice(0, 1), src?.slice(2) ?? ''];
  hfSourceEnd(c, !!ok && kind === 'c' && c.classId === 'mage' && CARDS[id]?.type === 'Sort');
  if (!ok || !src) return;
  if (kind === 'c') row(s.cj, id, 4)[0] += 1;
  else if (kind === 's') row(s.sp, id, 3)[0] += 1;
  else if (kind === 'p') s.po.push({ id, t: c.turn });
  for (const e of c.enemies) {
    const before = b.snap.foes.get(e.uid);
    FIELDS.forEach((f, i) => {
      const now = (e.buffs as unknown as Record<string, number>)[f] ?? 0;
      if (now > (before?.f[i] ?? 0)) s.own[`${e.uid}:${f}`] = src;
    });
    for (const [l, v] of Object.entries(dotsOf(e))) if (v > (before?.dots[l] ?? 0)) s.own[`${e.uid}:L:${l}`] = src;
  }
  for (const [l, v] of Object.entries(summonsOf(c))) if (v > (b.snap.summons[l] ?? 0)) s.own[`L:${l}`] = src;
}

let names: Map<string, string> | null = null;
/** Le nom d'un effet (« Consécration », « Diablotin », « Totem de lave »…) → sa source : carte, sort, objet ou potion. */
function sourceByName(c: CombatState, label: string): string {
  if (!names) {
    names = new Map();
    for (const [id, p] of Object.entries(POTIONS)) names.set(`*${p.name}`, `p:${id}`);
    for (const [id, it] of Object.entries(ITEMS)) names.set(`*${it.name}`, `o:${id}`);
    for (const [id, sp] of Object.entries(SPELLS)) names.set(`${sp.classId ?? 'guerrier'}|${sp.name}`, `s:${id}`);
    for (const [id, cd] of Object.entries(CARDS)) {
      if (cd.type === 'Statut') continue;
      names.set(`${cd.classId ?? '*'}|${cd.name}`, `c:${id}`);
      if (!names.has(`*${cd.name}`)) names.set(`*${cd.name}`, `c:${id}`);
    }
  }
  const cls = c.classId ?? 'guerrier';
  return names.get(`${cls}|${label}`) ?? names.get(`*${label}`) ?? `e:${label}`;
}

/** D'où viennent ces dégâts sur cet ennemi ? */
function damageSource(c: CombatState, target: EnemyState, s: CombatStatsState): string {
  const last = c.fx?.[c.fx.length - 1];
  const label = last?.kind === 'tick' && last.who === target.uid ? last.label : null;
  // Un effet posé (Brûlure, Poison…) revient à la carte qui l'a posé, même s'il part pendant une autre carte.
  const field = label ? EFFECT_FIELD[label] : undefined;
  if (field) {
    const owner = s.own[`${target.uid}:${field}`];
    if (owner) return owner;
  }
  // Un DoT, une invocation (diablotins, démon majeur, Sylvains…) reviennent à la carte qui les a posés.
  if (label) {
    const owner = s.own[`${target.uid}:L:${label}`] ?? s.own[`L:${label}`];
    if (owner) return owner;
  }
  if (s.src) return s.src;
  if (label) return sourceByName(c, label);
  return 'e:Autre';
}

function credit(s: CombatStatsState, src: string, slot: 1 | 2, n: number): void {
  if (n <= 0) return;
  const [kind, id] = [src.slice(0, 1), src.slice(2)];
  if (kind === 'c') row(s.cj, id, 4)[slot] += n;
  else if (kind === 's') row(s.sp, id, 3)[slot] += n;
  else if (slot === 1) s.ot[src] = (s.ot[src] ?? 0) + n;
}

/** Des PV retirés à un ennemi (appelé par damageEnemy). */
export function noteDamageDealt(c: CombatState, target: EnemyState, hpLost: number): void {
  if (hpLost <= 0) return;
  const s = st(c);
  credit(s, damageSource(c, target, s), 1, hpLost);
}

/** Du blocage gagné (appelé par gainBlock et gainAegis) : rendu à la carte ou au sort en cours. */
export function noteBlock(c: CombatState, amount: number): void {
  const s = c.cs as CombatStatsState | undefined;
  if (!s?.src || amount <= 0) return;
  credit(s, s.src, 2, amount);
}

/** Une carte piochée. */
export function noteDraw(c: CombatState, id: string): void {
  row(st(c).cj, id, 4)[3] += 1;
}

/** Le nom d'une intention ennemie, pour le bilan. */
export function intentName(i: Intent): string {
  const x = i as { cast?: string; label?: string; kind: string };
  return x.cast ?? x.label ?? (x.kind === 'attack' ? 'Attaque' : x.kind);
}

/** Un ennemi commence (ou finit, null) son action : les dégâts reçus pendant ce temps sont à lui. */
export function setFoe(c: CombatState, who: string | null): void {
  st(c).foe = who ?? undefined;
}

/** Des dégâts reçus par le joueur (appelé par damagePlayer). */
export function noteDamageTaken(c: CombatState, amount: number, hpLoss: number): void {
  if (amount <= 0) return;
  const s = st(c);
  const last = c.fx?.[c.fx.length - 1];
  const key = last?.kind === 'tick' && last.who === 'player' ? last.label : s.foe ?? 'Autre';
  const r = row(s.dr, key, 3);
  r[0] += 1;
  r[1] += amount;
  r[2] += hpLoss;
}

/** Le bilan à garder dans le journal (sans l'état de travail). */
export function combatStats(c: CombatState): CombatStats | undefined {
  const s = c.cs as CombatStatsState | undefined;
  if (!s) return undefined;
  return { cj: s.cj, sp: s.sp, ot: s.ot, dr: s.dr, po: s.po, pv0: s.pv0 };
}
