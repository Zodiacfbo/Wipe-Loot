import { describe, expect, it, vi } from 'vitest';
import { damageEnemy } from '../src/engine/actions';
import { createCombat } from '../src/engine/combat';
import type { Encounter } from '../src/engine/enemies';
import { HAUTS_FAITS, HF_BY_ID, grantDuringRun, hfProgress, profileAchievements, recordRun, runAchievements } from '../src/engine/hautsfaits';
import { foldCombat, runHfOf } from '../src/engine/hftrack';
import { awardRun } from '../src/engine/progression';
import { newRun } from '../src/engine/run';
import { emptyProfile, loadProfile, migrate } from '../src/engine/save';

/** Firestore refuse une liste dans une liste : on vérifie tout l'objet. */
function nestedList(v: unknown): boolean {
  if (Array.isArray(v)) return v.some((x) => Array.isArray(x) || nestedList(x));
  if (v && typeof v === 'object') return Object.values(v).some(nestedList);
  return false;
}

function profile() {
  const p = emptyProfile();
  p.startClass = 'guerrier';
  p.unlockedClasses = ['guerrier'];
  return p;
}

describe('les hauts faits', () => {
  it('la liste : 67 hauts faits, ids uniques, deux défis par classe jouable', () => {
    expect(HAUTS_FAITS.length).toBe(67);
    expect(new Set(HAUTS_FAITS.map((h) => h.id)).size).toBe(67);
    expect(HAUTS_FAITS.filter((h) => h.group === 'classes').length).toBe(18);
    expect(HAUTS_FAITS.filter((h) => h.secret).length).toBeGreaterThan(0);
  });

  it('ceux qui se lisent sur le profil (donnés aux joueurs actuels)', () => {
    const p = profile();
    p.stats.runs = 3;
    p.stats.wins = 1;
    p.kills = { vulkhar: 2 };
    p.classes.guerrier = { xp: 0, wins: 1 } as never;
    p.difficulty = { guerrier: 4 }; // difficulté 4 débloquée : gagné en 3
    const got = profileAchievements(p);
    expect(got).toEqual(expect.arrayContaining(['pa_premier_pas', 'pa_vulkhar', 'pa_yzhar', 'di_1', 'di_3']));
    expect(got).not.toContain('di_5');
    expect(got).not.toContain('pa_vhaeryx');
    expect(hfProgress(p, 'pa_trois_voies')).toEqual([1, 3]);
  });

  it('le profil passe en version 14 : hauts faits rétroactifs et message une fois', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) });
    const old = { version: 13, discoveredItems: [], guildChest: [], classes: {}, stats: { runs: 2, wins: 0 }, talents: {}, startClass: 'mage', unlockedClasses: ['mage'], difficulty: {}, lastDifficulty: 0, seenCards: [], seenEnemies: [], seenPotions: [], kills: { vulkhar: 1 } };
    store.set('wipe-and-loot:/:profil', JSON.stringify(old));
    const p = loadProfile();
    expect(p.version).toBe(14);
    expect(Object.keys(p.hf ?? {})).toEqual(expect.arrayContaining(['pa_premier_pas', 'pa_vulkhar']));
    expect(p.hfIntro).toBe(Object.keys(p.hf ?? {}).length);
    expect(p.hfNew).toEqual(Object.keys(p.hf ?? {}));
    // Un profil tout neuf : rien à annoncer.
    store.set('wipe-and-loot:/:profil', JSON.stringify({ ...old, stats: { runs: 0, wins: 0 }, kills: {} }));
    expect(loadProfile().hfIntro).toBeUndefined();
    vi.unstubAllGlobals();
  });

  it('un combat : le plus gros coup est retenu, puis versé dans la run', () => {
    const run = newRun(3, null, [], 0, 'guerrier');
    const enc: Encounter = { kind: 'combat', name: 'Test', enemies: ['vulkhar'] };
    const c = createCombat(enc, [], 80, 80, 1, 1);
    damageEnemy(c, c.enemies[0], 120, true);
    expect(c.hf?.hit).toBe(120);
    c.phase = 'victory';
    foldCombat(run, c, null, true);
    expect(runHfOf(run).hit).toBe(120);
    expect(runAchievements(run)).toContain('ex_coup_maitre');
  });

  it('un défi de classe ne compte que pour sa classe', () => {
    const run = newRun(3, null, [], 0, 'guerrier');
    runHfOf(run).f.cl_mage_1 = 1;
    runHfOf(run).f.cl_guerrier_1 = 1;
    const got = runAchievements(run);
    expect(got).toContain('cl_guerrier_1');
    expect(got).not.toContain('cl_mage_1');
  });

  it('pendant l\'expédition : accordé une seule fois, gardé pour l\'écran de fin', () => {
    const p = profile();
    const run = newRun(3, null, [], 0, 'guerrier');
    runHfOf(run).f.sc_au_bord = 1;
    expect(grantDuringRun(p, run)).toEqual(['sc_au_bord']);
    expect(grantDuringRun(p, run)).toEqual([]);
    expect(runHfOf(run).got).toEqual(['sc_au_bord']);
  });

  it('fin d\'expédition : carnet, dernières expéditions, records, sans liste dans une liste', () => {
    const p = profile();
    const run = newRun(3, null, [], 0, 'guerrier');
    run.screen = 'victory';
    run.act = 3;
    runHfOf(run).hit = 40;
    const sum = awardRun(p, run, 'guerrier');
    const got = recordRun(p, run, sum, 1000);
    expect(p.carnet?.all.runs).toBe(1);
    expect(p.carnet?.all.wins).toBe(1);
    expect(p.carnet?.cls.guerrier.lords).toEqual({ vulkhar: 1, vhaeryx: 1, yzhar: 1 });
    expect(p.carnet?.history[0]).toMatchObject({ c: 'guerrier', r: 'v', ch: 3 });
    expect(got.hf).toEqual(expect.arrayContaining(['pa_premier_pas', 'pa_yzhar']));
    expect(got.records).toEqual([]); // premier passage : rien à battre
    // Une deuxième expédition, un plus gros coup : record annoncé.
    const run2 = newRun(4, null, [], 0, 'guerrier');
    run2.screen = 'gameover';
    runHfOf(run2).hit = 55;
    const got2 = recordRun(p, run2, awardRun(p, run2, 'guerrier'), 2000);
    expect(got2.records).toContain('Plus gros coup : 55');
    expect(p.carnet?.history.length).toBe(2);
    expect(p.carnet?.history[0].r).toBe('c');
    expect(nestedList(p)).toBe(false);
    expect(nestedList(run2)).toBe(false);
    for (const id of got.hf) expect(HF_BY_ID[id]).toBeTruthy();
  });

  it('une run d\'avant les hauts faits (version 31) reçoit son suivi', () => {
    const run = newRun(3, null, [], 0, 'guerrier') as unknown as Record<string, unknown>;
    run.version = 31;
    delete run.hf;
    const m = migrate(JSON.parse(JSON.stringify(run)));
    expect(m?.version).toBe(33);
    expect(m?.hf).toBeTruthy();
  });
});
