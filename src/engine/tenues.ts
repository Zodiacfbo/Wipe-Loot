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
  { id: 'glas', name: 'Glas' },
  { id: 'suture', name: 'Suture' },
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

export interface MasteryInfo {
  /** Le rang (0 à 5), l'expérience gagnée dans le rang en cours et ce qu'il faut pour le suivant (0 au rang 5). */
  rank: number;
  into: number;
  needed: number;
}

/** La maîtrise d'une expérience totale (rang 0 tant que le niveau 10 n'est pas atteint). */
export function masteryOfXp(xp: number): MasteryInfo {
  const extra = Math.max(0, xp - xpForLevel(MAX_LEVEL));
  const rank = Math.min(MASTERY_MAX, Math.floor(extra / MASTERY_STEP));
  return rank >= MASTERY_MAX ? { rank, into: 0, needed: 0 } : { rank, into: extra - rank * MASTERY_STEP, needed: MASTERY_STEP };
}

export function masteryRank(p: HfProfile, cls: string): number {
  return masteryOfXp(p.classes[cls]?.xp ?? 0).rank;
}

/** Les récompenses de la maîtrise (docs/PROGRESSION.md §5), par rang. */
export const MASTERY_REWARDS = ['', 'La marque de maîtrise', 'Un cadre doré sur la tuile de la classe', 'La tenue Or du maître', 'Un liseré argenté sur les cartes en combat', 'Une aura autour du héros'];

/** Ce qu'il faut faire pour obtenir une tenue. */
export function tenueCondition(id: string, className: string): string {
  switch (id) {
    case 'braise': return `Vaincre Vulkhar avec le ${className}`;
    case 'ecaille': return `Vaincre Vhaeryx avec le ${className}`;
    case 'sable': return `Vaincre Yzhar avec le ${className}`;
    case 'glas': return `Vaincre le Sonneur de glas avec le ${className} (Nécropole céleste)`;
    case 'suture': return `Vaincre le Recouseur avec le ${className} (Nécropole céleste)`;
    case 'givre': return `Vaincre Sarvok avec le ${className} (Nécropole céleste)`;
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
  // La Nécropole céleste : un seigneur, une tenue (pas de raccourci par la victoire).
  if ((lords.sonneur ?? 0) > 0) got.push('glas');
  if ((lords.recouseur ?? 0) > 0) got.push('suture');
  if ((lords.sarvok ?? 0) > 0) got.push('givre');
  if (masteryRank(p, cls) >= 3) got.push('or');
  return got;
}

/** La tenue portée par une classe (celle d'origine si la tenue choisie n'est pas, ou plus, obtenue). */
export function wornTenue(p: HfProfile & { tenue?: Record<string, string> }, cls: string): string {
  const t = p.tenue?.[cls];
  return t && ownedTenues(p, cls).includes(t) ? t : 'origine';
}

/** Le légendaire visible (lot 3) : les objets dessinés sur le héros de chaque classe (tools/pixel/legendaires_sprites.py). */
const VEILLEUR = ['baton_veilleur', 'baton_veilleur_demo', 'baton_veilleur_druide'];
export const LEG_ITEMS: Record<string, string[]> = {
  guerrier: ['brisemonts'], mage: VEILLEUR, demoniste: VEILLEUR, druide: VEILLEUR, pretre: ['equinoxe'],
  voleur: ['sillon_orage'], paladin: ['aurore_ardente'], chasseur: ['corde_anciens'], chaman: ['marteau_ancetres'],
};
/** Les sprites qui ont leur version avec le légendaire (leg_<fichier>) : pas les formes Ours, Félin et astrale du Druide. */
export const LEG_FILES = ['guerrier.png', 'mage.png', 'demoniste.png', 'druide.png', 'pretre.png', 'pretre_ombre.png', 'voleur.png', 'paladin.png', 'chasseur.png', 'chaman.png'];

/** Le légendaire se voit-il sur le héros ? Il faut l'arme de la classe en main, et l'option de la garde-robe (oui par défaut). */
export function legendaryShown(p: { legHidden?: string[] }, cls: string, weapon: string | null | undefined): boolean {
  return !!weapon && (LEG_ITEMS[cls] ?? []).includes(weapon) && !(p.legHidden ?? []).includes(cls);
}

/** Le fichier d'un sprite dans une tenue (« voleur.png » → « tenue_braise_voleur.png »),
 *  avec le légendaire si `leg` (« tenue_braise_leg_voleur.png »). */
export function dressedFile(file: string, tenue: string, leg = false): string {
  if (!HERO_FILES[file]) return file;
  const f = leg && LEG_FILES.includes(file) ? `leg_${file}` : file;
  return tenue === 'origine' ? f : `tenue_${tenue}_${f}`;
}
