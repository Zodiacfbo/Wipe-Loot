import { describe, expect, it, vi } from 'vitest';
import { healPlayer } from '../src/engine/actions';
import { triggerDots } from '../src/engine/demoniste';
import { CARDS, rewardPool, starterCards } from '../src/engine/cards';
import { canPlayCard, cardBlockReason, createCombat, endTurn, playCard, useSpell } from '../src/engine/combat';
import type { Encounter } from '../src/engine/enemies';
import { loadProfile, migrate } from '../src/engine/save';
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

describe('Forme d\'Ombre épique, Ombrefiel rare', () => {
  it('la Forme d\'Ombre est la carte épique de l\'Ombre, l\'Ombrefiel une carte rare', () => {
    expect(CARDS.forme_noire.rarity).toBe('epique');
    expect(CARDS.ombrefiel.rarity).toBe('rare');
  });

  it('le talent Ombrefiel d\'une expédition en cours devient Forme d\'Ombre ; l\'Ombrefiel déjà dans le paquet reste', () => {
    const run = newRun(5, null, [], 0, 'pretre');
    run.deck.push({ uid: 77, id: 'ombrefiel', upgraded: false });
    const m = migrate({ ...run, talents: ['t_ombrefiel'] } as Record<string, unknown>)!;
    expect(m.talents).toEqual(['t_forme_noire']);
    expect(m.deck.find((k) => k.uid === 77)!.id).toBe('ombrefiel');
  });
});

describe('Feu intérieur', () => {
  it('donne de la Puissance et de l\'Égide (plus de Robustesse, inutile au Prêtre)', () => {
    const c = fight(['kragg'], ['feu_interieur']);
    play(c, 'feu_interieur');
    expect(c.player.puissance).toBe(1);
    expect(c.aegis).toBe(6);
    expect(c.player.robustesse).toBe(0);
  });
});

describe('Forme d\'Ombre : pas de cumul', () => {
  it('une deuxième Forme d\'Ombre est grisée avec sa raison, et ne coûte rien', () => {
    const c = fight(['kragg'], ['forme_noire', 'forme_noire']);
    expect(play(c, 'forme_noire')).toBe(true);
    expect(c.shadowForm).toBe(true);
    const energy = c.player.energy;
    expect(canPlayCard(c, 0)).toBe(false);
    expect(cardBlockReason(c, 0)).toBe('Tu es déjà en Forme d\'Ombre.');
    expect(play(c, 'forme_noire')).toBe(false);
    expect(c.player.energy).toBe(energy);
  });
});

describe('Éclat de foi : sacrifier son Égide', () => {
  it('sacrifie la moitié de l\'Égide et inflige autant de dégâts', () => {
    const c = fight(['kragg'], ['eclat_foi']);
    c.aegis = 20;
    const hp = c.enemies[0].hp;
    expect(play(c, 'eclat_foi', c.enemies[0].uid)).toBe(true);
    expect(c.aegis).toBe(10);
    expect(hp - c.enemies[0].hp).toBe(10);
  });

  it('améliorée : sacrifie le tiers et inflige la moitié', () => {
    const c = fight(['kragg'], []);
    c.hand = [{ uid: 5900, id: 'eclat_foi', upgraded: true }];
    c.aegis = 18;
    const hp = c.enemies[0].hp;
    playCard(c, 0, c.enemies[0].uid);
    expect(c.aegis).toBe(12);
    expect(hp - c.enemies[0].hp).toBe(9);
  });

  it('grisée sous 4 Égide, et ce n\'est pas un coup (pas d\'Esprit martyr)', () => {
    const c = fight(['kragg'], ['eclat_foi'], { martyr: 2 });
    c.aegis = 3;
    expect(play(c, 'eclat_foi', c.enemies[0].uid)).toBe(false);
    c.aegis = 4;
    const draw = c.hand.length;
    expect(play(c, 'eclat_foi', c.enemies[0].uid)).toBe(true);
    expect(c.aegis).toBe(2);
    expect(c.hand.length).toBe(draw - 1); // aucune carte piochée
  });
});

describe('le Prêtre : la run', () => {
  it('70 PV, son deck de départ et Égide sacrée', () => {
    const run = newRun(1, null, [], 0, 'pretre');
    expect(run.maxHp).toBe(70);
    expect(run.spells).toEqual(['egide_sacree']);
    expect(run.deck.filter((k) => k.id === 'chatiment')).toHaveLength(2);
    expect(run.deck.filter((k) => k.id === 'colere_divine')).toHaveLength(1); // une carte qui dépense la Foi dès le départ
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
    expect([count(base, 'egide_renforcee'), count(base, 'chatiment_ardent'), count(base, 'murmure_douleur'), count(base, 'colere_divine')]).toEqual([1, 1, 1, 1]);
    // Chaque arbre principal donne sa carte-signature (la conversion) et renforce le paquet.
    const disc = starterDeckFor('pretre', alloc('discipline'));
    expect([count(disc, 'egide_renforcee'), count(disc, 'priere_garde'), count(disc, 'expiation'), count(disc, 'colere_divine')]).toEqual([2, 2, 1, 0]);
    const sacre = starterDeckFor('pretre', alloc('sacre'));
    expect([count(sacre, 'chatiment_ardent'), count(sacre, 'chatiment'), count(sacre, 'sacrement'), count(sacre, 'colere_divine')]).toEqual([2, 1, 1, 1]);
    const ombre = starterDeckFor('pretre', alloc('ombre'));
    expect([count(ombre, 'attaque_mentale'), count(ombre, 'voile_ombre'), count(ombre, 'etreinte_vampirique'), count(ombre, 'colere_divine')]).toEqual([1, 1, 1, 0]);
  });

  it('55 cartes en récompense (+ Prière de garde) : 15 par arbre', () => {
    expect(rewardPool('pretre')).toHaveLength(55);
    expect(starterCards('pretre')).toEqual(['priere_garde']);
    expect(PRETRE_TREES.map((t) => t.cards.length)).toEqual([15, 15, 15]);
    for (const id of rewardPool('pretre')) expect(CARDS[id].classId).toBe('pretre');
  });

  it('les talents donnent les sorts de barre et la carte épique', () => {
    const alloc = emptyAlloc('pretre');
    for (let tier = 0; tier < 5; tier++) toggleTalent(alloc, 'ombre', tier, 'A', 10, 'pretre');
    const run = newRun(1, null, talentIds(alloc, 'pretre'), 0, 'pretre');
    expect(run.spells).toContain('silence');
    expect(run.deck.some((k) => k.id === 'forme_noire')).toBe(true);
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

describe('le Triangle de la grâce : les conversions', () => {
  it('plus de blocage sur les cartes du Prêtre : tout passe par l\'Égide', () => {
    for (const id of ['priere_garde', 'priere_protection', 'cercle_soins', 'voile_ombre']) {
      const c = fight(['lieutenant'], [id]);
      c.player.hp = 50;
      play(c, id);
      expect(c.player.block, id).toBe(0);
      expect(c.aegis, id).toBeGreaterThan(0);
    }
  });

  it('l\'animation d\'un coup compte l\'Égide : blocage, puis Égide, puis PV (les PV ne descendent pas pour rien)', () => {
    const c = fight(['lieutenant'], []);
    c.aegis = 20;
    c.player.block = 3;
    const e = c.enemies[0];
    e.block = 0;
    e.intent = { kind: 'attack', dmg: 10 };
    c.fx = [];
    const hp = c.player.hp;
    endTurn(c);
    const hit = c.fx!.find((f) => f.kind === 'hit' && f.to === 'player') as { amount: number; blocked: number; aegis?: number };
    expect(hit.blocked).toBe(3);
    expect(hit.aegis).toBe(hit.amount - 3);
    expect(c.player.hp).toBe(hp); // tout a été absorbé : les PV ne bougent pas
    expect(hit.amount - hit.blocked - (hit.aegis ?? 0)).toBe(hp - c.player.hp);
  });

  it('Soins débordants : le soin en trop donne les trois quarts en Égide', () => {
    const c = fight(['lieutenant'], ['soins_superieurs'], { overflowHeal: 1 });
    c.player.hp = 66;
    play(c, 'soins_superieurs');
    expect(c.aegis).toBe(6); // 12 de soin, 4 utiles, 8 en trop : les trois quarts font 6 (la moitié : 4)
  });

  it('Sacrement : chaque soin inflige la moitié de son montant en dégâts (les trois quarts améliorée)', () => {
    const c = fight(['kragg'], ['sacrement', 'soins_rapides']);
    play(c, 'sacrement');
    c.player.hp = 40;
    const e = c.enemies[0];
    const hp = e.hp;
    play(c, 'soins_rapides'); // 6 PV : 3 dégâts
    expect(hp - e.hp).toBe(3);
    const d = fight(['kragg'], []);
    d.powers = { sacrement: 75 } as never;
    d.player.hp = 40;
    const hp2 = d.enemies[0].hp;
    healPlayer(d, 8);
    expect(hp2 - d.enemies[0].hp).toBe(6);
  });

  it('une conversion ne relance pas une autre : les dégâts du Sacrement ne donnent pas d\'Égide par Expiation', () => {
    const c = fight(['kragg'], []);
    c.powers = { sacrement: 100, expiation: 2 } as never;
    c.player.hp = 40;
    healPlayer(c, 8);
    expect(c.aegis).toBe(0);
  });

  it('Lumière vive : le premier soin de chaque tour inflige 3 dégâts, pas les suivants', () => {
    const c = fight(['kragg'], [], { firstHealHit: 3 });
    c.player.hp = 40;
    const e = c.enemies[0];
    const hp = e.hp;
    healPlayer(c, 4);
    healPlayer(c, 4);
    expect(hp - e.hp).toBe(3);
    c.player.block = 99;
    endTurn(c);
    c.player.hp = 40;
    const hp2 = e.hp;
    healPlayer(c, 4);
    expect(hp2 - e.hp).toBe(3); // le tour suivant, ça sert de nouveau
  });

  it('Chant de lumière : chaque soin donne de l\'Égide', () => {
    const c = fight(['kragg'], ['chant_lumiere', 'soins_rapides']);
    play(c, 'chant_lumiere');
    c.player.hp = 40;
    play(c, 'soins_rapides');
    expect(c.aegis).toBe(2);
  });

  it('Expiation : chaque Sort qui inflige des dégâts donne 1 Égide', () => {
    const c = fight(['kragg'], ['expiation', 'chatiment', 'priere_garde']);
    play(c, 'expiation');
    play(c, 'chatiment', c.enemies[0].uid);
    expect(c.aegis).toBe(1);
    play(c, 'priere_garde'); // pas un Sort qui blesse
    expect(c.aegis).toBe(1 + 5);
  });

  it('Étreinte vampirique : un Sort d\'Ombre qui blesse te soigne', () => {
    const c = fight(['kragg'], ['etreinte_vampirique', 'attaque_mentale']);
    play(c, 'etreinte_vampirique');
    c.player.hp = 50;
    play(c, 'attaque_mentale', c.enemies[0].uid);
    expect(c.player.hp).toBe(52);
  });

  it('Colère divine : 9 dégâts, 15 si tu t\'es soigné ce tour', () => {
    const c = fight(['kragg'], ['colere_divine', 'soins_rapides']);
    const e = c.enemies[0];
    let hp = e.hp;
    play(c, 'colere_divine', e.uid);
    expect(hp - e.hp).toBe(9);
    c.hand.push({ uid: 7000, id: 'colere_divine', upgraded: false });
    c.player.hp = 50;
    play(c, 'soins_rapides');
    hp = e.hp;
    play(c, 'colere_divine', e.uid);
    expect(hp - e.hp).toBe(15);
  });

  it('Courroux céleste : 4 dégâts par soin reçu ce combat (6 au plus)', () => {
    const c = fight(['kragg'], ['courroux_celeste']);
    expect(c.healsTaken ?? 0).toBe(0);
    c.player.hp = 30;
    for (let i = 0; i < 8; i++) healPlayer(c, 1);
    const e = c.enemies[0];
    const hp = e.hp;
    play(c, 'courroux_celeste', e.uid);
    expect(hp - e.hp).toBe(24); // 6 soins comptés au plus
  });

  it('Sang noir : chaque tick de DoT te soigne de 1 PV', () => {
    const c = fight(['kragg'], [], { tickHeal: 1 });
    c.player.hp = 40;
    c.enemies[0].dots = [{ id: 'douleur', dmg: 4, turns: 2 }];
    triggerDots(c, c.enemies[0], false);
    expect(c.player.hp).toBe(41);
  });

  it('la mémoire du Sacré : « je me suis soigné ce tour » repart à zéro à chaque tour', () => {
    const c = fight(['kragg'], []);
    c.player.hp = 40;
    healPlayer(c, 4);
    expect(c.healedThisTurn).toBe(true);
    c.player.block = 99;
    endTurn(c);
    expect(c.healedThisTurn).toBe(false);
    expect(c.healsTaken).toBe(1); // le nombre de soins du combat, lui, reste
  });
});

describe('la Forme d\'Ombre et l\'Ombrefiel', () => {
  it('Forme d\'Ombre (carte) : tes DoT agissent aussitôt, puis Sorts d\'Ombre +50 %, vampirisme de 2 PV, +20 % de dégâts subis', () => {
    const c = fight(['kragg'], ['forme_noire', 'attaque_mentale']);
    const e = c.enemies[0];
    e.dots = [{ id: 'douleur', dmg: 4, turns: 2 }];
    let hp = e.hp;
    play(c, 'forme_noire');
    expect(c.shadowForm).toBe(true);
    expect(hp - e.hp).toBe(6); // le tick : 4 + 2 (Forme d\'Ombre)
    hp = e.hp;
    c.player.hp = 50;
    play(c, 'attaque_mentale', e.uid);
    expect(hp - e.hp).toBe(Math.floor(11 * 1.5));
    expect(c.player.hp).toBe(52); // vampirisme
  });

  it('Ombrefiel : il frappe un ennemi et te soigne de 3 PV à la fin de ton tour, forme ou pas', () => {
    const c = fight(['kragg'], ['ombrefiel']);
    play(c, 'ombrefiel');
    expect(c.powers?.ombrefiel).toBe(6);
    const e = c.enemies[0];
    c.player.block = 99;
    c.player.hp = 50;
    const hp = e.hp;
    endTurn(c);
    expect(hp - e.hp).toBe(6);
    expect(c.player.hp).toBe(53);
  });

  it('Malédiction de lignée : un soin maudit blesse, mais pas le vampirisme (forme, Ombrefiel)', () => {
    const c = fight(['kragg'], ['soins_rapides', 'attaque_mentale']);
    c.player.debuffs!.lignee = 2;
    c.shadowForm = true;
    c.player.hp = 50;
    play(c, 'attaque_mentale', c.enemies[0].uid);
    expect(c.player.hp).toBe(52); // le vampirisme soigne malgré la Lignée
    play(c, 'soins_rapides');
    expect(c.player.hp).toBeLessThan(52); // un vrai soin est maudit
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

  it('Égide des anciens : 12 Égide, 3 dégâts renvoyés par coup absorbé, +1 Égide par Sort qui blesse', () => {
    const c = fight(['lieutenant'], ['egide_anciens', 'chatiment']);
    play(c, 'egide_anciens');
    expect(c.aegis).toBe(12);
    play(c, 'chatiment', c.enemies[0].uid);
    expect(c.aegis).toBe(13);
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

  it('Bouclier de discipline : chaque Sort qui blesse rend 2 Égide, ce tour-ci seulement', () => {
    const c = fight(['kragg'], ['bouclier_discipline', 'chatiment', 'chatiment']);
    play(c, 'bouclier_discipline');
    expect(c.aegis).toBe(6);
    play(c, 'chatiment', c.enemies[0].uid);
    expect(c.aegis).toBe(8);
    c.player.block = 99;
    endTurn(c);
    c.hand = [{ uid: 9100, id: 'chatiment', upgraded: false }];
    c.player.energy = 3;
    const a = c.aegis!;
    play(c, 'chatiment', c.enemies[0].uid);
    expect(c.aegis).toBe(a); // le tour suivant, plus rien
  });

  it('Expiation appliquée : le premier Sort qui blesse chaque tour donne 3 Égide', () => {
    const c = fight(['kragg'], ['chatiment', 'chatiment'], { expiationAegis: 3 });
    play(c, 'chatiment', c.enemies[0].uid);
    expect(c.aegis).toBe(3);
    play(c, 'chatiment', c.enemies[0].uid);
    expect(c.aegis).toBe(3);
  });

  it('Discernement : pioche 2 cartes et gagne 2 Égide', () => {
    const c = fight(['kragg'], ['discernement']);
    play(c, 'discernement');
    expect(c.aegis).toBe(2);
  });

  it('Méditation : au début du tour, 3 dégâts à un ennemi si tu as de l\'Égide', () => {
    const c = fight(['kragg'], ['meditation_sacree']);
    play(c, 'meditation_sacree');
    c.aegis = 5;
    c.player.block = 99;
    const hp = c.enemies[0].hp;
    endTurn(c);
    expect(c.enemies[0].hp).toBe(hp - 3);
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
  it('hors forme : +3 PV par soin ; en forme : DoT +2 en plus de la forme, tick qui soigne 1 PV de plus', () => {
    const c = fight(['kragg'], ['soins_rapides'], { equinoxe: 1 });
    c.player.hp = 40;
    play(c, 'soins_rapides');
    expect(c.player.hp).toBe(49); // 6 + 3
    const d = fight(['kragg'], [], { equinoxe: 1 });
    d.shadowForm = true;
    d.player.hp = 40;
    d.enemies[0].dots = [{ id: 'douleur', dmg: 4, turns: 2 }];
    const hp = d.enemies[0].hp;
    triggerDots(d, d.enemies[0], false);
    expect(hp - d.enemies[0].hp).toBe(8); // 4 + 2 (forme) + 2 (Équinoxe)
    expect(d.player.hp).toBe(43); // 2 PV (forme) + 1 PV (Équinoxe)
  });

  it('le Bâton nu à la chapelle, puis le rituel au feu de camp avec la Larme d\'Ysolde', () => {
    const run = newRun(1, null, [], 5, 'pretre');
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
  it('les anciens talents du Prêtre deviennent leurs remplaçants dans une expédition en cours', () => {
    const old = { ...newRun(3, null, [], 0, 'pretre'), talents: ['lumiere_benie', 'foi_ardente', 'esprit_sombre'] } as Record<string, unknown>;
    expect(migrate(old)!.talents).toEqual(['soins_debordants', 'lumiere_vive', 'sang_noir']);
    const old2 = { ...newRun(3, null, [], 0, 'pretre'), talents: ['emprise_vide', 'p_quatrieme_emplacement'] } as Record<string, unknown>;
    expect(migrate(old2)!.talents).toEqual(['sang_noir', 'expiation_appliquee']);
    // Les cartes disparues sont converties, dans le paquet comme dans les piles du combat en cours ; la Foi et l'Insanité sont effacées.
    const run = newRun(4, null, [], 0, 'pretre');
    run.deck.push({ uid: 99, id: 'forme_ombre', upgraded: true }, { uid: 98, id: 'eveil_vide', upgraded: false }, { uid: 97, id: 'folie_grandissante', upgraded: false });
    const old3 = { ...run, talents: ['t_forme_ombre'], combat: { hand: [{ uid: 96, id: 'eveil_vide', upgraded: false }], draw: [], discard: [], exhaust: [], faith: 3, insanity: 20, shadowForm: true } } as Record<string, unknown>;
    const m = migrate(old3)!;
    expect(m.talents).toEqual(['t_forme_noire']);
    expect(m.deck.find((k) => k.uid === 99)).toEqual({ uid: 99, id: 'ombrefiel', upgraded: true });
    expect(m.deck.find((k) => k.uid === 98)!.id).toBe('murmures_neant');
    expect(m.deck.find((k) => k.uid === 97)!.id).toBe('esprit_tourmente');
    expect(m.combat!.hand[0].id).toBe('murmures_neant');
    expect((m.combat as unknown as Record<string, unknown>).faith).toBeUndefined();
    expect((m.combat as unknown as Record<string, unknown>).insanity).toBeUndefined();
  });
});

describe('le profil du Prêtre', () => {
  it('les points de talent du Prêtre sont rendus (respec gratuit), avec un message, sans toucher aux autres classes', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) });
    const old = { version: 9, discoveredItems: [], guildChest: [], classes: {}, stats: { runs: 0, wins: 0 }, startClass: 'pretre', unlockedClasses: ['pretre'], difficulty: {}, lastDifficulty: 0, seenCards: [], seenEnemies: [], seenPotions: [], kills: {},
      talents: { pretre: { discipline: ['A', 'B'], sacre: [], ombre: ['A'] }, guerrier: { armes: ['A'] } } };
    store.set('wipe-and-loot:/:profil', JSON.stringify(old));
    const p = loadProfile();
    expect(p.version).toBe(14);
    expect(p.talents.pretre).toBeUndefined();
    expect(p.talents.guerrier).toEqual({ armes: ['A'] });
    expect(p.pretreRework).toBe(true);
    // Un Prêtre sans talent n'a rien à se faire rendre : pas de message.
    store.set('wipe-and-loot:/:profil', JSON.stringify({ ...old, talents: { pretre: { discipline: [], sacre: [], ombre: [] } } }));
    expect(loadProfile().pretreRework).toBeUndefined();
    vi.unstubAllGlobals();
  });
});

describe('le profil : règle des deux arbres', () => {
  it('un joueur à trois arbres ou 4 + 4 voit ses talents en trop retirés, avec un message', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) });
    const base = { version: 10, discoveredItems: [], guildChest: [], classes: {}, stats: { runs: 0, wins: 0 }, startClass: 'guerrier', unlockedClasses: ['guerrier'], difficulty: {}, lastDifficulty: 0, seenCards: [], seenEnemies: [], seenPotions: [], kills: {} };
    store.set('wipe-and-loot:/:profil', JSON.stringify({ ...base, talents: { guerrier: { armes: ['A', 'A', 'A', 'A'], fureur: ['A', 'A', 'A', 'A'], protection: [] } } }));
    const p = loadProfile();
    expect(p.talents.guerrier.fureur).toHaveLength(3);
    expect(p.talentRule).toBe(true);
    store.set('wipe-and-loot:/:profil', JSON.stringify({ ...base, talents: { guerrier: { armes: ['A', 'A', 'A', 'A', 'A'], fureur: ['A', 'A', 'A'], protection: [] } } }));
    expect(loadProfile().talentRule).toBeUndefined(); // 7 + 3 : rien à changer
    vi.unstubAllGlobals();
  });
});

describe('le profil : règle des deux arbres', () => {
  it('un joueur à trois arbres ou 4 + 4 voit ses talents en trop retirés, avec un message', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) });
    const base = { version: 10, discoveredItems: [], guildChest: [], classes: {}, stats: { runs: 0, wins: 0 }, startClass: 'guerrier', unlockedClasses: ['guerrier'], difficulty: {}, lastDifficulty: 0, seenCards: [], seenEnemies: [], seenPotions: [], kills: {} };
    store.set('wipe-and-loot:/:profil', JSON.stringify({ ...base, talents: { guerrier: { armes: ['A', 'A', 'A', 'A'], fureur: ['A', 'A', 'A', 'A'], protection: [] } } }));
    const p = loadProfile();
    expect(p.talents.guerrier.fureur).toHaveLength(3);
    expect(p.talentRule).toBe(true);
    store.set('wipe-and-loot:/:profil', JSON.stringify({ ...base, talents: { guerrier: { armes: ['A', 'A', 'A', 'A', 'A'], fureur: ['A', 'A', 'A'], protection: [] } } }));
    expect(loadProfile().talentRule).toBeUndefined(); // 7 + 3 : rien à changer
    vi.unstubAllGlobals();
  });
});

