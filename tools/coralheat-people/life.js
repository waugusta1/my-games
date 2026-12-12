/* ---------- city life: people on benches and beach loungers, chatting groups, phone calls, friends walking
   together, beach strollers, street vendors you can buy from, dogs on leads, pigeons and seagulls ---------- */
const LIFE={t:0,T:0,seats:[],groups:[],vend:[],dogs:[],flocks:[],gulls:[],birds:null,uT:{value:0},inited:false};
function lifeCap(){return QUAL.q===0?6:QUAL.q===1?11:18;}
function lifeCount(){let n=0;for(const p of PEDS)if(p.life&&p.state==='life'&&!p.dead)n++;return n;}
function initLife(){
  for(const b of INST.bench||[]){const[x,y,z,ry]=b;const fx=sin(ry),fz=cos(ry),rx=cos(ry),rz=-sin(ry);for(const o of[-.45,.45])LIFE.seats.push({k:'sit',x:x+rx*o-fx*.02,z:z+rz*o-fz*.02,y,ry,p:null,roll:-1});}
  for(const l of INST.lounger||[]){const[x,y,z,ry]=l;LIFE.seats.push({k:'lie',x:x-sin(ry)*.5,z:z-cos(ry)*.5,y,ry,p:null,roll:-1});}
  initVendors();initBirds();LIFE.inited=true;}
function endLife(p){const L=p.life;if(L&&L.seat){if(L.seat.p===p)L.seat.p=null;p.x+=sin(L.seat.ry)*.6;p.z+=cos(L.seat.ry)*.6;}p.life=null;if(p.state==='life')p.state='walk';p.target=null;p.ring=null;}
/* what a ped doing an activity does this frame: [move x, move z, speed, animation] */
function lifeAI(p,dt){const L=p.life;
  if(L.k==='sit'||L.k==='lie'){const s=L.seat;p.x=s.x;p.z=s.z;p.ry=s.ry;p.y=s.y;L.t-=dt;if(L.t<=0||(!PL.car&&hyp(PL.x-p.x,PL.z-p.z)<1.1)){endLife(p);return[0,0,0,'idle'];}return[0,0,0,L.k];}
  if(L.k==='talk'){const g=L.g;if(g.done){endLife(p);return[0,0,0,'idle'];}p.ry+=angd(p.ry,atan2(g.x-p.x,g.z-p.z))*min(1,dt*3);return[0,0,0,g.m[g.sp]===p?'talk':'idle'];}
  if(L.k==='phone'){L.t-=dt;if(L.t<=0){endLife(p);return[0,0,0,'idle'];}return[0,0,0,'phone'];}
  if(L.k==='follow'){const f=L.lead;if(!f||f.removed||f.dead||f.state==='flee'||f.room){endLife(p);return[0,0,0,'idle'];}
    const fx=sin(f.ry),fz=cos(f.ry),rx=cos(f.ry),rz=-sin(f.ry);const tx=f.x+rx*L.side*.75-fx*.1-p.x,tz=f.z+rz*L.side*.75-fz*.1-p.z,l=hyp(tx,tz);
    if(l<.3){p.ry+=angd(p.ry,f.ry)*min(1,dt*4);const a=f.ch.cur;return[0,0,0,a==='talk'||a==='phone'?'idle':'idle'];}return[tx/l,tz/l,clamp(l*2.4,.6,f.speed*1.3+.5),l>3.5?'run':'walk'];}
  if(L.k==='stroll'){if(L.w>0){L.w-=dt;p.ry+=angd(p.ry,PI/2)*min(1,dt*2);if(L.w<=0)L.tx=null;return[0,0,0,L.call?'phone':'idle'];}
    if(L.tx==null){L.tx=rnd(497,560);L.tz=clamp(p.z+rnd(-40,40),-460,460);L.call=R()<.15;}const tx=L.tx-p.x,tz=L.tz-p.z,l=hyp(tx,tz);if(l<.6){L.w=rnd(4,14);return[0,0,0,'idle'];}return[tx/l,tz/l,p.speed*.85,'walk'];}
  if(L.k==='vendor'){const v=L.v;const dx=v.px-p.x,dz=v.pz-p.z,l=hyp(dx,dz);if(l>.3)return[dx/l,dz/l,1.3,'walk'];
    const dP=hyp(PL.x-p.x,PL.z-p.z);p.ry+=angd(p.ry,dP<7&&!PL.car?atan2(PL.x-p.x,PL.z-p.z):v.ry)*min(1,dt*3);return[0,0,0,dP<3.5&&!PL.car?'talk':'idle'];}
  endLife(p);return[0,0,0,'idle'];}

/* ---- street vendors: a cart, a vendor and a snack for a few dollars ---- */
const VENDK=[{n:'Coco Frío',c:0x2a9a52,u:[0x2a9a52,0xf4f0e6],item:'An ice-cold coconut',hp:20,price:4,goods:0x3a8a2a},
 {n:'Hot Dogs',c:0xc8302a,u:[0xc8302a,0xf0c020],item:'A hot dog with everything',hp:35,price:5,goods:0xc87a3a},
 {n:'Helados',c:0x3a90d0,u:[0xff8ab0,0xf4f0e6],item:'Two scoops of mango ice cream',hp:15,price:3,goods:0xffd0e0},
 {n:'Frutas',c:0xe8802a,u:[0xe8802a,0x2a9a52],item:'A cup of mango, papaya and pineapple',hp:25,price:4,goods:0xf0b030},
 {n:'Churros',c:0x8a4a1a,u:[0xf0c020,0x8a4a1a],item:'Churros with dulce de leche',hp:25,price:4,goods:0xd89a4a},
 {n:'Batidos',c:0xd8487a,u:[0xd8487a,0xf4f0e6],item:'A papaya batido',hp:20,price:4,goods:0xf0a0b8}];
function initVendors(){const r=mulberry32(5150);const spots=[];let guard=0;
  const ok=(x,z,rad)=>{queryCol(x,z,rad,_cl);if(_cl.length)return false;for(const s of spots)if(hyp(s.x-x,s.z-z)<60)return false;return true;};
  while(spots.length<16&&guard++<4000){const e=EDGES[floor(r()*EDGES.length)];if(e.bridge)continue;const sd=r()<.5?1:-1;const rx=-e.dz,rz=e.dx;const t=RH+16+r()*max(0,e.L-2*RH-32);
    const x=e.a.x+e.dx*t+rx*sd*(RH+2.4),z=e.a.z+e.dz*t+rz*sd*(RH+2.4);const b=blockAt(x,z);if(!b||b.d==='suburb'||b.d==='mansion'||b.d==='docks')continue;if(!ok(x,z,2.4))continue;
    spots.push({x,z,ry:atan2(-rx*sd,-rz*sd),k:VENDK[floor(r()*VENDK.length)]});}
  for(const z of[-330,-90,170,390]){const x=499;if(ok(x,z,1.6))spots.push({x,z,ry:-PI/2,k:VENDK[[0,2,3,5][spots.length%4]]});}
  /* one merged mesh for every cart */const parts=[];const wedge=[];for(let i=0;i<8;i++)wedge.push(new THREE.ConeGeometry(1.15,.38,1,1,true,i*TAU/8,TAU/8));
  for(const s of spots){const L=[];const k=s.k;
    L.push([T(new THREE.BoxGeometry(1.7,.55,.8),0,.74,0),k.c],[T(new THREE.BoxGeometry(1.8,.05,.9),0,1.04,0),0xd0d4d8],[T(new THREE.BoxGeometry(1.72,.06,.82),0,.44,0),0x3a3a3e],
      [T(new THREE.BoxGeometry(1.2,.3,.03),0,.8,.415),0xf4f0e6],[T(new THREE.BoxGeometry(1.0,.08,.035),0,.8,.43),k.u[1]],
      [T(new THREE.CylinderGeometry(.25,.25,.08,12),-.6,.25,.44,PI/2),0x1a1a1a],[T(new THREE.CylinderGeometry(.25,.25,.08,12),.6,.25,.44,PI/2),0x1a1a1a],
      [T(new THREE.CylinderGeometry(.25,.25,.08,12),-.6,.25,-.44,PI/2),0x1a1a1a],[T(new THREE.CylinderGeometry(.25,.25,.08,12),.6,.25,-.44,PI/2),0x1a1a1a],
      [T(new THREE.CylinderGeometry(.03,.03,1.5,6),.55,1.8,-.25),0xb8bcc0],[T(new THREE.BoxGeometry(.06,.06,.7),-1.0,1.0,0),0xb8bcc0]);
    for(let i=0;i<8;i++)L.push([T(wedge[i],.55,2.66,-.25),k.u[i&1]]);
    for(let i=0;i<5;i++)L.push([T(new THREE.SphereGeometry(.09,8,6),-.55+i*.22,1.13,.15+(i&1)*.12),k.goods]);
    L.push([T(new THREE.BoxGeometry(.4,.3,.35),.1,1.22,-.2),0xf4f4f4]);
    for(const[g,c]of L){g.rotateY(s.ry);g.translate(s.x,CURB,s.z);if(s.x>490)g.translate(0,terrainH(s.x,s.z)-CURB,0);parts.push([g,c]);}
    addCirc(s.x,s.z,1.0,1.2);
    const fx=sin(s.ry),fz=cos(s.ry);const v={s,k,px:s.x-fx*.95,pz:s.z-fz*.95,ry:s.ry,p:null};LIFE.vend.push(v);
    SHOPS.push({id:'vend'+LIFE.vend.length,n:k.n,at:{x:s.x+fx*1.25,z:s.z+fz*1.25},col:'#ffd27a',hidden:()=>!v.p||v.p.dead||v.p.removed||!v.p.life||v.p.life.k!=='vendor'||hyp(v.p.x-v.px,v.p.z-v.pz)>.6,open:()=>vendorCard(v)});}
  if(parts.length){const g=mergeGeos(parts);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.05,side:THREE.DoubleSide}));m.castShadow=m.receiveShadow=true;scene.add(m);}}
function vendorCard(v){const k=v.k;openCard(k.n,'Street vendor',`<p class="note">${k.item}. +${k.hp} health.</p><div class="btns"><button class="btn${S.money<k.price?' off':''}" id="vY">Buy · ${fmt(k.price)}</button><button class="btn alt" id="vN">Not now</button></div>`);
  $('vY').onclick=()=>{if(!spend(k.price))return;PL.hp=min(100,PL.hp+k.hp);S.hp=PL.hp;SFX.pickup();closeCard();toast(k.item.replace(/^(A|An|Two) /,'')+' · +'+k.hp+' health');if(typeof hudMoney==='function')hudMoney();};$('vN').onclick=()=>closeCard();}
function vendorTick(v,px,pz,blocked){const d=hyp(v.s.x-px,v.s.z-pz);const p=v.p;
  if(p&&(p.removed||p.dead)){v.p=null;return;}
  if(p){if(p.state==='walk'&&!p.dead){p.state='life';p.life={k:'vendor',v};}return;}
  if(blocked||d>95||d<20&&inView(v.s.x,v.s.z))return;
  const np=new Ped('civ',v.px,v.pz);np.state='life';np.life={k:'vendor',v};np.ry=v.ry;np.vendor=1;v.p=np;}

/* ---- dogs on leads ---- */
const DOGC=[[0xc8964a,0xe8d0a0],[0x1c1c1e,0x3a3a3e],[0xf0ece4,0x8a5a32],[0x7a7a80,0xd8d8dc],[0x8a5a2a,0x2a1a10],[0xe8dcc8,0xe8dcc8]];
let DOGMAT=null;
function makeDog(){const[c1,c2]=pick(DOGC);const sc=rnd(.75,1.2);const E=(sx,sy,sz,x,y,z,c,rx=0,rz=0)=>[T(new THREE.SphereGeometry(1,10,8),x,y,z,rx,0,rz,sx,sy,sz),c];
  const body=mergeGeos([E(.16,.16,.34,0,.48,0,c1),E(.15,.18,.19,0,.5,.21,c1),E(.085,.12,.1,0,.62,.33,c1,-.55),E(.105,.105,.125,0,.72,.41,c1),E(.055,.052,.1,0,.695,.53,c2),
    E(.026,.02,.02,0,.715,.625,0x111111),E(.04,.085,.022,.07,.79,.39,c2,0,-.35),E(.04,.085,.022,-.07,.79,.39,c2,0,.35),E(.017,.017,.012,.05,.75,.515,0x111111),E(.017,.017,.012,-.05,.75,.515,0x111111),
    E(.098,.03,.1,0,.635,.33,pick([0xd83a2a,0x2a6ad8,0x2aa85a,0xf0c020]),-.55)]);
  if(!DOGMAT)DOGMAT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85});
  const root=new THREE.Group();const bm=new THREE.Mesh(body,DOGMAT);bm.castShadow=true;root.add(bm);
  const legG=mergeGeos([[T(new THREE.CylinderGeometry(.038,.03,.4,7),0,-.2,0),c1],[T(new THREE.SphereGeometry(.04,8,6),0,-.4,.02,0,0,0,1,.7,1.3),c2]]);
  const legs=[];for(const[x,z]of[[.085,.2],[-.085,.2],[.085,-.22],[-.085,-.22]]){const g=new THREE.Group();g.position.set(x,.46,z);const m=new THREE.Mesh(legG,DOGMAT);m.castShadow=true;g.add(m);root.add(g);legs.push(g);}
  const tail=new THREE.Group();tail.position.set(0,.56,-.33);const tm=new THREE.Mesh(mergeGeos([[T(new THREE.CylinderGeometry(.026,.012,.3,6),0,.15,0),c1]]),DOGMAT);tail.add(tm);tail.rotation.x=-.7;root.add(tail);
  root.scale.setScalar(sc);scene.add(root);
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));const leash=new THREE.Line(lg,new THREE.LineBasicMaterial({color:0x2a2a30}));leash.frustumCulled=false;scene.add(leash);
  return{root,legs,tail,leash,sc,ph:R()*9,x:0,z:0,ry:0,v:0,side:R()<.5?1:-1};}
function dogsUpdate(dt){for(let i=LIFE.dogs.length-1;i>=0;i--){const D=LIFE.dogs[i];const o=D.owner;
    if(!o||o.removed||o.dead){scene.remove(D.root);scene.remove(D.leash);D.leash.geometry.dispose();LIFE.dogs.splice(i,1);continue;}
    const vis=o.ch.root.visible;D.root.visible=D.leash.visible=vis;
    const fx=sin(o.ry),fz=cos(o.ry),rx=cos(o.ry),rz=-sin(o.ry);const tx=o.x+rx*D.side*.85+fx*.35,tz=o.z+rz*D.side*.85+fz*.35;const dx=tx-D.x,dz=tz-D.z,l=hyp(dx,dz);
    const want=l<.15?0:min(o.state==='flee'?6:3.2,l*2.6);D.v=lerp(D.v,want,min(1,dt*5));if(D.v>.05){D.ry+=angd(D.ry,atan2(dx,dz))*min(1,dt*6);}else D.ry+=angd(D.ry,o.ry)*min(1,dt*2);
    D.x+=sin(D.ry)*D.v*dt;D.z+=cos(D.ry)*D.v*dt;if(l>4){D.x=tx-dx/l*4;D.z=tz-dz/l*4;}
    if(!vis)continue;const y=groundH(D.x,D.z);const run=D.v>2.2;D.ph+=dt*D.v*(run?5.2:7)/D.sc;const a=min(1,D.v/1.1)*(run?.75:.5);
    D.root.position.set(D.x,y+(run?Math.abs(sin(D.ph))*.04:0),D.z);D.root.rotation.y=D.ry;
    const L=D.legs;if(run){L[0].rotation.x=sin(D.ph)*a;L[1].rotation.x=sin(D.ph+.4)*a;L[2].rotation.x=sin(D.ph+PI)*a;L[3].rotation.x=sin(D.ph+PI+.4)*a;}
    else{L[0].rotation.x=sin(D.ph)*a;L[3].rotation.x=sin(D.ph)*a;L[1].rotation.x=sin(D.ph+PI)*a;L[2].rotation.x=sin(D.ph+PI)*a;}
    D.tail.rotation.z=sin(LIFE.T*(D.v>.1?9:5)+D.ph)*.45;
    const hb=o.ch.bones&&o.ch.bones.RightHand;const P=D.leash.geometry.attributes.position;if(hb&&D.root.visible){hb.getWorldPosition(_v4);P.setXYZ(0,_v4.x,_v4.y-.05,_v4.z);}else P.setXYZ(0,o.x,o.y+.9,o.z);
    P.setXYZ(1,D.x+sin(D.ry)*.3*D.sc,y+.63*D.sc,D.z+cos(D.ry)*.3*D.sc);P.needsUpdate=true;}}

/* ---- pigeons and gulls: one instanced mesh, wings flap in the vertex shader ---- */
const NGULL=14,NPIG=60;
function initBirds(){const g=mergeGeos([[T(new THREE.SphereGeometry(1,8,6),0,0,0,0,0,0,.055,.05,.2),0xffffff],[T(new THREE.SphereGeometry(1,8,6),0,.03,.16,0,0,0,.04,.04,.05),0xffffff],
    [T(new THREE.ConeGeometry(.02,.07,5),0,.025,.235,PI/2),0xf0b020],[T(new THREE.BoxGeometry(.5,.012,.13),.27,.01,.01),0xb8bcc4],[T(new THREE.BoxGeometry(.5,.012,.13),-.27,.01,.01),0xb8bcc4],
    [T(new THREE.BoxGeometry(.1,.01,.1),0,.005,-.2),0xd8dce0],[T(new THREE.BoxGeometry(.11,.013,.08),.5,.01,-.01),0x2a2a2e],[T(new THREE.BoxGeometry(.11,.013,.08),-.5,.01,-.01),0x2a2a2e]]);
  const N=NGULL+NPIG;const fl=new Float32Array(N);g.setAttribute('aFl',new THREE.InstancedBufferAttribute(fl,1));
  const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,side:THREE.DoubleSide});
  m.onBeforeCompile=sh=>{sh.uniforms.uT=LIFE.uT;sh.vertexShader='uniform float uT;\nattribute float aFl;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n  float bph=uT*11.0+instanceMatrix[3].x*1.7+instanceMatrix[3].z*.9;float bw=max(abs(position.x)-.05,0.0);transformed.y+=sin(bph)*bw*1.1*aFl;transformed.z-=bw*bw*.25*aFl;');};
  m.customProgramCacheKey=()=>'birds1';
  const im=new THREE.InstancedMesh(g,m,N);im.frustumCulled=false;im.castShadow=false;im.count=N;
  for(let i=0;i<N;i++){_m4.makeScale(0,0,0);im.setMatrixAt(i,_m4);im.setColorAt(i,_c.setHex(i<NGULL?0xffffff:pick([0x8a8c96,0x7a7e8a,0x9a9aa2,0x6a6670])));}
  scene.add(im);LIFE.birds=im;
  for(let i=0;i<NGULL;i++)LIFE.gulls.push({a:R()*TAU,r:rnd(14,40),h:rnd(9,24),sp:rnd(.18,.35)*(R()<.5?1:-1),port:i>=8,dx:rnd(-30,30),dz:rnd(-60,60)});}
const _bq=new THREE.Quaternion(),_be=new THREE.Euler(),_bs=new V3(),_bp=new V3();
function birdSet(i,x,y,z,ry,roll,s,fl){_be.set(0,ry,roll,'YXZ');_bq.setFromEuler(_be);_bp.set(x,y,z);_bs.set(s,s,s);_m4.compose(_bp,_bq,_bs);LIFE.birds.setMatrixAt(i,_m4);LIFE.birds.geometry.attributes.aFl.array[i]=fl;}
function birdsUpdate(dt){const im=LIFE.birds;if(!im)return;const px=PL.car?PL.car.x:PL.x,pz=PL.car?PL.car.z:PL.z;
  /* gulls circle over the beach and the port */for(let i=0;i<NGULL;i++){const G=LIFE.gulls[i];const cx=G.port?clamp(px,-450,130)+G.dx:560+G.dx*.6,cz=G.port?600+G.dz*.3:clamp(pz,-430,430)+G.dz;
    const far=hyp(cx-px,cz-pz)>260;if(far){birdSet(i,0,-50,0,0,0,0,0);continue;}G.a+=G.sp*dt;const x=cx+cos(G.a)*G.r,z=cz+sin(G.a)*G.r;const ry=atan2(-sin(G.a)*Math.sign(G.sp),cos(G.a)*Math.sign(G.sp));
    const flap=sin(LIFE.T*.45+i*1.7)>.55?1:.12;birdSet(i,x,G.h+sin(LIFE.T*.3+i)*1.5,z,ry,-.35*Math.sign(G.sp),1.15,flap);}
  /* pigeons: small flocks pecking on the ground; they burst into the air when you come close */
  const want=QUAL.q===0?1:QUAL.q===1?2:4;LIFE.flocks=LIFE.flocks.filter(f=>!f.gone);
  if(LIFE.flocks.length<want&&!INT.inside&&R()<dt*2){for(let tries=0;tries<6;tries++){const a=R()*TAU,r=rnd(28,70);const x=px+cos(a)*r,z=pz+sin(a)*r;const b=blockAt(x,z);if(!b||b.d==='docks'||b.d==='mansion')continue;if(r<50&&inView(x,z))continue;
      let fx,fz;if(b.d==='park'){fx=x;fz=z;}else{const C=ringCorners(b);const i=irnd(0,3),j=(i+1)%4;const t=rnd(.15,.85);fx=lerp(C[i][0],C[j][0],t);fz=lerp(C[i][1],C[j][1],t);}
      queryCol(fx,fz,2,_cl);if(_cl.some(o=>o.t===0))continue;const used=new Set();for(const f of LIFE.flocks)for(const b2 of f.b)used.add(b2.i);const B=[];for(let i=NGULL;i<NGULL+NPIG&&B.length<irnd(7,13);i++)if(!used.has(i))B.push({i,x:fx+rnd(-1.8,1.8),z:fz+rnd(-1.8,1.8),ry:R()*TAU,vx:0,vy:0,vz:0,y:0,hop:rnd(0,3)});
      if(B.length)LIFE.flocks.push({x:fx,z:fz,y:groundH(fx,fz),b:B,fly:0});break;}}
  for(const f of LIFE.flocks){const d=hyp(f.x-px,f.z-pz);if(d>140){for(const b of f.b)birdSet(b.i,0,-50,0,0,0,0,0);f.gone=true;continue;}
    if(!f.fly){const near=PL.car?(d<12&&PL.car.speed>3):d<4.5;if(near||f.scare)lifeFly(f);}
    if(f.fly){f.fly+=dt;for(const b of f.b){b.vy=min(b.vy+dt*2.5,5);b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;birdSet(b.i,b.x,f.y+b.y,b.z,atan2(b.vx,b.vz),0,.55,1);}if(f.fly>7){for(const b of f.b)birdSet(b.i,0,-50,0,0,0,0,0);f.gone=true;}}
    else for(const b of f.b){b.hop-=dt;if(b.hop<0){b.hop=rnd(.6,3);b.ry+=rnd(-1.5,1.5);const s=rnd(0,.35);b.x+=sin(b.ry)*s;b.z+=cos(b.ry)*s;}const peck=sin(LIFE.T*7+b.i)>.6?.35:0;birdSet(b.i,b.x,f.y+.045,b.z,b.ry,0,.5,0);
      if(peck){_be.set(peck,b.ry,0,'YXZ');_bq.setFromEuler(_be);_bp.set(b.x,f.y+.045,b.z);_bs.set(.5,.5,.5);_m4.compose(_bp,_bq,_bs);LIFE.birds.setMatrixAt(b.i,_m4);}}}
  im.instanceMatrix.needsUpdate=true;im.geometry.attributes.aFl.needsUpdate=true;}
function lifeFly(f){f.fly=.001;const px=PL.car?PL.car.x:PL.x,pz=PL.car?PL.car.z:PL.z;for(const b of f.b){const a=atan2(b.x-px,b.z-pz)+rnd(-.8,.8);const s=rnd(3,6);b.vx=sin(a)*s;b.vz=cos(a)*s;b.vy=rnd(1.5,3.5);b.y=.05;}if(typeof SFX.flap==='function')SFX.flap(f.x,f.z);}
function lifeScare(x,z){for(const f of LIFE.flocks)if(!f.fly&&hyp(f.x-x,f.z-z)<60)f.scare=1;}

/* ---- the manager: fills seats, starts conversations, phone calls, beach walks, vendors and dogs ---- */
function lifeUpdate(dt){if(!LIFE.inited)return;LIFE.T+=dt;LIFE.uT.value=LIFE.T;birdsUpdate(dt);dogsUpdate(dt);
  LIFE.t-=dt;if(LIFE.t>0)return;LIFE.t=.5;
  const px=PL.car?PL.car.x:PL.x,pz=PL.car?PL.car.z:PL.z;const blocked=!!(window.NOSPAWN||(MISSION&&MISSION.noPeds)||INT.inside);
  for(const s of LIFE.seats)if(s.p&&(s.p.removed||s.p.dead||s.p.state!=='life'||!s.p.life||s.p.life.seat!==s))s.p=null;
  for(const g of LIFE.groups){g.t-=.5;g.st-=.5;if(g.st<=0){g.sp=irnd(0,g.m.length-1);g.st=rnd(2.5,6);}if(g.t<=0||g.m.every(p=>p.removed||p.dead||p.life&&p.life.g!==g||!p.life))g.done=true;}
  LIFE.groups=LIFE.groups.filter(g=>!g.done||g.m.some(p=>p.life&&p.life.g===g));
  for(const v of LIFE.vend)vendorTick(v,px,pz,blocked);
  if(blocked)return;
  let n=lifeCount();const cap=lifeCap();
  /* benches and loungers */for(const s of LIFE.seats){if(n>=cap)break;const d=hyp(s.x-px,s.z-pz);if(d>125){s.roll=-1;continue;}if(s.p||d<26||d>92)continue;if(s.roll<0)s.roll=R();if(s.roll>(s.k==='lie'?.55:.4))continue;if(d<62&&inView(s.x,s.z))continue;
    const p=new Ped('civ',s.x,s.z);p.state='life';p.life={k:s.k,seat:s,t:rnd(45,160)};p.ry=s.ry;p.x=s.x;p.z=s.z;p.y=s.y;syncHuman(p);s.p=p;n++;}
  /* little groups chatting on the sidewalk */const ng=LIFE.groups.filter(g=>!g.done).length;
  if(ng<(QUAL.q===0?1:QUAL.q===1?2:4)&&n<cap+3)for(let tries=0;tries<4;tries++){const a=R()*TAU,r=rnd(32,75);const x=px+cos(a)*r,z=pz+sin(a)*r;const b=blockAt(x,z);if(!b||b.d==='docks'||b.d==='mansion')continue;if(r<58&&inView(x,z))continue;
    const C=ringCorners(b);const i=irnd(0,3),j=(i+1)%4;const t=rnd(.2,.8);const cx=lerp(C[i][0],C[j][0],t)+(b.d==='park'?rnd(-8,8):0),cz=lerp(C[i][1],C[j][1],t)+(b.d==='park'?rnd(-8,8):0);
    queryCol(cx,cz,1.6,_cl);if(_cl.some(o=>o.t===0||hyp((o.x||1e9)-cx,(o.z||1e9)-cz)<1.4))continue;
    const k=R()<.6?2:3;const g={x:cx,z:cz,m:[],t:rnd(30,80),sp:0,st:rnd(1,4),done:false};for(let q=0;q<k;q++){const an=q/k*TAU+rnd(-.35,.35)+R()*TAU;const p=new Ped('civ',cx+sin(an)*.72,cz+cos(an)*.72);p.state='life';p.life={k:'talk',g};p.ry=an+PI;syncHuman(p);g.m.push(p);n++;}
    LIFE.groups.push(g);break;}
  /* the beach: people strolling along the sand */if(px>430&&abs(pz)<480){let ns=0;for(const p of PEDS)if(p.life&&p.life.k==='stroll'&&p.state==='life')ns++;
    if(ns<(QUAL.q===0?2:QUAL.q===1?4:7)){const x=rnd(497,560),z=clamp(pz+rnd(-70,70),-460,460);if(hyp(x-px,z-pz)>28&&!(hyp(x-px,z-pz)<60&&inView(x,z))){const p=new Ped('civ',x,z);p.state='life';p.life={k:'stroll',tx:null,w:0};p.speed=rnd(.9,1.3);n++;}}}
  /* phone calls */for(const p of PEDS){if(p.kind!=='civ'||p.state!=='walk'||p.life||p.room||p.onRoad||p.dead||p.persist||p.contact)continue;if(R()<.005){p.state='life';p.life={k:'phone',t:rnd(6,16)};}}
  /* dogs */const wantD=QUAL.q===0?1:QUAL.q===1?2:4;if(LIFE.dogs.length<wantD){for(const p of PEDS){if(p.kind!=='civ'||p.state!=='walk'||p.life||p.room||p.dead||p.persist||p.contact||p.hasDog)continue;const d=hyp(p.x-px,p.z-pz);if(d<30||d>90||inView(p.x,p.z)&&d<60)continue;
      const D=makeDog();D.owner=p;p.hasDog=1;p.speed=min(p.speed,1.35);D.x=p.x+.8;D.z=p.z;D.ry=p.ry;LIFE.dogs.push(D);break;}}}
