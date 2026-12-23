#include "finders.h"
#include "generator.h"
static Generator g;static int M;
void W(int mc,uint64_t s,int d){M=mc;setupGenerator(&g,mc,0);applySeed(&g,d,s);}
int B(int x,int y,int z){return getBiomeAt(&g,4,x,y,z);}
int S(int t,int rx,int rz,int*o){Pos p;if(!getStructurePos(t,M,g.seed,rx,rz,&p))return 0;o[0]=p.x;o[1]=p.z;return isViableStructurePos(t,&g,p.x,p.z,0)&&isViableStructureTerrain(t,&g,p.x,p.z);}
int SH(int n,int*o){StrongholdIter i;initFirstStronghold(&i,M,g.seed);for(int k=0;k<n;k++){nextStronghold(&i,&g);o[k*2]=i.pos.x;o[k*2+1]=i.pos.z;}return n;}
