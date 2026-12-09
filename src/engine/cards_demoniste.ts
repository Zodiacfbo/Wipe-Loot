// Les cartes du Démoniste : le paquet de départ, le tronc commun, et les arbres Affliction, Démonologie et Destruction.
// Référence : docs/classes/DEMONISTE.md (§4 et §5)
import { drawCards, fx, gainBlock, healPlayer, isBossEnemy, livingEnemies, log, playerAttack, power, addPower } from './actions';
import {
  addImps, afflictionCount, applyDot, gainShards, loseHp, petAct, legionAct, placeCurse, plantSeed, reap, sacrificeLegion, summonMajor, summonTyran,
} from './demoniste';
import type { CardDef, PlayContext } from './cards';
import type { CombatState, EnemyState } from './types';

/** Un Sort sur la cible. Renvoie les dégâts infligés. */
function zap(ctx: PlayContext, base: number, target: EnemyState | null = ctx.target, ignoreBlock = false): number {
  if (!target || target.dead) return 0;
  const dmg = playerAttack(ctx.c, target, base, { ignoreBlock });
  if (dmg > 0) ctx.dealt = true;
  return dmg;
}

/** Un Sort qui touche tous les ennemis. */
function nova(ctx: PlayContext, base: number, after?: (e: EnemyState) => void): void {
  for (const e of livingEnemies(ctx.c)) {
    if (e.submerged) continue;
    if (base > 0) zap(ctx, base, e);
    if (after && !e.dead) after(e);
  }
}

function powerCard(ctx: PlayContext, id: string, value: number, label: string): void {
  addPower(ctx.c, id, value);
  fx(ctx.c, { kind: 'buff', who: 'player', label });
}

/** Le prix d'un pacte, avec Maître des pactes. */
export function pactCost(c: CombatState, base: number): number {
  return Math.max(0, base - power(c, 'maitre_pactes'));
}

/** La durée d'une Malédiction (Malédictions durables). */
function curseTurns(ctx: PlayContext, base: number): number {
  return base + (ctx.c.gear?.curseDuration ?? 0);
}

/** Les sorts de zone démoralisent si un objet le donne (ancien talent Pyroclasme). */
function pyroclasm(ctx: PlayContext, e: EnemyState): void {
  if (ctx.c.gear?.pyroclasm) e.buffs.demoralise = Math.max(e.buffs.demoralise, 1);
}

/** Effraie un ennemi normal ; un boss est seulement Démoralisé. */
function fear(e: EnemyState, bossTurns = 2): void {
  if (isBossEnemy(e)) e.buffs.demoralise = Math.max(e.buffs.demoralise, bossTurns);
  else e.buffs.peur = Math.max(e.buffs.peur ?? 0, 1);
}

/** Un éclat de plus, une seule fois par tour pour une même source (Trait de l'ombre, Pyromane). */
function shardOnce(ctx: PlayContext, key: string): void {
  const done = (ctx.c.shardTurn ??= []);
  if (done.includes(key)) return;
  done.push(key);
  gainShards(ctx.c, 1);
}

type DemoCard = Omit<CardDef, 'classId'>;

const LIST: DemoCard[] = [
  // --- Deck de départ ---
  {
    id: 'garde_sombre', name: 'Garde sombre', type: 'Compétence', rarity: 'depart', cost: 1, needsTarget: false, icon: 'bouclier',
    text: (up) => `Gagne ${up ? 9 : 6} blocage.`,
    play: (ctx) => gainBlock(ctx.c, ctx.up ? 9 : 6),
  },
  {
    // La dépense commune des trois arbres : les éclats servent à frapper ou à se protéger (3 décembre 2026).
    id: 'bouclier_ame', name: 'Bouclier d\'âme', type: 'Compétence', rarity: 'depart', cost: 0, shardCost: 2, needsTarget: false, icon: 'bouclier',
    text: (up) => `Gagne ${up ? 12 : 9} blocage.`,
    play: (ctx) => gainBlock(ctx.c, ctx.up ? 12 : 9),
  },

  // --- Tronc commun ---
  {
    id: 'siphon_ame', name: 'Succion d\'âme', type: 'Sort', rarity: 'commune', cost: 1, needsTarget: true, icon: 'pouvoir',
    text: (up) => `Inflige ${up ? 10 : 7} dégâts. S'il meurt ce tour-ci : +2 éclats d'âme.`,
    play: (ctx) => {
      if (ctx.target && ctx.c.soulSiphon) ctx.c.soulSiphon[ctx.target.uid] = Math.max(ctx.c.soulSiphon[ctx.target.uid] ?? 0, 2);
      zap(ctx, ctx.up ? 10 : 7);
    },
  },
  {
    id: 'siphon_vie', name: 'Siphon de vie', type: 'Sort', rarity: 'commune', cost: 1, needsTarget: true, icon: 'sang',
    text: (up) => `Inflige ${up ? 7 : 5} dégâts. Te soigne de ${up ? 7 : 5} PV.`,
    play: (ctx) => {
      zap(ctx, ctx.up ? 7 : 5);
      const healed = healPlayer(ctx.c, ctx.up ? 7 : 5);
      if (healed > 0) fx(ctx.c, { kind: 'heal', from: 'player', to: 'player', amount: healed });
    },
  },
  {
    id: 'peur', name: 'Peur', type: 'Compétence', rarity: 'commune', cost: 1, costUp: 0, needsTarget: true, icon: 'pouvoir',
    text: () => `La cible est Apeurée 1 tour (boss : Démoralisé 2 tours).`,
    play: (ctx) => {
      if (ctx.target) fear(ctx.target);
    },
  },
  {
    id: 'pacte_noir', name: 'Pacte noir', type: 'Compétence', rarity: 'commune', cost: 0, needsTarget: false, icon: 'sang',
    text: (up) => `Perds 3 PV. Pioche ${up ? 3 : 2} cartes.`,
    play: (ctx) => {
      loseHp(ctx.c, pactCost(ctx.c, 3));
      drawCards(ctx.c, ctx.up ? 3 : 2);
    },
  },
  {
    id: 'malediction_langages', name: 'Malédiction des langages', type: 'Malédiction', rarity: 'peu_commune', cost: 0, needsTarget: true, icon: 'pouvoir',
    text: (up) => `${up ? 'Ses 2 prochaines Incantations durent' : 'Sa prochaine Incantation dure'} 1 tour de plus.`,
    play: (ctx) => {
      if (!ctx.target) return;
      const m = placeCurse(ctx.c, ctx.target, 'langages');
      ctx.target.tongues = (ctx.up ? 2 : 1) * m;
    },
  },
  {
    id: 'pluie_de_feu', name: 'Pluie de feu', type: 'Sort', rarity: 'peu_commune', cost: 2, needsTarget: false, icon: 'feu',
    text: (up) => `${up ? 7 : 5} dégâts à tous les ennemis, 2 fois.`,
    play: (ctx) => {
      for (let i = 0; i < 2; i++) nova(ctx, ctx.up ? 7 : 5, (e) => pyroclasm(ctx, e));
    },
  },
  {
    id: 'armure_demoniaque', name: 'Peau de démon', type: 'Pouvoir', rarity: 'peu_commune', cost: 1, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Gagne ${up ? 2 : 1} Robustesse. Chaque fois que tu perds des PV : 3 blocage.`,
    play: (ctx) => {
      ctx.c.player.robustesse += ctx.up ? 2 : 1;
      powerCard(ctx, 'armure_demoniaque', 1, 'Peau de démon');
    },
  },
  {
    id: 'hurlement_terreur', name: 'Hurlement de terreur', type: 'Compétence', rarity: 'rare', cost: 2, costUp: 1, needsTarget: false, exhaust: true, icon: 'pouvoir',
    text: () => `Tous les ennemis (sauf boss) sont Apeurés 1 tour. Épuisé.`,
    play: (ctx) => {
      for (const e of livingEnemies(ctx.c)) if (!isBossEnemy(e) && !e.submerged) e.buffs.peur = Math.max(e.buffs.peur ?? 0, 1);
    },
  },
  {
    id: 'pierre_de_vie_carte', name: 'Création de pierre de vie', type: 'Compétence', rarity: 'rare', cost: 1, costUp: 0, needsTarget: false, exhaust: true, icon: 'sang',
    text: () => `Une Pierre de vie (soigne 15 PV) en potion. Épuisé.`,
    play: (ctx) => {
      (ctx.c.newPotions ??= []).push('pierre_de_vie');
      fx(ctx.c, { kind: 'buff', who: 'player', label: 'Pierre de vie' });
    },
  },

  // --- Affliction ---
  {
    id: 'corruption', name: 'Corruption', type: 'Sort', rarity: 'commune', cost: 1, needsTarget: true, icon: 'sang',
    text: (up, g) => `DoT ${(up ? 5 : 4) + (g?.corruptionBonus ?? 0)} pendant 4 tours. Chaque tick : 25 % de +1 éclat.`,
    play: (ctx) => {
      if (ctx.target) applyDot(ctx.c, ctx.target, 'corruption', (ctx.up ? 5 : 4) + (ctx.c.gear?.corruptionBonus ?? 0), 4);
    },
  },
  {
    id: 'malediction_souffrance', name: 'Malédiction de souffrance', type: 'Malédiction', rarity: 'commune', cost: 1, needsTarget: true, icon: 'sang',
    text: (up) => `6 tours : des dégâts croissants, de ${up ? '2 à 7' : '1 à 6'}.`,
    play: (ctx) => {
      if (!ctx.target) return;
      const m = placeCurse(ctx.c, ctx.target, 'souffrance');
      applyDot(ctx.c, ctx.target, 'souffrance', (ctx.up ? 2 : 1) * m, curseTurns(ctx, 6), m);
    },
  },
  {
    id: 'malediction_faiblesse', name: 'Malédiction de faiblesse', type: 'Malédiction', rarity: 'commune', cost: 1, costUp: 0, needsTarget: true, icon: 'pouvoir',
    text: () => `La cible est Démoralisée pendant 5 tours.`,
    play: (ctx) => {
      if (!ctx.target) return;
      const m = placeCurse(ctx.c, ctx.target, 'faiblesse');
      ctx.target.buffs.demoralise = Math.max(ctx.target.buffs.demoralise, curseTurns(ctx, 5) * m);
    },
  },
  {
    id: 'malediction_fatigue', name: 'Malédiction de fatigue', type: 'Malédiction', rarity: 'commune', cost: 1, needsTarget: true, icon: 'pouvoir',
    text: (up) => `5 tours : Ralentie, et ses attaques font ${up ? 3 : 2} dégâts de moins.`,
    play: (ctx) => {
      const t = ctx.target;
      if (!t) return;
      const m = placeCurse(ctx.c, t, 'fatigue');
      t.fatigue = (ctx.up ? 3 : 2) * m;
      t.fatigueTurns = curseTurns(ctx, 5);
      t.buffs.ralenti = Math.max(t.buffs.ralenti, t.fatigueTurns);
    },
  },
  {
    id: 'pacte_souffrance', name: 'Pacte de souffrance', type: 'Sort', rarity: 'commune', cost: 0, needsTarget: true, icon: 'sang',
    text: (up) => `Perds 4 PV. DoT ${up ? 6 : 4} pendant 4 tours.`,
    play: (ctx) => {
      loseHp(ctx.c, pactCost(ctx.c, 4));
      if (ctx.target) applyDot(ctx.c, ctx.target, 'pacte', ctx.up ? 6 : 4, 4);
    },
  },
  {
    id: 'ombre_persistante', name: 'Ombre persistante', type: 'Compétence', rarity: 'commune', cost: 0, needsTarget: true, icon: 'pouvoir',
    text: (up) => `Tes DoT sur la cible durent ${up ? 3 : 2} tours de plus.`,
    play: (ctx) => {
      for (const d of ctx.target?.dots ?? []) d.turns += ctx.up ? 3 : 2;
    },
  },
  {
    id: 'malediction_elements', name: 'Malédiction des éléments', type: 'Malédiction', rarity: 'peu_commune', cost: 1, needsTarget: true, icon: 'pouvoir',
    text: (up) => `5 tours : tes Sorts lui infligent +${up ? 50 : 30} % de dégâts.`,
    play: (ctx) => {
      const t = ctx.target;
      if (!t) return;
      const m = placeCurse(ctx.c, t, 'elements');
      t.elements = (ctx.up ? 50 : 30) * m;
      t.elementsTurns = curseTurns(ctx, 5);
    },
  },
  {
    id: 'fleau_rampant', name: 'Fléau rampant', type: 'Sort', rarity: 'peu_commune', cost: 2, needsTarget: false, icon: 'sang',
    text: (up) => `DoT ${up ? 3 : 2} à tous les ennemis pendant 4 tours.`,
    play: (ctx) => {
      for (const e of livingEnemies(ctx.c)) applyDot(ctx.c, e, 'fleau', ctx.up ? 3 : 2, 4);
    },
  },
  {
    id: 'hantise', name: 'Hantise', type: 'Sort', rarity: 'peu_commune', cost: 1, needsTarget: true, icon: 'pouvoir',
    text: (up) => `Inflige ${up ? 11 : 8} dégâts. 2 tours : tes DoT sur elle +50 %.`,
    play: (ctx) => {
      zap(ctx, ctx.up ? 11 : 8);
      if (ctx.target && !ctx.target.dead) ctx.target.haunted = 2;
    },
  },
  {
    id: 'etreinte_ombre', name: 'Étreinte de l\'ombre', type: 'Pouvoir', rarity: 'peu_commune', cost: 1, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Tes DoT infligent +${up ? 3 : 2} dégâts.`,
    play: (ctx) => powerCard(ctx, 'etreinte', ctx.up ? 3 : 2, 'Étreinte de l\'ombre'),
  },
  {
    id: 'contagion', name: 'Contagion', type: 'Compétence', rarity: 'rare', cost: 1, needsTarget: true, icon: 'sang',
    text: (up) => `Copie tes DoT et Malédictions sur ${up ? 'tous les autres ennemis' : 'un autre ennemi'}.`,
    play: (ctx) => {
      const t = ctx.target;
      if (!t) return;
      const others = livingEnemies(ctx.c).filter((e) => e !== t && !e.submerged);
      for (const o of ctx.up ? others : others.slice(0, 1)) {
        for (const d of t.dots ?? []) applyDot(ctx.c, o, d.id, d.dmg, d.turns, d.grow);
        for (const id of t.curses ?? []) {
          if (!(o.curses ??= []).includes(id)) o.curses.push(id);
          if (id === 'fatigue') [o.fatigue, o.fatigueTurns, o.buffs.ralenti] = [t.fatigue, t.fatigueTurns, Math.max(o.buffs.ralenti, t.buffs.ralenti)];
          if (id === 'elements') [o.elements, o.elementsTurns] = [t.elements, t.elementsTurns];
          if (id === 'faiblesse') o.buffs.demoralise = Math.max(o.buffs.demoralise, t.buffs.demoralise);
          if (id === 'langages') o.tongues = t.tongues;
        }
      }
    },
  },
  {
    id: 'moisson_sombre', name: 'Moisson sombre', type: 'Sort', rarity: 'rare', cost: 0, shardCost: 3, needsTarget: false, icon: 'sang',
    text: (up) => `Chaque ennemi : ${up ? 8 : 6} dégâts par DoT ou Malédiction sur lui.`,
    play: (ctx) => {
      for (const e of livingEnemies(ctx.c)) {
        const n = afflictionCount(e);
        if (n > 0 && !e.submerged) zap(ctx, (ctx.up ? 8 : 6) * n, e);
      }
    },
  },
  {
    id: 'tourment', name: 'Tourment', type: 'Pouvoir', rarity: 'peu_commune', cost: 1, costUp: 0, needsTarget: false, icon: 'pouvoir',
    text: () => `Chaque fois qu'un de tes DoT frappe, soigne 1 PV.`,
    play: (ctx) => powerCard(ctx, 'tourment', 1, 'Tourment'),
  },
  {
    id: 'graine_corruption', name: 'Graine de corruption', type: 'Sort', rarity: 'rare', cost: 0, shardCost: 2, needsTarget: true, icon: 'sang',
    text: (up) => `Graine : à sa mort ou dans 3 tours, ${up ? 6 : 4} dégâts et DoT ${up ? 4 : 3} aux autres.`,
    play: (ctx) => {
      if (!ctx.target || ctx.target.dead) return;
      plantSeed(ctx.target, ctx.up ? 6 : 4, ctx.up ? 4 : 3);
      fx(ctx.c, { kind: 'buff', who: ctx.target.uid, label: 'Graine de corruption' });
    },
  },
  {
    // « Le début du jeu » (décembre 2026) : les DoT et Malédictions restent ; 2 énergie (1 améliorée) au lieu de ×1,5.
    id: 'recolte_ames', name: 'Récolte des âmes', type: 'Sort', rarity: 'epique', cost: 2, costUp: 1, needsTarget: true, icon: 'sang',
    text: () => 'Inflige d\'un coup le reste de ses DoT et Malédictions. +1 éclat chacun.',
    play: (ctx) => {
      if (!ctx.target || ctx.target.dead) return;
      if (reap(ctx.c, ctx.target, 1, true) > 0) ctx.dealt = true;
    },
  },

  // --- Démonologie ---
  {
    id: 'main_abime', name: 'Main de l\'abîme', type: 'Compétence', rarity: 'commune', cost: 0, shardCost: 3, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Ajoute ${up ? 3 : 2} diablotins à ta Légion.`,
    play: (ctx) => addImps(ctx.c, ctx.up ? 3 : 2),
  },
  {
    id: 'ordre_assaut', name: 'Ordre : Assaut', type: 'Compétence', rarity: 'commune', cost: 0, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Ton familier et ta Légion agissent une fois de plus.${up ? ' Pioche 1 carte.' : ''}`,
    play: (ctx) => {
      petAct(ctx.c);
      legionAct(ctx.c);
      if (ctx.up) drawCards(ctx.c, 1);
    },
  },
  {
    id: 'pacte_ombres', name: 'Pacte des ombres', type: 'Compétence', rarity: 'commune', cost: 1, needsTarget: false, icon: 'bouclier',
    text: (up) => `Gagne ${up ? 10 : 7} blocage et 1 éclat d'âme.`,
    play: (ctx) => {
      gainBlock(ctx.c, ctx.up ? 10 : 7);
      gainShards(ctx.c, 1);
    },
  },
  {
    id: 'rituel_invocateur', name: 'Rituel de l\'invocateur', type: 'Compétence', rarity: 'commune', cost: 1, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Pioche ${up ? 3 : 2} cartes. Gagne 1 éclat d'âme.`,
    play: (ctx) => {
      drawCards(ctx.c, ctx.up ? 3 : 2);
      gainShards(ctx.c, 1);
    },
  },
  {
    id: 'frenesie_legion', name: 'Frénésie de la Légion', type: 'Compétence', rarity: 'commune', cost: 1, needsTarget: false, icon: 'feu',
    text: (up) => `Ce tour-ci, tes diablotins infligent +${up ? 3 : 2} dégâts.`,
    play: (ctx) => {
      ctx.c.impFrenzy = (ctx.c.impFrenzy ?? 0) + (ctx.up ? 3 : 2);
      fx(ctx.c, { kind: 'buff', who: 'player', label: 'Frénésie' });
    },
  },
  {
    id: 'invocation_succube', name: 'Invocation : Succube', type: 'Compétence', rarity: 'peu_commune', cost: 1, shardCost: 2, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Succube ${up ? 4 : 3} tours : ennemis Apeurés, 3 dégâts par tour.`,
    play: (ctx) => summonMajor(ctx.c, 'succube', ctx.up),
  },
  {
    id: 'invocation_molosse', name: 'Invocation : Molosse infernal', type: 'Compétence', rarity: 'peu_commune', cost: 1, shardCost: 2, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Molosse ${up ? 4 : 3} tours : mange malédictions, Verrou magique, 3 dégâts.`,
    play: (ctx) => summonMajor(ctx.c, 'molosse', ctx.up),
  },
  {
    id: 'invocation_rodeur', name: 'Invocation : Rôdeur du néant', type: 'Compétence', rarity: 'peu_commune', cost: 1, shardCost: 2, needsTarget: false, icon: 'bouclier',
    text: (up) => `Rôdeur ${up ? 4 : 3} tours : 8 blocage à chaque fin de tour.`,
    play: (ctx) => summonMajor(ctx.c, 'rodeur', ctx.up),
  },
  {
    id: 'liens_demoniaques', name: 'Liens démoniaques', type: 'Pouvoir', rarity: 'peu_commune', cost: 1, costUp: 0, needsTarget: false, icon: 'pouvoir',
    text: () => `Familier, Légion et Tyran : effets augmentés de 50 %.`,
    play: (ctx) => powerCard(ctx, 'liens_demoniaques', 1, 'Liens démoniaques'),
  },
  {
    id: 'eclat_partage', name: 'Éclat partagé', type: 'Pouvoir', rarity: 'peu_commune', cost: 1, needsTarget: false, innateUp: true, icon: 'pouvoir',
    text: (up) => `Quand un de tes démons tue un ennemi : +1 éclat d'âme.${up ? ' Inné.' : ''}`,
    play: (ctx) => powerCard(ctx, 'eclat_partage', 1, 'Éclat partagé'),
  },
  {
    id: 'lien_ame', name: 'Lien de l\'âme', type: 'Pouvoir', rarity: 'rare', cost: 2, costUp: 1, needsTarget: false, icon: 'pouvoir',
    text: () => `À la fin de ton tour : 1 blocage par diablotin.`,
    play: (ctx) => powerCard(ctx, 'lien_ame', 1, 'Lien de l\'âme'),
  },
  {
    id: 'implosion', name: 'Implosion', type: 'Sort', rarity: 'rare', cost: 2, needsTarget: false, icon: 'feu',
    text: (up) => `Sacrifie ta Légion : ${up ? 6 : 4} dégâts à tous les ennemis par diablotin.`,
    play: (ctx) => {
      const n = sacrificeLegion(ctx.c);
      if (n > 0) nova(ctx, (ctx.up ? 6 : 4) * n);
    },
  },
  {
    id: 'asservissement', name: 'Asservissement', type: 'Compétence', rarity: 'rare', cost: 1, needsTarget: true, exhaust: true, icon: 'pouvoir',
    text: (up) => `Un ennemi (sauf boss) se bat pour toi ${up ? 3 : 2} tours. Épuisé.`,
    play: (ctx) => {
      const t = ctx.target;
      if (!t) return;
      if (isBossEnemy(t)) {
        log(ctx.c, `${t.name} résiste à l'Asservissement.`);
        return;
      }
      t.enslaved = ctx.up ? 3 : 2;
      fx(ctx.c, { kind: 'buff', who: t.uid, label: 'Asservi' });
    },
  },
  {
    id: 'maitre_pactes', name: 'Maître des pactes', type: 'Pouvoir', rarity: 'rare', cost: 1, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Tes Pactes coûtent ${up ? 4 : 2} PV de moins.`,
    play: (ctx) => powerCard(ctx, 'maitre_pactes', ctx.up ? 4 : 2, 'Maître des pactes'),
  },
  {
    id: 'tyran', name: 'Tyran', type: 'Compétence', rarity: 'epique', cost: 2, needsTarget: false, exhaust: true, icon: 'feu',
    text: (up) => `Sacrifie 3+ diablotins. Tyran 3 tours : ${up ? 10 : 8} dégâts +${up ? 3 : 2}/diablotin. Épuisé.`,
    play: (ctx) => {
      const n = sacrificeLegion(ctx.c);
      summonTyran(ctx.c, (ctx.up ? 10 : 8) + (ctx.up ? 3 : 2) * n);
    },
  },

  // --- Destruction ---
  {
    id: 'trait_ombre', name: 'Trait de l\'ombre', type: 'Sort', rarity: 'commune', cost: 1, needsTarget: true, icon: 'pouvoir',
    text: (up, g) => `Inflige ${(up ? 9 : 6) + (g?.shadowBoltBonus ?? 0)} dégâts. +1 éclat.`,
    play: (ctx) => {
      zap(ctx, ctx.up ? 9 : 6);
      gainShards(ctx.c, 1); // la source commune d'éclats, pour les trois arbres : chaque Trait (3 décembre 2026)
    },
  },
  {
    id: 'incinerer', name: 'Incinérer', type: 'Sort', rarity: 'commune', cost: 1, needsTarget: true, icon: 'feu',
    text: (up) => `Inflige ${up ? 10 : 7} dégâts, +${up ? 5 : 4} si la cible est sous Immolation.`,
    play: (ctx) => {
      const immo = !!ctx.target?.dots?.some((d) => d.id === 'immolation');
      zap(ctx, (ctx.up ? 10 : 7) + (immo ? (ctx.up ? 5 : 4) : 0));
      if (ctx.c.gear?.pyromane) shardOnce(ctx, 'pyromane');
    },
  },
  {
    id: 'immolation', name: 'Immolation', type: 'Sort', rarity: 'commune', cost: 2, needsTarget: true, icon: 'feu',
    text: (up, g) => `Inflige ${up ? 11 : 8} dégâts. Immolation : DoT ${(up ? 5 : 4) + (g?.immolationBonus ?? 0)} pendant 3 tours.`,
    play: (ctx) => {
      zap(ctx, ctx.up ? 11 : 8);
      if (ctx.target && !ctx.target.dead) applyDot(ctx.c, ctx.target, 'immolation', (ctx.up ? 5 : 4) + (ctx.c.gear?.immolationBonus ?? 0), 3);
      if (ctx.c.gear?.pyromane) shardOnce(ctx, 'pyromane');
    },
  },
  {
    id: 'deflagration_ombre', name: 'Déflagration d\'ombre', type: 'Sort', rarity: 'commune', cost: 1, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Inflige ${up ? 8 : 5} dégâts à tous les ennemis.`,
    play: (ctx) => {
      nova(ctx, ctx.up ? 8 : 5, (e) => pyroclasm(ctx, e));
      if (ctx.c.gear?.pyromane) shardOnce(ctx, 'pyromane');
    },
  },
  {
    id: 'conflagration', name: 'Conflagration', type: 'Sort', rarity: 'peu_commune', cost: 1, needsTarget: true, icon: 'feu',
    text: (up, g) => `${g?.keepImmolation ? 'Sans la consommer' : 'Consomme l\'Immolation'} : ${up ? 4 : 3} fois ses dégâts restants.`,
    play: (ctx) => {
      const t = ctx.target;
      const immo = t?.dots?.find((d) => d.id === 'immolation');
      if (!t || !immo) return;
      const left = immo.dmg * immo.turns;
      if (!ctx.c.gear?.keepImmolation) t.dots = t.dots!.filter((d) => d !== immo);
      zap(ctx, left * (ctx.up ? 4 : 3));
    },
  },
  {
    id: 'embrasement_ame', name: 'Embrasement de l\'âme', type: 'Compétence', rarity: 'peu_commune', cost: 0, shardCost: 1, needsTarget: false, icon: 'feu',
    text: (up) => `Gagne 2 énergie.${up ? ' Pioche 1 carte.' : ''}`,
    play: (ctx) => {
      ctx.c.player.energy += 2;
      if (ctx.up) drawCards(ctx.c, 1);
    },
  },
  {
    id: 'ombre_et_flammes', name: 'Ombre et flammes', type: 'Pouvoir', rarity: 'peu_commune', cost: 1, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Trait de l'ombre, Incinérer, Immolation : +${up ? 5 : 3} dégâts.`,
    play: (ctx) => powerCard(ctx, 'ombre_et_flammes', ctx.up ? 5 : 3, 'Ombre et flammes'),
  },
  {
    id: 'contrecoup', name: 'Contrecoup', type: 'Pouvoir', rarity: 'peu_commune', cost: 1, needsTarget: false, innateUp: true, icon: 'pouvoir',
    text: (up) => `Quand tu perds des PV : ton prochain Trait de l'ombre coûte 0.${up ? ' Inné.' : ''}`,
    play: (ctx) => powerCard(ctx, 'contrecoup', 1, 'Contrecoup'),
  },
  {
    id: 'trait_chaos', name: 'Trait du chaos', type: 'Sort', rarity: 'rare', cost: 1, shardCost: 4, needsTarget: true, icon: 'feu',
    text: (up) => `${up ? 40 : 30} dégâts, +${up ? 12 : 10} sous Immolation. Ignore le blocage.`,
    play: (ctx) => {
      const immo = !!ctx.target?.dots?.some((d) => d.id === 'immolation');
      zap(ctx, (ctx.up ? 40 : 30) + (immo ? (ctx.up ? 12 : 10) : 0), ctx.target, true);
    },
  },
  {
    id: 'pacte_destruction', name: 'Pacte de destruction', type: 'Compétence', rarity: 'rare', cost: 1, needsTarget: false, icon: 'sang',
    text: (up) => `Perds ${up ? 3 : 6} PV. Ton prochain Sort inflige double dégâts.`,
    play: (ctx) => {
      loseHp(ctx.c, ctx.up ? 3 : 6);
      ctx.c.doubleNext = true;
      fx(ctx.c, { kind: 'buff', who: 'player', label: 'Prochain Sort ×2' });
    },
  },
  {
    id: 'ruine', name: 'Ruine', type: 'Pouvoir', rarity: 'rare', cost: 1, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Tes Sorts à 2 énergie ou plus : +${up ? 9 : 6} dégâts.`,
    play: (ctx) => powerCard(ctx, 'ruine', ctx.up ? 9 : 6, 'Ruine'),
  },
  {
    id: 'pluie_feu_infernale', name: 'Pluie de feu infernale', type: 'Sort', rarity: 'rare', cost: 2, shardCost: 2, needsTarget: false, icon: 'feu',
    text: (up) => `${up ? 16 : 12} dégâts à tous les ennemis. Immolation : DoT ${up ? 4 : 3} pendant 3 tours.`,
    play: (ctx) => nova(ctx, ctx.up ? 16 : 12, (e) => {
      applyDot(ctx.c, e, 'immolation', ctx.up ? 4 : 3, 3);
      pyroclasm(ctx, e);
    }),
  },
  {
    id: 'seigneur_infernal', name: 'Seigneur infernal', type: 'Compétence', rarity: 'epique', cost: 2, shardCost: 2, needsTarget: false, exhaust: true, icon: 'feu',
    text: (up) => `Un Seigneur infernal : ${up ? 16 : 12} dégâts à tous à la fin de tes 3 tours. Épuisé.`,
    play: (ctx) => {
      ctx.c.infernal = ctx.up ? 16 : 12;
      ctx.c.infernalTurns = 3; // « Le début du jeu » : 3 tours, comme le Tyran (tout le combat avant)
      fx(ctx.c, { kind: 'banner', text: 'Le Seigneur infernal s\'écrase sur le champ de bataille !' });
    },
  },
];

export const DEMONISTE_CARDS: Record<string, CardDef> = Object.fromEntries(LIST.map((d) => [d.id, { ...d, classId: 'demoniste' }]));
