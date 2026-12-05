import { describe, expect, it } from 'vitest';
import { CLASSES } from '../src/engine/classes';
import { emptyTally } from '../src/engine/hautsfaits';
import { emptyProfile } from '../src/engine/save';
import { ITEMS } from '../src/engine/items';
import { LEGENDARY_QUEST } from '../src/engine/quests';
import { HERO_FILES, LEG_FILES, LEG_ITEMS, TENUES, dressedFile, legendaryShown, masteryOfXp, masteryRank, ownedTenues, wornTenue } from '../src/engine/tenues';
import { xpForLevel } from '../src/engine/xp';

const files = new Set(Object.keys(import.meta.glob('../public/assets/*.png')).map((f) => f.replace('../public/assets/', '')));

describe('les tenues', () => {
  it('chaque sprite de héros existe dans chaque tenue, fixe et animé (tools/pixel/tenues.py)', () => {
    const missing: string[] = [];
    for (const file of Object.keys(HERO_FILES)) for (const t of TENUES) {
      const f = dressedFile(file, t.id);
      if (!files.has(f)) missing.push(f);
      if (!files.has(`anim_${f}`)) missing.push(`anim_${f}`);
    }
    expect(missing).toEqual([]);
  });

  it('chaque classe jouable a son sprite parmi les héros', () => {
    for (const c of CLASSES.filter((x) => x.playable)) expect(HERO_FILES[c.sprite ?? '']).toBe(c.id);
  });

  it('obtenues avec les seigneurs, la victoire ou la maîtrise ; la tenue portée doit être obtenue', () => {
    const p = emptyProfile();
    expect(ownedTenues(p, 'voleur')).toEqual(['origine']);
    p.carnet = { since: 0, all: emptyTally(), cls: { voleur: { ...emptyTally(), lords: { vulkhar: 1 } } }, nemesis: {}, gold: 0, removed: 0, spent: 0, history: [] };
    expect(ownedTenues(p, 'voleur')).toEqual(['origine', 'braise']);
    p.tenue = { voleur: 'sable' };
    expect(wornTenue(p, 'voleur')).toBe('origine'); // pas encore obtenue
    p.classes.voleur = { xp: 0, wins: 1 } as never; // une classe qui a gagné a vaincu les trois seigneurs
    expect(ownedTenues(p, 'voleur')).toEqual(['origine', 'braise', 'ecaille', 'sable']);
    expect(wornTenue(p, 'voleur')).toBe('sable');
    p.classes.voleur = { xp: xpForLevel(10) + 3 * 6800, wins: 1 } as never;
    expect(masteryRank(p, 'voleur')).toBe(3);
    expect(ownedTenues(p, 'voleur')).toContain('or');
    expect(ownedTenues(p, 'voleur')).not.toContain('givre'); // une victoire des Profondeurs ne donne pas les tenues de la Nécropole
    p.carnet.cls.voleur.lords = { sonneur: 1, recouseur: 1 };
    expect(ownedTenues(p, 'voleur')).toContain('glas');
    expect(ownedTenues(p, 'voleur')).toContain('suture');
    expect(ownedTenues(p, 'voleur')).not.toContain('givre');
  });

  it('le fichier d\'un sprite dans une tenue', () => {
    expect(dressedFile('voleur.png', 'braise')).toBe('tenue_braise_voleur.png');
    expect(dressedFile('voleur.png', 'origine')).toBe('voleur.png');
    expect(dressedFile('ennemi_vulkhar.png', 'braise')).toBe('ennemi_vulkhar.png');
  });

  it('la maîtrise : un rang par tranche de 6 800 après le niveau 10, 5 au plus', () => {
    const x10 = xpForLevel(10);
    expect(masteryOfXp(x10 - 1)).toEqual({ rank: 0, into: 0, needed: 6800 });
    expect(masteryOfXp(x10 + 6800 + 2720)).toEqual({ rank: 1, into: 2720, needed: 6800 });
    expect(masteryOfXp(x10 + 5 * 6800 + 99999)).toEqual({ rank: 5, into: 0, needed: 0 });
  });

  it('le légendaire visible : chaque héros a son sprite avec l\'arme, dans chaque tenue (animations.py puis tenues.py)', () => {
    const missing: string[] = [];
    for (const file of LEG_FILES) for (const t of TENUES) {
      const f = dressedFile(file, t.id, true);
      expect(f).toContain('leg_');
      if (!files.has(f)) missing.push(f);
      if (!files.has(`anim_${f}`)) missing.push(`anim_${f}`);
    }
    expect(missing).toEqual([]);
    // Les formes sans bâton du Druide gardent leur dessin.
    expect(dressedFile('druide_ours.png', 'braise', true)).toBe('tenue_braise_druide_ours.png');
  });

  it('chaque classe à quête légendaire a son arme dessinée ; montrée seulement en main et si l\'option est cochée', () => {
    for (const cls of Object.keys(LEGENDARY_QUEST)) {
      expect(LEG_ITEMS[cls]?.length).toBeGreaterThan(0);
      for (const id of LEG_ITEMS[cls]) expect(ITEMS[id]?.rarity).toBe('legendaire');
    }
    expect(legendaryShown({}, 'guerrier', 'brisemonts')).toBe(true);
    expect(legendaryShown({}, 'guerrier', 'equinoxe')).toBe(false);
    expect(legendaryShown({}, 'guerrier', null)).toBe(false);
    expect(legendaryShown({ legHidden: ['guerrier'] }, 'guerrier', 'brisemonts')).toBe(false);
  });
});
