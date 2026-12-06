# Expédition : la Nécropole céleste

> Wipe & Loot · Fiche d'expédition · Version 1.0 (5 décembre 2026, mise en jeu : voir §12)
> Remplace l'acte bonus de 4 étapes (`ACTE_BONUS_NECROPOLE.md`, version 0.1, gardée pour mémoire).
> Les chiffres sont **indicatifs** : ils serviront de base aux premières passes du bot.

---

## 1. Les décisions (5 décembre 2026)

| Sujet | Décision |
|---|---|
| Forme | Une **nouvelle expédition** de 3 chapitres, choisie dans le hall, à côté de l'expédition actuelle (Profondeurs Ardentes → Aire de Vhaeryx → Irem). |
| Accès | Ouverte **après une première victoire contre Yzhar**, avec n'importe quelle classe (le compte entier). |
| Difficulté | **Une échelle à part** de 10 niveaux, propre à chaque classe, qui repart à 0. Mêmes pourcentages que l'expédition actuelle, **les mêmes contraintes sauf trois**, changées pour le thème des morts (§3). |
| Départ | **Un peu plus dure** : la Nécropole en difficulté 0 vaut à peu près les Profondeurs Ardentes en difficulté 2 (PV et dégâts de base des ennemis plus élevés, pas de contrainte). À mesurer au bot. |
| Quêtes légendaires | **Aucune** dans la Nécropole. Le légendaire déjà forgé est emporté depuis le râtelier, comme d'habitude. |
| Seigneurs | **Le Sonneur de glas** (chapitre I), **le Recouseur** (chapitre II), **l'Archiliche Sarvok** (chapitre III). Gruthak reste un **gardien** du chapitre II, retravaillé. |
| Inspiration | L'idée d'une citadelle volante de morts-vivants et d'une liche, **sans reprendre les quartiers ni les boss d'un raid existant** : lieux, gardiens et mécaniques sont à nous. |

---

## 2. Ambiance et histoire

> *Une citadelle d'os et de pierre noire flotte au-dessus d'Eldrava. Son maître, l'Archiliche Sarvok, attendait que les autres puissances tombent. Il ne s'attendait pas à ce qu'un champion revienne d'Irem.*

- **Couleurs :** bleu glacier, vert spectral, noir et os.
- **Ennemis :** des **morts-vivants** (tag Mort-vivant, déjà utilisé à l'acte 2) et quelques **assemblages** (tag Assemblage, nouveau).
- **Brégan le Passeur** ne va pas jusque-là : c'est **Ilvane, la dernière Veilleuse**, qui mène les champions jusqu'au premier pont et donne la bénédiction d'entrée (mêmes 8 bénédictions, textes réécrits).

### 2.1 La mécanique de toute l'expédition : le Givre de la mort

Au début de chaque combat de la Nécropole, le joueur reçoit **Givre de la mort** : **ta première carte de chaque tour coûte 1 de plus, pendant 2 tours**.
- Une **Dissipation** (Magie) l'enlève, comme les autres maléfices.
- La **Couronne de glace** (butin de Sarvok) en protège.
- Sur une carte à 0 énergie, il la fait passer à 1 : il gêne surtout les tours où l'on joue beaucoup de petites cartes.

---

## 3. La difficulté de la Nécropole

**Les 10 niveaux** reprennent ceux de l'expédition actuelle (`difficulty.ts`), avec les mêmes pourcentages (`SCALING`, `NORMAL_SCALING`) et le même bonus de score (+10 % par niveau). **Trois contraintes changent :**

| Niveau | Expédition actuelle | Nécropole |
|---|---|---|
| 1 à 5 | gardiens plus fréquents, déchaînement plus tôt, feu de camp 25 %, départ à 80 %, une relève de moins | **identiques** |
| **6** | Malédiction | **Le froid s'installe** : le Givre de la mort dure 3 tours au lieu de 2. |
| 7, 8 | or −25 % et vendeur +20 %, 2 cartes en récompense | **identiques** |
| **9** | gardiens à 1 Puissance | **Les morts se relèvent** : un sbire sur quatre (au hasard, annoncé par une pastille « ☠ Se relèvera ») revient à la moitié de ses PV la première fois qu'il meurt. |
| **10** | les seigneurs se renforcent | **Le glas presse** : la mécanique de chaque seigneur arrive un tour plus tôt (le glas, la couture, la Domination). |

- **Départ plus dur** : les ennemis de la Nécropole ont des PV et des dégâts de base calés pour qu'en difficulté 0 ils pèsent comme les Profondeurs Ardentes en difficulté 2 (environ +8 % de PV, +6 % de dégâts sur les ennemis ordinaires, +4 % et +3 % sur gardiens et seigneurs). Ce sont les chiffres des fiches de monstres ci-dessous qui portent ce surcoût, pas une règle cachée.
- **Profil** : la difficulté débloquée de la Nécropole est retenue à part, par classe (comme `difficulty` aujourd'hui).
- **Fenêtre « Les 10 niveaux »** et encadré « Ce qui t'attend » : ils montrent la liste de l'expédition choisie.

---

## 4. La carte

Même découpage que les chapitres actuels : **10 étapes par chapitre**, un coffre à l'étape 5, un feu de camp à l'étape 9, le seigneur à l'étape 10. Gardiens possibles aux étapes 6 à 8. Pas de quête légendaire, donc plus de « ? » ordinaires (événements de la Nécropole, §8).

| Nœud (étapes 2 à 8) | Part |
|---|---|
| ⚔️ Combat | 45 % |
| ❓ Événement | 30 % |
| 💰 Vendeur | 10 % |
| 🔥 Feu de camp | 7 % (en plus de l'étape 9) |
| 💀 Gardien | étapes 6 à 8 |

**Le vendeur** est un gobelin qui « a trouvé un passage » : +25 % sur les prix.

---

## 5. Chapitre I : les Ponts d'os

> *Des passerelles de vertèbres tendues au-dessus des nuages, et au bout, un clocher qui sonne pour les morts.*

### 5.1 Ennemis ordinaires

| Ennemi | Tag | PV | Cycle d'intentions | Particularité |
|---|---|---|---|---|
| **Squelette des ponts** | 💀 | 14 | Coup d'épée (6) en boucle | En groupe de 3. |
| **Archer d'os** | 💀 | 16 | Flèche (5) → Flèche (5) → Volée (3 × 3) | Reste au fond : les Attaques de mêlée lui infligent −25 % tant qu'un autre ennemi est en vie. |
| **Goule affamée** | 💀 | 24 | Griffes (7) → **Dévorer** (mange un cadavre : +8 PV, +1 Puissance) | Plus forte quand ses alliés meurent avant elle. |
| **Spectre du vent** | 👻 | 20 | Hurlement (+1 Givre de la mort) → Toucher glacé (8) | **Intangible** un tour sur deux : les Attaques ne le touchent pas, les Sorts oui. |
| **Porte-cloche** | 💀 | 30 | Coup de cloche (9) → **Sonnerie** (tous les alliés +1 Puissance) | La Sonnerie est **interruptible**. |
| **Chevalier des nuées** | 💀 | 48 | Charge (14) → Garde (+12 blocage) → Taillade (10) | Le gros danger des étapes 6 à 8. |

### 5.2 Gardiens (étapes 6 à 8, un au hasard)

- **La Sentinelle du pont** (110 PV) : un colosse d'os qui « garde le passage ». Il **retient** une carte de ta main à chaque tour (elle revient à la fin du combat). Frapper la Sentinelle pour 20 dégâts ou plus en un tour libère la carte.
- **Les Jumeaux de suaire** (2 × 60 PV) : deux spectres liés ; quand l'un meurt, l'autre se soigne de 30 et devient Enragé. Il faut les abattre au même tour ou presque.
- **Morwen, la Pleureuse** (95 PV) : ses **Lamentations** ajoutent des **Larmes** (carte-statut : injouable, Éphémère, 1 PV perdu si elle est encore en main en fin de tour) ; elle soigne ses alliés de 10.

### 5.3 Le seigneur : le Sonneur de glas

> *Un chevalier sans visage, enchaîné à une cloche plus grande qu'une maison. Chaque glas est un mort de plus.*

- **Tag :** Mort-vivant · **PV :** 240 · **La Cloche :** cible à part, **60 PV**, ne meurt pas (à 0, elle est **fêlée** et se répare en 2 tours).
- **Se déchaîne** au tour 16.
- **Question posée :** sais-tu **vider ta main** et choisir ta cible ?

| Tour | Intention |
|---|---|
| Cycle | Coup de chaîne (14) → Fauche (8 + Ralenti 1 tour) → **Glas** |
| **Glas** (tous les 3 tours) | Toutes les cartes **restées dans ta main** à la fin de ton tour gèlent : **Gelée** (elles coûtent 1 de plus jusqu'à ce que tu les joues). Le Sonneur gagne 1 Puissance par carte gelée. |
| Cloche fêlée | Si la Cloche est fêlée au moment du Glas, le **Glas est sauté** (et le Sonneur perd son tour à la réparer). |
| Sous 50 % | Il appelle 2 **Squelettes des ponts** à chaque Glas. |

- La jauge **« ⏳ Glas dans N tours »** est au-dessus de la Cloche, comme une incantation.
- Le compte à rebours du Glas est **annoncé** et vérifiable à tout moment (règle de lisibilité : ce qui pénalise doit se voir avant de jouer).

**Butin du Sonneur** (table + épique au choix, comme les autres seigneurs) : à écrire au lot 1 (une arme jumelle mêlée / incantation, une amulette, une bague, un bijou).

---

## 6. Chapitre II : les Salles d'embaumement

> *Des tables de pierre, des crochets, des fils d'argent. Ici, on ne laisse rien se perdre.*

### 6.1 Ennemis ordinaires

| Ennemi | Tag | PV | Cycle d'intentions | Particularité |
|---|---|---|---|---|
| **Momie de garde** | 💀 | 34 | Bandelettes (6 + Ralenti 1 tour) → Coup (10) | |
| **Embaumeur** | 👤 | 26 | **Embaumer** (un allié +12 blocage, +4 PV max) → Scalpel (7) | À tuer en premier. |
| **Rat de crypte** | 🐀 | 8 | Morsure (3 + Peste) | En nuée de 4 à 5. |
| **Assemblage mineur** | 🧩 | 40 | Coup de hachoir (12) → Coup de hachoir (12) → Recousu (+10 PV) | |
| **Porte-cercueil** | 💀 | 50 | Charge (13) → **Ouvrir le cercueil** (appelle une Momie de garde) | |
| **Liche novice** | 💀 | 30 | Trait de givre (9) → **Incantation : Mort lente** (+2 Givre de la mort, interruptible) | |

### 6.2 Gardiens (étapes 6 à 8, un au hasard)

- **Gruthak, l'Abomination** (230 PV), retravaillé : un test de dégâts, mais **à lui**. Il a des **coutures** : trois jauges sur sa barre de vie. Chaque couture franchie (à 75 %, 50 %, 25 % de ses PV) fait tomber un **morceau** (un ennemi de 20 PV qui se recoud à lui s'il vit 2 tours, et lui rend 30 PV). Il se déchaîne au tour 8. Nouvelle réplique : *« Encore un morceau pour la collection ! »*
- **La Matrone des bandelettes** (120 PV) : elle **emmaillote** une carte de ton paquet par tour (elle devient injouable pour le combat, comme si elle était Épuisée) ; tuer ses 2 Momies de garde rend les cartes.
- **Le Gardien du charnier** (140 PV) : il gagne 3 blocage par cadavre sur le terrain ; une carte de zone « disperse » les cadavres.

### 6.3 Le seigneur : le Recouseur

> *Un chirurgien voûté aux six bras, qui parle à ses créations comme à des enfants. Rien ne se perd chez lui : tout se recoud.*

- **Tag :** Mort-vivant · **PV :** 300 · combat avec **4 sbires** au départ (2 Momies de garde, 2 Assemblages mineurs).
- **Se déchaîne** au tour 18.
- **Question posée :** sais-tu **choisir tes cibles** ?

| Tour | Intention |
|---|---|
| Cycle | Scalpels (6 × 2) → **Couture** → Injection (soigne un sbire de 20) → **Couture** |
| **Couture** | Il **coud deux sbires vivants** en une **Abomination** qui réunit leurs PV restants et additionne leurs coups. Les deux sbires choisis sont **annoncés un tour avant** (fil d'argent entre eux, numéro « 1 » et « 2 »). |
| Pas assez de sbires | Avec moins de 2 sbires vivants, il en **sort 2 de ses cuves** (Assemblages mineurs) à la place de la Couture. |
| Pendant la Couture | Il ne se protège pas : **il subit +50 % de dégâts** le tour où il coud. |
| Sous 30 % | Il se coud **lui-même** à la plus grosse Abomination : il récupère ses PV et ses coups, et le combat se termine sur ce corps unique. |

**Butin du Recouseur** : à écrire au lot 2.

---

## 7. Chapitre III : la Cime de Sarvok

> *Au sommet, un trône taillé dans un glacier. Sarvok attend, entouré des champions morts qu'il a déjà pris.*

### 7.1 Ennemis ordinaires

| Ennemi | Tag | PV | Cycle d'intentions | Particularité |
|---|---|---|---|---|
| **Champion déchu** | 💀 | 55 | Frappe (14) → Parade (+15 blocage) → Frappe double (8 × 2) | Il **copie** le type de la dernière carte jouée (Attaque : +3 dégâts ; Compétence : +6 blocage). |
| **Gardien de glace** | 🧊 | 40 | Coup glacé (10 + Ralenti 1 tour) | Résistance (Attaques). |
| **Âme liée** | 👻 | 18 | Plainte (+1 Givre de la mort) → Drain (6, soigne Sarvok s'il est présent) | |
| **Nécromancien** | 👤 | 34 | Trait de l'ombre (9) → **Relever** (un mort revient à 50 %) | Interruptible. |
| **Wyrm d'os** | 🐉 | 70 | Souffle glacé (6 à tous) → Morsure (16) | Rare, étapes 6 à 8. |

### 7.2 Gardiens (étapes 6 à 8, un au hasard)

- **La Garde du trône** (3 × 70 PV) : trois chevaliers qui frappent ensemble ; tant que les trois vivent, ils ont 1 Puissance chacun.
- **Vaelith, la Captive de glace** (150 PV) : une championne d'autrefois prisonnière de Sarvok. Sous 50 %, elle **se libère** : le combat s'arrête, elle te donne un objet rare ou soigne 20 PV (choix). Une seule fois par expédition.
- **L'Œil de la Nécropole** (130 PV) : il montre ta **pioche des 3 prochaines cartes** et en retourne une (elle est jouée contre toi : ses dégâts te frappent, son blocage va à l'Œil).

### 7.3 Le seigneur : l'Archiliche Sarvok

Reprise de la version 0.1, avec deux changements : **la phase 1 est plus courte** (4 tours ou 12 morts-vivants) et **la Domination est annoncée un tour avant**.

- **Tag :** Mort-vivant · **PV :** 420 · **Se déchaîne** au tour 20.
- **Phase 1 : l'armée de la Nécropole** (Sarvok n'est pas ciblable) : des vagues de Squelettes (12), Goules (22) et Assemblages mineurs (40), pendant 4 tours ou jusqu'à 12 morts.
- **Phase 2 (100 à 40 %)** : Éclair de givre (18, interruptible) → Trait de l'ombre (12) → **Domination** : il s'empare de ton sort de barre le plus puissant (recharge 3 tours) et en lance une version contre toi (un sort défensif : 20 blocage pour lui ; un sort offensif : 15 dégâts). Tous les 3 tours, **Détonation de mana** : une carte au hasard de ta main est Épuisée et tu subis 6 dégâts.
- **Phase 3 (sous 40 %)** : 4 **Gardiens de glace** ; tant que 2 au moins vivent, Sarvok subit −50 % de dégâts. La Domination revient tous les 2 tours.

**Butin de Sarvok** (repris de la version 0.1 : Phylactère, Lame de la liche, Couronne de glace, Anneau du maître des morts) : ils deviennent de vrais objets, qu'on peut mettre au coffre et emporter dans les deux expéditions.

---

## 8. Les événements

Cinq par chapitre au plus, à écrire au moment de chaque lot. Premières idées :
- **La chapelle des Veilleurs** (chapitre I) : bénir une Attaque (+3 dégâts contre les Morts-vivants) ou se soigner.
- **Le chien d'os** (chapitre I) : un molosse squelette qui te suit si tu lui donnes un os (une carte retirée) : il mord 3 au début de chaque combat du chapitre.
- **La table de dissection** (chapitre II) : retirer une carte pour 0 or, ou en dupliquer une contre 10 PV max.
- **Les cuves du Recouseur** (chapitre II) : renverser une cuve (un combat de plus, une épique au bout) ou passer.
- **Le champion pris dans la glace** (chapitre III) : le libérer (combat contre Vaelith) ou prendre son arme gelée (un objet rare maudit).

---

## 9. Récompenses et progression

| Quoi | Proposition |
|---|---|
| **Fin** | Vaincre Sarvok termine l'expédition : la Nécropole s'écrase dans les nuages, écran de victoire propre. |
| **Score** | Mêmes règles ; « Vainqueur de la Nécropole » en bonus. |
| **Hauts faits** | Parcours : vaincre le Sonneur, le Recouseur, Sarvok ; gagner la Nécropole avec 3 classes, avec les 9. Exploits : faire sauter le Glas en fêlant la Cloche ; battre le Recouseur sans qu'il couse une seule Abomination ; vaincre Sarvok sans qu'il te vole un sort. Difficulté : Nécropole 1, 5 et 10. Un secret : libérer Vaelith. |
| **Carnet** | Seigneurs vaincus par expédition ; le nom de l'expédition dans les 20 dernières ; les records restent communs. |
| **Tenues** | **Givre** (déjà prévue) avec Sarvok ; deux tenues de plus, une par seigneur : **Glas** (Sonneur de glas, noir et argent) et **Suture** (Recouseur, cuir pâle et fil rouge). |
| **Archives** | Un onglet Nécropole pour ses monstres et leur lore. |

---

## 10. Ce que l'expédition teste, classe par classe (à vérifier au bot)

| Classe | Points forts | Points faibles |
|---|---|---|
| **Guerrier** | Gruthak, la Cloche (gros coups) | Le Glas si la main reste pleine |
| **Mage** | Les sbires du Recouseur (zone), Contresort sur l'Éclair de givre | Le Givre de la mort sur les petites cartes |
| **Démoniste** | Les DoT sur les Abominations (PV additionnés) | Gruthak (déchaînement court) |
| **Prêtre** | Dégâts sacrés contre les Morts-vivants, dissipation du Givre | Les coups bruts de Gruthak |
| **Voleur** | Coups finaux sur le Recouseur pendant la Couture | Les nuées de rats |
| **Paladin** | Tout le chapitre III (Morts-vivants partout) | La Cloche (Sorts peu nombreux) |
| **Chasseur** | Pièges sur les sbires avant la Couture | La Domination sur ses sorts |
| **Chaman** | Zone contre les vagues de Sarvok | Démarrage lent face au Glas |
| **Druide** | Forme astrale contre les sbires, Félin contre Gruthak | Changements de forme sous Givre |

---

## 11. Le découpage du chantier

| Lot | Contenu |
|---|---|
| **0** | Cette fiche, validée. |
| **1** | **Le socle** : choix de l'expédition dans le hall (verrouillée avant la première victoire sur Yzhar), champ de la run (`expedition`, migration de la sauvegarde), échelle de difficulté à part dans le profil (migration du profil), les 3 contraintes changées, Givre de la mort, journal et admin par expédition. **Le chapitre I complet** : 6 ennemis, 3 gardiens, le Sonneur de glas et sa Cloche, 2 à 5 événements, sprites animés, illustrations, butin. Tant que la suite n'existe pas, l'expédition se termine après le Sonneur. Hauts faits et tenue du Sonneur. |
| **2** | Le chapitre II : 6 ennemis, 3 gardiens (dont Gruthak retravaillé), le Recouseur, événements, butin, hauts faits et tenue. |
| **3** | Le chapitre III : 5 ennemis, 3 gardiens, Sarvok, événements, fin de l'expédition, hauts faits, tenue Givre, archives. |
| **4** | Équilibrage au bot (départ « comme une difficulté 2 », chaque seigneur pour les 9 classes), carnet, news. |

---

## 12. Ce qui est en jeu (5 décembre 2026, lots 1 à 4)

**Le socle.**
- Chapitres = actes 11, 12 et 13 (`ACTS`), affichés I à III (`chapterIndex`). `EXPEDITIONS` dans `acts.ts` : premier et dernier acte, seigneurs. `run.expedition = 'necropole'` (sauvegarde de la run en version 33), `expeditionOf`, `lastActOf` (remplace `LAST_ACT`).
- Hall : deux onglets « 🔥 Profondeurs Ardentes » et « 💀 Nécropole céleste » (`expeditionTabs`), le second verrouillé (bulle) tant qu'Yzhar n'est pas vaincu (`necropoleOpen`). Difficulté, « Ce qui t'attend » et la fenêtre des 10 niveaux suivent l'onglet. Pas de quête légendaire : une phrase le dit (`note-necro`) ; le légendaire forgé est emporté comme d'habitude.
- Échelle à part dans le profil (`difficultyNecro`, `lastDifficultyNecro`), `unlockedDifficulty(profile, classe, expédition)`.
- Difficulté (`difficultyMods(niveau, 'necropole')`) : mêmes pourcentages ; niveau 6 = Givre 3 tours (au lieu de la Malédiction), niveau 9 = un sbire sur quatre se relève à 50 % (`undeadRise`, au lieu de la Puissance des gardiens), niveau 10 = mécanique des seigneurs un tour plus tôt (`lordHaste`) ; le vendeur coûte 25 % de plus partout (le départ « comme une difficulté 2 »). Aucune malédiction de départ.
- **Givre de la mort** = le maléfice `impie` existant (la première carte du tour coûte 1 de plus), posé par `necroStartCombat` ; pastille « Givre N ». Objet `frostImmune` pour y échapper.
- Ilvane, la dernière Veilleuse, remplace Brégan pour la bénédiction.
- Score : seigneurs 120 / 170 / 250 points, plus 100 « Vainqueur de la Nécropole ».

**Les mécaniques** (`src/engine/necropole.ts`, réglages dans `NECRO`, ennemis dans `enemies_necropole.ts`) :
- Une intention nouvelle `{ kind: 'necro', act }` (glas, couture, injection, embaumer, dévorer, drain, relever, retourner, domination, détonation).
- Cartes **gelées** (`CardInstance.gele`) : +1 au coût (`energyCost(c, id, up, carte)`), dégelées une fois jouées.
- Chapitre I : Spectre intangible un tour sur deux (les Attaques ne passent pas), Archer protégé (−25 % aux Attaques tant qu'il a un allié), Sentinelle qui retient une carte (20 dégâts dans le tour pour la libérer), Jumeaux du suaire (le survivant +30 PV et +3 Puissance), Morwen et ses Larmes (1 PV par Larme en main en fin de tour). **Sonneur de glas** : le Glas gèle toute ta main et lui donne 1 Puissance par carte ; la **Cloche** ne meurt pas tant qu'il vit : à 0 PV elle se fêle 2 tours et le prochain Glas saute ; elle tombe avec lui.
- Chapitre II : Embaumeur (injection), Charnier (blocage par cadavre ; une carte de zone disperse les cadavres), Matrone (emmaillote une carte tant qu'une Momie vit), **Gruthak** (à 75, 50 et 25 % une couture lâche : un morceau rampe vers lui et le soigne de 30 s'il le rejoint ; déchaînement au tour 8). **Recouseur** : la Couture fusionne deux sbires en une Abomination (PV additionnés, coup = somme), il subit +50 % ce tour-là ; sous 30 % il se coud à sa plus grosse Abomination (phase 2).
- Chapitre III : Champion déchu (copie le type de ta dernière carte), Gardien de glace (résiste aux Attaques), Âmes liées, Nécromancien (relève), Wyrm d'os, Gardes du trône (Puissance partagée), **Vaelith** (gardienne ou événement : sous 50 % elle se libère, le combat est gagné, +20 PV), Œil de la Nécropole. **Sarvok** : phase 1 hors d'atteinte sur son trône, son armée arrive par vagues (4 tours, 3 au niveau 10, ou 12 morts) ; phase 2 il vole un sort de ta barre ; sous 40 %, trois Gardiens de glace se dressent (moitié des dégâts tant que deux tiennent ; un résiste aux Attaques, un aux Sorts, le dernier à rien, 28 PV, coup de 8) et il alterne Domination et Éclair de givre.
- 9 événements (3 par chapitre) : chapelle des Veilleurs, chien d'os, pont effondré ; table de dissection, cuves, apothicaire ; champion pris dans la glace, trône vide, âmes perdues.
- Butin : environ 60 objets, 9 tables de gardiens, `BOSS_LOOT` 11 à 13, armes jumelles.

**La progression** : 13 hauts faits (groupe « Nécropole céleste », plus le secret de Vaelith : `necroMarks` du combat), tenues **Glas**, **Suture** et **Givre** (une par seigneur, sans raccourci par la victoire), carnet (❄ devant la difficulté, seigneurs de la Nécropole, « Nécropole : difficulté battue »), archives (trois groupes « Nécropole · Chapitre … » et lore de chaque ennemi).

**Les dessins** : `tools/pixel/necropole.py` (32 ennemis, Ilvane, la Larme), animés par `animations.py`.

**Bot** : `simulateRun(..., expedition)` et `EXPEDITION=necropole` pour `difficulte.sim`. Mesures dans `EQUILIBRAGE.md` §34.
