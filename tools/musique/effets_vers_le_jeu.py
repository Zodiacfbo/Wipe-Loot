"""Les effets « doux » dans le jeu : un seul petit fichier (public/sons/effets.mp3), un silence entre chaque.
Usage : python3 effets_vers_le_jeu.py <dossier de travail>. Affiche la table SONS à recopier dans src/effets_choix.ts."""
import os, subprocess, sys, wave, numpy as np
from scipy.signal import resample_poly
import effets as E
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/sons'); os.makedirs(D, exist_ok=True)
t = [np.zeros(int(.1*E.SR))]; p = .1
for cle, (_, _, force, doux, _) in E.E.items():
    x = resample_poly(E.egalise(doux(), force), 2, 1); z = np.nonzero(np.abs(x) > .0008)[0]; x = x[z[0]:z[-1]+1]; x[-120:] *= np.linspace(1, 0, 120)
    print(f'  {cle}: [{p:.4f}, {len(x)/E.SR:.3f}],'); g = np.zeros(int(np.ceil((len(x)/E.SR+.15)*20)/20*E.SR)-len(x)); t += [x, g]; p += (len(x)+len(g))/E.SR
x = np.concatenate(t); f = sys.argv[1]+'/effets.wav'
with wave.open(f, 'wb') as o: o.setnchannels(1); o.setsampwidth(2); o.setframerate(E.SR); o.writeframes((np.clip(x, -1, 1)*32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f, '-b:a', '112k', D+'/effets.mp3'], check=True)
