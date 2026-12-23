let E,V,H,outP,hP,iP,names=null,ready=false,token=0;
const w=()=>0;
onmessage=async e=>{const m=e.data;try{
 if(m.op==='init'){const r=await WebAssembly.instantiate(m.mod,{wasi_snapshot_preview1:{fd_close:w,fd_fdstat_get:w,fd_seek:w,fd_write:w,proc_exit:w}});E=(r.instance||r).exports;E._initialize();
  const d=new Uint8Array(m.data),p=E.alloc(d.length);new Uint8Array(E.memory.buffer,p,d.length).set(d);E.loadData(p);outP=E.alloc(256*256*4);hP=E.alloc(128*128*2);iP=E.alloc(4*9*900+64);ready=true;postMessage({op:'ready'});return}
 if(m.op==='world'){token=m.token;E.setWorld(m.ver,m.lo,m.hi);const n={};for(let i=0;i<256;i++){const q=E.biomeName(i);if(q){const b=new Uint8Array(E.memory.buffer,q,48);let s='';for(let k=0;k<48&&b[k];k++)s+=String.fromCharCode(b[k]);if(s)n[i]=s}}postMessage({op:'names',names:n,token});return}
 if(m.token!==token){postMessage({op:'skip',id:m.id});return}
 const I=()=>new Int32Array(E.memory.buffer,iP,9*900);
 if(m.op==='tile'){
  if(m.l===0){E.tileBlocks(m.dim,m.x,m.z,m.mode,m.y,m.flags,m.mask>>>0,outP,hP);const a=new Uint8Array(E.memory.buffer,outP,65536).slice(),h=new Int16Array(E.memory.buffer,hP,16384).slice();postMessage({id:m.id,a,h},[a.buffer,h.buffer])}
  else{E.tileBiome(m.dim,m.l,m.x,m.z,m.y,outP);const a=new Uint8Array(E.memory.buffer,outP,262144).slice();postMessage({id:m.id,a},[a.buffer])}return}
 if(m.op==='find'){const o={};for(const t of m.types){const n=E.findIn(t,m.x0,m.z0,m.x1,m.z1,iP,1500);o[t]=Array.from(I().subarray(0,n*4))}postMessage({id:m.id,o});return}
 if(m.op==='detail'){const n=E.detail(m.t,m.x,m.z,m.b,iP,900);postMessage({id:m.id,p:Array.from(I().subarray(0,n*9)),eyes:m.t===19?E.eyes(m.x,m.z):-1});return}
 if(m.op==='spawn'){E.spawn(iP);const i=I();postMessage({id:m.id,x:i[0],z:i[1]});return}
 if(m.op==='probe'){const b=E.biomeAt(m.dim,m.x,m.y,m.z);postMessage({id:m.id,b,h:m.dim===0?E.heightAt(m.x,m.z):0});return}
 if(m.op==='nearS'){let best=[];for(let R=1024;R<=m.max&&best.length<m.n;R*=2){const n=E.findIn(m.t,m.x-R,m.z-R,m.x+R,m.z+R,iP,2000),i=I();const l=[];for(let k=0;k<n;k++)l.push([i[k*4],i[k*4+1],i[k*4+2],i[k*4+3]]);
   for(const q of l)q.d=Math.hypot(q[0]-m.x,q[1]-m.z);const u=l.filter(q=>(q.d<=R||R*2>m.max)&&(!m.v||q[3]&m.v));u.sort((a,b)=>a.d-b.d);best=u.slice(0,m.n).map(q=>[...q,Math.round(q.d)])}postMessage({id:m.id,l:best});return}
 if(m.op==='nearB'){const ys=m.ys||[999];let r=null;const i=()=>I();out:for(const[st,a,b]of[[32,0,60],[96,20,90],[320,27,140]]){for(let q=a;q<b;q+=10){for(const y of ys)if(E.findBiome(m.dim,m.b,m.x,m.z,q,Math.min(b,q+9),st,y,iP)){r=[i()[0],i()[1],y];break out}}}postMessage({id:m.id,r});return}
}catch(err){postMessage({op:'err',id:m.id,msg:String(err&&err.stack||err)})}};
