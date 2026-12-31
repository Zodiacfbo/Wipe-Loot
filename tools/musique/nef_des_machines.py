"""« La nef des machines » : à part de la bande-son, dans l'album du niveau à part (docs/MUSIQUE.md §16). Une cathédrale où l'on prie des machines.
4/4 à 96, do dièse mineur : grand orgue, moines, automates, pistons et rouages. Le motif sol#-la-sol#-mi vient d'« Un seul souffle ».
Tout est calculé ici, aucun enregistrement. Usage : python3 nef_des_machines.py <dossier> long|boucle   (boucle : sans le début ni la fin)"""
import sys, os, wave, numpy as np
from scipy.fft import next_fast_len
from scipy.signal import butter, sosfilt, iirpeak, lfilter
from scipy.ndimage import maximum_filter1d, uniform_filter1d
DOS, MODE = sys.argv[1], sys.argv[2]; LONG = MODE == 'long'
_u = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'un_seul_souffle.py')).read()
L_ = [('Le réveil', 8), ('L’orgue', 8), ('Les rouages', 12), ('Les prêtres', 16), ('La panne', 6), ('La nef', 16), ('La veille', 6)]
PARTS = L_ if LONG else [(n, 0 if i in (0, 1, 6) else 4 if i == 4 else k) for i, (n, k) in enumerate(L_)]
SR = 44100; BAR = 16; ST = 60/96/4; RG = np.random.default_rng(40)
DEB = np.cumsum([0]+[n for _, n in PARTS]); BARS = int(DEB[-1]); N = next_fast_len(int(round(BARS*BAR*ST*SR)))
exec(_u[_u.index('hz = lambda'):_u.index('B = {k: Bus()')])
B = {k: Bus() for k in 'orgue plein arpege pedale moines_o moines_a robots_e robots_o choeur_o choeur_a kick piston rouages metal basse data ronfle cordes taiko solo machine cuivres'.split()}
exec(_u[_u.index('# ---------- les instruments'):_u.index('# ---------- la partition')]); exec(_u[_u.index('def tour('):_u.index('S = {k: v.b')])
P = dict(zip(('reveil', 'orgue', 'rouages', 'pretres', 'panne', 'nef', 'veille'), map(int, DEB))); FIN = P['veille']; KS = []
# ---------- l'harmonie et le thème (temps en doubles croches : 16 par mesure) ----------
AC = {'C#': (37, [56, 61, 64]), 'A': (33, [57, 61, 64]), 'F#': (30, [57, 61, 66]), 'G#': (32, [56, 60, 63]), 'E': (28, [56, 59, 64]), 'D': (26, [57, 62, 66])}
CY = 'C# A F# G# C# E D G#'.split(); CZ = 'C# A F# G# C# E D G#'.split()
TA = [[(0, 6, 68), (6, 2, 69), (8, 8, 68)], [(0, 8, 64), (8, 4, 61), (12, 4, 64)], [(0, 6, 66), (6, 2, 68), (8, 8, 69)], [(0, 12, 68), (12, 4, 60)],
      [(0, 6, 61), (6, 2, 63), (8, 8, 64)], [(0, 6, 71), (6, 2, 69), (8, 8, 68)], [(0, 8, 66), (8, 4, 69), (12, 4, 74)], [(0, 8, 72), (8, 8, 68)]]
TB = [[(0, 8, 73), (8, 4, 71), (12, 4, 68)], [(0, 8, 69), (8, 4, 73), (12, 4, 76)], [(0, 12, 73), (12, 4, 69)], [(0, 8, 72), (8, 8, 68)],
      [(0, 6, 73), (6, 2, 75), (8, 8, 76)], [(0, 8, 75), (8, 4, 71), (12, 4, 68)], [(0, 8, 74), (8, 4, 69), (12, 4, 66)], [(0, 8, 68), (8, 4, 66), (12, 4, 63)]]
def acc(b):
    for k in ('veille', 'nef', 'panne', 'pretres', 'rouages', 'orgue', 'reveil'):
        if b >= P[k] and dict(zip(P, [n for _, n in PARTS]))[k]: return 'C#' if k in ('reveil', 'veille', 'panne') else CY[(b-P[k]) % 8]
# ---------- les instruments nouveaux ----------
JEUX = dict(flute={1: 1., 2: .28, .5: .3}, principal={.5: .5, 1: 1., 2: .55, 3: .20, 4: .22}, plein={.5: .7, 1: 1., 2: .75, 3: .36, 4: .42, 6: .16, 8: .13}, pedale={.5: 1., 1: .9, 2: .45, 3: .12, 4: .16})
def tuyau(m, dur, jeu, r=.09, anche=0.):          # une note d'orgue : un tuyau par jeu, chacun avec son souffle et son petit désaccord
    c = (m, dur, jeu, r, anche)
    if c in _c: return _c[c]
    n = int((dur*ST+r)*SR); t = np.arange(n, dtype='f4')/SR; y = np.zeros(n, 'f4')
    for p, g in JEUX[jeu].items():
        f = hz(m)*p*2**(RG.normal(0, 2.2)/1200); a = .02+.05*min(1, 90/f); at = 1-np.exp(-t/a, dtype='f4'); o = np.zeros(n, 'f4')
        for h, gh in ((1, 1.), (2, .34), (3, .17), (4, .08), (5, .05)):
            if f*h < 5200: o += np.float32(gh*(1. if f*h < 1500 else (1500/(f*h))**.8))*np.sin(np.float32(2*np.pi*f*h)*t+np.float32(RG.random()*6))
        y += np.float32(g)*o*at*(1+np.float32(.03)*np.sin(np.float32(2*np.pi*RG.uniform(.3, .9))*t+np.float32(RG.random()*6)))
        y += np.float32(g*.10)*bp(RG.standard_normal(n), min(f*1.5, 3000), min(f*3.2, 6000)).astype('f4')*np.exp(-t/.03, dtype='f4')
    if anche: x = scie(hz(m)*np.ones(n), RG.random()); y += (anche*(lp(x, 1800)+.6*bp(x, 500, 1100))*(1-np.exp(-t/.03))).astype('f4')
    _c[c] = y*env(n, .006, r); return _c[c]
def orgue(bus, m, dur, pas, g, pan, jeu, **k): B[bus].pose(tuyau(m, dur, jeu, **k), pas, g, pan)
def kick(dur=.5): n = int(dur*SR); t = np.arange(n)/SR; x = np.sin(2*np.pi*np.cumsum(46+130*np.exp(-t/.018))/SR)*np.exp(-t/.15)+.25*bp(RG.standard_normal(n), 900, 3000)*np.exp(-t/.006); return np.tanh(2.6*x)*env(n, .001, .08)
def piston():                         # la presse tombe, puis la vapeur s'échappe
    n = int(1.1*SR); t = np.arange(n)/SR; x = np.tanh(2.2*(np.sin(2*np.pi*np.cumsum(118*(1+.6*np.exp(-t/.02)))/SR)*np.exp(-t/.09)+.8*bp(RG.standard_normal(n), 250, 1500)*np.exp(-t/.05)))
    for f, g, d in ((311, .4, .16), (517, .32, .12), (843, .2, .08)): x += g*np.sin(2*np.pi*f*RG.uniform(.98, 1.02)*t+RG.random()*6)*np.exp(-t/d)
    u = np.clip(t-.13, 0, None); return (x+.30*bp(RG.standard_normal(n), 1800, 5200)*np.minimum(1, u/.02)*np.exp(-u/.20))*env(n, .001, .2)
def dent(f, d=.012): n = int(.12*SR); t = np.arange(n)/SR; return (sum(g*np.sin(2*np.pi*f*r*t+RG.random()*6)*np.exp(-t/(d*q)) for r, g, q in ((1, .7, 1.4), (1.47, .5, 1), (2.31, .3, .7)))+.6*bp(RG.standard_normal(n), 800, 3500)*np.exp(-t/.004))*env(n, .0005, .02)
def message(nb, f0=620, f1=930):      # les machines se parlent : des 0 et des 1, sur deux notes, très vite
    k = int(.021*SR); f = np.repeat(np.where(RG.random(nb) < .5, f0, f1), k); n = len(f); x = np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*np.repeat(RG.random(nb) < .82, k); return lp(x, 1500)*env(n, .004, .03)
def moteur(dur, f0, f1, courbe=2.):   # un moteur qui prend ou perd sa vitesse
    n = int(dur*SR); u = np.arange(n)/n; f = f0*(f1/f0)**(u**courbe); x = scie(f)+scie(f*1.507)*.5+np.sin(2*np.pi*np.cumsum(f*4.02)/SR)*.25; return np.tanh(.8*lp(x, 1100))*env(n, .05, .1)
# ---------- la partition ----------
t = np.arange(N)/SR                                              # le ronflement des grandes salles : juste (do#), et calé pour boucler
r_ = sum(g*np.sin(2*np.pi*f*t+i) for i, (f, g) in enumerate(zip(np.round(np.array([1, 2, 3, 4, 6, 9])*34.65*N/SR)*SR/N, (.8, 1., .5, .35, .18, .1))))*(1+.12*np.sin(2*np.pi*round(.13*N/SR)*t*SR/N))
gr = np.interp(t/ST/BAR, *zip(*sorted({0: .0 if LONG else .35, 1.5 if LONG else .1: 1. if LONG else .35, P['orgue']+1 if LONG else .2: .5 if LONG else .35, P['rouages']+(0 if LONG else .3): .35, P['panne']-.1: .3, P['panne']+.3: .9, P['nef']-.1: .9, P['nef']+.2: .3, FIN: .35, FIN+1 if LONG else BARS+1: .9 if LONG else .35, BARS+2: .9 if LONG else .35}.items()))); B['ronfle'].b[:] = r_*gr
for b in range(BARS):                                            # les conversations de machines, à gauche et à droite
    calme = b < P['rouages'] or P['panne'] <= b < P['nef'] or b >= FIN
    if RG.random() < (.85 if calme else .4) and not P['orgue'] <= b < P['orgue']+4: B['data'].pose(message(int(RG.integers(10, 34))), b*BAR+RG.integers(0, 12), .30 if calme else .20, RG.choice([-.7, .7]))
if LONG:                                                         # le réveil : les relais claquent, les moteurs montent
    for b, k in ((0, 8), (1, 12), (2, 6), (3, 0), (4, 10), (5, 4), (6, 0), (6, 8), (7, 0), (7, 6), (7, 12)): B['piston'].pose(piston(), b*BAR+k, .16+.03*b, RG.uniform(-.6, .6))
    B['machine'].pose(moteur(8*BAR*ST, 17.3, 69.3, 1.3), 0, .40); [orgue('pedale', m, 4*BAR-2, 4*BAR, g, 0, 'pedale', r=.8) for m, g in ((37, .16), (44, .07))]
def choral(rows, chords, b0, g, jeu, bus, tr=0, corps_=True, **k):       # le thème à l'orgue, posé sur ses accords
    for i, r in enumerate(rows):
        for s, d, m in r: orgue(bus, m+tr, d-.4, (b0+i)*BAR+s, g*(1.6 if jeu == 'plein' or tr else 2.3), .12, jeu, **k)
        if corps_: [orgue(bus, m, 15.4, (b0+i)*BAR, g*.42, p, 'flute' if jeu != 'plein' else 'principal') for m, p in zip([x for x in AC[chords[i % 8]][1]], (-.5, -.2, .4))]
def pedale(b0, b1, g, h=(0, 8)):
    for b in range(b0, b1): r = AC[acc(b)][0]; r += 12 if r < 30 else 0; [orgue('pedale', r, BAR/len(h)-.6, b*BAR+k, g, 0, 'pedale') for k in h]
if LONG: choral(TA, CY, P['orgue'], .22, 'principal', 'orgue'); pedale(P['orgue'], P['rouages'], .24, (0,))
FIG = (0, 2, 1, 2, 3, 2, 1, 2, 4, 3, 2, 3, 1, 2, 0, 1)
def arpege(b, g, jeu='flute', oct=0):                            # la mécanique de l'orgue : des doubles croches sans fin
    a = AC[acc(b)][1]; e = [a[0], a[1], a[2], a[0]+12, a[1]+12]
    for i, j in enumerate(FIG): orgue('arpege', e[j]+oct, .92, b*BAR+i, g*(1.15 if i % 4 == 0 else .85), -.35+.7*(j/4), jeu, r=.05)
for b in range(P['rouages'], P['panne']): i = b-P['rouages']; arpege(b, (.31+.012*min(i, 8)) if b < P['pretres'] else .20)
for b in range(P['nef'], FIN): arpege(b, .20, 'principal')
KI, PI = [kick() for _ in range(3)], [piston() for _ in range(5)]; DE = {f: [dent(f*RG.uniform(.98, 1.02)) for _ in range(4)] for f in (760, 1130, 1580)}
GROS, MOYEN = [[taiko(*a) for _ in range(4)] for a in ((52, .55, 1.9, .5), (84, .3, 1.0, .6))]; EN = [enclume() for _ in range(4)]
def frappe(b, motif, g=1.):
    for tok in motif.split():
        k, l, f = float(tok[1:].split(':')[0]), tok[0], float(tok.split(':')[1])*g*RG.uniform(.93, 1.05); q = b*BAR+k; j = RG.integers(3)
        if l == 'K': B['kick'].pose(KI[j], q, f); KS.append(q)
        elif l == 'P': B['piston'].pose(PI[j], q, f, .15)
        elif l == 'E': B['metal'].pose(EN[j], q, f, -.35)
        else: B['taiko'].pose((GROS if l == 'G' else MOYEN)[j], q, f, 0 if l == 'G' else .35); KS.append(q) if l == 'G' and f > .6 else 0
def rouage(b, g):                                                # trois roues dentées qui ne tournent pas à la même vitesse
    for f, pas, dec, p, h in ((1580, 1, 0, .5, .45), (1130, 3, b % 3, -.5, .8), (760, 5, b*4 % 5, .1, .9)):
        for k in np.arange((-b*BAR) % pas if pas > 1 else 0, BAR, pas): B['rouages'].pose(DE[f][RG.integers(4)], b*BAR+k, g*h*RG.uniform(.8, 1.05), p)
R1 = 'K0:.9 K10:.6 P8:.55'; R2 = 'K0:1 K6:.5 K10:.75 P8:.7 E14:.25'; R3 = 'K0:1 K3:.45 K6:.7 K10:.85 P4:.35 P8:.8 P12:.4 E14:.3'; R4 = 'K0:1 K4:.8 K8:.9 K10:.6 K12:.9 K14:.7 P8:.8 P12:.5 P14:.5 P15:.4'
for b in range(P['orgue']+4 if LONG else P['rouages'], P['panne']): rouage(b, .20+.03*(b-P['orgue']-4) if b < P['rouages'] else .34)
for b in range(P['nef'], FIN): rouage(b, .34)
for b in range(P['rouages'], P['pretres']): i = b-P['rouages']; frappe(b, 'K0:.8 P8:.4' if i < 4 else R4 if i == 11 else R1 if i < 8 else R2)
for b in range(P['pretres'], P['panne']): i = b-P['pretres']; frappe(b, R4 if i % 8 == 7 and i < 15 else R2 if i < 8 else R3); frappe(b, 'G0:.6' if i < 8 else 'G0:.8 M6:.4 G8:.5 M12:.4 M14:.45', .9)
for b in range(P['nef'], FIN): i = b-P['nef']; frappe(b, R4 if i % 8 == 7 else R3); frappe(b, 'G0:1 M3:.4 M6:.6 G8:.8 M11:.45 M12:.6 M14:.5')
def basse(b, g, dense):
    r = AC[acc(b)][0]; r += 12 if r < 30 else 0; n = int(ST*SR*1.04); t = np.arange(n)/SR
    for k in range(BAR):
        if not dense and k % 4 == 1: continue
        o = 12 if k % 8 in (3, 6) and dense else 0; h = 1. if k % 4 == 0 else .62; x = scie(hz(r+o)*np.ones(n), RG.random())+scie(hz(r+o+.14)*np.ones(n), RG.random())+.6*np.sign(np.sin(2*np.pi*hz(r-0)*t))
        B['basse'].pose(np.tanh(2.2*(lp(x, 220)+lp(x, 1500)*np.exp(-t/.04)*h*.8))*env(n, .003, .03), b*BAR+k, g*h)
for b in range(P['rouages']+4, P['pretres']): basse(b, .34, False)
for b in range(P['pretres'], P['panne']): basse(b, .42, b >= P['pretres']+8)
for b in range(P['nef'], FIN): basse(b, .50, True)
pedale(P['pretres'], P['panne'], .15, (0,)); pedale(P['nef'], FIN, .30)
def voix(bus, m, d, pas, g, k=8, a=.04, r=.2):
    for s in (-1, 1):
        c = ('v', m, d, k, a, r, s)
        if c not in _c: _c[c] = tenue(m, d, k, .07, .10, a, r)
        B[bus].pose(_c[c], pas, g, .5*s)
def priere(rows, b0, g, tr=-12):                                 # les moines : une syllabe toutes les deux croches, à l'unisson et à la quinte grave
    for i, r in enumerate(rows):
        for s, d, m in r:
            for k in range(0, d, 4): v = 'moines_o' if (s+k) % 8 == 0 else 'moines_a'; dd = min(4, d-k)-.5; voix(v, m+tr, dd, (b0+i)*BAR+s+k, g); voix(v, m+tr-12, dd, (b0+i)*BAR+s+k, g*.8)
        r_ = AC[CY[i % 8]][0]; voix('moines_o', r_+12 if r_ < 38 else r_, 15, (b0+i)*BAR, g*.6, r=.5)
priere(TA, P['pretres'], .13); priere(TA, P['pretres']+8, .14)
for b in range(P['pretres']+8, P['panne']):                      # les automates répondent, entre les mots
    a = AC[acc(b)][1]; [voix('robots_e' if k % 4 else 'robots_o', m, .8, b*BAR+k, .10, k=4, a=.006, r=.05) for k in (2, 3, 6, 10, 11, 14) for m in a[:2]]
# la panne : tout ralentit et tombe ; il reste un tuyau, un piston, des messages
B['machine'].pose(moteur(2.6, 138.6, 17, .7), P['panne']*BAR, .9); B['piston'].pose(piston(), P['panne']*BAR, .9); B['taiko'].pose(taiko(38, 1.3, 4, .5), P['panne']*BAR, .8)
np_ = P['nef']-P['panne']; HL = [[(8, 8, 68)], [(0, 4, 69), (4, 12, 68)], [(0, 14, 64)], [(4, 4, 62), (8, 8, 61)], [(0, 6, 60), (6, 10, 63)], [(0, 12, 68)]]; HL = HL if LONG else [HL[1], HL[2], HL[4], HL[5]]
for i, r in enumerate(HL): [orgue('orgue', m, d-.3, (P['panne']+i)*BAR+s, .40, .1, 'flute', r=.25) for s, d, m in r]
for b in range(P['panne']+1, P['nef']): u = (b-P['panne'])/np_; [B['piston'].pose(PI[j], b*BAR+k, (.22+.25*u)*h, .3*(-1)**j) for j, (k, h) in enumerate(((0, 1.), (8, .7))+(((4, .6), (12, .8)) if b == P['nef']-1 else ()))]
B['machine'].pose(moteur(2*BAR*ST, 17.3, 138.6, 1.4), (P['nef']-2)*BAR, .75); [orgue('pedale', 32, 2*BAR-1, (P['nef']-2)*BAR, .2, 0, 'pedale', r=.05)]
for k in range(16): u = k/16; B['kick'].pose(KI[k % 3], P['nef']*BAR-16+k, .1+.55*u**2) if k % 2 == 0 or k > 7 else 0
# la nef : le grand orgue, tous les tuyaux
choral(TA+TB, CY, P['nef'], .26, 'plein', 'plein', anche=.35); choral(TA+TB, CY, P['nef'], .14, 'principal', 'plein', tr=-12, corps_=False)
priere(TA+TB, P['nef'], .11, -12)
for b in range(P['nef'], FIN): i = b-P['nef']; a = AC[acc(b)][1]; [voix('choeur_a' if i >= 8 else 'choeur_o', m, 14.6, b*BAR, .055+.02*(i >= 8), k=7, a=.08, r=.4) for m in a+[a[0]+12]]
for b in range(P['nef']+8, FIN):
    a = AC[acc(b)]; r = a[0]+12 if a[0] < 34 else a[0]
    for i, d in enumerate((0, 12, 7, 12)*4): B['cordes'].pose(spic(r+(d if acc(b) != 'G#' or d != 7 else 7), True, i % 3), b*BAR+i, .5*(1. if i % 4 == 0 else .6), -.3)
    if (b-P['nef']) % 2 == 0: [B['cuivres'].pose(cuivre(m, 28, .9, .3), b*BAR, .20, p) for m, p in ((a[1][0]-12, -.3), (a[1][1]-12, .3))]
for b, g in ((P['rouages'], .6), (P['pretres'], .85), (P['pretres']+8, .7), (P['nef'], 1.1), (P['nef']+8, .9), (FIN, 1. if LONG else 0)):
    if g: [B['cuivres'].pose(cuivre(m, 18, 1.1, .03), b*BAR, .30*g, p) for m, p in ((25, 0), (37, -.4), (44, .4))]; B['taiko'].pose(taiko(37, 1.3, 4, .5), b*BAR, g); B['metal'].pose(enclume(), b*BAR, .4*g); KS.append(b*BAR)
if LONG:                                                         # la veille : un dernier accord, les moteurs s'éteignent
    [orgue('plein', m, 26, FIN*BAR, .20, p, 'principal', r=1.5) for m, p in ((49, 0), (56, -.4), (61, .4), (64, -.2), (68, .2))]; orgue('pedale', 37, 40, FIN*BAR, .28, 0, 'pedale', r=2.)
    B['machine'].pose(moteur(9, 69.3, 13, .8), (FIN+1)*BAR, .5); [B['piston'].pose(PI[k % 5], (FIN+1)*BAR+k*9+k*k, .34*.72**k, .3*(-1)**k) for k in range(6)]
    for i, r in enumerate([[(8, 6, 68), (14, 2, 69)], [(0, 16, 68)], [(0, 20, 64)]]): [orgue('orgue', m, d-.3, (FIN+2+i)*BAR+s, .26, .1, 'flute', r=.4) for s, d, m in r]
# ---------- le mélange ----------
S = {k: v.b for k, v in B.items()}; S['cordes'] = corps(S['cordes'], ((190, 3, .7), (420, 3, .8), (900, 2.5, .7), (2300, 2, .3))); S.pop('solo')
O, A, E_ = ((400, 5, 1.), (750, 6, .8), (2300, 8, .12), (150, 1.5, .3)), ((620, 5, 1.), (1050, 6, .75), (2400, 8, .18), (160, 1.5, .28)), ((430, 5, 1.), (1700, 7, .45), (2450, 8, .16), (170, 1.5, .25))
S['moines'] = 1.7*(formants(S.pop('moines_o'), O)+formants(S.pop('moines_a'), A)); S['choeur'] = 1.7*(formants(S.pop('choeur_o'), O)+formants(S.pop('choeur_a'), A))
r = 1.7*(formants(S.pop('robots_e'), E_)+formants(S.pop('robots_o'), O)); fm = round(69.3*N/SR)*SR/N; r = r*(.35+.65*np.sign(np.sin(2*np.pi*fm*np.arange(N)/SR))); k = 6; r = np.repeat(r[:, ::k], k, 1)[:, :N]; S['robots'] = tour(lp, np.tanh(3*r)/1.6, 3200)      # voix hachées, comme une vieille radio
du = np.zeros(N); tt = np.arange(int(.4*SR))/SR; cr = np.minimum(1, tt/.005)*np.exp(-tt/.10)
for k in KS: i = int(k*ST*SR); j = (i+np.arange(len(cr))) % N; du[j] = np.maximum(du[j], cr)
for k, d in (('basse', .75), ('choeur', .25), ('cuivres', .3), ('cordes', .2), ('arpege', .3), ('ronfle', .4), ('pedale', .35), ('plein', .15), ('moines', .15)): S[k] = S[k]*(1-d*du)
G = dict(orgue=.215, plein=.27, arpege=.32, pedale=.27, kick=.28, piston=.40, rouages=.75, metal=.26, basse=.34, data=.24, ronfle=.05, cordes=.7, taiko=.20, machine=.26, cuivres=.40, moines=1.5, choeur=1.2, robots=.8)
E = dict(orgue=1., plein=.7, arpege=.55, pedale=.35, kick=.08, piston=.35, rouages=.35, metal=.6, basse=.03, data=.5, ronfle=.1, cordes=.3, taiko=.3, machine=.3, cuivres=.45, moines=.7, choeur=.7, robots=.35)
G.update({k: float(v) for k, v in (a.split('=') for a in sys.argv[3:])})
t = np.arange(int(5.5*SR))/SR; ir = np.zeros((2, N))           # une cathédrale : la pierre renvoie longtemps
for c in (0, 1): x = RG.standard_normal(len(t)); ir[c, int(.035*SR):int(.035*SR)+len(t)] = (bp(x, 120, 700)*np.exp(-t/.95)+bp(x, 700, 2500)*np.exp(-t/.70)*.85+hp(x, 2500)*np.exp(-t/.25)*.35)*np.minimum(1, t/.03)
ir /= np.sqrt((ir**2).sum(1, keepdims=True)); sec = sum(G[k]*S[k] for k in S); en = sum(G[k]*E[k]*S[k] for k in S)
m = sec+np.fft.irfft(np.fft.rfft(tour(hp, en, 130))*np.fft.rfft(ir), N)
ms, cs = (m[0]+m[1])/2, (m[0]-m[1])/2; cs = tour(hp, cs[None], 140)[0]; m = np.stack([ms+cs, ms-cs]); m = tour(hp, m, 28); m += .25*tour(bp, m, 700, 2800, 1)
m *= .20/np.sqrt((m[:, int(P['nef']*BAR*ST*SR):int(FIN*BAR*ST*SR)]**2).mean()); m = np.tanh(1.15*m)/1.15
pk = maximum_filter1d(np.abs(m).max(0), 441, mode='wrap'); m = m*uniform_filter1d(np.minimum(1, .89/np.maximum(pk, 1e-9)), 441, mode='wrap')
if LONG: k = int(1.*SR); m[:, :k] *= np.linspace(0, 1, k)**1.5; k = int(5*SR); m[:, -k:] *= np.cos(np.linspace(0, np.pi/2, k))**1.5
for i, (nom, nb) in enumerate(PARTS):
    if not nb: continue
    a, z = int(DEB[i]*BAR*ST*SR), int(DEB[i+1]*BAR*ST*SR); q = m[:, a:z].mean(0); s = np.abs(np.fft.rfft(q))**2; f = np.fft.rfftfreq(len(q), 1/SR); r = lambda u, v: np.sqrt(s[(f >= u) & (f < v)].sum()*2)/len(q)
    print(f'{nom:12s}{a/SR:6.1f}s niv {np.sqrt((m[:, a:z]**2).mean()):.3f} pic {np.abs(m[:, a:z]).max():.2f} <120 {r(20,120):.3f} 120-300 {r(120,300):.3f} 300-2k {r(300,2000):.3f} 2-6k {r(2000,6000):.4f}  '+' '.join(f'{k}:{G[k]*np.sqrt((S[k][:, a:z]**2).mean()):.3f}' for k in S if (S[k][:, a:z]**2).mean() > 1e-6))
print('durée', round(N/SR, 2), 'raccord', round(float(np.abs(m[:, 0]-m[:, -1]).max()), 4))
if os.environ.get('TIGES'): np.savez(f'{DOS}/nef_tiges_{MODE}.npz', m=m.astype('f4'), **{k: (G[k]*v).astype('f4') for k, v in S.items()})
w = wave.open(f'{DOS}/nef_{MODE}.wav', 'wb'); w.setparams((2, 2, SR, 0, 'NONE', '')); w.writeframes((m.T*32767).astype('<i2').tobytes()); w.close()
