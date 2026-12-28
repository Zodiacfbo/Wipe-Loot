import base64,json,wave,subprocess,html,os,sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
DEB=sys.argv[1] if len(sys.argv)>1 else '56k'
# les deux tout premiers essais n'avaient pas de bords : on les ajoute, au même volume que les autres
for f in ('A_forge_ardente','C_charge'):
    w=wave.open(f+'.wav'); a=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,w.getnchannels()).astype(float)/32768; k=int(.1*w.getframerate()); a=np.concatenate([a[-k:],a,a[:k]]); a=np.tanh(a*.125/np.sqrt((a**2).mean())*1.0)
    with wave.open(f+'_bord.wav','wb') as o: o.setnchannels(w.getnchannels()); o.setsampwidth(2); o.setframerate(w.getframerate()); o.writeframes((a*32767).astype('<i2').tobytes())
J,V='Dans le jeu','Variante'
R1,RN,VI='Première version','Rétro nettoyé','Vrais instruments'
# (clé, nom, où, [(fichier, version, détail, fichier de la version forte)])
def jeu(k,d='',forte=False): return ('bs/r_'+k,J,d,'bs/r_'+k+'_dechaine' if forte else None)
def var(k,d): return ('va/r_v_'+k,V,d+' Dans le jeu aussi, en alternance.',None)
def x(f,v,d='',forte=None): return (f,v,d,forte)
G=[('Hors combat',[('guilde','La guilde','Accueil et hall',[jeu('guilde')]),
 ('aube','Aube grise','Carte, vendeur, événements',[jeu('aube','Batterie renforcée.'),var('aube','Flûte tranquille, un passage sans batterie.'),x('orch/r_aube',RN,'Avant l’ajout de batterie.'),x('orch/aube',VI,'Guitare, cor, flûte.'),x('B5_aube',R1)]),
 ('braises','Braises','Feu de camp',[jeu('braises','Batterie légère ajoutée.'),x('orch/r_braises',RN,'Avant l’ajout de batterie.'),x('orch/braises',VI,'Harpe, flûte, violoncelle.'),x('B2_braises',R1)])]),
('Combats · Profondeurs',[('profondeurs','Profondeurs','Chapitre I',[jeu('profondeurs','Avec une deuxième mélodie au milieu.'),x('B0','La B d’origine','Ton thème de départ, 34 s.'),x('orch/m_profondeurs','Mélange','Rétro, électro, violoncelle et harpe.'),x('orch/profondeurs',VI,'Hautbois, violoncelle, piano.')]),
 ('couvoirs','Les Couvoirs','Chapitre II',[jeu('couvoirs'),var('couvoirs','Flûte rétro, la mélodie seule au début.')]),
 ('sables','Sables d’Irem','Chapitre III',[jeu('sables'),var('sables','Luth, « simple puis ornée ».'),x('va/r_v_sables_simple','Toute simple','Luth, aucune double note.'),x('va/r_v_sables0','Luth avec écho','Celle où la mélodie semblait doublée.')])]),
('Combats · Nécropole',[('allees','Les Allées du glas','Chapitre I',[jeu('allees'),var('allees','Voix grave et chœur, la cloche au début.')]),
 ('valse','Valse des cendres','Chapitre II',[jeu('valse','Batterie renforcée.'),var('valse','Vieil orgue de rue et boîte à musique.'),x('orch/r_valse',RN,'Avant l’ajout de batterie.'),x('orch/valse',VI,'Boîte à musique, violon, pizzicati.'),x('B4_valse',R1)]),
 ('givre','Givre','Chapitre III',[jeu('givre'),var('givre','Verre frappé, le rythme se construit.')])]),
('Combats · en alternance partout',[('veillee','Veillée','Profondeurs I, Nécropole I et III',[jeu('veillee','Batterie renforcée.'),var('veillee','Deux voix qui se répondent.'),x('orch/r_veillee',RN,'Avant l’ajout de batterie.'),x('orch/veillee',VI,'Flûte, harpe, violon.'),x('B1_veillee',R1),x('orch/veillee_feutree','Piano feutré','Toucher léger, cordes derrière.'),x('orch/veillee_hybride','Piano feutré + rétro','Moitié piano, moitié son rétro.'),x('orch/veillee_piano','Vrai piano','Celle que tu trouvais agressive.'),x('P1_veillee_piano','Piano rétro','Premier essai au piano.')]),
 ('echiquier','Échiquier','Profondeurs II et III, Nécropole II',[jeu('echiquier','Batterie renforcée.'),var('echiquier','Lames de bois, question et réponse.'),x('orch/r_echiquier',RN,'Avant l’ajout de batterie.'),x('orch/echiquier',VI,'Marimba, clarinette, vibraphone.'),x('B3_echiquier',R1)])]),
('Gardiens',[('geant','Pas de géant','Les colosses : Krâgg, Gorlok, Gruthak…',[jeu('geant')]),
 ('garde','La Garde','Les combattants',[jeu('garde','Le Souverain adouci : plus bas, moins vite.'),x('orch/r_souverain','Le Souverain, rétro','Celle que tu trouvais trop aiguë.'),x('orch/souverain','Le Souverain, vrais instruments','Piano, timbales, cor, cordes.'),x('S1_souverain','Le Souverain, première version')]),
 ('dragonne','La Dragonne enchaînée','Les prisonniers : Ysolde, Vaelith',[jeu('dragonne')])]),
('Seigneurs',[('vulkhar','Vulkhar','Profondeurs I',[jeu('vulkhar','Très lente.',True),x('orch/m_vulkhar','Mélange','Tambours, cor et trombone enregistrés.','orch/m_vulkhar_dechaine')]),
 ('vhaeryx','Vhaeryx','Profondeurs II',[jeu('vhaeryx','Valse inquiétante et fioles.',True)]),
 ('yzhar','Yzhar, l’Œil','Profondeurs III',[jeu('yzhar','Chœur, musique qui se désaccorde.')]),
 ('oeil','Yzhar, le Corps','Quand le Corps se réveille',[jeu('oeil','Vive.'),x('orch/r_oeil',RN,'Avant les retouches.'),x('orch/oeil',VI,'Chœur, cor anglais, tambours.'),x('S2_oeil',R1)]),
 ('sonneur','Le Sonneur de glas','Nécropole I',[jeu('sonneur','Une grande cloche, très lente.',True)]),
 ('recouseur','Le Recouseur','Nécropole II',[jeu('recouseur','Berceuse un peu fausse.',True)]),
 ('sarvok','Sarvok','Nécropole III',[jeu('sarvok','Orgue, chœur, électro glacée.',True)])]),
('Airs courts',[('air_victoire','Victoire','Seigneur vaincu',[jeu('air_victoire')]),('air_chute','Chute','Fin de l’expédition',[jeu('air_chute')]),('air_legende','Légendaire','Objet légendaire forgé',[jeu('air_legende')])]),
('Pas utilisés dans le jeu',[('forge','Forge ardente','La toute première A',[x('A_forge_ardente','Rapide, électro','140, La mineur.')]),('charge','Charge','La toute première C',[x('C_charge','Rapide, électro','160, Mi mineur.')]),
 ('taverne','La Ronde des tonneliers','Esprit conte',[x('orch/taverne',VI,'Flûte à bec, guitare, violon, accordéon.')]),('champs','Le Chemin des blés','Esprit conte',[x('orch/champs',VI,'Ocarina, harpe, clarinette.')]),
 ('duel','Face au gardien','Gardien, vive',[x('orch/duel',VI,'Trompette, cuivres, batterie.')]),('pierre','Le Gardien de pierre','Gardien, lourde',[x('orch/pierre',VI,'Tuba, basson, marimba, cor.')])])]
FI=[f for _,l in G for *_,vs in l for f,_,_,r in vs for f in ([f,r] if r else [f])]; assert len(FI)==len(set(FI))
import glob
reste=[f[:-9] for f in glob.glob('**/*_bord.wav',recursive=True)]; print('non repris :',[f for f in reste if f not in FI])
ID={f:'m%d'%i for i,f in enumerate(FI)}; D={}
def enc(f):
    o=f'tout/{ID[f]}.mp3'; subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f+'_bord.wav','-ar','32000','-b:a',DEB,o],check=True); w=wave.open(f+'_bord.wav'); return f,w.getnframes()/w.getframerate()-.2,base64.b64encode(open(o,'rb').read()).decode()
with ThreadPoolExecutor(4) as e: R=list(e.map(enc,FI))
E=json.load(open('../effets/liste.json')); N='doux'
AU={ID[f]:a for f,_,a in R}
for k in E:
    for s in ('doux','console'): AU[f'{s}_{k}']=base64.b64encode(open(f'../effets/{s}_{k}.wav','rb').read()).decode()
MUS=[[g,[[k,n,o,[[ID[f],v,d,ID[r] if r else 0,0] for f,v,d,r in vs]] for k,n,o,vs in l]] for g,l in G]
du={ID[f]:round(d,5) for f,d,_ in R}
SC=[(0,'pioche'),(.07,'pioche'),(.14,'pioche'),(.21,'pioche'),(1.3,'carte'),(1.6,'lame'),(2.8,'carte'),(3.1,'blocage'),(4.4,'carte'),(4.7,'feu'),(5.0,'gros_coup'),(5.5,'mort'),(6.9,'fin_tour'),(7.7,'bloque'),(8.7,'recu'),(9.4,'poison'),(10.5,'pioche'),(10.57,'pioche'),(10.64,'pioche'),(11.5,'carte'),(11.8,'soin'),(13.2,'dechaine')]
data=json.dumps(dict(MUS=MUS,DU=du,EFF=[[k,v[0],v[1]] for k,v in E.items()],SC=SC,PROF=ID['bs/r_profondeurs']),ensure_ascii=False)
page=open('tout_modele.html').read().replace('/*DATA*/','const X='+data+';').replace('<!--SONS-->',''.join(f'<script type="text/plain" id="a-{k}">{a}</script>\n' for k,a in AU.items()))
open('toute_la_musique.html','w').write(page)
print(len(FI),'morceaux',sum(len(l) for _,l in G),'titres',len(E)*2,'effets',round(sum(du.values())/60),'min',round(len(page)/1e6,1),'Mo')
