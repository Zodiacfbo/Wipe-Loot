# Maquettes de boucles de combat : synthèse pure (numpy), boucles sans coupure.
import numpy as np, wave, sys
from scipy.signal import lfilter, butter

SR = 44100
rng = np.random.default_rng(7)

def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)

def env(n, a=0.005, d=0.08, s=0.6, r=0.03, hold=None):
    """ADSR sur n échantillons (hold = durée tenue avant le relâchement)."""
    t = np.arange(n) / SR
    hold = n / SR - r if hold is None else hold
    e = np.where(t < a, t / a, np.where(t < a + d, 1 - (1 - s) * (t - a) / d, s))
    rel = np.clip((t - hold) / r, 0, 1)
    return e * (1 - rel)

def osc(kind, f, n, duty=0.5, detune=0.0):
    t = np.arange(n) / SR
    ph = (f * (1 + detune)) * t % 1.0
    if kind == 'square': return np.where(ph < duty, 1.0, -1.0)
    if kind == 'saw': return 2 * ph - 1
    if kind == 'tri': return 4 * np.abs(ph - 0.5) - 1
    return np.sin(2 * np.pi * ph)

def lp(x, fc, order=2):
    b, a = butter(order, min(fc, SR / 2 - 100) / (SR / 2)); return lfilter(b, a, x)
def hp(x, fc, order=2):
    b, a = butter(order, fc / (SR / 2), 'high'); return lfilter(b, a, x)

class Loop:
    def __init__(self, bpm, bars):
        self.step = 60 / bpm / 4              # une double croche
        self.L = int(round(bars * 16 * self.step * SR))
        self.buf = np.zeros((2, self.L))
    def add(self, x, at_step, pan=0.0, gain=1.0):
        i0 = int(round(at_step * self.step * SR)) % self.L
        idx = (i0 + np.arange(len(x))) % self.L   # ce qui dépasse revient au début : boucle parfaite
        l, r = gain * np.sqrt(0.5 * (1 - pan)), gain * np.sqrt(0.5 * (1 + pan))
        np.add.at(self.buf[0], idx, x * l); np.add.at(self.buf[1], idx, x * r)
    def delay(self, x, at_step, steps, fb, n, pan=0.0, gain=1.0):
        for k in range(1, n + 1):
            self.add(lp(x, 3000), at_step + k * steps, pan=(pan if k % 2 else -pan), gain=gain * fb ** k)

# ---------- instruments ----------
def note(kind, m, steps, step, duty=0.5, a=0.004, d=0.1, s=0.5, r=0.04, cut=None, det=0.0):
    n = int((steps * step + r) * SR)
    x = osc(kind, mtof(m), n, duty)
    if det: x = 0.5 * x + 0.5 * osc(kind, mtof(m), n, duty, det)
    x = x * env(n, a, d, s, r, hold=steps * step)
    return lp(x, cut) if cut else x

def mix(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n)
    for x in xs: o[:len(x)] += x
    return o

def kick(punch=1.0):
    n = int(0.32 * SR); t = np.arange(n) / SR
    f = 45 + 110 * np.exp(-t / 0.035)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16)
    x[: int(0.003 * SR)] += 0.6 * punch
    return np.tanh(1.6 * x)
def snare():
    n = int(0.22 * SR); t = np.arange(n) / SR
    nz = hp(rng.standard_normal(n), 1500) * np.exp(-t / 0.06)
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.04)
    return 0.6 * nz + 0.5 * tone
def clap():
    n = int(0.25 * SR); t = np.arange(n) / SR
    e = np.exp(-t / 0.07) + sum(np.exp(-np.clip(t - k * 0.01, 0, None) / 0.004) * (t >= k * 0.01) for k in range(3))
    return lp(hp(rng.standard_normal(n), 900), 6000) * e * 0.5
def hat(open_=False):
    n = int((0.16 if open_ else 0.04) * SR); t = np.arange(n) / SR
    return hp(rng.standard_normal(n), 7000) * np.exp(-t / (0.06 if open_ else 0.012))

def parse(bars):
    """Mélodie en croches : un nombre = une note, '-' = tenue, '.' = silence. Rend (pas, durée, note)."""
    out, cur = [], None
    for b, row in enumerate(bars):
        for k, v in enumerate(row.split()):
            s = b * 16 + k * 2
            if v == '-':
                if cur: cur[1] += 2
            elif v == '.': cur = None
            else:
                cur = [s, 2, int(v)]; out.append(cur)
    return out

def master(lp_, name):
    x = lp_.buf
    x = x / (np.abs(x).max() + 1e-9) * 1.2
    x = np.tanh(x) * 0.89
    data = (x.T * 32767).astype('<i2')
    with wave.open(name, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(data.tobytes())

# =============== A. Forge ardente : électro-chiptune, La mineur, 140 ===============
def forge():
    L = Loop(140, 16); st = L.step
    roots = [45, 41, 48, 43]                     # Am F C G
    chords = [[57, 60, 64], [53, 57, 60], [55, 60, 64], [55, 59, 62]]
    for bar in range(16):
        c = bar % 4; base = bar * 16
        for k in range(8):                       # basse en croches, octave qui saute
            m = roots[c] + (12 if k in (1, 4, 6) else 0)
            L.add(note('square', m, 1.6, st, duty=0.5, d=0.06, s=0.4, cut=900), base + 2 * k, gain=0.55)
        for k in range(16):                      # arpège en doubles croches
            m = chords[c][[0, 1, 2, 1][k % 4]] + 12
            L.add(note('square', m, 0.9, st, duty=0.125, d=0.05, s=0.2, cut=4000), base + k, pan=-0.4, gain=0.13 if bar < 8 else 0.1)
        for b in range(4):
            L.add(kick(), base + 4 * b, gain=0.9)
            L.add(hat(), base + 4 * b + 2, pan=0.3, gain=0.22)
            if b in (1, 3): L.add(clap(), base + 4 * b, gain=0.55)
        if bar % 8 == 7:                         # petit roulement de fin de phrase
            for k in (12, 13, 14, 15): L.add(snare(), base + k, gain=0.25 + 0.06 * (k - 12))
        else:
            L.add(hat(True), base + 14, pan=0.3, gain=0.15)
    mel = parse(['76 - 74 72 74 - 72 69', '72 - - 69 72 74 76 -', '79 - 76 - 74 72 74 -', '74 - 71 - 67 - 71 74',
                 '76 - 74 72 74 - 72 69', '72 - - 69 77 - 76 -', '76 - 79 - 81 - 79 76', '79 - - - 74 - - -'])
    for sect, gain, oct_ in ((0, 0.12, -12), (128, 0.3, 0)):
        for s, d, m in mel:
            x = note('square', m + oct_, d, st, duty=0.25, d=0.15, s=0.55, cut=5000)
            L.add(x, sect + s, pan=0.15, gain=gain); L.delay(x, sect + s, 3, 0.35, 3, pan=0.5, gain=gain)
    return L

# =============== B. Profondeurs : sombre et lourd, Ré mineur, 112 ===============
def profondeurs():
    L = Loop(112, 16); st = L.step
    roots = [38, 34, 43, 45]                     # Dm Bb Gm A
    chords = [[62, 65, 69], [58, 62, 65], [55, 58, 62], [57, 61, 64]]
    bass_pat = [0, 3, 6, 10, 12]                 # basse syncopée
    for bar in range(16):
        c = bar % 4; base = bar * 16
        for k in bass_pat:
            L.add(note('saw', roots[c], 2.5, st, d=0.12, s=0.5, cut=500 + 300 * (k == 0), det=0.006), base + k, gain=0.7)
        pad = sum(note('saw', m, 16, st, a=0.4, d=0.3, s=0.8, r=0.3, det=0.004) for m in chords[c])
        L.add(lp(pad, 1400), base, gain=0.11)
        L.add(kick(1.3), base, gain=1.0); L.add(kick(1.3), base + 6, gain=0.8)
        L.add(snare(), base + 8, gain=0.65)
        if bar % 2: L.add(kick(1.0), base + 14, gain=0.6)
        for k in range(16): L.add(hat(), base + k, pan=0.35, gain=0.1 if k % 4 == 2 else 0.05)
    mel = parse(['74 - - - 72 - 69 -', '70 - - - 69 - 65 -', '67 - 70 - 74 - 72 70', '69 - - - 73 - 76 -',
                 '77 - 76 - 74 - 72 -', '74 - 72 - 70 - 69 -', '70 - 74 - 79 - 77 74', '76 - - - - - - -'])
    for sect, gain in ((0, 0.0), (128, 0.28)):
        if not gain: continue
        for s, d, m in mel:
            x = mix(note('tri', m, d, st, a=0.01, d=0.3, s=0.6, r=0.12), 0.3 * note('square', m + 12, d, st, duty=0.5, d=0.1, s=0.2, cut=2500))
            L.add(x, sect + s, gain=gain); L.delay(x, sect + s, 3, 0.4, 4, pan=0.6, gain=gain)
    # premières 8 mesures : une cloche lointaine à la place de la mélodie
    for bar in range(0, 8, 2):
        x = note('sine', 81, 8, st, a=0.002, d=0.8, s=0.0, r=0.3) * 0.6
        L.add(x, bar * 16, gain=0.25); L.delay(x, bar * 16, 6, 0.45, 3, pan=0.7, gain=0.25)
    return L

# =============== C. Charge : rapide et pompant, Mi mineur, 160 ===============
def charge():
    L = Loop(160, 16); st = L.step
    roots = [40, 36, 38, 35]                     # Em C D B
    chords = [[64, 67, 71], [60, 64, 67], [62, 66, 69], [59, 63, 66]]
    pump_n = int(4 * st * SR)
    pump = 1 - 0.85 * np.exp(-np.arange(pump_n) / SR / 0.06)
    for bar in range(16):
        c = bar % 4; base = bar * 16
        for b in range(4):                       # basse sur le contretemps, pompée par la grosse caisse
            x = note('saw', roots[c] + 12, 1.8, st, d=0.05, s=0.6, cut=1100, det=0.008)
            L.add(x, base + 4 * b + 2, gain=0.6)
            pad = sum(note('saw', m, 4, st, a=0.01, d=0.1, s=0.8, r=0.02, det=0.005) for m in chords[c])
            pad = lp(pad, 2200)[:pump_n] * pump[: len(pad[:pump_n])]
            L.add(pad, base + 4 * b, gain=0.08)
            L.add(kick(), base + 4 * b, gain=0.95)
            L.add(hat(True), base + 4 * b + 2, pan=0.3, gain=0.14)
            if b in (1, 3): L.add(snare(), base + 4 * b, gain=0.5); L.add(clap(), base + 4 * b, gain=0.3)
        for k in range(16):                      # arpège qui monte
            m = chords[c][k % 3] + 12 * (1 + (k // 6) % 2)
            L.add(note('square', m, 0.8, st, duty=0.25, d=0.04, s=0.2, cut=5000), base + k, pan=-0.45, gain=0.09)
        if bar % 8 == 7:
            for k in range(8, 16): L.add(snare(), base + k, gain=0.15 + 0.04 * (k - 8))
    hook = ['79 - 78 76 . 71 74 76', '76 - 74 72 . 67 71 72', '74 - 76 78 . 74 81 -', '78 - - 75 78 - 83 -']
    mel = parse(hook + hook[:3] + ['83 - 81 - 79 - 78 -'])
    for sect, gain in ((0, 0.16), (128, 0.3)):
        for s, d, m in mel:
            x = mix(note('saw', m, d, st, d=0.1, s=0.6, cut=3500, det=0.007), 0.5 * note('square', m - 12, d, st, duty=0.5, d=0.1, s=0.5, cut=2000))
            L.add(x, sect + s, pan=0.15, gain=gain); L.delay(x, sect + s, 2, 0.3, 2, pan=0.5, gain=gain)
    return L

out = sys.argv[1]
for name, fn in (('A_forge_ardente', forge), ('B_profondeurs', profondeurs), ('C_charge', charge)):
    master(fn(), f'{out}/{name}.wav'); print(name)
