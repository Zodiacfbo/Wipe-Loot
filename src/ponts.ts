// Les ponts du Prêtre : ce que gagne un joueur qui mélange deux arbres (fiche docs/classes/PRETRE.md, §3, §4 et §13).
import { PRETRE_TREES, tierCost } from './engine/talents';

/** L'arbre principal (le plus de points) et le secondaire du Prêtre, d'après les talents pris. */
export function priestTrees(talents: string[]): { main: string | null; second: string | null } {
  const pts = PRETRE_TREES.map((tree) => ({
    id: tree.id,
    points: tree.tiers.reduce((sum, options, tier) => sum + (options.some((d) => talents.includes(d.id)) ? tierCost(tier) : 0), 0),
  })).filter((t) => t.points > 0).sort((a, b) => b.points - a.points);
  return { main: pts[0]?.id ?? null, second: pts[1]?.id ?? null };
}

const BRIDGES: { pair: [string, string]; name: string; text: string }[] = [
  { pair: ['ombre', 'sacre'], name: 'Ombre + Sacré', text: 'le vampirisme compte comme un soin et te donne 1 Foi (1 fois par tour), même en Forme d\'Ombre.' },
  { pair: ['ombre', 'discipline'], name: 'Ombre + Discipline', text: 'en Forme d\'Ombre, un coup absorbé par ton Égide te rend 3 Insanité (1 fois par tour).' },
  { pair: ['sacre', 'discipline'], name: 'Sacré + Discipline', text: 'le soin en trop devient de l\'Égide, et chaque soin nourrit ta Foi.' },
];

/** Le pont de la paire d'arbres (dans n'importe quel ordre), ou null s'il n'y a qu'un arbre. */
export function bridgeOf(a: string | null, b: string | null): { name: string; text: string } | null {
  if (!a || !b) return null;
  return BRIDGES.find((x) => x.pair.includes(a) && x.pair.includes(b)) ?? null;
}

/** Le pont du joueur, d'après ses talents. */
export function priestBridge(talents: string[]): { name: string; text: string } | null {
  const { main, second } = priestTrees(talents);
  return bridgeOf(main, second);
}
