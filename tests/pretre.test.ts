import { describe, expect, it, vi } from 'vitest';
import { damagePlayer, healPlayer } from '../src/engine/actions';
import { triggerDots } from '../src/engine/demoniste';
import { MAX_INSANITY, formTurnStart } from '../src/engine/pretre';
import { CARDS, rewardPool, starterCards } from '../src/engine/cards';
import { canPlayCard, createCombat, endTurn, playCard, useSpell } from '../src/engine/combat';
import type { Encounter } from '../src/engine/enemies';
import { loadProfile, migrate } from '../src/engine/save';
import { bridgeOf, priestBridge, priestTrees } from '../src/ponts';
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
    expect([count(base, 'egide_renforcee'), count(base, 'chatiment_ardent'), count(base, 'murmure_douleur')]).toEqual([1, 1, 1]);
    const disc = starterDeckFor('pretre', alloc('discipline'));
    expect([count(disc, 'egide_renforcee'), count(disc, 'priere_garde')]).toEqual([2, 2]);
    const sacre = starterDeckFor('pretre', alloc('sacre'));
    expect([count(sacre, 'chatiment_ardent'), count(sacre, 'chatiment')]).toEqual([2, 1]);
    const ombre = starterDeckFor('pretre', alloc('ombre'));
    expect([count(ombre, 'attaque_mentale'), count(ombre, 'chatiment'), count(ombre, 'voile_ombre'), count(ombre, 'priere_garde')]).toEqual([1, 1, 1, 2]);
  });

  it('55 cartes en récompense (+ Prière de garde) : 15 en Discipline, 14 en Sacré, 16 en Ombre', () => {
    expect(rewardPool('pretre')).toHaveLength(55);
    expect(starterCards('pretre')).toEqual(['priere_garde']);
    expect(PRETRE_TREES.map((t) => t.cards.length)).toEqual([15, 14, 16]);
    for (const id of rewardPool('pretre')) expect(CARDS[id].classId).toBe('pretre');
  });

  it('les talents donnent les sorts de barre et la carte épique', () => {
    const alloc = emptyAlloc('pretre');
    for (let tier = 0; tier < 5; tier++) toggleTalent(alloc, 'ombre', tier, 'A', 10, 'pretre');
    const run = newRun(1, null, talentIds(alloc, 'pretre'), 0, 'pretre');
    expect(run.spells).toContain('silence');
    expect(run.deck.some((k) => k.id === 'ombrefiel')).toBe(true);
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

  it('Courroux céleste dépense toute la Foi : 4 dégâts par point', () => {
    const c = fight(['kragg'], ['courroux_celeste']);
    expect(canPlayCard(c, 0)).toBe(false);
    c.faith = 5;
    const hp = c.enemies[0].hp;
    play(c, 'courroux_celeste');
    expect(c.faith).toBe(0);
    expect(c.enemies[0].hp).toBe(hp - 20);
  });
});

describe('l\'Insanité et la Forme d\'Ombre', () => {
  it('les Sorts d\'Ombre donnent de l\'Insanité ; elle ne baisse pas hors forme', () => {
    const c = fight(['kragg'], ['attaque_mentale', 'peste_mentale', 'fouet_psychique'], {}, ['egide_sacree']);
    expect(c.insanity).toBe(0);
    play(c, 'attaque_mentale', c.enemies[0].uid);
    expect(c.insanity).toBe(10);
    play(c, 'peste_mentale', c.enemies[0].uid);
    expect(c.insanity).toBe(25);
    c.player.block = 99;
    endTurn(c);
    expect(c.insanity).toBeGreaterThanOrEqual(25); // pas de perte hors forme (les ticks en ajoutent)
  });

  it('chaque tick de DoT donne +2 Insanité, 10 au plus par tour ; Folie grandissante en ajoute', () => {
    const c = fight(['kragg'], []);
    c.enemies[0].dots = Array.from({ length: 8 }, () => ({ id: 'douleur', dmg: 1, turns: 3 }));
    triggerDots(c, c.enemies[0], false);
    expect(c.insanity).toBe(10);
    const d = fight(['kragg'], []);
    d.powers = { folie_grandissante: 2 } as never;
    d.enemies[0].dots = [{ id: 'douleur', dmg: 1, turns: 3 }];
    triggerDots(d, d.enemies[0], false);
    expect(d.insanity).toBe(4); // 2 du tick + 2 de Folie grandissante
  });

  it('au maximum (50), la Forme d\'Ombre s\'enclenche toute seule : tes DoT agissent aussitôt', () => {
    const c = fight(['kragg'], ['attaque_mentale']);
    const e = c.enemies[0];
    e.dots = [{ id: 'douleur', dmg: 4, turns: 2 }];
    c.insanity = MAX_INSANITY - 10;
    const hp = e.hp;
    play(c, 'attaque_mentale', e.uid);
    expect(c.insanity).toBe(MAX_INSANITY);
    expect(c.shadowForm).toBe(true);
    expect(hp - e.hp).toBe(9 + 6); // le coup, puis le tick : 4 + 2 (Forme d\'Ombre)
  });

  it('en forme : Sorts d\'Ombre +50 %, vampirisme de 2 PV, soins non réduits, Foi gagnée, fragilité +20 %', () => {
    const c = fight(['kragg'], ['attaque_mentale', 'soins_rapides']);
    c.shadowForm = true;
    c.insanity = MAX_INSANITY;
    const e = c.enemies[0];
    const hp = e.hp;
    c.player.hp = 50;
    play(c, 'attaque_mentale', e.uid);
    expect(e.hp).toBe(hp - Math.floor(9 * 1.5));
    expect(c.player.hp).toBe(52); // vampirisme
    expect(c.faith).toBe(1); // le pont vampirisme -> Foi
    play(c, 'soins_rapides');
    expect(c.player.hp).toBe(58);
    expect(c.faith).toBe(2);
  });

  it('l\'Insanité fond de plus en plus vite (10, 15, 20, 25, 30) et la forme s\'arrête à 0', () => {
    const c = fight(['kragg'], []);
    c.shadowForm = true;
    c.insanity = MAX_INSANITY;
    c.formTurns = 0;
    const seen: number[] = [];
    for (let i = 0; i < 3; i++) { formTurnStart(c); seen.push(c.insanity!); }
    expect(seen).toEqual([30, 15, 0]); // −10, −15, puis −20 (jusqu'à 0)
    expect(c.shadowForm).toBe(false);
    expect(c.insanity).toBe(0);
  });

  it('Emprise du vide : l\'Insanité baisse de 5 de moins par tour', () => {
    const c = fight(['kragg'], [], { voidGrip: 5 });
    c.shadowForm = true;
    c.insanity = MAX_INSANITY;
    formTurnStart(c);
    expect(c.insanity).toBe(MAX_INSANITY - 5);
  });

  it('pont Ombre + Discipline : un coup absorbé par l\'Égide rend 3 Insanité en forme, 1 fois par tour', () => {
    const c = fight(['kragg'], []);
    c.shadowForm = true;
    c.insanity = 20;
    c.aegis = 30;
    damagePlayer(c, 5, true);
    expect(c.insanity).toBe(23);
    damagePlayer(c, 5, true);
    expect(c.insanity).toBe(23);
    formTurnStart(c);
    damagePlayer(c, 5, true);
    expect(c.insanity).toBe(23 - 10 + 3);
  });

  it('Puissance du vide : 20 Insanité au début du combat', () => {
    expect(fight(['kragg'], [], { startInsanity: 20 }).insanity).toBe(20);
  });

  it('Ombrefiel : en Forme d\'Ombre, il frappe un ennemi et te soigne de 3 PV à la fin de ton tour', () => {
    const c = fight(['kragg'], ['ombrefiel']);
    play(c, 'ombrefiel');
    expect(c.insanity).toBe(15);
    expect(c.powers?.ombrefiel).toBe(6);
    const e = c.enemies[0];
    c.player.block = 99;
    // Hors forme, il ne fait rien.
    let hp = e.hp;
    c.player.hp = 50;
    endTurn(c);
    expect(e.hp).toBe(hp);
    expect(c.player.hp).toBe(50);
    // En forme, il agit (et le pont vampirisme donne 1 Foi).
    c.shadowForm = true;
    c.insanity = 90;
    hp = e.hp;
    c.player.block = 99;
    endTurn(c);
    expect(hp - e.hp).toBe(6);
    expect(c.player.hp).toBe(53);
  });

  it('Malédiction de lignée : un soin maudit blesse, mais pas le vampirisme (forme, Ombrefiel)', () => {
    const c = fight(['kragg'], ['soins_rapides', 'attaque_mentale']);
    c.player.debuffs!.lignee = 2;
    c.shadowForm = true;
    c.insanity = MAX_INSANITY;
    c.player.hp = 50;
    play(c, 'attaque_mentale', c.enemies[0].uid);
    expect(c.player.hp).toBe(52); // le vampirisme soigne malgré la Lignée
    play(c, 'soins_rapides');
    expect(c.player.hp).toBeLessThan(52); // un vrai soin est maudit
  });

  it('Éveil du vide : +30 Insanité et 5 PV perdus', () => {
    const c = fight(['kragg'], ['eveil_vide']);
    play(c, 'eveil_vide');
    expect(c.insanity).toBe(30);
    expect(c.player.hp).toBe(65);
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

  it('Discernement : pioche 2 cartes et gagne 2 Égide (plus de Foi)', () => {
    const c = fight(['kragg'], ['discernement']);
    play(c, 'discernement');
    expect(c.aegis).toBe(2);
    expect(c.faith).toBe(0);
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
  it('hors forme : +3 PV par soin et 1 Foi de plus ; en forme : DoT +2, tick qui soigne 1 PV, Insanité qui fond de 5 de moins', () => {
    const c = fight(['kragg'], ['soins_rapides'], { equinoxe: 1 });
    c.player.hp = 40;
    play(c, 'soins_rapides');
    expect(c.player.hp).toBe(49); // 6 + 3
    expect(c.faith).toBe(2); // la carte + l'Équinoxe
    const d = fight(['kragg'], [], { equinoxe: 1 });
    d.shadowForm = true;
    d.insanity = MAX_INSANITY;
    d.formTurns = 0;
    formTurnStart(d);
    expect(d.insanity).toBe(MAX_INSANITY - 5); // −10 + 5
    d.player.hp = 40;
    d.enemies[0].dots = [{ id: 'douleur', dmg: 4, turns: 2 }];
    const hp = d.enemies[0].hp;
    triggerDots(d, d.enemies[0], false);
    expect(hp - d.enemies[0].hp).toBe(8); // 4 + 2 (forme) + 2 (Équinoxe)
    expect(d.player.hp).toBe(43); // le tick soigne 2 PV (forme) + 1 PV (Équinoxe)
  });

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
    const old2 = { ...newRun(3, null, [], 0, 'pretre'), talents: ['esprit_sombre', 'p_quatrieme_emplacement'] } as Record<string, unknown>;
    expect(migrate(old2)!.talents).toEqual(['emprise_vide', 'expiation_appliquee']);
    // La carte Forme d'Ombre devient l'Ombrefiel, dans le paquet comme dans les piles du combat.
    const run = newRun(4, null, [], 0, 'pretre');
    run.deck.push({ uid: 99, id: 'forme_ombre', upgraded: true });
    const old3 = { ...run, talents: ['t_forme_ombre'], combat: { hand: [{ uid: 98, id: 'forme_ombre', upgraded: false }], draw: [], discard: [], exhaust: [], faith: 0, insanity: 0 } } as Record<string, unknown>;
    const m = migrate(old3)!;
    expect(m.talents).toEqual(['t_ombrefiel']);
    expect(m.deck.find((k) => k.uid === 99)).toEqual({ uid: 99, id: 'ombrefiel', upgraded: true });
    expect(m.combat!.hand[0].id).toBe('ombrefiel');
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
    expect(p.version).toBe(11);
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

describe('les ponts d\'arbres', () => {
  const picks = (tree: string, n: number) => { const a = emptyAlloc('pretre'); for (let t = 0; t < n; t++) toggleTalent(a, tree as never, t, 'A', 10, 'pretre'); return a; };
  it('l\'arbre principal et le secondaire se lisent dans les talents, et chaque paire a son pont', () => {
    const a = picks('discipline', 4);
    toggleTalent(a, 'ombre', 0, 'A', 10, 'pretre');
    toggleTalent(a, 'ombre', 1, 'A', 10, 'pretre');
    const ids = talentIds(a, 'pretre');
    expect(priestTrees(ids)).toEqual({ main: 'discipline', second: 'ombre' });
    expect(priestBridge(ids)!.name).toBe('Ombre + Discipline');
    expect(priestBridge(talentIds(picks('sacre', 4), 'pretre'))).toBeNull(); // un seul arbre : pas de pont
    expect(bridgeOf('sacre', 'ombre')!.name).toBe('Ombre + Sacré');
    expect(bridgeOf('discipline', 'sacre')!.name).toBe('Sacré + Discipline');
  });

  it('les ponts se voient en combat : un chiffre flottant « 🔗 » quand ils se déclenchent', () => {
    const c = fight(['kragg'], []);
    c.shadowForm = true;
    c.aegis = 20;
    damagePlayer(c, 5, true);
    expect(c.fx!.some((f) => f.kind === 'buff' && /🔗 Égide : \+3 Insanité/.test(f.label ?? ''))).toBe(true);
  });
});
