// Les cartes du Prêtre : le paquet de départ, le tronc commun, et les arbres Discipline, Sacré et Ombre.
// Référence : docs/classes/PRETRE.md (§4 et §5)
import { addPower, drawCards, fx, healPlayer, isBossEnemy, livingEnemies, playerAttack } from './actions';
import { applyDot, loseHp } from './demoniste';
import { dispelMagic, dispelPoison, enterShadowForm, gainAegis, sacrificeAegis } from './pretre';
import type { CardDef, PlayContext } from './cards';
import type { CombatState, EnemyState } from './types';

/** Égide des anciens : les dégâts renvoyés par l'Égide à chaque coup qu'elle absorbe. */
export const EGIDE_ANCIENS_RENVOI = 3;

function zap(ctx: PlayContext, base: number, target: EnemyState | null = ctx.target): number {
  if (!target || target.dead) return 0;
  const dmg = playerAttack(ctx.c, target, base);
  if (dmg > 0) ctx.dealt = true;
  return dmg;
}

function nova(ctx: PlayContext, base: number): void {
  for (const e of livingEnemies(ctx.c)) if (!e.submerged) zap(ctx, base, e);
}

function heal(ctx: PlayContext, n: number): void {
  const healed = healPlayer(ctx.c, n);
  if (healed > 0) fx(ctx.c, { kind: 'heal', from: 'player', to: 'player', amount: healed });
}

function powerCard(ctx: PlayContext, id: string, value: number, label: string): void {
  addPower(ctx.c, id, value);
  fx(ctx.c, { kind: 'buff', who: 'player', label });
}

type PriestCard = Omit<CardDef, 'classId'>;

const LIST: PriestCard[] = [
  // --- Deck de départ ---
  {
    id: 'priere_garde', name: 'Prière de garde', type: 'Compétence', rarity: 'depart', cost: 1, needsTarget: false, icon: 'bouclier',
    text: (up, g) => `Gagne ${(up ? 8 : 5) + (g?.aegisBonus ?? 0)} Égide.`,
    play: (ctx) => gainAegis(ctx.c, ctx.up ? 8 : 5),
  },

  // --- Tronc commun ---
  {
    id: 'chatiment', name: 'Châtiment', type: 'Sort', school: 'sacre', rarity: 'commune', cost: 1, needsTarget: true, icon: 'pouvoir',
    text: (up, g) => `Inflige ${(up ? 10 : 7) + (g?.smiteBonus ?? 0)} dégâts.`,
    play: (ctx) => zap(ctx, ctx.up ? 10 : 7),
  },
  {
    id: 'soins_rapides', name: 'Soins rapides', type: 'Compétence', rarity: 'commune', cost: 1, needsTarget: false, icon: 'sang',
    text: (up) => `Soigne ${up ? 9 : 6} PV.`,
    play: (ctx) => heal(ctx, ctx.up ? 9 : 6),
  },
  {
    id: 'grace', name: 'Grâce', type: 'Compétence', rarity: 'commune', cost: 1, needsTarget: false, icon: 'sang',
    text: (up) => `Soigne ${up ? 4 : 3} PV au début de tes 3 prochains tours.`,
    play: (ctx) => {
      ctx.c.renew = { amount: ctx.up ? 4 : 3, turns: 3 };
    },
  },
  {
    id: 'dissipation_magie', name: 'Dissipation de la magie', type: 'Compétence', rarity: 'commune', cost: 0, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Dissipe la Magie (malédictions). Pioche ${up ? 2 : 1} carte${up ? 's' : ''}.`,
    play: (ctx) => {
      dispelMagic(ctx.c);
      drawCards(ctx.c, ctx.up ? 2 : 1);
    },
  },
  {
    id: 'purification', name: 'Purification', type: 'Compétence', rarity: 'commune', cost: 0, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Dissipe Toxine et Peste.${up ? ' Soigne 3 PV.' : ''}`,
    play: (ctx) => {
      dispelPoison(ctx.c);
      if (ctx.up) heal(ctx, 3);
    },
  },
  {
    id: 'nova_sacree', name: 'Nova sacrée', type: 'Sort', school: 'sacre', rarity: 'peu_commune', cost: 1, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Inflige ${up ? 7 : 5} dégâts à tous les ennemis. Soigne ${up ? 4 : 3} PV.`,
    play: (ctx) => {
      nova(ctx, ctx.up ? 7 : 5);
      heal(ctx, ctx.up ? 4 : 3);
    },
  },
  {
    id: 'effacement', name: 'Effacement', type: 'Compétence', rarity: 'peu_commune', cost: 0, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Tous les ennemis sont Démoralisés ${up ? 2 : 1} tour${up ? 's' : ''}. Pioche 1 carte.`,
    play: (ctx) => {
      for (const e of livingEnemies(ctx.c)) e.buffs.demoralise = Math.max(e.buffs.demoralise, ctx.up ? 2 : 1);
      drawCards(ctx.c, 1);
    },
  },
  {
    id: 'feu_interieur', name: 'Feu intérieur', type: 'Pouvoir', rarity: 'peu_commune', cost: 1, needsTarget: false, icon: 'pouvoir',
    text: (up, g) => `Gagne ${up ? 2 : 1} Puissance et ${(up ? 9 : 6) + (g?.aegisBonus ?? 0)} Égide.`,
    play: (ctx) => {
      ctx.c.player.puissance += ctx.up ? 2 : 1;
      gainAegis(ctx.c, ctx.up ? 9 : 6);
      powerCard(ctx, 'feu_interieur', 1, 'Feu intérieur');
    },
  },
  {
    id: 'inspiration_divine', name: 'Inspiration divine', type: 'Pouvoir', rarity: 'rare', cost: 2, costUp: 1, needsTarget: false, icon: 'pouvoir',
    text: () => `Pioche 1 carte de plus au début de chaque tour.`,
    play: (ctx) => powerCard(ctx, 'erudition', 1, 'Inspiration divine'),
  },
  {
    id: 'benediction_vigueur', name: 'Bénédiction de vigueur', type: 'Compétence', rarity: 'rare', cost: 1, needsTarget: false, exhaust: true, icon: 'sang',
    text: (up) => `Gagne ${up ? 6 : 4} PV max pour toute l\'expédition. Épuisé.`,
    play: (ctx) => {
      const n = ctx.up ? 6 : 4;
      ctx.c.player.maxHp += n;
      ctx.c.player.hp += n;
      ctx.c.maxHpGain = (ctx.c.maxHpGain ?? 0) + n;
      fx(ctx.c, { kind: 'buff', who: 'player', label: `+${n} PV max` });
    },
  },

  // --- Discipline ---
  {
    id: 'egide_renforcee', name: 'Égide renforcée', type: 'Compétence', rarity: 'commune', cost: 1, needsTarget: false, icon: 'bouclier',
    text: (up, g) => `Gagne ${(up ? 10 : 7) + (g?.aegisBonus ?? 0)} Égide.`,
    play: (ctx) => gainAegis(ctx.c, ctx.up ? 10 : 7),
  },
  {
    id: 'penitence', name: 'Pénitence', type: 'Sort', school: 'sacre', rarity: 'commune', cost: 1, needsTarget: true, icon: 'pouvoir',
    text: (up) => `Inflige ${up ? 6 : 5} dégâts 2 fois. Gagne ${up ? 3 : 2} Égide.`,
    play: (ctx) => {
      zap(ctx, ctx.up ? 6 : 5);
      zap(ctx, ctx.up ? 6 : 5);
      gainAegis(ctx.c, ctx.up ? 3 : 2);
    },
  },
  {
    id: 'bastion_sacre', name: 'Bastion sacré', type: 'Compétence', rarity: 'commune', cost: 2, needsTarget: false, icon: 'bouclier',
    text: (up, g) => `Gagne ${(up ? 17 : 13) + (g?.aegisBonus ?? 0)} Égide.`,
    play: (ctx) => gainAegis(ctx.c, ctx.up ? 17 : 13),
  },
  {
    id: 'sacrifice_soi', name: 'Sacrifice de soi', type: 'Compétence', rarity: 'commune', cost: 0, needsTarget: false, icon: 'sang',
    text: (up) => `Perds 4 PV. Gagne ${up ? 11 : 8} Égide.`,
    play: (ctx) => {
      loseHp(ctx.c, 4, 'Sacrifice');
      gainAegis(ctx.c, ctx.up ? 11 : 8);
    },
  },
  {
    id: 'priere_protection', name: 'Prière de protection', type: 'Compétence', rarity: 'commune', cost: 1, needsTarget: false, icon: 'bouclier',
    text: (up, g) => `Gagne ${(up ? 12 : 8) + (g?.aegisBonus ?? 0)} Égide.`,
    play: (ctx) => gainAegis(ctx.c, ctx.up ? 12 : 8),
  },
  {
    id: 'discernement', name: 'Discernement', type: 'Compétence', rarity: 'commune', cost: 1, costUp: 0, needsTarget: false, icon: 'pouvoir',
    text: (_up, g) => `Pioche 2 cartes. Gagne ${2 + (g?.aegisBonus ?? 0)} Égide.`,
    play: (ctx) => {
      drawCards(ctx.c, 2);
      gainAegis(ctx.c, 2);
    },
  },
  {
    id: 'eclat_foi', name: 'Éclat de foi', type: 'Sort', school: 'sacre', rarity: 'peu_commune', cost: 1, needsTarget: true, icon: 'pouvoir',
    // « Le début du jeu » (D) : bandeau « Sacrifice » ; en combat, l'interface écrit le vrai chiffre (sacrificeText).
    text: (up) => (up ? 'Sacrifice : le tiers de ton Égide. Inflige la moitié de ton Égide.' : 'Sacrifice : la moitié de ton Égide. Inflige autant de dégâts.'),
    play: (ctx) => {
      const a = ctx.c.aegis ?? 0;
      const dmg = Math.floor(a / 2);
      if (dmg <= 0) return;
      sacrificeAegis(ctx.c, ctx.up ? Math.floor(a / 3) : dmg);
      zap(ctx, dmg);
    },
  },
  {
    id: 'rayon_lumiere', name: 'Rayon de lumière', type: 'Sort', school: 'sacre', rarity: 'peu_commune', cost: 2, needsTarget: true, icon: 'pouvoir',
    text: (up) => `Inflige ${up ? 19 : 15} dégâts. Gagne ${up ? 6 : 4} Égide.`,
    play: (ctx) => {
      zap(ctx, ctx.up ? 19 : 15);
      gainAegis(ctx.c, ctx.up ? 6 : 4);
    },
  },
  {
    id: 'meditation_sacree', name: 'Méditation', type: 'Pouvoir', rarity: 'peu_commune', cost: 1, costUp: 0, needsTarget: false, icon: 'pouvoir',
    text: () => `Début de tour, si tu as de l'Égide (gardée) : 3 dégâts au hasard.`,
    play: (ctx) => powerCard(ctx, 'meditation_sacree', 3, 'Méditation'),
  },
  {
    id: 'lumiere_persistante', name: 'Lumière persistante', type: 'Pouvoir', rarity: 'peu_commune', cost: 1, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Au début de ton tour, gagne ${up ? 3 : 2} Égide.`,
    play: (ctx) => powerCard(ctx, 'lumiere_persistante', ctx.up ? 3 : 2, 'Lumière persistante'),
  },
  {
    id: 'clarte', name: 'Clarté', type: 'Compétence', rarity: 'peu_commune', cost: 0, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Si tu as 10 Égide ou plus (gardée) : +${up ? 2 : 1} énergie.`,
    play: (ctx) => {
      if ((ctx.c.aegis ?? 0) >= 10) ctx.c.player.energy += ctx.up ? 2 : 1;
    },
  },
  {
    id: 'expiation', name: 'Expiation', type: 'Pouvoir', rarity: 'commune', cost: 1, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Chaque Sort qui inflige des dégâts : gagne ${up ? 2 : 1} Égide.`,
    play: (ctx) => powerCard(ctx, 'expiation', ctx.up ? 2 : 1, 'Expiation'),
  },
  {
    id: 'ame_inebranlable', name: 'Âme inébranlable', type: 'Pouvoir', rarity: 'rare', cost: 2, costUp: 1, needsTarget: false, icon: 'pouvoir',
    text: () => `Égide maximale : 50. Début de ton tour : +2 Égide.`,
    play: (ctx) => {
      ctx.c.maxAegis = Math.max(ctx.c.maxAegis ?? 30, 50);
      powerCard(ctx, 'ame_inebranlable', 1, 'Âme inébranlable');
    },
  },
  {
    id: 'egide_anciens', name: 'Égide des anciens', type: 'Pouvoir', rarity: 'epique', cost: 2, costUp: 1, needsTarget: false, icon: 'bouclier',
    text: (up, g) => `Gagne ${(up ? 16 : 12) + (g?.aegisBonus ?? 0)} Égide. Coup absorbé : renvoie 3. Sort : +1 Égide.`,
    play: (ctx) => {
      gainAegis(ctx.c, ctx.up ? 16 : 12);
      // Jusqu'à la fin du combat : chaque coup absorbé par l'Égide renvoie des dégâts à l'attaquant, et chaque Sort qui blesse rend de l'Égide.
      ctx.c.aegisThorns = EGIDE_ANCIENS_RENVOI;
      ctx.c.aegisSiphon = 1;
      fx(ctx.c, { kind: 'buff', who: 'player', label: 'Égide des anciens' });
    },
  },
  {
    id: 'bouclier_discipline', name: 'Bouclier de discipline', type: 'Compétence', rarity: 'commune', cost: 1, needsTarget: false, icon: 'bouclier',
    text: (up, g) => `Gagne ${(up ? 9 : 6) + (g?.aegisBonus ?? 0)} Égide. Ce tour : chaque Sort qui blesse, +2 Égide.`,
    play: (ctx) => {
      gainAegis(ctx.c, ctx.up ? 9 : 6);
      ctx.c.disciplineShield = true;
    },
  },

  // --- Sacré ---
  {
    id: 'chatiment_ardent', name: 'Châtiment ardent', type: 'Sort', school: 'sacre', rarity: 'commune', cost: 1, needsTarget: true, icon: 'feu',
    text: (up, g) => `Inflige ${(up ? 12 : 9) + (g?.smiteBonus ?? 0)} dégâts. Soigne ${up ? 3 : 2} PV.`,
    play: (ctx) => {
      zap(ctx, ctx.up ? 12 : 9);
      heal(ctx, ctx.up ? 3 : 2);
    },
  },
  {
    id: 'feu_sacre', name: 'Feu sacré', type: 'Sort', school: 'sacre', rarity: 'commune', cost: 2, needsTarget: true, icon: 'feu',
    text: (up) => `Inflige ${up ? 16 : 12} dégâts. DoT ${up ? 4 : 3} pendant 3 tours. Soigne ${up ? 3 : 2} PV.`,
    play: (ctx) => {
      zap(ctx, ctx.up ? 16 : 12);
      if (ctx.target && !ctx.target.dead) applyDot(ctx.c, ctx.target, 'feu_sacre', ctx.up ? 4 : 3, 3);
      heal(ctx, ctx.up ? 3 : 2);
    },
  },
  {
    id: 'soins_superieurs', name: 'Soins supérieurs', type: 'Compétence', rarity: 'commune', cost: 2, needsTarget: false, icon: 'sang',
    text: (up) => `Soigne ${up ? 16 : 12} PV. Pioche 1 carte.`,
    play: (ctx) => {
      heal(ctx, ctx.up ? 16 : 12);
      drawCards(ctx.c, 1);
    },
  },
  {
    id: 'cercle_soins', name: 'Cercle de soins', type: 'Compétence', rarity: 'commune', cost: 1, needsTarget: false, icon: 'sang',
    text: (up, g) => `Soigne ${up ? 6 : 4} PV et gagne ${(up ? 4 : 3) + (g?.aegisBonus ?? 0)} Égide.`,
    play: (ctx) => {
      heal(ctx, ctx.up ? 6 : 4);
      gainAegis(ctx.c, ctx.up ? 4 : 3);
    },
  },
  {
    id: 'grace_divine', name: 'Grâce divine', type: 'Compétence', rarity: 'commune', cost: 0, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Soigne ${up ? 5 : 3} PV. Pioche 1 carte.`,
    play: (ctx) => {
      heal(ctx, ctx.up ? 5 : 3);
      drawCards(ctx.c, 1);
    },
  },
  {
    id: 'colere_divine', name: 'Colère divine', type: 'Sort', school: 'sacre', rarity: 'peu_commune', cost: 1, needsTarget: true, icon: 'feu',
    text: (up) => `Inflige ${up ? 12 : 9} dégâts, ${up ? 19 : 15} si tu t'es soigné ce tour.`,
    play: (ctx) => {
      const healed = !!ctx.c.healedThisTurn;
      zap(ctx, healed ? (ctx.up ? 19 : 15) : ctx.up ? 12 : 9);
    },
  },
  {
    id: 'lumiere_eclatante', name: 'Lumière éclatante', type: 'Sort', school: 'sacre', rarity: 'peu_commune', cost: 2, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Inflige ${up ? 13 : 10} dégâts à tous les ennemis. Soigne ${up ? 6 : 4} PV.`,
    play: (ctx) => {
      nova(ctx, ctx.up ? 13 : 10);
      heal(ctx, ctx.up ? 6 : 4);
    },
  },
  {
    id: 'sol_sacre', name: 'Sol sacré', type: 'Pouvoir', rarity: 'peu_commune', cost: 1, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Début de ton tour : ${up ? 4 : 3} dégâts à tous, soigne ${up ? 3 : 2} PV.`,
    play: (ctx) => powerCard(ctx, 'sol_sacre', ctx.up ? 4 : 3, 'Sol sacré'),
  },
  {
    id: 'chant_lumiere', name: 'Chant de lumière', type: 'Pouvoir', rarity: 'peu_commune', cost: 1, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Chaque fois que tu te soignes : gagne ${up ? 3 : 2} Égide.`,
    play: (ctx) => powerCard(ctx, 'chant_lumiere', ctx.up ? 3 : 2, 'Chant de lumière'),
  },
  {
    id: 'cantique', name: 'Cantique', type: 'Compétence', rarity: 'rare', cost: 2, needsTarget: false, exhaust: true, exhaustUp: false, icon: 'sang',
    text: (up) => `Soigne 10 PV. Pioche 2 cartes.${up ? '' : ' Épuisé.'}`,
    play: (ctx) => {
      heal(ctx, 10);
      drawCards(ctx.c, 2);
    },
  },
  {
    id: 'courroux_celeste', name: 'Courroux céleste', type: 'Sort', school: 'sacre', rarity: 'rare', cost: 1, needsTarget: true, icon: 'feu',
    text: (up, g) => `Inflige ${(up ? 5 : 4) + (g?.wrathBonus ?? 0)} dégâts par soin reçu ce combat (6 au plus).`,
    play: (ctx) => {
      const n = Math.min(6, ctx.c.healsTaken ?? 0);
      if (n > 0) zap(ctx, n * ((ctx.up ? 5 : 4) + (ctx.c.gear?.wrathBonus ?? 0)));
    },
  },
  {
    id: 'ange_gardien', name: 'Ange gardien', type: 'Pouvoir', rarity: 'rare', cost: 2, costUp: 1, needsTarget: false, icon: 'pouvoir',
    text: () => `1 fois par combat, à 0 PV : tu restes à 1 PV et récupères 15 PV.`,
    play: (ctx) => powerCard(ctx, 'ange_gardien', 1, 'Ange gardien'),
  },
  {
    id: 'esprit_guerison', name: 'Esprit de guérison', type: 'Pouvoir', rarity: 'rare', cost: 1, costUp: 0, needsTarget: false, icon: 'pouvoir',
    text: () => `Tout ton soin en trop devient de l'Égide.`,
    play: (ctx) => powerCard(ctx, 'esprit_guerison', 1, 'Esprit de guérison'),
  },
  {
    id: 'ascension_lumineuse', name: 'Ascension lumineuse', type: 'Pouvoir', rarity: 'epique', cost: 1, costUp: 0, needsTarget: false, icon: 'pouvoir',
    text: () => `Chaque soin : autant de dégâts à un ennemi au hasard.`,
    play: (ctx) => powerCard(ctx, 'ascension', 1, 'Ascension lumineuse'),
  },

  // --- Ombre ---
  {
    id: 'murmure_douleur', name: 'Murmure de douleur', type: 'Sort', school: 'ombre', rarity: 'commune', cost: 1, needsTarget: true, icon: 'sang',
    text: (up, g) => `DoT ${(up ? 5 : 4) + (g?.painBonus ?? 0)} pendant 4 tours.`,
    play: (ctx) => {
      if (ctx.target) applyDot(ctx.c, ctx.target, 'douleur', (ctx.up ? 5 : 4) + (ctx.c.gear?.painBonus ?? 0), 4);
    },
  },
  {
    id: 'attaque_mentale', name: 'Attaque mentale', type: 'Sort', school: 'ombre', rarity: 'commune', cost: 1, needsTarget: true, icon: 'pouvoir',
    text: (up) => `Inflige ${up ? 14 : 11} dégâts.`,
    play: (ctx) => zap(ctx, ctx.up ? 14 : 11),
  },
  {
    id: 'fouet_psychique', name: 'Fouet psychique', type: 'Sort', school: 'ombre', rarity: 'commune', cost: 2, needsTarget: true, icon: 'pouvoir',
    text: (up, g) => `Inflige ${up ? 5 : 4} dégâts ${3 + (g?.flayExtra ?? 0)} fois. Ralenti 1 tour.`,
    play: (ctx) => {
      for (let i = 0; i < 3 + (ctx.c.gear?.flayExtra ?? 0); i++) zap(ctx, ctx.up ? 5 : 4);
      if (ctx.target && !ctx.target.dead) ctx.target.buffs.ralenti = Math.max(ctx.target.buffs.ralenti, 1);
    },
  },
  {
    id: 'eclat_ombre', name: 'Éclat d\'ombre', type: 'Sort', school: 'ombre', rarity: 'commune', cost: 1, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Inflige ${up ? 9 : 6} dégâts à tous les ennemis.`,
    play: (ctx) => nova(ctx, ctx.up ? 9 : 6),
  },
  {
    id: 'voile_ombre', name: 'Voile d\'ombre', type: 'Compétence', rarity: 'commune', cost: 1, needsTarget: false, icon: 'bouclier',
    text: (up, g) => `Gagne ${(up ? 9 : 6) + (g?.aegisBonus ?? 0)} Égide, +3 en Forme d'Ombre.`,
    play: (ctx) => gainAegis(ctx.c, (ctx.up ? 9 : 6) + (ctx.c.shadowForm ? 3 : 0)),
  },
  {
    id: 'murmures_neant', name: 'Murmures du néant', type: 'Compétence', rarity: 'commune', cost: 0, needsTarget: false, icon: 'sang',
    text: (up) => `Perds 2 PV. Pioche ${up ? 3 : 2} cartes.`,
    play: (ctx) => {
      loseHp(ctx.c, 2, 'Néant');
      drawCards(ctx.c, ctx.up ? 3 : 2);
    },
  },
  {
    id: 'toucher_vampirique', name: 'Toucher vampirique', type: 'Sort', school: 'ombre', rarity: 'peu_commune', cost: 1, needsTarget: true, icon: 'sang',
    text: (up) => `DoT ${up ? 4 : 3} pendant 3 tours. À chaque fois : soigne ${up ? 2 : 1} PV.`,
    play: (ctx) => {
      if (ctx.target) applyDot(ctx.c, ctx.target, 'vampirique', ctx.up ? 4 : 3, 3, 0, ctx.up ? 2 : 1);
    },
  },
  {
    id: 'murmure_mort', name: 'Murmure de mort', type: 'Sort', school: 'ombre', rarity: 'peu_commune', cost: 1, needsTarget: true, icon: 'sang',
    text: (up) => `Inflige ${up ? 19 : 14} dégâts. Perds 4 PV.`,
    play: (ctx) => {
      zap(ctx, ctx.up ? 19 : 14);
      loseHp(ctx.c, 4, 'Murmure de mort');
    },
  },
  {
    id: 'etreinte_vampirique', name: 'Étreinte vampirique', type: 'Pouvoir', rarity: 'peu_commune', cost: 1, needsTarget: false, icon: 'pouvoir',
    text: (up, g) => `Tes Sorts d'Ombre qui blessent : soigne ${(up ? 3 : 2) + (g?.vampHunger ?? 0)} PV.`,
    play: (ctx) => powerCard(ctx, 'etreinte_vampirique', ctx.up ? 3 : 2, 'Étreinte vampirique'),
  },
  {
    id: 'esprit_tourmente', name: 'Esprit tourmenté', type: 'Pouvoir', rarity: 'peu_commune', cost: 1, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Un de tes DoT tue : pioche 2 cartes${up ? ' et +1 énergie' : ''}.`,
    play: (ctx) => powerCard(ctx, 'esprit_tourmente', ctx.up ? 2 : 1, 'Esprit tourmenté'),
  },
  {
    id: 'peste_mentale', name: 'Peste mentale', type: 'Sort', school: 'ombre', rarity: 'rare', cost: 2, needsTarget: true, icon: 'sang',
    text: (up) => `DoT ${up ? 7 : 5} pendant 4 tours. À chaque fois : soigne 2 PV.`,
    play: (ctx) => {
      if (ctx.target) applyDot(ctx.c, ctx.target, 'peste_mentale', ctx.up ? 7 : 5, 4, 0, 2);
    },
  },
  {
    id: 'controle_mental', name: 'Contrôle mental', type: 'Compétence', rarity: 'rare', cost: 2, costUp: 1, needsTarget: true, exhaust: true, icon: 'pouvoir',
    text: () => `Un ennemi (sauf boss) attaque un autre ennemi à son tour. Épuisé.`,
    play: (ctx) => {
      const t = ctx.target;
      if (t && !isBossEnemy(t)) {
        t.enslaved = 1;
        fx(ctx.c, { kind: 'buff', who: t.uid, label: 'Contrôle mental' });
      }
    },
  },
  {
    id: 'tenebres_interieures', name: 'Ténèbres intérieures', type: 'Pouvoir', rarity: 'rare', cost: 1, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Tes DoT infligent +${up ? 2 : 1} dégât${up ? 's' : ''}.`,
    play: (ctx) => powerCard(ctx, 'tenebres', ctx.up ? 2 : 1, 'Ténèbres intérieures'),
  },
  {
    id: 'ombrefiel', name: 'Ombrefiel', type: 'Pouvoir', rarity: 'rare', cost: 1, costUp: 0, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Chaque tour, il frappe ${up ? 8 : 6} et te soigne de 3.`,
    play: (ctx) => powerCard(ctx, 'ombrefiel', ctx.up ? 8 : 6, 'Ombrefiel'),
  },
  {
    id: 'forme_noire', name: 'Forme d\'Ombre', type: 'Pouvoir', rarity: 'epique', cost: 2, costUp: 1, needsTarget: false, icon: 'pouvoir',
    text: () => `DoT immédiats. Sorts d'Ombre +50 %, DoT +2, vampirisme. Subis +20 %.`,
    play: (ctx) => {
      enterShadowForm(ctx.c);
      ctx.dealt = true;
    },
  },
  {
    id: 'sacrement', name: 'Sacrement', type: 'Pouvoir', rarity: 'commune', cost: 1, costUp: 0, needsTarget: false, icon: 'pouvoir',
    text: (up) => `Chaque soin reçu inflige ${up ? 'les trois quarts' : 'la moitié'} de son montant en dégâts.`,
    play: (ctx) => powerCard(ctx, 'sacrement', ctx.up ? 75 : 50, 'Sacrement'),
  },
];

export const PRETRE_CARDS: Record<string, CardDef> = Object.fromEntries(LIST.map((d) => [d.id, { ...d, classId: 'pretre' }]));

/** Éclat de foi en combat : le vrai chiffre (« Sacrifice : 12 Égide. Inflige 12 dégâts. »). */
export function sacrificeText(c: CombatState, up: boolean): string {
  const a = c.aegis ?? 0;
  const dmg = Math.floor(a / 2);
  return `Sacrifice : ${up ? Math.floor(a / 3) : dmg} Égide. Inflige ${dmg} dégâts.`;
}
