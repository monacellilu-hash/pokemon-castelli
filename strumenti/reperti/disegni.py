# disegni nuovi, a grandezza 1x (16 px per casella), poi raddoppiati
from PIL import Image,ImageDraw
import random,math,os
RADICE=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
H=lambda s:tuple(int(s[i:i+2],16) for i in(0,2,4))+(255,)
O=H('3a2c2c')
def nuovo(w,h):im=Image.new('RGBA',(w,h));return im,ImageDraw.Draw(im)
def spr(n,pal,lato):
    im=Image.open(f'{RADICE}/sprites/pokemon_lotta/fronte/{n}.png').convert('RGBA')
    im=im.crop(im.getbbox());k=min(lato[0]/im.width,lato[1]/im.height,1);
    if k<1:im=im.resize((round(im.width*k),round(im.height*k)),0)
    px=im.load()
    for y in range(im.height):
        for x in range(im.width):
            r,g,b,a=px[x,y]
            if a<128:px[x,y]=(0,0,0,0);continue
            l=(r*3+g*6+b)/10;px[x,y]=H(pal[0 if l<45 else 1 if l<95 else 2 if l<150 else 3])
    return im
def navicella(vela):   # nave romana piccola, per il murales (52x40)
    im,d=nuovo(52,40)
    d.polygon([(4,24),(46,24),(43,31),(37,34),(13,34),(7,31)],fill=H('8a5a34'),outline=O)
    d.line([(6,27),(44,27)],fill=H('c8975a'));d.line([(9,30),(42,30)],fill=H('b07a44'))
    d.line([(46,24),(49,19),(48,15),(45,14)],fill=O,width=2)            # poppa a ricciolo
    d.polygon([(4,24),(0,27),(7,29)],fill=H('b98a2c'),outline=O)         # rostro
    d.ellipse([8,25,11,28],fill=H('f0e6c8'),outline=O)                   # occhio
    for x in range(13,42,5):d.line([(x,30),(x-4,38)],fill=O)             # remi
    d.line([(25,24),(25,2)],fill=O,width=2)
    d.polygon([(13,5),(38,5),(36,19),(15,19)],fill=H(vela),outline=O);d.line([(20,5),(21,19)],fill=O);d.line([(31,5),(30,19)],fill=O)
    return im
def gemma(a,b,c):
    im,d=nuovo(17,17);d.ellipse([0,0,16,16],fill=H('d9b44a'),outline=O);d.ellipse([3,3,13,13],fill=H(a),outline=O);d.pieslice([4,4,12,12],120,300,fill=H(b));d.rectangle([6,6,7,7],fill=H(c));return im
def murales():
    W,A=320,80;im,d=nuovo(W,A);rnd=random.Random(7)
    d.rectangle([0,0,W-1,A-1],fill=H('8c3b2e'),outline=O);d.rectangle([4,4,W-5,A-5],fill=H('e3cfa0'),outline=O)
    for x in range(6,W-8,8):                                             # greca romana sopra e sotto
        for y in(5,A-11):
            d.line([(x,y+5),(x,y),(x+5,y),(x+5,y+3),(x+3,y+3)],fill=H('8c3b2e'))
    for _ in range(900):im.putpixel((rnd.randrange(5,W-6),rnd.randrange(12,A-13)),H(rnd.choice(['d8c290','ead9b0','cdb583'])))
    # mare a sinistra, fuoco a destra, cielo in mezzo
    for x in range(5,124):
        for y in range(54+round(1.6*math.sin(x/3)),A-12):im.putpixel((x,y),H('6f9aa6' if (x+y*2)%9 else 'a9c6c4'))
    for x in range(196,W-5):
        for y in range(55+round(2.5*math.sin(x/2.2)),A-12):im.putpixel((x,y),H('bd5b33' if (x*2+y)%9 else 'e0a04c'))
    d.ellipse([136,12,184,60],outline=H('c99a45'),width=2)
    for k in range(16):
        a=k*math.pi/8;d.line([(160+25*math.cos(a),36+25*math.sin(a)),(160+29*math.cos(a),36+29*math.sin(a))],fill=H('c99a45'))
    def metti(s,cx,basso):im.alpha_composite(s,(cx-s.width//2,basso-s.height))
    metti(navicella('d8e2d4'),36,58);metti(navicella('d99a72'),284,58)
    k=spr(382,('28323f','33566e','5b8396','dfe3cf'),(50,50));metti(k,100,66)
    g=spr(383,('3d2220','84301f','b9522f','ecd3a2'),(50,52));metti(g,220,67)
    r=spr(384,('24332a','3f6a45','6f9655','e6cf7a'),(56,56));metti(r,160,68)
    im.alpha_composite(gemma('2f5f9e','6fa3d0','ffffff'),(64,18));im.alpha_composite(gemma('a8281e','e0654a','ffffff'),(240,18))
    for x0,y0 in((62,5),(190,74),(300,20),(12,60),(118,4)):              # crepe
        x,y=x0,y0
        for _ in range(16):
            d.line([(x,y),(x+1,y+1)],fill=H('a88f66'));x+=rnd.choice((-1,1,1));y+=rnd.choice((1,1,0)) if y0<40 else rnd.choice((-1,-1,0))
            x=min(max(x,5),W-7);y=min(max(y,5),A-7)
    for(x,y,w,h)in((0,70,10,10),(310,0,10,8),(190,0,7,5)):d.polygon([(x,y),(x+w,y),(x+w,y+h),(x+w//2,y+h-3),(x,y+h)],fill=H('7f7a86'))
    return im
def nave_nemi():       # la nave di Caligola: scafo basso, tempietto, remi (176x80)
    im,d=nuovo(176,80);L,M,S,X=H('c48a50'),H('9a6236'),H('6e4226'),H('e2b574')
    d.ellipse([12,66,164,79],fill=(40,30,40,70))
    d.polygon([(4,40),(172,40),(167,54),(156,65),(140,71),(36,71),(18,64),(8,53)],fill=M,outline=O)
    for i,(y,c) in enumerate(((43,X),(44,L),(48,S),(52,L),(56,S),(60,L),(64,S))):d.line([(7+max(0,i-1)*3,y),(169-max(0,i-1)*3,y)],fill=c)
    d.polygon([(4,40),(0,44),(0,48),(10,53)],fill=H('c9a02e'),outline=O)
    d.line([(171,41),(174,32),(172,24),(167,21),(164,24)],fill=O,width=4);d.line([(171,40),(173,32),(171,25),(167,23)],fill=X,width=2)
    for x in range(26,154,14):                                           # teste di leone in bronzo e remi
        d.ellipse([x,47,x+6,53],fill=H('d9ab35'),outline=O);d.point([(x+2,50),(x+4,50)],fill=O)
        d.line([(x+3,58),(x-5,76)],fill=S,width=2);d.ellipse([x-8,73,x-3,78],fill=L,outline=O)
    d.rectangle([12,37,162,40],fill=X,outline=O)                          # ponte
    def tempio(x,w,h,n):
        y=36;d.rectangle([x,y-h,x+w,y],fill=H('7d6f78'),outline=O)
        for i in range(n):
            a=x+2+round(i*(w-7)/(n-1));d.rectangle([a,y-h,a+4,y],fill=H('f1ece0'),outline=O);d.line([(a+3,y-h+1),(a+3,y-1)],fill=H('bdb5b0'))
        d.rectangle([x-3,y-h-4,x+w+3,y-h],fill=H('e3dccb'),outline=O)
        d.polygon([(x-4,y-h-4),(x+w//2,y-h-15),(x+w+4,y-h-4)],fill=H('b5533a'),outline=O);d.polygon([(x+5,y-h-5),(x+w//2,y-h-12),(x+w-5,y-h-5)],fill=H('d9785a'))
    tempio(28,38,13,5);tempio(98,48,15,6)
    d.line([(81,36),(81,4)],fill=O,width=3);d.line([(81,35),(81,5)],fill=L);d.polygon([(82,5),(94,9),(82,13)],fill=H('a8281e'),outline=O)
    return im
def mosaico(nome):
    im,d=nuovo(64,64);d.rectangle([0,0,63,63],fill=H('e9e1cf'),outline=O);d.rectangle([3,3,60,60],outline=H('8c3b2e'),width=2)
    for x in range(7,56,7):
        for y in(7,53):d.rectangle([x,y,x+3,y+3],fill=H('39424f'))
        for y2 in(x,):d.rectangle([7,y2,10,y2+3],fill=H('39424f'));d.rectangle([53,y2,56,y2+3],fill=H('39424f'))
    d.ellipse([14,14,49,49],fill=H('6f9aa6'),outline=H('39424f'),width=2)
    if nome=='mosaico':
        for y in(22,30,38):
            for x in range(18,45,6):d.arc([x,y,x+5,y+5],180,360,fill=H('dfe9e4'))
        d.polygon([(22,32),(30,26),(39,32),(30,38)],fill=H('d9ab35'),outline=O);d.polygon([(39,32),(45,27),(45,37)],fill=H('d9ab35'),outline=O);d.point((26,31),fill=O)
    elif nome=='mosaico2':
        v=navicella('e9e1cf').resize((30,23),0);im.alpha_composite(v,(17,19))
        for x in range(18,45,6):d.arc([x,40,x+5,45],180,360,fill=H('dfe9e4'))
    else:
        d.ellipse([14,14,49,49],fill=H('e3cfa0'),outline=H('39424f'),width=2)
        for k in range(8):
            t=k*math.pi/4;d.polygon([(32+16*math.cos(t),32+16*math.sin(t)),(32+6*math.cos(t+.4),32+6*math.sin(t+.4)),(32+6*math.cos(t-.4),32+6*math.sin(t-.4))],fill=H('b9522f' if k%2 else 'd9ab35'))
        d.ellipse([25,25,38,38],fill=H('d9ab35'),outline=O);d.point([(29,30),(34,30)],fill=O);d.arc([28,30,35,35],20,160,fill=O)
    for a in range(0,64,4):
        for b in range(0,64):
            p=im.getpixel((a,b));im.putpixel((a,b),tuple(max(0,int(v*.93)) for v in p[:3])+(255,));p=im.getpixel((b,a));im.putpixel((b,a),tuple(max(0,int(v*.93)) for v in p[:3])+(255,))
    return im
def reperti():
    r={}
    # colonna di marmo 16x48
    im,d=nuovo(16,48);d.rectangle([3,8,12,41],fill=H('ece8de'),outline=O)
    for x,c in((5,'cfc8be'),(8,'fffdf5'),(10,'b9b0aa')):d.line([(x,9),(x,40)],fill=H(c))
    d.rectangle([1,3,14,8],fill=H('f7f3e8'),outline=O);d.line([(2,7),(13,7)],fill=H('c3bab0'));d.rectangle([1,41,14,46],fill=H('d8d0c4'),outline=O);r['colonna']=im
    im,d=nuovo(16,32);d.rectangle([3,15,12,26],fill=H('ece8de'),outline=O);d.line([(8,16),(8,25)],fill=H('fffdf5'));d.line([(10,16),(10,25)],fill=H('b9b0aa'));d.polygon([(3,16),(5,12),(8,14),(11,11),(12,16)],fill=H('fffdf5'),outline=O);d.rectangle([1,26,14,30],fill=H('d8d0c4'),outline=O);r['colonna_rotta']=im
    # anfora 16x32
    im,d=nuovo(16,32);d.ellipse([2,11,13,26],fill=H('c2683c'),outline=O);d.rectangle([6,4,9,12],fill=H('c2683c'),outline=O);d.rectangle([4,2,11,4],fill=H('d98a58'),outline=O)
    d.arc([1,5,7,15],90,280,fill=O);d.arc([8,5,14,15],260,90,fill=O);d.line([(3,17),(12,17)],fill=H('3a2c2c'));d.line([(3,19),(12,19)],fill=H('e8c48a'));d.line([(5,13),(5,23)],fill=H('e09a6a'));d.rectangle([5,26,10,28],fill=H('8f4526'),outline=O);r['anfora']=im
    # busto di imperatore 16x32
    im,d=nuovo(16,32);d.rectangle([2,17,13,30],fill=H('cfc8be'),outline=O);d.rectangle([4,21,11,25],fill=H('d9ab35'),outline=O)
    d.polygon([(2,17),(3,12),(12,12),(13,17)],fill=H('f1ece0'),outline=O);d.ellipse([4,1,11,11],fill=H('f7f3e8'),outline=O);d.point([(6,6),(9,6)],fill=O);d.line([(4,3),(11,3)],fill=H('d9ab35'));d.line([(9,8),(10,9)],fill=H('b9b0aa'));d.line([(5,15),(10,13)],fill=H('b9b0aa'));r['busto']=im
    # sarcofago 48x32
    im,d=nuovo(48,32);d.rectangle([1,12,46,29],fill=H('d8d0c4'),outline=O);d.polygon([(0,12),(4,4),(43,4),(47,12)],fill=H('f1ece0'),outline=O);d.line([(5,7),(42,7)],fill=H('fffdf5'))
    for x in range(5,42,8):d.arc([x,16,x+6,26],180,360,fill=H('8d8480'));d.line([(x,21),(x,26)],fill=H('8d8480'));d.line([(x+6,21),(x+6,26)],fill=H('8d8480'));d.rectangle([x+2,20,x+4,26],fill=H('b9b0aa'))
    r['sarcofago']=im
    # teca con reperto 32x32
    def teca(f):
        im,d=nuovo(32,32);d.rectangle([1,3,30,24],fill=H('a9d4dc'),outline=O);d.rectangle([1,24,30,30],fill=H('9a6236'),outline=O);d.line([(2,26),(29,26)],fill=H('c48a50'));f(d)
        d.line([(4,20),(18,5)],fill=H('e6f6f6'));d.line([(7,20),(21,5)],fill=H('cdeaec'));d.rectangle([11,25,20,28],fill=H('f7f3e8'),outline=O);return im
    def elmo(d):d.pieslice([8,6,23,24],180,360,fill=H('d9ab35'),outline=O);d.rectangle([8,15,12,21],fill=H('b98a2c'),outline=O);d.arc([6,1,25,18],200,340,fill=H('a8281e'),width=3)
    def masch(d):d.ellipse([9,5,22,21],fill=H('e3cfa0'),outline=O);d.ellipse([11,10,14,13],fill=O);d.ellipse([17,10,20,13],fill=O);d.pieslice([12,13,19,20],0,180,fill=O)
    def monete(d):
        for x,y in((6,14),(12,16),(18,13),(23,16),(14,9),(20,8)):d.ellipse([x,y,x+5,y+4],fill=H('d9ab35'),outline=O)
    r['elmo'],r['maschera'],r['monete']=teca(elmo),teca(masch),teca(monete)
    # teca delle due pietre VUOTE (le hanno prese): due cuscini
    def vuote(d):
        for x,c in((5,'2f5f9e'),(18,'a8281e')):d.ellipse([x,13,x+9,20],fill=H(c),outline=O);d.ellipse([x+3,14,x+6,17],fill=H('3a2c2c'))
    r['pietre']=teca(vuote)
    for nome in('mosaico','mosaico2','mosaico3'):
     r[nome]=mosaico(nome)
    # leggio col registro 16x32
    im,d=nuovo(16,32);d.rectangle([6,16,9,28],fill=H('9a6236'),outline=O);d.rectangle([3,27,12,30],fill=H('6e4226'),outline=O);d.polygon([(1,9),(14,9),(12,17),(3,17)],fill=H('c48a50'),outline=O);d.polygon([(3,7),(7,9),(7,15),(3,14)],fill=H('fffdf5'),outline=O);d.polygon([(12,7),(8,9),(8,15),(12,14)],fill=H('f1ece0'),outline=O);r['leggio']=im
    # finestra alta / quadro grande 32x32: veduta del lago
    im,d=nuovo(32,26);d.rectangle([0,0,31,25],fill=H('d9ab35'),outline=O);d.rectangle([3,3,28,22],fill=H('a9d4dc'),outline=O);d.polygon([(4,15),(12,8),(18,13),(23,9),(27,15)],fill=H('5f8a55'));d.rectangle([4,15,27,21],fill=H('4f7fa8'));d.line([(8,18),(14,18)],fill=H('a9d4dc'));d.line([(18,19),(24,19)],fill=H('a9d4dc'));r['quadro']=im
    # cordone 16x16
    im,d=nuovo(16,16);d.rectangle([6,2,9,14],fill=H('d9ab35'),outline=O);d.ellipse([5,0,10,4],fill=H('f0cf6a'),outline=O);d.line([(0,6),(5,8)],fill=H('a8281e'),width=2);d.line([(10,8),(15,6)],fill=H('a8281e'),width=2);r['cordone']=im
    im,d=nuovo(16,16);d.arc([-6,-6,22,9],20,160,fill=H('a8281e'),width=2);r['corda']=im
    return r
R=reperti();R['murales']=murales();R['nave']=nave_nemi()
def bruciata():
    im=nave_nemi();px=im.load();rnd=random.Random(3)
    for x in range(im.width):
        alto=38+int(6*math.sin(x/9)+5*math.sin(x/3.7))+rnd.choice((0,0,2,4))
        for y in range(im.height):
            r,g,b,a=px[x,y]
            if y<alto:px[x,y]=(0,0,0,0)
            elif a==255:
                k=.33 if y<alto+6 else .5;v=(r+g+b)/3;px[x,y]=(int(v*k+20),int(v*k+14),int(v*k+14),255)
    return im
R['nave_bruciata']=bruciata()
def restaurata():      # la nave della scena: la seconda nave, rimontata col legno nuovo e i pezzi salvati dal fuoco (138x74)
    im,d=nuovo(138,74);L,M,S,X=H('d9a468'),H('b57b45'),H('83522f'),H('efc78a');rnd=random.Random(11)
    d.ellipse([10,62,128,73],fill=(40,30,40,70))
    d.polygon([(4,38),(134,38),(130,50),(121,60),(108,66),(30,66),(16,60),(8,50)],fill=M,outline=O)
    for i,(y,c) in enumerate(((41,X),(43,L),(47,S),(51,L),(55,S),(59,L),(62,S))):d.line([(7+max(0,i-1)*3,y),(131-max(0,i-1)*3,y)],fill=c)
    for x,y,w in((20,44,13),(37,52,17),(58,44,9),(66,56,15),(84,48,12),(104,44,15),(97,60,9),(24,57,8)):   # assi originali, annerite
        d.rectangle([x,y,x+w,y+2],fill=H('40302c'));d.line([(x,y),(x+w,y)],fill=H('6a524a'))
        for k in(x,x+w):d.point((k,y+1),fill=H('d9ab35'))
    d.polygon([(4,38),(0,42),(0,46),(10,51)],fill=H('c9a02e'),outline=O)
    d.line([(133,39),(136,30),(134,23),(129,20),(126,23)],fill=O,width=4);d.line([(133,38),(135,30),(133,24),(129,22)],fill=X,width=2)
    for x in range(22,122,14):
        d.ellipse([x,45,x+6,51],fill=H('d9ab35'),outline=O);d.point([(x+2,48),(x+4,48)],fill=O)
        d.line([(x+3,55),(x-4,70)],fill=S,width=2);d.ellipse([x-7,67,x-2,72],fill=L,outline=O)
    d.rectangle([11,35,127,38],fill=X,outline=O)
    # tempietto: meta' finito, meta' ancora senza tetto
    d.rectangle([24,20,58,34],fill=H('7d6f78'),outline=O)
    for a in range(25,58,7):d.rectangle([a,20,a+4,34],fill=H('f1ece0'),outline=O);d.line([(a+3,21),(a+3,33)],fill=H('bdb5b0'))
    d.rectangle([21,16,61,20],fill=H('e3dccb'),outline=O);d.polygon([(20,16),(41,5),(62,16)],fill=H('b5533a'),outline=O);d.polygon([(28,15),(41,8),(54,15)],fill=H('d9785a'))
    # vela nuova
    d.line([(78,34),(78,1)],fill=O,width=3);d.line([(78,33),(78,2)],fill=L)
    d.polygon([(66,4),(91,4),(89,22),(68,22)],fill=H('f1ece0'),outline=O)
    for x in(71,78,85):d.line([(x,5),(x,21)],fill=H('b5533a'),width=2)
    d.line([(64,4),(93,4)],fill=O,width=2)
    # impalcatura del restauro a poppa
    for x in(98,110,122):d.rectangle([x,10,x+1,37],fill=H('c8a060'),outline=None);d.line([(x+2,10),(x+2,37)],fill=O)
    for y in(13,24):d.rectangle([95,y,125,y+2],fill=H('e2c48c'),outline=O)
    d.line([(99,24),(109,14)],fill=S);d.line([(111,35),(121,26)],fill=S);d.rectangle([101,20,106,23],fill=H('b5533a'),outline=O);d.rectangle([113,31,118,34],fill=H('9a6236'),outline=O)
    return im
R['nave_restaurata']=restaurata()
def prete(anziano):
    """due preti: tonaca nera e colletto bianco su un passante esistente (foglio 128x192)"""
    im=Image.open(f"{RADICE}/sprites/npc e trainer/Civili/Uomini/{'NPC 18' if anziano else 'NPC 17'}.png").convert('RGBA').resize((64,96),0);px=im.load()
    fascia=H('7a2f6b') if anziano else H('3a3a48')
    pelle={H(c) for c in('f0c098','d89870','f8d8b8','784040')}
    for r in range(4):
        for c in range(4):
            X,Y=c*16,r*24
            for y in range(24):
                for x in range(16):
                    p=px[X+x,Y+y]
                    if p[3]<128 or p in pelle:continue
                    if y>=12+(c%2):
                        l=sum(p[:3])/3;px[X+x,Y+y]=H('17171f' if l<60 else '2a2a35' if l<135 else '3d3d4c')
            dy=c%2
            for x in range(3,13):                                       # fascia in vita
                if px[X+x,Y+17+dy] in(H('2a2a35'),H('3d3d4c')):px[X+x,Y+17+dy]=fascia
            if r==0:
                for x in(7,8):px[X+x,Y+14+dy]=H('ffffff')               # colletto
            elif r in(1,2):
                x=6 if r==1 else 9;px[X+x,Y+14+dy]=H('ffffff')
            if anziano:                                                  # zucchetto
                t=next(y for y in range(24) if any(px[X+x,Y+y][3] for x in range(16)))
                for y,c1 in((t,'5a2150'),(t+1,'8d3d80')):
                    q=[x for x in range(16) if px[X+x,Y+y][3]]
                    for x in(range(min(q),max(q)+1) if y==t else range(min(q)+1,max(q))):px[X+x,Y+y]=H(c1)
    return im

R={k:v.resize((v.width*2,v.height*2),0) for k,v in R.items()}
if __name__=='__main__':
    o=Image.new('RGB',(1060,560),(150,170,150));x=y=10;h=0
    for k,v in sorted(R.items(),key=lambda q:-q[1].height):
        if x+v.width>1050:x=10;y+=h+10;h=0
        o.paste(v,(x,y),v);x+=v.width+12;h=max(h,v.height)
    o.save('arte.png')
