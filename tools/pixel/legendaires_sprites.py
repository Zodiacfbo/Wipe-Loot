"""Les légendaires dessinés sur les héros (progression, lot 3, docs/PROGRESSION.md §4.3).
Chaque fonction dessine l'arme à la place de l'arme d'origine, dans la fonction du héros (paramètre leg=True) :
elle suit donc les 4 images de l'animation. Couleur commune : l'orange des légendaires."""
import math

OR, OR_C, BRAISE = '#FF9628', '#FFD66E', '#FF6A1A'
ACIER_NOIR, ACIER_NOIR_C = '#4A4048', '#6A5E68'
DORE = '#D8A040'


def brisemonts(s, f):
    """Brisemonts (Guerrier) : une large lame d'acier noir, des runes de braise qui s'allument tour à tour."""
    s.poly([(43, 35), (56, 6), (60, 8), (47, 37)], ACIER_NOIR)
    s.poly([(56, 6), (61, 0), (60, 8)], ACIER_NOIR_C)
    s.line([(46, 34), (58, 7)], '#2A2228')
    runes = [(48, 30), (50, 25), (52, 20), (54, 15), (56, 10)]
    s.dots([r for k, r in enumerate(runes) if k % 2 == f % 2], BRAISE, glow=True)
    s.dots([runes[(f + 1) % 5]], OR_C, glow=True)
    s.poly([(38, 34), (50, 38), (49, 41), (37, 37)], '#2A2228')
    s.dots([(44, 37)], OR, glow=True)
    s.rect(42, 38, 44, 42, '#3A2418')
    s.ellipse(41, 42, 45, 45, OR, glow=True)


def veilleur(s, f, bas, haut, oeil):
    """Le Bâton du Veilleur (Mage, Démoniste, Druide) : bâton sombre cerclé d'or,
    un œil de braise qui regarde à gauche puis à droite, des braises qui tournent autour."""
    cx, cy = oeil
    g = [0, 1, 2, 1][f]
    s.line([bas, haut], '#3A2418', width=3)
    for t in (0.35, 0.7):
        x, y = bas[0] + (haut[0] - bas[0]) * t, bas[1] + (haut[1] - bas[1]) * t
        s.rect(round(x) - 1, round(y), round(x) + 1, round(y) + 1, DORE, shade=False)
    s.ellipse(cx - 5 - g // 2, cy - 5 - g // 2, cx + 5 + g // 2, cy + 5 + g // 2, OR, glow=True)
    s.ellipse(cx - 3, cy - 3, cx + 3, cy + 3, OR_C, glow=True)
    p = [0, -1, 0, 1][f]
    s.rect(cx + p, cy - 2, cx + p, cy + 2, '#2A0A0A', glow=True, shade=False)
    s.poly([(cx - 5, cy + 5), (cx - 1, cy + 1), (cx + 4, cy + 5), (cx - 1, cy + 8)], '#5A3A1A')
    tour = [(cx, cy - 10), (cx + 8, cy - 5), (cx + 7, cy + 5), (cx - 8, cy + 1)]
    s.dots([tour[(k + f) % 4] for k in (0, 2)], OR_C, glow=True)


def equinoxe(s, f, centre=(12, 30)):
    """Équinoxe (Prêtre) : un disque mi-soleil, mi-lune, dans un anneau de braise qui pulse."""
    cx, cy = centre
    p = [0, 1, 2, 1][f]
    ring = [(cx + math.cos(t / 20 * math.pi * 2) * (7 + p * 0.5), cy + math.sin(t / 20 * math.pi * 2) * (7 + p * 0.5)) for t in range(21)]
    s.line(ring, OR, width=1, glow=True)
    s.ellipse(cx - 5, cy - 5, cx + 5, cy + 5, '#7A4AD0', glow=True)
    demi = [(cx + math.cos(math.radians(a)) * 5, cy + math.sin(math.radians(a)) * 5) for a in range(90, 271, 15)]
    s.poly(demi, OR_C, glow=True)
    s.dots([(cx + 2, cy - 1)], '#E8D8FF', glow=True)
    rayons = [(cx - 9, cy), (cx, cy - 9), (cx + 9, cy), (cx, cy + 9)]
    s.dots([rayons[(k + f) % 4] for k in (0, 2)], OR_C, glow=True)


# Le Voleur : « arcs » (les dagues crépitent, choisi le 5 décembre 2026) ; « eclair » (des éclairs en guise de dagues) reste en réserve.
SILLON = 'arcs'


def sillon(s, f, d):
    """Sillon d'orage (Voleur)."""
    (sillon_eclair if SILLON == 'eclair' else sillon_arcs)(s, f, d)


def sillon_eclair(s, f, d):
    """Deux éclairs tenus comme des dagues, gardes dorées ; ils vacillent d'une image à l'autre."""
    vif = f % 2 == 0
    gauche = [(15, 36), (12, 41), (16, 42), (11, 47), (14, 48), (9 + d, 53)]
    droite = [(49, 35), (54, 31), (51, 29), (57, 25), (54, 23), (60, 18 - d)]
    for pts in (gauche, droite):
        s.line(pts, '#5AB8FF', width=3, glow=True)
        s.line(pts, '#FFFFFF' if vif else '#C8F0FF', width=1, glow=True)
    s.rect(13, 33, 19, 36, DORE)
    s.dots([(16, 34)], OR, glow=True)
    s.rect(45, 34, 50, 37, DORE)
    s.dots([(47, 35)], OR, glow=True)
    etincelles = [(7, 55), (62, 16), (10, 44), (58, 28), (5, 50), (61, 22)]
    s.dots([etincelles[(k + f) % 6] for k in (0, 2, 4)], '#C8F0FF', glow=True)


def sillon_arcs(s, f, d):
    """Deux lames d'acier d'orage, gardes dorées, et des éclairs qui crépitent tout autour, à chaque image."""
    s.poly([(14, 36), (16, 35), (9 + d, 51), (8 + d, 50)], '#BFEFFF')
    s.rect(13, 33, 19, 36, DORE)
    s.dots([(16, 34)], OR, glow=True)
    s.poly([(48, 36), (50, 35), (59, 20 - d), (58, 19 - d)], '#BFEFFF')
    s.rect(45, 34, 50, 37, DORE)
    s.dots([(47, 35)], OR, glow=True)
    s.dots([(8 + d, 50), (58, 19 - d)], '#FFFFFF', glow=True)
    arcs = [
        [(58, 19 - d), (61, 16), (59, 14), (62, 11)], [(55, 26), (59, 27), (58, 30), (62, 31)],
        [(51, 31), (54, 34), (52, 36)], [(56, 21), (53, 18), (55, 15)],
        [(8 + d, 50), (5, 53), (7, 55), (4, 58)], [(11, 44), (7, 43), (8, 40), (4, 39)],
        [(13, 40), (16, 43), (14, 46)], [(9, 48), (12, 52), (10, 55)],
    ]
    for k in range(4):
        s.line(arcs[(f + k * 2) % 8] if k % 2 == 0 else arcs[4 + (f + k) % 4], '#8FD8FF', glow=True)


def aurore(s, f):
    """L'Aurore ardente (Paladin) : un grand marteau d'or dont la tête est un soleil levant ;
    une couronne de rayons tourne derrière, des ailes de lumière s'ouvrent et se ferment."""
    cx, cy = 51, 10
    # la couronne de rayons qui tourne (derrière la tête)
    for k in range(12):
        a = k / 12 * math.pi * 2 + f * math.pi / 24
        long = 13 if k % 2 == 0 else 10
        s.line([(cx + math.cos(a) * 7, cy + math.sin(a) * 7), (cx + math.cos(a) * long, cy + math.sin(a) * long)],
               OR_C if (k + f) % 3 else '#FFFFFF', glow=True)
    # les ailes de lumière
    o = [0, 1, 2, 1][f]
    s.poly([(44, 9), (38 - o, 3 - o), (40 - o, 8), (37 - o, 9), (40, 12)], '#FFF2B0', glow=True)
    s.poly([(58, 9), (62, 3 - o), (61, 8), (63, 9), (61, 12)], '#FFF2B0', glow=True)
    # manche d'or et de rouge, garde en soleil
    s.line([(43, 38), (51, 12)], '#E8B84A', width=3)
    s.line([(44, 36), (50, 16)], '#A8322A')
    s.ellipse(45, 22, 49, 26, OR, glow=True)
    # la tête : un soleil d'or, cœur blanc qui pulse
    s.ellipse(cx - 7, cy - 6, cx + 7, cy + 6, '#E8A030', glow=True)
    s.ellipse(cx - 5, cy - 4, cx + 5, cy + 4, OR_C, glow=True)
    p = [1, 2, 3, 2][f]
    s.ellipse(cx - p, cy - p, cx + p, cy + p, '#FFFFFF', glow=True)


def corde(s, f, t):
    """Corde-des-anciens (Chasseur) : un arc de bois ancien qui brûle, des flammes qui dansent le long
    des branches, une corde de braise et la Flèche des anciens enflammée."""
    branches = [(50, 8), (54, 14), (56, 22), (56, 34), (54, 42), (50, 48)]
    s.line(branches, '#5A2A12', width=2)
    s.line(branches, BRAISE, width=1, glow=True)
    # flammes le long des branches (elles montent et changent à chaque image)
    for k, (x, y) in enumerate([(50, 8), (54, 14), (56, 22), (56, 34), (54, 42), (50, 48)]):
        h = 3 + (k + f) % 3
        dx = 1 if (k + f) % 2 else -1
        s.poly([(x - 1, y), (x + dx, y - h), (x + 2, y)], OR, glow=True)
        s.dots([(x + dx, y - h - 1)], OR_C, glow=True)
    s.rect(52, 27, 57, 31, '#3A2418')
    s.line([(50, 8), (34 - t, 29), (50, 48)], OR_C, glow=True)
    # la flèche en feu
    s.line([(34 - t, 29), (59, 29)], '#C8B88A')
    s.poly([(59, 26), (64, 29), (59, 32)], [OR, OR_C, '#FFFFFF', OR_C][f], glow=True)
    s.poly([(55, 29), (58, 25 - f % 2), (60, 29)], BRAISE, glow=True)
    s.dots([(35 - t, 28), (35 - t, 30)], BRAISE, glow=True)


def marteau(s, f):
    """Le Marteau des ancêtres (Chaman) : tête de pierre sombre gravée de runes de braise, manche cerclé d'or,
    la foudre crépite toujours autour."""
    s.line([(44, 40), (52, 12)], '#5A3A22', width=2)
    s.rect(47, 26, 49, 27, DORE, shade=False)
    s.poly([(46, 6), (58, 9), (56, 17), (44, 14)], '#4A4A54')
    s.line([(47, 9), (56, 12)], [BRAISE, OR, OR_C, OR][f], glow=True)
    s.dots([(49, 13), (53, 14)], OR, glow=True)
