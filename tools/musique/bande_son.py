"""La bande-son complète, 100 % rétro (voir docs/MUSIQUE.md §6 pour l'endroit où chaque morceau se joue).
Usage : python3 bande_son.py <dossier> <morceau>      ou      python3 bande_son.py liste"""
import sys, os
ANCIENS = ('veillee', 'braises', 'echiquier', 'valse', 'aube', 'oeil')
NEUFS = ('profondeurs', 'vulkhar', 'guilde', 'couvoirs', 'sables', 'allees', 'givre', 'geant', 'garde', 'dragonne', 'vhaeryx', 'yzhar', 'sonneur', 'recouseur', 'sarvok', 'air_victoire', 'air_chute', 'air_legende')
if sys.argv[1] == 'liste': print('\n'.join(NEUFS + ANCIENS)); sys.exit()
_s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'retro.py')).read(); exec(_s[:_s.index('if NEUF: globals')])

# ---------- batteries : (son, pas, force) ----------
def tek(v=1): n = int(.12*SR); t = np.arange(n)/SR; return v*(np.sin(2*np.pi*430*t)*np.exp(-t/.03)+.35*hp(rng.standard_normal(n), 2500)*np.exp(-t/.012))
def grelot(): n = int(.07*SR); t = np.arange(n)/SR; return hp(rng.standard_normal(n), 5000)*np.minimum(1, t/.012)*np.exp(-t/.02)
SONS = dict(K=lambda: kick(.4), S=lambda: lp(snare(), 5000), R=rim, H=hat, G=grelot, T=tambour, D=tek)
BAT = {'doux': 'K0:.55 K10:.32 R8:.13 H2:.04 H6:.04 H10:.04 H14:.04 G4:.06 G12:.06',
       'pose': 'K0:.6 K6:.34 S8:.24 H2:.045 H6:.03 H10:.045 H14:.03 K14:.22',
       'marche': 'K0:.6 K8:.5 S4:.15 S12:.24 H2:.04 H6:.04 H10:.04 H14:.05',
       'desert': 'T0:.6 D3:.2 D4:.13 T6:.34 T8:.42 D10:.2 D12:.24 D14:.12 G2:.06 G6:.06 G10:.06 G14:.06',
       'lourd': 'T0:.75 T3:.3 K0:.4 S8:.28 T10:.36 T12:.5 G4:.05 G12:.05',
       'glace': 'K0:.62 K8:.5 S12:.17 H2:.05 H3:.02 H6:.05 H10:.05 H11:.02 H14:.05 S4:.12',
       'pas': 'T0:.5 R8:.1 T10:.2 G4:.035 G12:.035',
       'valse': 'K0:.5 R4:.1 R8:.12 H4:.045 H8:.045 H10:.025', 'berceuse': 'K0:.42 G4:.06 G8:.07 R8:.06', 'cendres': 'K0:.46 R4:.09 S8:.12 H4:.045 H8:.045 H10:.025'}
def batterie(D, nom, bars, bar=16, debut=0, sauf=(), force=1.0):
    ks = []
    for b in range(debut, bars):
        if b in sauf: continue
        for x in BAT[nom].split():
            k, g = x[1:].split(':'); k = int(k); g = float(g)*force; D.add(SONS[x[0]](), b*bar+k, pan={'H': .35, 'G': -.35, 'D': .2, 'R': .15}.get(x[0], 0), gain=g)
            if x[0] in 'KT' and g > .3: ks.append(b*bar+k)
        if b % 8 == 7: [D.add(tambour(), b*bar+bar-4+i, gain=.14+.07*i) for i in range(4)]     # petite relance avant la partie suivante
    return ks

# ---------- voix ----------
def chant(L, rows, b0, bar, st, gain, inst, echo=.3, tr=0, pan=0.0, wait=3):
    for b, row in enumerate(rows):
        for s_, d, m in parse([row]):
            x = inst(m+tr, d, st); a = (b0+b)*bar+s_; L.add(x, a, pan=pan, gain=gain)
            if echo: L.delay(x, a, wait, echo, 3, pan=.5, gain=gain)
def grave(m, d, st): return mix(lp(note('square', m, d, st, duty=.5, a=.04, d=.3, s=.7, r=.2, det=.005), 1300), .6*note('tri', m, d, st, a=.03, d=.3, s=.7, r=.2), .35*lp(note('saw', m+12, d, st, a=.06, d=.3, s=.5, r=.2, det=-.005), 1600))
def carre(m, d, st): return retro(m, d, st, 2200)
def boite(m, d, st, faux=0.0):          # boîte à musique de console
    n = int(1.3*SR); t = np.arange(n)/SR; m = m+faux*np.sin(m*7.3)
    return (.7*np.sin(2*np.pi*mtof(m)*t)*np.exp(-t/.38)+.22*lp(osc('square', mtof(m), n, .25), 3000)*np.exp(-t/.12)+.2*np.sin(2*np.pi*mtof(m)*4.02*t)*np.exp(-t/.09))*np.minimum(1, t/.003)*np.minimum(1, (n-np.arange(n))/900)
def fausse(m, d, st): return boite(m, d, st, .22)
def orgue(m, d, st): return mix(.7*note('tri', m, d, st, a=.02, d=.1, s=.9, r=.14), .3*note('sine', m+12, d, st, a=.02, d=.1, s=.9, r=.14), .16*note('square', m, d, st, duty=.25, a=.02, d=.1, s=.8, r=.12, cut=2400), .12*note('sine', m+19, d, st, a=.02, d=.1, s=.8, r=.12))
def choeur(m, d, st):
    x = mix(*[note('saw', m, d, st, a=.22, d=.3, s=.85, r=.35, det=k) for k in (-.006, .005)]); o = 0
    for fc, g in ((600, 1), (1040, .5), (2300, .16)): b, a = butter(1, [fc*.85/(SR/2), fc*1.15/(SR/2)], 'band'); o = o+g*lfilter(b, a, x)
    return o*1.6
def cloche(m, dur=5.0):
    n = int(dur*SR); t = np.arange(n)/SR; f = mtof(m)
    return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t/d) for k, a, d in ((.5, .6, 2.2), (1, 1, 1.5), (1.19, .5, 1.1), (1.5, .3, .8), (2, .5, .7), (2.74, .22, .4), (4.1, .1, .2)))*np.minimum(1, t/.004)*np.minimum(1, (n-np.arange(n))/2000)
def vent(L, g=.02, coupe=900, k=5):
    n = L.L; f = np.fft.rfftfreq(n, 1/SR); S = np.fft.rfft(np.random.default_rng(8).standard_normal(n)); x = np.fft.irfft(S*(f/(f+250))/(1+(f/coupe)**4), n); u = 2*np.pi*np.arange(n)/n
    L.buf = L.buf+g*x/_rms(x)*np.stack([.6+.4*np.sin(k*u), .6+.4*np.sin(k*u+1.8)])

B1, B2, B3 = [0, 6, 10], [0, 3, 6, 10, 12], [0, 8]
def piece(nom, bpm, ch, chants, bat, bar=16, basse=B1, nap=.07, ouvre=(350, 1300), arp=None, arp_de=0, arp_g=.055, arp_voix=None, bat_de=8, rev=(.2, 2.0), rage=False, plus=None, derive=0, gronde=0):
    bars = len(ch); F, N = Loop(bpm, bars*bar/16), Loop(bpm, bars*bar/16); st = F.step
    for rows, b0, *_ in chants:
        for i, row in enumerate(rows):
            m = row.split()[0]
            if m not in '-.' and int(m) % 12 not in {x % 12 for x in CH[ch[b0+i]][1]}: print('  hors accord', nom, b0+i+1, m, ch[b0+i])
    for b, c in enumerate(ch):
        r, t = CH[c]; r = bas(33, r); o = b*bar; ps = [k for k in basse if k < bar]
        for k, k2 in zip(ps, ps[1:]+[bar]): F.add(sub(r, (k2-k)*.85, st), o+k, gain=.42 if k == 0 else .33); F.add(note('saw', r, (k2-k)*.8, st, a=.008, d=.15, s=.45, cut=480, det=.006), o+k, gain=.16)
        if gronde: F.add(grogne(r, bar, st), o, gain=gronde)
        for i, m in enumerate(t): N.add(nappe(m, bar, st, *ouvre), o, pan=(-.55, 0, .55)[i], gain=nap)
        if arp and b >= arp_de:
            q = bar//len(arp)
            for j, i in enumerate(arp):
                if i is not None: m = t[i % 3]+12*(i//3)+12; x = puce(m, st) if arp_voix is None else arp_voix(m, q, st); N.add(x, o+j*q, pan=(-.45, .45)[j % 2], gain=arp_g)
    for rows, b0, g, v, *o in chants: chant(F, rows, b0, bar, st, g, v, tr=o[0] if o else 0, echo=o[1] if len(o) > 1 else .3)
    ks = batterie(F, bat, bars, bar, bat_de) if bat else []
    if plus: plus(F, st, ch)
    pompe(N, ks, .3, .26); F.buf = F.buf+N.buf; reverb(F, *rev)
    if derive:                          # la musique se désaccorde lentement (en boucle)
        n = F.L; u = 2*np.pi*np.arange(n)/n; pos = np.arange(n)+derive*SR*np.sin(9*u)
        F.buf = np.stack([np.interp(pos, np.arange(n), x, period=n) for x in F.buf])
    calme = F.buf/_rms(F.buf); finition(calme, nom)
    if rage:
        D = Loop(bpm, bars*bar/16)
        for b, c in enumerate(ch):
            r, t = CH[c]; r = bas(31, r); o = b*bar
            for k in (0, 6, 8, 14): k < bar and D.add(kick(.5), o+k, gain=.55)
            for k in ((4, 12) if bar == 16 else (8,)): D.add(lp(snare(), 5000), o+k, gain=.4)
            for k in range(0, bar, 1 if bpm < 90 else 2): D.add(hat(), o+k, pan=.3, gain=.05 if k % 4 == 2 else .025)
            for k in range(0, bar, 2):
                D.add(note('saw', r+(12 if k in (6, 14) else 0), 1.4, st, a=.004, d=.09, s=.5, r=.06, cut=800, det=.007), o+k, gain=.24); D.add(tambour(), o+k, gain=.4 if k % 6 == 0 else .18)
                for i, m in enumerate(t): D.add(note('square', m, 1.2, st, duty=.25, a=.004, d=.08, s=.3, r=.05, cut=1700), o+k, pan=(-.5, 0, .5)[i], gain=.06 if k % 6 == 0 else .035)
        reverb(D, .13, 1.4); finition(.88*calme+.8*D.buf/_rms(D.buf), nom+'_dechaine', .15)

if QUOI in NEUFS: CH.update({'F#': (42, [61, 66, 70]), 'Bbm': (34, [61, 65, 70])})
S_ = str.split
def guilde():
    A = S_('F C Dm Bb F C Bb C'); B = S_('Dm Am Bb F Gm Dm Bb C')
    t1 = ['69 - 72 - 77 - 76 -','76 - 74 - 72 - 67 -','69 - 74 - 77 - 74 -','74 - - - 70 - 72 -','72 - 69 - 72 - 77 -','79 - 76 - 72 - 76 -','77 - 74 - 70 - 74 -','76 - - - 72 - - -']
    t2 = ['81 - - - 77 - 74 -','76 - - - 72 - - -','74 - 77 - 82 - 81 77','81 - - - 77 - - -','79 - 77 - 74 - 70 -','77 - 74 - 69 - - -','70 - 74 - 77 - 74 -','76 - - - 79 - - -']
    piece('guilde', 92, A+B+A, [(t1, 0, .24, voix_B), (t2, 8, .15, carre), (t1, 16, .23, voix_B), (t1, 16, .10, grave, -12, 0)], 'doux', arp=[0, 1, 2, 3, 2, 1, 2, 1], arp_g=.05, bat_de=4, basse=B1)
def couvoirs():
    A = S_('Am G F G Am C Dm Em'); B = S_('F G Am Am Dm F E E')
    t1 = ['76 - - 72 - - 69 -','74 - - 71 - - 67 -','72 - - 77 - - 81 -','79 - - - 74 - - -','81 - - 76 - - 72 -','79 - - 76 - - 72 -','77 - 76 - 74 - 69 -','71 - - - 76 - - -']
    t2 = ['81 - - - 84 - - -','83 - - - 79 - 74 -','76 - - - 81 - - -','72 - 74 - 76 - - -','77 - - - 81 - 77 -','77 - 76 - 72 - 69 -','71 - - - 76 - - -','80 - - - . . . .']
    piece('couvoirs', 100, A+A+B+A, [(t1, 8, .24, voix_B), (t2, 16, .15, carre), (t1, 24, .23, voix_B), (t1, 24, .09, carre, -12, 0)], 'pose', arp=[0, 2, 1, 3, 2, 4, 1, 2], arp_g=.055, bat_de=4, plus=lambda F, st, ch: vent(F, .018, 1100))
def sables():
    A = S_('D Eb D D Gm Eb Cm D'); B = S_('Gm Cm D D Eb Gm Cm D')
    t1 = ['74 - 75 78 - 75 74 -','75 - 74 - 70 - 67 -','69 - 70 69 66 - 69 -','74 - - - - - . .','79 - 78 79 82 - 79 -','79 - 75 - 74 - 75 -','75 - 74 72 75 - 72 -','74 - - - 69 - - -']
    t2 = ['82 - - - 79 - 74 -','84 - 82 - 79 - 75 -','78 - 79 78 75 - 74 -','74 - - - - - . .','75 - 79 - 82 - 79 -','79 - 78 - 79 - 74 -','72 - 75 - 74 - 72 -','69 - - - 74 - - -']
    piece('sables', 96, A+A+B+A, [(t1, 8, .16, carre), (t2, 16, .24, voix_B), (t1, 24, .15, carre), (t1, 24, .12, grave, -12, 0)], 'desert', basse=B1, nap=.06, bat_de=0, plus=lambda F, st, ch: vent(F, .022, 700, 4), derive=.0012)
def allees():
    A = S_('Cm Ab Fm G Cm Eb Fm G'); B = S_('Ab Eb Fm Cm Ab Fm G G')
    t1 = ['75 - - - 72 - - -','72 - - - 68 - 70 -','68 - - - 72 - - -','71 - - - 67 - - -','75 - - 74 72 - 75 -','79 - - - 75 - - -','77 - 75 - 72 - 68 -','74 - - - 71 - - -']
    t2 = ['80 - - - 75 - - -','79 - - - 75 - 70 -','77 - - - 72 - - -','75 - - - 72 - - -','72 - 75 - 80 - 79 -','80 - - - 77 - - -','79 - - - 74 - - -','71 - - - - - . .']
    glas = lambda F, st, ch: [F.add(cloche(60 if ch[b] != 'G' else 55), b*16, pan=-.2, gain=.10) for b in range(0, len(ch), 4)]
    piece('allees', 88, A+A+B+A, [(t1, 8, .25, voix_B), (t2, 16, .20, choeur), (t2, 16, .09, carre), (t1, 24, .24, voix_B)], 'pose', arp=[0, None, 2, None, 1, None, 2, None], arp_g=.06, bat_de=4, plus=glas, rev=(.26, 2.6))
def givre():
    A = S_('Bm G D A Bm G Em F#'); B = S_('G A Bm D Em G F# F#')
    t1 = ['78 - - - 74 - 71 -','74 - - - 71 - - -','78 - - - 81 - 78 -','76 - - - 73 - - -','83 - - - 78 - 74 -','79 - - - 74 - 71 -','76 - 74 - 71 - 67 -','70 - - - 73 - - -']
    t2 = ['71 - 74 - 79 - - -','81 - - - 76 - - -','78 - - - 74 - - -','74 - 78 - 81 - - -','83 - - - 79 - 76 -','79 - - - 74 - - -','78 - - - 73 - - -','70 - - - - - . .']
    piece('givre', 94, A+A+B+A, [(t1, 8, .24, voix_B), (t2, 16, .14, carre), (t1, 24, .23, voix_B), (t1, 24, .09, choeur, -12, 0)], 'glace', arp=[2, 3, 4, 3, 2, 4, 3, 1], arp_g=.085, arp_voix=boite, bat_de=4, plus=lambda F, st, ch: vent(F, .02, 1500), rev=(.28, 2.8))
def geant():
    A = S_('Gm Gm Eb D Gm Cm Eb D'); B = S_('Cm Gm Eb Bb Cm Eb D D')
    t1 = ['55 - - 58 - - 62 -','62 - 60 - 58 - 55 -','63 - - 58 - - 55 -','57 - - - 62 - - -','67 - - 62 - - 58 -','60 - - 63 - - 67 -','70 - 67 - 63 - 58 -','66 - - - 62 - - -']
    t2 = ['75 - - - 72 - 67 -','74 - - - 70 - - -','79 - - - 75 - 70 -','77 - - - 74 - - -','72 - 75 - 79 - 75 -','75 - 74 - 70 - 67 -','69 - - - 74 - - -','78 - - - - - . .']
    piece('geant', 80, A+B+A, [(t1, 0, .24, grave), (t2, 8, .16, carre), (t1, 16, .24, grave), (t1, 16, .10, carre, 12)], 'lourd', basse=B3, nap=.06, arp=[0, 1, 2, 1], arp_de=8, arp_g=.07, bat_de=0, gronde=.08)
def garde():        # Le Souverain, adouci : une octave plus bas, moins vite, sans martèlement
    A = S_('Cm Cm Ab Ab Fm Fm G G'); B = S_('Ab Eb Fm Cm Ab Fm Db G')
    t1 = ['72 - - 75 74 - 72 -','67 - - - - - . .','72 - - 75 77 - 75 -','75 - - - 72 - - -','80 - - 77 75 - 77 -','72 - - - 68 - - -','74 - - 71 74 - 77 -','79 - - - . . . .']
    t2 = ['75 - - - 80 - - -','79 - - - 75 - - -','77 - 80 - 77 - 72 -','75 - - - 67 - - -','72 - - - 75 - 80 -','77 - - - 80 - 84 -','85 - - - 80 - 77 -','79 - - - 74 - - -']
    piece('garde', 104, A+A+B+A, [(t1, 8, .23, grave, -12), (t2, 16, .21, voix_B), (t1, 24, .23, grave, -12), (t1, 24, .10, voix_B)], 'marche', basse=B2, arp=[0, 2, 1, 2, 0, 2, 1, 2], arp_g=.05, arp_de=4, bat_de=0)
def dragonne():
    A = S_('Em C G D Em Am C B'); B = S_('C D G Em Am C B B')
    t1 = ['71 - - - 76 - 79 -','79 - - - 76 - 72 -','74 - - - 71 - 67 -','69 - - - 74 - - -','79 - 78 - 76 - 71 -','72 - - - 76 - 81 -','79 - 76 - 72 - 76 -','75 - - - 71 - - -']
    t2 = ['84 - - - 79 - 76 -','81 - - - 78 - 74 -','79 - - - 74 - 71 -','76 - - - - - . .','81 - 79 - 76 - 72 -','76 - - - 79 - - -','78 - - - 75 - - -','71 - - - - - . .']
    piece('dragonne', 78, A+B+A, [(t1, 0, .24, voix_B), (t2, 8, .14, carre), (t2, 8, .10, choeur, -12, 0), (t1, 16, .23, voix_B), (t1, 16, .11, grave, -12, 0)], 'pas', arp=[0, 1, 2, 3, 2, 1, 2, 1], arp_g=.055, bat_de=2, rev=(.26, 2.6))
def vhaeryx():
    A = S_('Fm C Fm Ab Bbm Fm Db C'); B = S_('Db Ab Bbm Fm Db Bbm C C')
    t1 = ['77 - 76 77 80 -','79 - 76 - 72 -','77 - - 72 - 68','75 - - - 72 -','73 - 77 - 82 -','80 - 77 - 72 -','73 - 77 - 80 -','79 - - - 76 -']
    t2 = ['85 - - - 80 -','84 - - - 80 -','82 - 80 - 77 -','80 - - - 77 -','77 - 80 - 85 -','82 - - - 77 -','79 - 76 - 72 -','76 - - - - -']
    def fioles(F, st, ch):
        g = np.random.default_rng(12)
        for b, c in enumerate(ch):
            for k in g.choice(12, 2, replace=False): F.add(boite(CH[c][1][g.integers(3)]+24, 1, st), b*12+int(k), pan=float(g.uniform(-.8, .8)), gain=.05)
    piece('vhaeryx', 112, A+A+B+A+B, [(t1, 0, .22, grave, -12), (t1, 8, .24, voix_B), (t2, 16, .14, carre), (t1, 24, .23, voix_B), (t1, 24, .12, grave, -12, 0), (t2, 32, .14, carre), (t2, 32, .10, choeur, -12, 0)], 'valse', bar=12, basse=[0], arp=[None, 1, 2], arp_g=.12, bat_de=0, plus=fioles, rage=True)
def yzhar():
    A = S_('Em Em F Em Em C F Em'); B = S_('Am C F Em Am C B B')
    t1 = ['76 - - - - - 77 76','71 - - - - - - -','72 - - - 77 - 76 -','76 - - - - - . .','79 - - - 77 - 76 -','72 - - - 76 - 79 -','81 - - - 77 - 72 -','76 - - - . . . .']
    t2 = ['81 - - - 76 - - -','79 - - - 76 - - -','77 - 76 - 77 - 81 -','79 - - - 76 - - -','84 - - - 81 - - -','79 - - - 76 - 72 -','75 - - - 78 - - -','83 - - - - - . .']
    piece('yzhar', 70, A+B+A, [(t1, 0, .30, choeur, -12), (t2, 8, .17, orgue), (t2, 8, .12, choeur, -12, 0), (t1, 16, .30, choeur, -12), (t1, 16, .11, orgue)], 'lourd', basse=B3, nap=.06, arp=[0, 2, 4, 2], arp_g=.06, arp_voix=boite, bat_de=0, gronde=.1, derive=.0035, rev=(.32, 3.2))
def sonneur():
    A = S_('Dm Dm Bb A Dm Gm A A'); B = S_('Gm Dm Bb Dm Gm Bb A A')
    t1 = ['62 - - - - - - -','65 - - - 64 - 62 -','62 - - - - - 58 -','57 - - - - - - -','69 - - - 65 - - -','67 - - - 62 - - -','64 - - - 61 - - -','57 - - - . . . .']
    t2 = ['74 - - - 70 - - -','69 - - - - - - -','70 - - - 74 - 77 -','77 - - - 74 - - -','79 - - - 74 - - -','74 - - - 70 - - -','73 - - - 76 - - -','69 - - - - - . .']
    glas = lambda F, st, ch: [(F.add(cloche(50 if CH[ch[b]][1][0] != 61 else 45, 6), b*16, gain=.20), F.add(cloche(62, 5), b*16, pan=.2, gain=.09)) for b in range(0, len(ch), 2)]
    piece('sonneur', 68, A+B+A, [(t1, 0, .23, grave), (t2, 8, .24, choeur), (t2, 8, .09, carre), (t1, 16, .22, grave), (t1, 16, .12, voix_B, 12)], 'pas', basse=[0], nap=.055, arp=[0, None, 2, None], arp_de=8, arp_g=.06, bat_de=0, plus=glas, rage=True, rev=(.34, 3.4))
def recouseur():
    A = S_('Am E Am F Dm Am E Am'); B = S_('F C Dm Am F Dm E E')
    t1 = ['76 - 72 - 69 -','71 - 68 - 71 -','72 - 76 - 81 -','77 - - - 72 -','77 - 74 - 69 -','76 - 72 - 69 -','71 - 74 - 68 -','69 - - - - -']
    t2 = ['81 - 77 - 72 -','79 - 76 - 72 -','77 - 74 - 77 -','76 - - - - -','69 - 72 - 77 -','74 - 77 - 81 -','80 - 76 - 71 -','68 - - - - -']
    ciseaux = lambda F, st, ch: [F.add(hp(tek(), 3000), b*12+k, pan=.6, gain=.12) for b in range(3, len(ch), 4) for k in (9, 10)]
    piece('recouseur', 88, A+A+B+A, [(t1, 0, .30, fausse), (t1, 8, .28, fausse), (t1, 8, .13, grave, -12, 0), (t2, 16, .22, voix_B), (t2, 16, .10, fausse, 12), (t1, 24, .28, fausse), (t1, 24, .12, choeur, -12, 0)], 'berceuse', bar=12, basse=[0, 8], arp=[0, 1, 2, 1, 2, 1], arp_g=.05, bat_de=4, plus=ciseaux, rage=True, derive=.0016)
def sarvok():
    A = S_('Cm Cm Ab G Cm Fm Db G'); B = S_('Ab Bb Cm Eb Fm Db G G')
    t1 = ['72 - - - 75 - 79 -','79 - 77 - 75 - 74 -','80 - - - 75 - 72 -','74 - - - 71 - - -','75 - 79 - 84 - 82 -','80 - - - 77 - - -','77 - 80 - 85 - 80 -','79 - - - 74 - - -']
    t2 = ['84 - - - 80 - - -','82 - - - 77 - - -','79 - - - 84 - - -','82 - - - 79 - 75 -','77 - 80 - 84 - - -','85 - - - 80 - - -','83 - - - 79 - - -','74 - - - - - . .']
    piece('sarvok', 96, A+A+B+A, [(t1, 0, .20, orgue, -12), (t1, 8, .20, orgue), (t1, 8, .11, grave, -12, 0), (t2, 16, .22, choeur), (t2, 16, .10, carre), (t1, 24, .20, orgue), (t1, 24, .14, choeur, -12, 0)], 'glace', basse=B2, arp=[0, 2, 1, 3, 2, 4, 3, 2], arp_g=.07, arp_voix=boite, arp_de=4, bat_de=4, plus=lambda F, st, ch: vent(F, .018, 1500), rage=True, rev=(.3, 2.8))
def air(nom, bpm, bars, notes, accords, plus=None, secs=2.4):
    F = Loop(bpm, bars); st = F.step
    for a, d, m, g, v in notes: F.add(v(m, d, st), a, gain=g)
    for a, d, c in accords:
        r, t = CH[c]; F.add(sub(bas(33, r), d, st), a, gain=.35); [F.add(nappe(m, d, st, 500, 1500), a, pan=(-.5, 0, .5)[i], gain=.08) for i, m in enumerate(t)]
    if plus: plus(F, st)
    reverb(F, .25, 1.6); n = F.L; q = int(.35*SR); F.buf[:, -q:] *= np.linspace(1, 0, q); finition(F.buf*1.0, nom, .11)
def air_victoire():
    air('air_victoire', 116, 3.25, [(0, 2, 69, .2, voix_B), (2, 2, 72, .2, voix_B), (4, 4, 77, .23, voix_B), (8, 3, 74, .2, voix_B), (11, 3, 77, .2, voix_B), (14, 2, 79, .2, voix_B), (16, 14, 81, .24, voix_B), (16, 14, 77, .12, carre)], [(0, 8, 'F'), (8, 8, 'Bb'), (16, 16, 'F')], lambda F, st: [F.add(tambour(), k, gain=.4) for k in (0, 8, 16)]+[F.add(boite(m, 2, st), 18+i*2, pan=.3, gain=.12) for i, m in enumerate((84, 89, 93))])
def air_chute():
    air('air_chute', 76, 2.5, [(0, 3, 69, .2, voix_B), (3, 3, 67, .19, voix_B), (6, 2, 65, .18, voix_B), (8, 4, 64, .18, voix_B), (12, 4, 61, .17, voix_B), (16, 14, 62, .2, grave)], [(0, 8, 'Dm'), (8, 8, 'A'), (16, 14, 'Dm')], lambda F, st: [F.add(tambour(), k, gain=g) for k, g in ((0, .4), (8, .35), (16, .6), (19, .3))])
def air_legende():
    air('air_legende', 108, 3.5, [(2*i, 2, m, .14+.01*i, boite) for i, m in enumerate((62, 66, 69, 74, 78, 81, 86))]+[(14, 18, 81, .2, voix_B), (14, 18, 78, .1, carre), (16, 14, 62, .16, choeur), (16, 14, 69, .14, choeur)], [(0, 8, 'G'), (8, 6, 'A'), (14, 18, 'D')], lambda F, st: [F.add(boite(m, 2, st), 18+2*i, pan=(-.5, .5)[i % 2], gain=.1) for i, m in enumerate((90, 93, 98, 93))]+[F.add(tambour(), 14, gain=.55)])

# ---------- les premiers thèmes, avec plus de batterie ----------
RYTHME = {'veillee': ('pose', 88, 32, 16, 4, .75), 'braises': ('pas', 76, 24, 16, 2, .95), 'echiquier': ('doux', 94, 32, 16, 4, 1.0), 'valse': ('cendres', 100, 40, 12, 4, 1.0), 'aube': ('doux', 90, 32, 16, 4, .95)}
if QUOI in ANCIENS:
    L = globals()[QUOI]()
    if QUOI in RYTHME:
        nom, bpm, bars, bar, debut, f = RYTHME[QUOI]; D = Loop(bpm, bars*bar/16); assert abs(D.L-L.L) < 3; batterie(D, nom, bars, bar, debut, force=f); reverb(D, .14, 1.4); L.buf = L.buf+D.buf[:, :L.L]
    finition(L.buf, QUOI)
else: globals()[QUOI]()
