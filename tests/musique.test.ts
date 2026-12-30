import { describe, expect, it } from 'vitest';
import { ACTS } from '../src/engine/acts';
import { newRun } from '../src/engine/run';
import { createCombat } from '../src/engine/combat';
import type { RunState } from '../src/engine/types';
import { airCourt, choixMusique, DU_DEBUT, DUREES, instant, nomPiste } from '../src/musique_choix';

const enCombat = (act: number, enemies: string[], enrageTurn: number | null = null): RunState => {
  const run = newRun(7, 'guerrier');
  run.act = act;
  run.combat = createCombat({ id: 'x', name: 'x', enemies, enrageTurn } as never, Array.from({ length: 12 }, (_, i) => ({ uid: 1000 + i, id: 'frappe', upgraded: false })), 500, 500, 5, 1);
  run.screen = 'combat';
  return run;
};

describe('Musique', () => {
  it('chaque morceau a son fichier, et chaque fichier son morceau', () => {
    const files = Object.keys(import.meta.glob('../public/musique/*.mp3')).map((f) => f.replace('../public/musique/', '').replace('.mp3', '')).sort();
    expect(Object.keys(DUREES).sort()).toEqual(files);
  });
  it('une version forte dure exactement comme la version calme (elles tournent ensemble)', () => {
    for (const [k, d] of Object.entries(DUREES)) if (k.endsWith('_fort')) expect(DUREES[k.replace('_fort', '') as keyof typeof DUREES]).toBe(d);
  });
  it('hors combat : le hall, le chapitre en version calme, le feu de camp', () => {
    const run = newRun(7, 'guerrier');
    expect(choixMusique(null).piste).toBe('hall');
    for (const act of [1, 2, 3, 11, 12, 13]) for (const screen of ['act', 'blessing', 'map', 'reward', 'event', 'shop'] as const) {
      run.act = act; run.screen = screen;
      expect(choixMusique(run)).toMatchObject({ piste: `chap${act}`, fort: false });
    }
    run.screen = 'campfire'; expect(choixMusique(run).piste).toBe('camp');
    run.screen = 'gameover'; expect(choixMusique(run).piste).toBe('hall');
    run.screen = 'victory'; expect(choixMusique(run).piste).toBe('hall');
  });
  it('en combat : le même morceau du chapitre avec sa batterie, le gardien, le seigneur', () => {
    const lords: Record<number, string> = { 1: 'seigneur', 2: 'seigneur', 3: 'yzhar', 11: 'seigneur', 12: 'seigneur', 13: 'sarvok' };
    for (const a of Object.values(ACTS)) {
      for (const e of [...a.easy, ...a.hard]) expect(choixMusique(enCombat(a.num, e.enemies)), e.name).toMatchObject({ piste: `chap${a.num}`, fort: true });
      for (const e of a.elites) expect(choixMusique(enCombat(a.num, e.enemies)), e.name).toMatchObject({ piste: 'gardien', fort: false });
      expect(choixMusique(enCombat(a.num, a.boss.enemies))).toMatchObject({ piste: lords[a.num], fort: false });
    }
  });
  it('chaque morceau a un nom, et une couche forte là où il en faut une', () => {
    for (const k of Object.keys(DUREES)) if (!/^air_|_fort$/.test(k)) expect(nomPiste(k), k).not.toBe(k);
    for (const k of [...DU_DEBUT, 'chap1', 'chap2', 'chap3', 'chap11', 'chap12', 'chap13']) expect(DUREES).toHaveProperty(`${k}_fort`);
  });
  it('la couche forte suit les phases du seigneur, ou son déchaînement', () => {
    for (const [act, id, phase] of [[1, 'vulkhar', 2], [2, 'vhaeryx', 2], [3, 'yzhar', 2], [12, 'recouseur', 2], [13, 'sarvok', 3]] as const) {
      const run = enCombat(act, [id], 13), e = run.combat!.enemies.find((x) => x.defId === id)!;
      expect(choixMusique(run).fort).toBe(false);
      e.phase = phase - 1; expect(choixMusique(run).fort).toBe(false);
      e.phase = phase; expect(choixMusique(run).fort).toBe(true);
      e.phase = 1; run.combat!.turn = 13; expect(choixMusique(run).fort).toBe(true);
    }
    const s = enCombat(11, ['sonneur'], 14), e = s.combat!.enemies.find((x) => x.defId === 'sonneur')!;
    e.hp = Math.floor(e.maxHp / 2);
    expect(choixMusique(s).fort).toBe(true);
  });
  it('danger : plus de Flamme et peu de PV ; folie : elle suit la jauge', () => {
    const run = enCombat(3, ACTS[3].easy[0].enemies), p = run.combat!.player;
    p.hp = Math.floor(p.maxHp * 0.3);
    run.wipesLeft = 1; expect(choixMusique(run).danger).toBe(false);
    run.wipesLeft = 0; expect(choixMusique(run).danger).toBe(true);
    p.hp = Math.ceil(p.maxHp * 0.5); expect(choixMusique(run).danger).toBe(false);
    expect(choixMusique(run).folie).toBe(0);
    run.combat!.folie = 5; expect(choixMusique(run).folie).toBe(0.5);
    run.screen = 'map'; expect(choixMusique(run)).toMatchObject({ danger: false, folie: 0 });
  });
  it('les airs courts : seigneur vaincu, chute, légendaire forgé, jamais en ouvrant une expédition', () => {
    const run = enCombat(1, ['vulkhar'], 13), combat = instant(run)!;
    run.screen = 'reward';
    const butin = instant(run)!;
    expect(airCourt(combat, butin)).toBe('air_victoire');
    expect(airCourt(null, butin)).toBeNull();
    expect(airCourt(butin, butin)).toBeNull();
    expect(airCourt({ ...combat, seigneur: false }, butin)).toBeNull();
    expect(airCourt(combat, { ...combat, screen: 'gameover' })).toBe('air_chute');
    expect(airCourt(butin, { ...butin, forge: true })).toBe('air_legende');
    expect(airCourt({ ...butin, seed: 1 }, { ...butin, forge: true })).toBeNull();
  });
});
