// Les tenues des héros (progression, lot 2, décembre 2026, docs/PROGRESSION.md §4.2) : des couleurs, aucune puissance.
// Les images sont fabriquées par tools/pixel/tenues.py (tenue_<tenue>_<fichier>.png et sa planche animée).
// Ce qui est obtenu se lit sur le profil (carnet, victoires, expérience) : rien de plus à sauvegarder
// que la tenue portée par classe (profile.tenue).
import { classWon, type HfProfile } from './hautsfaits';
import { MAX_LEVEL, xpForLevel } from './xp';

export interface Tenue {
  id: string;
  name: string;
}

export const TENUES: Tenue[] = [
  { id: 'origine', name: 'Tenue d\'origine' },
  { id: 'braise', name: 'Braise' },
  { id: 'ecaille', name: 'Écaille' },
  { id: 'sable', name: 'Sable' },
  { id: 'givre', name: 'Givre' },
  { id: 'or', name: 'Or du maître' },
];

/** Les sprites de héros et leur classe (formes du Druide et Forme d'Ombre du Prêtre comprises). */
export const HERO_FILES: Record<string, string> = {
  'guerrier.png': 'guerrier', 'mage.png': 'mage', 'paladin.png': 'paladin', 'voleur.png': 'voleur', 'chasseur.png': 'chasseur',
  'pretre.png': 'pretre', 'pretre_ombre.png': 'pretre', 'demoniste.png': 'demoniste', 'chaman.png': 'chaman',
  'druide.png': 'druide', 'druide_ours.png': 'druide', 'druide_felin.png': 'druide', 'druide_astrale.png': 'druide',
};

/** La maîtrise : un rang par tranche de 6 800 points d'expérience au-delà du niveau 10 (5 au plus). */
export const MASTERY_STEP = 6800;
export const MASTERY_MAX = 5;

export function masteryRank(p: HfProfile, cls: string): number {
  const extra = (p.classes[cls]?.xp ?? 0) - xpForLevel(MAX_LEVEL);
  return Math.max(0, Math.min(MASTERY_MAX, Math.floor(extra / MASTERY_STEP)));
}

/** Ce qu'il faut faire pour obtenir une tenue. */
export function tenueCondition(id: string, className: string): string {
  switch (id) {
    case 'braise': return `Vaincre Vulkhar avec le ${className}`;
    case 'ecaille': return `Vaincre Vhaeryx avec le ${className}`;
    case 'sable': return `Vaincre Yzhar avec le ${className}`;
    case 'givre': return `Vaincre Sarvok avec le ${className} (Nécropole céleste, bientôt)`;
    case 'or': return `Maîtrise ★★★ du ${className}`;
    default: return 'Portée dès le départ';
  }
}

/** Les tenues obtenues par une classe. Une classe qui a déjà gagné a vaincu les trois seigneurs. */
export function ownedTenues(p: HfProfile, cls: string): string[] {
  const lords = p.carnet?.cls[cls]?.lords ?? {};
  const won = classWon(p, cls);
  const got = ['origine'];
  if (won || (lords.vulkhar ?? 0) > 0) got.push('braise');
  if (won || (lords.vhaeryx ?? 0) > 0) got.push('ecaille');
  if (won || (lords.yzhar ?? 0) > 0) got.push('sable');
  if (masteryRank(p, cls) >= 3) got.push('or');
  return got;
}

/** La tenue portée par une classe (celle d'origine si la tenue choisie n'est pas, ou plus, obtenue). */
export function wornTenue(p: HfProfile & { tenue?: Record<string, string> }, cls: string): string {
  const t = p.tenue?.[cls];
  return t && ownedTenues(p, cls).includes(t) ? t : 'origine';
}

/** Le fichier d'un sprite dans une tenue (« voleur.png » → « tenue_braise_voleur.png »). */
export function dressedFile(file: string, tenue: string): string {
  return tenue === 'origine' || !HERO_FILES[file] ? file : `tenue_${tenue}_${file}`;
}
