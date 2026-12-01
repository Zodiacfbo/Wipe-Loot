import { describe, expect, it } from 'vitest';
import { dotTick, demonOnDeath } from '../src/engine/demoniste';
import { createCombat, endTurn, playCard } from '../src/engine/combat';
import { CARDS } from '../src/engine/cards';
import { markBonus, companionAct } from '../src/engine/chasseur';
import { druidDamageBonus, druidStartTurn } from '../src/engine/druide';
import { placeTotem, setImbue } from '../src/engine/chaman';
import { afterSpend } from '../src/engine/paladin';
import { enterStealth, rogueOnDeath } from '../src/engine/voleur';
import { CLASS_TREES } from '../src/engine/talents';
import type { Encounter } from '../src/engine/enemies';
import type { ItemEffects } from '../src/engine/items';
import type { CardInstance, CombatState } from '../src/engine/types';

const deck = (ids: string[]): CardInstance[] => ids.map((id, i) => ({ uid: 1000 + i, id, upgraded: false }));
function mk(classId: string, gear: ItemEffects, hand: string[] = [], starter = 'frappe'): CombatState {
  const enc: Encounter = { kind: 'combat', name: 'Test', enemies: ['kragg'] };
  const c = createCombat(enc, deck(Array(10).fill(starter)), 70, 70, 7, 1, gear, [], undefined, classId, { shards: 0, pet: 'diablotin' }, 'loup');
  c.hand = hand.map((id, i) => ({ uid: 5000 + i, id, upgraded: false }));
  c.player.energy = 10;
  return c;
}

describe('les talents qui remplacent « Quatrième emplacement »', () => {
  it('il n\'en reste aucun, et chaque ancien talent d\'emplacement a un remplaçant', () => {
    const all = Object.values(CLASS_TREES).flat().flatMap((tree) => tree.tiers.flat());
    expect(all.filter((d) => /quatrieme_emplacement/.test(d.id))).toEqual([]);
    expect(all.filter((d) => (d as { barSlots?: number }).barSlots)).toEqual([]);
  });

  it('Guerrier, Mur de boucliers : chaque Cri donne 3 blocage', () => {
    const c = mk('guerrier', { criBlock: 3 }, ['cri_de_guerre']);
    playCard(c, 0);
    expect(c.player.block).toBe(3);
  });

  it('Mage, Mémoire arcanique : la carte la plus chère reste en main', () => {
    const ids = Object.keys(CARDS).filter((id) => CARDS[id].classId === 'mage' && !CARDS[id].ethereal && !CARDS[id].unplayable);
    const cheap = ids.find((id) => CARDS[id].cost === 0)!;
    const dear = ids.find((id) => CARDS[id].cost >= 2)!;
    const c = mk('mage', { keepCard: 1 }, [cheap, dear]);
    c.player.block = 99;
    endTurn(c);
    expect(c.hand.some((k) => k.id === dear && k.uid === 5001)).toBe(true);
    expect(c.hand.some((k) => k.uid === 5000)).toBe(false);
  });

  it('Démoniste, Tourmenteur : +1 dégât de DoT sur un ennemi maudit ; Chasse du démon : le familier achève, +1 éclat', () => {
    const c = mk('demoniste', { tormentor: 1, demonHunt: 1 });
    const e = c.enemies[0];
    expect(dotTick(c, e, 4)).toBe(4);
    e.curses = ['faiblesse'];
    expect(dotTick(c, e, 4)).toBe(5);
    e.curses = [];
    const shards = c.shards!;
    demonOnDeath(c, e, true);
    expect(c.shards).toBe(shards + 1);
    demonOnDeath(c, e, false);
    expect(c.shards).toBe(shards + 1);
  });

  it('Voleur, Dose mortelle : un ennemi empoisonné qui meurt donne 1 combo ; Voile discret : redevenir Camouflé donne 4 blocage', () => {
    const c = mk('voleur', { lethalDose: 1, quietVeil: 4 });
    const e = c.enemies[0];
    c.combo = 0;
    rogueOnDeath(c, e);
    expect(c.combo).toBe(0);
    e.buffs.poison = 3;
    rogueOnDeath(c, e);
    expect(c.combo).toBe(1);
    c.stealth = false;
    enterStealth(c);
    expect(c.player.block).toBe(4);
    enterStealth(c); // déjà camouflé : rien de plus
    expect(c.player.block).toBe(4);
  });

  it('Paladin, Lumière protectrice : une Dépense te soigne', () => {
    const c = mk('paladin', { guardLight: 2 });
    c.player.hp = 40;
    afterSpend(c);
    expect(c.player.hp).toBeGreaterThan(40);
  });

  it('Chasseur, Morsure vorace : chaque attaque du compagnon soigne 1 PV ; Œil acéré : +2 sur un ennemi Marqué', () => {
    const c = mk('chasseur', { biteHeal: 1, keenEye: 2 });
    c.player.hp = 40;
    companionAct(c);
    expect(c.player.hp).toBe(41);
    const e = c.enemies[0];
    expect(markBonus(c, e)).toBe(0);
    c.mark = { uid: e.uid, value: 3 } as never;
    expect(markBonus(c, e)).toBe(3 + 2);
  });

  it('Druide : Nuit étoilée (Sorts +2 en Astrale), Peau de fauve (+2 blocage en Ours), Sève persistante (soins sur la durée +1 tour)', () => {
    const c = mk('druide', { starNight: 2, wildHide: 2, sapTurns: 1 }, ['renouveau']);
    c.playing = { id: 'colere', type: 'Sort' } as never;
    c.form = 'astrale';
    const plain = mk('druide', {});
    plain.playing = { id: 'colere', type: 'Sort' } as never;
    plain.form = 'astrale';
    expect(druidDamageBonus(c) - druidDamageBonus(plain)).toBe(2);
    c.playing = undefined;
    c.form = 'ours';
    druidStartTurn(c);
    expect(c.player.block).toBe(2);
    c.form = undefined;
    playCard(c, 0);
    expect(c.renew?.turns).toBe(4);
  });

  it('Chaman : Totem ardent (3 dégâts), Cercle de guérison (3 PV), Lame imprégnée (3 blocage)', () => {
    const c = mk('chaman', { fireTotemHit: 3, waterTotemHeal: 3, imbueBlock: 3 });
    const e = c.enemies[0];
    const hp = e.hp;
    placeTotem(c, 'braise', 3);
    expect(e.hp).toBe(hp - 3);
    c.player.hp = 40;
    placeTotem(c, 'guerisseur', 2);
    expect(c.player.hp).toBe(43);
    setImbue(c, 'flammes', 2, false);
    expect(c.player.block).toBe(3);
  });
});
