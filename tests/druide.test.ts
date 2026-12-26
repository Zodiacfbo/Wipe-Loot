import { describe, expect, it, vi } from 'vitest';
import { loadProfile, migrate } from '../src/engine/save';
import { CARDS, energyCost, rewardPool, starterCards } from '../src/engine/cards';
import { changeForm, createCombat, endTurn, playCard, useSpell } from '../src/engine/combat';
import type { Encounter } from '../src/engine/enemies';
import { campfireBindStaffDruid, canBindStaff, newRun } from '../src/engine/run';
import { lootSpells } from '../src/engine/spells';
import { DRUIDE_TREES, emptyAlloc, talentIds, toggleTalent } from '../src/engine/talents';
import type { ItemEffects } from '../src/engine/items';
import type { CardInstance, CombatState } from '../src/engine/types';

const deck = (ids: string[]): CardInstance[] => ids.map((id, i) => ({ uid: 1000 + i, id, upgraded: false }));
function fight(enemies: string[], hand: string[], gear: ItemEffects = {}, spells: string[] = ['seve_vitale']): CombatState {
  const enc: Encounter = { kind: 'combat', name: 'Test', enemies };
  const c = createCombat(enc, deck(Array(10).fill('garde_sylvestre')), 75, 75, 7, 1, gear, spells, undefined, 'druide');
  c.hand = hand.map((id, i) => ({ uid: 5000 + i, id, upgraded: false }));
  c.player.energy = 10;
  for (const e of c.enemies) e.hp = e.maxHp = 200;
  return c;
}
const play = (c: CombatState, id: string, target?: number) => playCard(c, c.hand.findIndex((k) => k.id === id), target);
const spell = (c: CombatState, id: string, target?: number) => useSpell(c, c.spells.findIndex((s) => s.id === id), target);
const lost = (c: CombatState, i = 0) => 200 - c.enemies[i].hp;

describe('le Druide : la run', () => {
  it('75 PV, son deck de départ et Sève vitale', () => {
    const run = newRun(1, null, [], 0, 'druide');
    expect(run.maxHp).toBe(75);
    expect(run.spells).toEqual(['seve_vitale']);
    expect(run.deck.filter((k) => k.id === 'colere')).toHaveLength(4);
    expect(run.deck.some((k) => k.id === 'coup_de_griffe')).toBe(true);
    expect(run.deck.some((k) => k.id === 'griffure')).toBe(true);
  });

  it('53 cartes en récompense (+ Garde sylvestre)', () => {
    expect(rewardPool('druide')).toHaveLength(53);
    expect(starterCards('druide')).toEqual(['garde_sylvestre']);
    for (const tree of DRUIDE_TREES) for (const id of tree.cards) expect(CARDS[id]?.classId).toBe('druide');
  });

  it('les talents donnent les sorts de barre et la carte épique', () => {
    const alloc = emptyAlloc('druide');
    for (let tier = 0; tier < 5; tier++) toggleTalent(alloc, 'farouche', tier, 'A', 10, 'druide');
    const run = newRun(1, null, talentIds(alloc, 'druide'), 0, 'druide');
    expect(run.spells).toContain('regeneration_sauvage');
    expect(run.deck.some((k) => k.id === 'coeur_sauvage')).toBe(true);
    expect(lootSpells('druide').sort()).toEqual(['faveur_lune', 'fureur_meute', 'rugissement_defi']);
  });
});

describe('les formes', () => {
  it('le premier changement de forme est gratuit, les suivants coûtent 1', () => {
    const c = fight(['lieutenant'], []);
    expect(c.form).toBe('normale');
    expect(changeForm(c, 'ours')).toBe(true);
    expect(c.player.energy).toBe(10);
    expect(c.player.robustesse).toBe(3);
    expect(changeForm(c, 'felin')).toBe(true);
    expect(c.player.energy).toBe(9);
    expect(c.player.robustesse).toBe(0);
  });

  it('une carte taguée coûte 1 de plus hors de sa forme', () => {
    const c = fight(['lieutenant'], ['coup_de_griffe']);
    expect(energyCost(c, 'coup_de_griffe', false)).toBe(2);
    changeForm(c, 'ours');
    expect(energyCost(c, 'coup_de_griffe', false)).toBe(1);
  });

  it('l\'Ours gagne de la rage, la perd en quittant la forme (sauf Cœur sauvage)', () => {
    const c = fight(['lieutenant'], ['rage_frenetique', 'coup_de_griffe', 'coeur_sauvage']);
    changeForm(c, 'ours');
    play(c, 'rage_frenetique');
    play(c, 'coup_de_griffe');
    expect(c.bearRage).toBe(5);
    changeForm(c, 'felin');
    expect(c.bearRage).toBe(0);
    const k = fight(['lieutenant'], ['rage_frenetique', 'coeur_sauvage']);
    changeForm(k, 'ours');
    play(k, 'coeur_sauvage');
    play(k, 'rage_frenetique');
    changeForm(k, 'felin');
    expect(k.bearRage).toBe(4);
  });

  it('le Félin : +2 aux Attaques, combo et finisher', () => {
    const c = fight(['lieutenant'], ['griffure', 'laceration', 'morsure_feroce']);
    changeForm(c, 'felin');
    play(c, 'griffure');
    expect(lost(c)).toBe(6);
    play(c, 'laceration');
    expect(c.catCombo).toBe(2);
    const before = lost(c);
    play(c, 'morsure_feroce');
    expect(lost(c) - before).toBe(5 + 12 + 2);
    expect(c.catCombo).toBe(0);
  });

  it('l\'Astrale : +3 aux Sorts', () => {
    const c = fight(['lieutenant'], ['colere']);
    changeForm(c, 'astrale');
    play(c, 'colere');
    expect(lost(c)).toBe(10);
  });

  it('la forme normale renforce les soins', () => {
    const c = fight(['lieutenant'], ['bourgeon']);
    c.player.hp = 40;
    play(c, 'bourgeon');
    expect(c.player.hp).toBe(46);
  });

  it('la Malédiction de lignée ramène en forme normale et bloque les changements', () => {
    const c = fight(['lieutenant'], []);
    changeForm(c, 'ours');
    c.player.debuffs!.lignee = 2;
    expect(changeForm(c, 'felin')).toBe(false);
  });
});

describe('les cartes et les sorts', () => {

  it('Renouveau soigne au début des prochains tours', () => {
    const c = fight(['lieutenant'], ['renouveau']);
    play(c, 'renouveau');
    c.player.hp = 40;
    c.player.block = 100;
    endTurn(c);
    expect(c.player.hp).toBe(46);
  });

  it('Sève vitale : +2 énergie ; Renaissance (passive) relève à 40 %', () => {
    const c = fight(['lieutenant'], [], { rebirth: 1 }, ['seve_vitale']);
    spell(c, 'seve_vitale');
    expect(c.player.energy).toBe(12);
    expect(c.rebirth).toBe(true); // prête dès le début du combat, sans rien lancer
    c.player.hp = 1;
    c.player.block = 0;
    endTurn(c);
    expect(c.phase).toBe('player');
  });

  it('Sylvains : 3 × 3 dégâts à la fin du tour', () => {
    const c = fight(['lieutenant'], ['sylvains']);
    play(c, 'sylvains');
    endTurn(c);
    expect(lost(c)).toBe(9);
  });
});

describe('le Bâton du Veilleur (Druide)', () => {
  it('au feu de camp, le Druide rend un objet à la terre', () => {
    const run = newRun(1, null, [], 0, 'druide');
    run.veilleur = 'tete';
    run.act = 2;
    run.screen = 'campfire';
    expect(canBindStaff(run)).toBe(false);
    run.equipment.amulette = 'amulette_vigueur';
    expect(canBindStaff(run)).toBe(true);
    expect(campfireBindStaffDruid(run, 'amulette')).toBe(true);
    expect(run.equipment.amulette).toBeNull();
    expect(run.equipment.arme).toBe('baton_veilleur_druide');
  });

  it('avec le bâton, le bouton de forme ne coûte rien', () => {
    const c = fight(['lieutenant'], ['griffure'], { freeShiftAll: 1 });
    play(c, 'griffure');
    changeForm(c, 'ours');
    changeForm(c, 'felin');
    expect(c.player.energy).toBe(9);
  });
});

describe('Harmonie', () => {
  it('chaque soin donne la moitié de son montant en blocage, dans toutes les formes', async () => {
    const { createCombat } = await import('../src/engine/combat');
    const { healPlayer } = await import('../src/engine/actions');
    for (const form of ['normale', 'ours', 'felin', 'astrale'] as const) {
      const c = createCombat({ kind: 'combat', name: 'Test', enemies: ['kragg'] }, [], 70, 70, 7, 1, { harmony: 1 }, [], undefined, 'druide');
      c.form = form;
      c.player.hp = 40;
      c.player.block = 0;
      const healed = healPlayer(c, 8);
      expect(healed, form).toBeGreaterThan(0);
      expect(c.player.block, form).toBe(Math.floor(healed / 2));
    }
  });
});

describe('le Balancier (Forme astrale)', () => {
  it('un Sort de l\'autre astre que le dernier est une Bascule : +4 dégâts', () => {
    const c = fight(['lieutenant'], ['colere', 'feu_de_lune', 'colere']);
    changeForm(c, 'astrale');
    play(c, 'colere'); // le premier Sort choisit l'astre : pas de Bascule
    expect(lost(c)).toBe(7 + 3);
    expect(c.astre).toBe('soleil');
    let before = lost(c);
    c.player.hp = 60;
    play(c, 'feu_de_lune'); // ☾ après ☀ : Bascule
    expect(lost(c) - before).toBe(5 + 3 + 4);
    expect(c.player.hp).toBe(62); // la Lune apaise : 2 PV
    expect(c.bascules).toBe(1);
    before = lost(c);
    play(c, 'colere'); // ☀ après ☾ : Bascule (pas de soin vers le Soleil)
    expect(lost(c) - before).toBe(7 + 3 + 4);
    expect(c.player.hp).toBe(62);
    expect(c.bascules).toBe(2);
  });

  it('deux Sorts du même astre : pas de Bascule ; hors Astrale : pas de Bascule', () => {
    const c = fight(['lieutenant'], ['colere', 'colere', 'feu_de_lune']);
    changeForm(c, 'astrale');
    play(c, 'colere');
    const before = lost(c);
    play(c, 'colere');
    expect(lost(c) - before).toBe(10);
    changeForm(c, 'normale');
    const b2 = lost(c);
    play(c, 'feu_de_lune');
    expect(lost(c) - b2).toBe(5);
    expect(c.bascules ?? 0).toBe(0);
    expect(c.astre).toBe('lune'); // le Balancier suit quand même
  });

  it('3 Bascules font une Éclipse : +1 énergie, 1 carte, une fois par tour', () => {
    const c = fight(['lieutenant'], ['colere', 'eclat_lunaire', 'colere', 'eclat_lunaire', 'colere', 'eclat_lunaire', 'colere']);
    changeForm(c, 'astrale');
    play(c, 'colere');
    play(c, 'eclat_lunaire');
    play(c, 'colere');
    const energy = c.player.energy, hand = c.hand.length;
    play(c, 'eclat_lunaire'); // 3ᵉ Bascule : Éclipse
    expect(c.player.energy).toBe(energy - 0 + 1);
    expect(c.hand.length).toBe(hand - 1 + 1);
    expect(c.bascules).toBe(0);
    play(c, 'colere'); play(c, 'eclat_lunaire');
    const e2 = c.player.energy;
    play(c, 'colere'); // 3 Bascules de plus, mais l'Éclipse du tour est prise
    expect(c.player.energy).toBe(e2 - 1);
    expect(c.bascules).toBe(3);
  });

  it('Nuée d\'insectes en Bascule : DoT +2', () => {
    const c = fight(['lieutenant'], ['colere', 'nuee_insectes']);
    changeForm(c, 'astrale');
    play(c, 'colere');
    play(c, 'nuee_insectes');
    expect(c.enemies[0].dots?.find((d) => d.id === 'nuee_insectes')?.dmg).toBe(3 + 2);
  });

  it('Éclipse (carte), Grâce de la nature et les talents renforcent la boucle', () => {
    const c = fight(['lieutenant'], ['eclipse', 'grace_nature', 'colere', 'feu_de_lune', 'colere'], { basculeBonus: 2, eclipseAfter: 2, eclipseBlock: 6 });
    changeForm(c, 'astrale');
    play(c, 'eclipse'); play(c, 'grace_nature');
    play(c, 'colere');
    const before = lost(c), block = c.player.block;
    play(c, 'feu_de_lune');
    expect(lost(c) - before).toBe(5 + 3 + 4 + 4 + 2);
    expect(c.player.block - block).toBe(3 + 2); // +2 : la Robustesse de la Forme astrale
    const energy = c.player.energy, b2 = c.player.block;
    play(c, 'colere'); // 2ᵉ Bascule : Éclipse avec Cycle céleste, 6 blocage avec Équilibre parfait
    expect(c.player.energy).toBe(energy - 1 + 1);
    expect(c.player.block - b2).toBe(3 + 2 + 6 + 2);
  });

  it('Lumière stellaire : le premier Sort Solaire du tour coûte 1 de moins, Convergence inflige 3', () => {
    const c = fight(['lieutenant'], ['convergence', 'colere', 'etoiles_filantes', 'feu_de_lune'], { starfireDiscount: 1 });
    changeForm(c, 'astrale');
    play(c, 'convergence');
    const e0 = c.player.energy;
    play(c, 'colere'); // Solaire : 1 − 1 = 0
    expect(c.player.energy).toBe(e0);
    const e1 = c.player.energy;
    play(c, 'etoiles_filantes'); // 2ᵉ Solaire du tour : plein tarif
    expect(c.player.energy).toBe(e1 - 1);
    expect(c.powers?.convergence).toBe(3);
  });

  it('l\'Équilibre en arbre principal : départ en Forme astrale, 2 Feu de lune au lieu de 2 Colère', () => {
    const tal = talentIds({ ...emptyAlloc('druide'), equilibre: ['A', 'A'] }, 'druide');
    const run = newRun(1, null, tal, 0, 'druide');
    expect(run.deck.filter((k) => k.id === 'colere')).toHaveLength(2);
    expect(run.deck.filter((k) => k.id === 'feu_de_lune')).toHaveLength(2);
    const other = newRun(1, null, talentIds({ ...emptyAlloc('druide'), farouche: ['A'] }, 'druide'), 0, 'druide');
    expect(other.deck.filter((k) => k.id === 'colere')).toHaveLength(4);
  });
});

describe('la sauvegarde du Balancier', () => {
  it('les anciens talents de l\'Équilibre sont convertis dans la run', () => {
    const run = newRun(1, null, [], 0, 'druide');
    const m = migrate({ ...run, talents: ['colere_amelioree', 'nature_implacable', 'equilibre_parfait'] } as unknown as Record<string, unknown>)!;
    expect(m.talents).toEqual(['maree_haute', 'cycle_celeste', 'equilibre_parfait']);
  });

  it('Renaissance devient passive : le sort quitte la barre et la réserve d\'une expédition en cours', () => {
    const run = newRun(1, null, ['t_renaissance'], 0, 'druide');
    expect(run.spells).not.toContain('renaissance');
    const m = migrate({ ...run, spells: ['seve_vitale', 'renaissance'], spellReserve: ['renaissance'] } as unknown as Record<string, unknown>)!;
    expect(m.spells).toEqual(['seve_vitale']);
    expect(m.spellReserve).toEqual([]);
  });

  it('les points du Druide sont rendus s\'il en avait dans l\'Équilibre, avec un message', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) });
    const old = { version: 15, hf: {}, discoveredItems: [], guildChest: [], classes: {}, stats: { runs: 0, wins: 0 }, startClass: 'druide', unlockedClasses: ['druide'], difficulty: {}, lastDifficulty: 0, seenCards: [], seenEnemies: [], seenPotions: [], kills: {},
      talents: { druide: { equilibre: ['A', 'B'], farouche: [], restauration: ['A'] }, guerrier: { armes: ['A'] } } };
    store.set('wipe-and-loot:/:profil', JSON.stringify(old));
    const p = loadProfile();
    expect(p.version).toBe(16);
    expect(p.talents.druide).toBeUndefined();
    expect(p.talents.guerrier).toEqual({ armes: ['A'] });
    expect(p.druideRework).toBe(true);
    // Un Druide sans point dans l'Équilibre garde ses talents.
    store.set('wipe-and-loot:/:profil', JSON.stringify({ ...old, talents: { druide: { equilibre: [], farouche: ['A'], restauration: [] } } }));
    const q = loadProfile();
    expect(q.druideRework).toBeUndefined();
    expect(q.talents.druide).toEqual({ equilibre: [], farouche: ['A'], restauration: [] });
    vi.unstubAllGlobals();
  });
});
