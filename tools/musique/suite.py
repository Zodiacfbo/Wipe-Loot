s=open('calmes.py').read(); exec(s[:s.index("for n, f in (('B1_veillee'")])
C.update({'gm':(31,[58,62,67]),'Eb':(39,[58,63,67]),'BB':(34,[58,62,65]),'FF':(41,[57,60,65]),'cm':(36,[60,63,67]),'D':(38,[57,62,66]),
          'Em':(40,[59,64,67]),'GG':(43,[59,62,67]),'Bm':(35,[59,62,66]),'AA':(33,[57,61,64])})
def mel(L, rows, at, bar, st, gain, inst, pan=0.1, echo=0.3, wait=6):   # mesures de longueur quelconque
    for b, row in enumerate(rows):
        for s, d, m in parse([row]):
            x = inst(m, d, st); L.add(x, at+b*bar+s, pan=pan, gain=gain); L.delay(x, at+b*bar+s, wait, echo, 3, pan=0.5, gain=gain)
def valse():      # valse lente, boîte à musique, Sol mineur
    bars, bar = 40, 12; L = Loop(100, bars*bar/16); st = L.step
    A = 'gm Eb BB FF gm cm D D'.split(); B = 'Eb BB FF gm Eb cm D D'.split(); ch = A+A+B+A+B
    t1 = ['74 - - - 70 -','75 - - - 70 -','77 - - - 74 -','72 - - - - -','74 - 79 - 77 -','75 - - - 72 -','74 - - - 69 -','66 - - - . .']
    t2 = ['79 - - - 77 -','77 - - - 74 -','72 - 74 - 77 -','74 - - - - -','75 - 74 - 70 -','72 - - - 75 -','78 - - - 74 -','69 - - - . .']
    for b, c in enumerate(ch):
        r, tri = C[c]; r += 12 if r < 34 else 0; base = b*bar
        L.add(sub(r, 9, st), base, gain=0.42); pad(L, tri, base, bar, st, 0.075, 900)
        for k in (4, 8):
            for i in (1, 2): L.add(pluck(tri[i], 1.0), base+k, pan=(-0.35, 0.35)[i-1], gain=0.12)
        L.add(pluck(tri[0]+12, 1.4), base+2, pan=-0.2, gain=0.07)
        L.add(soft_kick(), base, gain=0.38)
        if b >= 16: L.add(hat(), base+8, pan=0.3, gain=0.03)
    box = lambda m, d, st: mix(pluck(m+12, 2.0, 0.3)*0.7, bell(m+12)*0.12, flute(m, d, st)*0.35)
    mel(L, t1, 8*bar, bar, st, 0.32, box, wait=4); mel(L, t2, 16*bar, bar, st, 0.24, flute, wait=4)
    mel(L, t1, 24*bar, bar, st, 0.32, box, wait=4); mel(L, t2, 32*bar, bar, st, 0.32, box, wait=4)
    SONGS['valse'] = (ch, [(8,t1),(16,t2),(24,t1),(32,t2)]); reverb(L, 0.32, 2.6); return L
def aube():       # synthés doux qui respirent, plus d'espoir, Mi dorien
    L = Loop(90, 32); st = L.step
    A = 'Em D GG AA Em Bm GG AA'.split(); B = 'GG AA Bm Em GG D AA AA'.split(); ch = A+A+B+A
    t1 = ['71 - - - 76 - 78 -','78 - - - 74 - 69 -','71 - - - 74 - 79 -','76 - - - 73 - - -','79 - - - 78 - 76 -','78 - - - 74 - 71 -','74 - - - 71 - - -','73 - - - 69 - - -']
    t2 = ['74 - - - 79 - - -','81 - - - 76 - - -','78 - - - 74 - 78 -','76 - - - 71 - - -','79 - - - 74 - - -','78 - - - 74 - - -','76 - - - 73 - - -','69 - - - . . . .']
    n = int(4*st*SR); swell = 0.45 + 0.55*np.sin(np.pi*np.arange(n)/n)**0.7
    for b, c in enumerate(ch):
        r, tri = C[c]; r += 12 if r < 34 else 0; base = b*16
        L.add(sub(r, 7, st), base, gain=0.4); L.add(sub(r, 5, st), base+10, gain=0.32)
        pad(L, tri, base, 16, st, 0.06)
        for q in range(4):
            x = sum(note('saw', m, 4, st, a=0.02, d=0.1, s=0.8, r=0.0, det=0.006) for m in tri); x = lp(x, 1300)[:n]
            L.add(x*swell[:len(x)]*np.minimum(1, (len(x)-np.arange(len(x)))/300), base+4*q, gain=0.05)
        for k, i in ((2,0),(5,1),(8,2),(12,1),(14,2)): L.add(pluck(tri[i]+12, 0.7, 0.5), base+k, pan=(-0.45,0.45)[k%2], gain=0.09)
        L.add(soft_kick(), base, gain=0.45); L.add(soft_kick(), base+10, gain=0.22)
        if b >= 8: L.add(rim(), base+8, pan=0.2, gain=0.08); [L.add(hat(), base+k, pan=0.35, gain=0.03) for k in (6, 14)]
    soft = lambda m, d, st: mix(lp(note('tri', m, d, st, a=0.04, d=0.3, s=0.7, r=0.25), 2500), 0.5*flute(m, d, st))
    mel(L, t1, 128, 16, st, 0.24, soft); mel(L, t2, 256, 16, st, 0.24, flute); mel(L, t1, 384, 16, st, 0.24, soft)
    SONGS['aube'] = (ch, [(8,t1),(16,t2),(24,t1)]); reverb(L, 0.32); return L
save(valse(), 'B4_valse'); save(aube(), 'B5_aube')
for n, (ch, parts) in SONGS.items():
    print(n, 'hors accord :', [(at+i+1, c) for at, rows in parts for i, row in enumerate(rows) for c in [ch[at+i]] if int(row.split()[0]) % 12 not in {m % 12 for m in C[c][1]}])
