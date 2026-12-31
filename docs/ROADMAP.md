# Feuille de route

> Wipe & Loot · Document vivant : on coche ce qui est fait et on ajoute les idées au fur et à mesure.
> Légende : `[x]` fait · `[ ]` à faire. Les étapes de chaque phase sont rangées dans l'ordre conseillé.

---

## Comment on travaille

| Branche | Rôle | Adresse |
|---|---|---|
| `dev` | Version de test : chaque nouveauté arrive ici d'abord. | https://zodiacfbo.github.io/Wipe-Loot/dev/ |
| `main` | Version officielle : on y passe une version de `dev` quand elle est stable. | https://zodiacfbo.github.io/Wipe-Loot/ |

**Le cycle d'une nouveauté :** on la conçoit dans `docs/`, on la code, on la teste (tests automatiques et partie sur téléphone), on la publie sur `dev`, puis sur `main` quand elle est jugée stable.

---

## Phase 0 — Fondations ✅

- [x] Concept général ([CONCEPT.md](CONCEPT.md))
- [x] Univers original (Eldrava), sans éléments repris d'une œuvre existante
- [x] Les 9 fiches de classe ([classes/](classes/README.md))
- [x] Les 4 fiches d'acte ([actes/](actes/))
- [x] Direction artistique : pixel art moderne, polices Nunito et Cinzel ([DIRECTION_ARTISTIQUE.md](DIRECTION_ARTISTIQUE.md))
- [x] Générateur de pixel art (`tools/pixel/`)
- [x] Prototype jouable : le Guerrier dans une mini-run de l'acte 1
- [x] Sauvegarde automatique dans le navigateur
- [x] Mise en ligne sur GitHub Pages (`main` et `dev`)
- [x] Plein écran et installation comme application (PWA)
- [x] Animations de combat et chiffres flottants

---

## Phase 1 — L'acte 1 complet avec le Guerrier

**Objectif :** une vraie run de l'acte 1, du début à Vulkhar, avec tous les systèmes d'une run. C'est la « tranche verticale » qui prouve que le jeu est amusant.

### 1.1 La run
- [x] Carte de l'acte à embranchements (10 étages, combats, boss secondaires, « ? », coffre, feux de camp, boss)
- [x] Ajouter le vendeur gobelin sur la carte (au moins un par run)
- [x] Remplacer le boss provisoire (Brannoc) par Vulkhar
- [x] Bénédiction d'entrée de Brégan le Passeur (voir 1.5)
- [x] Écran de fin de run : le bilan (score ligne par ligne, expérience, niveau), voir la phase 2

### 1.2 Le combat
- [ ] Tous les ennemis de trash de l'acte 1, et leurs packs
- [x] Les 9 boss secondaires de l'acte 1, avec leurs mécaniques et leurs sprites (Morvax, Croc-de-lave, Cendrine, Gorlok, Vossk, Zhaal, Brannoc, Krâgg, Saldris)
- [x] Équilibrer les boss secondaires (voir [l'équilibrage](EQUILIBRAGE.md))
- [x] Vulkhar, Souverain des flammes (phases, plongée dans la lave, Rejetons de flamme, Marteau des flammes, Éruption)
- [ ] La quête des Gardiens des Sources qui affaiblit Vulkhar
- [x] Cartes-statut de l'acte : Bombe vivante, Paniqué, Fardeau, Cendres
- [x] Infobulles des mots-clés, des buffs et des débuffs : mots soulignés sur les cartes et pastilles, appui long sur téléphone (sur une carte : tous ses mots-clés, sans la jouer), survol sur PC (`src/keywords.ts`, `src/aides.ts`)
- [x] Prévisualisation des dégâts : chiffre corrigé sur la carte (vert s'il monte, rouge s'il baisse), et sur les ennemis les PV perdus et « Achevé » (survol sur PC, carte choisie sur téléphone). Calculée en jouant la carte sur une copie du combat (`src/engine/preview.ts`) ; rien n'est annoncé quand le résultat dépend du hasard

### 1.3 Le Guerrier complet
- [x] Les 52 cartes du Guerrier (les épiques apparaissent rarement chez les boss secondaires, en attendant les talents)
- [x] Les sorts de barre du Guerrier : les 7 de sa fiche + 2 sorts de loot (Cri de commandement, Vague de choc), 3 emplacements
- [x] Le 4ᵉ emplacement de la barre (talent Protection)
- [ ] ~~Améliorer un sort de barre~~ : rangé dans « Plus tard » (novembre 2026)
- [x] Une illustration en pixel art par carte (62 illustrations, `tools/pixel/illustrations.py`)
- [x] Le légendaire Brisemonts et sa quête (forge éteinte → Krâgg → Reforger au feu de camp)
- [x] Le râtelier de la guilde : garder le légendaire forgé d'une run à l'autre (voir 3.3)

### 1.4 Le loot et l'économie
- [x] L'or (99 au départ, gains après chaque combat, plus sur les boss secondaires)
- [x] L'équipement : 6 emplacements, règle de remplacement, fenêtre « Équipement » (16 objets dans le prototype)
- [x] Les tables de loot des 9 boss secondaires (36 objets), avec les « ??? » jusqu'au premier drop (mémorisé entre les runs)
- [x] Les coffres donnent un objet (70 % commun, 30 % rare)
- [x] Les sorts de barre dans les tables de loot (1 chance sur 5 sur un boss secondaire ; en attendant les talents, tous les sorts du Guerrier sont dans ce lot)
- [x] Le butin de boss : 1 objet épique parmi 3, utile à ta classe (Vulkhar ; celui de Vhaeryx viendra avec l'acte 3)
- [x] Les potions : 3 emplacements, 8 potions, 40 % de chance après un combat gagné, retrouvées après un wipe
- [x] Le coffre de la guilde : 6 places, 1 objet déposé après une victoire, 1 objet emporté au départ (perdu si la run échoue)
- [x] Les potions dans les événements (Potions de route de Brégan, laboratoire, trappeur)
- [x] Le vendeur gobelin : 5 cartes dont une en promo, retrait et amélioration d'une carte (prix croissant)
- [x] Le vendeur gobelin : 2 objets d'équipement et 3 potions à vendre
- [x] Le vendeur gobelin : réparation des objets brisés (50 / 75 / 100 or selon la rareté)
- [x] La facture de réparation après un wipe (50, 100, 150 or), et les objets brisés

### 1.5 Les nœuds « ? »
- [x] Les événements narratifs de l'acte 1 : 9 de la fiche + la source chaude et le raideur tombé (Ventor viendra avec le Voleur) ; choix grisés avec leur raison ; chacun une fois par run
- [x] Les combats cachés : embuscade cendreuse (les ennemis frappent d'abord), gobelin mimique (vole de l'or), patrouille de la flamme
- [x] La bénédiction d'entrée de Brégan le Passeur (4 bonus parmi 8)
- [x] La quête des Gardiens des Sources (Vulkhar −15 % de PV, Marteau des flammes retardé)
- [x] ~~Les cartes de profession~~ : retirées du concept (pas de cartes neutres) ; la Potion de purification couvre la Dissipation

### 1.6 Équilibrage
- [x] Un bot qui joue des runs complètes (`npm run balance`), et une première passe sur les ennemis et les talents : voir [l'équilibrage](EQUILIBRAGE.md)
- [ ] Refaire une passe avec les retours de vrais joueurs (postures, Krâgg, Saldris, écart niveau 1 → 5)
- [ ] Noter les retours de partie dans ce document (section « Idées et retours »)

---

## Phase 2 — La progression entre les runs

- [x] Le profil du joueur (sauvegardé à part de la run) : objets découverts, coffre de la guilde, expérience des classes, statistiques
- [x] L'expérience et le niveau de classe (1 à 10) : bilan de fin de run (score ligne par ligne), 26 700 exp. pour le niveau 10 depuis le 24 novembre 2026 (≈ 30 victoires ; avant : 1 440), niveau affiché sur l'écran titre
- [x] Premier lancement : choix libre de la classe de départ parmi les 9, avec une fiche de présentation (seul le Guerrier est jouable pour l'instant)
- [x] Déblocage des autres classes au choix du joueur : depuis le 24 novembre 2026, le premier niveau N atteint (par n'importe quelle classe) ouvre la N-ième classe (avant : paliers d'expérience totale). Rattrapage ×2 (×1,5 du 24 au 25 novembre 2026).
- [x] Le rattrapage : expérience doublée pour une classe tant qu'elle est en dessous du meilleur niveau atteint (prêt, il servira avec la 2e classe)
- [x] Les talents permanents du Guerrier : écran des 3 arbres (27 talents), choix avant la run, respec gratuit, récompenses orientées vers les arbres investis
- [x] Le palier 5 (carte épique) coûte 3 points : un seul arbre complet (novembre 2026). Cartes épiques et arbres faibles revus pour que les 3 arbres de chaque classe se valent à peu près : voir [l'équilibrage](EQUILIBRAGE.md), §14
- [ ] ~~Les déblocages de cartes et d'objets par niveau~~ : abandonné (novembre 2026), chaque niveau donne déjà un point de talent. Des objets nouveaux par niveau sont notés dans « Plus tard »
- [x] Les niveaux de difficulté (1 à 20, puis 1 à 10 en décembre 2026) : choix dans le hall, débloqués en gagnant, +5 % de score par niveau (+10 % depuis décembre 2026)
- [x] Les archives de la guilde : cartes, objets (par source), potions et monstres (histoire, PV, passif, nombre de victoires), « ??? » tant que ce n'est pas découvert
- [x] Le hall de la guilde comme écran principal : héros (niveau, talents, classes), expédition (continuer ou partir), coffre de la guilde (choisir l'objet à emporter), statistiques

---

## Phase 3 — Le contenu

### 3.1 Les actes
- [x] Acte 2 : l'Aire de Vhaeryx (Souffles, Envol, mutations, morts-vivants, 8 boss secondaires, Vhaeryx en 3 phases, Malédiction de lignée, 9 événements). La run enchaîne désormais les actes 1 et 2, avec les récompenses et le butin de boss de Vulkhar entre les deux
- [x] Acte 3 : Irem (Folie, Hallucinations, ensevelissement, immunités), en 5 lots (voir la fiche, §12). La run enchaîne les trois actes et se termine après Yzhar
  - [x] Lot 1 : le socle (Folie, Hallucinations, Sable, Ensevelissement, Résistances) et les 8 ennemis de trash
  - [x] Lot 2 : les 7 boss secondaires et leurs 28 objets (lancés par l'outil de test en attendant le lot 3)
  - [x] Lot 3 : Yzhar, l'enchaînement après Vhaeryx et son butin épique
  - [x] Lot 4 : événements, combats cachés, les Veilleurs de l'Aurore
  - [x] Lot 5 : équilibrage sur 3 actes et difficulté
- [x] Expédition de la Nécropole céleste (3 chapitres : Sonneur de glas, Recouseur, Sarvok ; fiche `docs/actes/NECROPOLE.md`, §12 « Ce qui est en jeu »), faite le 5 décembre 2026
  - [x] Lot 1 : le socle (choix dans le hall, échelle de difficulté à part, Givremort, Ilvane) et le chapitre I
  - [x] Lot 2 : le chapitre II (Gruthak, le Recouseur)
  - [x] Lot 3 : le chapitre III (Vaelith, Sarvok) et la fin
  - [x] Lot 4 : 13 hauts faits, tenues Glas, Suture et Givre, carnet, archives, sprites animés, premières passes du bot (`EQUILIBRAGE.md` §34)
  - [ ] À suivre : passes à 100 runs par classe, chaque seigneur pour les 9 classes, retours des testeurs

### 3.2 Les classes (dans l'ordre de développement)
- [x] Guerrier (prototype)
- [x] Mage : Brûlure, Gel et Fracasser, charges arcaniques et Surcharge ; 52 cartes illustrées, 10 sorts de barre, 27 talents, sprite, et 3 objets de Sorts dans les coffres. Reste : son légendaire (Bâton du Veilleur, avec l'acte 2)
- [x] Démoniste : éclats d'âme conservés d'un combat à l'autre, prix du sang, familier (4 démons et le Seigneur infernal), DoT et Malédictions ; 52 cartes illustrées, 9 sorts de barre, 27 talents, sprites, et sa version du Bâton du Veilleur
  - [x] **Refonte « trois voies » (2-3 décembre 2026, publiée sur `dev` et `playtest` ; chiffres à ajuster avec les testeurs)** : Affliction (consommer les DoT, Grimoire de sacrifice, Graine de corruption, Récolte des âmes), Démonologie (la Légion de diablotins, Implosion, Tyran), Destruction (Pluie de feu infernale, Trait démoniaque, Seigneur infernal). Fiche `docs/classes/DEMONISTE.md` v0.2 (§11 : questions ouvertes, §12 : lots) ; la v0.1 est dans `DEMONISTE_V1_FAMILIER.md`. Écarts à la mise en jeu : §13 de la fiche.
- [x] Prêtre : l'Égide (bouclier persistant, soins excédentaires convertis), la Foi, la Forme d'Ombre ; 53 cartes illustrées, 9 sorts de barre, 27 talents, sprite, et son légendaire Équinoxe avec sa quête
  - [x] **Refonte « trois moteurs » (1er décembre 2026, publiée sur `dev`)** : Foi (soins), Égide (seule défense, Discipline), Insanité et Forme d'Ombre automatique à 100 (Ombre), Ombrefiel, ponts par paire d'arbres, Équinoxe adaptée. Fiche `docs/classes/PRETRE.md` v0.5 (§14 : écarts à la mise en jeu). Chiffres non mesurés : voir « À vérifier plus tard ».
  - [x] **« Le Triangle de la grâce » (2 décembre 2026, sur la branche de session)** : plus de Foi ni d'Insanité ni de ponts ; trois conversions (Sacré : soin → dégâts avec le Sacrement ; Discipline : dégâts → Égide avec l'Expiation ; Ombre : dégâts → soin avec le vampirisme) ; Forme d'Ombre en carte, Ombrefiel automatique. Fiche `docs/classes/PRETRE.md` v1.0, l'ancienne dans `PRETRE_V0_TROIS_MOTEURS.md`. Chiffres non mesurés (`EQUILIBRAGE.md` §32).
- [x] Voleur : points de combo, Camouflage et Ouvertures, Poisons d'arme, Contrôle ; 52 cartes illustrées, 9 sorts de barre, 27 talents, sprite, et son légendaire Sillon d'orage avec sa quête
- [x] Paladin : Sceaux et Jugement, Auras, Censure ; 53 cartes illustrées, 9 sorts de barre, 27 talents, sprite, le tag Démon sur les ennemis, et son légendaire l'Aurore ardente avec sa quête (forgé à l'acte 2 en attendant l'acte 3)
  - [x] **Refonte « Puissance sacrée » (27 novembre 2026, test de concept en jeu)** : jauge 0 à 5, Dépenses à 3 PS et 0 énergie, 3 Auras fixes, départ selon l'arbre principal, anciennes expéditions converties. Fiche `docs/classes/PALADIN.md` (l'ancienne : `PALADIN_V2_SCEAUX.md`). À suivre : retours des testeurs et bot à 200 runs.
- [x] Chasseur : compagnon animal (Loup, Ours, Raptor) choisi au départ, Esprits animaux, Pièges, Marque de la proie ; 53 cartes illustrées, 9 sorts de barre, 27 talents, sprites animés (le Chasseur et ses 3 compagnons), et son légendaire Corde-des-anciens avec sa quête
- [x] Chaman : totems (Terre, Feu, Eau, Air), Résonance, Armes élémentaires, Réincarnation une fois par run ; 52 cartes illustrées, 10 sorts de barre, 27 talents, sprite animé, et son légendaire le Marteau des ancêtres avec sa quête
- [x] Druide : quatre formes (normale, Ours avec sa rage, Félin avec son combo, Astrale), cartes de forme qui coûtent 1 de plus hors de leur forme ; 54 cartes illustrées, 10 sorts de barre, 27 talents, sprite animé dans les 4 formes, et sa version du Bâton du Veilleur (rendre un objet à la terre)
- [x] **Druide, le Balancier (26 décembre 2026)** : l'Astrale refondue (Sorts ☀/☾, Bascule, Éclipse, départ en Forme astrale avec l'Équilibre), Convergence céleste à 3, paliers de l'Équilibre relevés, Renaissance passive ; fiche §14, `EQUILIBRAGE.md` §42.

Pour chaque classe : ses mécaniques, ses cartes et illustrations, ses sorts de barre, ses talents, son légendaire et sa quête, et son sprite.

- [x] **Talents (1er décembre 2026)** : règle des deux arbres (principal jusqu'à 7 points, secondaire à 3 au plus), les 16 talents « Quatrième emplacement » remplacés par de vrais talents, la barre de sorts à 4 emplacements avec une réserve échangeable au feu de camp, *Harmonie* (Druide) corrigée, un sort donné par les deux arbres se recharge 1 tour plus vite.

### 3.3 Les légendaires
- [x] Le légendaire forgé est gardé pour toujours (râtelier de la guilde, au-dessus du coffre dans le hall) : emporté par défaut (on peut le laisser), en plus d'un objet du coffre qui ne peut alors pas être une arme. Quand il est emporté, sa quête est déjà faite pour l'expédition
- [x] Brisemonts (Guerrier) et le Bâton du Veilleur (Mage, Démoniste) se forgent à l'acte 2
- [x] Équinoxe (Prêtre)
- [x] Sillon d'orage (Voleur)
- [x] L'Aurore ardente (Paladin) : le Reliquaire profané, puis Ossyrax et le feu de camp, ou les Veilleurs de l'Aurore et un boss secondaire d'Irem
- [x] Corde-des-anciens (Chasseur) : le Bois ancien du vieux trappeur, le Tendon des Trois Souffles, puis le feu de camp
- [x] Le Marteau des ancêtres (Chaman) : le Cercle des anciens, le Manche de Skarn, puis l'appel des éléments
- [x] Refaire la passe sur les niveaux de difficulté pour deux actes (voir l'équilibrage, §9)
- [x] Refonte de la difficulté en 10 niveaux : +2 % de PV et +1,5 % de dégâts par niveau pour tous les ennemis, +10 % de score par niveau (décembre 2026, équilibrage §33)
- [x] Ennemis normaux : +4 % de PV et +3 % de dégâts par niveau, arrondi vers le haut (5 décembre 2026, équilibrage §33.2)
- [x] Quêtes légendaires sur la carte : à partir de la difficulté 5, l'étape 1 marquée, chaque étape réussie révèle la suivante (garantie), une étape évitée arrête la quête (décembre 2026, sur `dev`)
- [ ] Récompenser la montée en difficulté (butin, badges, maîtrise de classe : issue #1)

---

## Phase 4 — Comptes et sauvegarde en ligne

- [x] Firebase : création du projet, règles de sécurité Firestore (`firestore.rules`, novembre 2026)
- [x] Connexion par pseudo + mot de passe (décidé à la place de la connexion anonyme ; un compte Google pourra s'ajouter plus tard)
- [x] Synchronisation du profil et de la run en cours (à chaque nœud), saison pour remettre à zéro
- [x] Gestion des conflits entre deux appareils (la sauvegarde en ligne gagne, sauf partie plus récente jouée sans réseau)
- [ ] Export et import de la sauvegarde (fichier ou code)
- [x] Site `/playtest/` pour les testeurs, journal des runs, page admin (stats, modération), bugs et messages, news (issue #9, novembre 2026)
- [x] Journal détaillé des combats : cartes jouées, dégâts infligés (rendus à la carte qui les pose) et reçus, sorts, potions ; bilan et tableaux dans l'admin (5 décembre 2026)

---

## Phase 5 — Finition

- [x] Sons et musique (ambiance par acte, sons des moments clés) : 31 décembre 2026, `docs/MUSIQUE.md` §14 et §15
- [x] Animations au repos : les 6 héros (avec la tenue d'ombre du Prêtre), les 5 familiers et tous les ennemis (4 images, style du feu de camp) ; arrêt sur image à l'impact. Tout nouveau sprite est animé dès sa création (direction artistique, §7)
- [ ] Poses d'action des sprites (élan avant l'attaque, coup reçu, incantation, mort qui se défait)
- [ ] Options : vitesse des animations, volume, réduction des effets
- [x] Tutoriel (novembre 2026, `src/tuto.ts`) : visite du hall (6 bulles, lancée toute seule la première fois, revue avec « ? »), tuto du combat avec le bouton « ? » de la barre du haut (10 bulles communes + 3-4 bulles de la classe jouée ; le « ? » brille jusqu'au « Compris », pour chaque classe), encart « Comment ça se joue » dans la fiche de classe (mêmes textes)
- [x] Présentation du jeu sur l'écran d'accueil (novembre 2026) : sous-titre « Un jeu de cartes et d'aventure au royaume d'Eldrava », accroche « Tomber, se relever, et rapporter le butin. » et 4 tuiles, dans le nouveau vocabulaire
- [x] Vocabulaire du jeu (novembre 2026) : passer l'interface au lexique validé (expédition, chapitre, étape, chute et relève, butin, gardien, seigneur, sbires, paquet, se déchaîne, coup final, bienfait et maléfice, rôles des classes en langage RP). « DoT » et « boss » (mot de règle dans les cartes) restent, avec le glossaire
- [ ] Polish visuel de la présentation des classes : portraits, emblèmes dessinés, mise en page plus soignée de l'écran des classes et du hall
- [ ] Disposition dédiée au téléphone (texte et cartes plus grands)
- [ ] Accessibilité (contrastes, tailles de texte, lecteurs d'écran)
- [ ] Performances sur les téléphones modestes
- [ ] Tests avec d'autres joueurs
- [x] « Flammes et butin » (21 décembre 2026, `docs/FLAMMES_ET_BUTIN.md`) : les relèves deviennent des Flammes (relève dans le même combat, Blessure, raviver le feu), tables de butin remplacées par le butin du chapitre, relances à l'or, 2 épiques par seigneur, épiques revus et 4 nouveaux

---

## Phase 6 — Sortie de la version officielle

- [ ] Définir ce qu'est la « version 1.0 » (contenu minimum)
- [ ] Numéroter les versions et tenir un journal des changements
- [ ] Passer la version stable de `dev` sur `main`
- [ ] Page d'accueil du site (présentation, captures)

---

## Plus tard

- [ ] Mode rapide (un acte, 15 à 20 minutes)
- [ ] Mode infini (les raids en boucle, difficulté croissante, meilleur score)
- [ ] Plusieurs boss possibles par acte (Sythra la Matriarche des cendres, Ekhara le Serpent de sang…)
- [ ] Nouveaux raids et nouvelles campagnes
- [ ] Classement en ligne (demanderait une vérification côté serveur contre la triche)
- [ ] Améliorer un sort de barre (feu de camp, vendeur) : prévu par le concept, à reprendre si le feu de camp paraît pauvre
- [ ] Des objets nouveaux débloqués par niveau de classe, ajoutés aux coffres et au vendeur (sans rien retirer)

---

## Technique et entretien

- [ ] Mettre à jour les actions GitHub du déploiement (avertissement sur l'ancienne version de Node.js)
- [x] Migration des sauvegardes quand leur format change (la version 2 est convertie en version 3)
- [ ] Ajouter des tests à chaque nouvelle mécanique
- [x] Suivre les bugs et les idées avec les « Issues » GitHub (voir le CLAUDE.md, §6)

---

## Questions encore ouvertes

Reprises du [concept](CONCEPT.md#19-questions-ouvertes) :
- [ ] Classes du premier prototype jouable en plus du Guerrier
- [x] Ordre de déblocage des classes → classe de départ au choix, puis déblocages au choix du joueur (reste à fixer les paliers)
- [ ] Noms de l'univers à ajuster (Eldrava, Vulkhar, Vhaeryx, Irem, Sarvok…)

---

## Idées et retours

*Ajoute ici tes idées et tes retours de partie, en vrac. On les rangera dans les phases au fur et à mesure.*

- [x] Lire les cartes plus facilement sur téléphone → police Nunito
- [x] Jouer en plein écran → bouton Plein écran et installation comme application
- [x] Rendre les attaques plus vivantes → animations de combat
- [x] Animations un peu trop rapides → ralenties
- [x] Voir ce que font les cartes épiques dans les talents → illustration, coût et effets
- [x] Passe de cohérence : aperçu avant/après des améliorations, passifs des ennemis affichés, textes d'Exécution, de Pourfendre et de la Zone de feu qui suivent les talents et l'équipement, pioche et défausse consultables, objets sans effet pour le Guerrier signalés, Potion de force et Malédiction renommées, barre du haut cliquable partout
- [x] Écran des talents plus lisible : 3 arbres en icônes (rond = passif, carré = sort de barre, cadre violet = carte épique), la fiche du talent touché à droite, et le bouton « Prendre · 1 point » qui sert de confirmation. Icônes : l'illustration d'une carte proche, ou une icône dessinée (`tools/pixel/icones_talents.py`)
- [x] Écran des classes avec les sprites : une grille (silhouette pour les classes à débloquer, « ? » pour celles en préparation) et la fiche de la classe touchée à droite, avec son bouton (commencer, jouer, débloquer)
- [ ] **À vérifier plus tard (1er décembre 2026, refonte du Prêtre et talents)** : le bot n'a pas été relancé, les joueurs du playtest testent d'abord le gameplay à la main.
  - **Mémoire arcanique** (Mage, Arcane) : j'ai choisi de garder la carte la plus chère de la main (à égalité, la première) ; à valider au jeu (la main peut monter à 6 cartes).
  - **Égide des anciens** (Prêtre) : « chaque dégât de Sort » est compté par Sort qui blesse (+1 Égide par carte), pas par coup ; voir si c'est assez fort.
  - **Retour de jeu du 1er décembre 2026 (Prêtre d'Ombre)** : la Forme d'Ombre n'arrivait jamais et la Foi ne servait pas. Corrigé : Insanité de 0 à 40 (mesure au bot : 100 et 50 → jamais, 40 → 55 % des premiers combats, 30 → 88 % ; à régler en une ligne, `MAX_INSANITY`), *Colère divine* dans le paquet de départ (Foi dépensée dans 22 combats sur 30 pour le Sacré, mais 5 à 6 sur 30 pour l'Ombre et la Discipline). **Reste à décider** : cacher la jauge de Foi quand le paquet n'a aucune carte qui la dépense ; l'**Ombrefiel** (carte à jouer une fois, puis automatique en forme) : A on garde, B Inné (toujours dans la première main), C passif pur sans carte (question posée, pas de réponse).
  - **Soins débordants et Esprit de guérison** (Prêtre, Sacré) : ils ne se contredisent pas, mais se chevauchent. Le plus fort l'emporte (moitié du soin en trop → trois quarts avec le talent → tout avec la carte), donc le talent n'ajoute plus rien une fois la carte jouée. Décidé le 1er décembre 2026 : on ne change rien (option A) et on regarde les retours. Pistes si le talent paraît inutile : B, il ajoute 1 Foi par soin qui déborde, même avec la carte ; C, il donne autre chose (+2 PV par soin, par exemple) et la carte reste seule à tout convertir.
  - **Ombrefiel** : il reste pour le combat, mais n'agit qu'en Forme d'Ombre (la fiche disait « disparaît avec la forme »).
  - **Forme d'Ombre involontaire** (Sacré ou Discipline avec 3 points d'Ombre) : aucun garde-fou, à regarder au bot et dans les retours.
  - **Chiffres non mesurés** : Insanité, Égide, ponts du Prêtre, et les 15 talents qui remplacent « Quatrième emplacement » (effets modestes : à comparer au bot, une classe à la fois).
  - **Sorts en double entre deux arbres** (décidé le 1er décembre 2026, option B) : *Coup de pied* (Voleur), *Marteau du jugement* (Paladin) et *Feindre la mort* (Chasseur) : si les deux talents sont pris, une seule copie sur la barre, mais le sort se recharge 1 tour plus vite (`kickCd`, `hammerCd`, `feignCd` dans `runGear`). À revoir si une classe a besoin de sorts vraiment différents (option A).
  - **« Puissance » et « Puissance sacrée » (Paladin)** : on ne change rien pour l'instant (option C) ; à reprendre (reformuler *Précision* et *Ailes de justice*, ou renommer la jauge) si les testeurs confondent les deux.
  - **Règle des deux arbres** : l'export du 1er décembre (231 runs, 9 joueurs) la montre peu gênante (7 runs à trois arbres, aucun 4 + 4, 2 joueurs).
- [x] **« Le début du jeu » (10 décembre 2026)** : 2 points de talent au niveau 1 puis +1 par niveau, PV des ennemis des Profondeurs par tiers (difficultés 0 à 3), déchaînement plus tard en difficulté 0, 11 épiques de talent Innées, talents pièges relevés, Prêtre (Égide en trop) et Mage (Pleine charge) revus (`EQUILIBRAGE.md` §39). Écarts entre classes à régler avec la grille de cibles (issue #6).
- [ ] …
