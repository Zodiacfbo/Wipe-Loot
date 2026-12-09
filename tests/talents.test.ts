import { describe, expect, it } from 'vitest';
import { changePosture, createCombat, endTurn, playCard } from '../src/engine/combat';
import type { Encounter } from '../src/engine/enemies';
import { afterCombatAction, barCapacity, chooseNode, newRun, runGear } from '../src/engine/run';
import { reachable } from '../src/engine/map';
import { SPELLS, WARRIOR_LOOT_SPELLS, spellCooldown } from '../src/engine/spells';
import { TALENTS, TREES, clampAlloc, emptyAlloc, enforceTwoTrees, pointsUsed, talentBlockReason, talentIds, toggleTalent, treePoints } from '../src/engine/talents';
import type { CardInstance } from '../src/engine/types';

const deck = (ids: string[]): CardInstance[] => ids.map((id, i) => ({ uid: 1000 + i, id, upgraded: false }));

describe('les arbres de talents', () => {
  it('3 arbres de 5 paliers : 2 choix aux paliers 1 à 4, la carte épique au palier 5', () => {
    expect(TREES.map((t) => t.id)).toEqual(['armes', 'fureur', 'protection']);
    for (const tree of TREES) {
      expect(tree.tiers).toHaveLength(5);
      tree.tiers.slice(0, 4).forEach((tier) => expect(tier).toHaveLength(2));
      expect(tree.tiers[4][0].card).toBeTruthy();
    }
  });

  it('il faut le palier précédent, et pas plus de points que le niveau', () => {
    const a = emptyAlloc();
    expect(toggleTalent(a, 'armes', 1, 'A', 10)).toBe(false); // palier 2 sans le 1
    expect(toggleTalent(a, 'armes', 0, 'A', 2)).toBe(true);
    expect(toggleTalent(a, 'armes', 1, 'B', 2)).toBe(true);
    expect(toggleTalent(a, 'fureur', 0, 'A', 2)).toBe(false); // plus de points
    expect(pointsUsed(a)).toBe(2);
  });

  it('changer de choix, retirer le dernier palier, ramener aux points disponibles', () => {
    const a = emptyAlloc();
    toggleTalent(a, 'protection', 0, 'A', 10);
    toggleTalent(a, 'protection', 1, 'A', 10);
    expect(toggleTalent(a, 'protection', 0, 'B', 10)).toBe(true); // change de choix
    expect(a.protection).toEqual(['B', 'A']);
    expect(toggleTalent(a, 'protection', 0, 'B', 10)).toBe(false); // pas le dernier palier
    expect(toggleTalent(a, 'protection', 1, 'A', 10)).toBe(true); // retire le dernier
    expect(a.protection).toEqual(['B']);
    a.armes = ['A', 'A', 'A'];
    expect(pointsUsed(clampAlloc(a, 2))).toBe(2);
  });

  it('le palier 5 coûte 3 points : un seul arbre complet avec 10 points', () => {
    const a = emptyAlloc();
    for (let tier = 0; tier < 4; tier++) toggleTalent(a, 'armes', tier, 'A', 10);
    expect(toggleTalent(a, 'armes', 4, 'A', 6)).toBe(false); // 4 + 3 > 6
    expect(toggleTalent(a, 'armes', 4, 'A', 7)).toBe(true);
    expect(pointsUsed(a)).toBe(7);
    for (let tier = 0; tier < 3; tier++) expect(toggleTalent(a, 'fureur', tier, 'A', 10)).toBe(true);
    expect(pointsUsed(a)).toBe(10);
    expect(toggleTalent(a, 'fureur', 3, 'A', 10)).toBe(false); // plus de points
    // Retirer la carte épique rend 3 points.
    expect(toggleTalent(a, 'armes', 4, 'A', 10)).toBe(true);
    expect(pointsUsed(a)).toBe(7);
  });

  it('une ancienne sauvegarde 5 + 5 devient 7 + 3 (le premier arbre garde sa carte épique)', () => {
    const old = { ...emptyAlloc(), armes: ['A', 'B', 'A', 'B', 'A'], fureur: ['A', 'A', 'A', 'A', 'A'] } as ReturnType<typeof emptyAlloc>;
    const a = clampAlloc(old, 10);
    expect(a.armes).toEqual(['A', 'B', 'A', 'B', 'A']);
    expect(a.fureur).toEqual(['A', 'A', 'A']);
    expect(pointsUsed(a)).toBe(10);
    // Niveau 5 avec un arbre complet : la carte épique part, les paliers 1 à 4 restent.
    expect(clampAlloc({ ...emptyAlloc(), protection: ['A', 'A', 'A', 'A', 'A'] }, 5).protection).toEqual(['A', 'A', 'A', 'A']);
  });
});

describe('les talents dans la run', () => {
  it('PV max, sorts de barre, carte épique, et la barre s\'agrandit au besoin', () => {
    const a = emptyAlloc();
    a.protection = ['A', 'A', 'A', 'A', 'A']; // Bouclier lourd, Garde haute, Rempart, Dernier rempart, Heurt de bouclier
    a.fureur = ['B', 'A', 'B', 'A']; // Robuste, Plaies profondes, Régénération enragée, Témérité
    const run = newRun(3, null, talentIds(a));
    expect(run.maxHp).toBe(90);
    expect(run.spells).toEqual(['charge', 'regeneration_enragee', 'temerite', 'rempart', 'dernier_rempart']);
    expect(barCapacity(run)).toBe(5);
    expect(run.deck.some((c) => c.id === 'heurt_de_bouclier')).toBe(true);
    expect(runGear(run).startBlock).toBe(5);
  });

  it('la barre a 4 emplacements pour tous ; l\'ancien talent « Quatrième emplacement » n\'en ajoute plus', () => {
    const run = newRun(3);
    expect(barCapacity(run)).toBe(4);
    run.talents.push('quatrieme_emplacement');
    expect(barCapacity(run)).toBe(4);
  });

  it('les sorts de talent ne tombent plus sur les boss ; les épiques seulement si débloquées', () => {
    expect(WARRIOR_LOOT_SPELLS.sort()).toEqual(['cri_commandement', 'rage_berserker', 'vague_de_choc']);
    let epics = 0;
    for (let seed = 1; seed < 80; seed++) {
      const run = newRun(seed);
      const node = run.map.nodes.find((n) => n.type === 'elite');
      if (!node) continue;
      run.position = run.map.nodes.find((n) => n.next.includes(node.id))!.id;
      chooseNode(run, node.id);
      run.combat!.phase = 'victory';
      afterCombatAction(run);
      epics += run.rewardChoices.filter((id) => ['frappe_mortelle', 'sanguinaire', 'heurt_de_bouclier'].includes(id)).length;
    }
    expect(epics).toBe(0);
  });

  it('les récompenses penchent vers l\'arbre investi', () => {
    const a = emptyAlloc();
    a.protection = ['A', 'A', 'A', 'A'];
    const prot = TREES[2].cards;
    let withTalents = 0;
    let without = 0;
    for (let seed = 1; seed <= 60; seed++) {
      for (const [ids, add] of [[talentIds(a), (n: number) => (withTalents += n)], [[], (n: number) => (without += n)]] as const) {
        const run = newRun(seed, null, ids as string[]);
        chooseNode(run, reachable(run.map, null)[0].id);
        run.combat!.phase = 'victory';
        afterCombatAction(run);
        add(run.rewardChoices.filter((id) => prot.includes(id)).length);
      }
    }
    expect(withTalents).toBeGreaterThan(without);
  });
});

describe('les effets des talents en combat', () => {
  const fight = (fx: object, cards: string[], enemies = ['seigneur']) =>
    createCombat({ kind: 'combat', name: 'T', enemies } as Encounter, deck(cards), 80, 80, 3, 1, fx);

  it('Lame aiguisée, Main gauche, Arme lourde', () => {
    const c = fight({ strikeBonus: 2, zeroCostBonus: 2, heavyAttackBonus: 4 }, ['frappe', 'taillade', 'frappe_ecrasante', 'parade', 'parade']);
    const e = c.enemies[0];
    const hit = (id: string) => { const hp = e.hp; c.player.energy = 9; playCard(c, c.hand.findIndex((k) => k.id === id)); return hp - e.hp; };
    expect(hit('frappe')).toBe(8);
    expect(hit('taillade')).toBe(5);
    expect(hit('frappe_ecrasante')).toBe(20);
  });

  it('changer de posture garde la rage ; Colère intérieure ; rage maximale 15', () => {
    const c = fight({ turnRage: 1, maxRage: 15 }, Array(10).fill('parade'));
    expect(c.player.maxRage).toBe(15);
    c.player.rage = 12;
    changePosture(c, 'defensive');
    expect(c.player.rage).toBe(12);
    c.player.block = 999;
    endTurn(c);
    expect(c.player.rage).toBeGreaterThanOrEqual(7);
  });

  it('Implacable : tuer un ennemi rend 2 rage et pioche 1 carte', () => {
    const c = fight({ killRage: 2, killDraw: 1 }, Array(10).fill('frappe'), ['etincelle', 'lieutenant']);
    c.enemies[0].hp = 1;
    const hand = c.hand.length;
    playCard(c, 0, c.enemies[0].uid);
    expect(c.player.rage).toBe(1 + 2);
    expect(c.hand.length).toBe(hand - 1 + 1);
  });

  it('chaque talent est défini une seule fois', () => {
    expect(Object.keys(TALENTS)).toHaveLength(243); // 27 par classe jouable
  });
});

describe('la règle des deux arbres (1er décembre 2026)', () => {
  const take = (a: ReturnType<typeof emptyAlloc>, tree: string, n: number) => { for (let t = a[tree].length; t < n; t++) toggleTalent(a, tree as never, t, 'A', 10); };

  it('un arbre principal à 7 points et un secondaire à 3 au plus, pas de troisième', () => {
    const a = emptyAlloc();
    take(a, 'armes', 4);
    take(a, 'fureur', 3);
    expect(treePoints(a.armes)).toBe(4);
    expect(treePoints(a.fureur)).toBe(3);
    // Un 4e point dans l'arbre secondaire : impossible (4 + 4).
    expect(toggleTalent(a, 'fureur', 3, 'A', 10)).toBe(false);
    expect(talentBlockReason(a, 'fureur')).toMatch(/Un seul arbre peut dépasser 3 points/);
    // Un troisième arbre : impossible.
    expect(toggleTalent(a, 'protection', 0, 'A', 10)).toBe(false);
    expect(talentBlockReason(a, 'protection')).toMatch(/Deux arbres au plus/);
    // L'arbre principal peut finir.
    expect(toggleTalent(a, 'armes', 4, 'A', 10)).toBe(true);
    expect(treePoints(a.armes)).toBe(7);
    // Retirer un arbre libère la place.
    for (let t = 2; t >= 0; t--) toggleTalent(a, 'fureur', t, 'A', 10);
    expect(toggleTalent(a, 'protection', 0, 'A', 10)).toBe(true);
  });

  it('une ancienne répartition à trois arbres ou 4 + 4 est ramenée à la règle (le plus fourni reste principal)', () => {
    const fixed = enforceTwoTrees({ armes: ['A', 'A', 'A', 'A'], fureur: ['A', 'A', 'A', 'A'], protection: ['A', 'A'] });
    expect(fixed.armes).toHaveLength(4);
    expect(fixed.fureur).toHaveLength(3);
    expect(fixed.protection).toHaveLength(0);
    expect(pointsUsed(clampAlloc({ armes: ['A', 'A', 'A', 'A'], fureur: ['A', 'A', 'A', 'A'], protection: [] }, 10))).toBe(7);
  });
});

describe('un sort donné par deux arbres (talents en double)', () => {
  it.each([
    ['coup_de_pied', 'voleur', 'kickCd'],
    ['marteau_jugement', 'paladin', 'hammerCd'],
    ['feindre_mort', 'chasseur', 'feignCd'],
  ] as const)('%s : une seule copie sur la barre, mais il se recharge 1 tour plus vite', (spell, cls, key) => {
    const ids = Object.values(TALENTS).filter((t) => t.spell === spell).map((t) => t.id);
    expect(ids).toHaveLength(2);
    const one = newRun(1, null, [ids[0]], 0, cls);
    const both = newRun(1, null, ids, 0, cls);
    expect(both.spells.filter((x) => x === spell)).toHaveLength(1);
    expect(runGear(one)[key]).toBeUndefined();
    expect(runGear(both)[key]).toBe(1);
    expect(spellCooldown(SPELLS[spell], runGear(both))).toBe(spellCooldown(SPELLS[spell], runGear(one)) - 1);
    expect(barCapacity(both)).toBe(barCapacity(one));
  });
});

describe('« Le début du jeu » (9 décembre 2026) : les points de talent', () => {
  it('2 points au niveau 1, un de plus par niveau, 10 au plus', async () => {
    const { talentPointsAt } = await import('../src/engine/talents');
    expect([1, 2, 3, 4, 9, 10].map(talentPointsAt)).toEqual([2, 3, 4, 5, 10, 10]);
  });

  it('un ancien profil garde ses talents et reçoit le message une fois', async () => {
    const { vi } = await import('vitest');
    const { loadProfile } = await import('../src/engine/save');
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) });
    const old = { version: 14, hf: {}, discoveredItems: [], guildChest: [], classes: { mage: { xp: 0 } }, stats: { runs: 1, wins: 0 }, talents: { mage: { arcane: ['A'], feu: [], givre: [] } }, startClass: 'mage', unlockedClasses: ['mage'], difficulty: {}, lastDifficulty: 0, seenCards: [], seenEnemies: [], seenPotions: [], kills: {} };
    store.set('wipe-and-loot:/:profil', JSON.stringify(old));
    const p = loadProfile();
    expect(p.version).toBe(15);
    expect(p.talentBonus).toBe(true);
    expect(p.talents.mage.arcane).toEqual(['A']);
    // Un profil sans classe (premier lancement) : pas de message.
    store.set('wipe-and-loot:/:profil', JSON.stringify({ ...old, classes: {}, talents: {} }));
    expect(loadProfile().talentBonus).toBeUndefined();
    vi.unstubAllGlobals();
  });
});
