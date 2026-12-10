"""Les décors de combat des chapitres et des seigneurs (sauf le chapitre I, dans decor_profondeurs.py).
Chaque décor est fait de plans dessinés en basse résolution (320 x 97, élargis à 336 avec 8 pixels de
marge de chaque côté pour que le plan puisse glisser) ; le jeu les agrandit x4 sans lissage et les fait
bouger en CSS (src/decor.ts : profondeur, lueurs, particules, éléments vivants).
Écrit dans public/assets/ : decor_<décor>_<plan>.png, decor_vulkhar_lave.png (4 images),
et les sprites decor_dragon.png, decor_vautour.png, decor_spectre.png (2 images).
Lancer depuis tools/pixel/ : python3 decors.py"""
import math
import os
import random
from PIL import Image, ImageDraw

W, H, S, SOL = 320, 97, 4, 74
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
DEST = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'assets'))

def hx(c):
    if isinstance(c, tuple): return c[:3]
    return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
def mix(a, b, t):
    a, b = hx(a), hx(b); t = max(0, min(1, t))
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
def bay(x, y, t): return t * 16 > BAYER[y % 4][x % 4] + 0.5
def dk(c, t=0.3): return mix(c, (0, 0, 0), t)
def lt(c, t=0.3): return mix(c, (255, 255, 255), t)

class Calque:
    def __init__(s):
        s.im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); s.px = s.im.load(); s.d = ImageDraw.Draw(s.im)
    def put(s, x, y, c):
        x, y = int(x), int(y)
        if 0 <= x < W and 0 <= y < H: s.px[x, y] = hx(c) + (255,)
    def get(s, x, y):
        if 0 <= x < W and 0 <= y < H:
            p = s.px[x, y]; return p[:3] if p[3] else None
    def poly(s, pts, c): s.d.polygon([(round(x), round(y)) for x, y in pts], fill=hx(c) + (255,))
    def rect(s, x0, y0, x1, y1, c): s.d.rectangle([round(x0), round(y0), round(x1), round(y1)], fill=hx(c) + (255,))
    def ell(s, x0, y0, x1, y1, c): s.d.ellipse([round(x0), round(y0), round(x1), round(y1)], fill=hx(c) + (255,))
    def line(s, pts, c, w=1): s.d.line([(round(x), round(y)) for x, y in pts], fill=hx(c) + (255,), width=w)
    def ciel(s, haut, bas, y1=SOL, g=1.6):
        for y in range(0, y1 + 1):
            t = (y / max(1, y1)) ** g
            for x in range(W):
                c = mix(haut, bas, t)
                # trame entre deux tons voisins pour adoucir
                s.put(x, y, c)
    def lueur(s, cx, cy, rx, ry, c, force=0.6, t=0.4):
        for y in range(max(0, int(cy - ry)), min(H, int(cy + ry) + 1)):
            for x in range(max(0, int(cx - rx)), min(W, int(cx + rx) + 1)):
                d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
                q = s.get(x, y)
                if d < 1 and q and bay(x, y, (1 - d) * force): s.put(x, y, mix(q, c, t))
    def grain(s, rng, p=0.08, t=0.2):
        for y in range(H):
            for x in range(W):
                q = s.get(x, y)
                if q and rng.random() < p: s.put(x, y, dk(q, t))

def crete(rng, y0, amp, lisse, w=W):
    pts = [rng.uniform(-amp, amp) for _ in range(w // lisse + 3)]
    out = []
    for x in range(w):
        i, t = divmod(x, lisse); t /= lisse; t = t * t * (3 - 2 * t)
        out.append(round(y0 + pts[i] * (1 - t) + pts[i + 1] * t))
    return out

def silhouette(cal, rng, y0, amp, lisse, coul, arete=None, bas=SOL, lum=None, lum_force=0.3):
    c = crete(rng, y0, amp, lisse)
    for x in range(W):
        for y in range(c[x], bas + 1):
            col = hx(coul)
            if lum and bay(x, y, (y - c[x]) / max(1, bas - c[x]) * lum_force): col = mix(col, lum, 0.3)
            cal.put(x, y, col)
        if arete: cal.put(x, c[x], arete)
    return c

def etoiles(cal, rng, n, ymax, coul='#d8d0e8'):
    for _ in range(n):
        x, y = rng.randrange(W), rng.randrange(ymax)
        cal.put(x, y, mix(cal.get(x, y) or (0, 0, 0), coul, rng.uniform(0.3, 0.9)))

def sol_dalles(cal, base, joint, arete, rng, vx=160, pas=26, eclat=None):
    """Un sol de dalles en perspective (pseudo-3D) : lignes qui fuient vers le fond."""
    for y in range(SOL, H):
        t = (y - SOL) / (H - SOL)
        for x in range(W): cal.put(x, y, mix(base, dk(base, 0.45), t ** 0.8))
    for yy in (SOL + 3, SOL + 7, SOL + 13, SOL + 21):
        if yy < H:
            for x in range(W): cal.put(x, yy, mix(cal.get(x, yy), joint, 0.6))
    for xb in range(-W, 2 * W, pas):
        for y in range(SOL + 1, H):
            t = (y - SOL) / (H - SOL)
            x = vx + (xb - vx) * (0.35 + 0.65 * t)
            cal.put(x, y, mix(cal.get(int(x), y) or hx(base), joint, 0.6))
    for x in range(W): cal.put(x, SOL, arete); cal.put(x, SOL + 1, mix(arete, base, 0.5))
    cal.grain(rng, 0.06, 0.15)
    if eclat:
        for _ in range(30):
            x, y = rng.randrange(W), rng.randint(SOL + 2, H - 1); cal.put(x, y, eclat)

def colonne(cal, x0, y0, w, coul, bas=SOL, chap=True, lumiere=None, fut=True):
    c = hx(coul)
    for y in range(y0, bas + 1):
        for x in range(x0, x0 + w):
            k = x - x0
            col = lt(c, 0.12) if k == 0 else (dk(c, 0.35) if k >= w - 2 else c)
            if fut and w > 5 and k % 3 == 1 and 0 < k < w - 2: col = dk(col, 0.12)
            cal.put(x, y, col)
    if chap:
        cal.rect(x0 - 2, y0, x0 + w + 1, y0 + 2, lt(c, 0.08)); cal.rect(x0 - 1, y0 + 3, x0 + w, y0 + 3, dk(c, 0.3))
        cal.rect(x0 - 2, bas - 2, x0 + w + 1, bas, dk(c, 0.1))
    if lumiere:
        for y in range(y0, bas): cal.put(x0, y, mix(cal.get(x0, y), lumiere, 0.35))

def stalactites(cal, rng, n, coul, lmax=16, y0=0):
    for _ in range(n):
        x = rng.randrange(W); L = rng.randint(4, lmax); w = rng.randint(2, 4)
        for y in range(L):
            ww = round(w * (1 - y / L))
            for dx in range(-ww, ww + 1): cal.put(x + dx, y0 + y, dk(coul, 0.25) if dx > -ww else lt(coul, 0.1))

def chaine(cal, x, L, coul='#3a322c', y0=0):
    for y in range(y0, y0 + L):
        cal.put(x + (1 if (y // 2) % 2 else 0), y, coul if y % 2 else dk(coul, 0.4))

def gouttes_lave(cal, x0, y0, y1, w, coul=('#9a3812', '#e06a1c', '#f8b040', '#ffe08a'), f=0):
    for y in range(y0, y1):
        t = (y - y0) / max(1, y1 - y0); ww = w * (0.6 + 0.6 * t)
        for x in range(int(x0 - ww), int(x0 + ww) + 1):
            d = abs(x - x0) / max(ww, 0.1); v = (y * 2 - f * 5 + x * 3) % 9
            cal.put(x, y, coul[3] if (v == 0 and d < 0.5) else (coul[2] if d < 0.35 else (coul[1] if d < 0.8 else coul[0])))

# ---------------------------------------------------------------- Vulkhar : la forge engloutie
def vulkhar():
    r = random.Random(1)
    fond = Calque(); fond.ciel('#0a0504', '#6a200a', g=2.0)
    loin = Calque(); silhouette(loin, r, 40, 6, 13, '#3a1810', arete='#8a3a18', lum='#8a3010', lum_force=0.4)
    mil = Calque()
    # la grande porte de forge naine, au fond, entre le héros et les ennemis
    mil.rect(96, 14, 168, SOL, '#2a1610')
    mil.poly([(96, 14), (132, 2), (168, 14)], '#2a1610')
    mil.rect(104, 24, 160, SOL, '#120806')                       # l'ouverture
    mil.poly([(104, 24), (132, 12), (160, 24)], '#120806')
    for x in range(106, 159):                                    # le brasier dans la porte
        for y in range(26, SOL):
            if bay(x, y, (y - 26) / (SOL - 26) * 0.9): mil.put(x, y, mix('#4a1408', '#e05a18', (y - 26) / (SOL - 26)))
    for k, (x, y) in enumerate([(100, 30), (100, 42), (100, 54), (164, 30), (164, 42), (164, 54), (124, 8), (132, 6), (140, 8)]):
        mil.rect(x - 1, y - 1, x + 1, y + 1, '#ffb040')        # runes de feu
        mil.put(x, y, '#ffe08a')
    mil.lueur(132, 50, 70, 40, '#c04010', 0.5)
    for x0, y0, w in [(6, 20, 11), (22, 36, 7), (296, 18, 13), (282, 40, 7)]:
        colonne(mil, x0, y0, w, '#2c1a12', lumiere='#c05018')
    mil.lueur(160, SOL - 2, 200, 14, '#a04010', 0.6)
    sol = Calque(); sol_dalles(sol, '#2c1a12', '#1a0e08', '#6a3418', r, eclat='#3e2a1e')
    for k in range(10):
        x, y = r.randrange(10, W - 10), r.randint(SOL + 3, SOL + 8)
        for i in range(r.randint(10, 24)):
            sol.put(x, y, '#ffb04a' if i % 5 == 0 else '#d0541a'); x += r.choice((1, 1, 2)); y = max(SOL + 2, min(SOL + 9, y + r.choice((-1, 0, 1))))
    haut = Calque(); stalactites(haut, r, 26, '#1e0e0a', 18)
    for x in (70, 78, 250, 258): chaine(haut, x, 30, '#3a2a22')
    haut.rect(66, 30, 82, 38, '#2a1a14'); haut.rect(68, 31, 80, 33, '#ff8a2a')   # un chaudron suspendu, plein de lave
    haut.rect(246, 30, 262, 38, '#2a1a14'); haut.rect(248, 31, 260, 33, '#ff8a2a')
    return [('fond', fond, 0), ('loin', loin, 1), ('mil', mil, 2), ('lave', None, 2), ('sol', sol, 0), ('haut', haut, 3)]

def vulkhar_lave(f):
    """Les deux coulées et le lac de lave de Vulkhar, image f de 4 (la lave coule)."""
    lave = Calque()
    gouttes_lave(lave, 60, 0, SOL - 2, 2.5, f=f); gouttes_lave(lave, 240, 0, SOL - 2, 3, f=f + 1)
    for y in range(SOL - 4, SOL):
        for x in range(W):
            v = (x * 3 - f * 4 + y * 7) % 13
            lave.put(x, y, '#ffe08a' if v == 0 else ('#f0902a' if y == SOL - 4 else '#c8561a'))
    return lave

# ---------------------------------------------------------------- Chapitre II : l'Aire de Vhaeryx
def citadelle(cal, r, base, fen, y_top=8):
    for x0, w, h in [(8, 18, 50), (30, 12, 34), (60, 22, 58), (200, 16, 40), (222, 26, 62), (256, 12, 30), (276, 20, 46), (300, 16, 36)]:
        y = SOL - h
        cal.rect(x0, y, x0 + w, SOL, base)
        cal.poly([(x0 - 2, y), (x0 + w / 2, y - 10), (x0 + w + 2, y)], dk(base, 0.2))
        for k in range(3):
            fx = x0 + 3 + r.randrange(max(1, w - 6)); fy = y + 6 + r.randrange(max(1, h - 14))
            cal.rect(fx, fy, fx + 1, fy + 2, fen)


def vhaeryx():
    r = random.Random(3)
    fond = Calque(); fond.ciel('#0a060e', '#1e1224', g=1.0)
    for y in range(0, SOL, 6):                                   # mur de briques
        for x in range(W): fond.put(x, y, '#160e1a')
        for x in range((y // 6 % 2) * 6, W, 12):
            for yy in range(y, y + 6): fond.put(x, yy, '#160e1a')
    fond.grain(r, 0.06, 0.2)
    mil = Calque()
    # tuyaux en haut
    for y in (6, 10):
        mil.rect(0, y, W, y + 2, '#3a2e30'); mil.rect(0, y, W, y, '#5a4a48')
    def tube(x0, w, couleur, foetus=True):
        mil.rect(x0 - 2, 12, x0 + w + 2, 16, '#4a3a3a'); mil.rect(x0 - 2, SOL - 6, x0 + w + 2, SOL, '#4a3a3a')
        for y in range(17, SOL - 6):
            for x in range(x0, x0 + w + 1):
                c = couleur if (x - x0) not in (0, w) else dk(couleur, 0.5)
                if (x - x0) == 2: c = lt(couleur, 0.4)
                mil.put(x, y, c)
        if foetus:
            mil.ell(x0 + w * 0.2, 30, x0 + w * 0.8, 48, dk(couleur, 0.65))
            mil.poly([(x0 + w * 0.3, 34), (x0 + w * 0.1, 26), (x0 + w * 0.45, 32)], dk(couleur, 0.65))
        for k in range(6): mil.put(x0 + 2 + r.randrange(w - 3), 18 + r.randrange(SOL - 26), lt(couleur, 0.6))
        mil.lueur(x0 + w / 2, 45, w * 2, 34, couleur, 0.5)
    tube(8, 18, '#3a8a3a'); tube(112, 22, '#4aa04a'); tube(296, 18, '#3a8a3a')
    # une table d'alchimie et des œufs chromatiques
    mil.rect(40, SOL - 12, 80, SOL - 10, '#4a3428'); mil.rect(42, SOL - 10, 44, SOL, '#3a2820'); mil.rect(76, SOL - 10, 78, SOL, '#3a2820')
    for x, c in [(48, '#c04a3a'), (56, '#3a6ac0'), (64, '#4ab04a'), (72, '#c0903a')]:
        mil.ell(x - 3, SOL - 20, x + 3, SOL - 12, c); mil.put(x - 1, SOL - 18, lt(c, 0.5))
    sol = Calque(); sol_dalles(sol, '#2a1c2a', '#160e16', '#4a3448', r, eclat='#3a2a38')
    for x0 in (60, 130, 250):                                   # flaques toxiques
        for x in range(x0, x0 + 18): sol.put(x, SOL + 5, '#4ab04a' if x % 3 else '#8ae06a')
    haut = Calque()
    for x in (90, 100, 210, 220): chaine(haut, x, 22, '#3a3440')
    haut.rect(86, 22, 104, 26, '#2a2028'); haut.rect(206, 22, 224, 26, '#2a2028')
    return [('fond', fond, 0), ('mil', mil, 1), ('sol', sol, 0), ('haut', haut, 3)]

# ---------------------------------------------------------------- Chapitre III : Irem
def irem():
    r = random.Random(4)
    fond = Calque(); fond.ciel('#120a14', '#b0582c', g=2.4)
    fond.ell(140, 46, 170, 76, '#e08a40'); fond.lueur(155, 60, 80, 30, '#e08a40', 0.5)
    loin = Calque(); silhouette(loin, r, 52, 4, 24, '#5a3020', arete='#8a5030'); silhouette(loin, r, 60, 3, 18, '#3e2418', arete='#6a4028')
    mil = Calque()
    for x0, y0, w, casse in [(4, 18, 12, False), (24, 34, 9, True), (196, 30, 9, True), (262, 22, 11, False), (282, 40, 9, True), (300, 14, 12, False)]:
        colonne(mil, x0, y0, w, '#4a3020', lumiere='#c07040')
        if casse: mil.poly([(x0 - 1, y0), (x0 + w / 2, y0 - 5), (x0 + w + 1, y0 + 2)], '#4a3020')
    # une tête de statue à moitié ensevelie
    mil.ell(104, 40, 136, 74, '#4a3020'); mil.rect(108, 46, 132, 50, '#3a2418')
    mil.rect(110, 54, 116, 56, '#1a0e08'); mil.rect(124, 54, 130, 56, '#1a0e08')
    mil.rect(118, 58, 120, 66, '#3a2418')
    mil.poly([(100, 74), (140, 74), (132, 64), (108, 64)], '#7a5030')    # le sable qui la recouvre
    sol = Calque()
    for y in range(SOL, H):
        t = (y - SOL) / (H - SOL)
        for x in range(W):
            c = mix('#6a4428', '#3a2414', t ** 0.8)
            if (x + int(4 * math.sin(y * 0.9 + x * 0.08))) % 11 == 0: c = lt(c, 0.12)   # rides du sable
            sol.put(x, y, c)
    for x in range(W): sol.put(x, SOL, '#8a5a34')
    sol.grain(r, 0.06, 0.12)
    return [('fond', fond, 0), ('loin', loin, 1), ('mil', mil, 2), ('sol', sol, 0)]


# ---------------------------------------------------------------- Nécropole I : les Ponts d'os
def nuages(cal, r, y0, y1, c1, c2, n=40):
    for _ in range(n):
        x, y = r.randrange(-20, W), r.randint(y0, y1); w = r.randint(16, 40); h = r.randint(4, 9)
        cal.ell(x, y, x + w, y + h, c1); cal.ell(x + 3, y, x + w - 3, y + h / 2, c2)

def ponts():
    r = random.Random(6)
    fond = Calque(); fond.ciel('#060a16', '#2a3e5a', g=1.4); etoiles(fond, r, 50, 40, '#b8d0e8')
    loin = Calque()
    # la nécropole qui flotte au loin
    loin.poly([(200, 30), (290, 30), (276, 44), (214, 44)], '#141c28')
    for x0, h in [(206, 22), (220, 32), (238, 40), (256, 28), (272, 18)]:
        loin.rect(x0, 30 - h, x0 + 8, 30, '#141c28'); loin.poly([(x0 - 1, 30 - h), (x0 + 4, 24 - h), (x0 + 9, 30 - h)], '#141c28')
        loin.put(x0 + 4, 34 - h, '#7affc0')
    loin.poly([(214, 44), (276, 44), (246, 58)], '#101622')
    loin.lueur(245, 30, 50, 20, '#3a8a7a', 0.3)
    mer = Calque(); nuages(mer, r, 50, 70, '#3a4e6a', '#5a7090', 50); nuages(mer, r, 60, 74, '#2a3a54', '#4a5e7c', 40)
    sol = Calque()
    for y in range(SOL, H):                                     # le pont de vertèbres
        for x in range(W): sol.put(x, y, mix('#5a5446', '#1e1c18', ((y - SOL) / (H - SOL)) ** 0.7))
    for x0 in range(-4, W, 14):
        sol.ell(x0, SOL + 1, x0 + 12, SOL + 8, '#8a8270'); sol.ell(x0 + 2, SOL + 2, x0 + 10, SOL + 5, '#a8a08a')
        sol.rect(x0 + 5, SOL + 8, x0 + 7, H, '#4a4438')
    for x in range(W): sol.put(x, SOL, '#b8b098')
    for x0 in range(10, W, 40):                                 # poteaux d'os et lanternes spectrales
        sol.rect(x0, SOL - 14, x0 + 2, SOL, '#b8b098'); sol.ell(x0 - 1, SOL - 17, x0 + 3, SOL - 13, '#d8d0b8')
        sol.ell(x0 - 2, SOL - 23, x0 + 4, SOL - 18, '#7affc0'); sol.lueur(x0 + 1, SOL - 20, 12, 10, '#3a9a7a', 0.5)
    for x in range(W): sol.put(x, SOL - 12 + round(2 * math.sin(x * 0.157)), '#6a6450')   # la corde
    return [('fond', fond, 0), ('loin', loin, 1), ('mer', mer, 2), ('sol', sol, 0)]

def sonneur():
    r = random.Random(7)
    fond = Calque(); fond.ciel('#081020', '#3a5070', g=1.0); nuages(fond, r, 40, 70, '#4a6080', '#6a80a0', 30)
    mur = Calque()
    for y in range(0, SOL + 1):
        for x in range(W): mur.put(x, y, '#1a1c24' if (x // 9 + y // 5) % 2 else '#1e2028')
    for x0 in (14, 106, 198):                                   # trois grandes arches ouvertes sur le ciel
        for y in range(18, SOL - 6):
            for x in range(x0, x0 + 64):
                inside = y > 34 or ((x - x0 - 32) / 32) ** 2 + ((y - 34) / 18) ** 2 < 1
                if inside: mur.px[x, y] = (0, 0, 0, 0)
    mur.grain(r, 0.05, 0.2)
    for x0 in (14, 106, 198):
        for x in range(x0, x0 + 64): mur.put(x, SOL - 6, '#3a3c48'); mur.put(x, SOL - 7, '#4a4c58')
    poutre = Calque()
    poutre.rect(0, 2, W, 7, '#3a2a1c'); poutre.rect(0, 2, W, 2, '#5a4430')
    # la grande cloche, dans son propre plan (elle se balance)
    cloche = Calque()
    chaine(cloche, 160, 6, '#3a3a3a', 7)
    cloche.poly([(146, 12), (174, 12), (182, 36), (190, 42), (130, 42), (138, 36)], '#4a5a44')
    cloche.poly([(146, 12), (150, 12), (140, 40), (134, 41)], '#6a7a5a')
    cloche.rect(130, 40, 190, 42, '#3a4836'); cloche.ell(156, 40, 164, 46, '#2a3424')
    fond.lueur(160, 30, 40, 20, '#6a9a6a', 0.3)
    for x in (60, 66, 254, 262): poutre.line([(x, 7), (x + (2 if x % 2 else -2), 60)], '#6a5a40')
    sol = Calque(); sol_dalles(sol, '#3a2c20', '#1e160e', '#5a4632', r, pas=14)
    return [('fond', fond, 1), ('mur', mur, 0), ('cloche', cloche, 0), ('poutre', poutre, 0), ('sol', sol, 0)]

# ---------------------------------------------------------------- Nécropole II : les Salles d'embaumement
def salles():
    r = random.Random(8)
    fond = Calque()
    for y in range(SOL + 1):
        for x in range(W): fond.put(x, y, '#141a18' if (x // 10 + y // 6) % 2 else '#181e1c')
    fond.grain(r, 0.06, 0.25)
    mil = Calque()
    for x0 in (4, 64, 196, 256):                                 # niches avec sarcophages debout
        mil.rect(x0, 16, x0 + 30, SOL, '#0c100e')
        mil.ell(x0, 6, x0 + 30, 26, '#0c100e')
        mil.poly([(x0 + 8, 24), (x0 + 22, 24), (x0 + 25, 34), (x0 + 22, SOL - 2), (x0 + 8, SOL - 2), (x0 + 5, 34)], '#4a4434')
        mil.poly([(x0 + 10, 26), (x0 + 20, 26), (x0 + 22, 34), (x0 + 15, 36), (x0 + 8, 34)], '#8a7a4a')
        mil.rect(x0 + 13, 29, x0 + 14, 30, '#3aff9a'); mil.rect(x0 + 17, 29, x0 + 18, 30, '#3aff9a')
    # cuve verte au fond, entre les combattants
    mil.rect(118, 36, 142, SOL, '#2a3a30'); mil.rect(120, 38, 140, SOL - 2, '#3a8a5a')
    for k in range(8): mil.put(121 + r.randrange(18), 39 + r.randrange(30), '#8affba')
    mil.lueur(130, 54, 40, 30, '#3a8a5a', 0.5)
    for x in (100, 160, 232, 300):                               # bougies
        mil.rect(x, SOL - 8, x + 1, SOL, '#d8d0b0'); mil.put(x, SOL - 9, '#ffd060'); mil.put(x, SOL - 10, '#ffa030')
        mil.lueur(x, SOL - 9, 8, 6, '#ffb040', 0.6)
    haut = Calque()
    for x0 in range(0, W, 23):                                   # bandelettes de lin qui pendent
        L = r.randint(8, 26)
        for y in range(L): haut.put(x0 + (y // 6) % 2, y, '#8a8470' if y % 4 else '#6a6450')
    sol = Calque(); sol_dalles(sol, '#262c28', '#141816', '#3e4640', r)
    return [('fond', fond, 0), ('mil', mil, 1), ('haut', haut, 3), ('sol', sol, 0)]


# ---------------------------------------------------------------- Nécropole III : la Cime de Sarvok
def aurore(cal, r):
    for k, (y0, c) in enumerate([(14, '#3aff9a'), (22, '#3ac0c0')]):
        for x in range(W):
            y = y0 + 6 * math.sin(x * 0.03 + k * 2) + 3 * math.sin(x * 0.11)
            for dy in range(10):
                if bay(x, int(y + dy), (1 - dy / 10) * 0.5): cal.put(x, y + dy, mix(cal.get(x, int(y + dy)) or (0, 0, 0), c, 0.35))

def cime():
    r = random.Random(10)
    fond = Calque(); fond.ciel('#040812', '#1a2a44', g=1.2); etoiles(fond, r, 60, 50, '#c8e0f0')
    ciel_aurore = Calque(); aurore(ciel_aurore, r)
    loin = Calque()
    for x0, h, w in [(-10, 40, 60), (40, 30, 50), (110, 46, 70), (190, 34, 60), (250, 50, 80)]:
        loin.poly([(x0, SOL), (x0 + w / 2, SOL - h), (x0 + w, SOL)], '#2a3a54'); loin.poly([(x0 + w / 2, SOL - h), (x0 + w / 2 + 6, SOL - h + 10), (x0 + w / 2 - 4, SOL - h + 8)], '#8aa0c0')
    mil = Calque()
    for x0, h in [(6, 46), (16, 30), (292, 52), (304, 34), (180, 22)]:   # aiguilles de glace
        mil.poly([(x0, SOL), (x0 + 4, SOL - h), (x0 + 9, SOL)], '#5a8ab0'); mil.line([(x0 + 3, SOL), (x0 + 4, SOL - h + 2)], '#a8d0f0')
    # une statue gelée (un champion d'autrefois)
    mil.rect(118, 44, 132, SOL, '#3a5a7a'); mil.ell(119, 34, 131, 46, '#3a5a7a'); mil.line([(132, 46), (140, 30)], '#8ab0d0', 2)
    mil.poly([(112, SOL), (116, 50), (136, 52), (140, SOL)], '#7aa8d0')
    sol = Calque(); sol_dalles(sol, '#4a5e74', '#2a384a', '#8aa0b8', r, eclat='#c8d8e8')
    return [('fond', fond, 0), ('aurore', ciel_aurore, 0), ('loin', loin, 1), ('mil', mil, 2), ('sol', sol, 0)]

def sarvok():
    r = random.Random(11)
    fond = Calque(); fond.ciel('#04060e', '#10203a', g=1.0)
    for x in range(0, W, 8):
        for y in range(SOL):
            if (x + y) % 16 == 0: fond.put(x, y, '#1a3050')
    mil = Calque()
    # le trône de glace, au fond
    mil.poly([(132, SOL), (132, 20), (140, 6), (146, 18), (152, 2), (158, 18), (164, 6), (172, 20), (172, SOL)], '#4a7aa8')
    mil.rect(138, 30, 166, SOL - 14, '#2a4a70'); mil.rect(128, SOL - 14, 176, SOL, '#5a8ab8')
    mil.line([(152, 4), (152, 28)], '#c8e8ff'); mil.lueur(152, 30, 40, 30, '#3ac0c0', 0.4)
    for x0, w in [(10, 14), (54, 10), (232, 10), (286, 14)]:     # piliers de glace
        colonne(mil, x0, 4, w, '#3a6a98', lumiere='#9ad0ff', fut=False)
    for x in (40, 268):                                          # braseros d'âmes
        mil.rect(x - 3, SOL - 10, x + 3, SOL, '#2a3a4a'); mil.ell(x - 5, SOL - 16, x + 5, SOL - 9, '#3aff9a'); mil.ell(x - 2, SOL - 19, x + 2, SOL - 13, '#a8ffd8')
        mil.lueur(x, SOL - 14, 22, 16, '#3a9a7a', 0.5)
    haut = Calque()
    for x0 in (96, 208):                                         # lustres de glace
        chaine(haut, x0, 10, '#6a8aa8'); haut.rect(x0 - 10, 10, x0 + 10, 12, '#7aaad0')
        for k in range(-9, 10, 3): haut.poly([(x0 + k - 1, 12), (x0 + k + 1, 12), (x0 + k, 18 + abs(k) % 4)], '#a8d8ff')
    stalactites(haut, r, 20, '#2a4a6a', 12)
    sol = Calque(); sol_dalles(sol, '#1a2a40', '#0c1420', '#4a6a8a', r)
    for x in range(W):                                          # le reflet du trône dans la glace polie
        for y in range(SOL + 1, SOL + 12):
            if 136 < x < 168 and bay(x, y, 0.3): sol.put(x, y, mix(sol.get(x, y), '#4a7aa8', 0.5))
    return [('fond', fond, 0), ('mil', mil, 1), ('haut', haut, 3), ('sol', sol, 0)]


def bruit(rng, w, h, cell):
    """Bruit lissé (valeurs 0 à 1) pour des textures organiques."""
    gw, gh = 3 * w // cell + 3, 3 * h // cell + 3
    g = [[rng.random() for _ in range(gw)] for _ in range(gh)]
    def f(x, y):
        i, tx = divmod(x / cell, 1); j, ty = divmod(y / cell, 1); i, j = int(i), int(j)
        sx, sy = tx * tx * (3 - 2 * tx), ty * ty * (3 - 2 * ty)
        a = g[j][i] * (1 - sx) + g[j][i + 1] * sx; b = g[j + 1][i] * (1 - sx) + g[j + 1][i + 1] * sx
        return a * (1 - sy) + b * sy
    return f

# ---------------------------------------------------------------- Yzhar : dans le ventre du dieu
def yzhar():
    r = random.Random(25)
    n1, n2 = bruit(r, W, H, 14), bruit(r, W, H, 5)
    fond = Calque()
    for y in range(SOL + 1):
        for x in range(W):
            v = n1(x, y) * 0.7 + n2(x, y) * 0.3
            c = mix('#1a0610', '#5a1830', v ** 1.4 * (0.5 + 0.5 * y / SOL))
            if 0.47 < n1(x * 1.7, y * 1.7) < 0.5: c = mix(c, '#b04060', 0.55)      # réseau de veines
            fond.put(x, y, c)
    # de grands yeux dans la membrane du fond
    for x, y, rx in [(46, 22, 9), (214, 16, 7), (296, 30, 6)]:
        fond.ell(x - rx - 2, y - rx // 2 - 2, x + rx + 2, y + rx // 2 + 2, '#3a0c1c')
        fond.ell(x - rx, y - rx // 2, x + rx, y + rx // 2, '#e0d0a8')
        fond.ell(x - rx // 2, y - rx // 2, x + rx // 2, y + rx // 2, '#c8a020')
        fond.rect(x - 1, y - rx // 2, x, y + rx // 2, '#0a0204')
        fond.line([(x - rx, y - rx // 2 + 1), (x + rx, y - rx // 2 + 1)], '#6a1a30')
        fond.lueur(x, y, rx * 2.5, rx * 1.5, '#c8a020', 0.25, 0.25)
    paupieres = Calque()
    for x, y, rx in [(46, 22, 9), (214, 16, 7), (296, 30, 6)]:
        paupieres.ell(x - rx - 1, y - rx // 2 - 1, x + rx + 1, y + rx // 2 + 1, '#5a1830')
        paupieres.line([(x - rx, y), (x + rx, y)], '#2a0610')
    # des côtes immenses qui forment la voûte (on est dans le ventre)
    cotes = Calque()
    for cx, ry, ep in [(160, 70, 4), (160, 58, 3)]:
        for a4 in range(0, 721):
            a = a4 / 4; t = math.radians(a)
            for d in range(ep):
                x = cx + (150 + d) * math.cos(t); y = SOL - (ry + d) * math.sin(t)
                cotes.put(x, y, mix('#d8b8a8', '#7a4a48', d / ep + 0.15 * math.sin(a * 0.3)))
    for x0 in (8, 52, 268, 306):                                 # côtes verticales sur les côtés
        for y in range(4, SOL):
            bend = 3 * math.sin(y * 0.06)
            for d in range(4): cotes.put(x0 + bend + d, y, mix('#c8a898', '#6a3a38', d / 4))
    # chair qui pend du plafond, comme des stalactites molles
    haut = Calque()
    for x0 in range(4, W, 19):
        L = r.randint(6, 18); w = r.randint(3, 6)
        for y in range(L):
            ww = w * (1 - (y / L) ** 2)
            for dx in range(-int(ww), int(ww) + 1): haut.put(x0 + dx, y, '#5a1428' if dx > -int(ww) else '#a04058')
        haut.put(x0, L, '#c06080'); haut.put(x0, L + 2, '#c06080')            # une goutte
    for x0 in (24, 118, 196, 282):                               # tentacules
        L = r.randint(24, 38)
        for y in range(L):
            x = x0 + 4 * math.sin(y * 0.22 + x0)
            w = max(1, 3 - y // 12)
            haut.rect(x - w, y, x + w, y, '#4a1022'); haut.put(x - w, y, '#8a2a44')
            if y % 5 == 2: haut.put(x + w - 1, y, '#e0a0b8')
    sol = Calque()
    n3 = bruit(r, W, H, 7)
    for y in range(SOL, H):
        for x in range(W):
            t = (y - SOL) / (H - SOL)
            c = mix('#5a1a2c', '#1a060c', t ** 0.7)
            if n3(x, y * 2) > 0.62: c = mix(c, '#8a2a44', 0.5)
            sol.put(x, y, c)
    for x in range(W): sol.put(x, SOL, '#a04058')
    for _ in range(9):
        x, y = r.randrange(W), r.randint(SOL + 2, H - 3)
        for i in range(r.randint(14, 30)): sol.put(x, y, '#d0607a'); x += 1; y = max(SOL + 1, min(H - 1, y + r.choice((-1, 0, 1))))
    for x, y in [(70, SOL + 6), (180, SOL + 10), (250, SOL + 4)]:   # poches qui palpitent
        sol.ell(x - 5, y - 3, x + 5, y + 3, '#8a2a44'); sol.ell(x - 3, y - 2, x + 2, y + 1, '#c06080')
    return [('fond', fond, 0), ('paupieres', paupieres, 0), ('cotes', cotes, 1), ('haut', haut, 3), ('sol', sol, 0)]

# ---------------------------------------------------------------- Aire de Vhaeryx
def montagne(cal, x0, w, h, base, neige, lum_g=True, rng=None):
    sx = x0 + w / 2; sy = SOL - h
    cal.poly([(x0, SOL), (sx, sy), (x0 + w, SOL)], base)
    cal.poly([(sx, sy), (x0 + w, SOL), (sx + w * 0.1, SOL)], dk(base, 0.3))          # face à l'ombre
    cal.poly([(sx, sy), (sx - w * 0.12, sy + h * 0.22), (sx - w * 0.04, sy + h * 0.18), (sx + w * 0.02, sy + h * 0.26), (sx + w * 0.1, sy + h * 0.2)], neige)
    cal.poly([(sx, sy), (sx + w * 0.1, sy + h * 0.2), (sx + w * 0.02, sy + h * 0.26)], dk(neige, 0.35))

def aire():
    r = random.Random(32)
    fond = Calque(); fond.ciel('#06030c', '#4a2458', g=1.1); etoiles(fond, r, 80, 40, '#e8e0f8')
    fond.ell(244, 6, 264, 26, '#e8e0f0'); fond.ell(249, 6, 268, 25, '#06030c')       # croissant
    fond.lueur(254, 16, 40, 24, '#8a70b0', 0.4, 0.3)
    # nuages éclairés par la lune
    for _ in range(14):
        x, y = r.randrange(-20, W), r.randint(18, 42); w = r.randint(20, 50)
        fond.ell(x, y, x + w, y + 5, '#2a1a3a'); fond.ell(x + 4, y, x + w - 6, y + 2, '#5a4278')
    loin = Calque()
    for x0, w, h in [(-30, 120, 40), (60, 140, 50), (170, 110, 36), (240, 130, 46)]:
        montagne(loin, x0, w, h, '#2a2040', '#8a80a8')
    mil = Calque()
    for x0, w, h in [(-20, 90, 30), (110, 100, 24), (230, 110, 32)]:
        montagne(mil, x0, w, h, '#1a1428', '#5a5070')
    # la citadelle : tours accrochées aux pics, un pont entre deux tours
    tours = Calque()
    for x0, w, h in [(10, 16, 52), (30, 10, 36), (262, 20, 60), (288, 12, 40), (306, 12, 30)]:
        y = SOL - h
        tours.rect(x0, y, x0 + w, SOL, '#120a1a'); tours.rect(x0, y, x0, SOL, '#2a1e36')
        tours.poly([(x0 - 3, y), (x0 + w / 2, y - 12), (x0 + w + 3, y)], '#1a1024'); tours.line([(x0 + w / 2, y - 12), (x0 + w / 2, y - 18)], '#3a2c48')
        tours.poly([(x0 + w / 2, y - 18), (x0 + w / 2 + 6, y - 16), (x0 + w / 2, y - 14)], '#8a2a3a')   # oriflamme
        for k in range(3):
            fy = y + 6 + k * 10
            if fy < SOL - 4: tours.rect(x0 + w // 2 - 1, fy, x0 + w // 2, fy + 3, '#8aff6a'); tours.lueur(x0 + w // 2, fy + 1, 6, 5, '#3a8a2a', 0.5)
    tours.rect(26, SOL - 30, 40, SOL - 28, '#1a1024')
    tours.rect(274, SOL - 44, 300, SOL - 42, '#1a1024')
    sol = Calque(); sol_dalles(sol, '#261c30', '#140e1a', '#5a4a6c', r, eclat='#30243a')
    for x in range(W): sol.put(x, SOL - 6, '#5a4a6c'); sol.put(x, SOL - 7, '#3a2c48')
    for x in range(2, W, 7): sol.rect(x, SOL - 5, x + 2, SOL - 1, '#2a2034'); sol.put(x, SOL - 5, '#4a3a58')
    for x in (96, 160, 224):                                     # braseros verts sur la balustrade
        sol.rect(x - 3, SOL - 12, x + 3, SOL - 7, '#3a2c3a'); sol.ell(x - 4, SOL - 18, x + 4, SOL - 11, '#4ad04a'); sol.ell(x - 2, SOL - 21, x + 2, SOL - 15, '#b0ff8a')
        sol.lueur(x, SOL - 14, 18, 14, '#3a9a3a', 0.5)
    haut = Calque()
    for x, L in [(70, 18), (246, 22)]:
        chaine(haut, x + 4, L, '#4a4458')
        haut.rect(x, L, x + 9, L + 14, '#1a141e')
        for k in range(x, x + 10, 3): haut.line([(k, L), (k, L + 14)], '#6a6078')
        haut.rect(x, L, x + 9, L, '#7a7088'); haut.rect(x, L + 14, x + 9, L + 14, '#7a7088')
        haut.ell(x + 2, L + 8, x + 7, L + 13, '#2a2a20'); haut.put(x + 3, L + 9, '#ffd060')       # quelque chose dans la cage
    return [('fond', fond, 0), ('loin', loin, 1), ('mil', mil, 1), ('tours', tours, 2), ('sol', sol, 0), ('haut', haut, 3)]

# ---------------------------------------------------------------- Le Recouseur
def recouseur():
    r = random.Random(39)
    n1 = bruit(r, W, H, 9)
    fond = Calque()
    for y in range(SOL + 1):                                     # mur de pierre suintant
        for x in range(W):
            c = '#1e2418' if (x // 12 + y // 7) % 2 else '#22281c'
            if y % 7 == 0 or (x + (y // 7) * 6) % 12 == 0: c = '#141810'
            if n1(x, y) > 0.68: c = mix(c, '#3a4a20', 0.4)
            fond.put(x, y, c)
    mil = Calque()
    # étagères de bocaux à gauche
    for y in (22, 38, 54):
        mil.rect(4, y, 44, y + 1, '#4a3424')
        for k, x in enumerate(range(6, 42, 7)):
            c = ['#6a9a3a', '#9aa04a', '#5a8a6a', '#8a6a3a', '#6a9a3a'][k % 5]
            mil.rect(x, y - 7, x + 4, y - 1, c); mil.rect(x + 1, y - 8, x + 3, y - 8, '#8a8a80'); mil.put(x + 1, y - 6, lt(c, 0.4))
    mil.lueur(24, 40, 26, 24, '#6a8a3a', 0.3)
    # la grande cuve au fond, avec une Abomination en attente
    mil.rect(112, 18, 150, SOL, '#2a3424'); mil.rect(115, 22, 147, SOL - 4, '#4a7a2a')
    mil.ell(120, 30, 142, 62, '#2a3a1a'); mil.ell(126, 24, 136, 34, '#2a3a1a')
    for y in range(36, 60, 4): mil.line([(124, y), (138, y + 1)], '#8a2a2a')              # les coutures
    for k in range(10): mil.put(116 + r.randrange(30), 23 + r.randrange(46), '#b0e080')
    mil.rect(110, 14, 152, 18, '#4a4a3a'); mil.rect(110, SOL - 4, 152, SOL, '#4a4a3a')
    mil.line([(131, 0), (131, 14)], '#5a5a50', 2)
    mil.lueur(131, 44, 44, 34, '#6a9a2a', 0.5)
    # la grande aiguille et la bobine, à droite
    mil.line([(300, 10), (264, 62)], '#b8c0c8', 2); mil.ell(298, 6, 304, 12, '#b8c0c8'); mil.ell(300, 8, 302, 10, '#1e2418')
    mil.rect(272, 14, 296, 18, '#5a3a24'); mil.rect(274, 18, 294, 32, '#8a2a2a'); mil.rect(272, 32, 296, 36, '#5a3a24')
    for y in range(19, 32, 3): mil.line([(274, y), (294, y)], '#b03a3a')
    # table d'opération sous un drap, à droite
    mil.rect(196, SOL - 13, 252, SOL - 11, '#3a3a30'); mil.rect(198, SOL - 11, 200, SOL, '#2a2a20'); mil.rect(248, SOL - 11, 250, SOL, '#2a2a20')
    mil.poly([(196, SOL - 13), (204, SOL - 21), (232, SOL - 19), (246, SOL - 23), (252, SOL - 13)], '#9a9a80')
    mil.poly([(198, SOL - 13), (196, SOL - 6), (204, SOL - 8)], '#8a8a70'); mil.poly([(252, SOL - 13), (254, SOL - 5), (246, SOL - 9)], '#8a8a70')
    # seaux et bassines au sol
    for x in (64, 172):
        mil.rect(x, SOL - 7, x + 8, SOL, '#4a4a40'); mil.rect(x, SOL - 7, x + 8, SOL - 6, '#6a6a58'); mil.rect(x + 1, SOL - 6, x + 7, SOL - 6, '#6a2020')
    haut = Calque()
    # les fils rouges du Recouseur, tendus d'un crochet à l'autre au plafond
    crochets = [(0, 6), (48, 14), (92, 4), (170, 12), (214, 6), (258, 14), (319, 8)]
    for (x1, y1), (x2, y2) in zip(crochets, crochets[1:]):
        for i in range(0, 41):
            t = i / 40; x = x1 + (x2 - x1) * t; y = y1 + (y2 - y1) * t + 8 * math.sin(math.pi * t)
            haut.put(x, y, '#b03030')
    for x0, y0 in [(60, 18), (100, 26), (186, 28), (232, 26)]:   # des sacs recousus suspendus aux fils
        haut.line([(x0, y0 - 10), (x0, y0)], '#8a2a2a')
        haut.ell(x0 - 5, y0, x0 + 5, y0 + 13, '#6a5a3a'); haut.line([(x0 - 3, y0 + 4), (x0 + 3, y0 + 9)], '#b03030')
        haut.put(x0 - 2, y0 + 5, '#d0c8a0'); haut.put(x0 + 1, y0 + 8, '#d0c8a0')
    for x in (80, 156, 244):                                     # lampes qui pendent
        haut.line([(x, 0), (x, 16)], '#4a4a40'); haut.poly([(x - 4, 20), (x, 16), (x + 4, 20)], '#5a5a48'); haut.put(x, 21, '#ffe080')
        haut.lueur(x, 24, 24, 16, '#c0c060', 0.35, 0.3)
    sol = Calque(); sol_dalles(sol, '#262a1e', '#121410', '#3e4430', r)
    for x0, y0 in [(40, SOL + 6), (150, SOL + 12), (270, SOL + 8)]:   # flaques vertes
        sol.ell(x0 - 10, y0 - 2, x0 + 10, y0 + 2, '#4a6a2a'); sol.ell(x0 - 6, y0 - 1, x0 + 4, y0 + 1, '#7a9a3a')
    for _ in range(6):                                           # bouts de fil par terre
        x, y = r.randrange(W), r.randint(SOL + 3, H - 3)
        for i in range(8): sol.put(x + i, y + round(math.sin(i)), '#a03030')
    return [('fond', fond, 0), ('mil', mil, 1), ('haut', haut, 2), ('sol', sol, 0)]



def dragon(f):
    """Un dragon au loin, en vol (2 images : ailes hautes, ailes basses)."""
    im = Image.new('RGBA', (24, 10), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = hx('#100818') + (255,)
    d.polygon([(0, 6), (8, 4), (16, 5), (23, 4), (17, 7), (8, 7)], fill=c)          # corps et queue
    if f == 0: d.polygon([(9, 5), (12, 0), (15, 5)], fill=c)
    else: d.polygon([(9, 6), (12, 9), (15, 6)], fill=c)
    return im

def vautour(f):
    im = Image.new('RGBA', (11, 5), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = hx('#1a0e0a') + (255,)
    d.rectangle([4, 2, 6, 3], fill=c)
    if f == 0: d.line([(0, 0), (4, 2)], fill=c); d.line([(6, 2), (10, 0)], fill=c)
    else: d.line([(0, 3), (4, 2)], fill=c); d.line([(6, 2), (10, 3)], fill=c)
    return im

def spectre(f):
    """Une âme errante qui flotte entre les nuages (vert spectral)."""
    im = Image.new('RGBA', (9, 14), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.ellipse([1, 0, 7, 7], fill=hx('#7affc0') + (200,))
    d.polygon([(1, 4), (7, 4), (6 + f, 13), (4, 10), (2 - f, 13)], fill=hx('#7affc0') + (150,))
    d.point([(3, 3), (5, 3)], fill=hx('#0a2a20') + (255,))
    return im


DECORS = {
    'vulkhar': vulkhar, 'aire': aire, 'vhaeryx': vhaeryx, 'irem': irem, 'yzhar': yzhar,
    'ponts': ponts, 'sonneur': sonneur, 'salles': salles, 'recouseur': recouseur, 'cime': cime, 'sarvok': sarvok,
}
MARGE = 8


def elargi(im):
    """Ajoute la marge : les bords sont prolongés (un plan qui glisse ne laisse pas de vide)."""
    out = Image.new('RGBA', (W + 2 * MARGE, H), (0, 0, 0, 0))
    out.paste(im, (MARGE, 0))
    gauche, droite = im.crop((0, 0, 1, H)), im.crop((W - 1, 0, W, H))
    for k in range(MARGE):
        out.paste(gauche, (k, 0)); out.paste(droite, (W + MARGE + k, 0))
    return out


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
    for cle, dessin in DECORS.items():
        for nom, cal, _niveau in dessin():
            if cal is None:
                sauve(planche([elargi(vulkhar_lave(f).im) for f in range(4)]), f'decor_{cle}_{nom}.png')
            else:
                sauve(elargi(cal.im), f'decor_{cle}_{nom}.png')
    for nom, f in (('dragon', dragon), ('vautour', vautour), ('spectre', spectre)):
        sauve(planche([f(0), f(1)]), f'decor_{nom}.png')
