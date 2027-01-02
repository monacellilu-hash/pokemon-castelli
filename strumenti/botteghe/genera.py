"""Le botteghe di chi regala le MN (2 gen 2027): Fra' Potatore a Frascati, gli Spaccatori a Castel Gandolfo,
   la casa di Policarpo (Volo) in fondo alla Zona Safari, la casa di Severo (Cascata) sul Percorso 10.
   Uso: python3 strumenti/botteghe/genera.py
   Scrive: botteghe.png (le quattro case da fuori e la legna), botteghe_interni.png e botteghe_interni_2.png (le stanze),
   i personaggi Fra_Potatore, Spaccatore, Policarpo e Severo, i fumetti delle MN e il piccone.
   Tutto parte dai disegni gia' nel gioco: si disegna a 16 pixel per casella e si raddoppia alla fine.
   Se cambi le finestre di botteghe.png rilancia anche strumenti/luci/genera_luci.py."""
import colorsys,json,os,random
from PIL import Image,ImageDraw
RADICE=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
SPR=RADICE+'/sprites/';NPC=SPR+'npc e trainer/'
meta=lambda i:i.resize((i.width//2,i.height//2),0)
doppio=lambda i:i.resize((i.width*2,i.height*2),0)
apri=lambda p:Image.open(p).convert('RGBA')
OU=apri(SPR+'PNG/Outside.png')
def T(t,w=1,h=1):x,y=t%8*32,t//8*32;return meta(OU.crop((x,y,x+32*w,y+32*h)))
def tinta(a,quali,rampa):
  a=a.copy();p=a.load()
  for y in range(a.height):
    for x in range(a.width):
      r,g,b,k=p[x,y]
      if not k: continue
      h,s,v=colorsys.rgb_to_hsv(r/255,g/255,b/255)
      if quali(h*360,s,v): 
        l=(r*.3+g*.59+b*.11)/255;t=l*(len(rampa)-1);i=min(int(t),len(rampa)-2);f=t-i
        p[x,y]=tuple(int(rampa[i][j]*(1-f)+rampa[i+1][j]*f) for j in range(3))+(k,)
  return a
N=(40,48,64)
def esc(rr,pal):
  w=max(map(len,rr));i=Image.new('RGBA',(w,len(rr)))
  for y,r in enumerate(rr):
    for x,c in enumerate(r):
      if c in pal: i.putpixel((x,y),pal[c]+(255,))
  return i
FORB=esc([
"oo..........oo",
"oLLo......oLLo",
".oLLo....oLLo.",
"..oLLo..oLLo..",
"...oLLooLLo...",
"....oLLLLo....",
".....oGGo.....",
"....oRRRRo....",
"...oRRooRRo...",
"..oRRo..oRRo..",
".oRRRo..oRRRo.",
".oRoRo..oRoRo.",
".oRRRo..oRRRo.",
"..ooo....ooo.."],{'o':N,'L':(232,240,248),'G':(150,160,176),'R':(224,72,56)})
PICC=esc([
"...oooooo.....",
".ooLLLLLLoo...",
"oLLGGGGGLLLo..",
"ooooooGGoGLLo.",
"....oWWWooGLo.",
"...oWWo..ooGLo",
"..oWWo....oGLo",
".oWWo......oGo",
"oWWo.......oLo",
"oWo.........o.",
".o............"],{'o':N,'L':(232,240,248),'G':(160,168,184),'W':(200,128,64)})
def insegna(ic,larg=26,alt=22):
  i=Image.new('RGBA',(larg,alt));d=ImageDraw.Draw(i)
  d.rounded_rectangle([0,0,larg-1,alt-1],3,fill=N);d.rounded_rectangle([1,1,larg-2,alt-2],2,fill=(144,88,40));d.rectangle([3,3,larg-4,alt-4],fill=(248,232,184))
  d.line([2,1,larg-3,1],fill=(200,136,72));i.alpha_composite(ic,((larg-ic.width)//2,(alt-ic.height)//2));return i
def fumetto(ic):
  w,h=20,20;i=Image.new('RGBA',(w,h+4));d=ImageDraw.Draw(i)
  d.rounded_rectangle([0,0,w-1,h-1],4,fill=N);d.rounded_rectangle([1,1,w-2,h-2],3,fill=(255,255,255))
  for k in range(4): d.line([9-3+k,h-1+k,9+3-k,h-1+k],fill=(255,255,255))
  d.line([5,h-1,9,h+3],fill=N);d.line([13,h-1,9,h+3],fill=N)
  i.alpha_composite(ic,((w-ic.width)//2,(h-ic.height)//2));return i
def vite(im,x0,x1,y,giu=()):
  import random;rnd=random.Random(4)
  p=im.load();V=[(40,112,56),(72,168,72),(128,208,96)]
  def foglia(x,y):
    for dx,dy,c in((1,0,2),(0,1,1),(1,1,1),(2,1,2),(0,2,0),(1,2,1),(2,2,0),(1,3,0)):
      if 0<=x+dx<im.width and 0<=y+dy<im.height:p[x+dx,y+dy]=V[c]+(255,)
  def uva(x,y):
    for dx,dy in((0,0),(2,0),(4,0),(1,2),(3,2),(2,4)):
      for a,b,c in((0,0,(168,112,208)),(1,0,(112,64,160)),(0,1,(112,64,160)),(1,1,(72,40,112))): p[x+dx+a,y+dy+b]=c+(255,)
  for x in range(x0,x1,3): foglia(x,y+rnd.choice((-1,0,0,1)))
  for x,h in giu:
    for k in range(0,h,3): foglia(x+rnd.choice((-1,0,1)),y+2+k)
  for x in range(x0+8,x1-4,17): uva(x,y+3)
ALA=esc([
"ooo.......ooo.",
"oLLoo...ooLLo.",
"oLLLLo.oLLLLo.",
"oLLLLLoLLLLLo.",
".oLBLLoLLBLo..",
".oLLBLoLBLLo..",
"..oLLLoLLLo...",
"..oLBLoLBLo...",
"...oLLoLLo....",
"...oBLoLBo....",
"....ooYoo.....",
"......o......."],{'o':N,'L':(248,252,255),'B':(128,176,232),'Y':(248,200,56)})
CASC=esc([
"oooooooooooo..",
"oGGGoLLoGGGo..",
"oGGoLBBLoGGo..",
".ooLBLBBLoo...",
"..oLBLBBLo....",
"..oLBBLBLo....",
"..oLBBLBLo....",
"..oLBLBBLo....",
".oLLBLBBLLo...",
"oLBLLLLLLBLo..",
"oBBBLBBLBBBo..",
".oooooooooo..."],{'o':N,'B':(56,136,216),'L':(200,236,255),'G':(128,120,112)})
COPPA=esc([
".ooooooooo.",
"ooYWYYYYooo",
"oooYWYYYooo",
"o.oYWYYYo.o",
".oooYYYooo.",
"...ooYoo...",
"....oYo....",
"...oYYYo...",
"..oooooooo.",
"..oMMMMMMo.",
"..oooooooo."],{'o':N,'Y':(248,200,56),'W':(255,248,192),'M':(144,88,40)})
NIDO=esc([
"....oooooooo....",
"..ooKKWWKWWoo...",
".oKKWWWWWWWKKo..",
"oKPoWWWoWWWoPKo.",
"oPKPoooPoooPKPo.",
"oKPKPKPKPKPKPKo.",
".oPKPKPKPKPKPo..",
"..oooooooooooo.."],{'o':(72,48,24),'K':(200,152,72),'P':(240,208,128),'W':(248,248,240)})
def legna():
  i=Image.new('RGBA',(18,13));d=ImageDraw.Draw(i)
  for x,y in((0,6),(6,6),(12,6),(3,1),(9,1)):
    d.ellipse([x,y,x+6,y+6],fill=(232,184,112),outline=(88,48,24));d.ellipse([x+2,y+2,x+4,y+4],outline=(176,112,56))
  return i

def tsj(nome,im,cartella):
    col=im.width//32
    json.dump(dict(name=nome,image=f'../../PNG/{nome}.png',imagewidth=im.width,imageheight=im.height,tilewidth=32,tileheight=32,columns=col,tilecount=col*(im.height//32),margin=0,spacing=0,type='tileset',version='1.10',tiledversion='1.11'),open(SPR+f'Tsj/{cartella}/{nome}.tsj','w'))
    im.save(SPR+f'PNG/{nome}.png',optimize=True)
TETTO=lambda q,s,v:(q<35 or q>340) and s>.3 and v>.25
# ── botteghe.png, 16 colonne: casa di Frascati (5x5 caselle da 0), casa di Castel Gandolfo (4x3 da 5), legna (casella 9),
#    casa di Policarpo nella Zona Safari (6x6 da 80), casa di Severo sul Percorso 10 (4x3 da 86)
f=Image.new('RGBA',(256,176))
h=T(1576,5,5);porta=h.crop((16,62,30,79))
h=tinta(h,TETTO,[(16,40,24),(32,96,56),(64,152,80),(128,208,120),(200,240,168)])
m=tinta(h.crop((0,40,80,80)),lambda q,s,v:190<q<245 and s<.22 and v>.5,[(64,40,24),(120,80,48),(176,128,80),(224,184,128),(248,224,176)]);h.paste(m,(0,40))
h.paste(porta,(16,62));vite(h,2,76,34,giu=((72,38),(1,20)));h.alpha_composite(insegna(FORB),(27,9));f.paste(h,(0,0))
c=Image.new('RGBA',(64,48));c.paste(T(1648,4,2),(0,0));c.paste(T(1680,4,1),(0,32));o=c.copy()
c=tinta(c,TETTO,[(32,32,48),(72,80,104),(120,128,152),(176,184,200),(224,228,236)]);c.paste(o.crop((14,30,34,48)),(14,30))
c.alpha_composite(insegna(PICC,24,18),(20,6));f.paste(c,(80,0))
# Policarpo, Casa Segreta della Zona Safari: lo stesso edificio, tetto celeste, insegna con le ali e due segnavento
SW=apri(SPR+'safarizone_west_tileset.png')
CASA=[[(47,48),(49,50),(51,52),(53,54),(55,56),(57,58)],[(65,66)]+[(67,68)]*4+[(69,70)],[(65,66)]+[(67,68)]*4+[(69,70)],[(73,74)]+[(75,76)]*4+[(77,78)],
      [(k,k+1) for k in range(91,103,2)],[(k,k+1) for k in range(107,119,2)]]
v=Image.new('RGBA',(96,96))
for y,riga in enumerate(CASA):
    for x,pezzi in enumerate(riga):
        for g in pezzi:g-=1;v.alpha_composite(meta(SW.crop((g%16*32,g//16*32,g%16*32+32,g//16*32+32))),(x*16,y*16))
v.paste(tinta(v.crop((0,0,96,64)),lambda q,s,k:25<q<62 and s>.15 and k>.5,[(40,72,120),(56,112,176),(88,160,224),(152,208,248),(216,240,255)]),(0,0))
v.alpha_composite(insegna(ALA,26,22),(35,26))
for x in(10,76):
    d=ImageDraw.Draw(v);d.line([x,6,x,20],fill=N);d.polygon([(x,5),(x+7,8),(x,11)],fill=(224,72,56),outline=N)
f.paste(v,(0,80))
# Severo: tetto blu, insegna con la cascata e una coppa
w=Image.new('RGBA',(64,48));w.paste(T(1648,4,2),(0,0));w.paste(T(1680,4,1),(0,32));o=w.copy()
w=tinta(w,TETTO,[(16,24,64),(32,56,128),(64,104,184),(112,160,224),(200,224,248)]);w.paste(o.crop((14,30,34,48)),(14,30))
w.alpha_composite(insegna(CASC,22,18),(21,6));w.alpha_composite(COPPA,(46,9));f.paste(w,(96,80))
l=legna();f.alpha_composite(l.crop((1,0,17,13)),(144,2));tsj('botteghe',doppio(f),'outside')
# ── botteghe_interni.png: due stanze da 11x8, una sotto l'altra (88 caselle ciascuna)
def foglio(nome):
    i=apri(SPR+nome+'_tileset.png');return i
def stanza(nome,w,h,disegno=None):
    d=json.load(open(SPR+f'maps_tiled/{nome}.tmj'));i=foglio(disegno or nome);col=i.width//32;r=Image.new('RGBA',(d['width']*32,d['height']*32))
    for L in d['layers']:
        if L['type']!='tilelayer':continue
        for k,g in enumerate(L['data']):
            if g:g-=1;r.alpha_composite(i.crop((g%col*32,g//col*32,g%col*32+32,g//col*32+32)),(k%d['width']*32,k//d['width']*32))
    return meta(r)
def metti(im,a,x,y):im.alpha_composite(a,(x*16+8-a.width//2,(y+1)*16-a.height))
E=stanza('lavaridgetown_herbshop',11,8).crop((0,0,176,128))
E.alpha_composite(insegna(FORB,24,20),(77,3))
for x in(7,9):metti(E,T(947),x,2)
E.alpha_composite(l,(8*16-1,2*16+2))
for a,b in((0,34),(112,160)):vite(E,a,b,1)
d=stanza('saffroncity_dojo',13,16);d=d.crop((16,16,d.width,d.height))
t=lambda x,y,w=1,h=1:d.crop((x*16,y*16,(x+w)*16,(y+h)*16))
W=Image.new('RGBA',(176,128))
for x in range(11):
    for y in(0,1):W.paste(t(2,y),(x*16,y*16))
    for y in range(2,8):W.paste(t(8,2 if y==2 else 7),(x*16,y*16))
for y in range(2,8):W.paste(t(0,8),(0,y*16))
for x in(3,7):W.paste(t(4,0,1,2),(x*16,0))
W.alpha_composite(insegna(PICC,28,20),(74,6))
for x in(22,136):W.alpha_composite(PICC,(x,9))
W.paste(t(3,6,5,2),(48,64));W.paste(t(3,10,5,1),(48,96))
for x,y,k in((4,4,944),(6,5,944),(8,2,945),(9,2,944),(9,3,944),(10,2,945),(1,2,944),(10,3,944)):metti(W,T(k),x,y)
v=apri(SPR+'casa4_tileset.png');zer=lambda i:meta(v.crop((i%16*32,i//16*32,i%16*32+32,i//16*32+32)))
for x,ids in((3,(68,69)),(4,(70,71))):
    for i in ids:W.alpha_composite(zer(i),(x*16,112))
i=Image.new('RGBA',(176,256));i.paste(E,(0,0));i.paste(W,(0,128));tsj('botteghe_interni',doppio(i),'interni')
# ── botteghe_interni_2.png: due stanze da 11x9 (99 caselle ciascuna): la casa di Policarpo e la casa di Severo
def parete(im,rampa,fine=176):
    for z in((0,0,16,26),(16,0,fine,40)):im.paste(tinta(im.crop(z),lambda h,s,v:180<h<250 and s<.35,rampa),z[:2])
P=stanza('albano_casa6_1',11,9,'casa6').crop((0,0,176,144));vuoto=P.crop((32,48,48,64))
def sgombra(im,x0,y0,x1,y1):
    for x in range(x0,x1):
        for y in range(y0,y1):im.paste(vuoto,(x*16,y*16))
Q=P.copy();muro=P.crop((96,0,112,48))
def spoglia(im,x0,x1):
    for x in range(x0,x1):im.paste(muro,(x*16,0))
spoglia(P,1,11);sgombra(P,4,3,8,7)
parete(P,[(88,120,168),(136,184,224),(184,220,248),(224,240,255)])
P.alpha_composite(insegna(ALA,28,20),(74,5))
for x in(24,128):   # due finestre aperte sul cielo
    d=ImageDraw.Draw(P);d.rectangle([x,6,x+23,25],fill=(144,88,40),outline=N);d.rectangle([x+2,8,x+21,23],fill=(128,200,248))
    d.ellipse([x+4,15,x+12,20],fill=(255,255,255));d.ellipse([x+9,12,x+18,19],fill=(255,255,255))
    for k in(0,7,14):d.line([x+2+k,24,x+6+k,24],fill=(248,232,184))
for x,y in((1,3),(8,2),(9,2),(9,5),(1,5)):metti(P,NIDO,x,y)
d=ImageDraw.Draw(P)      # trespolo lungo
d.rectangle([96,70,143,73],fill=(176,120,64),outline=N)
for x in(99,138):d.rectangle([x,73,x+3,86],fill=(144,88,40),outline=N)
for x in(48,92,120):d.line([x,100+x%7,x+5,97+x%7],fill=(255,255,255));d.line([x+1,101+x%7,x+5,98+x%7],fill=(168,200,232))
S=Q;spoglia(S,2,10);sgombra(S,4,3,8,7)
parete(S,[(48,64,112),(72,96,160),(104,136,200),(152,184,232)],160)
S.alpha_composite(insegna(CASC,26,20),(75,5))
d=ImageDraw.Draw(S)
d.rounded_rectangle([50,56,125,110],4,fill=(40,72,144),outline=(24,40,88));d.rounded_rectangle([53,59,122,107],3,outline=(248,208,72))
for x0 in(32,112):      # mensole con le coppe
    d.rectangle([x0,30,x0+31,45],fill=(176,120,64),outline=N);d.rectangle([x0+2,36,x0+29,38],fill=(120,72,40))
    for k in(2,18):S.alpha_composite(COPPA,(x0+k,20))
for x in(56,104):       # foto della vecchia squadra
    d.rectangle([x,8,x+13,20],fill=(248,232,184),outline=(144,88,40));d.rectangle([x+2,10,x+11,18],fill=(136,184,224));d.ellipse([x+4,12,x+8,18],fill=(224,120,72));d.ellipse([x+7,13,x+10,18],fill=(96,160,104))
i=Image.new('RGBA',(176,288));i.paste(P,(0,0));i.paste(S,(0,144));tsj('botteghe_interni_2',doppio(i),'interni')
# ── personaggi: il frate col saio marrone e lo spaccatore col casco giallo
def ritocca(src,dst,fare):
    a=meta(apri(NPC+src));w,h=a.width//4,a.height//4
    for j in range(4):
        for k in range(4):q=(k*w,j*h);z=a.crop(q+(q[0]+w,q[1]+h));a.paste(fare(z),q)
    doppio(a).save(NPC+'Unici/'+dst+'.png',optimize=True)
def frate(a):
    p=a.load()
    for y in range(a.height):
        for x in range(a.width):
            r,g,b,k=p[x,y]
            if not k:continue
            h,s,v=colorsys.rgb_to_hsv(r/255,g/255,b/255);h*=360
            if 270<h<345 and s>.3:p[x,y]=((240,216,144) if y>a.height*.5 else ((232,192,96) if v>.45 else (168,120,48)))+(k,)
            elif y>a.height*.45 and s<.35 and .15<v<.45:p[x,y]=((120,72,40) if v<.3 else (160,104,56))+(k,)
    return a
def spaccatore(a):
    top=a.crop((0,0,a.width,int(a.height*.42)));a.paste(tinta(top,lambda h,s,v:35<h<75 and s>.25,[(72,48,0),(184,128,16),(248,208,48),(255,248,176)]),(0,0));return a
ritocca('Unici/Prete_anziano.png','Fra_Potatore',frate);ritocca('Trainer/trainer_HIKER.png','Spaccatore',spaccatore)
# Policarpo: falconiere vestito di celeste. Severo: vecchio Campione coi capelli bianchi e la giacca blu.
def falconiere(a):
    return tinta(a,lambda h,s,v:(h<30 or h>290) and s>.55 and v>.5,[(24,56,112),(56,120,200),(144,200,248)])
def campione(a):
    p=a.load()
    for y in range(a.height):
        for x in range(a.width):
            r,g,b,k=p[x,y]
            if not k:continue
            if k<255:p[x,y]=(0,0,0,0) if k<200 else (r,g,b,255);continue
            h,s,v=colorsys.rgb_to_hsv(r/255,g/255,b/255);h*=360
            if 38<h<62 and s>.6 and v>.3:l=(r+g)/510;p[x,y]=tuple(int(c*(.45+.65*l)) for c in(64,112,216))+(k,)
            elif 30<h<70 and s<.4 and v>.35 and y<a.height*.7:l=min(1,v*1.12);p[x,y]=(int(240*l),int(244*l),int(255*l),k)
    return a
ritocca('Trainer/trainer_BIRDKEEPER.png','Policarpo',falconiere);ritocca('Unici/Nuovo_professor_oak.png','Severo',campione)
# ── fumetti sopra la testa (taglio, spaccaroccia, surf, volo, cascata) e piccone
ONDA=esc(["....oooo......","..ooBBBBo.....",".oBBLLLBBo....",".oBLLooLBo..o.","oBLLo.oooo.oBo","oBLLo.....oBBo","oBBLLooooBBBo.",".oBBLLLLBBBo..","ooooBBBBBoooo.","oLLoooooooLLLo","oBBLLLLLLLBBBo",".oooooooooooo."],{'o':N,'B':(56,136,216),'L':(184,232,255)})
b=Image.new('RGBA',(100,24))
for k,ic in enumerate((FORB,PICC,ONDA,ALA,CASC)):b.alpha_composite(fumetto(ic),(k*20,0))
doppio(b).save(SPR+'ui/fumetti_mn.png',optimize=True);doppio(PICC).save(SPR+'ui/piccone.png',optimize=True)
print('fatto')
