/* Reads a real Minecraft Java world (1.18 and newer) and keeps what the map needs. Used by the page, and by tools/seedscope/export.mjs */
var ssWorld=(()=>{
const TD=new TextDecoder();
const pipe=async(b,s)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer());
const ZL=globalThis.ssZlib,inflate=(b,f)=>ZL?ZL.inf(b,f):pipe(b,new DecompressionStream(f)),deflate=b=>ZL?ZL.def(b):pipe(b,new CompressionStream('deflate-raw'));
/* NBT: longs come back as BigInt, long lists as a view [bytes, offset, count] */
class N{constructor(u){this.u=u;this.v=new DataView(u.buffer,u.byteOffset,u.byteLength);this.o=0}
 str(){const n=this.v.getUint16(this.o);this.o+=2;const s=TD.decode(this.u.subarray(this.o,this.o+n));this.o+=n;return s}
 val(t){const v=this.v;let n,o;switch(t){case 1:return v.getInt8(this.o++);case 2:o=this.o;this.o+=2;return v.getInt16(o);case 3:o=this.o;this.o+=4;return v.getInt32(o);case 4:o=this.o;this.o+=8;return v.getBigInt64(o);case 5:o=this.o;this.o+=4;return v.getFloat32(o);case 6:o=this.o;this.o+=8;return v.getFloat64(o);
  case 7:n=v.getInt32(this.o);o=this.o+4;this.o=o+n;return this.u.subarray(o,o+n);case 8:return this.str();case 9:{const e=v.getInt8(this.o++);n=v.getInt32(this.o);this.o+=4;const a=[];for(let i=0;i<n;i++)a.push(this.val(e));return a}
  case 10:{const d={};for(;;){const e=v.getInt8(this.o++);if(!e)return d;const k=this.str();d[k]=this.val(e)}}case 11:n=v.getInt32(this.o);o=this.o+4;this.o=o+n*4;return[0,o,n];case 12:n=v.getInt32(this.o);o=this.o+4;this.o=o+n*8;return[1,o,n]}throw Error('nbt '+t)}
 skip(t){const v=this.v;let n;switch(t){case 1:this.o++;return;case 2:this.o+=2;return;case 3:case 5:this.o+=4;return;case 4:case 6:this.o+=8;return;case 7:this.o+=4+v.getInt32(this.o);return;case 8:this.o+=2+v.getUint16(this.o);return;
  case 9:{const e=v.getInt8(this.o++);n=v.getInt32(this.o);this.o+=4;for(let i=0;i<n;i++)this.skip(e);return}case 10:for(;;){const e=v.getInt8(this.o++);if(!e)return;this.o+=2+v.getUint16(this.o);this.skip(e)}case 11:this.o+=4+4*v.getInt32(this.o);return;case 12:this.o+=4+8*v.getInt32(this.o);return}throw Error('nbt '+t)}
 root(want){const t=this.v.getInt8(this.o++);if(t!==10)throw Error('not nbt');this.str();if(!want)return this.val(10);const d={};for(;;){const e=this.v.getInt8(this.o++);if(!e)return d;const k=this.str();if(want[k]){if(e===9&&want[k]===2){d[k]=this.o;this.skip(e)}else d[k]=this.val(e)}else this.skip(e)}}}
const readDat=async b=>{const u=new Uint8Array(b);return new N(u[0]===31?await inflate(u,'gzip'):u).root()};
const WATER=new Set(['water','bubble_column','kelp','kelp_plant','seagrass','tall_seagrass']);
const HOST={nether_quartz_ore:'netherrack',nether_gold_ore:'netherrack',ancient_debris:'netherrack'};
const DIMS=[{d:0,re:/(^|\/)(dimensions\/minecraft\/overworld\/)?region\/r\.(-?\d+)\.(-?\d+)\.mca$/,no:/DIM-?1\/|the_nether|the_end/,y0:-64,h:384},{d:-1,re:/(dimensions\/minecraft\/the_nether|DIM-1)\/region\/r\.(-?\d+)\.(-?\d+)\.mca$/,y0:0,h:256},{d:1,re:/(dimensions\/minecraft\/the_end|DIM1)\/region\/r\.(-?\d+)\.(-?\d+)\.mca$/,y0:0,h:256}];
/* cfg.map: block name -> picture (-1 = small thing that is left out), cfg.rgb(picture, biome) -> [r,g,b]
   full: ticks a chunk was lived in before every block of it is kept, else only its top */
const build=async(files,cfg,on=()=>{},stop=()=>false)=>{
 const by=n=>files.filter(f=>n.test(f.path)),lv=by(/(^|\/)level\.dat$/).sort((a,b)=>a.path.length-b.path.length)[0];if(!lv)throw Error('nolevel');
 const root=lv.path.slice(0,-9),F=files.filter(f=>f.path.startsWith(root)).map(f=>({...f,path:f.path.slice(root.length)}));
 const L=(await readDat(await lv.read())).Data;let seed=null;const gs=F.find(f=>f.path==='data/minecraft/world_gen_settings.dat');if(gs){const g=await readDat(await gs.read());seed=(g.data||g).seed}else if(L.WorldGenSettings)seed=L.WorldGenSettings.seed;else if(L.RandomSeed!==undefined)seed=L.RandomSeed;if(seed===null||seed===undefined)throw Error('noseed');
 const head={seed:String(seed),name:L.LevelName||'My world',ver:(L.Version&&L.Version.Name)||'',at:Date.now(),pal:['air'],bio:[],tiles:[],base:{}};if(cfg.pal){head.pal=cfg.pal.slice();head.bio=cfg.bio.slice()}const pi=new Map(head.pal.map((n,i)=>[n,i])),bi=new Map(head.bio.map((n,i)=>[n,i])),blobs=[];let off=0;const put=b=>{const o=off;blobs.push(b);off+=b.length;return[o,b.length]};
 const pid=n=>{let i=pi.get(n);if(i===undefined){i=head.pal.length;head.pal.push(n);pi.set(n,i)}return i};
 const PL=F.filter(f=>/^(players\/data|playerdata)\/[0-9a-f-]{36}\.dat$/.test(f.path)).sort((a,b)=>(b.time||0)-(a.time||0))[0];if(PL)try{const p=await readDat(await PL.read());head.you={x:Math.floor(p.Pos[0]),y:Math.floor(p.Pos[1]),z:Math.floor(p.Pos[2]),d:/nether/.test(p.Dimension)?-1:/end/.test(p.Dimension)?1:0}}catch(e){}
 const ids=n=>{n=n.replace(/^minecraft:/,'');if(WATER.has(n))return pid('water');const m=cfg.map[n];if(n==='cave_air'||n==='void_air'||m===-1||m===0)return 0;return cfg.pal&&!pi.has(n)?pi.get('stone'):pid(n)};
 const isOre=n=>/_ore$|^ancient_debris$/.test(n);const host=n=>HOST[n]||(n.startsWith('deepslate_')?'deepslate':'stone');
 /* the game only writes an entities file next to places it really loaded, so the rest is never opened */
 const jobs=[];for(const D of DIMS)for(const f of F){const m=D.re.exec(f.path);if(!m||(D.no&&D.no.test(f.path))||f.size<20000)continue;const e=f.path.replace(/region\/(r\.[^/]+)$/,'entities/$1'),g=F.find.call(F,q=>q.path===e);if(!g||!g.size)continue;jobs.push({D,f,x:+m[m.length-2],z:+m[m.length-1]})}
 jobs.sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z));if(cfg.part){const[a,b]=cfg.part;const l=jobs.splice(0);jobs.push(...l.filter((_,i)=>i%b===a))}let bad=0,done=0,kept=0;const hot={};const oreC=[];
 for(const J of jobs){if(stop())throw Error('stop');const{D}=J;let buf;try{buf=new Uint8Array(await J.f.read())}catch(e){bad++;continue}const V=new DataView(buf.buffer,buf.byteOffset,buf.byteLength),T=new Map();
  const one=async i=>{const s=(V.getUint32(i*4)>>>8)*4096;if(!s||s+5>buf.length)return;const n=V.getUint32(s),c=buf[s+4];if(c<1||c>3||s+4+n>buf.length){bad++;return}let u=buf.subarray(s+5,s+4+n);try{if(c!==3)u=await inflate(u,c===1?'gzip':'deflate')}catch(e){bad++;return}
   const nb=new N(u),r=nb.root({InhabitedTime:1,status:1,Status:1,sections:2});if(!/full$/.test(r.status||r.Status||'')||!r.sections)return;const t=Number(r.InhabitedTime||0n);if(t<1)return;const full=t>cfg.full;if(D.d<0&&!full)return;
   nb.o=r.sections;const S=nb.val(9),X=J.x*32+i%32,Z=J.z*32+(i>>5);if(!(hot[D.d]&&hot[D.d][0]>=t))hot[D.d]=[t,X*16+8,Z*16+8];
   const secs=new Array(D.h/16).fill(null),bios=new Array(D.h/16).fill(null);
   for(const q of S){const k=(q.Y*16-D.y0)/16;if(k<0||k>=secs.length||!q.block_states)continue;const P=q.block_states.palette.map(p=>ids(typeof p==='string'?p:p.id||p.Name||p['']||'air')),d=q.block_states.data;
    if(!d||!d[2])secs[k]=P[0];else{const bits=Math.max(4,32-Math.clz32(P.length-1)),per=Math.floor(64/bits),mk=(1<<bits)-1,a=new Uint16Array(4096),v=nb.v;let o=d[1],w=0;for(let y=0;y<d[2]&&w<4096;y++,o+=8){const hi=v.getUint32(o),lo=v.getUint32(o+4);for(let j=0,sh=0;j<per&&w<4096;j++,sh+=bits){const x=sh>=32?hi>>>(sh-32):sh+bits<=32?lo>>>sh:(lo>>>sh)|(hi<<(32-sh));a[w++]=P[x&mk]}}secs[k]=a}
    if(q.biomes){const bp=q.biomes.palette.map(b=>{b=(typeof b==='string'?b:b['']||'').replace(/^minecraft:/,'');let i=bi.get(b);if(i===undefined){i=head.bio.length;head.bio.push(b);bi.set(b,i)}return i}),bd=q.biomes.data;if(!bd||!bd[2])bios[k]=bp[0];else{const bits=Math.max(1,32-Math.clz32(bp.length-1)),per=Math.floor(64/bits),a=new Uint8Array(64);for(let w=0;w<64;w++){const o=bd[1]+Math.floor(w/per)*8,sh=(w%per)*bits,x=sh>=32?nb.v.getUint32(o)>>>(sh-32):(nb.v.getUint32(o+4)>>>sh)|(sh?nb.v.getUint32(o)<<(32-sh):0);a[w]=bp[x&((1<<bits)-1)]}bios[k]=a}}}
   const C={full,X,Z,bio:new Uint8Array(256),top:new Uint16Array(256),y:new Int16Array(256),dep:new Uint8Array(256),cnt:new Uint16Array(256),idx:[],len:[]},wat=pi.get('water');
   for(let c=0;c<256;c++){let ty=-999,ti=0,dp=0,inW=0,last=-1,run=0,n=0,above=0;const col=[];
    for(let k=secs.length-1;k>=0;k--){const a=secs[k];if(a===null||typeof a==='number'){const v=a||0;for(let j=0;j<16;j++)col.push(v);continue}for(let y=15;y>=0;y--)col.push(a[y*256+c])}
    for(let j=0;j<col.length;j++){let v=col[j];if(v){const nm=head.pal[v];if(oreC[v]===undefined)oreC[v]=isOre(nm)?pid(host(nm)):0;if(oreC[v]&&(j?col[j-1]:0)!==0&&(col[j+1]||0)!==0)v=oreC[v]}
     if(v&&ty<-900&&!(D.d<0)){ty=D.y0+D.h-1-j;ti=v;inW=v===wat?1:0}if(inW){if(v===wat)dp=Math.min(255,dp+1);else inW=0}
     if(full){if(v===last)run++;else{if(run){C.idx.push(last);C.len.push(run);n++}last=v;run=1}}else if(ty>-900&&!inW)break}
    if(full){C.idx.push(last);C.len.push(run);n++}C.cnt[c]=n;C.top[c]=ti;C.y[c]=ty;C.dep[c]=dp;const by_=ty<-900?(D.d<0?90:64):ty,bk=Math.max(0,Math.min(bios.length-1,(by_-D.y0)>>4)),b=bios[bk];C.bio[c]=b===null?0:typeof b==='number'?b:b[(((by_-D.y0)&15)>>2)*16+(c>>6)*4+((c&15)>>2)]}
   kept++;const tk=(X>>3)+','+(Z>>3);if(!T.has(tk))T.set(tk,new Array(64).fill(null));T.get(tk)[(Z&7)*8+(X&7)]=C};
  for(let i=0;i<1024;i+=32){const a=[];for(let j=0;j<32;j++)a.push(one(i+j).catch(e=>{bad++;if(cfg.log)cfg.log(e)}));await Promise.all(a)}
  for(const[k,cs]of T){const[tx,tz]=k.split(',').map(Number),st=new Uint8Array(64),P=[st];let nf=0,ns=0;cs.forEach((c,i)=>{if(c){st[i]=c.full?2:1;c.full?nf++:ns++}});const all=cs.filter(Boolean),su=all.filter(c=>!c.full),fu=all.filter(c=>c.full);const pl=(l,g,two=1)=>{let n=0;for(const c of l)n+=g(c).length;const a=new Uint8Array(n),b=two?new Uint8Array(n):null;let o=0;for(const c of l)for(const v of g(c)){a[o]=v&255;if(b)b[o]=v>>8&255;o++}P.push(a);b&&P.push(b)};
   pl(all,c=>c.bio,0);pl(all,c=>c.top);pl(all,c=>c.y);pl(all,c=>c.dep,0);pl(fu,c=>c.cnt);pl(fu,c=>c.idx);pl(fu,c=>c.len);let n=0;for(const a of P)n+=a.length;const R=new Uint8Array(n);let o=0;for(const a of P){R.set(a,o);o+=a.length}const[a,b]=put(await deflate(R));let pv=[0,0];
   if(D.d>=0){const I=new Uint8Array(32*32*4);for(let z=0;z<32;z++)for(let x=0;x<32;x++){const c=cs[(z>>2)*8+(x>>2)];if(!c)continue;let r=0,g=0,e=0,m=0;for(const[u,w]of[[0,0],[2,1],[1,3],[3,2]]){const q=((z&3)*4+w)*16+(x&3)*4+u;if(c.y[q]<-900)continue;const t=cfg.map[head.pal[c.top[q]]];const k=cfg.rgb(t===undefined?cfg.map.stone:t,head.bio[c.bio[q]]);let s=1;if(c.dep[q])s=1-Math.min(24,c.dep[q])*.02;else{const h2=(q&15)&&q>15?c.y[q-17]:c.y[q];s=1+Math.max(-4,Math.min(4,c.y[q]-h2))*.07}r+=k[0]*s;g+=k[1]*s;e+=k[2]*s;m++}if(m)I.set([Math.min(255,r/m),Math.min(255,g/m),Math.min(255,e/m),255],(z*32+x)*4)}pv=put(await deflate(I))}
   head.tiles.push([D.d,tx,tz,a,b,pv[0],pv[1],nf,ns])}
  done++;on(done/jobs.length,kept)}
 for(const d in hot)head.base[d]={x:hot[d][1],z:hot[d][2],h:+(hot[d][0]/72000).toFixed(1)};head.kept=kept;head.bad=bad;if(!kept)throw Error('empty');return{head,blobs}};
const pack=({head,blobs})=>{const j=new TextEncoder().encode(JSON.stringify(head)),h=new Uint8Array(12);h.set(new TextEncoder().encode('SEEDWRLD'));new DataView(h.buffer).setUint32(8,j.length);return[h,j,...blobs]};
const open=async b=>{const h=new Uint8Array(await b.slice(0,12).arrayBuffer());if(TD.decode(h.subarray(0,8))!=='SEEDWRLD')throw Error('notours');const n=new DataView(h.buffer).getUint32(8);return{head:JSON.parse(TD.decode(await b.slice(12,12+n).arrayBuffer())),body:b.slice(12+n)}};
/* one saved tile back into columns */
const unpack=async b=>{const R=await inflate(b,'deflate-raw');let o=64,na=0,nf=0;const st=R.subarray(0,64),pos=new Int32Array(64).fill(-1),fp=new Int32Array(64).fill(-1);for(let i=0;i<64;i++)if(st[i]){pos[i]=na++;if(st[i]===2)fp[i]=nf++}const A=na*256,B=nf*256;const g=n=>{const a=R.subarray(o,o+n);o+=n;return a},g2=n=>{const a=g(n),b=g(n),r=new Uint16Array(n);for(let i=0;i<n;i++)r[i]=a[i]|b[i]<<8;return r};
 const t={st,pos,fp,bio:g(A),top:g2(A)};t.y=new Int16Array(g2(A).buffer);t.dep=g(A);const cnt=g2(B);t.at=new Uint32Array(B+1);for(let i=0;i<B;i++)t.at[i+1]=t.at[i]+cnt[i];const n=t.at[B];t.idx=g2(n);t.len=g2(n);return t};
return{build,pack,open,unpack,inflate,readDat}})();
