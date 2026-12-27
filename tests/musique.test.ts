import { describe, expect, it } from 'vitest';
import { ACTS } from '../src/engine/acts';
import { newRun } from '../src/engine/run';
import { createCombat } from '../src/engine/combat';
import type { RunState } from '../src/engine/types';
import { airCourt, choixMusique, COLOSSES, DUREES, instant, nomPiste, PRISONNIERS } from '../src/musique_choix';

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
    for (const [k, d] of Object.entries(DUREES)) if (k.endsWith('_dechaine')) expect(DUREES[k.replace('_dechaine', '') as keyof typeof DUREES]).toBe(d);
  });
  it('hors combat : hall, carte, feu de camp', () => {
    const run = newRun(7, 'guerrier');
    expect(choixMusique(null).piste).toBe('guilde');
    run.screen = 'map'; expect(choixMusique(run).piste).toBe('aube');
    run.screen = 'campfire'; expect(choixMusique(run).piste).toBe('braises');
  });
  it('chaque combat de chaque chapitre a sa musique, du bon genre', () => {
    const gardiens = new Set(['geant', 'garde', 'dragonne']);
    for (const a of Object.values(ACTS)) {
      for (const e of [...a.easy, ...a.hard]) expect(gardiens.has(choixMusique(enCombat(a.num, e.enemies)).piste), e.name).toBe(false);
      for (const e of a.elites) expect(gardiens.has(choixMusique(enCombat(a.num, e.enemies)).piste), e.name).toBe(true);
      expect(['vulkhar', 'vhaeryx', 'yzhar', 'sonneur', 'recouseur', 'sarvok']).toContain(choixMusique(enCombat(a.num, a.boss.enemies)).piste);
    }
    const connus = new Set(Object.values(ACTS).flatMap((a) => a.elites.flatMap((e) => e.enemies)));
    expect([...COLOSSES, ...PRISONNIERS].filter((id) => !connus.has(id))).toEqual([]);
  });
  it('les combats ordinaires alternent deux morceaux', () => {
    const run = enCombat(1, ACTS[1].easy[0].enemies);
    const un = choixMusique(run).piste;
    run.choix = [...(run.choix ?? []), { t: 'combat', e: 1, n: 'x', k: 'combat', tours: 2, pv: 0, fin: 'victoire' } as never];
    expect(choixMusique(run).piste).not.toBe(un);
  });
  it('les variantes passent après les premières versions, et chaque morceau a un nom', () => {
    const run = enCombat(2, ACTS[2].easy[0].enemies), vus: string[] = [];
    run.choix = [];
    for (let i = 0; i < 4; i++) { vus.push(choixMusique(run).piste); run.choix.push({ t: 'combat', e: i, n: 'x', k: 'combat', tours: 2, pv: 0, fin: 'victoire' } as never); }
    expect(vus).toEqual(['couvoirs', 'echiquier', 'couvoirs_v', 'echiquier_v']);
    for (const k of Object.keys(DUREES)) if (!/^air_|_dechaine$/.test(k)) expect(nomPiste(k), k).not.toBe(k);
  });
  it('la version forte suit les phases du seigneur, ou son déchaînement', () => {
    for (const [act, id, phase] of [[1, 'vulkhar', 2], [2, 'vhaeryx', 2], [12, 'recouseur', 2], [13, 'sarvok', 3]] as const) {
      const run = enCombat(act, [id], 13), e = run.combat!.enemies[0];
      expect(choixMusique(run)).toEqual({ piste: id, fort: false });
      e.phase = phase - 1; expect(choixMusique(run).fort).toBe(false);
      e.phase = phase; expect(choixMusique(run).fort).toBe(true);
      e.phase = 1; run.combat!.turn = 13; expect(choixMusique(run).fort).toBe(true);
    }
    const s = enCombat(11, ['sonneur'], 14);
    s.combat!.enemies[0].hp = Math.floor(s.combat!.enemies[0].maxHp / 2);
    expect(choixMusique(s).fort).toBe(true);
    const y = enCombat(3, ['yzhar'], 16);
    expect(choixMusique(y).piste).toBe('yzhar');
    y.combat!.enemies[0].phase = 2;
    expect(choixMusique(y).piste).toBe('oeil');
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
