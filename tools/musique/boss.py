import sys
s=open('suite.py').read(); exec(s[:s.index("save(valse()")])
from functools import lru_cache
@lru_cache(None)
def _piano(m, ms, vel):          # partiels légèrement faux + graves qui durent + marteau : un piano doux
    dur = ms/1000; f0 = mtof(m); tail = min(4.5, 1.2 + 2.6*2**((60-m)/18)); n = int((dur+0.25)*SR); t = np.arange(n)/SR
    B = 0.0004*2**((m-60)/14); x = np.zeros(n); g = np.random.default_rng(m)
    for k in range(1, 15):
        f = f0*k*np.sqrt(1+B*k*k)
        if f > 9000: break
        a = (1/k**1.25)*np.exp(-k*(1-vel)*0.22)*(0.35+abs(np.sin(np.pi*k/8)))
        for d in (-0.35, 0.35): x += 0.5*a*np.sin(2*np.pi*(f+d*(0.4+k*0.12))*t+g.uniform(0, 6.28))*(0.7*np.exp(-t*(1+0.35*k)*3/tail)+0.3*np.exp(-t*(1+0.15*k)/tail))
    h = int(0.03*SR); x[:h] += 0.12*vel*lp(g.standard_normal(h), 2200)*np.exp(-np.arange(h)/SR/0.006)
    x *= np.minimum(1, t/0.002); x *= np.where(t < dur, 1, np.exp(-(t-dur)/0.07)); x[-300:] *= np.linspace(1, 0, 300)
    return x*0.8
def piano(m, d, st, vel=0.7): return _piano(m, int(d*st*1000), vel)
def strings(m, d, st, a=0.02, cut=1900):
    n = 5; x = mix(*[note('saw', m, d, st, a=a, d=0.12, s=0.65, r=0.12, det=0.003*k) for k in (-1, 1.7)]); return lp(x, cut)
def taiko(v=1.0):
    n = int(0.7*SR); t = np.arange(n)/SR; f = 62+50*np.exp(-t/0.03)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/0.2)*v + 0.25*lp(rng.standard_normal(n), 900)*np.exp(-t/0.04)*v
def choir(m, d, st):
    x = mix(*[note('saw', m, d, st, a=0.25, d=0.3, s=0.85, r=0.4, det=k) for k in (-0.006, 0.005)]); out = 0
    for fc, g in ((600, 1), (1040, 0.5), (2300, 0.18)):
        b, a = butter(1, [fc*0.85/(SR/2), fc*1.15/(SR/2)], 'band'); out = out + g*lfilter(b, a, x)
    return out*1.6
C.update({'cm2':(36,[60,63,67]),'Ab':(32,[60,63,68]),'fm':(41,[60,65,68]),'G7':(43,[59,62,67]),'Db':(37,[61,65,68]),
          'em':(40,[59,64,67]),'Fm':(41,[60,65,69]),'CC':(36,[60,64,67]),'am':(33,[60,64,69]),'B7':(35,[59,63,66])})
def souverain():    # piano martelé, cordes, tambours : Do mineur, 116
    L = Loop(116, 32); st = L.step
    A = 'cm2 cm2 Ab Ab fm fm G7 G7'.split(); B = 'Ab Eb fm cm2 Ab fm Db G7'.split(); ch = A+A+B+A
    t1 = ['72 - - 75 74 - 72 -','67 - - - - - . .','72 - - 75 77 - 75 -','75 - - - 72 - - -','80 - - 77 75 - 77 -','72 - - - 68 - - -','74 - - 71 74 - 77 -','79 - - - . . . .']
    t2 = ['75 - - - 80 - - -','79 - - - 75 - - -','77 - 80 - 77 - 72 -','75 - - - 67 - - -','72 - - - 75 - 80 -','77 - - - 80 - 84 -','85 - - - 80 - 77 -','79 - - - 74 - - -']
    for b, c in enumerate(ch):
        r, tri = C[c]; r += 12 if r < 34 else 0; base = b*16
        for k in range(8):
            v = 0.75 if k in (0, 3, 6) else 0.45
            L.add(piano(r+(12 if k in (3, 6) else 0), 2, st, v), base+2*k, pan=-0.2, gain=0.38 if v > .5 else 0.24)
        for k in (0, 3, 6, 8, 11, 14):
            for i, m in enumerate(tri): L.add(strings(m, 1.3, st, cut=1500), base+k, pan=(-.4, 0, .4)[i], gain=0.075)
        L.add(taiko(), base, gain=0.55); L.add(taiko(.7), base+6, gain=0.4); L.add(taiko(.8), base+10, gain=0.42)
        if b >= 8: L.add(lp(snare(), 4500), base+8, gain=0.24); [L.add(hat(), base+k, pan=.35, gain=0.035) for k in range(2, 16, 4)]
        if b % 8 == 7: [L.add(taiko(.5+.12*i), base+12+i, gain=0.4) for i in range(4)]
    pm = lambda m, d, st: mix(piano(m, d, st, 0.8), 0.5*piano(m+12, d, st, 0.6))
    mel(L, t1, 128, 16, st, 0.42, pm, wait=3, echo=.2)
    mel(L, t2, 256, 16, st, 0.26, lambda m, d, st: strings(m, d, st, 0.07, 2600), wait=3, echo=.25)
    mel(L, t1, 384, 16, st, 0.4, pm, wait=3, echo=.2); mel(L, t1, 384, 16, st, 0.13, lambda m, d, st: strings(m, d, st, .06, 2400), wait=3, echo=.15)
    SONGS['souverain'] = (ch, [(8,t1),(16,t2),(24,t1)]); reverb(L, 0.24, 2.0); return L
def oeil():         # chœur, orgue, basse électro : Mi phrygien, 126
    L = Loop(126, 36); st = L.step
    A = 'em em Fm em em CC Fm em'.split(); B = 'am CC Fm em am CC B7 B7'.split(); ch = A[:4]+A+A+B+A
    t1 = ['76 - - - - - 77 76','71 - - - - - - -','72 - - - 77 - 76 -','76 - - - - - . .','79 - - - 77 - 76 -','72 - - - 76 - 79 -','81 - - - 77 - 72 -','76 - - - . . . .']
    t2 = ['81 - - - 76 - - -','79 - - - 76 - - -','77 - 76 - 77 - 81 -','79 - - - 76 - - -','84 - - - 81 - - -','79 - - - 76 - 72 -','75 - - - 78 - - -','83 - - - - - . .']
    for b, c in enumerate(ch):
        r, tri = C[c]; r += 12 if r < 34 else 0; base = b*16
        for k in range(8):
            if k % 4 != 0: L.add(note('saw', r, 1.5, st, a=.004, d=.08, s=.45, cut=520, det=.006), base+2*k, gain=0.36)
        L.add(sub(r, 3, st), base, gain=0.42); L.add(sub(r, 3, st), base+8, gain=0.36)
        for i, m in enumerate(tri): L.add(choir(m, 16, st), base, pan=(-.5, 0, .5)[i], gain=0.10 if b >= 4 else 0.14)
        for k in range(16): L.add(pluck([tri[0], tri[2], tri[1]+12, tri[2]][k % 4]+0, 0.35, .7), base+k, pan=(-.45, .45)[k % 2], gain=0.075)
        L.add(soft_kick(), base, gain=.75); L.add(soft_kick(), base+8, gain=.6); L.add(soft_kick(), base+11, gain=.35)
        if b >= 4: L.add(lp(clap(), 4000), base+12, gain=.2); L.add(taiko(.7), base+4, gain=.28); [L.add(hat(), base+k, pan=.35, gain=.03) for k in range(2, 16, 4)]
        if b % 8 == 4: L.add(bell(64), base, gain=.12)
    org = lambda m, d, st: mix(*[g*note('sine', m+o, d, st, a=.02, d=.1, s=.9, r=.12) for o, g in ((0, 1), (12, .6), (19, .3), (24, .3))])
    mel(L, t1, 12*16, 16, st, .17, org, wait=3, echo=.3); mel(L, t2, 20*16, 16, st, .2, lambda m, d, st: mix(choir(m, d, st), .5*org(m, d, st)), wait=3)
    mel(L, t1, 28*16, 16, st, .19, org, wait=3, echo=.3)
    SONGS['oeil'] = (ch, [(12,t1),(20,t2),(28,t1)]); reverb(L, .3, 2.6); return L
def veillee_piano():  # Veillée, jouée au piano
    global pluck, flute; p0, f0 = pluck, flute
    pluck = lambda m, dur=1, bright=.4: _piano(m-12, int(dur*1000), .35)*1.6
    flute = lambda m, d, st, vib=0, bright=0: piano(m, d, st, .65)*1.7
    try: return veillee()
    finally: pluck, flute = p0, f0
save(globals()[sys.argv[1]](), sys.argv[2])
for n, (ch, parts) in SONGS.items():
    print(n, 'hors accord :', [(at+i+1, c) for at, rows in parts for i, row in enumerate(rows) for c in [ch[at+i]] if int(row.split()[0]) % 12 not in {m % 12 for m in C[c][1]}])
