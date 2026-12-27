"""La collection jouée par de vrais instruments enregistrés (banque FluidR3 GM, licence MIT).
Usage : python3 orchestre.py <dossier> [morceau…]   (apt : fluidsynth fluid-soundfont-gm ; pip : mido numpy)
Chaque boucle est jouée deux fois et on garde la deuxième : les fins de notes débordent sur le début, sans coupure."""
import sys, subprocess, os, wave, random, numpy as np, mido
SR, SF, TPS = 44100, '/usr/share/sounds/sf2/FluidR3_GM.sf2', 120       # TPS : tics par double croche
I = dict(piano=0, celesta=8, boite=10, vibra=11, marimba=12, dulcimer=15, accordeon=21, guitare=24, basse=32, fretless=35, bassesynth=38,
         violon=40, violoncelle=42, contrebasse=43, tremolo=44, pizz=45, harpe=46, timbales=47, cordes=48, cordes2=49, choeur=52, voix=53,
         trompette=56, trombone=57, tuba=58, cor=60, cuivres=61, hautbois=68, coranglais=69, basson=70, clarinette=71, flute=73,
         flutebec=74, flutepan=75, ocarina=79, carre=80, nappe=89, nappechoeur=91, kalimba=108, taiko=116)
KICK, STICK, SNARE, CLAP, HAT, OPEN, CRASH, TAMB, BONGO, BONGO2, SHAKE, TRI = 36, 37, 38, 39, 42, 46, 49, 54, 60, 61, 70, 81
CH = {'Dm':(38,[62,65,69]),'Bb':(34,[62,65,70]),'Gm':(43,[62,67,70]),'A':(33,[61,64,69]),'C':(36,[60,64,67]),'F':(41,[60,65,69]),'Am':(33,[60,64,69]),
      'G':(43,[59,62,67]),'E':(40,[59,64,68]),'Em':(40,[59,64,67]),'D':(38,[62,66,69]),'Bm':(35,[59,62,66]),'Eb':(39,[58,63,67]),'Cm':(36,[60,63,67]),
      'Ab':(32,[60,63,68]),'Fm':(41,[60,65,68]),'Db':(37,[61,65,68]),'B':(35,[59,63,66])}

class M:
    def __init__(s, bpm, bars, bar=16, seed=1):
        s.bpm, s.bars, s.bar, s.parts, s.ev, s.r = bpm, bars, bar, {}, [], random.Random(seed); s.check = []; s.doux = None
    def part(s, nom, inst, vol=90, pan=64, rev=60):
        s.parts[nom] = (len(s.parts) + (len(s.parts) >= 9), I[inst], vol, pan, rev)
    def n(s, nom, at, d, m, v=80, jeu=4):       # jeu : petites irrégularités humaines
        c = 9 if nom == 'bat' else s.parts[nom][0]
        s.ev.append((c, max(0, at*TPS + s.r.uniform(-jeu, jeu)), d*TPS, m, max(1, min(127, int(v + s.r.uniform(-6, 6))))))
    def chant(s, nom, rows, b0, ch=None, v=88, tr=0, lie=1.0):
        for b, row in enumerate(rows):
            cur = None; w = row.split()
            if ch and w[0] not in '-.' and int(w[0]) % 12 not in {x % 12 for x in CH[ch[b0+b]][1]}: s.check.append((b0+b+1, w[0], ch[b0+b]))
            for k, x in enumerate(w + ['.']):
                if x == '-': continue
                if cur: s.n(nom, (b0+b)*s.bar + cur[0]*2, (k-cur[0])*2*lie, cur[1]+tr, v + (7 if cur[0] == 0 else 0) + (cur[1]-74)*0.5)
                cur = None if x == '.' else (k, int(x))
    def midi(s, f):
        mid = mido.MidiFile(ticks_per_beat=TPS*4); tr = mido.MidiTrack(); mid.tracks.append(tr); L = s.bars*s.bar*TPS; out = []
        for c, p, vol, pan, rev in s.parts.values():
            out += [(0, 0, mido.Message('program_change', channel=c, program=p))] + [(0, 0, mido.Message('control_change', channel=c, control=k, value=v)) for k, v in ((7, vol), (10, pan), (91, rev))]
        out.append((0, 0, mido.Message('control_change', channel=9, control=91, value=45)))
        for k in range(3):                      # 3e passage : seulement pour laisser finir le 2e
            for c, t, d, m, v in s.ev:
                if k == 2 and t > L*0.05: continue
                a = int(k*L + t); out += [(a, 2, mido.Message('note_on', channel=c, note=m, velocity=v)), (int(a+max(20, d-6)), 1, mido.Message('note_off', channel=c, note=m))]
        out.sort(key=lambda x: (x[0], x[1])); tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(s.bpm))); last = 0
        for t, _, m in out: tr.append(m.copy(time=t-last)); last = t
        mid.save(f); return s.bars*s.bar*60/s.bpm/4
    def rendre(s, nom, dos):
        f = f'{dos}/{nom}'; D = s.midi(f+'.mid')
        subprocess.run(['fluidsynth', '-ni', '-q', '-g', '0.5', '-r', str(SR), '-o', 'synth.reverb.active=1', '-o', 'synth.reverb.room-size=0.72', '-o', 'synth.reverb.damp=0.35',
                        '-o', 'synth.reverb.width=0.9', '-o', 'synth.reverb.level=0.75', '-o', 'synth.chorus.active=0', '-F', f+'_brut.wav', SF, f+'.mid'], check=True, capture_output=True)
        w = wave.open(f+'_brut.wav'); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2)/32768; n = int(round(D*SR)); tout, x = x, x[n:2*n].copy()
        z = int(0.04*SR); g = np.linspace(0, 1, z)[:, None]; x[-z:] = x[-z:]*np.sqrt(1-g) + tout[n-z:n]*np.sqrt(g)   # fondu vers ce qui précède le début : raccord exact
        if s.doux:                              # filtre doux (calculé en boucle) : moins de marteaux, plus de feutre
            fr = np.fft.rfftfreq(n, 1/SR); x = np.fft.irfft(np.fft.rfft(x, axis=0)/np.sqrt(1+(fr/s.doux)**4)[:, None], n, axis=0)
        x = x*0.125/np.sqrt((x**2).mean()); k = 0.7; x = np.where(np.abs(x) > k, np.sign(x)*(k+(1-k)*np.tanh((np.abs(x)-k)/(1-k))), x)*0.95
        saut = np.abs(x[0]-x[-1]).max(); mx = np.abs(np.diff(x, axis=0)).max(); e = SR//10
        for y, suf in ((x, ''), (np.concatenate([x[-e:], x, x[:e]]), '_bord')):
            with wave.open(f+suf+'.wav', 'wb') as o: o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((y*32767).astype('<i2').tobytes())
        os.remove(f+'_brut.wav'); m = x.mean(1); S = np.fft.rfft(m); S[np.fft.rfftfreq(n, 1/SR) < 300] = 0
        q = [round(float(np.sqrt((p**2).mean())), 3) for p in np.array_split(x, 4)]
        print(f'{nom:22s} {D:5.1f}s pic {np.abs(x).max():.2f} raccord {saut:.3f}/{mx:.3f} volume/quart {q} >300Hz {np.sqrt((np.fft.irfft(S, n)**2).mean()):.3f} hors accord {s.check}', flush=True)

A_DM = ['Dm','Bb','Gm','A']
T_PROF = ['74 - - - 72 - 69 -','70 - - - 69 - 65 -','67 - 70 - 74 - 72 70','69 - - - 73 - 76 -','77 - 76 - 74 - 72 -','74 - 72 - 70 - 69 -','70 - 74 - 79 - 77 74','76 - - - - - - -']
T_VEIL = ['77 - - - 74 - 77 -','79 - - - 76 - - -','77 - 76 - 74 - 69 -','74 - - - . . . .','70 - - - 74 - 79 -','77 - - - 74 - 70 -','76 - - - 73 - - -','69 - - - . . . .']
def bas(m, r): return r if r >= m else r+12

def profondeurs():
    s = M(112, 24); ch = A_DM*6
    s.part('b','fretless',92); s.part('n','cordes2',62); s.part('p','piano',60,40,80); s.part('m','hautbois',92,74,80); s.part('v','violoncelle',80,44,80); s.part('c','celesta',62,90,100)
    for b, c in enumerate(ch):
        r, t = CH[c]; r = bas(33, r); o = b*16
        for k, d in ((0,3),(3,3),(6,4),(10,2),(12,4)): s.n('b', o+k, d*.9, r, 84 if k == 0 else 70)
        for m in t: s.n('n', o, 16, m, 58)
        for k in (2, 6, 10, 14): s.n('p', o+k, 3, t[(k//4) % 3]+12, 50)
        s.n('bat', o, 1, KICK, 82); s.n('bat', o+6, 1, KICK, 60); s.n('bat', o+8, 1, STICK, 62)
        for k in range(2, 16, 4): s.n('bat', o+k, 1, SHAKE, 34)
        if b < 8 and b % 2 == 0: s.n('c', o, 8, 81, 66); s.n('c', o+6, 8, 77, 44)
    s.chant('m', T_PROF, 8, ch, 84); s.chant('v', T_PROF, 16, ch, 92, -12); s.chant('m', T_PROF, 16, None, 62); return s
def veillee(piano=False):
    s = M(88, 32); ch = A_DM*4 + ['Bb','C','Dm','Dm','Gm','Bb','A','A'] + A_DM*2
    s.part('b','contrebasse' if not piano else 'basse',84); s.part('n','cordes',56 if not piano else 42,64,80); s.part('h','piano' if piano else 'harpe',74,46,80)
    s.part('m','piano' if piano else 'flute',104 if piano else 88,72,90); s.part('m2','piano' if piano else 'violon',100 if piano else 66,56,90)
    for b, c in enumerate(ch):
        r, t = CH[c]; r = bas(33, r); o = b*16
        s.n('b', o, 9, r, 72); s.n('b', o+10, 5, r+(7 if c not in ('A',) else 0), 56)
        for m in t: s.n('n', o, 16, m, 50)
        for k in range(8): s.n('h', o+2*k, 4, ([t[0]-12, t[0], t[1], t[2], t[0]+12, t[2], t[1], t[2]])[k], 56-(k % 2)*8)
        if not piano:
            s.n('bat', o, 1, KICK, 56); s.n('bat', o+8, 1, STICK, 40)
            for k in (4, 12): s.n('bat', o+k, 1, SHAKE, 28)
    s.chant('m', T_PROF, 8, ch, 80); s.chant('m2', T_VEIL, 16, ch, 82); s.chant('m', T_PROF, 24, ch, 84)
    if not piano: s.chant('m2', T_PROF, 24, None, 56, -12)
    return s
def veillee_feutree():   # Veillée au piano, jouée doucement : toucher léger, notes liées, accompagnement clairsemé
    s = M(88, 32); ch = A_DM*4 + ['Bb','C','Dm','Dm','Gm','Bb','A','A'] + A_DM*2; s.doux = 1500
    s.part('b','contrebasse',62); s.part('n','cordes2',66,64,95); s.part('h','piano',70,48,105); s.part('m','piano',92,70,110)
    for b, c in enumerate(ch):
        r, t = CH[c]; r = bas(33, r); o = b*16; s.n('b', o, 15, r, 54)
        for m in t: s.n('n', o, 16, m, 50)
        for k, m in enumerate([r+12, t[0], t[2], t[1]]): s.n('h', o+4*k, 9, m, 46 if k == 0 else 38, 12)
    s.chant('m', T_PROF, 8, ch, 54, 0, 1.5); s.chant('m', T_VEIL, 16, ch, 52, 0, 1.5); s.chant('m', T_PROF, 24, ch, 56, 0, 1.5)
    s.ev = [(c, t, d, m, min(v, 60)) for c, t, d, m, v in s.ev]; return s
def braises():
    s = M(76, 24); ch = 'Am F C G Am F Dm E'.split()*3
    th = ['76 - - - 72 - 69 -','77 - - - 76 - 72 -','79 - - - 76 - 72 -','74 - - - - - 71 -','72 - - - 76 - 81 -','81 - - - 77 - 72 -','77 - - - 74 - 69 -','71 - - - 68 - - -']
    lo = ['57 - - - - - 60 -','57 - - - 53 - - -','55 - - - 60 - - -','59 - - - 55 - - -','57 - - - 64 - - -','60 - - - 57 - - -','62 - - - 57 - - -','56 - - - 59 - - -']
    s.part('h','harpe',96,50,90); s.part('n','cordes2',56,64,90); s.part('f','flute',88,74,95); s.part('c','violoncelle',100,48,90); s.part('b','contrebasse',72)
    for b, c in enumerate(ch):
        r, t = CH[c]; r = bas(33, r); o = b*16; s.n('b', o, 14, r, 62)
        for m in t: s.n('n', o, 16, m, 46)
        for k, m in enumerate([r+12, t[0], t[1], t[2], t[0]+12, t[2], t[1], t[2]]): s.n('h', o+2*k, 5, m, 66-(k % 2)*8, 7)
        s.n('bat', o, 1, 41, 44); s.n('bat', o+3, 1, 41, 28)
    s.chant('f', th, 0, ch, 80); s.chant('c', lo, 8, ch, 92); s.chant('f', th, 16, ch, 78); s.chant('c', lo, 16, None, 70); return s
def echiquier():
    s = M(94, 32); A = 'Dm C Bb C Dm F Gm A'.split(); ch = A+A+'Bb F C Dm Bb F Gm A'.split()+A
    t1 = ['69 - - 74 - - 72 -','67 - - 72 - - 76 -','74 - - - 70 - - -','72 - - - 67 - - -','69 - - 74 - - 77 -','81 - - - 77 - 72 -','74 - - 79 - - 77 -','76 - - - 73 - - -']
    t2 = ['77 - - - 74 - - -','72 - - - 69 - - -','76 - - - 72 - - -','74 - - - 69 - - -','74 - - - 77 - - -','81 - - - 77 - - -','79 - - - 74 - - -','73 - - - 76 - - -']
    s.part('a','marimba',96,46,70); s.part('b','basse',92); s.part('n','nappe',46,64,80); s.part('m','clarinette',86,72,85); s.part('v','vibra',84,80,90); s.part('z','pizz',72,30,70)
    for b, c in enumerate(ch):
        r, t = CH[c]; r = bas(33, r); o = b*16; s.n('b', o, 6, r, 78); s.n('b', o+8, 3, r, 64); s.n('b', o+11, 4, r+7 if c != 'A' else r+12, 58)
        for m in t: s.n('n', o, 16, m, 52)
        for k, i in ((0,0),(3,2),(6,1),(8,0),(11,2),(14,1)): s.n('a', o+k, 2, t[i], 78 if k in (0, 8) else 60)
        if b >= 8:
            for k in (4, 12): s.n('z', o+k, 1, t[1], 56); s.n('z', o+k, 1, t[2], 56)
            s.n('bat', o, 1, KICK, 66); s.n('bat', o+8, 1, STICK, 56); [s.n('bat', o+k, 1, SHAKE, 34) for k in range(2, 16, 4)]
    s.chant('m', t1, 8, ch, 78); s.chant('v', t2, 16, ch, 84); s.chant('m', t1, 24, ch, 82); s.chant('v', t1, 24, None, 56, 12); return s
def valse():
    s = M(100, 40, 12); A = 'Gm Eb Bb F Gm Cm D D'.split(); B = 'Eb Bb F Gm Eb Cm D D'.split(); ch = A+A+B+A+B
    t1 = ['74 - - - 70 -','75 - - - 70 -','77 - - - 74 -','72 - - - - -','74 - 79 - 77 -','75 - - - 72 -','74 - - - 69 -','66 - - - . .']
    t2 = ['79 - - - 77 -','77 - - - 74 -','72 - 74 - 77 -','74 - - - - -','75 - 74 - 70 -','72 - - - 75 -','78 - - - 74 -','69 - - - . .']
    s.part('b','contrebasse',88); s.part('z','pizz',84,44,70); s.part('n','cordes',50,64,85); s.part('m','boite',104,76,95); s.part('v','violon',84,52,90); s.part('a','accordeon',44,90,70)
    for b, c in enumerate(ch):
        r, t = CH[c]; r = bas(33, r); o = b*12; s.n('b', o, 4, r, 76)
        for k in (4, 8): [s.n('z', o+k, 2, m, 58) for m in t[1:]]
        for m in t: s.n('n', o, 12, m, 46)
        if b >= 16: s.n('bat', o+8, 1, TRI, 26); [s.n('a', o, 11, m, 50) for m in t[:2]]
    s.chant('m', t1, 8, ch, 88, 12); s.chant('v', t2, 16, ch, 82); s.chant('m', t1, 24, ch, 88, 12); s.chant('v', t1, 24, None, 60); s.chant('m', t2, 32, ch, 86, 12); s.chant('v', t2, 32, None, 70); return s
def aube():
    s = M(90, 32); A = 'Em D G A Em Bm G A'.split(); ch = A+A+'G A Bm Em G D A A'.split()+A
    t1 = ['71 - - - 76 - 78 -','78 - - - 74 - 69 -','71 - - - 74 - 79 -','76 - - - 73 - - -','79 - - - 78 - 76 -','78 - - - 74 - 71 -','74 - - - 71 - - -','73 - - - 69 - - -']
    t2 = ['74 - - - 79 - - -','81 - - - 76 - - -','78 - - - 74 - 78 -','76 - - - 71 - - -','79 - - - 74 - - -','78 - - - 74 - - -','76 - - - 73 - - -','69 - - - . . . .']
    s.part('b','fretless',88); s.part('g','guitare',92,44,70); s.part('n','nappechoeur',50,64,80); s.part('c','cordes',52,64,85); s.part('m','cor',92,60,90); s.part('f','flute',84,76,90); s.part('k','kalimba',70,92,80)
    for b, c in enumerate(ch):
        r, t = CH[c]; r = bas(33, r); o = b*16; s.n('b', o, 9, r, 74); s.n('b', o+10, 5, r, 58)
        for m in t: s.n('n', o, 16, m, 48); s.n('c', o, 16, m, 46)
        for k, m in enumerate([r+12, t[0], t[1], t[2], t[1], t[2], t[0]+12, t[2]]): s.n('g', o+2*k, 4, m, 66-(k % 2)*10, 6)
        for k, i in ((5,1),(8,2),(14,0)): s.n('k', o+k, 3, t[i]+12, 52)
        if b >= 8: s.n('bat', o, 1, KICK, 62); s.n('bat', o+10, 1, KICK, 44); s.n('bat', o+8, 1, STICK, 48); [s.n('bat', o+k, 1, SHAKE, 30) for k in range(2, 16, 4)]
    s.chant('f', t1, 8, ch, 78); s.chant('m', t2, 16, ch, 84); s.chant('f', t1, 24, ch, 82); s.chant('m', t1, 24, None, 62, -12); return s
def souverain():
    s = M(116, 32); A = 'Cm Cm Ab Ab Fm Fm G G'.split(); ch = A+A+'Ab Eb Fm Cm Ab Fm Db G'.split()+A
    t1 = ['72 - - 75 74 - 72 -','67 - - - - - . .','72 - - 75 77 - 75 -','75 - - - 72 - - -','80 - - 77 75 - 77 -','72 - - - 68 - - -','74 - - 71 74 - 77 -','79 - - - . . . .']
    t2 = ['75 - - - 80 - - -','79 - - - 75 - - -','77 - 80 - 77 - 72 -','75 - - - 67 - - -','72 - - - 75 - 80 -','77 - - - 80 - 84 -','85 - - - 80 - 77 -','79 - - - 74 - - -']
    s.part('p','piano',108,54,55); s.part('c','cordes',84,64,60); s.part('v','violoncelle',88,40,60); s.part('t','timbales',104,64,70); s.part('k','taiko',100,64,70); s.part('m','piano',112,72,65); s.part('h','cor',92,84,75); s.part('r','trombone',70,96,70)
    for b, c in enumerate(ch):
        r, t = CH[c]; r = bas(31, r); o = b*16
        for k in range(8): m = r+(12 if k in (3, 6) else 0); s.n('p', o+2*k, 1.8, m, 92 if k in (0,3,6) else 64); s.n('v', o+2*k, 1.4, m+12, 82 if k in (0,3,6) else 58)
        for k in (0, 3, 6, 8, 11, 14): [s.n('c', o+k, 1.5, m, 78 if k in (0, 8) else 62) for m in t]
        s.n('t', o, 4, r+12 if r < 36 else r, 92); s.n('k', o, 2, 48, 96); s.n('k', o+6, 2, 48, 72); s.n('k', o+10, 2, 48, 80)
        if b >= 8: s.n('bat', o+8, 1, SNARE, 62); s.n('r', o, 7, t[0]-12, 78); s.n('r', o+8, 7, t[0]-12, 66)
        if b % 8 == 7: [s.n('t', o+12+i, 1, 43, 60+14*i) for i in range(4)]
        if b in (8, 16, 24): s.n('bat', o, 8, CRASH, 74)
    for tr in (0, 12): s.chant('m', t1, 8, ch if tr == 0 else None, 92-tr, tr)
    s.chant('h', t2, 16, ch, 92, -12); s.chant('c', t2, 16, None, 92); s.chant('m', t1, 24, ch, 94, 12); s.chant('m', t1, 24, None, 92); s.chant('h', t1, 24, None, 84, -12); return s
def oeil():
    s = M(126, 36); A = 'Em Em F Em Em C F Em'.split(); ch = A[:4]+A+A+'Am C F Em Am C B B'.split()+A
    t1 = ['76 - - - - - 77 76','71 - - - - - - -','72 - - - 77 - 76 -','76 - - - - - . .','79 - - - 77 - 76 -','72 - - - 76 - 79 -','81 - - - 77 - 72 -','76 - - - . . . .']
    t2 = ['81 - - - 76 - - -','79 - - - 76 - - -','77 - 76 - 77 - 81 -','79 - - - 76 - - -','84 - - - 81 - - -','79 - - - 76 - 72 -','75 - - - 78 - - -','83 - - - - - . .']
    s.part('o','choeur',96,64,95); s.part('b','bassesynth',88); s.part('t','tremolo',70,40,80); s.part('m','coranglais',96,74,90); s.part('v','voix',104,58,100); s.part('k','taiko',100,64,80); s.part('c','celesta',74,92,90); s.part('l','contrebasse',84)
    for b, c in enumerate(ch):
        r, t = CH[c]; r = bas(33, r); o = b*16; s.n('l', o, 15, r, 76)
        for k in range(8):
            if k % 4: s.n('b', o+2*k, 1.5, r, 74)
        for m in t: s.n('o', o, 16, m, 70); s.n('t', o, 16, m, 54 if b >= 12 else 40)
        for k in range(0, 16, 2): s.n('c', o+k, 2, [t[0], t[2], t[1]+12, t[2]][(k//2) % 4]+12, 50)
        s.n('k', o, 2, 48, 92); s.n('k', o+11, 2, 48, 62); s.n('bat', o, 1, KICK, 80); s.n('bat', o+8, 1, KICK, 68)
        if b >= 4: s.n('k', o+4, 2, 52, 66); s.n('bat', o+12, 1, SNARE, 50); [s.n('bat', o+k, 1, HAT, 34) for k in range(2, 16, 4)]
        if b in (4, 12, 20, 28): s.n('bat', o, 8, CRASH, 66)
    s.chant('m', t1, 12, ch, 88); s.chant('v', t2, 20, ch, 96); s.chant('m', t2, 20, None, 60, -12); s.chant('m', t1, 28, ch, 90); s.chant('v', t1, 28, None, 84); return s
# ---------- Nouveaux ----------
def taverne():      # ronde de conte, Ré dorien, 6/8
    s = M(132, 48, 12); A = 'Dm C Dm Am Dm F C Dm'.split(); B = 'F C G Dm F C Am Dm'.split(); ch = A+A+B+A+B+A
    t1 = ['74 - 76 77 - 76','76 - 74 72 - 67','69 - 74 74 - 76','72 - 71 69 - -','74 - 76 77 - 79','81 - 79 77 - 76','76 - 72 74 76 74','74 - - - - .']
    t2 = ['81 - 84 81 - 77','79 - 81 79 - 76','74 - 79 83 - 79','81 - - 77 - -','81 - 84 81 - 77','79 - 76 72 - 76','76 - 74 72 - 71','74 - - - - .']
    s.part('g','guitare',96,44,55); s.part('b','basse',90); s.part('m','flutebec',88,74,75); s.part('v','violon',84,54,75); s.part('a','accordeon',52,88,60); s.part('d','dulcimer',72,30,70)
    for b, c in enumerate(ch):
        r, t = CH[c]; r = bas(33, r); o = b*12; s.n('b', o, 5, r, 80); s.n('b', o+6, 4, r+7, 64)
        for k, m in enumerate([r+12, t[1], t[2], t[0], t[1], t[2]]): s.n('g', o+2*k, 3, m, 72 if k % 3 == 0 else 54, 6)
        s.n('bat', o, 1, 64, 66); s.n('bat', o+4, 1, BONGO, 40); s.n('bat', o+6, 1, 63, 54); s.n('bat', o+10, 1, BONGO, 44)
        if b >= 16: s.n('bat', o+6, 1, TAMB, 40); [s.n('a', o, 11, m, 58) for m in t]
        if b >= 24: s.n('d', o+2, 2, t[2], 56); s.n('d', o+8, 2, t[1]+12, 52)
    s.chant('m', t1, 8, ch, 82); s.chant('v', t2, 16, ch, 84); s.chant('m', t1, 24, ch, 84); s.chant('v', t1, 24, None, 60, -12); s.chant('m', t2, 32, ch, 82); s.chant('v', t2, 32, None, 74); s.chant('v', t1, 40, ch, 78); return s
def champs():       # promenade de conte, Sol mixolydien
    s = M(84, 32); A = 'G F C G Em C F G'.split(); ch = A+A+'C G F C Am Em F D'.split()+A
    t1 = ['71 - - 74 - - 72 71','69 - - - 72 - 77 -','76 - - 74 - - 72 -','74 - - - 67 - - -','71 - - 76 - - 74 71','72 - - 79 - - 76 -','77 - - 76 - - 72 -','74 - - - - - . .']
    t2 = ['79 - - - 76 - 72 -','74 - - - 71 - - -','72 - - 77 - - 76 74','76 - - - - - . .','81 - - - 76 - 72 -','79 - - - 76 - 71 -','77 - 76 - 72 - 69 -','74 - - - 78 - - -']
    s.part('h','harpe',96,48,85); s.part('n','cordes',58,64,85); s.part('m','ocarina',72,72,85); s.part('w','clarinette',88,56,85); s.part('b','contrebasse',80); s.part('z','pizz',72,34,75); s.part('c','celesta',60,94,95)
    for b, c in enumerate(ch):
        r, t = CH[c]; r = bas(33, r); o = b*16; s.n('b', o, 7, r, 70); s.n('b', o+8, 6, r+(7 if r < 41 else -5), 56)
        for m in t: s.n('n', o, 16, m, 46)
        for k, m in enumerate([r+12, t[0], t[2], t[1], t[0]+12, t[1], t[2], t[1]]): s.n('h', o+2*k, 5, m, 66-(k % 2)*8, 7)
        if b >= 8: [s.n('z', o+k, 1, m, 52) for k in (4, 12) for m in t[1:]]; s.n('bat', o, 1, 64, 42); s.n('bat', o+6, 1, BONGO, 30); s.n('bat', o+12, 1, SHAKE, 30)
        if b % 4 == 3: s.n('c', o+8, 4, t[2]+12, 54); s.n('c', o+12, 4, t[0]+24, 48)
    s.chant('m', t1, 8, ch, 80); s.chant('w', t2, 16, ch, 86); s.chant('m', t1, 24, ch, 82); s.chant('w', t1, 24, None, 64, -12); return s
def duel():         # gardien, vif : La mineur, cuivres et basse qui court
    s = M(138, 36); A = 'Am Am F G Am Am Dm E'.split(); ch = 'Am Am F E'.split()+A+A+'F G Am Am F G E E'.split()+A
    t1 = ['69 - 72 76 - 75 76 -','81 - 79 76 - 72 74 76','77 - - 76 77 - 72 -','74 - - 71 - 74 79 -','76 - 72 69 - 72 76 -','81 - 83 84 - 83 81 -','77 - 81 - 77 74 - 77','76 - - 80 - - 83 -']
    t2 = ['84 - - - 81 - 77 -','83 - - - 79 - 74 -','81 - 76 - 72 - 76 -','81 - - - - - . .','81 - 77 - 84 - 81 -','79 - 83 - 86 - 83 -','80 - - 83 - - 88 -','83 - - - . . . .']
    s.part('b','bassesynth',96,64,20); s.part('b2','basse',92,64,20); s.part('u','cuivres',88,46,60); s.part('m','trompette',92,72,65); s.part('q','carre',40,60,50); s.part('c','cordes',76,64,65); s.part('p','piano',84,36,50); s.part('t','timbales',92,64,60)
    for b, c in enumerate(ch):
        r, t = CH[c]; r = bas(33, r); o = b*16
        for k in range(8): m = r+[0, 0, 12, 0, 7, 0, 12, 10 if c in ('Am','G','Dm') else 7][k]; s.n('b', o+2*k, 1.6, m, 82 if k % 4 == 0 else 66, 2); s.n('b2', o+2*k, 1.6, m, 78, 2)
        for k in ((0, 3, 6) if b % 2 == 0 else (0, 3, 6, 10, 12)): [s.n('u', o+k, 1.6, m, 84 if k == 0 else 70) for m in t]
        for k in range(0, 16, 2): s.n('p', o+k, 1.5, t[(k//2) % 3]+12, 56)
        if b >= 20: [s.n('c', o, 15, m, 62) for m in t]
        for k in (0, 6, 8): s.n('bat', o+k, 1, KICK, 92 if k != 6 else 70, 2)
        for k in (4, 12): s.n('bat', o+k, 1, SNARE, 84, 2)
        for k in range(0, 16, 2): s.n('bat', o+k, 1, HAT, 50 if k % 4 else 38, 2)
        if b in (0, 4, 12, 20, 28): s.n('bat', o, 8, CRASH, 84); s.n('t', o, 4, 45, 96)
        if b % 8 == 3: [s.n('bat', o+8+i, 1, (50, 50, 48, 48, 45, 45, 41, 41)[i], 66+4*i, 2) for i in range(8)]
    for x in ('m', 'q'): s.chant(x, t1, 4, ch if x == 'm' else None, 88); s.chant(x, t1, 12, None, 90)
    s.chant('c', t2, 20, ch, 90); s.chant('u', t2, 20, None, 72, -12); [s.chant(x, t1, 28, None, 94) for x in ('m', 'q')]; s.chant('c', t1, 28, None, 78, -12); return s
def pierre():       # gardien, lourd et malicieux : Sol mineur
    s = M(120, 32); A = 'Gm Ab Gm Ab Cm Eb Ab G'.split(); ch = A+A+'Eb Bb Cm Gm Ab Eb Ab G'.split()+A
    t1 = ['67 - 70 - 74 - 73 74','75 - - 72 - - 68 -','70 - 74 - 79 - 77 74','72 - - - 75 - - -','79 - 75 - 72 - 75 -','79 - - 82 - - 79 -','80 - - 79 - 75 72 -','71 - - - 74 - - -']
    t2 = ['75 - - - 79 - 82 -','82 - - 77 - - 74 -','75 - 79 - 84 - 82 -','82 - - - 79 - - -','80 - - 84 - - 80 -','79 - - - 75 - - -','80 - 79 - 75 - 72 -','74 - - - 71 - - -']
    s.part('b','tuba',100,60,45); s.part('l','contrebasse',88); s.part('x','marimba',92,40,55); s.part('z','pizz',90,86,55); s.part('m','clarinette',98,72,65); s.part('f','basson',90,52,60); s.part('h','cor',96,56,75); s.part('c','cordes',72,64,70); s.part('t','timbales',100,64,60)
    for b, c in enumerate(ch):
        r, t = CH[c]; r = bas(31, r); o = b*16
        for k, m in ((0, r), (6, r), (8, r+7 if r < 39 else r-5), (14, r)): s.n('b', o+k, 1.8, m, 88 if k == 0 else 70); s.n('l', o+k, 1.8, m, 78)
        for k in (0, 3, 6, 9, 12, 14): s.n('x', o+k, 1.5, t[(k//3) % 3]+12, 66 if k else 78)
        for k in (4, 12): [s.n('z', o+k, 1, m, 74) for m in t]
        s.n('t', o, 3, 43 if c in ('Gm','G','Eb') else 48, 82); s.n('bat', o, 1, KICK, 84); s.n('bat', o+6, 1, KICK, 60); s.n('bat', o+8, 1, SNARE, 60 if b >= 8 else 40)
        for k in range(2, 16, 4): s.n('bat', o+k, 1, TAMB, 34)
        if b >= 16: [s.n('c', o, 15, m, 56) for m in t]
        if b in (8, 16, 24): s.n('bat', o, 8, CRASH, 66)
        if b % 8 == 7: [s.n('t', o+10+i, 1, 43, 58+9*i) for i in range(6)]
    s.chant('f', t1, 0, ch, 86, -12); s.chant('m', t1, 8, ch, 90); s.chant('f', t1, 8, None, 74, -12); s.chant('h', t2, 16, ch, 94, -12); s.chant('m', t2, 16, None, 76); s.chant('m', t1, 24, ch, 92); s.chant('h', t1, 24, None, 84, -12); return s
MORCEAUX = dict(profondeurs=profondeurs, veillee=veillee, veillee_piano=lambda: veillee(True), veillee_feutree=veillee_feutree, braises=braises, echiquier=echiquier, valse=valse, aube=aube, souverain=souverain, oeil=oeil,
                taverne=taverne, champs=champs, duel=duel, pierre=pierre)
if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for k in sys.argv[2:] or MORCEAUX: MORCEAUX[k]().rendre(k, sys.argv[1])
