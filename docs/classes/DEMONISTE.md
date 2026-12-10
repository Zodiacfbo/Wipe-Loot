# Classe : le Démoniste (refonte « trois voies »)

> Wipe & Loot · Fiche de classe · **Version 0.3, mise en jeu** (2 décembre 2026)
> Elle remplace la version 0.1 (familier + éclats + DoT pour tous les arbres), gardée dans [`DEMONISTE_V1_FAMILIER.md`](DEMONISTE_V1_FAMILIER.md).
> **Mise en jeu (2 décembre 2026, branche de session, pas encore publiée) :** lots 1 à 5 codés ; le lot 6 (passes de 200 runs du bot) reste à finir. Écarts à la proposition : voir §13. Les chiffres sont **indicatifs** : le bot les réglera.
> Même démarche que la refonte du Prêtre ([PRETRE.md](PRETRE.md)) : chaque arbre a sa propre boucle, et aucune ressource n'en coupe une autre.

---

## 0. Pourquoi une refonte

Dans la version 0.1, les trois arbres se ressemblent : tous jouent « éclats + familier + DoT ».

- **Les trois arbres tournent sur le même moteur.** Seule la couleur des cartes change.
- **Seule la Démonologie est jouée** (export du 27 novembre, issue #6). Les Invocations (Succube, Molosse) ne sont jamais prises : elles sont plus faibles que le Diablotin gratuit.
- **Les cartes épiques sont faibles** (mesure du bot, novembre 2026) : Tempête d'afflictions multiplie des DoT trop petits, Cataclysme de l'âme coûte trop cher en éclats conservés. Tout l'arbre Destruction est en retrait.
- **Les éclats et les Pactes en PV sont peu utilisés** : la classe n'a pas de « moment fort » où l'on dépense.

La version 0.2 donne à chaque arbre **un seul dépensier** (ce qui le définit) et **sa propre mécanique** :

| Arbre | Il génère… | Il dépense ses éclats pour… | Sa mécanique propre | Épique |
|---|---|---|---|---|
| **Affliction** | …des DoT et des Malédictions sur les ennemis | **consommer** les DoT d'un coup | les DoT (et un talent pour jouer **sans familier**) | **Récolte des âmes** |
| **Démonologie** | …des diablotins | invoquer des démons, **sacrifier** la Légion | la **Légion** (barre de diablotins) | **Tyran** |
| **Destruction** | …des éclats par le feu | des **pluies de feu** (AoE) ou un **trait démoniaque** (monocible) | l'Immolation (déjà en jeu) | **Seigneur infernal** |

> *Affliction pose et récolte. Démonologie élève une légion et la sacrifie. Destruction brûle.*

### Ce qui est commun, et ce qui est propre

| | Commun à toute la classe | Propre à l'arbre |
|---|---|---|
| **Éclats d'âme** | 0 à 5, **conservés d'un combat à l'autre** | quelle action en donne, et à quoi ils servent |
| **Prix du sang** | Pactes en PV, Siphons | — |
| **Familier** | Diablotin ou Rôdeur du néant, **gratuit** au départ | le talent **Grimoire de sacrifice** (Affliction) le retire |
| **Légion** | — | **Démonologie seulement** |

---

## 1. Identité

> *« Ma vie est un prix. Ta mort est un gain. »*

Le Démoniste manipule les ombres et les flammes de l'abîme. Il **paie de sa propre vie** pour gagner en puissance. Selon son arbre, il **ronge** ses ennemis avec des maux qui durent, **lève une légion** de démons ou **embrase** le champ de bataille.

- **Rôle :** dégâts (durée, AoE, monocible), invocations, contrôle.
- **Richesse du jeu :** ⭐⭐⭐ Riche.
- **Déblocage :** par l'expérience.
- **Fantasmes de jeu :**
  - **Affliction :** couvrir un boss de maux, puis tout récolter d'un coup.
  - **Démonologie :** remplir la barre de diablotins, puis la sacrifier pour un Tyran ou une implosion.
  - **Destruction :** jeter une pluie de feu sur tout un groupe, ou un trait unique sur le boss.

| Statistique | Valeur |
|---|---|
| **PV max** | 74 |
| **Énergie** | 3 par tour |
| **Ressource de classe** | Éclats d'âme (0 à 5), conservés d'un combat à l'autre |
| **Familier** | Diablotin ou Rôdeur du néant, au choix au début du combat (**sauf avec le Grimoire de sacrifice**) |
| **Sort de barre de départ** | Pacte de sang |

---

## 2. Les éclats d'âme

### Gagner des éclats (communs)
- Un ennemi **meurt avec au moins un de tes DoT ou une de tes Malédictions** : +1 éclat.
- **Succion d'âme** (ex-Siphon d'âme) : si la cible meurt ce tour-ci, +2 éclats.
- Certaines cartes et certains sorts.

### Gagner des éclats (propres à un arbre, par talent)
- **Affliction :** **Récolte des âmes** rend 1 éclat par effet consommé.
- **Démonologie :** palier 1, **Trait de l'ombre** donne 1 éclat (une fois par tour).
- **Destruction :** palier 2, **Incinérer, Immolation et Déflagration d'ombre** donnent 1 éclat (une fois par tour).

### Dépenser des éclats
Un coût en éclats s'affiche en violet. Chaque arbre a ses dépensiers (§5). **Règle d'équilibre** : on ne peut jamais payer plus d'éclats qu'on en possède, et aucune carte n'en demande plus de 2.

### Le prix du sang
Plusieurs cartes et sorts coûtent des **PV** au lieu de l'énergie. Le Démoniste gère sa vie comme une ressource, et ses Siphons de vie lui rendent une partie de ce qu'il dépense. Rien ne change ici par rapport à la v0.1.

---

## 3. Les mécaniques propres

### 3.1 Affliction : les DoT et la consommation
- **Le même DoT ne se cumule pas** : il garde les meilleures valeurs (comme aujourd'hui, `applyDot`).
- **Une seule de tes Malédictions par ennemi** (deux avec Double malédiction).
- **Consommer** un effet, c'est l'enlever de la cible et lui infliger d'un coup **tous les dégâts qu'il lui restait à infliger**. La carte épique et Moisson sombre s'appuient sur cette règle.
- **Le Grimoire de sacrifice** (talent, palier 2) :
  - **plus de familier** : l'écran de choix du début de combat disparaît ;
  - **à chaque tick de DoT, 20 % de chances que ton prochain Trait de l'ombre coûte 0** (le même drapeau que Contrecoup, qui ne se cumule pas).
  - Les cartes d'Invocation marchent toujours : on peut se faire un familier le temps d'un combat.

### 3.2 Démonologie : la Légion
- **Une barre de 0 à 6 diablotins**, propre à cet arbre. Elle apparaît seulement si le joueur a des points en Démonologie ou prend une carte qui la touche.
- **Elle se vide à chaque nouveau combat** (les éclats se conservent, la Légion non).
- **Chaque diablotin frappe à la fin de ton tour :** 2 dégâts à un ennemi au hasard (chacun son tour, pour que l'animation soit lisible).
- **Pas de PV :** un diablotin ne peut pas mourir (comme le familier). Il disparaît seulement si tu le sacrifies.
- **Les deux sacrifices :**
  - **Implosion** (rare) : détruit toute la Légion. **4 dégâts par diablotin à tous les ennemis.**
  - **Tyran** (épique) : détruit toute la Légion. Invoque un **gros démon pour 3 tours** (voir §5.3).
- **Démons majeurs** (Succube, Molosse infernal, Rôdeur du néant) : ils restent des démons uniques qui **remplacent le familier**. Ils servent à l'utilitaire (contrôle, dissipation, blocage) et ils sont **temporaires** : ils tiennent jusqu'à la fin du combat, puis le familier de départ revient au combat suivant.
- **« Rendre ça plus vivant » :**
  - un diablotin invoqué arrive avec son animation et un petit cri dans le journal ;
  - la barre de Légion montre les diablotins un par un, qui s'agitent à l'invocation et se précipitent sur l'ennemi quand ils frappent ;
  - chaque démon majeur et le Tyran ont un nom, une icône, une réplique d'arrivée et une réplique de départ.

### 3.3 Destruction : l'Immolation et les gros sorts
- **L'Immolation sert de « Brûlure »** (pas de nouvel état) : DoT de feu posé par Immolation et par la Pluie de feu infernale.
- **Deux dépensiers, deux rôles :**
  - **Pluie de feu infernale** (AoE) : cher en éclats, pose l'Immolation sur tous les ennemis.
  - **Trait démoniaque** (monocible) : plus fort sur une cible qui brûle.
- Rien d'autre à apprendre : l'arbre est le plus simple des trois.

---

## 4. Deck de départ et barre de sorts

### 4.1 Deck de départ (10 cartes, inchangé sauf un nom)

| Carte | Qté | Coût | Type | Effet | Amélioration (+) |
|---|---|---|---|---|---|
| **Trait de l'ombre** | 4 | 1 | Sort | Inflige 7 dégâts. | 10 dégâts |
| **Garde sombre** | 4 | 1 | Compétence | Gagne 6 blocage. | 9 blocage |
| **Corruption** | 1 | 1 | Sort | Applique **DoT 4** pendant 4 tours. | DoT 5 |
| **Succion d'âme** *(ex-Siphon d'âme)* | 1 | 1 | Sort | Inflige 7 dégâts. Si la cible meurt ce tour-ci, gagne 2 éclats d'âme. | 10 dégâts |

### 4.2 Sort de barre de départ

| Sort | Coût | Recharge | Effet |
|---|---|---|---|
| **Pacte de sang** | 0 | 2 tours | Perds 5 PV. Gagne 1 énergie et pioche 1 carte. |

---

## 5. Les cartes (environ 52)

**Légende :** C = Commune · PC = Peu commune · R = Rare · É = Épique (dernier palier de talent de son arbre). **Nouveau** = carte nouvelle, **Change** = carte existante modifiée.

### 5.1 Tronc commun (9 cartes)

| Carte | Coût | Type | Rareté | Effet | Amélioration (+) | |
|---|---|---|---|---|---|---|
| **Succion d'âme** | 1 | Sort | C | Inflige 7 dégâts. Si la cible meurt ce tour-ci, gagne 2 éclats d'âme. | 10 dégâts | Renommé |
| **Siphon de vie** | 1 | Sort | C | Inflige 5 dégâts. Te soigne de 5 PV. | 7 / 7 | |
| **Peur** | 1 | Compétence | C | La cible (sauf boss) est **Apeurée** 1 tour. Un boss est Démoralisé 2 tours. | Coûte 0 | |
| **Pacte noir** | 0 | Compétence | C | Perds 3 PV. Pioche 2 cartes. | Pioche 3 cartes | |
| **Malédiction des langages** | 0 | Malédiction | PC | La prochaine Incantation de la cible met **1 tour de plus** à se terminer. | Dure pour 2 Incantations | |
| **Pluie de feu** | 2 | Sort | PC | Inflige 5 dégâts à tous les ennemis, 2 fois. | 7 × 2 | |
| **Peau de démon** | 1 | Pouvoir | PC | Gagne 1 Robustesse. Chaque fois que tu perds des PV (pacte), gagne 3 blocage. | 2 Robustesse | **Change** (ex-Armure démoniaque) |
| **Hurlement de terreur** | 2 | Compétence | R | Tous les ennemis (sauf boss) sont Apeurés 1 tour. **Épuisé.** | Coûte 1 | |
| **Création de pierre de vie** | 1 | Compétence | R | Ajoute une **Pierre de vie** (potion : soigne 15 PV) dans un emplacement libre. **Épuisé.** | Coûte 0 | |

> La Peau de démon remplace l'Armure démoniaque (soin de 1 PV par tour). Elle donne au prix du sang un petit retour défensif ; elle ne se cumule pas avec le soin continu de Tourment.

### 5.2 Arbre Affliction (15 cartes) : poser, puis récolter

| Carte | Coût | Type | Rareté | Effet | Amélioration (+) | |
|---|---|---|---|---|---|---|
| **Corruption** | 1 | Sort | C | Applique DoT 4 pendant 4 tours. | DoT 5 | |
| **Malédiction de souffrance** | 1 | Malédiction | C | Pendant 6 tours, dégâts croissants : 1, 2, 3, 4, 5, 6. | 2 à 7 | |
| **Malédiction de faiblesse** | 1 | Malédiction | C | La cible est Démoralisée pendant 5 tours. | Coûte 0 | |
| **Malédiction de fatigue** | 1 | Malédiction | C | La cible est Ralentie pendant 5 tours, ses Attaques infligent 2 dégâts de moins. | 3 de moins | |
| **Pacte de souffrance** | 0 | Sort | C | Perds 4 PV. Applique DoT 4 pendant 4 tours. | DoT 6 | |
| **Ombre persistante** | 0 | Compétence | C | Tous tes DoT sur la cible durent 2 tours de plus. | 3 tours | |
| **Malédiction des éléments** | 1 | Malédiction | PC | Pendant 5 tours, la cible subit 30 % de dégâts en plus de tes Sorts. | 50 % | |
| **Fléau rampant** | 2 | Sort | PC | Applique DoT 2 à **tous les ennemis** pendant 4 tours. | DoT 3 | |
| **Hantise** | 1 | Sort | PC | Inflige 8 dégâts. Pendant 2 tours, tes DoT sur la cible infligent 50 % de plus. | 11 dégâts | |
| **Étreinte de l'ombre** | 1 | Pouvoir | PC | Tes DoT infligent +1 dégât. | +2 dégâts | |
| **Contagion** | 1 | Compétence | R | Copie tous tes DoT et ta Malédiction de la cible sur un autre ennemi. | Sur tous les autres | |
| **Moisson sombre** | 2 | Sort | R | Inflige à chaque ennemi 4 dégâts par DoT et Malédiction actifs sur lui. | 6 par effet | |
| **Tourment** | 1 | Pouvoir | R | Chaque fois qu'un de tes DoT inflige des dégâts, soigne 1 PV. | Coûte 0 | |
| **Graine de corruption** | 1 + 1 éclat | Sort | R | Pose une **Graine** sur un ennemi. Elle explose quand il **meurt** ou à la **fin de son 3ᵉ tour** : 4 dégâts et DoT 3 (3 tours) à tous les autres ennemis. | DoT 4, 6 dégâts | **Nouveau** |
| **Récolte des âmes** | 1 | Sort | É | **Consomme** tous tes DoT et Malédictions sur la cible : lui inflige **1,5 fois** les dégâts qu'ils lui auraient encore faits, et gagne **1 éclat par effet consommé**. | ×2 | **Change** (remplace Tempête d'afflictions) |

> **Récolte des âmes** garde l'idée de Tempête (« tout déclencher ») mais en fait un coup de finition : on pose, on attend, on récolte. L'éclat rendu par effet consommé nourrit la Graine et les autres dépensiers.
> **Graine de corruption** donne de l'AoE à la branche sans que l'arbre devienne un arbre d'AoE : elle se déclenche sur un ennemi marqué, pas sur tout le champ de bataille d'un coup.

### 5.3 Arbre Démonologie (14 cartes) : la Légion

| Carte | Coût | Type | Rareté | Effet | Amélioration (+) | |
|---|---|---|---|---|---|---|
| **Invocation de diablotins** | 1 + 1 éclat | Compétence | C | Ajoute **2 diablotins** à la Légion. | 3 diablotins | **Nouveau** |
| **Pacte des ombres** | 1 | Compétence | C | Gagne 7 blocage. Ajoute **1 diablotin** à la Légion. | 10 blocage | **Change** |
| **Rituel de l'invocateur** | 1 | Compétence | C | Pioche 2 cartes. Si tu as 3 éclats ou plus, gagne 1 énergie. | Pioche 3 cartes | |
| **Ordre : Assaut** | 0 | Compétence | C | Ton familier **et** ta Légion agissent immédiatement une fois de plus. | Pioche 1 carte | **Change** |
| **Frénésie de la Légion** | 1 | Compétence | C | Pendant ce tour, tes diablotins infligent +2 dégâts. | +3 | **Nouveau** |
| **Invocation : Succube** | 1 + 1 éclat | Compétence | PC | Ton familier devient la **Succube** pour ce combat. Elle agit immédiatement. | Pas d'éclat | |
| **Invocation : Molosse infernal** | 1 + 1 éclat | Compétence | PC | Ton familier devient le **Molosse infernal** pour ce combat. Il agit immédiatement. | Pas d'éclat | |
| **Liens démoniaques** | 1 | Pouvoir | PC | Les effets de ton familier, de ta Légion et de tes démons sont augmentés de 50 %. | Coûte 0 | **Change** |
| **Éclat partagé** | 1 | Pouvoir | PC | Quand un de tes démons tue un ennemi, gagne 1 éclat (une fois par tour). | Inné | **Change** |
| **Lien de l'âme** | 2 | Pouvoir | R | À la fin de ton tour, gagne **1 blocage par diablotin**. | Coûte 1 | **Change** |
| **Implosion** | 2 | Sort | R | **Sacrifie** toute la Légion : **4 dégâts par diablotin** à tous les ennemis. | 6 par diablotin | **Nouveau** |
| **Asservissement** | 1 | Compétence | R | Un ennemi (sauf boss) combat **pour toi** pendant 2 tours. **Épuisé.** | 3 tours | |
| **Maître des pactes** | 1 | Pouvoir | R | Pacte de sang, Pacte noir et Pacte de souffrance coûtent 2 PV de moins. | 4 PV de moins | |
| **Tyran** | 2 + 2 éclats | Compétence | É | **Sacrifie** toute la Légion et invoque un **Tyran** pour **3 tours**, **en plus** de ton familier. À la fin de chacun de tes tours, il frappe l'ennemi qui a le plus de PV : **8 dégâts, +2 par diablotin sacrifié**. **Épuisé.** | 10 / +3 | **Nouveau** (remplace le Seigneur infernal dans cet arbre) |

> **Retirées :** Lien vital (le familier te soigne) et Sacrifice démoniaque (sacrifier le familier), qui font double emploi avec la Légion et le Grimoire de sacrifice.
> **Le Tyran** est le grand moment de l'arbre : monter la Légion, payer 2 éclats, tout sacrifier. À 6 diablotins sacrifiés : 20 dégâts par tour pendant 3 tours. À 0 diablotin, il frappe encore pour 8 : la carte n'est jamais morte.

### 5.4 Arbre Destruction (14 cartes) : le feu

| Carte | Coût | Type | Rareté | Effet | Amélioration (+) | |
|---|---|---|---|---|---|---|
| **Trait de l'ombre** | 1 | Sort | C | Inflige 7 dégâts. | 10 dégâts | |
| **Incinérer** | 1 | Sort | C | Inflige 7 dégâts, +4 si la cible est sous Immolation. | 10 / +5 | |
| **Immolation** | 2 | Sort | C | Inflige 8 dégâts. Applique **Immolation** (DoT 4 pendant 3 tours). | 11 / DoT 5 | |
| **Déflagration d'ombre** | 1 | Sort | C | Inflige 5 dégâts à tous les ennemis. | 8 dégâts | |
| **Conflagration** | 1 | Sort | PC | Consomme l'Immolation de la cible. Inflige 3 fois les dégâts qu'il lui restait. | 4 fois | |
| **Embrasement de l'âme** | 0 + 1 éclat | Compétence | PC | Gagne 2 énergie. | Pioche 1 carte | |
| **Ombre et flammes** | 1 | Pouvoir | PC | Trait de l'ombre, Incinérer et Immolation infligent +3 dégâts. | +5 | |
| **Contrecoup** | 1 | Pouvoir | PC | Chaque fois que tu perds des PV, ton prochain Trait de l'ombre coûte 0. | Inné | |
| **Trait démoniaque** | 1 + 1 éclat | Sort | R | Inflige 24 dégâts, **+8 si la cible est sous Immolation**. | 32 / +10 | **Change** (ex-Feu de l'âme) |
| **Pluie de feu infernale** | 2 + 2 éclats | Sort | R | Inflige **12 dégâts à tous les ennemis** et leur applique **Immolation** (DoT 3 pendant 3 tours). | 16 / DoT 4 | **Nouveau** |
| **Trait du chaos** | 2 | Sort | R | Inflige 18 dégâts. **Ignore le blocage.** | 24 dégâts | |
| **Pacte de destruction** | 1 | Compétence | R | Perds 6 PV. Ton prochain Sort inflige double dégâts. | Perds 3 PV | |
| **Ruine** | 1 | Pouvoir | R | Tes Sorts qui coûtent 2 énergie ou plus infligent +6 dégâts. | +9 | |
| **Seigneur infernal** | 2 + 2 éclats | Compétence | É | Invoque un **Seigneur infernal** pour ce combat, **en plus** de ton familier. À la fin de chacun de tes tours, il inflige **12 dégâts à tous les ennemis**. **Épuisé.** | 16 dégâts | **Change** (déplacé depuis la Démonologie) |

> **Retirées :** Chaos instable (dégâts au hasard, ne dit rien de l'arbre) et Cataclysme de l'âme (devenu inutile avec la Pluie de feu infernale, qui joue le même rôle AoE sans la contrainte « garder ses éclats »).
> **Le Seigneur infernal** passe du Démoniste « invocateur » au Démoniste « feu » : il n'invoque pas une légion, il bombarde. La Démonologie a maintenant son propre épique, le Tyran.

---

## 6. La barre de sorts

| Sort | Coût | Recharge | Effet | Source principale |
|---|---|---|---|---|
| **Pacte de sang** | 0 | 2 tours | Perds 5 PV. Gagne 1 énergie et pioche 1 carte. | Départ |
| **Amplifier la malédiction** | 0 | 4 tours | L'effet de ta prochaine Malédiction est doublé. | Affliction, palier 3 |
| **Spirale mortelle** | 1 | 4 tours | Inflige 8 dégâts et te soigne de 8 PV. La cible (sauf boss) est Apeurée 1 tour. | Affliction, palier 3 |
| **Pacte démoniaque** | 0 | 4 tours | Ton familier et ta Légion agissent immédiatement une fois de plus. | Démonologie, palier 3 |
| **Pierre d'âme** | 0 + 1 éclat | 1 fois par combat | Si tu tombes à 0 PV, reviens à 30 % de tes PV max au lieu de wiper. | Démonologie, palier 3 |
| **Brûlure de l'ombre** | 1 | 3 tours | Inflige 10 dégâts. Si la cible meurt ce tour-ci, gagne 1 éclat. | Destruction, palier 3 |
| **Rempart d'ombre** | 0 | 3 tours | Gagne 10 blocage. | Destruction, palier 3 |

---

## 7. Les talents

### 7.1 Arbre Affliction

| Palier | Choix A | Choix B |
|---|---|---|
| **1** | **Corruption améliorée** : tes DoT infligent +1 dégât par tour. | **Malédictions durables** : tes Malédictions durent 2 tours de plus. |
| **2** | **Grimoire de sacrifice** : plus de familier. À chaque tick de DoT, 40 % de chances que ton prochain Trait de l'ombre coûte 0 ; DoT +1, Sorts +1, 1 Robustesse, 1 carte de plus par tour. | **Double malédiction** : chaque ennemi peut porter 2 de tes Malédictions. |
| **3** | **Amplifier la malédiction** : ajoute ce sort à ta barre. | **Spirale mortelle** : ajoute ce sort à ta barre. |
| **4** | **Contagion naturelle** : tes DoT durent 1 tour de plus ; quand un ennemi meurt, ses DoT passent à un autre. | **Quatrième emplacement** : ta barre gagne un 4ᵉ emplacement. |
| **5** | **Récolte des âmes** (carte épique) | — |

> **Moisson d'âmes** (ancien palier 2 A, +1 éclat sur mort avec DoT) disparaît : la Récolte des âmes rend déjà des éclats.

### 7.2 Arbre Démonologie

| Palier | Choix A | Choix B |
|---|---|---|
| **1** | **Âme rapace** : ton premier **Trait de l'ombre** de chaque tour donne 1 éclat. | **Peau démoniaque** : +10 PV max. |
| **2** | **Diablotins voraces** : tes diablotins infligent +1 dégât, et 1 diablotin sur 3 vole 1 PV à sa cible. | **Démons majeurs renforcés** : les Invocations ne coûtent plus d'éclat ; Séduction de la Succube et Verrou du Molosse tous les 2 tours au lieu de 3. |
| **3** | **Pacte démoniaque** : ajoute ce sort à ta barre. | **Pierre d'âme** : ajoute ce sort à ta barre. |
| **4** | **Légion nombreuse** : la Légion monte à 8, et tu commences chaque combat avec 2 diablotins. | **Quatrième emplacement** : ta barre gagne un 4ᵉ emplacement. |
| **5** | **Tyran** (carte épique) | — |

### 7.3 Arbre Destruction

| Palier | Choix A | Choix B |
|---|---|---|
| **1** | **Trait de l'ombre amélioré** : Trait de l'ombre inflige +2 dégâts (+5 avant le 3 décembre 2026). | **Dévastation** : Immolation inflige +3 dégâts par tour. |
| **2** | **Pyromane** : Incinérer, Immolation et Déflagration d'ombre donnent 1 éclat (une fois par tour). | **Intensité** : Pacte de sang ne coûte que 3 PV. |
| **3** | **Brûlure de l'ombre** : ajoute ce sort à ta barre. | **Rempart d'ombre** : ajoute ce sort à ta barre. |
| **4** | **Maître du chaos** : Trait démoniaque coûte 0 énergie (il coûte toujours 1 éclat). | **Embrasement durable** : Conflagration ne consomme plus l'Immolation. |
| **5** | **Seigneur infernal** (carte épique) | — |

> **Le palier 5 coûte 3 points** (CONCEPT.md §9). Une carte épique doit valoir environ **+15 à +25 points** de victoire du bot : c'est le critère de réglage des trois épiques.

---

## 8. Le légendaire : le Bâton du Veilleur (version Démoniste)

Inchangé : voir [`DEMONISTE_V1_FAMILIER.md`](DEMONISTE_V1_FAMILIER.md), §8. À vérifier : *« tes DoT durent 1 tour de plus »* reste bon pour l'Affliction et la Récolte des âmes. *« Pacte de sang ne coûte pas de PV, une fois par tour »* vaut pour les trois arbres.

---

## 9. Les builds

| Build | Arbres | Cartes clés | Plan de jeu |
|---|---|---|---|
| **Le Moissonneur** | Affliction | Corruption, Malédiction de souffrance, Graine de corruption, Étreinte de l'ombre, Récolte des âmes | Poser des maux partout, attendre, tout récolter sur le boss. |
| **L'Invocateur** | Démonologie | Invocation de diablotins, Frénésie, Lien de l'âme, Implosion, Tyran | Remplir la Légion, puis la sacrifier : Implosion contre les groupes, Tyran contre un boss. |
| **Le Pyromancien noir** | Destruction | Immolation, Conflagration, Trait démoniaque, Pluie de feu infernale, Seigneur infernal | Brûler tout le monde, puis dépenser ses éclats en gros sorts. |
| **Le Sans-familier** | Affliction + Destruction | Grimoire de sacrifice, Corruption, Trait de l'ombre, Contrecoup | Plus de familier : des Traits de l'ombre gratuits, nourris par les ticks. |
| **Le Siphonneur** | Affliction + Démonologie | Siphon de vie, Tourment, Peau de démon, Lien de l'âme | Un build d'endurance qui se soigne en continu et use les boss. |

---

## 10. Forces et faiblesses face aux mécaniques de raid

| Mécanique | Le Démoniste… |
|---|---|
| **Interruption** | ➖ Pas d'interruption directe au départ. Malédiction des langages retarde les incantations. Le Molosse infernal apporte un Verrou magique. |
| **Dissipation** | ➖ Seulement la Magie, et seulement avec le Molosse infernal. |
| **Adds** | ✅ Pluie de feu, Fléau rampant, Graine de corruption, Implosion, Pluie de feu infernale. |
| **Enrage timer** | ✅ Le Tyran et le Seigneur infernal donnent un gros dégât stable ; Récolte des âmes finit un boss. |
| **Combats longs** | ✅✅ Excellent : DoT, Siphons de vie, Légion qui grandit. |
| **PV** | ❌ Le Démoniste se fait mal à lui-même. Une mauvaise gestion des pactes peut coûter un wipe. |

---

## 11. Questions ouvertes et choix à confirmer

1. **Les éclats restent conservés** d'un combat à l'autre. À vérifier au bot : avec 3 dépensiers, 5 éclats suffisent-ils ? Si non, passer le plafond à 6, ou donner 2 éclats au début de chaque combat.
2. **Le Tyran dure 3 tours.** Alternative : « jusqu'à la fin du combat, mais il ne revient qu'après une nouvelle Légion ». Le choix se fera au bot.
3. **Le Grimoire de sacrifice au palier 2** (pas au 1) : on se prive du familier après avoir pris un talent de base, pas avant.
4. **Les 20 % de chance** : un hasard de plus. Alternative sans hasard : « tous les 5 ticks de DoT ». À jouer avant de décider.
5. **Faut-il « payer 2 éclats de plus » sur la Récolte** pour passer de ×1,5 à ×2,5 ? Je ne l'ai pas mis : un coût facultatif complique l'interface.
6. **La Graine sur un boss seul :** elle explose à la fin de son 3ᵉ tour sans autre ennemi à toucher. On peut lui donner un effet de repli (DoT sur le boss lui-même), à voir à l'écriture du code.
7. **Les diablotins « plus vivants » :** pour l'instant, vivants = animés et nommés. Aller plus loin (des ennemis qui les visent, une Légion qui perd des membres) ajoute une couche de règles : non retenu, à rediscuter après le bot.
8. **Données à surveiller :** les Pactes en PV doivent être pris plus souvent qu'aujourd'hui ; la Démonologie ne doit plus être le seul arbre joué.

---

## 12. Plan de mise en jeu (rien n'est fait)

Les fichiers touchés par le Prêtre et le Démoniste se recoupent (`talents.ts`, `types.ts`, `ui.ts`, `cards.ts`). **Ordre conseillé : coder après la fusion de la refonte du Prêtre**, ou rebaser dessus.

| Lot | Contenu | Fichiers principaux |
|---|---|---|
| **1** | La Légion : état, frappe de fin de tour, remise à zéro à chaque combat | `demoniste.ts`, `types.ts`, `combat.ts` |
| **2** | Affliction : Graine de corruption, Récolte des âmes (consommation), Grimoire de sacrifice | `cards_demoniste.ts`, `demoniste.ts`, `talents.ts` |
| **3** | Démonologie : cartes de Légion, Implosion, Tyran (démon temporaire de 3 tours), talents | `cards_demoniste.ts`, `demoniste.ts`, `talents.ts` |
| **4** | Destruction : Trait démoniaque, Pluie de feu infernale, Seigneur infernal déplacé, retraits | `cards_demoniste.ts`, `talents.ts` |
| **5** | Interface : barre de Légion, textes de cartes, infobulles, mots-clés, tutoriel | `ui.ts`, `keywords.ts`, `tuto.ts`, `cardtext.ts` |
| **6** | Le bot, les passes de 200 runs par arbre, `EQUILIBRAGE.md` | `tests/`, `docs/EQUILIBRAGE.md` |

---

## 13. Écarts à la fiche, à la mise en jeu (2 décembre 2026)

- **La Légion** (`c.legion`, `demoniste.ts`) : 6 diablotins au plus (8 avec Légion nombreuse), vidée à chaque combat, **1 dégât chacun** à la fin du tour (2 à la première mise en jeu, baissé le 2 décembre à la demande de l'organisateur : trop fort ; Diablotins voraces +1 et Frénésie +2/+3 s'y ajoutent). Pas d'effet de lignée sur les diablotins.
- **Éclat partagé** : « quand un de tes démons tue un ennemi : +1 éclat », **sans** la limite d'une fois par tour (non codée).
- **Graine de corruption** : elle éclate à la mort de l'ennemi ou à la fin de son 3ᵉ tour (compteur dans `seedTick`). Sur un boss seul, sans autre ennemi à toucher, elle pose le DoT sur lui-même.
- **Récolte des âmes** : calcul avec `dotsLeft` (chaque tick compte les bonus de DoT : Étreinte, Corruption améliorée…), puis les dégâts passent par la voie des Sorts. 1 éclat par effet (DoT + Malédiction, comme `afflictionCount`).
- **Grimoire de sacrifice** : implémenté comme `petSacrificed` dès le début du combat (une Invocation remet un familier). **Renforcé par la mesure** : 40 % de chances par tick de DoT (`gear.noFamiliar` = 40), **DoT +1, Sorts +1, 1 Robustesse au départ de chaque combat et 1 carte piochée de plus par tour** (idée de l'organisateur : le talent prend la place des bonus des deux familiers, et la carte en plus sert le Trait de l'ombre gratuit). Le +1 énergie par tour, essayé d'abord (52 %), a été retiré le 2 décembre : trop fort, il écrasait Double malédiction ; sans compensation le profil tombait à 23 % (100 runs), avec cette version polyvalente il est à 43 % (100 runs) contre 56 % pour Double malédiction.
- **Tyran** : démon temporaire de 3 tours, frappe l'ennemi qui a le plus de PV à la fin du tour, après la Légion. Affiché avec le sprite du Seigneur infernal teinté.
- **Peau de démon** : garde l'identifiant `armure_demoniaque` (même carte, nouvel effet).
- **Paquet de départ selon l'arbre principal** (`starterSwaps` dans `classes.ts`, comme le Mage ou le Chasseur) : **Affliction** : 1 Trait de l'ombre → une 2ᵉ Corruption ; **Démonologie** : 1 Garde sombre → **Main de l'abîme** (changé le 2 décembre au soir : Pacte des ombres ne donne plus de diablotin, et sans Main dans le paquet les éclats s'accumulaient sans être dépensés) ; **Destruction** : aucun échange (déjà la plus forte au bot). Mesures et essais écartés : `EQUILIBRAGE.md` §30.
- **Identifiants gardés** pour éviter des conversions : `siphon_ame` (Succion d'âme), `feu_ame` (Trait démoniaque), `seigneur_infernal` (maintenant Destruction).
- **Sauvegardes** : cartes converties (`tempete_afflictions` → `recolte_ames`, `cataclysme` → `pluie_feu_infernale`, `chaos_instable` → `incinerer`, `lien_vital` → `ordre_assaut`, `festin_demoniaque` → `pacte_ombres`, `sacrifice_demoniaque` → `frenesie_legion`) ; talents retirés enlevés d'une run en cours ; **profil en version 13** : les points de talent du Démoniste sont rendus (message affiché une fois).
- **Talent « Maître du chaos »** garde l'identifiant `ruine_amelioree` ; **Pyromane** s'appelle `pyromane_noir` (le Mage a déjà `pyromane`).
- **Talents retirés** : Moisson d'âmes, Démon robuste, Lien du maître, Maître invocateur, Pyroclasme, Invocation rapide (fusionné dans Démons majeurs renforcés).
- **Illustrations** : 7 nouvelles cartes (`tools/pixel/illustrations_demoniste.py`), 6 anciennes supprimées. Pas de sprite neuf pour le Tyran ni les diablotins de la Légion : ils réutilisent les sprites du Seigneur infernal et du Diablotin.

---

## 14. L'économie des éclats (2 décembre 2026, soir) : elle remplace les §2, §3.2 et les cartes de Légion ci-dessus

**La logique, voulue par l'organisateur :** de l'énergie fait des éclats, les éclats seuls font des diablotins, puis des diablotins et de l'énergie font le Tyran ou l'Implosion.

| | Source commune | Sources propres | Dépense propre |
|---|---|---|---|
| **Affliction** | Trait de l'ombre (1 éclat par tour au plus) | un ennemi meurt sous un DoT ; Récolte des âmes (1 par effet consommé) | Graine de corruption (**0 énergie + 2 éclats**), Moisson sombre (**0 énergie + 3 éclats**, 6 dégâts par effet) |
| **Démonologie** | idem | Pacte des ombres (+1 éclat), Rituel de l'invocateur (+1 éclat) | **Main de l'abîme** : 0 énergie, **3 éclats**, 2 diablotins (3 améliorée, depuis le 8 décembre 2026) ; Invocations de démons majeurs |
| **Destruction** | idem | Brûlure de l'ombre (si la cible meurt) ; talent Pyromane | Trait du chaos (**3**), Pluie de feu infernale (2), Seigneur infernal (2) |

- **Trait de l'ombre** : « 1ᵉʳ du tour : +1 éclat », pour les trois arbres (`shardOnce(ctx, 'trait')`). Le talent **Âme rapace** disparaît (même effet) ; il est remplacé par **Premier appel** : 1 diablotin au début de chaque combat.
- **Main de l'abîme** (id `main_abime`) remplace Invocation de diablotins (convertie dans les sauvegardes) : 0 énergie, 3 éclats, 3 diablotins (améliorée : 4) ; **2 (3 améliorée) depuis le 8 décembre 2026** (« Le temps du combat »).
- **Pacte des ombres** : 7 blocage et **1 éclat** (plus de diablotin). **Rituel de l'invocateur** : pioche 2, **1 éclat**.
- **Tyran** : 2 énergie, **sans éclats**, **3 diablotins au moins** (la carte est grisée sinon, `legionCardBlock`). **Implosion** : inchangée.
- **Trait du chaos** (fusion de l'ancien Trait démoniaque, ex-Feu de l'âme, et de l'ancien Trait du chaos, comme le sort de WoW) : **1 énergie + 3 éclats, 30 dégâts, +10 sous Immolation, ignore le blocage** (améliorée 40 / +12). L'id `feu_ame` est converti en `trait_chaos` dans les sauvegardes ; la Destruction passe à **13 cartes** (51 en tout). Le talent *Maître du chaos* parle du Trait du chaos. Sans effet sur la Destruction au bot (82 à 88 %).
- **Mesure au bot** (100 runs, ± 10) : Affliction **51 %**, Démonologie **75 %**, Destruction **85 %**. La Destruction est au-dessus de la cible, mais **ni Pyromane (88 % sans lui), ni un Trait démoniaque à 2 éclats (86 %), ni Trait de l'ombre amélioré à +3 (87 %) ne la baissent** : à regarder à part, après avoir joué.
- **Paquet de départ de la Démonologie** : 1 Garde sombre → **Main de l'abîme** (au lieu du Pacte des ombres), pour que les éclats se dépensent dès les premiers tours. Sonde du bot : Légion moyenne 2,65 → 3,72 diablotins en fin de tour (5,2 au tour 6), éclats moyens 4,1 → 2,9, Démonologie 7 + Destruction 3 à 88 % (± 6).
- **Dépenses d'éclats de l'Affliction** (2 décembre 2026, soir, à la demande de l'organisateur) : **Graine de corruption** passe à 0 énergie + 2 éclats, **Moisson sombre** à 0 énergie + 3 éclats avec 6 dégâts par effet (améliorée 8, avant 4 et 6). Affliction 7 + Destruction 3 : 53 % (± 10), comme avant (51 %) ; Yzhar reste le mur (69 % de chutes).

## 15. Éclats au plafond et démons majeurs temporaires (2 décembre 2026, soir)

- **Éclats au plafond** : quand un éclat est gagné alors qu'on en a déjà 5, **chaque éclat en trop donne 1 blocage** (`gainShards` dans `demoniste.ts`). Essayé à 2 blocage : mêmes résultats au bot, on garde la valeur la plus faible.
- **Démons majeurs** (idée de l'organisateur) : Succube, Molosse infernal et Rôdeur du néant **ne remplacent plus le familier** : ils s'ajoutent pour **3 tours** (4 améliorés, +1 avec *Démons majeurs renforcés*, qui retire aussi le coût en éclats), un seul à la fois (`c.major`, `summonMajor`, `majorAct`, `majorStart`). Coût : 1 énergie + 2 éclats. **Succube** : à chaque fin de tour, tous les ennemis sont Apeurés (un boss est Démoralisé 1 tour) et la cible prend 3 dégâts. **Molosse** : dévore tes malédictions magiques au début du tour, Verrou magique à chaque fin de tour, 3 dégâts. **Rôdeur** (nouvelle carte, `invocation_rodeur`) : 8 blocage à chaque fin de tour. Dégâts de 4 à 3 (« très légèrement », puisqu'ils s'accumulent avec le familier, la Légion et le Tyran). La Malédiction de lignée les empêche d'agir. Un combat en cours avec l'ancien familier Succube ou Molosse reprend son Diablotin. La Démonologie passe à 15 cartes (52 en tout).
- **Mesure au bot (100 runs, ± 10)** : Affliction 51 %, Démonologie 92-94 %, Destruction 94-95 %. Les arbres qui accumulent des éclats (Démonologie, Destruction) gagnent le plus ; l'Affliction, qui dépense les siens, ne bouge pas. L'écart entre arbres grandit : l'Affliction est l'arbre à relever.

## 16. Relèvement de l'Affliction (2 décembre 2026, soir)

Trois changements, tous propres à l'Affliction : **Récolte des âmes** ×2 les dégâts restants (améliorée ×2,5, avant ×1,5 et ×2) ; **Étreinte de l'ombre** +2 dégâts par DoT (améliorée +3, avant +1 et +2) ; **Tourment** passe de rare à peu commune. Affliction 7 + Destruction 3 : **62 % (± 10)**, contre 51 % ; Yzhar 58 % de chutes au premier essai (avant 60-69 %). Les deux autres arbres n'ont pas monté (Démonologie 91 %, Destruction 87 %). **Éclats au plafond** : 1 blocage par éclat en trop (§15).


## 17. Le Bouclier d'âme, dépense commune (3 décembre 2026)

Idée de l'organisateur : le Démoniste a peu de défense, et l'Affliction tombe souvent contre Yzhar. Les éclats servent maintenant **à frapper ou à se protéger**, dans les trois arbres.

- **Trait de l'ombre** : **6 dégâts (9 améliorée), +1 éclat à chaque Trait** (avant : 7 / 10, et l'éclat seulement pour le premier Trait du tour).
- **Bouclier d'âme** (nouvelle carte de départ, `bouclier_ame`) : **0 énergie + 2 éclats, 9 blocage (12 améliorée)**. Elle remplace une Garde sombre dans le paquet de départ (la Démonologie, qui échange déjà une Garde contre Main de l'abîme, garde 2 Gardes sombres).
- **Trait du chaos** : **4 éclats** (avant 3), pour que la Destruction ne le lance pas à chaque tour avec les éclats en plus.
- La règle « éclat en trop = 1 blocage » reste.
- **Pas de passe du bot** (décidé : on regarde ce qui se passe sur `playtest`). À surveiller : la Destruction (déjà 87 %) et la Démonologie (Invocations et Main de l'abîme plus souvent), l'Affliction contre Yzhar.
- **Éclats des DoT** (même jour) : **chaque tick de Corruption a 25 % de chances de donner 1 éclat** (`CORRUPTION_SHARD` dans `demoniste.ts`), écrit sur la carte pour que les joueurs le voient ; **seule l'Affliction a la Corruption au départ** (2 Traits de l'ombre → 2 Corruption) ; le paquet de base remplace sa Corruption par un 5ᵉ Trait de l'ombre, donc la Démonologie et la Destruction n'en ont pas. Le talent **Corruption améliorée** (+1 dégât aux DoT) donne en plus **10 % aux autres DoT** (`dotShard`), sans s'ajouter aux 25 % de la Corruption. L'éclat gagné s'affiche avec sa source (« Corruption : +1 éclat d'âme », paramètre `source` de `gainShards`). Pas sur l'Immolation sans le talent, pour ne pas renforcer la Destruction. Si le hasard gêne sur `playtest` : un compteur.
- **Paquet de départ de la Destruction** (même jour) : 1 Trait de l'ombre → **Embrasement de l'âme** (0 énergie + 1 éclat, +2 énergie), pour une dépense d'éclats dès le départ, comme Main de l'abîme pour la Démonologie. Graine de corruption pour l'Affliction : écartée, trop forte au départ.
- **Récolte des âmes** (même jour, retour de jeu : énormément de dégâts, très facilement) : **×1 (×1,5 améliorée)** au lieu de ×2 (×2,5) : elle inflige tout de suite les dégâts restants de tes DoT, +1 éclat par effet. Le relèvement du §16 n'a plus lieu d'être depuis le Bouclier d'âme et les éclats de la Corruption ; si l'Affliction faiblit trop, remonter à ×1,5 (×2).
- **Trait de l'ombre amélioré** (premier talent de la Destruction, même jour) : **+2 dégâts** au lieu de +5. Avec 5 Traits au départ et un éclat par Trait, le +5 renforçait trop l'attaque de base du paquet (piège connu : un talent sur l'attaque de départ vaut beaucoup plus que ses chiffres).

## « Le début du jeu » (10 décembre 2026)

Main de l'abîme revient à 3 diablotins (4 améliorée), 1 dégât chacun ; le Tyran ne change pas. Récolte des âmes (2 énergie, 1 améliorée) inflige le reste des DoT et Malédictions **sans les retirer**, sans ×1,5 améliorée. Seigneur infernal : 3 tours. Pacte démoniaque : le familier et la Légion agissent une fois de plus. Légion nombreuse : 1 diablotin au départ. Malédictions durables : la première Malédiction du combat est gratuite. Mesures : `EQUILIBRAGE.md` §39.
