// Les décors de combat : un par chapitre et un par seigneur, dans les deux expéditions. Des plans qui
// glissent chacun à sa vitesse (la profondeur), des lueurs, des particules et un élément vivant.
// Le chapitre I (Profondeurs Ardentes : lave, colosse, chauves-souris) est dessiné par
// tools/pixel/decor_profondeurs.py, les autres par tools/pixel/decors.py, en basse résolution,
// agrandis x4 sans lissage. Les animations sont en CSS (style.css, « Décor de combat »).
//
// L'écran de combat est redessiné à chaque action : chaque animation reçoit un retard négatif calculé sur
// une horloge commune, pour reprendre là où elle en était au lieu de repartir du début.

const BASE = `${import.meta.env.BASE_URL}assets/`;

/** Les images du décor (préchargées par ui.ts, vérifiées par tests/decor.test.ts). */
export const DECOR1_FILES = [
  'fond', 'loin', 'milieu', 'sol', 'plafond', 'crue_a', 'crue_b', 'bulle', 'colosse', 'chauve',
].map((n) => `decor1_${n}.png`);

const url = (n: string) => `url(${BASE}decor1_${n}.png)`;

/** Le style d'une animation déjà en cours : `periode` est la durée d'un cycle complet (aller-retour compris). */
function anim(t: number, nom: string, duree: number, suite: string, periode = duree, decale = 0): string {
  const retard = ((t + decale) % periode).toFixed(2);
  return `animation:${nom} ${duree}s ${suite};animation-delay:-${retard}s`;
}

/** Un plan de 336 x 97 pixels (fixe) ou une planche de 4 images (animé). */
function plan(nom: string, anime: boolean, t: number): string {
  return `<div class="decor-plan" style="background-image:${url(nom)};${anime ? `background-size:5376px 388px;${anim(t, 'decor-images', 0.8, 'steps(4) infinite')}` : ''}"></div>`;
}

/** Une couche qui glisse doucement (plus elle est proche, plus elle bouge) : la profondeur. */
function couche(niveau: number, t: number, contenu: string): string {
  return `<div class="decor-couche" style="${anim(t, `decor-glisse-${niveau}`, 7, 'ease-in-out infinite alternate', 14)}">${contenu}</div>`;
}

const BULLES: [number, number, number][] = [
  // x (pixels de l'écran), durée du cycle, décalage
  [370, 2.2, 0], [420, 2.9, 1.1], [462, 2.5, 0.6], [836, 2.7, 0.3], [896, 2.3, 1.5],
];

const CHAUVES: [number, number, number][] = [[30, 11, 3], [70, 14, 9], [44, 9, 6]];

function profondeurs(t: number): string {
  const crue = (nom: string, duree: number, decale: number) =>
    `<div class="decor-crue" style="${anim(t, 'decor-crue', duree, 'linear infinite', duree, decale)}">${plan(`crue_${nom}`, true, t)}</div>`;
  const lueur = (x: number, duree: number, decale: number) =>
    `<div class="decor-lueur" style="--x:${x}px;${anim(t, 'decor-crue', duree, 'linear infinite', duree, decale)}"></div>`;
  const bulles = BULLES.map(([x, d, o]) =>
    `<div class="decor-bulle" style="left:${x}px;background-image:${url('bulle')};${anim(t, 'decor-bulle', d, 'steps(6) infinite', d, o)}"></div>`).join('');
  const colosse = `<div class="decor-vivant decor-colosse" style="${anim(t, 'decor-marche', 60, 'linear infinite', 60, 38)}">
      <div style="background-image:${url('colosse')};${anim(t, 'decor-pas', 2, 'steps(4) infinite')}"></div></div>`;
  const chauves = CHAUVES.map(([y, d, o]) =>
    `<div class="decor-vivant decor-chauve" style="top:${y}px;${anim(t, 'decor-vol', d, 'linear infinite', d, o)}">
      <div style="background-image:${url('chauve')};${anim(t, 'decor-ailes', 0.22, 'steps(2) infinite')}"></div></div>`).join('');
  const braises = Array.from({ length: 22 }, (_, i) => {
    const d = 3 + ((i * 7) % 30) / 10;
    return `<div class="decor-vivant decor-braise b${i % 3}" style="left:${(i * 137) % 1280}px;top:${300 + ((i * 53) % 80)}px;--dx:${((i * 29) % 60) - 30}px;${anim(t, 'decor-braise', d, 'linear infinite', d, i * 0.83)}"></div>`;
  }).join('');
  return `<div class="decor" aria-hidden="true">
    ${plan('fond', false, t)}
    ${couche(0, t, colosse + plan('loin', false, t))}
    ${couche(1, t, plan('milieu', true, t) + crue('a', 11, 0) + crue('b', 15, 6) + bulles)}
    ${lueur(416, 11, 0)}${lueur(872, 15, 6)}
    ${plan('sol', true, t)}
    ${chauves}
    ${couche(2, t, plan('plafond', false, t))}
    ${braises}
    <div class="decor-voile"></div>
  </div>`;
}

// ---------------------------------------------------------------- Les autres décors

type Niveau = 0 | 1 | 2 | 3;
interface Plan {
  nom: string;
  niveau: Niveau;
  /** Planche de 4 images (la lave qui coule). */
  images?: boolean;
  /** respire : le plan gonfle doucement ; cligne : apparaît un instant ; balance : oscille autour de `origine` ;
   *  ondule : glisse et pâlit (l'aurore) ; tangue : se balance de côté (les sacs pendus). */
  effet?: 'respire' | 'cligne' | 'balance' | 'ondule' | 'tangue';
  origine?: string;
}
/** Une lumière qui palpite (pulse) ou vacille (flamme), en pixels de l'écran. */
type Lueur = [x: number, y: number, rx: number, ry: number, couleur: string, effet: 'pulse' | 'vacille', duree: number];
type Zone = [x0: number, x1: number, y0: number, y1: number];
interface Particules { sorte: 'braise' | 'braise-verte' | 'bulle' | 'sable' | 'spore' | 'luciole' | 'neige' | 'poussiere' | 'ame'; n: number; zones?: Zone[] }
interface Vivant { sprite: string; w: number; h: number; trajet: 'vol' | 'cercle' | 'flotte'; y: number; duree: number; nombre: number }
interface Decor { plans: Plan[]; lueurs?: Lueur[]; particules?: Particules[]; vivants?: Vivant[]; voile: number }

const P = (nom: string, niveau: Niveau, plus: Partial<Plan> = {}): Plan => ({ nom, niveau, ...plus });

export const DECORS: Record<string, Decor> = {
  vulkhar: {
    plans: [P('fond', 0), P('loin', 1), P('mil', 2), P('lave', 2, { images: true }), P('sol', 0), P('haut', 3)],
    lueurs: [[528, 200, 300, 170, 'rgba(255, 110, 40, 0.30)', 'pulse', 3], [640, 290, 700, 60, 'rgba(255, 120, 40, 0.25)', 'pulse', 4.4]],
    particules: [{ sorte: 'braise', n: 26 }],
    voile: 0.12,
  },
  aire: {
    plans: [P('fond', 0), P('loin', 1), P('mil', 1), P('tours', 2), P('sol', 0), P('haut', 3)],
    lueurs: [[384, 236, 70, 60, 'rgba(110, 255, 110, 0.30)', 'vacille', 0.9], [640, 236, 70, 60, 'rgba(110, 255, 110, 0.30)', 'vacille', 1.1], [896, 236, 70, 60, 'rgba(110, 255, 110, 0.30)', 'vacille', 0.8]],
    particules: [{ sorte: 'braise-verte', n: 12, zones: [[370, 400, 200, 230], [626, 656, 200, 230], [882, 912, 200, 230]] }],
    vivants: [{ sprite: 'dragon', w: 96, h: 40, trajet: 'vol', y: 56, duree: 34, nombre: 1 }],
    voile: 0.1,
  },
  vhaeryx: {
    plans: [P('fond', 0), P('mil', 1), P('sol', 0), P('haut', 3)],
    lueurs: [[68, 180, 90, 150, 'rgba(110, 255, 110, 0.25)', 'pulse', 3.2], [492, 180, 110, 150, 'rgba(110, 255, 110, 0.25)', 'pulse', 2.6], [1220, 180, 90, 150, 'rgba(110, 255, 110, 0.25)', 'pulse', 3.6]],
    particules: [{ sorte: 'bulle', n: 18, zones: [[40, 100, 80, 270], [456, 532, 80, 270], [1192, 1252, 80, 270]] }],
    voile: 0.12,
  },
  irem: {
    plans: [P('fond', 0), P('loin', 1), P('mil', 2), P('sol', 0)],
    lueurs: [[620, 240, 260, 110, 'rgba(255, 150, 70, 0.25)', 'pulse', 6]],
    particules: [{ sorte: 'sable', n: 26 }],
    vivants: [{ sprite: 'vautour', w: 44, h: 20, trajet: 'cercle', y: 70, duree: 14, nombre: 3 }],
    voile: 0.14,
  },
  yzhar: {
    plans: [P('fond', 0), P('paupieres', 0, { effet: 'cligne' }), P('cotes', 1), P('haut', 3), P('sol', 0)],
    lueurs: [[184, 88, 90, 50, 'rgba(230, 190, 40, 0.25)', 'pulse', 3.5], [856, 64, 70, 40, 'rgba(230, 190, 40, 0.25)', 'pulse', 4.1], [1184, 120, 60, 36, 'rgba(230, 190, 40, 0.25)', 'pulse', 2.9]],
    particules: [{ sorte: 'spore', n: 20 }],
    voile: 0.12,
  },
  ponts: {
    plans: [P('fond', 0), P('loin', 1), P('mer', 2), P('sol', 0)],
    lueurs: [0, 1, 2, 3, 4, 5, 6, 7].map((k): Lueur => [44 + 160 * k, 216, 44, 40, 'rgba(120, 255, 190, 0.35)', 'vacille', 0.8 + (k % 3) * 0.2]),
    particules: [{ sorte: 'luciole', n: 14 }],
    vivants: [{ sprite: 'spectre', w: 36, h: 56, trajet: 'flotte', y: 150, duree: 40, nombre: 2 }],
    voile: 0.1,
  },
  sonneur: {
    plans: [P('fond', 1), P('mur', 0), P('cloche', 0, { effet: 'balance', origine: '608px 24px' }), P('poutre', 0), P('sol', 0)],
    lueurs: [[640, 130, 170, 90, 'rgba(140, 220, 140, 0.20)', 'pulse', 5]],
    particules: [{ sorte: 'poussiere', n: 16 }],
    voile: 0.1,
  },
  salles: {
    plans: [P('fond', 0), P('mil', 1), P('haut', 3), P('sol', 0)],
    lueurs: [[400, 260, 36, 30, 'rgba(255, 190, 80, 0.45)', 'vacille', 0.7], [640, 260, 36, 30, 'rgba(255, 190, 80, 0.45)', 'vacille', 0.9], [928, 260, 36, 30, 'rgba(255, 190, 80, 0.45)', 'vacille', 0.6], [1200, 260, 36, 30, 'rgba(255, 190, 80, 0.45)', 'vacille', 0.8], [520, 216, 150, 110, 'rgba(90, 230, 140, 0.25)', 'pulse', 3]],
    particules: [{ sorte: 'bulle', n: 8, zones: [[484, 556, 160, 290]] }, { sorte: 'poussiere', n: 14 }],
    voile: 0.1,
  },
  recouseur: {
    plans: [P('fond', 0), P('mil', 1), P('haut', 2, { effet: 'tangue' }), P('sol', 0)],
    lueurs: [[524, 176, 170, 130, 'rgba(150, 230, 70, 0.25)', 'pulse', 2.8], [320, 96, 90, 64, 'rgba(240, 230, 120, 0.35)', 'vacille', 1.1], [624, 96, 90, 64, 'rgba(240, 230, 120, 0.35)', 'vacille', 0.9], [976, 96, 90, 64, 'rgba(240, 230, 120, 0.35)', 'vacille', 1.3]],
    particules: [{ sorte: 'bulle', n: 10, zones: [[464, 584, 96, 280]] }],
    voile: 0.08,
  },
  cime: {
    plans: [P('fond', 0), P('aurore', 0, { effet: 'ondule' }), P('loin', 1), P('mil', 2), P('sol', 0)],
    particules: [{ sorte: 'neige', n: 40 }],
    voile: 0.18,
  },
  sarvok: {
    plans: [P('fond', 0), P('mil', 1), P('haut', 3), P('sol', 0)],
    lueurs: [[608, 120, 160, 120, 'rgba(80, 220, 220, 0.25)', 'pulse', 4], [160, 240, 90, 64, 'rgba(90, 255, 160, 0.35)', 'vacille', 1], [1072, 240, 90, 64, 'rgba(90, 255, 160, 0.35)', 'vacille', 1.2]],
    particules: [{ sorte: 'ame', n: 12, zones: [[144, 176, 210, 240], [1056, 1088, 210, 240]] }, { sorte: 'neige', n: 12 }],
    voile: 0.12,
  },
};

/** Le décor d'un combat : celui du seigneur à la dernière étape, sinon celui du chapitre. */
export function decorKey(acte: number, seigneur: boolean): string | null {
  const chapitre: Record<number, [string, string]> = {
    1: ['profondeurs', 'vulkhar'], 2: ['aire', 'vhaeryx'], 3: ['irem', 'yzhar'],
    11: ['ponts', 'sonneur'], 12: ['salles', 'recouseur'], 13: ['cime', 'sarvok'],
  };
  const c = chapitre[acte];
  return c ? c[seigneur ? 1 : 0] : null;
}

/** Toutes les images des décors (préchargées par ui.ts, vérifiées par tests/decor.test.ts). */
export const DECOR_FILES = [
  ...DECOR1_FILES,
  ...Object.entries(DECORS).flatMap(([cle, d]) => d.plans.map((p) => `decor_${cle}_${p.nom}.png`)),
  ...['dragon', 'vautour', 'spectre'].map((n) => `decor_${n}.png`),
];

/** Un nombre entre 0 et 1, toujours le même pour une graine (les particules ne bougent pas d'un affichage à l'autre). */
function hasard(i: number): number {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const PARTICULE: Record<Particules['sorte'], { taille: number[]; duree: [number, number]; dx: [number, number]; dy: [number, number]; y: [number, number] }> = {
  braise: { taille: [4, 4, 8], duree: [3, 6], dx: [-30, 30], dy: [-260, -200], y: [300, 380] },
  'braise-verte': { taille: [4, 4, 8], duree: [1.5, 2.5], dx: [-14, 14], dy: [-90, -60], y: [0, 0] },
  bulle: { taille: [4, 4, 8], duree: [1.6, 3], dx: [-4, 4], dy: [-120, -80], y: [0, 0] },
  sable: { taille: [4, 4, 4], duree: [2.5, 4.5], dx: [500, 700], dy: [-20, 20], y: [180, 380] },
  spore: { taille: [4, 8, 4], duree: [6, 10], dx: [-40, 40], dy: [-220, -160], y: [260, 380] },
  luciole: { taille: [4, 4, 4], duree: [5, 9], dx: [-60, 60], dy: [-60, 20], y: [100, 330] },
  neige: { taille: [4, 4, 8], duree: [5, 9], dx: [-40, 40], dy: [340, 420], y: [-20, 0] },
  poussiere: { taille: [4, 4, 4], duree: [8, 14], dx: [20, 80], dy: [40, 90], y: [20, 280] },
  ame: { taille: [8, 8, 4], duree: [2, 3.5], dx: [-12, 12], dy: [-130, -90], y: [0, 0] },
};

function particulesHtml(cfg: Particules, graine: number, t: number): string {
  const r = PARTICULE[cfg.sorte];
  return Array.from({ length: cfg.n }, (_, i) => {
    const h = (k: number) => hasard(graine * 101 + i * 7 + k);
    const zone = cfg.zones?.[i % cfg.zones.length];
    const x = zone ? zone[0] + h(1) * (zone[1] - zone[0]) : h(1) * 1280;
    const y = zone ? zone[2] + h(2) * (zone[3] - zone[2]) : r.y[0] + h(2) * (r.y[1] - r.y[0]);
    const d = r.duree[0] + h(3) * (r.duree[1] - r.duree[0]);
    const s = r.taille[i % r.taille.length];
    const dx = Math.round(r.dx[0] + h(4) * (r.dx[1] - r.dx[0])), dy = Math.round(r.dy[0] + h(5) * (r.dy[1] - r.dy[0]));
    return `<div class="decor-vivant decor-p p-${cfg.sorte}" style="left:${Math.round(x)}px;top:${Math.round(y)}px;width:${s}px;height:${s}px;--dx:${dx}px;--dy:${dy}px;${anim(t, `decor-p-${cfg.sorte === 'luciole' ? 'luciole' : 'monte'}`, d, 'linear infinite', d, h(6) * d)}"></div>`;
  }).join('');
}

function vivantHtml(v: Vivant, t: number): string {
  const img = `background-image:url(${BASE}decor_${v.sprite}.png);background-size:${v.w * 2}px ${v.h}px`;
  return Array.from({ length: v.nombre }, (_, i) => {
    const decale = (v.duree / v.nombre) * i;
    const y = v.y + i * 26;
    return `<div class="decor-vivant decor-${v.trajet}" style="top:${y}px;width:${v.w}px;height:${v.h}px;${v.trajet === 'cercle' ? `left:${380 + i * 210}px;` : ''}${anim(t, `decor-${v.trajet}`, v.duree, 'linear infinite', v.duree, decale)}">
      <div style="inset:0;--w:${v.w}px;${img};${anim(t, 'decor-ailes2', v.sprite === 'spectre' ? 0.6 : 0.36, 'steps(2) infinite', 1, i * 0.1)}"></div></div>`;
  }).join('');
}

function autreDecor(cle: string, t: number): string {
  const d = DECORS[cle];
  const url = (n: string) => `url(${BASE}decor_${cle}_${n}.png)`;
  const EFFET = { respire: ['decor-respire', 6, 'ease-in-out infinite alternate', 12], cligne: ['decor-cligne', 7, 'linear infinite', 7], balance: ['decor-balance', 3.2, 'ease-in-out infinite alternate', 6.4], ondule: ['decor-ondule', 9, 'ease-in-out infinite alternate', 18], tangue: ['decor-tangue', 4, 'ease-in-out infinite alternate', 8] } as const;
  const plans = d.plans.map((p) => {
    let html = `<div class="decor-plan" style="background-image:${url(p.nom)};${p.images ? `background-size:5376px 388px;${anim(t, 'decor-images', 0.8, 'steps(4) infinite')}` : ''}"></div>`;
    if (p.effet) {
      const [nom, duree, suite, periode] = EFFET[p.effet];
      // Un plan qui pivote (la cloche) : l'axe est donné en pixels de l'écran (la chaîne au plafond).
      html = `<div class="decor-couche" style="${p.origine ? `transform-origin:${p.origine};` : ''}${anim(t, nom, duree, suite, periode)}">${html}</div>`;
    }
    return p.niveau ? couche(p.niveau - 1, t, html) : html;
  }).join('');
  const lueurs = (d.lueurs ?? []).map(([x, y, rx, ry, c, effet, duree], i) =>
    `<div class="decor-lueur-v" style="background:radial-gradient(ellipse ${rx}px ${ry}px at ${x}px ${y}px, ${c}, transparent 70%);${anim(t, `decor-${effet}`, duree, 'ease-in-out infinite alternate', duree * 2, i * 0.7)}"></div>`).join('');
  const particules = (d.particules ?? []).map((p, i) => particulesHtml(p, cle.length * 13 + i, t)).join('');
  const vivants = (d.vivants ?? []).map((v) => vivantHtml(v, t)).join('');
  return `<div class="decor" aria-hidden="true">${plans}${lueurs}${vivants}${particules}<div class="decor-voile" style="background:rgba(8, 6, 6, ${d.voile})"></div></div>`;
}

export function decorHtml(cle: string | null, t = performance.now() / 1000): string {
  if (cle === 'profondeurs') return profondeurs(t);
  return cle && DECORS[cle] ? autreDecor(cle, t) : '';
}
