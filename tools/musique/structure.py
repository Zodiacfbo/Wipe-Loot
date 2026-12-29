"""La bande-son repensée autour du thème original (docs/MUSIQUE.md §12). Tout en rétro, une seule famille.
La signature : trois notes. Elles descendent dans les Profondeurs (ré, do, la), elles montent dans la Nécropole (la, do, ré).
Un chapitre = un seul morceau en deux couches calées : « carte » (sans batterie, presque sans mélodie) et « combat » (batterie, basse, mélodie).
Le hall et le seigneur sont dans famille.py (`hall`, `seigneur`).
Usage : python3 structure.py <dossier> <morceau>   ou   python3 structure.py liste"""
import sys, os
TOUS = ['chap1', 'chap2', 'chap3', 'chap11', 'chap12', 'chap13', 'camp', 'gardien', 'yzhar_', 'sarvok_', 'victoire', 'chute', 'legende']
if sys.argv[1] == 'liste': print('\n'.join(TOUS)); sys.exit()
_ici = os.path.dirname(os.path.abspath(__file__)); _q = sys.argv[2]
_v = open(os.path.join(_ici, 'variations.py')).read(); exec(_v[:_v.index('# ---------- constructions')])
_f = open(os.path.join(_ici, 'famille.py')).read(); exec(_f[_f.index('_fin = finition'):_f.index('globals()[NOM]()')])
S = str.split
fausse = lambda m, d, st: boite(m+.2*np.sin(m*7.3), d, st)      # la boîte à musique fausse, à la force des autres voix
_c = cristal; cristal = egale(lambda m, d, st: lp(_c(m, d, st), 1900))      # le verre, sans son côté perçant
SEC = {luth_simple: 0, boite: .1, cristal: .12, bois: 0}          # l'écho sur une corde pincée s'entend comme une mélodie doublée

BAT.update(
    braise='K0:.66 K6:.42 K10:.34 S4:.24 S12:.32 T14:.22 H0:.03 H2:.055 H4:.03 H6:.055 H8:.03 H10:.055 H11:.02 H12:.03 H14:.055',
    vol='K0:.62 T3:.24 K8:.48 T10:.28 S4:.2 S12:.3 T15:.16 H2:.05 H6:.05 H7:.02 H10:.05 H14:.05',
    sables='K0:.5 T0:.4 D3:.2 D4:.14 T6:.36 T8:.44 D10:.22 S12:.2 D12:.2 D14:.14 G2:.07 G6:.07 G10:.07 G14:.07',
    cortege='T0:.6 K0:.4 T6:.26 S8:.32 T11:.22 S14:.12 K10:.3 H4:.045 H12:.045 G2:.05 G10:.05',
    ronde='K0:.58 S4:.16 K6:.3 S8:.28 H2:.045 H4:.03 H6:.045 H8:.03 H10:.045',
    glacier='K0:.62 K6:.36 K8:.46 S4:.2 S12:.32 H0:.03 H2:.05 H3:.02 H6:.05 H8:.03 H10:.05 H11:.02 H14:.05')
def controle(nom, ch, rows, bar=16):         # chaque mesure commence sur l'accord, et aucune note tenue ne frotte
    for i, row in enumerate(rows):
        pcs = {y % 12 for y in CH[ch[i]][1]}
        for k, (s, d, m) in enumerate(parse([row])):
            if (s == 0 and m % 12 not in pcs) or (d >= 4 and m % 12 not in pcs and ((m-1) % 12 in pcs)): print('  à revoir', nom, i+1, row, ch[i], m)
def frappe(D, nom, b0, n, bar, st, ks, force=1.0, relance=True):
    for b in range(b0, b0+n):
        for x in BAT[nom].split():
            k, g = x[1:].split(':'); k = int(k); g = float(g)*force
            if relance and (b-b0) % 8 == 7 and k >= bar-4 and x[0] in 'KST': continue
            D.add(SONS[x[0]](), b*bar+k, pan={'H': .35, 'G': -.35, 'D': .2, 'R': .15}.get(x[0], 0), gain=g)
            if x[0] in 'KT' and g > .3: ks.append(b*bar+k)
        if relance and (b-b0) % 8 == 7: [D.add(tambour(), b*bar+bar-4+i, pan=(-.2, .2)[i % 2], gain=.16+.08*i) for i in range(4)]

def chapitre(nom, bpm, parties, bat, bar=16, basse=(0, 3, 6, 10, 12), arp=(0, 1, 2, 1), arp_voix=None, arp_g=.05, plus=None, rev=(.2, 2.1), derive=0, ouvre=(400, 1500)):
    """parties : (accords, mélodies du combat, mélodies de la carte, batterie ou non) ; une mélodie = (notes, voix, force, transposition)"""
    bars = sum(len(p[0]) for p in parties); com, F, N, P = (Loop(bpm, bars*bar/16) for _ in range(4)); st = F.step; ks = []; b0 = 0
    for ch, mels, douces, bb in parties:
        for i, c in enumerate(ch):
            r, t = CH[c]; r = bas(33, r); o = (b0+i)*bar; ps = [k for k in basse if k < bar]
            for j, m in enumerate(t):
                for q, dt in ((-1, -.004), (1, .004)): com.add(lp(note('saw', m, bar, st, a=.4, d=.3, s=.8, r=.4, det=dt), 1500), o, pan=max(-1, min(1, .6*q+.2*(j-1))), gain=.06)
            for k, k2 in zip(ps, ps[1:]+[bar]):          # combat : la basse syncopée du thème ; carte : une note tenue
                F.add(note('saw', r, 2.5, st, d=.12, s=.5, cut=500+300*(k == 0), det=.006), o+k, gain=.40); F.add(note('sine', r, 2.5, st, d=.15, s=.6), o+k, gain=.22)
            P.add(sub(r, bar*.55, st), o, gain=.2); P.add(sub(r, bar*.3, st), o+bar*5//8, gain=.13); P.add(lp(note('saw', r+12, bar*.5, st, a=.03, d=.3, s=.5, r=.3), 600), o, gain=.09)
            q = bar//len(arp)
            for j, a in enumerate(arp):
                if a is None: continue
                x = (lambda m: puce(m, st) if arp_voix is None else arp_voix(m, q, st))(t[a % 3]+12*(a//3)+12)
                N.add(x, o+j*q, pan=(-.45, .45)[j % 2], gain=arp_g*(1 if bb else .6)); P.add(x, o+j*q, pan=(-.45, .45)[j % 2], gain=arp_g*1.15)
        for rows, v, g, tr in mels: controle(nom, ch, rows, bar); chant(F, rows, b0, bar, st, g, v, tr=tr, echo=SEC.get(v, .28))
        for rows, v, g, tr in douces: controle(nom+' carte', ch, rows, bar); chant(P, rows, b0, bar, st, g*1.2, v, tr=tr, echo=SEC.get(v, .34))
        if bb: frappe(F, bat, b0, len(ch), bar, st, ks)
        else: [F.add(tambour(), (b0+i)*bar, gain=.5) for i in range(len(ch))]; [F.add(hat(), (b0+i)*bar+k, pan=.35, gain=.04) for i in range(len(ch)) for k in range(2, bar, 4)]; ks += [(b0+i)*bar for i in range(len(ch))]
        b0 += len(ch)
    if plus: plus(com, st, [c for p in parties for c in p[0]])
    c1 = Loop(bpm, bars*bar/16); c1.buf = com.buf+N.buf; pompe(c1, ks, .32, .26); c1.buf = c1.buf+F.buf; c2 = Loop(bpm, bars*bar/16); c2.buf = com.buf+P.buf
    reverb(c1, *rev); reverb(c2, rev[0]+.1, rev[1]+.6)
    if derive:
        n = c1.L; u = 2*np.pi*np.arange(n)/n; pos = np.arange(n)+derive*SR*np.sin(9*u)
        for c in (c1, c2): c.buf = np.stack([np.interp(pos, np.arange(n), x, period=n) for x in c.buf])
    finition(c1.buf, 's_'+nom, .13); finition(c2.buf, 's_'+nom+'_carte', .085)

def grille(ch, mels, i): return ch[:4], [([r for r in rows[:4]], *o) for rows, *o in mels]

# ---------- les Profondeurs : les trois notes descendent ----------
def chap1():        # Les Profondeurs ardentes, ré mineur, 112 : les notes du thème, courtes et martelées
    A, B, C = S('Dm Dm Bb C Dm Dm Gm A'), S('Bb C Am Dm Gm Dm Bb A'), S('Gm Dm C Bb Gm Dm A A')
    a = ['74 - 72 69 - - - -', '. . 69 72 74 - 77 -', '77 - 74 70 - - - -', '72 - 70 67 - - 72 -', '74 - 72 69 - - - -', '. . 69 72 74 - 77 -', '79 - 77 74 - - 70 -', '69 - 73 - 76 - - -']
    b = ['77 - - - 74 - 70 -', '76 - - - 72 - 67 -', '72 - - - 69 - 76 -', '74 - - - - - . .', '74 - - - 79 - 77 -', '77 - - - 74 - 69 -', '70 - - - 74 - 77 -', '76 - - - 73 - - -']
    c = ['79 - 77 74 - - - -', '. . 69 74 77 - - -', '76 - 74 72 - - - -', '. . 70 74 77 - - -', '79 - 77 74 - - 70 -', '69 - - - 74 - - -', '73 - - - 76 - - -', '69 - - - . . . .']
    gr, vx = [r if i in (0, 2, 4, 6) else '. . . . . . . .' for i, r in enumerate(c)], [r if i in (1, 3, 5, 7) else '. . . . . . . .' for i, r in enumerate(c)]
    m1 = ['74 - - - 72 - - -', '69 - - - - - . .']+['. . . . . . . .']*6
    cl = lambda F, st, ch: glas(F, range(0, len(ch), 8), .12)
    chapitre('chap1', 112, [(A[:4], [], [(m1[:4], voix_B, .13, 0)], True), (A, [(a, voix_B, .27, 0)], [], True), (B, [(b, voix_B, .26, 0)], [(b, voix_B, .12, 0)], True), (C, [(gr, grave, .27, -12), (vx, voix_B, .25, 0)], [], True),
        (A, [(a, voix_B, .26, 0), (a, grave, .11, -12)], [(m1, grave, .16, -12)], True), (B, [(b, voix_B, .26, 0)], [(b, voix_B, .12, 0)], True), (S('Gm Gm A A'), [], [], False)], 'braise', plus=cl)
def chap2():        # L'Aire de Vhaeryx, sol mineur, 108 : la flûte dans le vent, des arpèges qui tournent
    A, B, C = S('Gm F Eb Bb Cm Gm D D'), S('Eb F Gm Gm Eb F D D'), S('Eb Bb F Gm Eb Bb D D')
    a = ['79 - - - 77 - 74 -', '77 - - - 72 - 69 -', '75 - - - 74 - 70 -', '74 - - - - - 70 -', '72 - 75 - 79 - 77 -', '74 - - - 79 - 82 -', '81 - - - 78 - 74 -', '78 - - - - - . .']
    b = ['79 - 77 - 75 - 74 -', '77 - - - 72 - - -', '74 - 77 - 79 - 82 -', '79 - - - 74 - - -', '75 - 79 - 82 - 79 -', '81 - - - 77 - 72 -', '74 - - - 78 - 81 -', '78 - - - 74 - - -']
    c = ['70 - - - 75 - - -', '74 - - - 70 - 65 -', '69 - - - 72 - 77 -', '74 - - - - - . .', '79 - 77 - 75 - 74 -', '77 - - - 74 - - -', '78 - - - 81 - 78 -', '74 - - - . . . .']
    m1 = ['79 - - - 77 - - -', '. . . . 72 - - -', '. . . . . . . .', '70 - - - - - . .']
    chapitre('chap2', 108, [(A[:4], [], [(m1, flute, .13, 0)], True), (A, [(a, flute, .26, 0)], [], True), (B, [(b, voix_B, .24, 0)], [], True), (C, [(c, grave, .24, -12)], [(c, flute, .13, 0)], True), (A, [(a, flute, .25, 0), (a, grave, .10, -12)], [], True), (B, [(b, voix_B, .24, 0)], [(b, flute, .11, 0)], True), (S('Cm Cm D D'), [], [], False)],
        'vol', arp=[0, 2, 1, 3, 2, 4, 1, 2], arp_g=.045, plus=lambda F, st, ch: vent(F, .022, 1100), rev=(.25, 2.5))
def chap3():        # Les Sables d'Irem, ré oriental, 100 : le luth et les tambours du désert, qui se désaccordent un peu
    A, B, C = S('D D Eb D Gm Cm D D'), S('Gm D Eb D Gm Cm Eb D'), S('Gm Cm Gm D Eb Cm D D')
    a = ['74 - 72 69 - - 66 -', '69 - 70 69 66 - - -', '70 - - 67 - - 75 -', '74 - - - - - . .', '79 - 77 74 - - 70 -', '72 - 75 72 - - 67 -', '69 - 70 69 66 - 69 -', '74 - - - - - . .']
    b = ['70 - - - 74 - 79 -', '78 - - 75 74 - - -', '75 - - - 79 - 75 -', '74 - - 72 69 - - -', '70 - 74 - 79 - - -', '75 - - - 72 - 67 -', '70 - - - 67 - 75 -', '74 - - - - - . .']
    c = ['74 - - - 79 - - -', '75 - - - 72 - - -', '74 - 70 - 67 - - -', '69 - - - 66 - - -', '67 - 70 - 75 - - -', '79 - - - 75 - 72 -', '74 - - 75 74 - 72 -', '69 - - - . . . .']
    m1 = ['74 - 72 69 - - - -', '. . . . . . . .', '70 - - 67 - - - -', '. . . . . . . .']
    chapitre('chap3', 100, [(A[:4], [], [(m1, luth_simple, .15, 0)], True), (A, [(a, luth_simple, .27, 0)], [], True), (B, [(b, anche, .23, 0)], [], True), (C, [(c, flute, .23, 0)], [(c, flute, .13, 0)], True), (A, [(a, luth_simple, .27, 0)], [(m1*2, luth_simple, .14, 0)] if False else [], True), (S('Gm Gm D D'), [], [], False)],
        'sables', basse=(0, 6, 10), arp=[0, None, 1, 2, None, 1, 2, None], arp_voix=luth_simple, arp_g=.045, plus=lambda F, st, ch: vent(F, .022, 700, 4), derive=.0010)

# ---------- la Nécropole : le thème à l'envers, les trois notes montent ----------
def chap11():       # Nécropole I, la mineur, 96 : la cloche, une voix grave, le chœur qui répond
    A, B, C = S('Am Am F G Dm Am E E'), S('F G Am Am F G E E'), S('Dm Am F C Dm Am E E')
    a = ['69 - 72 - 74 - - -', '76 - - - 72 - 69 -', '77 - - - 72 - 69 -', '71 - 74 - 79 - - -', '77 - - - 74 - 69 -', '72 - - - 76 - 72 -', '71 - - - 68 - 71 -', '76 - - - - - . .']
    b = ['72 - - - 77 - - -', '74 - - - 79 - - -', '76 - - - 72 - - -', '69 - 72 - 74 - 76 -', '77 - - - 76 - 72 -', '74 - - - 71 - 67 -', '68 - - - 71 - 76 -', '80 - - - 76 - - -']
    c = ['74 - - - 77 - - -', '76 - - - 72 - - -', '77 - 76 - 72 - 69 -', '67 - - - 72 - 76 -', '74 - 72 - 69 - - -', '72 - - - 76 - 81 -', '80 - - - 76 - 71 -', '76 - - - . . . .']
    m1 = ['69 - 72 - 74 - - -', '. . . . . . . .', '. . . . . . . .', '71 - - - - - . .']
    cl = lambda F, st, ch: [F.add(cloche(57 if ch[b] not in ('E', 'F') else 52 if ch[b] == 'E' else 53), b*16, pan=-.2, gain=.09) for b in range(0, len(ch), 4)]
    chapitre('chap11', 96, [(A[:4], [], [(m1, anche, .13, 0)], True), (A, [(a, anche, .25, 0)], [], True), (B, [(b, choeur, .22, 0)], [(b, choeur, .12, 0)], True), (C, [(c, voix_B, .24, 0)], [], True), (A, [(a, anche, .24, 0), (a, grave, .10, -12)], [(a, boite, .10, 0)], True), (S('F G E E'), [], [], False)],
        'cortege', basse=(0, 6, 10), arp=[0, None, 2, None, 1, None, 2, None], arp_g=.055, plus=cl, rev=(.27, 2.8))
def chap12():       # Nécropole II, ré mineur, valse à 108 : l'orgue de rue du Recouseur et sa boîte à musique
    A, B, C = S('Dm Gm C F Bb Gm A A'), S('Bb C Dm Dm Gm Dm A A'), S('F C Gm Dm Bb F A A')
    a = ['69 - 72 - 74 -', '70 - 74 - 79 -', '76 - - - 72 -', '69 - 72 - 77 -', '74 - - - 70 -', '67 - 70 - 74 -', '73 - - - 76 -', '69 - - - . .']
    b = ['77 - 74 - 70 -', '76 - 72 - 67 -', '69 - 74 - 77 -', '74 - - - - -', '79 - 77 - 74 -', '77 - 74 - 69 -', '73 - 76 - 81 -', '76 - - - . .']
    c = ['77 - - - 72 -', '76 - - - 67 -', '74 - 70 - 67 -', '69 - - - 74 -', '74 - 77 - 82 -', '81 - - - 77 -', '76 - 73 - 69 -', '73 - - - . .']
    m1 = ['69 - 72 - 74 -', '. . . . . .', '. . . . . .', '69 - - - . .']
    chapitre('chap12', 108, [(A[:4], [], [(m1, boite, .15, 0)], True), (A, [(a, musette, .24, 0)], [], True), (B, [(b, boite, .26, 0)], [(b, boite, .13, 0)], True), (C, [(c, grave, .24, -12)], [], True), (A, [(a, musette, .23, 0), (a, grave, .10, -12)], [(a, boite, .12, 0)], True), (B, [(b, voix_B, .23, 0)], [], True), (C, [(c, musette, .22, 0)], [(c, boite, .12, 0)], True), (S('Gm Gm A A'), [], [], False)],
        'ronde', bar=12, basse=(0, 6), arp=[None, 1, 2], arp_g=.075)
def chap13():       # Nécropole III, mi mineur, 104 : le verre et la glace, la plus électro
    A, B, C = S('Em Em C D Am Em B B'), S('C D Em Em C Am B B'), S('Am Em C G Am Em B B')
    a = ['71 - 74 - 76 - - -', '79 - - - 76 - 71 -', '72 - - - 76 - 79 -', '78 - - - 74 - 69 -', '72 - 76 - 81 - - -', '79 - - - 76 - - -', '75 - - - 78 - 75 -', '71 - - - - - . .']
    b = ['76 - - - 79 - - -', '78 - - - 74 - - -', '76 - 74 - 71 - - -', '71 - 74 - 76 - 79 -', '79 - - - 76 - 72 -', '72 - - - 76 - 81 -', '78 - - - 75 - 71 -', '78 - - - . . . .']
    c = ['76 - - - 72 - - -', '71 - - - 76 - - -', '79 - 76 - 72 - - -', '74 - - - 71 - - -', '72 - - - 76 - 81 -', '79 - - - 76 - 71 -', '75 - - - 78 - - -', '71 - - - . . . .']
    m1 = ['71 - 74 - 76 - - -', '. . . . . . . .', '. . . . . . . .', '74 - - - - - . .']
    chapitre('chap13', 104, [(A[:4], [], [(m1, cristal, .15, 0)], True), (A, [(a, cristal, .26, 0)], [], True), (B, [(b, voix_B, .23, 0)], [], True), (C, [(c, choeur, .22, 0)], [(c, choeur, .12, 0)], True), (A, [(a, cristal, .26, 0), (a, grave, .11, -12)], [(a, cristal, .12, 0)], True), (S('C D B B'), [], [], False)],
        'glacier', arp=[2, 3, 4, 3, 2, 4, 3, 1], arp_voix=boite, arp_g=.06, plus=lambda F, st, ch: vent(F, .018, 1500), rev=(.28, 2.8))

# ---------- les moments ----------
def camp():         # le feu de camp, 72 : les mêmes trois notes sur des accords majeurs, elles deviennent tendres
    A, B = S('Bb F Gm Dm Bb F C F'), S('Dm Bb C F Dm Bb C C')
    a = ['74 - - - - - 72 -', '69 - - - - - . .', '70 - - - - - 74 -', '69 - - - - - . .', '74 - - - - - 77 -', '77 - - - 76 - 72 -', '67 - - - 72 - 74 -', '72 - - - - - . .']
    b = ['74 - - - 77 - - -', '74 - - - 70 - - -', '72 - - - 76 - - -', '77 - - - 72 - - -', '74 - - - 69 - - -', '70 - - - 74 - - -', '72 - - - 67 - - -', '76 - - - - - . .']
    controle('camp a', A, a); controle('camp b', B, b); ch = A+B+A; F, N = Loop(72, 24), Loop(72, 24); st = F.step
    for i, c in enumerate(ch):
        r, t = CH[c]; r = bas(33, r); o = i*16; F.add(sub(r, 11, st), o, gain=.34)
        for j, m in enumerate(t): N.add(nappe(m, 16, st, 300, 1100), o, pan=(-.55, 0, .55)[j], gain=.075)
        for j, k in enumerate((0, 1, 2, 3, 2, 1)): N.add(luth_simple(t[k % 3]+12*(k//3), 3, st), o+2+j*2, pan=(-.4, .4)[j % 2], gain=.06)
        F.add(tambour(), o, gain=.26); F.add(tambour(), o+3, gain=.15)
    for rows, b0, g, v, tr in ((a, 0, .24, flute, 0), (b, 8, .24, grave, -12), (a, 16, .22, flute, 0), (a, 16, .13, boite, 12)): chant(F, rows, b0, 16, st, g, v, tr=tr, echo=SEC.get(v, .3))
    rg = np.random.default_rng(11)          # le bois qui crépite
    for _ in range(150): n = int(rg.uniform(.004, .014)*SR); x = hp(rg.standard_normal(n), 1500)*np.exp(-np.arange(n)/(n/4)); F.add(lp(x, 6000), rg.uniform(0, 24*16-1), pan=rg.uniform(-.6, .6), gain=rg.uniform(.02, .1))
    F.buf = F.buf+N.buf; reverb(F, .28, 2.8); finition(F.buf, 's_camp', .1)
def gardien():      # un gardien barre la route, 96 : les trois notes passent dans la basse, énormes
    A, B = S('Dm Dm Gm Gm Bb C A A'), S('Gm Dm Eb Dm Gm Dm A A')
    a = ['69 - - - 74 - - -', '77 - 76 - 74 - - -', '70 - - - 74 - - -', '79 - 77 - 74 - - -', '77 - - - 74 - 70 -', '72 - - - 76 - - -', '76 - 73 - 69 - - -', '73 - - - . . . .']
    b = ['74 - - - 70 - 67 -', '69 - - - 65 - - -', '67 - - - 70 - 75 -', '74 - - - - - . .', '79 - - - 77 - 74 -', '77 - - - 74 - 69 -', '73 - - - 76 - 73 -', '69 - - - . . . .']
    controle('gardien a', A, a); controle('gardien b', B, b); ch = A[:4]+A+B+A+S('Gm Gm A A'); n = len(ch); F, N = Loop(96, n), Loop(96, n); st = F.step; ks = []
    for i, c in enumerate(ch):
        r, t = CH[c]; r = bas(31, r); o = i*16
        for k, dk, dm in ((0, 5, 12), (6, 2, 10), (8, 6, 7), (14, 2, 7)): F.add(lp(note('saw', r+dm, dk, st, a=.006, d=.2, s=.6, det=.007), 950), o+k, gain=.36); F.add(sub(r, dk, st), o+k, gain=.2)
        for j, m in enumerate(t): N.add(nappe(m, 16, st, 350, 1300), o, pan=(-.55, 0, .55)[j], gain=.07)
        if 4 <= i < n-4:
            for k in range(0, 16, 4): N.add(puce(t[(0, 2, 1, 2)[k//4]]+12, st), o+k+2, pan=(-.4, .4)[(k//4) % 2], gain=.065)
    frappe(F, 'lourd', 0, n-4, 16, st, ks, .85); [F.add(tambour(), (n-4+i)*16+k, gain=g) for i in range(4) for k, g in ((0, .7), (3, .3), (10, .35), (12, .5))]; glas(F, (0, 20), .13)
    for rows, b0, g, v, tr in ((a, 4, .32, voix_B, 0), (b, 12, .30, choeur, 0), (b, 12, .17, grave, -12), (a, 20, .31, voix_B, 0), (a, 20, .15, grave, -12)): chant(F, rows, b0, 16, st, g, v, tr=tr, echo=.25)
    pompe(N, ks, .32, .28); F.buf = F.buf+N.buf; reverb(F, .2, 2.2); finition(F.buf, 's_gardien', .13)
def rage(ch, bpm, mels=()):      # la couche « déchaîné », calée sur la même boucle
    D = Loop(bpm, len(ch)); st = D.step
    for b, c in enumerate(ch):
        r, t = CH[c]; r = bas(31, r); o = b*16
        for k in (0, 6, 8, 14): D.add(kick(.5), o+k, gain=.55)
        for k in (4, 12): D.add(lp(snare(), 5000), o+k, gain=.4)
        for k in range(16): D.add(hat(), o+k, pan=.3, gain=.05 if k % 4 == 2 else .025)
        for k in range(0, 16, 2):
            D.add(note('saw', r+(12 if k in (6, 14) else 0), 1.4, st, a=.004, d=.09, s=.5, r=.06, cut=800, det=.007), o+k, gain=.24); D.add(tambour(), o+k, gain=.4 if k % 6 == 0 else .18)
            for i, m in enumerate(t): D.add(note('square', m, 1.2, st, duty=.25, a=.004, d=.08, s=.3, r=.05, cut=1700), o+k, pan=(-.5, 0, .5)[i], gain=.055 if k % 6 == 0 else .03)
    for rows, b0, g, v, tr in mels: chant(D, rows, b0, 16, st, g, v, tr=tr, echo=.2)
    reverb(D, .13, 1.4); return D.buf/_rms(D.buf)
def yzhar_():       # le dieu endormi, 72 : le thème en morceaux, avec des trous et des notes qui glissent ; le Corps se réveille et le thème se recompose
    A, C = S('Dm Dm Eb Dm Gm Eb A A'), S('Dm Eb Gm A Dm Bb Eb A'); ch = A+O.A_DM*2+C
    a = ['74 - - - - - 72 -', '. . 69 - - - - -', '70 - - - - - 75 -', '74 - - - . . . .', '67 - - - 70 - 74 -', '75 - - - - - 74 -', '73 - - - - - . .', '. . . . 69 - - -']
    troue = ['74 - - - 72 - . .', '. . . . 69 - 65 -', '67 - . . 74 - . .', '69 - - - . . . .', '77 - 76 - . . 72 -', '. . . . 70 - . .', '70 - 74 - 79 - - -', '76 - - - . . . .']
    c = ['69 - - - 74 - - -', '75 - - - 79 - - -', '74 - - - 70 - 67 -', '69 - - - 73 - - -', '77 - - - 74 - - -', '77 - - - 74 - 70 -', '75 - - - 70 - 67 -', '69 - - - . . . .']
    controle('yzhar a', A, a); controle('yzhar c', C, c); F, N = Loop(72, 24), Loop(72, 24); st = F.step
    for i, h in enumerate(ch):
        r, t = CH[h]; r = bas(31, r); o = i*16; F.add(sub(r, 14, st), o, gain=.36); F.add(grogne(r, 16, st), o, gain=.1)
        for j, m in enumerate(t): N.add(choeur(m, 15, st), o, pan=(-.55, 0, .55)[j], gain=.045); N.add(nappe(m, 16, st, 250, 900), o, pan=(.5, 0, -.5)[j], gain=.05)
        F.add(tambour(), o, gain=.6); F.add(tambour(), o+3, gain=.35)
        if i % 4 == 3: F.add(tambour(), o+10, pan=-.2, gain=.3); F.add(tambour(), o+13, pan=.2, gain=.4)
    for rows, b0, g, v, tr in ((a, 0, .24, choeur, 0), (a, 0, .14, grave, -12), (troue, 8, .25, fausse, 0), (troue, 8, .10, voix_B, -12), (c, 16, .22, grave, -12), (c, 16, .15, choeur, 0)): chant(F, rows, b0, 16, st, g, v, tr=tr, echo=.3)
    vent(F, .02, 500, 3); F.buf = F.buf+N.buf; reverb(F, .3, 3.2); n = F.L; u = 2*np.pi*np.arange(n)/n; pos = np.arange(n)+.0022*SR*np.sin(9*u); F.buf = np.stack([np.interp(pos, np.arange(n), x, period=n) for x in F.buf]); calme = F.buf/_rms(F.buf)
    finition(calme, 's_yzhar'); finition(.7*calme+.9*rage(ch, 72, [(a, 0, .14, voix_B, 0), (O.T_PROF, 8, .17, voix_B, 0), (c, 16, .14, voix_B, 0)]), 's_yzhar_forte', .15)
def sarvok_():      # l'Archiliche, 92 : l'orgue joue le thème à l'envers ; à la fin, le thème et son reflet jouent ensemble
    A, B = S('Dm C Bb A Dm C Eb A'), S('Gm Dm Bb F Gm Eb A A'); ch = A+B+O.A_DM*2+A
    a = ['69 - 72 - 74 - - -', '67 - 72 - 76 - - -', '70 - 74 - 77 - - -', '76 - - - 73 - - -', '74 - 76 - 77 - 81 -', '79 - - - 76 - 72 -', '75 - - - 79 - 75 -', '73 - - - - - . .']
    b = ['74 - - - 70 - - -', '69 - - - 74 - - -', '77 - - - 74 - - -', '72 - - - 69 - - -', '74 - - - 79 - - -', '75 - - - 70 - - -', '73 - - - 76 - - -', '81 - - - - - - -']
    reflet = ['69 - 72 - 74 - - -', '70 - 72 - 74 - - -', '67 - 70 - 74 - - -', '69 - 73 - 76 - - -', '74 - 76 - 77 - - -', '70 - 74 - 77 - - -', '74 - - - 70 - - -', '73 - 76 - 81 - - -']
    controle('sarvok a', A, a); controle('sarvok b', B, b); controle('reflet', O.A_DM*2, reflet); orgue2 = egale(orgue)
    F, N = Loop(92, 32), Loop(92, 32); st = F.step; ks = []
    for i, h in enumerate(ch):
        r, t = CH[h]; r = bas(31, r); o = i*16
        for k, d in ((0, 6), (6, 4), (10, 6)): F.add(sub(r, d*.9, st), o+k, gain=.36); F.add(note('saw', r, d*.8, st, a=.008, d=.15, s=.5, cut=480, det=.006), o+k, gain=.2)
        for j, m in enumerate(t): N.add(orgue(m, 15, st), o, pan=(-.5, 0, .5)[j], gain=.05); N.add(nappe(m, 16, st, 300, 1200), o, pan=(.5, 0, -.5)[j], gain=.05)
        if i >= 8:
            for j, k in enumerate((2, 3, 4, 3, 2, 4, 3, 1)): N.add(boite(t[k % 3]+12*(k//3), 2, st), o+j*2, pan=(-.45, .45)[j % 2], gain=.05)
    frappe(F, 'lourd', 0, 8, 16, st, ks, .8); frappe(F, 'glacier', 8, 24, 16, st, ks, .8); [F.add(cloche(50), b*16, gain=.08) for b in (0, 8, 16, 24)]
    for rows, b0, g, v, tr in ((a, 0, .24, orgue2, 0), (b, 8, .22, choeur, 0), (b, 8, .12, orgue2, 0), (O.T_PROF, 16, .26, grave, -12), (reflet, 16, .19, orgue2, 0), (a, 24, .22, orgue2, 0), (a, 24, .14, choeur, -12)): chant(F, rows, b0, 16, st, g, v, tr=tr, echo=.22)
    vent(F, .016, 1400); pompe(N, ks, .3, .26); F.buf = F.buf+N.buf; reverb(F, .28, 2.8); calme = F.buf/_rms(F.buf)
    finition(calme, 's_sarvok'); finition(.85*calme+.75*rage(ch, 92, [(a, 0, .08, voix_B, 0), (O.T_PROF, 16, .10, voix_B, 0)]), 's_sarvok_forte', .15)
# ---------- les airs courts : les trois notes montent pour la victoire, descendent pour la chute ----------
def victoire(): air('s_victoire', 112, 3.25, [(0, 2, 69, .2, voix_B), (2, 2, 72, .21, voix_B), (4, 4, 74, .24, voix_B), (8, 3, 76, .21, voix_B), (11, 3, 79, .22, voix_B), (14, 2, 76, .2, voix_B), (16, 14, 81, .24, voix_B), (16, 14, 78, .12, carre), (16, 14, 62, .14, choeur)], [(0, 8, 'Bb'), (8, 8, 'C'), (16, 16, 'D')], lambda F, st: [F.add(tambour(), k, gain=.45) for k in (0, 4, 8, 14, 16)]+[F.add(boite(m, 2, st), 18+i*2, pan=.3, gain=.1) for i, m in enumerate((81, 84, 86))])
def chute(): air('s_chute', 72, 2.5, [(0, 4, 74, .22, voix_B), (4, 4, 72, .21, voix_B), (8, 6, 69, .2, voix_B), (14, 2, 67, .16, voix_B), (16, 14, 62, .22, grave)], [(0, 8, 'Dm'), (8, 8, 'A'), (16, 14, 'Dm')], lambda F, st: [F.add(tambour(), k, gain=g) for k, g in ((0, .4), (8, .35), (16, .6), (19, .3))]+[F.add(cloche(50), 16, gain=.14)])
def legende(): air('s_legende', 108, 3.5, [(2*i, 2, m, .14+.01*i, boite) for i, m in enumerate((62, 66, 69, 74, 78, 81, 86))]+[(14, 3, 69, .2, voix_B), (17, 3, 72, .21, voix_B), (20, 12, 74, .24, voix_B), (14, 18, 62, .16, choeur), (16, 16, 78, .1, carre)], [(0, 8, 'G'), (8, 6, 'A'), (14, 18, 'D')], lambda F, st: [F.add(boite(m, 2, st), 20+2*i, pan=(-.5, .5)[i % 2], gain=.09) for i, m in enumerate((81, 86, 90, 93))]+[F.add(tambour(), 14, gain=.5), F.add(tambour(), 20, gain=.6)])
globals()[_q]()
