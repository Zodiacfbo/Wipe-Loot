import { describe, expect, it } from 'vitest';
import { decorHtml, DECOR1_FILES } from '../src/decor';

describe('Décor de combat', () => {
  it('ses images existent', () => {
    const files = new Set(Object.keys(import.meta.glob('../public/assets/*.png')).map((f) => f.replace('../public/assets/', '')));
    expect(DECOR1_FILES.filter((f) => !files.has(f))).toEqual([]);
  });
  it('seulement au chapitre I des Profondeurs', () => {
    expect(decorHtml(1)).toContain('decor1_colosse.png');
    for (const acte of [2, 3, 11, 12, 13]) expect(decorHtml(acte)).toBe('');
  });
  it('les animations reprennent où elles en étaient quand l\'écran est redessiné', () => {
    const a = decorHtml(1, 0), b = decorHtml(1, 5);
    expect(a).toContain('animation-delay:-0.00s');
    expect(b).not.toBe(a);
    expect(b).toContain('decor-marche 60s linear infinite;animation-delay:-43.00s');
  });
});
