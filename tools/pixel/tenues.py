# Les tenues des héros (progression, lot 2, docs/PROGRESSION.md §4.2) : un changement de couleurs, sans redessin.
#
# Pour chaque sprite de héros (et ses 4 images d'animation), on cherche les deux teintes de tissu les plus
# présentes (hors peau, contours, yeux et flammes) : la principale et la secondaire. Elles prennent les couleurs
# de la tenue ; les gris (métal, cuir terne) prennent la teinte du métal de la tenue. La même table de couleurs
# est appliquée au sprite fixe et à sa planche animée, pour qu'ils ne diffèrent jamais.
#
# Sortie : public/assets/tenue_<tenue>_<fichier>.png et anim_tenue_<tenue>_<fichier>.png,
# et tenue_<tenue>_leg_<fichier>.png pour le héros qui porte son légendaire (animations.py écrit leg_<fichier>.png).
# À relancer après tout changement d'un sprite de héros (animations.py), depuis la racine du dépôt :
#     python3 tools/pixel/tenues.py
import colorsys
import os
from PIL import Image

DEST = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'assets')

# Les sprites de héros (le fichier, sa classe) : formes du Druide et Forme d'Ombre du Prêtre comprises.
HEROS = {
    'guerrier': 'guerrier', 'mage': 'mage', 'paladin': 'paladin', 'voleur': 'voleur', 'chasseur': 'chasseur',
    'pretre': 'pretre', 'pretre_ombre': 'pretre', 'demoniste': 'demoniste', 'chaman': 'chaman',
    'druide': 'druide', 'druide_ours': 'druide', 'druide_felin': 'druide', 'druide_astrale': 'druide',
}

# Une tenue : (teinte en degrés, saturation, valeur plancher) pour le tissu principal, puis le secondaire,
# puis (teinte, saturation) du métal.
TENUES = {
    'braise':  ((4, .78, 0), (24, .62, 0), (24, .45)),
    'ecaille': ((160, .38, 0), (42, .18, .25), (42, .14)),
    'sable':   ((36, .62, 0), (174, .58, 0), (44, .55)),
    'glas':    ((228, .3, .04), (32, .62, .08), (36, .4)),
    'suture':  ((24, .38, .18), (354, .72, 0), (26, .18)),
    'givre':   ((200, .48, .15), (210, .06, .3), (205, .08)),
    'or':      ((40, .06, .55), (45, .72, .1), (45, .6)),
}

# Retouches par classe (décembre 2026, après la maquette) :
# - le Guerrier est déjà rouge : sa Braise est cuivre et rouge sombre, pour se distinguer de la tenue d'origine ;
# - le Paladin est doré : sa Braise garde du cuivre sur l'armure, le rouge passe sur le tissu ;
# - le Voleur est très sombre : ses tenues sont éclaircies (« lift »), sinon elles se confondent.
RETOUCHES = {
    ('guerrier', 'braise'): ((22, .75, .1), (356, .7, 0), (22, .5)),
    ('paladin', 'braise'): ((24, .62, .1), (2, .72, 0), (22, .45)),
}
LIFT = {'voleur': .24, 'pretre_ombre': .12, 'demoniste': .06}


def hsv(p):
    return colorsys.rgb_to_hsv(p[0] / 255, p[1] / 255, p[2] / 255)


def is_skin(h, s, v):
    return 0.04 <= h <= 0.11 and 0.2 <= s <= 0.55 and v >= 0.6


def colors(img):
    """Les couleurs visibles d'une image, avec leur nombre de pixels."""
    return [(n, p[:3]) for n, p in img.convert('RGBA').getcolors(1 << 16) if p[3] > 0]


def fabric_hues(cols):
    """Les deux tranches de teinte (de 30°) les plus présentes dans le tissu."""
    buckets = {}
    for n, p in cols:
        h, s, v = hsv(p)
        if s < 0.22 or v < 0.12 or is_skin(h, s, v):
            continue
        k = int(h * 12) % 12
        buckets[k] = buckets.get(k, 0) + n
    order = sorted(buckets, key=lambda k: -buckets[k])
    return (order[0] if order else None), (order[1] if len(order) > 1 else None)


def palette_map(base_cols, all_cols, tenue, nom, classe):
    """La table de couleurs (ancienne → nouvelle) d'un sprite pour une tenue."""
    (ph, ps, pv), (sh, ss, sv), (mh, ms) = RETOUCHES.get((classe, tenue), TENUES[tenue])
    lift = LIFT.get(nom, LIFT.get(classe, 0))
    prim, sec = fabric_hues(base_cols)
    table = {}
    for _, p in all_cols:
        h, s, v = hsv(p)
        if v < 0.12 or is_skin(h, s, v):
            continue
        k = int(h * 12) % 12
        if s < 0.22:  # métal, tissu gris
            nh, ns, nv = mh / 360, ms * (0.5 + s * 2), v
        elif k == prim:
            nh, ns, nv = ph / 360, ps * min(1, s / .6 + .3), pv + (1 - pv) * v
        elif sec is not None and (k == sec or abs(k - sec) == 1):
            nh, ns, nv = sh / 360, ss * min(1, s / .6 + .3), sv + (1 - sv) * v
        else:
            continue  # yeux, flammes, gemmes : gardés
        nv = lift + (1 - lift) * nv
        r, g, b = colorsys.hsv_to_rgb(nh % 1, max(0, min(1, ns)), max(0, min(1, nv)))
        table[p] = (round(r * 255), round(g * 255), round(b * 255))
    return table


def apply(img, table):
    img = img.convert('RGBA')
    px = img.load()
    for y in range(img.size[1]):
        for x in range(img.size[0]):
            r, g, b, a = px[x, y]
            if a and (r, g, b) in table:
                px[x, y] = (*table[(r, g, b)], a)
    return img


if __name__ == '__main__':
    for nom, classe in HEROS.items():
        fixe = Image.open(os.path.join(DEST, f'{nom}.png'))
        anim = Image.open(os.path.join(DEST, f'anim_{nom}.png'))
        base = colors(fixe)
        tout = base + colors(anim)
        for tenue in TENUES:
            table = palette_map(base, tout, tenue, nom, classe)
            apply(fixe, table).save(os.path.join(DEST, f'tenue_{tenue}_{nom}.png'))
            apply(anim, table).save(os.path.join(DEST, f'anim_tenue_{tenue}_{nom}.png'))
            # le héros avec son légendaire (lot 3) : la même table, l'arme garde ses couleurs
            leg = os.path.join(DEST, f'leg_{nom}.png')
            if os.path.exists(leg):
                apply(Image.open(leg), table).save(os.path.join(DEST, f'tenue_{tenue}_leg_{nom}.png'))
                apply(Image.open(os.path.join(DEST, f'anim_leg_{nom}.png')), table).save(os.path.join(DEST, f'anim_tenue_{tenue}_leg_{nom}.png'))
    print(f'{len(HEROS)} héros × {len(TENUES)} tenues')
