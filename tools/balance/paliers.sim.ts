// Lancer : CLASSES=guerrier,mage RUNS=100 DIFF=5 OUT=paliers.jsonl npm run balance -- tools/balance/paliers.sim.ts
// Audit : à chaque palier (1 à 4) de chaque arbre, A contre B, dans un build de niveau 10
// (arbre testé complet, autres paliers en A ; arbre secondaire suivant à 3 points en A). Graines communes.
import * as fs from 'fs';
import { it } from 'vitest';
import { emptyAlloc, talentIds, treesFor, type Choice } from '../../src/engine/talents';
import { simulateRun } from './bot';

const RUNS = Number(process.env.RUNS ?? 100);
const DIFF = Number(process.env.DIFF ?? 5);
const CLASSES = (process.env.CLASSES ?? 'guerrier').split(',');
const OUT = process.env.OUT!;
// DEJA : fichiers de résultats déjà obtenus (séparés par des virgules) ; les paliers qui y sont ne sont pas refaits.
const done = new Set((process.env.DEJA ?? '').split(',').filter(Boolean).flatMap((f) => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => { const r = JSON.parse(l); return `${r.cls}|${r.tree}|${r.tier}`; }) : []));

it('audit paliers', () => {
  for (const cls of CLASSES) {
    const trees = treesFor(cls);
    trees.forEach((tree, ti) => {
      const sec = trees[(ti + 1) % trees.length];
      const results: Record<string, boolean[]> = {};
      const run = (picks: Choice[]) => {
        const key = picks.join('');
        if (results[key]) return results[key];
        const a = emptyAlloc(cls); a[tree.id] = picks; a[sec.id] = ['A', 'A', 'A'];
        const ids = talentIds(a, cls);
        const r: boolean[] = [];
        for (let s = 1; s <= RUNS; s++) r.push(simulateRun(s * 104729, ids, DIFF, cls).victory);
        return (results[key] = r);
      };
      for (let k = 0; k < 4; k++) {
        if (done.has(`${cls}|${tree.name}|${k + 1}`)) continue;
        const base = run(['A', 'A', 'A', 'A', 'A']);
        const p = ['A', 'A', 'A', 'A', 'A'] as Choice[]; p[k] = 'B';
        const b = run(p);
        const wa = base.filter(Boolean).length, wb = b.filter(Boolean).length;
        let onlyA = 0, onlyB = 0;
        base.forEach((v, i) => { if (v && !b[i]) onlyA++; if (!v && b[i]) onlyB++; });
        fs.appendFileSync(OUT, JSON.stringify({ cls, tree: tree.name, sec: sec.name, tier: k + 1,
          A: tree.tiers[k][0].name, B: tree.tiers[k][1].name, wA: wa, wB: wb, onlyA, onlyB, n: RUNS }) + '\n');
      }
    });
  }
}, 8 * 3600 * 1000);
