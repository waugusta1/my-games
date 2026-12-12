/* ---------- rampages: step on a red skull, then take down as many gang members as you can before the clock runs out ---------- */
const RAMPS_DEF=[{id:'x1',n:'Havana Heat',x:-200,z:232,w:'pistol',need:12,time:120,gang:{shirt:0x1a5a8a,pants:0x2a2a30,cap:0x1a1a1a},txt:'Tiburones are all over the block'},
 {id:'x2',n:'Downtown Downpour',x:-120,z:-392,w:'smg',need:16,time:120,gang:{shirt:0x2a2a2a,pants:0x1a1a1a},txt:'Kingfisher guards on every corner'},
 {id:'x3',n:'Dockside Brawl',x:-260,z:440,w:'fist',need:8,time:90,gang:{shirt:0x8a1a1a,pants:0x1a1a1a,cap:0xd84a4a},txt:'Fists only, dock workers gone wild'},
 {id:'x4',n:'Shotgun Sunset',x:392,z:160,w:'shotgun',need:14,time:120,gang:{shirt:0xf0f0f0,pants:0x1a5a8a},txt:'El Tiburón\'s cousins on Ocean Drive'},
 {id:'x5',n:'Midtown Mayhem',x:232,z:-232,w:'rifle',need:20,time:150,gang:{shirt:0x3a2a4a,pants:0x2a2a30,cap:0x1a1a1a},txt:'A whole crew of street racers wants a fight'},
 {id:'x6',n:'Suburb Showdown',x:-392,z:-88,w:'smg',need:15,time:120,gang:{shirt:0x2a6a3a,pants:0x2a2a30},txt:'The Palms gang is out for blood'}];
let RAMP=null,RAMPMESH=null;
function rampSnap(){/* put each start on the middle of its sidewalk */for(const r of RAMPS_DEF){const b=blockAt(r.x,r.z);if(!b)continue;const C=ringCorners(b);const x0=C[0][0],z0=C[0][1],x1=C[2][0],z1=C[2][1];let x=clamp(r.x,x0,x1),z=clamp(r.z,z0,z1);
  const dl=[x-x0,x1-x,z-z0,z1-z];const m=Math.min(...dl);if(m===dl[0])x=x0;else if(m===dl[1])x=x1;else if(m===dl[2])z=z0;else z=z1;r.x=x;r.z=z;}}
function rampAvail(r){return!!S.done.m5&&!MISSION&&!JOB&&!RAMP;}
function rampMarks(L,px,pz,inside){if(!S.done.m5||MISSION||JOB||RAMP)return inside;for(const r of RAMPS_DEF){const d=hyp(r.x-px,r.z-pz);if(d<130)L.push({x:r.x,z:r.z,c:S.ramps[r.id]?0x8a2a2a:0xff3a2a,r:1.4,h:1});if(d<1.6&&!PL.car)inside={k:'x',r};}return inside;}
function rampSkulls(){/* floating red skulls over each rampage start */if(RAMPMESH||!S.done.m5)return;const g=mergeGeos([[T(new THREE.SphereGeometry(.32,14,10),0,.1,0,0,0,0,1,1.05,1.1),0xf0ece4],[T(new THREE.BoxGeometry(.38,.2,.3),0,-.17,.06),0xf0ece4],
    [T(new THREE.SphereGeometry(.085,8,6),.12,.1,.27),0x1a0808],[T(new THREE.SphereGeometry(.085,8,6),-.12,.1,.27),0x1a0808],[T(new THREE.ConeGeometry(.04,.08,3),0,-.03,.3,PI),0x1a0808],
    [T(new THREE.BoxGeometry(.04,.08,.02),-.09,-.2,.21),0x1a0808],[T(new THREE.BoxGeometry(.04,.08,.02),0,-.2,.21),0x1a0808],[T(new THREE.BoxGeometry(.04,.08,.02),.09,-.2,.21),0x1a0808]]);
  const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.45,emissive:0xff2010,emissiveIntensity:.35});RAMPMESH=new THREE.InstancedMesh(g,m,RAMPS_DEF.length);RAMPMESH.frustumCulled=false;scene.add(RAMPMESH);}
function rampSkullUpdate(){if(!S.done.m5)return;if(!RAMPMESH)rampSkulls();const show=!MISSION&&!JOB&&!RAMP;RAMPMESH.visible=show;if(!show)return;
  RAMPS_DEF.forEach((r,i)=>{_be.set(0,GAMET*1.6+i,0,'YXZ');_bq.setFromEuler(_be);_bp.set(r.x,groundH(r.x,r.z)+1.6+sin(GAMET*2.4+i)*.12,r.z);_bs.set(1,1,1);_m4.compose(_bp,_bq,_bs);RAMPMESH.setMatrixAt(i,_m4);});RAMPMESH.instanceMatrix.needsUpdate=true;}
function rampCard(r){const done=S.ramps[r.id];const W=WEP[r.w];openCard('Rampage · '+r.n,(done?'Done · ':'')+r.need+' kills in '+floor(r.time/60)+':'+String(r.time%60).padStart(2,'0'),
  `<p class="brief">${r.txt}. You get a ${W.n.toLowerCase()} for this one${r.w==='fist'?'':' with plenty of ammo'}. Take down ${r.need} of them before the clock runs out.</p><p class="note">Prize ${fmt(done?500:2500)}${done?' (already beaten once)':''}</p><div class="btns"><button class="btn" id="rpY">Start</button><button class="btn alt" id="rpN">Not now</button></div>`);
  $('rpY').onclick=()=>{closeCard();rampStart(r);};$('rpN').onclick=()=>closeCard();}
function rampStart(r){clearWanted();const had=!!S.wep[r.w];RAMP={def:r,t:r.time,kills:0,need:r.need,peds:[],had,prevWep:PL.wep,spawnT:0,ammo0:S.ammo[r.w]||0};
  if(r.w!=='fist'){S.wep[r.w]=1;S.ammo[r.w]=(S.ammo[r.w]||0)+(r.w==='shotgun'?60:r.w==='pistol'?120:300);}equip(r.w);flashBig('RAMPAGE','#ff4a3a',2);SFX.pass();}
function rampEnd(win){const r=RAMP.def;for(const p of RAMP.peds){p.persist=false;p.mission=null;if(!p.dead&&hyp(p.x-PL.x,p.z-PL.z)>40)p.remove();else if(!p.dead){p.aggro=0;p.enemy=0;}}
  if(!RAMP.had&&r.w!=='fist'){delete S.wep[r.w];S.ammo[r.w]=RAMP.ammo0;equip(S.wep[RAMP.prevWep]?RAMP.prevWep:'fist');}
  if(win){const first=!S.ramps[r.id];S.ramps[r.id]=1;const pay=first?2500:500;addMoney(pay);banner('Rampage complete',r.n+' · +'+fmt(pay)+(first?' · '+Object.keys(S.ramps).length+' of '+RAMPS_DEF.length:''));SFX.pass();persist();}
  else{banner('Rampage failed',RAMP.kills+' of '+RAMP.need);SFX.fail();}RAMP=null;}
function rampUpdate(dt){if(!RAMP)return;const R0=RAMP;if(PL.dead||MISSION){rampEnd(false);return;}R0.t-=dt;
  for(let i=R0.peds.length-1;i>=0;i--){const p=R0.peds[i];if(p.dead&&!p.counted){p.counted=1;R0.kills++;if(R0.kills<R0.need)toast('Rampage '+R0.kills+' / '+R0.need);}if(p.removed)R0.peds.splice(i,1);}
  if(R0.kills>=R0.need){rampEnd(true);return;}if(R0.t<=0){rampEnd(false);return;}
  /* keep a crowd of them coming at you */R0.spawnT-=dt;const alive=R0.peds.filter(p=>!p.dead).length;const want=R0.def.w==='fist'?5:7;
  if(R0.spawnT<=0&&alive<want){R0.spawnT=.6;for(let tries=0;tries<10;tries++){const a=R()*TAU,rr=rnd(22,40);const x=PL.x+cos(a)*rr,z=PL.z+sin(a)*rr;if(!clearAt(x,z,.8))continue;if(abs(groundH(x,z)-PL.y)>2)continue;
      const g=R0.def.gang;const armed=R0.def.w==='fist'?null:R()<.55?(R()<.25?'smg':'pistol'):null;const p=new Ped('gang',x,z,{persist:true,armed,shirt:g.shirt,pants:g.pants,cap:g.cap,hp:60,cash:irnd(10,40)});p.aggro=1;p.enemy=1;p.alert=80;p.ramp=1;R0.peds.push(p);break;}}}
