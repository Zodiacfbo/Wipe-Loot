import { describe, expect, it } from 'vitest';
import { afterCombatAction, chooseNode, leaveEvent, newRun, resolveEvent, startNextAct } from '../src/engine/run';
import { nextQuestStep, reachableIds, updateQuest } from '../src/engine/quests';
import { migrate } from '../src/engine/save';
import type { RunState } from '../src/engine/types';

const CLASSES = ['guerrier', 'mage', 'demoniste', 'druide', 'pretre', 'voleur', 'paladin', 'chasseur', 'chaman'];

/** La case marquée de la quête. */
function marked(run: RunState) {
  return run.map.nodes.find((n) => n.quest);
}

/** Entre dans une case depuis une case qui y mène. */
function enter(run: RunState, id: number): void {
  const node = run.map.nodes[id];
  run.position = node.floor === 0 ? null : run.map.nodes.find((n) => n.next.includes(id))!.id;
  run.screen = 'map';
  expect(chooseNode(run, id)).toBe(true);
}

function win(run: RunState): void {
  for (const e of run.combat!.enemies) e.dead = true;
  run.combat!.phase = 'victory';
  afterCombatAction(run);
}

describe('les quêtes légendaires sur la carte', () => {
  it('sous la difficulté 3 : rien n\'est marqué, et le choix de quête est le petit gain', () => {
    for (const cls of CLASSES) {
      const run = newRun(7, null, [], 2, cls);
      expect(marked(run), cls).toBeUndefined();
      expect(run.questTarget, cls).toBeNull();
    }
  });

  it('en difficulté 3 : l\'étape 1 est marquée entre les étapes 2 et 5 du chapitre I (Paladin : au chapitre II)', () => {
    for (const cls of CLASSES) {
      for (let seed = 1; seed <= 20; seed++) {
        const run = newRun(seed, null, [], 3, cls);
        const node = marked(run);
        if (cls === 'paladin') {
          expect(node, cls).toBeUndefined();
          expect(run.questTarget, cls).toEqual({ key: 'aurore:', node: null, act: 2 });
          continue;
        }
        expect(node, `${cls} ${seed}`).toBeDefined();
        expect(node!.floor).toBeGreaterThanOrEqual(1);
        expect(node!.floor).toBeLessThanOrEqual(4);
        expect(node!.type).toBe(nextQuestStep(run)!.kind === 'elite' ? 'elite' : 'event');
        expect(run.questTarget?.node).toBe(node!.id);
      }
    }
  });

  it('un légendaire déjà forgé (râtelier) : pas de quête', () => {
    const run = newRun(3, null, [], 5, 'guerrier', 'brisemonts');
    expect(marked(run)).toBeUndefined();
    expect(run.questTarget).toBeNull();
  });

  it('Guerrier : la forge révèle Krâgg plus loin, Krâgg vaincu passe à la reforge', () => {
    const run = newRun(5, null, [], 5, 'guerrier');
    const forge = marked(run)!;
    enter(run, forge.id);
    expect(run.screen).toBe('event');
    expect(run.eventId).toBe('forge');
    resolveEvent(run, 0);
    leaveEvent(run);
    expect(run.brisemonts).toBe('lame');
    const kragg = marked(run)!;
    expect(kragg.quest).toMatchObject({ kind: 'elite', id: 'kragg' });
    expect(kragg.floor).toBeGreaterThan(forge.floor);
    expect(reachableIds(run).has(kragg.id)).toBe(true);
    expect(run.questToast?.kind).toBe('next');
    enter(run, kragg.id);
    expect(run.encounter?.loot).toBe('kragg');
    win(run);
    expect(run.brisemonts).toBe('coeur');
    updateQuest(run, 'retour');
    expect(marked(run)).toBeUndefined();
    expect(run.questLost).toBe(false);
  });

  it('une étape évitée arrête la quête : plus rien de marqué, et Krâgg ne donne plus le Cœur', () => {
    const run = newRun(5, null, [], 5, 'guerrier');
    const forge = marked(run)!;
    // Une case du même étage que la forge, qui ne mène pas à elle.
    const other = run.map.nodes.find((n) => n.floor >= forge.floor && n.id !== forge.id && n.type !== 'boss' && !reachFrom(run, n.id).has(forge.id))!;
    enter(run, other.id);
    expect(run.questLost).toBe(true);
    expect(run.questToast?.kind).toBe('lost');
    expect(marked(run)).toBeUndefined();
  });

  it('une étape refusée arrête aussi la quête', () => {
    const run = newRun(5, null, [], 5, 'guerrier');
    enter(run, marked(run)!.id);
    resolveEvent(run, 2); // fouiller les décombres
    leaveEvent(run);
    expect(run.brisemonts).toBeNull();
    expect(run.questLost).toBe(true);
  });

  it('Voleur : Gorlok, puis Vossk est révélé', () => {
    const run = newRun(9, null, [], 5, 'voleur');
    const gorlok = marked(run)!;
    expect(gorlok.quest?.id).toBe('gorlok');
    enter(run, gorlok.id);
    win(run);
    expect(run.sillon).toBe('gauche');
    run.screen = 'reward';
    leaveReward(run);
    const vossk = marked(run);
    if (vossk) expect(vossk.quest?.id).toBe('vossk');
    else expect(run.questTarget).toMatchObject({ node: null, act: 2 }); // plus de place : il t'attendra au chapitre II
  });

  it('Prêtre : la chapelle au chapitre I, Ysolde marquée en arrivant au chapitre II', () => {
    const run = newRun(4, null, [], 5, 'pretre');
    enter(run, marked(run)!.id);
    resolveEvent(run, 2);
    leaveEvent(run);
    expect(run.equinoxe).toBe('baton');
    expect(run.questTarget).toEqual({ key: 'equinoxe:baton', node: null, act: 2 });
    expect(marked(run)).toBeUndefined();
    run.screen = 'act';
    startNextAct(run);
    const ysolde = marked(run)!;
    expect(ysolde.quest).toMatchObject({ kind: 'elite', id: 'ysolde' });
    expect(run.questLost).toBe(false);
  });

  it('une expédition de la version 30 garde l\'ancienne règle', () => {
    const run = newRun(1, null, [], 5, 'guerrier') as unknown as Record<string, unknown>;
    run.version = 30;
    delete run.questTarget;
    delete run.questLost;
    delete run.questToast;
    const back = migrate(JSON.parse(JSON.stringify(run)))!;
    expect(back.version).toBe(33);
    expect(back.questLost).toBe(false);
    expect(back.questTarget).toBeNull();
  });
});

/** Les cases atteignables depuis une case (elle comprise). */
function reachFrom(run: RunState, id: number): Set<number> {
  const seen = new Set([id]);
  const todo = [id];
  while (todo.length) for (const m of run.map.nodes[todo.pop()!].next) if (!seen.has(m)) { seen.add(m); todo.push(m); }
  return seen;
}

/** Quitte l'écran de butin (comme le bouton « Continuer »). */
function leaveReward(run: RunState): void {
  run.pendingItem = null;
  run.pendingAlts = [];
  run.pendingPotion = null;
  run.pendingSpell = null;
  run.rewardChoices = [];
  run.screen = 'map';
  updateQuest(run, 'retour');
}
