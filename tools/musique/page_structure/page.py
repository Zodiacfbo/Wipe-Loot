"""La page qui présente la bande-son repensée. À lancer dans un dossier qui contient st/ (morceaux de structure.py et famille.py)."""
import base64,io,json,os,subprocess,wave
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
ICI=os.path.dirname(os.path.abspath(__file__)); AS=os.path.join(ICI,'../../../public/assets/')
im=lambda f: Image.open(AS+f+'.png').convert('RGBA')
def scene(plans,sprites=(),sombre=0):
    b=im(plans[0]); L,H=b.size
    for p in plans[1:]:
        q=im(p).crop((0,0,L,H)); b.alpha_composite(q)
    for s,x,h,n in sprites:
        q=im(s); w=q.width//n; q=q.crop((0,0,w,q.height)); bb=q.getbbox(); q=q.crop(bb); k=h*H/q.height; q=q.resize((round(q.width*k),round(q.height*k)),0); b.alpha_composite(q,(int(x*L-q.width/2),int(H*.93-q.height)))
    if sombre: b.alpha_composite(Image.new('RGBA',b.size,(12,8,6,int(255*sombre))))
    w=880; b=b.convert('RGB').resize((w,round(H*w/L)),Image.LANCZOS); o=io.BytesIO(); b.save(o,'WEBP',quality=72); return 'data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode()
D=lambda k,*l:[f'decor_{k}_{x}' for x in l]
LIEU={1:['decor1_fond','decor1_loin','decor1_milieu','decor1_sol','decor1_plafond'],2:D('aire','fond','loin','mil','tours','sol','haut'),3:D('irem','fond','loin','mil','sol'),11:D('ponts','fond','loin','mer','sol'),12:D('salles','fond','mil','haut','sol'),13:D('cime','fond','aurore','loin','mil','sol')}
SGN={1:D('vulkhar','fond','loin','mil','sol','haut'),2:D('vhaeryx','fond','mil','sol','haut'),3:D('yzhar','fond','cotes','haut','sol'),11:D('sonneur','fond','mur','cloche','poutre','sol'),12:D('recouseur','fond','mil','haut','sol'),13:D('sarvok','fond','mil','haut','sol')}
E=lambda k:'anim_ennemi_'+k
import sys
ENN=json.load(open(ICI+'/ennemis.json')); BOSS={1:'vulkhar',2:'vhaeryx',3:'yzhar',11:'sonneur',12:'recouseur',13:'sarvok'}
IMG={'hall':scene(['hall_fond']),'camp':scene(['accueil_fond'],[('feu_camp',.5,.2,4)])}
for c in LIEU:
    IMG[f'carte{c}']=scene(LIEU[c],sombre=.35); IMG[f'combat{c}']=scene(LIEU[c],[('anim_guerrier',.22,.42,4),(E(ENN[str(c)][0]),.74,.4,4)]); IMG[f'gardien{c}']=scene(LIEU[c],[('anim_guerrier',.22,.42,4),(E(ENN[str(c)][1]),.74,.6,4)]); IMG[f'seigneur{c}']=scene(SGN[c],[('anim_guerrier',.18,.4,4),(E(BOSS[c]),.7,.72,4)])
F={'hall':'f_hall','camp':'s_camp','gardien':'s_gardien','seigneur':'f_seigneur','seigneur_f':'f_seigneur_forte','yzhar':'s_yzhar','yzhar_f':'s_yzhar_forte','sarvok':'s_sarvok','sarvok_f':'s_sarvok_forte','victoire':'s_victoire','chute':'s_chute','legende':'s_legende'}
for c in LIEU: F[f'c{c}']=f's_chap{c}'; F[f'c{c}_m']=f's_chap{c}_carte'
os.makedirs('st/mp3',exist_ok=True)
def enc(a):
    k,f=a; w=wave.open(f'st/r_{f}_bord.wav'); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'st/r_{f}_bord.wav','-b:a','80k',f'st/mp3/{k}.mp3'],check=True); return k,round(w.getnframes()/44100-.2,5),base64.b64encode(open(f'st/mp3/{k}.mp3','rb').read()).decode()
with ThreadPoolExecutor(4) as e: R=list(e.map(enc,F.items()))
t=open(ICI+'/modele.html').read()
for a,b in (('/*DATA*/','const DU='+json.dumps({k:d for k,d,_ in R})+',IMG='+json.dumps(IMG)+';'),('<!--SONS-->',''.join(f'<script type="text/plain" id="a-{k}">{s}</script>\n' for k,_,s in R))): assert t.count(a)==1,a; t=t.replace(a,b)
open('structure.html','w').write(t); print(len(F),'fichiers',round(sum(d for _,d,_ in R)/60,1),'min',round(len(t)/1e6,1),'Mo, images',round(sum(map(len,IMG.values()))/1e3),'Ko')
