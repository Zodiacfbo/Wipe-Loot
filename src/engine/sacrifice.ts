// Seul dans son fichier, sans import de code : l'interface peut le charger sans changer l'ordre
// de chargement du moteur (importer cards_pretre.ts en premier vidait les cartes du Prêtre).
import type { CombatState } from './types';

/** Éclat de foi en combat : le vrai chiffre (« Sacrifice : 12 Égide. Inflige 12 dégâts. »). */
export function sacrificeText(c: CombatState, up: boolean): string {
  const a = c.aegis ?? 0;
  const dmg = Math.floor(a / 2);
  return `Sacrifice : ${up ? Math.floor(a / 3) : dmg} Égide. Inflige ${dmg} dégâts.`;
}
