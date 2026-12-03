// Le taux de victoire du bot selon le niveau de difficulté, avec des personnages de niveau 10.
// Variables : RUNS (runs par case), NIVEAUX (ex. "0,3,5,7,10").
import { it } from 'vitest';
import { emptyAlloc, talentIds, type TalentAlloc } from '../../src/engine/talents';
import { SCALING } from '../../src/engine/difficulty';
import { simulateRun } from './bot';

// Réglage du pourcentage par niveau (SC_HP, SC_DMG), pour chercher les bonnes valeurs.
if (process.env.SC_HP) SCALING.hpPerLevel = Number(process.env.SC_HP);
if (process.env.SC_DMG) SCALING.dmgPerLevel = Number(process.env.SC_DMG);

const RUNS = Number(process.env.RUNS ?? 100);
const LEVELS = (process.env.NIVEAUX ?? '0,3,5,7,10').split(',').map(Number);
const alloc = (a: Partial<TalentAlloc>, cls = 'guerrier') => talentIds({ ...emptyAlloc(cls), ...a } as TalentAlloc, cls);
const AUTRES: [string, string[], string][] = [
  ['Prêtre Disc/Sacré', alloc({ discipline: ['A', 'A', 'A', 'A', 'A'], sacre: ['A', 'B', 'A'] }, 'pretre'), 'pretre'],
  ['Voleur Assa/Combat', alloc({ assassinat: ['A', 'A', 'A', 'A', 'A'], combat: ['A', 'A', 'A'] }, 'voleur'), 'voleur'],
  ['Paladin Vind/Sacré', alloc({ vindicte: ['A', 'A', 'A', 'A', 'A'], sacre_pal: ['A', 'B', 'A'] }, 'paladin'), 'paladin'],
  ['Chasseur Bêtes/Survie', alloc({ betes: ['A', 'B', 'A', 'A', 'A'], survie: ['A', 'B', 'A'] }, 'chasseur'), 'chasseur'],
  ['Druide Équi/Resto', alloc({ equilibre: ['A', 'A', 'B', 'A', 'A'], restauration: ['A', 'B', 'A'] }, 'druide'), 'druide'],
  ['Chaman Élém/Resto', alloc({ elementaire: ['A', 'A', 'A', 'A', 'A'], restauration_ch: ['A', 'A', 'B'] }, 'chaman'), 'chaman'],
  ['Démoniste Démo/Destr', alloc({ demonologie: ['A', 'A', 'A', 'A', 'A'], destruction: ['A', 'A', 'A'] }, 'demoniste'), 'demoniste'],
];
const PROFILES: [string, string[], string][] = process.env.AUTRES ? AUTRES : [
  ['Guerrier Prot/Fur', alloc({ protection: ['A', 'A', 'A', 'A', 'A'], fureur: ['A', 'B', 'A'] }), 'guerrier'],
  ['Guerrier Armes/Fur', alloc({ armes: ['A', 'B', 'B', 'B', 'A'], fureur: ['A', 'B', 'A'] }), 'guerrier'],
  ['Mage Givre/Feu', alloc({ givre: ['A', 'A', 'A', 'A', 'A'], feu: ['A', 'B', 'A'] }, 'mage'), 'mage'],
  ['Mage Arcane/Feu', alloc({ arcane: ['A', 'A', 'A', 'A', 'A'], feu: ['A', 'B', 'A'] }, 'mage'), 'mage'],
];

it('difficulté', () => {
  const out: string[] = [`Difficulté | ${PROFILES.map((p) => p[0]).join(' | ')}   (victoire, et acte 2 atteint)`];
  for (const d of LEVELS) {
    const cells = PROFILES.map(([, t, cls]) => {
      let w = 0;
      let a2 = 0;
      for (let seed = 1; seed <= RUNS; seed++) {
        const r = simulateRun(seed * 104729, t, d, cls);
        if (r.victory) w++;
        if (r.floor > 10) a2++;
      }
      return `${Math.round((100 * w) / RUNS)} % (${Math.round((100 * a2) / RUNS)} %)`;
    });
    out.push(`${String(d).padStart(10)} | ${cells.join(' | ')}`);
  }
  console.log(out.join('\n'));
}, 3600000);
