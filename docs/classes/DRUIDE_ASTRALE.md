# Druide : la refonte de l'Astrale, « le Balancier »

> Wipe & Loot · Plan de refonte de l'arbre Équilibre · Version 0.1 (21 décembre 2026)
> Rien n'est codé. Les chiffres sont **à mesurer au bot** avant d'être publiés.
> La fiche du Druide reste `DRUIDE.md` ; les décisions de départ sont dans son §13.

---

## 1. Pourquoi

- **Le ressenti** : l'Éclipse est difficile à comprendre (texte en flèches, « Sort lunaire » expliqué nulle part, rien ne brille) ; on garde une seule forme toute la run.
- **La mesure** (`EQUILIBRAGE.md` §41, chaque arbre seul) : à 4 points, Astrale **10-12 %** contre 42 % pour Farouche et Restauration ; à 7 points, 52-55 % seulement grâce à la carte épique (Convergence céleste).
- **La cause** : l'arbre n'a pas de mécanique à lui. Ses paliers 1 à 4 sont des bonus de chiffres ; la seule vraie idée (l'alternance soleil / lune) tient dans une carte rare qu'on peut ne jamais tirer ; le paquet de départ n'a aucun Sort lunaire (4 Colère).

## 2. Les objectifs

1. Une **boucle simple, visible dès le premier combat** : alterner le soleil et la lune.
2. Pas de carte à trouver pour qu'elle marche : elle est **dans la Forme astrale**.
3. Des **talents qui nourrissent la boucle** au lieu de simples chiffres.
4. Un peu plus de **tenue** (l'Astrale tape bien mais « ne tient pas la distance »).
5. **Rien de nouveau à apprendre ailleurs** : on garde les cartes existantes, on change leurs textes quand il le faut (règle : ne pas ajouter pour retirer).

## 3. La forme principale

Décidé le 21 décembre 2026 (fiche §13) : **une forme principale par run**.

- Avec l'**Équilibre en arbre principal**, chaque combat commence en **Forme astrale** (comme `startAura` du Paladin, `startPosture` du Guerrier).
- Changer de forme reste possible (bouton à 1 énergie, cartes de forme) mais n'est plus attendu.
- Sans arbre principal : rien ne change (forme normale, choix gratuit au premier tour).

## 4. La mécanique : le Balancier

### 4.1 Les astres

Chaque Sort du Druide porte un **astre**, écrit dans son bandeau, en couleur :

| ☀ **Solaire** (coups directs, zone) | ☾ **Lunaire** (DoT, cible unique) |
|---|---|
| Colère, Feu stellaire, Étoiles filantes, Typhon, Ouragan | Feu de lune, Éclat lunaire, Rayon lunaire, Nuée d'insectes |

Les autres cartes (Compétences, Pouvoirs, Attaques) n'ont pas d'astre et ne touchent pas au Balancier.

### 4.2 La Bascule

- **En Forme astrale**, jouer un Sort de l'**autre astre que le dernier joué** est une **Bascule** : ce Sort inflige **+4 dégâts** (sur chaque coup direct ; un Sort sans coup direct, comme Nuée d'insectes, gagne +2 à son DoT).
- Le Balancier **se souvient d'un tour à l'autre** pendant tout le combat ; il repart à vide à chaque combat. Le premier Sort du combat ne bascule pas : il choisit l'astre.
- Hors de la Forme astrale, les Sorts gardent leur astre (le Balancier suit) mais **ne basculent pas** : l'arbre récompense la forme principale.

### 4.3 L'Éclipse

- **3 Bascules = Éclipse** : **+1 énergie et 1 carte piochée**, tout de suite. Le compteur repart à 0.
- **Une Éclipse par tour au plus** (garde-fou contre les enchaînements à 0 énergie : Éclat lunaire coûte 0).

### 4.4 Ce qu'on voit

- **Le bandeau** de chaque Sort : « ☀ Solaire » (or) ou « ☾ Lunaire » (bleu) ; le tag de forme reste lisible à l'appui long.
- **La carte qui basculerait brille** (comme les autres classes, `cardReady` dans `hints.ts`), avec « ⇄ +4 » au-dessus ; l'aperçu des dégâts montre déjà le chiffre corrigé.
- **La jauge** : maquette **A conseillée** (sous les boutons de forme : ☀ ◆◆◇ ☾ et « prochaine Bascule : Lune »), à confirmer ; B (médaillon à côté de l'énergie) et C (arc au-dessus du héros) écartées sauf avis contraire.
- **Mots-clés** (`keywords.ts`) : Solaire, Lunaire, Bascule, Éclipse.
- La pastille « Éclipse lunaire / solaire » actuelle disparaît (remplacée par la jauge).

### 4.5 Piste mise de côté

Une Bascule vers la Lune qui **soigne 2 PV** (maquettes). Mise de côté : on trouve des soins en jeu. À ressortir seulement si l'Astrale manque de tenue après la mesure.

## 5. Le paquet de départ

Avec l'**Équilibre en arbre principal** (`starterSwaps`) : **2 Colère → 2 Feu de lune**. Le paquet a alors 2 ☀ et 2 ☾ : la boucle marche dès le premier combat. Les autres arbres gardent les 4 Colère.

## 6. Les cartes de l'arbre (14, aucune nouvelle)

Seules les cartes qui changent sont listées ; les autres gardent leurs chiffres et prennent leur astre.

| Carte | Avant | Après | Amélioration |
|---|---|---|---|
| **Éclipse** (R, Pouvoir, 1) | Feu stellaire → Sort lunaire ×2 ; Sort lunaire → Feu stellaire −1 | **Tes Bascules infligent +4 dégâts de plus.** | Coûte 0 |
| **Grâce de la nature** (PC, Pouvoir, 1) | Sort à 2 énergie ou plus : 4 blocage | **Chaque Bascule te donne 3 blocage.** | 5 blocage |
| **Lueur lunaire** (C, 0) | inchangée | inchangée (☾ sans être un Sort : pas d'astre) | — |
| **Feu stellaire** (C, Sort, 2) | 17 dégâts | inchangé, ☀ | — |
| **Convergence céleste** (É) | 4 dégâts à tous par Sort | inchangée (elle aime les Sorts nombreux, la boucle aussi) | — |

Grâce de la nature donne la **tenue** qui manque, et seulement à qui joue la boucle.

## 7. Les talents

Les paliers 3 (sorts de barre) et 5 (carte épique) ne changent pas. Les paliers 1, 2 et 4 nourrissent la boucle.

| Palier | Choix A | Choix B |
|---|---|---|
| **1** | **Marée haute** (nouveau) : tes Bascules infligent +2 dégâts de plus. | **Lune ardente** (inchangé) : Feu de lune inflige +1 dégât par tour. |
| **2** | **Lumière stellaire** (inchangé) : une fois par tour, Feu stellaire coûte 1 de moins. | **Cycle céleste** (nouveau) : l'Éclipse arrive après **2** Bascules au lieu de 3. |
| **3** | **Cyclone** (inchangé) | **Écorce** (inchangé) |
| **4** | **Équilibre parfait** (changé) : chaque Éclipse te donne aussi **6 blocage**. | **Nuit étoilée** (inchangé) : en Astrale, tes Sorts infligent +2 dégâts. |
| **5** | **Convergence céleste** (carte épique, inchangée) | — |

- **Retirés** : *Colère améliorée* (renforçait l'attaque de base, piège connu) et *Nature implacable* (DoT +1 tour, sans lien avec la boucle) → anciens ids convertis dans `RENAMED_TALENTS` (`colere_amelioree` → Marée haute, `nature_implacable` → Cycle céleste).
- *Équilibre parfait* garde son id ; l'ancien effet (Éclipse Innée) disparaît avec la nouvelle Éclipse.
- Points de talent du Druide rendus une fois, avec un message au hall (comme `paladinRework`, `pretreRework`) : profil en version suivante.

## 8. Les cibles de la mesure

Bot moyen, difficulté 0, l'arbre seul puis le build du banc (`builds.ts`) :

| | 2 points | 4 points | 7 points |
|---|---|---|---|
| Aujourd'hui | 7 % | 10-12 % | 52-55 % |
| **Cible** | 15-25 % | **35-45 %** (≈ Farouche et Restauration) | 50-60 % |

Puis la grille habituelle (`difficulte.sim`, 4, 7 et 10 points) pour vérifier qu'on ne dépasse pas les autres classes. Si l'Astrale reste basse : d'abord la Bascule à +5, puis le soin de la Lune (§4.5).

## 9. Le code, par lots

1. **Moteur** (`druide.ts`, `types.ts`) : astre des Sorts (`SOLAR`, `LUNAR`), `c.astre` (dernier astre), `c.bascules` (compteur), `c.eclipseTurn` (une Éclipse par tour) ; Bascule dans `druidDamageBonus` (et DoT pour Nuée), Éclipse dans `afterDruidCard` ; retrait de `eclipseLunar`, `eclipseSolar` et de la réduction du Feu stellaire par l'Éclipse ; forme de départ selon l'arbre principal (`run.ts`) ; `starterSwaps` de l'Équilibre (`classes.ts`).
2. **Cartes et talents** (`cards_druide.ts`, `talents.ts`, `items.ts` : clés `basculeBonus`, `eclipseAfter`, `eclipseBlock`), `talent_icons.ts` (icônes et rappels des deux nouveaux talents), `RENAMED_TALENTS` et profil (`save.ts`).
3. **Interface** (`ui.ts`, `style.css`) : bandeaux ☀/☾, carte qui brille (`hints.ts`), jauge (maquette retenue), mots-clés, retrait de la pastille Éclipse ; tuto du Druide (`CLASS_STEPS` dans `tuto.ts`, vérifier avec `TUTO=1 npm run e2e`).
4. **Bot** (`bot.ts`) : valeur d'une Bascule et du compteur d'Éclipse dans `evaluate()` (sinon il joue dans le désordre) ; profils Astrale seule dans les sondes.
5. **Tests** : `tests/druide.test.ts` (Bascule, pas de Bascule hors Astrale, Éclipse à 3 et une par tour, Nuée +2 DoT, forme de départ, paquet de départ, conversion des talents), puis la mesure.
6. **Docs** : `DRUIDE.md` (sections 5.2, 7.1, « Ce qui est en jeu »), `EQUILIBRAGE.md`, une entrée dans `NOTES` à la publication.

Pas de nouvelle carte ni de nouveau sprite ; pas de changement de sauvegarde de la run (les nouveaux champs du combat sont facultatifs ; un combat en cours garde simplement l'ancien état d'Éclipse, ignoré).

## 10. Questions ouvertes

1. **L'affichage** : maquette A, B ou C (A conseillée).
2. **La Bascule hors Astrale** : aucune (proposé), ou la moitié.
3. **Le soin de la Lune** (§4.5) : de côté, sauf si la mesure le demande.
4. Dans le même chantier ou après : **Renaissance passive** et **Farouche coupé 🐻/🐱** avec deux épiques (fiche §13), mesurés ensemble pour ne relancer le bot qu'une fois.
