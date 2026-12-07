// Le taux de victoire du bot selon le niveau de difficulté et le nombre de points de talent.
// Variables : RUNS (runs par case), NIVEAUX (ex. "0,3,5,7,10"), TALENTS (points de talent, ex. "4,7,10" ; un personnage
// de niveau N a N points), AUTRES=1 (les 7 autres classes au lieu du Guerrier et du Mage), JEU (debutant, moyen, expert),
// SC_HP et SC_DMG (le pourcentage par niveau, pour chercher les bonnes valeurs), EXPEDITION=necropole (la Nécropole céleste).
import { it } from 'vitest';
import { SCALING } from '../../src/engine/difficulty';
import { simulateRun } from './bot';
import { AUTRES, BASE, talentsAt } from './builds';

if (process.env.SC_HP) SCALING.hpPerLevel = Number(process.env.SC_HP);
if (process.env.SC_DMG) SCALING.dmgPerLevel = Number(process.env.SC_DMG);

const RUNS = Number(process.env.RUNS ?? 100);
const EXPEDITION = process.env.EXPEDITION === 'necropole' ? 'necropole' : 'profondeurs';
const LEVELS = (process.env.NIVEAUX ?? '0,3,5,7,10').split(',').map(Number);
const POINTS = (process.env.TALENTS ?? '10').split(',').map(Number);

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
