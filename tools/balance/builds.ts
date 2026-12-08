// Les builds des simulations (difficulte.sim, duree.sim) : l'arbre principal et le second, remplis comme un joueur qui monte de niveau.
import { emptyAlloc, talentIds, type Choice, type TalentAlloc } from '../../src/engine/talents';

/** Un build : l'arbre principal (5 paliers) et le second (3 paliers), dans l'ordre où on les remplit. */
export type Build = [name: string, cls: string, main: string, mainPicks: Choice[], second: string, secondPicks: Choice[]];

/**
 * Les talents d'un build avec N points, remplis comme un joueur qui monte de niveau :
 * les paliers 1 à 4 de l'arbre principal, puis le second arbre, puis la carte épique (3 points) quand il en reste assez.
 */
export function talentsAt(b: Build, points: number): string[] {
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

export const BASE: Build[] = [
  ['Guerrier Prot/Fur', 'guerrier', 'protection', ['A', 'A', 'A', 'A', 'A'], 'fureur', ['A', 'B', 'A']],
  ['Guerrier Armes/Fur', 'guerrier', 'armes', ['A', 'B', 'B', 'B', 'A'], 'fureur', ['A', 'B', 'A']],
  ['Mage Givre/Feu', 'mage', 'givre', ['A', 'A', 'A', 'A', 'A'], 'feu', ['A', 'B', 'A']],
  ['Mage Arcane/Feu', 'mage', 'arcane', ['A', 'A', 'A', 'A', 'A'], 'feu', ['A', 'B', 'A']],
];
export const AUTRES: Build[] = [
  ['Prêtre Disc/Sacré', 'pretre', 'discipline', ['A', 'A', 'A', 'A', 'A'], 'sacre', ['A', 'B', 'A']],
  ['Voleur Assa/Combat', 'voleur', 'assassinat', ['A', 'A', 'A', 'A', 'A'], 'combat', ['A', 'A', 'A']],
  ['Paladin Vind/Sacré', 'paladin', 'vindicte', ['A', 'A', 'A', 'A', 'A'], 'sacre_pal', ['A', 'B', 'A']],
  ['Chasseur Bêtes/Survie', 'chasseur', 'betes', ['A', 'B', 'A', 'A', 'A'], 'survie', ['A', 'B', 'A']],
  ['Druide Équi/Resto', 'druide', 'equilibre', ['A', 'A', 'B', 'A', 'A'], 'restauration', ['A', 'B', 'A']],
  ['Chaman Élém/Resto', 'chaman', 'elementaire', ['A', 'A', 'A', 'A', 'A'], 'restauration_ch', ['A', 'A', 'B']],
  ['Démoniste Démo/Destr', 'demoniste', 'demonologie', ['A', 'A', 'A', 'A', 'A'], 'destruction', ['A', 'A', 'A']],
];
/** Builds en plus, lancés seulement si PROFIL les nomme (duree.sim) : les autres arbres d'une classe. */
export const EXTRA: Build[] = [
  ['Paladin Prot/Sacré', 'paladin', 'protection_pal', ['A', 'A', 'A', 'B', 'A'], 'sacre_pal', ['A', 'B', 'A']],
  ['Paladin Sacré/Vind', 'paladin', 'sacre_pal', ['A', 'B', 'A', 'A', 'A'], 'vindicte', ['A', 'A', 'A']],
];
