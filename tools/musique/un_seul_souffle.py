"""« Un seul souffle » : musique d'un niveau secret où l'on n'a qu'une vie. À part de la bande-son (aucun son ni thème en commun).
7/8 à 130, do dièse mineur. Trois accords mineurs à distance égale (do#, la, fa) : le sol se dérobe sous une mélodie qui bouge à peine.
Tout est calculé ici, aucun enregistrement. Usage : python3 un_seul_souffle.py <dossier>"""
import sys, wave, numpy as np
from scipy.signal import butter, sosfilt, iirpeak, lfilter
SR = 44100; BAR = 14; ST = 60/130/4; RG = np.random.default_rng(7)
PARTS = [('Le souffle', 8), ('L’horloge', 12), ('La marche', 16), ('Les voix', 16), ('Le vide', 8), ('Un seul coup', 24), ('Le silence', 6)]
DEB = np.cumsum([0]+[n for _, n in PARTS]); BARS = int(DEB[-1]); N = int(round(BARS*BAR*ST*SR))
hz = lambda m: 440*2**((np.asarray(m, float)-69)/12)
def filt(x, kind, f, o=2): return sosfilt(butter(o, f, kind, fs=SR, output='sos'), x)
lp = lambda x, f, o=2: filt(x, 'low', f, o); hp = lambda x, f, o=2: filt(x, 'high', f, o); bp = lambda x, a, b, o=2: filt(x, 'band', [a, b], o)
def scie(f, ph=0):          # dent de scie sans repliement (polyBLEP), f = courbe de hauteur
    dt = f/SR; p = (ph+np.cumsum(dt)) % 1; y = 2*p-1
    a = p < dt; t = p[a]/dt[a]; y[a] -= t+t-t*t-1
    b = p > 1-dt; t = (p[b]-1)/dt[b]; y[b] -= t*t+t+t+1
    return y
def env(n, a, r, s=1.0, d=None):
    e = np.ones(n); na, nr = max(1, int(a*SR)), max(1, int(r*SR)); t = np.arange(n)/SR
    if d: e = s+(1-s)*np.exp(-t/d)
    e[:na] *= np.sin(np.linspace(0, np.pi/2, na))[:n]**2; e[-nr:] *= np.cos(np.linspace(0, np.pi/2, nr))[-n:]**2
    return e
class Bus:
    def __init__(s): s.b = np.zeros((2, N))
    def pose(s, x, pas, g=1.0, pan=0.0):          # pas = position en doubles croches ; tout est circulaire
        i = int(round(pas*ST*SR)) % N; a = (pan+1)*np.pi/4
        for c, k in ((0, np.cos(a)*1.414), (1, np.sin(a)*1.414)):
            j, y = i, x*g*k
            while len(y): m = min(len(y), N-j); s.b[c, j:j+m] += y[:m]; y = y[m:]; j = 0
B = {k: Bus() for k in 'coeur tic cordes solo taiko metal choeur_o choeur_a choeur_e cuivres basse verre souffle monte'.split()}
# ---------- l'harmonie ----------
CY = ['C#']*2+['A']*2+['F']*2+['G#']*2; CZ = ['C#']*2+['A']*2+['F']*2+['D', 'G#']
AC = {'C#': (37, [49, 56, 61, 64]), 'A': (45, [45, 57, 60, 64]), 'F': (41, [48, 53, 56, 65]), 'G#': (44, [44, 56, 60, 63]), 'D': (38, [50, 57, 62, 66])}
TH1 = [[(0, 4, 56), (4, 3, 57)], [(0, 2, 56), (2, 5, 52)], [(0, 4, 52), (4, 3, 60)], [(0, 2, 59), (2, 5, 57)], [(0, 4, 60), (4, 3, 61)], [(0, 2, 60), (2, 5, 56)], [(0, 4, 63), (4, 3, 61)], [(0, 7, 60)]]
TH2 = [[(0, 4, 61), (4, 3, 64)], [(0, 2, 63), (2, 5, 61)], [(0, 4, 64), (4, 3, 65)], [(0, 2, 64), (2, 5, 60)], [(0, 4, 65), (4, 3, 68)], [(0, 2, 67), (2, 5, 65)], [(0, 4, 66), (4, 3, 69)], [(0, 2, 68), (2, 5, 60)]]
# ---------- les instruments ----------
_c = {}
def spic(m, fort, v):       # quatre violoncelles, archet court
    k = (m, fort, v)
    if k not in _c:
        n = int(.34*SR); x = sum(scie(hz(m+RG.normal(0, .05))*np.ones(n), RG.random()) for _ in range(4))/4
        t = np.arange(n)/SR; e = np.minimum(1, t/.009)*np.exp(-t/.085); br = np.exp(-t/.03)
        x = lp(x, 750)*e+(lp(x, 2600)*e*br)*(1.0 if fort else .45)+bp(RG.standard_normal(n), 900, 3200)*np.minimum(1, t/.004)*np.exp(-t/.022)*(.10 if fort else .05)
        _c[k] = x*env(n, .001, .05)
    return _c[k]
def taiko(f=62, d=.5, dur=1.5, peau=.5):
    n = int(dur*SR); t = np.arange(n)/SR; ph = 2*np.pi*np.cumsum(f*(1+.9*np.exp(-t/.022)+.12*np.exp(-t/.12)))/SR
    x = np.sin(ph)*np.exp(-t/d)
    for r, g, dd in ((1.59, .42, .22), (2.14, .30, .16), (2.65, .22, .12), (3.5, .16, .07), (4.6, .10, .05)): x += g*np.sin(2*np.pi*f*r*(1+RG.normal(0, .01))*t+RG.random()*6)*np.exp(-t/(d*dd/.3))
    x += peau*lp(RG.standard_normal(n), 1700)*np.exp(-t/.016)*1.3+peau*.35*bp(RG.standard_normal(n), 250, 700)*np.exp(-t/.09)
    return np.tanh(1.5*x*np.minimum(1, t/.0012))*env(n, .001, .1)
def battement(fort=1.0): n = int(.5*SR); t = np.arange(n)/SR; x = np.sin(2*np.pi*np.cumsum(43+42*np.exp(-t/.03))/SR)*np.exp(-t/.11)+.4*lp(RG.standard_normal(n), 240)*np.exp(-t/.05); return np.tanh(2.0*fort*x)*env(n, .004, .08)
def tictac(haut): n = int(.12*SR); t = np.arange(n)/SR; f = 2150 if haut else 1620; return (sum(g*np.sin(2*np.pi*f*r*t)*np.exp(-t/d) for r, g, d in ((1, .6, .012), (1.53, .35, .008), (.41, .7, .02)))+.4*bp(RG.standard_normal(n), 900, 4000)*np.exp(-t/.003))*env(n, .0005, .02)
def enclume(): n = int(1.6*SR); t = np.arange(n)/SR; return sum(g*np.sin(2*np.pi*f*t+RG.random()*6)*np.exp(-t/d) for f, g, d in ((233, .5, .7), (371, .5, .5), (618, .45, .32), (947, .3, .2), (1430, .2, .11), (2210, .1, .06)))*env(n, .001, .2)
def tenue(m, dur, k, det, vib=0.0, a=.1, r=.3):      # un groupe de k voix qui tiennent une note
    n = int((dur*ST+r)*SR); t = np.arange(n)/SR; y = np.zeros(n)
    for _ in range(k):
        p = m+RG.normal(0, det)+vib*np.sin(2*np.pi*(4.7+RG.random()*1.1)*t+RG.random()*6)*np.minimum(1, t/.5)+.05*np.sin(2*np.pi*(.3+RG.random()*.5)*t+RG.random()*6)
        y += scie(hz(p), RG.random())
    return y/np.sqrt(k)*env(n, a, r)
def cuivre(m, dur, force=1.0, a=.07):      # cors et trombones : plus c'est fort, plus ça brille
    x = tenue(m, dur, 4, .05, .04, .012, .28); n = len(x); t = np.arange(n)/SR; e = (1-np.exp(-t/a))*(.72+.28*np.minimum(1, t/(dur*ST)))
    return np.tanh(1.25*(lp(x, 420)*e+lp(x, 1200)*.8*e**2*force+lp(x, 2500)*.45*e**4*force**2))
def choeur(v, m, dur, g, a=.12, r=.35, k=7):
    for s in (-1, 1):
        c = (m, dur, k, a, r, s)
        if c not in _c: _c[c] = tenue(m, dur, k, .09, .16, a, r)
        B['choeur_'+v].pose(_c[c], choeur.p, g, .55*s)
def soliste(rows, b0, bus, g, tr=0):       # une seule corde, qui glisse d'une note à l'autre
    notes = [(b0*BAR+b*BAR+s*2, d*2, m+tr) for b, r in enumerate(rows) for s, d, m in r]; deb = notes[0][0]; n = int((notes[-1][0]+notes[-1][1]-deb+3)*ST*SR); p = np.zeros(n); e = np.zeros(n); vb = np.zeros(n)
    for i, (s, d, m) in enumerate(notes):
        a, z = int((s-deb)*ST*SR), int((s+d-deb)*ST*SR); p[a:] = m; k = z-a; u = np.arange(k)/k; tt = np.arange(k)/SR
        e[a:z] = .62+.38*np.sin(np.pi*np.minimum(1, u*1.1)); e[a:z] *= 1-.35*np.exp(-tt/.05); vb[a:z] = np.clip((tt-.18)/.4, 0, 1)
    L = notes[-1][0]+notes[-1][1]; z = int((L-deb)*ST*SR); e[z:] = np.linspace(e[z-1], 0, n-z)**1.0
    q = 1-np.exp(-1/(.035*SR)); p = lfilter([q], [1, q-1], p, zi=[p[0]*(1-q)])[0]; e = lp(np.pad(e, (2000, 0)), 14, 1)[2000:]; t = np.arange(n)/SR
    x = scie(hz(p+vb*.20*np.sin(2*np.pi*5.3*t+.8*np.sin(.9*t))))*e; x = lp(x, 900)+.8*lp(x, 2600)*e+.03*bp(RG.standard_normal(n), 700, 2600)*e; bus.pose(x, deb, g, -.12)
def verre(m, dur, g, pas, pan): n = int((dur*ST+1.6)*SR); t = np.arange(n)/SR; x = sum(a*np.sin(2*np.pi*hz(m)*r*t+.5*np.sin(2*np.pi*(.9+.3*r)*t)) for r, a in ((1, 1), (1.0035, .8), (2.003, .22), (2.76, .07))); B['verre'].pose(x*env(n, .5, 1.5), pas, g, pan)
def souffle(dur, inspire=True): n = int(dur*SR); u = np.arange(n)/n; x = RG.standard_normal(n); a, b = bp(x, 500, 1300), bp(x, 1200, 3000); e = u**1.7*np.minimum(1, (1-u)/.05) if inspire else np.minimum(1, u/.08)*(1-u)**1.8; return (a*(1-.6*u)+b*(.35+.5*u))*e if inspire else (a+b*.3)*e
# ---------- la partition ----------
P = {k: int(d) for k, d in zip(('souffle', 'horloge', 'marche', 'voix', 'vide', 'coup', 'silence'), DEB)}; KS = []
def acc(b):
    for k in ('coup', 'vide', 'voix', 'marche', 'horloge', 'souffle'):
        if b >= P[k]: return (CZ if b-P[k] >= 8 else CY)[(b-P[k]) % 8]
for b in range(P['silence']):              # le cœur et l'horloge
    v = b >= P['vide'] and b < P['coup']; q = b >= P['marche'] and not v
    g = .95 if v else .75 if q else .9
    for k, f in ((0, 1.), (3, .62))+(((8, .8), (11, .5)) if v and P['coup']-1 > b >= P['vide']+4 else ()): B['coeur'].pose(battement(f), b*BAR+k, g*f)
    if b >= 4: [B['tic'].pose(tictac((b*7+i) % 2 == 0), b*BAR+2*i, (.5 if q else .8)*(1.25 if i in (0, 2, 4) else .8), .35 if i % 2 else .25) for i in range(3 if b == P['coup']-1 else 7)]
def ostinato(b, oct, g, fort, doubles=False):
    r, _ = AC[acc(b)]; pat = [0, 12, 7, 12, 15 if acc(b) not in ('G#', 'D') else 16, 12, 7]
    for i, d in enumerate(pat):
        h = 1. if i in (0, 2, 4) else .58; B['cordes'].pose(spic(r+d+oct, fort, i % 3), b*BAR+2*i+RG.normal(0, .03), g*h, -.3 if oct == 0 else .35)
        if doubles: B['cordes'].pose(spic(r+d+oct, fort, (i+1) % 3), b*BAR+2*i+1, g*.42, .45)
for b in range(P['horloge'], P['vide']): ostinato(b, 0, .30+.35*min(1, (b-P['horloge'])/16), b >= P['marche'])
for b in range(P['voix'], P['vide']): ostinato(b, 12, .22, False)
for b in range(P['coup'], P['silence']): ostinato(b, 0, .72, True); ostinato(b, 12, .36, True, True)
GROS, MOYEN, PETIT = [[taiko(*a) for _ in range(4)] for a in ((54, .55, 1.9, .5), (82, .32, 1.1, .6), (128, .16, .6, .75))]
def tambours(b, motif, g):
    for tok in motif.split():
        k, l, f = int(tok[1:].split(':')[0]), tok[0], float(tok.split(':')[1]); s = {'G': GROS, 'M': MOYEN, 'P': PETIT}[l][RG.integers(4)]
        B['taiko'].pose(s, b*BAR+k+RG.normal(0, .035), g*f*RG.uniform(.92, 1.05), {'G': 0, 'M': -.35, 'P': .4}[l])
        if l == 'G' and f > .6: KS.append(b*BAR+k)
M1 = 'G0:1 M4:.45 G8:.8 P11:.3 M12:.5'; M2 = 'G0:1 P2:.22 M4:.55 P6:.28 G8:.9 P10:.25 P11:.35 M12:.6 P13:.3'; M3 = 'G0:1 M0:.5 P2:.35 P3:.2 M4:.7 P6:.4 P7:.25 G8:1 M8:.5 P10:.4 M11:.5 M12:.7 P13:.45'; ROULE = 'G0:1 M4:.6 P6:.35 P7:.4 M8:.55 M9:.6 M10:.68 M11:.75 G12:.8 G13:.9'
for b in range(P['marche']-4, P['marche']): tambours(b, 'G0:.5 G8:.3', .6)
for b in range(P['marche'], P['vide']): i = b-P['marche']; tambours(b, ROULE if i % 8 == 7 else M1 if i < 8 else M2, .8 if i < 16 else .9)
for b in range(P['coup'], P['silence']): tambours(b, ROULE if (b-P['coup']) % 8 == 7 else M3, 1.)
for b in list(range(P['voix'], P['vide'], 2))+list(range(P['coup'], P['silence'])): B['metal'].pose(enclume(), b*BAR+8, .5 if b >= P['coup'] else .3, .3)
def basse(b, g):          # la touche électro : une basse sale qui pulse
    r = AC[acc(b)][0]; r = r-12 if r > 38 else r
    for k in range(BAR):
        n = int(ST*SR*1.05); t = np.arange(n)/SR; x = scie(hz(r)*np.ones(n), RG.random())+scie(hz(r+.13)*np.ones(n), RG.random())+scie(hz(r+12.05)*np.ones(n), RG.random())*.5; h = 1. if k in (0, 4, 8) else .55
        B['basse'].pose(np.tanh(1.5*(lp(x, 260)+lp(x, 1100)*np.exp(-t/.035)*h))*env(n, .004, .03), b*BAR+k, g*h)
for b in range(P['marche'], P['vide']): basse(b, .30 if b < P['voix'] else .38)
for b in range(P['coup'], P['silence']): basse(b, .5)
soliste(TH1+TH2, P['marche'], B['solo'], .62)                       # la mélodie, seule, au violoncelle
def voix(v, m, dur, pas, g, **o): choeur.p = pas; choeur(v, m, dur, g, **o)
for b in range(P['voix'], P['vide']):                              # le chœur scande les trois appuis
    _, t = AC[acc(b)]; i = b-P['voix']
    for k, d, v, h in ((0, 3, 'o', 1.), (4, 3, 'a', .75), (8, 5, 'e' if i % 2 else 'o', .9)): [voix(v, m, d, b*BAR+k, .16*h*(1 if j else .8), a=.03, r=.16) for j, m in enumerate([t[0], t[1], t[2]] if i < 8 else t)]
    if i % 2 == 0: [B['cuivres'].pose(cuivre(m, 24, .55+.02*i, .5), b*BAR, .16, (-.3, .3)[j % 2]) for j, m in enumerate((t[0]-12 if t[0] > 47 else t[0], t[1]))]
for i, (rows, b) in enumerate(((TH1, P['vide']),)):                 # le vide : la mélodie en verre, deux octaves au-dessus de rien
    [verre(m+12, d*2 if j < 7 else 4, .16, (b+j)*BAR+s*2, .4 if (s+j) % 2 else -.4) for j, r in enumerate(rows) for s, d, m in r]
n = int((8*BAR-7)*ST*SR); u = np.arange(n)/n; y = np.zeros(n)          # une montée sans fin (illusion de Shepard)
for o in range(7): h = (o+u*1.5) % 7; y += np.sin(2*np.pi*np.cumsum(hz(25+12*h))/SR)*np.exp(-((h-3)/1.3)**2)*np.minimum(1, np.minimum(h, 7-h)*6)
B['monte'].pose((y*.5+.25*bp(RG.standard_normal(n), 300, 1800)*u)*u**2.2*np.minimum(1, (1-u)/.004), P['vide']*BAR, .5)
for b in range(P['vide'], P['coup']): _, t = AC[acc(b)]; [voix('o', m, 14 if b < P['coup']-1 else 7, b*BAR, .04+.018*(b-P['vide']), a=.4, r=.4 if b < P['coup']-1 else .1) for m in t[:2]]
for i in range(24):                                                # le sommet : cors, chœur, tout
    b = P['coup']+i; _, t = AC[acc(b)]; r = (TH1+TH2+TH2)[i]
    for s, d, m in r: B['cuivres'].pose(cuivre(m, d*2, 1.), b*BAR+s*2, .34, -.25); B['cuivres'].pose(cuivre(m-12, d*2, .9), b*BAR+s*2, .26, .25); voix('a', m, d*2, b*BAR+s*2, .11, a=.05, r=.25)
    [voix('o' if i % 2 else 'a', m, 13, b*BAR, .085, a=.06, r=.3) for m in t]
for b in (0, P['marche'], P['voix'], P['coup'], P['coup']+8, P['coup']+16, P['silence']):   # les grands coups d'orchestre
    g = {0: .35, P['silence']: 1.2}.get(b, .8); [B['cuivres'].pose(cuivre(m, 26, 1.1, .03), b*BAR, .30*g, p) for m, p in ((25, 0), (37, -.4), (44, .4), (49, 0))]; B['taiko'].pose(taiko(38, 1.3, 4, .5), b*BAR, 1.1*g); KS.append(b*BAR)
B['metal'].pose(enclume(), P['silence']*BAR, .7); [voix('a', m, 20, P['silence']*BAR, .13, a=.03, r=1.2) for m in (37, 49, 56, 61, 64)]
B['souffle'].pose(souffle(2.6), BARS*BAR-2.6/ST, .5); B['souffle'].pose(souffle(2.2, False), 0, .4); B['souffle'].pose(souffle(1.5), P['coup']*BAR-1.5/ST-1, .55)
for b in (3, 6): B['souffle'].pose(souffle(1.5), b*BAR, .28, -.3)
for b, m in ((2, 61), (4, 60), (6, 61), (P['horloge']+3, 68), (P['horloge']+7, 63)): verre(m, 22, .09, b*BAR, .5 if b % 4 else -.5)
# ---------- le mélange ----------
def tour(f, x, *a, **k): p = SR; return f(np.concatenate([x[:, -p:], x], 1), *a, **k)[:, p:]      # filtre sans couture au raccord
def corps(x, pics):
    y = x.copy()
    for f, q, g in pics: b_, a_ = iirpeak(f, q, fs=SR); y = y+g*tour(lambda z: lfilter(b_, a_, z), x)
    return y
def formants(x, F): return sum(g*tour(lambda z: lfilter(*iirpeak(f, q, fs=SR), z), x) for f, q, g in F)
S = {k: v.b for k, v in B.items()}; S['cordes'] = corps(S['cordes'], ((190, 3, .7), (420, 3, .8), (900, 2.5, .7), (2300, 2, .3))); S['solo'] = corps(S['solo'], ((220, 3, .8), (440, 4, .9), (1050, 3, .9), (2200, 2.5, .35)))
S['choeur'] = 1.7*(formants(S.pop('choeur_o'), ((430, 5, 1.), (780, 6, .75), (2400, 8, .12), (170, 1.5, .25)))+formants(S.pop('choeur_a'), ((640, 5, 1.), (1080, 6, .7), (2500, 8, .18), (180, 1.5, .22)))+formants(S.pop('choeur_e'), ((430, 5, 1.), (1650, 7, .4), (2450, 8, .16), (170, 1.5, .25))))
du = np.zeros(N); tt = np.arange(int(.5*SR))/SR; cr = np.minimum(1, tt/.006)*np.exp(-tt/.12)      # tout s'écarte quand le gros tambour frappe
for k in KS: i = int(k*ST*SR); j = (i+np.arange(len(cr))) % N; du[j] = np.maximum(du[j], cr)
for k, d in (('basse', .75), ('choeur', .3), ('cuivres', .3), ('cordes', .22), ('coeur', .5)): S[k] = S[k]*(1-d*du)
G = dict(coeur=.58, tic=.24, cordes=1.0, solo=.16, taiko=.40, metal=.22, choeur=1.35, cuivres=.60, basse=.50, verre=.42, souffle=.9, monte=.8)
E = dict(coeur=.06, tic=.35, cordes=.28, solo=.42, taiko=.30, metal=.6, choeur=.55, cuivres=.42, basse=.03, verre=.8, souffle=.5, monte=.5)
if __name__ == '__main__':
    t = np.arange(int(4.2*SR))/SR; ir = np.zeros((2, N))           # une grande nef : les aigus s'éteignent plus vite que les graves
    for c in (0, 1): x = RG.standard_normal(len(t)); ir[c, int(.028*SR):int(.028*SR)+len(t)] = (bp(x, 120, 700)*np.exp(-t/.62)+bp(x, 700, 2500)*np.exp(-t/.42)*.8+hp(x, 2500)*np.exp(-t/.16)*.4)*np.minimum(1, t/.02)
    ir /= np.sqrt((ir**2).sum(1, keepdims=True)); sec = sum(G[k]*S[k] for k in S); env_ = sum(G[k]*E[k]*S[k] for k in S)
    hum = np.fft.irfft(np.fft.rfft(tour(hp, env_, 110))*np.fft.rfft(ir), N); m = sec+1.0*hum
    ms, cs = (m[0]+m[1])/2, (m[0]-m[1])/2; cs = tour(hp, cs[None], 140)[0]; m = np.stack([ms+cs, ms-cs]); m = tour(hp, m, 28)
    m += .35*tour(bp, m, 600, 3000, 1)                              # un peu de présence, pour les petits haut-parleurs
    m *= .20/np.sqrt((m[:, int(P['coup']*BAR*ST*SR):int(P['silence']*BAR*ST*SR)]**2).mean()); m = np.tanh(1.15*m)/1.15
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    pk = maximum_filter1d(np.abs(m).max(0), 441, mode='wrap'); m = m*uniform_filter1d(np.minimum(1, .89/np.maximum(pk, 1e-9)), 441, mode='wrap')
    for i, (nom, nb) in enumerate(PARTS):
        a, z = int(DEB[i]*BAR*ST*SR), int(DEB[i+1]*BAR*ST*SR); q = m[:, a:z].mean(0); s = np.abs(np.fft.rfft(q))**2; f = np.fft.rfftfreq(len(q), 1/SR); r = lambda u, v: np.sqrt(s[(f >= u) & (f < v)].sum()*2)/len(q)
        print(f'{nom:14s} {a/SR:6.1f}s niveau {np.sqrt((m[:, a:z]**2).mean()):.3f} pic {np.abs(m[:, a:z]).max():.2f} <120 {r(20,120):.3f} 120-300 {r(120,300):.3f} 300-2k {r(300,2000):.3f} 2-6k {r(2000,6000):.4f}  '+' '.join(f'{k}:{G[k]*np.sqrt((S[k][:, a:z]**2).mean()):.3f}' for k in S if (S[k][:, a:z]**2).mean() > 1e-6))
    print('durée', round(N/SR, 1), 'raccord', round(float(np.abs(m[:, 0]-m[:, -1]).max()), 4))
    w = wave.open(sys.argv[1]+'/un_seul_souffle.wav', 'wb'); w.setparams((2, 2, SR, 0, 'NONE', '')); w.writeframes((m.T*32767).astype('<i2').tobytes()); w.close()
