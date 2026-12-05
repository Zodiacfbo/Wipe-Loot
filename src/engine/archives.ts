// Les archives de la guilde : le compendium des cartes, objets, potions et monstres découverts.
// Référence : docs/CONCEPT.md (§15.2)

/** Ce que la guilde a consigné sur chaque monstre. */
export const LORE: Record<string, string> = {
  molosse: 'Des chiens démoniaques nés des fissures de la montagne, liés à Vulkhar par le même pacte que Morvax. Ils chassent en meute et crachent des braises en mourant d\'envie de mordre.',
  eclaireur: 'Les yeux des Profondeurs. Ils frappent toujours les premiers, depuis l\'ombre des coulées refroidies.',
  etincelle: 'Une flammèche qui a appris à vouloir. Elle ne vit que pour se jeter sur vous, et elle meurt en explosant.',
  seigneur: 'Un élémentaire de cendres qui commande aux flammes mineures. Sa Boule de lave a mis fin à bien des expéditions.',
  lieutenant: 'Les soldats d\'élite de Vulkhar, en armure brûlée. Ils ne reculent jamais tant que le Héraut parle.',
  gardien: 'Un élémentaire en armure qui porte un bouclier de pierre. Tant que son bouclier tient, il rend coup pour coup.',
  pretre: 'Les fidèles de la flamme. Ils soignent leurs alliés et les bénissent de la colère du Souverain.',
  mimique: 'Un gobelin qui s\'est trop longtemps caché dans un coffre. Il a fini par en devenir un, avec les dents en plus.',
  morvax: 'Un démon mineur, lié à Vulkhar par un pacte de feu. Il ne frappe pas fort, mais ses malédictions rongent ceux qui l\'approchent.',
  croc: 'Le premier des molosses démoniaques, aussi vieux que la montagne. Son hurlement glace le sang, même au cœur du brasier.',
  cendrine: 'Elle fut la première à entendre l\'appel de Vulkhar. Depuis, elle répand ses cendres sur chaque intrus.',
  gorlok: 'Un élémentaire de roche brisé par la chute des forges. Ses éclats gravitent autour de lui, et chacun d\'eux est une bombe.',
  eclat: 'Un morceau de Gorlok, instable et brûlant. Le briser, c\'est le faire exploser.',
  vossk: 'Un seigneur élémentaire au cœur de magma, qui transforme ses ennemis en torches vivantes.',
  zhaal: 'Un mage élémentaire qui tisse la flamme et l\'arcane. Il a volé un fragment du bâton du Veilleur, et sa puissance le rend insaisissable.',
  brannoc: 'Le porte-voix de Vulkhar. Il ne combat presque jamais seul : il soigne et galvanise ses lieutenants.',
  kragg: 'Un géant de roche qui se nourrit de la montagne elle-même. Ses deux molosses ne le quittent jamais.',
  molosse_enrage: 'Les molosses démoniaques de Krâgg, nourris de magma. Tant que leur maître vit, ils se relèvent.',
  saldris: 'L\'intendant des forges, au service de Vulkhar depuis des siècles. Il protège ses gardes derrière des boucliers magiques qui renvoient les coups.',
  rejeton: 'Des flammes arrachées à Vulkhar lui-même. S\'il refait surface, il les rappelle à lui.',
  // Acte 2 : l'Aire de Vhaeryx
  dragonnet: 'Les petits de la couvée noire. Seuls, ils font sourire. En nuée, ils font fuir. Ils s\'envolent hors de portée des lames.',
  oeuf: 'Un œuf noir, chaud, qui palpite. Il éclôt au bout de trois tours, et il n\'éclôt jamais seul bien longtemps.',
  oeuf_skarn: 'Les œufs de la couvée de Skarn. Tant qu\'il en reste un, leur magie protège leur gardien.',
  oeuf_vashka: 'Les œufs de Vashka. Elle sait les faire éclore tous d\'un coup, si on lui en laisse le temps.',
  drakonide: 'Des guerriers à demi-dragons, nés dans les couvoirs de Vhaeryx. Leur rugissement galvanise toute la couvée.',
  alchimiste: 'Les assistants gobelins de Vhaeryx. Ils lancent des fioles, soignent leurs alliés, et relèvent les cobayes tombés.',
  serviteur: 'Un cobaye raté, recousu et relevé. Tant qu\'un alchimiste veille sur lui, il se relève une fois.',
  drake_os: 'Un drake mort et relevé par l\'alchimie. Son Souffle de mort porte la Peste, qui empêche les plaies de se refermer.',
  chimere: 'Une expérience d\'essai, faite de lion, de serpent et de dragon. Blessée, elle mute : carapace, frénésie ou régénération.',
  garde_draconique: 'L\'élite de la citadelle. Un bouclier plus grand qu\'un homme, et une charge qui ralentit les plus vifs.',
  drakonide_chroma: 'Les drakônides au sang mêlé que Vhaeryx appelle à ses côtés. Ils se relèvent quand leur maître faiblit.',
  serviteur_os: 'Les sbires tombés pendant le combat contre Vhaeryx, relevés par son dernier élixir.',
  skarn: 'Le gardien des couvoirs. Tant que ses œufs vivent, rien ne l\'atteint, mais ses propres dragonnets peuvent se retourner contre lui.',
  ysolde: 'Une dragonne rouge, noble et ancienne, enchaînée par l\'alchimie. Elle supplie qu\'on la libère, même s\'il faut la tuer, et elle offre sa force pour y parvenir.',
  draksis: 'Le contremaître des couvoirs. Il frappe de plus en plus fort tant qu\'on lui laisse le temps.',
  drake_braise: 'Le premier des Trois Souffles, nourri au feu. Ses flammes laissent des zones brûlantes.',
  drake_ombre: 'Le deuxième des Trois Souffles. Son ombre ronge : chaque Souffle te rend plus fragile, jusqu\'à la fin du combat.',
  drake_cendre: 'Le troisième des Trois Souffles. Ses cendres t\'aveuglent et encombrent tes mains.',
  prismagor: 'Le plus grand succès de Vhaeryx : un chien-dragon à cinq têtes, une par lignée. Son sang empoisonne de cinq façons.',
  grizzik: 'Le premier assistant de Vhaeryx, qui a goûté à toutes ses potions. Il n\'est plus vraiment sûr de ce qu\'il va boire ensuite.',
  ossyrax: 'Le premier dragon que Vhaeryx a tué et relevé. Il ne connaît plus la douleur, et il refuse de rester mort.',
  vashka: 'La mère de la couvée noire. Elle protège ses œufs avec férocité et peut accélérer leur éclosion.',
  mimique_2: 'Un cousin du gobelin mimique des Profondeurs, plus gros et plus gourmand. Il a avalé un coffre entier de l\'Aire.',
  vhaeryx: '« Des cobayes, enfin. Approchez, approchez. Je me demandais justement ce que donnerait votre sang. » Le dragon-alchimiste fusionne les lignées pour créer une armée invincible.',
  // Acte 3 : Irem
  scarabee: 'Les ouvriers de la ruche d\'Irem. Un seul ne pèse rien ; mais chaque scarabée qui tombe rend les autres plus enragés.',
  soldat_irem: 'Les lanciers de la cité ensevelie, sous une carapace noire comme la nuit du désert. Leur coup le plus vicieux traverse les boucliers.',
  pretre_insecte: 'Ils ont entendu le Dieu dormant parler dans leurs rêves. Depuis, ils répètent ses murmures à quiconque s\'approche, et l\'esprit des intrus vacille.',
  momie: 'Les anciens rois et leurs serviteurs, rappelés de leur sommeil par Yzhar. Leurs bandelettes répandent la peste et le sable.',
  ver_mineur: 'Ils nagent dans le sable comme dans l\'eau. On ne les voit pas venir : on sent seulement le sol trembler, puis la morsure.',
  gardien_obsidienne: 'Taillés dans la pierre noire par les premiers rois d\'Irem. La magie glisse sur eux ; seul l\'acier les entame vraiment.',
  tentacule: 'Un œil au bout d\'une tige de chair, né d\'un rêve d\'Yzhar. Les lames ont du mal à le toucher, et son regard trouble l\'esprit.',
  garde_royale: 'L\'élite de la ruche, chargée de protéger les prêtres et les rois. Son cri galvanise tous les insectes à portée.',
  mehkar: 'Le prophète d\'Yzhar, qui a vu le dieu en rêve et n\'est jamais vraiment revenu. Il se divise en reflets de lui-même, et l\'on ne sait jamais lequel frapper.',
  mehkar_copie: 'Un reflet de Méhkar, né de la Folie de ceux qui le regardent. Il a son visage et sa voix, mais il s\'efface au premier vrai coup.',
  asheth: 'Le roi-guerrier d\'Irem, né du même œuf que son frère. Il brise les corps, et la magie glisse sur sa carapace… jusqu\'à l\'Échange.',
  neshet: 'Le roi-mage d\'Irem, né du même œuf que son frère. Il brise les esprits, et l\'acier ne l\'entame pas… jusqu\'à l\'Échange.',
  gharul: 'Un ver colossal qui nage dans le sable comme dans l\'eau. On ne le voit pas venir : on sent seulement le sol trembler, puis le désert se referme sur vous.',
  kesh: 'L\'aîné de la Triade, le bouclier de la ruche. Il charge sans réfléchir et se referme dans sa carapace dès que ses cadets sont menacés.',
  vorra: 'La sœur de la Triade, qui soigne les siens d\'un chant royal. Son cri glace les mains de ceux qui l\'entendent.',
  tazz: 'Le cadet de la Triade, un empoisonneur rapide et sournois. Ses dards laissent un venin qui ronge pendant des jours.',
  limon: 'Une masse vivante, plus ancienne que la cité, qui ronge tout ce qu\'elle touche. On ne peut pas la blesser vraiment tant qu\'elle n\'est pas figée.',
  limon_mineur: 'Un morceau du Limon primordial, détaché quand on l\'a frappé sans le figer. Petit, mais tout aussi vorace.',
  sartaq: 'Un colosse taillé dans l\'obsidienne par les premiers rois d\'Irem. Tant que sa suprématie tient, rien ne l\'entame ; mais un cristal mal taillé peut tout faire céder.',
  nebet: 'Une prêtresse qui s\'est arraché les yeux pour mieux voir les rêves d\'Yzhar. Elle partage ce qu\'elle voit, et ceux qui l\'écoutent perdent la raison.',
  yzhar: '« Tu… es… déjà… à moi. » Le dieu qui dort sous Irem. Son Œil cherche ceux qui l\'approchent ; quand il se ferme, son Corps se réveille et avale les imprudents.',
  tentacule_geant: 'Un bras d\'Yzhar, large comme une colonne du temple. La magie glisse sur sa chair, mais l\'acier y mord.',
  tentacule_interieur: 'Ce qui vit dans les entrailles du dieu. Tranchez-les tous deux, et sa carapace se fend de l\'intérieur.',
  // --- La Nécropole céleste ---
  squelette_pont: 'Les gardes des ponts d\'os. Ils ont oublié qui ils servaient, pas comment on tient une épée.',
  archer_os: 'Postés au bout des passerelles, ils tirent sur tout ce qui avance. Difficile à atteindre tant que la mêlée le cache.',
  goule: 'Elle suit les combats comme un charognard. Chaque mort à ses côtés est un repas de plus.',
  spectre_vent: 'Une âme prise dans les courants qui balaient la Nécropole. Un tour sur deux, l\'acier la traverse sans la toucher.',
  porte_cloche: 'Il porte une petite cloche, sœur de la grande. Quand elle sonne, tous les morts des ponts se redressent.',
  chevalier_nuees: 'Un chevalier tombé de haut, qui n\'a jamais touché terre. Sa charge est restée intacte.',
  sentinelle_pont: '« Nul ne passe sans laisser quelque chose. » Le colosse retient ce que tu as dans les mains jusqu\'à ce que tu le frappes assez fort.',
  jumeau_suaire: 'Deux frères enterrés dans le même linceul. Quand l\'un tombe, l\'autre hurle et se relève plus fort.',
  morwen: 'Elle pleure tous les champions qui sont montés avant toi. Ses larmes gèlent dans les mains de ceux qui l\'écoutent.',
  sonneur: 'Un chevalier sans visage, enchaîné à une cloche plus grande qu\'une maison. Chaque glas est un mort de plus. Fêle sa cloche, et il se tait.',
  cloche: 'La grande cloche des Ponts d\'os. Elle ne se brise jamais tout à fait : fêlée, elle se répare en deux tours.',
  momie_garde: 'Les gardes des salles d\'embaumement, enveloppées de bandelettes neuves. On les a préparées avec soin.',
  embaumeur: 'Un vivant, ou presque. Il entretient les morts du Recouseur comme un jardinier ses roses.',
  rat_crypte: 'Ils ont grandi en mangeant ce que les embaumeurs laissent tomber. Ils viennent toujours à plusieurs.',
  assemblage: 'Deux ou trois corps cousus en un. Il frappe fort, et se recoud tout seul quand on lui en laisse le temps.',
  porte_cercueil: 'Il porte un cercueil sur le dos, et le cercueil n\'est jamais vide.',
  liche_novice: 'Une apprentie de Sarvok. Ses sorts sont maladroits, mais son froid mord comme celui de son maître.',
  gruthak: '« Encore un morceau pour la collection ! » La plus grande œuvre du Recouseur. Ses coutures lâchent sous les coups, et les morceaux rampent pour revenir.',
  morceau: 'Un bras, une jambe, quelque chose de Gruthak. Il rampe vers son maître pour se recoudre.',
  matrone: 'Elle emmaillote tout ce qui passe à sa portée, même les souvenirs. Ses Momies gardent ce qu\'elle a pris.',
  charnier: 'Il veille sur le charnier et se cache derrière ses morts. Disperse les cadavres, et il n\'a plus rien pour se protéger.',
  recouseur: 'Un chirurgien voûté aux six bras, qui parle à ses créations comme à des enfants. Rien ne se perd chez lui : tout se recoud.',
  abomination: 'Deux sbires cousus ensemble par le Recouseur. Ils gardent leurs blessures et additionnent leurs coups.',
  champion_dechu: 'Un champion monté avant toi, et pris par Sarvok. Il copie les gestes de ceux qu\'il affronte, comme il l\'a appris de son vivant.',
  gardien_glace: 'Une armure remplie de glace. L\'acier glisse dessus ; la magie, un peu moins.',
  ame_liee: 'Une âme enchaînée au service de l\'Archiliche. Ce qu\'elle te prend, elle le lui rend.',
  necromancien: 'Un serviteur de Sarvok qui relève les morts qu\'on vient d\'abattre. À faire taire avant qu\'il ne finisse son incantation.',
  wyrm_os: 'Le squelette d\'un dragon de glace, relevé pour garder la cime. Son souffle te glace les doigts.',
  garde_trone: 'Les trois gardes du trône de Sarvok. Tant qu\'ils sont trois, ils frappent d\'un même geste.',
  vaelith: 'Une championne d\'autrefois, prisonnière de la glace et de la volonté de Sarvok. Affaiblis-la assez, et elle se souviendra de qui elle était.',
  oeil_necropole: 'L\'Œil voit ta pioche avant toi. Il retourne tes propres cartes contre toi.',
  sarvok: '« J\'attendais que les autres tombent. Je n\'attendais pas que tu reviennes. » L\'Archiliche commande l\'armée de la Nécropole, puis vole les sorts de ceux qui l\'affrontent.',
  mimique_3: 'Le plus gros des gobelins mimiques, qui a suivi l\'odeur de l\'or jusque dans les tombeaux d\'Irem. Ses dents ont la couleur du sable.',
  vulkhar: '« Insectes ! Vous osez troubler mon sommeil ? Vous brûlerez, comme brûle la montagne ! » Arraché à son plan par la Grande Brèche, le Souverain des flammes dort sous le mont Durgal.',
};

/** Ce que le profil retient pour les archives. */
export interface ArchiveProfile {
  seenCards: string[];
  seenEnemies: string[];
  kills: Record<string, number>;
  seenPotions: string[];
}

function addAll(list: string[], ids: (string | null | undefined)[]): boolean {
  let changed = false;
  for (const id of ids) {
    if (id && !list.includes(id)) {
      list.push(id);
      changed = true;
    }
  }
  return changed;
}

/** Ajoute aux archives ce que le joueur a vu. Renvoie true si quelque chose de nouveau a été consigné. */
export function recordSeen(profile: ArchiveProfile, cards: string[], enemies: string[], potions: (string | null)[]): boolean {
  const a = addAll(profile.seenCards, cards);
  const b = addAll(profile.seenEnemies, enemies);
  const c = addAll(profile.seenPotions, potions);
  return a || b || c;
}

/** Ajoute les monstres vaincus pendant une run (à la fin de la run). */
export function recordKills(profile: ArchiveProfile, kills: Record<string, number>): void {
  for (const [id, n] of Object.entries(kills)) profile.kills[id] = (profile.kills[id] ?? 0) + n;
}
