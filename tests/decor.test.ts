import { describe, expect, it } from 'vitest';
import { decorHtml, decorKey, DECOR_FILES, DECORS } from '../src/decor';

describe('Décors de combat', () => {
  it('toutes leurs images existent', () => {
    const files = new Set(Object.keys(import.meta.glob('../public/assets/*.png')).map((f) => f.replace('../public/assets/', '')));
    expect(DECOR_FILES.filter((f) => !files.has(f))).toEqual([]);
  });
  it('un décor par chapitre et un par seigneur, dans les deux expéditions', () => {
    const attendus: [number, string, string][] = [
      [1, 'profondeurs', 'vulkhar'], [2, 'aire', 'vhaeryx'], [3, 'irem', 'yzhar'],
      [11, 'ponts', 'sonneur'], [12, 'salles', 'recouseur'], [13, 'cime', 'sarvok'],
    ];
    for (const [acte, chapitre, seigneur] of attendus) {
      expect(decorKey(acte, false)).toBe(chapitre);
      expect(decorKey(acte, true)).toBe(seigneur);
      expect(decorHtml(chapitre)).toContain('class="decor"');
      expect(decorHtml(seigneur)).toContain(`decor_${seigneur}_sol.png`);
    }
    expect(Object.keys(DECORS)).toHaveLength(11);
    expect(decorKey(99, false)).toBeNull();
    expect(decorHtml(null)).toBe('');
  });
  it('le chapitre I a son colosse', () => {
    expect(decorHtml('profondeurs')).toContain('decor1_colosse.png');
  });
  it('les animations reprennent où elles en étaient quand l\'écran est redessiné', () => {
    const a = decorHtml('profondeurs', 0), b = decorHtml('profondeurs', 5);
    expect(a).toContain('animation-delay:-0.00s');
    expect(b).not.toBe(a);
    expect(b).toContain('decor-marche 60s linear infinite;animation-delay:-43.00s');
    // Les particules restent à leur place d'un affichage à l'autre.
    const pos = (h: string) => h.match(/left:\d+px;top:\d+px/g);
    expect(pos(decorHtml('cime', 0))).toEqual(pos(decorHtml('cime', 9)));
  });
});
