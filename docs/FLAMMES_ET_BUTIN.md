# Flammes et butin — fiche de conception

> Version 0.2 · 20 décembre 2026 · maquettes validées (A, C, E, A, A), **code en cours**, puis la mesure au bot.
> Remplace deux systèmes jugés inutiles : les **tables de butin** des gardiens et les **relèves** (les 3 vies avec facture de réparation).

---

## 1. Pourquoi

**Les tables de butin** : chaque gardien a 4 objets et un sort ; un seul tombe, au hasard. Le bouton « Tables de butin » de la carte ne sert qu'à regarder : il ne change aucune décision.

**Les relèves** (export playtest du 30 novembre puis du 10 décembre) :
- 165 runs sur 201 sans relève ; 61 des 77 défaites en difficulté 0 sans relève (abandon à l'écran de chute) ;
- au 10 décembre : 14 runs sur 78 avec une chute, jamais plus de 2 chutes ;
- le débutant sait qu'il va reperdre le même combat (rejoué depuis le début), en payant en plus (facture ou objet brisé) ;
- le bon joueur ne tombe jamais : la relève ne lui sert à rien.

**But** : chaque ressource a un rôle clair, utile au débutant **et** au bon joueur. **L'or relance, la Flamme relève ou ravive.**

---

## 2. Le butin : la relance remplace les tables

### 2.1 Ce qui disparaît
- `LOOT_TABLES` (objets propres à chaque gardien), le bouton « Tables de butin » de la carte et sa fenêtre (`itemGridOverlay`), les objets « cachés tant que jamais obtenus ».
- À vérifier au moment du code : archives, hauts faits ou carnet qui citeraient ces tables ; les objets des tables restent dans le butin général (rien n'est supprimé du jeu, ils tombent ailleurs).

### 2.2 Ce que donne un gardien
- **Un objet rare** tiré dans tout le butin, jamais un objet inutile à ta classe (filtre actuel de `rollTable` / `uselessFx`), jamais un objet déjà porté (`notWorn`). Les armes suivent la famille de ta classe (`WEAPON_FAMILIES`, armes jumelles).
- **Le sort de ta classe** comme aujourd'hui (la 5ᵉ entrée de la table).
- L'or, la carte (peu commune au moins) et la potion éventuelle : inchangés.

### 2.3 La relance
Un bouton **« ↻ Relancer · X or »** sur chaque écran de récompense :

| Écran | Ce qui est relancé | Prix |
|---|---|---|
| Cartes après un combat | les 3 cartes (même rareté minimale) | prix courant |
| Objet d'un gardien, d'un coffre, d'un événement | l'objet (même rareté) | prix courant |
| Les **2 épiques** après un seigneur | les 2 épiques | **double** du prix courant |

- **Une seule relance par écran.** Après la relance, le bouton disparaît.
- **Le prix monte à chaque relance de l'expédition** (pas par chapitre) : piste **20, 35, 55, 80, 110 or…** (+15, +20, +25, +30…). Le prochain prix est écrit sur le bouton.
- **Pas de relance** : potions, sorts de barre, légendaire, vendeur (il a déjà ses prix).
- Un écran qui mêle cartes et objet (gardien) : **une relance par élément** (une pour les cartes, une pour l'objet), chacune au prix courant et chacune fait monter le prix (maquette C).
- Le tirage de la relance utilise le hasard de la run (`run.rng`) : recharger la page ne relance pas gratuitement.
- Difficulté 7 (or −25 %, vendeur +20 %) : la relance suit le prix du vendeur (+20 %, `shopMult`).

### 2.4 Les seigneurs : 2 épiques au choix
- Après un seigneur : **2 épiques au choix** (3 avant), qu'on peut relancer (prix double).
- **Au plus un objet d'énergie** (« +1 énergie par tour ») parmi les 2 : l'autre est toujours un épique d'une autre sorte.
- **Pas deux bijoux d'énergie** : on peut porter un bijou d'énergie **et** une amulette d'énergie (+2 énergie au plus), jamais deux bijoux d'énergie. Le seigneur ne propose pas un 2ᵉ bijou d'énergie à qui en porte déjà un ; un 2ᵉ bijou d'énergie trouvé ailleurs ne peut pas s'équiper à côté du premier (« Tu portes déjà un bijou d'énergie »), il peut le remplacer.

**Les données** (exports du 10 et du 20 décembre, 60 écrans d'épiques de seigneur) : Flamme captive prise 76 % du temps quand elle est proposée, Cœur d'Yzhar 83 %, Sceau du Souverain 45 % (le seul épique sans énergie qui tient) ; Œil du brasier 5 %, Cœur de magma 5 %, Couronne d'Irem 0 %. 39 runs sur 42 au 20 décembre sans aucune chute. Le problème n'est pas l'énergie mais la Flamme captive (malus trop léger) : avec les Blessures, « plus de repos » devient un vrai prix (on ne les efface plus). Elle n'est pas touchée, on la surveille.

### 2.5 Les épiques revus
| Objet | Avant | Après |
|---|---|---|
| Œil du brasier (bijou, Vulkhar) | 2 intentions, 1 Zone de feu en main à chaque combat | **Brûlure 1 à tous les ennemis au début de chacun de tes tours.** 2 intentions. |
| Écaille de Prismagor (bijou, Vhaeryx) | maléfices magiques sans effet, +10 % de dégâts subis | maléfices magiques sans effet, **2 Robustesse au début de chaque combat** |
| Carapace divine (amulette, Yzhar) | −25 % de dégâts subis, −15 % de dégâts | **−20 % de dégâts subis**, sans malus |
| Cœur de magma (bijou, Vulkhar) | +1 énergie, 3 dégâts par tour | +1 énergie, **2** dégâts par tour |
| Couronne d'Irem (amulette, Yzhar) | +1 énergie, ton premier tour est sauté | **+1 énergie à chaque tour sauf le premier** |
| **Tentacule greffé** (bijou, Yzhar, nouveau) | — | à la fin de chacun de tes tours, **4 dégâts +1 par carte jouée ce tour-ci** à l'ennemi le plus faible |

Écarté : tout ce qui fait baisser le coût des cartes (de l'énergie déguisée). À revoir plus tard : le Marteau des profondeurs (pris 12 %).
Mesure : chaque objet donné au départ du chapitre II (Guerrier, Mage, Prêtre, difficulté 5, 100 runs), comparé à la Flamme captive : 5 points d'écart au plus.

### 2.6 D'autres nouveaux objets (proposés, pas encore codés)
- **Braise du Souverain** (bijou épique, Vulkhar) : « Au début de chaque combat, +1 Puissance et +1 Robustesse par Flamme que tu as. » Récompense ceux qui gardent leurs Flammes.
- **Croc chromatique** (amulette épique, Vhaeryx) : « Tes Attaques et tes Sorts infligent +40 % de dégâts aux gardiens et aux seigneurs. »
- **Cendre de phénix** (amulette épique, Vulkhar) : « Quand une Flamme te relève, tu reviens à 75 % de tes PV et tu ne gardes pas de Blessure. » 

---

## 3. Les Flammes remplacent les relèves

### 3.1 Combien
- **2 Flammes au départ.** **1 seule dès la difficulté 5** (la contrainte « une relève de moins » devient « une Flamme de moins »).
- **+1 Flamme après chaque seigneur vaincu** (Vulkhar, Vhaeryx, et ceux de la Nécropole), **3 au plus**.
- Affichées dans la barre du haut : **« 🔥🔥 Flammes »** à la place de « Relèves ».

### 3.2 Tomber : le second souffle
Quand tes PV tombent à 0 et que **rien d'autre ne te sauve** (Ange gardien, Pierre d'âme, Réincarnation du Chaman, Renaissance, Phylactère passent **avant**) :
1. **une Flamme brûle** ;
2. **le tour des ennemis s'arrête net** (les actions qui restaient sont perdues) : on ne peut pas brûler deux Flammes dans le même tour ennemi ;
3. tu te relèves **dans le même combat**, à **50 % de tes PV max** (après la Blessure, voir plus bas) ;
4. **tu commences un tour neuf** : main défaussée puis main neuve, énergie pleine (même si tu es tombé pendant ton propre tour : pas de tour ennemi en plus) ;
5. **les ennemis gardent leurs blessures** et **tes effets restent posés** (Brûlure, DoT, Pièges, Marque…) ; le compte à rebours du déchaînement continue ;
6. **tous les ennemis du combat gagnent 1 Puissance** (« Ils t'ont vu tomber »), cumulable à chaque relève dans le même combat ;
7. tu gardes une **Blessure** : **−10 % de PV max** jusqu'à ton prochain **repos** au feu de camp, cumulable (deux relèves sans repos : −20 %).

- **Plus de Flamme** : l'expédition est finie (écran de fin, comme aujourd'hui).
- **Retirés** : la facture de réparation (`REPAIR_BILLS`), l'objet brisé (`breakItem`, `broken`, réparation chez le vendeur), l'écran « Tu es tombé ! » avec « Abandonner » (l'abandon reste possible dans le Menu).
- Les potions bues restent bues, le paquet n'est pas remis à l'entrée du combat (on ne rejoue plus le combat).

### 3.3 Raviver le feu
- Au feu de camp, **une Flamme donne une action de plus** : se reposer **et** améliorer, deux améliorations, forger **et** se reposer…
- **Une seule fois par feu de camp.**
- **Confirmation** si c'est ta dernière Flamme : « C'est ta dernière Flamme : si tu tombes, l'expédition est finie. »
- Le repos efface toutes les Blessures (en plus du soin).

### 3.4 Les Flammes gardées
- À la fin de l'expédition (victoire ou retour à la guilde), **chaque Flamme encore là donne +5 % de score** (15 % au plus), donc d'expérience.

### 3.5 Pourquoi ça doit marcher
- **Le débutant** : chaque chute le rapproche de la victoire (les blessures du seigneur restent) ; il passe Vulkhar au lieu d'abandonner.
- **Le bon joueur** : il brûle ses Flammes au feu de camp pour devenir plus fort, ou les garde pour le score.
- **Chaque chute a un prix** : ennemis plus forts dans le combat, Blessure jusqu'au repos ; mais pas d'effet boule de neige sur toute la run.
- **L'or** gagne un usage (la relance) à côté du vendeur (2,5 achats par run à 85 or en moyenne au 10 décembre).

### 3.6 Leviers si le bot trouve le jeu trop facile
Dans l'ordre : se relever à **40 %** au lieu de 50 % ; **2 Puissance** par relève ; Blessure à −15 %. On ne monte pas les ennemis de tout le jeu (64 runs sur 78 sans chute : ce serait punir ceux qui ne tombent pas).

---

## 4. Interface (maquettes validées le 20 décembre 2026)

1. **Récompense après un combat (A)** : « ↻ Relancer · X or » à côté de « Passer », le prix suivant écrit dessous.
2. **Gardien (C)** : une relance pour l'objet (« ↻ Autre objet ») et une pour les cartes (« ↻ Autres cartes »).
3. **Épiques d'un seigneur (E)** : « ↻ Relancer les épiques · X or (double) » à côté de « Continuer », et « 🔥 Une Flamme se rallume ».
4. **La relève en combat (A, à chaque fois)** : une fenêtre qui arrête le jeu : PV, blessures du seigneur, +1 Puissance, Blessure, Flammes restantes, bouton « Se relever ».
5. **Le feu de camp (A)** : une tuile « 🔥 Raviver le feu » ; « Se reposer » annonce qu'il efface la Blessure ; après, « Encore 2 actions ».
6. **La barre du haut** : 🔥🔥 et une flamme éteinte, « Flammes 2/3 » à la place des relèves ; « Blessure −10 % » à côté des PV.
7. Défaut existant corrigé au passage : deux emplacements libres du même type donnaient deux boutons « Équiper (bijou libre) » identiques.

---

## 5. Ce que touche le code (pour plus tard)

- `run.ts` : `wipesLeft`/`maxWipes` → `flammes`, `retryAfterWipe` remplacé par la relève dans le combat ; `bossDefeated` +1 Flamme ; campfire : action en plus ; relance des récompenses (`rerollRewards`, prix dans la run : `rerolls`).
- `combat.ts`/`actions.ts` : la relève à la place de la défaite, après `deathSaves` ; arrêt du tour ennemi ; Puissance des ennemis ; Blessure (`run.wounds`).
- `items.ts` : `LOOT_TABLES` retiré, tirage d'un objet rare au gardien.
- `difficulty.ts` : `wipes` → Flammes (2, 1 dès la difficulté 5) ; `repairMult` repensé.
- `save.ts` : run en version 34 ; une run arrêtée sur l'ancien écran « wipe » est reprise avec l'ancienne règle une dernière fois (ou convertie en relève immédiate).
- `progression.ts` : +5 % par Flamme gardée.
- `ui.ts` : barre du haut, écran de récompense, feu de camp, plus d'écran « wipe » ; `keywords.ts` : Flamme, Blessure ; `tuto.ts` : bulle des relèves à réécrire.
- Journal et admin : chutes inchangées ; nouveaux champs : Flammes brûlées pour se relever, pour raviver, relances (nombre, or dépensé).
- Bot : relancer si la meilleure option est faible et qu'il a l'or ; raviver le feu quand il a 2 Flammes ou plus avant un seigneur.
- Tests : relève (tour ennemi arrêté, blessures gardées, Puissance, Blessure), Flammes par seigneur, plafond, relance (prix, une fois par écran), score.

## 6. Mesure prévue
Ancien et nouveau système côte à côte, mêmes graines, bot moyen et débutant, difficultés 0, 5 et 10, 4 et 7 points de talent : victoires, chutes par seigneur, or dépensé en relances. Cible : le débutant passe Vulkhar nettement plus souvent, les hauts niveaux ne s'effondrent pas.
