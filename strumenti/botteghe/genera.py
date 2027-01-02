"""Le botteghe di chi regala le MN (2 gen 2027): Fra' Potatore a Frascati, gli Spaccatori a Castel Gandolfo.
   Uso: python3 strumenti/botteghe/genera.py
   Scrive: botteghe.png (le due case da fuori e la legna), botteghe_interni.png (le due stanze),
   i personaggi Fra_Potatore e Spaccatore, i fumetti delle MN e il piccone.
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
# ── botteghe.png, 16 colonne: casa di Frascati (5x5 caselle da 0), casa di Castel Gandolfo (4x3 da 5), legna (casella 9)
f=Image.new('RGBA',(256,80))
h=T(1576,5,5);porta=h.crop((16,62,30,79))
h=tinta(h,TETTO,[(16,40,24),(32,96,56),(64,152,80),(128,208,120),(200,240,168)])
m=tinta(h.crop((0,40,80,80)),lambda q,s,v:190<q<245 and s<.22 and v>.5,[(64,40,24),(120,80,48),(176,128,80),(224,184,128),(248,224,176)]);h.paste(m,(0,40))
h.paste(porta,(16,62));vite(h,2,76,34,giu=((72,38),(1,20)));h.alpha_composite(insegna(FORB),(27,9));f.paste(h,(0,0))
c=Image.new('RGBA',(64,48));c.paste(T(1648,4,2),(0,0));c.paste(T(1680,4,1),(0,32));o=c.copy()
c=tinta(c,TETTO,[(32,32,48),(72,80,104),(120,128,152),(176,184,200),(224,228,236)]);c.paste(o.crop((14,30,34,48)),(14,30))
c.alpha_composite(insegna(PICC,24,18),(20,6));f.paste(c,(80,0))
l=legna();f.alpha_composite(l.crop((1,0,17,13)),(144,2));tsj('botteghe',doppio(f),'outside')
# ── botteghe_interni.png: due stanze da 11x8, una sotto l'altra (88 caselle ciascuna)
def foglio(nome):
    i=apri(SPR+nome+'_tileset.png');return i
def stanza(nome,w,h):
    d=json.load(open(SPR+f'maps_tiled/{nome}.tmj'));i=foglio(nome);col=i.width//32;r=Image.new('RGBA',(d['width']*32,d['height']*32))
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
# ── fumetti sopra la testa (taglio, spaccaroccia, surf) e piccone
ONDA=esc(["....oooo......","..ooBBBBo.....",".oBBLLLBBo....",".oBLLooLBo..o.","oBLLo.oooo.oBo","oBLLo.....oBBo","oBBLLooooBBBo.",".oBBLLLLBBBo..","ooooBBBBBoooo.","oLLoooooooLLLo","oBBLLLLLLLBBBo",".oooooooooooo."],{'o':N,'B':(56,136,216),'L':(184,232,255)})
b=Image.new('RGBA',(60,24))
for k,ic in enumerate((FORB,PICC,ONDA)):b.alpha_composite(fumetto(ic),(k*20,0))
doppio(b).save(SPR+'ui/fumetti_mn.png',optimize=True);doppio(PICC).save(SPR+'ui/piccone.png',optimize=True)
print('fatto')
