# Classe : le Druide

> Wipe & Loot · Fiche de classe · Version 0.1
> Les chiffres sont **indicatifs** : ils serviront de base aux premiers tests d'équilibrage.

---

## 1. Identité

> *« Je suis l'ours qui protège, le félin qui chasse, la lune qui foudroie, la sève qui guérit. »*

Le Druide est le gardien de la nature. Il **change de forme** au cours du combat : il devient un **ours** pour encaisser, un **félin** pour déchiqueter, ou prend sa **forme astrale** pour invoquer la puissance de la lune et des étoiles. Sous sa forme normale, il **guérit**. C'est la classe la plus polyvalente du jeu.

- **Rôle :** tout à la fois : tank, dégâts physiques, dégâts de sorts ou survie, selon la forme.
- **Richesse du jeu :** ⭐⭐⭐ Riche.
- **Déblocage :** par l'expérience (dernière classe débloquée).
- **Fantasme de jeu :** encaisser le gros coup du boss en ours, puis passer en félin au tour suivant pour l'achever.

| Statistique | Valeur |
|---|---|
| **PV max** | 75 |
| **Énergie** | 3 par tour |
| **Ressource de classe** | La forme active, avec sa ressource propre (Rage en Ours, points de combo en Félin) |
| **Sort de barre de départ** | Sève vitale |

---

## 2. Mécanique 1 : les formes

Le Druide est toujours dans **une forme parmi quatre** :

| Forme | Bonus passif | Ressource |
|---|---|---|
| 🌿 **Forme normale** | Tes soins rendent +3 PV. | — |
| 🐻 **Ours** | Gagne 2 Robustesse. | **Rage** (0 à 10) : +1 chaque fois que tu es attaqué et chaque fois que tu joues une Attaque [Ours]. |
| 🐆 **Félin** | Tes Attaques infligent +2 dégâts. | **Points de combo** (0 à 5) : donnés par les générateurs [Félin], consommés par les finishers [Félin]. |
| 🌙 **Astrale** | Tes Sorts infligent +3 dégâts. Gagne 1 Robustesse. | — |

**Changer de forme :**
- **Au début de chaque combat**, le Druide choisit **gratuitement** sa forme de départ.
- Pendant le combat, le **bouton de forme** permet de changer pour **1 énergie**, autant de fois que l'on veut.
- Certaines cartes (Forme d'ours, Forme de félin, Forme astrale, Instinct sauvage) changent la forme **gratuitement**.
- **Quitter une forme fait perdre sa ressource** : en sortant de l'Ours, on perd sa rage ; en sortant du Félin, on perd ses points de combo. La carte épique *Cœur sauvage* supprime cette perte.

---

## 3. Mécanique 2 : les cartes de forme

- Beaucoup de cartes du Druide portent un **tag de forme** : **[Ours]**, **[Félin]** ou **[Astrale]**.
- Une carte taguée jouée **dans sa forme** coûte son prix normal.
- Une carte taguée jouée **hors de sa forme coûte 1 énergie de plus**. On peut donc toujours la jouer : aucune carte n'est morte en main.
- Les cartes **sans tag** (soins, Racines, Feu de lune…) se jouent normalement dans toutes les formes.

**L'intérêt :** à chaque tour, le joueur regarde sa main et se demande s'il change de forme pour jouer ses cartes au juste prix, ou s'il paie le surcoût pour rester dans la forme qui convient au tour ennemi.

---

## 4. Deck de départ et barre de sorts

### 4.1 Deck de départ (10 cartes)

| Carte | Qté | Coût | Type | Effet | Amélioration (+) |
|---|---|---|---|---|---|
| **Colère** | 4 | 1 | Sort | Inflige 6 dégâts. | 9 dégâts |
| **Garde sylvestre** | 4 | 1 | Compétence | Gagne 5 blocage. | 8 blocage |
| **Coup de griffe** [Ours] | 1 | 1 | Attaque | Inflige 7 dégâts. Gagne 5 blocage. | 9 / 7 |
| **Griffure** [Félin] | 1 | 0 | Attaque | Inflige 4 dégâts. +1 combo. | 6 dégâts |

### 4.2 Sort de barre de départ

| Sort | Coût | Recharge | Effet |
|---|---|---|---|
| **Sève vitale** | 0 | 4 tours | Gagne 2 énergie. |

---

## 5. Les cartes (52)

**Légende des raretés :** C = Commune · PC = Peu commune · R = Rare · É = Épique (débloquée par le dernier palier de talent de son arbre).

### 5.1 Tronc commun (9 cartes)

| Carte | Coût | Type | Rareté | Effet | Amélioration (+) |
|---|---|---|---|---|---|
| **Colère** | 1 | Sort | C | Inflige 6 dégâts. | 9 dégâts |
| **Feu de lune** | 1 | Sort | C | Inflige 5 dégâts. Applique DoT 2 pendant 4 tours. | 7 / DoT 3 |
| **Renouveau** | 1 | Compétence | C | Soigne 3 PV au début de tes 3 prochains tours. | 4 PV |
| **Racines** | 1 | Compétence | C | La cible (sauf boss) est Contrôlée 1 tour. Un boss est Ralenti 2 tours. | Coûte 0 |
| **Épines** | 1 | Pouvoir | C | Chaque fois qu'un ennemi t'attaque, il subit 3 dégâts. | 5 dégâts |
| **Instinct sauvage** | 0 | Compétence | C | Change de forme gratuitement. Pioche 1 carte. | Pioche 2 cartes |
| **Purge naturelle** | 0 | Compétence | PC | **Dissipation (Malédiction et Poison).** | Soigne aussi 3 PV |
| **Poussière féerique** | 0 | Compétence | PC | La cible reçoit Armure fracassée (2 tours). | 3 tours |
| **Don des bois** | 1 | Pouvoir | PC | Gagne 1 Puissance et 1 Robustesse. | 2 et 2 |

### 5.2 Arbre Équilibre (14 cartes) : la forme astrale

> Depuis le 26 décembre 2026, Éclipse, Grâce de la nature et Convergence céleste ont changé : voir le §14.

| Carte | Coût | Type | Rareté | Effet | Amélioration (+) |
|---|---|---|---|---|---|
| **Forme astrale** | 0 | Compétence | C | Entre en forme Astrale. Pioche 1 carte. | Pioche 2 cartes |
| **Feu stellaire** [Astrale] | 2 | Sort | C | Inflige 17 dégâts. | 22 dégâts |
| **Éclat lunaire** [Astrale] | 0 | Sort | C | Inflige 4 dégâts, +3 si la cible subit ton Feu de lune. | 6 / +4 |
| **Nuée d'insectes** [Astrale] | 1 | Sort | C | Applique DoT 3 pendant 4 tours. La cible inflige 2 dégâts de moins. | DoT 4 |
| **Lueur lunaire** | 0 | Compétence | C | Ton Feu de lune sur la cible dure 2 tours de plus. | Pioche 1 carte |
| **Étoiles filantes** [Astrale] | 1 | Sort | PC | Inflige 3 dégâts 3 fois, sur des ennemis au hasard. | 4 × 3 |
| **Rayon lunaire** [Astrale] | 1 | Sort | PC | Inflige 10 dégâts, 15 si la cible subit un de tes DoT. | 13 / 19 |
| **Typhon** [Astrale] | 1 | Sort | PC | Inflige 8 dégâts à tous les ennemis. Ils sont Démoralisés 1 tour. | 11 dégâts |
| **Grâce de la nature** | 1 | Pouvoir | PC | Chaque fois que tu joues un Sort qui coûte 2 énergie ou plus, gagne 4 blocage. | 6 blocage |
| **Puissance astrale** | 1 | Pouvoir | PC | En forme Astrale, tes Sorts infligent +2 dégâts de plus. | +3 dégâts |
| **Ouragan** [Astrale] | 3 | Sort | R | Inflige 7 dégâts à tous les ennemis, 2 fois. Ils sont Ralentis 1 tour. | 10 × 2 |
| **Éclipse** | 1 | Pouvoir | R | Après un Feu stellaire, ton prochain Sort lunaire (Feu de lune, Éclat lunaire, Rayon lunaire) inflige double dégâts. Après un Sort lunaire, ton prochain Feu stellaire coûte 1 de moins. | Inné |
| **Sylvains** | 2 | Compétence | R | Invoque 3 Sylvains pendant 3 tours. À la fin de chacun de tes tours, chacun inflige 3 dégâts à ta cible. | 4 tours |
| **Convergence céleste** | 2 | Pouvoir | É | Chaque fois que tu joues un Sort, inflige 4 dégâts à tous les ennemis. | 6 dégâts |

### 5.3 Arbre Combat farouche (15 cartes) : l'ours et le félin

Cet arbre couvre **deux formes**, comme dans les MMO où le druide farouche est à la fois tank et dégâts.

**Côté Ours**

| Carte | Coût | Type | Rareté | Effet | Amélioration (+) |
|---|---|---|---|---|---|
| **Forme d'ours** | 0 | Compétence | C | Entre en forme d'Ours. Gagne 5 blocage. | 8 blocage |
| **Coup de griffe** [Ours] | 1 | Attaque | C | Inflige 7 dégâts. Gagne 5 blocage. | 9 / 7 |
| **Rugissement** [Ours] | 1 | Compétence | C | Tous les ennemis sont Démoralisés 2 tours. Gagne 1 rage. | Coûte 0 |
| **Revers de patte** [Ours] | 2 | Attaque | C | Inflige 8 dégâts à tous les ennemis. Gagne 2 rage. | 11 dégâts |
| **Rage frénétique** [Ours] | 0 | Compétence | C | Gagne 4 rage. | 6 rage |
| **Charge farouche** [Ours] | 1 | Attaque | PC | Inflige 6 dégâts. **Interruption.** Gagne 2 rage. | 9 dégâts |
| **Cuir épais** [Ours] | 1 | Pouvoir | PC | En forme d'Ours, gagne 2 Robustesse de plus. | 3 Robustesse |
| **Instinct protecteur** [Ours] | 2 | Pouvoir | R | Chaque fois que tu gagnes de la rage, gagne autant de blocage. | Coûte 1 |

**Côté Félin**

| Carte | Coût | Type | Rareté | Effet | Amélioration (+) |
|---|---|---|---|---|---|
| **Forme de félin** | 0 | Compétence | C | Entre en forme de Félin. +1 combo. | +2 combo |
| **Griffure** [Félin] | 0 | Attaque | C | Inflige 4 dégâts. +1 combo. | 6 dégâts |
| **Lacération** [Félin] | 1 | Attaque | C | Inflige 6 dégâts. Applique Saignement 2. +1 combo. | 8 / 3 |
| **Morsure féroce** [Félin] | 1 | Attaque (finisher) | PC | Inflige 5 dégâts + 6 par point de combo. | 5 + 8 par point |
| **Déchirure** [Félin] | 1 | Attaque (finisher) | PC | Applique Saignement 4 par point de combo. | 5 par point |
| **Rôder** [Félin] | 0 | Compétence | PC | Ta prochaine Attaque ce tour-ci inflige double dégâts. **Épuisé.** | N'est plus Épuisé |
| **Fureur du tigre** [Félin] | 0 | Compétence | R | Gagne 1 énergie. Ce tour-ci, tes Attaques infligent +3 dégâts. | +5 dégâts |

**Carte épique**

| Carte | Coût | Type | Rareté | Effet | Amélioration (+) |
|---|---|---|---|---|---|
| **Cœur sauvage** | 2 | Pouvoir | É | Tu **conserves ta rage et tes points de combo** quand tu changes de forme. En Ours, tes Attaques infligent +3 dégâts. En Félin, tes cartes de blocage donnent +3 blocage. | Coûte 1 |

### 5.4 Arbre Restauration (14 cartes) : la sève qui guérit

| Carte | Coût | Type | Rareté | Effet | Amélioration (+) |
|---|---|---|---|---|---|
| **Toucher guérisseur** | 2 | Compétence | C | Soigne 14 PV. | 19 PV |
| **Rétablissement** | 1 | Compétence | C | Soigne 5 PV maintenant et 2 PV au début de tes 3 prochains tours. | 7 / 3 |
| **Écorce vive** | 1 | Compétence | C | Gagne 8 blocage. Soigne 2 PV. | 11 et 3 |
| **Bourgeon** | 0 | Compétence | C | Soigne 3 PV. Pioche 1 carte. | 5 PV |
| **Fleurs sauvages** | 2 | Compétence | C | Soigne 8 PV. **Dissipation** d'un débuff de ton choix. | 11 PV |
| **Enracinement** | 1 | Compétence | C | Gagne 12 blocage. Tu ne peux plus changer de forme ce tour-ci. | 16 blocage |
| **Pollen apaisant** | 1 | Compétence | C | Tous les ennemis sont Démoralisés 1 tour. Soigne 3 PV. | 2 tours |
| **Éclosion** | 1 | Compétence | PC | Consomme ton Renouveau ou ton Rétablissement : soigne immédiatement tout ce qu'il restait à soigner, +4 PV. | +7 PV |
| **Germination** | 1 | Pouvoir | PC | Renouveau et Rétablissement durent 1 tour de plus et soignent 1 PV de plus par tour. | Coûte 0 |
| **Élan de la nature** | 0 | Compétence | PC | Ta prochaine carte ce tour-ci coûte 0. **Épuisé.** | N'est plus Épuisé |
| **Esprit de la forêt** | 1 | Pouvoir | PC | Au début de ton tour, soigne 2 PV. | 3 PV |
| **Tranquillité** | 3 | Compétence | R | Au début de tes 3 prochains tours, soigne 6 PV et gagne 6 blocage. **Épuisé.** | Coûte 2 |
| **Symbiose** | 1 | Pouvoir | R | Chaque fois que tu te soignes, inflige 3 dégâts à un ennemi au hasard. | 5 dégâts |
| **Arbre de vie** | 2 | Pouvoir | É | Tes soins sont augmentés de 50 %. Chaque soin te donne aussi 2 blocage. | Coûte 1 |

---

## 6. La barre de sorts

| Sort | Coût | Recharge | Effet | Source principale |
|---|---|---|---|---|
| **Sève vitale** | 0 | 4 tours | Gagne 2 énergie. | Départ |
| **Cyclone** | 1 | 4 tours | La cible (sauf boss) est Contrôlée 2 tours. Contre un boss : **Interruption**. | Talent Équilibre, palier 3 |
| **Écorce** | 0 | 4 tours | Jusqu'à ton prochain tour, les dégâts que tu subis sont réduits de 30 %. Utilisable dans toutes les formes. | Talent Équilibre, palier 3 |
| **Régénération sauvage** | 0 | 4 tours | Utilisable en Ours uniquement : dépense toute ta rage et soigne 2 PV par point. | Talent Combat farouche, palier 3 |
| **Instinct de survie** | 0 | 5 tours | Gagne 15 blocage. | Talent Combat farouche, palier 3 |
| **Renaissance** | 0 | 1 fois par combat | Si tu tombes à 0 PV avant la fin du combat, reviens à 40 % de tes PV max au lieu de wiper. | Talent Restauration, palier 3 |
| **Bénédiction sylvestre** | 1 | 4 tours | Soigne 8 PV et gagne 8 blocage. | Talent Restauration, palier 3 |

**Sorts de barre dans les tables de loot** (exemples) : *Fureur de la meute* (en Félin, +2 combo et 1 énergie, recharge 4), *Rugissement de défi* (l'intention de tous les ennemis devient une Attaque, recharge 4).

---

## 7. Les talents

### 7.1 Arbre Équilibre

> Depuis le 26 décembre 2026 : Marée haute, Lumière stellaire, Cycle céleste et Équilibre parfait, voir le §14.

| Palier | Choix A | Choix B |
|---|---|---|
| **1** | **Colère améliorée** : Colère inflige +2 dégâts. | **Lune ardente** : Feu de lune inflige +1 dégât par tour. |
| **2** | **Lumière stellaire** : une fois par tour, Feu stellaire coûte 1 de moins. | **Nature implacable** : tes DoT durent 1 tour de plus. |
| **3** | **Cyclone** : ajoute ce sort à ta barre. | **Écorce** : ajoute ce sort à ta barre. |
| **4** | **Équilibre parfait** : Éclipse est Inné. | **Quatrième emplacement** : ta barre de sorts gagne un 4ᵉ emplacement. |
| **5** | **Convergence céleste** (carte épique) | — |

### 7.2 Arbre Combat farouche

| Palier | Choix A | Choix B |
|---|---|---|
| **1** | **Férocité** : tes Attaques [Ours] et [Félin] infligent +1 dégât. | **Fourrure épaisse** : +8 PV max. |
| **2** | **Rage instinctive** : entrer en forme d'Ours donne 3 rage. | **Instinct du prédateur** : entrer en forme de Félin donne 1 point de combo de plus. |
| **3** | **Régénération sauvage** : ajoute ce sort à ta barre. | **Instinct de survie** : ajoute ce sort à ta barre. |
| **4** | **Métamorphose rapide** : une fois par tour, changer de forme avec le bouton coûte 0. | **Quatrième emplacement** : ta barre de sorts gagne un 4ᵉ emplacement. |
| **5** | **Cœur sauvage** (carte épique) | — |

### 7.3 Arbre Restauration

| Palier | Choix A | Choix B |
|---|---|---|
| **1** | **Soins améliorés** : tes soins rendent +2 PV. | **Écorce naturelle** : commence chaque combat avec 6 blocage. |
| **2** | **Renouveau amélioré** : Renouveau soigne 1 PV de plus par tour. | **Harmonie** : dans toutes les formes, chaque soin te donne la moitié de son montant en blocage (corrigé le 1er décembre 2026 : « forme normale » contredisait l'arbre Farouche). |
| **3** | **Renaissance** : ajoute ce sort à ta barre. | **Bénédiction sylvestre** : ajoute ce sort à ta barre. |
| **4** | **Racines de vie** : à la fin de chaque combat gagné, soigne 4 PV. | **Quatrième emplacement** : ta barre de sorts gagne un 4ᵉ emplacement. |
| **5** | **Arbre de vie** (carte épique) | — |

---


> **Armes (préparé en novembre 2026) :** famille mêlée **et** incantation (une arme de l'une ou l'autre au hasard). Déjà réglé dans `WEAPON_FAMILIES` et `KEY_CLASSES` (`items.ts`) : aucun objet de la réserve commune ne lui sera inutile.

## 8. Le légendaire : le Bâton du Veilleur (version Druide)

> *Le Veilleur avait appris des druides que toute chose change de forme. Le bâton, entre leurs mains, se souvient de la sève qui coulait en lui.*

| Emplacement | Effet |
|---|---|
| **Arme** (légendaire) | Changer de forme avec le bouton **ne coûte plus d'énergie**. |

**La quête (actes 1 et 2, 3 étapes)** — commune au Mage, au Démoniste et au Druide :
1. **Vaincre Zhaal le Tisseur d'arcanes** (boss secondaire, acte 1) : il fait tomber le **Fragment du Veilleur**.
2. **Événement « L'observatoire en ruine »** (acte 2) : l'esprit du Veilleur demande une preuve de sagesse. Le joueur accepte de perdre 8 PV max pour obtenir la **Tête du bâton**.
3. **Étape du Druide :** au feu de camp suivant, option **« Lier par la nature »**. Le Druide renonce à **un objet d'équipement** de son choix, qu'il rend à la terre, pour sceller le bâton.

---

## 9. Les builds

| Build | Arbres | Cartes clés | Plan de jeu |
|---|---|---|---|
| **Le Sélénite** | Équilibre | Feu de lune, Éclipse, Feu stellaire, Puissance astrale, Convergence céleste | Rester en forme Astrale et alterner sorts lunaires et Feux stellaires. |
| **Le Gardien** | Combat farouche (Ours) | Rage frénétique, Instinct protecteur, Cuir épais, Régénération sauvage | Un tank qui transforme sa rage en blocage et en soins. |
| **Le Prédateur** | Combat farouche (Félin) | Griffure, Lacération, Déchirure, Morsure féroce, Fureur du tigre | Le Voleur de la nature : combos, saignements et finishers. |
| **Le Métamorphe** | Combat farouche + Équilibre | Instinct sauvage, Cœur sauvage, Métamorphose rapide, le Bâton du Veilleur | Changer de forme à chaque tour pour toujours avoir la bonne réponse. |
| **Le Gardien des bois** | Restauration | Renouveau, Germination, Symbiose, Arbre de vie | Une survie énorme, et des dégâts qui viennent des soins. |

---

## 10. Forces et faiblesses face aux mécaniques de raid

| Mécanique | Le Druide… |
|---|---|
| **Polyvalence** | ✅✅ Il a une réponse à presque tout, à condition d'être dans la bonne forme. |
| **Dissipation** | ✅ Malédictions et Poisons (Purge naturelle), n'importe quel débuff avec Fleurs sauvages. |
| **Interruption** | ✅ Charge farouche (Ours), Cyclone (contre un boss). |
| **Survie** | ✅ Ours, soins, Renaissance. |
| **Efficacité** | ❌ Il est rarement le meilleur dans un domaine. Changer de forme coûte de l'énergie, et quitter une forme fait perdre sa ressource. |
| **Complexité** | ❌ Il faut gérer la forme, deux ressources différentes et le surcoût des cartes taguées. |

---

## 11. Notes de conception

- **La classe « couteau suisse » :** elle doit donner l'impression d'être maître de la situation, sans dépasser les classes spécialisées dans leur domaine.
- **À surveiller à l'équilibrage :**
  - Le Bâton du Veilleur combiné à Cœur sauvage supprime toutes les contraintes de forme. C'est voulu comme fantasme de fin de run, mais à surveiller.
  - Instinct protecteur combiné à Rage frénétique peut générer beaucoup de blocage.
  - Le surcoût de 1 énergie hors forme doit rester assez punitif pour que la forme compte.
- **Interface :** la forme active doit être très visible, et les cartes jouables au prix normal doivent se distinguer de celles qui coûtent plus cher.

---

## 12. Ce qui est en jeu dans le prototype

**Les chiffres retenus après l'équilibrage** (voir `docs/EQUILIBRAGE.md`, §18) :

| Élément | Fiche | En jeu |
|---|---|---|
| Colère | 6 dégâts (9) | **7 dégâts (10)** |
| Garde sylvestre (départ) | 5 blocage (8) | **6 blocage (9)** : le renfort de départ des autres classes |
| Sève vitale | recharge 4 | **recharge 3** |
| Forme d'ours | +2 Robustesse | **+3 Robustesse** |
| Rage instinctive (talent) | prendre la forme d'ours donne 3 rage | **en forme d'ours, à la fin de ton tour, 1 blocage par point de rage** (la rage n'avait presque aucun usage) |
| Férocité (talent) | Attaques d'Ours et de Félin +1 | **+2** |
| Convergence céleste (épique) | coût 2, 4 dégâts (6 amélioré) | **coût 1 (0 amélioré), 4 dégâts** |
| Cœur sauvage (épique) | coût 2 (1) | **coût 1 (0)** |
| Fleurs sauvages | Dissipation d'un débuff au choix | **Dissipation (Magie et Poison)** |
| Rugissement de défi (loot) | l'intention de tous les ennemis devient une Attaque | **tous les ennemis Démoralisés 1 tour, 6 blocage** |
| Faveur de la lune (loot) | — | **nouveau sort de loot : 7 dégâts, recharge 3** |

**Les règles précisées :**
- **Les formes :** le Druide commence chaque combat en forme normale. Le premier changement de forme est gratuit tant qu'aucune carte n'a été jouée au premier tour, puis le bouton coûte 1 énergie. Les cartes de forme (Forme d'ours, Forme de félin, Forme astrale) et Instinct sauvage changent de forme gratuitement. Instinct sauvage passe à la forme suivante : Ours, puis Félin, puis Astrale.
- **Le surcoût :** une carte marquée Ours, Félin ou Astrale (le mot dans le bandeau de la carte) coûte 1 de plus hors de sa forme. Son coût s'affiche alors en rouge.
- **La rage de l'Ours** (0 à 10) : +1 quand un ennemi t'attaque en Ours, +1 par Attaque d'Ours jouée en Ours, plus les cartes qui en donnent. **Le combo du Félin** (0 à 5) : séparé de celui du Voleur. Les finishers (Morsure féroce, Déchirure) le consomment.
- **La forme normale** donne +3 à tous les soins, y compris Renouveau, Esprit de la forêt et Tranquillité.
- **Renouveau et Rétablissement** utilisent le même soin sur la durée (le plus fort des deux est gardé). Éclosion le consomme.
- **Renaissance** se lance à l'avance, une fois par combat. Si tu tombes à 0 PV ensuite, tu reviens à 40 % de tes PV max.
- **La Malédiction de lignée** ramène en forme normale, et bloque les changements de forme pendant 2 tours.
- **Le Bâton du Veilleur (Druide) :** la quête est commune avec le Mage et le Démoniste (Zhaal, puis l'observatoire). Au feu de camp, « Lier par la nature » : le Druide choisit un objet porté (hors arme) qu'il rend à la terre. Avec le bâton, le bouton de forme ne coûte plus d'énergie.
- **Le sprite** change avec la forme (normale, ours, félin, astrale), avec un flash de couleur, comme la Forme d'Ombre du Prêtre.

## « Le début du jeu » (10 décembre 2026)

Cœur sauvage Inné. Mesures : `EQUILIBRAGE.md` §39.

## 13. Pistes de refonte (21 décembre 2026)

**Retenu (pas encore codé) :**
- **Renaissance devient un passif** du talent du palier 3 de Restauration : « Une fois par combat, si tu tombes à 0 PV, tu reviens à 40 % de tes PV max. » Même effet, sans le clic au début de chaque combat (le sort à 0 énergie, toujours lancé, n'était pas un vrai choix) et sans prendre une place de la barre de sorts. À vérifier au bot.
- **Combat farouche coupé en deux, sans 4ᵉ arbre** : chaque talent marqué 🐻 (Ours) ou 🐱 (Félin), le choix A d'un palier pour l'Ours et le B pour le Félin ; au palier 5, **deux cartes épiques au choix**, une pour l'Ours, une pour le Félin (au lieu de Cœur sauvage seul). Écarté : 4 arbres (écran des talents à 3 colonnes, serré sur téléphone ; une dizaine de talents et un bot à refaire ; seule classe à part ; la règle des deux arbres laisserait deux arbres vides).

**En discussion : le Balancier de l'Astrale** (maquettes A, B et C du 21 décembre 2026, sur le vrai écran de combat). Chaque Sort du Druide est ☀ Solaire (Colère, Feu stellaire, Étoiles filantes, Typhon, Ouragan) ou ☾ Lunaire (Feu de lune, Éclat lunaire, Rayon lunaire, Nuée d'insectes), écrit dans son bandeau. En Astrale, un Sort de l'autre astre que le précédent est une **Bascule** : +4 dégâts (la carte brille, « ⇄ +4 » au-dessus) ; 3 Bascules = **Éclipse** : +1 énergie et 1 carte piochée. L'alternance marche sans la carte Éclipse, qui devient un renfort (talents aussi). Piste : une Bascule vers la Lune soigne 2 PV (peut-être inutile : on trouve des soins). Affichage : A sous les boutons de forme (conseillé), B médaillon à côté de l'énergie, C arc au-dessus du héros. À noter : le paquet de départ n'a aucun Sort lunaire (4 Colère) ; l'arbre Équilibre aurait besoin d'un échange de départ (`starterSwaps`), par exemple 2 Colère → 2 Feu de lune.

**Constat de jeu (21 décembre 2026)** : en jouant, on change très rarement de forme ; on garde une seule forme toute la run. Le changement coûte (1 énergie après le premier tour, cartes +1 hors de leur forme) et les talents poussent vers une forme. **Décidé : une forme principale par run** (pas encore codé). La forme de départ de chaque combat suit l'arbre principal, comme l'Aura du Paladin (`startAura`) ou la posture du Guerrier (`startPosture`) : Équilibre → Astrale, Restauration → normale, Combat farouche → Ours ou Félin selon les talents 🐻/🐱 choisis. Changer de forme reste possible, mais n'est plus attendu ; piste pour garder de la souplesse : le premier changement de chaque tour gratuit. Écarté : récompenser chaque changement (plus de calcul à chaque tour, bot et équilibrage à refaire). Le Balancier et la coupure Ours/Félin vont dans le même sens.

**Mesure (21 décembre 2026, `EQUILIBRAGE.md` §41)** : chaque arbre seul, à 4 points : Astrale 10-12 %, Farouche 42 %, Restauration 42 % ; à 7 points : Astrale 52-55 % (grâce à Convergence céleste), Farouche 45 %, Restauration 60 %. L'Astrale est l'arbre à reprendre en priorité ; Farouche n'est pas faible malgré le partage Ours/Félin.

**Plan détaillé de la refonte de l'Astrale : `DRUIDE_ASTRALE.md`** (v0.1, 21 décembre 2026).

## 14. Le Balancier, mis en jeu (26 décembre 2026)

Plan : `DRUIDE_ASTRALE.md`, maquette A. Mesures : `EQUILIBRAGE.md` §42.

- **Astres** : ☀ Solaires (Colère, Feu stellaire, Étoiles filantes, Typhon, Ouragan) et ☾ Lunaires (Feu de lune, Éclat lunaire, Rayon lunaire, Nuée d'insectes), écrits dans le bandeau.
- **Bascule** (en Forme astrale) : un Sort de l'autre astre que le précédent inflige **+4 dégâts** (Nuée d'insectes : DoT +2). Une Bascule **vers la Lune soigne 2 PV** (ajouté après la première mesure). Le premier Sort du combat fixe l'astre sans Bascule ; l'astre suit le dernier Sort joué dans toutes les formes.
- **Éclipse** : 3 Bascules (2 avec Cycle céleste) donnent **+1 énergie et 1 carte**, une fois par tour.
- **Forme astrale** : Sorts +3 dégâts, **+2 Robustesse** (+1 avant).
- **Équilibre en arbre principal** : chaque combat commence en Forme astrale (le premier changement reste gratuit), 2 Colère deviennent 2 Feu de lune dans le paquet de départ.
- **Cartes** : Éclipse (rare, 1 énergie, 0 améliorée) : tes Bascules +4 de plus ; Grâce de la nature : 3 blocage par Bascule (5) ; **Convergence céleste : 3 dégâts à tous par Sort** (4 avant : à elle seule elle valait +40 points au bot).
- **Talents de l'Équilibre** : 1A **Marée haute** (Bascules +3, remplace Colère améliorée) ; 2A **Lumière stellaire** (ton premier Sort ☀ du tour coûte 1 de moins) ; 2B **Cycle céleste** (Éclipse en 2 Bascules, remplace Nature implacable) ; 4A **Équilibre parfait** (8 blocage par Éclipse). Anciens ids convertis (`RENAMED_TALENTS`), points du Druide rendus s'il en avait dans l'Équilibre (profil version 16, message une fois).
- **Renaissance devient passive** (Restauration, palier 3) : une fois par combat, à 0 PV, tu reviens à 40 % de tes PV max (clé `rebirth`). Le sort quitte la barre et la réserve des expéditions en cours, et ne tombe pas en butin. **Pas mesurée au bot.**
- **Interface** : « ⇄ +4 » (« · ❤2 » vers la Lune) au-dessus d'un Sort qui ferait une Bascule, la carte brille ; jauge sous les formes (☀ ◇◇◇ ☾, Éclipse n/3, prochain astre) ; mots-clés Bascule, Éclipse, Solaire, Lunaire ; bulles du tuto réécrites.
- **Pas fait** : la séparation Farouche Ours/Félin (§13), à décider plus tard.

