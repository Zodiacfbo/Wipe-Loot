"""Le décor de combat du chapitre I (Profondeurs Ardentes), en plans pour la profondeur.
Tout est dessiné en basse résolution (336 x 97 pour un plan, 8 pixels de marge de chaque côté
pour que le plan puisse glisser) ; le jeu l'agrandit x4 sans lissage (style.css, .decor).
Écrit dans public/assets/ :
- decor1_fond.png, decor1_loin.png, decor1_plafond.png : les plans fixes ;
- decor1_milieu.png, decor1_sol.png : 4 images côte à côte (la lave coule, les fissures palpitent) ;
- decor1_crue_a.png, decor1_crue_b.png : la coulée qui grossit de temps en temps (4 images) ;
- decor1_bulle.png : une bulle de lave qui gonfle et éclate (6 images de 7 x 5) ;
- decor1_colosse.png : le colosse qui marche au loin (4 images de 48 x 64) ;
- decor1_chauve.png : une chauve-souris (2 images de 9 x 4).
Lancer depuis tools/pixel/ : python3 decor_profondeurs.py"""
import math
import os
import random
from PIL import Image
from sprites import Sprite, hexrgb

DEST = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'assets'))
M = 8                      # marge de chaque côté (le plan peut glisser)
W, H = 320 + 2 * M, 97
SOL = 74
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
def hx(c): return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
def mix(a, b, t): t = max(0, min(1, t)); return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
def bay(x, y, t): return t * 16 > BAYER[y % 4][x % 4] + 0.5

class Plan:
    def __init__(s, w=W, h=H): s.w, s.h = w, h; s.p = [[None] * w for _ in range(h)]
    def put(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h: s.p[y][x] = c
    def get(s, x, y): return s.p[y][x] if 0 <= x < s.w and 0 <= y < s.h else None
    def image(s):
        im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0))
        im.putdata([(c + (255,)) if c else (0, 0, 0, 0) for row in s.p for c in row])
        return im

def crete(rng, y0, amp, lisse):
    """Profil de roche : bruit lissé, avec des pics."""
    pts = [rng.uniform(-amp, amp) for _ in range(W // lisse + 3)]
    out = []
    for x in range(W):
        i, t = divmod(x, lisse); t /= lisse
        t = t * t * (3 - 2 * t)
        out.append(round(y0 + pts[i] * (1 - t) + pts[i + 1] * t))
    return out

# Les deux coulées : (x du milieu, demi-largeur) ; le bassin à leur pied (de x0 à x1).
COULEES = [(112, 2.4, 96, 130), (226, 1.8, 212, 240)]

BRUME = hx('#4a1c0c')   # la brume chaude de la lave, qui baigne le lointain

def ciel(rng):
    p = Plan()
    for y in range(H):
        for x in range(W):
            t = (y / SOL) ** 2.2
            p.put(x, y, mix(hx('#0b0706'), BRUME, t * 0.85))
    return p

def paroi(rng, y0, amp, lisse, roche, brume, lum, stal=0):
    """Une paroi : roche texturée, éclairée par en dessous (la lave), voilée par la brume selon la distance."""
    p = Plan()
    c = crete(rng, y0, amp, lisse)
    base = mix(hx(roche), BRUME, brume)
    for x in range(W):
        for y in range(c[x], SOL + 1):
            prof = (y - c[x]) / max(1, SOL - c[x])
            col = base
            if bay(x, y, prof * lum): col = mix(base, hx('#6a2a10'), 0.25)   # lueur du bas
            if rng.random() < 0.08: col = mix(col, (0, 0, 0), 0.25)        # grain
            p.put(x, y, col)
        # arête : un liseré plus clair, et une ombre juste dessous
        p.put(x, c[x], mix(base, hx('#8a4a22'), 0.35))
        if c[x] + 1 <= SOL: p.put(x, c[x] + 1, mix(base, (0, 0, 0), 0.15))
    # fissures verticales
    for _ in range(W // 18):
        x = rng.randrange(W); y = c[x] + rng.randint(2, 6)
        for _ in range(rng.randint(4, 12)):
            if p.get(x, y): p.put(x, y, mix(base, (0, 0, 0), 0.35))
            y += 1; x += rng.choice((-1, 0, 0, 1))
    # stalactites venant de ce plan (du plafond)
    for _ in range(stal):
        x = rng.randrange(W); L = rng.randint(6, 22); w = rng.randint(2, 5)
        for y in range(L):
            ww = round(w * (1 - y / L) ** 0.8)
            for dx in range(-ww, ww + 1):
                col = mix(base, (0, 0, 0), 0.3) if dx < ww else mix(base, hx('#6a3018'), 0.25)
                p.put(x + dx, y, col)
    return p, c

def coulee(p, x0, y0, y1, w, f, glow_plan):
    """Une cascade de lave : plus large en bas, cœur clair, qui coule (f = image)."""
    for y in range(y0, y1):
        t = (y - y0) / max(1, y1 - y0)
        ww = w * (0.6 + 0.6 * t)
        off = round(math.sin((y + f * 3) * 0.7) * 0.6)
        for x in range(int(x0 - ww), int(x0 + ww) + 1):
            d = abs(x - x0) / max(ww, 0.1)
            v = (y * 2 - f * 5 + x * 3) % 9
            if d > 0.8: col = '#9a3812'
            elif v == 0 and d < 0.5: col = '#ffe08a'
            elif d < 0.35: col = '#f8b040'
            else: col = '#e06a1c'
            p.put(x + off, y, hx(col))
    lueur(glow_plan, x0, (y0 + y1) / 2, w * 5, (y1 - y0) * 0.7, 0.55)

def lueur(p, cx, cy, rx, ry, force, coul='#8a3a12'):
    for y in range(max(0, int(cy - ry)), min(H, int(cy + ry) + 1)):
        for x in range(max(0, int(cx - rx)), min(W, int(cx + rx) + 1)):
            d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
            q = p.get(x, y)
            if d < 1 and q and bay(x, y, (1 - d) * force): p.put(x, y, mix(q, hx(coul), 0.35))

def bassin(p, x0, x1, y, f):
    for yy in range(y, y + 3):
        a = (yy - y) * 2
        for x in range(x0 + a, x1 - a):
            v = (x + f * 2 + yy * 5) % 13
            p.put(x, yy, hx('#ffe08a' if v == 0 else ('#f0902a' if yy == y else '#c8561a')))
    lueur(p, (x0 + x1) / 2, y, (x1 - x0) * 0.9, 9, 0.6)

def sol(rng, f=0):
    p = Plan()
    for y in range(SOL, H):
        prof = (y - SOL) / (H - SOL)
        for x in range(W):
            col = mix(hx('#2c1e16'), hx('#170f0b'), prof ** 0.7)
            if rng.random() < 0.1: col = mix(col, (0, 0, 0), 0.25)
            p.put(x, y, col)
    for x in range(W): p.put(x, SOL, hx('#5a3a24')); p.put(x, SOL + 1, hx('#3a281c'))
    # dalles en perspective : des lignes de plus en plus espacées vers l'avant
    for y in (SOL + 4, SOL + 9, SOL + 16):
        for x in range(W):
            if (x * 7 + y) % 23 > 3: p.put(x, y, mix(p.get(x, y), (0, 0, 0), 0.3))
    # fissures de lave qui palpitent
    for k in range(6):
        x, y = rng.randrange(12, W - 12), rng.randint(SOL + 3, SOL + 6)
        for i in range(rng.randint(10, 22)):
            br = (i + f * 2 + k) % 6 == 0
            p.put(x, y, hx('#ffb04a' if br else '#c4501a'))
            q = p.get(x, y - 1)
            if q: p.put(x, y - 1, mix(q, hx('#7a2c10'), 0.5))
            x += rng.choice((1, 1, 2)); y = max(SOL + 3, min(SOL + 7, y + rng.choice((-1, 0, 0, 1))))
    for _ in range(40):
        x, y = rng.randrange(W), rng.randint(SOL + 2, H - 2)
        p.put(x, y, hx('#3e2a1e')); p.put(x + 1, y, hx('#2a1c14')); p.put(x, y + 1, hx('#120c08'))
    return p

def colonne(p, x0, y_top, w, roche):
    base = hx(roche)
    for y in range(y_top, SOL + 1):
        for x in range(x0, x0 + w):
            k = x - x0
            col = mix(base, hx('#7a3a18'), 0.3) if k == 0 else (mix(base, (0, 0, 0), 0.35) if k >= w - 2 else base)
            if (y - y_top) % 9 == 0: col = mix(col, (0, 0, 0), 0.3)
            p.put(x, y, col)
    for x in range(x0 - 1, x0 + w + 1): p.put(x, y_top, mix(base, hx('#8a5a32'), 0.3))

def chaine(p, x, L, coul='#3a322c'):
    for y in range(L):
        p.put(x + (1 if (y // 2) % 2 else 0), y, hx(coul) if y % 2 else mix(hx(coul), (0, 0, 0), 0.4))
    p.put(x, L, hx('#5a4a3c')); p.put(x + 1, L, hx('#5a4a3c')); p.put(x, L + 1, hx('#2a221c'))

def construire(f=0, detail=True):
    rng = random.Random(11)
    fond = ciel(rng)
    loin, c1 = paroi(rng, 38, 7, 14, '#2a1a14', 0.55, 0.3)
    milieu, c2 = paroi(rng, 52, 6, 9, '#1c130e', 0.22, 0.4, stal=14 if detail else 8)
    plafond = Plan()
    rp = random.Random(5)
    for _ in range(22 if detail else 12):   # stalactites proches, très sombres
        x = rp.randrange(W); L = rp.randint(5, 16); w = rp.randint(2, 4)
        for y in range(L):
            ww = round(w * (1 - y / L))
            for dx in range(-ww, ww + 1): plafond.put(x + dx, y, hx('#100a07') if dx > -ww else hx('#2a1810'))
    for x in range(W):
        for y in range(0, 3): plafond.put(x, y, hx('#0a0605'))
    if detail:
        for k, (x0, w, b0, b1) in enumerate(COULEES):
            coulee(milieu, x0, c2[x0] + 1, SOL - 2, w, f + k, milieu)
            bassin(milieu, b0, b1, SOL - 2, f + 2 * k)
        for x0, yt, w in [(12, 28, 10), (26, 44, 6), (318, 24, 12), (304, 46, 7), (150, 56, 4), (190, 58, 5)]:
            colonne(milieu, x0, yt, w, '#241810')
        for x, L in [(70, 26), (78, 15), (262, 30), (272, 18)]: chaine(plafond, x, L)
    return dict(fond=fond, loin=loin, milieu=milieu, plafond=plafond, sol=sol(random.Random(3), f))


ROCHE, ROCHE2, ROCHE3 = '#4a332a', '#3a2820', '#5a4034'
LAVE, LAVE2, OEIL = '#ff8a2a', '#ffc24b', '#ffe27a'
# marche : balancement du corps, pas des jambes, bras opposés
BOB = [0, 1, 0, 1]
PAS = [(-4, 3), (0, 0), (4, -3), (0, 0)]    # (jambe gauche, jambe droite) en avance x
BRAS = [(3, -3), (0, 0), (-3, 3), (0, 0)]

def colosse(f):
    s = Sprite(48, 64)
    jg, jd = PAS[f]
    bg, bd = BRAS[f]
    b = BOB[f]
    # jambes (le bas est caché derrière la paroi, mais on les dessine)
    s.poly([(15 + jg, 44), (22 + jg, 44), (21 + jg, 64), (13 + jg, 64)], ROCHE2)
    s.poly([(26 + jd, 44), (33 + jd, 44), (35 + jd, 64), (27 + jd, 64)], ROCHE2)
    with s.bouge(0, b):
        # bras arrière (droit), derrière le corps
        s.poly([(34, 20), (40, 22), (42 + bd, 44), (36 + bd, 46)], ROCHE2)
        s.ellipse(34 + bd, 42, 44 + bd, 52, ROCHE2)
        # tronc : massif, voûté, plus large en haut
        s.poly([(10, 18), (38, 16), (36, 46), (14, 48)], ROCHE)
        s.poly([(14, 22), (23, 21), (22, 33), (15, 32)], ROCHE3)   # plaques du torse
        s.poly([(25, 21), (34, 20), (33, 31), (25, 33)], ROCHE3)
        s.poly([(16, 36), (32, 35), (31, 44), (17, 45)], ROCHE2)
        # tête, enfoncée entre les épaules, cornes de basalte
        s.poly([(18, 9), (30, 8), (31, 18), (17, 19)], ROCHE)
        s.poly([(18, 10), (14, 2), (20, 8)], ROCHE3)
        s.poly([(29, 8), (34, 1), (31, 10)], ROCHE3)
        s.rect(19, 13, 29, 14, ROCHE2)                             # arcade sourcilière
        # épaules en blocs de roche, avec des pics
        s.ellipse(3, 12, 19, 26, ROCHE3)
        s.ellipse(30, 11, 46, 25, ROCHE3)
        s.poly([(5, 14), (6, 6), (10, 12)], ROCHE)
        s.poly([(10, 12), (12, 4), (15, 12)], ROCHE)
        s.poly([(33, 12), (37, 3), (39, 11)], ROCHE)
        s.poly([(39, 12), (43, 6), (44, 14)], ROCHE)
        # bras avant (gauche), qui se balance
        s.poly([(4, 20), (11, 21), (9 + bg, 44), (2 + bg, 43)], ROCHE)
        s.ellipse(0 + bg, 40, 12 + bg, 52, ROCHE3)                 # poing
        # lave : yeux, cœur, veines, coulures
        s.dots([(21, 15), (22, 15), (26, 15), (27, 15)], OEIL, glow=True)
        s.ellipse(21, 24, 27, 30, LAVE, glow=True)
        s.ellipse(23 - f % 2, 26 - f % 2, 25 + f % 2, 28 + f % 2, LAVE2, glow=True)  # le cœur bat
        s.line([(24, 30), (23, 36), (25, 42)], LAVE, glow=True)
        s.line([(21, 26), (15, 31)], LAVE, glow=True)
        s.line([(27, 26), (33, 30), (35, 36)], LAVE, glow=True)
        s.line([(8, 16), (11, 19)], LAVE, glow=True)
        s.line([(39, 15), (36, 19)], LAVE, glow=True)
        s.line([(6 + bg, 30), (7 + bg, 37)], LAVE, glow=True)
        s.dots([(6 + bg, 53 - (f % 2) * 2)], LAVE2, glow=True)       # goutte qui tombe du poing
        # fumée sur les épaules
        s.dots([[(7, 3), (40, 1)], [(8, 1), (41, 3)], [(6, 2), (39, 0)], [(9, 0), (42, 2)]][f], '#5a3a30', glow=True)
    return s.render()

def voile(img, t=0.38):
    """Au loin : la brume chaude passe sur la roche, la lave garde sa lumière."""
    px = img.load(); br = hexrgb('#3a1a10')
    for y in range(img.height):
        for x in range(img.width):
            r, g, b_, a = px[x, y]
            if not a: continue
            if r > 200 and g > 100: continue         # lave et yeux
            px[x, y] = (round(r + (br[0] - r) * t), round(g + (br[1] - g) * t), round(b_ + (br[2] - b_) * t), 255)
    return img


def chauve(f):
    im = Image.new('RGBA', (9, 4), (0, 0, 0, 0)); p = im.load(); c = hx('#0a0606') + (255,)
    pts = [(4, 1), (4, 2), (3, 1), (5, 1)] + ([(2, 0), (1, 0), (6, 0), (7, 0), (0, 1), (8, 1)] if f == 0 else [(2, 2), (1, 3), (6, 2), (7, 3)])
    for x, y in pts: p[x, y] = c
    p[4, 1] = hx('#8a2a10') + (255,)
    return im




def crue(f, k):
    """La coulée k qui grossit : plus large, plus claire, et son bassin qui déborde."""
    rng = random.Random(11)
    ciel(rng)
    paroi(rng, 38, 7, 14, '#2a1a14', 0.55, 0.3)
    _, c2 = paroi(rng, 52, 6, 9, '#1c130e', 0.22, 0.4, stal=14)
    p = Plan()
    x0, w, b0, b1 = COULEES[k]
    for y in range(c2[x0] - 1, SOL):
        t = (y - c2[x0]) / max(1, SOL - c2[x0])
        ww = w * (0.9 + 1.4 * t)
        for x in range(int(x0 - ww), int(x0 + ww) + 1):
            d = abs(x - x0) / max(ww, 0.1)
            v = (y * 2 - f * 5 + x * 3) % 7
            col = '#ffe08a' if (v == 0 or d < 0.3) else ('#ffb040' if d < 0.7 else '#f07020')
            p.put(x, y, hx(col))
    for yy in range(SOL - 3, SOL):
        for x in range(b0 - 6, b1 + 6):
            v = (x + f * 2 + yy * 5) % 9
            p.put(x, yy, hx('#ffe08a' if v == 0 else '#ffa030'))
    return p


def bulle(f):
    """Une bulle de lave : elle gonfle, éclate, puis rien (la pause avant la suivante)."""
    im = Image.new('RGBA', (7, 5), (0, 0, 0, 0))
    px = im.load()
    clair, fonce, eclat = hexrgb('#ffe08a') + (255,), hexrgb('#f0902a') + (255,), hexrgb('#ffc24b') + (255,)
    if f == 0:
        px[3, 4] = clair
    elif f == 1:
        for x in (2, 3, 4): px[x, 4] = fonce
        px[3, 3] = clair
    elif f == 2:
        for x in range(1, 6): px[x, 4] = fonce
        for x in range(2, 5): px[x, 3] = fonce
        px[3, 2] = clair
        px[2, 3] = clair
    elif f == 3:
        for x, y in [(0, 3), (6, 3), (1, 1), (5, 1), (3, 0), (2, 4), (4, 4)]: px[x, y] = eclat
    return im


def planche(images):
    w, h = images[0].size
    sh = Image.new('RGBA', (w * len(images), h), (0, 0, 0, 0))
    for k, im in enumerate(images):
        sh.paste(im, (w * k, 0))
    return sh


def sauve(img, nom):
    img.save(os.path.join(DEST, nom))
    print('  ', nom, img.size)


if __name__ == '__main__':
    images = [construire(f, True) for f in range(4)]
    for nom in ('fond', 'loin', 'plafond'):
        sauve(images[0][nom].image(), f'decor1_{nom}.png')
    for nom in ('milieu', 'sol'):
        sauve(planche([im[nom].image() for im in images]), f'decor1_{nom}.png')
    for k, nom in enumerate(('a', 'b')):
        sauve(planche([crue(f, k).image() for f in range(4)]), f'decor1_crue_{nom}.png')
    sauve(planche([bulle(f) for f in range(6)]), 'decor1_bulle.png')
    sauve(planche([voile(colosse(f)) for f in range(4)]), 'decor1_colosse.png')
    sauve(planche([chauve(f) for f in range(2)]), 'decor1_chauve.png')
