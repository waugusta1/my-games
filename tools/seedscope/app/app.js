(()=>{'use strict';
const $=q=>document.querySelector(q),META=__META__,M=META.m.concat(Array(256-META.m.length).fill(null),META.p),MAP=(()=>{const o={};for(const l of META.b.split(';')){const[i,n]=l.split(':');for(const k of n.split(','))o[k]=+i}return o})(),NM=META.n,INF=META.i;
const h2=c=>[parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)];
/* ---------- what can be on the map ---------- */
// name, plural, dimension, metres between them, colour of the plate, buried
const ST=[['Village','Villages',0,544,'c98b4a'],['Desert pyramid','Desert pyramids',0,512,'d9c27a'],['Jungle temple','Jungle temples',0,512,'5f8a4a'],['Witch hut','Witch huts',0,512,'6b5a8a'],['Igloo','Igloos',0,512,'a9cfe6'],['Pillager outpost','Pillager outposts',0,512,'6a5a4a'],['Woodland mansion','Woodland mansions',0,1280,'5a3d24'],['Ocean monument','Ocean monuments',0,512,'4f9a8a'],['Ocean ruin','Ocean ruins',0,320,'6f8f8c'],['Shipwreck','Shipwrecks',0,384,'8a6540'],['Buried treasure','Buried treasure',0,170,'d9b23c',1],['Ruined portal','Ruined portals',0,640,'8a3fd0'],['Ancient city','Ancient cities',0,384,'1f5a63',1],['Trial chambers','Trial chambers',0,544,'c4714d',1],['Trail ruins','Trail ruins',0,544,'9a6b52',1],['Abandoned camp','Abandoned camps',0,592,'d07a4a'],['Mineshaft','Mineshafts',0,250,'8a744f',1],['Desert well','Desert wells',0,900,'cdbb80'],['Amethyst geode','Amethyst geodes',0,110,'9a6bd0',1],['Stronghold','Strongholds',0,1400,'4b7f63',1],['Nether fortress','Nether fortresses',-1,432,'5a1c22'],['Bastion remnant','Bastion remnants',-1,432,'3a3340'],['Ruined portal','Ruined portals',-1,640,'8a3fd0'],['End city','End cities',1,320,'b07fb8'],['End gateway','End gateways',1,500,'2a2f4a']];
const DEFON=0xffffff&~(1<<16|1<<18|1<<10|1<<17);
const VERS=[[11,'26.4'],[10,'26.3'],[9,'26.2'],[8,'26.1'],[7,'1.21.5 to 1.21.11'],[6,'1.21.4'],[5,'1.21.2 and 1.21.3'],[4,'1.21 and 1.21.1'],[3,'1.20'],[2,'1.19.4'],[1,'1.19 to 1.19.3'],[0,'1.18'],[111,'Bedrock (land and biomes only)']];
const vName=v=>(VERS.find(x=>x[0]===v)||VERS[0])[1],isBE=()=>W.v===111;
const BC={ocean:'2b5fc4',deep_ocean:'234a9e',warm_ocean:'3db7d6',lukewarm_ocean:'3a94d2',deep_lukewarm_ocean:'2f74b0',cold_ocean:'2f55b8',deep_cold_ocean:'26458f',frozen_ocean:'8fb0ea',deep_frozen_ocean:'6f8fd0',plains:'8ab04c',sunflower_plains:'a7b83f',snowy_plains:'eef4f5',ice_spikes:'c3e3f2',desert:'dfcf98',swamp:'5f7146',mangrove_swamp:'4c7a3a',forest:'4f8a34',flower_forest:'7fae52',birch_forest:'7ba254',dark_forest:'35581f',old_growth_birch_forest:'8bb062',old_growth_pine_taiga:'5e6f3a',old_growth_spruce_taiga:'4f6440',taiga:'4b7350',snowy_taiga:'b9d0c9',savanna:'b3aa55',savanna_plateau:'a89c58',windswept_hills:'7d9470',windswept_gravelly_hills:'8d9088',windswept_forest:'5d8054',windswept_savanna:'c2a75a',jungle:'2f8a1c',sparse_jungle:'5da23a',bamboo_jungle:'74a52a',badlands:'c9682f',eroded_badlands:'e08243',wooded_badlands:'a9743a',meadow:'74b46a',cherry_grove:'e7a8c4',grove:'c9dcda',snowy_slopes:'dfeaee',frozen_peaks:'b9d3ea',jagged_peaks:'dbe3ea',stony_peaks:'9ba19a',river:'3a72d6',frozen_river:'a5bff0',beach:'e6dba6',snowy_beach:'e9ecdc',stony_shore:'8e9190',mushroom_fields:'a07f98',pale_garden:'a7aea4',dappled_forest:'cf7c30',deep_dark:'0f3b44',dripstone_caves:'8a6a55',lush_caves:'6ba23a',sulfur_caves:'d3c33c',ice_caves:'8fd0f0',nether_wastes:'8a2f2a',soul_sand_valley:'6b5a49',crimson_forest:'b3202a',warped_forest:'1f8f84',basalt_deltas:'5f5c66',the_end:'d7da98',end_highlands:'dfe2a4',end_midlands:'cfd28c',end_barrens:'bdc07c',small_end_islands:'10101c'};
const GT={desert:'bfb755',savanna:'bfb755',savanna_plateau:'bfb755',windswept_savanna:'bfb755',swamp:'6a7039',jungle:'59c93c',sparse_jungle:'64c73f',bamboo_jungle:'59c93c',taiga:'86b783',old_growth_pine_taiga:'86b87f',old_growth_spruce_taiga:'86b783',snowy_taiga:'80b497',snowy_plains:'80b497',dark_forest:'507a32',badlands:'90814d',wooded_badlands:'90814d',eroded_badlands:'90814d',cherry_grove:'b6db61',meadow:'83bb6d',pale_garden:'778272',mangrove_swamp:'8db127',forest:'79c05a',flower_forest:'79c05a',birch_forest:'88bb67',old_growth_birch_forest:'88bb67',windswept_hills:'8ab689',windswept_forest:'8ab689',windswept_gravelly_hills:'8ab689',grove:'80b497',stony_shore:'8ab689',river:'8eb971',mushroom_fields:'55c93f',dappled_forest:'a3a84a'};
const WT={warm_ocean:'43d5ee',lukewarm_ocean:'45adf2',deep_lukewarm_ocean:'45adf2',cold_ocean:'3d57d6',deep_cold_ocean:'3d57d6',frozen_ocean:'3938c9',deep_frozen_ocean:'3938c9',frozen_river:'3938c9',swamp:'617b64',mangrove_swamp:'3a7a6a',cherry_grove:'5db7ef',meadow:'3f7ad8',pale_garden:'76889d',snowy_taiga:'3d57d6',snowy_beach:'3d57d6',lush_caves:'3f76e4'};
const CAVE=['lush_caves','dripstone_caves','deep_dark','sulfur_caves','ice_caves'],NETH=['nether_wastes','soul_sand_valley','crimson_forest','warped_forest','basalt_deltas'],ENDB=['the_end','end_highlands','end_midlands','end_barrens','small_end_islands'];
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1),pretty=s=>cap((s||'').replace(/_/g,' '));
const BN={the_end:'Main End island',small_end_islands:'Small End islands',end_highlands:'End highlands',end_midlands:'End midlands',end_barrens:'End barrens',nether_wastes:'Nether wastes'};
const bName=s=>BN[s]||pretty(s);
const MN={fl_red:'Red flowers',fl_yellow:'Yellow flowers',fl_blue:'Blue flowers',fl_white:'White flowers',fl_pink:'Pink flowers',tall_grass:'Short grass',berry:'Sweet berry bush',mushroom:'Mushroom',eyeframe:'End portal frame',eyefilled:'End portal frame',endportal:'End portal',void:'Nothing but void',lamp:'Lamp',stone_brick:'Stone bricks',brick:'Bricks',skull:'Skull',copper_golem:'Copper golem statue',crafting_table:'Crafting table',work:'Workstation'};
const mName=i=>MN[M[i][0]]||pretty(M[i][0].replace(/_glazed$/,'_glazed_terracotta').replace(/^cut_copper$/,'cut copper'));
/* ---------- save ---------- */
const KEY='seedscope-v1';let S;
const fresh=()=>({seeds:[],cur:null,mask:DEFON,opt:{trees:1,roof:1,under:1,grid:0,slime:0,names:1,real:1,mus:1,snd:1},log:{s:{},b:{},g:{}},cnt:{}});
try{S=Object.assign(fresh(),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){S=fresh()}S.opt=Object.assign(fresh().opt,S.opt);S.log=Object.assign(fresh().log,S.log);
let sv=0;const save=now=>{clearTimeout(sv);const f=()=>{if(W&&W.on)S.cur={s:String(W.seed),t:W.txt,v:W.v,x:Math.round(V.x),z:Math.round(V.z),k:+V.s.toFixed(4),d:V.dim,id:W.id||0};try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){for(const q of S.seeds.slice(12))delete q.th;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(_){toast('This device is out of space, so the last change was not saved.')}}};now?f():sv=setTimeout(f,500)};
const mgt=(k)=>{try{window.__mgt&&__mgt('m',k)}catch(e){}};
/* ---------- small sounds ---------- */
let AC=null;const beep=(f,d=.06,v=.05,t='square',f2)=>{if(!S.opt.snd)return;try{AC=AC||new(window.AudioContext||webkitAudioContext)();if(AC.state==='suspended')AC.resume();const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime;o.type=t;o.frequency.setValueAtTime(f,n);if(f2)o.frequency.exponentialRampToValueAtTime(f2,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0008,n+d);o.connect(g).connect(AC.destination);o.start(n);o.stop(n+d)}catch(e){}};
const click=()=>beep(420,.04,.035),chime=()=>{beep(660,.12,.05,'triangle');setTimeout(()=>beep(990,.2,.05,'triangle'),90)};
let mu=null,muN=0;const music=()=>{const want=S.opt.mus&&!document.hidden,n=V.dim<0?2:V.dim>0?3:1;if(!mu){if(!want)return;mu=new Audio();mu.loop=true;mu.volume=.2}if(muN!==n){muN=n;mu.src='music/g/seedscope-'+n+'.mp3'}if(want){if(mu.paused&&gone){const p=mu.play();p&&p.catch&&p.catch(()=>{})}}else mu.pause()};let gone=0;
addEventListener('pointerdown',()=>{gone=1;music()},{capture:true,passive:true});document.addEventListener('visibilitychange',music);addEventListener('pagehide',()=>{mu&&mu.pause();save(1)});
/* ---------- the view and the world ---------- */
const V={dim:0,x:0,z:0,s:.25},W={on:0,seed:0n,txt:'',v:11,id:0,tok:0,spawn:null,names:{}};let ids={};
let cut=null; /* null = from above, a number = cut the world at that height */
let NY=100,hi=-1,sel=null,screen='start',dirty=1,CW=0,CH=0,DP=1;
const SMIN=.0035,SMAX=64;
const parseSeed=t=>{t=t.trim();if(!t){const a=new Uint32Array(2);crypto.getRandomValues(a);return BigInt.asIntN(64,(BigInt(a[0])<<32n)|BigInt(a[1]))}
  if(/^[+-]?\d+$/.test(t)){try{const b=BigInt(t.replace(/^\+/,''));if(b>=-(1n<<63n)&&b<(1n<<63n))return b}catch(e){}}
  let h=0;for(let i=0;i<t.length;i++)h=(Math.imul(h,31)+t.charCodeAt(i))|0;return BigInt(h)};
/* ---------- workers ---------- */
const WK=[],CB=new Map();let jid=1,wready=0;const NW=Math.max(2,Math.min(3,(navigator.hardwareConcurrency||4)-1));
const onMsg=(w,m)=>{if(m.op==='ready'){wready++;w.ok=1;if(W.on)tell(w);if(wready===1)boot2();return}if(m.op==='names'){if(m.token===W.tok&&w.i===0){W.names=m.names;ids={};for(const k in m.names)if(!(m.names[k] in ids))ids[m.names[k]]=+k;palette();dirty=1}return}
  w.n--;const c=CB.get(m.id);CB.delete(m.id);if(m.op==='err'){console.error(m.msg);c&&c.tile&&(c.tile.q=0);return}if(m.op==='skip'){if(c&&c.tile)c.tile.q=0;return}c&&c.f(m)};
const tell=w=>{const s=BigInt.asUintN(64,W.seed);w.w.postMessage({op:'world',token:W.tok,ver:W.v===111?11:W.v,lo:Number(s&0xffffffffn),hi:Number(s>>32n)});if(RW)tellReal(w)};
const ask=(m,f,tile,first)=>{let w=null;for(const x of WK)if(x.ok&&(!w||x.n<w.n))w=x;if(!w)return false;m.id=jid++;m.token=W.tok;CB.set(m.id,{f,tile});w.n++;w.w.postMessage(m);return true};
const askP=m=>new Promise(r=>{if(!ask(m,r))r(null)});
const boot=async()=>{const[a,b]=await Promise.all([fetch('assets/seedscope/__ENG__').then(r=>r.arrayBuffer()),fetch('assets/seedscope/structs.bin').then(r=>r.arrayBuffer())]);const mod=await WebAssembly.compile(a),url=WURL=URL.createObjectURL(new Blob([$('#wd').textContent+$('#wk').textContent],{type:'text/javascript'}));
  for(let i=0;i<NW;i++){const w={w:new Worker(url),n:0,ok:0,i};w.w.onmessage=e=>onMsg(w,e.data);w.w.onerror=e=>console.error('worker',e.message);w.w.postMessage({op:'init',mod,data:b});WK.push(w)}};
const openWorld=(seed,txt,v,o={})=>{W.tok++;Object.assign(W,{on:1,seed,txt,v,id:o.id||0,spawn:null});CB.clear();for(const w of WK){w.n=0;if(w.ok)tell(w)}
  dropTiles();MK.clear();DT.clear();DW.clear();DT.pend=0;dropReal();sel=null;hi=-1;cut=null;NY=100;V.dim=o.d||0;V.x=o.x||0;V.z=o.z||0;V.s=o.k||.25;vel=null;fly=null;ui();dirty=1;
  const t=W.tok;loadReal();const go=()=>{if(!ask({op:'spawn'},m=>{if(t!==W.tok)return;W.spawn=[m.x,m.z];if(o.x===undefined){V.x=m.x;V.z=m.z}dirty=1;checkSpawn()}))setTimeout(go,60)};go()};
/* ---------- a real Minecraft world on top of the seed ---------- */
let RW=null,dbp=null;const DB=()=>dbp||(dbp=new Promise((r,j)=>{const q=indexedDB.open('seedscope',1);q.onupgradeneeded=()=>{q.result.createObjectStore('tiles');q.result.createObjectStore('worlds')};q.onsuccess=()=>r(q.result);q.onerror=()=>{dbp=null;j(q.error)}}));
const tx=(o,m,f)=>new Promise((r,j)=>{const t=o.transaction(['tiles','worlds'],m);let v;t.oncomplete=()=>r(v&&v.result);t.onerror=t.onabort=()=>j(t.error);v=f(t)});
const NAT=/^(stone|deepslate|dirt|andesite|diorite|granite|tuff|gravel|netherrack|bedrock|basalt|blackstone|calcite|smooth_basalt|sandstone|clay)$|_ore$/;
const tellReal=w=>{const h=RW.head,mats=new Uint16Array(h.pal.length),nat=new Uint8Array(h.pal.length);const sm=new Uint8Array(h.pal.length);h.pal.forEach((q,i)=>{const n=q.split('|')[0],m=MAP[n];mats[i]=m>0?m:MAP.stone;nat[i]=NAT.test(n)?1:0;sm[i]=m===-1?1:0});w.w.postMessage({op:'real',token:W.tok,r:{key:h.seed,pal:h.pal,v:h.v||1,sm:h.v===2?sm:null,has:RW.has,mats,nat,bio:new Uint8Array(h.bio.map(b=>ids[b]||0)),water:h.pal.indexOf('water'),void:META.m.findIndex(m=>m[0]==='void')}})};
const dropReal=()=>{if(RW&&gl)for(const g of RW.gr)if(g.tx)gl.deleteTexture(g.tx);RW=null};
const loadReal=async()=>{const t=W.tok,key=String(W.seed);if(W.v===111)return;try{const o=await DB(),rec=await tx(o,'readonly',q=>q.objectStore('worlds').get(key));if(!rec||t!==W.tok)return;while(ids.plains===undefined){await new Promise(r=>setTimeout(r,50));if(t!==W.tok)return}
  const me=RW={head:rec.head,has:new Set(rec.head.tiles.map(q=>q[0]+'/'+q[1]+'/'+q[2])),gr:[]};for(const w of WK)if(w.ok)tellReal(w);dropTiles();ui();dirty=1;
  const G=new Map(),P=new Uint8Array(rec.pv);for(const q of rec.head.tiles){if(!q[6])continue;const gx=q[1]>>3,gz=q[2]>>3,k=q[0]+'/'+gx+'/'+gz;let g=G.get(k);if(!g)G.set(k,g={d:q[0],x:gx,z:gz,p:new Uint8Array(262144),tx:null});const a=await ssWorld.inflate(P.slice(q[7],q[7]+q[6]),'deflate-raw');for(let r=0;r<32;r++)g.p.set(a.subarray(r*128,r*128+128),(((q[2]&7)*32+r)*256+(q[1]&7)*32)*4)}
  if(RW===me){me.gr=[...G.values()];dirty=1}}catch(e){console.error('real world',e)}};
const storeWorld=async(file,on)=>{const{head,body}=await ssWorld.open(file),o=await DB();await delWorld(head.seed);let pv=0;const pvs=[];for(const q of head.tiles)if(q[6]){pvs.push(body.slice(q[5],q[5]+q[6]));q[7]=pv;pv+=q[6]}
  for(let i=0;i<head.tiles.length;i+=24){const c=head.tiles.slice(i,i+24),b=await Promise.all(c.map(q=>body.slice(q[3],q[3]+q[4]).arrayBuffer()));await tx(o,'readwrite',t=>{const s=t.objectStore('tiles');c.forEach((q,k)=>s.put(b[k],head.seed+'/'+q[0]+'/'+q[1]+'/'+q[2]))});on&&on((i+24)/head.tiles.length)}
  const pb=await new Blob(pvs).arrayBuffer();await tx(o,'readwrite',t=>{t.objectStore('worlds').put({head,pv:pb,size:file.size},head.seed)});return head};
const delWorld=async k=>{const o=await DB();await tx(o,'readwrite',t=>{t.objectStore('worlds').delete(k);t.objectStore('tiles').delete(IDBKeyRange.bound(k+'/',k+'/\uffff'))})};
const verOf=n=>{const e=VERS.find(v=>v[1]===n);if(e)return e[0];const m=/^1\.(\d+)(?:\.(\d+))?/.exec(n);if(m){const a=+m[1],b=+(m[2]||0);return a<18?0:a===18?0:a===19?(b>3?2:1):a===20?3:b<2?4:b<4?5:b===4?6:7}return 11};
const openReal=head=>{const v=verOf(head.ver),s=BigInt(head.seed);let c=S.seeds.find(q=>q.s===head.seed);const b=head.base[0]||head.base[-1]||{x:0,z:0},d=head.base[0]?0:-1;enter();openWorld(s,c?c.t:head.seed,c?(c.v===111?v:c.v):v,{id:c?c.id:0,x:b.x,z:b.z,k:5,d});if(!c){setTimeout(()=>{if(!curSeed()&&String(W.seed)===head.seed)addSeed(head.name)},2500)}};
const isTouch=()=>matchMedia('(pointer:coarse)').matches;
const worldUI=async()=>{let rec=null;try{const o=await DB();rec=W.on?await tx(o,'readonly',q=>q.objectStore('worlds').get(String(W.seed))):null}catch(e){}const n=[];
  if(rec){const h=rec.head,b=h.base[0];n.push(el('<h3 data-nt>'+esc(h.name)+'</h3>'),el('<p>This map shows the real blocks of your world, everywhere you have been.</p>'),el('<div class="fact"><span>Copied from the game</span><span>'+new Date(h.at).toLocaleString([], {dateStyle:'medium',timeStyle:'short'})+'</span></div>'),el('<div class="fact"><span>Real chunks</span><span>'+h.kept.toLocaleString('en-US')+'</span></div>'),el('<div class="fact"><span>Size</span><span>'+(rec.size/1e6).toFixed(1)+' MB</span></div>'));
    const a=el('<div class="acts"></div>');if(b)a.append(el('<button class="b cu">Go to my base</button>',()=>goBase()),el('<button class="b cu">Fly over my base</button>',()=>{if(screen!=='map')enter();if(V.dim!==0)setDim(0);closeSheet();F3.enter(b.x,b.z)}));a.append(tgB());if(!isTouch())a.append(el('<button class="b">Save file for iPad</button>',()=>saveWorld(h)));let sure=0;a.append(el('<button class="b">Remove</button>',async e=>{const t=e.currentTarget;if(!sure){sure=1;t.textContent='Tap again';return}await delWorld(h.seed);dropReal();for(const w of WK)w.w.postMessage({op:'real',token:W.tok,r:null});dirty=1;worldUI()}));n.push(a,el('<p style="color:var(--dim);margin-top:14px">Built something new? Add the world again and it replaces this copy. The copy never changes your game.</p>'),el('<h3>Update it</h3>'))}
  else n.push(el('<p>See your own base: Seedscope can read a real Minecraft Java world and show every block you placed, on top of the seed.</p>'));
  const fi=el('<input type="file" hidden>');fi.onchange=()=>{const f=fi.files[0];if(f)takeFile(f)};n.push(fi,el('<button class="b cu" style="width:100%;margin-bottom:12px">Open a world file</button>',()=>fi.click()),el('<p style="color:var(--dim)">A .seedworld file, made by Seedscope on a computer.</p>'));
  if(!isTouch()&&'webkitdirectory' in document.createElement('input')){const di=el('<input type="file" webkitdirectory multiple hidden>');di.onchange=()=>{if(di.files.length)takeFolder([...di.files])};n.push(di,el('<button class="b" style="width:100%;margin-bottom:12px">Read a world folder</button>',()=>di.click()),el('<p style="color:var(--dim)">In Minecraft: pick the world, Edit, Open World Folder. Copy that path and paste it in the window that opens here. Nothing is uploaded.</p>'))}
  else n.push(el('<p style="color:var(--dim)">To make one, open Seedscope on the computer that has the world, tap My world, then Read a world folder.</p>'));
  sheet('world','My world',n)};
const tgB=()=>el('<button class="b'+(S.opt.real?' on':'')+'">'+(S.opt.real?'Real blocks on':'Real blocks off')+'</button>',e=>{S.opt.real=S.opt.real?0:1;e.currentTarget.classList.toggle('on',!!S.opt.real);e.currentTarget.textContent=S.opt.real?'Real blocks on':'Real blocks off';save();dirty=1});
const goBase=()=>{if(!RW){const s=String(W.seed);DB().then(o=>tx(o,'readonly',q=>q.objectStore('worlds').get(s))).then(r=>r&&openReal(r.head));return}if(screen!=='map'){enter()}const b=RW.head.base[V.dim]||RW.head.base[0];if(!b)return;if(!RW.head.base[V.dim])setDim(0);cut=null;if(isTouch()&&CW<1000)closeSheet();ui();flyTo(b.x+(sheetN?200/5:0),b.z,5)};
const prog=t=>{const b=el('<div><p></p><div class="meter"><i style="width:0"></i></div></div>');b.firstChild.textContent=t;sheet('world','My world',[b]);return(p,x)=>{b.querySelector('i').style.width=Math.round(Math.min(1,p)*100)+'%';if(x)b.firstChild.textContent=x}};
const ERR={notours:'That is not a Seedscope world file.',nolevel:'No Minecraft world in that folder. Pick the folder that has level.dat inside.',noseed:'Could not read the seed of that world.',empty:'That world has no places saved yet, or it is older than 1.18.'};
const fail=e=>{console.warn(e);toast(ERR[e&&e.message]||'That did not work. '+(e&&e.name==='QuotaExceededError'?'This device is out of space.':'Try again.'));worldUI()};
const takeFile=async f=>{const p=prog('Copying your world into Seedscope...');try{const h=await storeWorld(f,p);chime();openReal(h);toast('Your real world is on the map')}catch(e){fail(e)}};
const takeFolder=async fs=>{const p=prog('Reading your world. Big worlds take a few minutes.');const list=fs.map(f=>({p:f.webkitRelativePath||f.name,f})).filter(q=>/\.(mca|dat)$/.test(q.p)&&!/\/poi\//.test(q.p));const w=new Worker(WURL);const end=e=>{w.terminate();fail(e)};w.onerror=e=>end(new Error(e.message));w.onmessage=async e=>{const m=e.data;if(m.op==='prog')p(m.p,'Reading your world: '+m.k.toLocaleString('en-US')+' chunks so far');else if(m.op==='err')end(new Error((/Error: (\w+)/.exec(m.msg)||[])[1]||m.msg));else if(m.op==='done'){w.terminate();LASTF=m.file;try{const h=await storeWorld(m.file,p);chime();openReal(h);toast('Your real world is on the map')}catch(x){fail(x)}}};w.postMessage({op:'import',files:list,M,GT,WT,MAP})};let LASTF=null,WURL='';
const saveWorld=async h=>{let f=LASTF;if(!f){const o=await DB(),r=await tx(o,'readonly',q=>q.objectStore('worlds').get(h.seed)),H=JSON.parse(JSON.stringify(r.head)),B=[];let off=0;for(const q of H.tiles){const b=await tx(o,'readonly',t=>t.objectStore('tiles').get(H.seed+'/'+q[0]+'/'+q[1]+'/'+q[2]));q[3]=off;B.push(b);off+=b.byteLength;if(q[6]){B.push(r.pv.slice(q[7],q[7]+q[6]));q[5]=off;off+=q[6]}}f=new Blob(ssWorld.pack({head:H,blobs:B}))}const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=h.name.replace(/[^\w .-]/g,'_')+'.seedworld';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)};
/* ---------- webgl ---------- */
const gl0=$('#gl'),ov=$('#ov'),cx=ov.getContext('2d');let gl,P={},TX={};
const VS='attribute vec2 a;uniform vec4 r;uniform vec4 u;varying vec2 v;void main(){v=u.xy+a*u.zw;vec2 p=r.xy+a*r.zw;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}';
const FS=`precision highp float;varying vec2 v;uniform sampler2D t,at,pa;uniform float n,mx,al,hi,md,px;
vec4 pal(float i,float r){return texture2D(pa,vec2((i+.5)/256.,(r+.5)/5.));}
void main(){if(md>1.5){vec4 q=texture2D(t,v);gl_FragColor=vec4(q.rgb,q.a*al);return;}vec2 p=v*n;vec2 c=min(floor(p),vec2(n-1.));vec4 d=floor(texture2D(t,(c+.5)/n)*255.+.5);vec3 o;float b;
 if(md<.5){float m=d.r;b=d.b;float pg=mod(floor(d.a/64.),2.);vec4 av=pal(m,pg*4.);vec2 f=clamp(p-c,.001,.999);vec4 x=texture2D(at,(vec2(mod(m,16.),floor(m/16.)+pg*16.)+(floor(f*16.)+.5)/16.)/vec2(16.,32.));float ta=mx>.5?x.a:av.a;o=mix(av.rgb,x.rgb,mx);
  if(ta<.7)o*=pal(b,3.).rgb*2.;else if(ta<.9)o*=pal(b,2.).rgb*2.;
  float sh=d.g/128.;o*=sh;float fl=d.a;float w=mod(floor(fl/2.),2.),un=mod(fl,2.);
  if(w>.5){o*=.46;}
  if(px>9.){vec2 e=min(f,1.-f)*px;float g=smoothstep(0.,1.6,min(e.x,e.y));o*=mix(.88,1.,g);}
  if(un>.5)o=o*vec3(.94,.98,1.06)+vec3(.012,.018,.03);
 }else{b=d.r;o=pal(b,1.).rgb;if(d.b>254.)o=vec3(.035,.035,.07);else if(d.b>0.){vec3 wc=vec3(.247,.463,.894)*pal(b,3.).rgb*2.*(1.-min(d.b,30.)*.013);o=mix(o,wc,.72);}o*=d.g/128.;}
 if(hi>=0.&&abs(b-hi)>.5){float g=dot(o,vec3(.3,.55,.15));o=mix(vec3(g),o,.15)*.38;}
 gl_FragColor=vec4(o,al);}`;
const glInit=()=>{gl=gl0.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});if(!gl){fatal('This browser has WebGL switched off, and the map needs it.');return}
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())console.error(gl.getShaderInfoLog(o));return o};const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);gl.useProgram(p);
  P={};for(const k of['r','u','t','at','pa','n','mx','al','hi','md','px'])P[k]=gl.getUniformLocation(p,k);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.uniform1i(P.t,0);gl.uniform1i(P.at,1);gl.uniform1i(P.pa,2);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);TX={};gl.activeTexture(gl.TEXTURE1);TX.at=tex(256,512,atlas());palette();dirty=1};
const tex=(w,h,d,o)=>{const t=o||gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,d);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t};
gl0.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;for(const t of TI.values())t.tx=null;if(RW)for(const g of RW.gr)g.tx=null});gl0.addEventListener('webglcontextrestored',()=>{TI.clear();glInit()});
/* ---------- block pictures, drawn here pixel by pixel ---------- */
let AT=null;const atlas=()=>{if(AT)return AT;AT=new Uint8Array(256*512*4);AV=[];
  M.forEach((m,i)=>{if(!m){AV.push([0,0,0,255]);return}const[nm,p,ca,cb]=m,A=h2(ca),B=h2(cb),ox=(i%16)*16,oy=(i>>4)*16;let sd=i*7919+13;const rnd=()=>(sd=(sd*1103515245+12345)&0x7fffffff)/0x7fffffff;const N=[];for(let k=0;k<256;k++)N.push(rnd());
    const mixc=(t)=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t],G=h2('7fb238');const sum=[0,0,0];let ga=0;
    for(let y=0;y<16;y++)for(let x=0;x<16;x++){const r=N[y*16+x],r2=N[((y>>1)*8+(x>>1))&255],dx=x-7.5,dy=y-7.5,D=Math.hypot(dx,dy),Q=Math.max(Math.abs(dx),Math.abs(dy));let c,k=1,a=255;
      const grass=()=>{a=200;return[G[0]*(.84+r*.3),G[1]*(.86+r*.26),G[2]*(.84+r*.3)]};
      switch(p){
      case'p':{const l=y%4,e=(y>>2)%2?x===11:x===4;c=mixc(l===3||e?1.25:r2*.55);k=.95+r*.1;break}
      case'b':{const row=y>>2,l=y%4===3||((x+(row%2)*4)%8===7);c=l?mixc(1):mixc(r*.35);k=.95+N[(row*4+((x+(row%2)*4)>>3))&255]*.12;break}
      case'c':{let b1=9,b2=9;for(let q=0;q<9;q++){const qx=(q%3)*5.4+2+N[q]*2.6,qy=((q/3)|0)*5.4+2+N[q+9]*2.6;for(const wx of[-16,0,16])for(const wy of[-16,0,16]){const e=Math.hypot(x-qx-wx,y-qy-wy);if(e<b1){b2=b1;b1=e}else if(e<b2)b2=e}}c=mixc(b2-b1<1.1?1:b1*.1+r*.2);k=.96+r*.1;break}
      case'o':c=mixc(Q>6.4?0:1);if(Q<=6.4)k=(Math.floor(D*1.25)%2?.9:1.04)+r*.05;else k=.9+r*.22;break;
      case'w':c=mixc(((x+y)%4===0||(x-y+16)%4===0)?.7:.1);k=.97+r*.08;break;
      case'l':c=mixc(r2>.5?1:0);k=(r>.82?1.22:r<.2?.66:.95)+r*.06;break;
      case'grass':c=grass();break;
      case'water':a=100;c=A.map(v=>v*(.95+((Math.sin(x*.9+Math.sin(y*.7)*2)+1)*.05)));break;
      case'lava':c=mixc(N[(((y+2)>>2)*4+((x+1)>>2)*7)&255]>.6?.85:r2*.35);break;
      case'glass':c=Q>7?mixc(1):mixc(((x+y)%9)<1?1:0);break;
      case't':c=mixc(Q>7?1:Q>5.9&&Q<6.6?.55:r*.22);k=x===0||y===0?1.1:1;break;
      case'path':c=mixc(r2*.7);k=.92+r*.15;break;
      case'farm':c=mixc(y%4<2?0:1);k=.93+r*.14;break;
      case'crop':c=(x%4===1||x%4===2)&&r>.15?A:B;k=.86+r*.28;if(nm==='berry'&&r>.8){c=B}break;
      case'hay':c=mixc(x===3||x===12?1.4:r);if(x===3||x===12)c=[142,40,28];k=.9+(x%2)*.12;break;
      case'bed':c=y<5?B:A;k=Q>7?.8:y===5?.86:1;break;
      case'chest':c=Q>7?B:mixc(r*.2);if(y===7)c=B;if(Math.abs(dx)<1.6&&y>5&&y<10)c=[214,216,210];break;
      case'barrel':c=D<6.8?mixc(x%4===0?1:.1):B;k=.94+r*.1;break;
      case'shelf':c=y%8===7||y%8===0?A:[[160,52,40],[52,94,140],[70,120,60],[190,160,70],[120,60,120]][Math.floor(N[(x+(y>>3)*16)&255]*5)];break;
      case'work':c=Q>7?mixc(1).map(v=>v*.7):Q<3.6?B:A;k=.95+r*.1;break;
      case'post':c=(Math.abs(dx)<2.2||Math.abs(dy)<2.2)?A:B;if(!(Math.abs(dx)<2.2||Math.abs(dy)<2.2))c=grass();k=k*1;break;
      case'lamp':c=D<4?B:D<6?mixc(.6):A;break;
      case'fire':{const l=Math.abs(dx+dy)<2||Math.abs(dx-dy)<2;c=D<3.6?B:l?A:grass();if(D<3.6)k=.85+r*.3;break}
      case'flower':c=grass();if(D<3.2||(Math.abs(x-3)<2&&Math.abs(y-12)<2)||(Math.abs(x-12)<2&&Math.abs(y-4)<2)){c=B;a=255;k=D<1.2?.75:1.05}if(nm==='flower_pot'){a=255;c=D<3?B:D<5?A:[120,110,100]}break;
      case'tuft':if(nm==='kelp'||nm==='seagrass'){c=(x%5===1||x%5===2)&&r>.3?B:A}else if(nm==='dead_bush'){c=(Math.abs(dx+dy)<1.3||Math.abs(dx-dy)<1.3||Math.abs(dy)<1)&&D<6.5?B:A;k=.95+r*.1}else if(nm==='leaf_litter'){c=grass();if(N[((y>>2)*4+(x>>2)+40)&255]>.55&&(x%4)&&(y%4)){c=B;a=255;k=.85+r*.3}}else{c=grass();if(((x*3+y)%5<2)&&r>.35)k=.74}break;
      case'spike':c=mixc(D<3?1:D<6?.4:0);k=(x+y)%3?1:.8;if(D>6.6)k=.7;break;
      case'lily':if(D<6.4&&!(dx>0&&Math.abs(dy)<dx*.45)){c=mixc(0);k=.9+r*.2}else{a=100;c=B}break;
      case'rail':c=x===3||x===12?B:(y%4<2&&x>1&&x<14)?A:[112,108,100];break;
      case'grate':c=(x%4<1||y%4<1)?A:B;break;
      case'spawn':c=(x%4===0||y%4===0)?A:D<3.5?B:A.map(v=>v*.45);break;
      case'web':c=(Math.abs(dx+dy)<1||Math.abs(dx-dy)<1||Math.abs(D-5)<.6||Math.abs(dx)<.6||Math.abs(dy)<.6)?A:B;break;
      case'ice':c=mixc(((x+y*2)%13<2)?1:r*.35);break;
      case'snow':c=mixc(r2*.6);k=.985+r*.03;break;
      case'g2':c=N[((y>>1)*8+(x>>1)+17)&255]>.76?B:A.map(v=>v*(.88+r*.22));break;
      case'dots':c=(Math.hypot(x-4,y-4)<2.4||Math.hypot(x-12,y-6)<1.9||Math.hypot(x-6,y-12)<2.2)?B:A;break;
      case'tgt':c=mixc(Math.floor(D/2)%2?1:0);break;
      case'st':c=mixc(y<8?r2*.4:.75+r2*.3);k=(y===7?.62:y===0?1.14:.96)+r*.06;break;
      case'door':c=mixc((x===0||y===0||x===15||y===15||y===7||y===8||x===7||x===8)?0:1);k=(((x===6||x===14)&&y>1)?.72:1)+r*.05;break;
      case'flat':c=A;k=.97+r*.05;break;
      case'wire':c=(Math.abs(dx)<1.3||Math.abs(dy)<1.3||D<3.4)?B:A;k=.8+r*.3;break;
      case'rep':c=Q>7?A.map(v=>v*.8):(Math.abs(dx)<1&&y>2&&y<13)?B:(Math.hypot(x-7.5,y-3.5)<2.2||Math.hypot(x-7.5,y-11.5)<2.2)?B:A;k=.95+r*.08;break;
      case'hop':c=Q>5.6?A:Q>4.6?A.map(v=>v*.7):B;k=.95+r*.08;break;
      case'pist':c=Q>6.4?B:A;k=(Q>5.4&&Q<6.6?.8:1)*(y%4===3?.86:1)*(.95+r*.08);break;
      case'obs':c=Q>7?A.map(v=>v*.65):(y>10&&y<13&&x>5&&x<10)?B:(y>3&&y<7&&(x>2&&x<6||x>9&&x<13))?[34,34,36]:A;k=.92+r*.14;break;
      case'disp':c=D<3.2?B:Q>7?A.map(v=>v*.75):A;k=.92+r*.14;break;
      case'cake':c=Q>6?[170,110,60]:(N[((y>>2)*4+(x>>2)+9)&255]>.6?B:A);break;
      case'portal':c=mixc((Math.sin(D*1.3+Math.atan2(dy,dx)*2)+1)/2);if(nm==='endportal')c=r>.86?B:A;break;
      case'void':c=r>.985?[120,120,170]:A;break;
      default:c=mixc(r2*.6);k=.93+r*.14}
      const o=((oy+y)*256+ox+x)*4;for(let q=0;q<3;q++){const v=Math.max(0,Math.min(255,c[q]*k));AT[o+q]=v;sum[q]+=v}AT[o+3]=a;if(a<255)ga+=a<150?1000:1}
    AV.push([sum[0]/256,sum[1]/256,sum[2]/256,ga>100000?100:ga>120&&p!=='post'?200:255])});return AT};let AV=[];
const palette=()=>{if(!gl)return;atlas();const d=new Uint8Array(256*5*4).fill(255);AV.forEach((c,i)=>d.set(c,(i<256?i:i+768)*4));const pl=h2('91bd59'),wb=h2('3f76e4');for(let i=0;i<256;i++){const n=W.names[i],c=h2(BC[n]||'888888'),g=h2(GT[n]||'91bd59'),w=h2(WT[n]||'3f76e4');d.set([...c,255],(256+i)*4);d.set([...g.map((v,k)=>Math.min(255,v/pl[k]*127.5)),255],(512+i)*4);d.set([...w.map((v,k)=>Math.min(255,v/wb[k]*127.5)),255],(768+i)*4)}
  gl.activeTexture(gl.TEXTURE2);TX.pa=tex(256,5,d,TX.pa);gl.activeTexture(gl.TEXTURE0)};
/* ---------- tiles ---------- */
const TI=new Map();let frame=0;
const dropTiles=()=>{for(const t of TI.values())if(t.tx&&gl)gl.deleteTexture(t.tx);TI.clear()};
const flags=()=>(S.opt.roof?0:1)|(S.opt.trees?2:0)|(S.opt.under?4:0);
const mask=()=>isBE()?0:S.mask;
const variant=l=>vary(l)+(!l&&RW&&S.opt.real?'|r'+RW.head.at:'');const vary=l=>V.dim<0?(l?'':NY+'|'+(S.mask>>20&7)+'|'+flags()):l?(cut===null||V.dim?'':'c'+cut):(cut===null||V.dim?'t':'c'+cut)+'|'+mask()+'|'+flags();
const span=l=>l?256<<l:128;
const level=(s=V.s)=>{const q=s*DP;if(q>=2.9)return 0;if(q>=.42)return 2;if(q>=.105)return 4;if(q>=.026)return 6;return 8};
const upload=t=>{gl.activeTexture(gl.TEXTURE0);const n=t.l?256:128;t.tx=tex(n,n,t.a,t.tx);if(t.l)t.a=null;t.t0=t.t0||performance.now()};
const need=[];
/* which tiles this view is still missing. While the map flies somewhere, only the place it is going to counts */
const want=v=>{need.length=0;const L=level(v.s),w=CW/v.s,h=CH/v.s,x0=v.x-w/2,z0=v.z-h/2;for(const l of L===8?[8]:[L+2,L]){const sp=span(l),vv=variant(l);for(let z=Math.floor(z0/sp);z<=Math.floor((z0+h)/sp);z++)for(let x=Math.floor(x0/sp);x<=Math.floor((x0+w)/sp);x++){const k=V.dim+'/'+l+'/'+x+'/'+z;let t=TI.get(k);if(!t){t={l,x,z,dim:V.dim,v:null,q:0,tx:null};TI.set(k,t)}t.f=frame;if(t.v!==vv&&t.q!==vv)need.push([t,vv,(l===L?0:-1e6)+Math.hypot((x+.5)*sp-v.x,(z+.5)*sp-v.z)])}}};
const drawTiles=()=>{const now=performance.now();gl.viewport(0,0,gl0.width,gl0.height);gl.clearColor(.05,.07,.1,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.activeTexture(gl.TEXTURE0);
  const L=level(),w=CW/V.s,h=CH/V.s,x0=V.x-w/2,z0=V.z-h/2;want(fly&&!fly.zm&&fly.t<.93?{x:fly.x1,z:fly.z1,s:fly.s1}:V);let anim=0;gl.uniform1f(P.hi,hi);const q=V.s*DP;gl.uniform1f(P.mx,Math.max(0,Math.min(1,(q-5)/6)));gl.uniform1f(P.px,q);
  /* the small picture of the real world: on top when zoomed out, under the blocks while they load */
  const pv=()=>{if(l2real(1)){gl.uniform1f(P.md,2);gl.uniform1f(P.al,1);gl.uniform4f(P.u,0,0,1,1);for(const g of RW.gr){if(g.d!==V.dim)continue;const a=g.x*1024,b=g.z*1024;if(a>x0+w||a+1024<x0||b>z0+h||b+1024<z0)continue;if(!g.tx)g.tx=tex(256,256,g.p);const X0=Math.round((a-x0)*q),X1=Math.round((a+1024-x0)*q),Y0=Math.round((b-z0)*q),Y1=Math.round((b+1024-z0)*q);gl.uniform4f(P.r,X0/gl0.width,Y0/gl0.height,(X1-X0)/gl0.width,(Y1-Y0)/gl0.height);gl.bindTexture(gl.TEXTURE_2D,g.tx);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}}};
  for(const l of[8,6,4,2,0]){if(l<L)break;if(!l)pv();const sp=span(l),vv=variant(l),a=Math.floor(x0/sp),b=Math.floor((x0+w)/sp),c=Math.floor(z0/sp),d=Math.floor((z0+h)/sp);if((b-a+1)*(d-c+1)>150)continue;
    gl.uniform1f(P.md,l?1:0);gl.uniform1f(P.n,l?256:128);
    for(let z=c;z<=d;z++)for(let x=a;x<=b;x++){const k=V.dim+'/'+l+'/'+x+'/'+z;let t=TI.get(k);if(!t)continue;t.f=frame;
      if(!t.tx)continue;const al=Math.min(1,(now-t.t0)/170);if(al<1)anim=1;gl.uniform1f(P.al,al);gl.uniform4f(P.u,0,0,1,1);
      const X0=Math.round((x*sp-x0)*V.s*DP),X1=Math.round(((x+1)*sp-x0)*V.s*DP),Y0=Math.round((z*sp-z0)*V.s*DP),Y1=Math.round(((z+1)*sp-z0)*V.s*DP);
      gl.uniform4f(P.r,X0/gl0.width,Y0/gl0.height,(X1-X0)/gl0.width,(Y1-Y0)/gl0.height);gl.bindTexture(gl.TEXTURE_2D,t.tx);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}}
  if(L)pv();
  return anim};
const isReal=(x,z)=>RW&&S.opt.real&&RW.has.has(V.dim+'/'+(x>>7)+'/'+(z>>7));
const l2real=L=>RW&&S.opt.real&&L&&cut===null&&hi<0&&V.dim>=0&&V.s*1024>6;
const feed=()=>{if(!wready||!W.on)return;let free=0;for(const w of WK)if(w.ok)free+=Math.max(0,2-w.n);$('#busy').classList.toggle('on',need.length>0);if(!free||!need.length)return;need.sort((a,b)=>a[2]-b[2]);
  for(const[t,v]of need.splice(0,free)){t.q=v;const cav=t.dim===0&&cut!==null;const f=m=>{if(TI.get(t.dim+'/'+t.l+'/'+t.x+'/'+t.z)!==t||!gl)return;t.v=v;t.q=0;t.a=m.a;t.h=m.h;t.r=m.r;t.d=m.a;if(t.l)t.d=null;upload(t);dirty=1};
    ask({op:'tile',l:t.l,dim:t.dim,x:t.x,z:t.z,mode:cav?1:0,y:t.l?(cav?cut:999):t.dim<0?NY:cav?cut:0,flags:flags(),mask:mask()},f,t)}
  if(TI.size>230){const a=[...TI.values()].filter(t=>t.f<frame-2&&!t.q).sort((p,q)=>p.f-q.f);for(const t of a.slice(0,TI.size-190)){if(t.tx)gl.deleteTexture(t.tx);TI.delete(t.dim+'/'+t.l+'/'+t.x+'/'+t.z)}}};
const blockAt=(x,z)=>{x=Math.floor(x);z=Math.floor(z);const t=TI.get(V.dim+'/0/'+Math.floor(x/128)+'/'+Math.floor(z/128));if(!t||!t.d||!t.h)return null;const i=(z-Math.floor(z/128)*128)*128+x-Math.floor(x/128)*128;return{n:t.r&&t.r[i]&&RW?t.r[i]-1:-1,m:t.d[i*4]+(t.d[i*4+3]&64?256:0),b:t.d[i*4+2],f:t.d[i*4+3],y:t.h[i],x,z}};
/* ---------- icons, small pixel drawings ---------- */
const IC=[
 [['7a4a26',2,8,12,6],['c4a06a',3,8,10,6],['8a3f2a',1,7,14,1],['a8523a',2,6,12,1],['a8523a',3,5,10,1],['b9644a',4,4,8,1],['b9644a',5,3,6,1],['c9785a',6,2,4,1],['5a371c',7,10,3,4],['8fd0e8',4,9,2,2],['8fd0e8',11,9,2,2]],
 [['b39a55',1,12,14,2],['cdb56c',2,10,12,2],['dcc680',3,8,10,2],['e6d392',4,6,8,2],['efdfa4',5,4,6,2],['f6eab8',6,2,4,2],['d9702f',7,9,2,2],['3a5fb0',7,12,2,2]],
 [['5e6b52',2,10,12,4],['7c8a6c',3,7,10,3],['93a183',4,4,8,3],['a8b598',5,2,6,2],['2b3326',7,10,2,4],['4a8a35',2,9,2,3],['4a8a35',12,6,2,4],['4a8a35',4,3,2,2]],
 [['3f6a8a',1,13,14,1],['5a3f24',3,10,1,4],['5a3f24',12,10,1,4],['7a5731',3,6,10,4],['4d351d',2,5,12,1],['5f4427',3,4,10,1],['6f5130',4,3,8,1],['1b1210',7,7,2,3],['9c6fd6',10,7,2,2]],
 [['e8f4fa',2,8,12,6],['f7fcff',3,6,10,2],['ffffff',4,4,8,2],['c4dcea',2,11,12,1],['c4dcea',7,5,1,6],['3a4d5a',6,10,4,4],['8fb6cc',5,9,6,1]],
 [['4a3018',4,6,8,8],['6b4726',5,6,2,8],['3a2412',2,4,12,2],['7a5731',3,2,10,2],['3a2412',4,1,8,1],['c9c9c9',7,8,2,3],['2f3438',10,9,1,3]],
 [['3b2716',1,6,14,8],['5a3d24',2,7,12,7],['2a1b0e',1,5,14,1],['4c3219',3,3,10,2],['63452a',5,1,6,2],['f2d06a',3,9,2,2],['f2d06a',7,9,2,2],['f2d06a',11,9,2,2],['8a8a8a',3,13,10,1]],
 [['3f7f74',1,10,14,4],['5aa596',3,7,10,3],['79c4b3',5,4,6,3],['a8e2d2',6,2,4,2],['1c4a44',7,10,2,4],['e6fff6',4,8,1,1],['e6fff6',11,8,1,1]],
 [['7a837d',2,5,3,9],['98a39b',2,4,3,1],['7a837d',10,8,3,6],['98a39b',10,7,3,1],['616a64',5,11,5,3],['56a04a',3,3,1,1],['56a04a',11,5,1,2],['8b948d',6,9,2,2]],
 [['5a3b20',1,9,14,2],['7a5230',2,11,12,2],['8f6540',3,13,9,1],['4a2f18',7,1,1,8],['e6dfcc',8,2,5,2],['d6cdb6',8,4,4,2],['e6dfcc',3,4,3,2]],
 [['6b4420',2,6,12,8],['a86f34',3,7,10,3],['8a5a2a',3,11,10,2],['e2b83a',2,10,12,1],['f4e08a',7,9,2,3],['c0392b',5,1,2,2],['c0392b',9,1,2,2],['c0392b',7,3,2,1],['c0392b',5,4,2,1],['c0392b',9,4,2,1]],
 [['1a1128',3,2,3,12],['1a1128',10,2,3,12],['1a1128',3,2,10,2],['1a1128',3,12,10,2],['7a2fd0',6,4,4,8],['b277f2',7,5,1,3],['d6b3ff',8,8,1,2],['3a2a55',4,3,1,3],['c9752a',11,9,2,2]],
 [['12272e',1,8,14,6],['1d3f4a',2,5,4,4],['1d3f4a',10,5,4,4],['0a171c',6,2,4,12],['2fd0d0',7,5,2,2],['2fd0d0',3,10,1,1],['2fd0d0',12,10,1,1],['2a5a66',2,8,12,1],['7af0e8',7,10,2,1]],
 [['6b4a3a',2,3,12,11],['c4714d',3,4,10,9],['5aa58a',4,5,8,7],['2f4a44',5,6,6,5],['f08a3c',7,7,2,3],['f8d08a',7,7,2,1]],
 [['8a5a42',1,10,14,4],['a97457',2,8,5,2],['a97457',10,7,4,3],['6d7a5a',1,13,14,1],['d9c7a0',4,11,2,1],['c4714d',8,11,3,2],['5f8a4a',2,7,2,1]],
 [['d86f3f',7,2,2,2],['e8895a',6,4,4,2],['d86f3f',5,6,6,2],['e8895a',4,8,8,2],['d86f3f',3,10,10,4],['5a2a18',7,9,2,5],['4a3018',12,12,3,2],['ffb02e',13,10,1,2]],
 [['6b5334',2,2,2,12],['6b5334',12,2,2,12],['86693f',2,2,12,2],['3c3530',4,4,8,10],['8f8f8f',5,12,6,1],['b9b9b9',5,10,1,4],['b9b9b9',10,10,1,4],['ffd37a',7,5,2,2]],
 [['cdb56c',2,11,12,3],['3f86e4',5,10,6,2],['dcc680',3,5,1,6],['dcc680',12,5,1,6],['efdfa4',2,3,12,2]],
 [['4a4a55',3,4,10,9],['4a4a55',5,2,6,12],['d8d8e0',4,5,8,7],['8a5cc8',5,5,6,7],['b58bea',6,6,2,4],['dcc3ff',9,7,1,3]],
 [['5a6158',1,2,14,12],['737b70',2,3,12,10],['0d2a26',4,5,8,7],['2f9a72',5,6,6,5],['a6f0d0',7,7,2,3],['dfe3a8',4,4,2,1],['dfe3a8',10,4,2,1]],
 [['2a1015',1,5,14,3],['3f1a20',1,4,14,1],['2a1015',2,8,3,6],['2a1015',11,8,3,6],['1a090c',6,8,4,6],['3f1a20',2,2,2,2],['3f1a20',12,2,2,2],['f08a2e',7,10,2,2]],
 [['1f1a24',2,3,12,11],['3a3342',3,4,10,4],['2a2430',3,9,10,4],['e2b23a',6,6,4,4],['f8de8a',7,7,2,2],['4a4252',2,2,3,2],['4a4252',11,2,3,2]],
 [['1a1128',3,2,3,12],['1a1128',10,2,3,12],['1a1128',3,2,10,2],['1a1128',3,12,10,2],['d0502f',6,4,4,8],['f2a077',7,5,1,3],['c9752a',11,9,2,2]],
 [['8f6a98',5,7,6,7],['b48fbc',6,7,2,7],['d3b2da',4,5,8,2],['8f6a98',6,2,4,3],['f4e6f8',7,1,2,1],['f3e6a0',7,9,2,2]],
 [['0c0c16',4,1,8,2],['0c0c16',4,13,8,2],['1b2a4a',6,3,4,10],['4a7ac8',7,5,2,6],['c8e0ff',7,7,2,2]]];
const SPAWNI=[['7a2020',3,2,2,13],['d8382e',5,2,8,6],['f06a5a',5,3,8,1],['9a2620',5,8,6,1]],PINI=[['3a2a10',7,9,2,6],['e2b83a',4,2,8,8],['f8e08a',5,3,3,3],['a87f1a',4,9,8,1]];
const icon=(cv,l,plate,size=16)=>{const c=cv.getContext('2d');cv.width=cv.height=20;c.clearRect(0,0,20,20);if(plate){c.fillStyle='#0d1012';c.fillRect(1,0,18,20);c.fillRect(0,1,20,18);c.fillStyle='#f3efe0';c.fillRect(1,1,18,18);c.fillStyle='#'+plate;c.fillRect(2,2,16,16);c.fillStyle='rgba(255,255,255,.28)';c.fillRect(2,2,16,1);c.fillRect(2,2,1,16);c.fillStyle='rgba(0,0,0,.28)';c.fillRect(2,17,16,1);c.fillRect(17,2,1,16)}for(const[k,x,y,w,h]of l){c.fillStyle='#'+k;c.fillRect(x+2,y+2,w,h)}return cv};
const ICN=IC.map((l,i)=>icon(document.createElement('canvas'),l,ST[i][4])),ISP=icon(document.createElement('canvas'),SPAWNI),IPN=icon(document.createElement('canvas'),PINI);
const icv=i=>{const c=document.createElement('canvas');c.width=c.height=20;c.getContext('2d').drawImage(i==='s'?ISP:i==='p'?IPN:ICN[i],0,0);return c};
/* ---------- markers ---------- */
const MK=new Map(),DT=new Map();DT.pend=0;
const cell=t=>ST[t][3]<300?1536:4096;const shows=t=>(S.mask>>t&1)&&!isBE()&&ST[t][2]===V.dim&&ST[t][3]*V.s>46;
const seek=()=>{if(!wready||!W.on||isBE())return[];const w=CW/V.s/2+40/V.s,h=CH/V.s/2+40/V.s,out=[],ask1=new Map();
  for(let t=0;t<ST.length;t++){if(!shows(t))continue;const c=cell(t);for(let z=Math.floor((V.z-h)/c);z<=Math.floor((V.z+h)/c);z++)for(let x=Math.floor((V.x-w)/c);x<=Math.floor((V.x+w)/c);x++){const k=t+'/'+x+'/'+z,a=MK.get(k);if(a===undefined){const q=c+'/'+x+'/'+z;if(!ask1.has(q))ask1.set(q,[]);ask1.get(q).push(t)}else if(a)for(const m of a)out.push(m)}}
  let n=0;for(const[q,ts]of ask1){if(n++>7){dirty=1;break}const[c,x,z]=q.split('/').map(Number);if(ask({op:'find',types:ts,x0:x*c,z0:z*c,x1:(x+1)*c,z1:(z+1)*c},m=>{for(const t of ts){const a=m.o[t],l=[];for(let i=0;i<a.length;i+=4)l.push({t,x:a[i],z:a[i+1],b:a[i+2],v:a[i+3]});MK.set(t+'/'+x+'/'+z,l)}dirty=1}))for(const t of ts)MK.set(t+'/'+x+'/'+z,null)}
  if(MK.size>5000)for(const k of[...MK.keys()].slice(0,2000))MK.delete(k);return out};
const DW=new Map();const detail=(m,f)=>{const k=m.t+'/'+m.x+'/'+m.z,d=DT.get(k);if(d){if(d!==1)f&&f(d);else if(f)(DW.get(k)||DW.set(k,[]).get(k)).push(f);return d===1?null:d}DT.set(k,1);DT.pend++;if(!ask({op:'detail',t:m.t,x:m.x,z:m.z,b:m.b},r=>{const p=[];for(let i=0;i<r.p.length;i+=9)p.push(r.p.slice(i,i+9));let b=[1e9,1e9,-1e9,-1e9,999,-999];for(const q of p)b=[Math.min(b[0],q[0]),Math.min(b[1],q[1]),Math.max(b[2],q[2]),Math.max(b[3],q[3]),Math.min(b[4],q[4]),Math.max(b[5],q[5])];const o={p,b,eyes:r.eyes};DT.pend=Math.max(0,DT.pend-1);DT.set(k,o);if(DT.size>240)DT.delete(DT.keys().next().value);f&&f(o);const q=DW.get(k);DW.delete(k);q&&q.forEach(g=>g(o));dirty=1}))DT.delete(k);return null};
const SHN={7:'Library',131:''};
const pieceName=q=>{const t=q[7];if(q[6]<0){if(t===130)return'Portal room';if(t===129)return'Library';if(t===121)return'Prison cells';if(t===128)return'Chest corridor';if(t===105)return'Blaze spawner';if(t===113)return'Nether wart room';if(t===106)return'Lava well';return''}
  const n=NM[q[6]];if(!n)return'';let m;if(/^village\/.*\/houses\//.test(n)){m=n.split('/').pop().replace(/^(plains|desert|savanna|snowy|taiga)_/,'').replace(/_?\d+$/,'').replace(/_(small|big|large)$/,'');return({small_house:'House',medium_house:'House',big_house:'Big house',tool_smith:'Toolsmith',toolsmith:'Toolsmith',weaponsmith:'Weaponsmith',weapon_smith:'Weaponsmith',armorer:'Armorer',armorer_house:'Armorer',butcher_shop:'Butcher',butchers_shop:'Butcher',temple:'Temple',library:'Library',cartographer:'Cartographer',cartographer_house:'Cartographer',fisher_cottage:'Fisherman',fisher:'Fisherman',fisherman_house:'Fisherman',fletcher_house:'Fletcher',masons_house:'Mason',mason:'Mason',shepherds_house:'Shepherd',shepherd_house:'Shepherd',shepherd:'Shepherd',tannery:'Leatherworker',stable:'Stable',animal_pen:'Animal pen',farm:'Farm',large_farm:'Farm',small_farm:'Farm',accessory:'Garden',meeting_point:'Market'})[m]||pretty(m)}
  if(/town_centers\//.test(n))return'Village center';if(n==='end_city/ship')return'End ship';if(/^pillager_outpost\/watchtower/.test(n))return'Watchtower';if(/^pillager_outpost\/feature_cage/.test(n))return'Cage';if(/^ancient_city\/city_center\/city_center/.test(n))return'City center';if(/ice_box/.test(n))return'Ice box';
  if(/^trial_chambers\/chamber\/(chamber|assembly|eruption|slanted|pedestal)/.test(n)){m=/chamber\/([a-z]+)/.exec(n)[1];return m==='chamber'?'Trial chamber':cap(m)+' chamber'}if(/^bastion\/treasure\/bases/.test(n))return'Treasure room';if(/^trail_ruins\/tower\/(one|two|three|hall|tower)/.test(n))return'';return''};
/* ---------- overlay ---------- */
let shown=[];const label=(t,x,y,sz=14,al='center')=>{cx.font='600 '+sz+'px '+getComputedStyle(document.body).fontFamily;cx.textAlign=al;cx.lineWidth=4;cx.lineJoin='round';cx.strokeStyle='rgba(12,15,18,.85)';cx.strokeText(t,x,y);cx.fillStyle='#fff';cx.fillText(t,x,y)};
const sx=x=>(x-V.x)*V.s+CW/2,sy=z=>(z-V.z)*V.s+CH/2;
const slimeC=new Map();const slime=(cx_,cz)=>{const k=cx_+','+cz;let r=slimeC.get(W.tok+k);if(r!==undefined)return r;const I=v=>BigInt.asIntN(32,BigInt(v));const X=BigInt(cx_),Z=BigInt(cz);let s=BigInt.asIntN(64,W.seed+I(X*X*4987142n)+I(X*5947611n)+I(Z*Z)*4392871n+I(Z*389711n)^987234911n);const M_=(1n<<48n)-1n;s=(s^0x5DEECE66Dn)&M_;s=(s*0x5DEECE66Dn+11n)&M_;const n=Number(s>>17n);r=n%10===0;if(slimeC.size>9000)slimeC.clear();slimeC.set(W.tok+k,r);return r};
const drawOver=()=>{cx.setTransform(DP,0,0,DP,0,0);cx.clearRect(0,0,CW,CH);if(screen==='start'&&!W.on)return;const s=V.s;
  if(screen!=='start'){const x0=V.x-CW/2/s,z0=V.z-CH/2/s,x1=V.x+CW/2/s,z1=V.z+CH/2/s;
   if(S.opt.slime&&V.dim===0&&s*16>7){cx.fillStyle='rgba(110,230,90,.30)';cx.strokeStyle='rgba(170,255,140,.85)';cx.lineWidth=1.5;for(let z=Math.floor(z0/16);z<=z1/16;z++)for(let x=Math.floor(x0/16);x<=x1/16;x++)if(slime(x,z)){cx.fillRect(sx(x*16),sy(z*16),16*s,16*s);if(s*16>20)cx.strokeRect(sx(x*16)+1,sy(z*16)+1,16*s-2,16*s-2)}}
   if(S.opt.grid){let g=16;while(g*s<26)g*=4;cx.lineWidth=1;cx.strokeStyle='rgba(255,255,255,.28)';cx.beginPath();for(let x=Math.ceil(x0/g)*g;x<=x1;x+=g){const q=Math.round(sx(x))+.5;cx.moveTo(q,0);cx.lineTo(q,CH)}for(let z=Math.ceil(z0/g)*g;z<=z1;z+=g){const q=Math.round(sy(z))+.5;cx.moveTo(0,q);cx.lineTo(CW,q)}cx.stroke();
     cx.beginPath();cx.strokeStyle='rgba(255,220,120,.9)';cx.lineWidth=2;if(x0<0&&x1>0){cx.moveTo(sx(0),0);cx.lineTo(sx(0),CH)}if(z0<0&&z1>0){cx.moveTo(0,sy(0));cx.lineTo(CW,sy(0))}cx.stroke()}}
  const ms=seek();shown=[];cx.imageSmoothingEnabled=false;
  if(screen==='map'&&s>=3.2&&S.opt.names){let nd=0;for(const m of ms){const X0=sx(m.x),Y0=sy(m.z),R=(ST[m.t][3]>300||m.t===16?150:20)*s;if(X0<-R||Y0<-R||X0>CW+R||Y0>CH+R)continue;let d=DT.get(m.t+'/'+m.x+'/'+m.z);if(!d&&nd<3&&DT.pend<4){nd++;d=detail(m)}if(!d||d===1||(cut!==null&&V.dim===0&&d.b[4]>cut+24))continue;for(const q of d.p){const n=pieceName(q);if(!n||isReal((q[0]+q[2])>>1,(q[1]+q[3])>>1))continue;const X=sx((q[0]+q[2]+1)/2),Y=sy((q[1]+q[3]+1)/2);if(X<-60||Y<-20||X>CW+60||Y>CH+20)continue;if(s<5&&/^(House|Farm|Garden|Animal pen|Cage)$/.test(n))continue;label(n,X,Y+5,s>7?15:13)}}}
  const near=s>=2.6;ms.sort((a,b)=>a.z-b.z);
  for(const m of ms){let X=sx(m.x+8),Y=sy(m.z+8);const d=near&&DT.get(m.t+'/'+m.x+'/'+m.z);if(d&&d!==1&&d.p.length){X=sx((d.b[0]+d.b[2]+1)/2);Y=sy(d.b[1])-20;if(X>-20&&X<CW+20&&sy(d.b[3])>70&&Y<78)Y=78}else if(near)Y-=20;
    if(X<-24||Y<-24||X>CW+24||Y>CH+24)continue;const z=sel&&sel.m===m?40:near?30:s>.6?30:s>.2?24:20;if(sel&&sel.t===m.t&&sel.x===m.x&&sel.z===m.z){cx.strokeStyle='#fff';cx.lineWidth=3;cx.beginPath();cx.arc(X,Y,25,0,7);cx.stroke()}cx.drawImage(ICN[m.t],Math.round(X-z/2),Math.round(Y-z/2),z,z);shown.push([X,Y,m])}
  if(sel&&near){const d=DT.get(sel.t+'/'+sel.x+'/'+sel.z);if(d&&d!==1){cx.strokeStyle='rgba(255,255,255,.8)';cx.setLineDash([8,6]);cx.lineWidth=2;const b=d.b;cx.strokeRect(sx(b[0]-1),sy(b[1]-1),(b[2]-b[0]+3)*s,(b[3]-b[1]+3)*s);cx.setLineDash([])}}
  if(screen!=='start'){if(W.spawn&&V.dim===0){const X=sx(W.spawn[0]),Y=sy(W.spawn[1]);if(X>-30&&X<CW+30&&Y>-30&&Y<CH+30){cx.drawImage(ISP,X-10,Y-32,36,36);label('Spawn',X+4,Y+18,13)}}
   const c=curSeed(),rb=RW&&S.opt.real&&RW.head.base[V.dim];if(rb&&rb.h>=.4&&s<9){const X=sx(rb.x),Y=sy(rb.z);cx.drawImage(IPN,X-18,Y-34,36,36);label('My base',X,Y+16,14)}
   if(c)for(const p of c.pins||[]){if(p.d!==V.dim)continue;const X=sx(p.x),Y=sy(p.z);if(X<-40||X>CW+40||Y<-40||Y>CH+40)continue;cx.drawImage(IPN,X-18,Y-34,36,36);label(p.n,X,Y+16,13);shown.push([X,Y-14,{pin:p}])}
   if(tapB&&s>=2.6){const b=tapB;cx.strokeStyle='#fff';cx.lineWidth=2;cx.strokeRect(sx(b.x),sy(b.z),s,s);cx.strokeStyle='#000';cx.lineWidth=1;cx.strokeRect(sx(b.x)-1.5,sy(b.z)-1.5,s+3,s+3)}
  }};
/* ---------- info plate ---------- */
let tapB=null,probe=0,center={};const comma=n=>String(Math.round(n));
const info=()=>{const b=tapB||(V.s*DP>=2.9?blockAt(V.x,V.z):null),x=Math.floor(tapB?tapB.x:V.x),z=Math.floor(tapB?tapB.z:V.z);
  if(b&&b.m!==undefined){show(W.names[b.b],b.y,b.m,x,z,b.n);return}
  if(!wready||!W.on)return;const now=performance.now();if(now-probe<140){setTimeout(()=>{infoD=1;dirty=1},150);return}probe=now;const d=V.dim;ask({op:'probe',dim:d,x,z,y:cut!==null&&d===0?cut:999},m=>{if(d!==V.dim)return;center={b:m.b,h:m.h};show(W.names[m.b],d===0?(cut!==null?cut:m.h):null,-1,x,z)})};
let infoD=1,infoS='';const show=(bn,y,m,x,z,rn=-1)=>{const e=$('#info'),k=bn+y+m+x+z;if(k===infoS)return;infoS=k;e.querySelector('b').textContent=rn>0?pretty(RW.head.pal[rn].split('|')[0]):m>=0?mName(m):bName(bn);e.querySelector('span').textContent=(m>=0?bName(bn)+', ':'')+'X '+x+(y!==null&&y!==undefined?'  Y '+y:'')+'  Z '+z;const c=m>=0&&AV[m]?AV[m].slice(0,3).map(Math.round):h2(BC[bn]||'888888');e.querySelector('.sw').style.background='rgb('+c+')'};
const scaleBar=()=>{const t=[1,2,5,10,20,50,100,200,500,1000,2000,5000,10000,20000,50000,100000].find(v=>v*V.s>=70)||100000;$('#scale span').textContent=t.toLocaleString('en-US')+(t===1?' block':' blocks');$('#scale i').style.width=t*V.s+'px'};
/* ---------- loop ---------- */
let vel=null,fly=null,last=0,lookT=0;
const clampV=()=>{V.s=Math.max(SMIN,Math.min(SMAX,V.s));V.x=Math.max(-3e7,Math.min(3e7,V.x));V.z=Math.max(-3e7,Math.min(3e7,V.z))};
const loop=t=>{requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000);last=t;if(F3.on){F3.tick(t,dt);return}
  if(fly){fly.t=Math.min(1,fly.t+dt/fly.d);const k=fly.t,e=k*k*(3-2*k),m=Math.max(0,Math.min(1,(k-.18)/.64)),q=m*m*(3-2*m);V.s=Math.exp(Math.log(fly.s0)+(Math.log(fly.s1)-Math.log(fly.s0))*e-fly.b*Math.sin(Math.PI*k));V.x=fly.x0+(fly.x1-fly.x0)*q;V.z=fly.z0+(fly.z1-fly.z0)*q;dirty=1;if(k>=1){fly=null;save()}}
  else if(vel){V.x-=vel[0]*dt/V.s;V.z-=vel[1]*dt/V.s;const f=Math.pow(.02,dt);vel[0]*=f;vel[1]*=f;if(Math.hypot(...vel)<12){vel=null;save()}dirty=1}
  if(held.size&&screen==='map'&&!busyUI()){const sp=620*dt/V.s;if(held.has('l'))V.x-=sp;if(held.has('r'))V.x+=sp;if(held.has('u'))V.z-=sp;if(held.has('d'))V.z+=sp;fly=null;tapB=null;dirty=1;save()}
  if(screen==='start'&&W.on&&!fly&&!matchMedia('(prefers-reduced-motion:reduce)').matches){V.x+=dt*9/V.s*.6;V.z+=dt*4/V.s*.5;dirty=1}
  if(!gl||gl.isContextLost())return;
  if(dirty){dirty=0;frame++;clampV();const a=drawTiles();drawOver();feed();if(a||need.length)dirty=1;infoD=1}
  else if(need.length)feed();
  if(infoD&&screen==='map'&&!fly){infoD=0;info();scaleBar()}
  if(t-lookT>450&&screen==='map'&&!fly){lookT=t;look()}};
/* ---------- logbook ---------- */
const GO=[['v1','Good neighbors','Zoom in on a village'],['vall','Five kinds of home','See plains, desert, savanna, taiga and snowy villages'],['zomb','Nobody home','Find a zombie village'],['pyr','Four chests','Look inside a desert pyramid with the roofs off'],['base','Secret basement','Find an igloo with a basement'],['wreck','Beached','Find a shipwreck washed up on land'],['giant','Big door','Find a giant ruined portal'],['camp','Cold campfire','Visit an abandoned camp'],['city','Do not make a sound','Zoom in on an ancient city'],['trial','Copper halls','Zoom in on trial chambers'],['sh','Eye spy','Find a stronghold and its portal room'],['eye5','Lucky eyes','Find a stronghold whose portal already has 3 or more eyes'],['mon','Under the sea','Zoom in on an ocean monument'],['man','Deep in the dark forest','Zoom in on a woodland mansion'],['fort','Blaze season','Zoom in on a nether fortress'],['bast4','Gold fever','See all four kinds of bastion'],['ship','Wings','Find an End city that has a ship'],['mush','Mushroom island','Zoom in on mushroom fields'],['cave','Look down','Zoom in on an underground biome'],['near','Welcome party','Find a seed with a village within 150 blocks of spawn'],['near2','Rich start','Find a seed with 4 kinds of structure within 400 blocks of spawn'],['mnear','Haunted start','Find a mansion within 2,000 blocks of spawn'],['lib','Librarian','Save 10 seeds'],['far','Far lands','Explore 1,000,000 blocks away from spawn']];
const done=k=>{if(S.log.g[k])return;S.log.g[k]=Date.now();const g=GO.find(q=>q[0]===k);chime();toast('Goal done: '+g[1]);mgt('goal');save()};
const count=o=>Object.keys(o).length;
const seeS=m=>{const k=m.t===22?11:m.t;if(!S.log.s[k]){S.log.s[k]=Date.now();chime();toast('Logbook: '+ST[k][0]);mgt('kind');save()}
  const sp=W.spawn,ds=sp&&ST[m.t][2]===0?Math.hypot(m.x-sp[0],m.z-sp[1]):1e9;S.cnt=S.cnt||{};
  if(m.t===0){done('v1');const c=S.cnt.vk=S.cnt.vk||{};c[W.names[m.b]]=1;if(count(c)>=5)done('vall');if(m.v)done('zomb')}
  if(m.t===1&&!S.opt.roof)done('pyr');if(m.t===4&&m.v)done('base');if(m.t===9&&m.v)done('wreck');if((m.t===11||m.t===22)&&m.v&1)done('giant');if(m.t===15)done('camp');if(m.t===12)done('city');if(m.t===13)done('trial');if(m.t===7)done('mon');if(m.t===6){done('man');if(ds<=2000)done('mnear')}if(m.t===20)done('fort');if(m.t===21){const c=S.cnt.bk=S.cnt.bk||{};c[m.v]=1;if(count(c)>=4)done('bast4')}if(m.t===23&&m.v)done('ship');
  if(m.t===19)detail(m,d=>{if(d.p.some(q=>q[7]===130))done('sh');if(eyeN(d.eyes)>=3)done('eye5')})};
const eyeN=e=>{let n=0;if(e<0)return-1;for(let i=0;i<12;i++)n+=e>>i&1;return n};
const look=()=>{if(V.s<3)return;const mx=V.x-(sheetN?200/V.s:0),b=blockAt(mx,V.z);if(b){const n=W.names[b.b];if(n&&BC[n]&&!S.log.b[n]){S.log.b[n]=Date.now();toast('New biome: '+bName(n));mgt('biome');save()}if(n==='mushroom_fields')done('mush');if(CAVE.includes(n)&&cut!==null)done('cave')}
  if(W.spawn&&Math.hypot(V.x-W.spawn[0],V.z-W.spawn[1])>1e6)done('far');
  for(const[X,Y,m]of shown){if(m.pin)continue;const d=DT.get(m.t+'/'+m.x+'/'+m.z);if(!d||d===1){detail(m);continue}if(!d.p.length)continue;const q=d.b;if(mx>q[0]-14&&mx<q[2]+14&&V.z>q[1]-14&&V.z<q[3]+14)seeS(m)}};
const checkSpawn=()=>{if(isBE()||!W.spawn||(S.log.g.near&&S.log.g.near2))return;const[x,z]=W.spawn,t=W.tok;ask({op:'find',types:[0,1,2,3,4,5,6,7,8,9,11,15],x0:x-400,z0:z-400,x1:x+400,z1:z+400},m=>{if(t!==W.tok||screen==='start')return;let n=0;for(const k in m.o){const a=m.o[k];let y=0;for(let i=0;i<a.length;i+=4){const d=Math.hypot(a[i]-x,a[i+1]-z);if(d<=400)y=1;if(k==='0'&&d<=150)done('near')}n+=y}if(n>=4)done('near2')})};
/* ---------- touch ---------- */
/* the finger that opened a dialog by holding must not press what is under it when it lifts */
let eat=0;addEventListener('pointerup',()=>{if(eat)eat=performance.now()+350},true);addEventListener('pointercancel',()=>{if(eat)eat=performance.now()+350},true);addEventListener('click',e=>{if(eat&&performance.now()<eat){e.stopPropagation();e.preventDefault()}eat=0},true);
const pts=new Map();let g0=null,moved=0,tapT=0,lp=0,lastTap=null;
const busyUI=()=>$('#dlg').classList.contains('on');
const zoomAt=(f,x=CW/2,y=CH/2)=>{const wx=V.x+(x-CW/2)/V.s,wz=V.z+(y-CH/2)/V.s;V.s*=f;clampV();V.x=wx-(x-CW/2)/V.s;V.z=wz-(y-CH/2)/V.s;dirty=1};
const smoothZoom=(f,x=CW/2,y=CH/2)=>{const s1=Math.max(SMIN,Math.min(SMAX,(fly&&fly.zm?fly.s1:V.s)*f)),r=1/V.s-1/s1;fly={t:0,d:.26,s0:V.s,s1,x0:V.x,z0:V.z,x1:V.x+(x-CW/2)*r,z1:V.z+(y-CH/2)*r,b:0,zm:1};vel=null};
const flyTo=(x,z,s1=V.s)=>{const d=Math.hypot(x-V.x,z-V.z),m=Math.min(V.s,s1),b=Math.max(0,Math.log(d*m/(CW*.8)));fly={t:0,d:Math.min(2.4,.6+b*.32+Math.abs(Math.log(s1/V.s))*.12),s0:V.s,s1,x0:V.x,z0:V.z,x1:x,z1:z,b};tapB=null;vel=null;dirty=1};
ov.addEventListener('pointerdown',e=>{if(screen!=='map')return;try{ov.setPointerCapture(e.pointerId)}catch(_){}pts.set(e.pointerId,[e.clientX,e.clientY]);fly=null;vel=null;clearTimeout(lp);if(pts.size===1){moved=0;tapT=performance.now();g0={v:[],x:e.clientX,y:e.clientY};lp=setTimeout(()=>{if(pts.size===1&&!moved){moved=99;eat=1e15;const p=[...pts.values()][0];pinDlg(Math.floor(V.x+(p[0]-CW/2)/V.s),Math.floor(V.z+(p[1]-CH/2)/V.s));pts.clear()}},620)}else moved=99});
ov.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const a=[...pts.values()];if(pts.size===1){const dx=e.clientX-p[0],dy=e.clientY-p[1];if(!moved&&Math.hypot(e.clientX-g0.x,e.clientY-g0.y)<7)return;if(!moved){moved=1;clearTimeout(lp);tapB=null}V.x-=dx/V.s;V.z-=dy/V.s;g0.v.push([performance.now(),dx,dy]);if(g0.v.length>6)g0.v.shift();dirty=1}
  else{const o=a.find(q=>q!==p),d0=Math.hypot(p[0]-o[0],p[1]-o[1]),d1=Math.hypot(e.clientX-o[0],e.clientY-o[1]),mx=(e.clientX+o[0])/2,my=(e.clientY+o[1])/2;V.x-=(mx-(p[0]+o[0])/2)/V.s;V.z-=(my-(p[1]+o[1])/2)/V.s;if(d0>5)zoomAt(d1/d0,mx,my);dirty=1}
  p[0]=e.clientX;p[1]=e.clientY});
const up=e=>{if(!pts.delete(e.pointerId))return;clearTimeout(lp);if(pts.size){moved=99;g0={v:[],x:0,y:0};return}if(!moved&&e.type==='pointerup'){tap(e.clientX,e.clientY);return}if(moved===1||moved===99){const n=performance.now(),v=(g0?g0.v:[]).filter(q=>n-q[0]<90);if(v.length>1){const t=Math.max(16,n-v[0][0])/1000;vel=[v.reduce((a,q)=>a+q[1],0)/t,v.reduce((a,q)=>a+q[2],0)/t];if(Math.hypot(...vel)<60)vel=null}save()}};
ov.addEventListener('pointerup',up);ov.addEventListener('pointercancel',up);
ov.addEventListener('wheel',e=>{if(screen!=='map')return;e.preventDefault();fly=null;if(e.ctrlKey||!e.shiftKey)zoomAt(Math.exp(-Math.max(-80,Math.min(80,e.deltaY))*(e.ctrlKey?.012:.0035)),e.clientX,e.clientY);save()},{passive:false});
const tap=(x,y)=>{const n=performance.now();if(lastTap&&n-lastTap[0]<310&&Math.hypot(x-lastTap[1],y-lastTap[2])<40){lastTap=null;clearTimeout(tapQ);smoothZoom(2.6,x,y);save();return}lastTap=[n,x,y];let b=null,bd=26;for(const[X,Y,m]of shown){const d=Math.hypot(X-x,Y-y);if(d<bd){bd=d;b=m}}
  clearTimeout(tapQ);tapQ=setTimeout(()=>{if(b){click();if(b.pin)pinDlg(b.pin.x,b.pin.z,b.pin);else openS(b);return}const wx=Math.floor(V.x+(x-CW/2)/V.s),wz=Math.floor(V.z+(y-CH/2)/V.s);tapB=blockAt(wx,wz)||{x:wx,z:wz};if(V.s*DP<2.9){tapB={x:wx,z:wz}}infoD=1;dirty=1;if(sel&&!sheetKeep){closeSheet()}},b?0:230)};let tapQ=0,sheetKeep=0;
/* ---------- sheet, dialogs ---------- */
const el=(h,c)=>{const d=document.createElement('div');d.innerHTML=h;const e=d.firstElementChild;if(c)e.onclick=ev=>{click();c(ev)};return e},esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let sheetN='';const sheet=(n,title,nodes)=>{sheetN=n;$('#sheet h2').textContent=title;const b=$('#sheet .bd');b.replaceChildren(...nodes);b.scrollTop=0;$('#sheet').classList.add('on');document.body.classList.add('sh-on');if(screen==='map')$('#tr').hidden=$('#rt').hidden=true,$('#cut').hidden=true};
const closeSheet=()=>{sheetN='';$('#sheet').classList.remove('on');document.body.classList.remove('sh-on');sel=null;hi=-1;$('#tr').hidden=$('#rt').hidden=false;$('#cut').hidden=!cutOn();dirty=1};
$('#shx').onclick=()=>{click();closeSheet()};
let dlgClose=null;const dlg=(title,nodes,o={})=>{const b=$('#dlg .box');b.replaceChildren(el('<div class="sh"><h2>'+esc(title)+'</h2></div>'));const x=el('<button class="b">'+(o.x||'Close')+'</button>',()=>dclose());x.id='dx';b.firstChild.append(x);const i=el('<div class="in"></div>');i.append(...nodes);b.append(i);dlgClose=o.close||null;$('#dlg').classList.add('on');const f=i.querySelector('input');if(f&&matchMedia('(hover:hover) and (pointer:fine)').matches)setTimeout(()=>{f.focus();f.select()},30)};
const dclose=()=>{$('#dlg').classList.remove('on');document.activeElement&&document.activeElement.blur();const f=dlgClose;dlgClose=null;f&&f()};
$('#dlg').addEventListener('pointerdown',e=>{if(e.target.id==='dlg'){e.preventDefault();setTimeout(dclose,10)}});
let tq=0;const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tq);tq=setTimeout(()=>e.classList.remove('on'),2600)};
const copy=async t=>{try{await navigator.clipboard.writeText(t);toast('Copied '+t)}catch(e){const i=document.createElement('textarea');i.value=t;document.body.append(i);i.select();try{document.execCommand('copy');toast('Copied '+t)}catch(_){toast(t)}i.remove()}};
const cutOn=()=>cut!==null&&V.dim===0||V.dim<0;
const ui=()=>{const m=screen==='map';$('#hud').classList.toggle('on',m);$('#start').classList.toggle('on',screen==='start');const c=curSeed();$('#pname b').textContent=c?c.n:'Seed '+W.seed;$('#pname small').textContent=(c?'Seed '+W.seed+', ':'')+vName(W.v);$('#save').textContent=c?'Saved':'Save';$('#save').classList.toggle('on',!!c);
  document.querySelectorAll('#dims .b').forEach(b=>b.classList.toggle('on',+b.dataset.d===V.dim));$('#cutb').classList.toggle('on',cutOn());$('#cutb').disabled=V.dim>0;$('#cutb').style.opacity=V.dim>0?.4:1;$('#cut').hidden=!cutOn()||!!sheetN;const r=$('#cuts');if(V.dim<0){r.min=34;r.max=120;r.value=NY}else{r.min=-58;r.max=RW?200:110;r.value=cut===null?0:cut}$('#cutv').textContent=V.dim<0?NY:cut;music();dirty=1};
const curSeed=()=>S.seeds.find(q=>q.id===W.id);
const setDim=d=>{if(d===V.dim)return;const o=V.dim;closeSheet();if(o===0&&d===-1){V.x/=8;V.z/=8}else if(o===-1&&d===0){V.x*=8;V.z*=8}else if(d===1){V.x=0;V.z=0;V.s=Math.min(V.s,1)}else if(o===1){V.x=W.spawn?W.spawn[0]:0;V.z=W.spawn?W.spawn[1]:0}V.dim=d;cut=null;tapB=null;vel=null;fly=null;ui();save();if(o===0&&d===-1)toast('Nether coordinates are the Overworld ones divided by 8')};
document.querySelectorAll('#dims .b').forEach(b=>b.onclick=()=>{click();setDim(+b.dataset.d)});
$('#cutb').onclick=()=>{click();if(V.dim<0){toast('The Nether has a roof, so it is always cut open. Move the slider to change the height.');return}cut=cut===null?-20:null;tapB=null;ui()};
let cutq=0;$('#cuts').oninput=e=>{const v=+e.target.value;$('#cutv').textContent=v;clearTimeout(cutq);cutq=setTimeout(()=>{if(V.dim<0)NY=v;else cut=v;tapB=null;dirty=1},90)};
for(const[q,n]of[['#cdn',-1],['#cup',1]])$(q).onclick=()=>{click();const r=$('#cuts');r.value=+r.value+n;r.oninput({target:r})};
$('#zin').onclick=()=>{click();smoothZoom(2);save()};$('#zout').onclick=()=>{click();smoothZoom(.5);save()};
/* place card */
const VT=m=>{const n=W.names[m.b];return m.t===0?(m.v?'Zombie village':cap({plains:'plains',desert:'desert',savanna:'savanna',taiga:'taiga',snowy_plains:'snowy'}[n]||'')+' village'):ST[m.t][0]};
const openS=m=>{sel=m;const d0=W.spawn&&V.dim===0?Math.round(Math.hypot(m.x-W.spawn[0],m.z-W.spawn[1])):null;const h=el('<div><div class="hero"></div><div class="facts"></div><div class="acts"></div><div class="more"></div></div>');const ic=icv(m.t);h.querySelector('.hero').append(ic,el('<div><b style="font-size:19px">X '+m.x+', Z '+m.z+'</b><br><span style="color:var(--dim)">'+(d0!==null?d0.toLocaleString('en-US')+' blocks from spawn':V.dim<0?'Overworld X '+m.x*8+', Z '+m.z*8:'')+'</span></div>'));
  const A=h.querySelector('.acts');A.append(el('<button class="b cu">Zoom in</button>',()=>{const d=DT.get(m.t+'/'+m.x+'/'+m.z);zoomS(m,d&&d!==1?d:null)}),el('<button class="b">Copy /tp</button>',()=>copy('/tp @s '+m.x+' '+(V.dim<0?70:V.dim>0?80:100)+' '+m.z)),el('<button class="b">Pin it</button>',()=>pinDlg(m.x+8,m.z+8,null,VT(m))),el('<button class="b">Next nearest</button>',()=>near(m.t,m.x,m.z,m)));
  const F=h.querySelector('.facts'),f=(a,b)=>F.append(el('<div class="fact"><span>'+a+'</span><span>'+b+'</span></div>'));
  if(m.t===4)f('Basement','<span>'+(m.v?'Yes':'No')+'</span>');if(m.t===21)f('Kind',['Housing units','Hoglin stables','Treasure room','Bridge'][m.v]);if(m.t===23)f('End ship',m.v?'Yes':'No');if(m.t===11||m.t===22){f('Size',m.v&1?'Giant':'Normal');if(m.t===11)f('Where',m.v&2?'Buried':'On the surface')}if(m.t===9)f('Where',m.v?'Washed up on land':'Under water');if(m.t===15)f('Biome',bName(W.names[m.b]));
  sheet('place',VT(m),[h]);dirty=1;
  detail(m,d=>{if(sel!==m)return;if(d.b[4]<300&&[12,13,14,16,18,19].includes(m.t))f('Height','Y '+d.b[4]+' to '+d.b[5]);
    if(m.t===0||m.t===5||m.t===15||m.t===13||m.t===12||m.t===21){const c={};let bed=0,ch=0,tr=0,va=0;for(const q of d.p){if(q[6]<0)continue;const i=INF[q[6]]||{};bed+=i.bed||0;ch+=i.chest||0;tr+=i.trial_spawner||0;va+=i.vault||0;const n=pieceName(q);if(n&&m.t===0)c[n]=(c[n]||0)+1}if(m.t===0){f('Beds',bed);f('Buildings',Object.values(c).reduce((a,b)=>a+b,0)-(c['Village center']||0))}if(ch)f('Chests',ch);if(tr)f('Trial spawners',tr);if(va)f('Vaults',va);
      const l=Object.entries(c).filter(q=>q[0]!=='Village center').sort((a,b)=>b[1]-a[1]);if(l.length){const M_=h.querySelector('.more');M_.append(el('<h3>Buildings</h3>'));for(const[n,k]of l)M_.append(el('<div class="fact"><span>'+n+'</span><span>'+k+'</span></div>'))}}
    if(m.t===19){f('Rooms',d.p.length);const e=eyeN(d.eyes);if(e>=0)f('Eyes already in the portal',e+' of 12')}
    if(m.t===20){f('Blaze spawners',d.p.filter(q=>q[7]===105).length);f('Nether wart rooms',d.p.filter(q=>q[7]===113).length)}
    if(m.t===6)h.querySelector('.more').append(el('<p style="color:var(--dim);margin-top:14px">The place is right, but the rooms inside a mansion are only a sketch.</p>'))})};
const zoomS=(m,d)=>{const go=d=>{if(d.p.length){const b=d.b,w=Math.max(b[2]-b[0],20)+16,h=Math.max(b[3]-b[1],20)+16,sw=$('#sheet').classList.contains('on')?CW-400:CW;const s=Math.min(14,Math.max(3.1,Math.min(sw/w,(CH-120)/h)));flyTo((b[0]+b[2]+1)/2+(CW-sw)/2/s,(b[1]+b[3]+1)/2,s)}else flyTo(m.x,m.z,5)};d?go(d):detail(m,go)};
/* find */
let ftab=0;const near=async(t,x,z,skip,v)=>{toast('Looking...');const tk=W.tok;const r=await askP({op:'nearS',t,x:Math.round(x),z:Math.round(z),n:8,max:t===6?150000:60000,v:v||0});if(tk!==W.tok||!r)return;const l=r.l.filter(q=>!skip||q[4]>8);if(!l.length){toast('None of those within reach.');return}if(skip){const q=l[0],m={t,x:q[0],z:q[1],b:q[2],v:q[3]};S.mask|=1<<t;openS(m);zoomS(m)}else list(t,l)};
const list=(t,l)=>{S.mask|=1<<t;dirty=1;const x0=V.x,z0=V.z;const n=[el('<button class="b" style="margin-bottom:16px">Back to the list</button>',()=>findUI())];const g=el('<div class="lst"></div>');for(const q of l){const dx=q[0]-x0,dz=q[1]-z0,dir=['E','SE','S','SW','W','NW','N','NE'][(Math.round(Math.atan2(dz,dx)/(Math.PI/4))+8)%8];const m={t,x:q[0],z:q[1],b:q[2],v:q[3]},e=el('<button class="li"><span>'+esc(VT(m))+'<br><small style="color:var(--dim);font-weight:500">X '+q[0]+', Z '+q[1]+'</small></span><em>'+q[4].toLocaleString('en-US')+' '+dir+'</em></button>',()=>{openS(m);zoomS(m)});e.prepend(icv(t));g.append(e)}n.push(g);sheet('find','Closest',n)};
const nearB=async n=>{const id=ids[n];if(id===undefined){toast('That biome is not in '+vName(W.v));return}toast('Looking for '+bName(n)+'...');const d=NETH.includes(n)?-1:ENDB.includes(n)?1:0,cv=CAVE.includes(n);if(d!==V.dim)setDim(d);const tk=W.tok,r=await askP({op:'nearB',dim:d,b:id,x:Math.round(V.x),z:Math.round(V.z),ys:cv?(n==='deep_dark'?[-52,-30]:[-20,10,35,-45]):[999]});if(tk!==W.tok||!r)return;if(!r.r){toast('No '+bName(n)+' close enough to find.');return}if(cv){cut=r.r[2]}else if(d===0)cut=null;ui();hi=id;flyTo(r.r[0],r.r[1],Math.max(.35,Math.min(2,V.s)));toast(bName(n)+' at X '+r.r[0]+', Z '+r.r[1])};
const findUI=()=>{const t=el('<div class="tabs"></div>');['Structures','Biomes'].forEach((n,i)=>t.append(el('<button class="b'+(ftab===i?' on':'')+'">'+n+'</button>',()=>{ftab=i;findUI()})));const g=el('<div class="lgrid"></div>');
  if(ftab===0){if(isBE())g.append(el('<p style="grid-column:1/3">Bedrock puts its structures in other places, so only the land and the biomes are shown for it.</p>'));else ST.forEach((s,i)=>{if(s[2]!==V.dim||!has(i))return;const e=el('<button class="li"><span>'+s[0]+'</span></button>',()=>near(i,V.x,V.z));e.prepend(icv(i));g.append(e)});
    if(V.dim===0&&!isBE()){const e=el('<button class="li"><span>World spawn</span></button>',()=>{closeSheet();W.spawn&&flyTo(W.spawn[0],W.spawn[1],Math.max(V.s,1))});e.prepend(icv('s'));g.append(e)}
    if(RW&&RW.head.base[V.dim]&&RW.head.base[V.dim].h>=.4){const e=el('<button class="li"><span>My base</span></button>',()=>{closeSheet();goBase()});e.prepend(icv('p'));g.prepend(e)}}
  else{const L=V.dim<0?NETH:V.dim>0?ENDB:Object.keys(BC).filter(n=>!NETH.includes(n)&&!ENDB.includes(n)).sort((a,b)=>bName(a)<bName(b)?-1:1);for(const n of L){if(ids[n]===undefined||!inVer(n))continue;g.append(el('<button class="li"><i class="chip" style="background:#'+BC[n]+'"></i><span>'+bName(n)+'</span></button>',()=>nearB(n)))}}
  sheet('find','Find',[el('<p style="color:var(--dim)">Tap one to find the closest to the middle of the map.</p>'),t,g])};
const inVer=n=>{const v=isBE()?11:W.v;return!({pale_garden:v<6,dappled_forest:v<10,sulfur_caves:v<9,ice_caves:v<11,cherry_grove:v<3,mangrove_swamp:v<1,deep_dark:v<1}[n])};
const has=t=>{const v=W.v;return!(t===12&&v<1||t===13&&v<4||t===14&&v<3||t===15&&v<10)};
$('#find').onclick=()=>{click();findUI()};
/* layers */
const tg=(k,n,d,f)=>el('<button class="tg'+(S.opt[k]?' on':'')+'"><span>'+n+(d?'<small>'+d+'</small>':'')+'</span><i></i></button>',e=>{S.opt[k]=S.opt[k]?0:1;e.currentTarget.classList.toggle('on',!!S.opt[k]);save();dirty=1;f&&f()});
const layersUI=()=>{const g=el('<div class="lgrid"></div>');ST.forEach((s,i)=>{if(s[2]!==V.dim||!has(i))return;const e=el('<button class="li'+(S.mask>>i&1?'':' off')+'" aria-pressed="'+(S.mask>>i&1)+'"><span>'+s[1]+'</span></button>',ev=>{S.mask^=1<<i;ev.currentTarget.classList.toggle('off',!(S.mask>>i&1));save();dirty=1});e.prepend(icv(i));g.append(e)});
  const bt=el('<div class="row" style="margin:12px 0 4px"></div>');const all=on=>{ST.forEach((s,i)=>{if(s[2]===V.dim)S.mask=on?S.mask|1<<i:S.mask&~(1<<i)});save();dirty=1;layersUI()};bt.append(el('<button class="b">Show all</button>',()=>all(1)),el('<button class="b">Hide all</button>',()=>all(0)));
  const mw=el('<div class="row" style="margin-bottom:18px"></div>');if(RW)mw.append(tgB());mw.append(el('<button class="b">My world</button>',worldUI));sheet('layers','Layers',[mw,el('<h3 style="margin-top:0">Structures</h3>'),...(isBE()?[el('<p>Not available for Bedrock.</p>')]:[g,bt]),el('<h3>Up close</h3>'),tg('roof','Roofs','Turn off to look inside buildings'),tg('under','Buried structures','Strongholds, ancient cities and more, seen through the ground'),tg('trees','Trees and plants','Just for looks. Their exact spots are not from the seed'),tg('names','Building names'),el('<h3>Helpers</h3>'),tg('grid','Chunk grid'),tg('slime','Slime chunks','Java worlds only')])};
$('#layers').onclick=()=>{click();layersUI()};
/* go to */
const signIn=(id,v)=>'<div class="row" style="gap:6px"><button class="b sign" data-for="'+id+'">'+(v<0?'\u2212':'+')+'</button><input id="'+id+'" inputmode="numeric" autocomplete="off" value="'+Math.abs(v)+'"></div>';
const readN=id=>{const i=$('#'+id),t=i.value.trim(),n=parseInt(t.replace(/[^\d-]/g,''),10)||0;const s=document.querySelector('[data-for="'+id+'"]').textContent;return n<0?n:s==='+'?n:-n};
$('#goto').onclick=$('#info').onclick=()=>{click();const b=el('<div><label for="gx">X</label>'+signIn('gx',Math.round(V.x))+'<label for="gz" style="margin-top:14px">Z</label>'+signIn('gz',Math.round(V.z))+'<div class="acts" style="margin-top:20px"></div></div>');b.querySelectorAll('.sign').forEach(s=>s.onclick=()=>{click();s.textContent=s.textContent==='+'?'\u2212':'+'});const go=()=>{const x=readN('gx'),z=readN('gz');dclose();flyTo(x,z,Math.max(V.s,2));tapB=null;save()};b.querySelector('.acts').append(el('<button class="b cu">Go there</button>',go),el('<button class="b">Copy place</button>',()=>copy(readN('gx')+' '+readN('gz'))));b.addEventListener('keydown',e=>{if(e.key==='Enter'){e.stopPropagation();go()}});dlg('Go to coordinates',[b])};
/* pins */
const pinDlg=(x,z,p,nm)=>{click();const b=el('<div><label for="pn">Name</label><input id="pn" data-nt maxlength="28" autocomplete="off" placeholder="My base"><p style="color:var(--dim);margin:12px 0 18px">X '+x+', Z '+z+'</p><div class="stack"></div></div>'),i=b.querySelector('input');i.value=p?p.n:nm||'';const ok=()=>{const n=i.value.trim()||'Pin';if(p)p.n=n;else{let c=curSeed();if(!c)c=addSeed('');c.pins=c.pins||[];c.pins.push({x,z,d:V.dim,n});toast('Pinned')}save();dclose();ui()};b.querySelector('.stack').append(el('<button class="b cu">'+(p?'Save name':'Add pin')+'</button>',ok));if(p)b.querySelector('.stack').append(el('<button class="b">Copy /tp</button>',()=>copy('/tp @s '+x+' 100 '+z)),el('<button class="b">Delete pin</button>',()=>{const c=curSeed();c.pins=c.pins.filter(q=>q!==p);save();dclose();dirty=1}));i.addEventListener('keydown',e=>{if(e.key==='Enter')ok()});dlg(p?p.n:'New pin',[b]);$('#dlg h2').setAttribute('data-nt','')};
$('#pin').onclick=()=>pinDlg(Math.floor(V.x),Math.floor(V.z));
/* saved seeds */
const thumb=()=>{try{drawTiles();const c=document.createElement('canvas');c.width=184;c.height=108;const q=c.getContext('2d'),r=184/108,w=Math.min(gl0.width,gl0.height*r);q.drawImage(gl0,(gl0.width-w)/2,(gl0.height-w/r)/2,w,w/r,0,0,184,108);return c.toDataURL('image/jpeg',.6)}catch(e){return''}};
const addSeed=n=>{const c={id:Date.now().toString(36)+Math.floor(Math.random()*1e3),n:n||'Seed '+String(W.seed).slice(0,8),s:String(W.seed),t:W.txt,v:W.v,th:thumb(),pins:[],x:Math.round(V.x),z:Math.round(V.z),k:V.s,d:V.dim};S.seeds.unshift(c);W.id=c.id;if(S.seeds.length>=10)done('lib');save();ui();return c};
const nameDlg=(c)=>{const b=el('<div><label for="sn">Name</label><input id="sn" data-nt maxlength="40" autocomplete="off" placeholder="My survival world"><p style="margin:12px 0 18px;color:var(--dim)" data-nt>'+esc(c?c.s:W.seed)+'</p><div class="stack"></div></div>'),i=b.querySelector('input'),s=b.querySelector('.stack');i.value=c?c.n:'';
  const ok=()=>{const n=i.value.trim();if(c){if(n)c.n=n}else{addSeed(n);chime();toast('Saved')}save();dclose();ui();cards()};i.addEventListener('keydown',e=>{if(e.key==='Enter')ok()});s.append(el('<button class="b cu">'+(c?'Save name':'Save seed')+'</button>',ok));if(c){s.append(el('<button class="b">Copy seed</button>',()=>copy(c.s)));let sure=0;s.append(el('<button class="b">Delete</button>',e=>{if(!sure){sure=1;e.currentTarget.textContent='Tap again to delete this seed and its pins';return}S.seeds=S.seeds.filter(q=>q!==c);if(W.id===c.id)W.id=0;save();dclose();ui();cards()}))}dlg(c?'Saved seed':'Save this seed',[b])};
$('#save').onclick=()=>{click();nameDlg(curSeed())};$('#pname').onclick=()=>{click();const c=curSeed();c?nameDlg(c):copy(String(W.seed))};
const cards=()=>{const g=$('#cards');$('#libn').textContent=S.seeds.length?S.seeds.length+' saved':'';if(!S.seeds.length){g.replaceChildren(el('<p class="empty">Nothing here yet. Open a map and tap Save to keep a seed with its own name and pins.</p>'));return}
  g.replaceChildren(...S.seeds.map(c=>{const e=el('<div class="card"><button class="op" data-nt></button><button class="b ed" aria-label="Edit '+esc(c.n)+'"><svg viewBox="0 0 24 24"><path d="M4 20l1-5L16 4l4 4L9 19z"/></svg></button></div>'),o=e.querySelector('.op');o.innerHTML=(c.th?'<img alt="" src="'+c.th+'">':'<span class="noth"></span>')+'<b>'+esc(c.n)+'</b><small>'+esc(c.s)+'</small><small>'+vName(c.v)+((c.pins||[]).length?', '+c.pins.length+(c.pins.length===1?' pin':' pins'):'')+'</small>';o.onclick=()=>{click();enter();openWorld(BigInt(c.s),c.t,c.v,{id:c.id,x:c.x,z:c.z,k:c.k,d:c.d})};e.querySelector('.ed').onclick=()=>{click();nameDlg(c)};return e}))};
/* screens */
const keepSpot=()=>{const c=curSeed();if(c&&screen==='map'){c.x=Math.round(V.x);c.z=Math.round(V.z);c.k=V.s;c.d=V.dim;c.th=thumb()||c.th}};
const enter=()=>{screen='map';closeSheet();ui()};
const toStart=()=>{keepSpot();fly=vel=null;tapB=null;closeSheet();screen='start';const c=S.cur;$('#ver').value=W.v;ui();cards();save(1);$('#cont').disabled=false;$('#cont').style.opacity=1;if(cut!==null){cut=null}dirty=1};
const openTyped=t=>{const s=parseSeed(t),v=+$('#ver').value;enter();openWorld(s,t.trim(),v);const c=S.seeds.find(q=>q.s===String(s)&&q.v===v);if(c){W.id=c.id;ui()}save();document.activeElement&&document.activeElement.blur()};
$('#go').onclick=()=>{click();openTyped($('#seed').value)};$('#seed').addEventListener('keydown',e=>{if(e.key==='Enter')openTyped($('#seed').value)});
$('#rnd').onclick=()=>{click();$('#seed').value='';openTyped('')};
$('#cont').onclick=()=>{click();enter();save()};
$('#hub').onclick=()=>goHub();const goHub=()=>{if(F3.on)F3.exit();keepSpot();save(1);location.href='index.html'};
$('#mw').onclick=()=>{click();worldUI()};$('#shelp').onclick=()=>{click();helpUI()};$('#slog').onclick=()=>{click();logUI()};
const pause=()=>{const s=el('<div class="stack"></div>');s.append(el('<button class="b cu">Resume</button>',()=>dclose()));if(F3.on)s.append(el('<button class="b">Back to the map</button>',()=>{dclose();F3.exit()}));s.append(el('<button class="b">All seeds</button>',()=>{dclose();if(F3.on)F3.exit();toStart()}),el('<button class="b">Logbook</button>',()=>{dclose();logUI()}),el('<button class="b">How it works</button>',()=>{dclose();helpUI()}),tg('mus','Music','',music),tg('snd','Sounds'),el('<button class="b">Go back to games</button>',goHub));dlg('Paused',[s],{x:'Close'})};
$('#menu').onclick=()=>{click();pause()};
const logUI=()=>{const L=S.log,bs=Object.keys(BC),kinds=[...Array(ST.length).keys()].filter(i=>i!==22);const n=[];const mt=(t,a,b)=>el('<div style="margin-bottom:16px"><div style="display:flex;justify-content:space-between"><b>'+t+'</b><span>'+a+' of '+b+'</span></div><div class="meter"><i style="width:'+a/b*100+'%"></i></div></div>');
  n.push(el('<p style="color:var(--dim)">Zoom all the way in on something to log it.</p>'),mt('Goals',count(L.g),GO.length),mt('Structures',count(L.s),kinds.length),mt('Biomes',count(L.b),bs.length),el('<h3>Goals</h3>'));for(const g of GO)n.push(el('<div class="goal'+(L.g[g[0]]?' on':'')+'"><i></i><span><b>'+g[1]+'</b><small>'+g[2]+'</small></span></div>'));
  n.push(el('<h3>Structures</h3>'));const g=el('<div class="lgrid"></div>');for(const i of kinds){const e=el('<div class="li'+(L.s[i]?'':' off')+'"><span>'+ST[i][0]+'</span></div>');e.prepend(icv(i));g.append(e)}n.push(g,el('<h3>Biomes</h3>'));const b=el('<div class="lgrid"></div>');for(const k of bs)b.append(el('<div class="li'+(L.b[k]?'':' off')+'"><i class="chip" style="background:#'+BC[k]+'"></i><span>'+bName(k)+'</span></div>'));n.push(b);sheet('log','Logbook',n)};
const helpUI=()=>sheet('help','How it works',[el('<div><h3>Moving around</h3><p>Drag to move, pinch to zoom, double-tap to jump in. Keep zooming and the map turns into single blocks. Tap a block to see what it is. Hold a spot to drop a pin.</p><h3>What is exact</h3><p>Biomes, land height, and where structures are come from the same math Java Minecraft uses, for versions 1.18 to 26.4. Villages, bastions, trial chambers, ancient cities, camps and outposts are put together piece by piece the way the game does it.</p><h3>What is not</h3><p>Trees, flowers and small patches of dirt or gravel are only for looks. Mansion rooms, monuments and temples are sketches in the right place. Caves show the big ones, not ravines. Very rarely the game skips a structure because the ground was wrong.</p><h3>Flying</h3><p>Tap Fly in 3D to go into the world at the middle of the map. Left thumb moves, right thumb looks around, the arrows go up and down. Tap a block to see its name, or tap doors, gates, buttons, levers and chests to use them. Buttons and levers work what they are wired to through redstone, and piston doors open too. Nothing you do here changes your real world. Walk mode has gravity, and Up jumps. Places you have really been show every block. Everywhere else is built from the seed, and buildings there are simple.</p><h3>Your own world</h3><p>My world reads a Java world from a computer and draws the blocks you really placed. Turn roofs off, or use the cut button and slide through every height. Ores hidden inside rock are not shown, so it cannot spoil your mining.</p><h3>Bedrock</h3><p>Bedrock worlds have the same land and biomes for the same seed, but the structures are in other places. Pick Bedrock in the version list to hide them.</p><h3>Getting your seed</h3><p>Type /seed in chat, or look at the world settings.</p><p style="color:var(--dim)">Seedscope is a fan tool. It is not made or approved by Mojang or Microsoft. World math: cubiomes by Cubitect, xpple and others (MIT license).</p></div>')]);
__FLY__
$('#fly3').onclick=()=>{click();F3.enter()};
/* ---------- keyboard ---------- */
const held=new Set();const typing=()=>{const a=document.activeElement;return a&&/INPUT|SELECT|TEXTAREA/.test(a.tagName)&&a.type!=='range'};
window.SS={F3,f3:()=>F3.on&&F3.ready&&!busyUI(),WK,on:()=>screen==='map'&&!busyUI()&&!typing(),hold:(k,v)=>{v?held.add(k):held.delete(k)},z:f=>{smoothZoom(f);save()},btn:q=>{const b=$(q);b&&b.click()},dim:setDim,esc:()=>$(busyUI()?'#dx':F3.on?'#f3q':$('#sheet').classList.contains('on')?'#shx':screen==='map'?'#menu':'#none'),V,S,W,TI,MK,DT,tiles:()=>{let n=need.length;for(const t of TI.values())if(t.q)n++;return n},flyTo,openTyped,get cut(){return cut},set cut(v){cut=v;ui()},done,shown:()=>shown,near,nearB,worldUI,takeFile,goBase,get RW(){return RW}};
addEventListener('blur',()=>{held.clear();F3.hk.clear()});
/* ---------- start ---------- */
const fatal=t=>{dlg('Something is missing',[el('<p>'+t+'</p>')])};
const size=()=>{DP=Math.min(2,window.devicePixelRatio||1);CW=innerWidth;CH=innerHeight;for(const c of[gl0,ov]){c.width=Math.round(CW*DP);c.height=Math.round(CH*DP)}dirty=1};addEventListener('resize',size);
$('#ver').append(...VERS.map(v=>{const o=document.createElement('option');o.value=v[0];o.textContent=v[1];return o}));
icon($('#logo'),IC[0].concat(),'58b498');
const boot2=()=>{const c=S.cur;if(c&&c.s!==undefined){try{openWorld(BigInt(c.s),c.t||'',c.v,{id:c.id,x:c.x,z:c.z,k:c.k,d:c.d})}catch(e){}$('#ver').value=c.v}else{openWorld(12345n,'12345',11,{x:-3300,z:-5700,k:.3});$('#cont').disabled=true;$('#cont').style.opacity=.45}screen='start';ui();cards()};
size();glInit();ui();cards();requestAnimationFrame(loop);boot().catch(e=>{console.error(e);fatal('The map engine did not load. Check the internet connection once, then it works offline.')});
})();
