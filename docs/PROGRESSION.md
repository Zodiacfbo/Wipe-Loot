# La progression : ce qui donne envie de rejouer

> Wipe & Loot · Fiche de chantier · Version 0.2 (5 décembre 2026 : liste des hauts faits validée, titres mis de côté)
> Chantier 1 de la suite décidée le 5 décembre 2026 : **récompenses de la progression**, puis la Nécropole céleste, puis le check du Mage et du Druide.
> Les listes et les chiffres sont **des propositions à relire** : rien n'est codé.

---

## 1. Le but et les règles

Aujourd'hui, une fois une classe au niveau 10, rien ne pousse à continuer : l'expérience ne sert plus, et monter en difficulté ne rapporte que du score. Le joueur ne voit nulle part ce qu'il a accompli.

Ce chantier ajoute quatre choses qui se répondent :

| Famille | Rôle |
|---|---|
| **Hauts faits** | Des défis à remplir : le moteur du reste. |
| **Cosmétiques** | Ce qu'on gagne : tenues, légendaire visible, trophées. |
| **Maîtrise de classe** | Une raison de jouer une classe déjà au niveau 10. |
| **Carnet du héros** | Les statistiques et les records : voir son propre parcours. |

**Règles du chantier :**
- **Aucune puissance.** Rien de ce qui est gagné ici ne rend plus fort en expédition (décision de l'issue #1 : « À éviter : de la puissance permanente »).
- **Rien n'est retiré.** On ajoute seulement.
- **Les joueurs actuels ne repartent pas de zéro** : tout ce que le profil sait déjà est donné dès la mise à jour (§8).
- **Lisible sur téléphone** : icônes, détail quand on touche, comme le reste des menus.
- **Vocabulaire du jeu** : expédition, chapitre, seigneur, gardien, chute, relève, paquet.

**Mis de côté :**
- **Titres** sous le pseudo : le jeu est solo, personne ne les verrait. Mis de côté le 5 décembre 2026 (à reprendre si un classement ou des profils publics arrivent).
- **Dos de carte** : le jeu ne montre jamais le dos d'une carte (la pioche et la défausse sont des boutons texte). Écarté le 5 décembre 2026.
- **Défi de la semaine** (même graine pour tous, scores dans les news) : plus tard, après la Nécropole.
- **Meilleur butin selon la difficulté** : c'est de l'équilibrage, traité dans l'issue #6.

---

## 2. Ce qui existe déjà

| Donnée du profil | Contenu |
|---|---|
| `classes[id].xp` | Expérience de la classe (niveau 1 à 10, 26 700 points pour le niveau 10). |
| `classes[id].wins` | Expéditions gagnées avec la classe. |
| `classes[id].legendary` | Le légendaire forgé avec la classe. |
| `difficulty[id]` | Le plus haut niveau de difficulté débloqué (débloquer N veut dire avoir gagné en N − 1). |
| `stats` | Expéditions et victoires, toutes classes. |
| `kills`, `seenEnemies`, `seenCards`, `seenPotions` | Les archives : ennemis vaincus (par ennemi), vus, cartes et potions vues. |
| `discoveredItems`, `guildChest` | Objets découverts, coffre de la guilde. |

Le journal des runs (en ligne) et le journal détaillé des combats existent, mais **ils ne sont pas gardés dans le profil** : les compteurs du carnet seront à ajouter (§6).

---

## 3. Les hauts faits

Environ 65 hauts faits, en 6 groupes. **R** = rétroactif : donné tout de suite aux joueurs actuels grâce au profil.

Le joueur les voit dans le carnet, onglet « Hauts faits » : obtenus en couleur, à faire en pointillés avec leur condition, secrets en « ??? ». Quand un haut fait tombe, un bandeau « 🏆 Haut fait : … » s'affiche à la fin du combat, et l'écran de fin d'expédition les rappelle.

### 3.1 Parcours (12)

| Haut fait | Condition | Récompense | R |
|---|---|---|---|
| Premier pas | Finir une expédition, quelle qu'en soit l'issue | — | R |
| Fléau des flammes | Vaincre Vulkhar | tête de Vulkhar (trophée) | R |
| Briseur d'écailles | Vaincre Vhaeryx | tête de Vhaeryx (trophée) | R |
| L'Œil fermé | Vaincre Yzhar (gagner une expédition) | tête d'Yzhar (trophée) | R |
| Trois voies | Gagner avec 3 classes différentes | — | R |
| Les neuf voies | Gagner avec les 9 classes | trophée | R |
| Toute la guilde | Débloquer les 9 classes | — | R |
| Une voie accomplie | Une classe au niveau 10 | — | R |
| Pilier de la guilde | Les 9 classes au niveau 10 | — | R |
| Première forge | Forger un légendaire | — | R |
| Maître forgeron | Forger le légendaire de chaque classe | trophée | R |
| Coffre plein | Avoir 6 objets dans le coffre de la guilde | — | R |

### 3.2 Exploits (16, pendant une expédition)

| Haut fait | Condition |
|---|---|
| Sans une égratignure | Vaincre Vulkhar sans aucune chute dans le chapitre |
| Intouchable | Gagner une expédition sans aucune chute () |
| Sans filet | Gagner sans aucun point de talent () |
| Abstinent | Gagner sans boire une seule potion |
| Paquet maigre | Gagner avec 15 cartes au plus |
| Paquet obèse | Gagner avec 40 cartes ou plus |
| Ascète | Retirer 5 cartes de son paquet dans la même expédition |
| Coup de maître | Infliger 100 dégâts en un seul coup |
| Hécatombe | Achever 3 ennemis avec une seule carte |
| Mur vivant | Avoir 50 blocage (ou Égide) en même temps |
| Expéditif | Vaincre un seigneur en 6 tours ou moins |
| Fil du rasoir | Vaincre un seigneur avec 5 PV ou moins |
| Dernier souffle | Gagner après avoir utilisé toutes ses relèves |
| Bourse pleine | Avoir 500 or en même temps |
| Bon client | Dépenser 600 or chez le vendeur pendant une expédition |
| Prudence | Rentrer à la guilde après un seigneur |

### 3.3 Difficulté (8)

| Haut fait | Condition | Récompense | R |
|---|---|---|---|
| Épreuve I | Gagner en difficulté 1 | écu de trophée | R |
| Épreuve III | Gagner en difficulté 3 | écu | R |
| Épreuve V | Gagner en difficulté 5 | écu | R |
| Épreuve VII | Gagner en difficulté 7 | écu | R |
| Épreuve X | Gagner en difficulté 10 | écu | R |
| Trois fois cinq | Gagner en difficulté 5 avec 3 classes | — | R |
| Légende d'Eldrava | Gagner en difficulté 10 avec les 9 classes | trophée | R |
| Seigneurs renforcés | Vaincre Yzhar en difficulté 10 sans chute | — | |

(Le trophée montre un écu pour chaque niveau battu de 1 à 10, §4.4 : les hauts faits ne gardent que les paliers marquants.)

### 3.4 Connaissance (7)

| Haut fait | Condition | R |
|---|---|---|
| Bestiaire des Profondeurs | Voir tous les ennemis du chapitre I dans les archives | R |
| Bestiaire de l'Aire | Tous les ennemis du chapitre II | R |
| Bestiaire d'Irem | Tous les ennemis du chapitre III | R |
| Chasseur de primes | 500 ennemis vaincus au total | R |
| Fléau d'Eldrava | 2 000 ennemis vaincus au total | R |
| Alchimiste | Voir toutes les potions | R |
| Gardiens des Sources | Finir la quête des Gardiens des Sources | |

### 3.5 Défis de classe (18, deux par classe)

Ils obligent à jouer la mécanique propre à la classe. Les deux défis d'une classe donnent son **sceau de classe**, affiché sur la tuile de la classe (écran des classes) et dans le carnet.

| Classe | Défi 1 | Défi 2 |
|---|---|---|
| Guerrier | Déclencher 3 fois la pleine rage dans un combat | Vaincre Vulkhar sans quitter la posture Défensive |
| Mage | Geler 3 ennemis en même temps | Infliger 60 dégâts avec un seul Sort |
| Paladin | Faire 4 Dépenses dans le même tour | Changer 3 fois d'Aura dans un combat gagné |
| Voleur | Coup final avec 5 combos sur un seigneur | Gagner un combat sans jamais être touché |
| Chasseur | Déclencher 3 Pièges dans le même tour | Le compagnon achève un seigneur |
| Prêtre | Avoir 40 Égide | Gagner un combat de seigneur en Forme d'Ombre |
| Démoniste | Avoir 6 diablotins dans la Légion | 5 DoT différents sur un même ennemi |
| Chaman | 4 totems posés en même temps | Se réincarner puis gagner l'expédition |
| Druide | Prendre les 4 formes dans le même combat | Vaincre un seigneur sans changer de forme |

À vérifier une par une au moment du code (une condition doit être possible pour les 3 arbres, ou au moins pour deux).

### 3.6 Secrets (6, cachés)

| Haut fait | Condition |
|---|---|
| Boum | Tomber à cause d'une Bombe vivante |
| Ça avait l'air vrai | Jouer 5 Hallucinations dans la même expédition |
| Faux départ | Tomber au premier combat de l'expédition |
| Au bord du gouffre | Gagner un combat avec 1 PV |
| Trop tard | Tomber pendant le tour où un seigneur se déchaîne |
| Retour à la terre | Druide : rendre un objet à la terre |

---

## 4. Les cosmétiques

### 4.1 Les titres
Mis de côté (jeu solo, voir §1).

### 4.2 Les tenues (couleurs du héros)
Cinq tenues par classe, en plus de la tenue d'origine. Une tenue change les couleurs du sprite (et de ses 4 images d'animation), y compris les formes du Druide et la Forme d'Ombre du Prêtre.

| Tenue | Couleurs | Comment l'obtenir (par classe) | R |
|---|---|---|---|
| **Braise** | rouge, cuivre | vaincre Vulkhar avec la classe | R si la classe a déjà gagné |
| **Écaille** | vert-de-gris, os | vaincre Vhaeryx avec la classe | R si la classe a déjà gagné |
| **Sable** | ocre, turquoise | vaincre Yzhar avec la classe | R |
| **Givre** | bleu glacier, argent | vaincre Sarvok avec la classe (chantier Nécropole) | |
| **Or du maître** | blanc, or | rang 3 de maîtrise (§5) | |

Le choix se fait dans la garde-robe ; la tenue choisie est portée partout (combat, feu de camp, hall, écran des classes).

**Fabrication** : un changement de palette dans `tools/pixel` (une table de couleurs par tenue), appliqué aux planches existantes. Pas de redessin.

**Codé le 5 décembre 2026 (maquette C, le vestiaire)** : `tools/pixel/tenues.py` (couleurs automatiques par teinte de tissu, retouches pour la Braise du Guerrier et du Paladin, Voleur éclairci ; à relancer après tout changement d'un sprite de héros) écrit `tenue_<tenue>_<fichier>.png` et sa planche animée pour les 13 sprites de héros. `src/engine/tenues.ts` : tenues obtenues lues sur le profil (`ownedTenues` : seigneurs vaincus du carnet, ou classe déjà gagnante pour Braise, Écaille et Sable ; `masteryRank` pour l'Or du maître ; Givre attend Sarvok), tenue portée dans `profile.tenue` (`wornTenue`), sprites habillés par `dressed` dans `spriteAttrs` (`ui.ts`). Onglet « 👘 Garde-robe » du Carnet (6 tenues debout, toucher pour porter), tenues nouvelles annoncées sur l'écran de fin et par la pastille du Carnet (`tenueNew`). Tests : `tests/tenues.test.ts`.

### 4.3 Le légendaire visible
Le légendaire forgé de la classe se voit sur le héros quand il est équipé : Brisemonts (Guerrier), Bâton du Veilleur (Mage, Démoniste, Druide), Équinoxe (Prêtre), Sillon d'orage (Voleur), l'Aurore ardente (Paladin), Corde-des-anciens (Chasseur), Marteau des ancêtres (Chaman).

- Il se dessine en **couche par-dessus le sprite**, sur les 4 images de l'animation, et suit la tenue choisie.
- Druide : seulement dans les formes où le bâton a du sens (forme normale et forme astrale), à confirmer sur maquette.
- Une option « Montrer le légendaire » dans la garde-robe (oui par défaut).

C'est le plus gros travail de dessin du chantier (7 objets, 9 héros, plus les formes).

**Codé le 5 décembre 2026 (maquette A, l'arme redessinée)** : chaque fonction de dessin de héros prend `leg=True` et dessine l'arme à la place de l'arme d'origine (`tools/pixel/legendaires_sprites.py`), sur les 4 images ; `animations.py` écrit `leg_<héros>.png` et `anim_leg_<héros>.png`, `tenues.py` leurs versions dans chaque tenue (`tenue_<tenue>_leg_<héros>.png`, l'arme garde ses couleurs). Le Démoniste tient le Bâton du Veilleur à la place du grimoire ; le Prêtre tient Équinoxe (disque mi-soleil, mi-lune) à la place de sa lumière, dans les deux formes. Druide : seulement la forme normale (la forme astrale n'a pas de bâton). Retouches après l'avant / après : Voleur, des dagues d'orage entourées d'éclairs qui crépitent (version B) ; Paladin, un marteau-soleil (couronne de rayons qui tourne, ailes de lumière) ; Chasseur, un arc enflammé et une flèche en feu. Le jeu montre le légendaire quand l'arme de l'expédition est le légendaire de la classe, et dans le hall quand il est forgé (`legendaryShown`, `LEG_ITEMS`, `LEG_FILES` dans `src/engine/tenues.ts` ; `heroWeapon` et `dressed` dans `ui.ts`). Option « Montrer le légendaire forgé sur le héros » dans la garde-robe (`legHidden` du profil, coché par défaut).

### 4.4 La salle des trophées (abandonnée)
**Abandonnée le 5 décembre 2026** : elle faisait doublon avec le carnet et les hauts faits (têtes des seigneurs, écus de difficulté, grands trophées y sont déjà). Le hall n'a donc qu'un bouton de plus : « 📜 Carnet ».

---

## 5. La maîtrise de classe

Après le niveau 10, l'expérience continue de compter, en **rangs de maîtrise** (◆ à ◆◆◆◆◆, losanges bleus : les étoiles disent déjà la richesse du jeu), un rang toutes les **6 800 points** (le prix du dernier niveau ; environ 8 victoires en difficulté 0, moins en haute difficulté grâce au bonus de score). Le rattrapage ×2 ne compte pas pour la maîtrise.

| Rang | Récompense |
|---|---|
| ◆ | un losange de maîtrise sur la tuile de la classe (écran des classes) et à côté du niveau dans le hall, un de plus à chaque rang |
| ◆◆ | un cadre doré double autour de la tuile de la classe (écran des classes ; distinct du cadre de sélection) |
| ◆◆◆ | tenue « Or du maître » |
| ◆◆◆◆ | un liseré argenté sur les cartes de la classe en combat (pas doré : l'or signale déjà une carte prête) |
| ◆◆◆◆◆ | une aura légère autour du héros en combat |

**Codé le 5 décembre 2026 (maquette B)** : `masteryOfXp`, `masteryRank`, `MASTERY_REWARDS` dans `src/engine/tenues.ts` ; `masteryMark`, `masteryBar` dans `ui.ts`. Au niveau 10, la barre « Maîtrise · x / 6 800 vers le rang N » remplace la barre d'expérience (hall, fiche de classe) ; l'écran de fin d'expédition montre la barre et annonce le nouveau rang.

Monter en difficulté accélère la maîtrise (+10 % de score par niveau) : c'est la récompense naturelle de la difficulté, sans puissance.

---

## 6. Le carnet du héros

Un nouvel écran plein du hall, **« 📜 Carnet »**, avec trois onglets : **Carnet** (statistiques), **Hauts faits**, **Garde-robe** (tenues, légendaire visible).

### 6.1 Page générale
- Expéditions, victoires, taux de victoire, retours à la guilde.
- Chutes et relèves utilisées.
- Seigneurs vaincus (Vulkhar, Vhaeryx, Yzhar : nombre de fois).
- **Ta bête noire** : l'ennemi qui t'a le plus souvent fait tomber.
- Ennemis vaincus au total (déjà dans les archives).
- Or gagné au total, cartes jouées au total.
- **Records** : meilleur score, plus haute difficulté battue, plus gros coup, plus de dégâts en un tour, seigneur vaincu le plus vite (en tours).

### 6.2 Page d'une classe
Les mêmes lignes pour la classe, plus : niveau et rang de maîtrise, arbre principal le plus joué, carte la plus jouée, légendaire forgé, tenues obtenues, défis de classe.

### 6.3 Les 20 dernières expéditions
Une ligne par expédition : classe (sprite), difficulté, issue (victoire, chute au chapitre N contre…, retour), score, date. Toucher une ligne : le bilan court (seigneurs vaincus, chutes, arbre principal).

### 6.4 Ce qu'il faut ajouter au profil
Les compteurs n'existent pas encore ; ils commencent le jour de la mise à jour (le carnet le dit : « depuis le … »).
- `hf` : les hauts faits obtenus (id → date) ; `hfNew` (pastille du Carnet), `hfIntro` (message unique) ; `carnet` (compteurs, records, bête noire, 20 dernières expéditions).
- `records` : meilleur score, plus gros coup, dégâts en un tour, seigneur le plus rapide.
- `tally` par classe et au total : chutes, relèves, or gagné, cartes jouées, seigneurs vaincus, retours.
- `nemesis` : chutes par ennemi.
- `cardPlays` par classe : les cartes les plus jouées (les 10 premières suffisent).
- `history` : les 20 dernières expéditions.
- `cosmetics` : tenue choisie par classe, légendaire visible oui/non.

Le profil est déjà copié en ligne : quelques Ko de plus, sans changement des règles Firestore (à vérifier : pas de liste dans une liste).

---

## 7. Où ça se voit

- **Fin de combat** : bandeau « 🏆 Haut fait : Coup de maître » (discret, ne bloque rien).
- **Écran de fin d'expédition** : les hauts faits et tenues gagnés, puis la barre de maîtrise après le niveau 10.
- **Hall** : seulement le bouton « 📜 Carnet » (avec une pastille quand il y a du nouveau), les losanges de maîtrise à côté du niveau et la barre de maîtrise à la place de la barre d'expérience au niveau 10.
- **Écran des classes** : losanges de maîtrise sur chaque tuile, héros dans sa tenue choisie.
- **Admin** : nombre de hauts faits dans la fiche joueur ; dans l'Équilibrage, les hauts faits les plus et les moins obtenus.

Maquettes : carnet (fait : onglet Carnet en tableau de bord, variante C ; onglet Hauts faits en grille avec fiche, variante A, plus l'encart « Tout près du but » de C), hall et salle des trophées (fait : variante C), écran de fin d'expédition (à faire).

---

## 8. Les joueurs actuels

Dès la mise à jour, le profil est relu une fois et donne :
- les hauts faits marqués **R** (victoires, légendaires, niveaux, difficulté débloquée, archives) ;
- les tenues **Sable**, **Écaille** et **Braise** des classes qui ont déjà gagné une expédition ;
- les écus de difficulté déjà battus, et les têtes des seigneurs déjà vaincus (d'après les archives) ;
- le rang de maîtrise de l'expérience au-delà du niveau 10.

Un message unique dans le hall : « 🏆 La guilde tient maintenant tes hauts faits : N déjà gagnés ! » avec un bouton vers le carnet.

Ce qui ne peut pas être retrouvé (records, bête noire, dernières expéditions, exploits) commence à zéro.

---

## 9. Découpage

| Lot | Contenu |
|---|---|
| **1** | **Codé le 5 décembre 2026** (branche de session, pas encore publié) : hauts faits (`src/engine/hautsfaits.ts` : liste, conditions, rétroactifs, carnet ; `src/engine/hftrack.ts` : suivi pendant le combat `c.hf` et la run `run.hf`), carnet en 2 onglets (Carnet en tableau de bord, Hauts faits en grille + fiche + « Tout près du but » ; la Garde-robe viendra au lot 2), bouton « 📜 Carnet » avec pastille dans le hall, bandeau en fin de combat, colonne « Gagné cette fois » sur l'écran de fin, message unique `hfIntro`. Run en version 32, profil en version 14. |
| **2** | Tenues (palettes dans `tools/pixel`, fait), maîtrise de classe (rangs, losanges, cadre, liseré, aura ; fait). Salle des trophées abandonnée. |
| **3** | Le légendaire visible (dessin des 7 légendaires sur les héros ; fait le 5 décembre 2026). |

Chaque lot : maquettes d'abord, puis tests (`tests/hautsfaits.test.ts`), puis publication sur commande.

---

## 10. Questions ouvertes

Réglé le 5 décembre 2026 : la liste des hauts faits (§3) est validée ; les titres sont mis de côté ; carnet C + A ; hall inchangé sauf le bouton Carnet ; salle des trophées abandonnée (doublon) ; maîtrise : losanges bleus, cadre double, liseré argenté, barre à la place de « Niveau maximum ».

1. Les noms des tenues.
2. La maîtrise : 5 rangs à 6 800 points, ou une autre cadence ?
3. Le liseré argenté (rang 4) et l'aura (rang 5) : gardés, ou d'autres récompenses ?
4. Faut-il un total de « renommée » (des points par haut fait), ou le simple compte « 23 / 67 » suffit ?
5. La barre de maîtrise à la place de « Niveau maximum » sous le héros du hall : oui ou non ?
