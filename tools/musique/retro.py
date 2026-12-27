"""La version retenue : 100 % rétro (aucun enregistrement), avec un meilleur son.
Mêmes notes et mêmes instruments que les premières maquettes ; ce qui change : ondes sans repliement (plus de grésillement), stéréo, écho de salle, mixage.
Usage : python3 retro.py <dossier> profondeurs|vulkhar|veillee|braises|echiquier|valse|aube|souverain|oeil"""
import sys, os, wave, numpy as np
ICI = os.path.dirname(os.path.abspath(__file__)); os.chdir(ICI) if len(sys.argv) < 2 else None
DOS = os.path.abspath(sys.argv[1]); QUOI = sys.argv[2]; os.chdir(ICI)
NEUF = QUOI not in ('veillee', 'braises', 'echiquier', 'valse', 'aube', 'souverain', 'oeil')     # les anciens morceaux viennent de calmes, suite et boss
if NEUF: s = open('melange.py').read(); exec(s[:s.index('def profondeurs(dos)')])
else: s = open('boss.py').read(); exec(s[:s.index('save(globals()')])

def blep(ph, dt):                       # arrondit chaque saut de l'onde : c'est ce qui enlève le grésillement
    y = np.zeros_like(ph); a = ph < dt; t = ph[a]/dt; y[a] = 2*t-t*t-1; b = ph > 1-dt; t = (ph[b]-1)/dt; y[b] = t*t+2*t+1; return y
def onde(kind, ph, dt, duty=0.5):
    if kind == 'saw': return 2*ph-1-blep(ph, dt)
    if kind == 'square': return np.where(ph < duty, 1.0, -1.0)+blep(ph, dt)-blep((ph-duty) % 1, dt)-(2*duty-1)
    if kind == 'tri': return 4*np.abs(ph-0.5)-1
    return np.sin(2*np.pi*ph)
def osc(kind, f, n, duty=0.5, detune=0.0): f = f*(1+detune); return onde(kind, f*np.arange(n)/SR % 1.0, f/SR, duty)
from functools import lru_cache
note = lru_cache(400)(note)            # une même note n'est calculée qu'une fois
def _rms(x): return np.sqrt((x**2).mean())
def finition(x, nom, vol=0.125, eq=True):
    n = x.shape[1]; f = np.fft.rfftfreq(n, 1/SR)
    if eq:                              # moins de boue autour de 250 Hz, un peu d'air et de présence, rien sous 32 Hz
        l = np.log2(np.maximum(f, 1)); db = -2.5*np.exp(-((l-np.log2(250))/0.7)**2) + 2.0*np.exp(-((l-np.log2(2600))/0.9)**2) + 1.5/(1+(5000/np.maximum(f, 1))**2)
        x = np.fft.irfft(np.fft.rfft(x, axis=1)*(10**(db/20))/np.sqrt(1+(32/np.maximum(f, .1))**6), n, axis=1)
    x = x*vol/_rms(x); k = 0.45; x = np.where(np.abs(x) > k, np.sign(x)*(k+(1-k)*np.tanh((np.abs(x)-k)/(1-k))), x); e = SR//10
    for y, suf in ((x, ''), (np.concatenate([x[:, -e:], x, x[:, :e]], axis=1), '_bord')):
        with wave.open(f'{DOS}/r_{nom}{suf}.wav', 'wb') as o: o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((y.T*32767).astype('<i2').tobytes())
    m = x.mean(0); S = np.fft.rfft(m); S[f < 300] = 0
    print(f"{nom:18s} {n/SR:.1f}s pic {np.abs(x).max():.2f} raccord {np.abs(x[:,0]-x[:,-1]).max():.3f}/{np.abs(np.diff(x)).max():.3f} volume/quart {[round(float(_rms(p)),3) for p in np.array_split(m, 4)]} >300Hz {_rms(np.fft.irfft(S, n)):.3f}", flush=True)

_kick = kick
def kick(punch=1.0): return lp(_kick(punch), 2800)      # attaque arrondie
def tambour(v=1.0):
    n = int(0.7*SR); t = np.arange(n)/SR; f = 62+50*np.exp(-t/0.03)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/0.2)*v + 0.25*lp(rng.standard_normal(n), 900)*np.exp(-t/0.04)*v
def voix_B(m, d, st):                   # la voix de la B : triangle, plus un carré à l'octave
    return mix(note('tri', m, d, st, a=0.01, d=0.3, s=0.6, r=0.12), 0.3*note('square', m+12, d, st, d=0.1, s=0.2, cut=2500), 0.12*note('square', m, d, st, a=0.01, d=0.25, s=0.45, r=0.12, cut=1800, det=0.005))

def profondeurs():                      # la B : même tempo, mêmes voix ; une deuxième mélodie allonge la boucle
    L, N = Loop(112, 32), Loop(112, 32); st = L.step; ch = O.A_DM*4 + 'Bb C Dm Dm Gm Bb A A'.split() + O.A_DM*2; kicks = []
    for b, c in enumerate(ch):
        r, t = CH[c]; r = bas(33, r); o = b*16
        for k in (0, 3, 6, 10, 12):
            L.add(note('saw', r, 2.5, st, d=.12, s=.5, cut=500+300*(k == 0), det=.006), o+k, gain=.42); L.add(note('sine', r, 2.5, st, d=.15, s=.6), o+k, gain=.22)
        for i, m in enumerate(t):
            for q, dt in ((-1, -.004), (1, .004)): N.add(lp(note('saw', m, 16, st, a=.4, d=.3, s=.8, r=.4, det=dt), 1500), o, pan=max(-1, min(1, .6*q+.2*(i-1))), gain=.065)
        L.add(kick(.5), o, gain=.72); L.add(kick(.4), o+6, gain=.5); kicks += [o, o+6]
        if b % 2: L.add(kick(.3), o+14, gain=.38)
        L.add(lp(snare(), 6000), o+8, gain=.36)
        for k in range(16): L.add(hat(), o+k, pan=.35, gain=.055 if k % 4 == 2 else .024)
        if b < 8 and b % 2 == 0: x = note('sine', 81, 8, st, a=.002, d=.8, s=0, r=.3); L.add(x, o, gain=.17); L.delay(x, o, 6, .45, 3, pan=.7, gain=.17)
    for rows, b0, g, tr in ((O.T_PROF, 8, .27, 0), (O.T_VEIL, 16, .25, 0), (O.T_PROF, 24, .27, 0), (O.T_PROF, 24, .09, -12)): mel(L, rows, b0, st, g, voix_B, pan=0, echo=.33, tr=tr)
    pompe(N, kicks, .3, .25); L.buf = L.buf+N.buf; reverb(L, .16, 1.8); finition(L.buf, 'profondeurs')
def vulkhar():
    s = open('melange.py').read(); g = globals(); exec(s[s.index("V_A = "):s.index('def vulkhar')], g); ch = V_A+V_B+V_A
    F, N, D = Loop(72, 24), Loop(72, 24), Loop(72, 24); st = F.step; kicks = []
    grave = lambda m, d, s_: mix(lp(note('square', m, d, s_, duty=.5, a=.04, d=.3, s=.7, r=.2, det=.005), 1300), .6*note('tri', m, d, s_, a=.03, d=.3, s=.7, r=.2), .35*lp(note('saw', m+12, d, s_, a=.06, d=.3, s=.5, r=.2, det=-.005), 1600))
    haut = lambda m, d, s_: retro(m, d, s_, 2300)
    for b, c in enumerate(ch):
        r, t = CH[c]; r = bas(31, r); o = b*16
        F.add(sub(r, 15, st), o, gain=.36); F.add(grogne(r, 16, st), o, gain=.13); F.add(grogne(r+12, 16, st, 4), o, pan=.2, gain=.05)
        for i, m in enumerate(t): N.add(nappe(m, 16, st, 250, 1000), o, pan=(-.5, 0, .5)[i], gain=.075)
        for k, v in ((0, .75), (3, .45)): kicks.append(o+k); F.add(tambour(), o+k, gain=v*.8)
        if b % 2: F.add(tambour(.8), o+10, pan=-.2, gain=.32); F.add(tambour(), o+12, pan=.2, gain=.42)
        if b >= 8:
            for k in range(0, 16, 2): N.add(puce(t[(0, 2, 1, 2)[(k//2) % 4]]+12, st, 1700), o+k, pan=(-.4, .4)[(k//2) % 2], gain=.06)
        for k in (0, 6, 8, 14): D.add(kick(.6), o+k, gain=.6)
        for k in (4, 12): D.add(lp(snare(), 5000), o+k, gain=.42)
        for k in range(16): D.add(hat(), o+k, pan=.3, gain=.05 if k % 4 == 2 else .025)
        for k in range(0, 16, 2):
            D.add(note('saw', r+(12 if k in (6, 14) else 0), 1.4, st, a=.004, d=.09, s=.5, r=.06, cut=800, det=.007), o+k, gain=.26); D.add(tambour(), o+k, gain=.42 if k % 6 == 0 else .2)
            for i, m in enumerate(t): D.add(note('square', m, 1.2, st, duty=.25, a=.004, d=.08, s=.3, r=.05, cut=1800), o+k, pan=(-.5, 0, .5)[i], gain=.07 if k % 6 == 0 else .04)
    n = F.L; sp = np.fft.rfft(np.random.default_rng(5).standard_normal(n)); f = np.fft.rfftfreq(n, 1/SR); lave = np.fft.irfft(sp/(1+(f/170)**4), n); F.buf = F.buf+.02*lave/_rms(lave)
    mel(F, V_T1, 0, st, .20, grave, pan=0, echo=.22); mel(F, V_T2, 8, st, .17, haut); mel(F, V_T1, 16, st, .19, grave, pan=0, echo=.2); mel(F, V_T1, 16, st, .10, haut, tr=12)
    mel(D, V_T1, 0, st, .10, haut, tr=12); mel(D, V_T2, 8, st, .09, haut); mel(D, V_T1, 16, st, .09, haut, tr=12)
    pompe(N, kicks, .35); F.buf = F.buf+N.buf; reverb(F, .24, 2.8); reverb(D, .13, 1.5)
    calme = F.buf/_rms(F.buf); finition(calme, 'vulkhar'); finition(.85*calme+.85*D.buf/_rms(D.buf), 'vulkhar_dechaine', .15)

if NEUF: globals()[QUOI]()
else: finition(globals()[QUOI]().buf, QUOI)
