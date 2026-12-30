"""Les effets sonores, en deux styles à choisir : « doux » (rond, feutré) et « console » (rétro franc, comme la musique).
Usage : python3 effets.py <dossier>   →   <style>_<effet>.wav (mono, 22 kHz, sans blanc au début : le son part avec l'animation)."""
import sys, wave, numpy as np
from scipy.signal import butter, sosfilt, resample_poly
SR = 44100
def T(d): return np.arange(int(d*SR))/SR
def bruit(d, bas, haut, g=0): x = np.random.default_rng(g).standard_normal(int(d*SR)); return sosfilt(butter(2, [bas/(SR/2), min(haut, 20000)/(SR/2)], 'band', output='sos'), x)*1.6
def balaye(d, a, b, larg=.5, g=0, k=8):          # souffle dont la hauteur glisse de a à b
    xs = [bruit(d, f*(1-larg/2), f*(1+larg/2), g) for f in np.geomspace(a, b, k)]; u = np.linspace(0, k-1, int(d*SR)); return sum(x*np.clip(1-np.abs(u-i), 0, 1) for i, x in enumerate(xs))
def ton(d, a, b=None, forme='sine', duty=.5, courbe=1.0):
    t = T(d); f = a if b is None else a*(b/a)**((t/d)**courbe); ph = np.cumsum(np.full(len(t), f) if np.isscalar(f) else f)/SR
    if forme == 'sine': return np.sin(2*np.pi*ph)
    x = sum(np.sin(2*np.pi*ph*k)/k*(1 if forme == 'saw' else (np.sin(np.pi*k*duty)*2)) for k in range(1, 24) if np.max(f)*k < 15000); return x*(.6 if forme == 'saw' else .5)
def fane(x, a=.002, d=.1, fin=.01):              # attaque a, puis extinction (d = temps pour tomber d'un tiers)
    t = np.arange(len(x))/SR; return x*np.minimum(1, t/a)*np.exp(-t/d)*np.minimum(1, (len(x)-np.arange(len(x)))/(fin*SR))
def colle(*xs):                                  # (retard en s, son, force)
    n = max(int(r*SR)+len(x) for r, x, _ in xs); o = np.zeros(n)
    for r, x, g in xs: i = int(r*SR); o[i:i+len(x)] += g*x
    return o
def H(m): return 440*2**((m-69)/12)
def bas(x, f): return sosfilt(butter(2, f/(SR/2), output='sos'), x)
def salle(x, g=.18, s=.5): n = int(s*SR); r = bas(np.random.default_rng(4).standard_normal(n), 3500)*np.exp(-np.arange(n)/SR/(s/5)); r /= np.sqrt((r**2).sum()); return np.concatenate([x, np.zeros(n-1)])+g*np.convolve(x, r)
def crans(x, pas=5, niv=20): return np.round(np.repeat(x[::pas], pas)[:len(x)]*niv)/niv      # grain des vieilles consoles
def notes(ms, pas, d, forme='sine', duty=.5, dec=.12, gl=1.0): return colle(*[(i*pas, fane(ton(d, H(m), H(m)*gl, forme, duty), .003, dec), 1) for i, m in enumerate(ms)])
def cloches(ms, pas, d=.7, dec=.2): return colle(*[(i*pas, fane(ton(d, H(m))+.3*ton(d, H(m)*2.76)*np.exp(-T(d)/.08)+.2*ton(d, H(m)*2), .002, dec), 1) for i, m in enumerate(ms)])

# Les versions douces évitent la tierce (fa ou fa dièse) : elles vont avec tous les combats, mineurs ou orientaux.
# (nom affiché, quand, force relative, version douce, version console)
E = {}
def e(cle, nom, quand, force, doux, console): E[cle] = (nom, quand, force, doux, console)
G1, G2, G3, G4 = 'Le combat', 'Les moments forts', 'La magie', 'Hors combat'
P = lambda a, b, d=.16, dec=.05: fane(ton(d, a, b, courbe=.5), .001, dec)       # un coup sourd
e('carte', 'Carte jouée', G1, .34, lambda: fane(balaye(.17, 900, 3200, .7), .03, .07), lambda: fane(ton(.09, 420, 900, 'sq', .25), .002, .04))
e('pioche', 'Carte piochée', G1, .2, lambda: colle((0, fane(bruit(.05, 1800, 6000), .004, .014), 1), (.03, fane(bruit(.03, 900, 2500, 2), .002, .008), .5)), lambda: fane(ton(.035, 1100, 1400, 'sq', .5), .001, .012))
e('coup', 'Coup', G1, .62, lambda: colle((0, P(190, 60), 1), (0, fane(bruit(.09, 500, 2600), .001, .022), .55)), lambda: colle((0, crans(fane(bruit(.14, 200, 5000), .001, .035)), .7), (0, fane(ton(.12, 320, 70, 'sq'), .001, .05), .6)))
e('gros_coup', 'Gros coup', G1, .85, lambda: salle(colle((0, P(150, 38, .4, .13), 1.1), (0, fane(bruit(.22, 250, 2200), .001, .05), .6), (.04, fane(bruit(.3, 90, 500, 3), .01, .09), .5)), .15, .4), lambda: colle((0, crans(fane(bruit(.36, 90, 4000), .001, .09), 8, 12), .8), (0, fane(ton(.34, 260, 38, 'sq'), .001, .12), .7)))
e('lame', 'Coup de lame', G1, .55, lambda: colle((0, fane(balaye(.13, 4200, 1300, .5), .012, .04), .8), (.05, P(210, 80, .1, .035), .7)), lambda: colle((0, crans(fane(balaye(.12, 6000, 1500, .8), .001, .04), 3), .9), (.05, fane(ton(.08, 300, 110, 'sq', .3), .001, .03), .5)))
e('bloque', 'Coup bloqué', G1, .5, lambda: colle((0, fane(sum(ton(.3, f)*a for f, a in ((520, 1), (1130, .5), (1870, .3), (2650, .15))), .001, .055), .5), (0, P(170, 90, .08, .025), .7)), lambda: colle((0, fane(ton(.16, 760, 700, 'sq', .25), .001, .04), .6), (0, crans(fane(bruit(.05, 2000, 8000), .001, .012), 3), .5)))
e('blocage', 'Blocage gagné', G1, .4, lambda: salle(colle((0, fane(ton(.2, H(57), H(62)), .01, .09), 1), (.0, fane(balaye(.18, 700, 1600, .5), .03, .06), .35)), .12, .3), lambda: notes((57, 62), .05, .09, 'sq', .5, .045))
e('recu', 'Tu es touché', G1, .7, lambda: colle((0, P(130, 45, .24, .08), 1), (0, fane(bruit(.12, 180, 1100), .001, .035), .7)), lambda: colle((0, fane(ton(.22, 220, 55, 'saw'), .001, .08), .8), (0, crans(fane(bruit(.16, 100, 1800), .001, .045), 7), .6)))
e('soin', 'Soin', G1, .42, lambda: salle(notes((69, 74, 76, 81), .06, .4, dec=.13), .3, .7), lambda: notes((69, 74, 78, 81), .055, .12, 'sq', .5, .06))
e('bienfait', 'Bienfait', G1, .38, lambda: salle(notes((64, 69, 74), .055, .35, dec=.11), .25, .5), lambda: notes((62, 66, 69, 74), .04, .09, 'sq', .25, .05))
e('malefice', 'Maléfice', G1, .42, lambda: salle(colle((0, notes((65, 64, 59), .08, .4, dec=.13, gl=.94), 1), (0, fane(balaye(.4, 900, 250, .5), .05, .14), .3)), .25, .6), lambda: notes((65, 64, 59, 58), .06, .11, 'sq', .5, .06, .92))
e('poison', 'Dégâts dans le temps', G1, .32, lambda: colle(*[(i*.05, fane(ton(.07, f, f*1.7), .004, .025), g) for i, (f, g) in enumerate(((260, 1), (340, .7), (230, .8)))]), lambda: colle((0, fane(ton(.06, 200, 330, 'sq', .3), .001, .03), .8), (.06, fane(ton(.06, 180, 260, 'sq', .3), .001, .03), .6)))
e('mort', 'Ennemi vaincu', G1, .62, lambda: salle(colle((0, fane(ton(.5, 240, 48), .003, .17), 1), (.02, fane(balaye(.55, 2400, 260, .7), .01, .18), .6)), .2, .5), lambda: colle((0, fane(ton(.45, 440, 45, 'sq'), .001, .18), .7), (0, crans(fane(bruit(.4, 120, 3500), .001, .12), 9, 10), .55)))
e('fin_tour', 'Fin du tour', G1, .36, lambda: salle(colle((0, fane(ton(.25, H(62)), .003, .08), 1), (.09, fane(ton(.3, H(57)), .003, .1), .9)), .15, .3), lambda: notes((62, 57), .07, .1, 'sq', .5, .05))
e('interrompt', 'Incantation interrompue', G1, .55, lambda: salle(colle(*[(i*.022, fane(ton(.3, f), .001, .05), .5) for i, f in enumerate((2093, 1661, 2637, 1397))], (0, P(300, 120, .08, .03), .6)), .25, .5), lambda: colle((0, crans(fane(bruit(.1, 2500, 9000), .001, .03), 3), .8), (.03, fane(ton(.2, 1300, 240, 'sq', .25), .001, .07), .6)))
e('dechaine', 'Le seigneur change de phase', G2, .8, lambda: salle(colle((0, fane(ton(1.2, 46, 74, 'saw'), .25, .7), .5), (0, fane(balaye(1.1, 160, 900, .7), .4, .8), .6), (.85, P(120, 36, .6, .2), 1.2)), .25, .9), lambda: colle((0, fane(ton(.9, 55, 110, 'sq', .3), .1, .8), .6), (.8, crans(fane(bruit(.5, 60, 2500), .001, .15), 9, 10), .8), (.8, fane(ton(.5, 180, 34, 'sq'), .001, .18), .7)))
e('flamme', 'Une Flamme te relève', G2, .7, lambda: salle(colle((0, fane(balaye(.9, 250, 2600, .8), .25, .4), .8), (.3, notes((62, 69, 74, 81), .09, .7, dec=.25), .5)), .3, 1.0), lambda: colle((0, crans(fane(balaye(.6, 300, 3500, .9), .15, .3), 5), .6), (.2, notes((62, 66, 69, 74, 78, 81), .06, .13, 'sq', .25, .08), .7)))
e('objet', 'Objet trouvé', G2, .5, lambda: salle(cloches((74, 79, 81, 86), .075), .3, .9), lambda: notes((74, 78, 81, 86), .07, .16, 'sq', .25, .09))
e('niveau', 'Niveau gagné', G2, .55, lambda: salle(colle((0, notes((62, 67, 69), .1, .4, dec=.15), .8), (.3, cloches((74, 81, 86), 0, 1.0, .35), .5)), .3, 1.0), lambda: colle((0, notes((62, 66, 69, 74), .09, .12, 'sq', .5, .08), 1), (.36, notes((78,), .1, .45, 'sq', .25, .2), 1)))
e('feu', 'Feu', G3, .6, lambda: colle((0, fane(balaye(.5, 350, 1500, .9), .06, .16), 1), *[(.12+i*.045, fane(bruit(.02, 1500, 6000, i+5), .001, .005), .5) for i in range(6)], (0, P(110, 50, .3, .1), .6)), lambda: colle((0, crans(fane(bruit(.4, 250, 3000), .02, .12), 7, 12), .9), (0, fane(ton(.3, 140, 60, 'saw'), .01, .1), .4)))
e('givre', 'Givre', G3, .48, lambda: salle(colle(*[(i*.035, fane(ton(.35, H(m)), .001, .07), .5) for i, m in enumerate((93, 88, 95, 86, 90))], (0, fane(bruit(.12, 3500, 9000), .002, .03), .4)), .3, .7), lambda: colle((0, notes((93, 88, 95, 86), .035, .08, 'sq', .25, .035), .7), (0, crans(fane(bruit(.1, 3500, 9000), .001, .03), 3), .4)))
e('ombre', 'Ombre', G3, .58, lambda: salle(colle((0, fane(ton(.6, 190, 85)+.6*ton(.6, 201, 80), .06, .2), .7), (0, fane(balaye(.55, 1400, 220, .5), .12, .18), .5)), .3, .7), lambda: colle((0, fane(ton(.42, 230, 75, 'sq', .2)*(1+.6*np.sin(2*np.pi*22*T(.42)))/1.6, .01, .17), .9), (.0, crans(fane(bruit(.25, 120, 900), .01, .08), 9), .4)))
e('sacre', 'Sacré', G3, .5, lambda: salle(colle(*[(i*.012, fane(ton(.8, H(m)), .025, .24), g) for i, (m, g) in enumerate(((62, .5), (69, .6), (74, .6), (81, .4), (86, .2)))]), .4, 1.0), lambda: colle(*[(i*.02, fane(ton(.4, H(m), None, 'sq', .5), .005, .14), .4) for i, m in enumerate((62, 69, 74, 78))]))
e('nature', 'Nature', G3, .45, lambda: salle(colle((0, fane(balaye(.4, 700, 2600, .8), .1, .15), .6), (.05, notes((74, 76, 81), .07, .3, dec=.08), .6)), .2, .5), lambda: colle((0, notes((69, 74, 76, 81), .045, .08, 'sq', .5, .04), .8), (0, crans(fane(bruit(.2, 1500, 5000), .03, .06), 4), .3)))
e('arcane', 'Arcane', G3, .5, lambda: salle(colle((0, fane(np.sin(2*np.pi*330*T(.5)+3*np.sin(2*np.pi*T(.5)*494*np.linspace(.6, 1.4, len(T(.5))))), .02, .14), .6), (0, fane(ton(.4, 440, 990), .03, .12), .5)), .3, .7), lambda: colle((0, fane(ton(.3, 330, 990, 'sq', .25)*np.sign(np.sin(2*np.pi*28*T(.3)))*.5+.5*ton(.3, 330, 990, 'sq', .25), .003, .13), .8)))
e('foudre', 'Foudre', G3, .62, lambda: salle(colle((0, fane(bruit(.05, 1500, 9000), .001, .012), 1), (.05, fane(bruit(.35, 300, 3500, 2)*(.5+.5*np.abs(np.random.default_rng(3).standard_normal(8)).repeat(int(.35*SR)//8+1)[:int(.35*SR)]), .001, .09), .8), (.05, P(110, 40, .4, .13), .7)), .15, .5), lambda: colle((0, crans(fane(bruit(.3, 800, 9000), .001, .07), 4, 6), .9), (0, fane(ton(.25, 1600, 60, 'saw', courbe=.4), .001, .09), .6)))
e('bouton', 'Bouton', G4, .2, lambda: fane(ton(.05, 620, 480), .001, .015), lambda: fane(ton(.03, 700, 700, 'sq'), .001, .012))
e('refus', 'Pas possible', G4, .32, lambda: colle((0, fane(ton(.1, 185, 165), .003, .04), 1), (.09, fane(ton(.13, 155, 138), .003, .05), 1)), lambda: colle((0, fane(ton(.07, 150, 150, 'sq'), .001, .05), 1), (.09, fane(ton(.1, 120, 120, 'sq'), .001, .06), 1)))
e('or', 'Or dépensé ou gagné', G4, .4, lambda: colle(*[(i*.055, fane(ton(.25, f)+.6*ton(.25, f*1.51), .001, .045), g) for i, (f, g) in enumerate(((2100, .6), (2480, .7), (2300, .5)))]), lambda: notes((83, 88), .065, .22, 'sq', .5, .08))
e('potion', 'Potion', G4, .42, lambda: colle(*[(i*.09, fane(ton(.09, f, f*1.9, courbe=.7), .006, .035), 1) for i, f in enumerate((300, 350, 420))]), lambda: colle(*[(i*.07, fane(ton(.06, f, f*1.8, 'sq', .5), .002, .03), 1) for i, f in enumerate((260, 320, 400))]))
e('repos', 'Repos au feu de camp', G4, .5, lambda: salle(colle((0, notes((62, 57, 64, 69), .16, .8, dec=.28), .8), *[(.1+i*.13, fane(bruit(.02, 1200, 5000, i), .001, .006), .3) for i in range(6)]), .35, 1.1), lambda: notes((62, 66, 69, 74, 69, 74), .1, .18, 'sq', .5, .1))
e('enclume', 'Carte améliorée', G4, .5, lambda: salle(colle(*[(r, fane(sum(ton(.5, f)*a for f, a in ((880, 1), (2210, .6), (3520, .35), (4730, .2))), .001, .085), g) for r, g in ((0, .45), (.2, .6))]), .2, .5), lambda: colle(*[(r, colle((0, fane(ton(.16, 1250, 1180, 'sq', .25), .001, .05), .8), (0, crans(fane(bruit(.03, 3000, 9000), .001, .008), 3), .5)), g) for r, g in ((0, .7), (.18, 1))]))
def egalise(x, force):                           # même force perçue pour tous, puis la force voulue
    x = resample_poly(x, 1, 2); w = 1102; m = np.sqrt(np.convolve(x**2, np.ones(w)/w, 'same').max()); x = x/m*.32*force
    return np.where(np.abs(x) > .7, np.sign(x)*(.7+.3*np.tanh((np.abs(x)-.7)/.3)), x)
if __name__ == '__main__':
    d = sys.argv[1]; import json
    for cle, (nom, quand, force, *vs) in E.items():
        for st, f in zip(('doux', 'console'), vs):
            x = egalise(f(), force)
            z = np.nonzero(np.abs(x) > .0008)[0]; x = x[z[0]:z[-1]+1]; x[-60:] *= np.linspace(1, 0, min(60, len(x)))
            assert np.isfinite(x).all() and np.abs(x).max() < 1.05, (cle, st)
            with wave.open(f'{d}/{st}_{cle}.wav', 'wb') as o: o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR//2); o.writeframes((x*32767).astype('<i2').tobytes())
            S = np.abs(np.fft.rfft(x))**2; fr = np.fft.rfftfreq(len(x), 2/SR); print(f'{cle:11s}{st:8s}{len(x)/SR*2:5.2f}s pic {p:.2f} centre {(S*fr).sum()/S.sum():5.0f} Hz')
    json.dump({k: v[:3] for k, v in E.items()}, open(f'{d}/liste.json', 'w'))
