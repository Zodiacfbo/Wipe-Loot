// « Toutes les modifications » : le contenu et le lien avec les news.
import { describe, expect, it } from 'vitest';
import { NOTES, noteCount, notesByNews } from '../src/notes';

describe('les notes de mise à jour', () => {
  it('chaque mise à jour a des catégories remplies, avant et après', () => {
    for (const n of NOTES) {
      expect(n.sections.length).toBeGreaterThan(0);
      for (const s of n.sections) {
        expect(noteCount(s), s.id).toBeGreaterThan(0);
        for (const g of s.groups) for (const l of g.lines) { expect(l.q).toBeTruthy(); expect(l.a.length + l.b.length).toBeGreaterThan(0); }
      }
    }
  });

  it('les vraies news : l\'ancienne garde « Le temps du combat », la nouvelle reçoit « Flammes et butin »', () => {
    const news = [{ id: 1, date: '2026-12-03' }, { id: 2, date: '2026-12-06' }, { id: 3, date: '2026-12-10' }, { id: 4, date: '2026-12-11' }, { id: 5, date: '2026-12-21' }];
    const m = notesByNews(news);
    expect(NOTES[m.get(3)!].title).toBe('Le temps du combat · Le début du jeu');
    expect(NOTES[m.get(5)!].title).toBe('Flammes et butin');
    expect(m.has(1) || m.has(2) || m.has(4)).toBe(false);
    // Publiée un jour plus tard : pareil.
    expect(NOTES[notesByNews([...news.slice(0, 4), { id: 5, date: '2026-12-22' }]).get(5)!].title).toBe('Flammes et butin');
  });

  it('une liste s\'accroche à la première news publiée à sa date ou juste après', () => {
    const notes = [{ date: '2027-01-20' }, { date: '2026-12-10' }];
    const news = [{ id: 1, date: '2026-12-06' }, { id: 2, date: '2026-12-11' }, { id: 3, date: '2026-12-12' }, { id: 4, date: '2027-01-20' }, { id: 5, date: '2027-01-20' }];
    const m = notesByNews(news, notes);
    expect(m.get(4)).toBe(0);
    expect(m.get(2)).toBe(1);
    expect(m.has(1) || m.has(3) || m.has(5)).toBe(false);
    expect(notesByNews([{ id: 1, date: '2026-12-01' }], notes).size).toBe(0);
  });
});
