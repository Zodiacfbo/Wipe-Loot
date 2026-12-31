# Musique : la collection et la proposition d'utilisation

État (30 décembre 2026) : **la bande-son du §12 est dans le jeu** (§14). Les versions d'avant (§6 à §8) sont en réserve : leurs scripts sont ici, leurs mp3 dans l'historique git (commit `414c6d9`, dossier `public/musique`).

## 1. La collection

Deux façons de jouer les morceaux :
- **vrais instruments** : `tools/musique/orchestre.py` (instruments enregistrés de la banque FluidR3 GM, Frank Wen, licence MIT : usage commercial permis, garder la mention de licence avec le jeu) ;
- **son fabriqué par le code** (première version) : `boucles.py`, `calmes.py`, `suite.py`, `boss.py`.

Refaire les fichiers : `apt-get install fluidsynth fluid-soundfont-gm`, `pip install mido numpy scipy`, puis `python3 orchestre.py <dossier>` (environ 20 s, tous les morceaux). Les premières versions : `python3 boucles.py <dossier>`, `python3 calmes.py`, `python3 suite.py`, `python3 boss.py souverain S1_souverain` (ou `oeil`, `veillee_piano`).

| Morceau | Clé | Gamme, tempo | Style | Versions |
|---|---|---|---|---|
| Forge ardente (A) | `boucles.py` | La mineur, 140 | électro rétro, entraînante | code |
| Profondeurs (B, l'origine) | `profondeurs` | Ré mineur, 112 | sombre, cloche lointaine | code, instruments |
| Charge (C) | `boucles.py` | Mi mineur, 160 | rapide, électro | code |
| Veillée | `veillee` | Ré mineur, 88 | flûte, harpe, violon | code, instruments |
| Veillée au piano | `veillee_piano` | Ré mineur, 88 | piano | code, instruments |
| Veillée au piano feutré | `veillee_feutree` | Ré mineur, 88 | piano doux, cordes (la version d'avant était jugée agressive) | instruments, et mélange avec la version code (`hybride.py`) |
| Braises | `braises` | La mineur, 76 | harpe, flûte, violoncelle | code, instruments |
| Échiquier | `echiquier` | Ré mineur, 94 | marimba, mystérieuse | code, instruments |
| Valse des cendres | `valse` | Sol mineur, 100 (3 temps) | boîte à musique, violon | code, instruments |
| Aube grise | `aube` | Mi dorien, 90 | guitare, cor, espoir | code, instruments |
| La Ronde des tonneliers | `taverne` | Ré dorien, 132 (6/8) | danse de conte | instruments |
| Le Chemin des blés | `champs` | Sol, 84 | promenade, ocarina | instruments |
| Face au gardien | `duel` | La mineur, 138 | vive, cuivres et batterie | instruments |
| Le Gardien de pierre | `pierre` | Sol mineur, 120 | lourde, tuba et basson | instruments |
| Le Souverain (seigneur) | `souverain` | Do mineur, 116 | piano, timbales, cor | code, instruments |
| L'Œil (seigneur) | `oeil` | Mi phrygien, 126 | chœur, tambours | code, instruments |

« Esprit Dofus » et « esprit Pokémon » désignent un style : aucun de leurs thèmes n'est repris.

## 2. Proposition : où et quand (à valider)

| Endroit | Musique proposée |
|---|---|
| Accueil et hall | La Ronde des tonneliers |
| Carte et vendeur | Le Chemin des blés, Aube grise |
| Feu de camp | Braises |
| Combats, chapitre I | Profondeurs, Veillée |
| Combats, chapitre II | Valse des cendres, Aube grise |
| Combats, chapitre III (Irem) | Échiquier, et une nouvelle « Sables d'Irem » |
| Combats, Nécropole | Veillée au piano, et une nouvelle « Glas » |
| Gardiens | Face au gardien, Le Gardien de pierre |
| Seigneurs | Le Souverain (Vulkhar), L'Œil (Yzhar), à composer pour les autres |
| Victoire, chute, objet légendaire | de courts airs de 3 à 5 secondes |

Règles proposées : fondu d'une seconde entre deux musiques ; une musique reprend où elle s'était arrêtée ; jamais deux fois de suite le même morceau de combat ; baisse du volume pendant une fenêtre ; chargement à la demande (environ 1 Mo par morceau).

## 3. Idées de changement d'ambiance

- **Seigneur en deuxième phase ou qui se déchaîne** : la même musique, avec les tambours en plus.
- **Dernière Flamme** : la musique devient sourde, avec un battement de cœur.
- **Folie (Irem)** : la musique se désaccorde légèrement.
- Thèmes à composer : Sables d'Irem (oriental, étrange), Glas (cloches et chœur glacé), Vhaeryx (dragon, cuivres), le vendeur (malicieux), la quête légendaire (héroïque).

## 4. La recette retenue pour les essais (27 décembre 2026)

`tools/musique/melange.py` : mélodie rétro, fond électro calme, un ou deux vrais instruments. Essais : `profondeurs` (104) et `vulkhar` (72, avec une couche « il se déchaîne » calée sur la même boucle). À valider à l'oreille avant d'en faire d'autres.

Consignes : rythme posé (jeu de réflexion), y compris pour des gardiens et des seigneurs ; piano doux ; ne pas trop s'inspirer de Dofus ni de Pokémon ; coller à l'histoire de l'ennemi.

| Ennemi | Ambiance | Vitesse |
|---|---|---|
| Vulkhar | tambours profonds, basse qui gronde | lente, plus forte quand il se déchaîne |
| Vhaeryx | valse inquiétante, sons de verre | moyenne |
| Yzhar | chœur, notes qui se désaccordent | très lente |
| Sonneur de glas | une grande cloche, du silence | très lente |
| Recouseur | berceuse à la boîte à musique, un peu fausse | lente |
| Sarvok | orgue et électro glacée | moyenne |
| Ysolde | triste et noble, piano ou violoncelle | lente |
| Krâgg | pas lourds, tuba | lente |

Besoin estimé : 10 morceaux au minimum, 18 conseillés (hall 1, carte et feu 2, combats 6, gardiens 3, seigneurs 6), plus 2 ou 3 airs courts.

## 5. Retour au rétro (27 décembre 2026)

Les vrais instruments faisaient perdre l'esprit des premiers thèmes, et le violoncelle couvrait le reste. **Direction : 100 % rétro**, avec un meilleur son : `tools/musique/retro.py` (ondes propres, stéréo, écho, mixage ; mêmes notes). Usage : `python3 retro.py <dossier> <morceau>`, pour `profondeurs`, `vulkhar` (avec sa couche « il se déchaîne »), `veillee`, `braises`, `echiquier`, `valse`, `aube`, `souverain`, `oeil`. Les versions avec instruments restent dans la collection.

## 6. La bande-son complète (27 décembre 2026, à valider à l'oreille)

`tools/musique/bande_son.py` : 21 boucles et 3 airs courts, tout en rétro. `python3 bande_son.py liste`, puis `python3 bande_son.py <dossier> <morceau>`. Environ 24 Mo en MP3 à 96 kb/s (1 Mo par boucle), à charger à la demande.

| Où dans le jeu | Morceau (clé) |
|---|---|
| Accueil et hall | La guilde (`guilde`) |
| Carte, vendeur, événements | Aube grise (`aube`) |
| Feu de camp | Braises (`braises`) |
| Combats, Profondeurs I | Profondeurs (`profondeurs`), Veillée (`veillee`) |
| Combats, Profondeurs II | Les Couvoirs (`couvoirs`), Échiquier (`echiquier`) |
| Combats, Profondeurs III (Irem) | Sables d'Irem (`sables`), Échiquier |
| Combats, Nécropole I | Les Allées du glas (`allees`), Veillée |
| Combats, Nécropole II | Valse des cendres (`valse`), Échiquier |
| Combats, Nécropole III | Givre (`givre`), Veillée |
| Gardiens colosses | Pas de géant (`geant`) |
| Gardiens combattants | La Garde (`garde`, Le Souverain adouci) |
| Gardiens prisonniers (Ysolde, Vaelith) | La Dragonne enchaînée (`dragonne`) |
| Vulkhar, Vhaeryx, Sonneur, Recouseur, Sarvok | leur thème, plus une couche `_dechaine` calée sur la même boucle |
| Yzhar | `yzhar` pour l'Œil, `oeil` quand le Corps se réveille |
| Victoire, chute, légendaire forgé | `air_victoire`, `air_chute`, `air_legende` (joués une fois) |

Retouches demandées et faites : batterie ajoutée ou renforcée sur Veillée, Braises, Échiquier, Valse et Aube ; Le Souverain une octave plus bas, moins vite et sans piano martelé.

## 7. Dans le jeu (premier branchement, remplacé par le §14)

- `public/musique/<clé>.mp3` : les fichiers (0,1 s de la boucle en plus au début et à la fin, pour un raccord sans blanc). Remplacer un morceau : `bande_son.py`, puis `ffmpeg -i r_<clé>_bord.wav -b:a 96k <clé>.mp3`, et sa durée exacte dans `DUREES`.
- `src/musique_choix.ts` : quel morceau pour quel écran et quel combat (testé dans `tests/musique.test.ts`). Un nouveau gardien joue « La Garde », sauf s'il est ajouté à `COLOSSES` ou `PRISONNIERS`.
- `src/musique.ts` : le lecteur (fondu d'une seconde, reprise où le morceau s'était arrêté, chargement à la demande, arrêt complet quand le son est coupé ou le jeu en arrière-plan). Réglage gardé sur l'appareil (`wipe-and-loot:son`), 60 % au départ.
- Réglage (maquette A) : bouton 🔊 dans la barre du haut, volume dans le Menu et dans la roue ⚙ du hall.
- **La version forte suit les phases, plus seulement le déchaînement** (que les joueurs voient rarement) : Vulkhar quand il ressort de la lave, Vhaeryx en dragon, le Sonneur à la moitié de ses PV, le Recouseur quand il se coud lui-même, Sarvok en phase 3 ; et toujours si le seigneur se déchaîne. Yzhar change de morceau quand le Corps se réveille.

## 8. Variantes (27 décembre 2026)

`tools/musique/variations.py` : mêmes mélodies et mêmes accords, toujours 100 % rétro, avec une voix par lieu, des constructions différentes et des mélodies qui se répondent. Couvoirs (flûte), Sables d'Irem (luth, « simple puis ornée », sans écho : une corde pincée avec écho s'entend comme une mélodie doublée), Allées du glas (voix grave et chœur), Valse des cendres (orgue de rue), Givre (verre), Veillée (question et réponse), Échiquier (bois), Aube grise (flûte). **Profondeurs reste intacte.**

**Les deux versions sont dans le jeu (`<clé>_v.mp3`), le tri se fera plus tard.** Elles alternent : combats 1 et 2 en première version, 3 et 4 en variante, et ainsi de suite ; la carte change à chaque combat. Sur la version de test, le Menu affiche le nom du morceau en cours (`nomPiste`). Retirer une version : supprimer le fichier et sa ligne dans `DUREES` (pour garder la variante, la renommer sans `_v`).

## 9. Effets sonores (fabrication)

`tools/musique/effets.py` : 32 effets fabriqués par le code, en deux styles (« doux », « console »). **Retenu le 30 décembre 2026 : les doux.** Leur place dans le jeu est au §15.

## 10. Le tri (28 décembre 2026)

`tools/musique/page_choix/` : la page unique qui réunit toutes les versions des musiques et les effets, avec des choix à cocher et un résumé à renvoyer (`tout.py`, à lancer dans le dossier où les morceaux ont été calculés). Le tri reste à faire à partir de ce résumé.

**Demandé pour plus tard : des pistes MIDI** des morceaux choisis, pour Ableton Live (un fichier par morceau, au bon tempo, une piste par voix : mélodie, basse, accords, arpège, batterie).

## 11. Nouveau départ : une famille autour du thème original (29 décembre 2026)

Constat : trop de morceaux, sans fil conducteur. **Décidé : repartir de Profondeurs (version « dans le jeu », 1 min 09), qui devient la musique du hall et le thème du jeu.** Les autres morceaux partagent ses sons, sa gamme (Ré mineur) et sa signature : **trois notes qui descendent, ré, do, la**.

Environ 10 morceaux au lieu de 29 (proposé) : hall (le thème entier), voyage (carte et vendeur, au ralenti), feu de camp (les trois notes, très espacées), combat Profondeurs ×2, combat Nécropole ×2 (le thème à l'envers, il monte), gardiens (les trois notes à la basse), seigneurs (le thème en grand, avec sa version forte), Yzhar et Sarvok (le thème abîmé) ; 3 airs courts sur les trois notes. Idées : une couleur par chapitre sur la même musique (vent, tambours), et le thème entier qui ne revient qu'à la victoire sur le dernier seigneur.

`tools/musique/famille.py` : les trois premières maquettes, `hall` (aucune note changée, la mélodie arrive après 4 s au lieu de 17), `combat` (104) et `seigneur` (84, avec sa version forte). À valider à l'oreille avant de faire les autres. Le jeu garde en attendant la bande-son du §6, non publiée.

## 12. La bande-son repensée (29 décembre 2026, carte blanche, à valider à l'oreille)

**12 morceaux et 3 airs**, au lieu de 29. Code : `tools/musique/structure.py` (chapitres, feu de camp, gardien, Yzhar, Sarvok, airs) et `famille.py` (hall, seigneur). Page de présentation : `tools/musique/page_structure/`.

- **Constat** : un combat ordinaire dure 2 ou 3 tours et la carte revient entre chaque. Une musique de carte et une de combat couperaient sans arrêt.
- **Un chapitre = un seul morceau en deux couches calées** (`s_chap<n>_carte`, `s_chap<n>`) : la carte, les récompenses, le vendeur et les événements jouent la couche calme ; au combat, la batterie, la basse et la mélodie entrent au même endroit de la boucle.
- **La signature** : ré, do, la dans les Profondeurs (elles descendent) ; la, do, ré dans la Nécropole (le thème à l'envers). Le thème entier est réservé au hall et aux seigneurs.

| Morceau | Où | Vitesse | Couleur |
|---|---|---|---|
| Eldrava (`f_hall`) | accueil, hall, fin d'expédition | 112 | le thème, aucune note changée |
| `chap1` Profondeurs | chapitre I | 112 | le combat refait, batterie complète |
| `chap2` L'Aire | chapitre II | 108 | flûte, vent, arpèges |
| `chap3` Irem | chapitre III | 100 | luth, tambours du désert, gamme orientale |
| `chap11` Ponts d'os | Nécropole I | 96 | cloche, voix grave, chœur |
| `chap12` Salles d'embaumement | Nécropole II | 108, à trois temps | orgue de rue, boîte à musique |
| `chap13` Cime de Sarvok | Nécropole III | 104 | verre, électro glacée |
| `camp` Braises | feux de camp | 72 | flûte, luth, bois qui crépite |
| `gardien` | tous les gardiens | 96 | les trois notes à la basse |
| Seigneur (`f_seigneur`, `_forte`) | Vulkhar, Vhaeryx, Sonneur, Recouseur | 84 | le thème en grand |
| `yzhar` (`_forte` : le Corps) | Yzhar | 72 | le thème en morceaux, puis recomposé |
| `sarvok` (`_forte`) | Sarvok | 92 | le thème et son reflet ensemble |
| `victoire`, `chute`, `legende` | airs courts | | les trois notes montent, descendent, montent en fête |

**Fait par le jeu, sans fichier** (à brancher) : « Danger » (dernière Flamme et peu de PV : musique sourde et battement de cœur) ; « Folie » (la vitesse ondule avec la Folie). Pour le branchement : la carte et le combat partagent la même position, les versions fortes gardent les déclencheurs du §7.

## 13. « Un seul souffle » (30 décembre 2026, à part de la bande-son)

Pour un éventuel **niveau secret** où l'on n'a qu'une vie (idée de l'utilisateur, rien de défini). Code : `tools/musique/un_seul_souffle.py` (tout est calculé, aucun enregistrement, aucun son ni thème en commun avec le reste). 2 min 25, 7/8 à 130, do dièse mineur, accords do# / la / fa mineurs. Sept parties : le souffle, l'horloge, la marche, les voix, le vide, un seul coup, le silence. Elle peut boucler (le silence cache le raccord). Pas dans le jeu.

## 14. Dans le jeu (30 décembre 2026)

- **Fichiers** : `public/musique/<clé>.mp3` (24 fichiers, 22 Mo en tout ; un joueur ne télécharge que ce qu'il entend). Les refaire : `structure.py` et `famille.py`, puis `python3 vers_le_jeu.py <dossier>` qui affiche les durées à recopier dans `DUREES`.
- **Choix du morceau** : `src/musique_choix.ts` (testé dans `tests/musique.test.ts`). `chap<n>` = la carte, le butin, le vendeur, les événements ; `chap<n>_fort` = le combat, sur la même boucle. `gardien`, `seigneur`, `yzhar`, `sarvok`, `camp`, `hall`, et les airs `air_*`. Un nouveau chapitre ou un nouveau seigneur : une ligne dans `CHAPITRES` ou `SEIGNEURS`.
- **Couche forte des seigneurs** : phase 2 (Vulkhar, Vhaeryx, Recouseur, Yzhar), phase 3 (Sarvok), moitié des PV (Sonneur), ou dès qu'il se déchaîne.
- **Reprise** : un morceau reprend où il s'était arrêté, sauf les seigneurs (du début à chaque combat) et après un air de victoire ou de chute (tout repart du début).
- **Danger** : plus aucune Flamme et 30 % des PV ou moins. **Folie** : proportionnelle à la jauge (0 à 10). Les deux seulement en combat (`reglerEffets` dans `src/musique.ts`).
- **Lecteur** : bouton 🔊 en haut, volume dans le Menu et la roue ⚙, réglage propre à l'appareil. Sur `/dev/`, le Menu affiche le nom du morceau en cours.

## 15. Les effets dans le jeu, et leur mélange avec la musique (30 décembre 2026)

- **Fichier** : un seul, `public/sons/effets.mp3` (420 Ko), chargé au premier toucher. Le refaire : `python3 effets_vers_le_jeu.py <dossier>`, puis recopier la table affichée dans `SONS`.
- **Choix du son** : `src/effets_choix.ts` (testé dans `tests/effets.test.ts`). Le bruit d'une carte suit son école, sinon sa classe et son nom (`sonCarte`, `sonSort`). En combat, les sons partent avec les animations (`playFx` dans `src/fx.ts`) ; hors combat, on compare l'expédition avant et après (`sonsChangement` : or, objet, amélioration, potion, Flamme, déchaînement).
- **Lecteur** : `src/effets.ts`. **Sortie commune et réglages** : `src/son.ts` (volumes « Musique » et « Effets » séparés, le bouton 🔊 coupe tout).
- **Pour que tout reste lisible** :
  - les effets sont dans la tonalité des musiques (ré), sans la note qui sonnerait faux dans un morceau mineur ou oriental ;
  - la musique baisse un instant sur les moments forts (`CREUX` : gros coup, mort, changement de phase, Flamme, objet, niveau) ;
  - deux fois le même son en moins de 0,07 s n'en font qu'un, 7 sons à la fois au plus ;
  - un limiteur en sortie empêche la saturation.
- **Mesuré** (réglages égaux, calcul par bandes de fréquences face aux 10 musiques de combat) : chaque effet de combat dépasse la musique d'au moins 6 dB dans sa meilleure bande, presque tous de 10 à 30 dB. Les plus discrets : « tu es touché » (7 dB) et « le seigneur change de phase » (6 dB), c'est pourquoi la musique baisse à ce moment-là. Écouté en jeu et validé le 31 décembre 2026 (volumes de départ à 60 %).

## 16. L'album du niveau à part (31 décembre 2026, à valider à l'oreille, pas dans le jeu)

Idée de l'utilisateur : un niveau à part (pas la fin d'une expédition), autour d'un très long combat de boss à plusieurs phases. **La musique d'abord** ; le boss, le thème et les règles se décident ensuite. Ambiance : l'esprit de Dune (désert, foule, tambours, voix), aucun thème repris. « Un seul souffle » (§13) en ferait partie.

- **« La marche des voilés »** (premier essai) : `tools/musique/marche_des_voiles.py <dossier> long|boucle`. 12/8 à 76, do dièse phrygien, motif sol#-la-sol#-mi repris d'« Un seul souffle ». Sept parties : le désert, les pas, les tambours, les voilés, la halte, la horde, au loin. Version longue 3 min 03 ; version boucle 2 min 06 (sans le début ni la fin).
- **« La nef des machines »** (deuxième essai, demandé dans l'esprit de la musique de « Mechanicus » : orgue et machines, aucun thème repris) : `tools/musique/nef_des_machines.py <dossier> long|boucle`. 4/4 à 96, do dièse mineur, même motif sol#-la-sol#-mi. Sept parties : le réveil, l'orgue, les rouages, les prêtres, la panne, la nef, la veille. Version longue 3 min 00 ; version boucle 2 min 00.
- **Autres idées de l'album** : La mer de sable, Ceux d'en dessous, L'eau des morts.
