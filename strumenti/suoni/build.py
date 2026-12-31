"""Prepara i suoni del gioco (js/suoni.js):
   sprites/audio/effetti.ogg  tutti gli effetti in fila, un file solo = una sola richiesta
   js/elenco-suoni.js         dove comincia e quanto dura ognuno
   sprites/audio/versi/N.ogg  il verso di ogni specie (1-386), scaricato quando serve
   Uso: python3 build.py usati.json   (numeri degli effetti usati dalle mosse, da quali.mjs)"""
import sys,re,json,os,subprocess,tempfile
import numpy as np
from concurrent.futures import ProcessPoolExecutor,ThreadPoolExecutor
from sintetizzatore import canzone,verso,scrivi,R
QUI=os.path.dirname(os.path.abspath(__file__));G=os.path.join(QUI,'..','..');E=os.environ.get('POKEEMERALD','/home/user/pret/pokeemerald')
canto=dict((int(b),a.lower()) for a,b in re.findall(r'#define (SE_\w+)\s+(\d+)',open(E+'/include/constants/songs.h').read()))
NOSTRI='se_select se_ball_throw se_ball_open se_ball_bounce_1 se_ball_bounce_2 se_ball_bounce_3 se_ball se_ball_trade se_faint se_exp se_exp_max se_effective se_super_effective se_not_effective se_flee se_use_item se_shiny se_low_health se_failure se_pin se_door se_exit se_ledge se_wall_hit se_win_open se_pc_on se_pc_off se_save se_shop se_warp_in mus_level_up mus_heal mus_obtain_item'.split()
def fai(n):
    try:return n,canzone(n)
    except Exception as e:print('NO',n,repr(e));return n,None
def ogg(x,f,q):
    with tempfile.NamedTemporaryFile(suffix='.wav') as w:
        scrivi(w.name,x);subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w.name,'-c:a','libvorbis','-q:a',str(q),f],check=True)
if __name__=='__main__':
    usati=[canto[i] for i in json.load(open(sys.argv[1])) if i in canto];tutti=sorted(set(usati+NOSTRI))
    with ProcessPoolExecutor(4) as p:fatti=[(n,x) for n,x in p.map(fai,tutti) if x is not None]
    pezzi=[];t=0;el={}
    for n,x in fatti:
        if n.startswith('mus_'):x=x*1.6
        el[n]=[round(t/R,4),round(len(x)/R,4)];pezzi+=[x,np.zeros(int(R*.06))];t+=len(x)+int(R*.06)
    ogg(np.concatenate(pezzi),G+'/sprites/audio/effetti.ogg',2)
    num={i:canto[i] for i in json.load(open(sys.argv[1])) if canto.get(i) in el}
    open(G+'/js/elenco-suoni.js','w').write('/* Generato da strumenti/suoni/build.py: non modificare a mano. */\nconst ELENCO_SUONI = '+json.dumps({'posti':el,'numeri':num},separators=(',',':'))+';\n')
    os.makedirs(G+'/sprites/audio/versi',exist_ok=True)
    naz=re.findall(r'^\s*NATIONAL_DEX_(\w+),',open(E+'/include/constants/pokedex.h').read(),re.M)
    naz=[n for n in naz if n!='NONE'][:386];file={f[:-4] for f in os.listdir(os.environ.get('POKEFIRERED','/home/user/pret/pokefirered')+'/sound/direct_sound_samples/cries')}
    def v(k):
        n=naz[k].lower()
        if n not in file:print('verso?',k+1,n);return
        ogg(verso(n),f'{G}/sprites/audio/versi/{k+1}.ogg',1)
    with ThreadPoolExecutor(4) as p:list(p.map(v,range(386)))
    print(len(el),'effetti',round(t/R),'s')
