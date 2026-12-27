"""La recette « mélange » : mélodie rétro + électro calme (code) + un ou deux vrais instruments (orchestre.py).
Usage : python3 melange.py <dossier> profondeurs|vulkhar"""
import sys, os, wave, numpy as np
ICI = os.path.dirname(os.path.abspath(__file__)); os.chdir(ICI); import orchestre as O
s = open('calmes.py').read(); exec(s[:s.index("C = {'Dm'")])        # synthés, réverbération en boucle
CH, bas = O.CH, O.bas

def mel(L, rows, b0, st, gain, inst, pan=0.1, echo=0.3, wait=3, tr=0):
    for b, row in enumerate(rows):
        for s, d, m in parse([row]):
            x = inst(m+tr, d, st); L.add(x, (b0+b)*16+s, pan=pan, gain=gain); L.delay(x, (b0+b)*16+s, wait, echo, 3, pan=-0.4, gain=gain)
def onde(kind, ph, dt, duty=0.5): return np.where(ph < duty, 1.0, -1.0)      # remplacée par une onde plus propre dans retro.py
def retro(m, d, st, cut=2600):          # la voix « console » : carré fin, vibrato qui arrive tard, filtré pour rester doux
    n = int((d*st+0.18)*SR); t = np.arange(n)/SR; v = 0.0045*np.clip((t-0.3)/0.4, 0, 1)*np.sin(2*np.pi*5.2*t); ph = np.cumsum(mtof(m)*(1+v))/SR
    p = 0.25+0.06*np.sin(2*np.pi*0.7*t); x = onde('square', ph % 1, mtof(m)/SR, p); x = x - x.mean() + 0.5*np.sin(2*np.pi*ph)
    return lp(x, cut)*env(n, 0.012, 0.25, 0.7, 0.16, hold=d*st)*0.6
def puce(m, st, cut=2200):              # arpège court, carré
    n = int(0.28*SR); t = np.arange(n)/SR; x = osc('square', mtof(m), n); return lp(x, cut)*np.exp(-t/0.07)*np.minimum(1, t/0.003)*np.minimum(1, (n-np.arange(n))/400)
def nappe(m, steps, st, lo=350, hi=1300):   # nappe dont le filtre s'ouvre puis se referme
    n = int((steps*st+0.6)*SR); x = sum(note('saw', m, steps, st, a=0.4, d=0.3, s=0.85, r=0.6, det=k)[:n] for k in (-0.006, 0.005)); n = len(x)
    g = 0.5-0.5*np.cos(2*np.pi*np.arange(n)/n); return lp(x, lo)*(1-g) + lp(x, hi)*g
def grogne(m, steps, st, tours=2):      # basse qui gronde : filtre qui ouvre et ferme lentement
    x = note('saw', m, steps, st, a=0.05, d=0.3, s=0.85, r=0.25, det=0.008); n = len(x); g = (0.5-0.5*np.cos(2*np.pi*tours*np.arange(n)/n))**1.5
    return np.tanh(1.6*(lp(x, 160)*(1-0.4*g) + lp(x, 620)*g))
def pompe(L, pas, prof=0.45, secs=0.32):    # les nappes s'effacent sur la grosse caisse, puis reviennent
    g = np.ones(L.L)
    for p in pas:
        a = int(p*L.step*SR); n = int(secs*SR); i = (a+np.arange(n)) % L.L; g[i] = np.minimum(g[i], 1-prof*np.cos(np.linspace(0, np.pi/2, n))**2)
    L.buf = L.buf*g
def reel(m, dos, nom, n):               # la partie jouée par de vrais instruments, à la longueur exacte de la boucle
    m.rendre(nom, dos); w = wave.open(f'{dos}/{nom}.wav'); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2).T/32768
    assert abs(x.shape[1]-n) < 400, (x.shape, n); return np.stack([np.interp(np.linspace(0, x.shape[1], n, endpoint=False), np.arange(x.shape[1]), c, period=x.shape[1]) for c in x])
def rms(x): return np.sqrt((x**2).mean())
def ecrit(x, f, vol=0.125):
    x = np.tanh(x*vol/rms(x)); e = SR//10
    for y, suf in ((x, ''), (np.concatenate([x[:, -e:], x, x[:, :e]], axis=1), '_bord')):
        with wave.open(f+suf+'.wav', 'wb') as o: o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((y.T*32767).astype('<i2').tobytes())
    m = x.mean(0); S = np.fft.rfft(m); S[np.fft.rfftfreq(len(m), 1/SR) < 300] = 0
    print(f"{os.path.basename(f):22s} {x.shape[1]/SR:.1f}s pic {np.abs(x).max():.2f} raccord {np.abs(x[:,0]-x[:,-1]).max():.3f}/{np.abs(np.diff(x)).max():.3f} volume/quart {[round(float(rms(p)),3) for p in np.array_split(m, 4)]} >300Hz {rms(np.fft.irfft(S, len(m))):.3f}", flush=True)

def profondeurs(dos):
    BPM = 104; ch = O.A_DM*4 + 'Bb C Dm Dm Gm Bb A A'.split() + O.A_DM*2; F, N = Loop(BPM, 32), Loop(BPM, 32); st = F.step; kicks = []
    for b, c in enumerate(ch):
        r, t = CH[c]; r = bas(33, r); o = b*16
        for i, m in enumerate(t): N.add(nappe(m, 16, st), o, pan=(-.5, 0, .5)[i], gain=0.10)
        for k, d in ((0, 5), (6, 3), (10, 5)): F.add(sub(r, d, st), o+k, gain=0.5)
        if b >= 4:
            for k in range(0, 16, 2): N.add(puce([t[0], t[1], t[2], t[0]+12, t[2], t[1], t[0]+12, t[2]][k//2]+12, st), o+k, pan=(-.45, .45)[(k//2) % 2], gain=0.05 if b < 8 else 0.065)
        if b >= 8 or b % 4 == 3 or b >= 4 and b % 2 == 0:
            kicks.append(o); F.add(soft_kick(), o, gain=.6)
        if b >= 8:
            kicks.append(o+8); F.add(soft_kick(), o+8, gain=.42); F.add(rim(), o+12, pan=.2, gain=.08)
            for k in range(2, 16, 4): F.add(hat(), o+k, pan=.35, gain=.035)
        if b < 8 and b % 2 == 0: F.add(bell(81), o, pan=.3, gain=.12); F.add(bell(77), o+6, pan=-.3, gain=.06)
    mel(F, O.T_PROF, 8, st, .20, retro); mel(F, O.T_PROF, 24, st, .19, retro); mel(F, O.T_VEIL, 16, st, .07, retro)
    pompe(N, kicks); F.buf = F.buf + N.buf; reverb(F, .28, 2.4)
    m = O.M(BPM, 32); m.part('v','violoncelle',100,54,85); m.part('h','harpe',84,40,90)
    for b, c in enumerate(ch):
        r, t = CH[c]; r = bas(33, r)
        for k, x in ((0, r+12), (4, t[0]), (8, t[2]), (12, t[1])): m.n('h', b*16+k, 6, x, 58)
    m.chant('v', O.T_VEIL, 16, ch, 88, -12, 1.05); m.chant('v', O.T_PROF, 24, ch, 74, -12, 1.05)
    R = reel(m, dos, '_reel_prof', F.L); ecrit(F.buf/rms(F.buf) + 0.55*R/rms(R), f'{dos}/m_profondeurs')

V_A = 'Dm Dm Eb Dm Bb Gm Eb A'.split(); V_B = 'Gm Dm Eb Cm Bb Gm A A'.split()
V_T1 = ['62 - - - - - 63 62','57 - - - - - - -','63 - - - 67 - 65 63','62 - - - - - . .','65 - - - 70 - 69 -','67 - - - 62 - - -','63 - - 67 - - 70 -','69 - - - 64 - - -']
V_T2 = ['74 - - - 70 - 67 -','69 - - - 74 - - -','75 - 74 - 70 - 67 -','72 - - - 67 - - -','70 - - - 74 - 77 -','79 - - - 74 - 70 -','73 - - - 76 - - -','69 - - - - - . .']
def vulkhar(dos):
    BPM = 72; ch = V_A+V_B+V_A; F, N, D = Loop(BPM, 24), Loop(BPM, 24), Loop(BPM, 24); st = F.step; kicks = []
    for b, c in enumerate(ch):
        r, t = CH[c]; r = bas(31, r); o = b*16
        F.add(sub(r, 15, st), o, gain=.42); F.add(grogne(r, 16, st), o, gain=.15); F.add(grogne(r+12, 16, st, 4), o, pan=.2, gain=.045)
        for i, m in enumerate(t): N.add(nappe(m, 16, st, 250, 900), o, pan=(-.5, 0, .5)[i], gain=0.075)
        for k in (0, 3): kicks.append(o+k); F.add(soft_kick(), o+k, gain=.6 if k == 0 else .36)      # un cœur qui bat sous la roche
        if b >= 8:
            for k in range(0, 16, 2): N.add(puce(t[(0, 2, 1, 2)[(k//2) % 4]]+12, st, 1500), o+k, pan=(-.4, .4)[(k//2) % 2], gain=.05)
        # la couche « il se déchaîne »
        for k in (0, 6, 8, 14): D.add(soft_kick(), o+k, gain=.7)
        for k in (4, 12): D.add(lp(snare(), 4200), o+k, gain=.42)
        for k in range(0, 16, 1): D.add(hat(), o+k, pan=.3, gain=.05 if k % 4 == 2 else .025)
        for k in range(0, 16, 2): D.add(note('saw', r+(12 if k in (6, 14) else 0), 1.4, st, a=.004, d=.09, s=.5, r=.06, cut=700, det=.007), o+k, gain=.26)
    n = F.L; g = np.random.default_rng(5); sp = np.fft.rfft(g.standard_normal(n)); f = np.fft.rfftfreq(n, 1/SR); lave = np.fft.irfft(sp/(1+(f/170)**4), n); lave /= rms(lave)   # la lave, au loin
    F.buf = F.buf + 0.022*lave*(0.6+0.4*np.sin(2*np.pi*6*np.arange(n)/n))
    mel(F, V_T2, 8, st, .17, lambda m, d, s_: retro(m, d, s_, 2000)); mel(F, V_T1, 16, st, .12, lambda m, d, s_: retro(m, d, s_, 2000), tr=12)
    mel(D, V_T2, 8, st, .10, retro, tr=0); mel(D, V_T1, 0, st, .10, retro, tr=12); mel(D, V_T1, 16, st, .10, retro, tr=12)
    pompe(N, kicks, .4); F.buf = F.buf + N.buf; reverb(F, .3, 3.0); reverb(D, .16, 1.6)
    m = O.M(BPM, 24); m.part('k','taiko',112,64,95); m.part('c','cor',104,56,90); m.part('t','trombone',84,76,90)
    e = O.M(BPM, 24, seed=4); e.part('k','taiko',112,64,70); e.part('s','violoncelle',92,40,60); e.part('s2','cordes',84,84,60); e.part('t','trombone',96,70,75)
    for b, c in enumerate(ch):
        r, t = CH[c]; r = bas(31, r); o = b*16
        m.n('k', o, 6, 45, 96); m.n('k', o+3, 4, 45, 58)
        if b % 2: m.n('k', o+10, 4, 48, 66); m.n('k', o+12, 4, 45, 74)
        if b % 8 == 7: [m.n('k', o+8+i, 2, 48, 46+6*i) for i in range(8)]
        for k in range(0, 16, 2): e.n('k', o+k, 2, 48 if k % 6 else 43, 92 if k % 6 == 0 else 62)
        for k in range(0, 16, 2): e.n('s', o+k, 1.3, t[0]-12 if k % 6 else r+12, 86 if k % 6 == 0 else 64); [e.n('s2', o+k, 1.3, x, 80 if k % 6 == 0 else 58) for x in t]
        e.n('t', o, 6, r+12, 84); e.n('t', o+8, 6, r+12, 72)
        if b % 8 == 0: e.n('bat', o, 8, O.CRASH, 80)
    m.chant('c', V_T1, 0, ch, 86, 0, 1.03); m.chant('c', V_T2, 8, None, 58, -12, 1.03); m.chant('c', V_T1, 16, ch, 90, 0, 1.03); m.chant('t', V_T1, 16, None, 74, -12)
    R = reel(m, dos, '_reel_vulk', F.L); E = reel(e, dos, '_reel_vulk2', F.L)
    calme = F.buf/rms(F.buf) + 0.75*R/rms(R); rage = 0.85*calme + 0.75*D.buf/rms(D.buf) + 0.7*E/rms(E)
    ecrit(calme, f'{dos}/m_vulkhar'); ecrit(rage, f'{dos}/m_vulkhar_dechaine', 0.15)
if __name__ == '__main__':
    d = os.path.abspath(sys.argv[1]); globals()[sys.argv[2]](d)
