"""Variantes des morceaux les plus entendus : mêmes mélodies et mêmes accords, mais une voix par lieu, des constructions différentes
et des mélodies qui se répondent. Usage : python3 variations.py <dossier> couvoirs|sables|allees|valse|givre|veillee|echiquier|aube"""
import sys, os, re
NOM = sys.argv[2]; sys.argv = [sys.argv[0], sys.argv[1], 'guilde']
_b = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bande_son.py')).read(); exec(_b[:_b.index('# ---------- les premiers thèmes')])

# ---------- une voix par lieu ----------
def flute(m, d, st):                    # les hauteurs : un souffle, vibrato qui arrive tard
    n = int((d*st+.22)*SR); t = np.arange(n)/SR; f = mtof(m); ph = 2*np.pi*np.cumsum(f*(1+.005*np.clip((t-.25)/.4, 0, 1)*np.sin(2*np.pi*4.7*t)))/SR
    b, a = butter(1, [f*.9/(SR/2), f*1.2/(SR/2)], 'band'); souffle = lfilter(b, a, np.random.default_rng(int(m)).standard_normal(n))
    return (np.sin(ph)+.2*np.sin(2*ph)+.07*np.sin(3*ph)+.12*souffle)*env(n, .05, .3, .8, .2, hold=d*st)
def luth(m, d, st, orne=True):          # le désert : corde pincée ; ornée = petite note d'élan et corde repincée sur les longues
    def corde(m, dur, g, tenue=.42):
        n = int(dur*SR); t = np.arange(n)/SR; x = osc('saw', mtof(m), n)+.5*osc('square', mtof(m), n, .3, .003)
        return g*(lp(x, 3200)*np.exp(-t/.09)+.8*lp(x, 1100)*np.exp(-t/tenue))*np.minimum(1, t/.002)*np.minimum(1, (n-np.arange(n))/900)
    x = np.zeros(int((max(d*st, .5)+.9)*SR)); q = int(.055*SR) if orne and d >= 4 else 0
    if q: g = corde(m+1, .07, .5); x[:len(g)] += g
    y = corde(m, min(1.5 if orne else 2.2, (len(x)-q)/SR), 1, .42 if orne else .7); x[q:q+len(y)] += y
    for k in range(4, d, 4) if orne else (): y = corde(m, .8, .2); i = int(k*st*SR); y = y[:len(x)-i]; x[i:i+len(y)] += y      # la corde est repincée sur les notes tenues
    return x
def cristal(m, d, st):                  # le givre : verre frappé qui résonne
    n = int((d*st+1.4)*SR); t = np.arange(n)/SR; f = mtof(m)
    return (np.sin(2*np.pi*f*t+1.1*np.exp(-t/.25)*np.sin(2*np.pi*3.01*f*t))*np.exp(-t/.8)+.3*np.sin(2*np.pi*2*f*t)*np.exp(-t/.4)+.35*np.sin(2*np.pi*f*1.003*t)*env(n, .12, .4, .7, .5, hold=d*st))*np.minimum(1, t/.004)*np.minimum(1, (n-np.arange(n))/2000)
def musette(m, d, st):                  # la valse : deux voix à peine désaccordées, comme un vieil orgue de rue
    x = mix(note('square', m, d, st, duty=.4, a=.03, d=.2, s=.8, r=.12, cut=2100, det=.006), .7*note('square', m, d, st, duty=.5, a=.03, d=.2, s=.8, r=.12, cut=1800, det=-.007)); t = np.arange(len(x))/SR; return x*(1+.12*np.sin(2*np.pi*5.3*t))
def anche(m, d, st):                    # les allées : une voix nasale et grave
    return mix(note('square', m, d, st, duty=.2, a=.05, d=.25, s=.75, r=.2, cut=1700, det=.003), .6*note('tri', m, d, st, a=.04, d=.25, s=.8, r=.2))
def bois(m, d, st):                     # l'échiquier : lames de bois, roulées sur les notes longues
    def lame(g): n = int(.5*SR); t = np.arange(n)/SR; f = mtof(m); return g*(np.sin(2*np.pi*f*t)*np.exp(-t/.17)+.35*np.sin(2*np.pi*3.98*f*t)*np.exp(-t/.04)+.12*np.sin(2*np.pi*9.2*f*t)*np.exp(-t/.012))*np.minimum(1, t/.002)*np.minimum(1, (n-np.arange(n))/900)
    x = np.zeros(int((d*st+.55)*SR))
    for k in range(0, d, 2 if d >= 6 else d): y = lame(1 if k == 0 else .42+.03*(k % 4)); i = int(k*st*SR); y = y[:len(x)-i]; x[i:i+len(y)] += y
    return x
def luth_simple(m, d, st): return luth(m, d, st, False)      # une note = un seul son
def _force(v): x = v(74, 6, .16)[:int(.9*SR)]; S = np.fft.rfft(x); S[np.fft.rfftfreq(len(x), 1/SR) < 300] = 0; return _rms(np.fft.irfft(S))
def egale(v): k = _force(voix_B)/_force(v); return lambda m, d, st: k*v(m, d, st)       # toutes les voix à la même force que la voix de la B
_l = luth; luth_simple = egale(lambda m, d, st: _l(m, d, st, False))
flute, luth, cristal, musette, anche, bois, carre, grave, choeur, boite = map(egale, (flute, luth, cristal, musette, anche, bois, carre, grave, choeur, boite))

# ---------- constructions ----------
VIDE = '. . . . . . . .'
def question(rows, pair):               # deux mesures pour l'une, deux mesures pour l'autre
    return [r if (i//2) % 2 == pair else ' '.join('.'*len(r.split())) for i, r in enumerate(rows)]
def dialogue(rows, v1, v2, g1, g2, tr2=0): return [(question(rows, 0), v1, g1, 0), (question(rows, 1), v2, g2, tr2)]
def suite(nom, bpm, parties, bar=16, basse=B1, arp=(0, 1, 2, 1), arp_voix=None, rev=(.22, 2.2), ouvre=(350, 1300), plus=None, derive=0, echo=.28):
    """parties : (accords, [(mélodie, voix, force, transposition)], batterie ou None, force de la batterie, nappe, arpège, basse)"""
    bars = sum(len(p[0]) for p in parties); F, N = Loop(bpm, bars*bar/16), Loop(bpm, bars*bar/16); st = F.step; b0 = 0; ks = []; tout = []
    for ch, mels, bat, fb, nap, ga, gb in parties:
        for i, c in enumerate(ch):
            r, t = CH[c]; r = bas(33, r); o = (b0+i)*bar; ps = [k for k in basse if k < bar]
            if gb:
                for k, k2 in zip(ps, ps[1:]+[bar]): F.add(sub(r, (k2-k)*.85, st), o+k, gain=gb*(.42 if k == 0 else .33)); F.add(note('saw', r, (k2-k)*.8, st, a=.008, d=.15, s=.45, cut=480, det=.006), o+k, gain=.16*gb)
            if nap:
                for j, m in enumerate(t): N.add(nappe(m, bar, st, *ouvre), o, pan=(-.55, 0, .55)[j], gain=nap)
            if ga:
                q = bar//len(arp)
                for j, a in enumerate(arp):
                    if a is not None: m = t[a % 3]+12*(a//3)+12; N.add(puce(m, st) if arp_voix is None else arp_voix(m, q, st), o+j*q, pan=(-.45, .45)[j % 2], gain=ga)
            for rows, *_ in mels:
                x = rows[i].split()[0]
                if x not in '-.' and int(x) % 12 not in {y % 12 for y in t}: print('  hors accord', nom, b0+i+1, x, c)
        for rows, v, g, tr in mels: chant(F, rows, b0, bar, st, g, v, tr=tr, echo=echo)
        if bat: ks += batterie(F, bat, b0+len(ch), bar, b0, force=fb)
        tout += ch; b0 += len(ch)
    if plus: plus(F, st, tout)
    pompe(N, ks, .3, .26); F.buf = F.buf+N.buf; reverb(F, *rev)
    if derive: n = F.L; u = 2*np.pi*np.arange(n)/n; pos = np.arange(n)+derive*SR*np.sin(9*u); F.buf = np.stack([np.interp(pos, np.arange(n), x, period=n) for x in F.buf])
    finition(F.buf/_rms(F.buf), 'v_'+nom)

def morceau(f):                         # reprend les accords et les mélodies de la première version
    src = _b[_b.index(f'def {f}():'):]; src = src[:src.index('\ndef ', 5)]; g = {}
    for l in src.split('\n')[1:]:
        if re.match(r"\s+(A|t1|t2) = ", l): exec(l.strip(), {'S_': str.split}, g)
    return g['A'], g['B'], g['t1'], g['t2']
def ancien(f):
    src = open('orchestre.py').read(); src = src[src.index(f'def {f}():'):]; src = src[:src.index('\ndef ', 5)]; g = {}
    for l in src.split('\n'):
        if re.match(r"\s+t[12] = ", l): exec(l.strip(), {}, g)
    return g['t1'], g['t2']

def couvoirs():     # commence par la mélodie, seule dans le vent ; la batterie n'arrive qu'après
    A, B, t1, t2 = morceau('couvoirs'); k = dict(plus=lambda F, st, ch: vent(F, .02, 1100), arp=[0, 2, 1, 3, 2, 4, 1, 2], rev=(.28, 2.6))
    suite('couvoirs', 100, [(A, [(t1, flute, .24, 0)], None, 0, .05, 0, .5), (A, dialogue(t1, flute, grave, .24, .19, -12), 'pose', .9, .07, .05, 1), (B, [(t2, flute, .21, 0)], 'pose', 1, .075, .055, 1), (B[:4], [], 'pas', .8, .05, .06, .6), (A, [(t1, flute, .23, 0), (t1, grave, .09, -12)], 'pose', 1, .07, .05, 1)], **k)
def sables(fin=None):   # commence par les tambours seuls ; le luth joue d'abord sans aucun ornement, puis répond à une voix grave
    A, B, t1, t2 = morceau('sables'); fin = fin or luth
    suite(NOM, 96, [(A[:4], [], 'desert', 1, 0, 0, 0), (A, [(t1, luth_simple, .25, 0)], 'desert', 1, .045, 0, 1), (B, dialogue(t2, luth_simple, grave, .25, .2, -12), 'desert', 1, .06, 0, 1), (A[:4], [], 'desert', .8, .05, .05, .7), (A, [(t1, fin, .25, 0)], 'desert', 1.05, .06, 0, 1)],
          arp=[0, 1, 2, 1], arp_voix=luth_simple, plus=lambda F, st, ch: vent(F, .022, 700, 4), derive=.0012, echo=0)       # sans écho : sur une corde pincée, il s'entend comme une deuxième mélodie
def sables_simple(): sables(luth_simple)     # simple du début à la fin
def allees():       # la cloche d'abord, puis la voix grave ; le chœur lui répond
    A, B, t1, t2 = morceau('allees')
    glas = lambda F, st, ch: [F.add(cloche(60 if ch[b] != 'G' else 55), b*16, pan=-.2, gain=.13 if b < 4 else .09) for b in range(0, len(ch), 4)]
    suite('allees', 88, [(A[:4], [], 'pas', .8, .045, 0, .6), (A, [(t1, anche, .22, -12)], 'pose', .85, .06, .05, 1), (B, [(t2, choeur, .19, 0)], 'pose', 1, .05, .055, 1), (A, dialogue(t1, anche, choeur, .22, .19), 'pose', 1, .06, .05, 1), (B[4:], [([r for r in t2[4:]], anche, .20, -12)], 'pas', .8, .05, 0, .8)], arp=[0, None, 2, None, 1, None, 2, None], plus=glas, rev=(.28, 2.8))
def valse():        # attaque tout de suite par la mélodie ; la reprise passe dans le grave
    A = S_('Gm Eb Bb F Gm Cm D D'); B = S_('Eb Bb F Gm Eb Cm D D'); t1, t2 = ancien('valse')
    suite('valse', 100, [(A, [(t1, musette, .22, 0)], 'berceuse', 1, .055, .08, 1), (B, [(t2, musette, .20, 0)], 'cendres', 1, .065, .09, 1), (A, [(t1, boite, .20, 0)], None, 0, .06, 0, .5), (A, [(t1, grave, .22, -12)], 'cendres', 1, .065, .09, 1), (B, dialogue(t2, musette, boite, .21, .22), 'cendres', 1, .065, .09, 1)], bar=12, basse=[0], arp=[None, 1, 2])
def givre():        # presque rien au début : des gouttes de verre ; le rythme se construit peu à peu
    A, B, t1, t2 = morceau('givre')
    suite('givre', 94, [(A[:4], [], None, 0, .05, .11, .4), (A, [(t1, cristal, .23, 0)], 'pas', .9, .055, .07, .9), (B, dialogue(t2, cristal, choeur, .23, .18, -12), 'glace', 1, .07, .08, 1), (A, [(t1, cristal, .22, 0), (t1, grave, .09, -12)], 'glace', 1, .07, .07, 1), (B[4:], [(t2[4:], cristal, .21, 0)], None, 0, .06, 0, .5)], arp=[2, 3, 4, 3, 2, 4, 3, 1], arp_voix=boite, plus=lambda F, st, ch: vent(F, .02, 1500), rev=(.3, 3.0))
def veillee():      # la voix de la B garde le thème, une voix grave lui répond ; un passage à deux, sans batterie
    A = ['Dm', 'Bb', 'Gm', 'A']*2; B = S_('Bb C Dm Dm Gm Bb A A')
    suite('veillee', 88, [(A[:4], [], 'pose', .7, .05, .06, 1), (A, dialogue(O.T_PROF, voix_B, grave, .25, .21, -12), 'pose', .8, .065, .05, 1), (B, [(O.T_VEIL, voix_B, .24, 0)], 'pose', .85, .07, .055, 1), (A, [(O.T_PROF, flute, .22, 0)], None, 0, .045, .06, .5), (B, [(O.T_VEIL, voix_B, .23, 0), (O.T_VEIL, grave, .10, -12)], 'pose', .9, .07, .055, 1)], arp=[0, 1, 2, 1, 0, 1, 2, 1], rev=(.24, 2.4))
def echiquier():    # le motif de bois commence seul ; chaque « coup » a sa réponse
    A = S_('Dm C Bb C Dm F Gm A'); B = S_('Bb F C Dm Bb F Gm A'); t1, t2 = ancien('echiquier')
    suite('echiquier', 94, [(A[:4], [], None, 0, 0, .13, .6), (A, dialogue(t1, bois, voix_B, .27, .21), 'doux', 1, .05, .075, 1), (B, [(t2, voix_B, .23, 0)], 'doux', 1.05, .07, .08, 1), (A, dialogue(t1, voix_B, bois, .22, .27), 'doux', 1.05, .06, .075, 1), (B[4:], [(t2[4:], bois, .27, 0)], 'pas', .8, .05, 0, .8)], arp=[0, None, 2, 1, 0, 2, None, 1], arp_voix=bois, rev=(.18, 1.8))
def aube():         # la carte : une flûte tranquille, un passage de nappes seules
    A = S_('Em D G A Em Bm G A'); B = S_('G A Bm Em G D A A'); t1, t2 = ancien('aube')
    suite('aube', 90, [(A, [(t1, flute, .22, 0)], 'pas', .9, .065, .055, 1), (B, dialogue(t2, voix_B, flute, .22, .22), 'doux', .95, .07, .06, 1), (A[:4], [], 'pas', .7, .075, .06, .7), (A, [(t1, voix_B, .23, 0), (t1, flute, .09, 0)], 'doux', 1, .07, .055, 1)], arp=[0, 1, 2, 3, 2, 1, 2, 1])
globals()[NOM]()
