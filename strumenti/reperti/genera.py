"""Reperti romani (Villa del Papa, Museo delle Navi, Tuscolo), arredo della Villa, preti e cordone.
   Uso: python3 strumenti/reperti/genera.py   -> sprites/PNG/reperti_romani.png, villa_papa.png, i due preti, il cordone.
   In reperti.json: per ogni disegno, prima casella e misure (w,h) nel foglio da 16 colonne."""
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from disegni import R,RADICE,H,O,prete,nuovo
from PIL import Image,ImageDraw
PNG=RADICE+'/sprites/PNG/';TSJ=RADICE+'/sprites/Tsj/interni/';COL=16
def tsj(nome,im,col):
    json.dump(dict(name=nome,image=f'../../PNG/{nome}.png',imagewidth=im.width,imageheight=im.height,tilewidth=32,tileheight=32,columns=col,tilecount=im.width//32*(im.height//32),margin=0,spacing=0,type='tileset',version='1.10',tiledversion='1.11'),open(TSJ+nome+'.tsj','w'),indent=1)
# ── foglio dei reperti: ogni disegno poggia in basso sulla sua griglia
pz={}
for n,im in R.items():
    if n=='murales':continue
    w,h=-(-im.width//32),-(-im.height//32)
    if n=='quadro':t=Image.new('RGBA',(64,64));t.alpha_composite(im,(0,8))
    else:t=Image.new('RGBA',(w*32,h*32));t.alpha_composite(im,((w*32-im.width)//2,h*32-im.height))
    pz[n]=t
occ=set();pos={};alt=0
for n,t in sorted(pz.items(),key=lambda q:(-q[1].height,-q[1].width)):
    w,h=t.width//32,t.height//32
    y=0
    while True:
        x=next((x for x in range(COL-w+1) if all((x+i,y+j) not in occ for i in range(w) for j in range(h))),None)
        if x is not None:break
        y+=1
    occ|={(x+i,y+j) for i in range(w) for j in range(h)};pos[n]=(x,y,t);alt=max(alt,y+h)
f=Image.new('RGBA',(COL*32,alt*32))
for x,y,t in pos.values():f.alpha_composite(t,(x*32,y*32))
f.save(PNG+'reperti_romani.png',optimize=True);tsj('reperti_romani',f,COL)
json.dump({n:[y*COL+x,t.width//32,t.height//32] for n,(x,y,t) in pos.items()},open(os.path.dirname(os.path.abspath(__file__))+'/reperti.json','w'),indent=0)
# ── la parete del murales (22x8 caselle): blocchi di pietra e cornice attorno al dipinto
import random
rnd=random.Random(5);p,d=nuovo(352,128)
d.rectangle([0,0,351,123],fill=H('8f6a58'),outline=O)
for r in range(12):
    x=-(r%2)*12
    while x<352:
        w=rnd.choice((20,24,28));c=rnd.choice(('a57d68','9c7460','ad8670','94705e'));y=6+r*10
        d.rectangle([x,y,x+w-1,y+9],fill=H(c));d.line([(x,y),(x+w-2,y)],fill=H('c09a84'));d.line([(x,y+9),(x+w-1,y+9)],fill=H('6e4f44'));d.line([(x+w-1,y),(x+w-1,y+9)],fill=H('6e4f44'));x+=w
d.rectangle([0,0,351,6],fill=H('c9a892'),outline=O);d.line([(1,2),(350,2)],fill=H('e0c6b4'))
d.rectangle([0,117,351,123],fill=H('b08c78'),outline=O);d.rectangle([2,124,349,127],fill=(30,24,40,110))
d.rectangle([0,0,0,123],fill=O);d.rectangle([351,0,351,123],fill=O)
p=p.resize((704,256),0);p.alpha_composite(R['murales'],(32,40));p.save(PNG+'murales_tuscolo.png',optimize=True);tsj('murales_tuscolo',p,22)
# ── arredo della Villa: stessi numeri di casella di "Mansion interior", altri marmi e colori
m=Image.open(PNG+'Mansion interior.png').convert('RGBA');px=m.load()
C=lambda d:{H(a):H(b) for a,b in d.items()}
MURO=C({'d89078':'efe7d6','f8b8a0':'fffaf0','a06048':'cdb98f','885038':'a8823a','f8e8b8':'a5363c','d8c898':'8e2a32','b8a070':'6f2029','988058':'5a1a22'})
LEGNO=C({'d89078':'efe7d6','f8b8a0':'fffaf0','a06048':'cdb98f','885038':'a8823a','f0c8e8':'e0b64a'})
TAPP=C({'f8b8a0':'b03138','d89078':'8f2129','f0c8e8':'e0b64a'})
TENDA=C({'f8e8b8':'f3ead2','d8c898':'d9ab35','b8a070':'a8823a','a06048':'cdb98f','885038':'a8823a','d89078':'efe7d6'})
def ricolora(t,pal):
    x0,y0=t%8*32,t//8*32
    for y in range(y0,y0+32):
        for x in range(x0,x0+32):
            if px[x,y] in pal:px[x,y]=pal[px[x,y]]
for t in range(0,48):ricolora(t,MURO)
for t in range(48,64):ricolora(t,TENDA)
for t in list(range(136,139))+list(range(144,147))+list(range(152,155))+list(range(168,171))+list(range(176,179))+[200,201,203,204]:ricolora(t,LEGNO)
for t in(120,121,122,187,188,189):ricolora(t,TAPP)
# pavimento: marmo chiaro, una tarsia rossa ogni due caselle (72 e 73 a scacchiera)
for t,(base,tar) in((73,('e6dcc6','9c4a3c')),(72,('ddd1b8',None))):
    p,d=nuovo(16,16);d.rectangle([0,0,15,15],fill=H(base));d.line([(0,0),(15,0)],fill=H('cdbf9f'));d.line([(0,0),(0,15)],fill=H('cdbf9f'));d.line([(1,1),(14,1)],fill=H('f6efdf'));d.line([(1,1),(1,14)],fill=H('f6efdf'))
    if t==73:d.polygon([(8,5),(11,8),(8,11),(5,8)],fill=H(tar));d.point((8,7),fill=H('d9b9a0'))
    d.line([(4,12),(6,13)],fill=H('d3c6a9'));d.line([(11,3),(13,4)],fill=H('d3c6a9'))
    m.paste(p.resize((32,32),0),(t%8*32,t//8*32))
m.save(PNG+'villa_papa.png',optimize=True);tsj('villa_papa',m,8)
# ── personaggi: due preti e il cordone rosso (4 versi uguali: e' un ostacolo, non una persona)
for n,a in(('Prete_anziano',True),('Prete_giovane',False)):prete(a).resize((128,192),0).save(RADICE+f'/sprites/npc e trainer/Unici/{n}.png',optimize=True)
c,d=nuovo(16,24);d.rectangle([6,10,9,22],fill=H('d9ab35'),outline=O);d.ellipse([5,8,10,12],fill=H('f0cf6a'),outline=O);d.rectangle([4,21,11,23],fill=H('b98a2c'),outline=O)
d.line([(0,15),(5,14)],fill=H('a8281e'),width=2);d.line([(10,14),(15,15)],fill=H('a8281e'),width=2);d.line([(0,16),(4,16)],fill=H('7a1c16'));d.line([(11,16),(15,16)],fill=H('7a1c16'))
f=Image.new('RGBA',(64,96))
for i in range(4):
    for j in range(4):f.alpha_composite(c,(i*16,j*24))
f.resize((128,192),0).save(RADICE+'/sprites/npc e trainer/Gdf & Cotral/Cordone_rosso.png',optimize=True)
# ── la nave della scena del museo (9x5 caselle): stesso posto di quella vecchia. Dal foglio RIFUGIO restano solo i cordoni grigi.
v=Image.open(PNG+'RIFUGIO.png').convert('RGBA');vc=v.width//32;n=Image.new('RGBA',(288,160))
for j in range(5):
    for i in range(9):
        t=854+j*32+i;q=v.crop((t%vc*32,t//vc*32,t%vc*32+32,t//vc*32+32));qp=q.load()
        for y in range(32):
            for x in range(32):
                c=qp[x,y]
                if c[3] and not(i==8 and 23<=x<=29 or j==4 and 26<=y) or c[3] and (max(c[:3])-min(c[:3])>24 or min(c[:3])<120):qp[x,y]=(0,0,0,0)
        n.paste(q,(i*32,j*32))
n.alpha_composite(R['nave_restaurata'],(2,0));n.save(PNG+'nave_scena.png',optimize=True);tsj('nave_scena',n,9)
