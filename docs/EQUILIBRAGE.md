# L'équilibrage

> Wipe & Loot · Document vivant · Dernière passe : les talents (palier 5 à 3 points)

## 1. La méthode

On ne règle pas les chiffres « au feeling » : un **bot** joue des centaines de runs complètes avec le vrai moteur du jeu, et on regarde les résultats.

- **Le bot** (`tools/balance/bot.ts`) joue toute la run : bénédiction de Brégan, carte, combats, récompenses, vendeur, feux de camp, événements, wipes.
- **En combat**, il essaie chaque action possible (chaque carte, sur chaque cible, et chaque sort) sur une copie du combat, et garde celle qui donne le meilleur résultat : dégâts infligés, dégâts qu'il va encaisser au tour ennemi, ressources gagnées. Il joue donc correctement les 52 cartes sans règle écrite pour chacune.
- **Ses limites** : il ne regarde qu'une action à l'avance, il **ne change jamais de posture**, et il utilise mal certains outils (Cri de défi). Un bon joueur humain fera **mieux** que lui. Les chiffres ci-dessous sont donc plutôt un plancher.

**Relancer les mesures :**

```bash
npm run balance
```

Variables utiles : `RUNS=300` (nombre de runs par profil), `PROFIL="Niveau 1"` (un seul profil). Le poids de chaque talent pris seul se mesure avec :

```bash
npx vitest run --config tools/balance/vitest.config.ts --root . --silent=false tools/balance/talents.sim.ts
```

## 2. Les objectifs (difficulté 0)

| Profil | Objectif | Pourquoi |
|---|---|---|
| **Niveau 1, sans talent** | 15 à 25 % de victoire | Dur mais faisable : on apprend, on wipe, on revient plus fort. |
| **Niveau 5** | 50 à 70 % | La progression se sent nettement. |
| **Niveau 10** | 85 à 100 % | La classe est maîtrisée à la difficulté 0. Le défi vient ensuite des **niveaux de difficulté 1 à 20**. |
| **Les arbres entre eux** | Moins de 10 points d'écart au niveau 10 | Aucun arbre ne doit être le seul choix raisonnable. |

## 3. Les résultats (300 runs par profil)

| Profil | Avant | Après | Wipe au 1er essai contre Vulkhar |
|---|---|---|---|
| Niveau 1 (aucun talent) | 3 % | **19 %** | 87 % |
| Niveau 5 (Protection 3, Fureur 2) | 50 % | **70 %** | 41 % |
| Niveau 10 (Protection 5, Fureur 5) | 95 % | **99 %** | 5 % |
| Niveau 10 (Armes 5, Fureur 5) | 52 % | **93 %** | 17 % |

**Les boss secondaires au niveau 1** (wipe au premier essai) : Krâgg 78 %, Saldris 90 %, Gorlok 45 %, Brannoc 16 %, Croc-de-lave 12 %, Morvax 6 %, Cendrine, Vossk et Zhaal 0 %. Krâgg et Saldris restent les plus durs : c'est voulu (ils sont facultatifs et rapportent leur loot), mais à surveiller avec des joueurs humains.

## 4. Ce qui a changé

**Les ennemis :**

| Ennemi | Avant | Après |
|---|---|---|
| **Vulkhar** | 300 PV ; Poing de lave 14, puis 18 en phase 2 ; Éruption +4 ; chaque Rejeton absorbé soigne 15 | **225 PV** ; Poing de lave **12**, puis **15** ; Éruption **+3** ; un Rejeton soigne **10** |
| **Seigneur des cendres** | 40 PV, Boule de lave 18, Attise +3 Puissance | **36 PV**, Boule de lave **15**, Attise **+2** |
| **Krâgg** | 110 PV, Écrasement 14, Molosses 30 PV / Morsure 6 | **95 PV**, Écrasement **10**, Molosses **24 PV / Morsure 5** |
| **Saldris** | Coup de bâton 8, donne 8 blocage | Coup de bâton **6**, donne **6** blocage |
| **Gardien de lave** | +6 blocage par tour, Coup de bouclier 7 | **+4**, **5** |
| **Prêtre de la flamme** | Soin 12, Trait de feu 5, Bénédiction +2 Puissance | Soin **10**, Trait de feu **4**, Bénédiction **+1** |
| **Gorlok** | +4 blocage par Éclat, Éclat qui explose : 5 | **+3**, **4** |

**Les talents et les cartes du Guerrier :**

| Élément | Avant | Après | Constat du bot |
|---|---|---|---|
| Garde haute | 10 blocage au départ | **5** | Protection écrasait tout |
| Bouclier lourd | +2 blocage | **+1** | +13 points de victoire à lui seul |
| Rempart | 0 énergie | **1 énergie** | +28 points : trop fort pour un palier 3 |
| Dernier rempart | Soigne 25 % | **15 %** | +22 points, et c'est lui (avec Sanguinaire) qui rendait le build Protection intouchable en haute difficulté |
| Sanguinaire | 1 + 2 rage, soin 4 | **1 + 3 rage, soin 2** | +34 points |
| Frappe mortelle | 2 + 3 rage | **1 + 4 rage** | +0 point : inutile |
| Heurt de bouclier | Blocage | **Blocage + 4** | +0 point : inutile |
| Lame aiguisée | +2 | **+3** | L'arbre Armes était loin derrière |
| Entaille | Saignement 2 | **3** | idem |
| Arme lourde | +4 | **+6** | idem |
| Colère intérieure | +1 rage par tour | **+2** | ne changeait rien |
| Fureur sans fin | Rage max 15 | **+ 3 rage au départ** | rendait le bot plus faible |
| Implacable | 2 rage | **3 rage** | ne changeait rien |

Tous ces réglages sont regroupés pour pouvoir y revenir facilement : les mécaniques spéciales des ennemis sont dans `TUNING` (`src/engine/enemies.ts`).

## 5. Les niveaux de difficulté

Taux de victoire du bot (200 runs par case) :

| Difficulté | Niveau 1 | Niveau 10 (Protection + Fureur) | Niveau 10 (Armes + Fureur) |
|---|---|---|---|
| 0 | 16 % | 99 % | 94 % |
| 5 | 8 % | 96 % | 84 % |
| 10 | 4 % | 96 % | 78 % |
| 15 | 2 % | 91 % | 59 % |
| 20 | 0 % | 23 % | 17 % |

La colonne « Niveau 1 » n'est là que pour comparaison : on ne débloque la difficulté qu'en gagnant. Ce qui compte : **la difficulté 20 est dure pour tous les builds**, et chaque niveau se sent. Le build Protection + Fureur reste très confortable jusqu'à la difficulté 15 : ce sont ses soins (Sanguinaire, Dernier rempart) qui annulent l'usure. À surveiller.

Mesure : `tools/balance/difficulte.sim.ts`.

## 6. À surveiller ensuite

**Le principe :** ce n'est pas grave qu'un build soit un peu plus fort qu'un autre. Ce qu'on évite, ce sont les gros déséquilibres : un arbre ou une carte qui devient le seul choix raisonnable, ou un talent qui ne sert à rien.

- **Les postures** : le bot ne les utilise pas. Un humain qui joue bien la posture Défensive ou Berserker pourrait trouver le jeu plus facile que prévu.
- **Krâgg et Saldris** au niveau 1.
- **L'écart entre le niveau 1 et le niveau 5** reste grand (19 % → 70 %). Si les premiers joueurs trouvent les débuts frustrants, on pourra adoucir les paliers 1 à 3.
- **Vague de choc** (sort de loot) : à la limite de la « carte gratuite » (voir le concept, §6.6).
- Refaire une passe à chaque nouvelle classe.

## 7. Le Mage

Mesuré avec les mêmes objectifs que le Guerrier (200 runs par profil, difficulté 0). Le bot sait lire la Brûlure, le Gel et les charges arcaniques.

| Profil | Première version | Après réglages | Wipe au 1er essai contre Vulkhar |
|---|---|---|---|
| Niveau 1 (aucun talent) | 1 % | **11 %** | 95 % |
| Niveau 5 (Givre 3, Feu 2) | 63 % | **71 %** | 48 % |
| Niveau 10 (Givre 5, Feu 5) | 92 % | **83 %** | 33 % |
| Niveau 10 (Arcane 5, Feu 5) | 46 % | **94 %** | 27 % |

**Ce qui a changé :**

| Élément | Avant | Après | Constat du bot |
|---|---|---|---|
| PV max | 65 | **72** | Trop fragile au niveau 1 |
| Contresort | 1 énergie, interruption seule | **0 énergie, interruption + 4 dégâts** | Inutile contre Vulkhar (son Marteau ne s'interrompt pas), alors que la Charge du Guerrier sert à chaque combat |
| Trait de magie, Barrière | 6 dégâts, 5 blocage | **7, 6** | Le deck de départ manquait de dégâts : le Mage mourait plus tôt que le Guerrier contre Vulkhar |
| Boule de feu, Éclair de givre | 12 + Brûlure 3, 5 + Gel 2 | **14 + Brûlure 4, 7 + Gel 2** | idem |
| Subtilité arcanique | 1 charge | **2 charges** | L'arbre Arcane était loin derrière |
| Carapace de glace | 0 énergie, recharge 5 | **1 énergie, recharge 6** | +31 points à elle seule |
| Clignement | recharge 3 | **recharge 4** | +24 points (Vulkhar pose une Zone de feu à chaque tour) |
| Souffle ardent | 6 dégâts | **4** | +14 points |
| Souffle du dragon | Brûlure 3 | **Brûlure 2** | +18 points |
| Fracas glaciaire | 12 dégâts | **14** | −3 points : la carte épique du Givre ne servait à rien |

**À surveiller :** le Mage de niveau 1 reste un peu en dessous de l'objectif (11 % contre 15 à 25 %). C'est cohérent avec sa difficulté (⭐⭐), et le bot joue mal le contrôle (Métamorphose, Contresort au bon moment, Carapace de glace avant le Marteau) : un humain fera mieux. Vulkhar reste son mur : à revoir avec les premiers retours.

Mesures : `PROFIL="Mage" npm run balance` et `CLASSE=mage npx vitest run --config tools/balance/vitest.config.ts --root . --silent=false tools/balance/talents.sim.ts`.

## 8. Les deux actes

Depuis l'acte 2, **gagner une expédition, c'est vaincre Vulkhar puis Vhaeryx**, avec 3 wipes pour toute la run. Les chiffres ne sont donc plus comparables à ceux des sections précédentes (qui mesuraient l'acte 1 seul).

Taux de victoire du bot (150 runs par profil, difficulté 0) :

| Profil | Vulkhar vaincu (acte 2 atteint) | Run gagnée | Wipe au 1er essai contre Vhaeryx |
|---|---|---|---|
| Guerrier niveau 1 | 19 % | 3 % | 89 % |
| Guerrier niveau 5 | 72 % | 30 % | 68 % |
| Guerrier niveau 10 (Protection + Fureur) | 99 % | 73 % | 40 % |
| Guerrier niveau 10 (Armes + Fureur) | 93 % | 74 % | 35 % |
| Mage niveau 1 | 9 % | 0 % | — |
| Mage niveau 5 | 71 % | 27 % | 64 % |
| Mage niveau 10 (Givre + Feu) | 83 % | 64 % | 37 % |
| Mage niveau 10 (Arcane + Feu) | 92 % | 73 % | 42 % |

**Les réglages de l'acte 2** sont détaillés dans sa fiche (§11) : Vhaeryx allégé (420 → 320 PV), le trash et les boss secondaires renforcés.

**À surveiller :**
- **Vhaeryx** reste le gros verrou de la run. C'est voulu (boss de fin d'acte), mais à revoir avec les premiers joueurs.
- **Les boss secondaires de l'acte 2** restent plus faciles que ceux de l'acte 1 pour un personnage de niveau 10 : le joueur arrive avec tout son butin.

Mesures : `npm run balance` et `tools/balance/vhaeryx.sim.ts` (les morts contre Vhaeryx).

## 9. Les niveaux de difficulté sur deux actes

La première courbe (§5) avait été réglée pour l'acte 1 seul. Avec deux actes, elle s'effondrait en haut : 0 à 9 % de victoires au niveau 20, surtout à cause du niveau 17 (plus aucun wipe, avec deux boss de fin d'acte à passer).

**Ce qui a changé :**

| Niveau | Avant | Après |
|---|---|---|
| 8 et 9 | Ennemis normaux, puis boss secondaires : +15 % de dégâts | **+10 %** (ces contraintes pèsent sur tous les combats des deux actes) |
| 16 | Vulkhar : +20 % de PV | **Les boss de fin d'acte : +15 % de PV** |
| 17 | Plus aucun wipe autorisé | **Les boss de fin d'acte infligent +10 % de dégâts** (il reste 1 wipe, depuis le niveau 12) |
| 18 | Boss secondaires : 2 Puissance | **1 Puissance** |
| 19 | Ennemis normaux : 1 Puissance | **+10 % de PV en plus (20 % au total)** |
| 20 | Vulkhar : 2 Puissance, enrage 3 tours plus tôt | **Les boss de fin d'acte : 2 Puissance, enrage 2 tours plus tôt** |

**Taux de victoire du bot** (personnages de niveau 10, 80 à 100 runs par case ; entre parenthèses, la part des runs qui atteignent l'acte 2) :

| Difficulté | Guerrier Protection + Fureur | Guerrier Armes + Fureur | Mage Givre + Feu | Mage Arcane + Feu |
|---|---|---|---|---|
| 0 | 70 % (99 %) | 78 % (94 %) | 64 % (84 %) | 71 % (90 %) |
| 5 | 66 % (98 %) | 60 % (83 %) | 55 % (79 %) | 60 % (88 %) |
| 10 | 70 % (98 %) | 46 % (81 %) | 44 % (66 %) | 40 % (75 %) |
| 15 | 59 % (90 %) | 41 % (63 %) | 33 % (58 %) | 28 % (60 %) |
| 17 | 31 % (76 %) | 16 % (44 %) | 20 % (47 %) | 11 % (48 %) |
| 20 | 14 % (44 %) | 7 % (29 %) | 14 % (32 %) | 4 % (27 %) |

Chaque niveau se sent, et le niveau 20 reste le défi ultime. Le bot est un plancher : un joueur humain qui maîtrise sa classe fera mieux.

**À surveiller :** le Mage Arcane est le plus en difficulté en haut de l'échelle (sa Surcharge coûte cher quand tout frappe plus fort), et le Guerrier Protection reste le plus confortable.

Mesure : `tools/balance/difficulte.sim.ts` (variables `RUNS` et `NIVEAUX`).

## 10. Le Démoniste

Mesuré sur la run complète (actes 1 et 2), difficulté 0, 100 runs par profil.

| Profil | Première version | Après réglages | Vulkhar vaincu (acte 2 atteint) |
|---|---|---|---|
| Niveau 1 | 0 % | 0 % | 22 % |
| Niveau 5 (Affliction 3, Destruction 2) | 2 % | **27 %** | 98 % |
| Niveau 10 (Affliction 5, Destruction 5) | 1 % | **46 %** | 95 % |
| Niveau 10 (Démonologie 5, Destruction 5) | 2 % | **55 %** | 99 % |

C'est un cran en dessous du Guerrier et du Mage au niveau 10 (64 à 74 %) : c'est cohérent avec sa difficulté (⭐⭐⭐), et le bot joue mal ce qui demande de prévoir (gérer ses PV et ses éclats sur toute la run).

**Ce qui a changé :**

| Élément | Avant | Après | Constat du bot |
|---|---|---|---|
| PV max | 70 | **74** | Il se blesse lui-même avec ses pactes |
| Diablotin, Rôdeur du néant | 3 dégâts, 4 blocage | **4, 5** | Le familier pesait trop peu |
| Trait de l'ombre, Garde sombre, Siphon d'âme | 6, 5, 5 | **7, 6, 7** | Le deck de départ manquait de dégâts : il laissait 104 PV à Vulkhar en mourant, contre 53 pour le Mage |
| Corruption | DoT 3 | **DoT 4** | idem |
| Corruption améliorée, Démon robuste, Trait de l'ombre amélioré, Dévastation | +1, +1, +2, +2 | **+2, +2, +3, +3** | Le niveau 10 ne progressait presque pas par rapport au niveau 5 |
| Peau démoniaque, Lien du maître, Maître invocateur | +6 PV, 1 blocage, agit 1 fois | **+10 PV, 3 blocage, agit 2 fois** | L'arbre Démonologie était le plus faible |
| Seigneur infernal | 10 dégâts | **12** | idem |
| Malédiction de lignée | Le familier retourné garde ses bonus ; le Rôdeur protège Vhaeryx | **Sans ses bonus ; le Rôdeur ne protège plus personne** | La plus dure des Malédictions de lignée (déjà signalée dans la fiche) |

**Le bot :** il ne voit qu'une action à l'avance, il n'aurait jamais lancé Pacte de sang. Il le lance donc quand il n'a plus d'énergie, qu'il a une carte jouable et plus de 45 % de ses PV. Il prend le Rôdeur du néant contre les boss, et il garde la Pierre d'âme pour eux. Prendre le Rôdeur contre les boss a été le plus gros changement : 2 % → 30 % au niveau 5.

**À surveiller :** Vhaeryx reste son combat le plus dur (48 à 76 % de wipe au premier essai), et l'arbre Affliction est un peu derrière Démonologie.

## 11. Le Prêtre

Mesuré sur la run complète (actes 1 et 2), difficulté 0, 100 runs par profil.

| Profil | Première version | Après réglages | Vulkhar vaincu (acte 2 atteint) |
|---|---|---|---|
| Niveau 1 | 2 % | **8 %** | 31 % |
| Niveau 5 (Discipline 3, Sacré 2) | 10 % | **15 %** | 61 % |
| Niveau 10 (Discipline 5, Sacré 5) | 44 % | **63 %** | 96 % |
| Niveau 10 (Ombre 5, Sacré 5) | 29 % | **53 %** | 95 % |

**Ce qui a changé :**

| Élément | Avant | Après | Constat du bot |
|---|---|---|---|
| Égide sacrée (sort de départ) | 1 énergie, 8 Égide | **0 énergie, 5 Égide** | Comme Charge, Contresort et Pacte de sang, le sort de départ doit servir à chaque combat. À 8 Égide gratuite, le Prêtre écrasait tout (80 % au niveau 10) |
| Châtiment, Prière de garde, Murmure de douleur | 6, 5, DoT 3 | **7, 6, DoT 4** | Le même renfort de départ que les autres classes |
| Égide améliorée, Soins améliorés, Douleur améliorée | +2, +2, +1 | **+3, +3, +2** | Les premiers paliers pesaient trop peu |

**À surveiller :** le niveau 5 reste un peu bas par rapport aux autres classes, et l'Égide persistante avec Lumière persistante et Âme inébranlable (signalée dans la fiche) n'a pas encore été vue sur des combats très longs.

## 12. Le Voleur

Mesuré sur la run complète (actes 1 et 2), difficulté 0, 50 runs par profil.

| Profil | Première version | Après réglages | Vulkhar vaincu (acte 2 atteint) |
|---|---|---|---|
| Niveau 1 | 2 % | **0 %** | 4 % |
| Niveau 5 (Assassinat 3, Combat 2) | 8 % | **16 %** | 56 % |
| Niveau 10 (Assassinat 5, Combat 5) | 78 % | **72 %** | 86 % |
| Niveau 10 (Finesse 5, Combat 5) | 48 % | **66 %** | 80 % |

**Ce qui a changé :**

| Élément | Avant | Après | Constat du bot |
|---|---|---|---|
| Esquive, Éviscération (départ) | 5 blocage, 4 + 5 par point | **6 blocage, 4 + 6 par point** | Le même renfort de départ que les autres classes ; le niveau 5 était trop bas |
| Maître de la discrétion | +3 | **+4** | L'arbre Finesse était derrière Assassinat |
| Vendetta (épique) | coût 1 (0 améliorée) | **coût 2 (1 améliorée)** | Avec Impitoyable, l'Assassinat dépassait 80 % au niveau 10 |

**Le bot :** il valorise les points de combo, le Camouflage tant qu'il lui reste une Ouverture en main, le Poison posé et le Poison d'arme. Il prend toujours Sillon d'orage chez Ventor.

**À surveiller :** le niveau 1 est au plancher (0 à 2 %), comme le Démoniste. Le Voleur encaisse mal les longs combats (pression continue) : Vhaeryx et Vulkhar sont ses murs. Seigneur des ombres avec Égorgement, et Ambidextrie experte avec les gros finishers, restent à surveiller sur des runs de joueurs.

## 13. Le Paladin

Mesuré sur la run complète (actes 1 et 2), difficulté 0, 50 runs par profil.

| Profil | Première version | Après réglages | Vulkhar vaincu (acte 2 atteint) |
|---|---|---|---|
| Niveau 1 | 4 % | **2 %** | 14 % |
| Niveau 5 (Vindicte 3, Sacré 2) | 30 % | **22 %** | 68 % |
| Niveau 10 (Vindicte 5, Sacré 5) | 100 % | **72 %** | 96 % |
| Niveau 10 (Protection 5, Sacré 5) | 100 % | **78 %** | 92 % |

**Ce qui a changé** (le détail est dans la fiche, §12) :

| Élément | Avant | Après | Constat du bot |
|---|---|---|---|
| Jugement | recharge 2, 4 dégâts sans Sceau ; droiture 10 | **recharge 3, 6 sans Sceau ; droiture 12** | Avec Jugements rapides, Sceaux bénis et Vengeance divine, un Jugement par tour faisait plus que doubler le niveau 5 |
| Imposition des mains | 50 % des PV, quand on veut | **sous 30 % des PV, soigne 30 %** | Un grand soin à chaque combat : à lui seul +20 % de victoires |
| Verdict des cieux | coût 2, 12 × 2 | **coût 3 (2), 8 × 2** | Le bot le jouait presque à chaque tour (deck fin) : 36 dégâts et un Jugement pour 2 énergie |
| Avatar de lumière | coût 2, soins +50 %, soin entier en dégâts | **coût 3 (2), +25 %, la moitié en dégâts** | Il faisait passer Sacré 4 → 5 de 38 % à 83 % |
| Bouclier du croisé | 20 blocage, renvoi 6 | **18 blocage, renvoi 6, Épuisé** | Seul, il faisait passer le niveau 1 de 3 % à 43 % |
| Lumière améliorée, Lumière bénie | soins +2 ; ½ du soin en blocage | **cartes de soin +2 ; ¼ en blocage** | Les petits soins du Sceau de lumière en profitaient à chaque Attaque |
| Bouclier amélioré, Vengeance divine, Bouclier divin | +2 ; +6 ; recharge 6 | **+1 ; +4 ; recharge 7** | Les derniers points de trop au niveau 10 |

**Le bot :** il valorise chaque Sceau actif (5), l'Aura (8), la Censure posée et la Consécration à venir. Il prend la Lame ternie au Reliquaire et rallume toujours l'Aurore ardente au feu de camp.

**À surveiller :** Protection + Sacré reste un peu au-dessus de la cible (78 %) : c'est la classe ⭐ la plus facile, c'est attendu. À regarder sur des runs de joueurs : Double sceau avec Verdict des cieux (deux Jugements gratuits), Juste châtiment après un gros tour de blocage, et la Censure qui ne diminue pas dans les longs combats.

---

## 14. Les talents : le palier 5 à 3 points (novembre 2026)

**La décision** (`CONCEPT.md` §9) : le palier 5 coûte 3 points, un arbre complet en coûte 7, et deux arbres complets deviennent impossibles. Une carte épique doit donc valoir environ 3 talents des paliers 1 à 4, soit **+15 à +25 points** de victoire du bot. La règle est codée (`tierCost` dans `talents.ts`) ; les anciennes sauvegardes 5 + 5 deviennent 7 + 3 au chargement.

**La mesure** (200 runs par build, difficulté 0, option A à chaque palier, mêmes graines) : pour chaque arbre, la carte épique est comparée à 3 talents des paliers 1 à 4, sur la même base (paliers 1 à 4 de l'arbre + 3 paliers d'un autre). Seules 7 cartes épiques sur 18 valent 3 points : Frappe mortelle, Sanguinaire, Seigneur infernal, Égide des anciens, Frénésie meurtrière, Avatar de lumière, Verdict des cieux. Le diagnostic des 11 autres et les pistes sont dans les fiches de classe (§11, « Carte épique à revoir »). Trois arbres sont faibles dans leur ensemble : Arcane, Destruction, Assassinat.

**Le bot, corrigé :** il ne jouait **jamais** la Forme d'Ombre (elle passe par `c.shadowForm`, pas par `c.powers`). Elle vaut maintenant un Pouvoir posé (8). Effet sur le Prêtre (100 runs) :

| Profil | Avant la correction | Après |
|---|---|---|
| Niveau 10 (Discipline 5, Sacré 5) | 63 % | 63 % |
| Niveau 10 (Ombre 5, Sacré 5) | 53 % | **37 %** |

Les 53 % de l'Ombre (§11) étaient donc flatteurs : ils venaient d'un bot qui ne basculait jamais. Jouée, la Forme d'Ombre coûte cher avec le Sacré (soins divisés par deux, plus de Foi). C'est à reprendre avec la carte (fiche du Prêtre, §11).

**Autre limite connue :** le bot ne valorise pas Ténèbres (Voleur), dont l'effet ne joue qu'aux combats suivants.

**Le niveau 10 avec la règle** (profils passés de 5 + 5 à 7 + 3, 50 runs, difficulté 0 ; à ±7 points près). Avant : les chiffres des §§ précédents.

| Profil (7 + 3) | Avant (5 + 5) | Après |
|---|---|---|
| Guerrier Protection / Fureur | 64-74 % | **54 %** |
| Guerrier Armes / Fureur | 64-74 % | **58 %** |
| Mage Givre / Feu | 64-74 % | **36 %** |
| Mage Arcane / Feu | 64-74 % | **46 %** |
| Démoniste Affliction / Destruction | 46 % | **34 %** |
| Démoniste Démonologie / Destruction | 55 % | **64 %** |
| Prêtre Discipline / Sacré | 63 % | **58 %** |
| Prêtre Ombre / Sacré | 37 % (bot corrigé) | **34 %** |
| Voleur Assassinat / Combat | 72 % | **30 %** |
| Voleur Finesse / Combat | 66 % | **24 %** |
| Paladin Vindicte / Sacré | 72 % | **74 %** |
| Paladin Protection / Sacré | 78 % | **30 %** |

**Ce qu'on en tire :** les builds dont la carte épique gardée est forte tiennent (Démonologie, Vindicte, Armes, Discipline) ; ceux qui perdaient une épique forte du deuxième arbre chutent (Voleur : Frénésie meurtrière ; Paladin Protection : Avatar de lumière). C'est l'effet attendu : la passe sur les cartes épiques faibles (fiches de classe, §11) et sur les arbres Arcane, Destruction et Assassinat doit les ramener vers la cible.

**Voleur, cartes épiques (novembre 2026).** Diagnostic (200 runs) : Combat 7 + Finesse 3 = 79 %, Combat 7 + Assassinat 3 = 54 %, Assassinat 7 + Combat 3 = 33 %, Finesse 7 + Combat 3 = 22 %. Le bot n'y est pour rien (valeur du Camouflé et poids des récompenses testés : pas d'écart au-delà de ±5).

| Carte | Avant | Après | Valeur de la carte |
|---|---|---|---|
| Vendetta | coût 2 (1) | **coût 1 (0)** | +5 → **+17** |
| Seigneur des ombres | Camouflé à chaque tour | **+50 % aux Attaques tant que tu es Camouflé** | −1 → **+20** |

Profils du banc (100 runs) : Voleur niveau 10 Assassinat 7 + Combat 3 : 30 → **45 %** ; Finesse 7 + Combat 3 : 24 → **50 %**. Restent les paliers 1 à 4 d'Assassinat et de Finesse (fiche du Voleur, §11).

**Voleur, paliers (novembre 2026).** Finesse meurtrière : +3 par point de combo pour tous les finishers qui frappent (Assassinat 7 + Combat 3 : 45 → 55 % ; Combat 7 + Assassinat 3 : 54 → 64 %). Maître de la discrétion : aussi sur Coup dans le dos (Finesse 7 + Combat 3 : 43 → 51 %). Banc (100 runs) : Assassinat 7 + 3 **55 %**, Finesse 7 + 3 **49 %**, Combat 7 + Finesse 3 ≈ 80 % (accepté).

**Les arbres de chaque classe (novembre 2026).** Consigne : des arbres à peu près équivalents dans chaque classe, sans chercher la perfection ; une classe peut rester un peu plus forte qu'une autre. Diagnostic (150 runs, chaque arbre à 7 points avec son meilleur complément à 3) :

| Classe | Avant | Après |
|---|---|---|
| Guerrier | Armes 71 · Fureur 57 · Protection 71 | inchangé (acceptable) |
| Mage | Arcane 27 · Feu 55 · Givre 24 | Arcane **58** · Feu 55 · Givre **63** |
| Démoniste | Affliction 9 · Démonologie 48 · Destruction 19 | Affliction **66** · Démonologie 59 · Destruction **65** |
| Prêtre | Discipline 57 · Ombre 45 · Sacré 63 | Discipline 57 · Ombre **74** · Sacré 63 |
| Paladin | Protection 53 · Sacré 58 · Vindicte 65 | Protection **73** · Sacré 58 · Vindicte 65 |
| Voleur | Assassinat 33 · Combat 79 · Finesse 22 | Assassinat **55** · Combat 80 · Finesse **49** |

**Mage :** Fracas glaciaire (Gel 3 sur la cible, puis 8 dégâts à tous, doublés sur chaque ennemi fracassable), Tempête arcanique (ne consomme plus les charges), Subtilité arcanique (3 charges), Stabilité (+3 par charge au lieu de +2).

**Démoniste :** Tempête d'afflictions (coût 1, prolonge les DoT), Cataclysme de l'âme (ne dépense plus les éclats, 5 par éclat possédé), Corruption améliorée (tous les DoT +2), Contagion naturelle (DoT +1 tour), Trait de l'ombre amélioré (+5). Le bot n'utilise pas Amplifier la malédiction : l'Affliction se mesure avec Spirale mortelle (palier 3 B).

**Prêtre :** Forme d'Ombre (coût 1 (0), tick immédiat des DoT, Sorts d'Ombre +50 %, DoT +2, soins −25 % au lieu de −50 %, la Foi reste). Mesuré avec les choix des profils du bot (Ombre avec le palier 3 B), pas avec l'option A partout.

**Paladin :** Bouclier du croisé n'est plus Épuisé (12 blocage, renvoi de 4 dégâts, 2 PV). Non Épuisé avec ses anciens chiffres, il portait la Protection à 89 %.

**Le banc au niveau 10 après tout le chantier** (profils 7 + 3, 100 runs, difficulté 0) — tous dans la cible de 50 à 75 % (à ±5 près) :

| Classe | Profil 1 | Profil 2 |
|---|---|---|
| Guerrier | Protection 7 + Fureur 3 : 56 % | Armes 7 + Fureur 3 : 53 % |
| Mage | Givre 7 + Feu 3 : 74 % | Arcane 7 + Feu 3 : 58 % |
| Démoniste | Affliction 7 + Destruction 3 : 71 % | Démonologie 7 + Destruction 3 : 69 % |
| Prêtre | Discipline 7 + Sacré 3 : 54 % | Ombre 7 + Sacré 3 : 71 % |
| Voleur | Assassinat 7 + Combat 3 : 55 % | Finesse 7 + Combat 3 : 49 % |
| Paladin | Vindicte 7 + Sacré 3 : 71 % | Protection 7 + Sacré 3 : 70 % |

---

## 15. Les trois actes (acte 3, lot 5)

> **Attention :** ces mesures ont été faites **avant** la réforme des talents (§14 : palier 5 à 3 points). Les profils de niveau 10 étaient alors en 5 + 5 ; elles sont à refaire avec les profils 7 + 3.

Depuis l'acte 3, **gagner une expédition, c'est vaincre Vulkhar, Vhaeryx puis Yzhar**, toujours avec 3 wipes pour toute la run. Les chiffres ne sont donc plus comparables à ceux des sections précédentes (deux actes).

**Yzhar d'après sa fiche était infaisable pour le bot :** 84 à 100 % de wipe au premier essai avec des personnages de niveau 10, et 0 à 20 % de runs gagnées. Les morts venaient du Corps : avec −75 % de dégâts, ses 340 PV en valaient 1 360, et les Tentacules oculaires restés en jeu achevaient les classes fragiles. Ce qui a changé (détail dans la fiche de l'acte 3, §12) : Corps à 260 PV, Carapace à −50 % (les dégâts dans le temps passent dessous), Tentacules oculaires qui se ferment avec l'Œil (1 tous les 2 tours, 3 au plus), Rayon 8, Regard sombre 10, Coup de tentacule géant 12, Murmures +2 Folie, Tentacule géant de 30 PV qui frappe à 10, 1 à la fois, tous les 3 tours.

**Yzhar seul** (`tools/balance/yzhar.sim.ts` : le combat rejoué avec les PV pleins, sur 15 runs réelles du bot de niveau 10) :

| Classe | Fiche | Après réglages |
|---|---|---|
| Guerrier | 3 / 15 | **13 / 15** |
| Mage | 0 / 15 | **10 / 15** |
| Voleur | 2 / 15 | **13 / 15** |
| Paladin | 1 / 15 | **10 / 15** |
| Prêtre | — | **11 / 15** |
| Démoniste (Démonologie) | — | **6 / 15** |
| Démoniste (Affliction) | — | **1 / 15** |

**La run complète** (40 runs par profil, difficulté 0) :

| Profil | Vulkhar vaincu | Vhaeryx vaincu | Run gagnée |
|---|---|---|---|
| Guerrier niveau 1 / 5 | 15 % / 70 % | 5 % / 35 % | 0 % / **20 %** |
| Guerrier niveau 10 (Protection + Fureur) | 98 % | 63 % | **58 %** |
| Guerrier niveau 10 (Armes + Fureur) | 98 % | 78 % | **58 %** |
| Mage niveau 1 / 5 | 13 % / 70 % | 3 % / 35 % | 0 % / **15 %** |
| Mage niveau 10 (Givre + Feu) | 88 % | 70 % | **48 %** |
| Mage niveau 10 (Arcane + Feu) | 100 % | 83 % | **40 %** |
| Démoniste niveau 1 / 5 | 33 % / 100 % | 0 % / 23 % | 0 % / **5 %** |
| Démoniste niveau 10 (Affliction + Destruction) | 95 % | 40 % | **5 %** |
| Démoniste niveau 10 (Démonologie + Destruction) | 100 % | 65 % | **23 %** |
| Voleur niveau 1 / 5 | 3 % / 58 % | 0 % / 15 % | 0 % / **0 %** |
| Voleur niveau 10 (Assassinat + Combat) | 83 % | 70 % | **60 %** |
| Voleur niveau 10 (Finesse + Combat) | 83 % | 70 % | **48 %** |
| Prêtre niveau 1 / 5 | 28 % / 65 % | 8 % / 15 % | 8 % / **13 %** |
| Prêtre niveau 10 (Discipline + Sacré) | 95 % | 55 % | **50 %** |
| Prêtre niveau 10 (Ombre + Sacré) | 100 % | 70 % | **65 %** |
| Paladin niveau 1 / 5 | 15 % / 70 % | 3 % / 25 % | 3 % / **15 %** |
| Paladin niveau 10 (Vindicte + Sacré) | 98 % | 73 % | **63 %** |
| Paladin niveau 10 (Protection + Sacré) | 93 % | 78 % | **63 %** |

**Les niveaux de difficulté** (personnages de niveau 10, 25 runs par case ; entre parenthèses, l'acte 2 atteint) :

| Difficulté | Guerrier Protection + Fureur | Guerrier Armes + Fureur | Mage Givre + Feu | Mage Arcane + Feu |
|---|---|---|---|---|
| 0 | 64 % (96 %) | 52 % (96 %) | 40 % (84 %) | 32 % (100 %) |
| 10 | 40 % (92 %) | 36 % (88 %) | 36 % (68 %) | 8 % (72 %) |
| 15 | 28 % (80 %) | 12 % (64 %) | 16 % (48 %) | 8 % (52 %) |
| 20 | 4 % (40 %) | 4 % (36 %) | 8 % (32 %) | 0 % (12 %) |

La courbe garde sa forme : chaque palier se sent, et le niveau 20 reste le défi ultime. Les contraintes « boss de fin d'acte » (niveaux 16, 17, 20) s'appliquent aussi à Yzhar.

**Le bot :** il se met à couvert sous le Regard sombre, vise en priorité les Tentacules intérieurs quand il est avalé, garde ses DoT pour le boss plutôt que pour les adds, et choisit dans les événements d'Irem (il prend la purification des Veilleurs avec le Paladin).

**À surveiller :**
- **Le Démoniste Affliction** tombe très bas (5 %). Le journal montre un bot qui arrive au Corps avec peu de PV, que la Folie fait tomber en Crise, et qui joue défensif. C'est en partie une faiblesse du bot (il ne voit qu'une action à l'avance), mais c'est la classe à regarder en premier sur des runs de joueurs. Le Démoniste ⭐⭐⭐ a le droit d'être un cran en dessous, pas autant.
- **Le Mage** a peu de PV max dans les runs du bot (55 à 80) : Vhaeryx et Yzhar sont ses murs.
- **La Folie** fait perdre des tours entiers contre Yzhar (+1 par tour, Murmures, Tentacules). C'est le cœur de l'acte, mais à surveiller avec des joueurs.

Mesures : `npm run balance` (tous les bancs), `tools/balance/yzhar.sim.ts` (Yzhar seul, variable `CLASSES`), `tools/balance/difficulte.sim.ts`.

## 16. Les armes jumelles (novembre 2026)

Chaque arme de boss existe en mêlée et en incantation (`CONCEPT.md` §12.2). Les classes de Sorts ne tombent plus sur des armes inutiles. Mesure rapide, 30 runs, difficulté 0, profils 7 + 3 du bot :

| Profil | Avant | Après |
|---|---|---|
| Prêtre niveau 1 | 7 % | 7 % |
| Prêtre niveau 5 (Discipline 3, Sacré 2) | 17 % | 33 % |
| Prêtre niveau 10 (Discipline 7, Sacré 3) | 67 % | 73 % |
| Prêtre niveau 10 (Ombre 7, Sacré 3) | 67 % | 83 % |
| Mage niveau 10 (Givre 7, Feu 3 / Arcane 7, Feu 3) | — | 50 % / 47 % |

Les classes de Sorts gagnent environ 5 à 15 points (30 runs : marge d'erreur large). Le Prêtre passe un peu au-dessus de la cible au niveau 10. À reprendre dans l'équilibrage des trois actes avec les talents en 7 + 3, prévu en priorité.

---

## 17. Le Chasseur (novembre 2026)

Mesuré sur la run complète (trois actes, Yzhar compris), difficulté 0, 50 runs par profil, profils 7 + 3. Le bot garde le Loup (le compagnon par défaut).

| Profil | Première version | Après réglages | Vulkhar / Vhaeryx vaincus |
|---|---|---|---|
| Niveau 1 | 4 % | **4 %** | 38 % / 6 % |
| Niveau 5 (Bêtes 3, Survie 2) | 34 % | **34 %** | — |
| Niveau 10 (Bêtes 7, Survie 3) | 42 % | **48 %** | 96 % / 82 % |
| Niveau 10 (Précision 7, Bêtes 3) | 42 % | **50 %** | 100 % / 84 % |
| Niveau 10 (Survie 7, Bêtes 3) | 68 % | **56 %** | 100 % / 88 % |

**Les cartes épiques** (même build sans le palier 5 : 32 %, 32 % et 26 %) :

| Carte | Première version | Après réglages | Ce qui a changé |
|---|---|---|---|
| Fureur primitive | +10 | **+16** | coût 2 (1) → **1 (0)** |
| Tir du cœur | +10 | **+18** | il **Marque** la cible (le bot jouait rarement Marque de la proie avant) |
| Champ de pièges | +42 | **+30** | 3 Pièges → **2 Pièges, coût 1 (0), Épuisé** |

**Le bot :** il valorise les Pièges posés (selon le nombre d'ennemis), l'Esprit actif, la Marque sur un ennemi vivant, le Loup spectral et les bonus du compagnon. Il vise avec Tir arcanique, Flèche muselière et Flèche apaisante, prend le Bois ancien chez le trappeur et façonne toujours l'arc au feu de camp.

**À surveiller :**
- **Le niveau 5 (34 %)** est un peu au-dessus de la cible (15-30 %) : le Loup fait 5 dégâts gratuits par tour dès le départ, et Piégeur né fait exploser un Piège à chaque combat. Les joueurs diront si le début de run est trop facile.
- **Champ de pièges** reste la carte épique la plus forte (+30). L'arbre Survie complet (56 %) reste quand même au niveau des autres classes.
- **L'Ours et le Raptor** ne sont pas mesurés par le bot. Le Loup est sans doute le meilleur choix pour lui, ce qui est à vérifier avec des joueurs.

---

## 18. Le Druide (novembre 2026)

Mesuré sur la run complète (trois actes), difficulté 0, 50 runs par profil, profils 7 + 3.

| Profil | Première version | Après réglages | Vulkhar / Vhaeryx vaincus |
|---|---|---|---|
| Niveau 1 | 0 % | **4 %** | 40 % / 8 % |
| Niveau 5 (Équilibre 3, Restauration 2) | 4 % | **18 %** | 84 % / 52 % |
| Niveau 10 (Équilibre 7, Restauration 3) | 16 % | **44 %** | 100 % / 82 % |
| Niveau 10 (Combat farouche 7, Restauration 3) | 2 % | **44 %** | 96 % / 52 % |
| Niveau 10 (Restauration 7, Équilibre 3) | 16 % | **46 %** | 94 % / 70 % |

**Ce qui a changé :**
- **Le bot** ne lançait jamais Sève vitale : il ne voit qu'une action à l'avance, et +2 énergie ne rapporte rien tout de suite. Comme pour le Pacte de sang, il la lance maintenant quand une carte de sa main devient jouable grâce à elle. À lui seul, ce réglage fait passer le niveau 10 de 10-16 % à 25-35 %.
- **La base :** Colère 7 dégâts, Sève vitale recharge 3, Forme d'ours +3 Robustesse. Le niveau 1 passe de 0 % à 4 %.
- **L'arbre farouche :** la rage de l'Ours ne servait presque à rien. Le talent Rage instinctive la transforme en blocage à la fin du tour, et Férocité donne +2. Cœur sauvage coûte 1 et donne aussi +3 blocage en Félin, comme le prévoit la fiche.
  - Essayé puis écarté : le blocage de rage pour tous les Druides. L'Ours devenait le choix de tous les arbres, avec 50 % au niveau 5 et 80 % au niveau 10.
- **L'arbre Équilibre :** Convergence céleste coûte 1 (0 améliorée).

**Le bot :** il change de forme quand sa main le demande. Chaque carte de la forme active en main vaut un peu, un Sort vaut un peu plus en Astrale, une Attaque un peu plus en Félin. Il valorise la rage, le combo, Rôder, Fureur du tigre, les Sylvains, Tranquillité et Renaissance (contre un boss). Il lie toujours le Bâton du Veilleur en rendant le premier objet porté.

**À surveiller :**
- **Le Druide ⭐⭐⭐ reste un cran en dessous** des autres classes au niveau 10 (44-46 %, contre 48-65 %). C'est accepté pour une classe difficile, et le bot joue mal les changements de forme (il ne voit qu'une action à l'avance).
- **Les mesures varient beaucoup d'une fois à l'autre** pour le Druide : 14 à 24 % pour le même profil farouche avant les réglages. Il faudra le vérifier avec des joueurs.

---

## 19. Le Chaman (novembre 2026)

Mesuré sur la run complète (trois actes), difficulté 0, 50 runs par profil, profils 7 + 3. Chaque arbre est mesuré avec son meilleur complément (Restauration pour Élémentaire et Amélioration).

| Profil | Première version | Après réglages | Vulkhar / Vhaeryx vaincus |
|---|---|---|---|
| Niveau 1 | 0 % | **4 %** | 52 % / 8 % |
| Niveau 5 (Élémentaire 3, Restauration 2) | 14 % | **24 %** | 70 % / 28 % |
| Niveau 10 (Élémentaire 7, Restauration 3) | 8 % | **60 %** | 100 % / 80 % |
| Niveau 10 (Amélioration 7, Restauration 3) | 6 % (avec Élémentaire 3) | **60 %** | 100 % / 76 % |
| Niveau 10 (Restauration 7, Élémentaire 3) | 28 % | **46 %** | 100 % / 52 % |

**Ce qui a changé :**
- **La base :** Éclair 7, Totem de pierre 4, Totem de braise 5, Totem guérisseur 3, Réincarnation à 40 %. Le niveau 1 passe de 0 % à 4 %.
- **Totem de mana** prenait l'emplacement d'Eau et chassait le Totem guérisseur : le bot faisait moins bien au niveau 10 qu'au niveau 5. C'est maintenant un effet à part (+1 énergie pendant 3 tours). Les profils prennent quand même Lien spirituel (palier 3 de Restauration), plus fort pour le bot.
- **Avatar de la tempête** coûte 1 (0 amélioré). Avant, il faisait perdre des points.
- **Frappe d'orage** reste à 2 énergie. À 1 énergie, avec l'Arme des vents qui la rejoue, l'arbre Amélioration montait à 96 %.
- **Le bot :** il donne de la valeur aux totems posés (leur effet sur les prochains tours), aux Armes élémentaires, aux Orbes de foudre et au Bouclier de terre. Il lance Cri des ancêtres et Totem de mana quand l'énergie rend une carte jouable, prend la Tête du marteau au Cercle des anciens, et accepte l'épreuve des éléments.

**À surveiller :**
- **Les soins portent le Chaman.** Élémentaire 3 seul fait 3 % ; avec 2 paliers de Restauration, on passe à 24 %. Un Chaman sans aucun point en Restauration est très fragile.
- **Restauration complète (46 %)** est un peu en dessous des deux autres arbres. C'est accepté pour une classe ⭐⭐⭐, mais à revoir avec des joueurs.
- **Le Marteau des ancêtres** fait agir les totems deux fois : avec 4 totems, c'est énorme. Il n'apparaît qu'à la fin de l'acte 2.


---

## 20. Le bilan des 9 classes avec le nouveau bot (22 novembre 2026)

**Le bot a changé (le « banc d'essai »).** Avant, hors combat, il prenait la carte la plus rare et l'objet le plus rare, et il ne savait retirer l'attaque de base que pour 4 classes (Guerrier, Mage, Voleur, Paladin). Maintenant, avant chaque choix (carte, objet, amélioration, retrait, achat chez le vendeur), il rejoue 3 combats types de l'acte (2 packs difficiles et un boss secondaire, sur les mêmes tirages) avec chaque option, et garde la meilleure. C'est la même règle pour les 9 classes. L'ancien bot reste disponible : `BOT=simple`.

Il ne bloque plus non plus sur les ennemis qui changent à un palier (Ossyrax et sa deuxième vie, les Copies de Méhkar, les cobayes de Vhaeryx) : la suite compte déjà dans son évaluation. Après 15 tours de combat, les dégâts infligés comptent de plus en plus. Le banc signale les runs bloquées, et `tests/bot.test.ts` vérifie que le bot finit une run avec chaque classe.

**Le nouveau bot joue nettement mieux** : il gagne plus avec presque toutes les classes. Les écarts entre arbres et entre classes sont plus fiables qu'avant, mais les chiffres ne se comparent pas aux sections précédentes.

Run complète (trois actes), difficulté 0, **200 runs par profil** (marge d'erreur : ± 5 à 7 points), profils 7 + 3 :

| Classe | Niv. 1 | Niv. 5 | Niv. 10 (arbre de 7 points) | Ancien bot, niv. 10 |
|---|---|---|---|---|
| Guerrier | 7 % | 48 % | Protection 57 · Armes 60 · Fureur 58 | 42 · 32 · — |
| Mage | 2 % | 48 % | Givre 82 · Arcane 85 · Feu 82 | 60 · 36 · — |
| Démoniste ⭐⭐⭐ | 8 % | 54 % | Affliction 57 · Démonologie 90 · Destruction 76 | 32 · 51 · — |
| Voleur | 4 % | 18 % | Assassinat 51 · Finesse 45 · Combat 48 | 27 · 24 · — |
| Prêtre | 4 % | 11 % | Discipline 22 · Ombre 57 · Sacré 18 | 61 · 75 · — |
| Paladin | 6 % | 27 % | Vindicte 47 · Protection 33 · Sacré 52 | 41 · 30 · — |
| Chasseur | 7 % | 32 % | Bêtes 46 · Précision 78 · Survie 35 | 52 · 54 · 51 |
| Druide ⭐⭐⭐ | 2 % | 29 % | Équilibre 77 · Farouche 75 · Restauration 73 | 45 · 56 · 48 |
| Chaman ⭐⭐⭐ | 12 % | 39 % | Élémentaire 85 · Amélioration 63 · Restauration 52 | 70 · 64 · 57 |

(Cibles : niveau 1 ≈ 0-10 %, niveau 5 ≈ 15-30 %, niveau 10 ≈ 50-75 %.)

**Ce que ça montre :**
- **Le Voleur, le Guerrier et le Paladin n'étaient pas si faibles** : c'était surtout l'ancien bot (mauvais choix de cartes et d'objets). Le Guerrier et le Voleur ont maintenant trois arbres qui se valent.
- **Le Prêtre** est la classe la plus basse : Discipline (22 %) et Sacré (18 %) sont loin derrière Ombre (57 %), et le niveau 5 (11 %) est sous la cible.
- **Trop forts :** le Mage (80-85 % sur les trois arbres), le Démoniste Démonologie (90 %), le Chaman Élémentaire (85 %), le Chasseur Précision (78 %).
- **Écarts dans une classe :** Chasseur (Précision 78 contre Survie 35), Démoniste (Démonologie 90 contre Affliction 57), Paladin (Protection 33).
- **Le niveau 5 est trop facile** pour le Guerrier, le Mage, le Démoniste et le Chaman (39 à 54 %).
- Le Druide et le Chaman (⭐⭐⭐) ne sont plus un cran en dessous des autres classes.

Mesures : `RUNS=200 PROFIL="Voleur" npm run balance -- --silent=false` (une classe : environ 1 heure, 4 cœurs partagés entre 9 classes).

---

## 21. Les réglages après le bilan (22 novembre 2026)

Règle retenue : les arbres d'une classe doivent se valoir **à peu près**. Un arbre ou un talent un peu plus fort est voulu : les joueurs doivent pouvoir optimiser leur classe. On ne corrige que ce qui sort nettement des cibles.

**Ce qui a changé :**
- **Prêtre :** Égide des anciens renvoie 3 dégâts à chaque coup absorbé par l'Égide, jusqu'à la fin du combat (avant : 2 tours sans passer sous 1 PV). Ascension lumineuse coûte 1 (0) au lieu de 3 (2) : à 3, elle faisait perdre des victoires. Égide améliorée donne +5 Égide (avant +3).
- **Mage :** Feu intense ne compte plus que pour les applications de 2 Brûlure ou plus. Sans lui, le niveau 5 tombait de 39 à 20 % : c'était le moteur du Mage. Souffle du dragon applique Brûlure 1 (avant 2).
- **Démoniste :** Trait de l'ombre amélioré +3 (avant +5), Corruption améliorée +1 par tour (avant +2).
- **Chaman :** Convection +1 (avant +2). À +2, sur les 4 Éclairs du deck de départ, elle valait 17 points au niveau 5.
- **Chasseur :** Tirs améliorés +1 (avant +2). Champ de pièges pose 3 Pièges de 12 dégâts (avant 2 de 8) et reste Épuisé. Instinct du chasseur fait aussi piocher 1 carte.
  - Essayé puis écarté : Champ de pièges sans Épuisé. Survie montait à 77-89 %.
- **Paladin :** Bouclier du croisé dure jusqu'à la fin du combat (avant : jusqu'au prochain tour). Sans ce changement, l'épique faisait perdre des points.

**À retenir :** un talent du palier 1 qui renforce l'attaque de base du deck de départ (4 copies) vaut beaucoup plus que ses chiffres ne le laissent croire.

Run complète (trois actes), difficulté 0, 200 runs par profil (± 5 à 7 points) :

| Classe | Niv. 1 | Niv. 5 | Niv. 10 (arbre de 7 points) |
|---|---|---|---|
| Guerrier | 7 % | 48 % | Protection 57 · Armes 60 · Fureur 58 (inchangé, §20) |
| Mage | 2 % | 32 % | Givre 75 · Arcane 74 · Feu 67 |
| Démoniste ⭐⭐⭐ | 8 % | 34 % | Affliction 47 · Démonologie 87 · Destruction 73 |
| Voleur | 4 % | 18 % | Assassinat 51 · Finesse 45 · Combat 48 (inchangé, §20) |
| Prêtre | 4 % | 17 % | Discipline 48 · Ombre 57 · Sacré 43 |
| Paladin | 6 % | 27 % | Vindicte 47 · Protection 60 · Sacré 52 |
| Chasseur | 7 % | 32 % | Bêtes 46 · Précision 64 · Survie 41 |
| Druide ⭐⭐⭐ | 2 % | 29 % | Équilibre 77 · Farouche 75 · Restauration 73 (inchangé, §20) |
| Chaman ⭐⭐⭐ | 12 % | 33 % | Élémentaire 80 · Amélioration 63 · Restauration 47 |

**À surveiller :**
- **Démonologie (87 %)** reste l'arbre le plus fort du jeu. Ni Démon robuste, ni Pierre d'âme, ni un Seigneur infernal à 10 dégâts n'y changent rien. La force vient du familier et de la combinaison avec Destruction : c'est le prochain arbre à regarder si les joueurs le trouvent trop facile.
- **Le niveau 5** reste un peu au-dessus de la cible pour le Guerrier (48 %) et plusieurs classes (32-34 %). Le nouveau bot choisit bien ses cartes : un joueur moyen fera moins.
- **Le Chasseur** a un niveau 10 un peu bas (41-64 %) pour un niveau 5 normal (32 %).

## 22. L'expérience et le déblocage des classes (24 novembre 2026)

Mesure du bot (sonde jetable, non gardée) : 9 classes × niveaux 1, 5 et 10 × 100 runs, difficulté 0, avec les profils de talents du banc. Expérience = score.

| Niveau | Victoires | Score moyen par run | Défaite moyenne | Victoire |
|---|---|---|---|---|
| 1 | 6 % | 243 | 198 | ≈ 890 |
| 5 | 28 % | 526 | 378 | ≈ 890 |
| 10 | 57 % | 715 | 470 | ≈ 890 |

Avec l'ancienne courbe (1 440 points), le niveau 10 arrivait en **4 runs** (3 avec le rattrapage ×2) : beaucoup trop vite depuis les 3 chapitres (la fiche disait « une victoire autour de 300 », chiffre de l'époque d'un seul chapitre).

Retenu : 26 700 points (600, 900, 1 300, 1 800, 2 400, 3 200, 4 300, 5 400, 6 800), soit l'équivalent de 30 victoires ; rattrapage ×1,5 ; la classe N se débloque au premier niveau N atteint. Simulation (une seule classe, sans rattrapage, médianes) : niveau 2 à la 3e run, niveau 3 à la 7e, niveau 5 à la 16e, niveau 7 à la 26e, niveau 10 à la 51e. La 9e classe arrive donc vers la 41e run. Écartée : l'ancienne courbe × 18,5 (niveau 2 seulement à la 7e run, trop long pour un débutant).

## 23. Les seigneurs grandissent avec la difficulté (25 novembre 2026)

**Le constat (export playtest)** : un Chasseur gagnait en difficulté 9 sans perdre de PV contre Vulkhar. Entre les niveaux 4 et 16, aucune contrainte ne touchait les seigneurs.

**Ce qui a changé :** chaque niveau donne aux seigneurs +X % de PV et de dégâts ; les niveaux 16 (seigneurs +15 % de PV) et 17 (+10 % de dégâts) sont remplacés par « 2 cartes en récompense au lieu de 3 » et « les sbires des seigneurs ont 25 % de PV en plus ».

**Taux de victoire du bot** (niveau 10, 80 runs par case) :

| Difficulté | Guerrier Prot/Fur | Guerrier Armes/Fur | Mage Givre/Feu | Mage Arcane/Feu | Chasseur Bêtes/Survie |
|---|---|---|---|---|---|
| Avant : 0 / 5 / 10 / 15 / 20 | 53 / 51 / 40 / 26 / 3 % | 64 / 59 / 41 / 28 / 5 % | 81 / 68 / 54 / 39 / 14 % | 71 / 68 / 54 / 31 / 10 % | 36 / 43 / 34 / 21 / 3 % |
| **+1 %** (retenu) | 53 / 40 / 21 / 10 / 0 % | 64 / 56 / 28 / 14 / 3 % | 81 / 68 / 51 / 33 / 6 % | 71 / 60 / 34 / 18 / 3 % | 39 / 26 / 24 / 5 / 0 % |
| +2 % (écarté) | 53 / 28 / 9 / 0 / 0 % | 64 / 46 / 16 / 1 / 0 % | 81 / 61 / 33 / 16 / 1 % | 71 / 55 / 25 / 5 / 0 % | 39 / 29 / 6 / 1 / 0 % |

Le bot est un plancher : les joueurs humains font mieux (le Chasseur du playtest gagnait en difficulté 9 sans perte). Option plus douce si le milieu de l'échelle paraît trop dur : +1 % de PV seulement. Mesure : `difficulte.sim.ts` avec `LORD_SCALING.perLevel` (`difficulty.ts`).

## 24. Le Paladin : rejouer un Sceau le juge (25 novembre 2026)

**Le constat (export playtest)** : un nouveau joueur Paladin perd 7 fois sur 7 contre Vulkhar, en 13 à 18 tours (Vulkhar se déchaîne au tour 14). Bot de niveau 1, Vulkhar vaincu : Chasseur 40 %, Guerrier 34 %, Prêtre 31 %, Mage 26 %, **Paladin 23 %**, Voleur 14 %. Le Paladin tient mais ne tape pas assez ; un Sceau rejoué alors qu'il est actif ne faisait rien (carte morte), et la boucle Sceau puis Jugement se sentait peu au début.

**Sondes (100 runs, avant la nouvelle règle)** :

| Version | Niv. 1 | Vulkhar vaincu (niv. 1) | Niv. 10 Vindicte |
|---|---|---|---|
| Base | 5 % | 23 % | 42 % |
| 2e Sceau de droiture (une Parade de moins) | 4 % | 25 % | 57 % |
| Jugement recharge 2 | 8 % | 30 % | 69 % |
| Les deux | 7 % | 27 % | 82 % |

**Retenu : rejouer un Sceau actif lance son Jugement + 2 Sceaux de droiture au départ** (sans toucher à la recharge). 200 runs par profil :

| Profil | Avant (§21 et base) | Après |
|---|---|---|
| Niveau 1 | 5-6 % (Vulkhar 23 %) | 4 % (Vulkhar 27 %) |
| Niveau 5 (Vindicte 3, Sacré 2) | 27 % | 38 % |
| Niveau 10 Vindicte 7 + Sacré 3 | 42-47 % | 63 % |
| Niveau 10 Sacré 7 + Vindicte 3 | 52 % | 66 % |
| Niveau 10 Protection 7 + Sacré 3 | 60 % | 55 % |

Le niveau 1 bouge peu au bot (il joue mal la boucle) ; les trois arbres du niveau 10 se rapprochent (55 à 66 %). **En réserve** si un débutant bloque encore : le Sceau de droiture actif au début de chaque combat.


## 25. Yzhar : le compagnon étourdi obéit encore aux Ordres (26 novembre 2026)

Retour d'un testeur Chasseur : le Rayon oculaire (2 tours sur 3 en phase 1) rendait le compagnon inutile, Ordres compris. Désormais, étourdi, le compagnon (Chasseur) ou le familier (Démoniste) saute **seulement son action de fin de tour** ; les Ordres marchent. Avant, un Ordre du Démoniste consommait l'étourdissement.

`tools/balance/yzhar.sim.ts` (le combat seul, PV pleins, 15 runs du bot de niveau 10 ; deux profils Chasseur ajoutés) :

| Profil | Avant | Après |
|---|---|---|
| Chasseur Bêtes 7 + Survie 3 | 4/15 | 6/15 |
| Chasseur Précision 7 + Bêtes 3 | 6/15 | 7/15 |
| Démoniste (Démonologie) | 12/15 | 11/15 |

Toutes les morts du Chasseur sont maintenant en **phase 2** (tours 10 à 15 souvent, Corps à 150-226/260, PV max 58 à 70). Mis de côté (issue #1) : la phase 2 contre le Chasseur.

## 26. Le Chasseur Survie et les Pièges (27 novembre 2026)

**Le constat (export playtest du 27 novembre, journal des choix)** : en Survie, 62 % des combats hors seigneurs sont finis au premier tour et 74 % sans perdre un PV (Bêtes : 26 % au premier tour ; autres classes : 0 à 14 %). Les Pièges partent tous au début du tour ennemi, avant que les ennemis jouent : un seul Champ de pièges (3 × 15 avec Pièges améliorés) tue le groupe de Saldris (5 ennemis, 168 PV) avant qu'il agisse.

**Sonde du bot** (jetable, non gardée ; run complète, niveau 10, 50 runs par case, ± 14 points) :

| Arbre principal | Difficulté 0 | Difficulté 15 | PV perdus par gardien |
|---|---|---|---|
| Précision 7 + Bêtes 3 | 60 % | 18 % | 7,0 |
| Bêtes 7 + Survie 3 | 50 % | 6 % | 10,0 |
| Survie 7 + Bêtes 3 | 32 % | 8 % | 4,0 |
| Survie, Champ de pièges à 2 Pièges | 30 % | 6 % | 6,0 |

**Conclusion** : Survie écrase les groupes et peine contre les seigneurs (chapitre III atteint dans 96 % des runs, 32 % de victoires). Réduire Champ de pièges ne change presque rien : on ne touche pas aux chiffres. Refonte notée pour plus tard (fiche du Chasseur §13, issue #1) : les Pièges posés sur les ennemis, un seul de chaque type par ennemi, et le talent Loup solitaire.

## 27. Les Pièges posés sur les ennemis (27 novembre 2026, soir)

Refonte codée (fiche du Chasseur §13) : un Piège se pose sur un ennemi, un seul de chaque type par ennemi, et part quand il agit ; l'Explosif frappe l'ennemi piégé en plein et les autres à moitié ; Champ de pièges pose un Piège explosif sur chaque ennemi. Le bot vise avec ses Pièges (`hunterValue` dans `bot.ts` : l'Explosif sur un ennemi solide, le Givrant sur celui qui frappe fort).

**Sonde du bot** (jetable ; run complète, niveau 10, 50 runs par case, ± 14 points), comparée au §26 :

| Arbre principal | Difficulté 0 | Difficulté 15 | PV perdus par gardien |
|---|---|---|---|
| Précision 7 + Bêtes 3 | 64 % (60) | 20 % (18) | 6,5 (7,0) |
| Bêtes 7 + Survie 3 | 42 % (50) | 2 % (6) | 6,2 (10,0) |
| Survie 7 + Bêtes 3 | 28 % (32) | 8 % (8) | 6,2 (4,0) |

**Conclusion** : rien ne bouge au-delà de la marge. Survie perd un peu de sa facilité contre les gardiens (6,2 PV au lieu de 4,0 : les groupes ne meurent plus tous avant d'agir) sans perdre de victoires. Survie reste l'arbre le plus faible : la suite, c'est le Loup solitaire (fiche §13.5).

## 28. Le nouveau Guerrier : pleine rage et postures (27 novembre 2026)

**Le constat** (export playtest du 27 novembre, fiche du Guerrier §12) : Guerrier 0/14, Vulkhar en 14 tours. Sonde du bot (niveau 1, Vulkhar seul, 40 combats) : 62 % des tours commencent à 10 rage (la rage déborde), la posture Berserker est un piège (5/40 contre 15/40 en Combat), et **le bot ne changeait jamais de posture**.

**Ce qui est codé** : la pleine rage (à rage maximale, la prochaine Attaque qui blesse vide la jauge et ajoute l'effet de la posture), la rage gardée en changeant de posture, posture et paquet de départ selon l'arbre principal, 2 Frappes héroïques au départ, les arbres revus (Brise-armure, Entaille, Soif de sang, Deux armes, Régénération enragée ; Frappe brutale et Brise-guerre). Le bot change maintenant de posture (`candidates`) et compte la pleine rage prête (`warriorValue`).

**Sonde Vulkhar** (niveau 1, 40 combats, chiffres du projet) : Vulkhar battu 15/40 → 26/40, tours commencés à rage maximale 62 % → 17 %, PV restants 19 → 30.

**Runs complètes avec les chiffres du projet** (+10, +5 et tout le coup en zone, 12 blocage, 2 cartes changées par arbre ; 100 runs) : niveau 1 19 %, niveau 5 68 %, niveau 10 Protection 69 %, Armes 74 %, **Fureur 86 %** : trop fort. Sondes (Fureur 7 + Protection 3, 100 runs) : sans Deux armes 82 %, sans Soif de sang 85 %, départ en Combat 80 %, Sanguinaire à 2 PV 84 %, **sans les 2 Coups de folie 67 %**, 1 seul Coup de folie 70 %. C'est le piège connu : un Coup de folie (0 énergie, 2 coups, +1 rage) fait mieux qu'une Frappe sans rien coûter.

**Point de départ refait avec la même sonde** (l'ancien Guerrier de `dev`, 100 runs) : niveau 1 6 % (Vulkhar 34 %), niveau 5 38 %, Fureur 7 + Protection 3 59 %.

**Retenu** : pleine rage **Combat +6, Berserker +3 et la moitié du coup aux autres ennemis, Défensive 8 blocage** (`FULL_RAGE` dans `combat.ts`), et **une seule carte changée** dans le paquet de départ (1 Coup de folie en Fureur, 1 Levée de bouclier en Protection). 100 runs par profil :

| Profil | Ancien Guerrier (même sonde) | Projet | Retenu | Vulkhar vaincu (retenu) |
|---|---|---|---|---|
| Niveau 1 | 6 % | 19 % | **6 %** | 46 % (34 % avant) |
| Niveau 5 (Protection 3, Fureur 2) | 38 % | 68 % | **48 %** | 99 % |
| Niveau 10 Protection 7 + Fureur 3 | — | 69 % | **65 %** | 99 % |
| Niveau 10 Armes 7 + Fureur 3 | — | 74 % | **70 %** | 88 % |
| Niveau 10 Fureur 7 + Protection 3 | 59 % | 86 % | **70 %** | 100 % |

**Conclusion** : le niveau 1 garde la même difficulté sur la run, mais bat Vulkhar bien plus souvent (le mur du débutant) ; les 3 arbres du niveau 10 se tiennent (65 à 70 %). Le niveau 5 reste au-dessus de la cible (comme avant, à la marge près). À relire au prochain export : les vrais joueurs face à Vulkhar, et la posture qu'ils utilisent.

## 29. Le paquet de départ du Prêtre (27 novembre 2026)

Paquet mixte (3 Châtiment, 3 Prière de garde, Soins rapides, Égide renforcée, Châtiment ardent, Murmure de douleur), renforcé par l'arbre principal (Discipline : 2ᵉ Égide renforcée ; Sacré : 2ᵉ Châtiment ardent ; Ombre : Attaque mentale). Avant et après mesurés côte à côte avec le même bot, 100 runs par profil (± 5 à 10 points), difficulté 0.

| Profil | Avant | Après | Vulkhar vaincu (avant → après) |
|---|---|---|---|
| Niveau 1 (aucun talent) | 10 % | 7 % | 31 → 36 % |
| Niveau 5 (Discipline 3, Sacré 2) | 18 % | 20 % | 77 → 82 % |
| Niveau 10 Discipline 7 + Sacré 3 | 49 % | **59 %** | 99 → 100 % |
| Niveau 10 Ombre 7 + Sacré 3 | 59 % | 64 % | 98 → 100 % |
| Niveau 10 Sacré 7 + Discipline 3 | 46 % | 42 % | 96 → 98 % |

**Conclusion** : rien ne bouge au-delà de la marge, sauf Discipline qui remonte (+10 points, à la limite de la marge) : la 2ᵉ Égide renforcée sert l'arbre de l'Égide dès le départ. Les trois arbres restent dans la cible (42 à 64 %) ; Sacré est maintenant le plus bas, à relire si les joueurs le trouvent faible. Le niveau 1 bat un peu plus souvent Vulkhar.

---

## 30. Le nouveau Paladin : Puissance sacrée (27 novembre 2026)

Refonte « Puissance sacrée » (fiche `docs/classes/PALADIN.md`). Bot : la PS vaut environ 3 par point, il change d'Aura seulement quand c'est gratuit. Profils de `balance.sim.ts` inchangés (positions de talents), 40 à 50 runs par mesure (± 15 points).

| Étape | Niveau 1 | Niveau 5 | Vindicte 7 | Protection 7 | Sacré 7 |
|---|---|---|---|---|---|
| Chiffres de la fiche | 12 % (Vulkhar 72 %) | 88 % | 96 % | 64 % | 90 % |
| Jugement ✦1 | 10 % | 93 % | 83 % | 37 % | 87 % |
| Jugement ✦1, sans gain d'Aura | 3 % | 70 % | 90 % | 57 % | 70 % |
| Dépenses de dégâts et de soin baissées, Vindicte +3, Concentration +2 | 15 % | 80 % | 98 % | 45 % | 70 % |
| + cartes ✦ baissées d'un quart | 8 % (Vulkhar 63 %) | 83 % | 83 % | 53 % | 73 % |
| **+ Ailes de justice sans Puissance sacrée (retenu)** | **8 % (Vulkhar 63 %)** | **68 %** | **53 %** | **53 %** | **53 %** |
| variante : Lumière améliorée +1, Sagesse 2, Conviction +2 | 8 % | 60 % | 78 % | 25 % | 60 % |
| variante : Sagesse 2 | 8 % | 60 % | 63 % | 40 % | 70 % |

**À retenir :**
- **Une carte ✦ qui garde tout son effet rend la Puissance sacrée gratuite** : les Dépenses deviennent un bonus pur, et chaque petit talent fait basculer la classe (au niveau 5, retirer un seul talent coûtait 25 à 50 points, Précision 50). Les cartes ✦ ont donc environ un quart d'effet en moins que leur cousine sans ✦.
- **L'Aura de départ ne compte presque pas** : niveau 1 démarré en Vindicte 8 %, niveau 5 démarré en Dévotion 83 % (avant les derniers réglages).
- **Le niveau 5 reste au-dessus de la cible (68 %, 15-30 %)**, au-dessus même du niveau 10 : les cartes épiques et les paliers 4 n'ajoutent rien au bot (Courroux vengeur, Fin de l'ère, Gardien des rois). À mesurer à part (sondes `simulateRun` d'une carte épique seule) au prochain réglage. Le niveau 1 bat Vulkhar 63 % des fois (Guerrier 46 %), ce que demandait le mur du débutant (Paladin 0/12 au playtest).
- Piège de sonde : un commentaire `// SONDE` collé au milieu d'une ligne a effacé `needsTarget` du Jugement pendant deux mesures (Jugement sans cible, donc sans dégâts). Toujours mettre une sonde sur sa propre ligne.

## 31. Refonte du Prêtre et nouveaux talents : à mesurer (1er décembre 2026)

**Rien n'a été mesuré** : les joueurs du playtest testent d'abord le gameplay à la main. Quand on lancera le bot (200 runs par profil) :
- **Prêtre, 3 arbres** : Discipline, Sacré, Ombre (avant la refonte : 59 %, 42 %, 74 % au niveau 10, §29). Surveiller le Sacré (peu changé) et l'Ombre (ne pas l'écraser).
- **Hybrides** : Sacré + Discipline, Ombre + Sacré, Ombre + Discipline (ponts), et la Forme d'Ombre involontaire (Sacré ou Discipline avec 3 points d'Ombre contre les seigneurs).
- **Valeurs à régler** : gains d'Insanité (+10, +15, +30, ticks +2), perte par tour (−10 à −30), fragilité +20 %, Égide des cartes (5, 8, 12), Égide améliorée +2, Égide des anciens, Expiation appliquée.
- **15 talents qui remplacent « Quatrième emplacement »** (Mur de boucliers, Mémoire arcanique, Tourmenteur, Chasse du démon, Dose mortelle, Voile discret, Lumière protectrice, Morsure vorace, Œil acéré, Nuit étoilée, Peau de fauve, Sève persistante, Totem ardent, Lame imprégnée, Cercle de guérison) : effets modestes, une classe à la fois.
- **Règle des deux arbres** : seule la répartition 7 + 3 est mesurée par le bot ; l'export du 1er décembre (231 runs) montre 7 runs à trois arbres et aucun 4 + 4.

**Diagnostic du 1er décembre 2026 (retour de jeu : forme jamais atteinte, Foi jamais dépensée)** : 40 premiers combats du bot, 1 point de talent, difficulté 0.

| Réglage | Ombre : forme atteinte | Sacré | Discipline |
|---|---|---|---|
| Seuil 100 (avant) | 0 / 30 | 0 / 30 | 0 / 30 |
| Seuil 50 | 0 / 30 | 0 / 30 | 0 / 30 |
| **Seuil 40 (retenu)** | **22 / 40** (tour 3,5) | 0 / 40 | 3 / 40 |
| Seuil 30 | 35 / 40 (tour 3,1) | 1 / 40 | 5 / 40 |

Insanité maximale moyenne atteinte en 3 à 4 tours : 33 (Ombre), 17 à 19 (Sacré), 22 (Discipline). **Foi dépensée** avec *Colère divine* dans le paquet de départ : 22 / 30 (Sacré), 5 / 30 (Ombre), 6 / 30 (Discipline) ; avant : 0 / 30 partout. La forme involontaire des autres arbres reste rare (0 à 5 combats sur 40). Ce n'est pas une passe d'équilibrage complète : 1 seul combat par run, pas de talents d'arbre complets.

## 32. Le Triangle de la grâce (Prêtre, 2 décembre 2026) : à mesurer

La refonte supprime la Foi, l'Insanité et les ponts (fiche `docs/classes/PRETRE.md` v1.0). **Rien n'est mesuré** : on laisse les testeurs jouer d'abord. Au prochain passage du bot (200 runs par arbre, niveaux 1, 5 et 10) :
- **Les trois arbres** : le Sacré (Sacrement, soins qui frappent), la Discipline (Expiation, Égide) et l'Ombre (vampirisme, DoT, Forme d'Ombre permanente) doivent se valoir à peu près ; avant la refonte : 59 %, 42 %, 74 % au niveau 10 (§29).
- **Valeurs à régler** : Sacrement 50 % (75 % amélioré), Expiation 2 Égide par Sort, Étreinte vampirique 2 PV, Forme d'Ombre (+50 %, DoT +2, vampirisme 2 PV, +20 % de dégâts subis, **sans fin**), Ombrefiel (6 + 3 PV chaque tour), Colère divine 9 / 15, Courroux céleste 4 par soin (6 au plus), *Lumière vive* 3, *Sang noir* 1.
- **Hybrides** : Sacré + Discipline, Ombre + Sacré (la chaîne vampirisme → soin → dégâts), Ombre + Discipline.
- Le bot ne sait pas encore jouer le Sacrement ni la Forme d'Ombre en connaissance de cause (`evaluate()` donne une valeur générique aux Pouvoirs) : à vérifier qu'il les joue.

## 30. Le Démoniste « trois voies » (2 décembre 2026)

Première mesure du bot après la refonte (fiche `docs/classes/DEMONISTE.md` v0.3), difficulté 0, **40 runs par profil (± 15 points)**, sauf mention contraire. Rien n'est réglé finement : à refaire à 200 runs.

| Profil | Victoires | Défaites contre Yzhar (par combat) |
|---|---|---|
| Niveau 5 : Affliction 3 + Destruction 2 | 53 % | 52 % |
| Affliction 7 + Destruction 3 | 63 % | 61 % |
| Démonologie 7 + Destruction 3 | 55 % | 48 % |
| Destruction 7 + Affliction 3 | 73 % | 27 % |
| Affliction **sans familier** 7 + Destruction 3, Grimoire à 20 % | **15 %** | 83 % |
| même profil, Grimoire à 40 %, DoT +1, **+1 énergie par tour** (60 runs) | **52 %** | 64 % |

- **Relèvement de l'Affliction (2 décembre 2026, soir, 100 runs)** : Récolte des âmes ×2 (améliorée ×2,5), Étreinte de l'ombre +2 (améliorée +3), Tourment peu commune : Affliction **62 % (± 10)** (avant 51 %), Yzhar 58 % de chutes au premier essai ; Démonologie 91 %, Destruction 87 % (inchangées). Prochaine étape décidée : baisser les trois arbres ensemble, petit à petit, par un levier commun (PV max, Garde sombre, éclat en trop, démons majeurs).
- **Éclats au plafond (1 ou 2 blocage) et démons majeurs temporaires (2 décembre 2026, soir, 100 runs)** : Affliction **51 %**, Démonologie **92-94 %**, Destruction **94-95 %** (avant : 53, 88, 85-88). Le blocage des éclats en trop pèse environ 7 points pour les arbres qui débordent ; 1 blocage donne le même résultat que 2. Voir `DEMONISTE.md` §15.
- **Deux dépenses d'éclats pour l'Affliction (2 décembre 2026, soir, 100 runs)** : Graine de corruption 0 énergie + 2 éclats, Moisson sombre 0 énergie + 3 éclats (6 dégâts par effet) : Affliction **53 % (± 10)**, inchangée (51 %) ; Yzhar 69 % de chutes au premier essai. L'objet était la richesse de jeu, pas le taux de victoire.
- **Main de l'abîme dans le paquet de départ de la Démonologie (2 décembre 2026, soir, 100 runs)** : sans elle, les éclats s'accumulaient (4,1 en moyenne, presque le plafond de 5) et la Légion restait à 2,65 diablotins ; avec elle (1 Garde sombre → Main de l'abîme), **Légion 3,72 (5,2 au tour 6), éclats 2,9, Démonologie 88 % (± 6)** : l'écart avec l'Affliction (51 %) grandit, l'Affliction est maintenant l'arbre à relever.
- **Économie des éclats (2 décembre 2026, soir, 100 runs, ± 10)** : Trait de l'ombre donne 1 éclat par tour (tous les arbres), Main de l'abîme (3 éclats, 0 énergie, 3 diablotins), Pacte des ombres et Rituel +1 éclat, Tyran sans éclats (3 diablotins au moins). **Affliction 51 %, Démonologie 75 %, Destruction 85 %.** Essais sur la Destruction (toujours 85 à 88 %) : sans Pyromane 88 %, Trait démoniaque à 2 éclats 86 %, Trait de l'ombre amélioré à +3 87 % : le niveau vient d'ailleurs. Rien retenu de ces freins. **Trait démoniaque à 3 éclats** (retenu à la demande de l'organisateur, comme le sort de WoW) : 24 dégâts 82 %, **36 dégâts (+12 sous Immolation) 86 %** : la carte ne fait pas bouger la Destruction.
- **Trait du chaos fusionné (2 décembre 2026, 100 runs)** : une seule carte, 1 énergie + 3 éclats, 30 dégâts (+10 sous Immolation), ignore le blocage : Destruction **88 % (± 6)**, comme avant (82 à 88 %).
- **Paquets de départ par arbre (2 décembre 2026, 100 runs, ± 10)** : sans échange, Affliction 56 %, Démonologie 66 %, Destruction 75 %. **Essais** : Affliction 2 échanges (Garde sombre → Pacte de souffrance, Trait de l'ombre → Malédiction de souffrance) 39 %, Garde → Corruption 45 %, Trait → Corruption 48 %, Trait → 2 Corruptions 40 % : **perdre un Trait de l'ombre ou une Garde sombre coûte plus que ce que rapportent les DoT** (même piège que « Trait de l'ombre amélioré »). Démonologie : 2 Pactes des ombres + Invocation de diablotins 90 %, **1 Pacte des ombres 79 %**. Destruction : Incinérer 85 % (+10), Incinérer + Immolation 85 %. **Retenu** : Affliction 1 Trait → Corruption (48 %, identité des DoT, pas de gain mesuré), Démonologie 1 Garde → Pacte des ombres (79 %, un diablotin dès le tour 1 sans éclat), Destruction sans échange (75 %). Une Invocation de diablotins dans le paquet de départ est injouable au premier combat : la run démarre à 0 éclat.
- **Diablotins à 1 dégât (2 décembre 2026, 100 runs)** : Démonologie 7 + Destruction 3 à **66 % (± 9)** avec 1 dégât par diablotin (la première mesure à 2 dégâts : 55 %, 40 runs, ± 15). Pas d'affaiblissement visible ; Vhaeryx 21 % et Yzhar 41 % de défaites.
- **Grimoire de sacrifice, 2ᵉ passe (2 décembre 2026, 100 runs, ± 10)** : le +1 énergie par tour est retiré (trop fort, à la demande de l'organisateur : Double malédiction, en face, devait rester compétitif). Sans compensation : 23 % ; + pioche 1 carte : 22 % ; DoT +3 : 35 % ; **DoT +3 et 2 Robustesse : 49 %**, contre **56 % pour Double malédiction** (Affliction 7 + Destruction 3). Essais suivants (100 runs) : DoT +1 et 1 Robustesse 24 % ; DoT +2 et 1 Robustesse 28 % ; **DoT +1, Sorts +1, 1 Robustesse et 1 carte piochée de plus : 43 %** (proposition de l'organisateur, plus polyvalente). **Retenu : cette dernière**, avec 40 % par tick ; DoT +3 et 2 Robustesse (49 %) reste la piste si elle paraît trop faible en jeu.
- **Le Grimoire de sacrifice était trop faible** : sans familier, le Démoniste perd 4 dégâts ou 5 blocage par tour, et un Trait de l'ombre gratuit de temps en temps ne le compense pas. D'où +1 énergie par tour.
- **À surveiller :** la Destruction (73 %) est un peu au-dessus des autres ; la Démonologie (55 %) est dans la marge. Le bot ne sait pas planifier un Tyran ou une Implosion (il les juge par la valeur en `evaluate`), donc la Démonologie est probablement sous-estimée.

## 33. Refonte des niveaux de difficulté : 10 niveaux (3 décembre 2026)

**Décidé :** 10 niveaux au lieu de 20, avec les contraintes qui marchaient (gardiens plus fréquents, déchaînement 2 tours plus tôt, feu de camp 25 %, départ à 80 %, une relève de moins, Malédiction, or −25 % et vendeur +20 %, 2 cartes en récompense, gardiens à 1 Puissance, seigneurs à 2 Puissance). Disparus : réparations +50 %, moins de potions, relève à 1, la règle fixe des sbires.

**Le pourcentage :** un seul réglage pour tous les ennemis (normaux, gardiens, seigneurs, sbires, y compris ceux appelés en combat) : `PV = base × (1 + 0,02 × niveau)`, `dégâts = base × (1 + 0,015 × niveau)` (`SCALING` dans `difficulty.ts`). Toujours calculé sur la valeur de base (rien ne se cumule), arrondi au plus proche ; les dégâts sont arrondis sur la base de l'attaque, avant les bonus et les maléfices (avant, tronqués à la fin).

**Mesures** (40 runs par case, ± 15 points, personnages de niveau 10, `tools/balance/difficulte.sim.ts`, variables `SC_HP`, `SC_DMG`) :

| Réglage | Niveau | Guerrier Prot/Fur | Guerrier Armes/Fur | Mage Givre/Feu | Mage Arcane/Feu |
|---|---|---|---|---|---|
| +3 % / +2 % (sbires appelés non touchés) | 0 / 5 / 7 / 10 | 58 / 43 / 33 / 3 | 78 / 50 / 13 / 0 | 85 / 58 / 38 / 10 | 73 / 15 / 15 / 0 |
| +3 % / +2 %, tous les sbires touchés | 7 / 10 | 15 / 0 | 3 / 3 | 28 / 5 | 10 / 0 |
| **+2 % / +1,5 % (retenu)** | 7 / 10 | 25 / 10 | 18 / 3 | 48 / 15 | 15 / 5 |

**À surveiller :** le Guerrier Armes et le Mage Arcane au niveau 10 (3 et 5 %), à confirmer à 100 runs ; les 7 autres classes ne sont pas mesurées sur cette échelle. Les profils déjà au-dessus du niveau 10 sont ramenés à 10.

### 33.1 Bilan sur les 9 classes, trois niveaux de jeu et trois niveaux de personnage (3 décembre 2026)

Réglage retenu (+2 % de PV, +1,5 % de dégâts par niveau). Un build par classe (7 + 3), 30 à 40 runs par case (± 15 points). Victoires.

**Personnage de niveau 10 (10 points), difficulté 0 / 5 / 7 / 10** — bot débutant, moyen, expert (`JEU=debutant|moyen|expert`) :

| Classe | Débutant | Moyen | Expert |
|---|---|---|---|
| Guerrier Prot/Fur | 35 / 25 / 8 / 3 | 58 / – / 25 / 10 | 90 / 75 / 63 / 38 |
| Guerrier Armes/Fur | 23 / 5 / 3 / 0 | 78 / – / 18 / 3 | 90 / 63 / 48 / 20 |
| Mage Givre/Feu | 53 / 28 / 13 / 13 | 85 / – / 48 / 15 | 98 / 90 / 85 / 65 |
| Mage Arcane/Feu | 23 / 5 / 8 / 3 | 73 / – / 15 / 5 | 100 / 95 / 83 / 55 |
| Prêtre Disc/Sacré | 93 / 55 / 48 / 0 | 60 / 13 / – / 3 | 83 / 67 / 53 / 17 |
| Voleur Assa/Combat | 20 / 10 / 0 / 0 | 53 / 35 / – / 3 | 90 / 87 / 77 / 50 |
| Paladin Vind/Sacré | 63 / 20 / 18 / 3 | 70 / 43 / – / 8 | 90 / 80 / 77 / 30 |
| Chasseur Bêtes/Survie | 23 / 3 / 3 / 0 | 60 / 18 / – / 8 | 73 / 40 / 27 / 20 |
| Druide Équi/Resto | 70 / 35 / 20 / 18 | 88 / 78 / – / 35 | 97 / 87 / 100 / 67 |
| Chaman Élém/Resto | 43 / 20 / 20 / 3 | 73 / 38 / – / 10 | 93 / 80 / 83 / 50 |
| Démoniste Démo/Destr | 40 / 3 / 0 / 8 | 95 / 78 / – / 50 | 100 / 100 / 90 / 80 |

**Bot moyen, personnage de niveau 4 et 7 (4 et 7 points), difficulté 0 / 5 / 7 / 10** :

| Classe | 4 points | 7 points |
|---|---|---|
| Guerrier Prot/Fur | 37 / 3 / 3 / 0 | 77 / 43 / 33 / 7 |
| Guerrier Armes/Fur | 37 / 7 / 13 / 0 | 63 / 20 / 33 / 0 |
| Mage Givre/Feu | 60 / 20 / 13 / 17 | 67 / 47 / 47 / 13 |
| Mage Arcane/Feu | 57 / 20 / 17 / 0 | 80 / 37 / 7 / 7 |
| Prêtre Disc/Sacré | 23 / 10 / 7 / 0 | 30 / 17 / 0 / 0 |
| Voleur Assa/Combat | 13 / 7 / 3 / 0 | 33 / 3 / 3 / 0 |
| Paladin Vind/Sacré | 53 / 7 / 7 / 0 | 80 / 40 / 30 / 7 |
| Chasseur Bêtes/Survie | 37 / 10 / 0 / 0 | 37 / 13 / 7 / 3 |
| Druide Équi/Resto | 0 / 0 / 0 / 0 | 67 / 30 / 33 / 3 |
| Chaman Élém/Resto | 17 / 7 / 3 / 0 | 33 / 37 / 10 / 3 |
| Démoniste Démo/Destr | 100 / 77 / 83 / 70 | 100 / 93 / 90 / 73 |

**Lecture :**
- **L'échelle elle-même tient** : chaque palier se sent, sans mur brutal pour le bot expert (difficulté 10 : 17 à 67 % hors Démoniste), presque infranchissable pour le débutant (0 à 18 %). Le bot expert planifie son tour entier et gagne 3 à 4 fois plus que le bot moyen en difficulté 10 : le bot moyen sous-estime les bons joueurs.
- **Les écarts sont ceux des classes, pas de la difficulté** : la Démonologie gagne partout (70 % en difficulté 10 avec 4 points) ; le Druide Équilibre est très fort au niveau 10 mais ne gagne rien avec 4 points (sa force est dans la carte épique) ; le Prêtre, le Voleur et le Chasseur sont bas avec peu de talents.
- **Le niveau du personnage compte plus que la difficulté** : un joueur qui monte d'un niveau de difficulté par victoire tente la difficulté 5 vers le niveau 5 de classe et la difficulté 10 vers le niveau 7 (courbe d'expérience). Avec 7 points, la difficulté 10 reste à 0 à 13 % au bot moyen (hors Démoniste).
- **À vérifier sur le bot :** le Prêtre gagne plus en débutant (93 %) qu'en moyen (60 %) en difficulté 0 : les choix « au plus rare » du débutant lui conviennent mieux que le banc d'essai.

Mesures : `tools/balance/difficulte.sim.ts` (variables `JEU`, `TALENTS`, `AUTRES`, `NIVEAUX`, `RUNS`).

### 33.2 Les ennemis normaux montent plus vite (5 décembre 2026)

**Constat (retour de jeu) :** le pourcentage ne se voyait presque pas, l'arrondi l'avalait (une attaque de 6 restait à 6 jusqu'à la difficulté 6). **Décidé :** ennemis normaux à **+4 % de PV et +3 % de dégâts par niveau**, dégâts **arrondis vers le haut** (`NORMAL_SCALING` dans `difficulty.ts`, `scaleOf` dans `actions.ts`) ; gardiens, seigneurs et leurs sbires inchangés (+2 % / +1,5 %, `c.tier` : un sbire appelé dans un combat de gardien ou de seigneur suit le taux du combat). Une attaque de 6 fait 7 dès la difficulté 1, 8 en difficulté 10 ; un ennemi à 30 PV en a 36 en difficulté 5.

**Mesures** (personnage niveau 10, 40 runs par case, ± 15 points), victoires en difficulté 0 / 5 / 7 / 10, avant (§33.1) → après :

| Build | Expert | Moyen |
|---|---|---|
| Guerrier Prot/Fur | 90/75/63/38 → 90/85/68/33 | 58/–/25/10 → 60/23/28/5 |
| Guerrier Armes/Fur | 90/63/48/20 → 90/60/53/18 | 78/–/18/3 → 83/23/18/0 |
| Mage Givre/Feu | 98/90/85/65 → 98/80/80/45 | 85/–/48/15 → 85/48/45/20 |
| Mage Arcane/Feu | 100/95/83/55 → 100/85/73/43 | 73/–/15/5 → 73/35/20/3 |
| Prêtre Disc/Sacré | 83/67/53/17 → 83/65/65/23 | 60/13/–/3 → 63/20/13/5 |
| Voleur Assa/Combat | 90/87/77/50 → 90/85/78/48 | 53/35/–/3 → 53/15/8/0 |
| Paladin Vind/Sacré | 90/80/77/30 → 93/80/60/25 | 70/43/–/8 → 85/33/20/3 |
| Chasseur Bêtes/Survie | 73/40/27/20 → 83/48/35/23 | 60/18/–/8 → 58/13/8/3 |
| Druide Équi/Resto | 97/87/100/67 → 98/93/93/68 | 88/78/–/35 → 88/68/68/38 |
| Chaman Élém/Resto | 93/80/83/50 → 93/80/73/68 | 73/38/–/10 → 60/48/25/3 |
| Démoniste Démo/Destr | 100/100/90/80 → 100/95/88/65 | 95/78/–/50 → 95/80/50/40 |

**Lecture :** difficulté 0 inchangée ; les victoires bougent peu (dans la marge, sauf le Mage au bot expert en difficulté 10 : −12 et −20 points) : l'usure coûte des PV en route, mais les victoires se jouent sur les gardiens et les seigneurs. Pas de mur (difficulté 10 au bot expert : 18 à 68 %). **Suite :** juger avec le journal détaillé des testeurs (PV perdus par combat et par niveau) avant de monter aussi gardiens et seigneurs.

## 34. La Nécropole céleste : premières passes (5 décembre 2026)

Bot « moyen », 30 runs par case (± 17 points : un premier tri), `EXPEDITION=necropole JEU=moyen TALENTS=4,10 RUNS=30 npm run balance -- difficulte.sim --silent=false`. Cible décidée : **Nécropole 0 ≈ Profondeurs 2**.

**Premier essai (chiffres de la fiche)** : beaucoup trop dur. Avec 10 points en Nécropole 0 : Guerrier 10-17 %, Prêtre 3 %, Paladin 3 % (Profondeurs 2 : 50-60 %, 53 %, 63 %). Presque tous atteignent le chapitre II ; les chutes viennent de trois murs (sonde de 20 runs) : **le Recouseur** (une Couture faisait sortir 2 Assemblages de 42 PV dès qu'il manquait des sbires : renfort sans fin), **Gruthak** (230 PV, déchaînement au tour 8) et **Sarvok** (420 PV, 4 Gardiens de glace qui résistent aux Attaques).

**Changements** :
- Gruthak 230 → 170 PV, déchaînement 8 → 10, coups 16 / 9×2 / 22 → 14 / 8×2 / 18, un morceau recousu soigne 20 (30).
- Recouseur 300 → 240 PV, 3 sbires au lieu de 4, déchaînement 18 → 20 ; sans sbires à coudre, **un** Assemblage sort des cuves ; le coup d'une Abomination = somme des coups cousus × 0,75 (`sewnStrike`).
- Sarvok 420 → 340 PV, **3** Gardiens de glace de 28 PV en phase 3 (`sarvokGuards`, `sarvokGuardHp`).
- Combats sans fin trouvés par le bot : le Gardien du charnier compte 4 cadavres au plus (`charnierCorpses`), la Matrone emmaillote 3 cartes au plus (`matroneWraps`) ; la mort de la Matrone ou de la Sentinelle rend les cartes retenues.

**Après** (victoire, et chapitre II atteint) :

| Profil | 4 points, N0 | 10 points, N0 | 10 points, N5 | 10 points, N10 | Profondeurs 2, 10 points |
|---|---|---|---|---|---|
| Guerrier Prot/Fur | 27 % | 63 % | 27 % | 7 % | 50 % |
| Guerrier Armes/Fur | 23 % | 40 % | 23 % | 0 % | 60 % |
| Mage Givre/Feu | 60 % | 73 % | 57 % | 7 % | 77 % |
| Mage Arcane/Feu | 37 % | 60 % | 20 % | 0 % | 70 % |
| Prêtre Disc/Sacré | 17 % | 40 % | 23 % | | 53 % |
| Voleur Assa/Combat | 30 % | 40 % | 17 % | | 33 % |
| Paladin Vind/Sacré | 10 % | **20 %** | 13 % | | 63 % |
| Chasseur Bêtes/Survie | 30 % | 33 % | 20 % | | 20 % |
| Druide Équi/Resto | 27 % | 87 % | 83 % | | 87 % |
| Chaman Élém/Resto | 27 % | 73 % | 63 % | | 80 % |
| Démoniste Démo/Destr | 100 % | 97 % | 80 % | | 93 % |

**Lecture** : la Nécropole 0 tient la cible pour 9 profils sur 11 (dans la marge). **À surveiller** : le **Paladin** (20 % contre 63 %), qui bute surtout sur Sarvok (Gardiens de glace résistants aux Attaques, Domination sur Jugement) ; le Démoniste Démonologie reste à part, comme aux Profondeurs. La Nécropole 10 est presque infranchissable au bot moyen (0 à 7 %) : à revoir avec le bot expert avant de toucher aux chiffres. Ensuite : 100 runs par classe et chaque seigneur pour les 9 classes.

### 34.1 Les Gardiens de glace de Sarvok deviennent mixtes (6 décembre 2026)

**Problème** : en phase 3, les 3 Gardiens résistaient tous aux Attaques, et Sarvok prend moitié moins de dégâts tant que deux tiennent : le Paladin (et un peu le Guerrier), qui tape presque seulement avec des Attaques, n'en venait pas à bout. **Choix B** : un Gardien résiste aux Attaques, un aux Sorts, le dernier à rien (`EnemyState.resist`, qui remplace la résistance de la fiche ; `'aucune'` = sans résistance) ; ils frappent 8 au lieu de 10 (`sarvokGuardHit`). Les Gardiens des combats ordinaires ne changent pas.

Sonde, 40 runs, 10 points, Nécropole 0, mêmes graines avant et après :

| Profil | Avant | Après | Chutes contre Sarvok |
|---|---|---|---|
| Paladin Vind/Sacré | 11/40 (28 %) | **26/40 (65 %)** | 98 → 40 |
| Guerrier Prot/Fur | 26/40 (65 %) | 29/40 (73 %) | 21 → 1 |
| Prêtre Disc/Sacré | 16/40 | 16/40 | (bute sur le Recouseur avant) |

Le Paladin rejoint sa valeur des Profondeurs en difficulté 2 (63 %). À surveiller ensuite : le Prêtre contre le Recouseur.

## 35. Valse des lames : moins de coups, plus gros (7 décembre 2026)

Constat (export playtest du 7 décembre) : le Voleur Combat finit ses combats en 2,1 tours en moyenne (Paladin 6,2, Mage 3,3), avec ou sans Glas éternel ; une Valse des lames fait 70 à 137 dégâts sur un groupe, parce que chaque bonus par Attaque (Force, armes) compte à chacun de ses 5 coups (4 + *Maître d'armes*). Les PV des ennemis normaux montés le 6 décembre n'y changent rien.

Changement : **6 dégâts à tous, 2 fois** (8 améliorée), un coup de plus avec *Maître d'armes* (au lieu de 3 × 4, 4 × 4 améliorée). Même total sans bonus (12) ; avec *Maître d'armes* et +9 de bonus, 45 au lieu de 60.

Bot (sonde jetable, 50 runs, ± 14 points) : 1 point (Précision) en difficulté 0 : 6 % → 6 % ; 4 points Combat : 20 % → 14 % ; build du joueur (Assassinat 3, Combat 5) en difficulté 10 : 0 % → 0 %, Nécropole 5 : 4 % → 0 %. Rien au-delà de la marge. **Le bot joue mal ce Voleur** (0 % là où le joueur gagne sans chute) : le juge, c'est le prochain export.

## 36. État des lieux : les ennemis meurent avant de montrer leurs mécaniques (7 décembre 2026)

Source : export playtest du 7 décembre (76 runs, 9 joueurs, 891 combats ; journal détaillé seulement depuis le 5 décembre). La Nécropole y est surtout jouée **avant** le +10 PV des ennemis normaux (une seule run sur `cebba25`).

**1. Durée des combats (tours, moyenne / part finie en 2 tours ou moins)**

| Chapitre | Normal facile | Normal difficile | Gardien | Seigneur |
|---|---|---|---|---|
| I Profondeurs | 2,2 / 70 % | 3,0 / 27 % | 3,9 | 9,1 (Vulkhar) |
| II | 2,2 / 65 % | 3,2 / 27 % | 4,1 | 6,6 (Vhaeryx) |
| III | 2,4 / 60 % | 2,6 / 52 % | 4,3 | 10,1 (Yzhar) |
| Nécropole I | 1,4 / 92 % | 1,8 / 88 % | 2,2 | 5,2 (Sonneur) |
| Nécropole II | 1,3 / 100 % | 1,5 / 90 % | 2,7 | 3,5 (Recouseur) |
| Nécropole III | 1,3 / 100 % | 1,6 / 87 % | 1,8 | 7,2 (Sarvok) |

**2. Mécaniques vues** : la plupart des ennemis jouent leur mécanique (invocation, maléfice, bienfait) à leur 2ᵉ ou 3ᵉ action, donc au tour 3 ou 4 ; or un combat normal dure 2 tours. Sur 71 cas mesurés, **30 montrent leur mécanique dans moins de la moitié des combats**, 10 jamais (Goule « Dévorer », Porte-cercueil, Nécromancien « Relever », Champion déchu, Assemblage mineur, Vaelith « Chaînes de glace »…).

**3. Déchaînement** : atteint dans **13 combats sur 302** (Vulkhar 9, Yzhar 2, Limon 2). Les gardiens se déchaînent au tour 10 (12 dans la Nécropole) et durent 2 à 6 tours : jamais atteint.

**4. Dégâts du joueur par tour (combats normaux) face aux PV de base du combat**

| Classe | Chap. I | II | III | Néc. I | II | III |
|---|---|---|---|---|---|---|
| Voleur | 33 / 36 | 75 / 76 | 85 / 92 | 50 / 51 | 61 / 68 | 83 / 78 |
| Chasseur | 26 / 31 | 52 / 80 | 80 / 76 | 37 / 47 | 55 / 66 | 55 / 79 |
| Mage | 31 / 43 | 39 / 83 | 40 / 80 | 38 / 56 | 54 / 64 | 51 / 93 |
| Guerrier | 14 / 37 | 17 / 67 | 26 / 82 | | | |
| Prêtre | 9 / 34 | 23 / 92 | 20 / 89 | | | |

Le Voleur (et souvent le Chasseur) fait **en un tour les PV de tout le combat** ; le Guerrier et le Prêtre en font le tiers ou le quart. Tours par combat, toutes runs : Voleur 2,1, Chasseur 2,9, Mage 3,3, Démoniste 4,0, Guerrier 4,9, Prêtre 5,8, Paladin 6,2. **L'écart vient d'abord des classes (×3 à ×4), pas des PV** : monter les PV pour tout le monde rallonge surtout les combats des classes déjà lentes.

**5. Objets** : les runs qui finissent avec +6 de bonus de dégâts ou plus ont des combats à peine plus courts (4,1 tours contre 4,4 sans bonus). Les objets ne sont pas la cause principale ; ils le deviennent avec les cartes à plusieurs coups (chaque bonus compte à chaque coup : §35) et dans la Nécropole (armes plus fortes, *Lame de la liche* rare à +8 contre les Morts-vivants).

**6. Effets des ennemis** : PV perdus par combat normal ≈ 4 dans les Profondeurs, 0,5 à 3,6 dans la Nécropole. 13 attaques souvent jouées passent moins d'un quart de leurs dégâts (blocage) : Vulkhar · Attaque, Étincelle vivante, Dragonnet noir, Rayon oculaire, Squelette des ponts… Les plus coûteuses : Vulkhar, **Magma** (100 % des dégâts passent), Coup glacé du Gardien de glace, Souffle de Vhaeryx. Les maléfices (Gel, Peste, Démoralisé) ne sont pas mesurés par le journal.

**Leviers, dans l'ordre conseillé** (un à la fois, mesuré après chacun) :
1. **Les mécaniques plus tôt** : la mécanique signature de chaque ennemi à sa première ou deuxième action (`firstIntents`), surtout ceux qui ne la montrent jamais. Ne change presque pas la difficulté, change ce qu'on voit.
2. **Réduire l'écart entre classes** : les cartes de zone à plusieurs coups (Valse des lames prête, Tempête d'acier, Salve, Tempête de neige, Ouragan) en moins de coups plus gros ; relever les zones faibles (Paladin, Prêtre).
3. **Déchaînement lié à la difficulté** (option B de l'issue #6) : gardiens au tour 6 à 7 en difficulté 0, plus tôt en montant.
4. **Puis seulement les PV** : remesurer avec les +10 de la Nécropole et les sbires (+10, rats +5), et ajuster les Profondeurs si les combats normaux restent sous 3 tours.
5. **Armes de la Nécropole** ramenées au niveau de celles des Profondeurs.

## 37. « Le temps du combat » : la mise à jour et sa mesure (7 décembre 2026)

Changements (branche de session, pas encore publiés) :
- **Dégâts des joueurs** : armes rares et épiques moins fortes (41 armes : rare +2, +3 avec un défaut ou un effet fort ; épique +3 à +5 ; bonus contre les Morts-vivants divisés par deux) ; cartes à plusieurs coups en moins de coups plus gros (Valse des lames 6 × 2, Tempête d'acier 8 × 2, Salve 6 × 2, Tempête de neige 6 × 2 + Gel, Ouragan 7 × 2) ; zones relevées (Tourbillon sacré à 1 énergie, Marteau de piété 5, Nova sacrée 5, Coup de tonnerre 6) ; cartes de dégâts courantes du Prêtre, du Druide et du Chaman +1 à +3.
- **Ennemis** : PV des normaux des Profondeurs +30 %, gardiens +15 % (chapitre III +25 %), Vhaeryx +10 %, gardiens de la Nécropole et Recouseur +15 % ; sbires de la Nécropole +10 PV de base (rats du Charnier +5) ; mécanique à la 2ᵉ action pour 7 ennemis ; attaques souvent bloquées +1 à +2 (Dragonnet, Squelette des ponts, Serviteur rapiécé, Momie d'Irem, Archer d'os).
- **Déchaînement** : gardiens tour 9 (10 et 12 avant), Vulkhar 13, Vhaeryx 14, Yzhar 16, Sonneur 14, Recouseur 16, Sarvok 17.

Mesure (`duree.sim`, bot expert, difficulté 0, 7 points, 30 runs par build, ± 18 points sur les victoires) :

| Profondeurs | avant | après |
|---|---|---|
| Tours par combat normal (moyenne des 11 builds) | 2,6 | 3,1 |
| Mécaniques vues (normaux) | 42 % | 59 % |
| Tours par combat de gardien | 4,9 | 5,4 |
| Victoires | 53 à 100 % | 53 à 100 % (aucun écart au-delà de la marge) |

Par build, tours par combat normal avant → après : Chasseur 1,4 → 1,8, Démoniste 1,5 → 2,1, Mage Arcane 1,7 → 1,9, Voleur 1,7 → 2,1, Guerrier Armes 2,1 → 2,4, Paladin 2,2 → 2,8, Mage Givre 2,6 → 3,1, Guerrier Protection 3,1 → 3,8, Chaman 3,5 → 3,9, Prêtre 4,3 → 5,1, Druide 4,3 → 5,3. Déchaînement atteint : Prêtre 52 → 65 %, Druide 56 → 69 %, Chaman 31 → 39 %, les autres 1 à 24 %.

Nécropole : presque rien ne bouge pour les combats normaux (aucun changement de PV pour eux) ; Druide déchaîné 33 → 60 %.

Constat : la direction est bonne (combats plus longs, mécaniques plus vues, difficulté inchangée), mais **l'écart entre classes reste ×3** : Chasseur, Démoniste, Mage Arcane et Voleur finissent encore leurs combats normaux en 2 tours ; Prêtre et Druide (builds de soin du bot, seigneurs en 23 à 31 tours) se font rattraper par le déchaînement. Prochaine étape : viser les dégâts propres aux classes rapides, puis les PV des normaux de la Nécropole.

### 37.1 Classes rapides et Nécropole (7 décembre 2026, soir)

D'où viennent les dégâts (sonde, bot moyen, 15 runs) : Mage Arcane, Trait de magie 46 % (16 par carte : +2 par charge à chaque coup d'un Sort d'Arcane) ; Voleur, Éviscération 48 % ; Démoniste, Trait de l'ombre 33 % et Main de l'abîme 23 % (39 par carte) ; Chasseur, réparti (Tir, Piège explosif, Loup, Fureur bestiale ; 53 % de victoires au bot : pas touché).

Changements : charges arcaniques **+1 par charge** (Stabilité +2), Projectiles arcaniques 4 × 2, Éviscération **5 par combo**, Main de l'abîme **2 diablotins** ; ennemis normaux de la Nécropole **+15 % de PV**.

Mesure (bot expert, 30 runs, ± 18 points) : Profondeurs presque inchangées (Mage Arcane 1,9 → 2,2 tours, victoires 100 → 83 % ; Voleur 2,1 → 2,0 ; Démoniste 2,1 → 2,1). Nécropole : combats plus longs pour tous (Mage Arcane 2,2 → 3,0 tours, mécaniques vues 40 → 67 %), mais **Mage Arcane 97 → 47 %** de victoires (au-delà de la marge), Druide 70 → 53 %, Mage Givre 67 → 57 %, Guerrier Armes 90 → 77 %. Les réglages du Voleur et du Démoniste ne changent presque rien au bot : leurs dégâts viennent d'ailleurs (attaque de base, talents).

### 37.2 Paladin : les Auras sans contrepartie (8 décembre 2026)

Retirées : Vindicte −30 % de soins, Concentration −20 % aux Attaques. Bot expert, difficulté 0, 7 points, 30 runs (± 18 points), `PROFIL="Paladin" npm run balance -- duree.sim` (les arbres Protection et Sacré sont des builds `EXTRA`).

| Build | Profondeurs avant → après | tours normal | Nécropole avant → après | tours normal |
|---|---|---|---|---|
| Vindicte / Sacré | 90 → 97 % | 2.8 → 2.7 | 100 → 97 % | 3.4 → 3.5 |
| Protection / Sacré | 60 → 57 % | 4.2 → 4.6 | 77 → 57 % | 6.8 → 6.8 |
| Sacré / Vindicte | 93 → 93 % | 3.2 → 3.2 | 93 → 97 % | 4.3 → 4.5 |

Rien ne bouge au-delà de la marge : le Paladin reste tout aussi fort, on ne touche pas aux bonus de Dépense. **À surveiller** : l'arbre Protection (Dévotion, sans rapport avec ce changement) est le plus bas (57-77 %), avec des combats longs (déchaînement atteint dans 51-66 % des combats de gardien et de seigneur) ; à confirmer à 100 runs avant d'y toucher.

## 38. Récapitulatif avant / après : « Le temps du combat » (8 décembre 2026)

Tout ce qui change par rapport à `dev` (`6712ed2`). Les chiffres entre parenthèses sont ceux de la carte améliorée.

### 38.1 Règles

| Règle | Avant | Après |
|---|---|---|
| Charges arcaniques (Mage) | +2 dégâts par charge | +1 dégât par charge |
| Talent Stabilité (Mage) | +3 par charge | +2 par charge |
| Aura de vindicte (Paladin) | soins −30 % | aucune contrepartie |
| Aura de concentration (Paladin) | Attaques −20 % | aucune contrepartie |
| Sbires d'un gardien ou d'un seigneur (Nécropole) | PV de base | +10 PV de base, avant le pourcentage (rats du Charnier +5) |
| Déchaînement des gardiens | tour 10 (Nécropole : 12) | tour 9 partout |
| Déchaînement des seigneurs | Vulkhar 14, Vhaeryx 16, Yzhar 18, Sonneur 16, Recouseur 20, Sarvok 20 | Vulkhar 13, Vhaeryx 14, Yzhar 16, Sonneur 14, Recouseur 16, Sarvok 17 |

### 38.2 Cartes

| Classe | Carte | Avant | Après |
|---|---|---|---|
| Chaman | Chaîne d'éclairs | Inflige 8, 6, 4 dégâts à 3 ennemis. Résonance (Air) : un de plus. (Inflige 11, 8, 5 dégâts à 3 ennemis. Résonance (Air) : un de plus.) | Inflige 10, 7, 5 dégâts à 3 ennemis. Résonance (Air) : un de plus. (Inflige 13, 10, 6 dégâts à 3 ennemis. Résonance (Air) : un de plus.) |
| Chaman | Choc de flammes | Inflige 4 dégâts. DoT 2 pendant 3 tours. (Inflige 6 dégâts. DoT 3 pendant 3 tours.) | Inflige 5 dégâts. DoT 2 pendant 3 tours. (Inflige 7 dégâts. DoT 3 pendant 3 tours.) |
| Chaman | Choc de givre | Inflige 5 dégâts. Ralenti 2 tours. (Inflige 8 dégâts. Ralenti 2 tours.) | Inflige 7 dégâts. Ralenti 2 tours. (Inflige 10 dégâts. Ralenti 2 tours.) |
| Chaman | Coup de lave | Inflige 8 dégâts, +4 si l'Arme de flammes est active. (Inflige 11 dégâts, +5 si l'Arme de flammes est active.) | Inflige 10 dégâts, +4 si l'Arme de flammes est active. (Inflige 13 dégâts, +5 si l'Arme de flammes est active.) |
| Chaman | Grondement de tonnerre | Inflige 5 dégâts à tous les ennemis. Ils sont Démoralisés 1 tour. (Inflige 7 dégâts à tous les ennemis. Ils sont Démoralisés 1 tour.) | Inflige 6 dégâts à tous les ennemis. Ils sont Démoralisés 1 tour. (Inflige 8 dégâts à tous les ennemis. Ils sont Démoralisés 1 tour.) |
| Chaman | Jet de lave | Inflige 12 dégâts, doublés si la cible subit un de tes DoT. (Inflige 16 dégâts, doublés si la cible subit un de tes DoT.) | Inflige 14 dégâts, doublés si la cible subit un de tes DoT. (Inflige 18 dégâts, doublés si la cible subit un de tes DoT.) |
| Chaman | Lame foudroyante | Inflige 6 dégâts. Un éclair inflige 3 dégâts à un autre ennemi. (Inflige 9 dégâts. Un éclair inflige 5 dégâts à un autre ennemi.) | Inflige 8 dégâts. Un éclair inflige 3 dégâts à un autre ennemi. (Inflige 11 dégâts. Un éclair inflige 5 dégâts à un autre ennemi.) |
| Chaman | Orbe de foudre | Inflige 4 dégâts maintenant, et 4 au début de ton prochain tour. (Inflige 6 dégâts maintenant, et 6 au début de ton prochain tour.) | Inflige 5 dégâts maintenant, et 5 au début de ton prochain tour. (Inflige 7 dégâts maintenant, et 7 au début de ton prochain tour.) |
| Chaman | Tourbillon des vents | Inflige 6 dégâts à tous les ennemis. (Inflige 9 dégâts à tous les ennemis.) | Inflige 8 dégâts à tous les ennemis. (Inflige 11 dégâts à tous les ennemis.) |
| Chasseur | Salve | Inflige 4 dégâts à tous les ennemis, 3 fois. (Inflige 5 dégâts à tous les ennemis, 3 fois.) | Inflige 6 dégâts à tous les ennemis, 2 fois. (Inflige 8 dégâts à tous les ennemis, 2 fois.) |
| Druide | Coup de griffe | Ours : inflige 6 dégâts. Gagne 5 blocage. (Ours : inflige 8 dégâts. Gagne 7 blocage.) | Ours : inflige 7 dégâts. Gagne 5 blocage. (Ours : inflige 9 dégâts. Gagne 7 blocage.) |
| Druide | Feu de lune | Inflige 4 dégâts. DoT 2 pendant 4 tours. (Inflige 6 dégâts. DoT 3 pendant 4 tours.) | Inflige 5 dégâts. DoT 2 pendant 4 tours. (Inflige 7 dégâts. DoT 3 pendant 4 tours.) |
| Druide | Feu stellaire | Astrale : inflige 14 dégâts. (Astrale : inflige 19 dégâts.) | Astrale : inflige 17 dégâts. (Astrale : inflige 22 dégâts.) |
| Druide | Lacération | Félin : inflige 5 dégâts. Saignement 2. +1 combo. (Félin : inflige 7 dégâts. Saignement 3. +1 combo.) | Félin : inflige 6 dégâts. Saignement 2. +1 combo. (Félin : inflige 8 dégâts. Saignement 3. +1 combo.) |
| Druide | Ouragan | Astrale : inflige 5 dégâts à tous, 3 fois. Ils sont Ralentis 1 tour. (Astrale : inflige 7 dégâts à tous, 3 fois. Ils sont Ralentis 1 tour.) | Astrale : inflige 7 dégâts à tous, 2 fois. Ils sont Ralentis 1 tour. (Astrale : inflige 10 dégâts à tous, 2 fois. Ils sont Ralentis 1 tour.) |
| Druide | Rayon lunaire | Astrale : inflige 8 dégâts, 12 si la cible subit un de tes DoT. (Astrale : inflige 11 dégâts, 16 si la cible subit un de tes DoT.) | Astrale : inflige 10 dégâts, 15 si la cible subit un de tes DoT. (Astrale : inflige 13 dégâts, 19 si la cible subit un de tes DoT.) |
| Druide | Revers de patte | Ours : inflige 6 dégâts à tous les ennemis. Gagne 2 rage. (Ours : inflige 9 dégâts à tous les ennemis. Gagne 2 rage.) | Ours : inflige 8 dégâts à tous les ennemis. Gagne 2 rage. (Ours : inflige 11 dégâts à tous les ennemis. Gagne 2 rage.) |
| Druide | Typhon | Astrale : inflige 6 dégâts à tous. Ils sont Démoralisés 1 tour. (Astrale : inflige 9 dégâts à tous. Ils sont Démoralisés 1 tour.) | Astrale : inflige 8 dégâts à tous. Ils sont Démoralisés 1 tour. (Astrale : inflige 11 dégâts à tous. Ils sont Démoralisés 1 tour.) |
| Démoniste | Main de l'abîme | Ajoute 3 diablotins à ta Légion. (Ajoute 4 diablotins à ta Légion.) | Ajoute 2 diablotins à ta Légion. (Ajoute 3 diablotins à ta Légion.) |
| Guerrier | Coup de tonnerre | 4 dégâts à tous les ennemis. Ralenti 1. (7 dégâts à tous les ennemis. Ralenti 1.) | 6 dégâts à tous les ennemis. Ralenti 1. (9 dégâts à tous les ennemis. Ralenti 1.) |
| Guerrier | Tempête d'acier | 4 dégâts à tous les ennemis, 4 fois. (5 dégâts à tous les ennemis, 4 fois.) | 8 dégâts à tous les ennemis, 2 fois. (10 dégâts à tous les ennemis, 2 fois.) |
| Mage | Tempête de neige | 3 fois : 4 dégâts et Gel 1 à tous les ennemis. (3 fois : 5 dégâts et Gel 1 à tous les ennemis.) | 2 fois : 6 dégâts et Gel 1 à tous les ennemis. Puis Gel 1. (2 fois : 8 dégâts et Gel 1 à tous les ennemis. Puis Gel 1.) |
| Paladin | Marteau de piété | Inflige 4 dégâts à tous les ennemis. Gagne 3 blocage. ✦1 (Inflige 6 dégâts à tous les ennemis. Gagne 4 blocage. ✦1) | Inflige 5 dégâts à tous les ennemis. Gagne 3 blocage. ✦1 (Inflige 7 dégâts à tous les ennemis. Gagne 4 blocage. ✦1) |
| Paladin | Tourbillon sacré | 2 énergie · Inflige 5 dégâts à tous les ennemis. ✦1 (Inflige 7 dégâts à tous les ennemis. ✦1) | 1 énergie · Inflige 5 dégâts à tous les ennemis. ✦1 (Inflige 7 dégâts à tous les ennemis. ✦1) |
| Prêtre | Attaque mentale | Inflige 9 dégâts. (Inflige 12 dégâts.) | Inflige 11 dégâts. (Inflige 14 dégâts.) |
| Prêtre | Châtiment ardent | Inflige 8 dégâts. Soigne 2 PV. (Inflige 11 dégâts. Soigne 3 PV.) | Inflige 9 dégâts. Soigne 2 PV. (Inflige 12 dégâts. Soigne 3 PV.) |
| Prêtre | Feu sacré | Inflige 10 dégâts. DoT 3 pendant 3 tours. Soigne 2 PV. (Inflige 14 dégâts. DoT 4 pendant 3 tours. Soigne 3 PV.) | Inflige 12 dégâts. DoT 3 pendant 3 tours. Soigne 2 PV. (Inflige 16 dégâts. DoT 4 pendant 3 tours. Soigne 3 PV.) |
| Prêtre | Lumière éclatante | Inflige 8 dégâts à tous les ennemis. Soigne 4 PV. (Inflige 11 dégâts à tous les ennemis. Soigne 6 PV.) | Inflige 10 dégâts à tous les ennemis. Soigne 4 PV. (Inflige 13 dégâts à tous les ennemis. Soigne 6 PV.) |
| Prêtre | Nova sacrée | Inflige 4 dégâts à tous les ennemis. Soigne 3 PV. (Inflige 6 dégâts à tous les ennemis. Soigne 4 PV.) | Inflige 5 dégâts à tous les ennemis. Soigne 3 PV. (Inflige 7 dégâts à tous les ennemis. Soigne 4 PV.) |
| Prêtre | Pénitence | Inflige 4 dégâts 2 fois. Gagne 2 Égide. (Inflige 5 dégâts 2 fois. Gagne 3 Égide.) | Inflige 5 dégâts 2 fois. Gagne 2 Égide. (Inflige 6 dégâts 2 fois. Gagne 3 Égide.) |
| Prêtre | Rayon de lumière | Inflige 12 dégâts. Gagne 4 Égide. (Inflige 16 dégâts. Gagne 6 Égide.) | Inflige 15 dégâts. Gagne 4 Égide. (Inflige 19 dégâts. Gagne 6 Égide.) |
| Prêtre | Éclat d'ombre | Inflige 5 dégâts à tous les ennemis. (Inflige 8 dégâts à tous les ennemis.) | Inflige 6 dégâts à tous les ennemis. (Inflige 9 dégâts à tous les ennemis.) |
| Voleur | Valse des lames | Inflige 3 dégâts à tous les ennemis, 4 fois. +2 combo. (Inflige 4 dégâts à tous les ennemis, 4 fois. +2 combo.) | Inflige 6 dégâts à tous les ennemis, 2 fois. +2 combo. (Inflige 8 dégâts à tous les ennemis, 2 fois. +2 combo.) |
| Voleur | Éviscération | Coup final : inflige 5 dégâts + 6 par combo. (Coup final : inflige 5 dégâts + 8 par combo.) | Coup final : inflige 5 dégâts + 5 par combo. (Coup final : inflige 5 dégâts + 7 par combo.) |

### 38.3 Armes (41 objets, jumelles regroupées)

| Arme | Rareté | Avant | Après |
|---|---|---|---|
| Masse des flammes / Bâton des flammes | rare | Tes Attaques infligent +3 dégâts et appliquent Brûlure 1. | Tes Attaques infligent +2 dégâts et appliquent Brûlure 1. |
| Marteau des profondeurs / Bâton des profondeurs | épique | Tes Attaques infligent +5 dégâts. Tes Compétences coûtent 1 de plus. | Tes Attaques infligent +4 dégâts. Tes Compétences coûtent 1 de plus. |
| Griffe rouge / Lame du Dragon-Alchimiste / Lame d'Asheth / Sceptre de Neshet / Bâton d'écaille rouge / Sceptre du Dragon-Alchimiste | rare | Tes Attaques infligent +3 dégâts. | Tes Attaques infligent +2 dégâts. |
| Os de dragon taillé / Bâton d'os de dragon | rare | Tes Attaques infligent +2 dégâts, et +5 contre les Morts-vivants. | Tes Attaques infligent +2 dégâts, et +3 contre les Morts-vivants. |
| Bâton du prophète / Glaive du prophète | rare | Tes Sorts infligent +3 dégâts. Tes effets de zone infligent +2 dégâts. | Tes Sorts infligent +2 dégâts. Tes effets de zone infligent +2 dégâts. |
| Lame de la lignée / Sceptre de la lignée | épique | Tes Attaques infligent +6 dégâts. −8 PV max. | Tes Attaques infligent +5 dégâts. −8 PV max. |
| Tentacule pétrifié | rare | Tes Attaques et tes Sorts infligent +4 dégâts. | Tes Attaques et tes Sorts infligent +3 dégâts. |
| Os de la Sentinelle / Bâton de la Sentinelle / Hallebarde du trône / Sceptre du trône | rare | Tes Attaques infligent +3 dégâts. 6 blocage au début de chaque combat. | Tes Attaques infligent +2 dégâts. 6 blocage au début de chaque combat. |
| Chaîne du Sonneur / Bâton du glas | rare | Tes Attaques infligent +4 dégâts. Les ennemis commencent le combat Démoralisés 1 tour. | Tes Attaques infligent +3 dégâts. Les ennemis commencent le combat Démoralisés 1 tour. |
| Glas éternel / Sceptre du glas éternel | épique | Tes Attaques infligent +6 dégâts. Quand tu tues un ennemi, gagne 1 énergie (1 fois par tour). | Tes Attaques infligent +4 dégâts. Quand tu tues un ennemi, gagne 1 énergie (1 fois par tour). |
| Crochet de Gruthak / Bâton recousu | rare | Tes Attaques infligent +3 dégâts. +8 PV max. | Tes Attaques infligent +2 dégâts. +8 PV max. |
| Pelle du charnier / Bâton du charnier | rare | Tes Attaques infligent +2 dégâts, et +3 contre les Morts-vivants. | Tes Attaques infligent +2 dégâts, et +2 contre les Morts-vivants. |
| Scalpel du Recouseur / Sceptre du Recouseur | rare | Tes Attaques infligent +4 dégâts. Tuer un ennemi te soigne de 2 PV. | Tes Attaques infligent +3 dégâts. Tuer un ennemi te soigne de 2 PV. |
| Les Six Bras / Bâton aux six bras | épique | Tes Attaques infligent +5 dégâts. +1 énergie au premier tour de chaque combat. | Tes Attaques infligent +3 dégâts. +1 énergie au premier tour de chaque combat. |
| Lame de Vaelith / Bâton de Vaelith | rare | Tes Attaques infligent +4 dégâts. Tu es protégé du Givremort. | Tes Attaques infligent +3 dégâts. Tu es protégé du Givremort. |
| Lance de l'Œil / Orbe de la Nécropole | rare | Tes Attaques infligent +3 dégâts. Pioche 1 carte de plus au premier tour de chaque combat. | Tes Attaques infligent +2 dégâts. Pioche 1 carte de plus au premier tour de chaque combat. |
| Lame de la liche / Bâton de la liche | rare | Tes Attaques infligent +5 dégâts, et +3 contre les Morts-vivants. | Tes Attaques infligent +3 dégâts, et +2 contre les Morts-vivants. |
| Givre éternel / Sceptre du givre éternel | épique | Tes Attaques infligent +7 dégâts. Les ennemis commencent le combat Démoralisés 2 tours. | Tes Attaques infligent +4 dégâts. Les ennemis commencent le combat Démoralisés 2 tours. |

### 38.4 Ennemis (PV de base, ordre des actions et attaques changés)

PV : ennemis ordinaires des Profondeurs +30 %, gardiens +15 % (chapitre III +25 %), Vhaeryx +10 %, gardiens de la Nécropole et Recouseur +15 %, ennemis ordinaires de la Nécropole +15 % (puis +10 PV de base pour les sbires d'un gardien ou d'un seigneur). Les pourcentages de difficulté s'ajoutent ensuite.

| Ennemi | PV avant → après | Actions avant → après |
|---|---|---|
| Molosse de braise | 18-22 → 23-29 |  |
| Éclaireur cendreux | 14-16 → 18-21 |  |
| Étincelle vivante | 8 → 10 |  |
| Seigneur des cendres | 36 → 47 | A15, A7, buff → A15, buff, A7 |
| Lieutenant ardent | 30 → 39 |  |
| Sœur Cendrine | 75 → 86 |  |
| Gardien de lave | 32 → 42 |  |
| Prêtre de la flamme | 22 → 29 |  |
| Morvax le Maudisseur | 85 → 98 |  |
| Croc-de-lave | 90 → 103 | A10, A10, curse → A10, curse, A10 |
| Gorlok le Fragmenté | 70 → 80 |  |
| Baron Vossk | 95 → 109 |  |
| Zhaal le Tisseur | 80 → 92 |  |
| Krâgg le Mange-roche | 95 → 109 | A10, A10, heal → A10, heal, A10 |
| Molosse enragé | 24 → 31 |  |
| Grand Intendant Saldris | 60 → 69 |  |
| Héraut Brannoc | 70 → 80 |  |
| Dragonnet noir | 13 → 17 | A5, A5, blink → A7, blink, A7 |
| Drakônide de la couvée | 40 → 52 |  |
| Alchimiste gobelin | 20 → 26 |  |
| Serviteur rapiécé | 32 → 42 | A9 → A11 |
| Drake d'os | 48 → 62 |  |
| Chimère d'essai | 55 → 72 |  |
| Garde draconique | 60 → 78 |  |
| Skarn, Gardien des couvées | 100 → 115 |  |
| Ysolde la Rouge | 160 → 184 |  |
| Contremaître Draksis | 130 → 150 |  |
| Braise | 62 → 71 |  |
| Ombre | 62 → 71 |  |
| Cendre | 62 → 71 |  |
| Prismagor | 160 → 184 |  |
| Grizzik l'Alchimiste fou | 110 → 126 |  |
| Ossyrax, le Drake ressuscité | 110 → 126 |  |
| Vashka, Gardienne des œufs | 100 → 115 |  |
| Vhaeryx | 320 → 352 |  |
| Scarabée de la ruche | 10 → 13 |  |
| Soldat d'Irem | 40 → 52 |  |
| Prêtre-insecte | 28 → 36 |  |
| Momie d'Irem | 38 → 49 | A8, curse, A8 → A10, curse, A10 |
| Ver des sables mineur | 35 → 46 |  |
| Gardien d'obsidienne | 60 → 78 |  |
| Garde royale scarabée | 55 → 72 |  |
| Le Prophète Méhkar | 100 → 125 |  |
| Asheth | 80 → 100 |  |
| Neshet | 80 → 100 |  |
| Gharul, le Ver des sables | 140 → 175 | A14, A8, burrow, A24 → A14, burrow, A24, A8 |
| Kesh | 60 → 75 |  |
| Vorra | 45 → 56 |  |
| Tazz | 40 → 50 |  |
| Le Limon primordial | 110 → 138 |  |
| Sartaq, le Colosse d'obsidienne | 160 → 200 |  |
| Nebet, l'Oracle aveugle | 95 → 119 |  |
| Squelette des ponts | 14-15 → 16-17 | A6 → A8 |
| Archer d'os | 16-17 → 18-20 | A5, A5, A3x3 → A6, A6, A3x3 |
| Goule affamée | 24-26 → 28-30 |  |
| Spectre du vent | 20-22 → 23-25 |  |
| Porte-cloche | 30-32 → 34-37 |  |
| Chevalier des nuées | 48-50 → 55-57 |  |
| La Sentinelle du pont | 110 → 126 |  |
| Jumeau de suaire | 60 → 69 |  |
| Morwen, la Pleureuse | 95 → 109 |  |
| Momie de garde | 34-36 → 39-41 |  |
| Embaumeur | 26-28 → 30-32 |  |
| Rat de crypte | 8-9 → 9-10 |  |
| Assemblage mineur | 40-42 → 46-48 | A12, A12, heal → A12, heal, A12 |
| Porte-cercueil | 50-52 → 57-60 |  |
| Liche novice | 30-32 → 34-37 |  |
| Gruthak, l'Abomination | 170 → 195 |  |
| La Matrone des bandelettes | 120 → 138 | A11, A6x2, heal → A11, heal, A6x2 |
| Le Gardien du charnier | 140 → 161 |  |
| Le Recouseur | 240 → 276 |  |
| Champion déchu | 55-57 → 63-66 |  |
| Gardien de glace | 40-42 → 46-48 |  |
| Âme liée | 18-19 → 21-22 |  |
| Nécromancien | 34-36 → 39-41 |  |
| Wyrm d'os | 70-74 → 80-85 |  |
| Garde du trône | 70 → 80 |  |
| Vaelith, la Captive de glace | 150 → 172 |  |
| L'Œil de la Nécropole | 130 → 150 |  |

(A10 = attaque de 10 ; A3x3 = 3 coups de 3.)

### 38.5 Mesure au bot, avant / après

Bot expert, difficulté 0, 7 points de talent, 30 runs par build : **± 18 points sur les victoires** (un écart plus petit n'est pas sûr). « Mécaniques vues » : part des combats ordinaires où l'ennemi a eu le temps de montrer autre chose qu'une attaque.

**Profondeurs**

| Build | Victoires | Tours par combat ordinaire | Gardien | Seigneur | Mécaniques vues | Déchaînement atteint |
|---|---|---|---|---|---|---|
| Chasseur Bêtes/Survie | 53 % → 53 % | 1.4 → 1.8 | 3.5 → 4.3 | 10.4 → 11.6 | 20 % → 37 % | 6 % → 10 % |
| Démoniste Démo/Destr | 100 % → 100 % | 1.5 → 2.1 | 3.4 → 4.2 | 9.1 → 10.3 | 19 % → 41 % | 3 % → 10 % |
| Mage Arcane/Feu | 97 % → 87 % | 1.7 → 2.1 | 3.1 → 3.7 | 7.0 → 7.3 | 24 % → 39 % | 1 % → 1 % |
| Voleur Assa/Combat | 93 % → 87 % | 1.7 → 2.0 | 2.8 → 3.3 | 8.7 → 8.7 | 16 % → 25 % | 2 % → 1 % |
| Guerrier Armes/Fur | 100 % → 87 % | 2.1 → 2.4 | 3.4 → 3.8 | 8.7 → 9.0 | 22 % → 41 % | 1 % → 6 % |
| Paladin Vind/Sacré | 87 % → 97 % | 2.2 → 2.7 | 3.9 → 5.5 | 13.5 → 14.6 | 28 % → 52 % | 10 % → 27 % |
| Mage Givre/Feu | 87 % → 90 % | 2.6 → 3.1 | 4.4 → 5.0 | 10.2 → 10.4 | 51 % → 71 % | 4 % → 10 % |
| Guerrier Prot/Fur | 87 % → 87 % | 3.1 → 3.8 | 5.7 → 5.8 | 12.6 → 13.5 | 55 % → 77 % | 14 % → 24 % |
| Chaman Élém/Resto | 80 % → 80 % | 3.5 → 3.9 | 6.1 → 6.6 | 20.1 → 17.8 | 68 % → 82 % | 31 % → 39 % |
| Druide Équi/Resto | 80 % → 77 % | 4.3 → 5.3 | 8.7 → 8.7 | 33.0 → 31.5 | 81 % → 91 % | 56 % → 69 % |
| Prêtre Disc/Sacré | 67 % → 80 % | 4.3 → 5.1 | 8.0 → 8.4 | 25.3 → 23.1 | 80 % → 91 % | 52 % → 65 % |
| **Moyenne** | 85 % → 84 % | 2.6 → 3.1 | 4.8 → 5.4 | 14.4 → 14.3 | 42 % → 59 % | 16 % → 24 % |

**Nécropole céleste**

| Build | Victoires | Tours par combat ordinaire | Gardien | Seigneur | Mécaniques vues | Déchaînement atteint |
|---|---|---|---|---|---|---|
| Voleur Assa/Combat | 100 % → 83 % | 2.1 → 2.5 | 2.9 → 3.5 | 7.2 → 7.3 | 19 % → 37 % | 1 % → 1 % |
| Chasseur Bêtes/Survie | 97 % → 97 % | 2.1 → 2.7 | 3.4 → 4.8 | 9.4 → 10.6 | 45 % → 63 % | 1 % → 7 % |
| Mage Arcane/Feu | 93 % → 73 % | 2.3 → 2.9 | 3.2 → 4.3 | 7.1 → 8.1 | 38 % → 64 % | 0 % → 1 % |
| Démoniste Démo/Destr | 100 % → 93 % | 2.5 → 2.8 | 4.2 → 4.5 | 8.6 → 9.2 | 48 % → 72 % | 0 % → 1 % |
| Guerrier Armes/Fur | 93 % → 77 % | 2.7 → 2.9 | 3.3 → 4.0 | 7.8 → 8.3 | 37 % → 50 % | 1 % → 1 % |
| Paladin Vind/Sacré | 97 % → 97 % | 3.1 → 3.5 | 4.1 → 4.8 | 9.2 → 9.3 | 55 % → 67 % | 7 % → 6 % |
| Mage Givre/Feu | 70 % → 53 % | 3.8 → 4.1 | 5.4 → 5.5 | 9.2 → 9.7 | 80 % → 87 % | 5 % → 4 % |
| Guerrier Prot/Fur | 100 % → 93 % | 4.7 → 5.5 | 5.8 → 6.6 | 12.3 → 13.5 | 81 % → 95 % | 11 % → 24 % |
| Chaman Élém/Resto | 97 % → 87 % | 5.1 → 5.1 | 7.5 → 7.8 | 14.5 → 14.4 | 92 % → 94 % | 20 % → 34 % |
| Druide Équi/Resto | 67 % → 53 % | 6.2 → 6.6 | 10.2 → 9.8 | 18.6 → 19.5 | 97 % → 99 % | 33 % → 61 % |
| Prêtre Disc/Sacré | 67 % → 70 % | 6.4 → 6.1 | 9.1 → 9.1 | 18.1 → 15.9 | 98 % → 96 % | 34 % → 45 % |
| **Moyenne** | 89 % → 80 % | 3.7 → 4.1 | 5.4 → 5.9 | 11.1 → 11.4 | 63 % → 75 % | 10 % → 17 % |

**Lecture :**
- **Profondeurs** : les combats ordinaires durent un demi-tour de plus (2,6 → 3,1), les ennemis montrent leur mécanique bien plus souvent (42 → 59 %), et les victoires ne bougent pas en moyenne.
- **Nécropole** : combats un peu plus longs (3,7 → 4,1) et mécaniques plus vues (63 → 75 %), mais **les victoires baissent d'environ 10 points en moyenne**. Aucun build seul ne dépasse la marge ; les plus touchés : Guerrier Armes 93 → 77 %, Voleur 100 → 83 %, Mage Givre 70 → 53 %, Druide 67 → 53 %. C'est voulu en partie (la Nécropole était facile au bot : 89 % en moyenne avant), à relire au prochain export.
- **L'écart entre classes reste grand** : Chasseur, Démoniste, Mage Arcane et Voleur finissent encore leurs combats ordinaires des Profondeurs en 2 tours environ ; Prêtre et Druide en 5. Le Druide et le Prêtre atteignent le déchaînement dans 65-69 % des combats de gardien et de seigneur des Profondeurs.
- **Paladin** (§37.2) : les Auras sans contrepartie ne changent rien au bot. **Mage Arcane** : Projectiles arcaniques revenus à 3 × 3 (Nécropole 47 → 73 %, contre 93 % avant tout le chantier).


## 39. « Le début du jeu » (9-10 décembre 2026)

But : rendre les premières expéditions moins dures et les premiers talents utiles, sans toucher au haut de l'échelle.

### 39.1 Étape 1 : règles

- **Points de talent** : 2 au niveau 1, puis +1 par niveau, 10 au plus (`talentPointsAt` dans `talents.ts`). Profil en **version 15** (`talentBonus` : message une fois dans le hall).
- **PV des ennemis des Profondeurs par tiers** : la hausse des PV de base de « Le temps du combat » (§38.4) n'est complète qu'à partir de la difficulté 3 ; difficulté 0 : PV d'avant, 1 : un tiers de la hausse, 2 : deux tiers (`hp_raise.ts`, `hpRaiseShare`, `mods.hpRaise`). Nécropole : hausse complète.
- **Déchaînement** des gardiens et des seigneurs : +1 tour en difficulté 0, puis 1 tour plus tôt aux difficultés 2, 5 et 8 (`enrageEarlier`).

### 39.2 Étape 2 : cartes et talents

- **11 cartes épiques de talent Innées** (toujours dans la première main) : Frappe mortelle, Avatar de lumière, Courroux vengeur, Gardien des rois, Champ de pièges, Cœur sauvage, Avatar de la tempête, Totem des marées, Tempête arcanique, Pyrolance, Fracas glaciaire (`innate` de `CardDef`).
- Épiques relevées : Avatar de lumière 2 énergie (1), Frappe mortelle 2 rage, Champ de pièges 0 énergie, **Récolte des âmes** (2 énergie, 1 améliorée) inflige le reste des DoT **sans les retirer** et sans ×1,5 amélioré, **Seigneur infernal 3 tours**, **Ardent défenseur 5 blocage par Dépense**.
- Talents pièges relevés : Méditation, Esprit clair, Souffle du dragon, Fragilité, Réflexes, Voile de l'ombre, Malédictions durables ; sorts en double avec un bonus en plus de la recharge (Coup de pied +6, Marteau du jugement +1 étourdissement, Feindre la mort 8 blocage).
- Voleur : Éviscération 5 + 6 par combo (8 améliorée). Démoniste : Pacte démoniaque +1 action, Légion nombreuse 1 diablotin au départ, Main de l'abîme revenue à 3 diablotins (4).
- **Prêtre** : au plafond, l'Égide en trop frappe un ennemi au hasard (**1 dégât pour 2 points**, le point seul est gardé : `aegisSpill`) ; jauge « pleine » qui brille ; Éclat de foi en « Sacrifice » avec le vrai chiffre ; talents Égide vengeresse (**2 dégâts**), Esprit martyr, Jugement de la foi, Foi armée, Concentration de l'ombre, Gardien céleste, Faim vampirique ; Nova de lumière 4/4.
- **Mage** : Brûlure plafonnée à 30 ; Gel endurci (+1 au seuil à chaque gel) ; Barrière 8 blocage (11) ; la Surcharge devient la **Pleine charge** (à 4 charges, le Sort arcane suivant +8, +12 avec Stabilité, puis les charges partent) ; Mémoire arcanique, Impact, Givre durable, Hiver sans fin changés.
- **Bot** : il joue enfin Évocation, Transfusion de puissance, Rappel totémique et Pouvoir des arcanes.
- Étape 3 (pastille « Conseillé pour débuter ») : abandonnée.

### 39.3 Mesure au bot

Bot moyen, 30 runs par case (**± 17 points**), victoires en difficulté 0, étape 1 → étapes 1 + 2. Cibles : niveau 1 (2 points) 15-25 %, niveau 3 (4 points) 35-50 %, niveau 5 (6 points) 50-65 %.

| Build | 2 points | 4 points | 6 points |
|---|---|---|---|
| Guerrier Prot/Fur | 17 → 17 | 17 → 17 | 57 → 57 |
| Guerrier Armes/Fur | 23 → 23 | 23 → 23 | 53 → 53 |
| Mage Givre/Feu | 3 → 10 | 53 → 50 | 83 → 60 |
| Mage Arcane/Feu | 20 → 20 | 27 → 57 | 40 → 77 |
| Prêtre Disc/Sacré | 27 → 57 | 33 → 73 | 30 → 90 |
| Voleur Assa/Combat | 0 → 0 | 10 → 20 | 40 → 40 |
| Paladin Vind/Sacré | 43 | 70 | 93 |
| Chasseur Bêtes/Survie | 13 | 47 | 40 |
| Druide Équi/Resto | 0 | 7 | 43 |
| Chaman Élém/Resto | 20 | 17 | 60 |
| Démoniste Démo/Destr | 43 → 70 | 97 → 97 | 97 → 90 |

Un seul chiffre : identique avant et après (les changements arrivent avec plus de points). Prêtre : la première version de l'étape 2 donnait 57 / **100** / 93 ; une sonde (Égide en trop, Égide vengeresse, Foi armée retirées tour à tour) a montré qu'Égide vengeresse pèse dès 2 points et l'Égide en trop à partir de 4 ; les deux ont été baissées (3 → 2 dégâts, 1 dégât pour 2 points). Une partie de la hausse vient du bot, qui joue maintenant Transfusion : l'ancien 33 % sous-estimait le Prêtre.

**Décision (10 décembre 2026)** : on ne touche plus aux classes dans ce chantier. Paladin, Démoniste et Prêtre au-dessus de la cible, Voleur, Druide, Chaman et Guerrier (4 points) en dessous : à régler ensemble avec la grille de cibles (issue #6).

## 40. « Flammes et butin » (20 décembre 2026)

Fiche : `docs/FLAMMES_ET_BUTIN.md`. Bot moyen, 40 runs par case (± 15 points par case, moins sur les moyennes).

### 40.1 Ancien contre nouveau (moyenne des 11 profils de `difficulte.sim`, BASE + AUTRES)

Victoire (chapitre II atteint) :

| Points | Difficulté | Ancien | Nouveau |
|---|---|---|---|
| 4 | 0 | 46 % (88 %) | 50 % (97 %) |
| 4 | 5 | 10 % (50 %) | 18 % (67 %) |
| 4 | 10 | 1 % (11 %) | 3 % (22 %) |
| 7 | 0 | 69 % (98 %) | 73 % (100 %) |
| 7 | 5 | 32 % (78 %) | 39 % (89 %) |
| 7 | 10 | 5 % (41 %) | 8 % (53 %) |

Les Flammes font aller nettement plus loin (+10 à +17 points au chapitre II) et gagner un peu plus (+3 à +8 points).

### 40.2 Chaque épique de seigneur porté dès le départ (difficulté 5, 7 points, 40 runs)

Sonde jetable (non gardée) : l'objet équipé au départ, pour comparer les objets entre eux (pas leur vraie valeur en run).

| Objet | Guerrier | Mage | Prêtre | Moyenne |
|---|---|---|---|---|
| (aucun) | 33 | 53 | 48 | 45 |
| Flamme captive (référence) | 55 | 75 | 78 | 69 |
| Tentacule greffé | 65 | 78 | 88 | 77 |
| Lame de l'oubli | 68 | 73 | 90 | 77 |
| Œil du brasier | 58 | 85 | 85 | 76 |
| Couronne de l'alchimiste | 68 | 78 | 80 | 75 |
| Cœur d'Yzhar | 50 | 80 | 85 | 72 |
| Marteau des profondeurs | 53 | 68 | 83 | 68 |
| Sang de dragon | 43 | 83 | 68 | 65 |
| Lame de la lignée | 55 | 58 | 80 | 64 |
| Couronne de cendres | 40 | 70 | 75 | 62 |
| Carapace divine | 48 | 58 | 80 | 62 |
| Cœur de magma | 50 | 58 | 75 | 61 |
| Cœur d'Ossyrax | 38 | 83 | 63 | 61 |
| Couronne d'Irem | 55 | 50 | 75 | 60 |
| Sceau du Souverain | 53 | 55 | 70 | 59 |
| Fiole de démesure | 48 | 50 | 80 | 59 |
| Écaille de Prismagor | 38 | 70 | 68 | 59 |
| Braise du Souverain | 43 | 68 | 60 | 57 |
| Cendre de phénix | 45 | 60 | 63 | 56 |
| Croc chromatique | 48 | 58 | 50 | 52 |

Plus de « piège » à 5 % comme avant : tous les épiques sont entre +7 et +32 points au-dessus de « aucun ». Au-dessus de la Flamme captive : Tentacule greffé, Lame de l'oubli, Œil du brasier. Les plus bas : les trois nouveaux (Croc chromatique, Cendre de phénix, Braise du Souverain), puis Sceau, Fiole, Écaille, Couronne d'Irem. Le bot sous-estime sans doute la Cendre et la Braise (il ne garde pas ses Flammes exprès).

### 40.3 Après les réglages (21 décembre 2026)

Croc chromatique +40 % (au lieu de +25 %), Braise du Souverain +1 Puissance **et +1 Robustesse** par Flamme, Tentacule greffé 4 dégâts (au lieu de 5), Œil du brasier Brûlure 1 (au lieu de 2). Même sonde (difficulté 5, 7 points, 40 runs) :

| Objet | Guerrier | Mage | Prêtre | Moyenne | Avant |
|---|---|---|---|---|---|
| (aucun) | 30 | 55 | 48 | 44 | 45 |
| Flamme captive | 53 | 78 | 78 | 70 | 69 |
| Tentacule greffé | 53 | 60 | 85 | 66 | 77 |
| Œil du brasier | 40 | 65 | 73 | 59 | 76 |
| Braise du Souverain | 45 | 68 | 60 | 58 | 57 |
| Croc chromatique | 28 | 68 | 70 | 55 | 52 |

Tentacule greffé et Œil du brasier rentrent dans le rang. Croc chromatique et Braise du Souverain bougent peu au bot : à juger sur les choix des joueurs (taux de prise au prochain export) avant de les relever encore.

## 41. Druide : chaque arbre seul (21 décembre 2026)

Bot moyen, difficulté 0, 60 runs par ligne (**± 13 points**), un seul arbre rempli (sonde jetable). Victoires, chapitre II atteint, tours par combat ordinaire.

| Build | Victoires | Chapitre II | Tours/combat |
|---|---|---|---|
| Aucun talent | 2 % | 83 % | 4,9 |
| Astrale 2 points | 7 % | 95 % | 4,0 |
| Astrale 4 points (Éclipse Innée) | 10 % | 98 % | 3,9 |
| Astrale 4 points (Nuit étoilée) | 12 % | 97 % | 4,0 |
| Astrale 7 points (Convergence) | 52 à 55 % | 100 % | 3,8 |
| Farouche 4 points | 42 % | 100 % | 4,0 |
| Farouche 7 points | 45 % | 100 % | 4,1 |
| Restauration 4 points | 42 % | 98 % | 5,3 |
| Restauration 7 points | 60 % | 100 % | 6,0 |
| Équilibre 4 + Restauration 2 (build du banc) | 45 % | 100 % | 4,4 |

Constat : **l'Astrale est l'arbre faible avec peu de points** (10-12 % à 4 points contre 42 % pour Farouche et Restauration) ; elle ne rattrape qu'avec la carte épique (Convergence céleste). Ses paliers 1 à 4 sont des bonus de chiffres qui n'apportent presque rien, et le paquet de départ n'a aucun Sort lunaire. Le faible score du banc (Druide Équi/Resto) venait de là, pas de la Restauration. Piste : le Balancier et un échange de départ pour l'Équilibre (fiche du Druide §13).

## 42. Druide : le Balancier de l'Astrale (26 décembre 2026)

Sonde jetable (chaque arbre seul, difficulté 0, 60 runs, ± 13 points), mêmes graines que le §41. Cibles : Astrale 2 points 15-25 %, 4 points 35-45 %, 7 points 50-60 %.

| Build | §41 (avant) | Balancier | + Lune qui soigne | + Robustesse 2 | **+ Convergence 3, paliers relevés (retenu)** |
|---|---|---|---|---|---|
| Astrale 2 points (A,A) | 7 % | 15 % | 10 % | 22 % | **18 %** |
| Astrale 2 points (B,B) | — | 10 % | 10 % | 12 % | **12 %** |
| Astrale 4 points (A,A,B,A) | 10-12 % | 5 % | 7 % | 25 % | **37 %** |
| Astrale 4 points (A,B,B,B) | — | 13 % | 22 % | 25 % | **23 %** |
| Astrale 7 points | 52-55 % | 52 % | 68 % | 67 % | **57 %** |
| Équilibre 4 + Restauration 2 | 45 % | 43 % | 43 % | 53 % | **67 %** |
| Farouche 4 (inchangé) | 42 % | 45 % | 45 % | 42 % | 42 % |
| Restauration 4 (inchangée) | 42 % | 45 % | 47 % | 52 % | 52 % |

- **Où l'Astrale tombait** (30 runs, 4 points, avant la Robustesse) : 21 runs sur 30 contre Yzhar (66 PV perdus, les Tentacules géants résistent aux Sorts), 28 PV perdus contre Vulkhar (Farouche : 7). Il lui manquait de la tenue, pas des dégâts : d'où la Lune qui soigne et +2 Robustesse.
- **Convergence céleste** (sonde, 60 runs) : seule, sans autre talent, 45-47 % ; à 7 points, 67 % à 4 dégâts, **50 % à 3**, 32 % à 2. Elle faisait à elle seule le saut de 4 à 7 points.
- **À surveiller** : la voie B à 4 points (Cycle céleste, Nuit étoilée) reste basse, le mélange Équilibre 4 + Restauration 2 haut (67 %) ; non confirmé à 200 runs (choix de l'utilisateur). Renaissance passive non mesurée.

