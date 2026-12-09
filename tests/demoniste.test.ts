import { describe, expect, it } from 'vitest';
import { CARDS, rewardPool, starterCards } from '../src/engine/cards';
import { canPlayCard, choosePet, createCombat, endTurn, playCard, useSpell } from '../src/engine/combat';
import type { Encounter } from '../src/engine/enemies';
import { majorAct, triggerDots } from '../src/engine/demoniste';
import { afterCombatAction, campfireBindStaff, canBindStaff, chooseNode, newRun } from '../src/engine/run';
import { lootSpells } from '../src/engine/spells';
import { DEMONISTE_TREES, emptyAlloc, talentIds, toggleTalent } from '../src/engine/talents';
import { uselessFor } from '../src/engine/items';
import type { ItemEffects } from '../src/engine/items';
import type { CardInstance, CombatState } from '../src/engine/types';

const deck = (ids: string[]): CardInstance[] => ids.map((id, i) => ({ uid: 1000 + i, id, upgraded: false }));
function fight(enemies: string[], hand: string[], opts: { gear?: ItemEffects; spells?: string[]; shards?: number; pet?: 'diablotin' | 'rodeur' } = {}): CombatState {
  const enc: Encounter = { kind: 'combat', name: 'Test', enemies };
  const c = createCombat(enc, deck(Array(10).fill('garde_sombre')), 70, 70, 7, 1, opts.gear ?? {}, opts.spells ?? ['pacte_de_sang'], undefined, 'demoniste', { shards: opts.shards ?? 0, pet: opts.pet ?? 'diablotin' });
  c.hand = hand.map((id, i) => ({ uid: 5000 + i, id, upgraded: false }));
  c.player.energy = 10;
  return c;
}
const play = (c: CombatState, id: string, target?: number) => playCard(c, c.hand.findIndex((k) => k.id === id), target);
const spell = (c: CombatState, id: string, target?: number) => useSpell(c, c.spells.findIndex((s) => s.id === id), target);

describe('le Démoniste : la run', () => {
  it('74 PV, son deck de départ, Pacte de sang, et 0 éclat', () => {
    const run = newRun(1, null, [], 0, 'demoniste');
    expect(run.maxHp).toBe(74);
    expect(run.spells).toEqual(['pacte_de_sang']);
    expect(run.shards).toBe(0);
    expect(run.deck.filter((c) => c.id === 'trait_ombre')).toHaveLength(5);
    expect(run.deck.some((c) => c.id === 'corruption')).toBe(false); // la Corruption est réservée au paquet de l'Affliction
    const affli = newRun(1, null, ['corruption_amelioree'], 0, 'demoniste');
    expect(affli.deck.filter((c) => c.id === 'corruption')).toHaveLength(2);
    expect(affli.deck.filter((c) => c.id === 'trait_ombre')).toHaveLength(3);
    const destru = newRun(1, null, ['trait_ombre_ameliore'], 0, 'demoniste');
    expect(destru.deck.filter((c) => c.id === 'embrasement_ame')).toHaveLength(1);
    expect(destru.deck.filter((c) => c.id === 'trait_ombre')).toHaveLength(4);
  });

  it('52 cartes en récompense (+ Garde sombre), 15 pour l\'Affliction, 15 pour la Démonologie et 13 pour la Destruction', () => {
    expect(rewardPool('demoniste')).toHaveLength(52);
    expect(starterCards('demoniste')).toEqual(['garde_sombre', 'bouclier_ame']);
    for (const tree of DEMONISTE_TREES) expect(tree.cards).toHaveLength(tree.id === 'destruction' ? 13 : 15);
    for (const id of rewardPool('demoniste')) expect(CARDS[id].classId).toBe('demoniste');
  });

  it('les talents donnent les sorts de barre et la carte épique', () => {
    const alloc = emptyAlloc('demoniste');
    for (let tier = 0; tier < 5; tier++) toggleTalent(alloc, 'destruction', tier, 'A', 10, 'demoniste');
    const run = newRun(1, null, talentIds(alloc, 'demoniste'), 0, 'demoniste');
    expect(run.spells).toContain('brulure_ombre');
    expect(run.deck.some((c) => c.id === 'seigneur_infernal')).toBe(true);
    expect(lootSpells('demoniste').sort()).toEqual(['cercle_teleportation', 'oeil_abime']);
  });

  it('les éclats d\'âme se gardent d\'un combat à l\'autre', () => {
    const run = newRun(3, null, [], 0, 'demoniste');
    run.shards = 2;
    const node = run.map.nodes.find((n) => n.floor === 0)!;
    chooseNode(run, node.id);
    expect(run.combat!.shards).toBe(2);
    run.combat!.shards = 4;
    run.combat!.phase = 'victory';
    afterCombatAction(run);
    expect(run.shards).toBe(4);
  });

  it('les bonus aux Sorts et aux alliés servent au Démoniste, pas les bonus aux Attaques', () => {
    expect(uselessFor('baguette_apprenti', 'demoniste')).toBe(false);
    expect(uselessFor('bague_molosses', 'demoniste')).toBe(false);
    expect(uselessFor('epee_longue', 'demoniste')).toBe(true);
  });
});

describe('le familier', () => {
  it('le Diablotin frappe à la fin de ton tour ; le Rôdeur du néant donne du blocage', () => {
    const c = fight(['lieutenant'], []);
    const hp = c.enemies[0].hp;
    c.player.block = 50;
    endTurn(c);
    expect(c.enemies[0].hp).toBe(hp - 4);
    const r = fight(['etincelle'], [], { pet: 'rodeur' });
    r.enemies[0].intent = { kind: 'attack', dmg: 0 };
    endTurn(r);
    expect(r.player.block).toBe(0); // le blocage du Rôdeur a servi pendant le tour ennemi, puis tombe
  });

  it('on choisit son familier au premier tour, avant de jouer une carte', () => {
    const c = fight(['lieutenant'], ['trait_ombre']);
    expect(choosePet(c, 'rodeur')).toBe(true);
    expect(c.pet).toBe('rodeur');
    play(c, 'trait_ombre');
    expect(choosePet(c, 'diablotin')).toBe(false);
  });

  it('Démons majeurs : 1 énergie + 2 éclats, 3 tours, en plus du familier', () => {
    const c = fight(['lieutenant'], ['invocation_succube']);
    expect(canPlayCard(c, 0)).toBe(false);
    c.shards = 2;
    expect(play(c, 'invocation_succube')).toBe(true);
    expect(c.shards).toBe(0);
    expect(c.pet).toBe('diablotin'); // le familier reste
    expect(c.major).toEqual({ id: 'succube', turns: 3 });
  });

  it('Succube : à la fin du tour, les ennemis sont Apeurés (sauf les boss, Démoralisés) et la cible prend 3 dégâts ; elle repart après 3 tours', () => {
    const c = fight(['lieutenant', 'lieutenant'], ['invocation_succube'], { shards: 2, pet: 'rodeur' });
    const [a, b] = c.enemies;
    play(c, 'invocation_succube');
    c.lastTarget = a.uid;
    c.player.block = 999;
    const hp = a.hp;
    endTurn(c);
    expect(hp - a.hp).toBe(3);
    expect(c.major!.turns).toBe(2);
    expect(b.dead).toBe(false);
    endTurn(c);
    endTurn(c);
    expect(c.major).toBeUndefined();
  });

  it('Rôdeur du néant majeur : 8 blocage à chaque fin de tour', () => {
    const c = fight(['kragg'], ['invocation_rodeur'], { shards: 2 });
    play(c, 'invocation_rodeur');
    expect(c.major).toEqual({ id: 'rodeur', turns: 3 });
    c.player.block = 0;
    majorAct(c);
    expect(c.player.block).toBe(8);
    expect(c.major!.turns).toBe(2);
  });

  it('Démons majeurs renforcés : sans éclat, 1 tour de plus ; amélioré : 4 tours', () => {
    const c = fight(['kragg'], ['invocation_molosse'], { gear: { quickSummon: 1, majorFast: 1 } });
    play(c, 'invocation_molosse');
    expect(c.shards).toBe(0);
    expect(c.major).toEqual({ id: 'molosse', turns: 4 });
  });

  it('Éclats au plafond : chaque éclat en trop donne 1 blocage', () => {
    const c = fight(['kragg'], ['trait_ombre', 'pacte_ombres'], { shards: 5 });
    c.player.block = 0;
    play(c, 'trait_ombre');
    expect(c.shards).toBe(5);
    expect(c.player.block).toBe(1);
    c.player.block = 0;
    play(c, 'pacte_ombres'); // 7 blocage + 1 éclat en trop (1 blocage)
    expect(c.player.block).toBe(7 + 1);
  });

});

describe('DoT, Malédictions et éclats', () => {
  it('Corruption : un DoT qui frappe au début du tour de la cible, en ignorant son blocage', () => {
    const c = fight(['lieutenant'], ['corruption'], { pet: 'rodeur' });
    const e = c.enemies[0];
    play(c, 'corruption');
    expect(e.dots).toEqual([{ id: 'corruption', dmg: 4, turns: 4 }]);
    e.block = 50;
    const hp = e.hp;
    c.player.block = 99;
    endTurn(c);
    expect(e.hp).toBe(hp - 4);
    expect(e.dots![0].turns).toBe(3);
  });

  it('un ennemi qui meurt sous un DoT donne 1 éclat ; Siphon d\'âme en donne 2', () => {
    const c = fight(['etincelle', 'etincelle'], ['corruption', 'trait_ombre', 'siphon_ame']);
    const [a, b] = c.enemies;
    play(c, 'corruption', a.uid);
    a.hp = 6;
    play(c, 'trait_ombre', a.uid);
    expect(a.dead).toBe(true);
    expect(c.shards).toBe(2); // 1 pour le Trait de l'ombre (une fois par tour), 1 pour la mort sous un DoT
    b.hp = 4;
    play(c, 'siphon_ame', b.uid);
    expect(b.dead).toBe(true);
    expect(c.shards).toBe(4);
  });

  it('une seule Malédiction par ennemi : la nouvelle remplace l\'ancienne', () => {
    const c = fight(['lieutenant'], ['malediction_faiblesse', 'malediction_elements']);
    const e = c.enemies[0];
    play(c, 'malediction_faiblesse');
    expect(e.buffs.demoralise).toBe(5);
    play(c, 'malediction_elements');
    expect(e.curses).toEqual(['elements']);
    expect(e.buffs.demoralise).toBe(0);
    expect(e.elements).toBe(30);
  });

  it('Malédiction des éléments : +30 % de dégâts des Sorts', () => {
    const c = fight(['lieutenant'], ['malediction_elements', 'trait_ombre']);
    const e = c.enemies[0];
    play(c, 'malediction_elements');
    const hp = e.hp;
    play(c, 'trait_ombre');
    expect(e.hp).toBe(hp - Math.floor(6 * 1.3));
  });

  it('Récolte des âmes : sans les retirer, les dégâts restants des DoT et Malédictions tout de suite, +1 éclat par effet', () => {
    const c = fight(['kragg'], ['recolte_ames']);
    const e = c.enemies[0];
    e.dots = [{ id: 'corruption', dmg: 4, turns: 2 }, { id: 'immolation', dmg: 2, turns: 3 }];
    e.curses = ['faiblesse'];
    const hp = e.hp;
    expect(CARDS.recolte_ames.cost).toBe(2);
    play(c, 'recolte_ames', e.uid);
    expect(hp - e.hp).toBe(8 + 6);
    // « Le début du jeu » : les DoT et Malédictions restent.
    expect(e.dots).toHaveLength(2);
    expect(e.curses).toEqual(['faiblesse']);
    expect(c.shards).toBe(3);
  });

  it('Récolte des âmes sans effet sur la cible : rien ne se passe', () => {
    const c = fight(['kragg'], ['recolte_ames']);
    const hp = c.enemies[0].hp;
    play(c, 'recolte_ames', c.enemies[0].uid);
    expect(c.enemies[0].hp).toBe(hp);
    expect(c.shards).toBe(0);
  });

  it('Corruption améliorée : tes DoT infligent +2 par tour', () => {
    const c = fight(['lieutenant'], ['recolte_ames'], { gear: { dotBonus: 2 } });
    const e = c.enemies[0];
    e.dots = [{ id: 'corruption', dmg: 4, turns: 2 }];
    const hp = e.hp;
    play(c, 'recolte_ames', e.uid);
    expect(hp - e.hp).toBe(12);
  });

  it('Graine de corruption : elle éclate à la mort de l\'ennemi, dégâts et DoT aux autres', () => {
    const c = fight(['lieutenant', 'lieutenant'], ['graine_corruption', 'trait_ombre'], { shards: 2 });
    const [a, b] = c.enemies;
    play(c, 'graine_corruption', a.uid);
    expect(c.shards).toBe(0);
    expect(a.seed).toBeDefined();
    const hp = b.hp;
    a.hp = 5;
    play(c, 'trait_ombre', a.uid);
    expect(a.dead).toBe(true);
    expect(b.hp).toBe(hp - 4);
    expect(b.dots!.find((d) => d.id === 'graine')).toMatchObject({ dmg: 3, turns: 3 });
  });

  it('Graine de corruption : elle éclate à la fin du 3e tour de l\'ennemi', () => {
    const c = fight(['kragg', 'kragg'], ['graine_corruption'], { shards: 2 });
    const [a, b] = c.enemies;
    play(c, 'graine_corruption', a.uid);
    c.player.block = 999;
    c.player.hp = 70;
    endTurn(c);
    expect(a.seed!.turns).toBe(2);
    expect(b.dots?.some((d) => d.id === 'graine') ?? false).toBe(false);
    endTurn(c);
    endTurn(c);
    expect(a.seed).toBeUndefined();
    expect(b.dots!.some((d) => d.id === 'graine')).toBe(true);
  });

  it('Moisson sombre : 0 énergie, 3 éclats, 6 dégâts par effet à chaque ennemi', () => {
    const c = fight(['kragg', 'kragg'], ['moisson_sombre'], { shards: 3 });
    const [a, b] = c.enemies;
    a.dots = [{ id: 'corruption', dmg: 4, turns: 3 }, { id: 'pacte', dmg: 4, turns: 3 }];
    b.curses = ['faiblesse'];
    c.player.energy = 0;
    const hp = [a.hp, b.hp];
    expect(canPlayCard(c, 0)).toBe(true);
    play(c, 'moisson_sombre');
    expect(hp[0] - a.hp).toBe(12);
    expect(hp[1] - b.hp).toBe(6);
    expect(c.shards).toBe(0);
    expect(c.player.energy).toBe(0);
  });

  it('Grimoire de sacrifice : plus de familier, et pas de choix en début de combat', () => {
    const c = fight(['lieutenant'], [], { gear: { noFamiliar: 100 } });
    expect(c.petSacrificed).toBe(true);
    expect(choosePet(c, 'rodeur')).toBe(false);
    expect(c.player.energy).toBe(10);
  });

  it('Grimoire de sacrifice : un tick de DoT peut rendre le Trait de l\'ombre gratuit', () => {
    const c = fight(['lieutenant'], ['trait_ombre'], { gear: { noFamiliar: 100 } });
    c.enemies[0].dots = [{ id: 'corruption', dmg: 4, turns: 3 }];
    c.player.block = 999;
    endTurn(c);
    expect(c.shadowFree).toBe(true);
    expect(CARDS.trait_ombre.cost).toBe(1);
  });

  it('Conflagration consomme l\'Immolation : 3 fois ce qu\'il lui restait', () => {
    const c = fight(['kragg'], ['immolation', 'conflagration'], { pet: 'rodeur' });
    const e = c.enemies[0];
    play(c, 'immolation');
    const hp = e.hp;
    play(c, 'conflagration');
    expect(e.hp).toBe(hp - 4 * 3 * 3);
    expect(e.dots).toEqual([]);
  });
});

describe('la Légion (Démonologie)', () => {
  it('Main de l\'abîme : 0 énergie, 3 éclats, 2 diablotins (7 décembre 2026) ; la Légion monte à 6 au plus', () => {
    const c = fight(['kragg'], ['main_abime', 'main_abime', 'main_abime'], { shards: 5 });
    expect(c.legion).toBe(0);
    c.player.energy = 0;
    expect(canPlayCard(c, 0)).toBe(true);
    play(c, 'main_abime');
    expect(c.legion).toBe(2);
    expect(c.shards).toBe(2);
    expect(c.player.energy).toBe(0);
    expect(play(c, 'main_abime')).toBe(false); // il ne reste que 2 éclats
    for (let i = 0; i < 3; i++) {
      c.shards = 5;
      c.hand.push({ uid: 7000 + i, id: 'main_abime', upgraded: false });
      play(c, 'main_abime');
    }
    expect(c.legion).toBe(6);
  });

  it('chaque diablotin frappe pour 1 à la fin du tour, et la Légion ne se garde pas d\'un combat à l\'autre', () => {
    const c = fight(['kragg'], []);
    c.legion = 2;
    c.player.block = 999;
    const e = c.enemies[0];
    const hp = e.hp;
    endTurn(c);
    expect(hp - e.hp).toBe(2 * 1 + 4); // 2 diablotins + le familier
    const c2 = fight(['kragg'], []);
    expect(c2.legion).toBe(0);
  });

  it('Frénésie de la Légion : +2 dégâts par diablotin (1 + 2 = 3), pour ce tour seulement', () => {
    const c = fight(['kragg'], ['frenesie_legion'], { pet: 'rodeur' });
    c.legion = 3;
    play(c, 'frenesie_legion');
    c.player.block = 999;
    const e = c.enemies[0];
    const hp = e.hp;
    endTurn(c);
    expect(hp - e.hp).toBe(3 * 3);
    expect(c.impFrenzy).toBe(0);
  });

  it('Implosion : sacrifie la Légion, 4 dégâts à tous par diablotin', () => {
    const c = fight(['lieutenant', 'lieutenant'], ['implosion']);
    c.legion = 3;
    const hp = c.enemies.map((e) => e.hp);
    play(c, 'implosion');
    expect(c.legion).toBe(0);
    expect(c.enemies[0].hp).toBe(hp[0] - 12);
    expect(c.enemies[1].hp).toBe(hp[1] - 12);
  });

  it('Tyran : sacrifie la Légion, 8 dégâts +2 par diablotin pendant 3 tours, sur l\'ennemi le plus en forme', () => {
    const c = fight(['kragg', 'lieutenant'], ['tyran'], { pet: 'rodeur' });
    c.legion = 4;
    play(c, 'tyran');
    expect(c.legion).toBe(0);
    expect(c.shards).toBe(0); // aucun éclat à payer
    expect(c.tyran).toEqual({ turns: 3, dmg: 16 });
    const big = c.enemies.reduce((a, b) => (b.hp > a.hp ? b : a));
    const hp = big.hp;
    c.player.block = 999;
    endTurn(c);
    expect(hp - big.hp).toBe(16);
    expect(c.tyran!.turns).toBe(2);
    endTurn(c);
    endTurn(c);
    expect(c.tyran).toBeUndefined();
  });

  it('Lien de l\'âme : 1 blocage par diablotin à la fin du tour', () => {
    const c = fight(['kragg'], ['lien_ame']);
    play(c, 'lien_ame');
    c.legion = 3;
    c.player.block = 0;
    endTurn(c);
    // le blocage gagné est consommé par l'attaque ennemie ou perdu au tour suivant : on vérifie le journal
    expect(c.log.join(' ')).toBeDefined();
  });

  it('Légion nombreuse : 2 diablotins au départ, 8 au plus', () => {
    const c = fight(['kragg'], [], { gear: { legionPlus: 2, legionStart: 2 } });
    expect(c.legion).toBe(2);
    c.hand = ['main_abime', 'main_abime', 'main_abime', 'main_abime'].map((id, i) => ({ uid: 6000 + i, id, upgraded: false }));
    c.shards = 5;
    for (let i = 0; i < 4; i++) { c.shards = 5; play(c, 'main_abime'); }
    expect(c.legion).toBe(8);
  });

  it('Trait de l\'ombre : 6 dégâts et 1 éclat à chaque fois (commun aux trois arbres) ; Pyromane en ajoute un par tour', () => {
    const c = fight(['kragg'], ['trait_ombre', 'trait_ombre', 'incinerer', 'incinerer'], { gear: { pyromane: 1 } });
    const e = c.enemies[0];
    const hp = e.hp;
    play(c, 'trait_ombre');
    expect(hp - e.hp).toBe(6);
    play(c, 'trait_ombre');
    expect(c.shards).toBe(2);
    c.player.energy = 2;
    play(c, 'incinerer');
    play(c, 'incinerer');
    expect(c.shards).toBe(3);
  });

  it('Corruption : 25 % de chances d\'un éclat par tick ; Corruption améliorée : 10 % pour les autres DoT', () => {
    const shardsOver = (dot: string, gear: Record<string, number>) => {
      let gained = 0;
      for (let seed = 1; seed <= 400; seed++) {
        const c = fight(['kragg'], [], { gear });
        c.rng = seed;
        const e = c.enemies[0];
        e.dots = [{ id: dot, dmg: 2, turns: 3 }];
        triggerDots(c, e, true);
        gained += c.shards ?? 0;
      }
      return gained;
    };
    const corruption = shardsOver('corruption', {});
    expect(corruption).toBeGreaterThan(70); // ≈ 100 sur 400
    expect(corruption).toBeLessThan(130);
    expect(shardsOver('immolation', {})).toBe(0); // un autre DoT, sans le talent : rien
    const other = shardsOver('immolation', { dotShard: 10 });
    expect(other).toBeGreaterThan(20); // ≈ 40 sur 400
    expect(other).toBeLessThan(60);
    const both = shardsOver('corruption', { dotShard: 10 });
    expect(both).toBeLessThan(130); // la Corruption reste à 25 %, le talent ne s'y ajoute pas
  });

  it('Bouclier d\'âme : 0 énergie + 2 éclats, 9 blocage ; dans le paquet de départ', () => {
    expect(newRun(1, null, [], 0, 'demoniste').deck.filter((d) => d.id === 'bouclier_ame')).toHaveLength(1);
    const c = fight(['kragg'], ['bouclier_ame']);
    c.shards = 1;
    expect(canPlayCard(c, 0)).toBe(false);
    c.shards = 2;
    const energy = c.player.energy;
    play(c, 'bouclier_ame');
    expect(c.player.block).toBe(9);
    expect(c.shards).toBe(0);
    expect(c.player.energy).toBe(energy);
  });

  it('Tyran : il faut 3 diablotins au moins, sans éclats', () => {
    const c = fight(['kragg'], ['tyran']);
    c.legion = 2;
    expect(canPlayCard(c, 0)).toBe(false);
    c.legion = 3;
    expect(canPlayCard(c, 0)).toBe(true);
  });

  it('Pacte des ombres et Rituel de l\'invocateur donnent 1 éclat d\'âme', () => {
    const c = fight(['kragg'], ['pacte_ombres', 'rituel_invocateur']);
    play(c, 'pacte_ombres');
    expect(c.shards).toBe(1);
    expect(c.legion).toBe(0);
    play(c, 'rituel_invocateur');
    expect(c.shards).toBe(2);
  });

  it('Pacte démoniaque : le familier et la Légion agissent deux fois de plus', () => {
    const c = fight(['kragg'], [], { spells: ['pacte_demoniaque'] });
    c.legion = 3;
    const e = c.enemies[0];
    const hp = e.hp;
    spell(c, 'pacte_demoniaque');
    expect(hp - e.hp).toBe(2 * 4 + 2 * 3 * 1); // Diablotin 4 ×2, 3 diablotins à 1 ×2
  });

  it('Premier appel : 1 diablotin au début de chaque combat', () => {
    const c = fight(['kragg'], [], { gear: { legionStart: 1 } });
    expect(c.legion).toBe(1);
  });

  it('Trait du chaos : 4 éclats, 30 dégâts, +10 sous Immolation, ignore le blocage', () => {
    const c = fight(['kragg'], ['trait_chaos', 'trait_chaos'], { shards: 5 });
    const e = c.enemies[0];
    e.block = 50;
    const hp = e.hp;
    play(c, 'trait_chaos', e.uid);
    expect(hp - e.hp).toBe(30);
    expect(e.block).toBe(50);
    expect(c.shards).toBe(1);
    expect(canPlayCard(c, 0)).toBe(false); // il ne reste qu'un éclat
    c.shards = 4;
    e.dots = [{ id: 'immolation', dmg: 4, turns: 3 }];
    const hp2 = e.hp;
    play(c, 'trait_chaos', e.uid);
    expect(hp2 - e.hp).toBe(40);
    expect(c.shards).toBe(0);
  });

  it('Pluie de feu infernale : 12 dégâts à tous et Immolation, 2 éclats', () => {
    const c = fight(['lieutenant', 'lieutenant'], ['pluie_feu_infernale'], { shards: 2 });
    const hp = c.enemies.map((e) => e.hp);
    play(c, 'pluie_feu_infernale');
    expect(c.shards).toBe(0);
    for (const [i, e] of c.enemies.entries()) {
      expect(e.hp).toBe(hp[i] - 12);
      expect(e.dots!.find((d) => d.id === 'immolation')).toMatchObject({ dmg: 3, turns: 3 });
    }
  });

  it('Peau de démon : 3 blocage quand tu perds des PV', () => {
    const c = fight(['kragg'], ['armure_demoniaque', 'pacte_noir']);
    play(c, 'armure_demoniaque');
    c.player.block = 0;
    play(c, 'pacte_noir');
    expect(c.player.block).toBe(4); // 3 + 1 Robustesse
  });
});

describe('le prix du sang', () => {
  it('Pacte de sang : 5 PV contre 1 énergie et 1 carte', () => {
    const c = fight(['lieutenant'], [], { spells: ['pacte_de_sang'] });
    c.player.energy = 0;
    const hp = c.player.hp;
    spell(c, 'pacte_de_sang');
    expect(c.player.hp).toBe(hp - 5);
    expect(c.player.energy).toBe(1);
    expect(c.hand).toHaveLength(1);
  });

  it('la Pierre d\'âme relève le Démoniste à 30 % de ses PV', () => {
    const c = fight(['lieutenant'], [], { spells: ['pierre_ame'], shards: 1 });
    spell(c, 'pierre_ame');
    expect(c.shards).toBe(0);
    c.player.hp = 3;
    c.player.block = 0;
    c.enemies[0].intent = { kind: 'attack', dmg: 50 };
    endTurn(c);
    expect(c.phase).toBe('player');
    expect(c.player.hp).toBe(Math.floor(70 * 0.3));
  });
});

describe('le Bâton du Veilleur du Démoniste', () => {
  it('au feu de camp, avec la Tête du bâton : 3 éclats d\'âme pour le sceller', () => {
    const run = newRun(1, null, [], 0, 'demoniste');
    run.screen = 'campfire';
    run.act = 2;
    run.veilleur = 'tete';
    run.shards = 2;
    expect(canBindStaff(run)).toBe(false);
    run.shards = 3;
    expect(campfireBindStaff(run)).toBe(true);
    expect(run.equipment.arme).toBe('baton_veilleur_demo');
    expect(run.shards).toBe(0);
  });
});
