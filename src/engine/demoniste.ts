// Les mécaniques du Démoniste : le familier, les DoT, les Malédictions, les éclats d'âme et le prix du sang.
// Référence : docs/classes/DEMONISTE.md (§2 et §3)
import { vampiricHeal } from './pretre';
import { damageEnemy, damagePlayer, drawCards, fx, gainBlock, healPlayer, isBossEnemy, livingEnemies, log, onHpLost, playerAttack, power } from './actions';
import { isInterruptible } from './enemies';
import { random } from './rng';
import type { CombatState, EnemyState, MajorId, PetId } from './types';

export const MAX_SHARDS = 5;

export const PETS: Record<PetId, { name: string; text: string }> = {
  diablotin: { name: 'Diablotin', text: 'À la fin de ton tour : 4 dégâts à un ennemi au hasard.' },
  rodeur: { name: 'Rôdeur du néant', text: 'À la fin de ton tour : 5 blocage.' },
};

// --- Éclats d'âme ---

/** `source` : d'où vient l'éclat, écrit devant (« Corruption : +1 éclat d'âme »). */
export function gainShards(c: CombatState, n: number, source?: string): void {
  if (c.shards === undefined || n <= 0) return;
  const before = c.shards;
  c.shards = Math.min(MAX_SHARDS, c.shards + n);
  const gained = c.shards - before;
  if (gained > 0) fx(c, { kind: 'buff', who: 'player', label: `${source ? `${source} : ` : ''}+${gained} éclat${gained > 1 ? 's' : ''} d'âme` });
  // Éclats au plafond : chaque éclat en trop donne 1 blocage.
  const wasted = n - gained;
  if (wasted > 0) {
    gainBlock(c, wasted, false);
    fx(c, { kind: 'buff', who: 'player', label: `Éclat en trop : +${wasted} blocage` });
  }
}

// --- Le prix du sang ---

/** Le Démoniste perd des PV (pactes) : ce n'est pas un coup, le blocage ne protège pas. */
export function loseHp(c: CombatState, n: number, label = 'Pacte'): void {
  const p = c.player;
  if (n <= 0) return;
  p.hp -= n;
  fx(c, { kind: 'tick', who: 'player', amount: n, label });
  onHpLost(c);
  if (power(c, 'contrecoup')) c.shadowFree = true;
  // Peau de démon : payer de son sang protège.
  if (power(c, 'armure_demoniaque') && label !== 'Sacrifice') gainBlock(c, 3, false);
  if (p.hp <= 0) {
    if (c.soulstone) {
      soulstoneRise(c);
    } else {
      p.hp = 0;
      c.phase = 'defeat';
    }
  }
}

/** La Pierre d'âme relève le Démoniste à 30 % de ses PV. */
export function soulstoneRise(c: CombatState): void {
  c.soulstone = false;
  c.player.hp = Math.max(1, Math.floor(c.player.maxHp * 0.3));
  if (c.phase === 'defeat') c.phase = 'player';
  fx(c, { kind: 'banner', text: 'La Pierre d\'âme te relève !' });
  log(c, 'La Pierre d\'âme se brise : tu reviens à la vie.');
}

// --- Les DoT ---

/** Applique (ou renforce) un DoT : le même DoT ne se cumule pas, il garde les meilleures valeurs. */
export function applyDot(c: CombatState, e: EnemyState, id: string, dmg: number, turns: number, grow = 0, heal = 0): void {
  if (e.dead || e.submerged || dmg <= 0) return;
  const total = turns + (c.gear?.dotDuration ?? 0);
  const dots = (e.dots ??= []);
  const old = dots.find((d) => d.id === id);
  if (old) {
    old.dmg = Math.max(old.dmg, dmg);
    old.turns = Math.max(old.turns, total);
    old.grow = grow || old.grow;
    old.heal = Math.max(old.heal ?? 0, heal) || undefined;
  } else {
    dots.push({ id, dmg, turns: total, grow: grow || undefined, heal: heal || undefined });
  }
}

/** Les dégâts d'un tick de DoT (Étreinte de l'ombre, Hantise). */
export function dotTick(c: CombatState, e: EnemyState, base: number): number {
  // Étreinte de l'ombre, Ténèbres intérieures, Forme d'Ombre, Équinoxe (Ombre).
  let dmg = base + power(c, 'etreinte') + power(c, 'tenebres') + (c.gear?.dotBonus ?? 0) + ((e.curses?.length ?? 0) > 0 ? c.gear?.tormentor ?? 0 : 0) + (c.shadowForm ? 2 + (c.gear?.equinoxe ? 2 : 0) : 0);
  if ((e.haunted ?? 0) > 0) dmg = Math.floor(dmg * 1.5);
  // Tambour sismique : un ennemi enseveli.
  if ((e.buried ?? 0) > 0 || e.untargetable) dmg += c.gear?.dotUntargetable ?? 0;
  return dmg;
}

/** Chances (en %) qu'un tick de Corruption donne un éclat d'âme. */
export const CORRUPTION_SHARD = 25;

/** Déclenche les DoT d'un ennemi. `consume` : le DoT perd un tour (tick normal) ; sinon c'est un déclenchement en plus. */
export function triggerDots(c: CombatState, e: EnemyState, consume: boolean): void {
  if (!e.dots?.length || e.dead || e.submerged) return;
  for (const d of [...e.dots]) {
    if (e.dead) break;
    const dmg = dotTick(c, e, d.dmg);
    fx(c, { kind: 'tick', who: e.uid, amount: dmg, label: DOT_LABEL[d.id] ?? 'Ombre' });
    damageEnemy(c, e, dmg, true);
    if (c.shadowForm && c.aegis !== undefined) vampiricHeal(c, 2); // Prêtre, Forme d'Ombre : chaque tick te soigne de 2 PV
    if (c.gear?.tickHeal) vampiricHeal(c, c.gear.tickHeal); // Sang noir : chaque tick te soigne
    // Tourment : chaque tick de DoT soigne. Toucher vampirique, Peste mentale, Équinoxe (Ombre).
    if (power(c, 'tourment')) healPlayer(c, power(c, 'tourment'));
    const heal = (d.heal ?? 0) + (c.shadowForm && c.gear?.equinoxe ? 1 : 0);
    if (heal > 0) vampiricHeal(c, heal);
    // Esprit tourmenté : un DoT qui tue fait piocher.
    if (e.dead && power(c, 'esprit_tourmente')) {
      drawCards(c, 2);
      c.player.energy += power(c, 'esprit_tourmente') - 1;
    }
    // Un tick de Corruption a 25 % de chances de donner un éclat d'âme ; avec Corruption améliorée, les autres DoT 10 % (3 décembre 2026).
    const shardChance = d.id === 'corruption' ? CORRUPTION_SHARD : c.gear?.dotShard ?? 0;
    if (c.shards !== undefined && shardChance > 0 && random(c) * 100 < shardChance) gainShards(c, 1, d.id === 'corruption' ? 'Corruption' : 'Corruption améliorée');
    // Grimoire de sacrifice : un tick de DoT peut rendre le prochain Trait de l'ombre gratuit.
    if (c.gear?.noFamiliar && random(c) * 100 < c.gear.noFamiliar) c.shadowFree = true;
    if (consume) {
      d.turns -= 1;
      if (d.grow) d.dmg += d.grow;
    }
  }
  if (consume && e.dots) e.dots = e.dots.filter((d) => d.turns > 0);
}

export const DOT_LABEL: Record<string, string> = {
  toxine: 'Toxine',
  corruption: 'Corruption',
  immolation: 'Immolation',
  souffrance: 'Souffrance',
  pacte: 'Pacte de souffrance',
  fleau: 'Fléau rampant',
  douleur: 'Murmure de douleur',
  feu_sacre: 'Feu sacré',
  vampirique: 'Toucher vampirique',
  peste_mentale: 'Peste mentale',
  // Chasseur
  fleche_venimeuse: 'Venin',
  fleche_ardente: 'Flèche ardente',
  piege_immolation: 'Immolation',
  piege_venin: 'Venin',
  // Druide et Chaman
  feu_de_lune: 'Feu de lune',
  nuee_insectes: 'Nuée d\'insectes',
  choc_flammes: 'Choc de flammes',
  graine: 'Graine de corruption',
};

/** Le nombre de tes DoT et Malédictions sur un ennemi. */
export function afflictionCount(e: EnemyState): number {
  return (e.dots?.length ?? 0) + (e.curses?.length ?? 0);
}

// --- Les Malédictions (une par ennemi, deux avec Double malédiction) ---

/** Pose une Malédiction : remplace la plus ancienne si l'ennemi en porte déjà le maximum. Renvoie le multiplicateur (Amplifier). */
export function placeCurse(c: CombatState, e: EnemyState, id: string): number {
  const max = c.gear?.doubleCurse ? 2 : 1;
  if (!(e.curses ??= []).includes(id)) {
    // removeCurse remplace la liste : on la relit à chaque tour de boucle.
    while (e.curses.length >= max) removeCurse(e, e.curses[0]);
    e.curses.push(id);
  }
  const mult = c.amplify ? 2 : 1;
  c.amplify = false;
  return mult;
}

/** Retire une Malédiction et son effet. */
export function removeCurse(e: EnemyState, id: string): void {
  e.curses = (e.curses ?? []).filter((x) => x !== id);
  if (id === 'souffrance') e.dots = (e.dots ?? []).filter((d) => d.id !== 'souffrance');
  if (id === 'fatigue') {
    e.fatigue = 0;
    e.fatigueTurns = 0;
  }
  if (id === 'elements') {
    e.elements = 0;
    e.elementsTurns = 0;
  }
  if (id === 'faiblesse') e.buffs.demoralise = 0;
  if (id === 'langages') e.tongues = 0;
}

/** À la fin du tour d'un ennemi : ses Malédictions à durée s'usent. */
export function decayCurses(e: EnemyState): void {
  if ((e.fatigueTurns ?? 0) > 0 && --e.fatigueTurns! === 0) removeCurse(e, 'fatigue');
  if ((e.elementsTurns ?? 0) > 0 && --e.elementsTurns! === 0) removeCurse(e, 'elements');
  if (e.curses?.includes('faiblesse') && e.buffs.demoralise <= 1) e.curses = e.curses.filter((x) => x !== 'faiblesse');
  if (e.curses?.includes('souffrance') && !e.dots?.some((d) => d.id === 'souffrance')) e.curses = e.curses.filter((x) => x !== 'souffrance');
  if (e.curses?.includes('langages') && !e.tongues) e.curses = e.curses.filter((x) => x !== 'langages');
  if ((e.haunted ?? 0) > 0) e.haunted! -= 1;
}

// --- La mort d'un ennemi ---

/** Éclats d'âme, Contagion naturelle. */
export function demonOnDeath(c: CombatState, e: EnemyState, byPet: boolean): void {
  if (c.shards === undefined) return;
  // (une Graine de corruption explose ci-dessous, même sans éclats)
  const siphon = c.soulSiphon?.[e.uid];
  if (siphon) gainShards(c, siphon);
  else if (afflictionCount(e) > 0) gainShards(c, 1 + (e.dots?.length ? c.gear?.harvestShard ?? 0 : 0));
  if (byPet && power(c, 'eclat_partage')) gainShards(c, 1);
  if (byPet && c.gear?.demonHunt) gainShards(c, c.gear.demonHunt); // Chasse du démon
  seedExplode(c, e);
  // Contagion naturelle : les DoT passent à un autre ennemi.
  if (c.gear?.naturalContagion && e.dots?.length) {
    const next = livingEnemies(c).find((o) => o !== e && !o.submerged);
    if (next) for (const d of e.dots) applyDot(c, next, d.id, d.dmg, d.turns, d.grow);
  }
}

// --- Le familier ---

/** Les dégâts et le blocage du familier, avec ses bonus. */
function petValue(c: CombatState, base: number): number {
  const v = base + (c.petBonus ?? 0) + (c.gear?.petBonus ?? 0) + (c.gear?.allyBonus ?? 0);
  return Math.floor(v * (power(c, 'liens_demoniaques') ? 1.5 : 1));
}

/** La cible du familier : la dernière cible visée si elle vit encore, sinon un ennemi au hasard. */
function petTarget(c: CombatState, random_: boolean): EnemyState | null {
  const pool = livingEnemies(c).filter((e) => !e.submerged);
  if (pool.length === 0) return null;
  if (!random_) {
    const t = pool.find((e) => e.uid === c.lastTarget);
    if (t) return t;
  }
  return pool[Math.floor(random(c) * pool.length)];
}

/** Le familier agit (à la fin de ton tour avec `endOfTurn`, ou sur ordre). */
export function petAct(c: CombatState, times = 1, endOfTurn = false): void {
  // Rayon oculaire d'Yzhar : étourdi, le familier saute son action de fin de tour (les Ordres marchent encore).
  if (!c.pet) return;
  if (endOfTurn && (c.petStunned ?? 0) > 0) {
    c.petStunned! -= 1;
    if (!c.petSacrificed) log(c, `Ton ${PETS[c.pet].name} est étourdi : il ne fait rien à la fin du tour.`);
    return;
  }
  if (c.petSacrificed || c.phase !== 'player') return;
  const n = times * (c.petDouble ? 2 : 1);
  c.petDouble = false;
  // Malédiction de lignée : le familier se retourne contre toi.
  const betrayed = (c.player.debuffs?.lignee ?? 0) > 0;
  for (let i = 0; i < n && c.phase === 'player'; i++) {
    const name = PETS[c.pet].name;
    if (c.pet === 'rodeur') {
      if (betrayed) {
        log(c, `Ton ${name}, retourné, refuse de te protéger.`);
        continue;
      }
      gainBlock(c, petValue(c, 5), false);
    } else {
      // Retourné, le familier t'attaque, mais sans les bonus que tu lui donnes.
      if (betrayed) {
        const hurt = c.pet === 'diablotin' ? 4 : 2;
        fx(c, { kind: 'tick', who: 'player', amount: hurt, label: name });
        damagePlayer(c, hurt, false);
        log(c, `Ton ${name}, retourné, t'attaque.`);
        continue;
      }
      const dmg = petValue(c, c.pet === 'diablotin' ? 4 : 2);
      const t = petTarget(c, c.pet === 'diablotin');
      if (t) {
        fx(c, { kind: 'tick', who: t.uid, amount: dmg, label: name });
        c.petActing = true;
        try {
          damageEnemy(c, t, dmg);
        } finally {
          c.petActing = false;
        }
      }
    }
    if (c.gear?.petBlock) gainBlock(c, c.gear.petBlock, false);
  }
}

// --- Les démons majeurs (Démonologie) : temporaires, en plus du familier ---

export const MAJORS: Record<MajorId, { name: string; sprite: string; text: string }> = {
  succube: { name: 'Succube', sprite: 'familier_succube.png', text: 'À la fin de ton tour : les ennemis sont Apeurés, 3 dégâts à ta cible.' },
  molosse: { name: 'Molosse infernal', sprite: 'familier_molosse.png', text: 'Dévore tes malédictions magiques, Verrou magique et 3 dégâts à chaque tour.' },
  rodeur: { name: 'Rôdeur du néant', sprite: 'familier_rodeur.png', text: 'À la fin de ton tour : 8 blocage.' },
};
export const MAJOR_TURNS = 3;

/** Les dégâts (ou le blocage) d'un démon majeur. */
function majorValue(c: CombatState, base: number): number {
  return Math.floor((base + (c.gear?.allyBonus ?? 0)) * (power(c, 'liens_demoniaques') ? 1.5 : 1));
}

/** Invoque un démon majeur pour 3 tours (4 si la carte est améliorée, +1 avec Démons majeurs renforcés). Un nouveau remplace l'ancien. */
export function summonMajor(c: CombatState, id: MajorId, up: boolean): void {
  const turns = MAJOR_TURNS + (up ? 1 : 0) + (c.gear?.majorFast ? 1 : 0);
  c.major = { id, turns };
  fx(c, { kind: 'banner', text: `${MAJORS[id].name} répond à ton appel !` });
  log(c, `${MAJORS[id].name} t'assiste pendant ${turns} tours.`);
}

/** Début de ton tour : le Molosse dévore tes malédictions magiques. */
export function majorStart(c: CombatState, purify: () => void): void {
  if (c.major?.id !== 'molosse' || (c.player.debuffs?.lignee ?? 0) > 0) return;
  for (let i = 0; i < 4; i++) purify();
}

/** Fin de ton tour : le démon majeur agit, puis un tour de moins. */
export function majorAct(c: CombatState): void {
  const m = c.major;
  if (!m || c.phase !== 'player') return;
  const name = MAJORS[m.id].name;
  if ((c.player.debuffs?.lignee ?? 0) > 0) {
    log(c, `${name} refuse de t'aider (lignée).`);
  } else if (m.id === 'rodeur') {
    gainBlock(c, majorValue(c, 8), false);
  } else {
    if (m.id === 'succube') {
      for (const e of livingEnemies(c)) {
        if (e.submerged) continue;
        if (isBossEnemy(e)) e.buffs.demoralise = Math.max(e.buffs.demoralise, 1);
        else e.buffs.peur = Math.max(e.buffs.peur ?? 0, 1);
        fx(c, { kind: 'buff', who: e.uid, label: 'Séduction' });
      }
    } else {
      const caster = livingEnemies(c).find((e) => isInterruptible(e.intent) && !e.interrupted && !e.submerged);
      if (caster) {
        caster.interrupted = true;
        fx(c, { kind: 'interrupt', who: caster.uid });
        log(c, `Le Molosse infernal lance Verrou magique sur ${caster.name} !`);
      }
    }
    const t = petTarget(c, false);
    if (t) {
      const dmg = majorValue(c, 3);
      fx(c, { kind: 'tick', who: t.uid, amount: dmg, label: name });
      c.petActing = true;
      try {
        damageEnemy(c, t, dmg);
      } finally {
        c.petActing = false;
      }
    }
  }
  m.turns -= 1;
  if (m.turns <= 0) {
    c.major = undefined;
    log(c, `${name} regagne l'abîme.`);
  }
}

// --- Affliction : consommer, et la Graine de corruption ---

/** Les dégâts qu'il reste à infliger à un ennemi par tous ses DoT. */
export function dotsLeft(c: CombatState, e: EnemyState): number {
  let total = 0;
  for (const d of e.dots ?? []) for (let k = 0; k < d.turns; k++) total += dotTick(c, e, d.dmg + (d.grow ?? 0) * k);
  return total;
}

/** Consomme tous les DoT et Malédictions d'un ennemi : renvoie les dégâts restants et le nombre d'effets consommés. */
export function reapAfflictions(c: CombatState, e: EnemyState): { left: number; count: number } {
  const count = afflictionCount(e);
  const left = dotsLeft(c, e);
  e.dots = [];
  for (const id of [...(e.curses ?? [])]) removeCurse(e, id);
  e.curses = [];
  e.haunted = 0;
  return { left, count };
}

/** Pose une Graine de corruption : elle explose à la mort de l'ennemi ou à la fin de son 3ᵉ tour. */
export function plantSeed(e: EnemyState, dmg: number, dot: number): void {
  e.seed = { turns: 3, dmg, dot, dotTurns: 3 };
}

/** La Graine explose : dégâts et DoT à tous les autres ennemis (à défaut, un DoT sur son porteur). */
export function seedExplode(c: CombatState, e: EnemyState): void {
  const seed = e.seed;
  if (!seed) return;
  e.seed = undefined;
  const others = livingEnemies(c).filter((o) => o !== e && !o.submerged);
  fx(c, { kind: 'buff', who: e.uid, label: 'Graine de corruption' });
  log(c, 'La Graine de corruption éclate !');
  if (others.length === 0) {
    if (!e.dead) applyDot(c, e, 'graine', seed.dot, seed.dotTurns);
    return;
  }
  for (const o of others) {
    if (o.dead) continue;
    fx(c, { kind: 'tick', who: o.uid, amount: seed.dmg, label: 'Graine de corruption' });
    damageEnemy(c, o, seed.dmg);
    if (!o.dead) applyDot(c, o, 'graine', seed.dot, seed.dotTurns);
  }
}

/** À la fin du tour d'un ennemi : sa Graine mûrit. */
export function seedTick(c: CombatState, e: EnemyState): void {
  if (!e.seed || e.dead) return;
  e.seed.turns -= 1;
  if (e.seed.turns <= 0) seedExplode(c, e);
}

/** Les sorts de la Récolte des âmes : dégâts (par la voie des Sorts) et éclats. */
export function reap(c: CombatState, e: EnemyState, mult: number, keep = false): number {
  // keep : Récolte des âmes ne retire plus les DoT et Malédictions (« Le début du jeu »).
  const { left, count } = keep ? { left: dotsLeft(c, e), count: afflictionCount(e) } : reapAfflictions(c, e);
  if (count === 0) return 0;
  const dmg = playerAttack(c, e, Math.floor(left * mult));
  gainShards(c, count);
  return dmg;
}

// --- Démonologie : la Légion ---

export const LEGION_MAX = 6;

export function legionMax(c: CombatState): number {
  return LEGION_MAX + (c.gear?.legionPlus ?? 0);
}

/** Ajoute des diablotins à la Légion (jusqu'au maximum). */
export function addImps(c: CombatState, n: number): void {
  if (c.legion === undefined || n <= 0) return;
  const before = c.legion;
  c.legion = Math.min(legionMax(c), before + n);
  const gained = c.legion - before;
  if (gained > 0) {
    fx(c, { kind: 'buff', who: 'player', label: `+${gained} diablotin${gained > 1 ? 's' : ''}` });
    log(c, gained > 1 ? `${gained} diablotins surgissent des ombres.` : 'Un diablotin surgit des ombres.');
  }
}

/** Les dégâts d'un diablotin. */
export function impDamage(c: CombatState): number {
  const base = 1 + (c.gear?.impBonus ?? 0) + (c.impFrenzy ?? 0);
  return Math.floor(base * (power(c, 'liens_demoniaques') ? 1.5 : 1));
}

/** La Légion frappe : chaque diablotin attaque un ennemi au hasard. */
export function legionAct(c: CombatState, endOfTurn = false): void {
  const n = c.legion ?? 0;
  if (n <= 0 || c.phase !== 'player') return;
  for (let i = 0; i < n && c.phase === 'player'; i++) {
    const pool = livingEnemies(c).filter((e) => !e.submerged);
    if (pool.length === 0) break;
    const t = pool[Math.floor(random(c) * pool.length)];
    const dmg = impDamage(c);
    fx(c, { kind: 'tick', who: t.uid, amount: dmg, label: 'Diablotin' });
    c.petActing = true;
    try {
      damageEnemy(c, t, dmg);
    } finally {
      c.petActing = false;
    }
    if (c.gear?.impLeech && i % 3 === 2) healPlayer(c, c.gear.impLeech);
  }
  // Lien de l'âme : 1 blocage par diablotin.
  if (endOfTurn && power(c, 'lien_ame')) gainBlock(c, n, false);
}

/** Sacrifie toute la Légion : renvoie le nombre de diablotins détruits. */
export function sacrificeLegion(c: CombatState): number {
  const n = c.legion ?? 0;
  c.legion = 0;
  if (n > 0) fx(c, { kind: 'buff', who: 'player', label: `${n} diablotin${n > 1 ? 's' : ''} sacrifié${n > 1 ? 's' : ''}` });
  return n;
}

/** Invoque le Tyran pour 3 tours. */
export function summonTyran(c: CombatState, dmg: number): void {
  c.tyran = { turns: 3, dmg };
  fx(c, { kind: 'banner', text: 'Le Tyran se dresse devant toi !' });
  log(c, `Le Tyran est invoqué (${dmg} dégâts par tour, 3 tours).`);
}

/** Le Tyran frappe l'ennemi qui a le plus de PV, à la fin de ton tour. */
export function tyranAct(c: CombatState): void {
  const ty = c.tyran;
  if (!ty || c.phase !== 'player') return;
  const pool = livingEnemies(c).filter((e) => !e.submerged);
  if (pool.length === 0) return;
  const t = pool.reduce((a, b) => (b.hp > a.hp ? b : a));
  const dmg = Math.floor(ty.dmg * (power(c, 'liens_demoniaques') ? 1.5 : 1));
  fx(c, { kind: 'tick', who: t.uid, amount: dmg, label: 'Tyran' });
  c.petActing = true;
  try {
    damageEnemy(c, t, dmg);
  } finally {
    c.petActing = false;
  }
  ty.turns -= 1;
  if (ty.turns <= 0) {
    c.tyran = undefined;
    log(c, 'Le Tyran regagne l\'abîme.');
  }
}

/** Le Tyran demande au moins 3 diablotins à sacrifier (sinon : pourquoi la carte est grisée). */
export function legionCardBlock(c: CombatState, cardId: string): string | null {
  if (cardId !== 'tyran' || c.legion === undefined) return null;
  return c.legion >= 3 ? null : `Il faut au moins 3 diablotins à sacrifier : tu en as ${c.legion}.`;
}
