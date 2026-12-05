// Le bilan détaillé des combats (5 décembre 2026, src/engine/combatlog.ts) et ses tableaux dans l'admin (src/admin/stats.ts).
import { describe, expect, it } from 'vitest';
import { createCombat, endTurn, playCard } from '../src/engine/combat';
import { BOSS_ENCOUNTER } from '../src/engine/enemies';
import { drinkInCombat } from '../src/engine/potions';
import { combatStats } from '../src/engine/combatlog';
import { afterCombatAction, chooseNode, newRun } from '../src/engine/run';
import { reachable } from '../src/engine/map';
import { runJournal, type RunJournal } from '../src/journal';
import { cardPlayStats, hurtfulAttacks, potionStats, runBilan, spellUseStats } from '../src/admin/stats';
import type { CardInstance, CombatState } from '../src/engine/types';

const deckOf = (ids: string[]): CardInstance[] => ids.map((id, i) => ({ uid: 1000 + i, id, upgraded: false }));

function fight(classId: string, hand: string[]): CombatState {
  const c = createCombat(BOSS_ENCOUNTER, deckOf(Array(12).fill('frappe')), 80, 80, 3, 1, {}, [], undefined, classId);
  c.hand = hand.map((id, i) => ({ uid: 5000 + i, id, upgraded: false }));
  c.player.energy = 10;
  return c;
}

/** Une liste dans une liste : Firestore la refuse, et tout le journal avec. */
function nestedArray(x: unknown, inArray = false): boolean {
  if (Array.isArray(x)) return inArray || x.some((v) => nestedArray(v, true));
  if (x && typeof x === 'object') return Object.values(x).some((v) => nestedArray(v, false));
  return false;
}

describe('le bilan détaillé d\'un combat', () => {
  it('compte la carte jouée, ses dégâts et son blocage, et les cartes piochées', () => {
    const c = fight('guerrier', ['frappe', 'parade']);
    const target = c.enemies.find((e) => !e.dead)!;
    expect(playCard(c, 0, target.uid)).toBe(true);
    expect(playCard(c, 0)).toBe(true);
    const s = combatStats(c)!;
    expect(s.cj.frappe[0]).toBe(1);
    expect(s.cj.frappe[1]).toBeGreaterThan(0);
    expect(s.cj.parade[0]).toBe(1);
    expect(s.cj.parade[2]).toBeGreaterThan(0);
    expect(s.pv0).toBe(80);
    // La main de départ a été piochée (5 Frappes).
    expect(s.cj.frappe[3]).toBeGreaterThan(0);
  });

  it('rend les dégâts d\'une Brûlure à la carte qui l\'a posée, même plus tard', () => {
    const c = fight('mage', ['roussir']);
    const target = c.enemies.find((e) => !e.dead)!;
    playCard(c, 0, target.uid);
    const direct = combatStats(c)!.cj.roussir[1];
    endTurn(c);
    const s = combatStats(c)!;
    expect(s.cj.roussir[1]).toBeGreaterThan(direct);
    expect(s.ot['e:Brûlure']).toBeUndefined();
  });

  it('note les dégâts reçus par ennemi et attaque, et les potions bues avec leur tour', () => {
    const c = fight('guerrier', []);
    drinkInCombat(c, 'potion_explosive');
    endTurn(c);
    const s = combatStats(c)!;
    expect(s.po).toEqual([{ id: 'potion_explosive', t: 1 }]);
    expect(s.ot['p:potion_explosive']).toBeGreaterThan(0);
    const keys = Object.keys(s.dr);
    expect(keys.length).toBeGreaterThan(0);
    expect(keys.every((k) => k.includes(' · ') || !k.includes('Autre'))).toBe(true);
  });

  it('part dans le journal sans liste dans une liste (Firestore)', () => {
    const run = newRun(7);
    chooseNode(run, reachable(run.map, null)[0].id);
    const c = run.combat!;
    const t = c.enemies.find((e) => !e.dead)!;
    const i = c.hand.findIndex((k) => k.id === 'frappe');
    if (i >= 0) playCard(c, i, t.uid);
    drinkInCombat(c, 'potion_explosive');
    for (const e of c.enemies) e.dead = true;
    c.phase = 'victory';
    afterCombatAction(run);
    const fightLog = run.choix!.find((x) => x.t === 'combat');
    expect(fightLog?.t === 'combat' && fightLog.d?.po.length).toBe(1);
    const j = runJournal(run, undefined, { uid: 'u', pseudo: 'p' }, 'v', null);
    expect(nestedArray(j)).toBe(false);
  });
});

describe('les tableaux de l\'admin', () => {
  const run = (over: Partial<RunJournal>): RunJournal => ({
    uid: 'u', pseudo: 'p', classe: 'guerrier', talents: [], difficulte: 0, victoire: false, chapitre: 1, etapes: 3, cause: 'Krâgg', causeEnnemis: [],
    chutes: 1, combats: 2, gardiens: 0, score: 0, paquet: [], equipement: [], dureeMin: 10, version: 'v', finMs: 0, potions: ['potion_soins'], sorts: ['charge'], ...over,
  });
  const d = (over: object) => ({ cj: {}, sp: {}, ot: {}, dr: {}, po: [], pv0: 70, ...over });
  const runs = [run({ choix: [
    { t: 'combat', e: 1, n: 'Sbires', k: 'combat', tours: 3, pv: 5, fin: 'victoire', d: d({ cj: { frappe: [4, 24, 0, 5], parade: [2, 0, 10, 3], rage: [0, 0, 0, 2] }, sp: { charge: [2, 10, 0] }, dr: { 'Sbire · Attaque': [3, 12, 5] } }) },
    { t: 'combat', e: 2, n: 'Krâgg', k: 'elite', tours: 6, pv: 40, fin: 'chute', d: d({ cj: { frappe: [6, 30, 0, 6], rage: [0, 0, 0, 1] }, ot: { 'e:Loup': 7 }, dr: { 'Krâgg · Morsure': [4, 50, 40], 'Sbire · Attaque': [1, 4, 0] }, po: [{ id: 'potion_explosive', t: 2 }] }) },
  ] })];

  it('fait le bilan d\'une run', () => {
    const b = runBilan(runs[0])!;
    expect(b.fights).toBe(2);
    expect(b.dealt).toBe(24 + 10 + 30 + 7);
    expect(b.taken).toBe(45);
    expect(b.drunk).toBe(1);
    expect(b.kept).toBe(1);
    expect(b.sources.find((l) => l.key === 'c:rage')!.idle).toBe(2);
    expect(b.hurts[0]).toEqual({ key: 'Krâgg · Morsure', pv: 40 });
    expect(runBilan(run({ choix: [] }))).toBeNull();
  });

  it('calcule les cartes jouées, les attaques qui font mal, les potions et les sorts', () => {
    const plays = cardPlayStats(runs, 'guerrier', 1);
    expect(plays[0]).toEqual({ id: 'rage', fights: 2, perFight: 0, dmg: 0, block: 0 });
    expect(plays.find((p) => p.id === 'frappe')).toEqual({ id: 'frappe', fights: 2, perFight: 5, dmg: 5.4, block: 0 });
    expect(hurtfulAttacks(runs, 1)[0]).toEqual({ key: 'Krâgg · Morsure', fights: 1, pv: 40, falls: 100 });
    expect(hurtfulAttacks(runs, 1)[1]).toEqual({ key: 'Sbire · Attaque', fights: 2, pv: 3, falls: 50 });
    expect(potionStats(runs)).toEqual([{ id: 'potion_explosive', drunk: 1, keptWin: 0, keptLoss: 0 }, { id: 'potion_soins', drunk: 0, keptWin: 0, keptLoss: 1 }].sort((a, b) => b.drunk + b.keptLoss - (a.drunk + a.keptLoss)));
    expect(spellUseStats(runs, 'guerrier')).toEqual([{ id: 'charge', share: 100, perFight: 1 }]);
  });
});
