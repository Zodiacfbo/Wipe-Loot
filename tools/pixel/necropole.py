"""Pixel art de la Nécropole céleste (docs/actes/NECROPOLE.md).
Palette : bleu glacier, vert spectral, noir et os. Les sprites regardent vers la gauche (vers le héros).
Sortie : public/assets/ennemi_<id>.png, ilvane.png (la Veilleuse qui remplace Brégan) et carte_larme.png.
Les planches animées sont faites par animations.py (anime_auto), à relancer ensuite."""
import os
from sprites import Sprite

DEST = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'assets'))

OS, OS_C, OS_F = '#D8D0BC', '#F2ECDC', '#8E8672'
NOIR, NOIR_C = '#1A1A24', '#34344A'
GLACE, GLACE_C, GLACE_F = '#7EC8E8', '#CFF2FF', '#3A6A8E'
SPECTRE, SPECTRE_C = '#5AE8A8', '#B8FFD8'
ACIER, ACIER_F = '#9AA6B6', '#5A6478'
CUIR, CUIR_C = '#C8A88A', '#E8D0B4'
FIL = '#E84A5A'
BANDE, BANDE_F = '#D8CCB0', '#9A8E70'
CHAIR, CHAIR_F = '#9AA88A', '#5E6A52'


def crane(s, x, y, w=12, yeux=SPECTRE):
    """Un crâne vu de face (coin haut gauche), aux yeux lumineux."""
    s.ellipse(x, y, x + w, y + w, OS)
    s.rect(x + 3, y + w - 2, x + w - 3, y + w + 2, OS_F)
    s.rect(x + 2, y + w // 3 + 1, x + 4, y + w // 3 + 3, yeux, glow=True)
    s.rect(x + w - 5, y + w // 3 + 1, x + w - 3, y + w // 3 + 3, yeux, glow=True)


def cotes(s, x0, y0, x1, n=4, col=OS):
    for k in range(n):
        y = y0 + k * 3
        s.line([(x0, y), (x1, y)], col)
    s.line([((x0 + x1) // 2, y0 - 2), ((x0 + x1) // 2, y0 + n * 3)], OS_F)


# ---------- Chapitre I : les Ponts d'os ----------

def squelette_pont():
    s = Sprite(48, 48)
    s.line([(19, 34), (17, 46)], OS, width=2)
    s.line([(28, 34), (30, 46)], OS, width=2)
    cotes(s, 17, 20, 31)
    s.rect(18, 31, 30, 34, OS_F)  # bassin
    crane(s, 18, 5)
    s.line([(16, 21), (8, 28)], OS, width=2)  # bras
    s.line([(4, 36), (14, 18)], ACIER, width=2)  # épée
    s.rect(9, 26, 13, 28, ACIER_F)
    s.poly([(32, 20), (40, 18), (41, 34), (33, 32)], NOIR_C)  # bouclier en lambeaux
    return s.render()


def archer_os():
    s = Sprite(48, 48)
    s.line([(20, 34), (18, 46)], OS, width=2)
    s.line([(28, 34), (30, 46)], OS, width=2)
    cotes(s, 18, 20, 30)
    s.rect(19, 31, 29, 34, OS_F)
    s.poly([(16, 4), (32, 4), (34, 18), (14, 18)], NOIR_C)  # capuche
    crane(s, 18, 6, 11)
    s.line([(10, 8), (6, 24), (10, 40)], '#6A4A32', width=2)  # arc
    s.line([(10, 8), (10, 40)], OS_C)
    s.line([(4, 24), (20, 24)], ACIER)  # flèche
    s.dots([(3, 24)], GLACE_C, glow=True)
    s.rect(34, 18, 38, 32, '#6A4A32')  # carquois
    return s.render()


def goule():
    s = Sprite(48, 48)
    s.poly([(12, 24), (34, 18), (40, 34), (16, 38)], CHAIR)  # corps voûté
    s.poly([(18, 26), (32, 22), (34, 30), (20, 32)], CHAIR_F)
    s.line([(20, 38), (18, 46)], CHAIR_F, width=3)
    s.line([(34, 36), (36, 46)], CHAIR_F, width=3)
    s.ellipse(4, 14, 18, 28, CHAIR)  # tête en avant
    s.rect(6, 18, 8, 20, SPECTRE, glow=True)
    s.poly([(2, 24), (10, 24), (8, 28)], '#3A1A1A')  # gueule
    s.dots([(4, 24), (6, 24), (8, 24)], OS_C)
    s.line([(14, 28), (4, 36)], CHAIR, width=2)  # bras et griffes
    s.line([(4, 36), (1, 34)], OS_C)
    s.line([(4, 36), (2, 39)], OS_C)
    return s.render()


def spectre_vent():
    s = Sprite(48, 48)
    s.poly([(14, 10), (34, 10), (40, 30), (30, 44), (24, 36), (18, 46), (12, 30)], SPECTRE, glow=True)
    s.poly([(18, 14), (30, 14), (34, 28), (16, 28)], SPECTRE_C, glow=True)
    s.ellipse(16, 4, 32, 20, SPECTRE_C, glow=True)
    s.rect(19, 10, 22, 13, NOIR)
    s.rect(26, 10, 29, 13, NOIR)
    s.ellipse(21, 15, 26, 19, NOIR)  # bouche qui hurle
    s.line([(12, 22), (2, 16)], SPECTRE, width=2, glow=True)
    s.line([(36, 22), (46, 18)], SPECTRE, width=2, glow=True)
    return s.render()


def porte_cloche():
    s = Sprite(48, 48)
    s.line([(19, 34), (17, 46)], OS, width=2)
    s.line([(28, 34), (30, 46)], OS, width=2)
    s.poly([(14, 18), (34, 18), (36, 36), (12, 36)], NOIR_C)  # robe de sonneur
    cotes(s, 18, 21, 30, 3)
    crane(s, 18, 4)
    s.line([(12, 22), (6, 14)], OS, width=2)  # bras levé
    s.poly([(0, 14), (6, 4), (12, 14)], '#B8902A')  # petite cloche
    s.rect(0, 13, 12, 15, '#E0B040')
    s.dots([(6, 16)], GLACE_C, glow=True)
    return s.render()


def chevalier_nuees():
    s = Sprite(48, 48)
    s.rect(17, 34, 22, 46, ACIER_F)
    s.rect(26, 34, 31, 46, ACIER_F)
    s.poly([(12, 16), (36, 16), (36, 36), (12, 36)], ACIER)  # cuirasse
    s.poly([(16, 18), (32, 18), (30, 32), (18, 32)], GLACE_F)
    s.ellipse(15, 2, 33, 18, ACIER)  # heaume
    s.rect(17, 8, 31, 10, NOIR)  # visière
    s.dots([(20, 9), (26, 9)], GLACE_C, glow=True)
    s.poly([(30, 0), (38, 4), (32, 8)], GLACE_C)  # plumet glacé
    s.line([(2, 40), (14, 6)], ACIER, width=2)  # lance
    s.poly([(12, 0), (18, 4), (14, 10)], GLACE_C, glow=True)
    s.poly([(36, 18), (46, 20), (44, 36), (36, 34)], NOIR_C)  # cape
    return s.render()


def sentinelle_pont():
    s = Sprite(64, 64)
    s.rect(20, 46, 28, 63, OS_F)
    s.rect(36, 46, 44, 63, OS_F)
    s.poly([(12, 18), (52, 18), (50, 48), (14, 48)], OS)  # cage thoracique géante
    for k in range(5):
        s.line([(16, 22 + k * 5), (48, 22 + k * 5)], OS_F)
    s.ellipse(26, 26, 38, 38, SPECTRE, glow=True)  # cœur spectral
    s.ellipse(20, 0, 44, 22, OS)  # crâne
    s.rect(24, 8, 29, 12, SPECTRE, glow=True)
    s.rect(35, 8, 40, 12, SPECTRE, glow=True)
    s.rect(26, 17, 38, 22, OS_F)
    s.poly([(2, 20), (12, 18), (12, 52), (2, 54)], NOIR_C)  # grand bouclier-portail
    s.line([(7, 22), (7, 50)], GLACE_F)
    s.line([(52, 22), (62, 40)], OS, width=3)
    return s.render()


def jumeau_suaire():
    s = Sprite(64, 64)
    s.poly([(16, 14), (48, 14), (56, 60), (8, 60)], '#C8D4E0', glow=True)  # linceul
    s.poly([(22, 18), (42, 18), (46, 54), (18, 54)], '#9AAAC0')
    s.line([(32, 18), (32, 56)], '#7A8AA0')
    s.ellipse(20, 2, 44, 26, '#DCE6F0')
    s.rect(25, 11, 29, 15, NOIR)
    s.rect(35, 11, 39, 15, NOIR)
    s.ellipse(29, 18, 35, 23, NOIR)
    s.line([(14, 30), (4, 24)], '#C8D4E0', width=3, glow=True)
    s.dots([(3, 22), (6, 20), (2, 27)], SPECTRE_C, glow=True)
    s.line([(50, 30), (60, 36)], '#C8D4E0', width=3, glow=True)
    return s.render()


def morwen():
    s = Sprite(64, 64)
    s.poly([(18, 16), (46, 16), (56, 62), (8, 62)], NOIR_C)  # robe de deuil
    s.poly([(22, 20), (42, 20), (46, 58), (18, 58)], '#4A4A66')
    s.ellipse(20, 2, 44, 24, '#D8E0F0')  # visage pâle
    s.poly([(16, 0), (48, 0), (50, 26), (44, 10), (20, 10), (14, 26)], NOIR)  # voile
    s.rect(25, 12, 29, 14, GLACE_F)
    s.rect(35, 12, 39, 14, GLACE_F)
    s.line([(27, 14), (26, 22)], GLACE_C, glow=True)  # larmes
    s.line([(37, 14), (38, 22)], GLACE_C, glow=True)
    s.line([(16, 28), (6, 36)], '#D8E0F0', width=2)  # mains tendues
    s.dots([(4, 40), (8, 44), (5, 48)], GLACE_C, glow=True)
    return s.render()


def sonneur():
    s = Sprite(96, 96)
    s.rect(38, 70, 48, 95, NOIR)
    s.rect(56, 70, 66, 95, NOIR)
    s.poly([(30, 30), (74, 30), (78, 74), (26, 74)], NOIR_C)  # armure noire
    s.poly([(36, 34), (68, 34), (66, 66), (38, 66)], ACIER_F)
    s.line([(52, 34), (52, 66)], ACIER)
    s.ellipse(36, 4, 68, 36, NOIR_C)  # heaume sans visage
    s.rect(42, 16, 62, 22, NOIR)
    s.line([(44, 19), (60, 19)], SPECTRE, glow=True)  # fente lumineuse
    s.poly([(26, 30), (36, 30), (30, 44), (20, 40)], ACIER)  # épaulières
    s.poly([(68, 30), (78, 30), (84, 40), (74, 44)], ACIER)
    # la chaîne qui le lie à sa cloche
    for k in range(7):
        s.ellipse(8 + k * 4, 48 + (k % 2) * 2, 13 + k * 4, 53 + (k % 2) * 2, ACIER, shade=False)
    s.line([(26, 44), (8, 50)], ACIER_F, width=2)
    s.line([(78, 40), (92, 60)], ACIER, width=3)  # fléau
    s.ellipse(86, 58, 96, 68, ACIER_F)
    return s.render()


def cloche():
    s = Sprite(64, 64)
    s.rect(28, 0, 36, 6, ACIER_F)  # attache
    s.poly([(18, 6), (46, 6), (52, 44), (60, 52), (4, 52), (12, 44)], '#8A6A2A')  # bronze
    s.poly([(22, 10), (34, 10), (30, 44), (16, 44)], '#C89A3A')  # reflet
    s.rect(4, 50, 60, 54, '#6A4E1E')
    s.ellipse(26, 52, 38, 62, '#5A4A3A')  # battant
    s.line([(12, 24), (52, 24)], SPECTRE, glow=True)  # runes
    s.dots([(20, 30), (32, 32), (44, 30)], SPECTRE_C, glow=True)
    return s.render()


# ---------- Chapitre II : les Salles d'embaumement ----------

def momie_garde():
    s = Sprite(48, 48)
    s.rect(18, 34, 23, 46, BANDE_F)
    s.rect(26, 34, 31, 46, BANDE_F)
    s.poly([(14, 16), (34, 16), (33, 36), (15, 36)], BANDE)
    for y in (19, 24, 29, 34):
        s.line([(15, y), (33, y - 2)], BANDE_F)
    s.rect(4, 20, 14, 24, BANDE)
    s.line([(4, 24), (0, 30)], BANDE_F)  # bandelette qui pend
    s.ellipse(16, 2, 32, 18, BANDE)
    s.line([(17, 8), (31, 6)], BANDE_F)
    s.rect(19, 9, 21, 11, GLACE_C, glow=True)
    s.rect(26, 9, 28, 11, GLACE_C, glow=True)
    s.poly([(34, 18), (42, 20), (40, 34)], GLACE_F)  # écharpe de garde
    return s.render()


def embaumeur():
    s = Sprite(48, 48)
    s.rect(18, 36, 23, 46, NOIR_C)
    s.rect(26, 36, 31, 46, NOIR_C)
    s.poly([(14, 18), (34, 18), (36, 38), (12, 38)], CUIR)  # tablier
    s.poly([(18, 22), (30, 22), (30, 36), (18, 36)], CUIR_C)
    s.dots([(21, 26), (26, 30), (23, 33)], FIL)
    s.ellipse(16, 4, 32, 20, '#E8D8C8')
    s.rect(18, 10, 30, 12, NOIR)  # lunettes
    s.dots([(20, 11), (27, 11)], GLACE_C, glow=True)
    s.poly([(14, 4), (34, 4), (30, 0), (18, 0)], NOIR_C)
    s.line([(12, 24), (4, 22)], '#E8D8C8', width=2)
    s.line([(0, 20), (6, 23)], ACIER)  # scalpel
    s.ellipse(36, 20, 44, 30, GLACE, glow=True)  # fiole
    return s.render()


def rat_crypte():
    s = Sprite(32, 32)
    s.ellipse(8, 14, 28, 26, '#6A6458')
    s.ellipse(12, 16, 24, 22, '#8A8274')
    s.ellipse(2, 14, 12, 22, '#6A6458')
    s.rect(4, 16, 5, 17, FIL, glow=True)
    s.dots([(1, 19)], '#F0B0B0')
    s.ellipse(6, 11, 10, 15, '#9A8E80')  # oreille
    s.line([(28, 22), (31, 16), (30, 10)], '#9A8E80')  # queue
    s.line([(12, 26), (11, 29)], '#5A544A')
    s.line([(22, 26), (23, 29)], '#5A544A')
    s.dots([(16, 18), (20, 20)], SPECTRE, glow=True)  # peste
    return s.render()


def assemblage():
    s = Sprite(48, 48)
    s.rect(14, 34, 21, 46, CHAIR_F)
    s.rect(27, 34, 34, 46, '#B89A8A')  # une jambe d'un autre
    s.poly([(10, 14), (38, 14), (40, 36), (8, 36)], CHAIR)
    s.poly([(24, 14), (38, 14), (40, 36), (24, 36)], '#B89A8A')  # moitié d'un autre corps
    s.line([(24, 14), (24, 36)], FIL)
    for y in range(16, 36, 4):
        s.line([(22, y), (26, y + 1)], FIL)
    s.ellipse(14, 0, 30, 15, CHAIR)
    s.rect(17, 6, 19, 8, SPECTRE, glow=True)
    s.rect(24, 6, 26, 8, '#F0D040', glow=True)
    s.line([(14, 10), (30, 6)], FIL)
    s.line([(8, 20), (2, 30)], CHAIR, width=3)
    s.poly([(0, 26), (6, 24), (6, 34), (0, 34)], ACIER)  # hachoir
    s.line([(40, 20), (46, 28)], '#B89A8A', width=3)
    return s.render()


def porte_cercueil():
    s = Sprite(48, 48)
    s.line([(19, 34), (17, 46)], OS, width=2)
    s.line([(28, 34), (30, 46)], OS, width=2)
    s.poly([(22, 0), (44, 4), (46, 38), (26, 40)], '#5A3A2A')  # cercueil sur le dos
    s.poly([(26, 4), (42, 7), (42, 34), (28, 36)], '#7A5238')
    s.line([(34, 8), (34, 30)], ACIER_F)
    s.line([(29, 16), (40, 17)], ACIER_F)
    cotes(s, 14, 20, 26)
    crane(s, 12, 6)
    s.line([(12, 22), (4, 30)], OS, width=2)
    s.rect(0, 28, 6, 32, ACIER_F)
    return s.render()


def liche_novice():
    s = Sprite(48, 48)
    s.poly([(14, 16), (32, 16), (38, 46), (8, 46)], '#2A3A5A')
    s.poly([(18, 20), (28, 20), (30, 44), (16, 44)], '#3A5A8A')
    s.line([(23, 20), (23, 44)], GLACE)
    crane(s, 16, 3, 13, GLACE_C)
    s.poly([(14, 4), (32, 4), (28, -2), (18, -2)], '#3A5A8A')  # capuche
    s.line([(4, 44), (8, 10)], OS_F, width=2)  # bâton
    s.poly([(3, 4), (9, 0), (13, 6), (8, 12)], GLACE, glow=True)
    s.dots([(1, 2), (14, 2), (12, 12)], GLACE_C, glow=True)
    return s.render()


def gruthak():
    s = Sprite(64, 64)
    s.rect(16, 48, 26, 63, CHAIR_F)
    s.rect(38, 48, 48, 63, '#B89A8A')
    s.ellipse(6, 14, 58, 54, CHAIR)  # ventre énorme
    s.ellipse(14, 22, 44, 50, '#B89A8A')
    for x, y0, y1 in ((20, 18, 50), (40, 16, 52), (30, 14, 54)):
        s.line([(x, y0), (x, y1)], FIL)
        for y in range(y0, y1, 5):
            s.line([(x - 2, y), (x + 2, y + 1)], FIL)
    s.ellipse(22, 0, 40, 18, CHAIR)  # petite tête
    s.rect(25, 6, 27, 8, SPECTRE, glow=True)
    s.rect(33, 6, 35, 8, SPECTRE, glow=True)
    s.poly([(25, 12), (36, 12), (34, 16), (27, 16)], '#3A1A1A')
    s.line([(8, 24), (0, 36)], CHAIR, width=4)
    s.line([(0, 30), (2, 44)], ACIER, width=2)  # crochet
    s.line([(56, 24), (63, 34)], '#B89A8A', width=4)
    s.poly([(58, 34), (63, 30), (63, 44), (58, 42)], ACIER)
    return s.render()


def morceau():
    s = Sprite(32, 32)
    s.ellipse(4, 12, 28, 28, CHAIR)
    s.ellipse(8, 14, 20, 24, '#B89A8A')
    s.line([(16, 12), (16, 28)], FIL)
    s.line([(2, 22), (8, 18)], CHAIR, width=2)
    s.dots([(10, 18), (22, 20)], SPECTRE, glow=True)
    s.line([(14, 14), (18, 15)], FIL)
    return s.render()


def matrone():
    s = Sprite(64, 64)
    s.poly([(16, 16), (48, 16), (56, 62), (8, 62)], BANDE)
    for y in range(20, 60, 5):
        s.line([(12, y), (52, y - 3)], BANDE_F)
    s.ellipse(20, 0, 44, 22, BANDE)
    s.line([(20, 8), (44, 4)], BANDE_F)
    s.rect(25, 10, 28, 13, '#E0B040', glow=True)
    s.rect(35, 10, 38, 13, '#E0B040', glow=True)
    s.poly([(18, 0), (46, 0), (40, -4), (24, -4)], '#E0B040')  # diadème
    s.line([(16, 26), (2, 34), (8, 44), (0, 52)], BANDE, width=2)  # bandelettes qui s'envolent
    s.line([(48, 26), (62, 30)], BANDE, width=2)
    return s.render()


def charnier():
    s = Sprite(64, 64)
    s.rect(18, 48, 26, 63, NOIR_C)
    s.rect(38, 48, 46, 63, NOIR_C)
    s.poly([(12, 18), (52, 18), (54, 50), (10, 50)], '#4A4438')
    s.poly([(18, 22), (46, 22), (44, 46), (20, 46)], '#6A6050')
    s.ellipse(20, 0, 44, 22, '#8A8070')
    s.poly([(18, 2), (46, 2), (44, 10), (20, 10)], NOIR_C)  # chapeau de fossoyeur
    s.rect(25, 12, 28, 14, SPECTRE, glow=True)
    s.rect(36, 12, 39, 14, SPECTRE, glow=True)
    s.line([(4, 60), (14, 14)], '#6A4A32', width=2)  # pelle
    s.poly([(0, 56), (8, 56), (8, 63), (0, 63)], ACIER)
    # tas d'os à ses pieds
    s.ellipse(44, 54, 62, 63, OS_F)
    crane(s, 50, 50, 8)
    return s.render()


def recouseur():
    s = Sprite(96, 96)
    s.rect(36, 72, 46, 95, NOIR_C)
    s.rect(54, 72, 64, 95, NOIR_C)
    s.poly([(28, 28), (72, 28), (78, 76), (22, 76)], CUIR)  # tablier taché
    s.poly([(34, 34), (66, 34), (68, 72), (32, 72)], CUIR_C)
    s.dots([(40, 44), (52, 50), (60, 40), (46, 62), (58, 66)], FIL)
    s.ellipse(36, 4, 68, 34, '#D8C8B8')  # tête voûtée
    s.rect(40, 14, 64, 18, NOIR)  # lunettes de chirurgien
    s.ellipse(41, 12, 49, 20, GLACE, glow=True)
    s.ellipse(55, 12, 63, 20, GLACE, glow=True)
    s.poly([(44, 24), (60, 24), (56, 30), (48, 30)], '#3A1A1A')
    # six bras
    for k, (x0, y0, x1, y1) in enumerate(((28, 34, 8, 24), (26, 46, 4, 46), (26, 58, 8, 70),
                                          (72, 34, 90, 22), (74, 46, 94, 46), (74, 58, 90, 72))):
        s.line([(x0, y0), (x1, y1)], '#D8C8B8', width=3)
        s.line([(x1, y1), (x1 + (-4 if x1 < 50 else 4), y1 - 3)], ACIER if k % 2 else FIL, glow=k % 2 == 0)
    s.line([(4, 46), (0, 52)], FIL, glow=True)  # le fil d'argent
    return s.render()


def abomination():
    s = Sprite(64, 64)
    s.rect(14, 48, 24, 63, CHAIR_F)
    s.rect(30, 48, 38, 63, BANDE_F)
    s.rect(44, 48, 52, 63, '#B89A8A')
    s.ellipse(4, 10, 60, 54, CHAIR)
    s.ellipse(30, 14, 58, 50, BANDE)
    s.line([(30, 12), (30, 54)], FIL)
    for y in range(14, 54, 4):
        s.line([(28, y), (32, y + 1)], FIL)
    s.ellipse(8, 0, 26, 18, CHAIR)
    s.ellipse(34, 2, 52, 20, BANDE)
    s.rect(12, 6, 14, 8, SPECTRE, glow=True)
    s.rect(19, 6, 21, 8, SPECTRE, glow=True)
    s.rect(40, 8, 42, 10, GLACE_C, glow=True)
    s.line([(4, 24), (0, 40)], CHAIR, width=4)
    s.line([(60, 24), (63, 40)], BANDE, width=4)
    return s.render()


# ---------- Chapitre III : la Cime de Sarvok ----------

def champion_dechu():
    s = Sprite(48, 48)
    s.rect(17, 34, 22, 46, ACIER_F)
    s.rect(26, 34, 31, 46, ACIER_F)
    s.poly([(12, 16), (36, 16), (36, 36), (12, 36)], '#6A7A8A')
    s.poly([(16, 18), (32, 18), (30, 32), (18, 32)], GLACE_F)
    s.ellipse(15, 2, 33, 18, '#A8B8C8')
    s.rect(17, 8, 31, 10, NOIR)
    s.dots([(20, 9), (26, 9)], SPECTRE, glow=True)
    s.line([(4, 42), (14, 4)], GLACE_C, width=2, glow=True)  # épée de glace
    s.rect(10, 22, 16, 24, ACIER)
    s.poly([(36, 16), (44, 22), (42, 40), (36, 36)], '#4A5A7A')  # cape déchirée
    s.dots([(42, 42), (44, 38)], '#4A5A7A')
    return s.render()


def gardien_glace():
    s = Sprite(48, 48)
    s.rect(16, 34, 22, 46, GLACE_F)
    s.rect(26, 34, 32, 46, GLACE_F)
    s.poly([(10, 14), (38, 14), (40, 36), (8, 36)], GLACE)
    s.poly([(14, 16), (24, 16), (20, 34), (12, 34)], GLACE_C, glow=True)
    s.poly([(16, 0), (32, 0), (34, 14), (14, 14)], GLACE)
    s.rect(18, 6, 30, 8, GLACE_F)
    s.dots([(20, 7), (27, 7)], '#FFFFFF', glow=True)
    s.line([(8, 18), (2, 32)], GLACE, width=3)
    s.poly([(0, 30), (6, 28), (4, 40)], GLACE_C, glow=True)
    s.dots([(40, 6), (44, 12), (6, 4)], GLACE_C, glow=True)
    return s.render()


def ame_liee():
    s = Sprite(32, 32)
    s.poly([(8, 8), (24, 8), (28, 22), (20, 30), (16, 24), (10, 30), (4, 22)], SPECTRE, glow=True)
    s.ellipse(9, 2, 23, 16, SPECTRE_C, glow=True)
    s.rect(12, 7, 14, 9, NOIR)
    s.rect(18, 7, 20, 9, NOIR)
    s.line([(16, 16), (30, 30)], ACIER_F)  # la chaîne vers son maître
    s.dots([(20, 20), (24, 24), (28, 28)], ACIER)
    return s.render()


def necromancien():
    s = Sprite(48, 48)
    s.poly([(14, 16), (32, 16), (38, 46), (8, 46)], NOIR)
    s.poly([(18, 20), (28, 20), (30, 44), (16, 44)], '#2A3A2A')
    s.line([(23, 20), (23, 44)], SPECTRE)
    s.ellipse(16, 3, 30, 18, '#C8D0C0')
    s.poly([(13, 2), (33, 2), (32, 14), (14, 14)], NOIR)
    s.ellipse(17, 6, 29, 16, '#C8D0C0')
    s.dots([(20, 10), (25, 10)], SPECTRE, glow=True)
    s.line([(12, 24), (4, 18)], '#C8D0C0', width=2)
    s.ellipse(0, 10, 8, 18, SPECTRE, glow=True)  # orbe de nécromancie
    crane(s, 1, 11, 6, NOIR)
    return s.render()


def wyrm_os():
    s = Sprite(64, 64)
    s.line([(40, 44), (62, 54)], OS, width=3)  # queue
    s.ellipse(22, 26, 50, 50, OS)  # cage thoracique
    for k in range(5):
        s.line([(26, 30 + k * 4), (46, 30 + k * 4)], OS_F)
    s.line([(24, 32), (10, 14)], OS, width=3)  # cou
    s.poly([(0, 6), (16, 4), (18, 14), (2, 16)], OS)  # crâne de dragon
    s.poly([(0, 14), (10, 14), (6, 20)], OS_F)
    s.rect(10, 7, 12, 9, GLACE_C, glow=True)
    s.poly([(14, 2), (20, -2), (18, 6)], OS_C)  # corne
    s.poly([(30, 28), (40, 2), (56, 6), (48, 30)], NOIR_C)  # aile en lambeaux
    s.line([(40, 2), (44, 28)], OS_F)
    s.line([(50, 6), (48, 28)], OS_F)
    s.line([(28, 50), (26, 62)], OS, width=2)
    s.line([(42, 50), (44, 62)], OS, width=2)
    s.dots([(0, 22), (3, 24), (1, 27)], GLACE_C, glow=True)  # souffle glacé
    return s.render()


def garde_trone():
    s = Sprite(64, 64)
    s.rect(22, 46, 30, 63, ACIER_F)
    s.rect(34, 46, 42, 63, ACIER_F)
    s.poly([(16, 18), (48, 18), (48, 48), (16, 48)], GLACE_F)
    s.poly([(20, 22), (44, 22), (42, 44), (22, 44)], ACIER)
    s.line([(32, 22), (32, 44)], GLACE_C)
    s.ellipse(20, 0, 44, 22, ACIER)
    s.poly([(28, -2), (36, -2), (34, 6), (30, 6)], GLACE_C, glow=True)  # crête
    s.rect(22, 9, 42, 12, NOIR)
    s.dots([(26, 10), (36, 10)], GLACE_C, glow=True)
    s.line([(6, 62), (12, 2)], OS_F, width=2)  # hallebarde
    s.poly([(4, 4), (14, 0), (16, 10), (6, 12)], GLACE, glow=True)
    return s.render()


def vaelith():
    s = Sprite(64, 64)
    s.poly([(4, 4), (60, 4), (62, 62), (2, 62)], GLACE, shade=False)  # bloc de glace
    s.poly([(8, 8), (56, 8), (58, 58), (6, 58)], '#A8DCF0')
    s.rect(24, 44, 30, 58, '#6A7A9A')
    s.rect(34, 44, 40, 58, '#6A7A9A')
    s.poly([(20, 22), (44, 22), (42, 46), (22, 46)], '#8A9AC0')
    s.ellipse(24, 8, 40, 24, '#E8D8D0')
    s.poly([(22, 8), (42, 8), (46, 30), (40, 14), (24, 14), (18, 30)], '#F0F0FF')  # cheveux blancs
    s.dots([(28, 15), (35, 15)], GLACE_F)
    s.line([(14, 54), (22, 18)], '#C8D8F0', width=2)  # épée prise dans la glace
    s.line([(10, 14), (20, 30), (14, 44)], GLACE_C, glow=True)  # fêlures
    s.line([(50, 12), (44, 26)], GLACE_C, glow=True)
    return s.render()


def oeil_necropole():
    s = Sprite(64, 64)
    s.ellipse(4, 8, 60, 56, NOIR_C)
    s.ellipse(10, 16, 54, 48, '#E8F0F0')
    s.ellipse(20, 20, 44, 44, SPECTRE, glow=True)
    s.ellipse(27, 27, 37, 37, NOIR)
    s.dots([(30, 29)], '#FFFFFF', glow=True)
    for x0, y0, x1, y1 in ((4, 30, 0, 16), (60, 30, 64, 14), (32, 56, 28, 63), (16, 52, 6, 62), (48, 52, 58, 62)):
        s.line([(x0, y0), (x1, y1)], OS, width=2)  # vertèbres
    s.line([(12, 12), (24, 18)], FIL)  # veines
    s.line([(52, 12), (42, 18)], FIL)
    return s.render()


def sarvok():
    s = Sprite(96, 96)
    s.poly([(28, 30), (70, 30), (86, 95), (12, 95)], '#1A2A4A')  # grande robe
    s.poly([(36, 36), (62, 36), (70, 90), (28, 90)], '#2A4A7A')
    s.line([(49, 36), (49, 90)], GLACE)
    for y in (48, 62, 76):
        s.line([(34, y), (64, y)], GLACE_F)
    s.ellipse(36, 6, 62, 34, OS)  # crâne
    s.rect(40, 16, 46, 22, GLACE_C, glow=True)
    s.rect(52, 16, 58, 22, GLACE_C, glow=True)
    s.rect(42, 27, 56, 32, OS_F)
    s.poly([(34, 8), (40, -4), (44, 6), (49, -6), (54, 6), (58, -4), (64, 8)], GLACE, glow=True)  # couronne de glace
    s.poly([(18, 28), (34, 26), (36, 40), (14, 42)], NOIR_C)  # épaulières
    s.poly([(64, 26), (80, 28), (84, 42), (62, 40)], NOIR_C)
    s.line([(14, 40), (6, 30)], OS, width=3)  # main levée
    s.ellipse(0, 18, 14, 32, SPECTRE, glow=True)  # magie de la mort
    s.dots([(2, 14), (12, 12), (16, 22)], SPECTRE_C, glow=True)
    s.line([(84, 92), (88, 20)], OS_F, width=3)  # bâton
    s.poly([(80, 8), (88, 0), (96, 8), (88, 22)], GLACE, glow=True)
    return s.render()


# ---------- La Veilleuse et la carte-statut ----------

def ilvane():
    """Ilvane, la dernière Veilleuse : une elfe en armure claire, une lanterne froide."""
    s = Sprite(48, 48)
    s.line([(40, 4), (40, 46)], '#C8C0A0', width=2)  # lance
    s.poly([(37, 4), (40, 0), (43, 4), (40, 10)], GLACE_C, glow=True)
    s.rect(17, 36, 22, 46, '#6A7A9A')
    s.rect(26, 36, 31, 46, '#6A7A9A')
    s.poly([(12, 20), (36, 20), (38, 40), (10, 40)], '#D8E0F0')  # armure claire
    s.poly([(16, 22), (32, 22), (32, 34), (16, 34)], '#A8B8D8')
    s.ellipse(17, 25, 31, 33, '#E0B040', glow=True)  # soleil des Veilleurs
    s.ellipse(15, 4, 33, 22, '#F0D8C8')
    s.poly([(14, 4), (34, 4), (36, 24), (32, 10), (16, 10), (12, 24)], '#F0F0FF')  # cheveux
    s.poly([(12, 10), (8, 6), (14, 13)], '#F0D8C8')  # oreille d'elfe
    s.dots([(19, 13), (27, 13)], GLACE_F)
    s.ellipse(2, 26, 10, 36, GLACE, glow=True)  # lanterne froide
    s.ellipse(4, 28, 8, 34, '#FFFFFF', glow=True)
    s.line([(6, 22), (6, 26)], ACIER_F)
    return s.render()


def carte_larme():
    s = Sprite(32, 32)
    s.poly([(16, 2), (24, 16), (24, 22), (20, 28), (12, 28), (8, 22), (8, 16)], GLACE)
    s.poly([(14, 10), (18, 10), (20, 20), (14, 22)], GLACE_C, glow=True)
    s.dots([(4, 6), (27, 8), (5, 26), (27, 26)], GLACE_C, glow=True)
    return s.render()


SPRITES = {
    'squelette_pont': squelette_pont, 'archer_os': archer_os, 'goule': goule, 'spectre_vent': spectre_vent,
    'porte_cloche': porte_cloche, 'chevalier_nuees': chevalier_nuees, 'sentinelle_pont': sentinelle_pont,
    'jumeau_suaire': jumeau_suaire, 'morwen': morwen, 'sonneur': sonneur, 'cloche': cloche,
    'momie_garde': momie_garde, 'embaumeur': embaumeur, 'rat_crypte': rat_crypte, 'assemblage': assemblage,
    'porte_cercueil': porte_cercueil, 'liche_novice': liche_novice, 'gruthak': gruthak, 'morceau': morceau,
    'matrone': matrone, 'charnier': charnier, 'recouseur': recouseur, 'abomination': abomination,
    'champion_dechu': champion_dechu, 'gardien_glace': gardien_glace, 'ame_liee': ame_liee, 'necromancien': necromancien,
    'wyrm_os': wyrm_os, 'garde_trone': garde_trone, 'vaelith': vaelith, 'oeil_necropole': oeil_necropole, 'sarvok': sarvok,
}

if __name__ == '__main__':
    os.makedirs(DEST, exist_ok=True)
    for name, fn in SPRITES.items():
        fn().save(os.path.join(DEST, f'ennemi_{name}.png'))
    ilvane().save(os.path.join(DEST, 'ilvane.png'))
    carte_larme().save(os.path.join(DEST, 'carte_larme.png'))
    print(len(SPRITES), 'sprites de la Nécropole')
