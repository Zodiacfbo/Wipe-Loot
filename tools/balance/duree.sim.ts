// La durée des combats au bot (« Le temps du combat », 7 décembre 2026) : tours par combat, mécaniques vues, déchaînement atteint.
// Variables : RUNS (runs par build, 20 par défaut), NIVEAU (difficulté, 0), TALENTS (points, 7), JEU, EXPEDITION=necropole,
// PROFIL (les builds dont le nom commence par l'un des textes, séparés par des virgules : « Prêtre,Druide »).
// Lancer : RUNS=20 npm run balance -- duree.sim --silent=false
import { it } from 'vitest';
import { ENEMIES } from '../../src/engine/enemies';
import { simulateRun } from './bot';
import { AUTRES, BASE, EXTRA, talentsAt } from './builds';

const RUNS = Number(process.env.RUNS ?? 20);
const LEVEL = Number(process.env.NIVEAU ?? 0);
const POINTS = Number(process.env.TALENTS ?? 7);
const EXPEDITION = process.env.EXPEDITION === 'necropole' ? 'necropole' : 'profondeurs';

/** L'action (1, 2, 3…) où l'ennemi montre sa première mécanique (autre chose qu'une attaque) ; null s'il n'en a pas. */
export function mechanicAction(id: string): number | null {
  const d = ENEMIES[id];
  const seq = [...(d.firstIntents ?? []), ...d.cycle];
  const i = seq.findIndex((x) => x.kind !== 'attack');
  return i < 0 ? null : i + 1;
}

const avg = (l: number[]) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0);

it('durée des combats', () => {
  const out = [`Difficulté ${LEVEL}, ${POINTS} points, ${RUNS} runs, ${EXPEDITION}`, 'Build | victoires | tours normal (≤ 2 tours) | gardien | seigneur | mécaniques vues (normaux) | déchaînement atteint | PV perdus par combat normal'];
  const only = process.env.PROFIL?.split(',');
  for (const b of [...BASE, ...AUTRES, ...(only ? EXTRA : [])].filter((x) => !only || only.some((p) => x[0].startsWith(p)))) {
    const t = talentsAt(b, POINTS);
    let wins = 0;
    const tours: Record<string, number[]> = { combat: [], elite: [], boss: [] };
    const pv: number[] = [];
    let mech = 0, mechSeen = 0, enr = 0, enrHit = 0;
    for (let s = 1; s <= RUNS; s++) {
      const r = simulateRun(s * 104729, t, LEVEL, b[1], undefined, EXPEDITION);
      if (r.victory) wins++;
      for (const f of r.fights) {
        if (!f.won || f.turns === undefined) continue;
        tours[f.kind].push(f.turns);
        if (f.kind === 'combat') {
          pv.push(f.hpLost);
          for (const [id, st] of Object.entries(f.steps ?? {})) {
            const m = mechanicAction(id);
            if (m === null || ENEMIES[id].boss) continue;
            mech++;
            if (st >= m) mechSeen++;
          }
        }
        if (f.enrage) { enr++; if (f.turns >= f.enrage) enrHit++; }
      }
    }
    const pc = (a: number, n: number) => `${n ? Math.round((100 * a) / n) : 0} %`;
    out.push([b[0], pc(wins, RUNS), `${avg(tours.combat).toFixed(1)} (${pc(tours.combat.filter((x) => x <= 2).length, tours.combat.length)})`,
      avg(tours.elite).toFixed(1), avg(tours.boss).toFixed(1), pc(mechSeen, mech), pc(enrHit, enr), avg(pv).toFixed(1)].join(' | '));
  }
  console.log(out.join('\n'));
}, 7200000);
