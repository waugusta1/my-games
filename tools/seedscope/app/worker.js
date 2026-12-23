let E,V,H,outP,hP,iP,names=null,ready=false,token=0;
const w=()=>0;
/* ---- blocks of a real world ---- */
let RW=null,db=null;const DB=()=>db||(db=new Promise((r,j)=>{const q=indexedDB.open('seedscope',1);q.onupgradeneeded=()=>{q.result.createObjectStore('tiles');q.result.createObjectStore('worlds')};q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)}));
const TC=new Map();const rtile=async(d,x,z)=>{const k=d+'/'+x+'/'+z;if(!RW.has.has(k))return null;let t=TC.get(k);if(t){TC.delete(k);TC.set(k,t);return t}const o=await DB(),b=await new Promise(r=>{const q=o.transaction('tiles').objectStore('tiles').get(RW.key+'/'+k);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)});if(!b)return null;t=await ssWorld.unpack(b);t.f2=RW&&RW.sm?ssWorld.flat(t,RW.sm):t;TC.set(k,t);if(TC.size>10)TC.delete(TC.keys().next().value);return t};
const fillReal=(m,ts,nm)=>{const X0=m.x*128-16,Z0=m.z*128-16,p=E.realPtr(1),u=new Uint16Array(E.memory.buffer,p,144*144*4),b8=new Uint8Array(E.memory.buffer,p,144*144*8),i16=new Int16Array(E.memory.buffer,p,144*144*4);b8.fill(0);const D=m.dim,y1=D===0?319:255,inside=m.flags&1&&D===0&&!m.mode,cutM=m.mode||D<0,R=RW;
 for(let k=0;k<144;k++)for(let i=0;i<144;i++){const x=X0+i,z=Z0+k,t=ts[(k>=16?2:0)+(i>=16?1:0)];if(!t)continue;const lx=x&127,lz=z&127,ci=(lz>>4)*8+(lx>>4);if(t.pos[ci]<0)continue;const c=(lz&15)*16+(lx&15),a=t.pos[ci]*256+c,q=k*144+i;let n=t.top[a],h=t.y[a],g=h-t.dep[a],f=1;const f0=t.fp[ci];
  let cy=999;if(cutM)cy=m.y;else if(inside&&f0>=0&&h>-900){const l=E.heightAt(x,z);if(h>l+2)cy=l+2}
  if(D<0||(h>cy)){if(f0<0)continue;const F=t.f2;let j=F.at[f0*256+c];const e=F.at[f0*256+c+1];let y=y1;while(j<e&&y-F.len[j]>=cy){y-=F.len[j];j++}if(j>=e)continue;
   if(F.idx[j]){n=F.idx[j];h=Math.min(cy,y);if(n===R.water)g=y-F.len[j];else{g=h;if(!inside&&R.nat[n])f|=2}}else{y-=F.len[j];j++;if(j>=e||y-(D<0?0:-64)<0){n=0;h=D<0?0:-64;g=h}else{n=F.idx[j];h=y;g=n===R.water?y-F.len[j]:y;if(!inside)f|=4}}}
  if(!n||h<-900){n=0;h=D>0?0:h<-900?-64:h;g=h}
  u[q*4]=n?R.mats[n]:R.void;b8[q*8+2]=f;b8[q*8+3]=R.bio[t.bio[a]];i16[q*4+2]=h;i16[q*4+3]=g;if(nm&&k>=16&&i>=16)nm[(k-16)*128+i-16]=n+1}};
/* ---- land for flying: fill the blocks of one tile and eight round it, then ssMesh draws them ---- */
let VC=null,VX=null,VM=null;
const LOGS={oak_leaves:'oak_log',birch_leaves:'birch_log',spruce_leaves:'spruce_log',jungle_leaves:'jungle_log',acacia_leaves:'acacia_log',dark_oak_leaves:'dark_oak_log',mangrove_leaves:'mangrove_log',cherry_leaves:'cherry_log',pale_oak_leaves:'pale_oak_log',orange_poplar_leaves:'poplar_log',red_poplar_leaves:'poplar_log',yellow_poplar_leaves:'poplar_log',azalea_leaves:'oak_log',flowering_azalea_leaves:'oak_log',red_mushroom_block:'mushroom_stem',brown_mushroom_block:'mushroom_stem'};
const tops=(t,c,y1)=>{let j=t.at[c],y=y1;const e=t.at[c+1];while(j<e&&!t.idx[j])y-=t.len[j++];return j>=e?-999:y};
const vmesh=async m=>{const D=m.dim,X0=m.x*128-8,Z0=m.z*128-8,N=144,NN=N*N;let ts=null;if(RW&&m.real){ts=[];for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)ts.push(await rtile(D,m.x+a,m.z+b));if(m.token!==token)return null;if(!ts.some(Boolean))ts=null}
 const R=RW,d=VX.def,g=VX.gdef,NM=n=>VC.M[n]?VC.M[n][0]:'',y1=D===0?319:255;if(ts&&!R.df)R.df=R.pal.map(n=>d(n));const DF=ts?R.df:null,Df=VX.DEF;
 const at=(x,z)=>{if(!ts)return null;const t=ts[(z<8?0:z<136?1:2)*3+(x<8?0:x<136?1:2)];if(!t)return null;const lx=x+X0&127,lz=z+Z0&127,ci=(lz>>4)*8+(lx>>4);return t.pos[ci]<0?null:[t,ci,(lz&15)*16+(lx&15)]};
 let need=!ts;const kind=new Uint8Array(NN),yt=new Int16Array(NN),bio=new Uint8Array(NN);let lo=999,hi=-999;
 if(ts)for(let z=0;z<N;z++)for(let x=0;x<N;x++){const q=at(x,z),c=z*N+x;if(!q){need=1;continue}const[t,ci,k]=q,a=t.pos[ci]*256+k,f=t.fp[ci];bio[c]=R.bio[t.bio[a]];if(f<0){need=1;kind[c]=1;yt[c]=t.y[a];if(t.y[a]>hi)hi=t.y[a]}else{kind[c]=2;const y=tops(t,f*256+k,y1);yt[c]=t.y[a];if(y>hi)hi=y;if(D>=0&&t.y[a]>-900)lo=Math.min(lo,t.y[a]-t.dep[a])}}
 let P=null,RM,RB,RF,RH,RG,GM,SOL,TK,nt=0;if(need){const vp=E.vox(D,X0,Z0,m.trees,m.mask>>>0);P=new Int32Array(E.memory.buffer,vp,12);const B=E.memory.buffer;RM=new Uint8Array(B,P[0],NN);RB=new Uint8Array(B,P[1],NN);RF=new Uint8Array(B,P[2],NN);RH=new Int16Array(B,P[3],NN);RG=new Int16Array(B,P[4],NN);GM=new Uint8Array(B,P[5],NN);nt=P[7];TK=[new Int32Array(B,P[6],nt*6),new Uint8Array(B,P[6],nt*24)];SOL=new Uint32Array(B,P[8],NN*4);
  for(let c=0;c<NN;c++){if(kind[c]===2)continue;if(!kind[c]){bio[c]=RB[c];hi=Math.max(hi,RH[c],D===0?62:0)}if(D===0){const gy=kind[c]?Math.min(RG[c],yt[c]):RG[c];if(gy<lo)lo=gy}}if(D===0)for(let i=0;i<nt;i++)hi=Math.max(hi,TK[0][i*6+3]+1)}
 let y0=0;if(D===0)y0=m.deep?-64:Math.max(-64,Math.min(lo,60)-24);if(D<0)hi=Math.max(hi,127);if(D>0)hi=Math.max(hi,70);const H=Math.min(D===0?320:256,hi+3)-y0;const A=VM.alloc(H);
 const col=(c,a,b,id)=>{if(a<y0)a=y0;for(let i=(a-y0)*NN+c,e=(Math.min(b,y0+H-1)-y0)*NN+c;i<=e;i+=NN)A[i]=id},one=(c,y,id)=>{if(y>=y0&&y<y0+H)A[(y-y0)*NN+c]=id};
 const dirt=d('dirt'),stone=d('stone'),deep=d('deepslate'),water=d('water'),lava=d('lava'),sand=d('sand'),grav=d('gravel'),grass=d('grass_block'),snowb=d('snow_block'),sst=d('sandstone'),bed=d('bedrock'),ends=d('end_stone'),farm=d('farmland');
 const body=(c,y,id)=>{const n=Df[id].n;one(c,y,id);const s=id===grass||/^(podzol|mycelium|dirt|coarse_dirt|snow_block|mud|moss_block|#)/.test(n)&&id!==stone?dirt:id===sand?sst:/terracotta|red_sand/.test(n)?d('terracotta'):id===grav?stone:id===stone?stone:dirt;col(c,Math.max(1,y-3),y-1,s);col(c,1,y-4,stone);col(c,-64,0,deep);one(c,-64,bed)};
 const isP=id=>Df[id].k===5||Df[id].k===6;
 for(let z=0;z<N;z++)for(let x=0;x<N;x++){const c=z*N+x,kd=kind[c];
  if(kd===2){const[t,ci,k]=at(x,z),f=t.fp[ci]*256+k;let y=y1;for(let j=t.at[f];j<t.at[f+1];j++){const n=t.len[j],id=t.idx[j];if(id)col(c,y-n+1,y,DF[id]);y-=n;if(y<y0)break}continue}
  if(D===0){const gy=RG[c],wet=RF[c]&16&&!(RF[c]&8);let gm=GM[c]===250||!GM[c]?grass:g(GM[c]);if(isP(gm)||Df[gm].k===3||Df[gm].k===0)gm=wet?(gy<48?grav:sand):grass;
   if(kd===1){const[t,ci,k]=at(x,z),a=t.pos[ci]*256+k,y=t.y[a];if(y<-900)continue;const id=DF[t.top[a]],df=Df[id],w=t.dep[a];if(w){const b=y-w;body(c,b,b<48?grav:sand);col(c,b+1,y,water);if(id!==water)one(c,y,id);continue}
     if(df.lv||/_log|_wood/.test(df.n)){const G_=Math.min(gy,y-2);body(c,G_,isP(gm)?grass:gm);if(df.lv)col(c,Math.max(G_+2,y-2),y,id);else col(c,G_+1,y,id);continue}
     if(isP(id)||df.k===4){one(c,y,id);body(c,y-1,/^(wheat|carrots|potatoes|beetroots)/.test(df.n)?farm:isP(id)?grass:gy>=y-2?dirt:id);if(df.k===4&&y-gy>2&&!df.cn&&df.lo)col(c,gy,y-1,d(df.n.split('|')[0].replace(/_(stairs|slab)$/,'_planks').replace(/^(cobblestone|stone_brick|sandstone)_planks$/,'cobblestone')));continue}
     body(c,y,id);if(y-gy>3&&!/grass|dirt|stone|sand|snow|gravel|andesite|diorite|granite|podzol/.test(df.n))col(c,gy,y-1,id);continue}
   if(RF[c]&8){const h=RH[c],id=g(RM[c]),k=Df[id].k;body(c,gy,k===5&&/wheat|carrot|potato|beet/.test(Df[id].n)?farm:gm===grass&&h>gy?dirt:gm);if(RF[c]&16||gy<62&&h<=62)col(c,gy+1,62,water);if(h>gy){if(k===1||k===2)col(c,gy+1,h,id);else{one(c,h,id);if(h-1>gy)col(c,gy+1,h-1,dirt)}}else one(c,h,k===1||k===4||k===2?id:gm);continue}
   if(wet){body(c,gy,gm);col(c,gy+1,62,water);const n=NM(RM[c]);if(n==='ice')one(c,62,d('ice'));if(n==='lily_pad')one(c,63,d('lily_pad'));continue}
   body(c,gy,gm);if(RM[c]!==GM[c]&&GM[c]!==250||isP(g(RM[c]))){const id=g(RM[c]);if(isP(id))one(c,gy+1,id)}continue}
  /* Nether and End */
  if(kd===1&&D>0){const[t,ci,k]=at(x,z),a=t.pos[ci]*256+k,y=t.y[a];if(y>-900){let b=y;while(b>0&&y-b<18+((x*7^z*3)&3))b--;col(c,b,y-1,ends);one(c,y,DF[t.top[a]])}continue}
  let up=0;const b=D<0?NM_B(bio[c]):'';for(let y=127;y>=0;y--){const s=SOL[c*4+(y>>5)]>>>(y&31)&1;if(s){let id=ends;if(D<0){id=y>123||y<3?bed:b==='basalt_deltas'?(up?d('blackstone'):d('basalt')):b==='soul_sand_valley'?(up?d('soul_sand'):d('soul_soil')):up&&y>31?(b==='crimson_forest'?d('crimson_nylium'):b==='warped_forest'?d('warped_nylium'):d('netherrack')):d('netherrack')}one(c,y,id);up=0}else{up=1;if(D<0&&y<=31)one(c,y,lava)}}
  if(RF[c]&8){const h=RH[c],id=g(RM[c]);if(D>0){let y=h;while(y>0&&!(SOL[c*4+(y>>5)]>>>(y&31)&1)&&h-y<90)y--;col(c,h-y<90?y:h-2,h,id)}else col(c,h-2,h,id)}}
 /* trees: only where the real world is not known */
 for(let i=0;i<nt&&D===0;i++){const x=TK[0][i*6]-X0,z=TK[0][i*6+1]-Z0,gy=TK[0][i*6+2],top=TK[0][i*6+3],lf=TK[1][i*24+16],kd=TK[1][i*24+17],rr=TK[1][i*24+18],rn=TK[0][i*6+5]>>>0;const n=NM(lf),id=g(lf),lg=d(LOGS[n]||n);const inb=x>=0&&z>=0&&x<N&&z<N;if(inb&&kind[z*N+x])continue;
  const put=(a,y,b,v)=>{const X=x+a,Z=z+b;if(X<0||Z<0||X>=N||Z>=N)return;const c=Z*N+X;if(kind[c]||y<y0||y>=y0+H)return;const j=(y-y0)*NN+c;if(!A[j]||isP(A[j]))A[j]=v};
  if(kd===4||kd===2){for(let y=gy+1;y<=(kd===4?Math.min(top,gy+3):top);y++)put(0,y,0,id);continue}
  if(n==='packed_ice'){for(let y=gy-1;y<=top;y++){const q=Math.ceil((1-(y-gy)/(top-gy+1))*2.4);for(let a=-q;a<=q;a++)for(let b=-q;b<=q;b++)if(a*a+b*b<=q*q)put(a,y,b,id)}continue}
  for(let y=gy+1;y<top;y++){put(0,y,0,lg);if(n==='dark_oak_leaves'||n==='pale_oak_leaves'||rr>3&&kd===1){put(1,y,0,lg);put(0,y,1,lg);put(1,y,1,lg)}}
  if(kd===1){const low=gy+3+(top-gy>12?((top-gy)*.4|0):0);let q=0,w=0;for(let y=top;y>=low;y--){const r=Math.min(rr,q);for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(!(r&&Math.abs(a)===r&&Math.abs(b)===r))put(a,y,b,id);if(q>=(w+1)){w++;q=Math.max(1,w-1);if(w>=rr)w=rr-1}else q++}continue}
  const cap=/mushroom/.test(n);for(let y=0;y<(kd===3?2:4);y++){const r=kd===3?(y?rr:rr-1):cap?(y?rr:rr-1):y<2?Math.max(1,rr-1):rr;for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const e=Math.abs(a)===r&&Math.abs(b)===r;if(cap&&y&&!(Math.abs(a)===r||Math.abs(b)===r))continue;if(e&&(r>2||!y||((rn>>(a+b+8))&1)||cap))continue;if(rr>2&&a*a+b*b>r*r+1)continue;put(a,top-y,b,id)}}}
 if(m.holes)for(const k of m.holes){const[x,y,z]=k.split(',').map(Number),a=x-X0,b=z-Z0;if(a>=0&&b>=0&&a<N&&b<N)one(b*N+a,y,0)}
 VM.tints(new Set([VX.G('grass_block'),VX.X('gside')]));const r=VM.mesh(H,y0,bio,D<0,m.deep||D!==0);r.y0=y0;r.H=H;r.deep=m.deep||D!==0;return r};
let NM_B=b=>names2[b]||'';let names2={};
const vname=async m=>{if(RW&&m.real){const t=await rtile(m.dim,m.x>>7,m.z>>7);if(t){const lx=m.x&127,lz=m.z&127,ci=(lz>>4)*8+(lx>>4),f=t.fp[ci],c=(lz&15)*16+(lx&15);if(f>=0){let y=m.dim===0?319:255;for(let j=t.at[f*256+c];j<t.at[f*256+c+1];j++){y-=t.len[j];if(m.y>y)return t.idx[j]?RW.pal[t.idx[j]]:''}}else if(t.pos[ci]>=0){const a=t.pos[ci]*256+c;if(t.y[a]===m.y)return RW.pal[t.top[a]]}}}return''};
__RED__
onmessage=async e=>{const m=e.data;try{
 if(m.op==='init'){const r=await WebAssembly.instantiate(m.mod,{wasi_snapshot_preview1:{fd_close:w,fd_fdstat_get:w,fd_seek:w,fd_write:w,proc_exit:w}});E=(r.instance||r).exports;E._initialize();
  const d=new Uint8Array(m.data),p=E.alloc(d.length);new Uint8Array(E.memory.buffer,p,d.length).set(d);E.loadData(p);outP=E.alloc(256*256*4);hP=E.alloc(128*128*2);iP=E.alloc(4*9*900+64);ready=true;postMessage({op:'ready'});return}
 if(m.op==='real'){if(m.token!==token)return;TC.clear();RW=m.r;if(RW&&VC){VX=ssVox(VC.M,VC.MAP);VM=ssMesh(VX);VX.def.v2=RW.v===2;RW.df=null}return}
 if(m.op==='vx'){if(VX)return;VC=m;VX=ssVox(m.M,m.MAP);VM=ssMesh(VX);if(RW)VX.def.v2=RW.v===2;return}
 if(m.op==='vxoff'){VM=ssMesh(VX);TC.clear();return}
 if(m.op==='import'){const r=await ssWorld.build(m.files.map(f=>({path:f.p,size:f.f.size,time:f.f.lastModified,read:()=>f.f.arrayBuffer()})),ssCfg(m.M,m.GT,m.WT,m.MAP),(p,k)=>postMessage({op:'prog',p,k}));postMessage({op:'done',head:r.head,file:new Blob(ssWorld.pack(r))});return}
 if(m.op==='world'){token=m.token;RW=null;E.setWorld(m.ver,m.lo,m.hi);const n={};for(let i=0;i<256;i++){const q=E.biomeName(i);if(q){const b=new Uint8Array(E.memory.buffer,q,48);let s='';for(let k=0;k<48&&b[k];k++)s+=String.fromCharCode(b[k]);if(s)n[i]=s}}names2=n;postMessage({op:'names',names:n,token});return}
 if(m.token!==token){postMessage({op:'skip',id:m.id});return}
 const I=()=>new Int32Array(E.memory.buffer,iP,9*900);
 if(m.op==='tile'){
  if(m.l===0){let r=null,ts=null;if(RW){ts=[];for(const[a,b]of[[-1,-1],[0,-1],[-1,0],[0,0]])ts.push(await rtile(m.dim,m.x+a,m.z+b));if(m.token!==token){postMessage({op:'skip',id:m.id});return}if(ts.some(Boolean)&&RW){r=new Uint16Array(16384);fillReal(m,ts,r)}else ts=null}if(!ts)E.realPtr(0);E.tileBlocks(m.dim,m.x,m.z,m.mode,m.y,m.flags,m.mask>>>0,outP,hP);const a=new Uint8Array(E.memory.buffer,outP,65536).slice(),h=new Int16Array(E.memory.buffer,hP,16384).slice();postMessage({id:m.id,a,h,r},r?[a.buffer,h.buffer,r.buffer]:[a.buffer,h.buffer])}
  else{E.tileBiome(m.dim,m.l,m.x,m.z,m.y,outP);const a=new Uint8Array(E.memory.buffer,outP,262144).slice();postMessage({id:m.id,a},[a.buffer])}return}
 if(m.op==='mesh'){const r=await vmesh(m);if(!r){postMessage({op:'skip',id:m.id});return}r.id=m.id;postMessage(r,[r.buf.buffer,r.bits.buffer,r.wet.buffer,r.ht.buffer]);return}
 if(m.op==='power'){postMessage({id:m.id,r:await power(m)});return}
 if(m.op==='simoff'){sim=null;return}
 if(m.op==='name'){postMessage({id:m.id,n:await vname(m)});return}
 if(m.op==='find'){const o={};for(const t of m.types){const n=E.findIn(t,m.x0,m.z0,m.x1,m.z1,iP,1500);o[t]=Array.from(I().subarray(0,n*4))}postMessage({id:m.id,o});return}
 if(m.op==='detail'){const n=E.detail(m.t,m.x,m.z,m.b,iP,900);postMessage({id:m.id,p:Array.from(I().subarray(0,n*9)),eyes:m.t===19?E.eyes(m.x,m.z):-1});return}
 if(m.op==='spawn'){E.spawn(iP);const i=I();postMessage({id:m.id,x:i[0],z:i[1]});return}
 if(m.op==='probe'){const b=E.biomeAt(m.dim,m.x,m.y,m.z);postMessage({id:m.id,b,h:m.dim===0?E.heightAt(m.x,m.z):0});return}
 if(m.op==='nearS'){let best=[];for(let R=1024;R<=m.max&&best.length<m.n;R*=2){const n=E.findIn(m.t,m.x-R,m.z-R,m.x+R,m.z+R,iP,2000),i=I();const l=[];for(let k=0;k<n;k++)l.push([i[k*4],i[k*4+1],i[k*4+2],i[k*4+3]]);
   for(const q of l)q.d=Math.hypot(q[0]-m.x,q[1]-m.z);const u=l.filter(q=>(q.d<=R||R*2>m.max)&&(!m.v||q[3]&m.v));u.sort((a,b)=>a.d-b.d);best=u.slice(0,m.n).map(q=>[...q,Math.round(q.d)])}postMessage({id:m.id,l:best});return}
 if(m.op==='nearB'){const ys=m.ys||[999];let r=null;const i=()=>I();out:for(const[st,a,b]of[[32,0,60],[96,20,90],[320,27,140]]){for(let q=a;q<b;q+=10){for(const y of ys)if(E.findBiome(m.dim,m.b,m.x,m.z,q,Math.min(b,q+9),st,y,iP)){r=[i()[0],i()[1],y];break out}}}postMessage({id:m.id,r});return}
}catch(err){postMessage({op:'err',id:m.id,msg:String(err&&err.stack||err)})}};
