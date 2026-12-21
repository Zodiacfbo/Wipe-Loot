// « Flammes et butin » (décembre 2026) : les Flammes remplacent les relèves, la relance remplace les tables de butin.
import { describe, expect, it } from 'vitest';
import { createCombat, endTurn } from '../src/engine/combat';
import { attackDamage } from '../src/engine/actions';
import type { Encounter } from '../src/engine/enemies';
import { BOSS_LOOT, ITEMS } from '../src/engine/items';
import { reachable } from '../src/engine/map';
import { awardRun, scoreRun } from '../src/engine/progression';
import {
  LORD_EPICS, MAX_FLAMES, afterCombatAction, allowedSlots, campfireHealAmount, campfireRest, campfireUpgrade, canRekindle, canReroll,
  chooseNode, chooseReward, isEnergyItem, newRun, rekindleFire, rerollPrice, rerollReward,
} from '../src/engine/run';
import { migrate } from '../src/engine/save';
import type { CardInstance, RunState } from '../src/engine/types';

function inFight(run: RunState): void {
  chooseNode(run, reachable(run.map, null)[0].id);
}

function fall(run: RunState): void {
  run.combat!.player.hp = 0;
  run.combat!.phase = 'defeat';
  afterCombatAction(run);
}

function atCampfire(run: RunState): void {
  const node = run.map.nodes.find((n) => n.type === 'campfire')!;
  run.position = run.map.nodes.find((n) => n.next.includes(node.id))!.id;
  chooseNode(run, node.id);
}

function beatBoss(run: RunState): void {
  const boss = run.map.nodes.find((n) => n.type === 'boss')!;
  run.position = run.map.nodes.find((n) => n.next.includes(boss.id))!.id;
  chooseNode(run, boss.id);
  run.combat!.phase = 'victory';
  afterCombatAction(run);
}

describe('les Flammes', () => {
  it('2 Flammes au départ, 1 seule dès la difficulté 5', () => {
    expect(newRun(1).wipesLeft).toBe(2);
    expect(newRun(1, null, [], 4).wipesLeft).toBe(2);
    expect(newRun(1, null, [], 5).wipesLeft).toBe(1);
  });

  it('tomber brûle une Flamme : on se relève dans le même combat, à 50 %, avec une Blessure, et les ennemis gagnent 1 Puissance', () => {
    const run = newRun(7);
    inFight(run);
    const c = run.combat!;
    const before = c.enemies.map((e) => e.buffs.puissance);
    fall(run);
    expect(run.screen).toBe('combat');
    expect(run.combat).toBe(c);
    expect(c.phase).toBe('player');
    expect(run.wipesLeft).toBe(1);
    expect(run.falls).toBe(1);
    expect(run.woundHp).toBe(8); // 10 % de 80
    expect(run.maxHp).toBe(72);
    expect(c.player.maxHp).toBe(72);
    expect(c.player.hp).toBe(36);
    expect(c.player.energy).toBeGreaterThan(0);
    expect(c.hand.length).toBeGreaterThan(0);
    c.enemies.filter((e) => !e.dead).forEach((e, i) => expect(e.buffs.puissance).toBe(before[i] + 1));
    expect(c.riseNotice).toMatchObject({ flames: 1, hp: 36, wound: 8 });
    expect(run.choix.some((x) => x.t === 'feu' && x.k === 'releve')).toBe(true);
  });

  it('les Blessures s\'additionnent, et sans Flamme l\'expédition est finie', () => {
    const run = newRun(7);
    inFight(run);
    fall(run);
    fall(run);
    expect(run.falls).toBe(2);
    expect(run.woundHp).toBe(8 + 7); // 10 % de 80, puis 10 % de 72
    expect(run.wipesLeft).toBe(0);
    fall(run);
    expect(run.screen).toBe('gameover');
  });

  it('tombé pendant le tour des ennemis : ceux qui n\'ont pas agi perdent leur action', () => {
    const enc: Encounter = { kind: 'combat', name: 'Test', enemies: ['molosse', 'molosse'] };
    const deck: CardInstance[] = Array.from({ length: 10 }, (_, i) => ({ uid: 100 + i, id: 'parade', upgraded: false }));
    const run = newRun(7);
    inFight(run);
    const c = createCombat(enc, deck, 1, 80, 7, 1, {}, ['charge'], undefined, 'guerrier');
    run.combat = c;
    for (const e of c.enemies) e.intent = { kind: 'attack', dmg: 30 };
    c.player.block = 0;
    endTurn(c);
    expect(c.phase).toBe('defeat');
    const second = c.enemies[1];
    const stepBefore = second.step;
    afterCombatAction(run);
    expect(c.phase).toBe('player');
    expect(second.step).toBe(stepBefore + 1); // il n'a pas frappé : il passe à son intention suivante
  });

  it('+1 Flamme après chaque seigneur (3 au plus), pas après le dernier', () => {
    const run = newRun(5);
    run.wipesLeft = 1;
    beatBoss(run);
    expect(run.wipesLeft).toBe(2);
    expect(run.flameGained).toBe(true);
    const full = newRun(5);
    full.wipesLeft = MAX_FLAMES;
    beatBoss(full);
    expect(full.wipesLeft).toBe(MAX_FLAMES);
    const last = newRun(5);
    last.act = 3;
    last.wipesLeft = 1;
    beatBoss(last);
    expect(last.wipesLeft).toBe(1);
  });

  it('raviver le feu : une Flamme pour une action de plus, une fois par feu de camp ; le repos efface la Blessure', () => {
    const run = newRun(3);
    run.woundHp = 8;
    run.maxHp = 72;
    run.hp = 30;
    atCampfire(run);
    expect(campfireHealAmount(run)).toBe(24); // 30 % de 80 (les PV max rendus)
    expect(canRekindle(run)).toBe(true);
    expect(rekindleFire(run)).toBe(true);
    expect(run.wipesLeft).toBe(1);
    expect(canRekindle(run)).toBe(false);
    campfireRest(run);
    expect(run.screen).toBe('campfire'); // encore une action
    expect(run.maxHp).toBe(80);
    expect(run.woundHp).toBe(0);
    expect(run.hp).toBe(54);
    campfireUpgrade(run, run.deck[0].uid);
    expect(run.deck[0].upgraded).toBe(true);
    expect(run.screen).toBe('map');
  });

  it('chaque Flamme gardée à la fin donne +5 % de score', () => {
    const run = newRun(1);
    run.path = [0, 1, 2, 3, 4, 5];
    run.stats = { combats: 4, elites: 1 };
    run.screen = 'victory';
    run.act = 3;
    run.wipesLeft = 0;
    const base = awardRun({ classes: {}, stats: { runs: 0, wins: 0 } }, run).score;
    run.wipesLeft = 2;
    run.summary = null;
    const lines = scoreRun(run);
    const sum = awardRun({ classes: {}, stats: { runs: 0, wins: 0 } }, run);
    expect(lines.length).toBeGreaterThan(0);
    expect(sum.score).toBe(base + Math.round(base * 0.1));
  });

  it('une expédition d\'avant les Flammes : chutes comptées, objets brisés réparés', () => {
    const old = { ...newRun(5), version: 33, wipesLeft: 1, maxWipes: 3, broken: ['amulette'] } as Record<string, unknown>;
    (old.equipment as Record<string, string | null>).amulette = 'amulette_vigueur';
    old.maxHp = 80;
    for (const k of ['falls', 'woundHp', 'rerolls', 'rerolledHere', 'campExtra', 'rekindled']) delete old[k];
    const run = migrate(old)!;
    expect(run.version).toBe(34);
    expect(run.falls).toBe(2);
    expect(run.wipesLeft).toBe(1);
    expect(run.broken).toEqual([]);
    expect(run.maxHp).toBe(88);
  });
});

describe('la relance', () => {
  function victory(seed = 7): RunState {
    const run = newRun(seed);
    inFight(run);
    run.combat!.phase = 'victory';
    afterCombatAction(run);
    return run;
  }

  it('20 or, puis 35, puis 55… ; une fois par écran ; d\'autres cartes', () => {
    const run = victory();
    run.gold = 200;
    expect(rerollPrice(run, 'cartes')).toBe(20);
    const old = [...run.rewardChoices];
    expect(rerollReward(run, 'cartes')).toBe(true);
    expect(run.gold).toBe(180);
    expect(run.rewardChoices.some((id) => !old.includes(id))).toBe(true);
    expect(canReroll(run, 'cartes')).toBe(false);
    expect(rerollPrice(run, 'cartes')).toBe(35);
    chooseReward(run, null);
    expect(run.rerolledHere).toEqual([]);
    expect(run.choix.some((x) => x.t === 'relance' && x.prix === 20)).toBe(true);
  });

  it('pas assez d\'or : pas de relance', () => {
    const run = victory();
    run.gold = 10;
    expect(canReroll(run, 'cartes')).toBe(false);
    expect(rerollReward(run, 'cartes')).toBe(false);
  });

  it('un seigneur : 2 épiques, au plus un objet d\'énergie, relance au prix double', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const run = newRun(seed);
      beatBoss(run);
      chooseReward(run, null);
      expect(run.bossStage).toBe('epic');
      const picks = [run.pendingItem!, ...run.pendingAlts];
      expect(picks).toHaveLength(LORD_EPICS);
      expect(picks.filter(isEnergyItem).length).toBeLessThanOrEqual(1);
      expect(picks.every((id) => ITEMS[id].rarity === 'epique')).toBe(true);
      run.gold = 500;
      expect(rerollPrice(run, 'epiques')).toBe(40);
      expect(rerollReward(run, 'epiques')).toBe(true);
      expect([run.pendingItem!, ...run.pendingAlts]).toHaveLength(LORD_EPICS);
      expect(canReroll(run, 'epiques')).toBe(false);
    }
  });

  it('pas deux bijoux d\'énergie : le second ne peut que remplacer le premier ; une amulette d\'énergie reste permise', () => {
    const run = newRun(3);
    run.equipment.bijou1 = 'flamme_captive';
    expect(allowedSlots(run, 'coeur_magma')).toEqual(['bijou1']);
    expect(allowedSlots(run, 'oeil_brasier')).toEqual(['bijou1', 'bijou2']);
    expect(allowedSlots(run, 'couronne_cendres')).toEqual(['amulette']);
    // Le seigneur ne propose pas un 2ᵉ bijou d'énergie.
    for (let seed = 1; seed <= 20; seed++) {
      const r = newRun(seed);
      r.equipment.bijou1 = 'flamme_captive';
      beatBoss(r);
      chooseReward(r, null);
      for (const id of [r.pendingItem!, ...r.pendingAlts]) expect(ITEMS[id].slot === 'bijou' && isEnergyItem(id)).toBe(false);
    }
    expect(BOSS_LOOT[3].epics).toContain('tentacule_greffe');
  });
});

describe('les épiques revus', () => {
  const enc: Encounter = { kind: 'combat', name: 'Test', enemies: ['molosse', 'molosse'] };
  const deck: CardInstance[] = Array.from({ length: 10 }, (_, i) => ({ uid: 100 + i, id: 'parade', upgraded: false }));
  const fightWith = (fx: Record<string, number>) => createCombat(enc, deck, 80, 80, 7, 1, fx, ['charge'], undefined, 'guerrier');

  it('Couronne d\'Irem : pas d\'énergie en plus au premier tour, puis +1', () => {
    const c = fightWith(ITEMS.couronne_irem.fx as Record<string, number>);
    expect(c.player.energy).toBe(3);
    endTurn(c);
    expect(c.player.energy).toBe(4);
  });

  it('Œil du brasier : Brûlure 1 à tous les ennemis à chaque tour', () => {
    const c = fightWith(ITEMS.oeil_brasier.fx as Record<string, number>);
    expect(c.enemies.every((e) => (e.buffs.brulure ?? 0) >= 1)).toBe(true);
  });

  it('Tentacule greffé : 4 dégâts +1 par carte jouée, à l\'ennemi le plus faible', () => {
    const c = fightWith(ITEMS.tentacule_greffe.fx as Record<string, number>);
    c.enemies[1].hp -= 5;
    const hp = c.enemies[1].hp;
    c.cardsThisTurn = 2;
    for (const e of c.enemies) e.intent = { kind: 'buff', puissance: 0 } as never;
    endTurn(c);
    expect(hp - c.enemies[1].hp).toBeGreaterThanOrEqual(6);
  });

  it('Braise du Souverain : +1 Puissance par Flamme au début du combat', () => {
    const run = newRun(7);
    run.equipment.bijou1 = 'braise_souverain';
    inFight(run);
    expect(run.combat!.player.puissance).toBe(2);
    expect(run.combat!.player.robustesse).toBe(2);
  });

  it('Cendre de phénix : relevé à 75 %, sans Blessure', () => {
    const run = newRun(7);
    run.equipment.amulette = 'cendre_phenix';
    inFight(run);
    fall(run);
    expect(run.woundHp).toBe(0);
    expect(run.maxHp).toBe(80);
    expect(run.combat!.player.hp).toBe(60);
    expect(run.combat!.riseNotice?.wound).toBe(0);
  });

  it('Croc chromatique : +40 % contre les gardiens et seigneurs seulement', () => {
    const c = fightWith(ITEMS.croc_chromatique.fx as Record<string, number>);
    c.playing = { id: 'frappe', type: 'Attaque', cost: 1 } as never;
    const normal = attackDamage(c, c.enemies[0], 20);
    c.enemies[0].defId = 'vulkhar';
    expect(normal).toBe(20);
    expect(attackDamage(c, c.enemies[0], 20)).toBe(28);
  });

  it('Carapace divine sans malus, Écaille de Prismagor sans dégâts en plus', () => {
    expect(ITEMS.carapace_divine.fx).toEqual({ hurtPct: -20 });
    expect(ITEMS.ecaille_prismagor.fx).toEqual({ magicImmune: 1, startRobustesse: 2 });
    expect(ITEMS.coeur_magma.fx.turnSelfDamage).toBe(2);
  });
});
