// Quel son pour quel moment (docs/MUSIQUE.md §15). Ce fichier ne joue rien : il choisit. Le lecteur est dans effets.ts.
// Les sons sont fabriqués par tools/musique/effets.py (version « douce ») et réunis dans public/sons/effets.mp3.
import { CARDS } from './engine/cards';
import { isEnraged } from './engine/combat';
import { ENEMIES } from './engine/enemies';
import { SPELLS } from './engine/spells';
import type { FxEvent, RunState } from './engine/types';

/** Où commence chaque son dans le fichier, et sa durée, en secondes (affiché par tools/musique/effets_vers_le_jeu.py). */
export const SONS = {
  carte: [0.1000, 0.169],
  pioche: [0.4500, 0.058],
  coup: [0.7000, 0.159],
  gros_coup: [1.0500, 0.632],
  lame: [1.8500, 0.149],
  bloque: [2.1500, 0.295],
  blocage: [2.6000, 0.372],
  recu: [3.1500, 0.239],
  soin: [3.5500, 1.012],
  bienfait: [4.7500, 0.746],
  malefice: [5.6500, 0.873],
  poison: [6.7000, 0.169],
  mort: [7.0499, 0.821],
  fin_tour: [8.0499, 0.446],
  interrompt: [8.6499, 0.585],
  dechaine: [9.3999, 2.060],
  flamme: [11.6499, 1.983],
  objet: [13.7999, 1.423],
  niveau: [15.3999, 1.924],
  feu: [17.4999, 0.499],
  givre: [18.1499, 0.890],
  ombre: [19.1999, 1.066],
  sacre: [20.4499, 1.521],
  nature: [22.1499, 0.759],
  arcane: [23.0999, 0.937],
  foudre: [24.1999, 0.689],
  bouton: [25.0499, 0.049],
  refus: [25.2499, 0.219],
  or: [25.6499, 0.353],
  potion: [26.1999, 0.270],
  repos: [26.6499, 1.973],
  enclume: [28.7999, 0.819],
} as const;
export type Son = keyof typeof SONS;

/** Les sons importants : la musique baisse un instant (niveau, durée en secondes). */
export const CREUX: Partial<Record<Son, [number, number]>> = {
  recu: [0.72, 0.15], gros_coup: [0.62, 0.25], mort: [0.72, 0.3], interrompt: [0.75, 0.25],
  dechaine: [0.4, 1.5], flamme: [0.4, 1.4], objet: [0.6, 0.7], niveau: [0.45, 1.3], repos: [0.6, 1.4],
};

const ECOLE: Record<string, Son> = { arcane: 'arcane', feu: 'feu', givre: 'givre', sacre: 'sacre', ombre: 'ombre' };
/** Les PV perdus à partir desquels un coup est « gros » (comme l'arrêt sur image de fx.ts). */
const GROS_COUP = 12;

/** Un sort ou une carte sans école : on se fie à son nom. */
function parNom(nom: string): Son | null {
  if (/éclair|foudr|orage|tonnerre|tempête|tellurique/i.test(nom)) return 'foudre';
  if (/lave|feu(?! de lune| stellaire)|flamm|ardent|combustion|incinér|immolation|conflagration|brûl/i.test(nom)) return 'feu';
  if (/givre|glac/i.test(nom)) return 'givre';
  if (/lun(e|aire)|stellaire|étoiles|arcan/i.test(nom)) return 'arcane';
  return null;
}

/** Le bruit que fait une carte quand elle touche. */
export function sonCarte(id: string): Son {
  const d = CARDS[id];
  if (!d) return 'coup';
  if (d.school) return ECOLE[d.school] ?? 'arcane';
  const nom = parNom(d.name);
  if (d.type === 'Sort') return nom ?? (d.classId === 'demoniste' ? 'ombre' : d.classId === 'druide' || d.classId === 'chaman' ? 'nature' : 'arcane');
  if (d.classId === 'chaman' && nom) return nom;
  if (/bouclier|marteau|poing|pied|percut|tir de recul|pistolet|semonce|commotion|tonnerre|charge/i.test(d.name)) return 'coup';
  return d.classId === 'chasseur' && !/hachette|morsure/i.test(d.name) ? 'coup' : 'lame';
}

/** Le bruit d'un sort de la barre quand il touche. */
export function sonSort(id: string): Son {
  const d = SPELLS[id];
  if (!d) return 'coup';
  return parNom(d.name) ?? (/pommeau|coup de pied|charge|fouet/i.test(d.name) ? 'coup' : /ombre|spirale|malédiction|abîme/i.test(d.name) ? 'ombre'
    : /jugement|lumière|foi|sacré/i.test(d.name) ? 'sacre' : /cyclone|sable/i.test(d.name) ? 'nature' : 'coup');
}

/** Les maléfices lancés par les ennemis (le nom affiché au-dessus du héros). */
const MALEFICES = new Set(Object.values(ENEMIES).flatMap((e) => JSON.stringify(e).match(/"kind":"curse"[^}]*?"label":"([^"]*)"/g) ?? []).map((s) => s.slice(s.lastIndexOf(':"') + 2, -1)));
const MAUVAIS_JOUEUR = /^(Folie|Affliction|Assommé|Égide −|Familier étourdi)/;
const MAUVAIS_ENNEMI = /^(Brûlure|Poison|Gel|Givré|Désarmé|Graine|Vendetta|Séduction|Apeuré|Asservi|Assommé|Contrôl|Incantation retardée|Marqué|Mouton|Purgé|Une couture|Suprématie brisée|Piège)/;
const PHASE = /mute|dragon|refait surface|se relève|se relèvent|Corps d'Yzhar|descend de son trône|se libère|se coud lui-même|se divise|Gardiens de glace/;
const SAUVE = /Ange gardien|Renaissance|Phylactère|Réincarnation|Pierre d'âme|Dernier serment/;
const BON = /Recraché|recrache|vulnérable|affaiblit|se rend|fêlée|Figé|Jugement|doublé|répond à ton appel|Tyran|Seigneur infernal|Forme d'Ombre/;

/** Un son à jouer : sa force (1 = normale) et sa hauteur (1 = normale). */
export interface Bruit { son: Son; force?: number; hauteur?: number }

/** Un ou plusieurs coups qui tombent en même temps (attaque de zone). `impact` : le bruit de la carte ou du sort joué ; `suite` : ce n'est pas son premier coup. */
export function sonsCoups(coups: Extract<FxEvent, { kind: 'hit' }>[], impact: Son, suite = false): Bruit[] {
  const pv = Math.max(...coups.map((h) => h.amount - h.blocked - (h.aegis ?? 0)));
  const pare = coups.some((h) => h.blocked + (h.aegis ?? 0) > 0);
  if (pv <= 0) return pare ? [{ son: 'bloque' }] : [];
  const out: Bruit[] = [];
  if (coups.some((h) => h.to === 'player')) {
    out.push(pv >= GROS_COUP ? { son: 'gros_coup', force: 0.8 } : { son: 'recu' });
    if (pv >= GROS_COUP) out.push({ son: 'recu' });
  } else if (impact === 'coup' || impact === 'lame') out.push({ son: impact }, ...(pv >= GROS_COUP ? [{ son: 'gros_coup' as Son, force: 0.6 }] : []));
  else out.push(suite ? { son: 'coup', force: 0.7 } : { son: impact }, ...(pv >= GROS_COUP ? [{ son: 'gros_coup' as Son, force: 0.45 }] : []));
  if (pare) out.push({ son: 'bloque', force: 0.5 });
  return out;
}

/** Tous les autres événements du combat. */
export function sonEvenement(ev: FxEvent): Bruit | null {
  switch (ev.kind) {
    case 'tick':
      if (!ev.amount) return ev.blocked || ev.aegis ? { son: 'bloque', force: 0.6 } : null;
      if (/explos|bombe/i.test(ev.label)) return { son: 'feu', force: 0.8 };
      if (/éclair|foudre|orage/i.test(ev.label)) return { son: 'foudre', force: 0.6 };
      return { son: 'poison' };
    case 'block': return { son: 'blocage', force: ev.who === 'player' ? 1 : 0.6 };
    case 'buff': {
      const mal = ev.who === 'player' ? MALEFICES.has(ev.label) || MAUVAIS_JOUEUR.test(ev.label) : MAUVAIS_ENNEMI.test(ev.label);
      // Un ennemi qui se renforce : le même bienfait, plus grave.
      return mal ? { son: 'malefice' } : ev.who === 'player' ? { son: 'bienfait' } : { son: 'bienfait', force: 0.8, hauteur: 0.75 };
    }
    case 'heal': return { son: 'soin', force: ev.to === 'player' ? 1 : 0.7, hauteur: ev.to === 'player' ? 1 : 0.75 };
    case 'interrupt': return { son: 'interrompt' };
    case 'death': return { son: 'mort' };
    case 'banner': return SAUVE.test(ev.text) ? { son: 'flamme' } : PHASE.test(ev.text) ? { son: 'dechaine' } : BON.test(ev.text) ? { son: 'bienfait' } : { son: 'malefice' };
    default: return null;
  }
}

/** Ce qu'on retient d'une expédition, pour entendre ce qui a changé après une action. */
export interface Etat { seed: number; or: number; objets: string[]; ameliorees: number; potions: number; flammeBrulee: boolean; dechaine: boolean }
export function etat(run: RunState | null | undefined): Etat | null {
  if (!run) return null;
  return {
    seed: run.seed, or: run.gold, objets: Object.values(run.equipment).filter(Boolean).map((o) => JSON.stringify(o)), ameliorees: run.deck.filter((c) => c.upgraded).length,
    potions: run.potions.filter(Boolean).length, flammeBrulee: !!run.combat?.riseNotice, dechaine: run.screen === 'combat' && !!run.combat && isEnraged(run.combat),
  };
}

/** Une Flamme qui te relève, un ennemi qui se déchaîne, l'or, une carte améliorée, un objet porté, une potion trouvée : dans l'ordre où on les entend. */
export function sonsChangement(a: Etat | null, b: Etat | null): Son[] {
  if (!a || !b || a.seed !== b.seed) return [];
  const out: Son[] = [];
  if (!a.flammeBrulee && b.flammeBrulee) out.push('flamme');
  if (!a.dechaine && b.dechaine) out.push('dechaine');
  if (a.or !== b.or) out.push('or');
  if (b.ameliorees > a.ameliorees) out.push('enclume');
  if (b.objets.some((o) => !a.objets.includes(o))) out.push('objet');
  if (b.potions > a.potions) out.push('potion');
  return out;
}
