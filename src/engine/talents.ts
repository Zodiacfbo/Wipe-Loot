// Les talents : 3 arbres de 5 paliers par classe, 1 point par niveau de classe (10 au maximum).
// Le palier 5 (la carte épique) coûte 3 points : un arbre complet en coûte 7, on ne peut en finir qu'un seul.
// Référence : docs/CONCEPT.md (§9), docs/classes/GUERRIER.md (§7) et docs/classes/MAGE.md (§7)
import type { ItemEffects } from './items';

export type TreeId = string;
export type Choice = 'A' | 'B';
/** La répartition des points : pour chaque arbre, le choix fait à chaque palier pris (dans l'ordre). */
export type TalentAlloc = Record<TreeId, Choice[]>;

export interface TalentDef {
  id: string;
  name: string;
  text: string;
  /** Effets en combat (additionnés à ceux de l'équipement). */
  fx?: ItemEffects;
  /** Sort ajouté à la barre au début de la run. */
  spell?: string;
  /** Carte épique ajoutée au paquet de départ (palier 5). */
  card?: string;
  maxHp?: number;
  /** Emplacements de barre en plus. */
  barSlots?: number;
}

export interface TreeDef {
  id: TreeId;
  name: string;
  theme: string;
  /** Paliers 1 à 4 : deux choix ; palier 5 : la carte épique (un seul choix). */
  tiers: TalentDef[][];
  /** Les cartes de cet arbre (pour orienter les récompenses). */
  cards: string[];
}

const t = (id: string, name: string, text: string, extra: Omit<TalentDef, 'id' | 'name' | 'text'> = {}): TalentDef =>
  ({ id, name, text, ...extra });

/** Les arbres du Guerrier. */
export const TREES: TreeDef[] = [
  {
    // 27 novembre 2026 : le champion, l'exécuteur (fiche du Guerrier §12). Posture : Combat.
    id: 'armes', name: 'Armes', theme: 'Le champion : gros coups et Exécution',
    tiers: [
      [t('lame_aiguisee', 'Lame aiguisée', 'Frappe et Frappe héroïque infligent +3 dégâts.', { fx: { strikeBonus: 3 } }),
        t('colere_interieure', 'Colère intérieure', 'Gagne 2 rage au début de chaque tour.', { fx: { turnRage: 2 } })],
      [t('brise_armure', 'Brise-armure', 'Ton Armure fracassée dure 1 tour de plus.', { fx: { fractureDuration: 1 } }),
        t('entaille', 'Entaille', 'Tes Attaques à 2 énergie ou plus appliquent Armure fracassée 1 tour.', { fx: { heavyFracture: 1 } })],
      [t('t_coup_de_pommeau', 'Coup de pommeau', 'Ajoute ce sort à ta barre : Interruption, 2 dégâts.', { spell: 'coup_de_pommeau' }),
        t('impact', 'Impact', 'Exécution passe au bonus de dégâts à 40 % de PV de la cible au lieu de 30 %.', { fx: { executeThreshold: 40 } })],
      [t('implacable', 'Implacable', 'Quand tu tues un ennemi, gagne 3 rage et pioche 1 carte.', { fx: { killRage: 3, killDraw: 1 } }),
        t('arme_lourde', 'Arme lourde', 'Tes Attaques qui coûtent 2 énergie ou plus infligent +6 dégâts.', { fx: { heavyAttackBonus: 6 } })],
      [t('t_frappe_mortelle', 'Frappe mortelle', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'frappe_mortelle' })],
    ],
    cards: ['execution', 'fracasser_armure', 'fulgurance', 'frappe_ecrasante', 'coup_de_grace', 'balayage', 'concentration_martiale',
      'frappe_du_colosse', 'tempete_acier', 'maitre_armes', 'frappe_mortelle', 'frappe_brutale', 'brise_guerre'],
  },
  {
    // 27 novembre 2026 : le barbare à deux armes, qui saigne et se soigne en tapant. Posture : Berserker.
    id: 'fureur', name: 'Fureur', theme: 'Le barbare : saignements, deux armes et soins',
    tiers: [
      [t('cruaute', 'Cruauté', 'Commence chaque combat avec 1 Puissance.', { fx: { startPuissance: 1 } }),
        t('robuste', 'Robuste', '+10 PV max.', { maxHp: 10 })],
      [t('plaies_profondes', 'Plaies profondes', 'Tes Saignements durent 1 tour de plus.', { fx: { bleedDuration: 1 } }),
        t('soif_de_sang', 'Soif de sang', 'Tes Attaques sur un ennemi qui Saigne te soignent 1 PV.', { fx: { bleedLeech: 1 } })],
      [t('deux_armes', 'Deux armes', 'Ton 2e bijou devient une main gauche : il peut porter une arme.'),
        t('t_regeneration_enragee', 'Régénération enragée', 'Ajoute ce sort à ta barre : dépense ta rage, soigne 2 PV par point (1 fois par combat).', { spell: 'regeneration_enragee' })],
      [t('t_temerite', 'Témérité', 'Ajoute ce sort à ta barre : Attaques +50 % ce tour-ci, tu subis +25 %.', { spell: 'temerite' }),
        t('frenesie', 'Frénésie', 'Quand tu joues ta 3e Attaque d\'un tour, gagne 1 énergie (1 fois par tour).', { fx: { frenzyEnergy: 1 } })],
      [t('t_sanguinaire', 'Sanguinaire', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'sanguinaire' })],
    ],
    cards: ['taillade', 'pourfendre', 'entaille_profonde', 'coup_de_folie', 'rage_sanglante', 'frappe_frenetique', 'ruee_sanguinaire',
      'tourbillon', 'enrage', 'rafale', 'ambidextrie', 'furie_croissante', 'fureur_suicidaire', 'furie_inextinguible', 'sanguinaire'],
  },
  {
    // 27 novembre 2026 : le tank, bouclier et Cris. Posture : Défensive.
    id: 'protection', name: 'Protection', theme: 'Le tank : blocage, bouclier et Cris',
    tiers: [
      [t('bouclier_lourd', 'Bouclier lourd', 'Tes cartes de blocage donnent +1 blocage.', { fx: { blockBonus: 1 } }),
        t('voix_de_stentor', 'Voix de stentor', 'Tes Cris (et Hurlement furieux) donnent 1 rage de plus, et leurs Démoralisés durent 1 tour de plus.', { fx: { shoutBonus: 1 } })],
      [t('garde_haute', 'Garde haute', 'Commence chaque combat avec 5 blocage.', { fx: { startBlock: 5 } }),
        t('presence_menacante', 'Présence menaçante', 'Au début de chaque combat, tous les ennemis sont Démoralisés 1 tour.', { fx: { startDemoralise: 1 } })],
      [t('t_rempart', 'Rempart', 'Ajoute ce sort à ta barre (1 énergie) : dégâts subis divisés par deux jusqu\'au prochain tour.', { spell: 'rempart' }),
        t('t_cri_de_defi', 'Cri de défi', 'Ajoute ce sort à ta barre : tous les ennemis t\'attaquent, incantations annulées.', { spell: 'cri_de_defi' })],
      [t('t_dernier_rempart', 'Dernier rempart', 'Ajoute ce sort à ta barre : soigne 15 % de tes PV max, une fois par combat.', { spell: 'dernier_rempart' }),
        t('mur_boucliers', 'Mur de boucliers', 'Chaque Cri te donne 3 blocage.', { fx: { criBlock: 3 } })],
      [t('t_heurt_de_bouclier', 'Heurt de bouclier', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'heurt_de_bouclier' })],
    ],
    cards: ['coup_de_bouclier', 'cri_demoralisant', 'cri_intimidation', 'cri_de_ralliement', 'levee_de_bouclier', 'vengeance', 'provocation',
      'charge_du_bouclier', 'tenacite', 'peau_de_fer', 'riposte_bouclier', 'garde_de_fer', 'bastion', 'heurt_de_bouclier'],
  },
];

/** Les arbres du Mage. */
export const MAGE_TREES: TreeDef[] = [
  {
    id: 'arcane', name: 'Arcane', theme: 'Puissance brute et pioche',
    tiers: [
      [t('subtilite_arcanique', 'Subtilité arcanique', 'Commence chaque combat avec 3 charges arcaniques.', { fx: { startCharges: 3 } }),
        t('meditation', 'Méditation', 'Pioche 1 carte de plus aux 2 premiers tours de chaque combat.', { fx: { firstTurnDraw: 1, secondTurnDraw: 1 } })],
      [t('stabilite', 'Stabilité', 'Chaque charge arcanique donne +2 dégâts au lieu de +1, et la Pleine charge +12 au lieu de +8.', { fx: { noOverload: 1, chargeBonus: 1 } }),
        t('esprit_clair', 'Esprit clair', 'Barrage arcanique coûte 0 et pioche 1 carte de plus.', { fx: { barrageDraw: 1, barrageFree: 1 } })],
      [t('t_evocation', 'Évocation', 'Ajoute ce sort à ta barre : +2 énergie et pioche 1 carte.', { spell: 'evocation' }),
        t('t_pouvoir_arcanes', 'Pouvoir des arcanes', 'Ajoute ce sort à ta barre : tes Sorts infligent +50 % ce tour-ci.', { spell: 'pouvoir_arcanes' })],
      [t('t_clignement', 'Clignement', 'Ajoute ce sort à ta barre : retire les cartes-statut de ta main sans subir leur effet, 4 blocage.', { spell: 'clignement' }),
        t('memoire_arcanique', 'Mémoire arcanique', 'À la fin de ton tour, la carte la plus chère de ta main reste en main et coûte 1 de moins au tour suivant.', { fx: { keepCard: 1, keepCheap: 1 } })],
      [t('t_tempete_arcanique', 'Tempête arcanique', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'tempete_arcanique' })],
    ],
    cards: ['projectiles_arcaniques', 'deflagration_arcanique', 'focalisation', 'flux_arcanique', 'bouclier_arcanique', 'rayon_arcanique',
      'barrage_arcanique', 'presence_esprit', 'resonance', 'reflexion_sorts', 'distorsion_temporelle', 'concentration_arcanique', 'esprit_vif', 'tempete_arcanique'],
  },
  {
    id: 'feu', name: 'Feu', theme: 'La Brûlure qui consume',
    tiers: [
      [t('feu_intense', 'Feu intense', 'Tes applications de 2 Brûlure ou plus sont augmentées de 1.', { fx: { burnBonus: 1 } }),
        t('m_impact', 'Impact', 'Tes Sorts de Feu infligent +1 dégât.', { fx: { fireSpellBonus: 1 } })],
      [t('brasier', 'Brasier', 'Quand tu appliques de la Brûlure à une cible qui en a déjà 5 ou plus, applique 2 de plus.', { fx: { brasier: 2 } }),
        t('souffle_du_dragon', 'Souffle du dragon', 'Au début de chaque combat, applique Brûlure 3 à tous les ennemis.', { fx: { startBurn: 3 } })],
      [t('t_combustion', 'Combustion', 'Ajoute ce sort à ta barre : double la Brûlure de tous les ennemis.', { spell: 'combustion' }),
        t('t_souffle_ardent', 'Souffle ardent', 'Ajoute ce sort à ta barre : 4 dégâts et Brûlure 2 à tous les ennemis.', { spell: 'souffle_ardent' })],
      [t('pyromane_noir', 'Pyromane', 'La recharge de Combustion et de Souffle ardent diminue de 1.', { fx: { fireSpellCd: 1 } }),
        t('flammes_eternelles', 'Flammes éternelles', 'La Brûlure des boss et des gardiens ne diminue plus.', { fx: { bossBurnKeep: 1 } })],
      [t('t_pyrolance', 'Pyrolance', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'pyrolance' })],
    ],
    cards: ['roussir', 'etincelle', 'boule_de_feu', 'cone_de_flammes', 'bouclier_de_flammes', 'eruption', 'incendie', 'embrasement',
      'armure_de_lave', 'explosion_de_flammes', 'meteore', 'chaleur_intense', 'pyromanie', 'pyrolance'],
  },
  {
    id: 'givre', name: 'Givre', theme: 'Contrôle et Fracasser',
    tiers: [
      [t('hiver_precoce', 'Hiver précoce', 'Toutes tes applications de Gel sont augmentées de 1.', { fx: { gelBonus: 1 } }),
        t('givre_durable', 'Givre durable', 'Quand un ennemi devient Gelé, gagne 5 blocage.', { fx: { freezeBlock: 5 } })],
      [t('froid_glacial', 'Froid glacial', 'Un ennemi devient Gelé à 4 cumuls de Gel au lieu de 5.', { fx: { freezeEarly: 1 } }),
        t('fragilite', 'Fragilité', 'Tes cartes avec Fracasser infligent +5 dégâts.', { fx: { shatterBonus: 5 } })],
      [t('t_carapace_de_glace', 'Carapace de glace', 'Ajoute ce sort à ta barre (1 énergie) : immunisé à tous les dégâts jusqu\'au prochain tour, mais ton tour se termine.', { spell: 'carapace_de_glace' }),
        t('t_orbe_glaciale', 'Orbe glaciale', 'Ajoute ce sort à ta barre : 4 dégâts et Gel 2 à tous les ennemis.', { spell: 'orbe_glaciale' })],
      [t('coeur_gele', 'Cœur gelé', 'Chaque fois qu\'un ennemi devient Gelé pendant ton tour, gagne 1 énergie.', { fx: { freezeEnergy: 1 } }),
        t('hiver_sans_fin', 'Hiver sans fin', 'La recharge de Carapace de glace et d\'Orbe glaciale diminue de 1.', { fx: { iceBlockCd: 1 } })],
      [t('t_fracas_glaciaire', 'Fracas glaciaire', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'fracas_glaciaire' })],
    ],
    cards: ['eclair_de_givre', 'lance_de_glace', 'gelure', 'cone_de_froid', 'barriere_de_glace', 'armure_de_givre', 'morsure_du_froid',
      'toucher_glacial', 'souffle_polaire', 'tempete_de_neige', 'prison_de_glace', 'fragmentation', 'coeur_de_glace', 'fracas_glaciaire'],
  },
];

/** Les arbres du Démoniste. */
export const DEMONISTE_TREES: TreeDef[] = [
  {
    id: 'affliction', name: 'Affliction', theme: 'DoT et malédictions',
    tiers: [
      [t('corruption_amelioree', 'Corruption améliorée', 'Tes DoT infligent +1 dégât par tour, et tes autres DoT ont 10 % de chances par tick de donner 1 éclat, comme Corruption.', { fx: { dotBonus: 1, dotShard: 10 } }),
        t('malediction_durable', 'Malédictions durables', 'Tes Malédictions durent 2 tours de plus. Ta 1re Malédiction de chaque combat coûte 0.', { fx: { curseDuration: 2, firstCurseFree: 1 } })],
      [t('grimoire_sacrifice', 'Grimoire de sacrifice', 'Plus de familier. DoT et Sorts +1 dégât, 1 Robustesse, 1 carte piochée de plus par tour, et chaque tick de DoT a 40 % de chances de rendre ton prochain Trait de l\'ombre gratuit.', { fx: { noFamiliar: 40, dotBonus: 1, startRobustesse: 1, spellBonus: 1, turnDraw: 1 } }),
        t('double_malediction', 'Double malédiction', 'Chaque ennemi peut porter 2 de tes Malédictions au lieu d\'une.', { fx: { doubleCurse: 1 } })],
      [t('t_amplifier', 'Amplifier la malédiction', 'Ajoute ce sort à ta barre : l\'effet de ta prochaine Malédiction est doublé.', { spell: 'amplifier' }),
        t('t_spirale_mortelle', 'Spirale mortelle', 'Ajoute ce sort à ta barre : 8 dégâts, soigne 8 PV, Apeuré.', { spell: 'spirale_mortelle' })],
      [t('contagion_naturelle', 'Contagion naturelle', 'Tes DoT durent 1 tour de plus, et quand un ennemi meurt, ses DoT passent à un autre ennemi.', { fx: { naturalContagion: 1, dotDuration: 1 } }),
        t('tourmenteur', 'Tourmenteur', 'Tes DoT infligent +1 dégât à un ennemi maudit.', { fx: { tormentor: 1 } })],
      [t('t_recolte_ames', 'Récolte des âmes', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'recolte_ames' })],
    ],
    cards: ['corruption', 'malediction_souffrance', 'malediction_faiblesse', 'malediction_fatigue', 'pacte_souffrance', 'ombre_persistante',
      'malediction_elements', 'fleau_rampant', 'hantise', 'etreinte_ombre', 'contagion', 'moisson_sombre', 'tourment', 'graine_corruption', 'recolte_ames'],
  },
  {
    id: 'demonologie', name: 'Démonologie', theme: 'La Légion',
    tiers: [
      [t('premier_appel', 'Premier appel', 'Tu commences chaque combat avec 1 diablotin dans ta Légion.', { fx: { legionStart: 1 } }),
        t('peau_demoniaque', 'Peau démoniaque', '+10 PV max.', { maxHp: 10 })],
      [t('diablotins_voraces', 'Diablotins voraces', 'Tes diablotins infligent +1 dégât, et un diablotin sur trois te soigne de 1 PV.', { fx: { impBonus: 1, impLeech: 1 } }),
        t('demons_majeurs', 'Démons majeurs renforcés', 'Les Invocations de démons majeurs ne coûtent plus d\'éclat et durent 1 tour de plus.', { fx: { quickSummon: 1, majorFast: 1 } })],
      [t('t_pacte_demoniaque', 'Pacte démoniaque', 'Ajoute ce sort à ta barre : ton familier et ta Légion agissent une fois de plus.', { spell: 'pacte_demoniaque' }),
        t('t_pierre_ame', 'Pierre d\'âme', 'Ajoute ce sort à ta barre : 1 éclat, tu reviens à 30 % de tes PV si tu tombes à 0.', { spell: 'pierre_ame' })],
      [t('legion_nombreuse', 'Légion nombreuse', 'Ta Légion monte à 8 diablotins, et tu commences chaque combat avec 1 diablotin.', { fx: { legionPlus: 2, legionStart: 1 } }),
        t('chasse_demon', 'Chasse du démon', 'Quand un de tes démons achève un ennemi : +1 éclat.', { fx: { demonHunt: 1 } })],
      [t('t_tyran', 'Tyran', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'tyran' })],
    ],
    cards: ['main_abime', 'ordre_assaut', 'pacte_ombres', 'rituel_invocateur', 'frenesie_legion', 'invocation_succube', 'invocation_molosse', 'invocation_rodeur',
      'liens_demoniaques', 'eclat_partage', 'lien_ame', 'implosion', 'asservissement', 'maitre_pactes', 'tyran'],
  },
  {
    id: 'destruction', name: 'Destruction', theme: 'Ombre et flammes',
    tiers: [
      [t('trait_ombre_ameliore', 'Trait de l\'ombre amélioré', 'Trait de l\'ombre inflige +2 dégâts.', { fx: { shadowBoltBonus: 2 } }),
        t('devastation', 'Dévastation', 'Immolation inflige +3 dégâts par tour.', { fx: { immolationBonus: 3 } })],
      [t('pyromane', 'Pyromane', 'Incinérer, Immolation et Déflagration d\'ombre donnent 1 éclat d\'âme (une fois par tour).', { fx: { pyromane: 1 } }),
        t('intensite', 'Intensité', 'Pacte de sang ne coûte que 3 PV.', { fx: { bloodPactCost: 2 } })],
      [t('t_brulure_ombre', 'Brûlure de l\'ombre', 'Ajoute ce sort à ta barre : 10 dégâts, +1 éclat si la cible meurt.', { spell: 'brulure_ombre' }),
        t('t_rempart_ombre', 'Rempart d\'ombre', 'Ajoute ce sort à ta barre : 10 blocage.', { spell: 'rempart_ombre' })],
      [t('ruine_amelioree', 'Maître du chaos', 'Trait du chaos coûte 0 énergie (il coûte toujours 4 éclats).', { fx: { soulFireFree: 1 } }),
        t('embrasement_durable', 'Embrasement durable', 'Conflagration ne consomme plus l\'Immolation.', { fx: { keepImmolation: 1 } })],
      [t('t_seigneur_infernal', 'Seigneur infernal', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'seigneur_infernal' })],
    ],
    cards: ['trait_ombre', 'incinerer', 'immolation', 'deflagration_ombre', 'conflagration', 'embrasement_ame',
      'ombre_et_flammes', 'contrecoup', 'pluie_feu_infernale', 'trait_chaos', 'pacte_destruction', 'ruine', 'seigneur_infernal'],
  },
];

/** Les arbres du Prêtre. */
export const PRETRE_TREES: TreeDef[] = [
  {
    id: 'discipline', name: 'Discipline', theme: 'L\'Égide',
    tiers: [
      [t('egide_amelioree', 'Égide améliorée', 'Tes cartes d\'Égide donnent +2 Égide.', { fx: { aegisBonus: 2 } }),
        t('volonte', 'Volonté', '+6 PV max.', { maxHp: 6 })],
      [t('meditation_profonde', 'Égide vengeresse', 'Quand ton Égide absorbe un coup, l\'attaquant subit 2 dégâts.', { fx: { aegisThorns: 2 } }),
        t('esprit_martyr', 'Esprit martyr', 'Au début de ton tour, si tu as 15 Égide ou plus, pioche 1 carte.', { fx: { martyrDraw: 1 } })],
      [t('t_transfusion', 'Transfusion de puissance', 'Ajoute ce sort à ta barre : tes cartes coûtent 1 de moins ce tour-ci.', { spell: 'transfusion' }),
        t('t_focalisation_interieure', 'Jugement de la foi', 'Ajoute ce sort à ta barre : sacrifie 10 Égide, inflige 15 dégâts.', { spell: 'jugement_foi' })],
      [t('lumiere_interieure', 'Foi armée', 'Tes Sorts infligent +1 dégât par tranche de 10 Égide que tu as.', { fx: { armedFaith: 1 } }),
        t('expiation_appliquee', 'Expiation appliquée', 'Le premier Sort qui inflige des dégâts à chaque tour te donne 3 Égide.', { fx: { expiationAegis: 3 } })],
      [t('t_egide_anciens', 'Égide des anciens', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'egide_anciens' })],
    ],
    cards: ['egide_renforcee', 'penitence', 'bastion_sacre', 'sacrifice_soi', 'priere_protection', 'discernement', 'eclat_foi',
      'rayon_lumiere', 'meditation_sacree', 'lumiere_persistante', 'clarte', 'expiation', 'ame_inebranlable', 'bouclier_discipline', 'egide_anciens'],
  },
  {
    id: 'sacre', name: 'Sacré', theme: 'Soins et colère divine',
    tiers: [
      [t('soins_ameliores', 'Soins améliorés', 'Tes soins rendent +3 PV.', { fx: { healBonus: 3 } }),
        t('chatiment_ameliore', 'Châtiment amélioré', 'Châtiment et Châtiment ardent infligent +2 dégâts.', { fx: { smiteBonus: 2 } })],
      [t('lumiere_vive', 'Lumière vive', 'Ton premier soin de chaque tour inflige 3 dégâts à un ennemi au hasard.', { fx: { firstHealHit: 3 } }),
        t('soins_debordants', 'Soins débordants', 'Le soin en trop te donne les trois quarts en Égide (au lieu de la moitié).', { fx: { overflowHeal: 1 } })],
      [t('t_priere_desesperee', 'Prière désespérée', 'Ajoute ce sort à ta barre : soigne 20 PV, une fois par combat.', { spell: 'priere_desesperee' }),
        t('t_nova_lumiere', 'Nova de lumière', 'Ajoute ce sort à ta barre : 4 dégâts à tous, soigne 4 PV.', { spell: 'nova_lumiere' })],
      [t('gardien_celeste', 'Gardien céleste', 'Ange gardien est Inné et coûte 1 de moins.', { fx: { guardianInnate: 1, guardianCheap: 1 } }),
        t('courroux_sacre', 'Courroux sacré', 'Courroux céleste inflige +1 dégât par soin.', { fx: { wrathBonus: 1 } })],
      [t('t_ascension', 'Ascension lumineuse', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'ascension_lumineuse' })],
    ],
    cards: ['chatiment_ardent', 'feu_sacre', 'soins_superieurs', 'cercle_soins', 'grace_divine', 'colere_divine', 'lumiere_eclatante',
      'sol_sacre', 'chant_lumiere', 'cantique', 'courroux_celeste', 'ange_gardien', 'esprit_guerison', 'sacrement', 'ascension_lumineuse'],
  },
  {
    id: 'ombre', name: 'Ombre', theme: 'DoT et dégâts mentaux',
    tiers: [
      [t('douleur_amelioree', 'Douleur améliorée', 'Murmure de douleur inflige +2 dégâts par tour.', { fx: { painBonus: 2 } }),
        t('concentration_ombre', 'Concentration de l\'ombre', 'Fouet psychique frappe une fois de plus et coûte 1 de moins.', { fx: { flayExtra: 1, flayCheap: 1 } })],
      [t('ombres_tenaces', 'Ombres tenaces', 'Tes DoT durent 1 tour de plus.', { fx: { dotDuration: 1 } }),
        t('sang_noir', 'Sang noir', 'Chaque tick de tes DoT te soigne de 1 PV.', { fx: { tickHeal: 1 } })],
      [t('t_silence', 'Silence', 'Ajoute ce sort à ta barre : Interruption.', { spell: 'silence' }),
        t('t_cri_psychique', 'Cri psychique', 'Ajoute ce sort à ta barre : ennemis Apeurés, boss Démoralisés.', { spell: 'cri_psychique' })],
      [t('puissance_vide', 'Puissance du vide', 'Commence chaque combat avec 1 Puissance.', { fx: { startPuissance: 1 } }),
        t('faim_vampirique', 'Faim vampirique', 'Tes DoT infligent +1 dégât à chaque tour.', { fx: { dotBonus: 1 } })],
      [t('t_forme_noire', 'Forme d\'Ombre', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'forme_noire' })],
    ],
    cards: ['murmure_douleur', 'attaque_mentale', 'fouet_psychique', 'eclat_ombre', 'voile_ombre', 'murmures_neant', 'toucher_vampirique',
      'murmure_mort', 'etreinte_vampirique', 'esprit_tourmente', 'peste_mentale', 'controle_mental', 'tenebres_interieures', 'forme_noire', 'ombrefiel'],
  },
];

/** Les arbres du Voleur. */
export const VOLEUR_TREES: TreeDef[] = [
  {
    id: 'assassinat', name: 'Assassinat', theme: 'Poisons et coups mortels',
    tiers: [
      [t('lames_malicieuses', 'Lames malicieuses', 'Attaque sinistre inflige +2 dégâts.', { fx: { sinisterBonus: 2 } }),
        t('poison_renforce', 'Poison renforcé', 'Tes applications de Poison sont augmentées de 1.', { fx: { poisonBonus: 1 } })],
      [t('finesse_meurtriere', 'Finesse meurtrière', 'Tes coups finaux qui infligent des dégâts infligent +3 dégâts par point de combo.', { fx: { finisherBonus: 3 } }),
        t('reflexes', 'Réflexes', 'Coup aux reins retarde aussi l\'Incantation d\'un boss. Commence chaque combat avec 1 combo.', { fx: { kidneyDelay: 1, startCombo: 1 } })],
      [t('t_coup_de_pied', 'Coup de pied', 'Ajoute ce sort à ta barre : Interruption, 3 dégâts.', { spell: 'coup_de_pied' }),
        t('t_voile_obscur', 'Voile de l\'ombre', 'Ajoute ce sort à ta barre : retire tous tes maléfices et gagne 8 blocage, une fois par combat.', { spell: 'voile_obscur' })],
      [t('impitoyable', 'Impitoyable', 'Tes coups finaux comptent comme s\'ils avaient 1 point de combo de plus.', { fx: { ruthless: 1 } }),
        t('dose_mortelle', 'Dose mortelle', 'Un ennemi empoisonné qui meurt te donne 1 point de combo.', { fx: { lethalDose: 1 } })],
      [t('t_vendetta', 'Vendetta', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'vendetta' })],
    ],
    cards: ['mutiler', 'frappe_gorge', 'fiole_venin', 'rupture', 'poison_affaiblissant', 'poison_engourdissant', 'envenimer',
      'garrot', 'sang_froid', 'toxines_virulentes', 'lames_empoisonnees', 'opportunite', 'coup_au_coeur', 'vendetta'],
  },
  {
    id: 'combat', name: 'Combat', theme: 'Attaques en série',
    tiers: [
      [t('precision', 'Précision', 'Tes Attaques infligent +1 dégât.', { fx: { attackBonus: 1 } }),
        t('v_endurance', 'Endurance', '+6 PV max.', { maxHp: 6 })],
      [t('agression', 'Agression', 'Commence chaque combat avec 2 points de combo.', { fx: { startCombo: 2 } }),
        t('lames_sanglantes', 'Lames sanglantes', 'Tes Attaques qui coûtent 0 infligent +2 dégâts.', { fx: { zeroCostBonus: 2 } })],
      [t('t_poussee_adrenaline', 'Poussée d\'adrénaline', 'Ajoute ce sort à ta barre : +2 énergie.', { spell: 'poussee_adrenaline' }),
        t('t_evasion', 'Évasion', 'Ajoute ce sort à ta barre : les Attaques ennemies infligent 50 % de moins jusqu\'à ton prochain tour.', { spell: 'evasion' })],
      [t('t_coup_de_pied_combat', 'Coup de pied', 'Ajoute ce sort à ta barre : Interruption, 3 dégâts. Si tu l\'as déjà : recharge −1 et +6 dégâts.', { spell: 'coup_de_pied' }),
        t('maitre_d_armes', 'Maître d\'armes', 'Double frappe et Valse des lames frappent une fois de plus.', { fx: { weaponMaster: 1 } })],
      [t('t_frenesie_meurtriere', 'Frénésie meurtrière', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'frenesie_meurtriere' })],
    ],
    cards: ['double_frappe', 'tir_pistolet', 'riposte_voleur', 'esquive_agile', 'remise_en_garde', 'bagarreur', 'frappe_elan',
      'coup_bas', 'tourbillon_lames', 'second_souffle', 'valse_lames', 'embrocher', 'ambidextrie_experte', 'frenesie_meurtriere'],
  },
  {
    id: 'finesse', name: 'Finesse', theme: 'Ombres et ouvertures',
    tiers: [
      [t('maitre_discretion', 'Maître de la discrétion', 'Tes Ouvertures et Coup dans le dos infligent +4 dégâts.', { fx: { openerBonus: 4 } }),
        t('pas_de_velours', 'Pas de velours', 'La première carte que tu joues dans chaque combat coûte 0.', { fx: { firstCardFree: 1 } })],
      [t('prepare', 'Préparé', 'Tes Ouvertures donnent +1 combo.', { fx: { openerCombo: 1 } }),
        t('insaisissable', 'Insaisissable', 'Esquive et Esquive agile donnent +2 blocage.', { fx: { evadeBonus: 2 } })],
      [t('t_disparition', 'Disparition', 'Ajoute ce sort à ta barre : 10 blocage, tu redeviens Camouflé.', { spell: 'disparition' }),
        t('t_preparation', 'Préparation', 'Ajoute ce sort à ta barre : remet à zéro tes autres sorts, une fois par combat.', { spell: 'preparation' })],
      [t('ombres_profondes', 'Ombres profondes', 'Ton Camouflage de début de combat dure 2 tours.', { fx: { longStealth: 1 } }),
        t('voile_discret', 'Voile discret', 'Redevenir Camouflé te donne 4 blocage.', { fx: { quietVeil: 4 } })],
      [t('t_seigneur_ombres', 'Seigneur des ombres', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'seigneur_ombres' })],
    ],
    cards: ['coup_dans_le_dos', 'hemorragie', 'premeditation', 'lame_ombre', 'plan_parfait', 'bond_ombre', 'fumigene',
      'initiative', 'marque_mort', 'coup_fourre', 'egorgement', 'opportuniste', 'tenebres_voleur', 'seigneur_ombres'],
  },
];

/** Les arbres du Paladin (refonte « Puissance sacrée », 27 novembre 2026). Référence : docs/classes/PALADIN.md (§7) */
export const PALADIN_TREES: TreeDef[] = [
  {
    id: 'sacre_pal', name: 'Sacré', theme: 'Soins et lumière',
    tiers: [
      [t('lumiere_amelioree', 'Lumière améliorée', 'Tes cartes de soin rendent +2 PV.', { fx: { healBonus: 2 } }),
        t('esprit_divin', 'Esprit divin', '+6 PV max.', { maxHp: 6 })],
      [t('purification_rapide', 'Purification rapide', 'Lumière purificatrice coûte 0.', { fx: { purifyFree: 1 } }),
        t('sagesse_jugement', 'Sagesse', 'Le Jugement te soigne aussi de 3 PV.', { fx: { judgeHeal: 3 } })],
      [t('t_imposition_mains', 'Imposition des mains', 'Ajoute ce sort à ta barre : sous 30 % de tes PV, soigne 30 % de tes PV max, une fois par combat.', { spell: 'imposition_mains' }),
        t('t_purification_pal', 'Purification', 'Ajoute ce sort à ta barre : Dissipation (Magie, Poison, Maladie).', { spell: 'purification_pal' })],
      [t('lumiere_infusee', 'Lumière infusée', 'Ta 1re Dépense de chaque tour te rend 1 Puissance sacrée.', { fx: { spendRefund: 1 } }),
        t('lumiere_protectrice', 'Lumière protectrice', 'Chaque Dépense te soigne de 2 PV.', { fx: { guardLight: 2 } })],
      [t('t_avatar_lumiere', 'Avatar de lumière', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'avatar_lumiere' })],
    ],
    cards: ['mot_gloire', 'aurore_sacree', 'egide_lumiere', 'horion_sacre', 'lumiere_sacree', 'eclair_foi', 'main_sacree',
      'lueur_protectrice', 'lumiere_purificatrice', 'faveur_divine', 'rayonnement', 'grace_croise', 'illumination', 'avatar_lumiere'],
  },
  {
    id: 'protection_pal', name: 'Protection', theme: 'Le rempart',
    tiers: [
      [t('bouclier_ameliore', 'Bouclier amélioré', 'Tes cartes de blocage donnent +1 blocage.', { fx: { blockBonus: 1 } }),
        t('pa_robustesse', 'Robustesse', '+8 PV max.', { maxHp: 8 })],
      [t('garde_sacree', 'Garde sacrée', 'Commence chaque combat avec 8 blocage.', { fx: { startBlock: 8 } }),
        t('jugement_croise', 'Jugement du croisé', 'Le Jugement te donne aussi 5 blocage.', { fx: { judgeBlock: 5 } })],
      [t('t_bouclier_divin', 'Bouclier divin', 'Ajoute ce sort à ta barre (1 énergie) : immunisé à tous les dégâts jusqu\'à ton prochain tour, mais tes Attaques font 50 % de dégâts en moins ce tour-ci.', { spell: 'bouclier_divin' }),
        t('t_marteau_jugement', 'Marteau du jugement', 'Ajoute ce sort à ta barre : Interruption, 6 dégâts, la cible est Contrôlée 1 tour.', { spell: 'marteau_jugement' })],
      [t('ardent_defenseur', 'Ardent défenseur', 'Chaque Dépense te donne 5 blocage.', { fx: { spendBlock: 5 } }),
        t('retribution', 'Rétribution', 'Juste châtiment ne coûte que 2 Puissance sacrée.', { fx: { retributionCost: 1 } })],
      [t('t_gardien_rois', 'Gardien des rois', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'gardien_rois' })],
    ],
    cards: ['bouclier_vertueux', 'rempart_lumiere', 'juste_chatiment', 'pavois_sacre', 'bouclier_beni', 'marteau_piete', 'resolution_sacree',
      'garde_vigilante', 'consecration', 'bouclier_lance', 'sanctuaire', 'ferveur_gardien', 'dernier_serment', 'gardien_rois'],
  },
  {
    id: 'vindicte', name: 'Vindicte', theme: 'La croisade',
    tiers: [
      [t('pa_precision', 'Précision', 'Commence chaque combat avec 1 Puissance.', { fx: { startPuissance: 1 } }),
        t('elan_sacre', 'Élan sacré', 'Commence chaque combat avec 1 Puissance sacrée.', { fx: { startHoly: 1 } })],
      [t('conviction', 'Conviction', 'Tes Attaques infligent +3 dégâts aux Morts-vivants et aux Démons.', { fx: { holyBonus: 3 } }),
        t('jugement_aiguise', 'Jugement aiguisé', 'Le Jugement inflige 8 dégâts (au lieu de 5).', { fx: { judgeDmg: 3 } })],
      [t('t_ailes_justice', 'Ailes de justice', 'Ajoute ce sort à ta barre : +2 Puissance pendant 3 tours.', { spell: 'ailes_justice' }),
        t('t_marteau_jugement_v', 'Marteau du jugement', 'Ajoute ce sort à ta barre : Interruption, 6 dégâts, Contrôle 1 tour. Si tu l\'as déjà : recharge −1 et Contrôle 2 tours.', { spell: 'marteau_jugement' })],
      [t('fin_ere', 'Fin de l\'ère', 'Une Dépense jouée à 5 Puissance sacrée les prend toutes et double son effet.', { fx: { finEre: 1 } }),
        t('vengeance_divine', 'Vengeance divine', 'Après un Jugement, ta prochaine Attaque inflige +4 dégâts.', { fx: { vengeanceDivine: 4 } })],
      [t('t_courroux_vengeur', 'Courroux vengeur', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'courroux_vengeur' })],
    ],
    cards: ['verdict_templier', 'tempete_divine', 'sentence', 'lame_justice', 'ferveur', 'frappe_divine', 'tourbillon_sacre',
      'marteau_courroux', 'zele', 'art_guerre', 'repentance', 'croisade', 'vengeance_pal', 'courroux_vengeur'],
  },
];

/** Les arbres du Chasseur. Référence : docs/classes/CHASSEUR.md (§7) */
export const CHASSEUR_TREES: TreeDef[] = [
  {
    id: 'betes', name: 'Maîtrise des bêtes', theme: 'Le compagnon',
    tiers: [
      [t('compagnon_robuste', 'Compagnon robuste', 'Ton compagnon inflige +1 dégât.', { fx: { compBonus: 1 } }),
        t('lien_endurant', 'Lien endurant', '+6 PV max.', { maxHp: 6 })],
      [t('ferocite', 'Férocité', 'Les attaques de ton compagnon appliquent Saignement 1.', { fx: { compBleed: 1 } }),
        t('esprit_animal', 'Esprit animal', 'Ton compagnon agit une fois au tout début de chaque combat.', { fx: { compOpening: 1 } })],
      [t('t_fureur_bestiale', 'Fureur bestiale', 'Ajoute ce sort à ta barre : ton compagnon agit 3 fois.', { spell: 'fureur_bestiale' }),
        t('t_feindre_mort', 'Feindre la mort', 'Ajoute ce sort à ta barre : les attaques ennemies t\'infligent 50 % de dégâts en moins jusqu\'à ton prochain tour.', { spell: 'feindre_mort' })],
      [t('maitre_meute', 'Maître de meute', 'Esprit de meute coûte 0.', { fx: { packFree: 1 } }),
        t('morsure_vorace', 'Morsure vorace', 'Chaque attaque de ton compagnon te soigne de 1 PV.', { fx: { biteHeal: 1 } })],
      [t('t_fureur_primitive', 'Fureur primitive', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'fureur_primitive' })],
    ],
    cards: ['ordre_attaque', 'ordre_protege', 'ordre_hurlement', 'ordre_egorge', 'bete_interieure', 'rage_compagnon', 'morsure_partagee',
      'lien_sauvage', 'frenesie_chasseur', 'intimidation_bete', 'dressage', 'esprit_meute', 'instinct_tueur', 'fureur_primitive'],
  },
  {
    id: 'precision', name: 'Précision', theme: 'Le tireur d\'élite',
    tiers: [
      [t('tirs_ameliores', 'Tirs améliorés', 'Tir et Tir ajusté infligent +1 dégât.', { fx: { shotBonus: 1 } }),
        t('oeil_faucon', 'Œil de faucon', 'Marque de la proie donne +1 dégât de plus.', { fx: { markBonus: 1 } })],
      [t('mortalite', 'Mortalité', 'Tir fatal triple ses dégâts sous 30 % de PV au lieu de 20 %.', { fx: { fatalBonus: 10 } }),
        t('h_sang_froid', 'Sang-froid', 'Ta première Attaque de chaque combat coûte 0.', { fx: { hunterFirstFree: 1 } })],
      [t('t_tir_rapide', 'Tir rapide', 'Ajoute ce sort à ta barre : tes Attaques coûtent 1 de moins ce tour-ci.', { spell: 'tir_rapide' }),
        t('t_fleche_museliere', 'Flèche muselière', 'Ajoute ce sort à ta barre : Interruption, 3 dégâts.', { spell: 'fleche_museliere' })],
      [t('tireur_elite', 'Tireur d\'élite', 'Tes Attaques qui coûtent 2 énergie ou plus infligent +3 dégâts.', { fx: { heavyAttackBonus: 3 } }),
        t('oeil_acere', 'Œil acéré', 'Un ennemi Marqué subit +2 dégâts de plus de tes Attaques et de ton compagnon.', { fx: { keenEye: 2 } })],
      [t('t_tir_du_coeur', 'Tir du cœur', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'tir_du_coeur' })],
    ],
    cards: ['tir_ajuste', 'tir_percant', 'tir_rafale', 'tir_double', 'fleche_ardente', 'concentration_tir', 'respiration_lente',
      'tir_fatal', 'visee_assuree', 'salve', 'tir_precision', 'calme_absolu', 'maitre_tireur', 'tir_du_coeur'],
  },
  {
    id: 'survie', name: 'Survie', theme: 'Pièges et corps à corps',
    tiers: [
      [t('pieges_ameliores', 'Pièges améliorés', 'Tes Pièges infligent +3 dégâts (+1 par tour pour les DoT).', { fx: { trapBonus: 3 } }),
        t('h_endurance', 'Endurance', '+8 PV max.', { maxHp: 8 })],
      [t('h_reflexes', 'Réflexes', 'Désengagement donne +3 blocage de plus.', { fx: { disengageBonus: 3 } }),
        t('piegeur_ne', 'Piégeur né', 'Commence chaque combat avec un Piège explosif posé.', { fx: { startTrap: 1 } })],
      [t('t_fleche_apaisante', 'Flèche apaisante', 'Ajoute ce sort à ta barre : retire les bienfaits de la cible, suspend le Berserk d\'un boss.', { spell: 'fleche_apaisante' }),
        t('t_feindre_mort_s', 'Feindre la mort', 'Ajoute ce sort à ta barre : dégâts subis −50 % jusqu\'à ton tour. Si tu l\'as déjà : recharge −1 et +8 blocage.', { spell: 'feindre_mort' })],
      [t('instinct_chasseur', 'Instinct du chasseur', 'Quand un de tes Pièges se déclenche, gagne 1 énergie et pioche 1 carte au prochain tour (1 fois par tour).', { fx: { trapEnergy: 1 } }),
        t('survivant', 'Survivant', 'À la fin de chaque combat gagné, soigne 4 PV.', { fx: { healAfterCombat: 4 } })],
      [t('t_champ_pieges', 'Champ de pièges', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'champ_pieges' })],
    ],
    cards: ['piege_immolation', 'piege_venin', 'riposte_sauvage', 'coup_hachette', 'desengagement', 'lancer_filet', 'sens_aiguises',
      'piege_explosif', 'contre_attaque', 'dard_paralysant', 'instinct_survie', 'maitre_pieges', 'pieges_serie', 'champ_pieges',
      'coup_dans_le_piege'],
  },
];

/** Les arbres du Druide. Référence : docs/classes/DRUIDE.md (§7) */
export const DRUIDE_TREES: TreeDef[] = [
  {
    id: 'equilibre', name: 'Équilibre', theme: 'La forme astrale',
    tiers: [
      [t('maree_haute', 'Marée haute', 'Tes Bascules infligent +3 dégâts de plus.', { fx: { basculeBonus: 3 } }),
        t('lune_ardente', 'Lune ardente', 'Feu de lune inflige +1 dégât par tour.', { fx: { moonfireBonus: 1 } })],
      [t('lumiere_stellaire', 'Lumière stellaire', 'Ton premier Sort ☀ Solaire de chaque tour coûte 1 de moins.', { fx: { starfireDiscount: 1 } }),
        t('cycle_celeste', 'Cycle céleste', 'L\'Éclipse arrive après 2 Bascules au lieu de 3.', { fx: { eclipseAfter: 2 } })],
      [t('t_cyclone', 'Cyclone', 'Ajoute ce sort à ta barre (1 énergie) : Contrôle 2 tours, Interruption contre un boss.', { spell: 'cyclone' }),
        t('t_ecorce', 'Écorce', 'Ajoute ce sort à ta barre : −30 % de dégâts subis jusqu\'à ton prochain tour.', { spell: 'ecorce' })],
      [t('equilibre_parfait', 'Équilibre parfait', 'Chaque Éclipse te donne aussi 8 blocage.', { fx: { eclipseBlock: 8 } }),
        t('nuit_etoilee', 'Nuit étoilée', 'En forme Astrale, tes Sorts infligent +2 dégâts.', { fx: { starNight: 2 } })],
      [t('t_convergence', 'Convergence céleste', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'convergence' })],
    ],
    cards: ['forme_astrale', 'feu_stellaire', 'eclat_lunaire', 'nuee_insectes', 'lueur_lunaire', 'etoiles_filantes', 'rayon_lunaire',
      'typhon', 'grace_nature', 'puissance_astrale', 'ouragan', 'eclipse', 'sylvains', 'convergence'],
  },
  {
    id: 'farouche', name: 'Combat farouche', theme: 'L\'ours et le félin',
    tiers: [
      [t('dr_ferocite', 'Férocité', 'Tes Attaques d\'Ours et de Félin infligent +2 dégâts.', { fx: { feralBonus: 2 } }),
        t('fourrure_epaisse', 'Fourrure épaisse', '+8 PV max.', { maxHp: 8 })],
      [t('rage_instinctive', 'Rage instinctive', 'En forme d\'ours, à la fin de ton tour, gagne 1 blocage par point de rage.', { fx: { rageBlock: 1 } }),
        t('instinct_predateur', 'Instinct du prédateur', 'Prendre la forme de félin donne 1 point de combo.', { fx: { catEnterCombo: 1 } })],
      [t('t_regeneration_sauvage', 'Régénération sauvage', 'Ajoute ce sort à ta barre : en Ours, dépense ta rage, soigne 2 PV par point.', { spell: 'regeneration_sauvage' }),
        t('t_instinct_survie_druide', 'Instinct de survie', 'Ajoute ce sort à ta barre : 15 blocage.', { spell: 'instinct_survie_druide' })],
      [t('metamorphose_rapide', 'Métamorphose rapide', 'Une fois par tour, changer de forme avec le bouton coûte 0.', { fx: { freeShift: 1 } }),
        t('peau_fauve', 'Peau de fauve', 'En forme d\'Ours, +2 blocage au début de ton tour.', { fx: { wildHide: 2 } })],
      [t('t_coeur_sauvage', 'Cœur sauvage', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'coeur_sauvage' })],
    ],
    cards: ['forme_ours', 'coup_de_griffe', 'rugissement', 'revers_patte', 'rage_frenetique', 'charge_farouche', 'cuir_epais', 'instinct_protecteur',
      'forme_felin', 'griffure', 'laceration', 'morsure_feroce', 'dechirure', 'roder', 'fureur_tigre', 'coeur_sauvage'],
  },
  {
    id: 'restauration', name: 'Restauration', theme: 'La sève qui guérit',
    tiers: [
      [t('dr_soins_ameliores', 'Soins améliorés', 'Tes soins rendent +2 PV.', { fx: { healBonus: 2 } }),
        t('ecorce_naturelle', 'Écorce naturelle', 'Commence chaque combat avec 6 blocage.', { fx: { startBlock: 6 } })],
      [t('renouveau_ameliore', 'Renouveau amélioré', 'Renouveau et Rétablissement soignent 1 PV de plus par tour.', { fx: { renewBonus: 1 } }),
        t('harmonie', 'Harmonie', 'Dans toutes les formes, chaque soin te donne la moitié de son montant en blocage.', { fx: { harmony: 1 } })],
      [t('t_renaissance', 'Renaissance', 'Ajoute ce sort à ta barre : une fois par combat, reviens à 40 % de tes PV si tu tombes à 0.', { spell: 'renaissance' }),
        t('t_benediction_sylvestre', 'Bénédiction sylvestre', 'Ajoute ce sort à ta barre (1 énergie) : soigne 8 PV, gagne 8 blocage.', { spell: 'benediction_sylvestre' })],
      [t('racines_vie', 'Racines de vie', 'À la fin de chaque combat gagné, soigne 4 PV.', { fx: { healAfterCombat: 4 } }),
        t('seve_persistante', 'Sève persistante', 'Tes soins sur la durée durent 1 tour de plus.', { fx: { sapTurns: 1 } })],
      [t('t_arbre_vie', 'Arbre de vie', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'arbre_vie' })],
    ],
    cards: ['toucher_guerisseur', 'retablissement', 'ecorce_vive', 'bourgeon', 'fleurs_sauvages', 'enracinement', 'pollen_apaisant',
      'eclosion', 'germination', 'elan_nature', 'esprit_foret', 'tranquillite', 'symbiose', 'arbre_vie'],
  },
];

/** Les arbres du Chaman. Référence : docs/classes/CHAMAN.md (§7) */
export const CHAMAN_TREES: TreeDef[] = [
  {
    id: 'elementaire', name: 'Élémentaire', theme: 'La foudre et la lave',
    tiers: [
      [t('convection', 'Convection', 'Éclair inflige +1 dégât.', { fx: { lightningBonus: 1 } }),
        t('fureur_cieux', 'Fureur des cieux', 'Chaîne d\'éclairs touche un ennemi de plus.', { fx: { chainExtra: 1 } })],
      [t('totems_feu', 'Totems de feu améliorés', 'Tes Totems de Feu infligent +1 dégât.', { fx: { fireTotemBonus: 1 } }),
        t('appel_flammes', 'Appel des flammes', 'Choc de flammes inflige +1 dégât par tour.', { fx: { flameShockBonus: 1 } })],
      [t('t_maitrise_elementaire', 'Maîtrise élémentaire', 'Ajoute ce sort à ta barre : ton prochain Sort coûte 0 et inflige double dégâts.', { spell: 'maitrise_elementaire' }),
        t('t_purge', 'Purge', 'Ajoute ce sort à ta barre : retire les bienfaits de la cible.', { spell: 'purge' })],
      [t('tempete_naissante', 'Tempête naissante', 'Commence chaque combat avec un Totem des vents posé.', { fx: { startWindTotem: 1 } }),
        t('totem_ardent', 'Totem ardent', 'Poser un Totem de Feu inflige 3 dégâts à un ennemi au hasard.', { fx: { fireTotemHit: 3 } })],
      [t('t_avatar_tempete', 'Avatar de la tempête', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'avatar_tempete' })],
    ],
    cards: ['eclair', 'grondement_tonnerre', 'orbe_foudre', 'courant_ascendant', 'rage_elements', 'chaine_eclairs', 'jet_lave',
      'totem_lave', 'concentration_elementaire', 'appel_foudre', 'seisme', 'fureur_elementaire', 'totem_orage', 'avatar_tempete'],
  },
  {
    id: 'amelioration', name: 'Amélioration', theme: 'Les armes élémentaires',
    tiers: [
      [t('robustesse_ancestrale', 'Robustesse ancestrale', '+8 PV max.', { maxHp: 8 }),
        t('armes_renforcees', 'Armes renforcées', 'Tes Armes élémentaires sont plus fortes (+1 dégât, ou 1 tour de plus pour l\'Arme de givre).', { fx: { imbueBonus: 1 } })],
      [t('totems_terre', 'Totems de terre améliorés', 'Tes Totems de Terre donnent +2 blocage.', { fx: { earthTotemBonus: 2 } }),
        t('ch_rafale', 'Rafale', 'L\'Arme des vents fait frapper ta première Attaque deux fois de plus au lieu d\'une.', { fx: { windfuryBonus: 1 } })],
      [t('t_cri_ancetres', 'Cri des ancêtres', 'Ajoute ce sort à ta barre (1 énergie) : +1 énergie et +1 carte, ce tour-ci et le suivant, une fois par combat.', { spell: 'cri_ancetres' }),
        t('t_rappel_totemique', 'Rappel totémique', 'Ajoute ce sort à ta barre : retire tes totems, +1 énergie et 3 PV pour chacun.', { spell: 'rappel_totemique' })],
      [t('double_arme', 'Double arme', 'Tu peux avoir 2 Armes élémentaires actives en même temps.', { fx: { doubleImbue: 1 } }),
        t('lame_impregnee', 'Lame imprégnée', 'Poser une Arme élémentaire te donne 3 blocage.', { fx: { imbueBlock: 3 } })],
      [t('t_frappe_orage', 'Frappe d\'orage', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'frappe_orage' })],
    ],
    cards: ['frappe_primitive', 'coup_lave', 'double_impact', 'tourbillon_vents', 'arme_flammes', 'arme_givre', 'arme_vents',
      'lame_foudroyante', 'transe_guerriere', 'esprit_combatif', 'totem_force', 'esprits_loups', 'arme_tourbillonnante', 'frappe_orage'],
  },
  {
    id: 'restauration_ch', name: 'Restauration', theme: 'L\'eau qui guérit',
    tiers: [
      [t('ch_soins_ameliores', 'Soins améliorés', 'Tes soins rendent +2 PV.', { fx: { healBonus: 2 } }),
        t('esprit_marees', 'Esprit des marées', 'Commence chaque combat avec 6 blocage.', { fx: { startBlock: 6 } })],
      [t('totems_eau', 'Totems d\'eau améliorés', 'Tes Totems d\'Eau ont un effet +1.', { fx: { waterTotemBonus: 1 } }),
        t('purete', 'Pureté', 'Esprit purifié dissipe aussi la Magie.', { fx: { purity: 1 } })],
      [t('t_totem_mana', 'Totem de mana', 'Ajoute ce sort à ta barre : +1 énergie au début de tes 3 prochains tours (sans prendre d\'emplacement).', { spell: 'totem_mana' }),
        t('t_lien_spirituel', 'Lien spirituel', 'Ajoute ce sort à ta barre : soigne 10 PV.', { spell: 'lien_spirituel' })],
      [t('reincarnation_amelioree', 'Réincarnation améliorée', 'La Réincarnation te ramène à 60 % de tes PV max au lieu de 40 %.', { fx: { ankhBetter: 1 } }),
        t('cercle_guerison', 'Cercle de guérison', 'Poser un Totem d\'Eau te soigne de 3 PV.', { fx: { waterTotemHeal: 3 } })],
      [t('t_totem_marees', 'Totem des marées', 'Carte épique : un exemplaire dans ton paquet de départ.', { card: 'totem_marees' })],
    ],
    cards: ['petite_vague', 'vague_soins', 'remous', 'esprit_purifie', 'pluie_guerisseuse', 'equilibre_chaman', 'flots_apaisants',
      'bouclier_eau', 'totem_source', 'rapidite_nature', 'bouclier_terre', 'maree_montante', 'vigueur_ancestrale', 'totem_marees'],
  },
];

/** Les arbres de chaque classe jouable. */
export const CLASS_TREES: Record<string, TreeDef[]> = { guerrier: TREES, mage: MAGE_TREES, demoniste: DEMONISTE_TREES, pretre: PRETRE_TREES, voleur: VOLEUR_TREES, paladin: PALADIN_TREES, chasseur: CHASSEUR_TREES, druide: DRUIDE_TREES, chaman: CHAMAN_TREES };

/** Les arbres d'une classe (ceux du Guerrier par défaut). */
export function treesFor(classId: string | undefined): TreeDef[] {
  return CLASS_TREES[classId ?? 'guerrier'] ?? TREES;
}

const ALL_TREES = Object.values(CLASS_TREES).flat();

export const TALENTS: Record<string, TalentDef> = Object.fromEntries(
  ALL_TREES.flatMap((tree) => tree.tiers.flat()).map((d) => [d.id, d]),
);

/** Les sorts que donnent les talents (ils ne tombent plus sur les boss). */
export const TALENT_SPELLS = new Set(ALL_TREES.flatMap((tree) => tree.tiers.flat()).map((d) => d.spell).filter((s): s is string => !!s));
/** Les cartes épiques (débloquées par le palier 5). */
export const EPIC_CARDS = new Set(ALL_TREES.map((tree) => tree.tiers[4][0].card!));

export function emptyAlloc(classId = 'guerrier'): TalentAlloc {
  return Object.fromEntries(treesFor(classId).map((tree) => [tree.id, []]));
}

/** Le coût d'un palier : 1 point, 3 pour le palier 5 (la carte épique). */
export const EPIC_TIER_COST = 3;
export function tierCost(tier: number): number {
  return tier === 4 ? EPIC_TIER_COST : 1;
}

/** Les points dépensés dans un arbre (7 pour un arbre complet). */
/** « Le début du jeu » (9 décembre 2026) : un point de plus à chaque niveau (2 au niveau 1), 10 au plus (atteint au niveau 9). */
export const MAX_TALENT_POINTS = 10;
export function talentPointsAt(level: number): number {
  return Math.max(0, Math.min(MAX_TALENT_POINTS, level + 1));
}

export function treePoints(picks: Choice[]): number {
  return picks.reduce((a, _c, tier) => a + tierCost(tier), 0);
}

export function pointsUsed(alloc: TalentAlloc): number {
  return Object.values(alloc).reduce((a, picks) => a + treePoints(picks), 0);
}

/** Règle commune (1er décembre 2026) : un arbre principal (7 points au plus, carte épique comprise) et un arbre secondaire plafonné à 3 points. Pas de troisième arbre. */
export const SECONDARY_MAX_POINTS = 3;

/** Pourquoi on ne peut pas prendre le prochain talent de cet arbre (null : on peut). */
export function talentBlockReason(alloc: TalentAlloc, tree: TreeId, classId = 'guerrier'): string | null {
  const picks = alloc[tree] ?? [];
  const others = treesFor(classId).filter((d) => d.id !== tree);
  if (picks.length === 0 && others.filter((d) => (alloc[d.id] ?? []).length > 0).length >= 2) return 'Deux arbres au plus : retire d\'abord les talents d\'un autre arbre.';
  const after = treePoints([...picks, 'A']);
  if (after > SECONDARY_MAX_POINTS) {
    const main = others.find((d) => treePoints(alloc[d.id] ?? []) > SECONDARY_MAX_POINTS);
    if (main) return `Un seul arbre peut dépasser ${SECONDARY_MAX_POINTS} points : ${main.name} est déjà ton arbre principal.`;
  }
  return null;
}

/** Ramène une répartition à la règle des deux arbres : l'arbre le plus fourni reste principal, le suivant est plafonné à 3 points, les autres sont vidés. */
export function enforceTwoTrees(alloc: TalentAlloc, classId = 'guerrier'): TalentAlloc {
  const ids = treesFor(classId).map((tree) => tree.id);
  const a: TalentAlloc = Object.fromEntries(ids.map((id) => [id, [...(alloc[id] ?? [])]]));
  const byPoints = [...ids].sort((x, y) => treePoints(a[y]) - treePoints(a[x]) || ids.indexOf(x) - ids.indexOf(y));
  const [, second, ...rest] = byPoints;
  for (const id of rest) a[id] = [];
  while (second && treePoints(a[second]) > SECONDARY_MAX_POINTS) a[second].pop();
  return a;
}

/** Les talents choisis, dans l'ordre des arbres et des paliers. */
export function talentIds(alloc: TalentAlloc, classId = 'guerrier'): string[] {
  return treesFor(classId).flatMap((tree) => (alloc[tree.id] ?? []).map((choice, tier) => tree.tiers[tier][choice === 'B' && tree.tiers[tier][1] ? 1 : 0].id));
}

/**
 * Clique sur un talent : le prend (palier suivant d'un arbre, s'il reste un point), change le choix d'un palier déjà pris,
 * ou retire le dernier palier pris d'un arbre (s'il est déjà choisi). Renvoie false si rien ne change.
 */
export function toggleTalent(alloc: TalentAlloc, tree: TreeId, tier: number, choice: Choice, points: number, classId = 'guerrier'): boolean {
  const def = treesFor(classId).find((d) => d.id === tree);
  if (!def) return false;
  const picks = (alloc[tree] ??= []);
  if (!def.tiers[tier] || (choice === 'B' && !def.tiers[tier][1])) return false;
  if (tier < picks.length) {
    if (picks[tier] !== choice) {
      picks[tier] = choice;
      return true;
    }
    // Déjà choisi : on ne peut retirer que le dernier palier de l'arbre.
    if (tier === picks.length - 1) {
      picks.pop();
      return true;
    }
    return false;
  }
  if (tier !== picks.length || pointsUsed(alloc) + tierCost(tier) > points) return false;
  if (talentBlockReason(alloc, tree, classId)) return false;
  picks.push(choice);
  return true;
}

/**
 * Ramène la répartition dans les limites (points disponibles). Sert aussi aux anciennes sauvegardes,
 * d'avant le palier 5 à 3 points : un 5 + 5 devient 7 + 3 (le premier arbre complet garde sa carte épique).
 */
export function clampAlloc(alloc: TalentAlloc, points: number, classId = 'guerrier'): TalentAlloc {
  const ids = treesFor(classId).map((tree) => tree.id);
  const a: TalentAlloc = Object.fromEntries(ids.map((id) => [id, [...(alloc[id] ?? [])]]));
  while (pointsUsed(a) > points) {
    const full = ids.filter((id) => a[id].length === 5);
    // Plus de points que permis : on retire d'abord les cartes épiques en trop (on garde la première),
    // puis le dernier palier de l'arbre le plus long qui n'est pas complet.
    const open = ids.filter((id) => a[id].length > 0 && a[id].length < 5);
    const from = full.length > 1 ? full[full.length - 1]
      : open.length ? open.reduce((x, y) => (a[x].length >= a[y].length ? x : y))
        : ids.reduce((x, y) => (a[x].length >= a[y].length ? x : y));
    a[from].pop();
  }
  return enforceTwoTrees(a, classId);
}
