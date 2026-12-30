// Animations du combat : attaques au corps à corps, projectiles, chiffres flottants, morts.
// Le moteur produit une liste d'événements ; on les joue ici, sur l'écran tel qu'il était
// avant l'action, puis l'interface affiche le nouvel état.
import { jouer, jouerTous } from './effets';
import { sonEvenement, sonsCoups, type Son } from './effets_choix';
import type { FxEvent, FxTarget } from './engine/types';

let stage: HTMLElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Vitesse globale des animations : 1 = rapide, plus grand = plus lent.
const SPEED = 1.6;
const ms = (n: number) => (reduceMotion ? 1 : Math.round(n * SPEED));
const wait = (n: number) => new Promise<void>((resolve) => setTimeout(resolve, ms(n)));

export function initFx(root: HTMLElement): void {
  stage = root;
}

function node(t: FxTarget): HTMLElement | null {
  return stage.querySelector<HTMLElement>(`[data-fx="${t}"]`);
}

/** Centre d'un élément, en coordonnées de la zone de jeu (1280 × 720), quelle que soit l'échelle. */
function center(el: HTMLElement): { x: number; y: number } {
  const s = stage.getBoundingClientRect();
  const k = s.width / 1280;
  const r = el.getBoundingClientRect();
  return { x: (r.left + r.width / 2 - s.left) / k, y: (r.top + r.height / 2 - s.top) / k };
}

function floatText(t: FxTarget, text: string, color: string, delay = 0, size = 26): void {
  const el = node(t);
  if (!el) return;
  const c = center(el);
  const d = document.createElement('div');
  d.className = 'fx-texte';
  d.textContent = text;
  d.style.left = `${c.x}px`;
  d.style.top = `${c.y - 50}px`;
  d.style.color = color;
  d.style.fontSize = `${size}px`;
  d.style.opacity = '0';
  stage.appendChild(d);
  const anim = d.animate(
    [
      { transform: 'translate(-50%, 0) scale(0.7)', opacity: 0 },
      { transform: 'translate(-50%, -16px) scale(1.15)', opacity: 1, offset: 0.12 },
      { transform: 'translate(-50%, -24px) scale(1)', opacity: 1, offset: 0.7 },
      { transform: 'translate(-50%, -56px) scale(1)', opacity: 0 },
    ],
    { duration: ms(1100), delay: ms(delay), easing: 'ease-out' },
  );
  anim.finished.then(() => d.remove()).catch(() => d.remove());
}

/** La cible tremble et flashe. `force` > 1 pour les gros coups. */
function shake(t: FxTarget, force = 1): void {
  const k = force;
  node(t)?.animate(
    [
      { transform: 'translateX(0)', filter: 'brightness(1)' },
      { transform: `translateX(${-8 * k}px)`, filter: 'brightness(2.4)' },
      { transform: `translateX(${7 * k}px)`, filter: 'brightness(1.6)' },
      { transform: `translateX(${-4 * k}px)`, filter: 'brightness(1.2)' },
      { transform: 'translateX(0)', filter: 'brightness(1)' },
    ],
    { duration: ms(280 * Math.sqrt(k)) },
  );
}

/** Seuil de PV perdus à partir duquel un coup est « gros » : arrêt plus long, tremblement plus fort. */
const GROS_COUP = 12;

/** Arrêt sur image : au moment du coup, l'attaquant et les cibles se figent un instant
 *  (leur élan comme leur animation de repos), et les cibles flashent en blanc. */
async function hitStop(from: FxTarget, hits: Extract<FxEvent, { kind: 'hit' }>[]): Promise<void> {
  if (reduceMotion || hits.length === 0) return;
  const targets = hits.map((h) => node(h.to)).filter((el): el is HTMLElement => !!el);
  const els = [node(from), ...targets].filter((el): el is HTMLElement => !!el);
  const anims = els.flatMap((el) => el.getAnimations());
  anims.forEach((a) => a.pause());
  targets.forEach((el) => (el.style.filter = 'brightness(0) invert(1)'));
  const gros = hits.some((h) => h.amount - h.blocked - (h.aegis ?? 0) >= GROS_COUP);
  await wait(gros ? 75 : 45);
  targets.forEach((el) => el.style.removeProperty('filter'));
  anims.forEach((a) => a.play());
}

function glow(t: FxTarget, color: string): void {
  node(t)?.animate(
    [
      { filter: 'drop-shadow(0 0 0 transparent)' },
      { filter: `drop-shadow(0 0 14px ${color})`, offset: 0.4 },
      { filter: 'drop-shadow(0 0 0 transparent)' },
    ],
    { duration: ms(600) },
  );
}

/** L'attaquant fonce vers sa cible. Renvoie quand il touche. */
async function lunge(from: FxTarget, to: FxTarget): Promise<void> {
  const a = node(from);
  const b = node(to);
  if (!a || !b) return;
  const p = center(a);
  const q = center(b);
  const dx = (q.x - p.x) * 0.55;
  const dy = (q.y - p.y) * 0.25;
  a.animate(
    [
      { transform: 'translate(0, 0)' },
      { transform: `translate(${dx * -0.08}px, 0)`, offset: 0.2 },
      { transform: `translate(${dx}px, ${dy}px)`, offset: 0.5 },
      { transform: 'translate(0, 0)' },
    ],
    { duration: ms(420), easing: 'ease-in-out' },
  );
  await wait(210);
}

/** Un projectile part de l'attaquant vers la cible. Renvoie quand il arrive. */
async function projectile(from: FxTarget, to: FxTarget, color: string, size = 22): Promise<void> {
  const a = node(from);
  const b = node(to);
  if (!a || !b) return;
  const p = center(a);
  const q = center(b);
  const d = document.createElement('div');
  d.className = 'fx-projectile';
  d.style.width = `${size}px`;
  d.style.height = `${size}px`;
  d.style.background = color;
  d.style.boxShadow = `0 0 14px 6px ${color}`;
  d.style.left = `${p.x - size / 2}px`;
  d.style.top = `${p.y - size / 2}px`;
  stage.appendChild(d);
  const arc = Math.min(120, Math.abs(q.x - p.x) * 0.2);
  const anim = d.animate(
    [
      { transform: 'translate(0, 0) scale(0.6)' },
      { transform: `translate(${(q.x - p.x) / 2}px, ${(q.y - p.y) / 2 - arc}px) scale(1.1)`, offset: 0.5 },
      { transform: `translate(${q.x - p.x}px, ${q.y - p.y}px) scale(1)` },
    ],
    { duration: ms(360), easing: 'ease-in' },
  );
  await anim.finished.catch(() => undefined);
  d.remove();
}

// ---------- Les barres suivent les animations ----------
// L'écran montré pendant les animations est celui d'avant l'action : à chaque coup, soin ou blocage,
// on fait bouger la barre de vie et le blocage de la cible, pour voir le combat « pas à pas ».
// L'écran final (le vrai état) recale tout à la fin.

function holder(t: FxTarget): HTMLElement | null {
  const el = node(t);
  return (el?.closest<HTMLElement>(t === 'player' ? '.heros' : '.ennemi')) ?? null;
}

/** Change les PV affichés d'une cible (delta négatif : dégâts). */
function shiftHp(t: FxTarget, delta: number): void {
  if (!delta) return;
  const box = holder(t);
  const bar = box?.querySelector<HTMLElement>('.barre-pv');
  const span = bar?.querySelector('span');
  const fill = bar?.querySelector<HTMLElement>(':scope > div:not(.apercu)');
  const m = span?.textContent?.match(/(-?\d+)\s*\/\s*(\d+)/);
  if (!span || !fill || !m) return;
  const max = Number(m[2]);
  const hp = Math.max(0, Math.min(max, Number(m[1]) + delta));
  span.textContent = `${hp} / ${max}`;
  fill.style.transition = `width ${ms(220)}ms ease-out`;
  fill.style.width = `${(100 * hp) / max}%`;
  // Les PV du héros sont aussi dans la barre du haut.
  if (t === 'player') {
    const top = stage.querySelector('.topbar .stat.pv > span');
    if (top) top.textContent = `${hp} / ${max}`;
  }
}

/** Change le blocage affiché d'une cible. */
function shiftBlock(t: FxTarget, delta: number): void {
  if (!delta) return;
  const box = holder(t);
  if (!box) return;
  if (t === 'player') {
    const span = box.querySelector('.bouclier-badge span');
    if (span) span.textContent = String(Math.max(0, Number(span.textContent) + delta));
    return;
  }
  const bloc = box.querySelector<HTMLElement>('.infos .bloc');
  const now = Number(bloc?.textContent?.match(/\d+/)?.[0] ?? 0);
  const next = Math.max(0, now + delta);
  if (bloc) {
    if (next > 0) bloc.lastChild!.textContent = ` ${next}`;
    else bloc.remove();
  } else if (next > 0) {
    const infos = box.querySelector('.infos');
    const icon = stage.querySelector('.infos .bloc svg, .intention.defense svg')?.outerHTML ?? '';
    infos?.insertAdjacentHTML('afterbegin', `<span class="bloc">${icon} ${next}</span>`);
  }
}

/** Change l'Égide affichée du Prêtre (la jauge sous le héros). */
function shiftAegis(delta: number): void {
  if (!delta) return;
  const bar = stage.querySelector<HTMLElement>('.barre-egide:not(.barre-insanite)');
  const span = bar?.querySelector('span');
  const fill = bar?.querySelector<HTMLElement>(':scope > div');
  const m = span?.textContent?.match(/(\d+)\s*\/\s*(\d+)/);
  if (!span || !fill || !m) return;
  const max = Number(m[2]);
  const now = Math.max(0, Math.min(max, Number(m[1]) + delta));
  span.textContent = `${now} / ${max}`;
  fill.style.transition = `width ${ms(220)}ms ease-out`;
  fill.style.width = `${Math.min(100, (100 * now) / max)}%`;
}

function impact(ev: Extract<FxEvent, { kind: 'hit' }>, delay = 0): void {
  const aegis = ev.aegis ?? 0;
  const hpLoss = ev.amount - ev.blocked - aegis;
  shiftBlock(ev.to, -ev.blocked);
  if (ev.to === 'player') shiftAegis(-aegis);
  shiftHp(ev.to, -hpLoss);
  shake(ev.to, hpLoss >= GROS_COUP ? 1.8 : 1);
  if (hpLoss > 0) floatText(ev.to, `-${hpLoss}`, '#ff6a5a', delay);
  if (ev.blocked > 0) floatText(ev.to, `${ev.blocked} bloqué${ev.blocked > 1 ? 's' : ''}`, '#8fb8e8', delay + 120, 18);
  if (aegis > 0) floatText(ev.to, `${aegis} absorbé${aegis > 1 ? 's' : ''} (Égide)`, '#bfe2ff', delay + 240, 18);
  if (ev.amount === 0) floatText(ev.to, '0', '#c9bcab', delay);
}

function fade(who: number): void {
  node(who)?.animate(
    [
      { opacity: 1, transform: 'translateY(0)', filter: 'grayscale(0)' },
      { opacity: 0, transform: 'translateY(14px)', filter: 'grayscale(1) brightness(2)' },
    ],
    { duration: ms(450), fill: 'forwards' },
  );
}

/** Un grand message au centre de l'écran (moments clés d'un combat de boss). */
async function banner(text: string): Promise<void> {
  const d = document.createElement('div');
  d.className = 'fx-banniere';
  d.textContent = text;
  stage.appendChild(d);
  const anim = d.animate(
    [
      { transform: 'translate(-50%, 10px) scale(0.85)', opacity: 0 },
      { transform: 'translate(-50%, 0) scale(1.05)', opacity: 1, offset: 0.15 },
      { transform: 'translate(-50%, 0) scale(1)', opacity: 1, offset: 0.8 },
      { transform: 'translate(-50%, -10px) scale(1)', opacity: 0 },
    ],
    { duration: ms(1500), easing: 'ease-out' },
  );
  await anim.finished.catch(() => undefined);
  d.remove();
}

/** Le héros change d'apparence (le Prêtre entre en Forme d'Ombre ou en sort) :
 *  un flash de la couleur de la nouvelle tenue et une onde qui part de lui. */
export function transformation(el: HTMLElement, color: string): void {
  if (reduceMotion) return;
  el.animate(
    [
      { filter: `brightness(3) drop-shadow(0 0 0 ${color})`, transform: 'scale(1.08)' },
      { filter: `brightness(1.6) drop-shadow(0 0 22px ${color})`, transform: 'scale(1.03)', offset: 0.35 },
      { filter: 'brightness(1) drop-shadow(0 0 0 transparent)', transform: 'scale(1)' },
    ],
    { duration: ms(520), easing: 'ease-out' },
  );
  const c = center(el);
  const onde = document.createElement('div');
  onde.className = 'fx-onde';
  onde.style.left = `${c.x}px`;
  onde.style.top = `${c.y}px`;
  onde.style.borderColor = color;
  onde.style.boxShadow = `0 0 18px ${color}, inset 0 0 18px ${color}`;
  stage.appendChild(onde);
  const anim = onde.animate(
    [
      { transform: 'translate(-50%, -50%) scale(0.2)', opacity: 1 },
      { transform: 'translate(-50%, -50%) scale(1.6)', opacity: 0 },
    ],
    { duration: ms(480), easing: 'ease-out' },
  );
  anim.finished.then(() => onde.remove()).catch(() => onde.remove());
}

// ---------- Les cartes ----------
// Lot 1 des animations de cartes (6 décembre 2026) : la carte jouée s'envole vers sa cible et se
// dissout en éclats de sa couleur ; les cartes piochées arrivent de la pioche, la main part à la défausse.

/** Où va une carte jouée : un ennemi, le groupe d'ennemis (zone), le héros, ou au-dessus de lui (Pouvoir). */
export type CardDest = FxTarget | 'zone' | 'pouvoir';

/** Position et taille (coordonnées 1280 × 720) d'un élément, transformations comprises. */
function box(el: HTMLElement): { x: number; y: number; w: number; h: number } {
  const s = stage.getBoundingClientRect();
  const k = s.width / 1280;
  const r = el.getBoundingClientRect();
  return { x: (r.left + r.width / 2 - s.left) / k, y: (r.top + r.height / 2 - s.top) / k, w: r.width / k, h: r.height / k };
}

/** Une copie de la carte, posée sur la zone de jeu à la place de l'originale (cachée). */
function cardGhost(el: HTMLElement): { ghost: HTMLElement; x: number; y: number; scale: number } {
  const b = box(el);
  const ghost = el.cloneNode(true) as HTMLElement;
  ghost.removeAttribute('data-action');
  ghost.removeAttribute('data-index');
  ghost.classList.remove('choisie', 'prete', 'injouable');
  ghost.classList.add('fx-carte');
  ghost.tabIndex = -1;
  ghost.setAttribute('aria-hidden', 'true');
  ghost.style.left = `${b.x - 70}px`;
  ghost.style.top = `${b.y - 98}px`;
  stage.appendChild(ghost);
  el.style.visibility = 'hidden';
  return { ghost, x: b.x, y: b.y, scale: b.w / 140 };
}

/** Des éclats carrés (pixel art) qui jaillissent d'un point et retombent en s'effaçant. */
function burst(x: number, y: number, color: string, count = 14, spread = 90): void {
  for (let i = 0; i < count; i++) {
    const d = document.createElement('div');
    d.className = 'fx-eclat';
    const size = 5 + Math.round(Math.random() * 5);
    d.style.width = `${size}px`;
    d.style.height = `${size}px`;
    d.style.left = `${x - size / 2}px`;
    d.style.top = `${y - size / 2}px`;
    d.style.background = i % 3 === 0 ? '#fff6e0' : color;
    d.style.boxShadow = `0 0 6px ${color}`;
    stage.appendChild(d);
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const dist = spread * (0.5 + Math.random() * 0.6);
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist * 0.8;
    const anim = d.animate(
      [
        { transform: 'translate(0, 0) scale(1)', opacity: 1 },
        { transform: `translate(${dx * 0.75}px, ${dy * 0.75}px) scale(1)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${dx}px, ${dy + 26}px) scale(0.4)`, opacity: 0 },
      ],
      { duration: ms(420 + Math.random() * 160), easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)' },
    );
    anim.finished.then(() => d.remove()).catch(() => d.remove());
  }
}

/** Un anneau de lumière qui s'élargit (arrivée d'une carte, Pouvoir posé). */
function ring(x: number, y: number, color: string, size = 120): void {
  const o = document.createElement('div');
  o.className = 'fx-onde';
  o.style.width = `${size}px`;
  o.style.height = `${size}px`;
  o.style.borderWidth = '4px';
  o.style.left = `${x}px`;
  o.style.top = `${y}px`;
  o.style.borderColor = color;
  o.style.boxShadow = `0 0 14px ${color}, inset 0 0 14px ${color}`;
  stage.appendChild(o);
  const anim = o.animate(
    [
      { transform: 'translate(-50%, -50%) scale(0.2)', opacity: 1 },
      { transform: 'translate(-50%, -50%) scale(1.3)', opacity: 0 },
    ],
    { duration: ms(380), easing: 'ease-out' },
  );
  anim.finished.then(() => o.remove()).catch(() => o.remove());
}

/** Le point d'arrivée d'une carte jouée. */
function destPoint(dest: CardDest): { x: number; y: number } | null {
  if (dest === 'zone') {
    const zone = stage.querySelector<HTMLElement>('.ennemis');
    if (!zone) return null;
    const imgs = [...zone.querySelectorAll<HTMLElement>('[data-fx]')];
    if (imgs.length === 0) return center(zone);
    const pts = imgs.map(center);
    return { x: pts.reduce((a, p) => a + p.x, 0) / pts.length, y: pts.reduce((a, p) => a + p.y, 0) / pts.length };
  }
  if (dest === 'pouvoir') {
    const hero = node('player');
    if (!hero) return null;
    const c = center(hero);
    return { x: c.x, y: c.y - 150 };
  }
  const el = node(dest);
  return el ? center(el) : null;
}

/** La carte jouée : elle se soulève, file vers sa destination et éclate. Renvoie à l'arrivée. */
export async function cardFlight(el: HTMLElement | null, dest: CardDest, color: string): Promise<void> {
  if (!el || !stage) return;
  jouer('carte');
  if (reduceMotion) {
    el.style.visibility = 'hidden';
    return;
  }
  const to = destPoint(dest);
  const { ghost, x, y, scale } = cardGhost(el);
  ghost.style.setProperty('--lueur', color);
  if (!to) {
    ghost.remove();
    return;
  }
  const dx = to.x - x;
  const dy = to.y - y;
  const tilt = Math.max(-18, Math.min(18, dx / 30));
  const power = dest === 'pouvoir';
  const lift = ghost.animate(
    [
      { transform: `translate(0, 0) scale(${scale})`, filter: 'brightness(1)' },
      { transform: `translate(0, -70px) scale(${Math.max(scale, 1.3)})`, filter: `brightness(1.25) drop-shadow(0 0 12px ${color})` },
    ],
    { duration: ms(power ? 260 : 170), easing: 'ease-out', fill: 'forwards' },
  );
  await lift.finished.catch(() => undefined);
  const fly = ghost.animate(
    [
      { transform: `translate(0, -70px) scale(${Math.max(scale, 1.3)}) rotate(0deg)`, filter: `brightness(1.25) drop-shadow(0 0 12px ${color})`, opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) scale(${power ? 0.9 : 0.35}) rotate(${tilt}deg)`, filter: `brightness(2.2) drop-shadow(0 0 22px ${color})`, opacity: power ? 0.2 : 0.85 },
    ],
    { duration: ms(power ? 280 : 230), easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)', fill: 'forwards' },
  );
  await fly.finished.catch(() => undefined);
  ghost.remove();
  burst(to.x, to.y, color, power ? 22 : 14, power ? 120 : 80);
  ring(to.x, to.y, color, power ? 200 : 110);
  if (power) glow('player', color);
}

/** Les cartes qui arrivent en main : elles partent de la pioche, l'une après l'autre. */
export function dealCards(els: HTMLElement[]): void {
  els.slice(0, reduceMotion ? 1 : 6).forEach((_, i) => jouer('pioche', { dans: ms(i * 55) / 1000 }));
  if (reduceMotion || !stage || els.length === 0) return;
  const pile = stage.querySelector<HTMLElement>('.pile[data-pile="draw"]');
  if (!pile) return;
  const from = box(pile);
  els.forEach((el, i) => {
    const b = box(el);
    const k = 140 / Math.max(1, b.w);
    el.animate(
      [
        { transform: `translate(${(from.x - b.x) * k}px, ${(from.y - b.y) * k}px) scale(0.25) rotate(-12deg)`, opacity: 0 },
        { opacity: 1, offset: 0.25 },
        { transform: 'translate(0, 0) scale(1) rotate(0deg)', opacity: 1 },
      ],
      { duration: ms(260), delay: ms(i * 55), easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)', fill: 'backwards' },
    );
  });
}

/** Fin du tour : les cartes de la main filent vers la défausse. Renvoie quand elles y sont. */
export async function discardCards(els: HTMLElement[]): Promise<void> {
  if (!stage || els.length === 0) return;
  if (reduceMotion) {
    els.forEach((el) => (el.style.visibility = 'hidden'));
    return;
  }
  const pile = stage.querySelector<HTMLElement>('.pile[data-pile="discard"]');
  if (!pile) return;
  const to = box(pile);
  const flights = els.map((el, i) => {
    const { ghost, x, y, scale } = cardGhost(el);
    const anim = ghost.animate(
      [
        { transform: `translate(0, 0) scale(${scale}) rotate(0deg)`, opacity: 1 },
        { transform: `translate(${to.x - x}px, ${to.y - y}px) scale(0.2) rotate(14deg)`, opacity: 0.3 },
      ],
      { duration: ms(240), delay: ms(i * 40), easing: 'ease-in', fill: 'forwards' },
    );
    return anim.finished.catch(() => undefined).then(() => ghost.remove());
  });
  await Promise.all(flights);
  pile.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.2)', offset: 0.4 }, { transform: 'scale(1)' }], { duration: ms(200) });
}

/** Joue une liste d'événements, dans l'ordre. `bruit` : le son de la carte ou du sort joué quand il touche. */
export async function playFx(events: FxEvent[], bruit: Son = 'coup'): Promise<void> {
  let i = 0;
  let suite = false; // la carte a déjà touché une fois
  while (i < events.length) {
    const ev = events[i];

    // Plusieurs coups du joueur d'affilée sur des cibles différentes : attaque de zone.
    if (ev.kind === 'hit' && ev.from === 'player') {
      const group: FxEvent[] = [];
      let j = i;
      while (j < events.length) {
        const e = events[j];
        if ((e.kind === 'hit' && e.from === 'player') || e.kind === 'death') group.push(e);
        else break;
        j++;
      }
      const hits = group.filter((e): e is Extract<FxEvent, { kind: 'hit' }> => e.kind === 'hit');
      const targets = new Set(hits.map((h) => h.to));
      if (targets.size > 1) {
        const hero = node('player');
        hero?.animate(
          [{ transform: 'translateX(0) scale(1)' }, { transform: 'translateX(40px) scale(1.08)', offset: 0.5 }, { transform: 'translateX(0) scale(1)' }],
          { duration: ms(420), easing: 'ease-in-out' },
        );
        await wait(200);
        jouerTous(sonsCoups(hits, bruit, suite));
        await hitStop('player', hits);
        hits.forEach((h) => impact(h));
        await wait(260);
      } else {
        for (const h of hits) {
          await lunge('player', h.to);
          jouerTous(sonsCoups([h], bruit, suite));
          suite = true;
          await hitStop('player', [h]);
          impact(h);
          await wait(140);
        }
      }
      suite = true;
      jouerTous(group.filter((e) => e.kind === 'death').slice(0, 1).map(sonEvenement));
      group.filter((e) => e.kind === 'death').forEach((d) => fade((d as { who: number }).who));
      if (group.some((e) => e.kind === 'death')) await wait(250);
      i = j;
      continue;
    }

    if (ev.kind !== 'hit' && ev.kind !== 'heal') jouerTous([sonEvenement(ev)]);
    switch (ev.kind) {
      case 'hit':
        if (ev.ranged) await projectile(ev.from, ev.to, '#ff8a2a', 26);
        else await lunge(ev.from, ev.to);
        jouerTous(sonsCoups([ev], 'coup'));
        await hitStop(ev.from, [ev]);
        impact(ev);
        await wait(220);
        break;
      case 'tick':
        if (!ev.amount && !ev.blocked && !ev.aegis) break; // rien n'a passé (Carapace de glace…)
        shake(ev.who);
        if (ev.blocked) shiftBlock(ev.who, -ev.blocked);
        if (ev.aegis && ev.who === 'player') shiftAegis(-ev.aegis);
        shiftHp(ev.who, -ev.amount);
        floatText(ev.who, ev.amount ? `-${ev.amount} ${ev.label}` : `${ev.label} ${ev.aegis ? 'absorbé' : 'bloqué'}`, ev.amount ? (ev.label === 'Saignement' ? '#ff5a6a' : '#ffa04a') : '#8fb8e8', 0, 20);
        await wait(320);
        break;
      case 'block':
        glow(ev.who, '#8fb8e8');
        shiftBlock(ev.who, ev.amount);
        floatText(ev.who, `+${ev.amount} blocage`, '#8fb8e8', 0, 18);
        await wait(ev.who === 'player' ? 120 : 280);
        break;
      case 'buff':
        glow(ev.who, '#e6c36a');
        floatText(ev.who, ev.label, '#f5dfa0', 0, 18);
        await wait(260);
        break;
      case 'heal':
        await projectile(ev.from, ev.to, '#7be07b', 18);
        jouerTous([sonEvenement(ev)]);
        glow(ev.to, '#7be07b');
        shiftHp(ev.to, ev.amount);
        floatText(ev.to, `+${ev.amount}`, '#8fe08a');
        await wait(260);
        break;
      case 'interrupt':
        shake(ev.who);
        floatText(ev.who, 'Interrompu !', '#f5dfa0', 0, 22);
        await wait(320);
        break;
      case 'death':
        fade(ev.who);
        await wait(300);
        break;
      case 'banner':
        await banner(ev.text);
        break;
    }
    i++;
  }
}
