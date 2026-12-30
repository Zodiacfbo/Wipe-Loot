"""Met la bande-son du §12 dans le jeu : python3 vers_le_jeu.py <dossier des r_*_bord.wav>.
Écrit public/musique/<clé>.mp3 et affiche les durées de src/musique_choix.ts."""
import os, subprocess, sys, wave
from concurrent.futures import ThreadPoolExecutor
F = {'hall': 'f_hall', 'camp': 's_camp', 'gardien': 's_gardien', 'seigneur': 'f_seigneur', 'seigneur_fort': 'f_seigneur_forte', 'yzhar': 's_yzhar', 'yzhar_fort': 's_yzhar_forte',
     'sarvok': 's_sarvok', 'sarvok_fort': 's_sarvok_forte', 'air_victoire': 's_victoire', 'air_chute': 's_chute', 'air_legende': 's_legende'}
for c in (1, 2, 3, 11, 12, 13): F[f'chap{c}'] = f's_chap{c}_carte'; F[f'chap{c}_fort'] = f's_chap{c}'      # la carte est la couche calme, le combat la couche forte
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/musique'); os.makedirs(D, exist_ok=True)
def un(a):
    k, f = a; p = f'{sys.argv[1]}/r_{f}_bord.wav'; w = wave.open(p)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', p, '-b:a', '96k', f'{D}/{k}.mp3'], check=True); return k, w.getnframes()/w.getframerate()-.2
with ThreadPoolExecutor(4) as e: [print(f'  {k}: {d:.5f},') for k, d in sorted(e.map(un, F.items()))]
