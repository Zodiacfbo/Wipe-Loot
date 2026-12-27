# Maquettes calmes, à partir de B · Profondeurs. Boucles exactes, réverbération circulaire.
import numpy as np, re, wave, sys
src = open('boucles.py').read()
exec(src[:src.index('# =============== A.')])          # reprend les instruments de base

def reverb(L, amount=0.25, secs=2.2, cut=3200):
    n = min(int(secs * SR), L.L); t = np.arange(n) / SR
    r = np.random.default_rng(3); out = np.zeros_like(L.buf)
    for ch in range(2):
        ir = lp(r.standard_normal(n), cut) * np.exp(-t / (secs / 5)); ir /= np.sqrt((ir ** 2).sum())
        out[ch] = np.fft.irfft(np.fft.rfft(L.buf[ch]) * np.fft.rfft(ir, L.L), L.L)   # circulaire : la fin déborde sur le début
    L.buf = L.buf + amount * out

def flute(m, steps, st, vib=0.004, bright=0.25):
    n = int((steps * st + 0.25) * SR); t = np.arange(n) / SR; f = mtof(m)
    v = vib * np.clip((t - 0.25) / 0.4, 0, 1) * np.sin(2 * np.pi * 4.8 * t)
    ph = 2 * np.pi * np.cumsum(f * (1 + v)) / SR
    x = np.sin(ph) + bright * np.sin(2 * ph) + 0.1 * np.sin(3 * ph)
    return x * env(n, 0.05, 0.3, 0.75, 0.25, hold=steps * st)
def pluck(m, dur=1.2, bright=0.4):
    n = int(dur * SR); t = np.arange(n) / SR; f = mtof(m)
    x = np.sin(2*np.pi*f*t) * np.exp(-t/(dur/4)) + bright*np.sin(4*np.pi*f*t)*np.exp(-t/(dur/9)) + 0.15*np.sin(8*np.pi*f*t)*np.exp(-t/(dur/20))
    x[:60] *= np.linspace(0, 1, 60); x[-400:] *= np.linspace(1, 0, 400); return x
def bell(m):
    n = int(3 * SR); t = np.arange(n) / SR; f = mtof(m)
    x = sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t/d) for k, a, d in ((1, 1, .9), (2.76, .35, .4), (5.4, .12, .15)))
    x[:80] *= np.linspace(0, 1, 80); x[-800:] *= np.linspace(1, 0, 800); return x
def pad(L, notes, step, steps, st, gain, cut=1000):
    for i, m in enumerate(notes):
        x = note('saw', m, steps, st, a=0.5, d=0.4, s=0.8, r=0.6, det=0.005)
        L.add(lp(x, cut), step, pan=(-0.4, 0, 0.4)[i % 3], gain=gain)
def sub(m, steps, st):
    return mix(note('sine', m, steps, st, a=0.02, d=0.3, s=0.7, r=0.12), 0.35*note('tri', m + 12, steps, st, a=0.02, d=0.25, s=0.4, r=0.12, cut=700))
def soft_kick(): return lp(kick(0), 500)
def rim():
    n = int(0.09*SR); t = np.arange(n)/SR
    return np.sin(2*np.pi*820*t)*np.exp(-t/0.015) + 0.3*hp(rng.standard_normal(n), 2500)*np.exp(-t/0.01)
def melody(L, rows, at, st, gain, inst, pan=0.1, echo=0.3, tr=0):
    for s, d, m in parse(rows):
        x = inst(m + tr, d, st); L.add(x, at + s, pan=pan, gain=gain); L.delay(x, at + s, 6, echo, 3, pan=0.5, gain=gain)

C = {'Dm':(38,[62,65,69]),'Bb':(34,[58,62,65]),'Gm':(31,[58,62,67]),'A':(33,[57,61,64]),'C':(36,[60,64,67]),'F':(41,[60,65,69]),
     'Am':(33,[60,64,69]),'G':(31,[59,62,67]),'E':(40,[59,64,68])}
SONGS = {}

def veillee():   # le thème de B, ralenti, avec une 2e mélodie
    L = Loop(88, 32); st = L.step
    A = ['Dm','Bb','Gm','A']*2; B = ['Bb','C','Dm','Dm','Gm','Bb','A','A']
    ch = A + A + B + A
    themeA = ['74 - - - 72 - 69 -','70 - - - 69 - 65 -','67 - 70 - 74 - 72 70','69 - - - 73 - 76 -',
              '77 - 76 - 74 - 72 -','74 - 72 - 70 - 69 -','70 - 74 - 79 - 77 74','76 - - - - - - -']
    themeB = ['77 - - - 74 - 77 -','79 - - - 76 - - -','77 - 76 - 74 - 69 -','74 - - - . . . .',
              '70 - - - 74 - 79 -','77 - - - 74 - 70 -','76 - - - 73 - - -','69 - - - . . . .']
    for b, c in enumerate(ch):
        r, tri = C[c]; base = b*16; r += 12 if r < 34 else 0
        for k, d in ((0, 5), (6, 3), (10, 5)): L.add(sub(r, d, st), base+k, gain=0.5)
        pad(L, tri, base, 16, st, 0.10)
        for k in range(0, 16, 2): L.add(pluck(tri[[0,1,2,1][(k//2)%4]]+12, 0.8), base+k, pan=-0.4, gain=0.09)
        L.add(soft_kick(), base, gain=0.6); L.add(soft_kick(), base+10, gain=0.35)
        L.add(lp(snare(), 3500), base+8, gain=0.2)
        for k in range(2, 16, 4): L.add(hat(), base+k, pan=0.35, gain=0.045)
        if b < 8 and b % 2 == 0: L.add(bell(81), base, pan=0.3, gain=0.13)
    inst = lambda m, d, st: flute(m, d, st, bright=0.35)
    melody(L, themeA, 128, st, 0.26, inst); melody(L, themeB, 256, st, 0.24, inst); melody(L, themeA, 384, st, 0.26, inst)
    SONGS['veillee'] = (ch, [(8, themeA), (16, themeB), (24, themeA)])
    reverb(L, 0.3); return L

def braises():   # presque sans batterie : harpe, flûte, battement de cœur
    L = Loop(76, 24); st = L.step
    A = ['Am','F','C','G','Am','F','Dm','E']; ch = A*3
    th = ['76 - - - 72 - 69 -','77 - - - 76 - 72 -','79 - - - 76 - 72 -','74 - - - - - 71 -',
          '72 - - - 76 - 81 -','81 - - - 77 - 72 -','77 - - - 74 - 69 -','71 - - - 68 - - -']
    low = ['57 - - - - - 60 -','57 - - - 53 - - -','55 - - - 60 - - -','59 - - - 55 - - -',
           '57 - - - 64 - - -','60 - - - 57 - - -','62 - - - 57 - - -','56 - - - 59 - - -']
    for b, c in enumerate(ch):
        r, tri = C[c]; base = b*16; r += 12 if r < 34 else 0
        L.add(sub(r, 14, st), base, gain=0.42)
        pad(L, tri, base, 16, st, 0.085, 850)
        arp = [tri[0], tri[1], tri[2], tri[0]+12, tri[2], tri[1], tri[2], tri[1]]
        for k, m in enumerate(arp): L.add(pluck(m, 1.6), base+2*k, pan=(-0.45, 0.45)[k % 2], gain=0.17)
        L.add(soft_kick(), base, gain=0.42); L.add(soft_kick(), base+3, gain=0.24)
        if b % 4 == 3: L.add(bell(tri[2]+12), base+8, pan=0.4, gain=0.07)
    cello = lambda m, d, st: lp(note('saw', m, d, st, a=0.09, d=0.3, s=0.75, r=0.25, det=0.004), 1100)
    melody(L, th, 0, st, 0.24, flute); melody(L, low, 128, st, 0.34, cello, pan=-0.15, echo=0.2)
    melody(L, th, 256, st, 0.22, flute); melody(L, low, 256, st, 0.2, cello, pan=-0.3, echo=0.1)
    SONGS['braises'] = (ch, [(0, th), (8, low), (16, th)])
    reverb(L, 0.38, 2.8); return L

def echiquier():  # ostinato de marimba, léger côté électro, mystérieux
    L = Loop(94, 32); st = L.step
    A = ['Dm','C','Bb','C','Dm','F','Gm','A']; B = ['Bb','F','C','Dm','Bb','F','Gm','A']; ch = A + A + B + A
    t1 = ['69 - - 74 - - 72 -','67 - - 72 - - 76 -','74 - - - 70 - - -','72 - - - 67 - - -',
          '69 - - 74 - - 77 -','81 - - - 77 - 72 -','74 - - 79 - - 77 -','76 - - - 73 - - -']
    t2 = ['77 - - - 74 - - -','72 - - - 69 - - -','76 - - - 72 - - -','74 - - - 69 - - -',
          '74 - - - 77 - - -','81 - - - 77 - - -','79 - - - 74 - - -','73 - - - 76 - - -']
    for b, c in enumerate(ch):
        r, tri = C[c]; base = b*16; r += 12 if r < 34 else 0
        L.add(sub(r, 6, st), base, gain=0.48); L.add(sub(r, 4, st), base+8, gain=0.36)
        pad(L, tri, base, 16, st, 0.075)
        for k, i in ((0,0),(3,2),(6,1),(8,0),(11,2),(14,1)): L.add(pluck(tri[i], 0.55, 0.6), base+k, pan=-0.3, gain=0.2)
        L.add(soft_kick(), base, gain=0.5)
        if b >= 8:
            L.add(rim(), base+8, pan=0.2, gain=0.12)
            for k in range(2, 16, 4): L.add(hat(), base+k, pan=0.35, gain=0.035)
    soft = lambda m, d, st: mix(lp(note('square', m, d, st, a=0.03, d=0.3, s=0.6, r=0.2, duty=0.5), 1500), 0.4*flute(m, d, st))
    melody(L, t1, 128, st, 0.17, soft); melody(L, t2, 256, st, 0.2, flute); melody(L, t1, 384, st, 0.17, soft)
    SONGS['echiquier'] = (ch, [(8, t1), (16, t2), (24, t1)])
    reverb(L, 0.28); return L

def save(L, name, edge=0.1):
    x = L.buf - L.buf.mean(axis=1, keepdims=True)
    rms = np.sqrt((x**2).mean()); x = np.tanh(x * 0.13 / rms)
    def w(y, f):
        with wave.open(f, 'wb') as o: o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((y.T*32767).astype('<i2').tobytes())
    e = int(edge*SR); w(x, name+'.wav'); w(np.concatenate([x[:, -e:], x, x[:, :e]], axis=1), name+'_bord.wav')
    sp = np.abs(np.fft.rfft(x.mean(0)))**2; fr = np.fft.rfftfreq(L.L, 1/SR)
    sec = [round(float(np.sqrt((p**2).mean())), 3) for p in np.array_split(x.mean(0), 4)]
    inner = np.abs(np.diff(x, axis=1)).max(); seam = np.abs(x[:, 0]-x[:, -1]).max()
    print(f"{name}: {L.L/SR:.2f}s pic {np.abs(x).max():.2f} centre {(sp*fr).sum()/sp.sum():.0f}Hz volume/quart {sec} raccord {seam:.4f} (max interne {inner:.4f})")

for n, f in (('B1_veillee', veillee), ('B2_braises', braises), ('B3_echiquier', echiquier)): save(f(), n)
# contrôle : la note du 1er temps appartient-elle à l'accord ?
for n, (ch, parts) in SONGS.items():
    bad = [(at+i+1, c) for at, rows in parts for i, row in enumerate(rows) for c in [ch[at+i]] if row.split()[0] not in '-.' and int(row.split()[0]) % 12 not in {m % 12 for m in C[c][1]}]
    print(n, 'premiers temps hors accord :', bad)
