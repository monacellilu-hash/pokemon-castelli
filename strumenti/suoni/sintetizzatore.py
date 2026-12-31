"""Suona le partiture degli effetti sonori (pret/pokefirered) e ne fa delle onde sonore."""
import sys,re,struct,wave,os
import numpy as np
P=os.environ.get('POKEFIRERED','/home/user/pret/pokefirered')+'/sound/';R=32000
def riff(f):
    b=open(f,'rb').read();c={};i=12
    while i+8<=len(b):
        n=b[i:i+4];l=struct.unpack('<I',b[i+4:i+8])[0];c[n]=b[i+8:i+8+l];i+=8+l+(l&1)
    return c
camp={}
def campione(n):
    if n in camp:return camp[n]
    f=P+'direct_sound_samples/'+n+'.wav';c=riff(f);sr=struct.unpack('<I',c[b'fmt '][4:8])[0]
    a=(np.frombuffer(c[b'data'],np.uint8).astype(float)-128)/128;unity=60;lp=None
    if b'smpl' in c:
        s=c[b'smpl'];unity=struct.unpack('<I',s[12:16])[0]
        if struct.unpack('<I',s[28:32])[0]:lp=struct.unpack('<I',s[44:48])[0]
    rate=sr*2**((60-unity)/12)
    if b'agbp' in c: rate=struct.unpack('<I',c[b'agbp'][:4])[0]/1024
    camp[n]=(a,rate,lp);return camp[n]
VG={};cur=None
for r in open(P+'voice_groups.inc'):
    m=re.match(r'(\w+)::',r)
    if m:cur=VG.setdefault(m[1],[]);continue
    r=r.strip()
    if r.startswith('voice_'):
        t,_,a=r.partition(' ');cur.append((t,[x.strip() for x in a.split(',')]))
KS={}
for r in open(P+'keysplit_tables.inc'):
    m=re.match(r'\.set (\w+), \. - (\d+)',r)
    if m:cur=KS[m[1]]=(int(m[2]),[]);continue
    m=re.match(r'\s*\.byte (\d+)',r)
    if m:cur[1].append(int(m[1]))
CFG={}
for r in open(P+'songs/midi/midi.cfg'):
    m=re.match(r'(\w+)\.mid:(.*)',r)
    if m:
        g=re.search(r'-G_?(\w+)',m[2]);v=re.search(r'-V(\d+)',m[2]);CFG[m[1]]=('voicegroup'+g[1].zfill(3) if g else 'voicegroup000',int(v[1]) if v else 127)
def midi(f):
    b=open(f,'rb').read();div=struct.unpack('>H',b[12:14])[0];i=14;ev=[];tr=0
    while i<len(b):
        l=struct.unpack('>I',b[i+4:i+8])[0];j=i+8;e=j+l;t=0;st=0
        def vl():
            nonlocal j
            v=0
            while 1:
                x=b[j];j+=1;v=v<<7|x&127
                if x<128:return v
        while j<e:
            t+=vl()
            if b[j]&128:st=b[j];j+=1
            if st==255:
                k=b[j];j+=1;n=vl();d=b[j:j+n];j+=n
                if k==0x51:ev.append((t,-1,tr,'tempo',int.from_bytes(d,'big')))
                elif k==0x2f:break
            elif st in(0xf0,0xf7):j+=vl()
            else:
                h=st>>4;d=(b[j],) if h in(12,13) else (b[j],b[j+1]);j+=len(d)
                ev.append((t,1 if h==9 and d[1] else 0,tr,h,d))
        i=e;tr+=1
    ev.sort(key=lambda x:x[:3]);T=0;ut=500000;pt=0;o=[]
    for t,_,tr,k,d in ev:
        T+=(t-pt)/div*ut/1e6;pt=t
        if k=='tempo':ut=d
        else:o.append((T,tr,k,d))
    return o,T
NOISE=[(h<<4)|l for h in(13,12,11,10,9,8,7,6,5,4,3,2,1,0) for l in(7,6,5,4)]+[3,2,1,0]
def lfsr(corto):
    n=127 if corto else 32767;s=0x7f if corto else 0x7fff;o=np.empty(n)
    for i in range(n):
        o[i]=1 if s&1 else -1;c=s&1;s>>=1
        if c:s^=0x60 if corto else 0x6000
    return o
LF=[lfsr(0),lfsr(1)]
def inv_ds(a,d,s,r,dur,mx):
    v=[];e=0;st=0
    for f in range(int(mx*60)):
        if f>=dur*60:
            e=e*r/256
            if e<1:break
        elif st==0:
            e+=a
            if e>=255:e=255;st=1
        elif st==1:
            e=e*d/256
            if e<=s:e=s;st=2
        if st==2 and e<1:v.append(0);break
        v.append(e/255)
    return v
def inv_cgb(a,d,s,r,dur,mx):
    v=[];e=0.0;st=0
    for f in range(int(mx*60)):
        if f>=dur*60:
            e=e-1/max(r,.01) if r else 0
            if e<=0:break
        elif st==0:
            e=15 if a==0 else e+1/a
            if e>=15:e=15;st=1
        elif st==1:
            e=e-1/d if d else s
            if e<=s:e=s;st=2
        if st==2 and e<=0:v.append(0);break
        v.append(e/15)
    return v
def nota(v,key,vel,dur,pb):   # pb(t)->semitoni
    t,a=v
    if t=='voice_keysplit_all':return nota(VG[a[0]][key],int(VG[a[0]][key][1][0]) if VG[a[0]][key][1][0].isdigit() else key,vel,dur,pb)
    if t=='voice_keysplit':
        i0,tab=KS[a[1]];q=tab[min(max(key-i0,0),len(tab)-1)];return nota(VG[a[0]][q],key,vel,dur,pb)
    n=[int(x) if re.fullmatch(r'-?\d+',x) else x for x in a]
    if 'directsound' in t:
        w,rate,lp=campione(n[2].replace('DirectSoundWaveData_',''));env=inv_ds(*n[3:7],dur,8);amp=1
        if 'reverse' in t:w=w[::-1]
    elif t.startswith('voice_square_1'):env=inv_cgb(*n[4:8],dur,6);amp=.32
    else:env=inv_cgb(*n[3:7],dur,6);amp=.32
    N=int(len(env)*R/60)
    if N<2:return None
    ts=np.arange(N)/R;e=np.interp(ts*60,np.arange(len(env)),env);st=pb(ts)
    if 'directsound' in t:
        f=np.full(N,13379.) if 'no_resample' in t else rate*2**((key-60+st)/12)
        ph=np.cumsum(f)/R-f[0]/R
        if lp is not None and lp<len(w)-1:ph=np.where(ph>=len(w)-1,lp+(ph-lp)%(len(w)-1-lp),ph)
        x=np.interp(ph,np.arange(len(w)),w,right=0)
    elif 'noise' in t:
        kk=np.clip(np.round(key+st).astype(int)-21,0,59);nr=np.array(NOISE)[kk];r_=nr&7;s_=nr>>4
        f=524288/np.where(r_==0,.5,r_)/2.0**(s_+1);L=LF[n[2]&1]
        c=np.cumsum(f)/R;C=np.concatenate(([0],np.cumsum(np.tile(L,1))));
        def I(p):q=np.floor(p/len(L));z=p-q*len(L);return q*C[-1]+np.interp(z,np.arange(len(C)),C)
        p0=c-f/R;x=(I(c)-I(p0))/(f/R)
    else:
        f=440*2**((key-69+st)/12);duty=n[3] if 'square_1' in t else n[2]
        if 'square_1' in t and n[2]:
            sw=n[2];tm=sw>>4&7;dn=sw&8;sh=sw&7
            if tm and sh:
                reg=2048-131072/f[0];k=np.ones(N);g0=reg;q=int(R*tm/128);F=np.empty(N);i=0;morto=False
                while i<N:
                    F[i:i+q]=0 if morto else 131072/max(1,2048-g0);i+=q
                    g0=g0-(int(g0)>>sh) if dn else g0+(int(g0)>>sh)
                    if g0>2047:morto=True;g0=2047
                f=F*f/f[0]
        if 'programmable' in t:
            w=np.frombuffer(open(P+'programmable_wave_samples/'+n[2][-2:].zfill(2)+'.pcm','rb').read(),np.uint8);w=np.stack((w>>4,w&15),1).ravel()/7.5-1
            x=w[((np.cumsum(f)/R/2)%1*32).astype(int)]
        else:
            d=[.125,.25,.5,.75][duty&3];ph=np.cumsum(f)/R;dt=np.maximum(f/R,1e-6)
            I=lambda p:np.floor(p)*d+np.minimum(p%1,d)
            x=(I(ph)-I(ph-dt))/dt*2-2*d
    return x*e*amp*vel/127
def canzone(n):
    vg,V=CFG[n];ev,T=midi(P+'songs/midi/'+n+'.mid');buf=np.zeros(int((T+6)*R));S={}
    for tr in {e[1] for e in ev}:
        E=[e for e in ev if e[1]==tr];prog=0;att=[];cc={7:[(0,100)],'b':[(0,0)],20:[(0,2)],1:[(0,0)],21:[(0,22)]};note=[]
        for t,_,h,d in E:
            if h==12:prog=d[0]
            elif h==11 and d[0] in cc:cc[d[0]].append((t,d[1]))
            elif h==14:cc['b'].append((t,(d[0]|d[1]<<7)/8192-1))
            elif h==9 and d[1]:att.append((t,d[0],d[1],prog))
            elif h==8 or h==9:
                for q in att:
                    if q[1]==d[0]:note.append((*q,t-q[0]));att.remove(q);break
        g=lambda k,t:np.array([z[1] for z in cc[k]])[np.searchsorted([z[0] for z in cc[k]],t+1e-6,side='right')-1]
        for t,k,vel,pr,du in note:
            def pb(ts):
                a=ts+t;return g('b',a)*g(20,a)+g(1,a)/127*2*np.sin(2*np.pi*ts*g(21,a)*60/256)*(g(1,a)>0)
            x=nota(VG[vg][pr],k,vel,max(du,1/60),pb)
            if x is None:continue
            x=x*g(7,t+np.arange(len(x))/R)/127;i=int(t*R);x=x[:len(buf)-i];buf[i:i+len(x)]+=x
    buf*=V/127;c=np.cumsum(np.concatenate((np.zeros(701),buf)));buf=buf-(c[701:]-c[:-701])/701;z=np.nonzero(np.abs(buf)>.02)[0];return buf[:(z[-1]+200) if len(z) else 100]
def verso(n):
    a,r,_=campione('cries/'+n);m=int(len(a)/r*R);return np.interp(np.arange(m)*r/R,np.arange(len(a)),a)*.8
def scrivi(f,x):
    with wave.open(f,'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
