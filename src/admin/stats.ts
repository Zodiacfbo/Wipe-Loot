// Les calculs de la page admin, faits dans le navigateur à partir des journaux de runs et des fiches joueurs.
// Sans Firebase ni DOM : testés dans tests/admin_stats.test.ts.
import type { RunJournal } from '../journal';
import { treesFor } from '../engine/talents';
import { rewardPool } from '../engine/cards';
import { todayIso } from '../cloud_logic';

export const DAY_MS = 24 * 60 * 60 * 1000;

// ---------- Estimation de la consommation Firebase ----------
// On ne lit pas les vrais compteurs (impossible depuis une page web) : on estime à partir de l'activité.
// À corriger en comparant un jour avec la console Firebase (onglet Utilisation).
/** Ouvertures du jeu par joueur et par jour. */
export const OUVERTURES_PAR_JOUEUR = 2;
/** Lectures à chaque ouverture : config (saison, news), compte bloqué ?, fiche joueur, ses messages. */
export const LECTURES_OUVERTURE = 5;
/** La config relue toutes les 10 minutes de jeu. */
export const LECTURES_PAR_HEURE = 6;
/** Temps de jeu moyen par joueur et par jour (heures). */
export const HEURES_PAR_JOUEUR = 1;
/** Écritures pendant une run : une par étape jouée (environ), plus le profil et le journal à la fin. */
export const ECRITURES_PAR_RUN = 20 + 2;
/** Écritures par joueur et par jour en dehors des runs (connexion, talents…). */
export const ECRITURES_PAR_JOUEUR = 2;
export const LIMITE_LECTURES = 50000;
export const LIMITE_ECRITURES = 20000;

export function estimateUsage(players: number, runs: number, adminReads: number): { reads: number; writes: number } {
  return {
    reads: Math.round(players * (OUVERTURES_PAR_JOUEUR * LECTURES_OUVERTURE + HEURES_PAR_JOUEUR * LECTURES_PAR_HEURE) + adminReads),
    writes: Math.round(runs * ECRITURES_PAR_RUN + players * ECRITURES_PAR_JOUEUR),
  };
}

/** Vert sous 50 %, orange de 50 à 80 %, rouge au-delà (avec un symbole, pas seulement la couleur). */
export function usageLevel(value: number, limit: number): { pct: number; level: 'ok' | 'attention' | 'danger'; sign: string } {
  const pct = Math.round((100 * value) / limit);
  if (pct >= 80) return { pct, level: 'danger', sign: '⛔' };
  if (pct >= 50) return { pct, level: 'attention', sign: '⚠' };
  return { pct, level: 'ok', sign: '✓' };
}

// ---------- Activité ----------

export interface PlayerRow {
  uid: string;
  pseudo: string;
  majMs: number;
}

const dayOf = (ms: number) => todayIso(new Date(ms));

/** Joueurs actifs un jour donné : une run finie ce jour-là, ou leur sauvegarde mise à jour. */
export function activeOn(day: string, players: PlayerRow[], runs: RunJournal[]): Set<string> {
  const set = new Set<string>();
  for (const p of players) if (dayOf(p.majMs) === day) set.add(p.uid);
  for (const r of runs) if (dayOf(r.finMs) === day) set.add(r.uid);
  return set;
}

/** Les N derniers jours (du plus ancien au plus récent), avec le nombre de joueurs actifs et de runs. */
export function dailyActivity(players: PlayerRow[], runs: RunJournal[], days: number, now = Date.now()): { day: string; players: number; runs: number }[] {
  const out: { day: string; players: number; runs: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = dayOf(now - i * DAY_MS);
    out.push({ day, players: activeOn(day, players, runs).size, runs: runs.filter((r) => dayOf(r.finMs) === day).length });
  }
  return out;
}

/** Joueurs qui décrochent : pas revenus depuis 3 jours ou plus. */
export function droppingOut(players: PlayerRow[], now = Date.now(), days = 3): PlayerRow[] {
  return players.filter((p) => now - p.majMs >= days * DAY_MS).sort((a, b) => b.majMs - a.majMs);
}

// ---------- Équilibrage ----------

/** Rentrée à la guilde après un seigneur (ni victoire ni chute). */
export const isRetreat = (r: RunJournal): boolean => !r.victoire && r.cause === 'Retour à la guilde';
/** Le seigneur vaincu avant un retour : Vulkhar ou Vhaeryx aux Profondeurs, le Sonneur de glas ou le Recouseur dans la Nécropole. */
export const retreatLord = (chapitre: number): string => (chapitre >= 11 ? (chapitre >= 12 ? 'le Recouseur' : 'le Sonneur de glas') : chapitre >= 2 ? 'Vhaeryx' : 'Vulkhar');

// ---------- Les deux expéditions (Profondeurs Ardentes, Nécropole céleste) ----------

export type Expedition = 'profondeurs' | 'necropole';
/** L'expédition d'une run : le champ du journal (depuis le 6 décembre 2026), sinon son chapitre (11 à 13 dans la Nécropole). */
export const expeditionOf = (r: { chapitre: number; expedition?: string }): Expedition => (r.expedition === 'necropole' || r.chapitre >= 11 ? 'necropole' : 'profondeurs');
const ROMAN = ['I', 'II', 'III'];
/** Le chapitre affiché (I à III), quelle que soit l'expédition. */
export const chapterRoman = (chapitre: number): string => ROMAN[(chapitre >= 11 ? chapitre - 10 : chapitre) - 1] ?? String(chapitre);
export const EXPEDITION_LABEL: Record<Expedition, string> = { profondeurs: '🔥 Profondeurs', necropole: '❄ Nécropole' };
/** « ❄ Nécropole · chap. II ». */
export const whereLabel = (r: { chapitre: number; expedition?: string }): string => `${EXPEDITION_LABEL[expeditionOf(r)]} · chap. ${chapterRoman(r.chapitre)}`;

/** Où en est un joueur, d'après la run de sa sauvegarde en ligne : null s'il est au hall (pas de run, ou run finie). */
export function whereNow(runJson: string | null): { expedition: Expedition; classe: string; text: string } | null {
  if (!runJson) return null;
  let run: { classId?: string; act?: number; expedition?: string; screen?: string; chestDone?: boolean; position?: number | null; map?: { nodes?: { floor: number }[] }; difficulty?: number };
  try { run = JSON.parse(runJson); } catch { return null; }
  if (!run || run.screen === 'gameover' || (run.screen === 'victory' && run.chestDone)) return null;
  const chapitre = run.act ?? 1;
  const floor = run.position == null ? null : run.map?.nodes?.[run.position]?.floor;
  const step = floor == null ? 'entrée' : `étape ${floor + 1}`;
  return { expedition: expeditionOf({ chapitre, expedition: run.expedition }), classe: run.classId ?? '?', text: `${whereLabel({ chapitre, expedition: run.expedition })} · ${step}${run.difficulty ? ` · diff. ${run.difficulty}` : ''}` };
}

/** Les retours à la guilde, comptés par seigneur vaincu. */
export function retreatsByLord(runs: RunJournal[]): { lord: string; count: number }[] {
  const map = new Map<string, number>();
  for (const r of runs) if (isRetreat(r)) map.set(retreatLord(r.chapitre), (map.get(retreatLord(r.chapitre)) ?? 0) + 1);
  return ['Vulkhar', 'Vhaeryx'].filter((l) => map.has(l)).map((lord) => ({ lord, count: map.get(lord)! }));
}

export interface Rate {
  key: string;
  runs: number;
  wins: number;
  /** Retours à la guilde (pas comptés dans le taux). */
  retreats: number;
  pct: number;
}

function rates(runs: RunJournal[], keyOf: (r: RunJournal) => string | null): Rate[] {
  const map = new Map<string, { runs: number; wins: number; retreats: number }>();
  for (const r of runs) {
    const k = keyOf(r);
    if (k === null) continue;
    const e = map.get(k) ?? { runs: 0, wins: 0, retreats: 0 };
    e.runs++;
    if (r.victoire) e.wins++;
    if (isRetreat(r)) e.retreats++;
    map.set(k, e);
  }
  return [...map.entries()].map(([key, e]) => ({ key, runs: e.runs, wins: e.wins, retreats: e.retreats, pct: Math.round((100 * e.wins) / e.runs) })).sort((a, b) => b.runs - a.runs);
}

export const winsByClass = (runs: RunJournal[]) => rates(runs, (r) => r.classe);
export const winsByDifficulty = (runs: RunJournal[]) => rates(runs, (r) => String(r.difficulte)).sort((a, b) => Number(a.key) - Number(b.key));
export const winsByVersion = (runs: RunJournal[]) => rates(runs, (r) => r.version);

/** L'arbre où la run a le plus de talents (« Feu », « Givre »…), ou « aucun » au niveau 1. */
export function mainTree(r: RunJournal): string {
  let best = 'aucun talent';
  let n = 0;
  for (const tree of treesFor(r.classe)) {
    const ids = new Set(tree.tiers.flat().map((t) => t.id));
    const c = r.talents.filter((id) => ids.has(id)).length;
    if (c > n) { n = c; best = tree.name; }
  }
  return best;
}
export const winsByTree = (runs: RunJournal[]) => rates(runs, (r) => `${r.classe} · ${mainTree(r)}`);

/** Où les expéditions s'arrêtent : nombre de défaites par combat, du plus meurtrier au moins (sans les retours à la guilde). */
export function stopsByEncounter(runs: RunJournal[]): { cause: string; count: number; chapitre: number }[] {
  const map = new Map<string, { count: number; chapitre: number }>();
  for (const r of runs) {
    if (r.victoire || !r.cause || isRetreat(r)) continue;
    const e = map.get(r.cause) ?? { count: 0, chapitre: r.chapitre };
    e.count++;
    map.set(r.cause, e);
  }
  return [...map.entries()].map(([cause, e]) => ({ cause, ...e })).sort((a, b) => b.count - a.count);
}

/**
 * Les cartes les moins prises, par classe : la part des runs dont le paquet final contient la carte
 * (cartes de récompense seulement, pas celles du paquet de départ). En rouge sous 15 %.
 */
export function cardPickRates(runs: RunJournal[], classId: string): { id: string; pct: number }[] {
  const mine = runs.filter((r) => r.classe === classId);
  if (mine.length === 0) return [];
  return rewardPool(classId).map((id) => {
    const n = mine.filter((r) => r.paquet.some((c) => c.replace(/\+$/, '') === id)).length;
    return { id, pct: Math.round((100 * n) / mine.length) };
  }).sort((a, b) => a.pct - b.pct);
}

// ---------- Le journal des choix ----------

/**
 * Les cartes proposées en récompense et la part prise quand elles sont proposées (journal des choix).
 * Les moins prises d'abord ; seulement les cartes proposées au moins `min` fois.
 */
export function cardOfferRates(runs: RunJournal[], classId: string, min = 3): { id: string; offered: number; taken: number; pct: number }[] {
  const stats = new Map<string, { offered: number; taken: number }>();
  for (const r of runs) {
    if (r.classe !== classId) continue;
    for (const c of r.choix ?? []) {
      if (c.t !== 'cartes') continue;
      for (const id of c.o) {
        const s = stats.get(id) ?? { offered: 0, taken: 0 };
        s.offered += 1;
        if (c.p === id) s.taken += 1;
        stats.set(id, s);
      }
    }
  }
  return [...stats.entries()].filter(([, s]) => s.offered >= min)
    .map(([id, s]) => ({ id, ...s, pct: Math.round((100 * s.taken) / s.offered) }))
    .sort((a, b) => a.pct - b.pct || b.offered - a.offered);
}

/** Les combats qui coûtent le plus de PV en moyenne (journal des choix), avec leur part de chutes. */
export function costlyFights(runs: RunJournal[], min = 3): { name: string; count: number; pv: number; falls: number }[] {
  const stats = new Map<string, { count: number; pv: number; falls: number }>();
  for (const r of runs) {
    for (const c of r.choix ?? []) {
      if (c.t !== 'combat') continue;
      const s = stats.get(c.n) ?? { count: 0, pv: 0, falls: 0 };
      s.count += 1;
      s.pv += c.pv;
      if (c.fin === 'chute') s.falls += 1;
      stats.set(c.n, s);
    }
  }
  return [...stats.entries()].filter(([, s]) => s.count >= min)
    .map(([name, s]) => ({ name, count: s.count, pv: Math.round(s.pv / s.count), falls: Math.round((100 * s.falls) / s.count) }))
    .sort((a, b) => b.pv - a.pv);
}

// ---------- Scores suspects ----------

/** Règles simples : victoire en moins de 10 minutes, ou score plus de 2 fois la médiane du joueur. */
export function suspicious(runs: RunJournal[]): { run: RunJournal; why: string }[] {
  const out: { run: RunJournal; why: string }[] = [];
  const byPlayer = new Map<string, number[]>();
  for (const r of runs) byPlayer.set(r.uid, [...(byPlayer.get(r.uid) ?? []), r.score]);
  for (const r of runs) {
    if (r.victoire && r.dureeMin !== null && r.dureeMin < 10) { out.push({ run: r, why: `victoire en ${r.dureeMin} min` }); continue; }
    const scores = [...(byPlayer.get(r.uid) ?? [])].sort((a, b) => a - b);
    const median = scores[Math.floor(scores.length / 2)] ?? 0;
    if (scores.length >= 3 && median > 0 && r.score > 2 * median) out.push({ run: r, why: `score ${r.score}, plus de 2 fois sa médiane (${median})` });
  }
  return out;
}

// ---------- Bilan détaillé des combats (depuis le 5 décembre 2026, src/engine/combatlog.ts) ----------

type FightChoice = Extract<NonNullable<RunJournal['choix']>[number], { t: 'combat' }>;
type Detailed = FightChoice & { d: NonNullable<FightChoice['d']> };

/** Les combats d'une run qui ont leur bilan détaillé. */
export function detailedFights(r: RunJournal): Detailed[] {
  return (r.choix ?? []).filter((c): c is Detailed => c.t === 'combat' && !!c.d);
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

/** Les dégâts infligés d'un combat (cartes, sorts et le reste). */
export function fightDealt(d: Detailed['d']): number {
  return sum(Object.values(d.cj).map((v) => v[1])) + sum(Object.values(d.sp).map((v) => v[1])) + sum(Object.values(d.ot));
}

/** Ce qui a fait des dégâts dans une liste de combats : « c:id », « s:id » ou la clé d'une autre source. */
export interface SourceLine { key: string; plays: number; dmg: number; block: number; draws: number; idle: number }

/** Le bilan d'une run : totaux, cartes et sorts (avec les combats où une carte piochée n'a jamais été jouée), ce qui a fait mal. */
export function runBilan(r: RunJournal): { fights: number; dealt: number; taken: number; drunk: number; kept: number; sources: SourceLine[]; hurts: { key: string; pv: number }[] } | null {
  const fights = detailedFights(r);
  if (!fights.length) return null;
  const src = new Map<string, SourceLine>();
  const line = (key: string) => src.get(key) ?? (src.set(key, { key, plays: 0, dmg: 0, block: 0, draws: 0, idle: 0 }).get(key)!);
  const hurts = new Map<string, number>();
  let dealt = 0, taken = 0, drunk = 0;
  for (const f of fights) {
    dealt += fightDealt(f.d);
    for (const [id, [n, dmg, bl, dr]] of Object.entries(f.d.cj)) {
      const l = line(`c:${id}`);
      l.plays += n; l.dmg += dmg; l.block += bl; l.draws += dr ?? 0;
      if (n === 0 && (dr ?? 0) > 0) l.idle += 1;
    }
    for (const [id, [n, dmg, bl]] of Object.entries(f.d.sp)) { const l = line(`s:${id}`); l.plays += n; l.dmg += dmg; l.block += bl; }
    for (const [k, dmg] of Object.entries(f.d.ot)) line(k).dmg += dmg;
    for (const [k, v] of Object.entries(f.d.dr)) { hurts.set(k, (hurts.get(k) ?? 0) + v[2]); taken += v[2]; }
    drunk += f.d.po.length;
  }
  return {
    fights: fights.length, dealt, taken, drunk, kept: r.potions?.length ?? 0,
    sources: [...src.values()].sort((a, b) => b.dmg - a.dmg || b.block - a.block || b.plays - a.plays),
    hurts: [...hurts.entries()].map(([key, pv]) => ({ key, pv })).filter((h) => h.pv > 0).sort((a, b) => b.pv - a.pv),
  };
}

/** Les cartes d'une classe, sur tous ses combats détaillés : jouées par combat (où elles étaient en main), dégâts et blocage par jeu. */
export function cardPlayStats(runs: RunJournal[], classId: string, min = 3): { id: string; fights: number; perFight: number; dmg: number; block: number }[] {
  const m = new Map<string, { fights: number; plays: number; dmg: number; block: number }>();
  for (const r of runs) {
    if (r.classe !== classId) continue;
    for (const f of detailedFights(r)) {
      for (const [id, [n, dmg, bl, dr]] of Object.entries(f.d.cj)) {
        if (n === 0 && !(dr ?? 0)) continue;
        const s = m.get(id) ?? { fights: 0, plays: 0, dmg: 0, block: 0 };
        s.fights += 1; s.plays += n; s.dmg += dmg; s.block += bl;
        m.set(id, s);
      }
    }
  }
  const r1 = (x: number) => Math.round(x * 10) / 10;
  return [...m.entries()].filter(([, s]) => s.fights >= min)
    .map(([id, s]) => ({ id, fights: s.fights, perFight: r1(s.plays / s.fights), dmg: s.plays ? r1(s.dmg / s.plays) : 0, block: s.plays ? r1(s.block / s.plays) : 0 }))
    .sort((a, b) => a.perFight - b.perFight);
}

/** Les attaques ennemies (et effets) qui coûtent le plus de PV : moyenne par combat où elles frappent, et part de ces combats perdus. */
export function hurtfulAttacks(runs: RunJournal[], min = 3): { key: string; fights: number; pv: number; falls: number }[] {
  const m = new Map<string, { fights: number; pv: number; falls: number }>();
  for (const r of runs) {
    for (const f of detailedFights(r)) {
      for (const [k, v] of Object.entries(f.d.dr)) {
        const s = m.get(k) ?? { fights: 0, pv: 0, falls: 0 };
        s.fights += 1; s.pv += v[2];
        if (f.fin === 'chute') s.falls += 1;
        m.set(k, s);
      }
    }
  }
  return [...m.entries()].filter(([, s]) => s.fights >= min)
    .map(([key, s]) => ({ key, fights: s.fights, pv: Math.round(s.pv / s.fights), falls: Math.round((100 * s.falls) / s.fights) }))
    .sort((a, b) => b.pv - a.pv);
}

/** Les potions : bues en combat, gardées à la fin d'une expédition gagnée ou perdue. Toutes classes. */
export function potionStats(runs: RunJournal[]): { id: string; drunk: number; keptWin: number; keptLoss: number }[] {
  const m = new Map<string, { drunk: number; keptWin: number; keptLoss: number }>();
  const get = (id: string) => m.get(id) ?? (m.set(id, { drunk: 0, keptWin: 0, keptLoss: 0 }).get(id)!);
  for (const r of runs) {
    const fights = detailedFights(r);
    if (!fights.length) continue;
    for (const f of fights) for (const x of f.d.po) get(x.id).drunk += 1;
    for (const id of r.potions ?? []) { if (r.victoire) get(id).keptWin += 1; else get(id).keptLoss += 1; }
  }
  return [...m.entries()].map(([id, s]) => ({ id, ...s })).sort((a, b) => b.drunk + b.keptLoss - (a.drunk + a.keptLoss));
}

/** Les sorts de la barre d'une classe : part des runs où ils sont dans la barre à la fin, lancers par combat (combats détaillés de ces runs). */
export function spellUseStats(runs: RunJournal[], classId: string): { id: string; share: number; perFight: number }[] {
  const mine = runs.filter((r) => r.classe === classId && r.sorts && detailedFights(r).length);
  if (!mine.length) return [];
  const m = new Map<string, { runs: number; fights: number; casts: number }>();
  for (const r of mine) {
    const fights = detailedFights(r);
    const ids = new Set([...(r.sorts ?? []), ...fights.flatMap((f) => Object.keys(f.d.sp))]);
    for (const id of ids) {
      const s = m.get(id) ?? { runs: 0, fights: 0, casts: 0 };
      if (r.sorts?.includes(id)) s.runs += 1;
      s.fights += fights.length;
      s.casts += sum(fights.map((f) => f.d.sp[id]?.[0] ?? 0));
      m.set(id, s);
    }
  }
  return [...m.entries()].map(([id, s]) => ({ id, share: Math.round((100 * s.runs) / mine.length), perFight: Math.round((10 * s.casts) / s.fights) / 10 }))
    .sort((a, b) => b.share - a.share || b.perFight - a.perFight);
}
