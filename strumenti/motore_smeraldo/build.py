import re,os,sys,struct,subprocess,glob
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
P=os.path.join(os.environ.get('POKEEMERALD','/home/user/pret/pokeemerald'),''); W=os.path.dirname(os.path.abspath(__file__))+'/'
os.makedirs(W+'src',exist_ok=True); os.makedirs(W+'out',exist_ok=True)
C=sorted(os.path.basename(f)[:-2] for f in glob.glob(P+'src/battle_anim*.c'))+['sprite','task','palette','trig','scanline_effect','math_util','util','decompress','gpu_regs','random','malloc','bg','dma3_manager','blit']
if os.path.exists(W+'extra.txt'): C+=open(W+'extra.txt').read().split()
def rd(f):return open(f,encoding='utf8').read()
# ---- grafica
def righepal(f): return [tuple(map(int,l.split()[:3])) for l in rd(f).splitlines()[3:] if l.strip()]
def rgb(c): return (c[0]>>3)|((c[1]>>3)<<5)|((c[2]>>3)<<10)
def tiles(f,bpp,opz):
    im=Image.open(P+f); gray=im.mode in('L','1','I') ; 
    if im.mode=='1': px=[(1 if v else 0) for v in im.getdata()];mx=1
    elif im.mode=='L':
        import zlib
        b=open(P+f,'rb').read();bd=b[24];mx=(1<<bd)-1; px=[round(v*mx/255) for v in im.getdata()]
        px=[mx-v for v in px]
        if bpp==4 and mx==255: px=[v>>4 for v in px]
        if bpp==4 and mx==3: pass
    else: px=list(im.getdata())
    w,h=im.size;cw,ch=w//8,h//8
    mw=int((re.search(r'-mwidth (\d+)',opz)or[0,1])[1]);mh=int((re.search(r'-mheight (\d+)',opz)or[0,1])[1])
    o=bytearray()
    for my in range(0,ch,mh):
        for mxx in range(0,cw,mw):
            for ty in range(my,my+mh):
                for tx in range(mxx,mxx+mw):
                    for y in range(8):
                        r=[px[(ty*8+y)*w+tx*8+x] for x in range(8)]
                        o+= bytes((r[i]&15)|((r[i+1]&15)<<4) for i in(0,2,4,6)) if bpp==4 else bytes(r)
    n=re.search(r'-num_tiles (\d+)',opz)
    return bytes(o[:int(n[1])*bpp*8] if n else o)
def dati(f,ext='',opz=''):
    lz=ext.endswith('.lz')
    if lz: ext=ext[:-3]
    if ext in('.4bpp','.8bpp'): d=tiles(f,int(ext[1]),opz)
    elif ext=='.gbapal':
        if f.endswith('.pal'): c=righepal(P+f)
        else:
            im=Image.open(P+f);q=im.getpalette() or [];b=open(P+f,'rb').read();i=b.find(b'PLTE');n=struct.unpack('>I',b[i-4:i])[0]//3 if i>0 else 0
            c=[tuple(b[i+4+k*3:i+7+k*3]) for k in range(n)]
        d=b''.join(struct.pack('<H',rgb(x)) for x in c)
        if len(c)<16 : d+=b'\0'*(32-len(d))
    elif f.endswith('.4bpp') and not os.path.exists(P+f): d=b''.join(tiles(f'{f[:-5]}_{i}.png',4,'') for i in range(9) if os.path.exists(f'{P}{f[:-5]}_{i}.png'))
    else: d=open(P+f,'rb').read()
    if lz: d=struct.pack('<I',0x10|len(d)<<8)+d
    return d+b'\0'*(-len(d)%4)
def arr(t,d):
    n=int(t[1:])//8
    return '{'+','.join(str(int.from_bytes(d[i:i+n],'little')) for i in range(0,len(d),n))+'}'
def pre(t):
    t=re.sub(r'INCGFX_([US]\d+)\(\s*"([^"]+)"\s*,\s*"([^"]+)"(?:\s*,\s*"([^"]+)")?\s*\)',lambda m:arr(m[1],dati(m[2],m[3],m[4]or'')),t)
    t=re.sub(r'INCBIN_([US]\d+)\(\s*"([^"]+)"\s*\)',lambda m:arr(m[1],dati(m[2])),t)
    return t
# ---- copioni: da .s a una struttura C impacchettata
def copioni():
    mac={};nome=None
    for l in rd(P+'asm/macros/battle_anim_script.inc').splitlines():
        l=l.split('@ ')[0].rstrip()
        s=l.strip()
        if s.startswith('.macro '):
            a=s[7:].split(None,1);nome=a[0];pr=[]
            for p in re.split(r'[,\s]+',re.sub(r'\s*=\s*','=',a[1])) if len(a)>1 else []:
                if not p: continue
                m=re.match(r'(\w+)(?:=(.*))?(?::(\w+))?$',p.split(':')[0]); pr.append((m[1],m[2],p.partition(':')[2]))
            mac[nome]=(pr,[])
        elif s=='.endm': nome=None
        elif nome and s: mac[nome][1].append(s)
    out=[];n=0
    H='  '
    campi=[];val=[];et=[]
    def c(t,v):
        nonlocal n
        campi.append(f'{t} f{n};');val.append(v);n+=1
    def split(a):
        r=[];d=0;b=''
        for ch in a:
            if ch=='(':d+=1
            if ch==')':d-=1
            if ch==',' and d==0:r.append(b.strip());b=''
            else:b+=ch
        if b.strip() or r:r.append(b.strip())
        return r
    def ptr(x): return f'LBL({x})' if x in lab else f'(const void*)({x})'
    src=rd(P+'data/battle_anim_scripts.s').splitlines(); lab=set(re.match(r'(\w+)::?',l)[1] for l in src if re.match(r'\w+::?',l))
    refs=set()
    def P_(x):
        if x not in lab: refs.add(x)
        c('const void*',ptr(x))
    B={'loadspritegfx':0,'unloadspritegfx':1,'delay':4,'waitforvisualfinish':5,'nop':6,'nop2':7,'end':8,'playse':9,'monbg':10,'clearmonbg':11,'setalpha':12,'blendoff':13,'call':14,'return':15,'setarg':16,'choosetwoturnanim':17,'jumpifmoveturn':18,'goto':19,'fadetobg':20,'restorebg':21,'waitbgfadeout':22,'waitbgfadein':23,'changebg':24,'playsewithpan':25,'setpan':26,'panse':27,'loopsewithpan':28,'waitplaysewithpan':29,'setbldcnt':30,'waitsound':32,'jumpargeq':33,'monbg_static':34,'clearmonbg_static':35,'jumpifcontest':36,'fadetobgfromset':37,'panse_adjustnone':38,'panse_adjustall':39,'splitbgprio':40,'splitbgprio_all':41,'splitbgprio_foes':42,'invisible':43,'visible':44,'teamattack_moveback':45,'teamattack_movefwd':46,'stopsound':47}
    F={0:'h',1:'h',4:'b',9:'h',10:'b',11:'b',14:'p',16:'bh',17:'pp',18:'bp',19:'p',20:'b',24:'b',25:'hb',26:'b',27:'hbbbb',28:'hbbb',29:'hbb',30:'h',33:'bhp',34:'b',35:'b',36:'p',37:'bbb',38:'hbbbb',39:'hbbbb',40:'b',42:'b',43:'b',44:'b',45:'b',46:'b'}
    def em(op,a):
        if op=='createsprite':
            c('u8','2');P_(a[0]);c('u8',f'(({a[1]})==ANIM_TARGET?ANIMSPRITE_IS_TARGET:0)|(({a[2]})&0x7F)');c('u8',str(len(a)-3));[c('u16',f'(u16)({x})') for x in a[3:]];return
        if op in('createvisualtask','createsoundtask'):
            v=op=='createvisualtask';c('u8','3' if v else '31');P_(a[0]);
            if v:c('u8',a[1])
            r=a[2 if v else 1:];c('u8',str(len(r)));[c('u16',f'(u16)({x})') for x in r];return
        if op=='setalpha': c('u8','12');c('u16',f'(({a[1]})<<8)|({a[0]})');return
        if op in B:
            b=B[op];c('u8',str(b));f=F.get(b,'')
            assert len(f)==len(a),(op,a)
            for k,x in zip(f,a): P_(x) if k=='p' else c({'b':'u8','h':'u16'}[k],f'({ {"b":"u8","h":"u16"}[k]})({x})')
            return
        pr,body=mac[op];d={p[0]:p[1] for p in pr};i=0
        for x in a:
            m=re.match(r'(\w+)\s*=\s*(.+)$',x)
            if m and m[1] in d and not x.startswith('=='): d[m[1]]=m[2];continue
            d[pr[i][0]]=x;i+=1
        att=[True]
        for s in body:
            s2=re.sub(r'\\(\w+)',lambda m:d.get(m[1]) or '',s)
            if s.startswith('.ifb'): att.append(not s2[4:].strip());continue
            if s.startswith('.ifnb'): att.append(bool(s2[5:].strip()));continue
            if s.startswith('.if '): att.append(False);continue
            if s=='.else': att[-1]=not att[-1];continue
            if s=='.endif': att.pop();continue
            if not all(att) or s.startswith('.'):continue
            w=s2.split(None,1);em(w[0],split(w[1]) if len(w)>1 else [])
    tab={};cur=None;ordine=[]
    for l in src:
        l=re.sub(r'@.*','',l).split('//')[0].strip()
        if not l or l[0]in'#' :continue
        m=re.match(r'(\w+)::?$',l)
        if m:
            cur=m[1];ordine.append(cur)
            if not cur.startswith('gBattleAnims_') and not cur.startswith('gMoves'): campi.append(f'u8 L_{cur}[0];');val.append('{}')
            else: tab[cur]=[]
            continue
        if l.startswith('.4byte'): tab[cur].append(l[6:].strip());continue
        if l.startswith('.2byte'): tab[cur].append(l[6:].strip());continue
        if l.startswith('.'):continue
        w=l.split(None,1);em(w[0],split(w[1]) if len(w)>1 else [])
    o='#include "copioni.h"\n'
    # riferimenti esterni: funzioni o modelli di sprite
    for r in sorted(refs): o+=(f'extern const struct SpriteTemplate {r};\n' if 'Template' in r or 'IceCrystalSpiral' in r else f'extern void {r}(u8);\n')
    o+='struct __attribute__((packed)) Copioni {\n'+'\n'.join(campi)+'\n};\nextern const struct Copioni gCopioni;\n#define LBL(x) ((const void*)gCopioni.L_##x)\nconst struct Copioni gCopioni={\n'+',\n'.join(v.replace('(const void*)(g','(const void*)(&g') for v in val)+'\n};\n'
    for k,v in tab.items():
        o+= (f'const u16 {k}[]={{'+','.join(v)+'};\n') if k.startswith('gMoves') else (f'const u8 *const {k}[]={{'+','.join(f'LBL({x})' for x in v)+'};\n')
    return o
def grafica(serve):
    t='';g=rd(P+'src/graphics.c')
    for m in re.finditer(r'const (u\d+) (\w+)\[\]\s*=\s*(INC[^;]+);',g):
        if m[2] in serve: t+=f'const {m[1]} __attribute__((aligned(4))) {m[2]}[]={pre(m[3])};\n'
    return '#include "global.h"\n'+t
CC=['clang','--target=wasm32','-O2','-ffreestanding','-funsigned-char','-fno-strict-aliasing','-fwrapv','-fno-builtin-abs','-DMODERN=1','-DUBFIX','-DBUGFIX','-DNDEBUG','-I'+W+'inc','-I'+P+'include','-I'+P+'src','-I'+P+'gflib','-w','-Werror=implicit-function-declaration','-c']
def cc(n):
    r=subprocess.run(CC+['-iquote',P+'src',W+f'src/{n}.c','-o',W+f'out/{n}.o'],capture_output=True,text=True)
    return n,r.stderr
def scrivi(n,t):
    f=W+f'src/{n}.c'
    if os.path.exists(f) and rd(f)==t and os.path.exists(W+f'out/{n}.o') and '-f' not in sys.argv and n!='colla': return None
    open(f,'w').write(t);return n
if __name__=='__main__':
    fare=[]
    for n in C:
        t=rd(P+f'src/{n}.c')
        for a,b in (eval(rd(W+'toppe.py')).get(n,[]) if os.path.exists(W+'toppe.py') else []):
            assert a in t,(n,a);t=t.replace(a,b)
        # sul GBA una divisione per zero non blocca il gioco, nel browser si': la rendiamo innocua
        if n.startswith('battle_anim'): t=re.sub(r'(?<![/*])([/%]) ((?:sprite|task|cmd|gTasks\[taskId\]|gSprites\[spriteId\])(?:->|\.)\w+(?:\[\w+\])?|gBattleAnimArgs\[\w+\])(?![\w(\[.-])',r'\1 MS_NZ(\2)',t)
        fare.append(scrivi(n,pre(t)))
    fare.append(scrivi('copioni',copioni()))
    if os.path.exists(W+'colla.c'): fare.append(scrivi('colla',rd(W+'colla.c')))
    fare=[f for f in fare if f]
    with ThreadPoolExecutor(4) as e: R=list(e.map(cc,fare))
    ko=0
    for n,e in R:
        if 'error' in e: ko=1;print('==',n);print('\n'.join([l for l in e.splitlines() if 'error' in l][:6]))
        if 'error' in e and os.path.exists(W+f'out/{n}.o'): os.remove(W+f'out/{n}.o')
    if ko: sys.exit(1)
    og=[W+f'out/{n}.o' for n in C+['copioni']+(['colla'] if os.path.exists(W+'colla.c') else [])]
    nm=subprocess.run(['llvm-nm-18']+og,capture_output=True,text=True).stdout
    und=set(re.findall(r'\bU (\w+)',nm));de=set(re.findall(r'\b[TDBRdVWCr] (\w+)',nm))
    und-=de
    r=scrivi('grafica',grafica(und))
    if r: print(cc('grafica')[1][:300])
    nm2=subprocess.run(['llvm-nm-18',W+'out/grafica.o'],capture_output=True,text=True).stdout
    und-=set(re.findall(r' [TDBR] (\w+)',nm2))
    exp=['ms_init','ms_buf','ms_avvia','ms_passo','ms_disegna','ms_posto','ms_nascosti','ms_invisibile','ms_suoni']
    r=subprocess.run(['wasm-ld','--no-entry','--allow-undefined','--global-base=262144','-z','stack-size=65536','--gc-sections','--export-dynamic' if 0 else '--strip-all']+['--export-if-defined='+x for x in exp]+og+[W+'out/grafica.o','-o',W+'out/motore.wasm'],capture_output=True,text=True)
    print(r.stderr[:1500]); print('MANCANO',len(und),' '.join(sorted(und)))
    print(os.path.getsize(W+'out/motore.wasm') if not r.returncode else 'NO')
