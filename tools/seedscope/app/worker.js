let E,V,H,outP,hP,iP,names=null,ready=false,token=0;
const w=()=>0;
/* ---- blocks of a real world ---- */
let RW=null,db=null;const DB=()=>db||(db=new Promise((r,j)=>{const q=indexedDB.open('seedscope',1);q.onupgradeneeded=()=>{q.result.createObjectStore('tiles');q.result.createObjectStore('worlds')};q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)}));
const TC=new Map();const rtile=async(d,x,z)=>{const k=d+'/'+x+'/'+z;if(!RW.has.has(k))return null;let t=TC.get(k);if(t){TC.delete(k);TC.set(k,t);return t}const o=await DB(),b=await new Promise(r=>{const q=o.transaction('tiles').objectStore('tiles').get(RW.key+'/'+k);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)});if(!b)return null;t=await ssWorld.unpack(b);TC.set(k,t);if(TC.size>9)TC.delete(TC.keys().next().value);return t};
const fillReal=(m,ts,nm)=>{const X0=m.x*128-16,Z0=m.z*128-16,p=E.realPtr(1),u=new Uint16Array(E.memory.buffer,p,144*144*4),b8=new Uint8Array(E.memory.buffer,p,144*144*8),i16=new Int16Array(E.memory.buffer,p,144*144*4);b8.fill(0);const D=m.dim,y1=D===0?319:255,inside=m.flags&1&&D===0&&!m.mode,cutM=m.mode||D<0,R=RW;
 for(let k=0;k<144;k++)for(let i=0;i<144;i++){const x=X0+i,z=Z0+k,t=ts[(k>=16?2:0)+(i>=16?1:0)];if(!t)continue;const lx=x&127,lz=z&127,ci=(lz>>4)*8+(lx>>4);if(t.pos[ci]<0)continue;const c=(lz&15)*16+(lx&15),a=t.pos[ci]*256+c,q=k*144+i;let n=t.top[a],h=t.y[a],g=h-t.dep[a],f=1;const f0=t.fp[ci];
  let cy=999;if(cutM)cy=m.y;else if(inside&&f0>=0&&h>-900){const l=E.heightAt(x,z);if(h>l+2)cy=l+2}
  if(D<0||(h>cy)){if(f0<0)continue;let j=t.at[f0*256+c];const e=t.at[f0*256+c+1];let y=y1;while(j<e&&y-t.len[j]>=cy){y-=t.len[j];j++}if(j>=e)continue;
   if(t.idx[j]){n=t.idx[j];h=Math.min(cy,y);if(n===R.water)g=y-t.len[j];else{g=h;if(!inside&&R.nat[n])f|=2}}else{y-=t.len[j];j++;if(j>=e||y-(D<0?0:-64)<0){n=0;h=D<0?0:-64;g=h}else{n=t.idx[j];h=y;g=n===R.water?y-t.len[j]:y;if(!inside)f|=4}}}
  if(!n||h<-900){n=0;h=D>0?0:h<-900?-64:h;g=h}
  u[q*4]=n?R.mats[n]:R.void;b8[q*8+2]=f;b8[q*8+3]=R.bio[t.bio[a]];i16[q*4+2]=h;i16[q*4+3]=g;if(nm&&k>=16&&i>=16)nm[(k-16)*128+i-16]=n+1}};
onmessage=async e=>{const m=e.data;try{
 if(m.op==='init'){const r=await WebAssembly.instantiate(m.mod,{wasi_snapshot_preview1:{fd_close:w,fd_fdstat_get:w,fd_seek:w,fd_write:w,proc_exit:w}});E=(r.instance||r).exports;E._initialize();
  const d=new Uint8Array(m.data),p=E.alloc(d.length);new Uint8Array(E.memory.buffer,p,d.length).set(d);E.loadData(p);outP=E.alloc(256*256*4);hP=E.alloc(128*128*2);iP=E.alloc(4*9*900+64);ready=true;postMessage({op:'ready'});return}
 if(m.op==='real'){if(m.token!==token)return;TC.clear();RW=m.r;return}
 if(m.op==='import'){const r=await ssWorld.build(m.files.map(f=>({path:f.p,size:f.f.size,time:f.f.lastModified,read:()=>f.f.arrayBuffer()})),ssCfg(m.M,m.GT,m.WT,m.MAP),(p,k)=>postMessage({op:'prog',p,k}));postMessage({op:'done',head:r.head,file:new Blob(ssWorld.pack(r))});return}
 if(m.op==='world'){token=m.token;RW=null;E.setWorld(m.ver,m.lo,m.hi);const n={};for(let i=0;i<256;i++){const q=E.biomeName(i);if(q){const b=new Uint8Array(E.memory.buffer,q,48);let s='';for(let k=0;k<48&&b[k];k++)s+=String.fromCharCode(b[k]);if(s)n[i]=s}}postMessage({op:'names',names:n,token});return}
 if(m.token!==token){postMessage({op:'skip',id:m.id});return}
 const I=()=>new Int32Array(E.memory.buffer,iP,9*900);
 if(m.op==='tile'){
  if(m.l===0){let r=null,ts=null;if(RW){ts=[];for(const[a,b]of[[-1,-1],[0,-1],[-1,0],[0,0]])ts.push(await rtile(m.dim,m.x+a,m.z+b));if(m.token!==token){postMessage({op:'skip',id:m.id});return}if(ts.some(Boolean)&&RW){r=new Uint16Array(16384);fillReal(m,ts,r)}else ts=null}if(!ts)E.realPtr(0);E.tileBlocks(m.dim,m.x,m.z,m.mode,m.y,m.flags,m.mask>>>0,outP,hP);const a=new Uint8Array(E.memory.buffer,outP,65536).slice(),h=new Int16Array(E.memory.buffer,hP,16384).slice();postMessage({id:m.id,a,h,r},r?[a.buffer,h.buffer,r.buffer]:[a.buffer,h.buffer])}
  else{E.tileBiome(m.dim,m.l,m.x,m.z,m.y,outP);const a=new Uint8Array(E.memory.buffer,outP,262144).slice();postMessage({id:m.id,a},[a.buffer])}return}
 if(m.op==='find'){const o={};for(const t of m.types){const n=E.findIn(t,m.x0,m.z0,m.x1,m.z1,iP,1500);o[t]=Array.from(I().subarray(0,n*4))}postMessage({id:m.id,o});return}
 if(m.op==='detail'){const n=E.detail(m.t,m.x,m.z,m.b,iP,900);postMessage({id:m.id,p:Array.from(I().subarray(0,n*9)),eyes:m.t===19?E.eyes(m.x,m.z):-1});return}
 if(m.op==='spawn'){E.spawn(iP);const i=I();postMessage({id:m.id,x:i[0],z:i[1]});return}
 if(m.op==='probe'){const b=E.biomeAt(m.dim,m.x,m.y,m.z);postMessage({id:m.id,b,h:m.dim===0?E.heightAt(m.x,m.z):0});return}
 if(m.op==='nearS'){let best=[];for(let R=1024;R<=m.max&&best.length<m.n;R*=2){const n=E.findIn(m.t,m.x-R,m.z-R,m.x+R,m.z+R,iP,2000),i=I();const l=[];for(let k=0;k<n;k++)l.push([i[k*4],i[k*4+1],i[k*4+2],i[k*4+3]]);
   for(const q of l)q.d=Math.hypot(q[0]-m.x,q[1]-m.z);const u=l.filter(q=>(q.d<=R||R*2>m.max)&&(!m.v||q[3]&m.v));u.sort((a,b)=>a.d-b.d);best=u.slice(0,m.n).map(q=>[...q,Math.round(q.d)])}postMessage({id:m.id,l:best});return}
 if(m.op==='nearB'){const ys=m.ys||[999];let r=null;const i=()=>I();out:for(const[st,a,b]of[[32,0,60],[96,20,90],[320,27,140]]){for(let q=a;q<b;q+=10){for(const y of ys)if(E.findBiome(m.dim,m.b,m.x,m.z,q,Math.min(b,q+9),st,y,iP)){r=[i()[0],i()[1],y];break out}}}postMessage({id:m.id,r});return}
}catch(err){postMessage({op:'err',id:m.id,msg:String(err&&err.stack||err)})}};
