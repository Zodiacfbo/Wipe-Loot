// Le décor de combat du chapitre I (Profondeurs Ardentes) : des plans qui glissent chacun à sa vitesse
// (la profondeur), la lave qui coule, bouillonne et grossit de temps en temps, un colosse qui marche au loin,
// des chauves-souris et des braises. Images dessinées par tools/pixel/decor_profondeurs.py, en basse
// résolution, agrandies x4 sans lissage. Les animations sont en CSS (style.css, « Décor de combat »).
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

export function decorHtml(acte: number, t = performance.now() / 1000): string {
  if (acte !== 1) return '';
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
