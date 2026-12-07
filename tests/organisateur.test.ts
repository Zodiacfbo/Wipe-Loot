import { describe, expect, it } from 'vitest';
import { ORGANIZER_UIDS, XP_BOOSTS, isOrganizer } from '../src/organisateur';
import { awardRun } from '../src/engine/progression';
import { newRun } from '../src/engine/run';

describe('le panneau Organisateur (7 décembre 2026)', () => {
  it('seulement pour le compte de l\'organisateur', () => {
    expect(ORGANIZER_UIDS).toHaveLength(1);
    expect(isOrganizer(ORGANIZER_UIDS[0])).toBe(true);
    expect(isOrganizer('un-autre-compte')).toBe(false);
    expect(isOrganizer(null)).toBe(false);
    expect(isOrganizer(undefined)).toBe(false);
    expect(XP_BOOSTS[0]).toBe(1);
  });

  it('le bonus multiplie l\'expérience gagnée, pas le score', () => {
    const run = newRun(1, 'guerrier');
    run.screen = 'gameover';
    const a = { classes: {}, stats: { runs: 0, wins: 0 } };
    const b = { classes: {}, stats: { runs: 0, wins: 0 } };
    const normal = awardRun(a, structuredClone(run), 'guerrier');
    const boosted = awardRun(b, structuredClone(run), 'guerrier', 5);
    expect(boosted.score).toBe(normal.score);
    expect(boosted.xp).toBe(normal.xp * 5);
    expect(awardRun({ classes: {}, stats: { runs: 0, wins: 0 } }, structuredClone(run), 'guerrier', 0).xp).toBe(normal.xp);
  });
});
