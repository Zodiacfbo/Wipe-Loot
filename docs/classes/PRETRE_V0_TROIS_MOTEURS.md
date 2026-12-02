# Classe : le Prêtre (refonte « trois voies »)

> Wipe & Loot · Fiche de classe · **Version 0.5, mise en jeu** (1er décembre 2026)
> Elle remplace la version 0.1 (Foi, Égide et Forme d'Ombre en carte), gardée dans `PRETRE_V1_FOI.md`. La 0.3 corrige la 0.2 : plus aucune ressource n'en coupe une autre (§0). La 0.4 tranche la Forme d'Ombre involontaire (§4, §11).
> Les chiffres sont **indicatifs** : le bot les réglera après la mise en jeu.
> **Mise en jeu (1er décembre 2026, branche de session, pas encore publiée) :** lots 1 à 5 et 7 codés ; le tuto est fait, le bot n'a pas été relancé (lot 6 à finir : passes de 200 runs et `EQUILIBRAGE.md`). Écarts à la fiche, voir la fin du document.

---

## 0. Pourquoi une refonte

Dans la version 0.1, les trois arbres se ressemblent trop :

- **la Foi se gagne en soignant ou en donnant de l'Égide** : Sacré et Discipline tournent donc sur le même moteur, et le « Martyr lumineux » (Sacré + Discipline) les mélange sans effort ;
- **l'Égide ne sert vraiment qu'à ces deux arbres**, mais l'Ombre la reçoit quand même par le tronc commun ;
- **la Forme d'Ombre est une carte épique**, pas une mécanique : le bot ne la jouait jamais, puis elle est restée à −6 points même corrigée (voir `EQUILIBRAGE.md`, §29) ;
- **l'Ombre n'a pas de ressource à elle** : c'est un Prêtre Sacré qui joue des DoT.

La version 0.2 donne à chaque arbre **sa propre boucle**, avec une règle qui les sépare :

| Arbre | Il se soigne pour… | Ressource |
|---|---|---|
| **Sacré** | …frapper : *soin → Foi → dégâts* | **Foi** (charges) |
| **Discipline** | …tenir : *dégâts → Égide → survie* (l'Expiation) | **Égide** (stock) |
| **Ombre** | …dévorer : *dégâts d'Ombre → Insanité → Forme d'Ombre* | **Insanité** (0 à 100) |

> *Sacré charge sa Foi en soignant. Discipline frappe pour se protéger. L'Ombre se soigne en dévorant.*

### Ce qui est commun, et ce qui est propre (version 0.3)

Un joueur de niveau 10 mélange deux arbres (7 + 3). Les règles doivent donc marcher **quelle que soit la paire**. Principe : **trois moteurs, une seule défense, aucune ressource coupée.**

**Commun à tout le Prêtre, Ombre comprise :**
1. **Une seule défense : l'Égide.** Les cartes du Prêtre ne donnent plus de blocage (il ne vient que de l'équipement et des potions).
2. **Un seul soin :** tout soin excédentaire devient de l'Égide, que le soin vienne d'une carte ou du vampirisme.
3. **Aucune règle ne coupe une ressource.** Foi, Égide et Insanité peuvent exister en même temps ; la Forme d'Ombre n'en désactive aucune.

**Propre à chaque arbre :** une ressource, qui n'a qu'une source (la Foi vient des soins, l'Égide de la Discipline et des soins excédentaires, l'Insanité des cartes d'Ombre et des DoT). Elles ne se nourrissent pas entre elles, donc elles ne se marchent pas dessus. Avec 7 + 3, au plus **deux jauges** sont actives.

---

## 1. Identité

> *« La lumière protège. L'ombre dévore. Je porte les deux. »*

Le Prêtre puise dans la **foi** pour soigner et punir, dans la **discipline** pour devenir intouchable, ou dans l'**ombre** pour ronger ses ennemis et s'en nourrir.

- **Rôle :** soins et colère divine (Sacré), survie et dégâts d'Expiation (Discipline), dégâts d'ombre dans la durée (Ombre).
- **Richesse du jeu :** ⭐⭐ Intermédiaire (inchangé : trois ressources, mais **une seule par arbre**).
- **Déblocage :** par l'expérience.

| Statistique | Valeur |
|---|---|
| **PV max** | 70 |
| **Énergie** | 3 par tour |
| **Ressources** | Foi (0 à 10) · Égide (bouclier persistant, 30 max) · Insanité (0 à 100) |
| **Sort de barre de départ** | Égide sacrée |

Les trois ressources n'apparaissent à l'écran que si le paquet les utilise (à régler à l'interface : une barre d'Insanité dans la zone du héros, comme la rage du Guerrier).

---

## 2. Mécanique 1 : l'Égide (bouclier de magie sacrée)

L'Égide **remplace le blocage pour tout le Prêtre** (les trois arbres).

- Elle **absorbe les dégâts** et **reste d'un tour à l'autre**, jusqu'à ce qu'elle soit absorbée ou que le combat finisse. Maximum : **30** (50 avec Âme inébranlable).
- Le **blocage** de l'équipement ou d'une potion (s'il y en a) est consommé en premier, puis l'Égide.
- **Soin excédentaire :** quand un soin te ferait dépasser tes PV max, **la moitié de l'excédent** devient de l'Égide (tout l'excédent avec *Esprit de guérison*), **soin de carte ou vampirisme**. Cette règle devient la base du Prêtre : le talent *Lumière bénie* disparaît (§7).
- **Plus de cartes de blocage** dans aucun arbre : *Voile d'ombre* (Ombre) donne de l'Égide, comme les autres.
- **L'Égide ne donne plus de Foi.** (C'est le changement qui sépare les deux arbres.)
- **Valeurs des cartes à baisser** : une Égide qui reste vaut plus qu'un blocage qui s'efface (ex. *Prière de garde* : 6 blocage → **5 Égide**). Le bot réglera.

**La Forme d'Ombre (§4) ne coupe pas l'Égide :** on peut en gagner et la dépenser comme d'habitude.

---

## 3. Mécanique 2 : la Foi (les charges sacrées)

- De **0 à 10** (15 avec *Foi ardente*). Elle commence à 0 à chaque combat et reste d'un tour à l'autre.
- **Se gagne uniquement en soignant :** +1 chaque fois qu'**une carte te soigne** (quel que soit le nombre de PV), plus les cartes qui en donnent directement. Les sorts de barre et les soins automatiques (*Grâce*, *Sol sacré*) n'en donnent pas, comme avant.
- **Se dépense** sur les cartes à coût en Foi (affiché en doré) : *Colère divine*, *Courroux céleste*…
- **Pont Ombre + Sacré :** le **vampirisme compte comme un soin** et donne 1 Foi, **1 fois par tour** (c'est le Prêtre de l'équinoxe).
- **Rien ne la coupe**, Forme d'Ombre comprise.

> Différence avec le Paladin : sa Puissance sacrée se gagne **en frappant**, la Foi du Prêtre **en soignant**.

---

## 4. Mécanique 3 : l'Insanité et la Forme d'Ombre

### L'Insanité (0 à 100)

- **Départ : 0** à chaque combat (20 avec le talent *Puissance du vide*).
- **Elle ne baisse pas** d'un tour à l'autre tant que tu n'es pas en Forme d'Ombre : on peut la préparer.
- **La gagner :**

| Source | Gain |
|---|---|
| Cartes **Sort d'Ombre** (valeur marquée sur la carte) | +10, +15 ou +20 |
| **Chaque tick de DoT** de l'Ombre sur un ennemi | +2 (10 au plus par tour) |
| Cartes de forme (*Éveil du vide*) | +30 |

### La Forme d'Ombre

- **Elle s'enclenche toute seule à 100 d'Insanité.** Tes DoT se déclenchent aussitôt une fois (comme l'ancienne carte).
- **Elle peut être involontaire, et c'est accepté (décidé le 1er décembre 2026).** Un hybride (Sacré ou Discipline avec quelques cartes d'Ombre) peut l'atteindre sur un long combat : pas de garde-fou, la forme apporte des bonus et son prix (+20 % de dégâts subis, Insanité qui fond) reste supportable avec l'Égide. **Règle d'interface : la jauge d'Insanité s'affiche dès qu'elle monte**, pour que la forme ne soit jamais une surprise.
- **Pendant la forme :**
  - Sorts d'Ombre **+50 %** de dégâts, DoT **+2** ;
  - **vampirisme** : chaque Sort d'Ombre et chaque tick de DoT te **soigne de 2 PV** ;
  - **fragilité : tu subis +20 % de dégâts** (comme le Berserker du Guerrier) ; rien d'autre n'est coupé ;
  - ton Insanité **baisse au début de chaque tour** : −10, puis −15, −20, −25, −30 (plafond), comme sur WoW : plus tu restes, plus elle fond ;
  - tes sorts d'Ombre et tes DoT **en regagnent** : pour rester en forme, il faut frapper plus vite qu'elle ne fond.
- **À 0, la forme s'arrête.** Tes DoT restent en place, l'Insanité repart de 0. Le Prêtre peut la relancer.
- Le soin réduit de 25 % de la v0.1 **disparaît**. Le prix de la forme est la **fragilité** et l'Insanité qui fond ; l'Égide d'un complément Discipline ou les soins d'un complément Sacré la protègent.
- **Pont Ombre + Discipline :** en forme, chaque coup absorbé par ton Égide te rend **3 Insanité** (1 fois par tour) : l'Égide devient la carapace de la forme.

**L'intérêt :** le Prêtre d'Ombre construit son Insanité, déclenche la forme au bon moment, puis choisit à chaque tour entre frapper pour tenir et souffler pour économiser.

### L'Ombrefiel

Il n'est pas un familier permanent (le Démoniste et le Chasseur en ont déjà un) : il **apparaît avec la Forme d'Ombre** et la suit.
- Il est donné par la **carte épique du palier 5 de l'arbre Ombre** (§5.4).
- À la fin de ton tour, il inflige des dégâts à un ennemi et te soigne. Il disparaît quand la forme s'arrête.
- Il a son **sprite animé** (obligatoire pour tout nouveau sprite) : un reflet noir du Prêtre.

---

## 5. Deck de départ et cartes

### 5.1 Deck de départ (10 cartes)

| Carte | Qté | Coût | Type | Effet | Amélioration (+) |
|---|---|---|---|---|---|
| **Châtiment** | 3 | 1 | Sort (Sacré) | Inflige 7 dégâts. | 10 |
| **Prière de garde** | 3 | 1 | Compétence | Gagne **5 Égide** (avant : 6 blocage). | 8 |
| **Soins rapides** | 1 | 1 | Compétence | Soigne 6 PV. **Gagne 1 Foi.** | 9 |
| **Égide renforcée** | 1 | 1 | Compétence (Discipline) | Gagne 6 Égide. | 9 |
| **Châtiment ardent** | 1 | 1 | Sort (Sacré) | Inflige 8 dégâts. Gagne 1 Foi. | 11 |
| **Murmure de douleur** | 1 | 1 | Sort (Ombre) | DoT 4 pendant 4 tours. **Gagne 10 Insanité.** | DoT 5 |

**Le paquet suit l'arbre principal**, comme aujourd'hui (celui qui a strictement le plus de points) :
- **Discipline** : 1 Prière de garde devient une 2ᵉ Égide renforcée ;
- **Sacré** : 1 Châtiment devient un 2ᵉ Châtiment ardent ;
- **Ombre** : 1 Châtiment devient une *Attaque mentale* et **1 Prière de garde devient un *Voile d'ombre*** (une carte d'Égide à la mode de l'Ombre).

### 5.2 Tronc commun (10 cartes)

Inchangé, sauf : **Soins rapides** donne explicitement 1 Foi (déjà vrai en jeu), et **Grâce** ne donne toujours pas de Foi.

*Châtiment, Soins rapides, Grâce, Dissipation de la magie, Purification, Nova sacrée, Effacement, Feu intérieur, Inspiration divine, Bénédiction de vigueur.*

### 5.3 Arbre Discipline (14 cartes) : l'Égide et l'Expiation

**Idée : les dégâts nourrissent la défense.** L'Égide est le stock, les attaques le rechargent. La Foi n'y joue plus aucun rôle.

| Carte | Changement par rapport à la v0.1 |
|---|---|
| **Égide renforcée**, **Bastion sacré**, **Sacrifice de soi**, **Lumière persistante**, **Clarté**, **Âme inébranlable**, **Pénitence**, **Rayon de lumière**, **Éclat de foi**, **Expiation** | Inchangées (chiffres d'Égide à revoir, §2). *Éclat de foi* (dégâts = moitié de l'Égide) devient la carte-signature : l'Égide est un stock qu'on dépense. |
| **Prière de protection** | **8 Égide** (avant : 5 blocage et 3 Égide). |
| **Discernement** | Pioche 2 cartes. **Gagne 2 Égide** (avant : 1 Foi). |
| **Méditation** (Pouvoir) | Au début de ton tour, si tu as de l'Égide, **inflige 3 dégâts à un ennemi au hasard** (avant : 1 Foi). |
| **Bouclier de discipline** (nouvelle, C, 1) | Gagne 6 Égide. Ce tour-ci, **chaque Sort qui inflige des dégâts te rend 2 Égide.** |
| **Égide des anciens** (épique, **refaite**) | Pouvoir, coût 2 (1 améliorée) : gagne 12 Égide. Jusqu'à la fin du combat, **chaque coup absorbé par ton Égide renvoie 3 dégâts**, et **chaque dégât de Sort que tu infliges te rend 1 Égide.** (Avant : dépensait toute la Foi.) |

### 5.4 Arbre Sacré (14 cartes) : soins et colère divine

**Idée : soigner charge la Foi, la Foi se dépense en dégâts ; l'excédent de soin fait l'Égide.** Peu de changements : c'est déjà ce que le Sacré fait.

| Carte | Changement par rapport à la v0.1 |
|---|---|
| **Châtiment ardent**, **Feu sacré**, **Soins supérieurs**, **Grâce divine**, **Colère divine**, **Lumière éclatante**, **Sol sacré**, **Chant de lumière**, **Cantique**, **Courroux céleste**, **Ange gardien**, **Esprit de guérison**, **Ascension lumineuse** | Inchangées. *Ascension lumineuse* (chaque soin inflige le même montant de dégâts) s'accorde parfaitement : **le soin devient dégâts**. |
| **Cercle de soins** | Soigne 4 PV et **gagne 3 Égide** (avant : 4 blocage). |

### 5.5 Arbre Ombre (16 cartes) : Insanité, DoT et vampirisme

**Idée : un moteur à part.** Aucune carte d'Ombre ne donne de Foi, et aucune règle ne coupe la Foi ou l'Égide d'un complément. Valeur d'Insanité marquée sur chaque carte ; *Voile d'ombre* donne de l'Égide.

| Carte | Coût | Type | Rareté | Effet | Amélioration (+) |
|---|---|---|---|---|---|
| **Murmure de douleur** | 1 | Sort | C | DoT 4 pendant 4 tours. **+10 Insanité.** | DoT 5 |
| **Attaque mentale** | 1 | Sort | C | Inflige 9 dégâts. **+10 Insanité.** | 12 |
| **Fouet psychique** | 2 | Sort | C | 4 dégâts × 3. Ralenti 1 tour. **+15 Insanité.** | 5 × 3 |
| **Éclat d'ombre** | 1 | Sort | C | 5 dégâts à tous les ennemis. **+10 Insanité.** | 8 |
| **Voile d'ombre** | 1 | Compétence | C | Gagne 6 Égide, +3 en Forme d'Ombre. | 9 |
| **Murmures du néant** | 0 | Compétence | C | Perds 2 PV. Pioche 2 cartes. **+10 Insanité.** | Pioche 3 |
| **Toucher vampirique** | 1 | Sort | PC | DoT 3 pendant 3 tours. Chaque tick te soigne de 1 PV. **+10 Insanité.** | DoT 4, soigne 2 |
| **Murmure de mort** | 1 | Sort | PC | Inflige 14 dégâts. Perds 4 PV. **+15 Insanité.** | 19 |
| **Étreinte vampirique** | 1 | Pouvoir | PC | Chaque Sort d'Ombre te soigne de 2 PV. | 3 PV |
| **Esprit tourmenté** | 1 | Pouvoir | PC | Quand un de tes DoT tue un ennemi, pioche 2 cartes. | + 1 énergie |
| **Folie grandissante** (nouvelle) | 1 | Pouvoir | PC | Chaque tick de DoT donne **+2 Insanité de plus.** | +3 |
| **Peste mentale** | 2 | Sort | R | DoT 5 pendant 4 tours. Chaque tick te soigne de 2 PV. **+15 Insanité.** | DoT 7 |
| **Contrôle mental** | 2 | Compétence | R | Un ennemi (sauf boss) attaque un autre ennemi ce tour. **Épuisé.** | Coûte 1 |
| **Ténèbres intérieures** | 1 | Pouvoir | R | Tes DoT infligent +1 dégât. | +2 |
| **Éveil du vide** (nouvelle) | 1 | Compétence | R | **Gagne 30 Insanité.** Perds 5 PV. **Épuisé.** | Coûte 0 |
| **Ombrefiel** (épique, **remplace Forme d'Ombre**) | 1 | Pouvoir | É | **L'Ombrefiel t'accompagne en Forme d'Ombre :** à la fin de ton tour, il inflige 6 dégâts à un ennemi au hasard et te soigne de 3 PV. Il disparaît avec la forme. Gagne 15 Insanité. | Coûte 0, 8 dégâts |

**Total : 54 cartes** (tronc 10 + Discipline 14 + Sacré 14 + Ombre 16). La fiche v0.1 en comptait 52 (53 en jeu).

---

## 6. La barre de sorts

Inchangée dans l'ensemble.

| Sort | Coût | Recharge | Effet | Source |
|---|---|---|---|---|
| **Égide sacrée** | 0 | 2 tours | Gagne 5 Égide. | Départ |
| **Transfusion de puissance** | 0 | 5 tours | Ce tour-ci, tes cartes coûtent 1 de moins. | Discipline, p3 |
| **Focalisation intérieure** | 0 | 4 tours | Ta prochaine carte coûte 0. | Discipline, p3 |
| **Prière désespérée** | 0 | 1 / combat | Soigne 20 PV. | Sacré, p3 |
| **Nova de lumière** | 1 | 3 tours | 6 dégâts à tous, soigne 6 PV. | Sacré, p3 |
| **Silence** | 0 | 4 tours | **Interruption** de la cible. | Ombre, p3 |
| **Cri psychique** | 1 | 5 tours | Apeurés 1 tour (boss : Démoralisés 2 tours). | Ombre, p3 |

**Règle de la barre (à valider pour toutes les classes) :** le talent « Quatrième emplacement » disparaît. La barre s'agrandit toute seule à chaque nouveau sort, **4 au maximum** ; au-delà, on remplace un sort ou on refuse le nouveau, et on peut changer la barre au feu de camp. Le Prêtre n'a plus de talent d'emplacement.

**Idée à discuter :** un sort de barre « Bouclier de discipline » pour la Discipline, et dans les butins un sort « Pacte de l'ombre » qui donne de l'Insanité.

---

## 7. Les talents

27 talents, **même ossature** (5 paliers par arbre, un choix A/B, l'épique au palier 5). **6 changent**.

### 7.1 Discipline

| Palier | Choix A | Choix B |
|---|---|---|
| **1** | Égide améliorée : tes cartes d'Égide donnent +5 Égide *(à revoir)* | Volonté : +6 PV max |
| **2** | Méditation profonde : Égide max 40 | Esprit martyr : quand ton Égide est entièrement détruite, pioche 2 cartes |
| **3** | Transfusion de puissance | Focalisation intérieure |
| **4** | Lumière intérieure : commence avec 8 Égide | **Expiation appliquée** *(remplace Quatrième emplacement)* : le premier Sort qui inflige des dégâts à chaque tour te donne **3 Égide** |
| **5** | **Égide des anciens** (épique, **refaite**, §5.3) | — |

### 7.2 Sacré

| Palier | Choix A | Choix B |
|---|---|---|
| **1** | Soins améliorés : +3 PV | Châtiment amélioré : +2 dégâts |
| **2** | Foi ardente : Foi max 15 | **Soins débordants** *(remplace Lumière bénie)* : le soin excédentaire donne **les trois quarts** en Égide (au lieu de la moitié) |
| **3** | Prière désespérée | Nova de lumière |
| **4** | Gardien céleste : Ange gardien est Inné | Courroux sacré : +1 dégât par Foi |
| **5** | **Ascension lumineuse** (épique) | — |

### 7.3 Ombre

| Palier | Choix A | Choix B |
|---|---|---|
| **1** | Douleur améliorée : Murmure de douleur +2 dégâts par tour | Concentration de l'ombre : Fouet psychique frappe une fois de plus |
| **2** | Ombres tenaces : tes DoT durent 1 tour de plus | **Emprise du vide** *(remplace Esprit sombre)* : en Forme d'Ombre, ton Insanité baisse de **5 de moins** par tour |
| **3** | Silence | Cri psychique |
| **4** | **Puissance du vide** *(changé)* : commence chaque combat avec **20 Insanité** | Faim vampirique : Étreinte vampirique soigne 1 PV de plus |
| **5** | **Ombrefiel** (épique, **remplace Forme d'Ombre**, §5.5) | — |

**Les joueurs actuels :** le respec est gratuit. Les talents supprimés (*Lumière bénie*, *Esprit sombre*, *Quatrième emplacement* de la Discipline, l'ancienne *Puissance du vide*) rendent leurs points ; les cartes *Forme d'Ombre* et l'ancien *Égide des anciens* présentes dans les paquets d'une expédition en cours sont converties (même précédent que le Paladin, 27 novembre).

---

## 8. Le légendaire : Équinoxe

Même quête, même objet. Seule l'étiquette change : « Lumière » devient « **hors Forme d'Ombre** ».

| Emplacement | Effet |
|---|---|
| **Arme** (légendaire) | **Hors Forme d'Ombre :** tes soins rendent +3 PV et chaque soin te donne 1 Foi de plus. **En Forme d'Ombre :** tes DoT infligent +2 dégâts, chaque tick te soigne de 1 PV, et ta forme perd **5 Insanité de moins** par tour. |

**La quête (inchangée, 3 étapes)** : « La chapelle effondrée » (Bâton nu) → Ysolde la Rouge (Larme d'Ysolde) → Rituel de l'équinoxe au feu de camp.

---

## 9. Les builds

| Build | Arbres | Cartes clés | Plan de jeu |
|---|---|---|---|
| **Le Bastion** | Discipline | Bouclier de discipline, Éclat de foi, Âme inébranlable, Égide des anciens | Frapper pour recharger l'Égide, devenir intouchable, la dépenser en dégâts. |
| **Le Juge céleste** | Sacré | Grâce divine, Chant de lumière, Cantique, Courroux céleste | Soigner pour charger la Foi, tout libérer d'un Courroux. |
| **Le Prêtre noir** | Ombre | Murmure de douleur, Folie grandissante, Peste mentale, Ombrefiel | Monter l'Insanité, enclencher la forme, frapper pour y rester. |
| **Le Martyr lumineux** | Sacré + Discipline | Esprit de guérison, Ascension lumineuse, Expiation | Chaque soin donne de l'Égide et des dégâts. |

| **Le Prêtre de l'équinoxe** | Ombre + Sacré | Étreinte vampirique, Peste mentale, Courroux céleste, Équinoxe | Le vampirisme compte comme un soin : il donne de la Foi, qu'on libère en Courroux, même en forme. |
| **La Carapace** | Ombre + Discipline | Voile d'ombre, Éclat de foi, Égide des anciens | L'Égide protège la forme (fragilité +20 %) et rend de l'Insanité quand elle encaisse. |

**Mélange Ombre + autre arbre :** voulu. Rien n'est coupé ; chaque paire a son pont (§3 et §4).

---

## 10. Forces et faiblesses face aux mécaniques de raid

| Mécanique | Le Prêtre… |
|---|---|
| **Dissipation** | ✅✅ La meilleure classe (Magie, Maladie, Poison). |
| **Survie** | ✅✅ Égide persistante (Discipline, Sacré), vampirisme (Ombre), Ange gardien. |
| **Gros coups annoncés** | ✅ L'Égide se prépare à l'avance (tous les arbres). L'Ombre, fragile en forme, doit la préparer avant. |
| **Interruption** | ❌ Seulement **Silence**, par l'Ombre. |
| **Enrage timer** | ❌ Sauf Courroux à pleine Foi, ou une forme bien tenue. |
| **Adds** | ➖ Nova sacrée, Lumière éclatante, Éclat d'ombre. |
| **Malédiction de lignée** (soins qui blessent) | ❌❌ le Sacré ; l'Ombre se soigne par vampirisme, **pas par des soins** : à vérifier si la malédiction l'atteint aussi. |

---

## 11. Notes de conception et points à trancher

- **Forme d'Ombre sans carte épique :** si l'Insanité monte trop vite, la forme sera permanente ; trop lentement, jamais atteinte. Premiers chiffres à régler au bot : gains d'Insanité, perte par tour (−10 à −30), et la montée de 2 par tick.
- **Vampirisme :** il se cumule avec *Étreinte vampirique*, *Toucher vampirique* et *Peste mentale*. Surveiller qu'il ne rende pas l'Ombre impossible à tuer.
- **Aucune ressource n'en coupe une autre (tranché le 1er décembre 2026).** La version 0.2 coupait Foi et Égide en forme ; cela rendait les hybrides incohérents. À mesurer : la fragilité de +20 % compense-t-elle vampirisme et bonus ? (La Forme d'Ombre v0.1 était à −6 points avec un soin −25 %.)
- **Forme d'Ombre involontaire : tranché le 1er décembre 2026, on l'accepte, sans garde-fou.** Le bot vérifie ensuite (Sacré + 3 points d'Ombre contre les seigneurs : combien de fois la forme se déclenche, aide-t-elle ou nuit-elle). Si elle nuit, on ajoute alors un garde-fou (minimum de cartes d'Ombre jouées, ou forme volontaire).
- **Pas de blocage sur les cartes du Prêtre :** à valider avec les valeurs d'Égide, car une Égide qui reste est plus forte.
- **Ponts de paire :** vampirisme → 1 Foi (Ombre + Sacré), coup absorbé en forme → 3 Insanité (Ombre + Discipline). Valeurs à régler au bot ; vérifier qu'ils ne rendent pas ces hybrides trop forts.
- **Jauges à l'écran :** au plus deux (Foi, Insanité) en plus de l'Égide, affichées seulement si le paquet les utilise.
- **Nouveau sprite :** l'Ombrefiel (animé, 4 images, direction artistique §7). Une illustration pour chaque nouvelle carte (*Bouclier de discipline*, *Folie grandissante*, *Éveil du vide*, *Ombrefiel*), et la nouvelle icône du talent *Soins débordants* et *Emprise du vide*.
- **Aux tests déjà là :** le bot (`tools/balance/bot.ts`) devra gérer l'Insanité et la forme automatique ; il gérait la Forme d'Ombre par `c.shadowForm`.
- **Équilibrage de départ (v0.1, mesures du bot, EQUILIBRAGE §29) :** Discipline 59 %, Ombre 74 %, Sacré 42 %. La refonte doit **remonter le Sacré** (qui n'a presque pas changé ici : à surveiller) et **ne pas écraser l'Ombre**.

---

## 12. Plan de mise en jeu (par lots, un à la fois)

0. **Principe validé (1er décembre 2026) :** le Prêtre est pensé pour l'hybride (7 + 3), avec un pont par paire (§3 et §4). La règle des arbres (arbre secondaire à 3 points, pas de troisième) reste à valider après l'export du playtest.
1. **Règles de la Foi et de l'Égide** : la Foi ne se gagne plus avec l'Égide, plus de blocage sur aucune carte du Prêtre (*Voile d'ombre* en Égide), valeurs d'Égide, soin excédentaire du vampirisme ; le talent *Soins débordants* ; le pont vampirisme → Foi.
2. **L'Insanité et la Forme d'Ombre automatique** : la barre, la montée, la perte par tour, les effets de la forme (dont la fragilité +20 % et le pont Égide → Insanité) ; *Éveil du vide*, *Folie grandissante* ; talents *Emprise du vide* et *Puissance du vide*.
3. **Les cartes de la Discipline** : *Bouclier de discipline*, *Égide des anciens* refaite, *Discernement*, *Méditation*, *Prière de protection*, *Cercle de soins*.
4. **L'Ombrefiel** : la carte épique, son sprite animé, son action de fin de tour.
5. **Migration** des paquets et talents des expéditions en cours.
6. **Tests, bot, tutoriel** (bulles de la classe), `EQUILIBRAGE.md` : une passe de 200 runs par arbre.
7. **Équinoxe** : l'étiquette « hors Forme d'Ombre » et le bonus d'Insanité.

Chaque lot passe par `dev`, puis on teste, comme d'habitude.

---

## 13. Explication en jeu

Le Prêtre a trois moteurs et des ponts entre arbres : le joueur doit les comprendre sans lire la fiche. Les moyens suivent ce que le jeu fait déjà (bulles de tuto par classe, infobulles, texte des cartes).

- **Texte des cartes et des talents :** le pont est nommé dans le texte. Exemple : « Le vampirisme compte comme un soin : +1 Foi (1 fois par tour) ».
- **Signal en combat :** quand un pont se déclenche, un chiffre flottant (« +1 Foi », « +3 Insanité ») apparaît avec une petite icône de lien.
- **Infobulle des jauges :** un appui long sur la Foi, l'Insanité ou l'Égide dit d'où elle vient, y compris les ponts de la paire d'arbres du joueur.
- **Tuto de la classe (`src/tuto.ts`) :** une bulle par moteur (Foi, Égide, Insanité), affichée seulement si le paquet l'utilise, plus une bulle « Ton second arbre » qui explique le pont de sa paire.
- **Écran des talents :** pour un arbre secondaire, une ligne « Pont avec ton arbre principal : … ».
- **Règle commune aux arbres :** un arbre principal (jusqu'à 7 points) et un arbre secondaire (3 points au plus), pas de troisième. Le joueur le voit grâce à des talents grisés avec leur raison (voir l'issue #6).

---

## 14. Écarts à la mise en jeu (1er décembre 2026)

- **Barre de sorts** : 4 emplacements pour toutes les classes (le talent « Quatrième emplacement » n'ajoute plus rien) ; un sort remplacé ou laissé part en **réserve** ; au feu de camp, la barre s'affiche sur la scène et « ⇄ Changer » ouvre l'échange (gratuit, ne compte pas comme l'action du feu). Sauvegarde de la run en version 30.
- **Égide améliorée** : +2 Égide (et non +5).
- **Discipline : 15 cartes** (et non 14) : *Bouclier de discipline* s'ajoute sans en retirer, donc 55 cartes en récompense.
- **Égide des anciens** : « chaque dégât de Sort » compte par **Sort qui blesse** (+1 Égide par carte), pas par coup.
- **Ombrefiel** : une fois la carte jouée, il reste pour le combat ; il n'apparaît et n'agit qu'en Forme d'Ombre (il peut revenir à chaque nouvelle forme). Son soin compte comme du vampirisme (pont vers la Foi).
- **Insanité** : les ticks de DoT donnent +2 (10 au plus par tour), *Folie grandissante* s'ajoute par-dessus sans plafond. Un combat commencé avant l'Insanité reçoit une Insanité de départ (40 en Forme d'Ombre, sinon 0).
- **Équinoxe** : en forme, DoT +2 (en plus des +2 de la forme), tick qui soigne 1 PV (en plus des 2 PV de la forme), Insanité qui fond de 5 de moins (cumulable avec *Emprise du vide*).
- **Profil** : version 10, les points de talent du Prêtre sont rendus, avec un message dans le hall.
- **Forme d'Ombre involontaire** : acceptée sans garde-fou (§11) ; à vérifier au bot (Sacré + 3 points d'Ombre contre les seigneurs).
- **Paquet de départ de l'Ombre** : deux échanges (un *Châtiment* devient *Attaque mentale*, une *Prière de garde* devient *Voile d'ombre*) ; `starterSwaps` accepte une liste d'échanges par arbre.
- **Vampirisme et Malédiction de lignée** : le vampirisme (forme, Ombrefiel, ticks) n'est pas un soin maudit ; un vrai soin l'est toujours (§10).
- **Ponts à l'écran** : infobulles des jauges (Foi, Égide, Insanité) avec le pont de la paire, chiffres flottants « 🔗 », bulle de tuto « Ton second arbre », ligne « Pont avec ton arbre principal » sous l'arbre secondaire (`src/ponts.ts`).
- **Soins débordants et Esprit de guérison** se chevauchent (le plus fort l'emporte : moitié, trois quarts, tout) ; on ne change rien pour l'instant (ROADMAP, « À vérifier plus tard »).
- **Pas de test du bot** à ce jour : voir `EQUILIBRAGE.md` §31.
- **Insanité de 0 à 40 (et non 100), décidé le 1er décembre 2026 après un retour de jeu** : un Prêtre d'Ombre n'atteignait jamais la Forme d'Ombre dans ses premiers combats. Mesure au bot (40 premiers combats, 1 point de talent) : seuil 100 → forme jamais atteinte ; 50 → jamais ; 40 → 55 % (au tour 3,5) ; 30 → 88 %. Les gains écrits sur les cartes ne changent pas (+10, +15, +30…). **Dans cette fiche, lire « 40 » à la place de « 100 »** (jauge, déclenchement de la forme, talents). *Puissance du vide* donne 10 Insanité au départ (au lieu de 20, même proportion) ; les combats en cours sont ramenés au maximum.
- **Paquet de départ** : un *Châtiment* devient une *Colère divine* (elle dépense 3 Foi) pour que la Foi serve dès le premier combat. Mesure : la Foi est dépensée dans 22 combats sur 30 pour un Prêtre Sacré, mais seulement 5 à 6 sur 30 pour l'Ombre et la Discipline (peu de sources de Foi). Piste restante : cacher la jauge de Foi quand le paquet n'a aucune carte qui la dépense.

