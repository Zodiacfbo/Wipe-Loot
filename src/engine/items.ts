// L'équipement : 6 emplacements (Arme, Amulette, 2 Bagues, 2 Bijoux) et les objets du prototype.
// Référence : docs/CONCEPT.md (§12.2 et §12.7) et docs/actes/ACTE1_PROFONDEURS_ARDENTES.md (§5)

export type Slot = 'arme' | 'amulette' | 'bague' | 'bijou';
export type SlotKey = 'arme' | 'amulette' | 'bague1' | 'bague2' | 'bijou1' | 'bijou2';
export type ItemRarity = 'commun' | 'rare' | 'epique' | 'legendaire';

export const SLOT_KEYS: SlotKey[] = ['arme', 'amulette', 'bague1', 'bague2', 'bijou1', 'bijou2'];

export const SLOT_LABEL: Record<SlotKey, string> = {
  arme: 'Arme', amulette: 'Amulette', bague1: 'Bague', bague2: 'Bague', bijou1: 'Bijou', bijou2: 'Bijou',
};

export function slotOf(key: SlotKey): Slot {
  return key.startsWith('bague') ? 'bague' : key.startsWith('bijou') ? 'bijou' : (key as Slot);
}

/** Les effets possibles d'un objet. Tous les effets d'un même type s'additionnent. */
export interface ItemEffects {
  // Acte 3 : la Folie
  folieImmune?: number; // immunisé à la Folie
  folieLess?: number; // 1 Folie de moins à chaque gain
  seeHallucinations?: number; // les Hallucinations sont clairement marquées, et tu vois le vrai Méhkar parmi ses Copies
  // Acte 3 : le butin des gardiens d'Irem
  firstSpellTwice?: number; // une fois par combat, ta première carte de Sort est jouée deux fois
  mixDraw?: number; // une Attaque et un Sort dans le même tour : pioche X (1 fois par tour)
  multiPuissance?: number; // +X Puissance au début d'un combat contre au moins 2 ennemis
  surfaceDouble?: number; // ta première Attaque contre un ennemi qui vient de resurgir inflige double dégâts
  statusPurge?: number; // les cartes Sable, Cendres et Hallucination sont retirées de ta main au début de ton tour
  dotUntargetable?: number; // tes DoT infligent +X dégâts aux ennemis qui ne peuvent pas être ciblés
  attackToxine?: number; // tes Attaques appliquent Toxine (X dégâts pendant 2 tours) aux ennemis
  debuffDamage?: number; // chaque maléfice que tu appliques à un ennemi lui inflige X dégâts
  attackSlow?: number; // tes Attaques appliquent Ralenti X tour
  bigHitReduce?: number; // −X dégâts des attaques ennemies de 10 ou plus
  debuffLonger?: number; // tes maléfices durent X tour de plus
  pierceBonus?: number; // tes Attaques qui ignorent le blocage infligent +X dégâts
  vsBlockBonus?: number; // tes coups infligent +X dégâts à une cible qui a du blocage (Poing et Sceptre d'obsidienne)
  keepFirstBlock?: number; // ton blocage n'est pas retiré à la fin de ton premier tour
  dispelDraw?: number; // tes Dissipations piochent X carte
  hallucinationEnergy?: number; // une Hallucination quitte ta main : +X énergie (1 fois par tour)
  attackBonus?: number; // +X dégâts aux Attaques
  lowHpBonus?: number; // +X dégâts aux Attaques contre une cible sous 50 % de PV
  firstAttackBonus?: number; // +X dégâts à la première Attaque de chaque combat
  heavyAttackBonus?: number; // +X dégâts aux Attaques qui coûtent 2 énergie ou plus
  spellBonus?: number; // +X dégâts aux Sorts
  bleedFirstAttack?: number; // la première Attaque de chaque tour applique Saignement X
  bleedBonus?: number; // tes Saignements sont augmentés de X
  healOnAttack?: number; // chaque Attaque qui touche soigne X PV
  healOnKill?: number; // soigne X PV quand un ennemi meurt
  onKillAoe?: number; // quand un ennemi meurt, X dégâts à tous les autres
  startAoe?: number; // au début du combat, X dégâts à tous les ennemis
  bellToll?: number; // Cloche fêlée : au début de chaque tour, X dégâts à l'ennemi le plus en vie ou X blocage (une chance sur deux)
  startBlock?: number; // commence chaque combat avec X blocage
  startPuissance?: number; // commence chaque combat avec X Puissance
  startRobustesse?: number; // commence chaque combat avec X Robustesse
  startRage?: number; // commence chaque combat avec X rage
  startDemoralise?: number; // au début du combat, tous les ennemis sont Démoralisés X tours
  startFardeau?: number; // au début du combat, X Fardeaux dans ta pioche
  firstTurnEnergy?: number; // +X énergie au premier tour de chaque combat
  firstTurnDraw?: number; // pioche X cartes de plus au premier tour de chaque combat
  firstCardFree?: number; // la première carte jouée de chaque combat coûte 0
  blockBonus?: number; // tes cartes de blocage donnent +X blocage
  blockReflect?: number; // quand tu bloques entièrement une attaque, renvoie X dégâts
  bigHitAoe?: number; // quand tu perds 10 PV ou plus en une fois, X dégâts à tous les ennemis
  nonAttackReduce?: number; // les dégâts qui ne viennent pas d'une attaque sont réduits de X
  magmaPuissance?: number; // tous les 2 tours, +1 Puissance (X au maximum par combat)
  zoneReduce?: number; // les Zones de feu infligent X % de dégâts en moins
  zoneBlock?: number; // jouer une Zone de feu (« Bouger ») donne X blocage
  interruptDraw?: number; // interrompre une incantation pioche X cartes
  castCancel?: number; // une fois par combat, la première incantation ennemie est annulée
  debuffReduce?: number; // les malédictions que tu subis durent X tour(s) de moins
  purify?: number; // au début de ton tour, dissipe une malédiction
  panicImmune?: number; // immunisé aux cartes Paniquées
  seeTwoIntents?: number; // tu vois les deux prochaines intentions des ennemis
  allyBonus?: number; // tes alliés (familier, totems…) infligent +X dégâts
  chestChoice?: number; // les coffres proposent 2 objets au choix
  potionSlots?: number; // +X emplacements de potion
  rageOnHpLoss?: number; // +X rage quand tu perds des PV
  executeAlways?: number; // Exécution inflige toujours son bonus
  // Talents du Mage
  startCharges?: number; // charges arcaniques au début du combat
  noOverload?: number; // la Surcharge ne coûte plus de PV
  chargeBonus?: number; // Stabilité : +X dégâts par charge arcanique (en plus des 2)
  barrageDraw?: number; // Barrage arcanique pioche X de plus
  barrageFree?: number; // Esprit clair : Barrage arcanique coûte 0
  secondTurnDraw?: number; // Méditation : pioche X de plus au 2e tour
  aegisThorns?: number; // Égide vengeresse : l'attaquant qui touche ton Égide subit X dégâts
  martyrDraw?: number; // Esprit martyr : 15 Égide ou plus au début du tour, pioche X
  fireSpellBonus?: number; // Impact (Mage, Feu) : Sorts de Feu +X
  freezeBlock?: number; // Givre durable : gagne X blocage quand un ennemi devient Gelé
  keepCheap?: number; // Mémoire arcanique : la carte gardée coûte X de moins au tour suivant
  armedFaith?: number; // Foi armée : Sorts +X par tranche de 10 Égide
  flayCheap?: number; // Concentration de l'ombre : Fouet psychique coûte X de moins
  guardianCheap?: number; // Gardien céleste : Ange gardien coûte X de moins
  firstCurseFree?: number; // Malédictions durables : la 1re Malédiction du combat coûte 0
  kickBonus?: number; // Coup de pied en double : +X dégâts
  hammerStun?: number; // Marteau du jugement en double : Contrôle +X tour
  feignBlock?: number; // Feindre la mort en double : +X blocage
  burnBonus?: number; // +X à chaque application de Brûlure
  fireballBonus?: number; // Boule de feu +X dégâts
  brasier?: number; // +X Brûlure sur une cible qui en a déjà 5
  startBurn?: number; // Brûlure à tous les ennemis au début du combat
  fireSpellCd?: number; // recharge de Combustion et Souffle ardent −X
  bossBurnKeep?: number; // la Brûlure des boss ne diminue plus
  gelBonus?: number; // +X à chaque application de Gel
  // Talents du Démoniste
  corruptionBonus?: number; // Corruption inflige +X par tour
  dotBonus?: number; // Corruption améliorée : tes DoT +X par tour
  dotShard?: number; // Corruption améliorée : chaque tick d'un autre DoT que Corruption a X % de chances de donner 1 éclat d'âme
  curseDuration?: number; // tes Malédictions durent X tours de plus
  harvestShard?: number; // +X éclat quand un ennemi meurt avec un de tes DoT
  doubleCurse?: number; // chaque ennemi peut porter 2 de tes Malédictions
  naturalContagion?: number; // à la mort d'un ennemi, ses DoT passent à un autre
  petBonus?: number; // ton familier inflige +X dégâts et donne +X blocage
  quickSummon?: number; // les Invocations (sauf le Seigneur infernal) ne coûtent plus d'éclat
  petBlock?: number; // +X blocage chaque fois que ton familier agit
  petOpening?: number; // ton familier agit au début de chaque combat
  shadowBoltBonus?: number; // Trait de l'ombre +X dégâts
  immolationBonus?: number; // Immolation +X dégâts par tour
  pyroclasm?: number; // Pluie de feu et Déflagration d'ombre démoralisent
  bloodPactCost?: number; // Pacte de sang coûte X PV de moins
  soulFireFree?: number; // Trait du chaos coûte 0 énergie
  keepImmolation?: number; // Conflagration ne consomme plus l'Immolation
  dotDuration?: number; // tes DoT durent X tours de plus (Bâton du Veilleur)
  noFamiliar?: number; // Grimoire de sacrifice : plus de familier ; chaque tick de DoT a X % de rendre le prochain Trait de l'ombre gratuit
  pyromane?: number; // Pyromane : Incinérer, Immolation et Déflagration d'ombre donnent X éclat (une fois par tour)
  impBonus?: number; // Diablotins voraces : tes diablotins infligent +X dégâts
  impLeech?: number; // Diablotins voraces : un diablotin sur 3 vole X PV
  majorFast?: number; // Démons majeurs renforcés : les démons majeurs durent X tour de plus
  legionPlus?: number; // Légion nombreuse : la Légion monte de X de plus
  legionStart?: number; // Premier appel, Légion nombreuse : X diablotins au début de chaque combat
  freePact?: number; // une fois par tour, Pacte de sang ne coûte pas de PV
  // Talents du Prêtre
  aegisBonus?: number; // tes cartes d'Égide donnent +X Égide
  maxAegis?: number; // Égide maximale
  martyr?: number; // Égide entièrement détruite : pioche X cartes
  startAegis?: number; // Égide au début du combat
  healBonus?: number; // tes soins rendent +X PV
  smiteBonus?: number; // Châtiment et Châtiment ardent +X dégâts
  firstHealHit?: number; // Prêtre : ton premier soin de chaque tour inflige X dégâts à un ennemi au hasard
  tickHeal?: number; // Prêtre : chaque tick de tes DoT te soigne de X PV
  overflowHeal?: number; // le soin excédentaire donne les trois quarts en Égide (au lieu de la moitié)
  guardianInnate?: number; // Ange gardien est Inné
  wrathBonus?: number; // Courroux céleste +X dégâts par point de Foi
  painBonus?: number; // Murmure de douleur +X par tour
  flayExtra?: number; // Fouet psychique frappe X fois de plus
  expiationAegis?: number; // Prêtre : le premier Sort qui blesse chaque tour te donne X Égide
  criBlock?: number; // Chaque Cri te donne X blocage
  keepCard?: number; // la carte la plus chère de ta main reste en main (X cartes)
  tormentor?: number; // tes DoT +X dégâts sur un ennemi maudit
  demonHunt?: number; // ton familier achève un ennemi : +X éclat
  lethalDose?: number; // un ennemi empoisonné meurt : +X combo
  quietVeil?: number; // redevenir Camouflé : X blocage
  guardLight?: number; // chaque Dépense te soigne de X PV
  biteHeal?: number; // chaque attaque du compagnon te soigne de X PV
  keenEye?: number; // ennemi Marqué : +X dégâts de plus
  starNight?: number; // forme Astrale : tes Sorts +X dégâts
  wildHide?: number; // en Ours : +X blocage au début du tour
  sapTurns?: number; // tes soins sur la durée durent X tour de plus
  fireTotemHit?: number; // poser un Totem de Feu : X dégâts
  imbueBlock?: number; // poser une Arme élémentaire : X blocage
  waterTotemHeal?: number; // poser un Totem d\'Eau : X PV
  kickCd?: number; // Coup de pied reçu des deux arbres : recharge −X
  hammerCd?: number; // Marteau du jugement reçu des deux arbres : recharge −X
  feignCd?: number; // Feindre la mort reçu des deux arbres : recharge −X
  vampHunger?: number; // Étreinte vampirique soigne X PV de plus
  equinoxe?: number; // le légendaire du Prêtre
  // Talents du Voleur
  sinisterBonus?: number; // Attaque sinistre +X dégâts
  poisonBonus?: number; // tes applications de Poison +X
  finisherBonus?: number; // Finesse meurtrière : finishers qui frappent, +X dégâts par point de combo
  kidneyDelay?: number; // Coup aux reins retarde l'Incantation d'un boss
  ruthless?: number; // tes finishers comptent X points de combo de plus
  startCombo?: number; // points de combo au début du combat
  weaponMaster?: number; // Double frappe et Valse des lames frappent X fois de plus
  openerBonus?: number; // tes Ouvertures +X dégâts
  openerCombo?: number; // tes Ouvertures donnent +X combo
  evadeBonus?: number; // Esquive et Esquive agile +X blocage
  longStealth?: number; // le Camouflage de début de combat dure 2 tours
  stormblade?: number; // le légendaire du Voleur
  // Talents du Paladin (refonte « Puissance sacrée », 27 novembre 2026)
  purifyFree?: number; // Lumière purificatrice coûte 0
  judgeHeal?: number; // Sagesse : le Jugement soigne X PV
  spendRefund?: number; // Lumière infusée : la 1re Dépense du tour rend X Puissance sacrée
  judgeBlock?: number; // Jugement du croisé : le Jugement donne X blocage
  spendRobustesse?: number; // ancien Ardent défenseur : chaque Dépense donne X Robustesse jusqu'à la fin du tour
  spendBlock?: number; // Ardent défenseur (« Le début du jeu ») : chaque Dépense donne X blocage
  retributionCost?: number; // Rétribution : Juste châtiment coûte X Puissance sacrée de moins
  startHoly?: number; // Élan sacré : commence chaque combat avec X Puissance sacrée
  judgeDmg?: number; // Jugement aiguisé : le Jugement inflige +X dégâts
  finEre?: number; // Fin de l'ère : à 5 PS, une Dépense les prend toutes et double son effet
  holyBonus?: number; // tes Attaques +X dégâts aux Morts-vivants et aux Démons
  vengeanceDivine?: number; // après un Jugement, la prochaine Attaque +X dégâts
  aurore?: number; // le légendaire du Paladin
  // Talents du Chasseur
  compBonus?: number; // ton compagnon inflige +X dégâts
  compBleed?: number; // les attaques de ton compagnon appliquent Saignement X
  compOpening?: number; // ton compagnon agit X fois au début de chaque combat
  packFree?: number; // Esprit de meute coûte 0
  shotBonus?: number; // Tir et Tir ajusté +X dégâts
  markBonus?: number; // Marque de la proie +X dégâts
  fatalBonus?: number; // Tir fatal : le seuil passe de 20 % à 20 + X %
  hunterFirstFree?: number; // ta première Attaque de chaque combat coûte 0
  trapBonus?: number; // tes Pièges infligent +X dégâts
  disengageBonus?: number; // Désengagement +X blocage
  startTrap?: number; // un Piège explosif posé au début de chaque combat
  trapEnergy?: number; // un Piège se déclenche : +X énergie au prochain tour
  cordeAnciens?: number; // le légendaire du Chasseur : une Flèche des anciens en main à chaque tour (chasseur.ts)
  // Talents du Druide
  basculeBonus?: number; // Marée haute : tes Bascules +X dégâts
  eclipseAfter?: number; // Cycle céleste : l'Éclipse après X Bascules
  eclipseBlock?: number; // Équilibre parfait : chaque Éclipse donne X blocage
  rebirth?: number; // Renaissance (passive) : une fois par combat, à 0 PV, reviens à 40 %
  moonfireBonus?: number; // Feu de lune +X dégâts par tour
  starfireDiscount?: number; // une fois par tour, Feu stellaire coûte 1 de moins
  feralBonus?: number; // tes Attaques [Ours] et [Félin] +X dégâts
  bearEnterRage?: number; // entrer en forme d'Ours donne X rage
  rageBlock?: number; // en Ours, à la fin de ton tour, X blocage par point de rage
  catEnterCombo?: number; // entrer en forme de Félin donne X combo
  freeShift?: number; // une fois par tour, le bouton de forme coûte 0
  freeShiftAll?: number; // le légendaire du Druide : le bouton de forme ne coûte plus d'énergie
  renewBonus?: number; // Renouveau soigne X PV de plus par tour
  harmony?: number; // dans toutes les formes, chaque soin donne la moitié de son montant en blocage
  // Talents du Chaman
  lightningBonus?: number; // Éclair +X dégâts
  chainExtra?: number; // Chaîne d'éclairs touche X ennemis de plus
  fireTotemBonus?: number; // tes Totems de Feu +X dégâts
  flameShockBonus?: number; // Choc de flammes +X dégâts par tour
  startWindTotem?: number; // un Totem des vents posé au début de chaque combat
  imbueBonus?: number; // tes Armes élémentaires sont plus fortes
  earthTotemBonus?: number; // tes Totems de Terre +X blocage
  windfuryBonus?: number; // l'Arme des vents fait frapper X fois de plus
  doubleImbue?: number; // 2 Armes élémentaires actives à la fois
  waterTotemBonus?: number; // tes Totems d'Eau ont un effet +X
  purity?: number; // Esprit purifié dissipe aussi les Malédictions
  ankhBetter?: number; // la Réincarnation ramène à 50 % des PV
  marteauAncetres?: number; // le légendaire du Chaman : les totems agissent X fois de plus
  gelKeep?: number; // le Gel ne diminue plus
  freezeEarly?: number; // Gelé à 5 − X cumuls
  shatterBonus?: number; // Fracasser +X dégâts
  freezeEnergy?: number; // +X énergie quand un ennemi devient Gelé
  iceBlockCd?: number; // recharge de Carapace de glace −X
  // Effets des talents
  strikeBonus?: number; // Frappe et Frappe héroïque : +X dégâts
  bleedDuration?: number; // les Saignements durent X tours de plus
  heavyFracture?: number; // les Attaques à 2 énergie ou plus appliquent Armure fracassée X tours (Entaille)
  fractureDuration?: number; // Armure fracassée du Guerrier : X tours de plus (Brise-armure)
  bleedLeech?: number; // Attaque sur un ennemi qui Saigne : soigne X PV (Soif de sang)
  executeThreshold?: number; // seuil (en %) du bonus d'Exécution (30 par défaut)
  killRage?: number; // tuer un ennemi : +X rage
  killDraw?: number; // tuer un ennemi : pioche X cartes
  turnRage?: number; // +X rage au début de chaque tour
  shoutBonus?: number; // cartes de Cri : +X rage, Démoralisé +X tour
  zeroCostBonus?: number; // Attaques à 0 énergie : +X dégâts
  maxRage?: number; // rage maximale
  frenzyEnergy?: number; // 3e Attaque du tour : +X énergie
  maxHp?: number; // +X PV max
  healAfterCombat?: number; // soigne X PV à la fin de chaque combat gagné
  // Butin de Vulkhar et du chapitre II
  attackBurn?: number; // tes Attaques appliquent Brûlure X
  turnEnergy?: number; // +X énergie à chaque tour
  turnDraw?: number; // pioche X cartes de plus à chaque tour
  turnSelfDamage?: number; // tu subis X dégâts au début de chacun de tes tours
  noRest?: number; // tu ne peux plus te reposer aux feux de camp
  startZone?: number; // chaque combat commence avec X Zones de feu en main
  skillCost?: number; // tes Compétences coûtent X de plus
  fewerCards?: number; // les récompenses proposent X carte de moins
  killEnergy?: number; // tuer un ennemi : +X énergie (1 fois par tour)
  startBlockPerEnemy?: number; // X blocage par ennemi au début du combat
  breathReduce?: number; // les Souffles infligent X % de dégâts en moins
  comboBonus?: number; // +X dégâts par Attaque déjà jouée ce tour-ci
  hurtBonus?: number; // perdre des PV : ta prochaine Attaque +X
  enrageDelay?: number; // l'enrage des boss arrive X tours plus tard
  attackCycle?: number; // tes Attaques alternent Brûlure, Ralenti et Démoralisé
  stackCap?: number; // les maléfices cumulables que tu subis sont plafonnés à X
  statusDraw?: number; // quand une carte-statut arrive dans ta main, pioche X carte
  killPuissance?: number; // quand un ennemi meurt : +X Puissance pour le combat
  startRandomBonus?: number; // un bonus au hasard au début de chaque combat
  attackDebuff?: number; // tes Attaques appliquent un maléfice au hasard (1 tour)
  purifyEvery2?: number; // dissipe 1 maléfice tous les 2 tours
  afflictionImmune?: number; // les Afflictions de sang n'ont pas d'effet
  startFiole?: number; // X Fioles instables en main au début du combat
  potionBoost?: number; // tes potions sont X % plus fortes
  luck?: number; // les effets au hasard choisissent le meilleur résultat 1 fois sur 2
  undeadBonus?: number; // +X dégâts contre les Morts-vivants
  frostImmune?: number; // Nécropole : protégé du Givremort
  dragonBonus?: number; // +X dégâts contre les Dragons
  cheatDeath?: number; // une fois par combat, tu restes à 1 PV au lieu de mourir
  pesteImmune?: number; // immunisé à la Peste
  aoeBonus?: number; // tes effets de zone infligent +X dégâts
  petDamage?: number; // fin de ton tour : X dégâts à un ennemi au hasard
  lineageImmune?: number; // immunisé à la Malédiction de lignée
  firstSpellFree?: number; // le premier Sort de chaque tour coûte 0 (Bâton du Veilleur)
  // Effets d'événements du chapitre II (bonus valables jusqu'à la fin du chapitre)
  startToxine?: number; // Toxine au début du prochain combat (fiole du laboratoire)
  extraHurt?: number; // tu subis X dégâts de plus par attaque (sang noir de l'autel)
  startDragonFracture?: number; // les Dragons commencent avec Armure fracassée X tours
  // Butin de boss de Vhaeryx et d'Yzhar
  healCut?: number; // tes soins sont réduits de X %
  endTurnLoss?: number; // tu perds X PV à la fin de chacun de tes tours
  noFirstTurnBlock?: number; // tes cartes ne donnent pas de blocage au premier tour
  hurtPct?: number; // tu subis X % de dégâts en plus (négatif : en moins)
  dealtCut?: number; // tes Attaques et tes Sorts infligent X % de dégâts en moins
  magicImmune?: number; // immunisé aux maléfices magiques (malédictions, Afflictions, lignée, mana brûlé)
  startCopyUp?: number; // au début du combat, X copie(s) améliorée(s) d'une carte de ton paquet dans ta main
  turnFolie?: number; // tu gagnes X Folie au début de chacun de tes tours
  startExhaust?: number; // au début du combat, X cartes au hasard de ta pioche sont Épuisées
  skipFirstTurn?: number; // ton premier tour de chaque combat est sauté
  lateEnergy?: number; // l'énergie de turnEnergy ne compte pas au premier tour (Couronne d'Irem)
  turnBurn?: number; // Brûlure X à tous les ennemis au début de chacun de tes tours (Œil du brasier)
  flamePuissance?: number; // +X Puissance au début de chaque combat par Flamme restante (Braise du Souverain)
  bossDamagePct?: number; // Attaques et Sorts : +X % de dégâts aux gardiens et seigneurs (Croc chromatique)
  phoenix?: number; // relevé par une Flamme : 75 % des PV, sans Blessure (Cendre de phénix)
  tentacleHit?: number; // fin de tour : X dégâts (+1 par carte jouée) à l'ennemi le plus faible (Tentacule greffé)
  startFolie?: number; // chaque combat commence avec X Folie (la Statue qui murmure)
}

export interface ItemDef {
  id: string;
  name: string;
  slot: Slot;
  rarity: ItemRarity;
  text: string;
  fx: ItemEffects;
  /** Armes : la famille (mêlée ou incantation) et l'arme jumelle de l'autre famille, au même effet. Sans famille : un trophée, pour toutes les classes. */
  family?: WeaponFamily;
  twin?: string;
}

const item = (id: string, name: string, slot: Slot, rarity: ItemRarity, text: string, fx: ItemEffects): ItemDef =>
  ({ id, name, slot, rarity, text, fx });

export const ITEMS: Record<string, ItemDef> = Object.fromEntries([
  // --- Objets que l'on trouve partout (coffres, vendeur) ---
  item('epee_longue', 'Épée longue', 'arme', 'commun', 'Tes Attaques infligent +1 dégât.', { attackBonus: 1 }),
  item('hache_de_guerre', 'Hache de guerre', 'arme', 'rare', 'Tes Attaques infligent +1 dégât, et +3 contre une cible sous 50 % de PV.', { attackBonus: 1, lowHpBonus: 2 }),
  item('amulette_vigueur', 'Amulette de vigueur', 'amulette', 'commun', '+8 PV max.', { maxHp: 8 }),
  item('amulette_rempart', 'Amulette du rempart', 'amulette', 'commun', 'Commence chaque combat avec 6 blocage.', { startBlock: 6 }),
  item('amulette_sang', 'Amulette du sang versé', 'amulette', 'rare', 'Soigne 3 PV chaque fois qu\'un ennemi meurt.', { healOnKill: 3 }),
  item('anneau_force', 'Anneau de force', 'bague', 'rare', 'Commence chaque combat avec 1 Puissance.', { startPuissance: 1 }),
  item('anneau_soldat', 'Anneau du soldat', 'bague', 'commun', '+4 PV max.', { maxHp: 4 }),
  item('bague_vivacite', 'Bague de vivacité', 'bague', 'rare', 'Pioche 1 carte de plus au premier tour de chaque combat.', { firstTurnDraw: 1 }),
  item('pierre_braise', 'Pierre de braise', 'bijou', 'commun', 'Soigne 4 PV à la fin de chaque combat gagné.', { healAfterCombat: 4 }),
  item('charme_epines', 'Charme d\'épines', 'bijou', 'commun', 'Quand tu bloques entièrement une attaque, renvoie 2 dégâts à l\'attaquant.', { blockReflect: 2 }),
  item('talisman_rage', 'Talisman de rage', 'bijou', 'rare', 'Commence chaque combat avec 3 rage.', { startRage: 3 }),
  item('baguette_apprenti', 'Baguette d\'apprenti', 'arme', 'commun', 'Tes Sorts infligent +1 dégât.', { spellBonus: 1 }),
  item('baton_braises', 'Bâton de braises', 'arme', 'rare', 'Tes Sorts infligent +1 dégât, et +3 contre une cible sous 50 % de PV.', { spellBonus: 1, lowHpBonus: 2 }),
  item('pierre_arcanique', 'Pierre arcanique', 'bijou', 'rare', 'Commence chaque combat avec 1 charge arcanique.', { startCharges: 1 }),

  // --- Morvax le Maudisseur ---
  item('bague_impie', 'Bague de l\'impie', 'bague', 'rare', 'Les malédictions que tu subis durent 1 tour de moins.', { debuffReduce: 1 }),
  item('grimoire_morvax', 'Grimoire de Morvax', 'bijou', 'rare', 'Au début de chaque combat, tous les ennemis sont Démoralisés 2 tours.', { startDemoralise: 2 }),
  item('lame_maudite', 'Lame maudite', 'arme', 'rare', 'Tes Attaques infligent +3 dégâts. Au début de chaque combat, un Fardeau est ajouté à ta pioche.', { attackBonus: 3, startFardeau: 1 }),
  item('amulette_purification', 'Amulette de purification', 'amulette', 'rare', 'Au début de ton tour, dissipe automatiquement une malédiction.', { purify: 1 }),

  // --- Croc-de-lave, le Molosse ancestral ---
  item('collier_crocs', 'Collier de crocs', 'amulette', 'rare', '+6 PV max. Tu es immunisé aux cartes Paniquées.', { maxHp: 6, panicImmune: 1 }),
  item('croc_de_lave', 'Croc de lave', 'bijou', 'rare', 'Ta première Attaque de chaque tour applique Saignement 2.', { bleedFirstAttack: 2 }),
  item('hache_molosse', 'Hache du molosse', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts, et +4 contre une cible sous 50 % de PV.', { attackBonus: 2, lowHpBonus: 2 }),
  item('anneau_chasseur', 'Anneau du chasseur de lave', 'bague', 'rare', 'Commence chaque combat avec 1 Puissance et 2 rage.', { startPuissance: 1, startRage: 2 }),

  // --- Sœur Cendrine ---
  item('amulette_cendres', 'Amulette des cendres', 'amulette', 'rare', 'Les Zones de feu t\'infligent 50 % de dégâts en moins.', { zoneReduce: 50 }),
  item('encensoir_ardent', 'Encensoir ardent', 'bijou', 'rare', 'Quand tu joues une Zone de feu (« Bouger »), gagne 4 blocage.', { zoneBlock: 4 }),
  item('bague_pretresse', 'Bague de la prêtresse', 'bague', 'rare', 'Soigne 5 PV à la fin de chaque combat gagné.', { healAfterCombat: 5 }),
  item('fleau_cendrine', 'Fléau de Cendrine', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts.', { attackBonus: 2 }),

  // --- Gorlok le Fragmenté ---
  item('eclat_gorlok', 'Éclat de Gorlok', 'bijou', 'rare', 'Quand un ennemi meurt, il explose : 5 dégâts à tous les autres ennemis.', { onKillAoe: 5 }),
  item('masse_basalte', 'Masse de basalte', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts. Ta première Attaque de chaque combat inflige +10 dégâts.', { attackBonus: 2, firstAttackBonus: 10 }),
  item('anneau_pierre', 'Anneau de pierre', 'bague', 'rare', 'Commence chaque combat avec 1 Robustesse.', { startRobustesse: 1 }),
  item('amulette_granit', 'Amulette de granit', 'amulette', 'rare', 'Commence chaque combat avec 8 blocage.', { startBlock: 8 }),

  // --- Le Baron Vossk ---
  item('coeur_bombe', 'Cœur de la bombe', 'bijou', 'rare', 'Quand tu perds 10 PV ou plus en une fois, inflige 8 dégâts à tous les ennemis.', { bigHitAoe: 8 }),
  item('bague_mana_brulant', 'Bague de mana brûlant', 'bague', 'rare', '+1 énergie au premier tour de chaque combat.', { firstTurnEnergy: 1 }),
  item('sceptre_baron', 'Sceptre du Baron', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts et appliquent Brûlure 1.', { spellBonus: 2, attackBurn: 1 }),
  item('amulette_inferno', 'Amulette de l\'inferno', 'amulette', 'rare', 'Les dégâts qui ne viennent pas d\'une attaque (feu, explosions, poisons) sont réduits de 2.', { nonAttackReduce: 2 }),

  // --- Zhaal le Tisseur d'arcanes ---
  item('bague_tisseur', 'Bague du tisseur', 'bague', 'rare', 'La première carte que tu joues dans chaque combat coûte 0.', { firstCardFree: 1 }),
  item('orbe_distorsion', 'Orbe de distorsion', 'bijou', 'rare', 'Une fois par combat, la première incantation ennemie qui se termine est annulée.', { castCancel: 1 }),
  item('dague_arcanique', 'Dague arcanique', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts. Pioche 1 carte de plus au premier tour de chaque combat.', { attackBonus: 2, firstTurnDraw: 1 }),
  item('amulette_clairvoyance', 'Amulette de clairvoyance', 'amulette', 'rare', 'Tu vois les deux prochaines intentions de chaque ennemi.', { seeTwoIntents: 1 }),

  // --- Le Héraut Brannoc ---
  item('etendard_heraut', 'Étendard du héraut', 'bijou', 'rare', 'Commence chaque combat avec 1 Puissance et 1 Robustesse.', { startPuissance: 1, startRobustesse: 1 }),
  item('marteau_brannoc', 'Marteau de Brannoc', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts et te soignent de 1 PV.', { attackBonus: 2, healOnAttack: 1 }),
  item('bague_commandement', 'Bague de commandement', 'bague', 'rare', 'Chaque fois que tu interromps une incantation, pioche 1 carte.', { interruptDraw: 1 }),
  item('amulette_heraut', 'Amulette du héraut', 'amulette', 'rare', '+5 PV max. Soigne 5 PV à la fin de chaque combat gagné.', { maxHp: 5, healAfterCombat: 5 }),

  // --- Krâgg le Mange-roche ---
  item('poing_kragg', 'Poing de Krâgg', 'arme', 'rare', 'Tes Attaques qui coûtent 2 énergie ou plus infligent +6 dégâts.', { heavyAttackBonus: 6 }),
  item('collier_mange_roche', 'Collier du mange-roche', 'amulette', 'rare', '+10 PV max.', { maxHp: 10 }),
  item('pierre_magma', 'Pierre de magma', 'bijou', 'rare', 'Tous les 2 tours, gagne 1 Puissance (3 au maximum par combat).', { magmaPuissance: 3 }),
  item('bague_molosses', 'Bague des molosses', 'bague', 'rare', 'Tes alliés (familier, compagnon, totems, invocations) infligent +2 dégâts.', { allyBonus: 2 }),

  // --- Le Grand Intendant Saldris ---
  item('baton_intendant', 'Bâton de l\'intendant', 'arme', 'rare', 'Tes Sorts infligent +1 dégât, et tes cartes de blocage donnent +2 blocage.', { spellBonus: 1, blockBonus: 2 }),
  item('miroir_intendant', 'Miroir de l\'intendant', 'bijou', 'rare', 'Quand tu bloques entièrement une attaque, renvoie 4 dégâts à l\'attaquant.', { blockReflect: 4 }),
  item('trousseau_intendant', 'Trousseau de l\'intendant', 'bijou', 'rare', 'Les coffres te proposent 2 objets au choix au lieu d\'un.', { chestChoice: 1 }),
  // --- Légendaires de classe ---
  item('brisemonts', 'Brisemonts', 'arme', 'legendaire', 'Tes Attaques infligent +4 dégâts. Gagne 1 rage de plus chaque fois que tu perds des PV. Exécution inflige toujours son bonus de dégâts, quels que soient les PV de la cible.', { attackBonus: 4, rageOnHpLoss: 1, executeAlways: 1 }),

  item('amulette_intendant', 'Amulette de l\'intendant', 'amulette', 'rare', 'Tu as 1 emplacement de potion de plus.', { potionSlots: 1 }),
].map((d) => [d.id, d]));

// --- Butin de Vulkhar et du chapitre II (docs/actes/ACTE1_PROFONDEURS_ARDENTES.md §6, ACTE2_AIRE_DE_VHAERYX.md §5 et §6) ---
Object.assign(ITEMS, Object.fromEntries([
  // Vulkhar
  item('coeur_vulkhar', 'Cœur de Vulkhar', 'bijou', 'rare', 'Au début de chaque combat, applique Brûlure 5 à tous les ennemis.', { startBurn: 5 }),
  item('masse_flammes', 'Masse des flammes', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts et appliquent Brûlure 1.', { attackBonus: 2, attackBurn: 1 }),
  item('collier_souverain', 'Collier du Souverain', 'amulette', 'rare', '+8 PV max. Les Zones de feu ne t\'infligent plus de dégâts.', { maxHp: 8, zoneReduce: 100 }),
  item('anneau_lave', 'Anneau de lave éternelle', 'bague', 'rare', 'Commence chaque combat avec 1 Puissance et 1 Robustesse.', { startPuissance: 1, startRobustesse: 1 }),
  // Butin de boss de Vulkhar (épique)
  item('coeur_magma', 'Cœur de magma', 'bijou', 'epique', '+1 énergie par tour. Tu subis 2 dégâts au début de chacun de tes tours.', { turnEnergy: 1, turnSelfDamage: 2 }),
  item('flamme_captive', 'Flamme captive', 'bijou', 'epique', '+1 énergie par tour. Tu ne peux plus te reposer aux feux de camp.', { turnEnergy: 1, noRest: 1 }),
  item('sceau_souverain', 'Sceau du Souverain', 'amulette', 'epique', 'Pioche 1 carte de plus par tour. −10 PV max.', { turnDraw: 1, maxHp: -10 }),
  item('oeil_brasier', 'Œil du brasier', 'bijou', 'epique', 'Au début de chacun de tes tours, Brûlure 1 à tous les ennemis. Tu vois les deux prochaines intentions des ennemis.', { seeTwoIntents: 1, turnBurn: 1 }),
  item('marteau_profondeurs', 'Marteau des profondeurs', 'arme', 'epique', 'Tes Attaques infligent +4 dégâts. Tes Compétences coûtent 1 de plus.', { attackBonus: 4, skillCost: 1 }),
  item('couronne_cendres', 'Couronne de cendres', 'amulette', 'epique', '+1 énergie par tour. Les récompenses ne proposent plus que 2 cartes.', { turnEnergy: 1, fewerCards: 1 }),
  // Skarn
  item('sceptre_gardien', 'Sceptre du gardien', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts. Quand tu tues un ennemi, gagne 1 énergie (1 fois par tour).', { spellBonus: 2, killEnergy: 1 }),
  item('oeuf_petrifie', 'Œuf pétrifié', 'bijou', 'rare', 'Au début de chaque combat, gagne 6 blocage par ennemi.', { startBlockPerEnemy: 6 }),
  item('bague_dompteur', 'Bague du dompteur', 'bague', 'rare', 'Tes alliés (familier, compagnon, totems, invocations) infligent +3 dégâts.', { allyBonus: 3 }),
  item('amulette_couvoirs', 'Amulette des couvoirs', 'amulette', 'rare', '+8 PV max.', { maxHp: 8 }),
  // Ysolde
  item('ecaille_ysolde', 'Écaille d\'Ysolde', 'amulette', 'rare', 'Les Souffles t\'infligent 30 % de dégâts en moins.', { breathReduce: 30 }),
  item('griffe_rouge', 'Griffe rouge', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts.', { attackBonus: 2 }),
  item('coeur_ardent', 'Cœur ardent', 'bijou', 'rare', 'Au premier tour de chaque combat, gagne 2 énergie de plus.', { firstTurnEnergy: 2 }),
  item('bague_delivrance', 'Bague de la délivrance', 'bague', 'rare', 'Les maléfices que tu subis durent 1 tour de moins.', { debuffReduce: 1 }),
  // Draksis
  item('fouet_contremaitre', 'Fouet du contremaître', 'arme', 'rare', 'Tes Attaques et tes Sorts infligent +1 dégât par Attaque ou Sort déjà joué ce tour-ci.', { comboBonus: 1 }),
  item('medaille_endurance', 'Médaille de l\'endurance', 'amulette', 'rare', '+12 PV max.', { maxHp: 12 }),
  item('bague_rage', 'Bague de la rage', 'bague', 'rare', 'Chaque fois que tu perds des PV, ta prochaine Attaque ou ton prochain Sort inflige +3 dégâts.', { hurtBonus: 3 }),
  item('sablier_brise', 'Sablier brisé', 'bijou', 'rare', 'Les boss se déchaînent 2 tours plus tard.', { enrageDelay: 2 }),
  // Les Trois Souffles
  item('croc_trois_souffles', 'Croc des trois souffles', 'arme', 'rare', 'Tes Attaques et tes Sorts appliquent, à tour de rôle : Brûlure 2, Ralenti 1, Démoralisé 1.', { attackCycle: 1 }),
  item('ecaille_ombre', 'Écaille d\'ombre', 'bijou', 'rare', 'Les maléfices cumulables que tu subis (Ombre rongeuse) sont plafonnés à 3.', { stackCap: 3 }),
  item('amulette_cendre', 'Amulette de cendre', 'amulette', 'rare', 'Quand une carte-statut arrive dans ta main, pioche 1 carte.', { statusDraw: 1 }),
  item('bague_meute', 'Bague de la meute', 'bague', 'rare', 'Quand un ennemi meurt, gagne 1 Puissance pour ce combat.', { killPuissance: 1 }),
  // Prismagor
  item('coeur_chromatique', 'Cœur chromatique', 'bijou', 'rare', 'Au début de chaque combat, un bonus au hasard : +1 Puissance, +1 Robustesse, +1 énergie au premier tour, ou 10 blocage.', { startRandomBonus: 1 }),
  item('croc_prismagor', 'Croc de Prismagor', 'arme', 'rare', 'Tes Attaques et tes Sorts appliquent un maléfice au hasard (1 tour) : Ralenti, Démoralisé ou Armure fracassée.', { attackDebuff: 1 }),
  item('amulette_sang_pur', 'Amulette de sang pur', 'amulette', 'rare', 'Tous les 2 tours, au début de ton tour, dissipe automatiquement un maléfice.', { purifyEvery2: 1 }),
  item('bague_cinq_tetes', 'Bague des cinq têtes', 'bague', 'rare', '+5 PV max. Les Afflictions de sang n\'ont pas d\'effet sur toi.', { maxHp: 5, afflictionImmune: 1 }),
  // Grizzik
  item('cle_grizzik', 'Clé à molette de Grizzik', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts. Au début de chaque combat, une Fiole instable arrive dans ta main.', { attackBonus: 2, startFiole: 1 }),
  item('ceinture_fioles', 'Ceinture à fioles', 'amulette', 'rare', 'Tu as 2 emplacements de potion de plus.', { potionSlots: 2 }),
  item('lunettes_alchimiste', 'Lunettes de l\'alchimiste', 'bijou', 'rare', 'Tes potions ont un effet 50 % plus fort.', { potionBoost: 50 }),
  item('bague_chance', 'Bague de la chance', 'bague', 'rare', 'Les effets au hasard (Fioles instables, Cœur chromatique…) choisissent le meilleur résultat 1 fois sur 2.', { luck: 1 }),
  // Ossyrax
  item('os_dragon', 'Os de dragon taillé', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts, et +3 contre les Morts-vivants.', { attackBonus: 2, undeadBonus: 3 }),
  item('phylactere_brise', 'Phylactère brisé', 'bijou', 'rare', 'La première fois de chaque combat que tu tomberais à 0 PV, tu restes à 1 PV.', { cheatDeath: 1 }),
  item('amulette_outre_tombe', 'Amulette de l\'outre-tombe', 'amulette', 'rare', 'Tu es immunisé à la Peste et aux cartes Paniquées.', { pesteImmune: 1, panicImmune: 1 }),
  item('bague_necromancien', 'Bague du nécromancien', 'bague', 'rare', 'Quand un ennemi meurt, soigne 3 PV.', { healOnKill: 3 }),
  // Vashka
  item('lance_couvee', 'Lance de la couvée', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts, et +4 contre les Dragons.', { attackBonus: 2, dragonBonus: 4 }),
  item('coquille_vashka', 'Coquille de Vashka', 'amulette', 'rare', 'Commence chaque combat avec 10 blocage.', { startBlock: 10 }),
  item('bague_mere', 'Bague de la mère', 'bague', 'rare', 'Tes effets de zone infligent +2 dégâts.', { aoeBonus: 2 }),
  item('dragonnet_compagnie', 'Dragonnet de compagnie', 'bijou', 'rare', 'À la fin de chacun de tes tours, un petit dragonnet inflige 3 dégâts à un ennemi au hasard.', { petDamage: 3 }),
  // Vhaeryx
  item('sceau_aire', 'Sceau de l\'Aire', 'bijou', 'rare', 'Au début de chaque combat, les ennemis Dragons reçoivent Armure fracassée 2 tours.', { startDragonFracture: 2 }),
  item('lame_alchimiste', 'Lame du Dragon-Alchimiste', 'arme', 'rare', 'Tes Attaques et tes Sorts infligent +2 dégâts.', { attackBonus: 2, spellBonus: 2 }),
  item('elixir_chromatique', 'Élixir chromatique', 'amulette', 'rare', '+10 PV max. Au début de chaque combat, un bonus au hasard.', { maxHp: 10, startRandomBonus: 1 }),
  item('bague_lignee', 'Bague de lignée', 'bague', 'rare', 'La Malédiction de lignée est sans effet sur toi.', { lineageImmune: 1 }),
  // Légendaire du Mage
  item('baton_veilleur', 'Bâton du Veilleur', 'arme', 'legendaire', 'Le premier Sort de chaque tour coûte 0.', { firstSpellFree: 1 }),
  item('equinoxe', 'Équinoxe', 'arme', 'legendaire', 'Tes Sorts infligent +4 dégâts. Hors Forme d\'Ombre : tes soins rendent +3 PV. En Forme d\'Ombre : tes DoT infligent +2 dégâts et chaque tick te soigne de 1 PV.', { spellBonus: 4, equinoxe: 1 }),
  item('aurore_ardente', 'L\'Aurore ardente', 'arme', 'legendaire', 'Tes Attaques infligent +4 dégâts. Tes Dépenses infligent double dégâts aux Morts-vivants et aux Démons, et te soignent de 5 PV.', { attackBonus: 4, aurore: 1 }),
  item('baton_veilleur_druide', 'Bâton du Veilleur (Druide)', 'arme', 'legendaire', 'Tes Sorts infligent +4 dégâts. Changer de forme avec le bouton ne coûte plus d\'énergie.', { spellBonus: 4, freeShiftAll: 1 }),
  item('marteau_ancetres', 'Le Marteau des ancêtres', 'arme', 'legendaire', 'Tes Attaques et tes Sorts infligent +4 dégâts. Tes totems agissent deux fois au début de chacun de tes tours.', { attackBonus: 4, spellBonus: 4, marteauAncetres: 1 }),
  item('corde_anciens', 'Corde-des-anciens', 'arme', 'legendaire', 'Tes Attaques infligent +4 dégâts. Début de ton tour : une Flèche des anciens en main (5 dégâts). Gardée, elle se tend : +5 par tour, 15 au plus.', { attackBonus: 4, cordeAnciens: 1 }),
  item('sillon_orage', 'Sillon d\'orage', 'arme', 'legendaire', 'Tes Attaques infligent +4 dégâts. Toutes les 3 Attaques que tu joues, un éclair inflige 6 dégâts à tous les ennemis.', { attackBonus: 4, stormblade: 1 }),
  item('baton_veilleur_demo', 'Bâton du Veilleur (Démoniste)', 'arme', 'legendaire', 'Tes Sorts infligent +4 dégâts. Une fois par tour, Pacte de sang ne coûte pas de PV. Tes DoT durent 1 tour de plus.', { spellBonus: 4, freePact: 1, dotDuration: 1 }),
].map((d) => [d.id, d])));

// --- Butin des gardiens d'Irem (docs/actes/ACTE3_IREM.md §6) ---
Object.assign(ITEMS, Object.fromEntries([
  // Le Prophète Méhkar
  item('baton_prophete', 'Bâton du prophète', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts. Tes effets de zone infligent +2 dégâts.', { spellBonus: 2, aoeBonus: 2 }),
  item('oeil_prophete', 'Œil du prophète', 'bijou', 'rare', 'Tu vois la vraie cible parmi les Copies et les illusions. Les Hallucinations sont clairement marquées.', { seeHallucinations: 1 }),
  item('bague_reflets', 'Bague des reflets', 'bague', 'rare', 'Une fois par combat, ta première carte de Sort est jouée deux fois.', { firstSpellTwice: 1 }),
  item('amulette_lucidite', 'Amulette de lucidité', 'amulette', 'rare', 'Tu gagnes 1 Folie de moins chaque fois que tu en gagnes.', { folieLess: 1 }),
  // Les Rois-Jumeaux
  item('lame_asheth', 'Lame d\'Asheth', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts.', { attackBonus: 2 }),
  item('sceptre_neshet', 'Sceptre de Neshet', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts.', { spellBonus: 2 }),
  item('bague_lien_royal', 'Bague du lien royal', 'bague', 'rare', 'Quand tu joues une Attaque et un Sort dans le même tour, pioche 1 carte (1 fois par tour).', { mixDraw: 1 }),
  item('couronne_jumelle', 'Couronne jumelle', 'amulette', 'rare', '+6 PV max. Gagne 1 Puissance au début de chaque combat contre au moins 2 ennemis.', { maxHp: 6, multiPuissance: 1 }),
  // Gharul, le Ver des sables
  item('dent_gharul', 'Dent de Gharul', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts. Ta première Attaque contre un ennemi qui vient de resurgir inflige double dégâts.', { attackBonus: 2, surfaceDouble: 1 }),
  item('peau_ver', 'Peau de ver', 'amulette', 'rare', '+12 PV max.', { maxHp: 12 }),
  item('bague_sable_mouvant', 'Bague du sable mouvant', 'bague', 'rare', 'Les cartes Sable, Cendres et Hallucination sont retirées de ta main au début de ton tour.', { statusPurge: 1 }),
  item('tambour_sismique', 'Tambour sismique', 'bijou', 'rare', 'Tes DoT infligent +2 dégâts aux ennemis qui ne peuvent pas être ciblés.', { dotUntargetable: 2 }),
  // La Triade de la Ruche
  item('dard_tazz', 'Dard de Tazz', 'arme', 'rare', 'Tes Attaques appliquent Toxine aux ennemis (2 dégâts pendant 2 tours).', { attackToxine: 2 }),
  item('carapace_kesh', 'Carapace de Kesh', 'amulette', 'rare', 'Commence chaque combat avec 12 blocage.', { startBlock: 12 }),
  item('bague_vorra', 'Bague de Vorra', 'bague', 'rare', 'Tes soins rendent +3 PV.', { healBonus: 3 }),
  item('sceau_ruche', 'Sceau de la ruche', 'bijou', 'rare', 'Quand un ennemi meurt, tous les autres ennemis perdent 5 PV.', { onKillAoe: 5 }),
  // Le Limon primordial
  item('fiole_limon', 'Fiole de limon', 'bijou', 'rare', 'Chaque fois que tu appliques un maléfice à un ennemi, il subit 2 dégâts.', { debuffDamage: 2 }),
  item('masse_visqueuse', 'Masse visqueuse', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts et appliquent Ralenti 1 tour.', { attackBonus: 2, attackSlow: 1 }),
  item('amulette_gelatineuse', 'Amulette gélatineuse', 'amulette', 'rare', 'Tu subis 2 dégâts de moins de chaque attaque ennemie qui inflige 10 dégâts ou plus.', { bigHitReduce: 2 }),
  item('bague_primordiale', 'Bague primordiale', 'bague', 'rare', 'Tes maléfices durent 1 tour de plus.', { debuffLonger: 1 }),
  // Sartaq, le Colosse d'obsidienne
  item('poing_obsidienne', 'Poing d\'obsidienne', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts, et +5 contre une cible qui a du blocage.', { attackBonus: 2, vsBlockBonus: 5 }),
  item('coeur_colosse', 'Cœur de colosse', 'amulette', 'rare', '+15 PV max.', { maxHp: 15 }),
  item('eclat_supremacie', 'Éclat de suprématie', 'bijou', 'rare', 'Au début de chaque combat, gagne 15 blocage. Ton blocage n\'est pas retiré à la fin de ton premier tour.', { startBlock: 15, keepFirstBlock: 1 }),
  item('bague_obsidienne', 'Bague d\'obsidienne', 'bague', 'rare', 'Gagne 1 Robustesse au début de chaque combat.', { startRobustesse: 1 }),
  // Nebet, l'Oracle aveugle
  item('bandeau_oracle', 'Bandeau de l\'oracle', 'amulette', 'rare', 'Tu es immunisé à la Folie.', { folieImmune: 1 }),
  item('baton_visions', 'Bâton des visions', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts. Au début de chaque combat, pioche 1 carte de plus.', { spellBonus: 2, firstTurnDraw: 1 }),
  item('bague_esprit_clair', 'Bague de l\'esprit clair', 'bague', 'rare', 'Tes Dissipations piochent 1 carte.', { dispelDraw: 1 }),
  // Butin de boss de Vhaeryx (épique)
  item('sang_dragon', 'Sang de dragon', 'bijou', 'epique', '+1 énergie par tour. Tes soins sont réduits de 50 %.', { turnEnergy: 1, healCut: 50 }),
  item('fiole_demesure', 'Fiole de démesure', 'bijou', 'epique', 'Pioche 2 cartes de plus par tour. Tu perds 2 PV à la fin de chacun de tes tours.', { turnDraw: 2, endTurnLoss: 2 }),
  item('coeur_ossyrax', 'Cœur d\'Ossyrax', 'amulette', 'epique', 'Au début de chaque combat, gagne 20 blocage. Tes cartes ne donnent pas de blocage pendant le premier tour.', { startBlock: 20, noFirstTurnBlock: 1 }),
  item('lame_lignee', 'Lame de la lignée', 'arme', 'epique', 'Tes Attaques infligent +5 dégâts. −8 PV max.', { attackBonus: 5, maxHp: -8 }),
  item('couronne_alchimiste', 'Couronne de l\'alchimiste', 'amulette', 'epique', '+1 énergie par tour. Au début de chaque combat, 2 Fioles instables dans ta main.', { turnEnergy: 1, startFiole: 2 }),
  item('ecaille_prismagor', 'Écaille de Prismagor', 'bijou', 'epique', 'Les maléfices magiques sont sans effet sur toi (malédictions, Afflictions de sang, Malédiction de lignée, mana brûlé). 2 Robustesse au début de chaque combat.', { magicImmune: 1, startRobustesse: 2 }),
  // Yzhar (table de butin)
  item('oeil_yzhar', 'Œil d\'Yzhar', 'bijou', 'rare', 'Tu vois les deux prochaines intentions des ennemis. Tu es immunisé à la Folie.', { seeTwoIntents: 1, folieImmune: 1 }),
  item('tentacule_petrifie', 'Tentacule pétrifié', 'arme', 'rare', 'Tes Attaques et tes Sorts infligent +3 dégâts.', { attackBonus: 3, spellBonus: 3 }),
  item('amulette_reveur', 'Amulette du rêveur éveillé', 'amulette', 'rare', '+12 PV max. Au premier tour de chaque combat, gagne 1 énergie de plus.', { maxHp: 12, firstTurnEnergy: 1 }),
  item('bague_dieu_dormant', 'Bague du dieu dormant', 'bague', 'rare', 'Au début de chaque combat, une copie améliorée d\'une carte au hasard de ton paquet arrive dans ta main.', { startCopyUp: 1 }),
  // Butin de boss d'Yzhar (épique)
  item('coeur_yzhar', 'Cœur d\'Yzhar', 'bijou', 'epique', '+1 énergie et +1 carte piochée par tour. Tu gagnes 1 Folie au début de chacun de tes tours.', { turnEnergy: 1, turnDraw: 1, turnFolie: 1 }),
  item('carapace_divine', 'Carapace divine', 'amulette', 'epique', 'Tu subis 20 % de dégâts en moins.', { hurtPct: -20 }),
  item('lame_oubli', 'Lame de l\'oubli', 'arme', 'epique', 'Tes Attaques infligent +8 dégâts. Au début de chaque combat, 2 cartes au hasard de ta pioche sont Épuisées.', { attackBonus: 8, startExhaust: 2 }),
  item('couronne_irem', 'Couronne d\'Irem', 'amulette', 'epique', '+1 énergie à chaque tour, sauf au premier tour de chaque combat.', { turnEnergy: 1, lateEnergy: 1 }),
  item('braise_souverain', 'Braise du Souverain', 'bijou', 'epique', 'Au début de chaque combat, +1 Puissance et +1 Robustesse par Flamme qui te reste.', { flamePuissance: 1 }),
  item('cendre_phenix', 'Cendre de phénix', 'amulette', 'epique', 'Quand une Flamme te relève : 75 % de tes PV max et aucune Blessure.', { phoenix: 1 }),
  item('croc_chromatique', 'Croc chromatique', 'amulette', 'epique', 'Tes Attaques et tes Sorts infligent +40 % de dégâts aux gardiens et aux seigneurs.', { bossDamagePct: 40 }),
  item('tentacule_greffe', 'Tentacule greffé', 'bijou', 'epique', 'À la fin de chacun de tes tours, 4 dégâts (+1 par carte jouée ce tour-ci) à l\'ennemi le plus faible.', { tentacleHit: 4 }),
  item('larme_reveur', 'Larme du rêveur', 'bijou', 'rare', 'Quand une Hallucination quitte ta main (jouée, ou retirée par un effet), gagne 1 énergie (1 fois par tour).', { hallucinationEnergy: 1 }),
  // --- Armes jumelles (novembre 2026) : chaque arme de boss existe en mêlée et en incantation, au même effet ---
  item('baton_maudit', 'Bâton maudit', 'arme', 'rare', 'Tes Sorts infligent +3 dégâts. Au début de chaque combat, un Fardeau est ajouté à ta pioche.', { spellBonus: 3, startFardeau: 1 }),
  item('baton_molosse', 'Bâton du molosse', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts, et +4 contre une cible sous 50 % de PV.', { spellBonus: 2, lowHpBonus: 2 }),
  item('sceptre_cendrine', 'Sceptre de Cendrine', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts.', { spellBonus: 2 }),
  item('baton_basalte', 'Bâton de basalte', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts. Ton premier Sort de chaque combat inflige +10 dégâts.', { spellBonus: 2, firstAttackBonus: 10 }),
  item('masse_baron', 'Masse du Baron', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts et appliquent Brûlure 1.', { attackBonus: 2, attackBurn: 1 }),
  item('orbe_zhaal', 'Orbe de Zhaal', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts. Pioche 1 carte de plus au premier tour de chaque combat.', { spellBonus: 2, firstTurnDraw: 1 }),
  item('sceptre_brannoc', 'Sceptre de Brannoc', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts et te soignent de 1 PV.', { spellBonus: 2, healOnAttack: 1 }),
  item('orbe_kragg', 'Orbe de Krâgg', 'arme', 'rare', 'Tes Sorts qui coûtent 2 énergie ou plus infligent +6 dégâts.', { heavyAttackBonus: 6 }),
  item('masse_intendant', 'Masse de l\'intendant', 'arme', 'rare', 'Tes Attaques infligent +1 dégât, et tes cartes de blocage donnent +2 blocage.', { attackBonus: 1, blockBonus: 2 }),
  item('hallebarde_gardien', 'Hallebarde du gardien', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts. Quand tu tues un ennemi, gagne 1 énergie (1 fois par tour).', { attackBonus: 2, killEnergy: 1 }),
  item('baton_flammes', 'Bâton des flammes', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts et appliquent Brûlure 1.', { spellBonus: 2, attackBurn: 1 }),
  item('baton_profondeurs', 'Bâton des profondeurs', 'arme', 'epique', 'Tes Sorts infligent +4 dégâts. Tes Compétences coûtent 1 de plus.', { spellBonus: 4, skillCost: 1 }),
  item('baton_ecaille_rouge', 'Bâton d\'écaille rouge', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts.', { spellBonus: 2 }),
  item('baguette_fioles', 'Baguette à fioles', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts. Au début de chaque combat, une Fiole instable arrive dans ta main.', { spellBonus: 2, startFiole: 1 }),
  item('baton_os_dragon', 'Bâton d\'os de dragon', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts, et +3 contre les Morts-vivants.', { spellBonus: 2, undeadBonus: 3 }),
  item('sceptre_couvee', 'Sceptre de la couvée', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts, et +4 contre les Dragons.', { spellBonus: 2, dragonBonus: 4 }),
  item('sceptre_alchimiste', 'Sceptre du Dragon-Alchimiste', 'arme', 'rare', 'Tes Attaques et tes Sorts infligent +2 dégâts.', { attackBonus: 2, spellBonus: 2 }),
  item('sceptre_lignee', 'Sceptre de la lignée', 'arme', 'epique', 'Tes Sorts infligent +5 dégâts. −8 PV max.', { spellBonus: 5, maxHp: -8 }),
  item('glaive_prophete', 'Glaive du prophète', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts. Tes effets de zone infligent +2 dégâts.', { attackBonus: 2, aoeBonus: 2 }),
  item('orbe_sismique', 'Orbe sismique', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts. Ton premier Sort contre un ennemi qui vient de resurgir inflige double dégâts.', { spellBonus: 2, surfaceDouble: 1 }),
  item('baguette_tazz', 'Baguette de Tazz', 'arme', 'rare', 'Tes Sorts appliquent Toxine aux ennemis (2 dégâts pendant 2 tours).', { attackToxine: 2 }),
  item('orbe_visqueux', 'Orbe visqueux', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts et appliquent Ralenti 1 tour.', { spellBonus: 2, attackSlow: 1 }),
  item('sceptre_obsidienne', 'Sceptre d\'obsidienne', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts, et +5 contre une cible qui a du blocage.', { spellBonus: 2, vsBlockBonus: 5 }),
  item('kriss_nebet', 'Kriss de Nebet', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts. Au début de chaque combat, pioche 1 carte de plus.', { attackBonus: 2, firstTurnDraw: 1 }),
  item('baton_oubli', 'Bâton de l\'oubli', 'arme', 'epique', 'Tes Sorts infligent +8 dégâts. Au début de chaque combat, 2 cartes au hasard de ta pioche sont Épuisées.', { spellBonus: 8, startExhaust: 2 }),
  // --- La Nécropole céleste (décembre 2026, docs/actes/NECROPOLE.md) ---
  // Chapitre I : gardiens
  item('os_sentinelle', 'Os de la Sentinelle', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts. 6 blocage au début de chaque combat.', { attackBonus: 2, startBlock: 6 }),
  item('baton_sentinelle', 'Bâton de la Sentinelle', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts. 6 blocage au début de chaque combat.', { spellBonus: 2, startBlock: 6 }),
  item('bague_passage', 'Bague du passage', 'bague', 'rare', 'Les maléfices que tu subis durent 1 tour de moins.', { debuffReduce: 1 }),
  item('amulette_pont', 'Amulette du pont d\'os', 'amulette', 'rare', '+10 PV max. 4 blocage au début de chaque combat.', { maxHp: 10, startBlock: 4 }),
  item('cle_pont', 'Clé du pont', 'bijou', 'rare', 'Pioche 1 carte de plus au premier tour de chaque combat.', { firstTurnDraw: 1 }),
  item('lame_suaire', 'Lame de suaire', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts. Tuer un ennemi te soigne de 3 PV.', { attackBonus: 2, healOnKill: 3 }),
  item('baton_suaire', 'Bâton de suaire', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts. Tuer un ennemi te soigne de 3 PV.', { spellBonus: 2, healOnKill: 3 }),
  item('bague_jumelle', 'Bague jumelle', 'bague', 'rare', '+1 Puissance au début d\'un combat contre au moins 2 ennemis.', { multiPuissance: 1 }),
  item('suaire_lie', 'Suaire lié', 'amulette', 'rare', 'Récupère 4 PV après chaque combat gagné.', { healAfterCombat: 4 }),
  item('larme_jumeau', 'Larme du jumeau', 'bijou', 'rare', '1 Robustesse au début de chaque combat.', { startRobustesse: 1 }),
  item('faux_pleureuse', 'Faux de la Pleureuse', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts, et +4 contre une cible sous 50 % de PV.', { attackBonus: 2, lowHpBonus: 4 }),
  item('sceptre_pleureuse', 'Sceptre de la Pleureuse', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts, et +4 contre une cible sous 50 % de PV.', { spellBonus: 2, lowHpBonus: 4 }),
  item('bague_larmes', 'Bague des larmes', 'bague', 'rare', 'Au début de ton tour, dissipe un maléfice.', { purify: 1 }),
  item('amulette_pleureuse', 'Amulette de la Pleureuse', 'amulette', 'rare', 'Tuer un ennemi te soigne de 4 PV.', { healOnKill: 4 }),
  item('mouchoir_morwen', 'Mouchoir de Morwen', 'bijou', 'rare', 'Les cartes Sable, Cendres et Hallucination sont retirées de ta main au début de ton tour.', { statusPurge: 1 }),
  // Le Sonneur de glas
  item('chaine_sonneur', 'Chaîne du Sonneur', 'arme', 'rare', 'Tes Attaques infligent +3 dégâts. Les ennemis commencent le combat Démoralisés 1 tour.', { attackBonus: 3, startDemoralise: 1 }),
  item('baton_glas', 'Bâton du glas', 'arme', 'rare', 'Tes Sorts infligent +3 dégâts. Les ennemis commencent le combat Démoralisés 1 tour.', { spellBonus: 3, startDemoralise: 1 }),
  item('battant_cloche', 'Battant de cloche', 'bijou', 'rare', 'Au début de chaque combat, inflige 6 dégâts à tous les ennemis.', { startAoe: 6 }),
  item('anneau_glas', 'Anneau du glas', 'bague', 'rare', '+3 dégâts contre les Morts-vivants.', { undeadBonus: 3 }),
  item('amulette_glas', 'Amulette du glas', 'amulette', 'rare', '+12 PV max. Les maléfices que tu subis durent 1 tour de moins.', { maxHp: 12, debuffReduce: 1 }),
  item('glas_eternel', 'Glas éternel', 'arme', 'epique', 'Tes Attaques infligent +4 dégâts. Quand tu tues un ennemi, gagne 1 énergie (1 fois par tour).', { attackBonus: 4, killEnergy: 1 }),
  item('sceptre_glas', 'Sceptre du glas éternel', 'arme', 'epique', 'Tes Sorts infligent +4 dégâts. Quand tu tues un ennemi, gagne 1 énergie (1 fois par tour).', { spellBonus: 4, killEnergy: 1 }),
  item('cloche_felee', 'Cloche fêlée', 'bijou', 'epique', 'Chaque tour, une chance sur deux : 7 dégâts à l\'ennemi le plus en vie, ou 7 blocage.', { bellToll: 7 }),
  item('couronne_glas', 'Couronne du glas', 'amulette', 'epique', '+1 carte piochée par tour. +10 PV max.', { turnDraw: 1, maxHp: 10 }),
  item('bague_sonneur', 'Bague du Sonneur', 'bague', 'epique', '+1 Puissance au début de chaque combat. Les maléfices que tu subis durent 1 tour de moins.', { startPuissance: 1, debuffReduce: 1 }),
  // Chapitre II : gardiens
  item('crochet_gruthak', 'Crochet de Gruthak', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts. +8 PV max.', { attackBonus: 2, maxHp: 8 }),
  item('baton_gruthak', 'Bâton recousu', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts. +8 PV max.', { spellBonus: 2, maxHp: 8 }),
  item('coeur_recousu', 'Cœur recousu', 'bijou', 'rare', 'Récupère 6 PV après chaque combat gagné.', { healAfterCombat: 6 }),
  item('bague_coutures', 'Bague des coutures', 'bague', 'rare', '1 Robustesse au début de chaque combat.', { startRobustesse: 1 }),
  item('amulette_morceaux', 'Amulette des morceaux', 'amulette', 'rare', '+15 PV max.', { maxHp: 15 }),
  item('aiguille_matrone', 'Aiguille de la Matrone', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts. Les ennemis commencent le combat Démoralisés 1 tour.', { attackBonus: 2, startDemoralise: 1 }),
  item('sceptre_bandelettes', 'Sceptre des bandelettes', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts. Les ennemis commencent le combat Démoralisés 1 tour.', { spellBonus: 2, startDemoralise: 1 }),
  item('bandelettes_sacrees', 'Bandelettes sacrées', 'amulette', 'rare', '8 blocage au début de chaque combat.', { startBlock: 8 }),
  item('bague_embaumeur', 'Bague de l\'embaumeur', 'bague', 'rare', 'Immunisé à la Peste. +6 PV max.', { pesteImmune: 1, maxHp: 6 }),
  item('fiole_embaumement', 'Fiole d\'embaumement', 'bijou', 'rare', 'Récupère 4 PV après chaque combat gagné.', { healAfterCombat: 4 }),
  item('pelle_charnier', 'Pelle du charnier', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts, et +2 contre les Morts-vivants.', { attackBonus: 2, undeadBonus: 2 }),
  item('baton_charnier', 'Bâton du charnier', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts, et +2 contre les Morts-vivants.', { spellBonus: 2, undeadBonus: 2 }),
  item('bague_charnier', 'Bague du charnier', 'bague', 'rare', 'Tuer un ennemi te soigne de 3 PV.', { healOnKill: 3 }),
  item('amulette_os', 'Amulette d\'os', 'amulette', 'rare', 'Au début de chaque combat, 3 blocage par ennemi.', { startBlockPerEnemy: 3 }),
  item('dent_rat', 'Dent de rat de crypte', 'bijou', 'rare', 'Pioche 1 carte de plus au premier tour de chaque combat.', { firstTurnDraw: 1 }),
  // Le Recouseur
  item('scalpel_recouseur', 'Scalpel du Recouseur', 'arme', 'rare', 'Tes Attaques infligent +3 dégâts. Tuer un ennemi te soigne de 2 PV.', { attackBonus: 3, healOnKill: 2 }),
  item('sceptre_recouseur', 'Sceptre du Recouseur', 'arme', 'rare', 'Tes Sorts infligent +3 dégâts. Tuer un ennemi te soigne de 2 PV.', { spellBonus: 3, healOnKill: 2 }),
  item('fil_argent', 'Fil d\'argent', 'bague', 'rare', '1 Robustesse au début de chaque combat. +6 PV max.', { startRobustesse: 1, maxHp: 6 }),
  item('tablier_recouseur', 'Tablier du Recouseur', 'amulette', 'rare', '+15 PV max. Récupère 3 PV après chaque combat gagné.', { maxHp: 15, healAfterCombat: 3 }),
  item('cuve_vivante', 'Cuve vivante', 'bijou', 'rare', '10 blocage au début de chaque combat.', { startBlock: 10 }),
  item('six_bras', 'Les Six Bras', 'arme', 'epique', 'Tes Attaques infligent +3 dégâts. +1 énergie au premier tour de chaque combat.', { attackBonus: 3, firstTurnEnergy: 1 }),
  item('baton_six_bras', 'Bâton aux six bras', 'arme', 'epique', 'Tes Sorts infligent +3 dégâts. +1 énergie au premier tour de chaque combat.', { spellBonus: 3, firstTurnEnergy: 1 }),
  item('coeur_abomination', 'Cœur d\'Abomination', 'bijou', 'epique', '+25 PV max. Récupère 5 PV après chaque combat gagné.', { maxHp: 25, healAfterCombat: 5 }),
  item('aiguille_maitresse', 'Aiguille maîtresse', 'bague', 'epique', '+2 Puissance au début de chaque combat.', { startPuissance: 2 }),
  item('masque_chirurgien', 'Masque du chirurgien', 'amulette', 'epique', '+1 carte piochée par tour. Les maléfices que tu subis durent 1 tour de moins.', { turnDraw: 1, debuffReduce: 1 }),
  // Chapitre III : gardiens
  item('hallebarde_trone', 'Hallebarde du trône', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts. 6 blocage au début de chaque combat.', { attackBonus: 2, startBlock: 6 }),
  item('sceptre_trone', 'Sceptre du trône', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts. 6 blocage au début de chaque combat.', { spellBonus: 2, startBlock: 6 }),
  item('bague_garde', 'Bague de la garde', 'bague', 'rare', 'Tes cartes de blocage donnent +2 blocage.', { blockBonus: 2 }),
  item('amulette_trone', 'Amulette du trône', 'amulette', 'rare', '+1 Puissance au début d\'un combat contre au moins 2 ennemis. +6 PV max.', { multiPuissance: 1, maxHp: 6 }),
  item('insigne_garde', 'Insigne de la garde', 'bijou', 'rare', '2 Robustesse au début de chaque combat.', { startRobustesse: 2 }),
  item('lame_vaelith', 'Lame de Vaelith', 'arme', 'rare', 'Tes Attaques infligent +3 dégâts. Tu es protégé du Givremort.', { attackBonus: 3, frostImmune: 1 }),
  item('baton_vaelith', 'Bâton de Vaelith', 'arme', 'rare', 'Tes Sorts infligent +3 dégâts. Tu es protégé du Givremort.', { spellBonus: 3, frostImmune: 1 }),
  item('bague_captive', 'Bague de la captive', 'bague', 'rare', 'Les maléfices durent 1 tour de moins. Pioche 1 carte de plus au premier tour.', { debuffReduce: 1, firstTurnDraw: 1 }),
  item('amulette_vaelith', 'Amulette de Vaelith', 'amulette', 'rare', '+12 PV max. Tuer un ennemi te soigne de 2 PV.', { maxHp: 12, healOnKill: 2 }),
  item('chaine_brisee', 'Chaîne brisée', 'bijou', 'rare', '+1 énergie au premier tour de chaque combat.', { firstTurnEnergy: 1 }),
  item('lance_oeil', 'Lance de l\'Œil', 'arme', 'rare', 'Tes Attaques infligent +2 dégâts. Pioche 1 carte de plus au premier tour de chaque combat.', { attackBonus: 2, firstTurnDraw: 1 }),
  item('orbe_necropole', 'Orbe de la Nécropole', 'arme', 'rare', 'Tes Sorts infligent +2 dégâts. Pioche 1 carte de plus au premier tour de chaque combat.', { spellBonus: 2, firstTurnDraw: 1 }),
  item('bague_oeil', 'Bague de l\'Œil', 'bague', 'rare', 'Tu vois les deux prochaines intentions des ennemis.', { seeTwoIntents: 1 }),
  item('amulette_vigie', 'Amulette de la vigie', 'amulette', 'rare', '8 blocage au début de chaque combat. +5 PV max.', { startBlock: 8, maxHp: 5 }),
  item('pupille_morte', 'Pupille morte', 'bijou', 'rare', 'Récupère 4 PV après chaque combat gagné.', { healAfterCombat: 4 }),
  // L'Archiliche Sarvok
  item('lame_liche', 'Lame de la liche', 'arme', 'rare', 'Tes Attaques infligent +3 dégâts, et +2 contre les Morts-vivants.', { attackBonus: 3, undeadBonus: 2 }),
  item('baton_liche', 'Bâton de la liche', 'arme', 'rare', 'Tes Sorts infligent +3 dégâts, et +2 contre les Morts-vivants.', { spellBonus: 3, undeadBonus: 2 }),
  item('phylactere_sarvok', 'Phylactère de Sarvok', 'bijou', 'rare', 'La première fois de chaque combat que tu tomberais à 0 PV, tu restes à 1 PV. +10 PV max.', { cheatDeath: 1, maxHp: 10 }),
  item('couronne_glace', 'Couronne de glace', 'amulette', 'rare', 'Tu es protégé du Givremort. +15 PV max.', { frostImmune: 1, maxHp: 15 }),
  item('anneau_maitre_morts', 'Anneau du maître des morts', 'bague', 'rare', '+4 dégâts contre les Morts-vivants. Tuer un ennemi te soigne de 3 PV.', { undeadBonus: 4, healOnKill: 3 }),
  item('givre_eternel', 'Givre éternel', 'arme', 'epique', 'Tes Attaques infligent +4 dégâts. Les ennemis commencent le combat Démoralisés 2 tours.', { attackBonus: 4, startDemoralise: 2 }),
  item('sceptre_givre', 'Sceptre du givre éternel', 'arme', 'epique', 'Tes Sorts infligent +4 dégâts. Les ennemis commencent le combat Démoralisés 2 tours.', { spellBonus: 4, startDemoralise: 2 }),
  item('coeur_liche', 'Cœur de la liche', 'bijou', 'epique', '2 Puissance et 2 Robustesse au début de chaque combat.', { startPuissance: 2, startRobustesse: 2 }),
  item('couronne_archiliche', 'Couronne de l\'Archiliche', 'amulette', 'epique', '+1 carte piochée par tour. +10 PV max. Tu es protégé du Givremort.', { turnDraw: 1, maxHp: 10, frostImmune: 1 }),
  item('anneau_domination', 'Anneau de domination', 'bague', 'epique', '+1 Puissance au début de chaque combat. Quand tu tues un ennemi, gagne 1 énergie (1 fois par tour).', { startPuissance: 1, killEnergy: 1 }),
].map((d) => [d.id, d])));

/** La table de butin de chaque seigneurs, et son butin épique (un au choix parmi 3). */
/** Les familles d'armes : la mêlée (bonus aux Attaques) et l'incantation (bonus aux Sorts). */
export type WeaponFamily = 'melee' | 'incant';
export const FAMILY_LABEL: Record<WeaponFamily, string> = { melee: 'Arme de mêlée', incant: 'Arme d\'incantation' };

/** Les familles d'armes de chaque classe (classes à venir comprises). Une nouvelle classe → une ligne ici (vérifié par les tests). */
export const WEAPON_FAMILIES: Record<string, WeaponFamily[]> = {
  guerrier: ['melee'], voleur: ['melee'], chasseur: ['melee'],
  mage: ['incant'], pretre: ['incant'], demoniste: ['incant'],
  paladin: ['melee', 'incant'], chaman: ['melee', 'incant'], druide: ['melee', 'incant'],
};

/** Les armes jumelles : [mêlée, incantation], au même effet. */
export const WEAPON_TWINS: [string, string][] = [
  ['epee_longue', 'baguette_apprenti'], ['hache_de_guerre', 'baton_braises'],
  ['lame_maudite', 'baton_maudit'], ['hache_molosse', 'baton_molosse'], ['fleau_cendrine', 'sceptre_cendrine'],
  ['masse_basalte', 'baton_basalte'], ['masse_baron', 'sceptre_baron'], ['dague_arcanique', 'orbe_zhaal'],
  ['marteau_brannoc', 'sceptre_brannoc'], ['poing_kragg', 'orbe_kragg'], ['masse_intendant', 'baton_intendant'],
  ['hallebarde_gardien', 'sceptre_gardien'], ['masse_flammes', 'baton_flammes'], ['marteau_profondeurs', 'baton_profondeurs'],
  ['griffe_rouge', 'baton_ecaille_rouge'], ['cle_grizzik', 'baguette_fioles'], ['os_dragon', 'baton_os_dragon'],
  ['lance_couvee', 'sceptre_couvee'], ['lame_alchimiste', 'sceptre_alchimiste'], ['lame_lignee', 'sceptre_lignee'],
  ['glaive_prophete', 'baton_prophete'], ['lame_asheth', 'sceptre_neshet'], ['dent_gharul', 'orbe_sismique'],
  ['dard_tazz', 'baguette_tazz'], ['masse_visqueuse', 'orbe_visqueux'], ['poing_obsidienne', 'sceptre_obsidienne'],
  ['kriss_nebet', 'baton_visions'], ['lame_oubli', 'baton_oubli'],
  // La Nécropole céleste
  ['os_sentinelle', 'baton_sentinelle'], ['lame_suaire', 'baton_suaire'], ['faux_pleureuse', 'sceptre_pleureuse'],
  ['chaine_sonneur', 'baton_glas'], ['glas_eternel', 'sceptre_glas'],
  ['crochet_gruthak', 'baton_gruthak'], ['aiguille_matrone', 'sceptre_bandelettes'], ['pelle_charnier', 'baton_charnier'],
  ['scalpel_recouseur', 'sceptre_recouseur'], ['six_bras', 'baton_six_bras'],
  ['hallebarde_trone', 'sceptre_trone'], ['lame_vaelith', 'baton_vaelith'], ['lance_oeil', 'orbe_necropole'],
  ['lame_liche', 'baton_liche'], ['givre_eternel', 'sceptre_givre'],
];
for (const [m, i] of WEAPON_TWINS) {
  Object.assign(ITEMS[m], { family: 'melee', twin: i });
  Object.assign(ITEMS[i], { family: 'incant', twin: m });
}

/** La classe peut-elle manier cette arme ? (les trophées et les objets hors arme : oui) */
export function canWield(id: string, classId = 'guerrier'): boolean {
  const fam = ITEMS[id]?.family;
  return !fam || (WEAPON_FAMILIES[classId] ?? ['melee', 'incant']).includes(fam);
}

/** L'objet qui tombe vraiment pour cette classe : une arme d'une famille qu'elle ne manie pas devient sa jumelle.
 * Une classe qui manie les deux familles reçoit l'une ou l'autre au hasard (si `rnd` est donné). */
export function itemFor(id: string, classId = 'guerrier', rnd?: () => number): string {
  const it = ITEMS[id];
  if (!it?.twin) return id;
  if (!canWield(id, classId)) return it.twin;
  if (rnd && canWield(it.twin, classId) && rnd() < 0.5) return it.twin;
  return id;
}

/** Une liste d'objets avec, après chaque arme, sa jumelle (sans doublon). */
export function withTwins(ids: string[]): string[] {
  return [...new Set(ids.flatMap((id) => (ITEMS[id]?.twin ? [id, ITEMS[id].twin!] : [id])))];
}

export const BOSS_LOOT: Record<number, { table: string[]; epics: string[] }> = {
  1: {
    table: ['coeur_vulkhar', 'masse_flammes', 'collier_souverain', 'anneau_lave'],
    epics: ['coeur_magma', 'flamme_captive', 'sceau_souverain', 'oeil_brasier', 'marteau_profondeurs', 'couronne_cendres', 'braise_souverain', 'cendre_phenix'],
  },
  2: {
    table: ['sceau_aire', 'lame_alchimiste', 'elixir_chromatique', 'bague_lignee'],
    epics: ['sang_dragon', 'fiole_demesure', 'coeur_ossyrax', 'lame_lignee', 'couronne_alchimiste', 'ecaille_prismagor', 'croc_chromatique'],
  },
  3: {
    table: ['oeil_yzhar', 'tentacule_petrifie', 'amulette_reveur', 'bague_dieu_dormant'],
    epics: ['coeur_yzhar', 'carapace_divine', 'lame_oubli', 'couronne_irem', 'tentacule_greffe'],
  },
  // La Nécropole céleste : le Sonneur de glas, le Recouseur, l'Archiliche Sarvok.
  11: {
    table: ['chaine_sonneur', 'battant_cloche', 'anneau_glas', 'amulette_glas'],
    epics: ['glas_eternel', 'cloche_felee', 'couronne_glas', 'bague_sonneur'],
  },
  12: {
    table: ['scalpel_recouseur', 'fil_argent', 'tablier_recouseur', 'cuve_vivante'],
    epics: ['six_bras', 'coeur_abomination', 'aiguille_maitresse', 'masque_chirurgien'],
  },
  13: {
    table: ['lame_liche', 'phylactere_sarvok', 'couronne_glace', 'anneau_maitre_morts'],
    epics: ['givre_eternel', 'coeur_liche', 'couronne_archiliche', 'anneau_domination'],
  },
};

/** Les objets que l'on trouve dans les coffres et chez le vendeur. */
export const COMMON_POOL: string[] = [
  'epee_longue', 'hache_de_guerre', 'amulette_vigueur', 'amulette_rempart', 'amulette_sang', 'anneau_force',
  'anneau_soldat', 'bague_vivacite', 'pierre_braise', 'charme_epines', 'talisman_rage',
  'baguette_apprenti', 'baton_braises', 'pierre_arcanique',
];

/** Les effets qui ne servent qu'à certaines classes (les Attaques et la rage au Guerrier, les Sorts au Mage et au Démoniste…). */
const KEY_CLASSES: Partial<Record<keyof ItemEffects, string[]>> = {};
for (const k of ['startRage', 'rageOnHpLoss', 'executeAlways', 'maxRage', 'turnRage'] as const) KEY_CLASSES[k] = ['guerrier'];
// Les bonus aux Attaques servent au Guerrier, au Voleur et au Paladin.
// Les effets secondaires des armes (sous 50 %, premier coup, Brûlure, Dragons…) valent pour les Attaques et les Sorts : seuls ces bonus-ci restent propres aux Attaques.
for (const k of ['attackBonus', 'bleedFirstAttack', 'bleedBonus', 'pierceBonus'] as const) KEY_CLASSES[k] = ['guerrier', 'voleur', 'paladin', 'chasseur', 'chaman', 'druide'];
for (const k of ['purifyFree', 'judgeHeal', 'spendRefund', 'judgeBlock', 'spendRobustesse', 'spendBlock', 'retributionCost', 'startHoly', 'judgeDmg', 'finEre', 'holyBonus', 'vengeanceDivine', 'aurore'] as const) KEY_CLASSES[k] = ['paladin'];
for (const k of ['sinisterBonus', 'poisonBonus', 'finisherBonus', 'kidneyDelay', 'ruthless', 'startCombo', 'weaponMaster', 'openerBonus', 'openerCombo', 'evadeBonus', 'longStealth', 'stormblade'] as const) KEY_CLASSES[k] = ['voleur'];
for (const k of ['startCharges', 'burnBonus', 'firstSpellFree', 'chargeBonus'] as const) KEY_CLASSES[k] = ['mage'];
KEY_CLASSES.spellBonus = ['mage', 'demoniste', 'pretre', 'paladin', 'chaman', 'druide'];
KEY_CLASSES.firstSpellTwice = KEY_CLASSES.spellBonus;
KEY_CLASSES.dispelDraw = ['pretre', 'paladin'];
for (const k of ['criBlock'] as const) KEY_CLASSES[k] = ['guerrier'];
for (const k of ['keepCard'] as const) KEY_CLASSES[k] = ['mage'];
for (const k of ['tormentor', 'demonHunt'] as const) KEY_CLASSES[k] = ['demoniste'];
for (const k of ['lethalDose', 'quietVeil'] as const) KEY_CLASSES[k] = ['voleur'];
for (const k of ['guardLight'] as const) KEY_CLASSES[k] = ['paladin'];
for (const k of ['biteHeal', 'keenEye'] as const) KEY_CLASSES[k] = ['chasseur'];
for (const k of ['starNight', 'wildHide', 'sapTurns'] as const) KEY_CLASSES[k] = ['druide'];
for (const k of ['fireTotemHit', 'imbueBlock', 'waterTotemHeal'] as const) KEY_CLASSES[k] = ['chaman'];
KEY_CLASSES.kickCd = ['voleur'];
KEY_CLASSES.kickBonus = ['voleur'];
KEY_CLASSES.hammerStun = ['paladin'];
KEY_CLASSES.feignBlock = ['chasseur'];
KEY_CLASSES.hammerCd = ['paladin'];
KEY_CLASSES.feignCd = ['chasseur'];
for (const k of ['aegisThorns', 'martyrDraw', 'armedFaith', 'flayCheap', 'guardianCheap', 'aegisBonus', 'maxAegis', 'martyr', 'startAegis', 'smiteBonus', 'firstHealHit', 'tickHeal', 'overflowHeal', 'expiationAegis', 'equinoxe'] as const) KEY_CLASSES[k] = ['pretre'];
KEY_CLASSES.healBonus = ['pretre', 'paladin', 'druide', 'chaman'];
for (const k of ['lightningBonus', 'chainExtra', 'fireTotemBonus', 'flameShockBonus', 'startWindTotem', 'imbueBonus', 'earthTotemBonus', 'windfuryBonus', 'doubleImbue', 'waterTotemBonus', 'purity', 'ankhBetter', 'marteauAncetres'] as const) KEY_CLASSES[k] = ['chaman'];
KEY_CLASSES.allyBonus = ['demoniste', 'chasseur', 'chaman']; // familier, compagnon, totems
KEY_CLASSES.freePact = ['demoniste'];
for (const k of ['compBonus', 'compBleed', 'compOpening', 'packFree', 'shotBonus', 'markBonus', 'fatalBonus', 'hunterFirstFree', 'trapBonus', 'disengageBonus', 'startTrap', 'trapEnergy', 'cordeAnciens'] as const) KEY_CLASSES[k] = ['chasseur'];
KEY_CLASSES.dotDuration = ['demoniste', 'pretre', 'druide'];
for (const k of ['basculeBonus', 'eclipseAfter', 'eclipseBlock', 'rebirth', 'moonfireBonus', 'starfireDiscount', 'feralBonus', 'bearEnterRage', 'rageBlock', 'catEnterCombo', 'freeShift', 'freeShiftAll', 'renewBonus', 'harmony'] as const) KEY_CLASSES[k] = ['druide'];
KEY_CLASSES.dotBonus = ['demoniste'];
KEY_CLASSES.dotShard = ['demoniste'];

/** Les effets d'un objet qui ne servent pas à cette classe. */
export function uselessFx(id: string, classId = 'guerrier'): (keyof ItemEffects)[] {
  const keys = Object.keys(ITEMS[id]?.fx ?? {}) as (keyof ItemEffects)[];
  return keys.filter((k) => KEY_CLASSES[k] && !KEY_CLASSES[k]!.includes(classId));
}

/** L'objet ne sert à rien à cette classe. */
export function uselessFor(id: string, classId = 'guerrier'): boolean {
  if (!canWield(id, classId)) return true;
  const keys = Object.keys(ITEMS[id]?.fx ?? {});
  return keys.length > 0 && uselessFx(id, classId).length === keys.length;
}

/** Les tables de butin des gardiens (clé : id de la table, donnée par la rencontre). */
export const LOOT_TABLES: Record<string, string[]> = {
  morvax: ['bague_impie', 'grimoire_morvax', 'lame_maudite', 'amulette_purification'],
  croc: ['collier_crocs', 'croc_de_lave', 'hache_molosse', 'anneau_chasseur'],
  cendrine: ['amulette_cendres', 'encensoir_ardent', 'bague_pretresse', 'fleau_cendrine'],
  gorlok: ['eclat_gorlok', 'masse_basalte', 'anneau_pierre', 'amulette_granit'],
  vossk: ['coeur_bombe', 'bague_mana_brulant', 'sceptre_baron', 'amulette_inferno'],
  zhaal: ['bague_tisseur', 'orbe_distorsion', 'dague_arcanique', 'amulette_clairvoyance'],
  brannoc: ['etendard_heraut', 'marteau_brannoc', 'bague_commandement', 'amulette_heraut'],
  kragg: ['poing_kragg', 'collier_mange_roche', 'pierre_magma', 'bague_molosses'],
  saldris: ['baton_intendant', 'miroir_intendant', 'trousseau_intendant', 'amulette_intendant'],
  // Acte 2
  skarn: ['sceptre_gardien', 'oeuf_petrifie', 'bague_dompteur', 'amulette_couvoirs'],
  ysolde: ['ecaille_ysolde', 'griffe_rouge', 'coeur_ardent', 'bague_delivrance'],
  draksis: ['fouet_contremaitre', 'medaille_endurance', 'bague_rage', 'sablier_brise'],
  trois_souffles: ['croc_trois_souffles', 'ecaille_ombre', 'amulette_cendre', 'bague_meute'],
  prismagor: ['coeur_chromatique', 'croc_prismagor', 'amulette_sang_pur', 'bague_cinq_tetes'],
  grizzik: ['cle_grizzik', 'ceinture_fioles', 'lunettes_alchimiste', 'bague_chance'],
  ossyrax: ['os_dragon', 'phylactere_brise', 'amulette_outre_tombe', 'bague_necromancien'],
  vashka: ['lance_couvee', 'coquille_vashka', 'bague_mere', 'dragonnet_compagnie'],
  vhaeryx: ['sceau_aire', 'lame_alchimiste', 'elixir_chromatique', 'bague_lignee'],
  // Acte 3
  mehkar: ['baton_prophete', 'oeil_prophete', 'bague_reflets', 'amulette_lucidite'],
  rois_jumeaux: ['lame_asheth', 'sceptre_neshet', 'bague_lien_royal', 'couronne_jumelle'],
  gharul: ['dent_gharul', 'peau_ver', 'bague_sable_mouvant', 'tambour_sismique'],
  triade: ['dard_tazz', 'carapace_kesh', 'bague_vorra', 'sceau_ruche'],
  limon: ['fiole_limon', 'masse_visqueuse', 'amulette_gelatineuse', 'bague_primordiale'],
  sartaq: ['poing_obsidienne', 'coeur_colosse', 'eclat_supremacie', 'bague_obsidienne'],
  nebet: ['bandeau_oracle', 'baton_visions', 'bague_esprit_clair', 'larme_reveur'],
  // La Nécropole céleste
  sentinelle_pont: ['os_sentinelle', 'bague_passage', 'amulette_pont', 'cle_pont'],
  jumeaux_suaire: ['lame_suaire', 'bague_jumelle', 'suaire_lie', 'larme_jumeau'],
  morwen: ['faux_pleureuse', 'bague_larmes', 'amulette_pleureuse', 'mouchoir_morwen'],
  gruthak: ['crochet_gruthak', 'coeur_recousu', 'bague_coutures', 'amulette_morceaux'],
  matrone: ['aiguille_matrone', 'bandelettes_sacrees', 'bague_embaumeur', 'fiole_embaumement'],
  charnier: ['pelle_charnier', 'bague_charnier', 'amulette_os', 'dent_rat'],
  garde_trone: ['hallebarde_trone', 'bague_garde', 'amulette_trone', 'insigne_garde'],
  vaelith: ['lame_vaelith', 'bague_captive', 'amulette_vaelith', 'chaine_brisee'],
  oeil_necropole: ['lance_oeil', 'bague_oeil', 'amulette_vigie', 'pupille_morte'],
};

export type Equipment = Record<SlotKey, string | null>;

/** Prix de la réparation d'un objet brisé chez le vendeur gobelin. */
export const REPAIR_PRICE: Record<ItemRarity, number> = { commun: 50, rare: 75, epique: 100, legendaire: 150 };

export function emptyEquipment(): Equipment {
  return { arme: null, amulette: null, bague1: null, bague2: null, bijou1: null, bijou2: null };
}

/** Additionne les effets de tout l'équipement porté (sauf les objets brisés). */
export function gearEffects(equipment: Equipment, broken: SlotKey[] = []): ItemEffects {
  const total: ItemEffects = {};
  for (const key of SLOT_KEYS) {
    const id = equipment[key];
    if (!id || broken.includes(key)) continue;
    for (const [k, v] of Object.entries(ITEMS[id].fx) as [keyof ItemEffects, number][]) {
      total[k] = (total[k] ?? 0) + v;
    }
  }
  return total;
}

/** Les emplacements où un objet peut aller. */
export function slotsFor(itemId: string): SlotKey[] {
  const slot = ITEMS[itemId].slot;
  return SLOT_KEYS.filter((k) => slotOf(k) === slot);
}
