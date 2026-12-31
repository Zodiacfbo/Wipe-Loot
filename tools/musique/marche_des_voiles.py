"""« La marche des voilés » : à part de la bande-son, dans la famille d'« Un seul souffle » (docs/MUSIQUE.md §13).
Un peuple traverse le désert. 12/8 à 76, do dièse phrygien (le ré naturel frotte contre le bourdon). Le motif sol#-la-sol#-mi vient d'« Un seul souffle ».
Tout est calculé ici, aucun enregistrement. Usage : python3 marche_des_voiles.py <dossier> long|boucle   (boucle : sans le début ni la fin, pour un combat)"""
import sys, os, wave, numpy as np
from scipy.signal import butter, sosfilt, iirpeak, lfilter
from scipy.fft import next_fast_len
from scipy.ndimage import maximum_filter1d, uniform_filter1d
DOS, MODE = sys.argv[1], sys.argv[2]
_u = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'un_seul_souffle.py')).read()
L_ = [('Le désert', 5), ('Les pas', 6), ('Les tambours', 8), ('Les voilés', 12), ('La halte', 6), ('La horde', 16), ('Au loin', 5)]
PARTS = L_ if MODE == 'long' else [(n, 0 if i in (0, 1, 6) else 4 if i == 4 else k) for i, (n, k) in enumerate(L_)]
SR = 44100; BAR = 24; ST = 60/76/6; RG = np.random.default_rng(11)          # une mesure = 12 croches = 24 pas
DEB = np.cumsum([0]+[n for _, n in PARTS]); BARS = int(DEB[-1]); N = next_fast_len(int(round(BARS*BAR*ST*SR)))
exec(_u[_u.index('hz = lambda'):_u.index('B = {k: Bus()')])
B = {k: Bus() for k in 'vent pas peaux clap taiko gorge anche cordes choeur_o choeur_a cuivres basse coeur metal souffle solo verre'.split()}
exec(_u[_u.index('# ---------- les instruments'):_u.index('# ---------- la partition')]); exec(_u[_u.index('def tour('):_u.index('S = {k: v.b')])
P = dict(zip(('desert', 'pas', 'tambours', 'voiles', 'halte', 'horde', 'loin'), map(int, DEB))); KS = []; FIN = P['loin']
# ---------- l'harmonie et la mélodie (temps en croches : 12 par mesure) ----------
AC = {'C#': (37, [49, 56, 61, 64], 13, 15), 'D': (38, [50, 57, 62, 66], 14, 16), 'B': (35, [47, 54, 59, 62], 14, 15), 'A': (33, [45, 52, 57, 61], 14, 16), 'F#': (30, [42, 49, 54, 57], 14, 15)}
CV = 'C# C# D C# C# B D C#'.split(); CH1 = 'C# A D C# F# B D C#'.split(); CH2 = 'C# A D C# F# D B C#'.split()
TA = [[(0, 5, 68), (5, 1, 69), (6, 6, 68)], [(0, 3, 69), (3, 3, 68), (6, 6, 64)], [(0, 5, 66), (5, 1, 68), (6, 3, 69), (9, 3, 66)], [(0, 9, 64), (9, 3, 62)],
      [(0, 3, 61), (3, 3, 64), (6, 6, 68)], [(0, 3, 66), (3, 3, 64), (6, 6, 62)], [(0, 6, 69), (6, 3, 68), (9, 3, 66)], [(0, 3, 64), (3, 3, 62), (6, 6, 61)]]
TB = [[(0, 6, 73), (6, 3, 71), (9, 3, 69)], [(0, 6, 73), (6, 6, 76)], [(0, 3, 74), (3, 3, 73), (6, 6, 69)], [(0, 9, 68), (9, 3, 69)],
      [(0, 6, 73), (6, 3, 74), (9, 3, 73)], [(0, 6, 74), (6, 3, 73), (9, 3, 69)], [(0, 3, 71), (3, 3, 69), (6, 3, 66), (9, 3, 62)], [(0, 12, 61)]]
def acc(b):
    if P['horde'] <= b < FIN: i = b-P['horde']; return CH1[i] if i < 8 else CH2[i-8]
    if P['tambours'] <= b < P['halte']: i = b-(P['voiles'] if b >= P['voiles'] else P['tambours']); return CV[i % 8]
    return 'C#'
# ---------- les instruments nouveaux ----------
def peau_basse(f=72, d=.34):          # le grand tambour sur cadre : un coup de paume au centre, la peau qui grésille
    n = int(1.1*SR); t = np.arange(n)/SR; x = np.sin(2*np.pi*np.cumsum(f*(1+.35*np.exp(-t/.03)))/SR)*np.exp(-t/d)
    for r, g, dd in ((1.6, .35, .12), (2.3, .22, .09), (3.2, .14, .05)): x += g*np.sin(2*np.pi*f*r*(1+RG.normal(0, .012))*t+RG.random()*6)*np.exp(-t/dd)
    gr = bp(RG.standard_normal(n), 700, 3800)*np.exp(-t/.16)*(.5+.5*np.sign(np.sin(2*np.pi*f*t)))
    return np.tanh(1.4*(x+.10*gr+.5*lp(RG.standard_normal(n), 900)*np.exp(-t/.012))*np.minimum(1, t/.0015))*env(n, .001, .1)
def bord(f=330, d=.05, clair=1.):     # le bord du cadre, au bout des doigts
    n = int(.35*SR); t = np.arange(n)/SR; x = sum(g*np.sin(2*np.pi*f*r*(1+RG.normal(0, .015))*t+RG.random()*6)*np.exp(-t/(d*q)) for r, g, q in ((1, .7, 1), (1.51, .5, .8), (2.27, .35, .6), (3.4, .2, .4)))
    return (x+clair*.8*bp(RG.standard_normal(n), 1100, 4800)*np.exp(-t/.018))*np.minimum(1, t/.0008)*env(n, .0005, .05)
def pas_foule():                      # trente personnes qui posent le pied presque ensemble dans le sable
    n = int(.75*SR); y = np.zeros((2, n))
    for _ in range(30):
        m = int(RG.uniform(.13, .26)*SR); t = np.arange(m)/SR; i = int(np.clip(RG.normal(.07, .032), 0, .2)*SR); g = RG.uniform(.4, 1); a = (RG.uniform(-.8, .8)+1)*np.pi/4
        sable = bp(RG.standard_normal(m), 350*RG.uniform(.8, 1.3), 2600*RG.uniform(.7, 1.2))*np.exp(-((t-.05)/.045)**2)*(.6+.4*np.sign(RG.standard_normal(m)))
        x = .45*sable+np.sin(2*np.pi*np.cumsum(58*RG.uniform(.85, 1.2)*(1+.5*np.exp(-t/.02)))/SR)*np.exp(-t/.05)*np.minimum(1, t/.004); x *= env(m, .001, .04)
        y[0, i:i+m] += x*g*np.cos(a); y[1, i:i+m] += x*g*np.sin(a)
    return y/5
def claque():                         # des mains, dans la foule
    n = int(.4*SR); y = np.zeros((2, n))
    for _ in range(14): m = int(.12*SR); t = np.arange(m)/SR; i = int(np.clip(RG.normal(.02, .011), 0, .08)*SR); f = RG.uniform(800, 1500); x = bp(RG.standard_normal(m), f, f*1.9)*np.exp(-t/.022)*env(m, .0008, .03); a = RG.uniform(0, np.pi/2); y[0, i:i+m] += x*np.cos(a); y[1, i:i+m] += x*np.sin(a)
    return y/3
def pose2(bus, y, pas, g): 
    i = (int(round(pas*ST*SR))+np.arange(y.shape[1])) % N; bus.b[:, i] += y*g
def gorge(m, dur, g, pas, sif, rude=.5, a=1.2, r=1.5):      # chant de gorge : une note très grave, et un sifflement qui se promène dans ses harmoniques
    n = int((dur*ST+r)*SR); t = np.arange(n)/SR; f = hz(m)*(1+.004*np.sin(2*np.pi*.23*t+RG.random()*6)+.0025*lp(RG.standard_normal(n), 6)*20); ph = 2*np.pi*np.cumsum(f)/SR
    q = np.interp(t, np.linspace(0, dur*ST, len(sif)*8), np.convolve(np.pad(np.repeat(sif, 8).astype(float), 3, 'edge'), np.ones(7)/7, 'valid')); y = np.zeros(n)
    z1 = np.exp(1j*ph).astype('c8'); zh = np.ones(n, 'c8'); q = q.astype('f4'); y = y.astype('f4')
    for h in range(1, 34):
        zh *= z1; fh = h*hz(m); form = np.exp(-((fh-330)/190)**2)+.55*np.exp(-((fh-760)/260)**2)+.16*np.exp(-((fh-2300)/600)**2)+.10
        o = zh.imag*np.float32(np.cos(h*h*.21))+zh.real*np.float32(np.sin(h*h*.21)); y += np.float32(form/h**.45)*o
        if min(sif)-2 < h < max(sif)+2: y += np.float32(.9)*np.exp(-((h-q)/np.float32(.55))**2)*o
    y = y*(1-rude*.45+rude*.45*np.sin(ph/2))+.05*bp(RG.standard_normal(n), 300, 1800); B['gorge'].pose(np.tanh(.42*y)*env(n, a, r), pas, g)
def anche(rows, b0, g, tr=0, pan=.08, bus='anche'):         # une flûte à anche, grave et voilée : elle glisse, elle orne, elle respire
    notes = [(b0*BAR+b*BAR+s*2, d*2, m+tr) for b, r in enumerate(rows) for s, d, m in r]
    phr, cur = [], [notes[0]]
    for a, b in zip(notes, notes[1:]):
        if b[0]-(a[0]+a[1]) > .5: phr.append(cur); cur = []
        cur.append(b)
    for ph in phr+[cur]:
        deb = ph[0][0]; L = ph[-1][0]+ph[-1][1]-deb; n = int((L*ST+.5)*SR); p = np.full(n, float(ph[0][2])); e = np.zeros(n); vb = np.zeros(n)
        for i, (s, d, m) in enumerate(ph):
            a, z = int((s-deb)*ST*SR), int((s+d-deb)*ST*SR); p[a:] = m; k = z-a; tt = np.arange(k)/SR; u = tt/tt[-1]
            if d >= 6 and i: w = int(.075*SR); p[a:a+w] = m+(1 if m % 12 in (8, 1, 4) else 2)          # la note voisine, juste avant
            e[a:z] = (.70+.30*np.sin(np.pi*np.minimum(1, u*1.05)))*(1-.28*np.exp(-tt/.04)); vb[a:z] = np.clip((tt-.30)/.6, 0, 1)
        z = int(L*ST*SR); e[z:] = np.linspace(e[z-1], 0, n-z)**1.5; e[:int(.09*SR)] *= np.linspace(0, 1, int(.09*SR))**1.3
        c = 1-np.exp(-1/(.028*SR)); p = lfilter([c], [1, c-1], p, zi=[p[0]*(1-c)])[0]; p -= .5*np.exp(-np.arange(n)/SR/.07); e = lp(np.pad(e, (3000, 0)), 12, 1)[3000:]; t = np.arange(n)/SR
        f = hz(p+vb*.17*np.sin(2*np.pi*4.6*t+.7*np.sin(1.1*t))); x = scie(f)+.6*np.sin(2*np.pi*np.cumsum(f)/SR)
        x = 1.0*lp(x, 700)+.55*bp(x, 380, 620, 1)+.42*bp(x, 1000, 1600, 1)*e+.10*lp(x, 3000)*e+.035*bp(RG.standard_normal(n), 600, 3200)*(.6+.4*e); B[bus].pose(x*e, deb, g, pan)
# ---------- la partition ----------
vb = np.zeros((2, N))                                        # le vent : des bandes de bruit qui respirent chacune à son rythme
for f, g in ((180, .7), (320, .9), (560, .8), (950, .5), (1600, .25)):
    for c in (0, 1): k = np.fft.rfft(RG.standard_normal(N)); k[int(.22*N/SR):] = 0; o = np.fft.irfft(k, N); o = np.clip(o/o.std()*.35+.45, 0, 1.6)**2; vb[c] += tour(bp, RG.standard_normal((1, N)), f*.8, f*1.25)[0]*o*g*np.sqrt(200/f)
gv = np.interp(np.arange(N)/SR/ST/BAR, *zip(*sorted({0: .35 if MODE == 'boucle' else 1., P['tambours']: .35 if MODE == 'boucle' else .6, P['voiles']: .22, P['halte']-.2: .22, P['halte']+.4: .9, P['horde']-.1: .8, P['horde']+.2: .2, FIN: .2, BARS: .35 if MODE == 'boucle' else 1.}.items()))); B['vent'].b = vb*gv
PF = [pas_foule() for _ in range(6)]; CL = [claque() for _ in range(5)]; DO = [peau_basse(RG.uniform(70, 75)) for _ in range(5)]; TK = [bord(RG.uniform(310, 345)) for _ in range(5)]; KA = [bord(RG.uniform(440, 480), .03, .7) for _ in range(5)]
GROS, MOYEN, PETIT = [[taiko(*a) for _ in range(4)] for a in ((52, .6, 2.0, .5), (80, .34, 1.1, .6), (124, .17, .6, .75))]
for b in range(BARS):                                        # la foule marche sur chaque temps ; elle s'arrête à la halte, puis s'éloigne
    if P['halte'] <= b < P['horde'] or (MODE == 'long' and b < 2): continue
    g = np.interp(b, [2, P['tambours'], P['tambours']+1], [.3, 1., .8]) if MODE == 'long' and b < P['voiles'] else .62 if b < P['halte'] else .8 if b < FIN else .9*(1-(b-FIN)/(BARS-FIN))**1.3
    for i in range(4): pose2(B['pas'], PF[RG.integers(6)], b*BAR+6*i, g*(1. if i % 2 == 0 else .78))
def frappe(b, motif, g):
    for tok in motif.split():
        k, l, f = float(tok[1:].split(':')[0])*2, tok[0], float(tok.split(':')[1])*RG.uniform(.9, 1.06); q = b*BAR+k+RG.normal(0, .05); j = RG.integers(4)
        if l == 'D': B['peaux'].pose(DO[j], q, g*f, -.12); KS.append(q) if f > .7 else 0
        elif l == 'T': B['peaux'].pose(TK[j], q, .55*g*f, .28)
        elif l == 'K': B['peaux'].pose(KA[j], q, .42*g*f, -.38)
        elif l == 'C': pose2(B['clap'], CL[j], q, g*f)
        else: B['taiko'].pose({'G': GROS, 'M': MOYEN, 'P': PETIT}[l][j], q, g*f, {'G': 0, 'M': -.35, 'P': .4}[l]); KS.append(q) if l == 'G' and f > .6 else 0
R0 = 'D0:.9 D6:.6'; R1 = 'D0:1 T3:.4 D6:.8 T9:.5 K11:.3'; R2 = 'D0:1 K2:.35 T3:.6 K5:.35 D6:.85 D8:.5 T9:.65 K10:.3 K11:.4'; R3 = 'D0:1 K1:.25 K2:.4 T3:.7 K4:.25 K5:.4 D6:.9 K7:.25 D8:.6 T9:.8 K10:.4 K10.5:.3 T11:.5'
R4 = 'D0:1 T1:.4 T2:.5 D3:.7 T4:.5 T5:.6 D6:.8 T7:.5 T8:.65 T9:.7 T9.5:.6 T10:.75 T10.5:.7 T11:.85 T11.5:.8'
H1 = 'G0:1 P2:.25 M3:.6 P5:.3 G6:.85 M8:.45 M9:.65 P10:.3 P11:.4'; H2 = 'G0:1 M0:.4 P1:.2 P2:.35 M3:.75 P4:.25 P5:.4 G6:.95 M6:.4 M8:.6 G9:.6 M9:.6 P10:.4 P10.5:.3 P11:.5'; HR = 'G0:1 M3:.6 P4:.4 P5:.45 G6:.8 M7:.55 M8:.62 M9:.7 M9.5:.6 M10:.78 M10.5:.7 G11:.85 M11.5:.8'
for b in range(P['pas']+2, P['tambours']): frappe(b, R0, .55+.08*(b-P['pas']))
for b in range(P['tambours'], P['voiles']): i = b-P['tambours']; frappe(b, R4 if i == 7 else R1 if i < 4 else R2, .85)
for b in range(P['voiles'], P['halte']): i = b-P['voiles']; frappe(b, R4 if i == 11 else R3 if i >= 4 else R2, .9); frappe(b, 'C3:.6 C9:.75' if i % 2 else 'C3:.6 C9:.6 C10:.45', .9 if i >= 4 else 0); frappe(b, 'G0:.75 G6:.5' if i < 8 else H1, .8)
for b in range(P['horde'], FIN): i = b-P['horde']; frappe(b, R4 if i % 8 == 7 else R3, .85); frappe(b, HR if i % 8 == 7 else H1 if i < 4 else H2, 1.); frappe(b, 'C3:.8 C9:.9', .9)
for b in range(FIN, BARS-1): frappe(b, R1 if b < FIN+2 else R0, .7*(1-(b-FIN)/(BARS-FIN)))
nr = P['horde']*BAR                                          # la halte finit sur un roulement qui gonfle
for k in range(30): u = k/30; B['taiko'].pose(MOYEN[k % 4] if k % 3 else GROS[k % 4], nr-30+k+RG.normal(0, .05), .10+.75*u**2, (-.4, .4)[k % 2])
SIF = [8, 8, 9, 8, 10, 9, 8, 7, 8, 9, 12, 10, 9, 8]
def bourdon(b0, b1, g, k=0, **o):                            # le chant de gorge, par souffles de quatre mesures qui se recouvrent
    for b in range(b0, b1, 4): d = min(4, b1-b); gorge(37, d*BAR+4, g, b*BAR, (SIF*3)[k+b % 5:k+b % 5+4*d], **o); gorge(25, d*BAR+4, g*.5, b*BAR, [16]*4, rude=.9)
if MODE == 'long': bourdon(0, P['tambours'], .55, a=2.2)
bourdon(P['tambours'], P['voiles'], .42); bourdon(P['voiles'], P['halte'], .34); bourdon(P['halte'], P['horde'], .62); bourdon(P['horde'], FIN, .30)
if MODE == 'long': bourdon(FIN, BARS, .5, r=3.)
def ostinato(b, oct, g, fort):
    r, _, n2, ti = AC[acc(b)]; r = r+12 if r < 34 else r
    for i, d in enumerate((0, 12, 7, 12, n2, 12, 0, 12, 7, ti, n2, 12)): h = 1. if i % 3 == 0 else .55; B['cordes'].pose(spic(r+d+oct, fort, i % 3), b*BAR+2*i+RG.normal(0, .04), g*h, -.3 if oct == 0 else .35)
for b in range(P['tambours']+4, P['voiles']): ostinato(b, 0, .22+.04*(b-P['tambours']-4), False)
for b in range(P['voiles'], P['halte']): ostinato(b, 0, .42+.02*(b-P['voiles']), b >= P['voiles']+4)
for b in range(P['horde'], FIN): ostinato(b, 0, .68, True); ostinato(b, 12, .30 if b < P['horde']+8 else .42, True)
def basse(b, g):
    r = AC[acc(b)][0]; n = int(ST*2*SR*1.02); t = np.arange(n)/SR
    for k in range(12): x = scie(hz(r)*np.ones(n), RG.random())+scie(hz(r+.12)*np.ones(n), RG.random())+scie(hz(r+12.05)*np.ones(n), RG.random())*.5; h = 1. if k in (0, 6) else .7 if k in (3, 9) else .42; B['basse'].pose(np.tanh(1.5*(lp(x, 250)+lp(x, 1000)*np.exp(-t/.05)*h))*np.exp(-t/.16)*env(n, .005, .04), b*BAR+2*k, g*h)
for b in range(P['voiles'], P['halte']): basse(b, .40)
for b in range(P['horde'], FIN): basse(b, .56)
def crie(v, m, d, pas, g, a=.02):                            # la voix de la foule : grave, un peu rauque, avec le souffle de l'attaque
    choeur.p = pas+RG.normal(0, .05); choeur(v, m, d*2, g, a=a, r=.14, k=9)
    n = int(.16*SR); t = np.arange(n)/SR; B['choeur_'+v].pose(bp(RG.standard_normal(n), 300, 2200)*np.exp(-t/.04)*env(n, .004, .05), pas, g*1.6, RG.uniform(-.4, .4))
APPEL = ((0, 2.4, 'o', 1.), (3, 2.4, 'a', .85), (6, 1.5, 'o', .9), (8, .9, 'o', .7), (9, 2.4, 'a', 1.)); REPONSE = ((0, 2.4, 'o', .9), (6, 5, 'a', .8))
for b in range(P['voiles'], P['halte']):                     # l'appel, puis la réponse
    i = b-P['voiles']; r, t, n2, _ = AC[acc(b)]
    for k, d, v, h in (APPEL if i % 2 == 0 or i >= 8 else REPONSE):
        for j, m in enumerate((t[0], t[1], r, t[2])[:3 if i < 8 else 4]): crie(v, m+(n2-12 if (k == 9 and j == 0 and i >= 4 and acc(b) == 'C#') else 0), d, b*BAR+k*2, .15*h*(1, .8, .9, .6)[j])
for b in range(P['horde'], FIN):
    i = b-P['horde']; r, t, _, _ = AC[acc(b)]
    for k, d, v, h in APPEL: [crie(v, m, d, b*BAR+k*2, .11*h) for m in (t[0], t[1], max(r, 33))]
    choeur.p = b*BAR; [choeur('a' if i >= 8 else 'o', m, 23, .06 if i < 8 else .085, a=.08, r=.4) for m in t[1:]]
R_ = lambda rows, *k: [rows[i] if i is not None else [] for i in k]
if MODE == 'long': anche([[], [], [(0, 6, 68), (6, 2, 69), (8, 4, 68)], [(0, 9, 64)], []], P['desert'], .50, 0); anche([[(6, 2, 61), (8, 2, 64), (10, 2, 66)], [(0, 9, 68)], [], [(0, 4, 66), (4, 2, 64), (6, 6, 62)], [(0, 9, 61)]], P['pas'], .52, 0)
anche(TA, P['tambours'], .80); anche(TA[:4], P['voiles']+8, .70); anche(TA, P['voiles'], .30, -12, -.3)
HL = [[(0, 8, 73), (8, 1, 74), (9, 3, 73)], [(0, 4, 69), (4, 2, 71), (6, 6, 68)], [(0, 3, 69), (3, 1, 68), (4, 2, 66), (6, 3, 64), (9, 3, 62)], [(0, 11, 61)], [(0, 3, 64), (3, 3, 66), (6, 6, 68)], [(0, 7, 69)]]
anche(HL if MODE == 'long' else HL[:2]+HL[4:], P['halte'], .85)                                                       # à la halte, elle est seule
for b in range(P['halte'], P['horde']): [B['coeur'].pose(battement(f), b*BAR+k, .8*f) for k, f in ((0, 1.), (3, .6), (12, .85), (15, .5))]
for i, r in enumerate(TA+TB):                                # la horde : les cors prennent le thème, l'anche et la corde par-dessus
    b = P['horde']+i
    for s, d, m in r: B['cuivres'].pose(cuivre(m-12, d*2, 1., .05), b*BAR+s*2, .34, -.22); B['cuivres'].pose(cuivre(m-24, d*2, .9, .05), b*BAR+s*2, .28, .22)
anche(TA+TB, P['horde'], .62); soliste([[(s*.0+s, d, m) for s, d, m in r] for r in TB], P['horde']+8, B['solo'], .5)
if MODE == 'long': anche([[(0, 6, 68), (6, 2, 69), (8, 4, 68)], [(0, 9, 64)], [(6, 3, 62), (9, 3, 64)], [(0, 9, 61)]], FIN, .42)
for b, g in ((P['tambours'], .55), (P['voiles'], .8), (P['voiles']+8, .7), (P['horde'], 1.1), (P['horde']+8, .95), (FIN, .9 if MODE == 'long' else 0)):       # les murs de cuivres
    if g: [B['cuivres'].pose(cuivre(m, 22, 1.15, .04), b*BAR, .30*g, p) for m, p in ((25, 0), (37, -.4), (44, .4), (38 if g < .8 else 49, 0))]; B['taiko'].pose(taiko(37, 1.3, 4, .5), b*BAR, 1.0*g); KS.append(b*BAR)
for b in list(range(P['voiles']+4, P['halte'], 2))+list(range(P['horde'], FIN, 2)): B['metal'].pose(enclume(), b*BAR+18, .32, .3)
B['souffle'].pose(souffle(1.7), P['horde']*BAR-1.7/ST-.5, .6); [verre(m, 60, .07, (P['halte']+b)*BAR, p) for b, m, p in ((0, 80, .5), (2, 81, -.5))]
# ---------- le mélange ----------
S = {k: v.b for k, v in B.items()}; S['cordes'] = corps(S['cordes'], ((190, 3, .7), (420, 3, .8), (900, 2.5, .7), (2300, 2, .3))); S['solo'] = corps(S['solo'], ((220, 3, .8), (440, 4, .9), (1050, 3, .9), (2200, 2.5, .35)))
S['anche'] = corps(S['anche'], ((330, 2.5, .4), (560, 3, .7), (1250, 3.5, .8)))
S['choeur'] = 1.7*(formants(S.pop('choeur_o'), ((400, 5, 1.), (750, 6, .8), (2300, 8, .14), (150, 1.5, .3)))+formants(S.pop('choeur_a'), ((620, 5, 1.), (1050, 6, .75), (2400, 8, .2), (160, 1.5, .28))))
du = np.zeros(N); tt = np.arange(int(.5*SR))/SR; cr = np.minimum(1, tt/.006)*np.exp(-tt/.12)
for k in KS: i = int(k*ST*SR); j = (i+np.arange(len(cr))) % N; du[j] = np.maximum(du[j], cr)
for k, d in (('basse', .7), ('choeur', .25), ('cuivres', .3), ('cordes', .22), ('gorge', .3)): S[k] = S[k]*(1-d*du)
G = dict(vent=.55, pas=.70, peaux=.34, clap=1.0, taiko=.29, gorge=.26, anche=.36, cordes=.85, choeur=1.35, cuivres=.46, basse=.46, coeur=.30, metal=.2, souffle=.9, solo=.12, verre=.4)
E = dict(vent=.2, pas=.22, peaux=.3, clap=.5, taiko=.32, gorge=.35, anche=.85, cordes=.28, choeur=.55, cuivres=.42, basse=.03, coeur=.08, metal=.6, souffle=.5, solo=.5, verre=.8)
G.update({k: float(v) for k, v in (a.split('=') for a in sys.argv[3:])})
t = np.arange(int(4.6*SR))/SR; ir = np.zeros((2, N))           # de grandes dunes : un écho long et sombre
for c in (0, 1): x = RG.standard_normal(len(t)); ir[c, int(.03*SR):int(.03*SR)+len(t)] = (bp(x, 120, 700)*np.exp(-t/.75)+bp(x, 700, 2500)*np.exp(-t/.48)*.8+hp(x, 2500)*np.exp(-t/.15)*.35)*np.minimum(1, t/.03)
ir /= np.sqrt((ir**2).sum(1, keepdims=True)); sec = sum(G[k]*S[k] for k in S); en = sum(G[k]*E[k]*S[k] for k in S)
m = sec+np.fft.irfft(np.fft.rfft(tour(hp, en, 110))*np.fft.rfft(ir), N)
ms, cs = (m[0]+m[1])/2, (m[0]-m[1])/2; cs = tour(hp, cs[None], 140)[0]; m = np.stack([ms+cs, ms-cs]); m = tour(hp, m, 28); m += .35*tour(bp, m, 600, 3000, 1)
m *= .20/np.sqrt((m[:, int(P['horde']*BAR*ST*SR):int(FIN*BAR*ST*SR)]**2).mean()); m = np.tanh(1.15*m)/1.15
pk = maximum_filter1d(np.abs(m).max(0), 441, mode='wrap'); m = m*uniform_filter1d(np.minimum(1, .89/np.maximum(pk, 1e-9)), 441, mode='wrap')
if MODE == 'long': k = int(1.2*SR); m[:, :k] *= np.linspace(0, 1, k)**1.5; k = int(6*SR); m[:, -k:] *= np.cos(np.linspace(0, np.pi/2, k))**1.5
for i, (nom, nb) in enumerate(PARTS):
    if not nb: continue
    a, z = int(DEB[i]*BAR*ST*SR), int(DEB[i+1]*BAR*ST*SR); q = m[:, a:z].mean(0); s = np.abs(np.fft.rfft(q))**2; f = np.fft.rfftfreq(len(q), 1/SR); r = lambda u, v: np.sqrt(s[(f >= u) & (f < v)].sum()*2)/len(q)
    print(f'{nom:13s}{a/SR:6.1f}s niv {np.sqrt((m[:, a:z]**2).mean()):.3f} pic {np.abs(m[:, a:z]).max():.2f} <120 {r(20,120):.3f} 120-300 {r(120,300):.3f} 300-2k {r(300,2000):.3f} 2-6k {r(2000,6000):.4f}  '+' '.join(f'{k}:{G[k]*np.sqrt((S[k][:, a:z]**2).mean()):.3f}' for k in S if (S[k][:, a:z]**2).mean() > 1e-6))
print('durée', round(N/SR, 2), 'raccord', round(float(np.abs(m[:, 0]-m[:, -1]).max()), 4))
if os.environ.get('TIGES'): np.savez(f'{DOS}/tiges_{MODE}.npz', m=m.astype('f4'), **{k: (G[k]*v).astype('f4') for k, v in S.items()})
w = wave.open(f'{DOS}/marche_{MODE}.wav', 'wb'); w.setparams((2, 2, SR, 0, 'NONE', '')); w.writeframes((m.T*32767).astype('<i2').tobytes()); w.close()
