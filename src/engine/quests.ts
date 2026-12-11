// Les quêtes légendaires sur la carte (4 décembre 2026).
// À partir de la difficulté 3, l'étape 1 de la quête de ta classe est toujours sur la carte de son chapitre, en surbrillance.
// Une étape réussie révèle la suivante, placée sur une case encore atteignable : elle est garantie.
// Une étape évitée (ou refusée) arrête la quête pour cette expédition. Les étapes suivantes restent secrètes.
import { actDef, LAST_ACT } from './acts';
import type { Encounter } from './enemies';
import type { MapNode } from './map';
import { random } from './rng';
import type { RunState } from './types';

/** La quête légendaire s'ouvre à partir de cette difficulté. */
export const LEGENDARY_MIN_DIFFICULTY = 3;

/** L'état de la quête légendaire de chaque classe. */
export const LEGENDARY_QUEST = {
  guerrier: 'brisemonts', mage: 'veilleur', demoniste: 'veilleur', pretre: 'equinoxe', voleur: 'sillon', paladin: 'aurore', chasseur: 'corde', druide: 'veilleur', chaman: 'marteau',
} as Record<string, 'brisemonts' | 'veilleur' | 'equinoxe' | 'sillon' | 'aurore' | 'corde' | 'marteau'>;

/** Le nom du légendaire de chaque quête. */
export const LEGENDARY_NAME: Record<string, string> = {
  brisemonts: 'Brisemonts', veilleur: 'Bâton du Veilleur', equinoxe: 'Équinoxe', sillon: 'Sillon d\'orage',
  aurore: 'L\'Aurore ardente', corde: 'Corde-des-anciens', marteau: 'Le Marteau des ancêtres',
};

/** Une étape de quête : un événement ou un gardien à placer sur la carte, ou une étape sans case (feu de camp…). */
export interface QuestStep {
  /** La clé de l'étape (l'état de la quête) : quand elle change, l'étape est faite. */
  key: string;
  n: number;
  kind: 'event' | 'elite' | 'free';
  /** Id de l'événement, ou `loot` du gardien. */
  id: string;
  act: number;
  label: string;
}

/** Les événements qui sont des étapes de quête légendaire : ils n'arrivent que sur leur case marquée. */
export const QUEST_EVENTS = ['forge', 'chapelle', 'trappeur', 'cercle', 'reliquaire', 'observatoire', 'ventor', 'appel'];

const EVENT_LABEL: Record<string, string> = {
  forge: 'La forge éteinte', chapelle: 'La chapelle effondrée', trappeur: 'Le vieux trappeur', cercle: 'Le cercle des anciens',
  reliquaire: 'Le reliquaire profané', observatoire: 'L\'observatoire en ruine', ventor: 'Ventor, Prince des tempêtes', appel: 'L\'appel des éléments',
};

const ev = (key: string, n: number, id: string, act: number): QuestStep => ({ key, n, kind: 'event', id, act, label: EVENT_LABEL[id] });
const el = (key: string, n: number, id: string, act: number): QuestStep => ({ key, n, kind: 'elite', id, act, label: (eliteByLoot(id)?.name ?? id).split(',')[0] });
const free = (key: string, n: number, label: string): QuestStep => ({ key, n, kind: 'free', id: '', act: 0, label });

/** La prochaine étape de la quête légendaire de ta classe (null : pas de quête, ou elle est finie). */
export function nextQuestStep(run: RunState): QuestStep | null {
  const field = LEGENDARY_QUEST[run.classId ?? 'guerrier'];
  if (!field) return null;
  const s = (run[field] ?? null) as string | null;
  const k = `${field}:${s ?? ''}`;
  const camp = 'Feu de camp (chapitre II ou après)';
  switch (field) {
    case 'brisemonts': return !s ? ev(k, 1, 'forge', 1) : s === 'lame' ? el(k, 2, 'kragg', 1) : s === 'coeur' ? free(k, 3, camp) : null;
    case 'veilleur': return !s ? el(k, 1, 'zhaal', 1) : s === 'fragment' ? ev(k, 2, 'observatoire', 2) : s === 'tete' ? free(k, 3, camp) : null;
    case 'equinoxe': return !s ? ev(k, 1, 'chapelle', 1) : s === 'baton' ? el(k, 2, 'ysolde', 2) : s === 'larme' ? free(k, 3, 'Feu de camp') : null;
    case 'sillon': return !s ? el(k, 1, 'gorlok', 1) : s === 'gauche' ? el(k, 2, 'vossk', 1) : s === 'droit' ? el(k, 2, 'gorlok', 1) : s === 'deux' ? ev(k, 3, 'ventor', 2) : null;
    case 'aurore': return !s ? ev(k, 1, 'reliquaire', 2) : s === 'lame' ? el(k, 2, 'ossyrax', 2) : s === 'purifiee' ? free(k, 3, 'Feu de camp') : s === 'benie' ? free(k, 3, 'Un gardien d\'Irem') : null;
    case 'corde': return !s ? ev(k, 1, 'trappeur', 1) : s === 'bois' ? el(k, 2, 'trois_souffles', 2) : s === 'tendon' ? free(k, 3, 'Feu de camp') : null;
    case 'marteau': return !s ? ev(k, 1, 'cercle', 1) : s === 'tete' ? el(k, 2, 'skarn', 2) : s === 'manche' ? ev(k, 3, 'appel', 2) : null;
  }
  return null;
}

/** La quête de ta classe est-elle ouverte ? À partir de la difficulté 3, ou déjà commencée (expédition d'avant la règle), et pas arrêtée. */
export function legendaryOpen(run: RunState): boolean {
  if (run.questLost) return false;
  // Pas de quête légendaire dans la Nécropole céleste (le légendaire déjà forgé est emporté depuis le râtelier).
  if (run.expedition === 'necropole') return false;
  const field = LEGENDARY_QUEST[run.classId ?? 'guerrier'];
  if (field && run[field]) return true;
  return (run.difficulty ?? 0) >= LEGENDARY_MIN_DIFFICULTY;
}

/** Le gardien d'un chapitre, par son butin (`loot`). */
export function eliteByLoot(loot: string): Encounter | undefined {
  for (let a = 1; a <= LAST_ACT; a++) {
    const found = actDef(a).elites.find((e) => e.loot === loot);
    if (found) return found;
  }
  return undefined;
}

/** Les cases qu'on peut encore atteindre depuis la position (toute la carte avant le premier pas). */
export function reachableIds(run: RunState): Set<number> {
  const nodes = run.map.nodes;
  const start = run.position === null ? nodes.filter((n) => n.floor === 0).map((n) => n.id) : [...nodes[run.position].next];
  const seen = new Set<number>(start);
  const todo = [...start];
  while (todo.length) for (const m of nodes[todo.pop()!].next) if (!seen.has(m)) { seen.add(m); todo.push(m); }
  return seen;
}

/** Place une étape sur une case encore atteignable de la carte. Renvoie la case, ou null s'il n'y en a plus. */
function placeStep(run: RunState, step: QuestStep, first: boolean): MapNode | null {
  const nodes = run.map.nodes;
  const reach = reachableIds(run);
  const here = run.position === null ? -1 : nodes[run.position].floor;
  // L'étape 1 au début de la carte (étapes 2 à 5) ; une étape révélée plus loin, sans toucher l'avant-dernière étape (feux de camp) ni le seigneur.
  const lo = first ? 1 : here + 1;
  const hi = first ? 4 : run.map.floors - 3;
  const pool = nodes.filter((n) => reach.has(n.id) && n.floor >= lo && n.floor <= hi && !n.quest);
  const shops = nodes.filter((n) => n.type === 'shop').length;
  const loot = step.kind === 'elite' ? step.id : null;
  const eliteIdx = loot ? actDef(run.act).elites.findIndex((e) => e.loot === loot) : -1;
  const tiers: ((n: MapNode) => boolean)[] = [
    (n) => n.type === 'elite' && eliteIdx >= 0 && n.elite === eliteIdx, // le gardien est déjà là
    (n) => n.type === (step.kind === 'elite' ? 'elite' : 'event'),
    (n) => n.type === 'combat',
    (n) => n.type === 'event' || n.type === 'chest' || (n.type === 'shop' && shops > 1),
  ];
  for (const ok of tiers) {
    const choices = pool.filter(ok);
    if (!choices.length) continue;
    const node = choices[Math.floor(random(run) * choices.length)];
    node.type = step.kind === 'elite' ? 'elite' : 'event';
    if (step.kind === 'elite') {
      if (eliteIdx >= 0) node.elite = eliteIdx;
      else delete node.elite; // un gardien d'un autre chapitre : il t'a suivi
    } else {
      delete node.elite;
    }
    delete node.hint;
    node.quest = { kind: step.kind === 'elite' ? 'elite' : 'event', id: step.id, label: step.label };
    return node;
  }
  return null;
}

/**
 * Met la quête à jour : l'étape faite révèle la suivante, une étape évitée arrête la quête.
 * `moment` : 'carte' (nouvelle carte), 'pas' (le joueur vient d'entrer dans une case), 'retour' (retour sur la carte après la case).
 */
export function updateQuest(run: RunState, moment: 'carte' | 'pas' | 'retour'): void {
  if (!legendaryOpen(run)) {
    run.questTarget = null;
    return;
  }
  const step = nextQuestStep(run);
  const target = run.questTarget;
  const field = LEGENDARY_QUEST[run.classId ?? 'guerrier'];
  // L'étape est faite (ou la quête est finie) : la case perd sa marque, la suivante sera révélée.
  let revealed = false;
  if (target && (!step || step.key !== target.key)) {
    if (target.node !== null) delete run.map.nodes[target.node]?.quest;
    run.questTarget = null;
    revealed = true;
  }
  if (!step || step.kind === 'free') {
    run.questTarget = null;
    return;
  }
  const t = run.questTarget;
  if (t && t.node !== null) {
    const node = run.map.nodes[t.node];
    if (moment === 'pas' && run.position === t.node) return; // on y entre : l'événement ou le combat décidera
    // Visitée sans que la quête avance, ou devenue impossible à atteindre : la quête s'arrête.
    if (!node?.quest || run.position === t.node || !reachableIds(run).has(t.node)) {
      if (node) delete node.quest;
      stopQuest(run, step);
    }
    return;
  }
  // Pas encore placée : seulement dans son chapitre (ou au suivant, si elle n'a pas trouvé de place).
  const when = t?.act ?? step.act;
  if (when > run.act) {
    if (!t) {
      run.questTarget = { key: step.key, node: null, act: when };
      if (revealed) run.questToast = { kind: 'next', text: `${LEGENDARY_NAME[field]}, étape ${step.n} : ${step.label}. Elle t'attendra au chapitre ${roman(when)}.` };
    }
    return;
  }
  const node = placeStep(run, step, step.n === 1 && run.position === null);
  if (node) {
    run.questTarget = { key: step.key, node: node.id, act: run.act };
    run.questToast = { kind: 'next', text: `${LEGENDARY_NAME[field]}, étape ${step.n} : ${step.label}${step.kind === 'elite' ? ' t\'attend' : ''} à l'étape ${node.floor + 1}. Elle est marquée sur ta carte.` };
  } else if (step.n === 1 || run.act >= LAST_ACT) {
    stopQuest(run, step);
  } else {
    // Plus de place dans ce chapitre : l'étape t'attendra au suivant.
    run.questTarget = { key: step.key, node: null, act: run.act + 1 };
    run.questToast = { kind: 'next', text: `${LEGENDARY_NAME[field]}, étape ${step.n} : ${step.label}. Elle t'attendra au chapitre ${roman(run.act + 1)}.` };
  }
}

function roman(act: number): string {
  return ['', 'I', 'II', 'III', 'IV'][act] ?? String(act);
}

function stopQuest(run: RunState, step: QuestStep): void {
  run.questTarget = null;
  run.questLost = true;
  const field = LEGENDARY_QUEST[run.classId ?? 'guerrier'];
  run.questToast = { kind: 'lost', text: `${LEGENDARY_NAME[field]} : tu es passé à côté de l'étape ${step.n} (${step.label}). La quête s'arrête pour cette expédition.` };
}

/** La case de quête où le joueur vient d'entrer : l'événement ou le gardien qu'elle porte. */
export function questEncounter(node: MapNode): Encounter | null {
  return node.quest?.kind === 'elite' ? eliteByLoot(node.quest.id) ?? null : null;
}
