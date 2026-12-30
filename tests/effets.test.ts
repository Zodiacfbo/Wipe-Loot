import { describe, expect, it } from 'vitest';
import { CARDS } from '../src/engine/cards';
import { SPELLS } from '../src/engine/spells';
import { newRun } from '../src/engine/run';
import { CREUX, etat, sonCarte, sonEvenement, sonsChangement, sonsCoups, SONS, sonSort } from '../src/effets_choix';

const coup = (to: 'player' | number, amount: number, blocked = 0) => ({ kind: 'hit' as const, from: to === 'player' ? 1 : 'player' as const, to, amount, blocked, ranged: false });

describe('Effets sonores', () => {
  it('les sons se suivent dans le fichier sans se toucher', () => {
    let fin = 0;
    for (const [d, n] of Object.values(SONS)) { expect(d).toBeGreaterThan(fin + 0.05); fin = d + n; }
    for (const k of Object.keys(CREUX)) expect(SONS).toHaveProperty(k);
  });
  it('chaque carte et chaque sort a un bruit qui existe', () => {
    for (const id of Object.keys(CARDS)) expect(SONS).toHaveProperty(sonCarte(id));
    for (const id of Object.keys(SPELLS)) expect(SONS).toHaveProperty(sonSort(id));
    const de = (nom: string) => sonCarte(Object.keys(CARDS).find((id) => CARDS[id].name === nom)!);
    expect(['Frappe', 'Heurt de bouclier', 'Éclair', 'Choc de givre', 'Jet de lave', 'Rayon lunaire', 'Colère', 'Trait de l\'ombre'].map(de)).toEqual(['lame', 'coup', 'foudre', 'givre', 'feu', 'arcane', 'nature', 'ombre']);
  });
  it('un coup : reçu, bloqué, gros, ou la suite d\'un même sort', () => {
    const s = (...a: Parameters<typeof sonsCoups>) => sonsCoups(...a).map((b) => b.son);
    expect(s([coup('player', 6)], 'coup')).toEqual(['recu']);
    expect(s([coup('player', 6, 6)], 'coup')).toEqual(['bloque']);
    expect(s([coup('player', 20, 4)], 'coup')).toEqual(['gros_coup', 'recu', 'bloque']);
    expect(s([coup(1, 6), coup(2, 6)], 'lame')).toEqual(['lame']);
    expect(s([coup(1, 6)], 'feu')).toEqual(['feu']);
    expect(s([coup(1, 6)], 'feu', true)).toEqual(['coup']);
    expect(s([coup(1, 0)], 'feu')).toEqual([]);
  });
  it('bienfaits et maléfices se distinguent, les changements de phase aussi', () => {
    const b = (who: 'player' | number, label: string) => sonEvenement({ kind: 'buff', who, label })?.son;
    expect([b('player', 'Puissance +2'), b('player', 'Malédiction de lignée'), b('player', 'Folie +2'), b(1, 'Poison 4'), b(1, 'Puissance +2')]).toEqual(['bienfait', 'malefice', 'malefice', 'malefice', 'bienfait']);
    const t = (text: string) => sonEvenement({ kind: 'banner', text })?.son;
    expect([t('Vulkhar refait surface !'), t('Renaissance !'), t('Crise de folie !'), t('Sarvok descend de son trône !')]).toEqual(['dechaine', 'flamme', 'malefice', 'dechaine']);
  });
  it('ce qui a changé après une action : or, objet, amélioration, potion', () => {
    const run = newRun(7, 'guerrier'), a = etat(run)!;
    expect(sonsChangement(a, etat(run))).toEqual([]);
    expect(sonsChangement(null, a)).toEqual([]);
    run.gold += 20; run.deck[0].upgraded = true;
    expect(sonsChangement(a, etat(run))).toEqual(['or', 'enclume']);
    expect(sonsChangement({ ...a, seed: 1 }, etat(run))).toEqual([]);
    expect(sonsChangement(a, { ...a, objets: ['"x"'], potions: a.potions + 1, flammeBrulee: true, dechaine: true })).toEqual(['flamme', 'dechaine', 'objet', 'potion']);
    expect(sonsChangement({ ...a, objets: ['"x"'], potions: 2 }, { ...a, objets: [], potions: 1 })).toEqual([]);
  });
});
