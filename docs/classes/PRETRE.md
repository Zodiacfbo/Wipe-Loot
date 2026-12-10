# Classe : le Prêtre (« Le Triangle de la grâce »)

> Wipe & Loot · Fiche de classe · **Version 1.0, mise en jeu sur la branche de session** (2 décembre 2026, pas encore publiée sur `dev`)
> Elle remplace la version « trois moteurs » (Foi, Égide, Insanité, ponts), gardée dans `PRETRE_V0_TROIS_MOTEURS.md`, et l'ancienne `PRETRE_V1_FOI.md`.
> Les chiffres sont **indicatifs** : le bot les réglera quand on le relancera.

---

## 0. Pourquoi une nouvelle refonte

La version « trois moteurs » donnait à **chaque arbre sa propre ressource** (Foi, Égide, Insanité). Les autres classes partagent une mécanique entre leurs trois arbres (le compagnon du Chasseur, le combo du Voleur, la rage du Guerrier…). Résultat au jeu (retours du 1er décembre 2026) : trois jauges, trois boucles qui se mélangent dans le même paquet, une Forme d'Ombre qui n'arrive jamais dans les premiers combats, de la Foi qui ne sert pas, et un joueur qui ne sait plus ce qu'il joue.

Les trois visions de départ étaient pourtant claires :

| Arbre | Vision |
|---|---|
| **Sacré** | axé **soin** |
| **Discipline** | axé **protection** |
| **Ombre** | axé **DoT, dégâts et vampirisme** |

## 1. Le principe : trois conversions, aucune jauge en plus

Le Prêtre n'a plus de Foi ni d'Insanité. Il lit **ses PV, son Égide et ses dégâts**, et chaque arbre rend bon marché une **conversion** entre ces trois choses :

| Arbre | Conversion | Équivalent WoW | Carte-signature (Pouvoir) |
|---|---|---|---|
| **Sacré** | **soin → dégâts** | le Sacré qui punit | **Sacrement** |
| **Discipline** | **dégâts → Égide** | Expiation | **Expiation** |
| **Ombre** | **dégâts → soin** | Étreinte vampirique, DoT | **Étreinte vampirique** |

- **Sacrement** (Pouvoir, commune, 1 énergie, 0 améliorée) : chaque soin que tu reçois inflige la moitié de son montant en dégâts (les trois quarts améliorée) à un ennemi au hasard.
- **Expiation** (Pouvoir, commune, 1 énergie) : chaque Sort qui inflige des dégâts te donne 2 Égide (3 améliorée).
- **Étreinte vampirique** (Pouvoir, peu commune, 1 énergie) : chaque Sort d'Ombre qui blesse te soigne de 2 PV (3 améliorée). Les DoT soignent aussi (Toucher vampirique, Peste mentale).
- Le paquet de départ contient la carte-signature de l'**arbre principal** (§3).
- **Chaque arbre a aussi un talent qui donne la conversion sans carte** : *Lumière vive* (Sacré), *Expiation appliquée* (Discipline), *Sang noir* (Ombre).

**Règle de chaîne :** une conversion se déclenche à partir d'une carte jouée, d'un tick de DoT ou d'un soin ; **le résultat d'une conversion ne relance jamais une conversion du même type**. Les dégâts du Sacrement, par exemple, ne comptent pas comme un Sort pour l'Expiation. Pas de boucle infinie, et deux arbres s'enchaînent naturellement (§7).

**Mémoire du tour** (remplace la Foi) : `healedThisTurn` (je me suis soigné ce tour) et `healsTaken` (nombre de soins reçus ce combat). Les cartes du Sacré les lisent ; il n'y a aucune jauge.

## 2. Identité

> *« La lumière soigne et punit. La discipline protège. L'ombre dévore. »*

- **Rôle :** soins qui frappent (Sacré), protection qui riposte (Discipline), dégâts sur la durée qui nourrissent (Ombre).
- **Richesse du jeu :** ⭐⭐ Intermédiaire (inchangé), maintenant vraiment : une seule mécanique à comprendre par arbre.
- **PV max** 70 · **Énergie** 3 par tour · **Sort de barre de départ** : Égide sacrée.
- **Ressources :** aucune jauge. L'**Égide** (bouclier qui reste d'un tour à l'autre, 30 au plus, 50 avec Âme inébranlable) est la seule défense du Prêtre ; le soin en trop en donne (la moitié, les trois quarts avec *Soins débordants*, tout avec *Esprit de guérison*).

## 3. Paquet de départ (10 cartes)

| Carte | Qté | Rôle |
|---|---|---|
| Châtiment | 2 | Sort, 7 dégâts |
| Prière de garde | 3 | 5 Égide |
| Soins rapides | 1 | Soigne 6 PV |
| Égide renforcée | 1 | 7 Égide |
| Châtiment ardent | 1 | 9 dégâts, soigne 2 PV |
| Murmure de douleur | 1 | DoT 4 pendant 4 tours |
| Colère divine | 1 | 9 dégâts, 15 si tu t'es soigné ce tour |

**L'arbre principal (celui qui a strictement le plus de points) renforce le paquet, et lui donne sa carte-signature :**
- **Discipline** : une *Prière de garde* devient une *Égide renforcée*, la *Colère divine* devient l'*Expiation*.
- **Sacré** : une *Prière de garde* devient le *Sacrement*, un *Châtiment* devient un *Châtiment ardent*.
- **Ombre** : un *Châtiment* devient une *Attaque mentale*, une *Prière de garde* un *Voile d'ombre*, la *Colère divine* l'*Étreinte vampirique*.

## 4. Les cartes (55 en récompense)

**Tronc commun (10)** : Châtiment, Soins rapides, Grâce, Dissipation de la magie, Purification, Nova sacrée, Effacement, Feu intérieur, Inspiration divine, Bénédiction de vigueur (+ Prière de garde au départ). Aucune ne donne plus de Foi.

### 4.1 Discipline (15) : dégâts → Égide
Égide renforcée, Pénitence, Bastion sacré, Sacrifice de soi, Prière de protection, Discernement, Éclat de foi, Rayon de lumière, Méditation, Lumière persistante, Clarté, **Expiation** (réécrite : dégâts → Égide, au lieu de dégâts → soin), Âme inébranlable, Bouclier de discipline, **Égide des anciens** (épique).

### 4.2 Sacré (15) : soin → dégâts
Les cartes qui donnaient de la Foi font maintenant autre chose :

| Carte | Avant | Maintenant |
|---|---|---|
| Châtiment ardent | 8 dégâts, +1 Foi | 8 dégâts, **soigne 2 PV** |
| Feu sacré | dégâts + DoT, +1 Foi | dégâts + DoT, **soigne 2 PV** |
| Soins supérieurs | soigne 12, +1 Foi | soigne 12, **pioche 1 carte** |
| Grâce divine | +2 Foi, pioche 1 | **soigne 3 PV**, pioche 1 |
| Colère divine | 15 dégâts, 3 Foi | **9 dégâts, 15 si tu t'es soigné ce tour** |
| Lumière éclatante | dégâts à tous, +2 Foi | dégâts à tous, **soigne 4 PV** |
| Chant de lumière | Foi gagnée → dégâts | **chaque soin : 2 Égide** |
| Cantique | soigne 10, +3 Foi | soigne 10, **pioche 2 cartes** |
| Courroux céleste | toute la Foi × 4 | **4 dégâts par soin reçu ce combat (6 au plus)** |
| **Sacrement** (nouveau) | | la conversion soin → dégâts |

Inchangées : Cercle de soins, Sol sacré, Ange gardien, Esprit de guérison, **Ascension lumineuse** (épique : chaque soin inflige le même montant).

### 4.3 Ombre (15) : dégâts → soin
Murmure de douleur, Attaque mentale, Fouet psychique, Éclat d'ombre, Voile d'ombre, Murmures du néant, Toucher vampirique, Murmure de mort, **Étreinte vampirique**, Esprit tourmenté, Peste mentale, Contrôle mental, Ténèbres intérieures, **Forme d'Ombre** (nouvelle carte), **Ombrefiel** (épique). Plus aucun gain d'Insanité ; *Éveil du vide* et *Folie grandissante* disparaissent.

- **Forme d'Ombre** (Pouvoir, **épique depuis le 3 décembre 2026**, 2 énergie, 1 améliorée) : tes DoT agissent tout de suite. Jusqu'à la fin du combat : Sorts d'Ombre +50 %, DoT +2, chaque Sort d'Ombre et chaque tick te soigne de 2 PV, mais tu subis +20 % de dégâts. Le héros change de tenue. Plus de jauge, plus de perte par tour.
- **Ombrefiel** (rare depuis le 3 décembre 2026, avant épique du palier 5) : à la fin de ton tour, il frappe un ennemi au hasard (6, 8 améliorée) et te soigne de 3 PV. **Il agit tout le combat, sans condition de forme.** C'est l'Ombrefiel de WoW (une créature de l'ombre).

## 5. La barre de sorts
Inchangée : 4 emplacements, réserve, échange au feu de camp. Égide sacrée au départ. Sorts de talents : Transfusion de puissance, Focalisation intérieure (Discipline), Prière désespérée, Nova de lumière (Sacré), Silence, Cri psychique (Ombre).

## 6. Les talents (27)
Même ossature (5 paliers, choix A/B, l'épique au palier 5). **Quatre talents changent** (les points du Prêtre sont rendus, respec gratuit) :

| Arbre · palier | Avant | Maintenant |
|---|---|---|
| Sacré · 2 A | Foi ardente | **Lumière vive** : ton premier soin de chaque tour inflige 3 dégâts à un ennemi au hasard |
| Sacré · 4 B | Courroux sacré (par Foi) | **Courroux sacré** : Courroux céleste inflige +1 dégât par soin |
| Ombre · 2 B | Emprise du vide | **Sang noir** : chaque tick de tes DoT te soigne de 1 PV |
| Ombre · 4 A | Puissance du vide (Insanité) | **Puissance du vide** : commence chaque combat avec 1 Puissance |

Inchangés : Égide améliorée (+2), Volonté, Méditation profonde, Esprit martyr, Transfusion, Focalisation, Lumière intérieure, Expiation appliquée, Égide des anciens ; Soins améliorés, Châtiment amélioré, Soins débordants, Prière désespérée, Nova de lumière, Gardien céleste, Ascension lumineuse ; Douleur améliorée, Concentration de l'ombre, Ombres tenaces, Silence, Cri psychique, Faim vampirique, Ombrefiel.

## 7. Les builds : les hybrides sont des chaînes naturelles
Plus de ponts à expliquer : deux conversions se suivent d'elles-mêmes.

| Build | Chaîne |
|---|---|
| **Le Juge** (Sacré) | je me soigne → ça frappe (Sacrement, Colère divine, Courroux céleste) |
| **Le Bastion** (Discipline) | je frappe → je m'abrite (Expiation) → je dépense mon Égide (Éclat de foi, Égide des anciens) |
| **Le Prêtre noir** (Ombre) | mes DoT rongent → ils me soignent (vampirisme) → Forme d'Ombre |
| **Sacré + Discipline** | je me soigne, ça frappe, et ces Sorts m'abritent |
| **Ombre + Sacré** | mon vampirisme me soigne, et chaque soin frappe (la chaîne s'arrête là) |
| **Ombre + Discipline** | mes Sorts d'Ombre me soignent et me donnent de l'Égide |

## 8. Le légendaire : Équinoxe
Même quête, même objet. Effet : **hors Forme d'Ombre**, tes soins rendent +3 PV ; **en Forme d'Ombre**, tes DoT infligent +2 dégâts et chaque tick te soigne de 1 PV (plus de Foi ni d'Insanité).

## 9. Forces et faiblesses
Dissipation : la meilleure classe. Survie : Égide persistante, vampirisme, Ange gardien. Interruption : seulement Silence (Ombre). Adds : Nova sacrée, Lumière éclatante, Éclat d'ombre. Malédiction de lignée : les soins maudits blessent, mais **le vampirisme ne compte pas comme un soin** ; le Sacré en souffre le plus.

## 10. Notes de conception et points à mesurer
- Le Sacrement et l'Expiation sont des cartes à jouer : un Prêtre qui ne les pioche pas n'a pas sa conversion ce combat-là. Les talents *Lumière vive*, *Expiation appliquée* et *Sang noir* la donnent sans carte.
- **À mesurer au bot :** le facteur du Sacrement (50 %), l'Expiation (2 Égide par Sort), la Forme d'Ombre permanente (+20 % de dégâts subis, est-elle trop forte ?), l'Ombrefiel sans condition, Courroux céleste (4 par soin, 6 au plus).
- **Paquet fermé** (idée mise de côté) : les cartes d'un arbre sans point pourraient ne plus apparaître en récompense ; à reprendre seulement si les hybrides restent confus.
- Le Prêtre est la classe la moins jouée du playtest (10 runs sur 231, 3 joueurs) : à relire après cette refonte.

## 11. Plan de mise en jeu (2 décembre 2026)
1. **Moteur** : retirer la Foi, l'Insanité et les ponts ; ajouter `healedThisTurn`, `healsTaken` et les trois conversions ; Forme d'Ombre en carte ; Ombrefiel automatique.
2. **Cartes, talents, paquet de départ, Équinoxe.**
3. **Interface** : plus que la jauge d'Égide, tuto et mots-clés, deux illustrations (*Sacrement*, *Forme d'Ombre*).
4. **Migration** : cartes converties, talents renommés, profil en version 12 (points rendus, message), combats en cours nettoyés.
5. **Tests, build, parcours navigateur, test en ligne.**

## 12. Écarts à la mise en jeu (2 décembre 2026)
- **Forme d'Ombre** : la carte a l'id `forme_noire` (l'id `forme_ombre` est converti en `ombrefiel` dans les anciennes sauvegardes) ; 2 énergie, 1 améliorée.
- **Conversions** : le Sacrement est stocké en pourcentage (`power(c, 'sacrement')` = 50 ou 75) ; l'Expiation donne de l'Égide à chaque Sort qui blesse ; *Lumière vive* et *Sang noir* sont des talents (`firstHealHit`, `tickHeal`).
- **Mémoire du Sacré** : `healedThisTurn`, `healsTaken`, `firstHealUsed` dans l'état du combat, remis à zéro par `priestTurnStart` (sauf `healsTaken`, qui compte le combat).
- **Sauvegardes** : profil en version 12 (points de talent du Prêtre rendus, message au hall) ; `eveil_vide` devient `murmures_neant`, `folie_grandissante` devient `esprit_tourmente` dans le paquet et les piles du combat en cours ; la Foi et l'Insanité sont effacées des combats en cours ; `foi_ardente` devient `lumiere_vive`, `emprise_vide` et `esprit_sombre` deviennent `sang_noir`.
- **Pas fait (idées)** : paquet fermé par arbre (§10), pas de relance du bot (aucun chiffre mesuré).

## 15. Éclat de foi sacrifie l'Égide (2 décembre 2026, soir)

**Éclat de foi** (Discipline, peu commune, 1 énergie) ne lit plus l'Égide « gratuitement » : **« Sacrifie la moitié de ton Égide : inflige autant de dégâts »** (à 20 Égide : tu perds 10, l'ennemi prend 10). **Améliorée** : « Sacrifie le tiers de ton Égide : inflige la moitié en dégâts » (à 18 Égide : tu perds 6, l'ennemi prend 9). Avant : la moitié (tout, une fois améliorée) en dégâts **sans rien perdre**, ce qui faisait de l'Égide une batterie gratuite. La carte est **grisée sous 4 Égide** (`aegisCardBlock`, comme le Tyran du Démoniste), et le sacrifice n'est pas un coup : l'Esprit martyr ne se déclenche pas (`sacrificeAegis` dans `pretre.ts`). Une dépense d'Égide plus large (Jugement d'Égide, Offrande, Rédemption) a été proposée puis mise de côté : la boucle « je frappe, je m'abrite, je dépense » existe maintenant avec une seule carte. Non mesuré au bot (le Prêtre n'a pas encore de passe depuis le Triangle de la grâce, `EQUILIBRAGE.md` §32).

## 16. Moins d'Égide (2 décembre 2026, soir)

Retour de l'organisateur : on accumule beaucoup d'Égide très facilement. **Expiation** donne 1 Égide par Sort qui blesse (améliorée 2, avant 2 et 3) ; **Lumière persistante** donne 2 Égide par tour (améliorée 3, avant 3 et 5). **Mesure au bot** (Discipline 7 + Sacré 3, Égide au début du tour) : moyenne **16,4 → 15,3** seulement (45 % des tours à 20 Égide ou plus, 20 % à 30 ou plus avant ; 41 % et 17 % après) ; victoires 56 % (100 runs). Sans Égide améliorée ni Lumière intérieure : 14,6. **Diagnostic** : la source n'est ni ces deux cartes ni les talents d'Égide, mais la structure : l'Égide **persiste d'un tour à l'autre**, et le paquet de la Discipline compte 4 cartes d'Égide sur 10 (2 Égide renforcée, 2 Prière de garde) en plus du sort Égide sacrée. Sans aucun talent, l'Égide moyenne est de 3,5 : le problème est propre à la Discipline. Pistes non retenues pour l'instant : perte d'un quart de l'Égide au début du tour, plafond à 20 entre les tours, une Égide renforcée de moins dans le paquet de départ de la Discipline.

## 17. Forme d'Ombre devient l'épique de l'Ombre (3 décembre 2026)

À la demande de l'organisateur et **sans mesure au bot** (à juger avec les testeurs sur `playtest`) : **Forme d'Ombre** (2 énergie, 1 améliorée) devient la carte **épique** du palier 5 de l'arbre Ombre (talent `t_forme_noire`, un exemplaire dans le paquet de départ, donc garantie à chaque combat) ; **Ombrefiel** passe **rare** (à prendre en récompense). Raisons : la Forme d'Ombre est la signature de l'arbre (« je ronge, je me soigne, je me transforme ») et la garantir fait de l'arbre un vrai plan de jeu. Réserve : quand la Forme d'Ombre était déjà épique (version « trois moteurs »), le bot l'avait mesurée à −6 points (`EQUILIBRAGE.md` §29) ; elle est différente aujourd'hui mais n'est pas remesurée. Sauvegardes : le talent `t_ombrefiel` d'une expédition en cours devient `t_forme_noire` (`RENAMED_TALENTS`) ; un Ombrefiel déjà dans le paquet reste. Les boss proposent maintenant la Forme d'Ombre dans leurs épiques au choix.

**Pas de cumul** : une deuxième Forme d'Ombre est **grisée** tant qu'on est déjà en forme (« Tu es déjà en Forme d'Ombre », `priestCardBlock` dans `pretre.ts`, qui regroupe aussi le blocage d'Éclat de foi sous 4 Égide) : plus d'énergie perdue pour rien.

## « Le temps du combat » (8 décembre 2026)

Cartes de dégâts courantes relevées (les combats du Prêtre étaient les plus longs, `EQUILIBRAGE.md` §37) : Pénitence 5 × 2 (6 × 2), Attaque mentale 11 (14), Feu sacré 12 (16), Rayon de lumière 15 (19), Éclat d'ombre 6 à tous (9), Lumière éclatante 10 à tous (13), Châtiment ardent 9 (12), Nova sacrée 5 à tous (7).

## « Le début du jeu » (10 décembre 2026)

Au plafond (30), l'Égide en trop frappe un ennemi au hasard : 1 dégât pour 2 points (le point seul est gardé pour la suite du combat). La jauge pleine brille. Éclat de foi : bandeau « Sacrifice », le vrai chiffre en combat, une lueur à 20 Égide. Talents : Égide vengeresse (ex-Méditation profonde, 2 dégâts à l'attaquant quand l'Égide absorbe son coup), Esprit martyr (15 Égide : +1 carte), Jugement de la foi (sort : 10 Égide pour 15 dégâts), Foi armée (Sorts +1 par tranche de 10 Égide), Concentration de l'ombre (Fouet psychique −1), Gardien céleste (Ange gardien −1), Faim vampirique (DoT +1). Nova de lumière 4/4. Mesures : `EQUILIBRAGE.md` §39.
