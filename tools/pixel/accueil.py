"""Le décor de l'écran d'accueil : une nuit d'Eldrava, une clairière, et au loin le volcan des Profondeurs,
un château et la Nécropole céleste. Le héros et le feu sont des sprites à part (ui.ts, firstLaunchScreen),
les lueurs sont en CSS (style.css, « Accueil »), pour rester douces.
Dessiné en 320 x 180 : le jeu l'agrandit x4 sans lissage (l'écran entier).
Écrit dans public/assets/ : accueil_fond.png et accueil_necropole.png (la Nécropole, qui flotte).
Lancer depuis tools/pixel/ : python3 accueil.py"""
import os
import random
import decors as D

# Les outils de dessin des décors de combat, sur une toile de la taille de l'écran.
D.W, D.H, D.SOL = 320, 180, 150
from decors import Calque, mix, crete, etoiles, DEST

W, H = 320, 180

def ciel(cal, stops):
    for y in range(H):
        t = y / H
        for (a, ca), (b, cb) in zip(stops, stops[1:]):
            if a <= t <= b:
                for x in range(W): cal.put(x, y, mix(ca, cb, (t - a) / (b - a)))

def crete_pleine(cal, rng, y0, amp, lisse, coul):
    c = crete(rng, y0, amp, lisse)
    for x in range(W):
        for y in range(c[x], H): cal.put(x, y, coul)

def fond():
    rng = random.Random(11); cal = Calque()
    ciel(cal, [(0, '#0a0c1c'), (0.5, '#161a34'), (0.85, '#2a2440'), (1, '#1a1622')])
    etoiles(cal, rng, 160, 110)
    # la voie lactée
    for _ in range(500):
        x = rng.uniform(0, W); y = 10 + x * 0.22 + rng.gauss(0, 6)
        if 0 <= y < 100: cal.put(x, y, mix(cal.get(int(x), int(y)) or (0, 0, 0), '#9a94c8', rng.uniform(0.15, 0.45)))
    # les crêtes d'Eldrava et le volcan des Profondeurs (sa lueur est en CSS)
    crete_pleine(cal, rng, 100, 12, 26, '#262840')
    cal.poly([(14, 114), (44, 76), (54, 76), (84, 114)], '#2e2236')
    cal.poly([(44, 76), (54, 76), (52, 80), (49, 78), (46, 81)], '#c04a1c')
    for k in range(6): cal.put(49 + rng.randint(-3, 3), 70 - k * 3, '#4a3a44')
    # le château, dans la vallée
    crete_pleine(cal, rng, 116, 6, 18, '#1c1c30')
    cx = 112
    cal.rect(cx, 100, cx + 22, 116, '#181828'); cal.rect(cx + 8, 92, cx + 14, 116, '#181828')
    for t in (cx, cx + 19): cal.rect(t, 96, t + 3, 116, '#181828')
    for p in [(cx + 4, 106), (cx + 11, 98), (cx + 17, 108)]: cal.put(*p, '#f0b050')
    crete_pleine(cal, rng, 128, 5, 12, '#141426')
    # la forêt, autour de la clairière
    for x in range(-4, W, 7):
        if 36 < x < 176: continue
        h = rng.randint(26, 46)
        for k in range(h):
            w = (k / h) * 7
            cal.line([(x - w, 150 - h + k), (x + w, 150 - h + k)], mix('#0c1418', '#14202a', rng.random() * 0.4))
    for y in range(140, H):
        for x in range(W): cal.put(x, y, mix('#1c2228', '#0e1014', (y - 140) / 40))
    for _ in range(140): cal.put(rng.randrange(W), rng.randrange(142, H), '#26302c')
    # un rondin pour s'asseoir, un sac
    cal.rect(52, 160, 76, 165, '#4a2e1c'); cal.rect(52, 160, 76, 160, '#6a4428'); cal.ell(50, 160, 55, 165, '#7a5434')
    cal.rect(126, 156, 134, 164, '#5a4026'); cal.rect(127, 154, 133, 156, '#6a4c2c')
    return cal.im

def necropole():
    """La Nécropole céleste : 48 x 34, ses flèches et ses fenêtres d'âmes."""
    cal = Calque(); nx, ny = 24, 26
    cal.poly([(nx - 22, ny), (nx + 22, ny), (nx + 10, ny + 6), (nx, ny + 8), (nx - 12, ny + 5)], '#2a3440')
    for dx, h in [(-16, 10), (-8, 18), (0, 22), (8, 16), (16, 8)]:
        cal.rect(nx + dx - 2, ny - h, nx + dx + 2, ny, '#3a4a58')
        cal.poly([(nx + dx - 3, ny - h), (nx + dx, ny - h - 4), (nx + dx + 3, ny - h)], '#3a4a58')
        cal.put(nx + dx, ny - h // 2, '#7affc8')
    return cal.im.crop((0, 0, 48, 34))

fond().save(os.path.join(DEST, 'accueil_fond.png'))
necropole().save(os.path.join(DEST, 'accueil_necropole.png'))
print('accueil_fond.png, accueil_necropole.png')
