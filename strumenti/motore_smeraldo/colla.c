#include "global.h"
#include "battle.h"
#include "battle_anim.h"
#include "battle_controllers.h"
#include "battle_gfx_sfx_util.h"
#include "bg.h"
#include "data.h"
#include "decompress.h"
#include "dma3.h"
#include "gpu_regs.h"
#include "graphics.h"
#include "main.h"
#include "malloc.h"
#include "m4a.h"
#include "palette.h"
#include "pokeball.h"
#include "pokemon.h"
#include "random.h"
#include "scanline_effect.h"
#include "sprite.h"
#include "task.h"
#include "trig.h"
#include "constants/battle_anim.h"
#include "constants/rgb.h"
#undef CpuSet
#include "../presi.h"

#define SW 240
#define SH 180

/* ---------- variabili che nel gioco stanno in battle_main.c ecc. ---------- */
u16 gBattle_BG0_X,gBattle_BG0_Y,gBattle_BG1_X,gBattle_BG1_Y,gBattle_BG2_X,gBattle_BG2_Y,gBattle_BG3_X,gBattle_BG3_Y,gBattle_WIN0H,gBattle_WIN0V,gBattle_WIN1H,gBattle_WIN1V;
u8 *gBattleAnimBgTileBuffer,*gBattleAnimBgTilemapBuffer;
u8 gBattleEnvironment,gBattleMonForms[4],gBattlerAttacker,gBattlerTarget,gBattlerPositions[4]={0,1,2,3},gBattlerSpriteIds[4],gBattlersCount,gDoingBattleAnim,gEffectBattler,gHealthboxSpriteIds[4];
u32 gBattleTypeFlags,gTransformedPersonalities[4];
u16 gBattlerPartyIndexes[4]={0,0,1,1},gLastUsedItem;
struct ContestResources *gContestResources;
struct Main gMain;
struct Pokemon gPlayerParty[PARTY_SIZE],gEnemyParty[PARTY_SIZE];
struct MusicPlayerInfo gMPlayInfo_BGM,gMPlayInfo_SE1,gMPlayInfo_SE2;
static struct BattleSpriteInfo sInfo[4];static struct BattleHealthboxInfo sBox[4];static struct BattleAnimationInfo sAni;static struct BattleBarInfo sBar[4];
static struct BattleSpriteData sDati={sInfo,sBox,&sAni,sBar};struct BattleSpriteData *gBattleSpritesDataPtr=&sDati;
static struct MonSpritesGfx sGfx;struct MonSpritesGfx *gMonSpritesGfxPtr=&sGfx;
const u8 gEnemyMonElevation[NUM_SPECIES];
struct MonCoords gMonFrontPicCoords[600],gMonBackPicCoords[600];
struct CompressedSpriteSheet gMonFrontPicTable[600],gMonBackPicTable[600];
const u16 gFogPalette[16];const u8 gWeatherFogHorizontalTiles[0x800];
const struct SpriteTemplate gBallSpriteTemplates[POKEBALL_COUNT];
u8 msFondoNostro=1,msVivo[4];
extern struct UCoords8 sBattlerCoords[2][4];

/* ---------- suoni e parti della lotta che qui non servono ---------- */
void ClearBehindSubstituteBit(u8 b){}
void DrawSpindaSpots(u16 s,u32 p,u8*d,bool8 f){}
void FreeBallGfx(u8 b){} void LoadBallGfx(u8 b){}
bool8 IsCryPlaying(void){return 0;} bool8 IsSEPlaying(void){return 0;}
bool8 IsSpeciesNotUnown(u16 s){return 1;}
void LoadContestBgAfterMoveAnim(void){}
/* I suoni non si suonano qui: si annotano, e js/motore-smeraldo.js li fa sentire.
   Coppie (cosa, lato -64..63): numero dell'effetto | 0x1000+specie*16+modo = verso | 0x2000 = silenzio */
static s16 sSuoni[65];
static void Annota(int cosa,int lato){if(sSuoni[0]<32){int n=sSuoni[0]++;sSuoni[1+n*2]=cosa;sSuoni[2+n*2]=lato;}}
s16*ms_suoni(void){return sSuoni;}
void PlayCry_ByMode(u16 a,s8 b,u8 c){Annota(0x1000+a*16+c,b);} void PlayCry_DuckNoRestore(u16 a,s8 b,u8 c){Annota(0x1000+a*16+c,b);}
void PlaySE(u16 s){Annota(s,0);} void PlaySE12WithPanning(u16 s,s8 p){Annota(s,p);} void PlaySE1WithPanning(u16 s,s8 p){Annota(s,p);} void PlaySE2WithPanning(u16 s,s8 p){Annota(s,p);} void SE12PanpotControl(s8 p){}
void SetBattlerShadowSpriteCallback(u8 b,u16 s){}
bool8 ShouldIgnoreDeoxysForm(u8 a,u8 b){return 1;}
void SpriteCB_SetInvisible(struct Sprite*s){s->invisible=TRUE;}
void SpriteCB_TrainerThrowObject(struct Sprite*s){}
void StopCryAndClearCrySongs(void){}
u8 UpdateMonIconFrame(struct Sprite*s){return 0;}
void UpdateOamPriorityInAllHealthboxes(u8 p){}
void m4aMPlayAllStop(void){} void m4aMPlayStop(struct MusicPlayerInfo*m){if(m==&gMPlayInfo_SE1)Annota(0x2000,0);} void m4aMPlayVolumeControl(struct MusicPlayerInfo*m,u16 a,u16 b){}
u32 GetMonData2(struct Pokemon*m,s32 f){
  int b=(m>=gEnemyParty&&m<gEnemyParty+PARTY_SIZE)?(m-gEnemyParty)*2+1:(m-gPlayerParty)*2;
  if(f==MON_DATA_HP||f==MON_DATA_MAX_HP) return b<4&&msVivo[b]?100:0;
  if(f==MON_DATA_SPECIES||f==MON_DATA_SPECIES_OR_EGG) return 1+(b&3);
  if(f==MON_DATA_LEVEL) return 50;
  return 0;
}

/* ---------- BIOS del GBA ---------- */
#undef memcpy
#undef memset
void*memcpy(void*d,const void*s,size_t n){u8*a=d;const u8*b=s;while(n--)*a++=*b++;return d;}
void*memset(void*d,int v,size_t n){u8*a=d;while(n--)*a++=v;return d;}
void CpuSet(const void*s,void*d,u32 c){u32 n=c&0x1FFFFF;int f=c&CPU_SET_SRC_FIXED;
  if(c&CPU_SET_32BIT){const u32*a=s;u32*b=d;while(n--){*b++=*a;if(!f)a++;}}else{const u16*a=s;u16*b=d;while(n--){*b++=*a;if(!f)a++;}}}
#undef CpuFastSet
void CpuFastSet(const void*s,void*d,u32 c){CpuSet(s,d,c|CPU_SET_32BIT);}
void ms_dma(int n,const void*s,void*d,u32 c){
  u32*r=(u32*)(REG_BASE+0xB0+n*12);r[0]=(u32)s;r[1]=(u32)d;r[2]=c;u32 h=c>>16;
  if(!(h&DMA_ENABLE)||(h&DMA_START_MASK)!=DMA_START_NOW)return;
  u32 k=c&0xFFFF;int sf=(h&0x180)==DMA_SRC_FIXED;
  if(h&DMA_32BIT){const u32*a=s;u32*b=d;while(k--){*b++=*a;if(!sf)a++;}}else{const u16*a=s;u16*b=d;while(k--){*b++=*a;if(!sf)a++;}}
  r[2]&=~((u32)DMA_ENABLE<<16);
}
/* i nostri "compressi" sono dati pieni con davanti la lunghezza */
void LZ77UnCompWram(const u32*s,void*d){memcpy(d,s+1,s[0]>>8);} void LZ77UnCompVram(const u32*s,void*d){memcpy(d,s+1,s[0]>>8);}
static int sen8(int a){return gSineTable[a&0xFF];} static int cos8(int a){return gSineTable[(a+64)&0xFF];}
void ObjAffineSet(struct ObjAffineSrcData*s,void*dst,s32 n,s32 o){u8*d=dst;while(n--){int a=s->rotation>>8,c=cos8(a),z=sen8(a);
  *(s16*)d=s->xScale*c>>8;*(s16*)(d+o)=-(s->xScale*z)>>8;*(s16*)(d+2*o)=s->yScale*z>>8;*(s16*)(d+3*o)=s->yScale*c>>8;d+=4*o;s++;}}
void BgAffineSet(struct BgAffineSrcData*s,struct BgAffineDstData*d,s32 n){}
u16 ArcTan2(s16 x,s16 y){ /* angolo 0-65535 */
  float ax=x<0?-x:x,ay=y<0?-y:y;if(!ax&&!ay)return 0;int inv=ay>ax;float t=inv?ax/ay:ay/ax;
  float r=t*(0.7853981634f+0.273f*(1-t));if(inv)r=1.5707963268f-r;if(x<0)r=3.1415926536f-r;int a=(int)(r*10430.37835f);if(y<0)a=-a;return a;}

/* ---------- Pokemon: tessere "firmate" al posto dei disegni ----------
   Ogni tessera 8x8 contiene una firma (quale Pokemon, quale pezzo). Il codice
   originale le copia dove vuole; chi disegna, quando ne incontra una, prende
   i pixel veri dall'immagine ad alta risoluzione del gioco. */
#define FIRMA 0x5CA70000
#define PIC 192
static u32 sPic[5][PIC*PIC];static float sGrande[5];static u32 sFirme[5][513];
static u8 sTessere[4][0x2000];
static const u16 sSonde[16]={0,RGB_RED,RGB_GREEN,RGB_BLUE,RGB_BLACK,RGB_WHITE};
static const u32 sSondeLz[9]={0x10|32<<8,0|(RGB_RED<<16),RGB_GREEN|(RGB_BLUE<<16),RGB_BLACK|(RGB_WHITE<<16)};
const u32*GetMonSpritePalFromSpeciesAndPersonality(u16 s,u32 a,u32 b){return sSondeLz;}
static void Firma(void*d,int p){u32*w=d;for(int i=0;i<512;i++)w[i]=i&7?0x11111111:(FIRMA|p<<8|i>>3);}
void DrawMainBattleBackground(void){msFondoNostro=1;for(int i=2;i<5;i++)LoadPalette(sSonde,BG_PLTT_ID(i),32);}
void LoadBattleMonGfxAndAnimate(u8 b,bool8 mon,u8 id){
  if(mon){for(int i=0;i<4;i++)Firma(sTessere[b]+0x800*i,b);LoadPalette(sSonde,OBJ_PLTT_ID(b),32);}
  else{const u32*g=(b&1)?gSubstituteDollFrontGfx:gSubstituteDollBackGfx;for(int i=0;i<4;i++)LZ77UnCompWram(g,sTessere[b]+0x800*i);LoadCompressedPalette(gSubstituteDollPal,OBJ_PLTT_ID(b),32);}
  StartSpriteAnim(&gSprites[id],0);
}
void HandleSpeciesGfxDataChange(u8 a,u8 d,bool8 castform){ /* Trasformazione */
  if(castform)return;for(int i=0;i<4;i++)Firma(sTessere[a]+0x800*i,4);
  ms_dma(3,sTessere[a],(void*)(OBJ_VRAM0+gSprites[gBattlerSpriteIds[a]].oam.tileNum*32),(DMA_ENABLE|DMA_32BIT)<<16|0x200);
  int p=OBJ_PLTT_ID(a);LoadPalette(sSonde,p,32);
}

static u8 sHeap[0x20000] __attribute__((aligned(8)));
static u32 sSchermo[SW*4*SH*4],sFondo[SW*4*SH*4];
void*ms_buf(int n){return n<5?(void*)sPic[n]:n==5?(void*)sSchermo:(void*)sFondo;}

static void VBlank(void){
  CopyBufferedValuesToGpuRegs();ProcessDma3Requests();
  SetGpuReg(REG_OFFSET_BG0HOFS,gBattle_BG0_X);SetGpuReg(REG_OFFSET_BG0VOFS,gBattle_BG0_Y);SetGpuReg(REG_OFFSET_BG1HOFS,gBattle_BG1_X);SetGpuReg(REG_OFFSET_BG1VOFS,gBattle_BG1_Y);
  SetGpuReg(REG_OFFSET_BG2HOFS,gBattle_BG2_X);SetGpuReg(REG_OFFSET_BG2VOFS,gBattle_BG2_Y);SetGpuReg(REG_OFFSET_BG3HOFS,gBattle_BG3_X);SetGpuReg(REG_OFFSET_BG3VOFS,gBattle_BG3_Y);
  SetGpuReg(REG_OFFSET_WIN0H,gBattle_WIN0H);SetGpuReg(REG_OFFSET_WIN0V,gBattle_WIN0V);SetGpuReg(REG_OFFSET_WIN1H,gBattle_WIN1H);SetGpuReg(REG_OFFSET_WIN1V,gBattle_WIN1V);
  CopyBufferedValuesToGpuRegs();
  LoadOam();ProcessSpriteCopyRequests();TransferPlttBuffer();ScanlineEffect_InitHBlankDmaTransfer();
}
/* Prepara il campo. Per ogni posto (0=mio, 1=nemico, 2=mio destra, 3=nemico destra):
   x,y = centro, g = lato dell'immagine, w,h = ingombro vero; x<0 = posto vuoto. */
void ms_posto(int b,int x,int y,int g,int w,int h){
  if(b<4){msVivo[b]=x>=0;gBattlerPositions[b]=x>=0?b:0xFF;for(int i=0;i<2;i++){sBattlerCoords[i][b].x=x;sBattlerCoords[i][b].y=y;}}
  sGrande[b]=g/64.f;if(w>64)w=64;if(h>64)h=64;if(w<8)w=8;if(h<8)h=8;
  gMonFrontPicCoords[1+b].size=gMonBackPicCoords[1+b].size=MON_COORDS_SIZE(w,h);
}
void ms_init(int doppia,u32 seme){
  memset((void*)0x10000,0,0x28000);
  InitHeap(sHeap,sizeof sHeap);SeedRng(seme);gRngValue=seme;
  gBattleTypeFlags=doppia?BATTLE_TYPE_DOUBLE:0;gBattlersCount=doppia?4:2;gMain.inBattle=TRUE;
  gBattle_BG0_X=gBattle_BG0_Y=gBattle_BG1_X=gBattle_BG1_Y=gBattle_BG2_X=gBattle_BG2_Y=gBattle_BG3_X=gBattle_BG3_Y=0;
  memset(sInfo,0,sizeof sInfo);memset(sBox,0,sizeof sBox);memset(&sAni,0,sizeof sAni);memset(&sGfx,0,sizeof sGfx);
  gBattleAnimBgTileBuffer=AllocZeroed(0x2000);gBattleAnimBgTilemapBuffer=AllocZeroed(0x1000);
  ClearDma3Requests();InitGpuRegManager();ResetTasks();ResetSpriteData();FreeAllSpritePalettes();gReservedSpritePaletteCount=4;ResetPaletteFade();ScanlineEffect_Clear();
  FillPalette(RGB_BLACK,0,PLTT_SIZE);
  ResetBgsAndClearDma3BusyFlags(0);InitBgsFromTemplates(0,gBattleBgTemplates,4);SetBgTilemapBuffer(1,gBattleAnimBgTilemapBuffer);SetBgTilemapBuffer(2,gBattleAnimBgTilemapBuffer);
  SetGpuReg(REG_OFFSET_DISPCNT,DISPCNT_OBJWIN_ON|DISPCNT_WIN0_ON|DISPCNT_OBJ_ON|DISPCNT_OBJ_1D_MAP);
  SetGpuReg(REG_OFFSET_WININ,0x3F3F);SetGpuReg(REG_OFFSET_WINOUT,0x3F3F);
  /* stato dei fondali a lotta iniziata (fine di BattleIntroSlide) */
  SetBgAttribute(1,BG_ATTR_CHARBASEINDEX,0);SetBgAttribute(2,BG_ATTR_CHARBASEINDEX,0);
  ShowBg(1);ShowBg(2);ShowBg(3);
  SetGpuReg(REG_OFFSET_BG1CNT,BGCNT_PRIORITY(0)|BGCNT_CHARBASE(0)|BGCNT_16COLOR|BGCNT_SCREENBASE(28)|BGCNT_TXT256x512);
  SetGpuReg(REG_OFFSET_BG2CNT,BGCNT_PRIORITY(0)|BGCNT_CHARBASE(0)|BGCNT_16COLOR|BGCNT_SCREENBASE(30)|BGCNT_TXT512x256);
  gAnimVisualTaskCount=gAnimSoundTaskCount=0;gAnimScriptActive=FALSE;gSpriteCoordOffsetX=gSpriteCoordOffsetY=0;
  DrawMainBattleBackground();
  for(int b=0;b<5;b++){sFirme[b][0]=0x10|2048<<8;Firma(sFirme[b]+1,b);}
  for(int b=0;b<4;b++){
    gMonFrontPicTable[1+b].data=gMonBackPicTable[1+b].data=sFirme[b];gMonFrontPicTable[1+b].size=gMonBackPicTable[1+b].size=2048;
    gBattlerSpriteIds[b]=MAX_SPRITES-1;
    sGfx.sprites.ptr[b]=sTessere[b];for(int i=0;i<4;i++){Firma(sTessere[b]+0x800*i,b);sGfx.frameImages[b][i].data=sTessere[b]+0x800*i;sGfx.frameImages[b][i].size=0x800;}
    if(!msVivo[b])continue;
    struct SpriteTemplate t={.tileTag=TAG_NONE,.paletteTag=TAG_NONE,.oam=(b&1)?&gOamData_BattleSpriteOpponentSide:&gOamData_BattleSpritePlayerSide,.anims=gAnims_MonPic,.images=sGfx.frameImages[b],.affineAnims=(b&1)?gAffineAnims_BattleSpriteOpponentSide:gAffineAnims_BattleSpritePlayerSide,.callback=SpriteCallbackDummy};
    LoadPalette(sSonde,OBJ_PLTT_ID(b),32);
    int id=CreateSprite(&t,sBattlerCoords[doppia][b].x,sBattlerCoords[doppia][b].y,GetBattlerSpriteSubpriority(b));
    gBattlerSpriteIds[b]=id;gSprites[id].data[0]=b;gSprites[id].data[2]=1+b;gSprites[id].oam.paletteNum=b;sBox[b].shadowSpriteId=MAX_SPRITES;
    gHealthboxSpriteIds[b]=MAX_SPRITES;
  }
  AnimateSprites();BuildOamBuffer();VBlank();VBlank();
}
/* gia' in cielo o sottoterra: c'e' ma non si vede */
void ms_invisibile(int b){sInfo[b].invisible=1;gSprites[gBattlerSpriteIds[b]].invisible=TRUE;}
extern const u8*const gBattleAnims_Moves[];extern const u8*const gBattleAnims_StatusConditions[];extern const u8*const gBattleAnims_General[];extern const u8*const gBattleAnims_Special[];
/* tab: 0 mosse, 1 stati, 2 generali */
void ms_avvia(int tab,int n,int a,int d,int turno,int danno,int potenza,int amicizia,int meteo,int arg){
  static struct DisableStruct ds;memset(&ds,0,sizeof ds);gAnimDisableStructPtr=&ds;ds.rolloutTimerStartValue=5;ds.rolloutTimer=5-turno;
  gBattleAnimAttacker=gBattlerAttacker=a;gBattleAnimTarget=gBattlerTarget=gEffectBattler=d;gAnimMoveTurn=turno;gAnimMoveDmg=danno;gAnimMovePower=potenza;gAnimFriendship=amicizia;gWeatherMoveAnim=meteo;sAni.animArg=arg;
  LaunchBattleAnimation(tab==1?gBattleAnims_StatusConditions:tab==2?gBattleAnims_General:gBattleAnims_Moves,n,tab==0);
}
int ms_passo(void){
  sSuoni[0]=0;
  if(gAnimScriptActive)gAnimScriptCallback();
  AnimateSprites();BuildOamBuffer();UpdatePaletteFade();RunTasks();VBlank();
  return gAnimScriptActive;
}
/* chi e' rimasto invisibile a fine mossa (Volo, Fossa...): un bit per posto */
int ms_nascosti(void){int r=0;for(int b=0;b<4;b++)if(msVivo[b]&&gSprites[gBattlerSpriteIds[b]].invisible)r|=1<<b;return r;}

/* ====================== SCHERMO ====================== */
typedef struct{int r,g,b,t;}Col;             /* t = quanto si vede il nostro sfondo (16 = tutto) */
typedef struct{int m[3][3],k[3];int id;}Mat;
#define R16(o) (*(vu16*)(REG_BASE+(o)))
static inline Col C5(u16 c){Col o;int r=c&31,g=c>>5&31,b=c>>10&31;o.r=r<<3|r>>2;o.g=g<<3|g>>2;o.b=b<<3|b>>2;o.t=0;return o;}
static void Matrice(const u16*p,Mat*m){Col k=C5(p[4]);m->k[0]=k.r;m->k[1]=k.g;m->k[2]=k.b;m->id=1;for(int j=0;j<3;j++){Col c=C5(p[1+j]);m->m[0][j]=c.r-k.r;m->m[1][j]=c.g-k.g;m->m[2][j]=c.b-k.b;}
  for(int i=0;i<3;i++){if(m->k[i])m->id=0;for(int j=0;j<3;j++)if(m->m[i][j]!=(i==j?255:0))m->id=0;}}
static inline int Q(int v){return v<0?0:v>255?255:v;}
static inline Col Colora(const Mat*m,u32 p){int r=p&255,g=p>>8&255,b=p>>16&255;Col o;o.t=0;if(m->id){o.r=r;o.g=g;o.b=b;return o;}
  o.r=Q(m->k[0]+(m->m[0][0]*r+m->m[0][1]*g+m->m[0][2]*b)/255);o.g=Q(m->k[1]+(m->m[1][0]*r+m->m[1][1]*g+m->m[1][2]*b)/255);o.b=Q(m->k[2]+(m->m[2][0]*r+m->m[2][1]*g+m->m[2][2]*b)/255);return o;}
static const u8 sDim[3][4][2]={{{8,8},{16,16},{32,32},{64,64}},{{16,8},{32,8},{32,16},{64,32}},{{8,16},{8,32},{16,32},{32,64}}};
typedef struct{int x,y,w,h,bw,bh,aff,pa,pb,pc,pd,hf,vf,prio,modo,mos,pal,tile,mon;float f;}Ob;
static Ob sOb[128];static int sNob;static Mat sMatO[16],sMatB[16];
static inline u32 Pixel(const u8*t,int x,int y,int p,float f,int u,int v,int*ok,const Mat*mt,const u16*pal,float fu,float fv,Col*o){return 0;}
/* un punto di uno sprite: dx,dy = distanza dal centro in pixel GBA */
static inline int Punto(const Ob*o,float dx,float dy,Col*out){
  float u,v;if(o->aff){u=(o->pa*dx+o->pb*dy)/256.f;v=(o->pc*dx+o->pd*dy)/256.f;}else{u=o->hf?-dx:dx;v=o->vf?-dy:dy;}
  u=u/o->f+o->w*.5f;v=v/o->f+o->h*.5f;if(u<0||v<0||u>=o->w||v>=o->h)return 0;
  int iu=u,iv=v;const u8*t=(const u8*)OBJ_VRAM0+((o->tile+(iv>>3)*(o->w>>3)+(iu>>3))&1023)*32;u32 z=*(const u32*)t;
  if((z&0xFFFF0000)==FIRMA){int pz=z&255,q=z>>8&255;float su=(pz&7)*8+(iu&7)+(u-iu),sv=(pz>>3)*8+(iv&7)+(v-iv);u32 c=sPic[q][(int)(sv*(PIC/64))*PIC+(int)(su*(PIC/64))];if(!(c>>31))return 0;*out=Colora(&sMatO[o->pal],c);return 1;}
  int i=t[(iv&7)*4+((iu&7)>>1)]>>((iu&1)*4)&15;if(!i)return 0;*out=C5(((u16*)OBJ_PLTT)[o->pal*16+i]);return 1;
}
typedef struct{int on,prio,mon,nostro,hx,hy,mos,scr,chr,size;float f;}Bg;static Bg sB[4];static int sOrd[4],sNord;
static inline int Tess(const Bg*b,int bx,int by,int*fx,int*fy,int*pal,const u8**t){ /* entrata di mappa */
  int W=b->size&1?512:256,H=b->size&2?512:256;bx&=W-1;by&=H-1;int blk=(bx>>8)+((by>>8)*(b->size==3?2:1));
  u16 e=*(u16*)(VRAM+((b->scr+blk)*0x800+((by&255)>>3)*64+((bx&255)>>3)*2));*t=(const u8*)VRAM+b->chr*0x4000+(e&1023)*32;int x=bx&7,y=by&7;if(e&0x400)x=7-x;if(e&0x800)y=7-y;*fx=x;*fy=y;*pal=e>>12;
  return (u32)*t<VRAM+0x10000;}
static inline int PuntoBg(const Bg*b,int bx,int by,Col*o){int x,y,p;const u8*t;if(!Tess(b,bx,by,&x,&y,&p,&t))return 0;int i=t[y*4+(x>>1)]>>((x&1)*4)&15;if(!i)return 0;*o=C5(((u16*)PLTT)[p*16+i]);return 1;}
static inline int PuntoMonBg(const Bg*b,float bx,float by,Col*o){
  int H=b->size&2?512:256;while(bx>=288)bx-=512;while(bx<-224)bx+=512;while(by>=H/2+32)by-=H;while(by<32-H/2)by+=H;
  float u=(bx-32)/b->f+32,v=(by-32)/b->f+32;if(u<0||v<0||u>=64||v>=64)return 0;int x,y,p;const u8*t;if(!Tess(b,(int)u,(int)v,&x,&y,&p,&t))return 0;u32 z=*(const u32*)t;
  if((z&0xFFFF0000)!=FIRMA)return PuntoBg(b,(int)u,(int)v,o);int pz=z&255,q=z>>8&255;float su=(pz&7)*8+x+(u-(int)u),sv=(pz>>3)*8+y+(v-(int)v);u32 c=sPic[q][(int)(sv*(PIC/64))*PIC+(int)(su*(PIC/64))];if(!(c>>31))return 0;*o=Colora(&sMatB[p],c);return 1;}
static inline int In(int v,int r,int max){int a=r>>8&255,b=r&255;if(a>b)b=max;return v>=a&&v<b;}

/* mette insieme gli strati di un punto come fa il GBA */
static inline Col Componi(const Col*bg,int bgm,const Col*ob,int obp,int semi,int win,int bcnt,int eva,int evb,int evy){
  Col a,b;int na=5,nb=5;a.r=a.g=a.b=a.t=0;Col bd=C5(*(u16*)PLTT);a=b=bd;int n=0,obf=obp>=0&&(win&16);
  for(int i=0;i<sNord&&n<2;i++){int k=sOrd[i];
    if(obf&&obp<=sB[k].prio){obf=0;if(!n){a=*ob;na=4;}else{b=*ob;nb=4;}if(++n==2)break;}
    if((bgm>>k&1)&&(win>>k&1)){if(!n){a=bg[k];na=k;}else{b=bg[k];nb=k;}n++;}}
  if(n<2&&obf){if(!n){a=*ob;na=4;}else{b=*ob;nb=4;}n++;}
  int m=bcnt>>6&3;if(!(win&32)&&!(na==4&&semi))return a;
  if(na==4&&semi&&(bcnt>>(8+nb)&1))m=1;else if(!(bcnt>>na&1))return a;
  if(m==1){if(!(bcnt>>(8+nb)&1))return a;a.r=(a.r*eva+b.r*evb)>>4;a.g=(a.g*eva+b.g*evb)>>4;a.b=(a.b*eva+b.b*evb)>>4;a.t=(a.t*eva+b.t*evb)>>4;}
  else if(m==2){a.r+=(255-a.r)*evy>>4;a.g+=(255-a.g)*evy>>4;a.b+=(255-a.b)*evy>>4;if(a.t){a.r=a.g=a.b=255*evy>>4;a.t=a.t*(16-evy)>>4;}}
  else if(m==3){int k=16-evy;a.r=a.r*k>>4;a.g=a.g*k>>4;a.b=a.b*k>>4;a.t=a.t*k>>4;}
  return a;}

void ms_disegna(int N){
  const u16*oam=(const u16*)OAM;for(int i=0;i<16;i++){Matrice((u16*)OBJ_PLTT+i*16,&sMatO[i]);Matrice((u16*)PLTT+i*16,&sMatB[i]);}
  sNob=0;
  for(int i=0;i<128;i++){u16 a=oam[i*4],b=oam[i*4+1],c=oam[i*4+2];int aff=a>>8&1;if(!aff&&(a>>9&1))continue;int sh=a>>14;if(sh==3)continue;
    Ob*o=&sOb[sNob];o->w=sDim[sh][b>>14][0];o->h=sDim[sh][b>>14][1];o->aff=aff;int dbl=aff&&(a>>9&1);o->bw=o->w<<dbl;o->bh=o->h<<dbl;
    o->x=b&511;if(o->x>=256)o->x-=512;o->y=a&255;if(o->y>=SH)o->y-=256;o->modo=a>>10&3;o->mos=a>>12&1;o->hf=!aff&&(b>>12&1);o->vf=!aff&&(b>>13&1);
    if(aff){int g=b>>9&31;o->pa=(s16)oam[g*16+3];o->pb=(s16)oam[g*16+7];o->pc=(s16)oam[g*16+11];o->pd=(s16)oam[g*16+15];}
    o->tile=c&1023;o->prio=c>>10&3;o->pal=c>>12;o->mon=0;o->f=1;u32 z=*(u32*)(OBJ_VRAM0+o->tile*32);
    if(o->w==64&&o->h==64&&(z&0xFFFF0000)==FIRMA){o->mon=1;o->f=sGrande[z>>8&255];}
    float hw=o->bw*o->f*.5f,hh=o->bh*o->f*.5f;if(o->x+o->bw/2+hw<=0||o->x+o->bw/2-hw>=SW||o->y+o->bh/2+hh<=0||o->y+o->bh/2-hh>=SH)continue;sNob++;}
  u32*dma=(u32*)(REG_BASE+0xB0);int hb=(dma[2]>>31)&&((dma[2]>>16)&DMA_START_MASK)==DMA_START_HBLANK;
  int passoY=0;
  for(int y=0;y<SH;y++){
    if(hb&&y){int n=dma[2]&0xFFFF;if(dma[2]>>16&DMA_32BIT){u32*s=(u32*)dma[0]+(y-1)*n,*d=(u32*)dma[1];for(int i=0;i<n;i++)d[i]=s[i];}else{u16*s=(u16*)dma[0]+(y-1)*n,*d=(u16*)dma[1];for(int i=0;i<n;i++)d[i]=s[i];}}
    int dc=R16(0);sNord=0;int mos=R16(0x4C),mbx=(mos&15)+1,mby=(mos>>4&15)+1,mox=(mos>>8&15)+1,moy=(mos>>12&15)+1;
    for(int p=0;p<4;p++)for(int k=0;k<4;k++){int c=R16(8+k*2);if((c&3)!=p||!(dc>>(8+k)&1))continue;Bg*b=&sB[k];b->on=1;b->prio=p;b->mos=c>>6&1;b->scr=c>>8&31;b->chr=c>>2&3;b->size=c>>14;b->hx=R16(0x10+k*4);b->hy=R16(0x12+k*4);b->nostro=k==3&&msFondoNostro;b->mon=0;
      if(k==1||k==2){int x_,y_,p_;const u8*t;if(Tess(b,0,0,&x_,&y_,&p_,&t)&&(*(u32*)t&0xFFFF0000)==FIRMA){b->mon=1;b->f=sGrande[*t+1<999?((*(u32*)t)>>8&255):0];}}
      sOrd[sNord++]=k;}
    int bcnt=R16(0x50),ba=R16(0x52),eva=ba&31,evb=ba>>8&31,evy=R16(0x54)&31;if(eva>16)eva=16;if(evb>16)evb=16;if(evy>16)evy=16;
    /* sprite normali: una riga; Pokemon e copie: dopo, a grana fine */
    static Col ol[SW];static s16 ok[SW];static u8 os[SW],ow[SW],mo[SW];int nm=0;static u8 lm[128];
    for(int x=0;x<SW;x++){ok[x]=-1;ow[x]=mo[x]=0;}
    if(dc&DISPCNT_OBJ_ON)for(int i=0;i<sNob;i++){Ob*o=&sOb[i];float cx=o->x+o->bw*.5f,cy=o->y+o->bh*.5f,hw=o->bw*.5f*o->f,hh=o->bh*.5f*o->f;if(y+1<=cy-hh||y>=cy+hh)continue;
      int x0=cx-hw<0?0:(int)(cx-hw),x1=cx+hw>SW?SW:(int)(cx+hw+.99f);
      if(o->mon){lm[nm++]=i;for(int x=x0;x<x1;x++)mo[x]=1;continue;}
      int yy=o->mos?y-y%moy:y;
      for(int x=x0;x<x1;x++){int xx=o->mos?x-x%mox:x;Col c;if(o->modo==2){if(Punto(o,xx+.5f-cx,yy+.5f-cy,&c))ow[x]=1;continue;}
        int key=o->prio<<8|i;if(ok[x]>=0&&ok[x]<key)continue;if(Punto(o,xx+.5f-cx,yy+.5f-cy,&c)){ok[x]=key;ol[x]=c;os[x]=o->modo==1;}}}
    int w0=(dc>>13&1)&&In(y,R16(0x44),255),w1=(dc>>14&1)&&In(y,R16(0x46),255),wo=dc>>15&1,anyw=dc>>13&7;int wi=R16(0x48),wu=R16(0x4A),w0h=R16(0x40),w1h=R16(0x42);
    int fy=y*112/SH; const Mat*mf=&sMatB[2];int puro=mf->id&&!sB[3].hx&&!sB[3].hy&&!(sB[3].mos&&mbx+mby>2);
    int ox=(s16)(sB[3].hx<<7)>>7,oy=(s8)sB[3].hy;
    for(int x=0;x<SW;x++){
      Col bg[4];int bgm=0,fine=mo[x];
      for(int i=0;i<sNord;i++){int k=sOrd[i];Bg*b=&sB[k];if(b->mon){float u=(((x+b->hx-32)&511)),v=((y+b->hy-32)&255);if(u>=256)u-=512;if(v>=128)v-=256;float h=32*b->f+1;if(u>-h&&u<h&&v>-h&&v<h)fine=1;continue;}
        if(b->nostro){bg[3]=(Col){0,0,0,16};bgm|=8;continue;}
        int xx=b->mos?x-x%mbx:x,yy=b->mos?y-y%mby:y;if(k==3)yy=yy*112/SH;if(PuntoBg(b,xx+b->hx,yy+b->hy,&bg[k]))bgm|=1<<k;}
      int win0=63;if(anyw)win0=w0&&In(x,w0h,SW)?wi&63:w1&&In(x,w1h,SW)?wi>>8&63:-1;
      u32*o=sSchermo+(y*N*SW+x)*N;const int R=SW*N;
      if(!fine){int win=win0<0?(wo&&ow[x]?wu>>8&63:wu&63):win0;Col c=Componi(bg,bgm,&ol[x],ok[x]>=0?ok[x]>>8:-1,os[x],win,bcnt,eva,evb,evy);
        if(!c.t){u32 p=0xFF000000|Q(c.r)|Q(c.g)<<8|Q(c.b)<<16;for(int j=0;j<N;j++)for(int i=0;i<N;i++)o[j*R+i]=p;}
        else if(c.t==16&&puro&&!(c.r|c.g|c.b)){for(int j=0;j<N;j++)for(int i=0;i<N;i++)o[j*R+i]=0;}
        else for(int j=0;j<N;j++)for(int i=0;i<N;i++){int fx_=(x+ox)*N+i,fy_=(y+oy)*N+j;if(sB[3].mos){fx_=(x-x%mbx+ox)*N;fy_=(y-y%mby+oy)*N;}if(fx_<0)fx_=0;if(fx_>=R)fx_=R-1;if(fy_<0)fy_=0;if(fy_>=SH*N)fy_=SH*N-1;Col b=Colora(mf,sFondo[fy_*R+fx_]);
          o[j*R+i]=0xFF000000|Q(c.r+(b.r*c.t>>4))|Q(c.g+(b.g*c.t>>4))<<8|Q(c.b+(b.b*c.t>>4))<<16;}
        continue;}
      for(int j=0;j<N;j++)for(int i=0;i<N;i++){float px=x+(i+.5f)/N,py=y+(j+.5f)/N;Col oc=ol[x];int key=ok[x],semi=os[x],obw=ow[x];
        for(int q=0;q<nm;q++){Ob*b=&sOb[lm[q]];if(b->modo!=2&&key>=0&&key<(b->prio<<8|lm[q]))continue;float ax=px,ay=py;if(b->mos&&mox+moy>2){ax=x-x%mox+.5f;ay=y-y%moy+.5f;}Col c;if(!Punto(b,ax-(b->x+b->bw*.5f),ay-(b->y+b->bh*.5f),&c))continue;if(b->modo==2){obw=1;continue;}oc=c;key=b->prio<<8|lm[q];semi=b->modo==1;}
        int bm=bgm;for(int q=0;q<sNord;q++){int k=sOrd[q];Bg*b=&sB[k];if(!b->mon)continue;float ax=px,ay=py;if(b->mos&&mbx+mby>2){ax=x-x%mbx+.5f;ay=y-y%mby+.5f;}if(PuntoMonBg(b,ax+(s16)b->hx,ay+(s16)b->hy,&bg[k]))bm|=1<<k;}
        int win=win0<0?(wo&&obw?wu>>8&63:wu&63):win0;Col c=Componi(bg,bm,&oc,key>=0?key>>8:-1,semi,win,bcnt,eva,evb,evy);
        if(!c.t)o[j*R+i]=0xFF000000|Q(c.r)|Q(c.g)<<8|Q(c.b)<<16;else if(c.t==16&&puro&&!(c.r|c.g|c.b))o[j*R+i]=0;
        else{int fx_=(x+ox)*N+i,fy_=(y+oy)*N+j;if(fx_<0)fx_=0;if(fx_>=R)fx_=R-1;if(fy_<0)fy_=0;if(fy_>=SH*N)fy_=SH*N-1;Col b=Colora(mf,sFondo[fy_*R+fx_]);o[j*R+i]=0xFF000000|Q(c.r+(b.r*c.t>>4))|Q(c.g+(b.g*c.t>>4))<<8|Q(c.b+(b.b*c.t>>4))<<16;}}
    }
  }
}
