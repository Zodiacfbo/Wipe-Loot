import { describe, expect, it } from 'vitest';
import { healPlayer } from '../src/engine/actions';
import { CARDS, rewardPool, starterCards } from '../src/engine/cards';
import { canPlayCard, createCombat, endTurn, playCard, useSpell } from '../src/engine/combat';
import type { Encounter } from '../src/engine/enemies';
import { migrate } from '../src/engine/save';
import { campfireEquinoxe, canForgeEquinoxe, newRun, resolveEvent, starterDeckFor } from '../src/engine/run';
import { lootSpells } from '../src/engine/spells';
import { PRETRE_TREES, emptyAlloc, talentIds, toggleTalent } from '../src/engine/talents';
import type { ItemEffects } from '../src/engine/items';
import type { CardInstance, CombatState } from '../src/engine/types';

const deck = (ids: string[]): CardInstance[] => ids.map((id, i) => ({ uid: 1000 + i, id, upgraded: false }));
function fight(enemies: string[], hand: string[], gear: ItemEffects = {}, spells: string[] = ['egide_sacree']): CombatState {
  const enc: Encounter = { kind: 'combat', name: 'Test', enemies };
  const c = createCombat(enc, deck(Array(10).fill('priere_garde')), 70, 70, 7, 1, gear, spells, undefined, 'pretre');
  c.hand = hand.map((id, i) => ({ uid: 5000 + i, id, upgraded: false }));
  c.player.energy = 10;
  return c;
}
const play = (c: CombatState, id: string, target?: number) => playCard(c, c.hand.findIndex((k) => k.id === id), target);
const spell = (c: CombatState, id: string, target?: number) => useSpell(c, c.spells.findIndex((s) => s.id === id), target);

describe('le Prêtre : la run', () => {
  it('70 PV, son deck de départ et Égide sacrée', () => {
    const run = newRun(1, null, [], 0, 'pretre');
    expect(run.maxHp).toBe(70);
    expect(run.spells).toEqual(['egide_sacree']);
    expect(run.deck.filter((k) => k.id === 'chatiment')).toHaveLength(3);
  });

  it('le paquet de départ : un peu de chaque arbre, et il suit l\'arbre principal', () => {
    const count = (d: string[], id: string) => d.filter((x) => x === id).length;
    const alloc = (tree: string) => {
      const a = emptyAlloc('pretre');
      toggleTalent(a, tree, 0, 'A', 10, 'pretre');
      return talentIds(a, 'pretre');
    };
    const base = starterDeckFor('pretre', []);
    expect(base).toHaveLength(10);
    expect([count(base, 'egide_renforcee'), count(base, 'chatiment_ardent'), count(base, 'murmure_douleur')]).toEqual([1, 1, 1]);
    const disc = starterDeckFor('pretre', alloc('discipline'));
    expect([count(disc, 'egide_renforcee'), count(disc, 'priere_garde')]).toEqual([2, 2]);
    const sacre = starterDeckFor('pretre', alloc('sacre'));
    expect([count(sacre, 'chatiment_ardent'), count(sacre, 'chatiment')]).toEqual([2, 2]);
    const ombre = starterDeckFor('pretre', alloc('ombre'));
    expect([count(ombre, 'attaque_mentale'), count(ombre, 'chatiment')]).toEqual([1, 2]);
  });

  it('52 cartes en récompense (+ Prière de garde), 14 par arbre', () => {
    expect(rewardPool('pretre')).toHaveLength(52);
    expect(starterCards('pretre')).toEqual(['priere_garde']);
    for (const tree of PRETRE_TREES) expect(tree.cards).toHaveLength(14);
    for (const id of rewardPool('pretre')) expect(CARDS[id].classId).toBe('pretre');
  });

  it('les talents donnent les sorts de barre et la carte épique', () => {
    const alloc = emptyAlloc('pretre');
    for (let tier = 0; tier < 5; tier++) toggleTalent(alloc, 'ombre', tier, 'A', 10, 'pretre');
    const run = newRun(1, null, talentIds(alloc, 'pretre'), 0, 'pretre');
    expect(run.spells).toContain('silence');
    expect(run.deck.some((k) => k.id === 'forme_ombre')).toBe(true);
    expect(lootSpells('pretre').sort()).toEqual(['lien_lumiere', 'pacte_ombre']);
  });
});

describe('l\'Égide', () => {
  it('elle encaisse après le blocage, et reste d\'un tour à l\'autre', () => {
    const c = fight(['lieutenant'], ['egide_renforcee']);
    play(c, 'egide_renforcee');
    expect(c.aegis).toBe(7);
    c.player.block = 3;
    c.enemies[0].intent = { kind: 'attack', dmg: 5 };
    const hp = c.player.hp;
    endTurn(c);
    expect(c.player.hp).toBe(hp);
    expect(c.aegis).toBe(5);
    c.player.block = 0;
    endTurn(c);
    expect(c.aegis).toBeLessThan(5);
  });

  it('plafonnée à 30 ; le soin en trop devient de l\'Égide (la moitié)', () => {
    const c = fight(['lieutenant'], ['bastion_sacre', 'bastion_sacre', 'bastion_sacre', 'soins_superieurs']);
    play(c, 'bastion_sacre');
    play(c, 'bastion_sacre');
    play(c, 'bastion_sacre');
    expect(c.aegis).toBe(30);
    c.aegis = 0;
    c.player.hp = 66;
    play(c, 'soins_superieurs');
    expect(c.player.hp).toBe(70);
    expect(c.aegis).toBe(4);
  });
});

describe('la Foi', () => {
  it('une carte qui soigne rapporte 1 Foi ; l\'Égide n\'en donne plus', () => {
    const c = fight(['lieutenant'], ['soins_rapides', 'egide_renforcee', 'chatiment']);
    c.player.hp = 50;
    play(c, 'soins_rapides');
    expect(c.faith).toBe(1);
    play(c, 'egide_renforcee');
    play(c, 'chatiment');
    expect(c.faith).toBe(1);
  });

  it('pont Ombre + Sacré : le vampirisme donne 1 Foi, une seule fois par tour', () => {
    const c = fight(['kragg'], ['etreinte_vampirique', 'attaque_mentale', 'attaque_mentale']);
    c.player.block = 99;
    play(c, 'etreinte_vampirique');
    c.player.hp = 50;
    play(c, 'attaque_mentale', c.enemies[0].uid);
    expect(c.faith).toBe(1);
    play(c, 'attaque_mentale', c.enemies[0].uid);
    expect(c.faith).toBe(1); // 1 fois par tour
    endTurn(c);
    c.player.hp = 50;
    c.hand = [{ uid: 9000, id: 'attaque_mentale', upgraded: false }];
    c.player.energy = 3;
    play(c, 'attaque_mentale', c.enemies[0].uid);
    expect(c.faith).toBe(2); // le tour suivant, le pont sert de nouveau
  });

  it('plus de blocage sur les cartes du Prêtre : tout passe par l\'Égide', () => {
    for (const id of ['priere_garde', 'priere_protection', 'cercle_soins', 'voile_ombre']) {
      const c = fight(['lieutenant'], [id]);
      c.player.hp = 50;
      play(c, id);
      expect(c.player.block, id).toBe(0);
      expect(c.aegis, id).toBeGreaterThan(0);
    }
  });

  it('Soins débordants : le soin en trop donne les trois quarts en Égide', () => {
    const c = fight(['lieutenant'], ['soins_superieurs'], { overflowHeal: 1 });
    c.player.hp = 66;
    play(c, 'soins_superieurs');
    expect(c.aegis).toBe(6); // 12 de soin, 4 utiles, 8 en trop : les trois quarts font 6 (la moitié : 4)
  });

  it('Courroux céleste dépense toute la Foi : 4 dégâts par point', () => {
    const c = fight(['kragg'], ['courroux_celeste']);
    expect(canPlayCard(c, 0)).toBe(false);
    c.faith = 5;
    const hp = c.enemies[0].hp;
    play(c, 'courroux_celeste');
    expect(c.faith).toBe(0);
    expect(c.enemies[0].hp).toBe(hp - 20);
  });

  it('la Forme d\'Ombre : tick immédiat des DoT, Sorts d\'Ombre +50 %, soins réduits de 25 %, la Foi reste', () => {
    const c = fight(['kragg'], ['forme_ombre', 'attaque_mentale', 'soins_rapides']);
    const e = c.enemies[0];
    e.dots = [{ id: 'douleur', dmg: 4, turns: 2 }];
    let hp = e.hp;
    play(c, 'forme_ombre');
    expect(hp - e.hp).toBe(6); // 4 + 2 (Forme d'Ombre)
    expect(e.dots[0].turns).toBe(2);
    hp = e.hp;
    play(c, 'attaque_mentale');
    expect(e.hp).toBe(hp - Math.floor(9 * 1.5));
    c.player.hp = 50;
    play(c, 'soins_rapides');
    expect(c.player.hp).toBe(54);
    expect(c.faith).toBe(1);
  });
});

describe('les cartes du Prêtre', () => {
  it('Peste mentale : un DoT qui soigne à chaque tick', () => {
    const c = fight(['kragg'], ['peste_mentale']);
    play(c, 'peste_mentale');
    c.player.hp = 50;
    c.player.block = 99;
    endTurn(c);
    expect(c.player.hp).toBeGreaterThanOrEqual(52);
  });

  it('Égide des anciens : 4 Égide par Foi, et l\'Égide renvoie 3 dégâts à chaque coup absorbé', () => {
    const c = fight(['lieutenant'], ['egide_anciens']);
    c.faith = 3;
    play(c, 'egide_anciens');
    expect(c.aegis).toBe(12);
    c.player.block = 0;
    const e = c.enemies[0];
    e.block = 0;
    const hp = e.hp;
    e.intent = { kind: 'attack', dmg: 5, times: 2 };
    endTurn(c);
    expect(e.hp).toBe(hp - 6);
    // Sans Égide, plus de renvoi.
    c.aegis = 0;
    c.player.block = 0;
    e.block = 0;
    const hp2 = e.hp;
    e.intent = { kind: 'attack', dmg: 5 };
    endTurn(c);
    expect(e.hp).toBe(hp2);
  });

  it('Ange gardien : une fois, on reste à 1 PV et on est soigné de 15', () => {
    const c = fight(['lieutenant'], ['ange_gardien']);
    play(c, 'ange_gardien');
    c.player.hp = 3;
    c.player.block = 0;
    c.enemies[0].intent = { kind: 'attack', dmg: 40 };
    endTurn(c);
    expect(c.phase).toBe('player');
    expect(c.player.hp).toBe(16);
  });

  it('Malédiction de lignée : un soin maudit qui tue déclenche l\'Ange gardien (son soin n\'est pas maudit)', () => {
    const c = fight(['lieutenant'], ['ange_gardien']);
    play(c, 'ange_gardien');
    c.player.debuffs!.lignee = 2;
    c.player.hp = 5;
    healPlayer(c, 10);
    expect(c.phase).toBe('player');
    expect(c.player.hp).toBe(16);
  });

  it('Malédiction de lignée : un soin maudit qui tue déclenche aussi le Phylactère brisé', () => {
    const c = fight(['lieutenant'], [], { cheatDeath: 1 });
    c.player.debuffs!.lignee = 2;
    c.player.hp = 5;
    healPlayer(c, 10);
    expect(c.phase).toBe('player');
    expect(c.player.hp).toBe(1);
    healPlayer(c, 10);
    expect(c.phase).toBe('defeat');
  });

  it('Bénédiction de vigueur : +4 PV max pour la run', () => {
    const c = fight(['lieutenant'], ['benediction_vigueur']);
    play(c, 'benediction_vigueur');
    expect(c.player.maxHp).toBe(74);
    expect(c.maxHpGain).toBe(4);
  });

  it('Égide sacrée (barre) : 5 Égide, gratuite', () => {
    const c = fight(['lieutenant'], []);
    c.player.energy = 0;
    spell(c, 'egide_sacree');
    expect(c.aegis).toBe(5);
  });
});

describe('Équinoxe', () => {
  it('le Bâton nu à la chapelle, puis le rituel au feu de camp avec la Larme d\'Ysolde', () => {
    const run = newRun(1, null, [], 0, 'pretre');
    run.eventId = 'chapelle';
    run.screen = 'event';
    resolveEvent(run, 2);
    expect(run.equinoxe).toBe('baton');
    run.equinoxe = 'larme';
    run.screen = 'campfire';
    run.act = 2;
    expect(canForgeEquinoxe(run)).toBe(true);
    campfireEquinoxe(run);
    expect(run.equipment.arme).toBe('equinoxe');
  });
});

describe('talents renommés', () => {
  it('Lumière bénie devient Soins débordants dans une expédition en cours', () => {
    const old = { ...newRun(3, null, [], 0, 'pretre'), talents: ['lumiere_benie', 'foi_ardente'] } as Record<string, unknown>;
    expect(migrate(old)!.talents).toEqual(['soins_debordants', 'foi_ardente']);
  });
});
