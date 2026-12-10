import { describe, expect, it } from 'vitest';
import { CARDS, energyCost } from '../src/engine/cards';
import { createCombat, endTurn, playCard, useSpell } from '../src/engine/combat';
import type { Encounter } from '../src/engine/enemies';
import type { ItemEffects } from '../src/engine/items';
import type { CardInstance, CombatState } from '../src/engine/types';

// « Le début du jeu » (9 décembre 2026), étape 2 : épiques Innées, talents pièges, sorts en double.
const deck = (ids: string[]): CardInstance[] => ids.map((id, i) => ({ uid: 1000 + i, id, upgraded: false }));
function fight(cls: string, cards: string[], gear: ItemEffects = {}, spells: string[] = [], foe = 'kragg'): CombatState {
  const enc: Encounter = { kind: 'combat', name: 'Test', enemies: [foe] };
  const c = createCombat(enc, deck(cards), 80, 80, 3, 1, gear, spells, undefined, cls, cls === 'demoniste' ? { shards: 0, pet: 'diablotin' } : undefined);
  c.player.energy = 10;
  return c;
}

describe('« Le début du jeu » : les cartes épiques', () => {
  it('une épique de talent est Innée : en main au premier tour', () => {
    const filler = Array(20).fill('trait_de_magie');
    const c = fight('mage', [...filler, 'pyrolance']);
    expect(c.hand.some((k) => k.id === 'pyrolance')).toBe(true);
    expect(CARDS.pyrolance.text(false)).toContain('Inné.');
  });

  it('Seigneur infernal : 3 tours, puis il repart', () => {
    const c = fight('demoniste', Array(10).fill('garde_sombre'));
    c.shards = 5;
    c.hand.push({ uid: 9000, id: 'seigneur_infernal', upgraded: false });
    playCard(c, c.hand.findIndex((k) => k.id === 'seigneur_infernal'));
    expect(c.infernal).toBe(12);
    for (let i = 0; i < 3; i++) { c.enemies[0].hp = 999; endTurn(c); }
    expect(c.infernal).toBeUndefined();
  });
});

describe('« Le début du jeu » : talents pièges et sorts en double', () => {
  it('Esprit clair : Barrage arcanique coûte 0 ; Malédictions durables : la 1re Malédiction coûte 0', () => {
    const m = fight('mage', ['trait_de_magie'], { barrageFree: 1 });
    expect(energyCost(m, 'barrage_arcanique', false)).toBe(0);
    const d = fight('demoniste', ['garde_sombre'], { firstCurseFree: 1 });
    d.hand.push({ uid: 9001, id: 'malediction_faiblesse', upgraded: false }, { uid: 9002, id: 'malediction_faiblesse', upgraded: false });
    expect(energyCost(d, 'malediction_faiblesse', false)).toBe(0);
    playCard(d, d.hand.findIndex((k) => k.id === 'malediction_faiblesse'), d.enemies[0].uid);
    expect(energyCost(d, 'malediction_faiblesse', false)).toBe(1);
  });

  it('Méditation : une carte de plus au 2e tour', () => {
    const cards = Array(30).fill('trait_de_magie');
    const a = fight('mage', cards);
    const b = fight('mage', cards, { secondTurnDraw: 1 });
    for (const c of [a, b]) { c.enemies[0].hp = 999; endTurn(c); }
    expect(b.hand.length).toBe(a.hand.length + 1);
  });

  it('Coup de pied et Marteau du jugement en double : +6 dégâts, Contrôle 2 tours', () => {
    const v = fight('voleur', ['attaque_sinistre'], { kickBonus: 6 }, ['coup_de_pied']);
    const hp = v.enemies[0].hp;
    useSpell(v, 0, v.enemies[0].uid);
    expect(hp - v.enemies[0].hp).toBe(9);
    const p = fight('paladin', ['frappe_croise'], { hammerStun: 1 }, ['marteau_jugement'], 'lieutenant');
    useSpell(p, 0, p.enemies[0].uid);
    expect(p.enemies[0].stun).toBe(2);
  });
});

describe('« Le début du jeu » : le Prêtre', () => {
  it('A : au plafond, 2 points d\'Égide en trop font 1 dégât ; le point seul est gardé', async () => {
    const { gainAegis } = await import('../src/engine/pretre');
    const c = fight('pretre', Array(10).fill('chatiment'));
    c.aegis = 28;
    const hp = c.enemies[0].hp;
    gainAegis(c, 7, false); // 5 en trop : 2 dégâts, 1 point gardé
    expect(c.aegis).toBe(30);
    expect(hp - c.enemies[0].hp).toBe(2);
    gainAegis(c, 1, false); // 1 + 1 : 1 dégât
    expect(hp - c.enemies[0].hp).toBe(3);
  });

  it('Jugement de la foi : 10 Égide pour 15 dégâts ; impossible sous 10', async () => {
    const { canUseSpell } = await import('../src/engine/combat');
    const c = fight('pretre', Array(10).fill('chatiment'), {}, ['jugement_foi']);
    c.aegis = 6;
    expect(canUseSpell(c, 0)).toBe(false);
    c.aegis = 14;
    const hp = c.enemies[0].hp;
    useSpell(c, 0, c.enemies[0].uid);
    expect(c.aegis).toBe(4);
    expect(hp - c.enemies[0].hp).toBe(15);
  });

  it('Éclat de foi : le vrai chiffre et la lueur à 20 Égide', async () => {
    const { sacrificeText } = await import('../src/engine/sacrifice');
    const { cardReady } = await import('../src/engine/hints');
    const c = fight('pretre', Array(10).fill('chatiment'));
    c.hand = [{ uid: 1, id: 'eclat_foi', upgraded: false }];
    c.aegis = 24;
    expect(sacrificeText(c, false)).toBe('Sacrifice : 12 Égide. Inflige 12 dégâts.');
    expect(cardReady(c, 0)).toBe(true);
    c.aegis = 12;
    expect(cardReady(c, 0)).toBe(false);
  });
});

describe('ordre de chargement', () => {
  it('l\'interface ne charge pas un fichier de cartes de classe avant le registre (sinon des cartes manquent dans le jeu)', async () => {
    const src = (await import('../src/ui.ts?raw')).default;
    expect(src.match(/from '\.\/engine\/cards_[a-z]+'/g) ?? []).toEqual([]);
  });
});
