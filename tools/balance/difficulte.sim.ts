// Le taux de victoire du bot selon le niveau de difficulté et le nombre de points de talent.
// Variables : RUNS (runs par case), NIVEAUX (ex. "0,3,5,7,10"), TALENTS (points de talent, ex. "4,7,10" ; un personnage
// de niveau N a N points), AUTRES=1 (les 7 autres classes au lieu du Guerrier et du Mage), JEU (debutant, moyen, expert),
// SC_HP et SC_DMG (le pourcentage par niveau, pour chercher les bonnes valeurs), EXPEDITION=necropole (la Nécropole céleste).
import { it } from 'vitest';
import { SCALING } from '../../src/engine/difficulty';
import { emptyAlloc, talentIds, type Choice, type TalentAlloc } from '../../src/engine/talents';
import { simulateRun } from './bot';

if (process.env.SC_HP) SCALING.hpPerLevel = Number(process.env.SC_HP);
if (process.env.SC_DMG) SCALING.dmgPerLevel = Number(process.env.SC_DMG);

const RUNS = Number(process.env.RUNS ?? 100);
const EXPEDITION = process.env.EXPEDITION === 'necropole' ? 'necropole' : 'profondeurs';
const LEVELS = (process.env.NIVEAUX ?? '0,3,5,7,10').split(',').map(Number);
const POINTS = (process.env.TALENTS ?? '10').split(',').map(Number);

/** Un build : l'arbre principal (5 paliers) et le second (3 paliers), dans l'ordre où on les remplit. */
type Build = [name: string, cls: string, main: string, mainPicks: Choice[], second: string, secondPicks: Choice[]];

/**
 * Les talents d'un build avec N points, remplis comme un joueur qui monte de niveau :
 * les paliers 1 à 4 de l'arbre principal, puis le second arbre, puis la carte épique (3 points) quand il en reste assez.
 */
function talentsAt(b: Build, points: number): string[] {
  const [, cls, main, mp, second, sp] = b;
  const a = emptyAlloc(cls) as TalentAlloc;
  let left = points;
  const m: Choice[] = [];
  const s: Choice[] = [];
  for (let i = 0; i < 4 && left > 0; i++, left--) m.push(mp[i]);
  for (let i = 0; i < 3 && left > 0; i++, left--) s.push(sp[i]);
  if (left >= 3) m.push(mp[4]);
  a[main] = m;
  a[second] = s;
  return talentIds(a, cls);
}

const BASE: Build[] = [
  ['Guerrier Prot/Fur', 'guerrier', 'protection', ['A', 'A', 'A', 'A', 'A'], 'fureur', ['A', 'B', 'A']],
  ['Guerrier Armes/Fur', 'guerrier', 'armes', ['A', 'B', 'B', 'B', 'A'], 'fureur', ['A', 'B', 'A']],
  ['Mage Givre/Feu', 'mage', 'givre', ['A', 'A', 'A', 'A', 'A'], 'feu', ['A', 'B', 'A']],
  ['Mage Arcane/Feu', 'mage', 'arcane', ['A', 'A', 'A', 'A', 'A'], 'feu', ['A', 'B', 'A']],
];
const AUTRES: Build[] = [
  ['Prêtre Disc/Sacré', 'pretre', 'discipline', ['A', 'A', 'A', 'A', 'A'], 'sacre', ['A', 'B', 'A']],
  ['Voleur Assa/Combat', 'voleur', 'assassinat', ['A', 'A', 'A', 'A', 'A'], 'combat', ['A', 'A', 'A']],
  ['Paladin Vind/Sacré', 'paladin', 'vindicte', ['A', 'A', 'A', 'A', 'A'], 'sacre_pal', ['A', 'B', 'A']],
  ['Chasseur Bêtes/Survie', 'chasseur', 'betes', ['A', 'B', 'A', 'A', 'A'], 'survie', ['A', 'B', 'A']],
  ['Druide Équi/Resto', 'druide', 'equilibre', ['A', 'A', 'B', 'A', 'A'], 'restauration', ['A', 'B', 'A']],
  ['Chaman Élém/Resto', 'chaman', 'elementaire', ['A', 'A', 'A', 'A', 'A'], 'restauration_ch', ['A', 'A', 'B']],
  ['Démoniste Démo/Destr', 'demoniste', 'demonologie', ['A', 'A', 'A', 'A', 'A'], 'destruction', ['A', 'A', 'A']],
];
const BUILDS = process.env.AUTRES ? AUTRES : BASE;

it('difficulté', () => {
  const out: string[] = [];
  for (const pts of POINTS) {
    out.push('', `${pts} points de talent (niveau ${pts}) — victoire, et acte 2 atteint`, `Difficulté | ${BUILDS.map((b) => b[0]).join(' | ')}`);
    for (const d of LEVELS) {
      const cells = BUILDS.map((b) => {
        const t = talentsAt(b, pts);
        let w = 0;
        let a2 = 0;
        for (let seed = 1; seed <= RUNS; seed++) {
          const r = simulateRun(seed * 104729, t, d, b[1], undefined, EXPEDITION);
          if (r.victory) w++;
          if (r.floor > 10) a2++;
          if (!r.ended) console.log(`${b[0]} bloquée : ${r.stuckOn}`);
        }
        return `${Math.round((100 * w) / RUNS)} % (${Math.round((100 * a2) / RUNS)} %)`;
      });
      out.push(`${String(d).padStart(10)} | ${cells.join(' | ')}`);
    }
  }
  console.log(out.join('\n'));
}, 7200000);
