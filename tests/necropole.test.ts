// La Nécropole céleste (docs/actes/NECROPOLE.md) : l'expédition, sa difficulté, le Givremort et ses seigneurs.
import { describe, expect, it } from 'vitest';
import { damageEnemy, makeEnemy } from '../src/engine/actions';
import { ACTS, EXPEDITIONS, chapterIndex, lastActOf } from '../src/engine/acts';
import { LORE } from '../src/engine/archives';
import { createCombat } from '../src/engine/combat';
import { difficultyMods } from '../src/engine/difficulty';
import { ENEMIES, type Encounter } from '../src/engine/enemies';
import { BOSS_ENCOUNTER_11, BOSS_ENCOUNTER_13, ENEMIES_NECROPOLE } from '../src/engine/enemies_necropole';
import { EVENTS } from '../src/engine/events';
import { NECRO, matroneWrap, necroEndTurn, necroEnemyStart, necroIntent } from '../src/engine/necropole';
import { awardRun, necropoleOpen } from '../src/engine/progression';
import { legendaryOpen } from '../src/engine/quests';
import { newRun, resolveEvent } from '../src/engine/run';
import { migrate } from '../src/engine/save';
import type { CardInstance, CombatMods, CombatState } from '../src/engine/types';

function deckOf(n: number): CardInstance[] {
  return Array.from({ length: n }, (_, i) => ({ uid: 1000 + i, id: 'frappe', upgraded: false }));
}

function fight(enc: Encounter, level = 0): CombatState {
  return createCombat(enc, deckOf(12), 500, 500, 7, 1, {}, [], difficultyMods(level, 'necropole') as unknown as CombatMods);
}

const ASSETS = new Set(Object.keys(import.meta.glob('../public/assets/*.png')).map((f) => f.replace('../public/assets/', '')));
const existsSync = (f: string) => ASSETS.has(f.replace('public/assets/', ''));

const enemy = (c: CombatState, id: string) => c.enemies.find((e) => e.defId === id)!;

describe('l\'expédition', () => {
  it('trois chapitres, actes 11 à 13, affichés I à III', () => {
    expect(EXPEDITIONS.necropole.lords).toEqual(['sonneur', 'recouseur', 'sarvok']);
    for (const act of [11, 12, 13]) expect(ACTS[act]).toBeTruthy();
    expect([11, 12, 13].map(chapterIndex)).toEqual([1, 2, 3]);
  });

  it('une run de la Nécropole : chapitre 11, pas de quête légendaire, sauvegarde relue', () => {
    const run = newRun(42, null, [], 5, 'mage', null, 'necropole');
    expect(run.act).toBe(11);
    expect(run.expedition).toBe('necropole');
    expect(lastActOf(run)).toBe(13);
    expect(legendaryOpen(run)).toBe(false);
    const back = migrate(JSON.parse(JSON.stringify(run)));
    expect(back?.expedition).toBe('necropole');
    expect(back?.version).toBe(33);
  });

  it('ouverte après une première victoire contre Yzhar', () => {
    expect(necropoleOpen({ stats: { wins: 0 }, classes: {} })).toBe(false);
    expect(necropoleOpen({ stats: { wins: 0 }, classes: {}, kills: { yzhar: 1 } })).toBe(true);
  });

  it('une victoire monte l\'échelle de la Nécropole, pas celle des Profondeurs', () => {
    const run = newRun(7, null, [], 0, 'guerrier', null, 'necropole');
    run.screen = 'victory';
    const p = { stats: { runs: 0, wins: 0 }, classes: {}, difficulty: { guerrier: 3 } } as never as Parameters<typeof awardRun>[0];
    awardRun(p, run);
    expect(p.difficulty?.guerrier).toBe(3);
    expect(p.difficultyNecro?.guerrier).toBe(1);
  });
});

describe('la difficulté de la Nécropole', () => {
  it('Givre 2 tours, 3 au niveau 6 ; relève au 9 ; seigneurs pressés au 10 ; rien aux Profondeurs', () => {
    expect(difficultyMods(0, 'necropole').frost).toBe(2);
    expect(difficultyMods(5, 'necropole').frost).toBe(2);
    expect(difficultyMods(6, 'necropole').frost).toBe(3);
    expect(difficultyMods(8, 'necropole').undeadRise).toBeFalsy();
    expect(difficultyMods(9, 'necropole').undeadRise).toBe(true);
    expect(difficultyMods(10, 'necropole').lordHaste).toBe(true);
    expect(difficultyMods(10).frost ?? 0).toBe(0);
  });

  it('le Givremort pèse au début de chaque combat', () => {
    const c = fight({ kind: 'combat', name: 'Goules', enemies: ['goule'] });
    expect(c.player.debuffs!.impie).toBe(2);
  });

  it('niveau 9 : un sbire marqué se relève à la moitié de ses PV', () => {
    const c = fight({ kind: 'combat', name: 'Squelettes', enemies: ['squelette_pont'] }, 9);
    const s = enemy(c, 'squelette_pont');
    s.rise = true;
    damageEnemy(c, s, 999);
    expect(s.dead).toBeFalsy();
    expect(s.hp).toBe(Math.ceil(s.maxHp / 2));
    damageEnemy(c, s, 999);
    expect(s.dead).toBe(true);
  });
});

describe('les seigneurs', () => {
  it('le Glas gèle la main et renforce le Sonneur ; une Cloche fêlée le fait taire', () => {
    const c = fight(BOSS_ENCOUNTER_11);
    const s = enemy(c, 'sonneur');
    s.intent = { kind: 'necro', act: 'glas', label: 'Glas' };
    const before = s.buffs.puissance;
    const n = c.hand.length;
    necroEndTurn(c);
    expect(c.hand.every((k) => k.gele)).toBe(true);
    expect(s.buffs.puissance).toBe(before + n);
    // La Cloche ne meurt pas tant que le Sonneur vit : elle se fêle.
    for (const k of c.hand) k.gele = undefined;
    const cloche = enemy(c, 'cloche');
    damageEnemy(c, cloche, 9999);
    expect(cloche.dead).toBeFalsy();
    expect(cloche.cracked).toBeGreaterThan(0);
    necroEndTurn(c);
    expect(c.hand.some((k) => k.gele)).toBe(false);
    expect(c.necroMarks?.glasSkipped).toBe(1);
    // Le Sonneur tombe : la Cloche se tait pour de bon.
    damageEnemy(c, s, 99999);
    expect(s.dead).toBe(true);
    expect(cloche.dead).toBe(true);
  });

  it('le Charnier et la Matrone ne rendent pas le combat sans fin', () => {
    const c = fight({ kind: 'combat', name: 'Charnier', enemies: ['charnier'] });
    const ch = enemy(c, 'charnier');
    for (let k = 0; k < 10; k++) { const r = makeEnemy(c, 'rat_crypte'); r.dead = true; c.enemies.push(r); }
    ch.block = 0;
    necroEnemyStart(c, ch);
    expect(ch.block).toBe(NECRO.charnierBlock * NECRO.charnierCorpses);
    const m = fight({ kind: 'combat', name: 'Matrone', enemies: ['momie_garde', 'matrone'] });
    const mat = enemy(m, 'matrone');
    for (let k = 0; k < 10; k++) matroneWrap(m, mat);
    expect(m.bound?.length).toBe(NECRO.matroneWraps);
    damageEnemy(m, mat, 9999);
    expect(m.bound?.length ?? 0).toBe(0);
  });

  it('l\'Embaumeur seul frappe au lieu de s\'embaumer (combat sans fin)', () => {
    const c = fight({ kind: 'combat', name: 'Embaumeur', enemies: ['embaumeur'] });
    const e = enemy(c, 'embaumeur');
    e.block = 0;
    const hp = c.player.hp;
    c.player.block = 0;
    necroIntent(c, e, { kind: 'necro', act: 'embaumer', label: 'Embaumer' });
    expect(e.block).toBe(0);
    expect(c.player.hp).toBeLessThan(hp);
  });

  it('Sarvok est hors d\'atteinte sur son trône', () => {
    const c = fight(BOSS_ENCOUNTER_13);
    const sv = enemy(c, 'sarvok');
    expect(sv.untargetable).toBe(true);
    const hp = sv.hp;
    damageEnemy(c, sv, 50);
    expect(sv.hp).toBe(hp);
  });

  it('phase 3 : trois Gardiens mixtes (Attaques, Sorts, aucune), qui frappent moins fort', () => {
    const c = fight(BOSS_ENCOUNTER_13);
    const sv = enemy(c, 'sarvok');
    sv.phase = 2;
    sv.untargetable = false;
    damageEnemy(c, sv, sv.hp - Math.floor(sv.maxHp * NECRO.sarvokPhase3) + 1);
    const guards = c.enemies.filter((e) => e.defId === 'gardien_glace' && !e.dead);
    expect(guards.map((g) => g.resist).sort()).toEqual(['attaques', 'aucune', 'sorts']);
    for (const g of guards) expect(g.intent.kind === 'attack' && g.intent.dmg).toBe(NECRO.sarvokGuardHit);
  });

  it('Vaelith se libère sous la moitié de ses PV : le combat est gagné', () => {
    const c = fight({ kind: 'combat', name: 'Vaelith', enemies: ['vaelith'] });
    const v = enemy(c, 'vaelith');
    damageEnemy(c, v, Math.ceil(v.maxHp / 2) + 5);
    expect(c.vaelithFreed).toBe(true);
    expect(c.phase).toBe('victory');
  });
});

describe('le contenu', () => {
  it('chaque ennemi a son sprite, sa planche animée et ses archives', () => {
    for (const id of Object.keys(ENEMIES_NECROPOLE)) {
      expect(ENEMIES[id], id).toBeTruthy();
      expect(existsSync(`public/assets/ennemi_${id}.png`), id).toBe(true);
      expect(existsSync(`public/assets/anim_ennemi_${id}.png`), id).toBe(true);
      expect(LORE[id], id).toBeTruthy();
    }
    expect(existsSync('public/assets/ilvane.png')).toBe(true);
  });

  it('chaque choix des événements de la Nécropole se résout', () => {
    const ids = Object.values(EVENTS).filter((e) => (e.act ?? 1) > 10).map((e) => e.id);
    expect(ids.length).toBe(9);
    for (const id of ids) {
      EVENTS[id].choices.forEach((_, i) => {
        const run = newRun(3, null, [], 0, 'guerrier', null, 'necropole');
        run.act = EVENTS[id].act!;
        run.gold = 999;
        run.screen = 'event';
        run.eventId = id;
        expect(() => resolveEvent(run, i), `${id} ${i}`).not.toThrow();
      });
    }
  });
});

describe('la Cloche fêlée (6 décembre 2026)', () => {
  it('chaque tour, premier compris : 7 dégâts à l\'ennemi qui a le plus de PV, ou 7 blocage', () => {
    const deck = Array.from({ length: 10 }, (_, i) => ({ uid: i + 1, id: 'parade', upgraded: false }));
    const enc: Encounter = { kind: 'combat', name: 'Test', enemies: ['rat_crypte', 'momie_garde'] };
    let hits = 0, blocks = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const c = createCombat(enc, deck, 80, 80, seed, 100, { bellToll: 7 }, [], undefined, 'guerrier');
      const [rat, momie] = c.enemies;
      expect(rat.hp).toBe(rat.maxHp); // jamais le petit, plus de dégâts à tous
      if (momie.hp === momie.maxHp - 7 && c.player.block === 0) hits++;
      else if (momie.hp === momie.maxHp && c.player.block === 7) blocks++;
    }
    expect(hits + blocks).toBe(40);
    expect(hits).toBeGreaterThan(8);
    expect(blocks).toBeGreaterThan(8);
  });
});
