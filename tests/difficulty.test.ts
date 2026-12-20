import { describe, expect, it } from 'vitest';
import { createCombat } from '../src/engine/combat';
import { DIFFICULTY_TEXT, MAX_DIFFICULTY, NORMAL_SCALING, SCALING, difficultyMods } from '../src/engine/difficulty';
import { BOSS_ENCOUNTER, ELITE_ENCOUNTERS } from '../src/engine/enemies';
import { awardRun } from '../src/engine/progression';
import { campfireHealAmount, newRun } from '../src/engine/run';

const deck = Array.from({ length: 10 }, (_, i) => ({ uid: i + 1, id: 'parade', upgraded: false }));

describe('les niveaux de difficulté', () => {
  it('11 niveaux (0 à 10), les contraintes s\'additionnent et le pourcentage part de la base', () => {
    expect(MAX_DIFFICULTY).toBe(10);
    expect(DIFFICULTY_TEXT).toHaveLength(MAX_DIFFICULTY + 1);
    expect(difficultyMods(0).wipes).toBe(2); // les Flammes au départ
    expect(difficultyMods(4).wipes).toBe(2);
    expect(difficultyMods(5).wipes).toBe(1);
    expect(difficultyMods(10).wipes).toBe(1);
    expect(difficultyMods(0).bossHp).toBe(1);
    expect(difficultyMods(5).normalHp).toBeCloseTo(1 + 5 * NORMAL_SCALING.hpPerLevel);
    expect(difficultyMods(10).normalDmg).toBeCloseTo(1.3);
    // 6 décembre 2026 : ennemis normaux +6 % de PV par niveau ; la Nécropole +20 % en plus, gardiens et seigneurs inchangés.
    expect(difficultyMods(10).normalHp).toBeCloseTo(1.6);
    expect(difficultyMods(0, 'necropole').normalHp).toBeCloseTo(1.2);
    expect(difficultyMods(10, 'necropole').normalHp).toBeCloseTo(1.6 * 1.2);
    expect(difficultyMods(5, 'necropole').eliteHp).toBeCloseTo(difficultyMods(5).eliteHp);
    expect(difficultyMods(5, 'necropole').bossHp).toBeCloseTo(difficultyMods(5).bossHp);
    expect(difficultyMods(5).eliteHp).toBeCloseTo(1 + 5 * SCALING.hpPerLevel);
    expect(difficultyMods(5).eliteHp).toBeCloseTo(difficultyMods(5).bossHp);
    expect(difficultyMods(10).bossDmg).toBeCloseTo(1 + 10 * SCALING.dmgPerLevel);
    expect(difficultyMods(7).rewardCards).toBe(3);
    expect(difficultyMods(8).rewardCards).toBe(2);
    expect(difficultyMods(8).elitePuissance).toBe(0);
    expect(difficultyMods(9).elitePuissance).toBe(1);
    expect(difficultyMods(10).bossPuissance).toBe(2);
  });

  it('la run : PV de départ, Malédiction, Flammes, feu de camp', () => {
    const run = newRun(5, null, [], 6);
    expect(run.hp).toBe(64); // 80 %
    expect(run.deck.some((c) => c.id === 'malediction')).toBe(true);
    expect(run.wipesLeft).toBe(1); // une Flamme dès la difficulté 5
    expect(campfireHealAmount({ ...run, hp: 10 })).toBe(20); // 25 % de 80
  });

  it('plus de boss secondaires sur la carte à partir de la difficulté 1', () => {
    let normal = 0;
    let hard = 0;
    for (let seed = 1; seed <= 40; seed++) {
      normal += newRun(seed, null, [], 0).map.nodes.filter((n) => n.type === 'elite').length;
      hard += newRun(seed, null, [], 1).map.nodes.filter((n) => n.type === 'elite').length;
    }
    expect(hard).toBeGreaterThan(normal);
  });

  it('les ennemis : PV, Puissance et enrage', () => {
    const m = difficultyMods(10);
    const boss = createCombat(BOSS_ENCOUNTER, deck, 80, 80, 5, 100, {}, ['charge'], m);
    const v = boss.enemies[0];
    expect(v.maxHp).toBe(Math.round(225 * (1 + 10 * SCALING.hpPerLevel)));
    expect(v.buffs.puissance).toBe(2);
    expect(boss.enrageTurn).toBe(13 - 3);
    const elite = createCombat(ELITE_ENCOUNTERS[0], deck, 80, 80, 5, 100, {}, ['charge'], m);
    expect(elite.enemies[0].maxHp).toBe(Math.round(86 * (1 + 10 * SCALING.hpPerLevel)));
    expect(elite.enemies[0].buffs.puissance).toBe(1);
  });

  it('gagner au plus haut niveau débloque le suivant ; le score monte de 5 % par niveau', () => {
    const profile = { classes: {}, stats: { runs: 0, wins: 0 }, difficulty: {} as Record<string, number> };
    const run = newRun(1, null, [], 0);
    run.path = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    run.screen = 'victory';
    expect(awardRun(profile, run).newDifficulty).toBe(1);
    expect(profile.difficulty.guerrier).toBe(1);
    const hard = newRun(1, null, [], 1);
    hard.path = run.path;
    hard.screen = 'victory';
    const sum = awardRun(profile, hard);
    expect(sum.lines.some((l) => l.label.startsWith('Difficulté 1'))).toBe(true);
    expect(profile.difficulty.guerrier).toBe(2);
    // Gagner à un niveau plus bas ne débloque rien.
    expect(awardRun(profile, run).newDifficulty).toBeNull();
  });
});

describe('« Ce qui t\'attend » : les contraintes regroupées', () => {
  it('rien au niveau 0, les seigneurs d\'abord, tout au niveau 10', async () => {
    const { difficultySummary } = await import('../src/engine/difficulty');
    expect(difficultySummary(0)).toEqual([]);
    const d2 = difficultySummary(2);
    expect(d2[0].label).toBe('Seigneurs');
    expect(d2[0].text).toContain('se déchaînent 1 tour plus tôt');
    expect(difficultySummary(5)[0].text).toContain('se déchaînent 2 tours plus tôt');
    const d10 = difficultySummary(10);
    expect(d10.map((x) => x.label)).toEqual(['Seigneurs', 'Gardiens', 'Ennemis', 'Toi', 'Or et vendeur']);
    expect(d10[0].text).toContain('2 Puissance');
    expect(d10[3].text).toContain('2 cartes en récompense');
  });
});

describe('les ennemis normaux montent plus vite (5 décembre 2026)', () => {
  const molosses = { kind: 'combat' as const, name: 'Molosses', enemies: ['molosse', 'molosse'] };
  const fight = (level: number) => createCombat(molosses, [], 80, 80, 3, 1, {}, [], difficultyMods(level), 'guerrier');

  it('une attaque de 6 fait 7 dès la difficulté 1 (arrondi vers le haut), 8 en difficulté 10', async () => {
    const { previewIntentDamage } = await import('../src/engine/combat');
    for (const [level, dmg] of [[0, 6], [1, 7], [5, 7], [10, 8]] as const) {
      const c = fight(level);
      expect(previewIntentDamage(c, c.enemies[0])).toBe(dmg);
    }
  });

  it('les PV : +6 % par niveau pour les normaux, les sbires d\'un seigneur gardent le taux du seigneur', async () => {
    const { makeEnemy } = await import('../src/engine/actions');
    const c = fight(10);
    expect(makeEnemy(c, 'molosse', 20).maxHp).toBe(32);
    const boss = createCombat(BOSS_ENCOUNTER, [], 80, 80, 3, 1, {}, [], difficultyMods(10), 'guerrier');
    expect(boss.tier).toBe('boss');
    expect(makeEnemy(boss, 'molosse', 20).maxHp).toBe(24);
  });

  it('la Nécropole : +10 PV de base puis +20 % aux ennemis normaux, +10 aux sbires d\'un gardien ou d\'un seigneur (rats +5)', async () => {
    const { makeEnemy } = await import('../src/engine/actions');
    const { ELITE_ENCOUNTERS_11 } = await import('../src/engine/enemies_necropole');
    const normal = createCombat(molosses, [], 80, 80, 3, 1, {}, [], difficultyMods(0, 'necropole'), 'guerrier');
    expect(makeEnemy(normal, 'rat_crypte', 9).maxHp).toBe(11); // PV donnés : pas de base en plus
    const rat = makeEnemy(normal, 'rat_crypte');
    expect(rat.maxHp).toBeGreaterThanOrEqual(Math.round((9 + 10) * 1.2));
    const elite = createCombat(ELITE_ENCOUNTERS_11[0], [], 80, 80, 3, 1, {}, [], difficultyMods(0, 'necropole'), 'guerrier');
    expect(makeEnemy(elite, 'rat_crypte', 9).maxHp).toBe(9);
    const ratSbire = makeEnemy(elite, 'rat_crypte').maxHp; // les rats du Charnier : +5 seulement
    expect(ratSbire).toBeGreaterThanOrEqual(9 + 5);
    expect(ratSbire).toBeLessThanOrEqual(10 + 5);
    const squelette = makeEnemy(elite, 'squelette_pont').maxHp; // les autres sbires : +10
    expect(squelette).toBeGreaterThanOrEqual(16 + 10);
    expect(squelette).toBeLessThanOrEqual(17 + 10);
    expect(makeEnemy(fight(0), 'molosse', 20).maxHp).toBe(20); // les Profondeurs : rien en difficulté 0
  });
});

describe('« Le début du jeu » (9 décembre 2026)', () => {
  it('le déchaînement : un tour de plus en difficulté 0, un de moins aux difficultés 2, 5 et 8', () => {
    const turn = (lv: number) => createCombat(BOSS_ENCOUNTER, deck, 80, 80, 5, 100, {}, ['charge'], difficultyMods(lv)).enrageTurn;
    expect([0, 1, 2, 4, 5, 7, 8, 10].map(turn)).toEqual([14, 13, 12, 12, 11, 11, 10, 10]);
    const elite = (lv: number) => createCombat(ELITE_ENCOUNTERS[0], deck, 80, 80, 5, 100, {}, ['charge'], difficultyMods(lv)).enrageTurn;
    expect([0, 1, 2, 5, 8].map(elite)).toEqual([10, 9, 8, 7, 6]);
  });

  it('la hausse des PV de base arrive par tiers ; toute la hausse dans la Nécropole', () => {
    const hp = (lv: number) => createCombat(ELITE_ENCOUNTERS[0], deck, 80, 80, 5, 100, {}, ['charge'], difficultyMods(lv)).enemies[0].maxHp;
    // Sœur Cendrine : 75 avant la hausse, 86 après ; puis +2 % par niveau.
    expect(hp(0)).toBe(75);
    expect(hp(1)).toBe(Math.round(Math.round(75 + 11 / 3) * 1.02));
    expect(hp(2)).toBe(Math.round(Math.round(75 + 22 / 3) * 1.04));
    expect(hp(3)).toBe(Math.round(86 * 1.06));
    expect(difficultyMods(0, 'necropole').hpRaise).toBe(1);
    expect(difficultyMods(0).hpRaise).toBe(0);
  });
});
