// La Nécropole céleste : le Givremort, les contraintes de sa difficulté et les mécaniques de ses ennemis.
// Référence : docs/actes/NECROPOLE.md (§2.1, §3, §5 à §7)
// - Givremort : au début de chaque combat, ta première carte de chaque tour coûte 1 de plus (2 tours, 3 au niveau 6).
// - Niveau 9 : un sbire sur quatre se relève à la moitié de ses PV la première fois qu'il meurt.
// - Niveau 10 : la mécanique de chaque seigneur arrive un tour plus tôt.
// - Le Sonneur de glas et sa Cloche, le Recouseur et ses Abominations, l'Archiliche Sarvok et son armée.
import { damagePlayer, fx, livingEnemies, log, makeEnemy } from './actions';
import { CARDS } from './cards';
import { ENEMIES, intentAt } from './enemies';
import { random } from './rng';
import { SPELLS } from './spells';
import type { CombatState, EnemyState, Intent } from './types';

/** Les réglages de la Nécropole (repris par le bot et les tests). */
export const NECRO = {
  frost: 2, // tours de Givremort au début de chaque combat
  frostCold: 3, // au niveau 6 de la Nécropole
  riseShare: 0.25, // part des sbires qui se relèvent (niveau 9)
  clocheRepair: 2, // tours avant que la Cloche fêlée soit réparée
  sentinelleFree: 20, // dégâts en un tour pour libérer les cartes retenues
  twinHeal: 30,
  twinRage: 3,
  gruthakRejoin: 2, // tours avant qu'un morceau se recouse
  gruthakHeal: 20,
  charnierBlock: 3,
  charnierCorpses: 4, // cadavres comptés au plus
  matroneWraps: 3, // cartes emmaillotées en même temps au plus
  recouseurCut: 0.3,
  sewnStrike: 0.75, // coup d'une Abomination : la somme des coups cousus × 0,75 // sous 30 % : il se coud lui-même
  sarvokTurns: 4, // durée de la phase 1
  sarvokDeaths: 12,
  sarvokPhase3: 0.4,
  sarvokGuards: 3, // Gardiens de glace de la phase 3
  sarvokGuardHp: 28, // leurs PV (40 dans les combats ordinaires)
  sarvokGuardHit: 8, // leur coup (10 dans les combats ordinaires)
  dominationHit: 15,
  dominationBlock: 20,
  oeilHit: 8,
  oeilBlock: 10,
};

/** Les sbires du Recouseur (ce qu'il peut coudre). */
const SEWABLE = new Set(['momie_garde', 'assemblage', 'abomination']);
const GARDES = 'garde_trone';

/** Est-ce un combat de la Nécropole ? */
export function isNecro(c: CombatState): boolean {
  return (c.mods?.frost ?? 0) > 0;
}

/** Un ennemi est-il là (en vie, pas parti) ? */
function alive(c: CombatState, id: string): EnemyState | undefined {
  return c.enemies.find((e) => e.defId === id && !e.dead);
}

/** Les cadavres sur le terrain (morts, pas partis ni dispersés). */
function corpses(c: CombatState): EnemyState[] {
  return c.enemies.filter((e) => e.dead && !e.gone && !ENEMIES[e.defId].boss);
}

/** Ajoute un ennemi à côté d'un autre. */
function spawn(c: CombatState, id: string, near: EnemyState, hp?: number): EnemyState {
  const add = makeEnemy(c, id, hp);
  const i = c.enemies.indexOf(near);
  c.enemies.splice(i < 0 ? c.enemies.length : i, 0, add);
  return add;
}

// --- Le début du combat ---

/** Le Givremort, les sbires qui se relèveront, la hâte des seigneurs. */
export function necroStartCombat(c: CombatState): void {
  if (!isNecro(c)) return;
  const d = c.player.debuffs!;
  const frost = Math.max(0, (c.mods!.frost ?? 0) - (c.gear?.frostImmune ? 99 : 0));
  if (frost > 0) {
    d.impie = Math.max(d.impie, frost);
    log(c, `Givremort : ta première carte de chaque tour coûte 1 de plus (${frost} tours).`);
  }
  // Niveau 9 : un sbire sur quatre (au moins un s'il y en a quatre) se relèvera.
  if (c.mods!.undeadRise) {
    const minions = c.enemies.filter((e) => !ENEMIES[e.defId].boss && !ENEMIES[e.defId].elite && e.defId !== 'cloche');
    const n = Math.floor(minions.length * NECRO.riseShare + random(c) * 0.75);
    for (let k = 0; k < n && minions.length; k++) minions.splice(Math.floor(random(c) * minions.length), 1)[0].rise = true;
  }
  for (const e of c.enemies) {
    if (e.defId === 'sarvok') {
      e.untargetable = true;
      e.timer = NECRO.sarvokTurns - (c.mods!.lordHaste ? 1 : 0);
      e.deaths = 0;
    }
    if (e.defId === 'garde_trone') e.buffs.puissance += 1;
    if (e.defId === 'spectre_vent') e.intangible = false;
    // Niveau 10 : la mécanique du seigneur arrive un tour plus tôt.
    if (c.mods!.lordHaste && (e.defId === 'sonneur' || e.defId === 'recouseur')) {
      e.step = 1;
      e.intent = intentAt(ENEMIES[e.defId], 1);
    }
  }
  for (const e of c.enemies) necroFixIntent(c, e);
}

// --- Le tour du joueur ---

/** Au début de ton tour, après la pioche : la Sentinelle retient une carte, le Spectre change d'état. */
export function necroPlayerTurn(c: CombatState): void {
  if (!isNecro(c)) return;
  for (const e of livingEnemies(c)) {
    e.hurtThisTurn = 0;
    if (e.defId === 'sentinelle_pont') {
      const pool = c.hand.filter((k) => CARDS[k.id].type !== 'Statut' && !CARDS[k.id].unplayable);
      if (pool.length > 0) {
        const card = pool[Math.floor(random(c) * pool.length)];
        c.hand.splice(c.hand.indexOf(card), 1);
        (c.bound ??= []).push(card);
        fx(c, { kind: 'buff', who: e.uid, label: `Retient ${CARDS[card.id].name}` });
        log(c, `La Sentinelle retient ${CARDS[card.id].name}. Inflige-lui ${NECRO.sentinelleFree} dégâts ce tour-ci pour la libérer.`);
      }
    }
  }
}

/** À la fin de ton tour, avant la défausse : le Glas gèle ta main, les Larmes te blessent. */
export function necroEndTurn(c: CombatState): void {
  if (!isNecro(c)) return;
  const sonneur = alive(c, 'sonneur');
  if (sonneur && sonneur.intent.kind === 'necro' && sonneur.intent.act === 'glas') {
    const cloche = c.enemies.find((e) => e.defId === 'cloche');
    if (cloche && (cloche.cracked ?? 0) > 0) {
      (c.necroMarks ??= {}).glasSkipped = (c.necroMarks.glasSkipped ?? 0) + 1;
      log(c, 'La Cloche est fêlée : le Glas ne sonne pas.');
    } else {
      const frozen = c.hand.filter((k) => !k.gele && CARDS[k.id].type !== 'Statut');
      for (const k of frozen) k.gele = true;
      sonneur.buffs.puissance += frozen.length;
      (c.necroMarks ??= {}).glas = (c.necroMarks.glas ?? 0) + 1;
      fx(c, { kind: 'banner', text: frozen.length ? `Le Glas : ${frozen.length} carte${frozen.length > 1 ? 's' : ''} gelée${frozen.length > 1 ? 's' : ''}` : 'Le Glas sonne : ta main est vide' });
      if (frozen.length) fx(c, { kind: 'buff', who: sonneur.uid, label: `Puissance +${frozen.length}` });
      log(c, `Le Glas sonne : ${frozen.length} carte${frozen.length > 1 ? 's' : ''} de ta main gèle${frozen.length > 1 ? 'nt' : ''} (+1 coût), le Sonneur gagne ${frozen.length} Puissance.`);
    }
  }
  const tears = c.hand.filter((k) => k.id === 'larme').length;
  if (tears > 0 && c.phase === 'player') {
    fx(c, { kind: 'tick', who: 'player', amount: tears, label: 'Larmes' });
    log(c, `Les Larmes te glacent : ${tears} PV perdu${tears > 1 ? 's' : ''}.`);
    damagePlayer(c, tears, false);
  }
}

// --- Le tour des ennemis ---

/** Au début de son tour. Renvoie true s'il ne fait rien d'autre (Cloche fêlée, Sonneur qui la répare, morceau recousu). */
export function necroEnemyStart(c: CombatState, e: EnemyState): boolean {
  if (!isNecro(c)) return false;
  switch (e.defId) {
    case 'cloche':
      if ((e.cracked ?? 0) > 0) {
        e.cracked! -= 1;
        if (e.cracked === 0) {
          e.hp = e.maxHp;
          e.untargetable = false;
          fx(c, { kind: 'buff', who: e.uid, label: 'Réparée' });
          log(c, 'La Cloche est réparée.');
        } else {
          e.untargetable = true;
        }
      }
      necroFixIntent(c, e);
      return true;
    case 'spectre_vent':
      e.intangible = !e.intangible;
      if (e.intangible) log(c, 'Le Spectre du vent devient intangible : tes Attaques le traversent.');
      return false;
    case 'charnier': {
      // 4 cadavres comptent au plus (sinon les rats morts le rendraient intuable).
      const n = Math.min(NECRO.charnierCorpses, corpses(c).length);
      if (n > 0) {
        e.block += NECRO.charnierBlock * n;
        fx(c, { kind: 'block', who: e.uid, amount: NECRO.charnierBlock * n });
        log(c, `Les cadavres protègent le Gardien du charnier (+${NECRO.charnierBlock * n} blocage).`);
      }
      return false;
    }
    case 'morceau': {
      e.rejoin = (e.rejoin ?? NECRO.gruthakRejoin) - 1;
      const g = alive(c, 'gruthak');
      if (e.rejoin <= 0 && g) {
        e.dead = true;
        e.gone = true;
        const healed = Math.min(NECRO.gruthakHeal, g.maxHp - g.hp);
        g.hp += healed;
        fx(c, { kind: 'death', who: e.uid });
        fx(c, { kind: 'heal', from: e.uid, to: g.uid, amount: healed });
        log(c, `Le morceau se recoud à Gruthak : +${healed} PV. « Encore un morceau pour la collection ! »`);
        return true;
      }
      necroFixIntent(c, e);
      return false;
    }
    case 'sarvok':
      if ((e.phase ?? 1) === 1) e.untargetable = true;
      return false;
    case 'sonneur': {
      // Le Glas annoncé avec une Cloche fêlée : il perd son tour à la réparer.
      const cloche = c.enemies.find((x) => x.defId === 'cloche');
      if (e.intent.kind === 'necro' && e.intent.act === 'glas' && cloche && (cloche.cracked ?? 0) > 0) {
        log(c, 'Le Sonneur perd son tour à soutenir sa Cloche fêlée.');
        return true;
      }
      return false;
    }
  }
  return false;
}

/** Après le tour des ennemis : la phase 1 de Sarvok avance. */
export function necroEnemyEnd(c: CombatState): void {
  if (!isNecro(c)) return;
  const s = alive(c, 'sarvok');
  if (s && (s.phase ?? 1) === 1) {
    s.timer = (s.timer ?? NECRO.sarvokTurns) - 1;
    if (s.timer <= 0) sarvokPhase2(c, s);
  }
  for (const e of livingEnemies(c)) necroFixIntent(c, e);
}

function sarvokPhase2(c: CombatState, s: EnemyState): void {
  s.phase = 2;
  s.untargetable = false;
  s.step = 0;
  s.intent = intentAt(ENEMIES.sarvok, 0, 2);
  fx(c, { kind: 'banner', text: 'Sarvok descend de son trône !' });
  log(c, 'L\'armée est tombée : l\'Archiliche Sarvok se lève et entre dans le combat.');
}

/** Résout une intention propre à la Nécropole. */
export function necroIntent(c: CombatState, e: EnemyState, i: Extract<Intent, { kind: 'necro' }>): void {
  switch (i.act) {
    case 'glas': {
      // Le gel de la main a eu lieu à la fin de ton tour ; sous 50 %, il appelle 2 Squelettes.
      if (e.hp < e.maxHp / 2) {
        for (let k = 0; k < 2; k++) spawn(c, 'squelette_pont', e);
        fx(c, { kind: 'buff', who: e.uid, label: 'Appelle les morts' });
        log(c, 'Le Glas réveille deux Squelettes des ponts.');
      } else {
        log(c, 'Le Glas résonne sur les ponts.');
      }
      break;
    }
    case 'couture': {
      const pair = (e.stitch ?? []).map((uid) => c.enemies.find((x) => x.uid === uid && !x.dead)).filter((x): x is EnemyState => !!x);
      if (pair.length < 2) {
        // Plus assez de sbires : un seul Assemblage sort de ses cuves (tuer les sbires doit payer).
        spawn(c, 'assemblage', e);
        fx(c, { kind: 'buff', who: e.uid, label: 'Sort de ses cuves' });
        log(c, 'Le Recouseur sort un Assemblage de ses cuves.');
      } else {
        sew(c, e, pair[0], pair[1]);
      }
      e.stitch = undefined;
      break;
    }
    case 'injection': {
      const pool = livingEnemies(c).filter((x) => x !== e && x.hp < x.maxHp && !x.noHeal);
      if (pool.length === 0) { log(c, 'Le Recouseur prépare une injection, sans patient.'); break; }
      const t = pool.reduce((a, b) => (a.hp / a.maxHp <= b.hp / b.maxHp ? a : b));
      const healed = Math.min(20, t.maxHp - t.hp);
      t.hp += healed;
      fx(c, { kind: 'heal', from: e.uid, to: t.uid, amount: healed });
      log(c, `Le Recouseur injecte ${t.name} : +${healed} PV.`);
      break;
    }
    case 'embaumer': {
      const pool = livingEnemies(c).filter((x) => x !== e);
      if (!pool.length) {
        // Seul, il ne s'embaume plus lui-même (combat sans fin) : il frappe au scalpel.
        const dmg = 7 + e.buffs.puissance;
        fx(c, { kind: 'hit', from: e.uid, to: 'player', amount: dmg, blocked: Math.min(c.player.block, dmg), ranged: false });
        damagePlayer(c, dmg, true);
        log(c, `${e.name}, sans allié à embaumer, frappe au scalpel : ${dmg} dégâts.`);
        break;
      }
      const t = pool[Math.floor(random(c) * pool.length)];
      t.block += 12;
      t.maxHp += 4;
      t.hp += 4;
      fx(c, { kind: 'block', who: t.uid, amount: 12 });
      log(c, `L'Embaumeur embaume ${t.name} : +12 blocage, +4 PV max.`);
      break;
    }
    case 'devorer': {
      const body = corpses(c)[0];
      if (!body) {
        // Pas de cadavre : elle griffe.
        const dmg = 7 + e.buffs.puissance;
        fx(c, { kind: 'hit', from: e.uid, to: 'player', amount: dmg, blocked: Math.min(c.player.block, dmg), ranged: false });
        damagePlayer(c, dmg, true);
        log(c, `${e.name}, sans rien à dévorer, griffe : ${dmg} dégâts.`);
        break;
      }
      body.gone = true;
      e.hp += 8;
      e.maxHp += 8;
      e.buffs.puissance += 1;
      fx(c, { kind: 'buff', who: e.uid, label: 'Dévore : +8 PV, Puissance +1' });
      log(c, `${e.name} dévore le cadavre de ${body.name} : +8 PV, +1 Puissance.`);
      break;
    }
    case 'drain': {
      const dmg = (i.dmg ?? 6) + e.buffs.puissance;
      fx(c, { kind: 'hit', from: e.uid, to: 'player', amount: dmg, blocked: Math.min(c.player.block, dmg), ranged: true });
      damagePlayer(c, dmg, true);
      const s = alive(c, 'sarvok');
      if (s) {
        const healed = Math.min(6, s.maxHp - s.hp);
        s.hp += healed;
        if (healed) fx(c, { kind: 'heal', from: e.uid, to: s.uid, amount: healed });
      }
      log(c, `${e.name} draine ta vie : ${dmg} dégâts${s ? ', Sarvok récupère 6 PV' : ''}.`);
      break;
    }
    case 'relever': {
      const body = corpses(c).find((x) => x !== e);
      if (!body) { log(c, 'Le Nécromancien ne trouve aucun mort à relever.'); break; }
      body.dead = false;
      body.hp = Math.ceil(body.maxHp / 2);
      body.step = 0;
      body.buffs = { puissance: 0, demoralise: 0, ralenti: 0, armureFracassee: 0, saignement: 0, saignementTours: 0 };
      body.intent = intentAt(ENEMIES[body.defId], 0);
      fx(c, { kind: 'buff', who: body.uid, label: 'Se relève !' });
      log(c, `Le Nécromancien relève ${body.name} (${body.hp} PV).`);
      break;
    }
    case 'retourner': {
      const card = c.draw.shift();
      if (!card) { log(c, 'L\'Œil ne trouve rien à retourner.'); break; }
      c.exhaust.push(card);
      const def = CARDS[card.id];
      if (def.type === 'Attaque') {
        const dmg = NECRO.oeilHit + e.buffs.puissance;
        fx(c, { kind: 'hit', from: e.uid, to: 'player', amount: dmg, blocked: Math.min(c.player.block, dmg), ranged: true });
        damagePlayer(c, dmg, true);
        log(c, `L'Œil retourne ${def.name} contre toi : ${dmg} dégâts. La carte est Épuisée.`);
      } else {
        e.block += NECRO.oeilBlock;
        fx(c, { kind: 'block', who: e.uid, amount: NECRO.oeilBlock });
        log(c, `L'Œil retourne ${def.name} : il gagne ${NECRO.oeilBlock} blocage. La carte est Épuisée.`);
      }
      break;
    }
    case 'domination': {
      const pool = c.spells.filter((s) => SPELLS[s.id] && s.cooldown < 999);
      if (pool.length === 0) { log(c, 'Sarvok cherche un sort à voler, en vain.'); break; }
      const s = pool.reduce((a, b) => (SPELLS[b.id].cost > SPELLS[a.id].cost ? b : a));
      s.cooldown = Math.max(s.cooldown, 3);
      (c.necroMarks ??= {}).stolen = (c.necroMarks.stolen ?? 0) + 1;
      const def = SPELLS[s.id];
      fx(c, { kind: 'banner', text: `Domination : ${def.name}` });
      if (['bouclier', 'coeur', 'hausse'].includes(def.icon)) {
        e.block += NECRO.dominationBlock;
        fx(c, { kind: 'block', who: e.uid, amount: NECRO.dominationBlock });
        log(c, `Sarvok s'empare de ${def.name} (recharge 3 tours) et s'en protège : +${NECRO.dominationBlock} blocage.`);
      } else {
        const dmg = NECRO.dominationHit + e.buffs.puissance;
        fx(c, { kind: 'hit', from: e.uid, to: 'player', amount: dmg, blocked: Math.min(c.player.block, dmg), ranged: true });
        damagePlayer(c, dmg, true);
        log(c, `Sarvok s'empare de ${def.name} (recharge 3 tours) et le lance contre toi : ${dmg} dégâts.`);
      }
      break;
    }
    case 'detonation': {
      const pool = c.hand.filter((k) => k.id !== 'larme');
      if (pool.length) {
        const card = pool[Math.floor(random(c) * pool.length)];
        c.hand.splice(c.hand.indexOf(card), 1);
        c.exhaust.push(card);
        log(c, `Détonation de mana : ${CARDS[card.id].name} est Épuisée.`);
      }
      const dmg = (i.dmg ?? 6) + e.buffs.puissance;
      fx(c, { kind: 'tick', who: 'player', amount: dmg, label: 'Détonation' });
      damagePlayer(c, dmg, false);
      break;
    }
  }
}

/** La Couture : deux sbires deviennent une Abomination (PV restants et coups additionnés). */
function sew(c: CombatState, r: EnemyState, a: EnemyState, b: EnemyState): void {
  const hp = a.hp + b.hp;
  const abom = spawn(c, 'abomination', a, hp);
  abom.maxHp = Math.max(hp, a.maxHp + b.maxHp - (a.maxHp - a.hp) - (b.maxHp - b.hp));
  abom.hp = hp;
  abom.sewn = [...(a.sewn ?? [a.defId]), ...(b.sewn ?? [b.defId])];
  abom.buffs.puissance = a.buffs.puissance + b.buffs.puissance;
  for (const x of [a, b]) {
    x.dead = true;
    x.gone = true;
    fx(c, { kind: 'death', who: x.uid });
  }
  necroFixIntent(c, abom);
  (c.necroMarks ??= {}).sewn = (c.necroMarks.sewn ?? 0) + 1;
  fx(c, { kind: 'banner', text: 'Une Abomination est cousue !' });
  log(c, `Le Recouseur coud ${a.name} et ${b.name} : une Abomination de ${hp} PV.`);
  void r;
}

/** Les dégâts d'un coup de sbire, pour additionner ceux d'une Abomination. */
function strikeOf(id: string): number {
  const def = ENEMIES[id];
  const hits = def.cycle.filter((x) => x.kind === 'attack') as Extract<Intent, { kind: 'attack' }>[];
  return hits.length ? Math.max(...hits.map((x) => x.dmg * (x.times ?? 1))) : 0;
}

/** Ajuste l'intention annoncée (après chaque changement d'étape). */
export function necroFixIntent(c: CombatState, e: EnemyState): void {
  if (e.dead) return;
  if (e.defId === 'abomination') {
    // Les coups des morceaux cousus, à 75 % (ils frappent moins bien ensemble).
    const dmg = Math.round((e.sewn ?? []).reduce((a, id) => a + strikeOf(id), 0) * NECRO.sewnStrike);
    e.intent = { kind: 'attack', dmg, label: 'Coups cousus' };
  }
  // Les Gardiens appelés par Sarvok frappent moins fort que ceux des combats ordinaires.
  if (e.defId === 'gardien_glace' && e.resist && e.intent.kind === 'attack') e.intent = { ...e.intent, dmg: NECRO.sarvokGuardHit };
  if (e.defId === 'cloche') {
    const s = alive(c, 'sonneur');
    const label = (e.cracked ?? 0) > 0 ? `Fêlée (${e.cracked} tour${e.cracked! > 1 ? 's' : ''})` : s ? glasLabel(s) : 'Se tait';
    e.intent = { kind: 'idle', label };
  }
  if (e.defId === 'recouseur' && e.intent.kind === 'necro' && e.intent.act === 'couture' && !e.stitch) {
    const pool = livingEnemies(c).filter((x) => SEWABLE.has(x.defId));
    if (pool.length >= 2) {
      const picks = [...pool].sort((x, y) => y.hp - x.hp).slice(0, 2);
      e.stitch = picks.map((x) => x.uid);
    }
  }
  // Sarvok, phase 3 : la Domination tous les 2 tours.
  if (e.defId === 'sarvok' && (e.phase ?? 1) === 3) {
    e.intent = e.step % 2 === 0
      ? { kind: 'necro', act: 'domination', label: 'Domination', uninterruptible: true }
      : { kind: 'attack', dmg: 18, label: 'Éclair de givre', cast: 'Éclair de givre' };
  }
}

/** « ⏳ Glas dans 2 tours » : le compte à rebours affiché au-dessus de la Cloche. */
export function glasIn(s: EnemyState): number {
  const def = ENEMIES.sonneur;
  for (let k = 0; k < def.cycle.length; k++) {
    const i = intentAt(def, s.step + k);
    if (i.kind === 'necro' && i.act === 'glas') return k;
  }
  return 0;
}
function glasLabel(s: EnemyState): string {
  const n = glasIn(s);
  return n === 0 ? 'Glas à la fin de ce tour' : `Glas dans ${n} tour${n > 1 ? 's' : ''}`;
}

// --- Les dégâts ---

/** Le multiplicateur des dégâts que tu infliges (0 : le coup ne passe pas). */
export function necroDamageMult(c: CombatState, target: EnemyState, spell: boolean): number {
  if (!isNecro(c)) return 1;
  let m = 1;
  if (target.defId === 'spectre_vent' && target.intangible && !spell) return 0;
  if (target.defId === 'archer_os' && !spell && livingEnemies(c).some((o) => o !== target)) m *= 0.75;
  if (target.defId === 'recouseur' && target.intent.kind === 'necro' && target.intent.act === 'couture' && (target.phase ?? 1) === 1) m *= 1.5;
  if (target.defId === 'sarvok' && (target.phase ?? 1) === 3 && livingEnemies(c).filter((o) => o.defId === 'gardien_glace').length >= 2) m *= 0.5;
  // Les Attaques bénies à la chapelle des Veilleurs : +3 contre les Morts-vivants (voir run.ts, blessedBonus).
  return m;
}

/** Les dégâts sont-ils refusés (Cloche fêlée, Sarvok sur son trône) ? */
export function necroNoDamage(c: CombatState, target: EnemyState): boolean {
  if (target.defId === 'cloche' && (target.cracked ?? 0) > 0) return true;
  if (target.defId === 'sarvok' && (target.phase ?? 1) === 1) {
    log(c, 'Sarvok est hors d\'atteinte sur son trône.');
    return true;
  }
  return false;
}

/** Après des dégâts sur un ennemi encore en vie : coutures de Gruthak, Vaelith, les phases du Recouseur et de Sarvok. */
export function necroAfterDamage(c: CombatState, target: EnemyState, lost: number): boolean {
  if (!isNecro(c)) return false;
  target.hurtThisTurn = (target.hurtThisTurn ?? 0) + lost;
  if (target.defId === 'sentinelle_pont' && (target.hurtThisTurn ?? 0) >= NECRO.sentinelleFree && c.bound?.length && !c.enemyActing) {
    const back = c.bound.splice(0);
    c.hand.push(...back);
    fx(c, { kind: 'buff', who: target.uid, label: 'Lâche prise' });
    log(c, `La Sentinelle lâche prise : ${back.length} carte${back.length > 1 ? 's reviennent' : ' revient'} dans ta main.`);
  }
  if (target.defId === 'gruthak' && target.hp > 0) {
    const ratio = target.hp / target.maxHp;
    const due = ratio <= 0.25 ? 3 : ratio <= 0.5 ? 2 : ratio <= 0.75 ? 1 : 0;
    while ((target.seams ?? 0) < due) {
      target.seams = (target.seams ?? 0) + 1;
      const m = spawn(c, 'morceau', target);
      m.rejoin = NECRO.gruthakRejoin;
      fx(c, { kind: 'buff', who: target.uid, label: 'Une couture lâche !' });
      log(c, 'Une couture de Gruthak lâche : un morceau tombe et rampe vers lui.');
    }
  }
  if (target.defId === 'vaelith' && target.hp > 0 && target.hp < target.maxHp / 2) {
    for (const e of c.enemies) {
      if (e.dead) continue;
      e.dead = true;
      e.gone = true;
      fx(c, { kind: 'death', who: e.uid });
    }
    c.vaelithFreed = true;
    fx(c, { kind: 'banner', text: 'Vaelith se libère !' });
    log(c, 'Vaelith brise la glace qui la tenait : elle baisse son arme et te remercie.');
    if (c.phase === 'player') c.phase = 'victory';
    return true;
  }
  if (target.defId === 'recouseur' && (target.phase ?? 1) === 1 && target.hp > 0 && target.hp < target.maxHp * NECRO.recouseurCut) {
    const abom = livingEnemies(c).filter((x) => x.defId === 'abomination').sort((a, b) => b.hp - a.hp)[0];
    target.phase = 2;
    target.step = 0;
    target.stitch = undefined;
    if (abom) {
      target.hp += abom.hp;
      target.maxHp = Math.max(target.maxHp, target.hp);
      target.buffs.puissance += Math.floor(strikeOf('abomination') + (abom.sewn ?? []).reduce((a, id) => a + strikeOf(id), 0) / 3);
      abom.dead = true;
      abom.gone = true;
      fx(c, { kind: 'death', who: abom.uid });
      log(c, `Le Recouseur se coud lui-même à son Abomination : +${abom.hp} PV.`);
    } else {
      log(c, 'Le Recouseur, à bout de fil, se recoud lui-même.');
    }
    target.intent = intentAt(ENEMIES.recouseur, 0, 2);
    fx(c, { kind: 'banner', text: 'Le Recouseur se coud lui-même !' });
  }
  if (target.defId === 'sarvok' && (target.phase ?? 1) === 2 && target.hp > 0 && target.hp < target.maxHp * NECRO.sarvokPhase3) {
    target.phase = 3;
    target.step = 0;
    // Trois Gardiens mixtes : un résiste aux Attaques, un aux Sorts, le dernier à rien (chaque classe a une cible à sa portée).
    const kinds = ['attaques', 'sorts', 'aucune'] as const;
    for (let k = 0; k < NECRO.sarvokGuards; k++) {
      const g = spawn(c, 'gardien_glace', target, NECRO.sarvokGuardHp);
      g.resist = kinds[k % kinds.length];
      necroFixIntent(c, g);
    }
    necroFixIntent(c, target);
    fx(c, { kind: 'banner', text: 'Les Gardiens de glace se dressent !' });
    log(c, 'Sarvok appelle trois Gardiens de glace (l\'un résiste aux Attaques, un autre aux Sorts) : tant que deux au moins tiennent, il subit moitié moins de dégâts.');
  }
  return false;
}

/** Avant la mort : la Cloche se fêle, un mort se relève (niveau 9). Renvoie true s'il ne meurt pas. */
export function necroPreventDeath(c: CombatState, target: EnemyState): boolean {
  if (target.defId === 'cloche' && c.enemies.some((e) => e.defId === 'sonneur' && !e.dead)) {
    target.hp = 0;
    target.cracked = NECRO.clocheRepair;
    target.untargetable = true;
    target.block = 0;
    necroFixIntent(c, target);
    fx(c, { kind: 'banner', text: 'La Cloche est fêlée !' });
    log(c, `La Cloche se fêle : le prochain Glas ne sonnera pas (réparée dans ${NECRO.clocheRepair} tours).`);
    return true;
  }
  if (target.rise) {
    target.rise = false;
    target.hp = Math.ceil(target.maxHp / 2);
    target.block = 0;
    fx(c, { kind: 'buff', who: target.uid, label: 'Se relève !' });
    log(c, `${target.name} se relève (${target.hp} PV) !`);
    return true;
  }
  return false;
}

/** À la mort d'un ennemi de la Nécropole. */
export function necroOnDeath(c: CombatState, target: EnemyState): void {
  if (!isNecro(c)) return;
  const sarvok = alive(c, 'sarvok');
  if (sarvok && (sarvok.phase ?? 1) === 1 && target !== sarvok) {
    sarvok.deaths = (sarvok.deaths ?? 0) + 1;
    if (sarvok.deaths >= NECRO.sarvokDeaths) sarvokPhase2(c, sarvok);
  }
  if (target.defId === 'jumeau_suaire') {
    const twin = alive(c, 'jumeau_suaire');
    if (twin) {
      const healed = Math.min(NECRO.twinHeal, twin.maxHp - twin.hp);
      twin.hp += healed;
      twin.buffs.puissance += NECRO.twinRage;
      fx(c, { kind: 'heal', from: twin.uid, to: twin.uid, amount: healed });
      fx(c, { kind: 'buff', who: twin.uid, label: 'Enragé !' });
      log(c, `L'autre Jumeau hurle : +${healed} PV, +${NECRO.twinRage} Puissance.`);
    }
  }
  if (target.defId === GARDES) {
    for (const o of livingEnemies(c)) if (o.defId === GARDES && o.buffs.puissance > 0) o.buffs.puissance -= 1;
  }
  // Le Sonneur tombe : sa Cloche se tait pour de bon.
  if (target.defId === 'sonneur') {
    for (const e of c.enemies) {
      if (e.defId !== 'cloche' || e.dead) continue;
      e.dead = true;
      e.gone = true;
      fx(c, { kind: 'death', who: e.uid });
    }
  }
  // Gruthak tombe : ses morceaux aussi.
  if (target.defId === 'gruthak') {
    for (const e of c.enemies) {
      if (e.defId !== 'morceau' || e.dead) continue;
      e.dead = true;
      e.gone = true;
      fx(c, { kind: 'death', who: e.uid });
    }
  }
  // La Matrone ou la Sentinelle tombe : les cartes retenues reviennent.
  if ((target.defId === 'matrone' || target.defId === 'sentinelle_pont') && c.bound?.length) {
    const back = c.bound.splice(0);
    c.discard.push(...back);
    log(c, `${target.name} tombe : ${back.length} carte${back.length > 1 ? 's reviennent' : ' revient'} dans ta défausse.`);
  }
  // La Matrone : ses Momies tombées, elle rend les cartes emmaillotées.
  if (target.defId === 'momie_garde' && alive(c, 'matrone') && !alive(c, 'momie_garde') && c.bound?.length) {
    const back = c.bound.splice(0);
    c.discard.push(...back);
    log(c, `Les bandelettes tombent : ${back.length} carte${back.length > 1 ? 's reviennent' : ' revient'} dans ta défausse.`);
  }
}

/** La Matrone emmaillote une carte de ta pioche (au début de son tour, tant qu'une de ses Momies vit). */
export function matroneWrap(c: CombatState, e: EnemyState): void {
  if (e.defId !== 'matrone' || !alive(c, 'momie_garde') || (c.bound?.length ?? 0) >= NECRO.matroneWraps) return;
  const pile = c.draw.length ? c.draw : c.discard;
  const pool = pile.filter((k) => CARDS[k.id].type !== 'Statut');
  if (!pool.length) return;
  const card = pool[Math.floor(random(c) * pool.length)];
  pile.splice(pile.indexOf(card), 1);
  (c.bound ??= []).push(card);
  fx(c, { kind: 'buff', who: e.uid, label: `Emmaillote ${CARDS[card.id].name}` });
  log(c, `La Matrone emmaillote ${CARDS[card.id].name} : injouable tant que ses Momies vivent.`);
}

/** Une carte de zone disperse les cadavres (Gardien du charnier, Goule). */
export function disperseCorpses(c: CombatState): void {
  if (!isNecro(c)) return;
  const bodies = corpses(c);
  if (!bodies.length) return;
  for (const b of bodies) b.gone = true;
  if (alive(c, 'charnier')) log(c, 'Ton attaque de zone disperse les cadavres.');
}

// --- Le texte des intentions ---

/** Ce que fait une intention de la Nécropole, en une phrase. */
export function necroIntentText(c: CombatState, e: EnemyState, i: Extract<Intent, { kind: 'necro' }>): string {
  switch (i.act) {
    case 'glas': {
      const cloche = c.enemies.find((x) => x.defId === 'cloche');
      if (cloche && (cloche.cracked ?? 0) > 0) return 'La Cloche est fêlée : le Glas ne sonnera pas';
      return `À la fin de ton tour, les cartes restées dans ta main gèlent (+1 coût) et il gagne 1 Puissance par carte${e.hp < e.maxHp / 2 ? ' ; il appelle 2 Squelettes' : ''}`;
    }
    case 'couture': {
      const names = (e.stitch ?? []).map((uid) => c.enemies.find((x) => x.uid === uid)?.name).filter(Boolean);
      return names.length === 2 ? `Coud ${names[0]} et ${names[1]} en une Abomination. Il subit +50 % de dégâts ce tour-ci` : 'Sort deux Assemblages de ses cuves';
    }
    case 'injection': return 'Soigne le sbire le plus blessé de 20 PV';
    case 'embaumer': return 'Un allié gagne 12 blocage et 4 PV max (seul, il frappe)';
    case 'devorer': return 'Mange un cadavre : +8 PV et +1 Puissance (sans cadavre, il griffe)';
    case 'drain': return `${(i.dmg ?? 6) + e.buffs.puissance} dégâts, et soigne Sarvok de 6 PV`;
    case 'relever': return 'Un mort revient à la moitié de ses PV';
    case 'retourner': return `Retourne la carte du dessus de ta pioche (Épuisée) : une Attaque te frappe (${NECRO.oeilHit}), sinon il gagne ${NECRO.oeilBlock} blocage`;
    case 'domination': return `S'empare de ton sort le plus cher (recharge 3 tours) et le retourne contre toi : ${NECRO.dominationHit} dégâts, ou ${NECRO.dominationBlock} blocage pour lui si c'est un sort de défense`;
    case 'detonation': return `Une carte de ta main est Épuisée et tu subis ${(i.dmg ?? 6) + e.buffs.puissance} dégâts`;
  }
}

/** Les pastilles d'un ennemi de la Nécropole (intangible, se relèvera, coutures…). */
export function necroChips(c: CombatState, e: EnemyState): { text: string; title: string; kind: string }[] {
  const out: { text: string; title: string; kind: string }[] = [];
  if (e.rise) out.push({ text: '☠ Se relèvera', title: 'Les morts se relèvent : il reviendra à la moitié de ses PV la première fois qu\'il mourra.', kind: 'debuff' });
  if (e.intangible) out.push({ text: 'Intangible', title: 'Tes Attaques le traversent ce tour-ci. Tes Sorts le touchent.', kind: 'bouclier-saldris' });
  if (e.defId === 'morceau') out.push({ text: `Se recoud dans ${e.rejoin ?? NECRO.gruthakRejoin}`, title: `S'il vit encore, il se recoud à Gruthak et lui rend ${NECRO.gruthakHeal} PV.`, kind: 'debuff' });
  if (e.defId === 'abomination' && e.sewn?.length) out.push({ text: `Cousue (${e.sewn.length})`, title: `Faite de : ${e.sewn.map((id) => ENEMIES[id]?.name ?? id).join(', ')}.`, kind: '' });
  if (e.defId === 'sarvok' && (e.phase ?? 1) === 1) out.push({ text: `Trône : ${e.timer ?? 0} tours ou ${NECRO.sarvokDeaths - (e.deaths ?? 0)} morts`, title: 'Sarvok ne peut pas être ciblé tant que son armée combat.', kind: 'bouclier-saldris' });
  const recouseur = alive(c, 'recouseur');
  if (recouseur?.stitch?.includes(e.uid)) out.push({ text: `🧵 Fil ${recouseur.stitch.indexOf(e.uid) + 1}`, title: 'Le Recouseur va le coudre à l\'autre sbire marqué à la fin de ce tour.', kind: 'debuff' });
  if (e.defId === 'sentinelle_pont' && c.bound?.length) out.push({ text: `Retient ${c.bound.length}`, title: `Inflige-lui ${NECRO.sentinelleFree} dégâts en un tour pour libérer : ${c.bound.map((k) => CARDS[k.id].name).join(', ')}.`, kind: 'debuff' });
  if (e.defId === 'matrone' && c.bound?.length) out.push({ text: `Emmaillote ${c.bound.length}`, title: `Tue ses Momies de garde pour rendre : ${c.bound.map((k) => CARDS[k.id].name).join(', ')}.`, kind: 'debuff' });
  return out;
}
