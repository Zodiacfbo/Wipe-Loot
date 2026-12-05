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


def sillon(s, f, d):
    """Sillon d'orage (Voleur) : deux lames d'acier d'orage, gardes dorées, un éclair qui passe de l'une à l'autre."""
    s.poly([(14, 36), (16, 35), (9 + d, 51), (8 + d, 50)], '#BFEFFF')
    s.rect(13, 33, 19, 36, DORE)
    s.dots([(16, 34)], OR, glow=True)
    s.poly([(48, 36), (50, 35), (59, 20 - d), (58, 19 - d)], '#BFEFFF')
    s.rect(45, 34, 50, 37, DORE)
    s.dots([(47, 35)], OR, glow=True)
    s.dots([(8 + d, 50), (58, 19 - d)], '#FFFFFF', glow=True)
    if f % 2 == 0:
        s.line([(58, 19 - d), (61, 16), (59, 14), (62, 11)], '#8FD8FF', glow=True)
    else:
        s.line([(8 + d, 50), (5, 53), (7, 55), (4, 58)], '#8FD8FF', glow=True)


def aurore(s, f):
    """L'Aurore ardente (Paladin) : marteau au manche rouge, tête d'or où brûle l'aube, flammèches autour."""
    s.line([(43, 38), (52, 10)], '#6A2A1A', width=3)
    s.rect(46, 26, 48, 27, DORE, shade=False)
    s.poly([(46, 4), (58, 8), (56, 15), (44, 11)], '#E8B84A')
    s.poly([(47, 6), (56, 9), (55, 12), (46, 9)], [OR, OR_C, '#FFFFFF', OR_C][f], glow=True)
    flammes = [[(48, 4), (49, 1), (51, 3)], [(52, 5), (54, 1), (55, 6)], [(50, 4), (51, 0), (53, 4)], [(54, 6), (56, 2), (57, 7)]]
    s.poly(flammes[f], BRAISE, glow=True)
    tour = [(60, 4), (42, 2), (61, 14), (42, 14)]
    s.dots([tour[(k + f) % 4] for k in range(3)], OR_C, glow=True)


def corde(s, f, t):
    """Corde-des-anciens (Chasseur) : un arc de bois ancien aux pointes d'or, des runes qui s'allument,
    une corde de lumière et la Flèche des anciens encochée."""
    s.line([(50, 8), (54, 14), (56, 22), (56, 34), (54, 42), (50, 48)], '#5A3A1E', width=2)
    s.dots([(50, 8), (50, 48)], OR_C, glow=True)
    runes = [(54, 14), (56, 22), (56, 34), (54, 42)]
    s.dots([runes[(k + f) % 4] for k in (0, 2)], OR, glow=True)
    s.rect(52, 27, 57, 31, '#3A2418')
    s.line([(50, 8), (34 - t, 29), (50, 48)], OR_C, glow=True)
    s.line([(34 - t, 29), (60, 29)], '#C8B88A')
    s.poly([(60, 27), (63, 29), (60, 31)], OR)
    s.dots([(62, 29)], [OR_C, '#FFFFFF', OR_C, OR][f], glow=True)
    s.dots([(35 - t, 28), (35 - t, 30)], BRAISE, glow=True)


def marteau(s, f):
    """Le Marteau des ancêtres (Chaman) : tête de pierre sombre gravée de runes de braise, manche cerclé d'or,
    la foudre crépite toujours autour."""
    s.line([(44, 40), (52, 12)], '#5A3A22', width=2)
    s.rect(47, 26, 49, 27, DORE, shade=False)
    s.poly([(46, 6), (58, 9), (56, 17), (44, 14)], '#4A4A54')
    s.line([(47, 9), (56, 12)], [BRAISE, OR, OR_C, OR][f], glow=True)
    s.dots([(49, 13), (53, 14)], OR, glow=True)
