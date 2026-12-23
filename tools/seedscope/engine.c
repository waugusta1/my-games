// Seedscope engine: world maps from a seed. World generation maths by cubiomes (MIT, Cubitect / xpple).
#include "terrainnoise.c"
#include "finders.h"
#include "util.h"
#include "features/end_city.h"
#include "features/fortress.h"
#include "features/stronghold.h"
#include "features/mineshaft.h"
#include "features/ocean_ruin.h"
#include <string.h>
float getEndHeightNoise(const EndNoise *en, int x, int z, int range);
#include <stdlib.h>
#include "mat_ids.h"
#define EX(n) __attribute__((export_name(#n)))
typedef uint8_t u8; typedef uint16_t u16; typedef int16_t i16; typedef uint32_t u32;

static TerrainNoise OW, NE, EN; static int MC, haveNE, haveEN; static uint64_t SEED;
static const int VERS[]={MC_1_18,MC_1_19_2,MC_1_19,MC_1_20,MC_1_21_1,MC_1_21_3,MC_1_21_WD,MC_1_21_11,MC_26_1,MC_26_2,MC_26_3,MC_26_4};
static Generator *G(int dim){return dim==0?&OW.g:dim<0?&NE.g:&EN.g;}

/* ---------- structure data ---------- */
typedef struct{u8 sx,sy,sz,kind;u16 nj,cut;u32 j0,map,name;}PT;
typedef struct{u8 x,y,z,f,t,roll;i16 name,target,pool;int8_t sp,pp;}__attribute__((packed)) JG;
typedef struct{u16 fb,n;u32 e0,name;}PO;
typedef struct{u16 p,rigid;}EL;
static u8*D;static PT*PTS;static JG*JGS;static PO*POS_;static EL*ELS;static u8*MAPS;static char*NAMES;static int NPT,NPO;static u8*POMAX;
EX(alloc) void*xalloc(int n){return malloc(n);}
static int ispan(int i){return PTS[i].sy?PTS[i].sy:2;}
EX(loadData) int loadData(u8*d){u32*h=(u32*)d;if(h[0]!=0x53534431)return 0;D=d;NPT=h[1];NPO=h[2];PTS=(PT*)(d+h[3]);JGS=(JG*)(d+h[4]);POS_=(PO*)(d+h[5]);ELS=(EL*)(d+h[6]);MAPS=d+h[7];NAMES=(char*)d+h[8];
  POMAX=calloc(NPO,1);for(int i=0;i<NPO;i++){int m=0;for(int k=0;k<POS_[i].n;k++){int p=ELS[POS_[i].e0+k].p;if(p!=0xffff&&ispan(p)>m)m=ispan(p);}POMAX[i]=m;}return NPT;}
static int poolId(const char*n){for(int i=0;i<NPO;i++)if(!strcmp(NAMES+POS_[i].name,n))return i;return -1;}
static int pieceId(const char*n){for(int i=0;i<NPT;i++)if(!strcmp(NAMES+PTS[i].name,n))return i;return -1;}

typedef struct{int x0,y0,z0,x1,y1,z1;}BX;
typedef struct{short p;u8 rot,mir,rigid,typ,dec;int x,y,z;short pvx,pvz;BX b;int gld,depth,grp,data;}PI;
#define MAXP 900
typedef struct{int type,x,z,n,biome,under,variant,ok;u32 use;PI*p;BX b;}ST;
#define NST 40
static ST STS[NST];static u32 TICK=1;

static void clearCaches(void);static int SHST;
EX(setWorld) void setWorld(int ver,u32 lo,u32 hi){
  if(OW.g.bn.sp||1){memset(&OW,0,sizeof OW);memset(&NE,0,sizeof NE);memset(&EN,0,sizeof EN);}
  MC=VERS[ver];SEED=((uint64_t)hi<<32)|lo;haveNE=haveEN=0;
  setupTerrainNoise(&OW,MC,0);initTerrainNoise(&OW,SEED,0);
  for(int i=0;i<NST;i++)STS[i].ok=0;clearCaches();SHST=0;
}
static void dimReady(int dim){
  if(dim<0&&!haveNE){setupTerrainNoise(&NE,MC,0);initTerrainNoise(&NE,SEED,-1);haveNE=1;}
  if(dim>0&&!haveEN){setupTerrainNoise(&EN,MC,0);initTerrainNoise(&EN,SEED,1);haveEN=1;}
}

/* ---------- terrain columns, worked out only where they are needed ---------- */
typedef struct{int x,z,dim,ok;double depth,factor,jag;uint64_t have,haven;double v[50];float nd[50][4];int hi;}COL;
#define CB 13
static COL COLS[1<<CB];
static COL*col(int dim,int cx,int cz){
  u32 h=((u32)cx*0x9E3779B1u^(u32)cz*0x85EBCA77u^(u32)dim*77u);h^=h>>15;h&=(1<<CB)-1;COL*c=&COLS[h];
  if(c->ok&&c->x==cx&&c->z==cz&&c->dim==dim)return c;
  c->x=cx;c->z=cz;c->dim=dim;c->ok=1;c->have=c->haven=0;
  if(dim==0){float np[4];sampleNoiseParameters(&OW.g.bn,cx,cz,np);c->depth=getSpline(OW.g.bn.sp,np)-0.50375f;c->factor=getSpline(OW.factorSpline,np);
    double js=getSpline(OW.jaggednessSpline,np),j=0;if(js!=0){j=sampleDoublePerlin(&OW.noises[OTP_JAGGED],cx*4*1500.0,0,cz*4*1500.0);j=j>=0?j:j/2;j*=js;}c->jag=j;
    double top=(c->depth+j+1.0+2.2/c->factor)*128+0; /* above this the ground can never be solid */
    int hi=(int)floor((top+64)/8)+1;if(hi>48)hi=48;if(hi<1)hi=1;c->hi=hi;}
  else if(dim>0){sampleNoiseColumnEnd(c->v,&EN.sn,&EN.g.en,cx,cz,0,32);c->have=~0ull;c->hi=19;}
  else c->hi=16;
  return c;
}
static double cval(COL*c,int i){
  if(c->have>>i&1)return c->v[i];
  double r;
  if(c->dim==0){int x=c->x*4,z=c->z*4,y=-64+i*8;
    double sc=sampleSlopedCheese(&OW,x,y,z,c->depth,c->factor,c->jag);
    if(sc<-0.4)r=-0.2; /* open air, caves cannot make it solid */
    else{double ro=sampleSpaghettiRoughness(&OW,x,y,z),en=sampleEntrances(&OW,x,y,z,ro);double a=sc<1.5625?fmin(sc,5.0*en):sampleUnderground(&OW,x,y,z,ro,en,sc);r=slideOverworld(a,y);}
    if(sc<-0.4)r=slideOverworld(sc,y);
  }else r=sampleNetherFinalDensity(&NE.base3dNoise,c->x*4,i*8,c->z*4);
  c->v[i]=r;c->have|=1ull<<i;return r;
}
static float*nval(COL*c,int i){float*o=c->nd[i];if(c->haven>>i&1)return o;int x=c->x*4,z=c->z*4,y=-64+i*8;c->haven|=1ull<<i;
  if(y<-60||y>320){o[0]=-1;o[1]=o[2]=o[3]=0;return o;}double k=2.6666666666666665;
  o[0]=sampleDoublePerlin(&OW.noises[OTP_NOODLE],x,y,z);o[1]=map(sampleDoublePerlin(&OW.noises[OTP_NOODLE_THICKNESS],x,y,z),-1.0,1.0,-0.05,-0.1);
  o[2]=sampleDoublePerlin(&OW.noises[OTP_NOODLE_RIDGE_A],x*k,y*k,z*k);o[3]=sampleDoublePerlin(&OW.noises[OTP_NOODLE_RIDGE_B],x*k,y*k,z*k);return o;}
static int fd(int a,int b){int q=a/b;return q*b>a?q-1:q;}
/* highest solid block at or below ytop; ylim = give up */
static int topSolid(int dim,int x,int z,int ytop,int ylim){
  int w=dim>0?8:4,ch=dim>0?4:8,m=dim==0?-64:0;int cx=fd(x,w),cz=fd(z,w);
  COL*c[4]={col(dim,cx,cz),0,0,0};COL a=*c[0];(void)a;
  COL*c00=col(dim,cx,cz);COL*c01=col(dim,cx,cz+1);COL*c10=col(dim,cx+1,cz);COL*c11=col(dim,cx+1,cz+1);
  /* hash clash would alias: fall back to a copy */
  static COL cp[4];if(c00->x!=cx||c00->z!=cz||c01->x!=cx||c01->z!=cz+1||c10->x!=cx+1||c10->z!=cz){
    cp[0]=*col(dim,cx,cz);cp[1]=*col(dim,cx,cz+1);cp[2]=*col(dim,cx+1,cz);cp[3]=*col(dim,cx+1,cz+1);c00=cp;c01=cp+1;c10=cp+2;c11=cp+3;}
  int hi=c00->hi;if(c01->hi>hi)hi=c01->hi;if(c10->hi>hi)hi=c10->hi;if(c11->hi>hi)hi=c11->hi;
  int cy=fd(ytop-m,ch);if(cy>hi-1)cy=hi-1;
  double px=(x-cx*w)/(double)w,pz=(z-cz*w)/(double)w;
  for(;cy>=0&&m+cy*ch+ch-1>=ylim;cy--){
    double v[8]={cval(c00,cy),cval(c10,cy),cval(c00,cy+1),cval(c10,cy+1),cval(c01,cy),cval(c11,cy),cval(c01,cy+1),cval(c11,cy+1)};
    int any=0;for(int k=0;k<8;k++)if(v[k]>0)any=1;if(!any)continue;
    for(int r=ch-1;r>=0;r--){int y=m+cy*ch+r;if(y>ytop)continue;
      double d=lerp3(px,r/(double)ch,pz,v[0],v[1],v[2],v[3],v[4],v[5],v[6],v[7]);if(d>0){if(dim==0){double w4[4];COL*C8[8]={c00,c10,c00,c10,c01,c11,c01,c11};float*N[8];for(int k=0;k<8;k++)N[k]=nval(C8[k],cy+((k&2)?1:0));
          #define LN(j) lerp3(px,r/(double)ch,pz,N[0][j],N[1][j],N[2][j],N[3][j],N[4][j],N[5][j],N[6][j],N[7][j])
          w4[0]=LN(0);if(w4[0]>=0&&LN(1)+1.5*fmax(fabs(LN(2)),fabs(LN(3)))<=0)continue;}
        return y;}}
  }
  return -999;
}
/* the smooth land height with no caves, for telling a flooded floor from a cave mouth */
static double roughH(int x,int z){COL*c=col(0,fd(x+2,4),fd(z+2,4));return (c->depth+1.0)*128;}
static int landTop(int x,int z){int y=topSolid(0,x,z,319,-64);return y<-64?-64:y;}
static int flooded(int x,int z,int h){return h<62&&!(roughH(x,z)>70&&h<56);}
static int firstFree(int x,int z){int h=landTop(x,z);return flooded(x,z,h)?63:h+1;}

/* ---------- biomes ---------- */
static int LASTC=999;static int surfId(int qx,int qz,double*h){
  int64_t np[6];sampleBiomeNoise(&OW.g.bn,np,qx,0,qz,0,SAMPLE_NO_BIOME);if(h)*h=np[NP_DEPTH]*128.0/10000.0;if(LASTC<999){int64_t d=np[NP_DEPTH];np[NP_DEPTH]=d-(int64_t)(10000.0*(fd(LASTC,4)*4)/128.0);return climateToBiome(MC,(uint64_t*)np,0);}np[NP_DEPTH]=0;
  return climateToBiome(MC,(uint64_t*)np,0);
}
typedef struct{int x,y,z,id;}BQ;static BQ BC[4096];
static int biomeQ(int dim,int qx,int qy,int qz){u32 h=((u32)qx*0x9E3779B1u^(u32)qz*0x85EBCA77u^(u32)qy*0xC2B2AE3Du^(u32)(dim+1)*0x27D4EB2Fu);h^=h>>13;BQ*b=&BC[h&4095];int k=qy*4+dim+1;
  if(b->id&&b->x==qx&&b->z==qz&&b->y==k)return b->id-1;
  int id=getBiomeAt(G(dim),4,qx,qy,qz);if(id<0)id=0;*b=(BQ){qx,k,qz,id+1};return id;}
static int biomeB(int dim,int x,int y,int z){int a,b,c;voronoiAccess3D(G(dim)->sha,x,y,z,&a,&b,&c);if(dim)b=0;return biomeQ(dim,a,b,c);}

/* ---------- jigsaw assembly, the way the game does it ---------- */
static void rotp(int r,int*x,int*z){int a=*x,b=*z;if(r==1){*x=-b;*z=a;}else if(r==2){*x=-a;*z=-b;}else if(r==3){*x=b;*z=-a;}}
static int rotd(int r,int d){static const u8 cw[6]={0,1,5,4,2,3};while(r--)d=cw[d];return d;} /* N->E->S->W */
static const int DX[6]={0,0,0,0,-1,1},DY[6]={-1,1,0,0,0,0},DZ[6]={0,0,-1,1,0,0};
static BX pbox(int p,int r,int x,int y,int z){PT*t=&PTS[p];int a=t->sx-1,b=t->sz-1;if(t->sx==0)return (BX){x-1,y-1,z-1,x,y,z};rotp(r,&a,&b);return (BX){x+(a<0?a:0),y,z+(b<0?b:0),x+(a>0?a:0),y+t->sy-1,z+(b>0?b:0)};}
typedef struct{int x,y,z,f,t;JG*j;}RJ;
static int jigs(int p,int r,int x,int y,int z,uint64_t*rng,RJ*o){PT*t=&PTS[p];int n=t->nj;if(n>64)n=64;
  for(int i=0;i<n;i++){JG*j=&JGS[t->j0+i];int a=j->x,b=j->z;rotp(r,&a,&b);o[i]=(RJ){x+a,y+j->y,z+b,rotd(r,j->f),rotd(r,j->t),j};}
  if(t->kind==1)return n;
  for(int i=n;i>1;i--){int k=nextInt(rng,i);RJ q=o[i-1];o[i-1]=o[k];o[k]=q;}
  for(int i=1;i<n;i++)for(int k=i;k>0&&o[k].j->sp>o[k-1].j->sp;k--){RJ q=o[k];o[k]=o[k-1];o[k-1]=q;}
  return n;}
static int isect(BX a,BX b){return a.x1>=b.x0&&a.x0<=b.x1&&a.z1>=b.z0&&a.z0<=b.z1&&a.y1>=b.y0&&a.y0<=b.y1;}
typedef struct{BX b;int next;}OB;static OB OBS[4000];static int NOB;static struct{BX c;int first;}GR[1600];static int NGR;
static int grNew(BX c){GR[NGR].c=c;GR[NGR].first=-1;return NGR++;}
static void grAdd(int g,BX b){if(NOB<4000){OBS[NOB].b=b;OBS[NOB].next=GR[g].first;GR[g].first=NOB++;}}
static int grFits(int g,BX b){BX c=GR[g].c;if(b.x0<c.x0||b.y0<c.y0||b.z0<c.z0||b.x1>c.x1||b.y1>c.y1||b.z1>c.z1)return 0;for(int i=GR[g].first;i>=0;i=OBS[i].next)if(isect(OBS[i].b,b))return 0;return 1;}
static int ALIAS[4];
static void shuf16(u16*a,int n,uint64_t*rng){for(int i=n;i>1;i--){int k=nextInt(rng,i);u16 q=a[i-1];a[i-1]=a[k];a[k]=q;}}
typedef struct{int piece,grp,depth,pri,ord;}QE;
static PI WP[MAXP];static int WN;
static int assemble(const char*start,const char*anchor,uint64_t*rng,int bx,int by,int bz,int maxd,int expand,int project,int dist,int pad){
  int sp=poolId(start);if(sp<0)return 0;NOB=NGR=0;WN=0;
  int rot=nextInt(rng,4);EL e=ELS[POS_[sp].e0+nextInt(rng,POS_[sp].n)];if(e.p==0xffff)return 0;
  int ox=0,oy=0,oz=0;static RJ sj[64],cj[64];
  if(anchor){int n=jigs(e.p,rot,bx,by,bz,rng,sj);int ai=-1;
    for(int i=0;i<n;i++){if(sj[i].j->name==ALIAS[3]){ai=i;break;}}if(ai<0)return 0;ox=sj[ai].x-bx;oy=sj[ai].y-by;oz=sj[ai].z-bz;}
  int px=bx-ox,py=by-oy,pz=bz-oz;BX b=pbox(e.p,rot,px,py,pz);int cx=(b.x1+b.x0)/2,cz=(b.z1+b.z0)/2;
  int y=project?by+firstFree(cx,cz):py;int dy=y-(b.y0+1);if(!project){}
  py+=dy;b.y0+=dy;b.y1+=dy;
  WP[WN++]=(PI){.p=e.p,.rot=rot,.rigid=e.rigid,.x=px,.y=py,.z=pz,.b=b,.gld=1,.depth=0};
  int cy=y+oy;BX lim={cx-dist,cy-dist,cz-dist,cx+dist,cy+dist,cz+dist};int mn=pad?-64+pad:-1000;if(lim.y0<mn)lim.y0=mn;
  int g0=grNew(lim);grAdd(g0,b);
  static QE q[MAXP];int qn=0,ord=0;q[qn++]=(QE){0,g0,0,0,ord++};
  while(qn){int bi=0;for(int i=1;i<qn;i++)if(q[i].pri>q[bi].pri||(q[i].pri==q[bi].pri&&q[i].ord<q[bi].ord))bi=i;QE cur=q[bi];q[bi]=q[--qn];
    PI P=WP[cur.piece];int inner=-1;int ns=jigs(P.p,P.rot,P.x,P.y,P.z,rng,sj);
    for(int s=0;s<ns;s++){RJ S=sj[s];int tx=S.x+DX[S.f],ty=S.y+DY[S.f],tz=S.z+DZ[S.f];int sy=S.y-P.b.y0,dh=-1000000;
      int pool=S.j->pool;if(pool==-1)continue;if(pool<-1)pool=ALIAS[-2-pool];
      if(pool<0)continue;static int EMPTY=-2;if(EMPTY==-2)EMPTY=poolId("empty");
      PO*O=&POS_[pool];if(!O->n&&pool!=EMPTY)continue;PO*F=&POS_[O->fb];if(!F->n&&O->fb!=EMPTY)continue;
      int in=tx>=P.b.x0&&tx<=P.b.x1&&ty>=P.b.y0&&ty<=P.b.y1&&tz>=P.b.z0&&tz<=P.b.z1;int g;
      if(in){if(inner<0)inner=grNew(P.b);g=inner;}else g=cur.grp;
      static u16 li[4096];int nl=0;
      if(cur.depth!=maxd){for(int i=0;i<O->n;i++)li[i]=i;shuf16(li,O->n,rng);for(int i=0;i<O->n;i++)li[i]+=0;nl=O->n;}
      int n1=nl;for(int i=0;i<F->n;i++)li[nl+i]=i;shuf16(li+nl,F->n,rng);nl+=F->n;
      int done=0;
      for(int c=0;c<nl&&!done;c++){EL E_=ELS[(c<n1?O->e0:F->e0)+li[c]];if(E_.p==0xffff)break;
        u8 rs[4]={0,1,2,3};for(int i=4;i>1;i--){int k=nextInt(rng,i);u8 t=rs[i-1];rs[i-1]=rs[k];rs[k]=t;}
        for(int r=0;r<4&&!done;r++){int R=rs[r];int nc=jigs(E_.p,R,0,0,0,rng,cj);BX cb=pbox(E_.p,R,0,0,0);int ex=0;
          if(expand&&cb.y1-cb.y0+1<=16)for(int i=0;i<nc;i++){int ax=cj[i].x+DX[cj[i].f],ay=cj[i].y+DY[cj[i].f],az=cj[i].z+DZ[cj[i].f];
            if(ax>=cb.x0&&ax<=cb.x1&&ay>=cb.y0&&ay<=cb.y1&&az>=cb.z0&&az<=cb.z1){int pp=cj[i].j->pool;if(pp>=0){int m=POMAX[pp],m2=POMAX[POS_[pp].fb];if(m2>m)m=m2;if(m>ex)ex=m;}}}
          for(int i=0;i<nc&&!done;i++){RJ T=cj[i];
            if((T.f^1)!=S.f||S.j->target!=T.j->name||!(S.j->roll||S.t==T.t))continue;
            int x=tx-T.x,yy=ty-T.y,z=tz-T.z;BX b2=pbox(E_.p,R,x,yy,z);int d=sy-T.y+DY[S.f];int t;
            if(P.rigid&&E_.rigid)t=P.b.y0+d;else{if(dh==-1000000)dh=firstFree(S.x,S.z);t=dh-T.y;}
            int u=t-b2.y0;BX b3=b2;b3.y0+=u;b3.y1+=u;if(ex>0){int v=ex+1;if(b3.y1-b3.y0>v)v=b3.y1-b3.y0;if(b3.y0+v>b3.y1)b3.y1=b3.y0+v;}
            if(!grFits(g,b3))continue;
            grAdd(g,b3);if(WN>=MAXP)return WN;
            BX rb=b2;rb.y0+=u;rb.y1+=u;
            WP[WN]=(PI){.p=E_.p,.rot=R,.rigid=E_.rigid,.x=x,.y=yy+u,.z=z,.b=b3,.gld=E_.rigid?P.gld-d:1,.depth=cur.depth+1};
            if(cur.depth+1<=maxd&&qn<MAXP-1)q[qn++]=(QE){WN,g,cur.depth+1,S.j->pp,ord++};
            WN++;done=1;}
        }}
    }}
  return WN;
}

/* ---------- building one structure ---------- */
static int under(int t){return t==Stronghold||t==Mineshaft||t==Ancient_City||t==Trial_Chambers||t==Trail_Ruins||t==Treasure;}
static Piece PCS[1200];
static void addNbt(const char*n,int rot,int mir,int x,int y,int z,int pvx,int pvz,int dec){int p=pieceId(n);if(p<0||WN>=MAXP)return;PT*t=&PTS[p];
  BX b={1<<30,y,1<<30,-(1<<30),y+t->sy-1,-(1<<30)};for(int k=0;k<4;k++){int a=(k&1)?t->sx-1:0,c=(k&2)?t->sz-1:0;if(mir)a=-a;a-=pvx;c-=pvz;rotp(rot,&a,&c);a+=pvx+x;c+=pvz+z;if(a<b.x0)b.x0=a;if(a>b.x1)b.x1=a;if(c<b.z0)b.z0=c;if(c>b.z1)b.z1=c;}
  WP[WN++]=(PI){.p=p,.rot=rot,.mir=mir,.rigid=1,.x=x,.y=y,.z=z,.pvx=pvx,.pvz=pvz,.b=b,.dec=dec};}
static void addBox(int typ,int rot,BX b,int data){if(WN<MAXP)WP[WN++]=(PI){.p=-1,.typ=typ,.rot=rot,.rigid=1,.b=b,.x=b.x0,.y=b.y0,.z=b.z0,.data=data};}
static ST*build(int type,int x,int z,int biome){
  int lru=0;for(int i=0;i<NST;i++){if(STS[i].ok&&STS[i].type==type&&STS[i].x==x&&STS[i].z==z){STS[i].use=TICK++;return &STS[i];}if(!STS[i].ok){lru=i;}else if(STS[lru].ok&&STS[i].use<STS[lru].use)lru=i;}
  ST*s=&STS[lru];if(s->p)free(s->p);*s=(ST){.type=type,.x=x,.z=z,.biome=biome,.ok=1,.use=TICK++,.under=under(type)};
  WN=0;int bx=x&~15,bz=z&~15;uint64_t rng=chunkGenerateRnd(SEED,x>>4,z>>4);StructureVariant sv;memset(&sv,0,sizeof sv);char nm[96];
  switch(type){
  case Village:{const char*v=biome==desert?"desert":biome==savanna?"savanna":biome==taiga?"taiga":biome==snowy_tundra?"snowy":"plains";
    snprintf(nm,96,"village/%s/town_centers",v);assemble(nm,0,&rng,bx,0,bz,6,1,1,80,0);getVariant(&sv,Village,MC,SEED,x,z,biome);s->variant=sv.abandoned;break;}
  case Outpost:assemble("pillager_outpost/base_plates",0,&rng,bx,0,bz,7,1,1,80,0);break;
  case Abandoned_Camp:{snprintf(nm,96,"abandoned_camp/tent/%s",biome2str(MC,biome));assemble(nm,0,&rng,bx,0,bz,2,1,1,80,0);break;}
  case Trail_Ruins:assemble("trail_ruins/tower",0,&rng,bx,-15,bz,7,0,1,80,0);break;
  case Bastion:assemble("bastion/starts",0,&rng,bx,33,bz,6,0,0,80,0);s->variant=0;getVariant(&sv,Bastion,MC,SEED,x,z,-1);s->variant=sv.start;break;
  case Ancient_City:ALIAS[3]=N_city_anchor;assemble("ancient_city/city_center","city_anchor",&rng,bx,-27,bz,7,0,0,116,0);break;
  case Trial_Chambers:{int y=nextInt(&rng,21)-40;
    uint64_t r;setSeed(&r,SEED);uint64_t f=nextLong(&r);int64_t l=(int64_t)(int32_t)((u32)bx*3129871u)^((int64_t)bz*116129781LL)^(int64_t)y;l=(int64_t)((uint64_t)l*(uint64_t)l*42317861ULL+(uint64_t)l*11ULL);l>>=16;setSeed(&r,(uint64_t)l^f);
    static const char*A[]={"skeleton","stray","poison_skeleton"},*M[]={"zombie","husk","spider"},*S[]={"slime","cave_spider","silverfish","baby_zombie"};
    int k=nextInt(&r,3);snprintf(nm,96,"trial_chambers/spawner/ranged/%s",A[k]);ALIAS[0]=poolId(nm);snprintf(nm,96,"trial_chambers/spawner/slow_ranged/%s",A[k]);ALIAS[1]=poolId(nm);
    k=nextInt(&r,3);snprintf(nm,96,"trial_chambers/spawner/melee/%s",M[k]);ALIAS[2]=poolId(nm);k=nextInt(&r,4);snprintf(nm,96,"trial_chambers/spawner/small_melee/%s",S[k]);ALIAS[3]=poolId(nm);
    assemble("trial_chambers/chamber/end",0,&rng,bx,y,bz,20,0,0,116,10);break;}
  case Shipwreck:{getVariant(&sv,Shipwreck,MC,SEED,x,z,biome);static const u8 bt[]={0,4,5,6,7,8,9,10,17,18,19};static const char*N[]={"with_mast","upsidedown_full","upsidedown_fronthalf","upsidedown_backhalf","sideways_full","sideways_fronthalf","sideways_backhalf","rightsideup_full","rightsideup_fronthalf","rightsideup_backhalf"};
    int t=isOceanic(biome)?sv.start:bt[sv.start];snprintf(nm,96,"shipwreck/%s%s",N[t%10],t>=10?"_degraded":"");int h=landTop(bx+8,bz+8);addNbt(nm,sv.rotation,0,bx,h-1,bz,4,15,0);s->variant=isOceanic(biome)?0:1;break;}
  case Ocean_Ruin:{getVariant(&sv,Ocean_Ruin,MC,SEED,x,z,biome);int n=getOceanRuinPieces(PCS,OR_MAX_PIECES,&sv,MC,SEED,x,z);for(int i=0;i<n;i++)if(PCS[i].name&&!strstr(PCS[i].name,"cracked")){int h=landTop(PCS[i].pos.x+3,PCS[i].pos.z+3);addNbt(PCS[i].name,PCS[i].rot,0,PCS[i].pos.x,h,PCS[i].pos.z,0,0,strstr(PCS[i].name,"mossy")?70:12);}break;}
  case Igloo:{getVariant(&sv,Igloo,MC,SEED,x,z,biome);int r=sv.rotation+2*sv.mirror;int h=landTop(bx+3,bz+4);addNbt("igloo/top",r,0,bx,h,bz,3,5,0);s->variant=sv.basement;break;}
  case Ruined_Portal:case Ruined_Portal_N:{getVariant(&sv,type,MC,SEED,x,z,biome);snprintf(nm,96,"ruined_portal/%s_%d",sv.giant?"giant_portal":"portal",sv.start);int p=pieceId(nm);if(p<0)break;
    int cx=PTS[p].sx/2,cz=PTS[p].sz/2,h=type==Ruined_Portal?landTop(bx+cx,bz+cz):40;if(sv.underground)h=20;addNbt(nm,sv.rotation,sv.mirror,bx,h,bz,cx,cz,0);s->variant=sv.giant|(sv.underground<<1);s->under=sv.underground;break;}
  case End_City:{int n=getEndCityPieces(PCS,SEED,x>>4,z>>4);dimReady(1);int h=topSolid(1,bx+8,bz+8,127,0);static const char*N[]={"base_floor","base_roof","bridge_end","bridge_gentle_stairs","bridge_piece","bridge_steep_stairs","fat_tower_base","fat_tower_middle","fat_tower_top","second_floor_1","second_floor_2","second_roof","ship","third_floor_1","third_floor_2","third_roof","tower_base","tower_floor","tower_piece","tower_top"};
    int y0=n?PCS[0].pos.y:0;for(int i=0;i<n;i++){snprintf(nm,96,"end_city/%s",N[PCS[i].type]);addNbt(nm,PCS[i].rot,0,PCS[i].pos.x,h+1+PCS[i].pos.y-y0,PCS[i].pos.z,0,0,0);if(PCS[i].type==END_SHIP)s->variant=1;}break;}
  case Fortress:{int n=getFortressPieces(PCS,1000,MC,SEED,x>>4,z>>4);for(int i=0;i<n;i++)addBox(100+PCS[i].type,PCS[i].rot,(BX){PCS[i].bb0.x,PCS[i].bb0.y,PCS[i].bb0.z,PCS[i].bb1.x,PCS[i].bb1.y,PCS[i].bb1.z},0);break;}
  case Stronghold:{int n=getStrongholdPieces(PCS,1000,MC,SEED,x>>4,z>>4);for(int i=0;i<n;i++)addBox(120+PCS[i].type,PCS[i].rot,(BX){PCS[i].bb0.x,PCS[i].bb0.y,PCS[i].bb0.z,PCS[i].bb1.x,PCS[i].bb1.y,PCS[i].bb1.z},PCS[i].additionalData);break;}
  case Mineshaft:{int n=getMineshaftPieces(PCS,800,MC,SEED,x>>4,z>>4);for(int i=0;i<n;i++)addBox(140+PCS[i].type,PCS[i].rot,(BX){PCS[i].bb0.x,PCS[i].bb0.y,PCS[i].bb0.z,PCS[i].bb1.x,PCS[i].bb1.y,PCS[i].bb1.z},0);s->variant=0;break;}
  case Desert_Pyramid:case Jungle_Temple:case Swamp_Hut:{getVariant(&sv,type,MC,SEED,x,z,biome);int h=landTop(bx+sv.sx/2,bz+sv.sz/2);if(h<62)h=62;addBox(type==Desert_Pyramid?1:type==Jungle_Temple?2:3,sv.rotation+2*sv.mirror,(BX){bx,h,bz,bx+sv.sx-1,h+10,bz+sv.sz-1},0);break;}
  case Monument:addBox(4,nextInt(&rng,4),(BX){bx-29,39,bz-29,bx+28,61,bz+28},0);break;
  case Mansion:{int r=nextInt(&rng,4);int sx[4]={0,-60,-60,0},sz[4]={0,0,-60,-60};int h=landTop(bx+8,bz+8);addBox(5,r,(BX){bx+7+sx[r],h,bz+7+sz[r],bx+7+sx[r]+60,h+20,bz+7+sz[r]+60},0);break;}
  case Treasure:{int h=landTop(bx+9,bz+9);addBox(6,0,(BX){bx+9,h,bz+9,bx+9,h,bz+9},0);break;}
  case Desert_Well:{int h=landTop(x,z);addBox(7,0,(BX){x-2,h,z-2,x+2,h+4,z+2},0);break;}
  case Geode:{getVariant(&sv,Geode,MC,SEED,x,z,biome);addBox(8,0,(BX){x+sv.x-6,sv.y-6,z+sv.z-6,x+sv.x+6,sv.y+6,z+sv.z+6},0);s->under=1;break;}
  case End_Gateway:addBox(9,0,(BX){x-1,70,z-1,x+1,74,z+1},0);break;
  }
  s->n=WN;s->p=malloc(sizeof(PI)*(WN?WN:1));memcpy(s->p,WP,sizeof(PI)*WN);
  s->b=(BX){1<<30,1<<30,1<<30,-(1<<30),-(1<<30),-(1<<30)};for(int i=0;i<WN;i++){BX b=WP[i].b;if(b.x0<s->b.x0)s->b.x0=b.x0;if(b.z0<s->b.z0)s->b.z0=b.z0;if(b.x1>s->b.x1)s->b.x1=b.x1;if(b.z1>s->b.z1)s->b.z1=b.z1;if(b.y0<s->b.y0)s->b.y0=b.y0;if(b.y1>s->b.y1)s->b.y1=b.y1;}
  return s;
}

/* ---------- where structures are ---------- */
static const u8 TYPES[]={Village,Desert_Pyramid,Jungle_Temple,Swamp_Hut,Igloo,Outpost,Mansion,Monument,Ocean_Ruin,Shipwreck,Treasure,Ruined_Portal,Ancient_City,Trial_Chambers,Trail_Ruins,Abandoned_Camp,Mineshaft,Desert_Well,Geode,Stronghold,Fortress,Bastion,Ruined_Portal_N,End_City,End_Gateway};
static StrongholdIter SHI,SHC[128];static Pos SHP[128],SHA[128];static u8 SHOK[128];static int SHN;
/* where each stronghold roughly is comes cheap; the exact chunk is worked out only for the ones somebody looks at */
static void shPrep(void){if(SHST==1)return;SHST=1;SHN=0;memset(SHOK,0,sizeof SHOK);if(MC<MC_1_19_4)return;initFirstStronghold(&SHI,MC,SEED);for(int i=0;i<128;i++){SHC[i]=SHI;SHA[i]=SHI.nextapprox;nextStronghold(&SHI,0);}SHN=128;}
static void shExact(int i){if(SHOK[i])return;StrongholdIter t=SHC[i];nextStronghold(&t,&OW.g);SHP[i]=t.pos;SHOK[i]=1;}
EX(strongholds) int strongholds(int want){shPrep();if(MC<MC_1_19_4){if(!SHN){initFirstStronghold(&SHI,MC,SEED);int l=128;while(SHN<128&&l>0){l=nextStronghold(&SHI,&OW.g);SHP[SHN]=SHA[SHN]=SHI.pos;SHOK[SHN++]=1;}}return SHN;}for(int i=0;i<want&&i<SHN;i++)shExact(i);return SHN;}
EX(shPtr) Pos*shPtr(void){return SHP;}
/* returns 0, or the biome / 1 when it really generates there */
static int viable(int type,int x,int z){
  StructureConfig sc;if(!getStructureConfig(type,MC,&sc))return 0;int dim=sc.dim;dimReady(dim);Generator*g=G(dim);
  if(type==Abandoned_Camp){ /* checked at the middle of the turned tent, for every kind of camp */
    static const short CB_[]={bamboo_jungle,birch_forest,cherry_grove,dappled_forest,flower_forest,forest,meadow,old_growth_birch_forest,old_growth_pine_taiga,old_growth_spruce_taiga,pale_garden,savanna,snowy_taiga,sparse_jungle,swamp,taiga,windswept_forest,wooded_badlands};static int PO_[18],rd;
    if(!rd){rd=1;for(int i=0;i<18;i++){char nm[96];snprintf(nm,96,"abandoned_camp/tent/%s",biome2str(MC_26_4,CB_[i]));PO_[i]=poolId(nm);}}
    int near=getBiomeAt(g,4,(x>>4)*4,80,(z>>4)*4);(void)near;uint64_t r0=chunkGenerateRnd(SEED,x>>4,z>>4);
    for(int i=0;i<18;i++){if(PO_[i]<0)continue;uint64_t r=r0;int rot=nextInt(&r,4);PO*o=&POS_[PO_[i]];EL e=ELS[o->e0+nextInt(&r,o->n)];BX b=pbox(e.p,rot,(x>>4)*16,0,(z>>4)*16);
      if(getBiomeAt(g,4,((b.x0+b.x1)/2)>>2,80,((b.z0+b.z1)/2)>>2)==CB_[i])return CB_[i];}
    return 0;}
  int id=isViableStructurePos(type,g,x,z,0);if(!id)return 0;
  if(dim==0&&type!=Mineshaft&&type!=Geode&&!isViableStructureTerrain(type,g,x,z))return 0;
  if(type==End_City&&!isViableEndCityTerrain(g,&EN.sn,x,z))return 0;
  return id;
}
static int biomeFor(int type,int x,int z,int id){
  if(type==Village)return id;if(type==Abandoned_Camp)return id;
  if(type==Ocean_Ruin||type==Shipwreck||type==Ruined_Portal||type==Treasure||type==Igloo||type==Swamp_Hut)return getBiomeAt(&OW.g,4,((x>>4)*4)+2,319>>2,((z>>4)*4)+2);
  if(type==Ruined_Portal_N)return nether_wastes;
  return id;
}
EX(findIn) int findIn(int ti,int x0,int z0,int x1,int z1,int*out,int max){
  int type=TYPES[ti],n=0;StructureConfig sc;
  if(type==Stronghold){strongholds(0);for(int i=0;i<SHN&&n<max;i++){if(SHA[i].x<x0-150||SHA[i].x>x1+150||SHA[i].z<z0-150||SHA[i].z>z1+150)continue;shExact(i);if(SHP[i].x>=x0&&SHP[i].x<x1&&SHP[i].z>=z0&&SHP[i].z<z1){out[n*4]=SHP[i].x;out[n*4+1]=SHP[i].z;out[n*4+2]=1;out[n*4+3]=0;n++;}}return n;}
  if(!getStructureConfig(type,MC,&sc))return 0;dimReady(sc.dim);int r=sc.regionSize*16;
  for(int rz=fd(z0,r);rz<=fd(z1-1,r);rz++)for(int rx=fd(x0,r);rx<=fd(x1-1,r);rx++){Pos p;if(!getStructurePos(type,MC,SEED,rx,rz,&p))continue;
    if(p.x<x0||p.x>=x1||p.z<z0||p.z>=z1)continue;int id=viable(type,p.x,p.z);if(!id)continue;if(n>=max)return n;
    int b=biomeFor(type,p.x,p.z,id),v=0;StructureVariant sv;
    if(type==Village){getVariant(&sv,Village,MC,SEED,p.x,p.z,b);v=sv.abandoned;}else if(type==Igloo){getVariant(&sv,type,MC,SEED,p.x,p.z,b);v=sv.basement;}
    else if(type==Bastion){getVariant(&sv,type,MC,SEED,p.x,p.z,-1);v=sv.start;}else if(type==Ruined_Portal||type==Ruined_Portal_N){getVariant(&sv,type,MC,SEED,p.x,p.z,b);v=sv.giant|sv.underground<<1;}
    else if(type==End_City){int k=getEndCityPieces(PCS,SEED,p.x>>4,p.z>>4);for(int i=0;i<k;i++)if(PCS[i].type==END_SHIP)v=1;}
    else if(type==Shipwreck)v=!isOceanic(b);
    out[n*4]=p.x;out[n*4+1]=p.z;out[n*4+2]=b;out[n*4+3]=v;n++;}
  return n;
}
/* pieces of one structure: x0,z0,x1,z1,y0,y1,piece,typ,data */
EX(detail) int detail(int ti,int x,int z,int biome,int*out,int max){ST*s=build(TYPES[ti],x,z,biome);int n=0;for(int i=0;i<s->n&&n<max;i++){PI*p=&s->p[i];int*o=out+n*9;o[0]=p->b.x0;o[1]=p->b.z0;o[2]=p->b.x1;o[3]=p->b.z1;o[4]=p->b.y0;o[5]=p->b.y1;o[6]=p->p;o[7]=p->typ;o[8]=p->data;n++;}return n;}
EX(eyes) int eyes(int x,int z){
  StructureSaltConfig sc;if(!getStructureSaltConfig(Stronghold,MC,-1,&sc))return -1;int n=getStrongholdLoot(PCS,1000,sc,MC,SEED,x>>4,z>>4);for(int i=0;i<n;i++)if(PCS[i].type==SH_PORTAL_ROOM)return PCS[i].additionalData;return -1;}

/* ---------- drawing ---------- */
#define RN 144
#define OFF 16
static u8 RM[RN*RN],RB[RN*RN],RF[RN*RN];static i16 RH[RN*RN],RG[RN*RN];
enum{F_UNDER=1,F_WALL=2,F_FLOOR=4,F_STRUCT=8,F_WATER=16,F_TREE=32};
static u32 hs(int x,int z,int s){u32 h=(u32)x*374761393u+(u32)z*668265263u+(u32)s*1274126177u+(u32)SEED;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
static float vn(int x,int z,int c,int s){int a=fd(x,c),b=fd(z,c);float u=(x-a*c)/(float)c,v=(z-b*c)/(float)c;u=u*u*(3-2*u);v=v*v*(3-2*v);
  float p=(hs(a,b,s)&1023)/1023.f,q=(hs(a+1,b,s)&1023)/1023.f,r=(hs(a,b+1,s)&1023)/1023.f,t=(hs(a+1,b+1,s)&1023)/1023.f;return (p+(q-p)*u)+((r+(t-r)*u)-(p+(q-p)*u))*v;}
static int cold(int b){return b==frozen_river||b==frozen_ocean||b==deep_frozen_ocean||b==snowy_tundra||b==ice_spikes||b==snowy_taiga||b==snowy_beach||b==snowy_slopes||b==grove||b==jagged_peaks||b==frozen_peaks;}
static int groundMat(int b,int x,int z,int h,int steep){
  float n=vn(x,z,14,1),m=vn(x,z,5,2);
  switch(b){
  case desert:return M_sand;case beach:case snowy_beach:return b==snowy_beach&&m>.35f?M_snow_block:M_sand;
  case badlands:case eroded_badlands:case wooded_badlands_plateau:{
    if(b==wooded_badlands_plateau&&h>=97+(int)(n*6))return n>.52f?M_coarse_dirt:M_grass_block;
    if(h<=63)return M_red_sand;if(h<74&&!steep)return M_red_sand;
    static const u8 bd[]={M_terracotta,M_orange_terracotta,M_orange_terracotta,M_terracotta,M_yellow_terracotta,M_terracotta,M_brown_terracotta,M_terracotta,M_orange_terracotta,M_red_terracotta,M_terracotta,M_white_terracotta,M_light_gray_terracotta,M_terracotta,M_orange_terracotta,M_terracotta};
    return bd[((h+(int)(vn(x,z,40,3)*4)+(int)(SEED&15))&15)];}
  case stony_shore:return n>.6f?M_gravel:M_stone;
  case stony_peaks:return (n>.44f&&n<.52f)?M_calcite:M_stone;
  case jagged_peaks:return steep?M_stone:M_snow_block;
  case frozen_peaks:return steep?(m>.5f?M_packed_ice:M_ice):n>.62f?M_packed_ice:M_snow_block;
  case snowy_slopes:return steep?M_stone:n>.66f?M_powder_snow:M_snow_block;
  case grove:return n>.68f?M_powder_snow:M_snow_block;
  case ice_spikes:return M_snow_block;
  case snowy_tundra:case snowy_taiga:case frozen_river:return M_snow_block;
  case mountains:return n>.7f?M_stone:M_grass_block;
  case gravelly_mountains:return n>.62f?M_grass_block:n>.4f?M_gravel:M_stone;
  case shattered_savanna:return n>.66f?M_stone:n>.42f?M_coarse_dirt:M_grass_block;
  case old_growth_pine_taiga:case old_growth_spruce_taiga:return n>.62f?M_coarse_dirt:n>.3f?M_podzol:M_grass_block;
  case bamboo_jungle:return n>.45f?M_podzol:M_grass_block;
  case mangrove_swamp:return M_mud;case mushroom_fields:return M_mycelium;
  case pale_garden:return n>.4f?M_pale_moss_block:M_grass_block;
  }
  return M_grass_block;}
static int bedMat(int b,int x,int z,int h){float n=vn(x,z,9,5);if(b==warm_ocean||b==lukewarm_ocean||b==deep_lukewarm_ocean||b==beach||b==desert)return M_sand;if(b==mangrove_swamp)return M_mud;if(n>.8f)return M_clay;if(isDeepOcean(b)||b==ocean||b==cold_ocean||b==frozen_ocean)return M_gravel;return n>.45f?M_sand:M_dirt;}
typedef struct{u8 leaf,den,r,h,kind;}TR; /* density per 256 for a 5x5 cell */
static TR treeOf(int b,u32 r){int a=r&255;switch(b){
  case forest:return a<50?(TR){M_birch_leaves,190,2,6,0}:(TR){M_oak_leaves,190,2,5,0};
  case flower_forest:return (TR){a<60?M_birch_leaves:M_oak_leaves,70,2,5,0};case dappled_forest:return (TR){a<95?M_orange_poplar_leaves:a<180?M_yellow_poplar_leaves:a<225?M_red_poplar_leaves:M_spruce_leaves,185,2,8,0};
  case birch_forest:return (TR){M_birch_leaves,190,2,6,0};case old_growth_birch_forest:return (TR){M_birch_leaves,190,2,10,0};
  case dark_forest:return a<14?(TR){a<7?M_red_mushroom_block:M_brown_mushroom_block,250,3,6,0}:(TR){a<190?M_dark_oak_leaves:M_oak_leaves,250,3,7,0};case pale_garden:return (TR){M_pale_oak_leaves,235,3,7,0};
  case taiga:case snowy_taiga:return (TR){M_spruce_leaves,185,2,8,1};case old_growth_pine_taiga:return (TR){M_spruce_leaves,190,2,18,1};case old_growth_spruce_taiga:return (TR){M_spruce_leaves,190,3,18,1};
  case grove:return (TR){M_spruce_leaves,150,2,8,1};case jungle:return (TR){M_jungle_leaves,250,a<70?3:2,a<70?20:7,0};case bamboo_jungle:return a<190?(TR){M_bamboo,250,1,12,2}:(TR){M_jungle_leaves,230,3,16,0};
  case sparse_jungle:return (TR){M_jungle_leaves,34,2,7,0};case savanna:case savanna_plateau:return (TR){M_acacia_leaves,26,2,6,3};case shattered_savanna:return (TR){M_acacia_leaves,26,2,6,3};
  case swamp:return (TR){M_oak_leaves,60,3,6,0};case mangrove_swamp:return (TR){M_mangrove_leaves,225,3,9,0};case cherry_grove:return (TR){M_cherry_leaves,80,3,8,0};
  case wooded_mountains:return (TR){a<100?M_spruce_leaves:M_oak_leaves,120,2,7,a<100};case mountains:case gravelly_mountains:return (TR){a<150?M_spruce_leaves:M_oak_leaves,8,2,7,a<150};
  case wooded_badlands_plateau:return (TR){M_oak_leaves,70,2,5,0};case meadow:return (TR){M_oak_leaves,1,3,7,0};case plains:return (TR){M_oak_leaves,3,2,5,0};case sunflower_plains:return (TR){M_oak_leaves,3,2,5,0};
  case snowy_tundra:return (TR){M_spruce_leaves,2,2,8,1};case river:return (TR){M_oak_leaves,0,2,5,0};case desert:return (TR){M_cactus,7,0,3,4};case mushroom_fields:return (TR){a<128?M_red_mushroom_block:M_brown_mushroom_block,14,a<128?2:3,6,0};
  case ice_spikes:return (TR){M_packed_ice,60,1,14,1};}
  return (TR){0,0,0,0,0};}
static int plantOf(int b,u32 r){int a=r&255,c=(r>>8)&15;static const u8 F[]={M_fl_red,M_fl_yellow,M_fl_white,M_fl_blue,M_fl_pink};switch(b){
  case plains:return a<16?M_tall_grass:a==20?F[c%4]:0;case sunflower_plains:return a<16?M_tall_grass:a<30?M_fl_yellow:0;case flower_forest:return a<22?F[c%5]:a<34?M_tall_grass:0;case meadow:return a<20?M_tall_grass:a<30?F[c%4]:0;
  case savanna:case savanna_plateau:case shattered_savanna:return a<34?M_tall_grass:0;case forest:case birch_forest:case old_growth_birch_forest:return a<12?M_tall_grass:a==14?F[c%4]:0;case dappled_forest:return a<18?M_leaf_litter:a<26?M_tall_grass:0;
  case taiga:case old_growth_pine_taiga:case old_growth_spruce_taiga:return a<16?M_tall_grass:0;case jungle:case sparse_jungle:case bamboo_jungle:return a<34?M_tall_grass:0;case swamp:return a<12?M_tall_grass:a==14?M_fl_blue:0;case cherry_grove:return a<34?M_fl_pink:a<44?M_tall_grass:0;
  case dark_forest:return a<8?M_tall_grass:a==9?M_mushroom:0;case desert:case badlands:case eroded_badlands:return a<3?M_dead_bush:0;case mushroom_fields:return a<4?M_mushroom:0;case mountains:case wooded_mountains:return a<6?M_tall_grass:0;}
  return 0;}
static int X0,Z0;
static inline int at(int x,int z){int i=x-X0,k=z-Z0;return (i<0||k<0||i>=RN||k>=RN)?-1:k*RN+i;}
static void put(int x,int z,int m,int y,int f){int i=at(x,z);if(i<0||!m)return;RM[i]=m;RH[i]=y;RF[i]=F_STRUCT|f;}
static void inv(int f,BX b,int lx,int lz,int*x,int*z){ /* local to world, vanilla piece facing: 0 N,1 E,2 S,3 W */
  if(f==0){*x=b.x0+lx;*z=b.z1-lz;}else if(f==2){*x=b.x0+lx;*z=b.z0+lz;}else if(f==3){*x=b.x1-lz;*z=b.z0+lx;}else{*x=b.x0+lz;*z=b.z0+lx;}}
static void drawBox(ST*s,PI*p,int fl,int inside){BX b=p->b;int w=b.x1-b.x0+1,d=b.z1-b.z0+1;
  int x0=b.x0>X0?b.x0:X0,z0=b.z0>Z0?b.z0:Z0,x1=b.x1<X0+RN-1?b.x1:X0+RN-1,z1=b.z1<Z0+RN-1?b.z1:Z0+RN-1;
  for(int z=z0;z<=z1;z++)for(int x=x0;x<=x1;x++){int i=x-b.x0,k=z-b.z0,e=i<k?i:k;if(w-1-i<e)e=w-1-i;if(d-1-k<e)e=d-1-k;int m=0,y=b.y0;u32 r=hs(x,z,9);
    int t=p->typ;
    if(t>=100&&t<120){t-=100;m=M_nether_bricks;y=b.y0+(e==0?5:3);if(t==BRIDGE_SPAWNER&&i==w/2&&k==d/2){m=M_spawner;y+=2;}
      if(t==CORRIDOR_NETHER_WART&&e>2&&(i<w/2-1||i>w/2+1)){m=M_nether_wart;}if(t==BRIDGE_CORRIDOR_ENTRANCE&&abs(i-w/2)<2&&abs(k-d/2)<2)m=(i==w/2&&k==d/2)?M_lava:M_nether_bricks;
      if(t==BRIDGE_CROSSING||t==FORTRESS_START){int a=abs(i-w/2)<=2,c=abs(k-d/2)<=2;if(!a&&!c)continue;y=b.y0+3+((a&&abs(i-w/2)==2&&!c)||(c&&abs(k-d/2)==2&&!a)?2:0);}
      if(t==CORRIDOR_TURN_LEFT&&e==1&&i<w/2&&k<d/2&&(r&3)==0)m=M_nether_bricks;}
    else if(t>=120&&t<140){t-=120;static const u8 sb[]={M_stone_bricks,M_stone_bricks,M_stone_bricks,M_mossy_stone_bricks,M_cracked_stone_bricks};m=sb[(r>>4)%5];y=b.y0+(e==0?4:0);
      if(t==SH_LIBRARY&&e>0){int a,c;if(p->rot==1||p->rot==3){a=k;c=i;}else{a=i;c=k;}(void)a;m=M_oak_planks;if(e==1||(c%3==0&&(a<w/2-1||a>w/2+1)&&e>1)){m=M_bookshelf;y+=3;}}
      if(t==SH_PRISON_HALL&&e==2&&((i+k)&1)){m=M_iron_bars;y+=2;}
      if(t==SH_ROOM_CROSSING&&i==w/2&&k==d/2){m=M_stone_bricks;y+=2;}
      if(t==SH_CHEST_CORRIDOR&&0)m=M_chest;}
    else if(t>=140&&t<160){t-=140;if(t==MS_ROOM){m=(r&3)?M_dirt:M_gravel;}else{m=(r&7)<5?M_oak_planks:M_stone;if(t==MS_CORRIDOR){int al=w>d;int c=al?k:i,L=al?i:k;int cw=al?d:w;if(c==cw/2&&(r>>5&3))m=M_rail;else if((L%5)==2&&(c==0||c==cw-1)){m=M_oak_fence;y+=2;}else if((r>>8&31)==0)m=M_cobweb;}else if(t==MS_CROSSING&&e==1&&(i==1||i==w-2)&&(k==1||k==d-2)){m=M_oak_planks;y+=3;}}}
    else switch(t){
      case 1:{int c=e<10?e:10;m=M_sandstone;y=b.y0+c;int a=abs(i-10),g=abs(k-10);
        int lx,lz;{int f=p->rot;if(f==0){lx=i;lz=d-1-k;}else if(f==2){lx=i;lz=k;}else if(f==1){lx=k;lz=i;}else{lx=k;lz=w-1-i;}}
        if(lz<=4&&(lx<=4||lx>=16)){int q=lx<=4?lx:20-lx;m=(q==2&&lz==2)?M_orange_terracotta:M_sandstone;if(q==0||q==4||lz==0||lz==4)m=M_cut_sandstone;y=b.y0+9;}
        if(inside){if(e==0){m=M_sandstone;y=b.y0+3;}else{m=M_cut_sandstone;y=b.y0;if(a==0&&g==0)m=M_blue_terracotta;else if((a+g==1)||(a==g&&a==2)||(a==0&&g==3)||(g==0&&a==3))m=M_orange_terracotta;if((a==2&&g==0)||(g==2&&a==0))m=M_chest;if(e==4&&((i^k)&1)==0){m=M_sandstone;y=b.y0+3;}}}
        break;}
      case 2:{m=(r&7)<3?M_mossy_cobblestone:M_cobblestone;y=b.y0+(e>1?9:e>0?6:4);if(inside&&e>0){y=b.y0;if(e==1&&((i+k)%5==0))m=M_chest;}break;}
      case 3:{m=M_spruce_planks;y=b.y0+5;if(e==0&&(i==0||i==w-1)&&(k==0||k==d-1)){m=M_oak_planks;}if(inside&&e>0){y=b.y0+2;m=M_spruce_planks;if(i==w-2&&k==d/2)m=M_cauldron;else if(i==w-2&&k==d/2+1)m=M_crafting_table;}break;}
      case 4:{int lx=i,lz=k;int cx=abs(2*lx-57)/2;m=((r&7)<2)?M_dark_prismarine:M_prismarine;y=b.y0+1;
        if(e<3)y=b.y0+(e?1:0);int wing=lz<24&&cx>8;if(wing){int q=e<6?e:6;y=b.y0+3+q;m=M_prismarine_bricks;if(e%4==3)m=M_dark_prismarine;}
        if(lz>=20&&cx<=20&&lz<=50){int a=20-cx,c2=lz-20<50-lz?lz-20:50-lz;int q=a<c2?a:c2;y=b.y0+6+q/2*2;if(y>61)y=61;m=(q%4<2)?M_prismarine_bricks:M_prismarine;if(q%8==4&&(i+k)%6==0)m=M_sea_lantern;if(inside&&cx<4&&lz>32&&lz<38){m=M_gold_block;y=b.y0+8;}}
        if(cx<=5&&lz<20)m=M_prismarine_bricks;break;}
      case 5:{int a=abs(i-30),c=abs(k-30);int core=a<=20&&c<=20,arm=(a<=28&&c<=12)||(a<=12&&c<=28);if(!core&&!arm)continue;int q=core?20-(a>c?a:c):0;if(arm){int u=(a<=28&&c<=12)?12-c:0,v=(a<=12&&c<=28)?12-a:0;int o=u>v?u:v;if(o>q)q=o;}
        y=b.y0+10+(q<12?q:12);m=M_dark_oak_planks;if(q==0){m=M_dark_oak_log;y=b.y0+9;}else if(q%5==0)m=M_cobblestone;
        if(inside){y=b.y0+1;m=((i%10)==0||(k%10)==0)?M_dark_oak_planks:M_red_wool;if((i%10)==0||(k%10)==0)y+=4;if((i%10)==5||(k%10)==5)y=b.y0+1;}break;}
      case 6:m=M_chest;y=b.y0;break;
      case 7:{int a=abs(i-2),c=abs(k-2);m=M_sandstone;y=b.y0+1;if(a+c<=1){m=M_water;y=b.y0;}else if(a<2&&c<2){m=M_chiseled_sandstone;y=b.y0+3;}break;}
      case 8:{int a=(i-6)*(i-6)+(k-6)*(k-6);if(a>38)continue;m=a>27?M_smooth_basalt:a>18?M_calcite:inside||1?((r&7)<2?M_glass:M_purpur_block):0;y=b.y0+6;break;}
      case 9:{m=(i==1&&k==1)?M_endportal:M_obsidian;if(i!=1&&k!=1)continue;break;}
    }
    if(m)put(x,z,m,y,fl);}
  if(p->typ==120+SH_PORTAL_ROOM){int x,z;for(int lz=0;lz<16;lz++)for(int lx=0;lx<11;lx++){inv(p->rot,b,lx,lz,&x,&z);int m=0;if(lx>=4&&lx<=6&&lz>=9&&lz<=11)m=M_endportal;else if((lx>=4&&lx<=6&&(lz==8||lz==12))||(lz>=9&&lz<=11&&(lx==3||lx==7)))m=M_eyeframe;else if(lx==5&&lz==6)m=M_spawner;else if((lx==1||lx==9)&&lz>1&&lz<14)m=M_lava;if(m)put(x,z,m,b.y0+(m==M_eyeframe?3:m==M_lava?0:1),fl);}}
  if(p->typ==120+SH_CHEST_CORRIDOR){int x,z;inv(p->rot,b,3,3,&x,&z);put(x,z,M_chest,b.y0+1,fl);}
}
static void drawPiece(ST*s,PI*p,int inside){int fl=s->under?F_UNDER:0;if(p->p<0){drawBox(s,p,fl,inside||s->under);return;}
  PT*t=&PTS[p->p];if(t->kind==1){ /* trees, hay and such */
    const char*n=NAMES+t->name;int y=p->y;if(strstr(n,"pile_hay"))for(int a=-1;a<=1;a++)for(int c=-1;c<=1;c++){if(a&&c)continue;put(p->x+a,p->z+c,M_hay_block,y+1-(a||c),fl);}
    else if(strstr(n,"pile_melon"))put(p->x,p->z,M_melon,y,fl);else if(strstr(n,"pile_pumpkin"))put(p->x,p->z,M_pumpkin,y,fl);else if(strstr(n,"pile_snow"))put(p->x,p->z,M_snow_block,y,fl);else if(strstr(n,"pile_ice"))put(p->x,p->z,M_blue_ice,y,fl);
    else if(strstr(n,"cactus"))put(p->x,p->z,M_cactus,y+1,fl);else if(strstr(n,"flower"))put(p->x,p->z,M_fl_red,y-1,fl);else if(strstr(n,"grass"))put(p->x,p->z,M_tall_grass,y-1,fl);else if(strstr(n,"berry"))put(p->x,p->z,M_berry,y-1,fl);
    else{int m=strstr(n,"acacia")?M_acacia_leaves:strstr(n,"spruce")||strstr(n,"pine")?M_spruce_leaves:strstr(n,"oak")||strstr(n,"tree")?M_oak_leaves:0;if(m)for(int a=-2;a<=2;a++)for(int c=-2;c<=2;c++)if(a*a+c*c<7)put(p->x+a,p->z+c,m,y+5-(a*a+c*c)/3,F_TREE|fl);}
    return;}
  u8*m=MAPS+t->map+((inside||s->under)?t->sx*t->sz*2:0);int wet=0;(void)wet;
  for(int k=0;k<t->sz;k++)for(int i=0;i<t->sx;i++,m+=2){if(!m[0])continue;int a=p->mir?-i:i,c=k;a-=p->pvx;c-=p->pvz;rotp(p->rot,&a,&c);a+=p->pvx+p->x;c+=p->pvz+p->z;int q=at(a,c);if(q<0)continue;
    if(p->dec&&(int)(hs(a,c,p->p)%100)<p->dec)continue;
    int M=m[0];if(p->rigid)put(a,c,M,p->y+m[1]-1,fl);else{int g=RG[q];int w=RM[q]==M_water||(g<62&&(RF[q]&F_WATER));if(w&&M==M_dirt_path)M=s->biome==desert?M_sandstone:s->biome==taiga||s->biome==snowy_tundra?M_spruce_planks:s->biome==savanna?M_oak_planks:M_oak_planks;else if(w&&m[1]<=1)continue;put(a,c,M,(w?62:g)+m[1]-1,fl);}}
}
static int cand[64*5];
static int gather(int dim,u32 mask,ST**o,int max){int n=0;for(int ti=0;ti<(int)sizeof TYPES;ti++){if(!(mask>>ti&1))continue;int t=TYPES[ti];StructureConfig sc;int d=0;if(t!=Stronghold){if(!getStructureConfig(t,MC,&sc))continue;d=sc.dim;}if(d!=dim)continue;
    int R=t==Village||t==Outpost||t==Bastion||t==Trail_Ruins||t==Abandoned_Camp?112:t==Ancient_City||t==Trial_Chambers?150:t==Fortress||t==Stronghold||t==Mineshaft?140:t==End_City?170:t==Monument?32:t==Mansion?70:t==Ocean_Ruin?48:32;
    int k=findIn(ti,X0-R,Z0-R,X0+RN+R,Z0+RN+R,cand,40);static int loc[200];memcpy(loc,cand,k*16);
    for(int i=0;i<k&&n<max;i++){ST*s=build(t,loc[i*4],loc[i*4+1],loc[i*4+2]);if(s->n&&s->b.x1>=X0&&s->b.x0<X0+RN&&s->b.z1>=Z0&&s->b.z0<Z0+RN)o[n++]=s;}}
  return n;}
#define TN 128
/* blocks read from a real world replace the generated ones, column by column */
typedef struct{u16 mat;u8 fl,bio;i16 h,g;}RC; /* fl: 1 there, 2 cut through, 4 floor seen from a cut */
static RC RL[RN*RN];static int USEREAL;
EX(realPtr) RC*realPtr(int on){USEREAL=on;return RL;}
#define F_PAGE 64
#define F_REAL 128
/* for flying: the same land as columns instead of a picture, starting anywhere, with trees as a list */
static int VON,VX,VZ;static u8 GMAT[RN*RN];typedef struct{int x,z,g,top;u8 leaf,kind,r,bio;u32 rnd;}TK;static TK TKS[1200];static int NTK;
/* one 128 x 128 tile of blocks. mode 0 = from above, 1 = cut at height ycut. flags: 1 roofs off, 2 trees, 4 show buried structures */
EX(tileBlocks) void tileBlocks(int dim,int tx,int tz,int mode,int ycut,int flags,u32 mask,u8*out,i16*oh){
  dimReady(dim);X0=tx*TN-OFF;Z0=tz*TN-OFF;if(VON){X0=VX;Z0=VZ;NTK=0;}int inside=flags&1;
  if(dim!=0)mode=dim<0?1:0;
  for(int k=0;k<RN;k++)for(int i=0;i<RN;i++){int x=X0+i,z=Z0+k,q=k*RN+i,m,f=0,h,b;
    if(dim>0){h=topSolid(1,x,z,127,0);b=biomeB(1,x,60,z);if(h<0){m=M_void;h=0;f=0;}else m=M_end_stone;}
    else if(dim<0){b=biomeB(-1,x,ycut,z);h=topSolid(-1,x,z,ycut,0);float n=vn(x,z,9,4);
      if(h<=31){h=31;m=M_lava;f=F_FLOOR;}
      else{m=b==crimson_forest?(n>.7f?M_nether_wart_block:M_crimson_nylium):b==warped_forest?(n>.7f?M_warped_wart_block:M_warped_nylium):b==soul_sand_valley?(n>.45f?M_soul_sand:M_soul_soil):b==basalt_deltas?(n>.5f?M_basalt:M_blackstone):M_netherrack;
        if(h<34&&m==M_netherrack&&n>.5f)m=n>.75f?M_soul_sand:M_gravel;f=F_FLOOR;if(h==ycut){f=F_WALL;m=b==basalt_deltas?M_basalt:M_netherrack;}}}
    else{int top=landTop(x,z),fl=flooded(x,z,top);
      if(mode==1&&top>ycut){h=topSolid(0,x,z,ycut,ycut-40);b=biomeB(0,x,ycut,z);
        if(h==ycut){f=F_WALL;m=ycut<(int)(vn(x,z,6,6)*8)?M_deepslate:M_stone;}
        else{f=F_FLOOR;if(h<ycut-40)h=ycut-40;m=h<(int)(vn(x,z,6,6)*8)?M_deepslate:M_stone;if(h<-54){h=-55;m=M_lava;}
          else if(b==lush_caves)m=vn(x,z,7,7)>.35f?M_moss_block:M_clay;else if(b==dripstone_caves)m=M_dripstone_block;else if(b==deep_dark)m=vn(x,z,8,7)>.4f?M_sculk:M_deepslate;else if(b==sulfur_caves)m=vn(x,z,8,7)>.5f?M_sulfur:M_cinnabar;else if(b==ice_caves)m=vn(x,z,8,7)>.45f?M_packed_ice:M_snow_block;}}
      else{h=top;b=biomeB(0,x,fl?62:top,z);if(b==lush_caves||b==dripstone_caves||b==deep_dark)b=biomeB(0,x,120,z);
        if(fl){f=F_WATER;int dp=62-top;m=M_water;RG[q]=top;if(cold(b)&&b!=snowy_beach&&(b!=frozen_ocean&&b!=deep_frozen_ocean?dp>0:vn(x,z,22,8)>.42f))m=M_ice;
          if(b==swamp||b==mangrove_swamp){if((hs(x,z,11)&31)==0&&m==M_water)m=M_lily_pad;}
          RM[q]=m;RH[q]=top;RB[q]=b;RF[q]=f;continue;}
        m=0;if(h<63&&(b==river||b==ocean||isDeepOcean(b)||b==warm_ocean||b==lukewarm_ocean||b==cold_ocean||b==frozen_ocean))m=bedMat(b,x,z,h);
        if((b==swamp||b==mangrove_swamp)&&h<=62&&vn(x,z,7,12)>.45f){m=M_water;f=F_WATER;h=61;}
        if(h<55)m=M_stone;}
      if(mode==1&&top>ycut){}else if(!m)m=250; /* filled in once the slope is known */
    }
    RM[q]=m;RH[q]=h;RG[q]=h;RB[q]=b;RF[q]=f;}
  for(int k=0;k<RN;k++)for(int i=0;i<RN;i++){int q=k*RN+i;if(dim==0&&RM[q]==250){int a=RH[q],e=0;if(i>1&&i<RN-2&&k>1&&k<RN-2){int g=RH[q+2]-RH[q-2],v=RH[q+2*RN]-RH[q-2*RN];g=abs(g);v=abs(v);e=g>v?g:v;}RM[q]=groundMat(RB[q],X0+i,Z0+k,a,e>=5);}}
  if(VON)memcpy(GMAT,RM,sizeof GMAT);
  static ST*L[48];int n=0;TICK++;n=gather(dim,mask,L,NST-4);
  if(dim==0&&mode==0&&(flags&2)){static const int C=5;
    for(int cz=fd(Z0-4,C);cz<=fd(Z0+RN+4,C);cz++)for(int cx=fd(X0-4,C);cx<=fd(X0+RN+4,C);cx++){u32 r=hs(cx,cz,21);int x=cx*C+(r>>3)%C,z=cz*C+(r>>7)%C;int q=at(x,z);int b,g;
      if(q>=0){b=RB[q];g=RG[q];if((RF[q]&F_WATER)&&b!=mangrove_swamp&&!(b==swamp&&RH[q]>=59))continue;if(RM[q]==M_stone||RM[q]==M_gravel)continue;}else{g=landTop(x,z);if(flooded(x,z,g))continue;b=biomeB(0,x,g,z);}
      if(g<62&&b!=mangrove_swamp)continue;TR t=treeOf(b,r>>12);if((int)(hs(cx,cz,22)&255)>=t.den)continue;int no=0;for(int s=0;s<n&&!no;s++)if(!L[s]->under&&x>=L[s]->b.x0-3&&x<=L[s]->b.x1+3&&z>=L[s]->b.z0-3&&z<=L[s]->b.z1+3)for(int k=0;k<L[s]->n;k++){BX B=L[s]->p[k].b;if(x>=B.x0-t.r-1&&x<=B.x1+t.r+1&&z>=B.z0-t.r-1&&z<=B.z1+t.r+1){no=1;break;}}if(no)continue;
      int R=t.r+((r>>20)&3?0:1);if(t.kind==4||t.kind==2)R=t.r;int H=g+t.h+(int)((r>>22)&3);if(VON){if(NTK<1200)TKS[NTK++]=(TK){x,z,g,H,t.leaf,t.kind,(u8)R,(u8)b,r};continue;}
      for(int c=-R;c<=R;c++)for(int a=-R;a<=R;a++){int d=a*a+c*c;if(d>R*R+R*(t.kind==1?0:1)-(t.kind==1?0:0))continue;if(R>1&&abs(a)==R&&abs(c)==R)continue;if(d>=R*R&&(hs(x+a,z+c,23)&3)==0)continue;int w=at(x+a,z+c);if(w<0)continue;int y=H-(t.kind==1?(int)(sqrtf(d)*2.4f):t.kind==3?(d>4):d/4);if(y<=RG[w])continue;if((RF[w]&F_TREE)&&RH[w]>=y)continue;RM[w]=t.leaf;RH[w]=y;RF[w]=F_TREE;}}
    for(int k=0;k<RN;k++)for(int i=0;i<RN;i++){int q=k*RN+i;if(RF[q])continue;if(RM[q]!=M_grass_block&&RM[q]!=M_sand&&RM[q]!=M_red_sand&&RM[q]!=M_mycelium)continue;int p=plantOf(RB[q],hs(X0+i,Z0+k,31));if(p)RM[q]=p;}}
  for(int pass=0;pass<2;pass++)for(int i=0;i<n;i++){ST*s=L[i];if((s->under?0:1)!=pass)continue;if(s->under&&mode==0&&dim==0&&!(flags&4))continue;
    if(mode==1&&dim==0&&(s->b.y0>ycut+30||s->b.y1<ycut-30)&&!s->under)continue;
    for(int k=0;k<s->n;k++){BX B=s->p[k].b;if(B.x1<X0||B.x0>=X0+RN||B.z1<Z0||B.z0>=Z0+RN)continue;drawPiece(s,&s->p[k],inside);}}
  if(dim>0&&X0<128&&X0>-256&&Z0<128&&Z0>-256){ /* the ten obsidian towers and the way out */
    uint64_t r;setSeed(&r,SEED);int64_t key=nextLong(&r)&65535;setSeed(&r,key);int a[10];for(int i=0;i<10;i++)a[i]=i;for(int i=10;i>1;i--){int k=nextInt(&r,i);int t=a[i-1];a[i-1]=a[k];a[k]=t;}
    for(int i=0;i<10;i++){double an=2*(-3.141592653589793+0.3141592653589793*i);int cx=(int)floor(42*cos(an)),cz=(int)floor(42*sin(an)),R=2+a[i]/3,H=76+a[i]*3;for(int z=-R;z<=R;z++)for(int x=-R;x<=R;x++)if(x*x+z*z<=R*R+1)put(cx+x,cz+z,(!x&&!z)?M_glowstone:M_obsidian,H,0);}
    for(int z=-3;z<=3;z++)for(int x=-3;x<=3;x++)if(x*x+z*z<=12)put(x,z,(!x&&!z)?M_obsidian:x*x+z*z<=6?M_endportal:M_obsidian,63,0);}
  if(USEREAL)for(int q=0;q<RN*RN;q++){RC*c=&RL[q];if(!(c->fl&1))continue;RM[q]=c->mat&255;RF[q]=F_REAL|F_STRUCT|(c->mat>255?F_PAGE:0)|(c->fl&2?F_WALL:0)|(c->fl&4?F_FLOOR:0);RH[q]=c->h;RG[q]=c->g;RB[q]=c->bio;}
  if(VON)return;
  /* light from the north-west, real cast shadows */
  for(int k=0;k<TN;k++)for(int i=0;i<TN;i++){int q=(k+OFF)*RN+i+OFF;int f=RF[q],m=(RF[q]&F_PAGE)?-1:RM[q],wat=m==M_water||m==M_lily_pad||(m==M_ice&&(f&F_WATER));int h=wat&&!(f&F_STRUCT)?62:RH[q];
    #define HH(Q) ((RF[Q]&F_WATER)&&!(RF[Q]&F_STRUCT)?62:RH[Q])
    float s=128;int d=h-HH(q-RN-1),dn=h-HH(q-RN),dw=h-HH(q-1);float g=(d+dn*.5f+dw*.5f);if(g>5)g=5;if(g<-5)g=-5;s+=g*8;
    int sh=0;for(int st=1;st<=15;st++){int hh=HH(q-st*(RN+1));if(hh-h>st*1.15f+.4f){sh=1;break;}}
    if(sh)s*=.68f;int ed=HH(q+RN)-h,ee=HH(q+1)-h;if(ed>0||ee>0)s*=.93f;
    if(wat&&!(f&F_STRUCT)){int dp=62-RG[q];if(m==M_water)s=128-(dp>24?24:dp)*2.6f+(vn(X0+i+OFF,Z0+k+OFF,6,40)-.5f)*8;if(sh)s*=.8f;}
    if((f&F_REAL)&&m==M_water){int dp=RH[q]-RG[q];s=128-(dp>24?24:dp)*2.6f+(vn(X0+i+OFF,Z0+k+OFF,6,40)-.5f)*8;if(sh)s*=.8f;}
    if(dim==0&&mode==0&&!wat){float up=(h-70)*.10f;s+=up>9?9:up;}
    if(f&F_WALL)s=128+(vn(X0+i+OFF,Z0+k+OFF,5,41)-.5f)*10;if(f&F_FLOOR){int dd=ycut-h;s-=dd>40?52:dd*1.3f;if(f&F_REAL)s=s*1.12f+6;else if(dim==0)s=s*1.5f+22;}
    if(m==M_lava)s=140;if(s<18)s=18;if(s>250)s=250;u8*o=out+(k*TN+i)*4;o[0]=RM[q];o[1]=(u8)s;o[2]=RB[q];o[3]=f;if(oh)oh[k*TN+i]=(f&F_WATER)&&!(f&F_STRUCT)?62:RH[q];}
}
static u32 SOL[RN*RN*4];
static int VP[12];
EX(vox) int*vox(int dim,int x0,int z0,int trees,u32 mask){VON=1;VX=x0;VZ=z0;int ur=USEREAL;USEREAL=0;tileBlocks(dim,fd(x0+8,TN),fd(z0+8,TN),0,dim<0?100:0,trees?2:0,mask,0,0);USEREAL=ur;VON=0;
  VP[0]=(int)RM;VP[1]=(int)RB;VP[2]=(int)RF;VP[3]=(int)RH;VP[4]=(int)RG;VP[5]=(int)GMAT;VP[6]=(int)TKS;VP[7]=NTK;VP[8]=(int)SOL;
  if(dim){ /* the Nether and the End are not a surface: which of the 128 heights are rock */
    memset(SOL,0,sizeof SOL);int w=dim>0?8:4,ch=dim>0?4:8,ny=128/ch;
    for(int cz=fd(z0,w);cz<=fd(z0+RN-1,w);cz++)for(int cx=fd(x0,w);cx<=fd(x0+RN-1,w);cx++){static double v[4][34];for(int k=0;k<4;k++){COL*c=col(dim,cx+(k&1),cz+(k>>1));for(int i=0;i<=ny;i++)v[k][i]=(dim>0&&i>32)?-1:cval(c,i);}
      for(int i=0;i<ny;i++){int any=0,all=1;for(int k=0;k<4;k++)for(int j=0;j<2;j++){if(v[k][i+j]>0)any=1;else all=0;}if(!any)continue;
        for(int lz=0;lz<w;lz++)for(int lx=0;lx<w;lx++){int X=cx*w+lx-x0,Z=cz*w+lz-z0;if(X<0||Z<0||X>=RN||Z>=RN)continue;u32*o=SOL+(Z*RN+X)*4;
          for(int r=0;r<ch;r++){if(!all){double d=lerp3(lx/(double)w,r/(double)ch,lz/(double)w,v[0][i],v[1][i],v[0][i+1],v[1][i+1],v[2][i],v[3][i],v[2][i+1],v[3][i+1]);if(d<=0)continue;}int y=i*ch+r;o[y>>5]|=1u<<(y&31);}}}}}
  return VP;}
#define BN 256
/* one 256 x 256 tile of biomes, 1<<ls blocks per pixel. y<999 = biome at that height */
static float HM[(BN+1)*(BN+1)];
EX(tileBiome) void tileBiome(int dim,int ls,int tx,int tz,int y,u8*out){dimReady(dim);int st=1<<ls;int q=st>>2;
  if(dim==0){int cave=y<999;LASTC=y;
    for(int k=0;k<=BN;k++)for(int i=0;i<=BN;i++){int qx=(tx*BN+i-1)*q+q/2,qz=(tz*BN+k-1)*q+q/2;double h;int id=surfId(qx,qz,&h);HM[k*(BN+1)+i]=h;if(!i||!k)continue;u8*o=out+((k-1)*BN+i-1)*4;
      o[0]=id;o[2]=h<62?(u8)(h<2?60:62-h):0;}
    for(int k=0;k<BN;k++)for(int i=0;i<BN;i++){int p=(k+1)*(BN+1)+i+1;float a=HM[p]<62?62:HM[p],b=HM[p-BN-2]<62?62:HM[p-BN-2];float g=(a-b)*(ls<=2?9.f:ls==4?3.2f:1.3f);if(g>46)g=46;if(g<-46)g=-46;g+=(a-68)*.14f;u8*o=out+(k*BN+i)*4;if(cave)g*=.35f;o[1]=(u8)(128+g);o[3]=1;}
LASTC=999;
  }else if(dim<0){for(int k=0;k<BN;k++)for(int i=0;i<BN;i++){int id=getBiomeAt(&NE.g,4,(tx*BN+i)*q+q/2,0,(tz*BN+k)*q+q/2);u8*o=out+(k*BN+i)*4;o[0]=id<0?0:id;o[1]=128;o[2]=0;o[3]=1;}}
  else if(ls>=4){Range r={st,tx*BN,tz*BN,BN,BN,0,1};int*c=allocCache(&EN.g,r);if(!c)return;genBiomes(&EN.g,c,r);
    for(int k=0;k<BN*BN;k++){int id=c[k];u8*o=out+k*4;int land=id!=small_end_islands;o[0]=id<0?0:id;o[1]=id==end_highlands?142:id==end_barrens?112:id==small_end_islands?128:128;o[2]=land?0:255;o[3]=1;}
    free(c);if(ls==4&&tx>=-1&&tx<=0&&tz>=-1&&tz<=0)for(int k=0;k<BN;k++)for(int i=0;i<BN;i++){int x=tx*BN+i,z=tz*BN+k;if(x*x+z*z>70*70)continue;float e=getEndHeightNoise(&EN.g.en,x*2,z*2,0);if(e<=-22.5f)out[(k*BN+i)*4+2]=255;}
    else{}
  }
  else{for(int k=0;k<BN;k++){int bz=(tz*BN+k)*4+2;if((k&1)){memcpy(out+k*BN*4,out+(k-1)*BN*4,BN*4);continue;}int lc=1<<30,id=0;for(int i=0;i<BN;i++){int bx=(tx*BN+i)*4+2;u8*o=out+(k*BN+i)*4;if(i&1){memcpy(o,o-4,4);continue;}
      if(fd(bx,16)!=lc){lc=fd(bx,16);id=getBiomeAt(&EN.g,16,lc,0,fd(bz,16));}o[0]=id<0?0:id;
      float e=getEndHeightNoise(&EN.g.en,fd(bx,8),fd(bz,8),0);int land=e>-22.5;float s=land?118+(e+22)*.32f:128;o[1]=s>200?200:(u8)s;o[2]=land?0:255;o[3]=1;}}}
}
EX(biomeAt) int biomeAt(int dim,int x,int y,int z){dimReady(dim);return dim==0&&y>=999?surfId(x>>2,z>>2,0):getBiomeAt(G(dim),4,x>>2,fd(y,4),z>>2);}
EX(heightAt) int heightAt(int x,int z){return landTop(x,z);}
static void clearCaches(void){for(int i=0;i<1<<CB;i++)COLS[i].ok=0;memset(BC,0,sizeof BC);}
EX(ffAt) int ffAt(int x,int z){return firstFree(x,z);}
EX(findBiome) int findBiome(int dim,int id,int cx,int cz,int r0,int r1,int step,int y,int*out){dimReady(dim);
  for(int r=r0;r<=r1;r++)for(int i=-r;i<=r;i++)for(int s=0;s<4;s++){if(r&&(s>1)&&(i==-r||i==r))continue;if(!r&&s)continue;int x=s==0?i:s==1?i:s==2?-r:r,z=s==0?-r:s==1?r:i;x=cx+x*step;z=cz+z*step;
    int b=dim==0?(y<999?getBiomeAt(&OW.g,4,x>>2,fd(y,4),z>>2):surfId(x>>2,z>>2,0)):getBiomeAt(G(dim),4,x>>2,0,z>>2);if(b==id){out[0]=x;out[1]=z;return 1;}}
  return 0;}
EX(spawn) void spawn(int*out){Pos p=getSpawn(&OW.g);out[0]=p.x;out[1]=p.z;}
EX(biomeName) const char*biomeName(int id){return biome2str(MC,id);}
EX(slime) int slime(int x,int z){return isSlimeChunk(SEED,x,z);}
