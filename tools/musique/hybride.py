"""Mélange deux versions du même morceau (même tempo, même longueur) : python3 hybride.py a.wav b.wav sortie part_de_b"""
import sys, wave, numpy as np
def lit(f):
    w = wave.open(f); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2)/32768; return x/np.sqrt((x**2).mean())
a, b, sortie, p = lit(sys.argv[1]), lit(sys.argv[2]), sys.argv[3], float(sys.argv[4])
assert abs(len(a)-len(b)) < 50, 'longueurs différentes'
n = min(len(a), len(b)); x = (1-p)*a[:n] + p*b[:n]; x = np.tanh(x*0.125/np.sqrt((x**2).mean())); e = 4410
for y, s in ((x, ''), (np.concatenate([x[-e:], x, x[:e]]), '_bord')):
    with wave.open(sortie+s+'.wav', 'wb') as o: o.setnchannels(2); o.setsampwidth(2); o.setframerate(44100); o.writeframes((y*32767).astype('<i2').tobytes())
print(sortie, f'{n/44100:.1f}s pic {np.abs(x).max():.2f} raccord {np.abs(x[0]-x[-1]).max():.3f}')
