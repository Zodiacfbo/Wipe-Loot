"""La famille du thème original (« Profondeurs », la version de 1 min 09) : trois maquettes, hall, combat et seigneur.
La signature commune : trois notes qui descendent (ré, do, la), la cloche, la basse syncopée et la voix du thème.
Usage : python3 famille.py <dossier> hall|combat|seigneur   →   r_f_<nom>.wav"""
import sys, os
NOM = sys.argv[2]; sys.argv = [sys.argv[0], sys.argv[1], 'guilde']
_b = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bande_son.py')).read(); exec(_b[:_b.index('# ---------- les premiers thèmes')])
_fin = finition

def hall():         # le thème original, note pour note : seul le départ de la boucle change (la mélodie arrive après 2 mesures au lieu de 8)
    global finition
    finition = lambda x, nom, *a: _fin(np.roll(x, -round(6*x.shape[1]/32), axis=1), 'f_hall', *a); profondeurs()

def socle(L, N, ch, st, bat, sans=(), vol=1.0):       # la basse, les nappes et la batterie du thème original
    ks = []
    for b, c in enumerate(ch):
        r, t = CH[c]; r = bas(33, r); o = b*16; leger = b in sans
        for k in (0, 3, 6, 10, 12):
            if leger and k in (3, 12): continue
            L.add(note('saw', r, 2.5, st, d=.12, s=.5, cut=500+300*(k == 0), det=.006), o+k, gain=.42*vol); L.add(note('sine', r, 2.5, st, d=.15, s=.6), o+k, gain=.22*vol)
        for i, m in enumerate(t):
            for q, dt in ((-1, -.004), (1, .004)): N.add(lp(note('saw', m, 16, st, a=.4, d=.3, s=.8, r=.4, det=dt), 1500), o, pan=max(-1, min(1, .6*q+.2*(i-1))), gain=.065)
        for x in bat.split():
            k, g = x[1:].split(':'); k = int(k)
            if leger and x[0] in 'S': continue
            L.add(SONS[x[0]](), o+k, pan={'H': .35, 'R': .15}.get(x[0], 0), gain=float(g))
            if x[0] in 'KT' and float(g) > .3: ks.append(o+k)
    return ks
def glas(L, bars, g=.17):       # la cloche du thème
    for b in bars: x = note('sine', 81, 8, L.step, a=.002, d=.8, s=0, r=.3); L.add(x, b*16, gain=g); L.delay(x, b*16, 6, .45, 3, pan=.7, gain=g)
def verifie(rows, ch, nom):
    for i, r in enumerate(rows):
        x = r.split()[0]
        if x not in '-.' and int(x) % 12 not in {y % 12 for y in CH[ch[i]][1]}: print('  hors accord', nom, i+1, x, ch[i])

def combat():       # les trois notes en version courte et répétée, puis une réponse plus chantée ; un peu plus lent que le hall (104)
    A = S_('Dm Dm Bb C Dm Dm Gm A'); B = S_('Bb C Am Dm Gm Dm Bb A'); ch = A[:4]+A+B+A[:4]+A
    t1 = ['74 - 72 69 - - - -', '. . 69 72 74 - 77 -', '77 - 74 70 - - - -', '72 - 70 67 - - 72 -', '74 - 72 69 - - - -', '. . 69 72 74 - 77 -', '79 - 77 74 - - 70 -', '69 - 73 - 76 - - -']
    t2 = ['77 - - - 74 - 70 -', '76 - - - 72 - 67 -', '72 - - - 69 - 76 -', '74 - - - - - . .', '74 - - - 79 - 77 -', '77 - - - 74 - 69 -', '70 - - - 74 - 77 -', '76 - - - 73 - - -']
    verifie(t1, A, 't1'); verifie(t2, B, 't2')
    L, N = Loop(104, 32), Loop(104, 32); st = L.step
    ks = socle(L, N, ch, st, 'K0:.66 K6:.42 S8:.3 H2:.05 H4:.024 H6:.045 H10:.05 H12:.024 H14:.045', sans=range(20, 24)); glas(L, (0, 2, 20, 22))
    for b in range(4, 32):
        if 20 <= b < 24: continue
        t = CH[ch[b]][1]
        for k in range(0, 16, 2): N.add(puce(t[(0, 1, 2, 1)[(k//2) % 4]]+12, st), b*16+k, pan=(-.45, .45)[(k//2) % 2], gain=.038)
    for rows, b0, g, v, tr in ((t1, 4, .27, voix_B, 0), (t2, 12, .25, voix_B, 0), (t1, 24, .26, voix_B, 0), (t1, 24, .11, grave, -12)): mel(L, rows, b0, st, g, v, pan=0, echo=.3, tr=tr)
    for b in (11, 19, 31): [L.add(tambour(), b*16+12+i, gain=.13+.06*i) for i in range(4)]
    pompe(N, ks, .3, .25); L.buf = L.buf+N.buf; reverb(L, .16, 1.8); finition(L.buf, 'f_combat')

def seigneur():     # le thème en grand : les trois notes, énormes et graves, puis une montée du chœur, puis le thème entier
    A = S_('Dm Dm Bb Bb Gm Gm A A'); B = S_('Bb F Gm Dm Eb Bb A A'); ch = A+B+O.A_DM*2
    t1 = ['74 - - - - - 72 -', '69 - - - - - - -', '70 - - - - - 69 -', '65 - - - - - - -', '67 - - - 70 - - -', '74 - - - 72 - 70 -', '69 - - - 73 - - -', '76 - - - - - - -']
    t2 = ['77 - - - 74 - - -', '72 - - - 77 - - -', '79 - 77 - 74 - 70 -', '69 - - - 74 - - -', '75 - - - 79 - - -', '77 - - - 74 - 70 -', '73 - - - 76 - 73 -', '69 - - - . . . .']
    verifie(t1, A, 't1'); verifie(t2, B, 't2')
    L, N, D = (Loop(84, 24) for _ in range(3)); st = L.step
    ks = socle(L, N, ch, st, BAT['lourd'], vol=.85); glas(L, (0, 2, 4, 6), .15)
    for b, c in enumerate(ch):
        r, t = CH[c]; r = bas(31, r); o = b*16; L.add(grogne(r, 16, st), o, gain=.09)
        if b >= 8:
            for k in range(0, 16, 2): N.add(puce(t[(0, 2, 1, 2)[(k//2) % 4]]+12, st), o+k, pan=(-.45, .45)[(k//2) % 2], gain=.045)
        for k in (0, 6, 8, 14): D.add(kick(.5), o+k, gain=.55)          # la version forte, calée sur la même boucle
        for k in (4, 12): D.add(lp(snare(), 5000), o+k, gain=.4)
        for k in range(16): D.add(hat(), o+k, pan=.3, gain=.05 if k % 4 == 2 else .025)
        for k in range(0, 16, 2):
            D.add(note('saw', r+(12 if k in (6, 14) else 0), 1.4, st, a=.004, d=.09, s=.5, r=.06, cut=800, det=.007), o+k, gain=.24); D.add(tambour(), o+k, gain=.4 if k % 6 == 0 else .18)
            for i, m in enumerate(t): D.add(note('square', m, 1.2, st, duty=.25, a=.004, d=.08, s=.3, r=.05, cut=1700), o+k, pan=(-.5, 0, .5)[i], gain=.055 if k % 6 == 0 else .03)
    for rows, b0, g, v, tr in ((t1, 0, .25, grave, -12), (t1, 0, .11, choeur, 0), (t2, 8, .20, choeur, 0), (t2, 8, .12, voix_B, 0), (O.T_PROF, 16, .25, voix_B, 0), (O.T_PROF, 16, .15, grave, -12)): mel(L, rows, b0, st, g, v, pan=0, echo=.25, tr=tr)
    mel(D, t1, 0, st, .10, voix_B); mel(D, O.T_PROF, 16, st, .07, voix_B)
    pompe(N, ks, .32, .28); L.buf = L.buf+N.buf; reverb(L, .22, 2.4); reverb(D, .13, 1.4); calme = L.buf/_rms(L.buf); finition(calme, 'f_seigneur'); finition(.88*calme+.75*D.buf/_rms(D.buf), 'f_seigneur_forte', .15)
globals()[NOM]()
