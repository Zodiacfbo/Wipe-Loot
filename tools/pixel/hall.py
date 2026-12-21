"""Le décor du hall de la guilde (maquette A du 21 décembre 2026) : la salle de la guilde, de nuit, avec ses poutres,
deux fenêtres, les bannières des 9 classes, la cheminée, une table, le râtelier et un coffre.
Dessiné en 320 x 180 : le jeu l'agrandit sans lissage derrière le hall, assombri (style.css, « Hall : décor »).
La lueur qui vacille est en CSS.
Écrit dans public/assets/ : hall_fond.png
Lancer depuis tools/pixel/ : python3 hall.py"""
import os
import random
import decors as D
D.W, D.H, D.SOL = 320, 180, 150
from decors import Calque, mix, DEST
W, H = 320, 180

def pierres(cal, rng, x0, y0, x1, y1, base='#2a2228', joint='#1a1418'):
    cal.rect(x0, y0, x1, y1, joint)
    y = y0; r = 0
    while y < y1:
        h = 6; off = 0 if r % 2 == 0 else 5
        x = x0 - off
        while x < x1:
            w = rng.randint(8, 12)
            c = mix(base, '#3a2e30', rng.random() * 0.5)
            cal.rect(max(x0, x + 1), y + 1, min(x1, x + w - 1), min(y1, y + h - 1), c)
            x += w
        y += h; r += 1

def fenetre(cal, rng, cx, top, w, h):
    x0, x1 = cx - w // 2, cx + w // 2
    cal.rect(x0 - 3, top, x1 + 3, top + h + 3, '#3e3236')
    for y in range(top, top + h):
        for x in range(x0, x1 + 1):
            # arche
            if y < top + w // 2:
                dx = (x - cx) / (w / 2); dy = (top + w // 2 - y) / (w / 2)
                if dx * dx + dy * dy > 1: continue
            cal.put(x, y, mix('#0c1024', '#202440', (y - top) / h))
    for _ in range(14):
        x = rng.randint(x0 + 1, x1 - 1); y = rng.randint(top + 4, top + h - 6)
        if cal.get(x, y) and cal.get(x, y)[2] > 30: cal.put(x, y, '#d8d0e8')
    cal.line([(cx, top), (cx, top + h)], '#3e3236'); cal.line([(x0, top + h * 0.55), (x1, top + h * 0.55)], '#3e3236')
    cal.rect(x0 - 5, top + h, x1 + 5, top + h + 3, '#4a3c3e')

def banniere(cal, x, y, coul, h=26):
    cal.rect(x - 1, y - 2, x + 11, y - 1, '#6a4a2a')
    cal.rect(x, y, x + 10, y + h, coul)
    cal.rect(x, y, x + 10, y + 1, mix(coul, '#ffffff', 0.25))
    cal.poly([(x, y + h), (x + 5, y + h - 5), (x + 10, y + h), (x + 10, y + h + 4), (x + 5, y + h - 1), (x, y + h + 4)], coul)
    cal.rect(x + 3, y + 8, x + 7, y + 12, '#e8c060')

def cheminee(cal, cx, sol, large=70):
    x0, x1 = cx - large // 2, cx + large // 2
    cal.rect(x0, sol - 66, x1, sol, '#3a3034')
    for k in range(0, 66, 6):
        for x in range(x0, x1, 10):
            cal.rect(x + (5 if (k // 6) % 2 else 0), sol - 66 + k, x + 8 + (5 if (k // 6) % 2 else 0), sol - 66 + k + 4, mix('#4a3e42', '#3a3034', ((x + k) % 3) / 3))
    cal.rect(x0 - 4, sol - 44, x1 + 4, sol - 40, '#5a4a44')  # manteau
    cal.rect(x0 - 2, sol - 40, x1 + 2, sol - 38, '#3a2e2c')
    ix0, ix1 = cx - 22, cx + 22
    cal.rect(ix0, sol - 34, ix1, sol, '#120a08')
    cal.ell(ix0, sol - 44, ix1, sol - 24, '#120a08')
    for y in range(sol - 30, sol):
        for x in range(ix0 + 2, ix1 - 1):
            t = (y - (sol - 30)) / 30
            cal.put(x, y, mix('#1a0c06', '#5a2408', t * t))
    # bûches et flammes
    cal.rect(cx - 14, sol - 5, cx + 14, sol - 2, '#4a2a16'); cal.rect(cx - 10, sol - 8, cx + 10, sol - 5, '#5a3a1e')
    rng = random.Random(4)
    for x in range(cx - 13, cx + 14):
        hh = int(14 * (1 - abs(x - cx) / 15) + rng.randint(0, 5))
        for k in range(hh):
            t = k / max(1, hh)
            cal.put(x, sol - 8 - k, mix('#ffe080', '#c03010', t) if t < 0.95 else '#802010')
    # chenets
    cal.rect(cx - 18, sol - 6, cx - 16, sol, '#2a2222'); cal.rect(cx + 16, sol - 6, cx + 18, sol, '#2a2222')
    # objets sur le manteau
    cal.rect(cx - 30, sol - 50, cx - 27, sol - 44, '#c8b890'); cal.put(cx - 29, sol - 52, '#ffd060')
    cal.rect(cx + 26, sol - 50, cx + 30, sol - 44, '#8a6a3a')
    cal.rect(cx - 8, sol - 58, cx + 8, sol - 46, '#6a4a2a'); cal.rect(cx - 6, sol - 56, cx + 6, sol - 48, '#9a2a2a'); cal.rect(cx - 2, sol - 54, cx + 2, sol - 50, '#e8c060')

def table(cal, x, sol):
    cal.rect(x, sol - 16, x + 46, sol - 13, '#6a4426'); cal.rect(x, sol - 13, x + 46, sol - 12, '#3a2414')
    for lx in (x + 3, x + 41): cal.rect(lx, sol - 12, lx + 2, sol, '#4a2e1a')
    cal.rect(x + 8, sol - 21, x + 9, sol - 17, '#e8e0c8'); cal.put(x + 8, sol - 22, '#ffd060')
    cal.rect(x + 20, sol - 20, x + 30, sol - 17, '#c8a868'); cal.rect(x + 34, sol - 19, x + 37, sol - 17, '#8a8aa0')
    cal.rect(x + 50, sol - 9, x + 58, sol, '#5a3a20'); cal.rect(x - 12, sol - 9, x - 4, sol, '#5a3a20')

def ratelier(cal, x, sol):
    cal.rect(x, sol - 40, x + 30, sol - 38, '#5a3a20'); cal.rect(x, sol - 22, x + 30, sol - 20, '#5a3a20')
    cal.rect(x, sol - 42, x + 2, sol, '#4a2e1a'); cal.rect(x + 28, sol - 42, x + 30, sol, '#4a2e1a')
    for k, c in enumerate(['#b8b8c8', '#c8a050', '#9a9ab0']):
        xx = x + 7 + k * 8; cal.line([(xx, sol - 46), (xx, sol - 6)], c); cal.rect(xx - 2, sol - 14, xx + 2, sol - 13, '#6a4a2a')
    # coffre
    cal.rect(x + 40, sol - 12, x + 58, sol, '#6a4426'); cal.rect(x + 40, sol - 14, x + 58, sol - 11, '#7a5430')
    cal.rect(x + 40, sol - 7, x + 58, sol - 6, '#c8a050'); cal.rect(x + 48, sol - 9, x + 50, sol - 5, '#e8c060')

def hall():
    rng = random.Random(7); cal = Calque()
    SOL = 150
    pierres(cal, rng, 0, 0, W, SOL)
    # poutres
    cal.rect(0, 14, W, 19, '#4a3020'); cal.rect(0, 19, W, 20, '#2a1a10')
    for x in (34, 286): cal.rect(x - 3, 0, x + 3, SOL, '#4a3020'); cal.rect(x + 3, 0, x + 4, SOL, '#2a1a10')
    fenetre(cal, rng, 78, 34, 30, 60); fenetre(cal, rng, 242, 34, 30, 60)
    cols = ['#9a2a2a', '#3a5aa8', '#7a3a9a', '#c8c8d8', '#3a3a3a', '#d8a838', '#3a7a3a', '#8a5a2a', '#2a6a8a']
    for k, c in enumerate(cols): banniere(cal, 104 + k * 12, 22, c, 22 + (k % 2) * 4)
    # plancher
    for y in range(SOL, H):
        for x in range(W): cal.put(x, y, mix('#3a2618', '#1a120c', (y - SOL) / 30))
    for y in range(SOL + 4, H, 5): cal.line([(0, y), (W, y)], '#22160e')
    for k in range(40): x = rng.randrange(W); y = SOL + 5 * rng.randrange(1, 6); cal.line([(x, y - 4), (x, y - 1)], '#22160e')
    cheminee(cal, 160, SOL)
    table(cal, 50, SOL); ratelier(cal, 222, SOL)
    # tapis devant le feu
    cal.rect(128, SOL + 6, 192, SOL + 14, '#5a1e1e'); cal.rect(130, SOL + 8, 190, SOL + 12, '#7a2a2a')
    # lueur du feu
    cal.lueur(160, 130, 90, 50, '#ff9040', force=0.55, t=0.14)
    return cal.im

hall().save(os.path.join(DEST, 'hall_fond.png'))
