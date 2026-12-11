import re,sys
P='/home/claude/my-games/coralheat.html'
s=open(P).read()
def rep(old,new,cnt=1):
    global s
    n=s.count(old)
    assert n==cnt, (n, old[:120])
    s=s.replace(old,new)
def cut(a,b,new):
    global s
    i=s.index(a); j=s.index(b,i)
    s=s[:i]+new+s[j:]
anims=open('/home/claude/hgen/anims.js').read()
people=open('/home/claude/hgen/people.js').read()
guns=open('/home/claude/hgen/guns.js').read()
# 1. animations as their own script, right before the core
core_tag='<script>\n/* ===================== CORAL HEAT · core ===================== */'
assert s.count(core_tag)==1
s=s.replace(core_tag,'<script>\n'+anims+'\n</script>\n'+core_tag)
# 2. people
cut('function prepHumanLo(){','function humanLOD(',people)
# 3. guns
cut('function makePistol(){','const _ik=',guns)
rep("const HANDQ={R:new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.1,PI*.5,PI*.05,'YXZ')),L:new THREE.Quaternion().setFromEuler(new THREE.Euler(.2,-PI*.5,-PI*.42,'YXZ'))};","")
rep("_q.copy(G.holder.quaternion).multiply(HANDQ.L);","_q.copy(G.holder.quaternion).multiply(pist?HANDQ.LP:HANDQ.L);")
# 4. no more hunch fix needed: our clips are upright
rep("const POST={idle:[-.03,-.05,-.06,-.22,.06,.12],walk:[-.03,-.04,-.05,-.17,.04,.06],run:[-.16,-.14,-.12,-.3,-.04,.0]};","const POST={idle:[0,0,0,0,0,0],walk:[0,0,0,0,0,0],run:[0,0,0,0,0,0]};")
# 5. assets
rep("function loadAssets(onP){const GLBS=['human_lo','human','hanims','rifle'];","const CHBASE='assets/coralheat/';\nfunction loadAssets(onP){const GLBS=['man','woman','man_lo','woman_lo'];")
rep("const go=again=>GL.load(ABASE+g+'.glb',","const go=again=>GL.load(CHBASE+g+'.glb',")
rep("else if(g==='human_lo'){tick();res();}","else if(/_lo$/.test(g)){tick();res();}")
rep("prepHumanLo();msg('Building Coral City');","prepPeople();msg('Building Coral City');")
# 6. pedestrians: men and women, real skin tones, real clothes
rep("const SKINS=[0xffffff,0xf0d0b8,0xd8a888,0xb07a58,0x8a5a3e,0x5a3a28,0xe8c0a0];","const SKINS=[0xf2d0b8,0xe6bc9c,0xd8a888,0xc4916c,0xa8744e,0x80543a,0x5e3c28,0xe8c4a8];")
rep("const PANTS=[0xffffff,0xc8c0b0,0x2a2a30,0x8a7a6a,0xe8e0d0,0x3a3a5a,0xffffff];","const PANTS=[0x3a5a8a,0xc8c0b0,0x2a2a30,0x8a7a6a,0xe8e0d0,0x3a3a5a,0x4a6a9a,0x2e4468,0x6a6e50];\nconst SKIRTS=[0x2a2a30,0x3a2a4a,0xd84a6a,0x40b8a0,0xe8dcc0,0x3a5a8a,0xb8402a];\nfunction civLook(){const f=R()<.46;const L={sex:f?'f':'m',top:R()<.72?'tee':'shirt',shirt:pick(SHIRTS),pants:pick(PANTS),hair:pick(HAIRS)};if(f&&R()<.34){L.skirt=pick(SKIRTS);L.skirtLen=R()<.5?'short':'long';}if(!f&&R()<.12)L.cap=pick([0x1a1a1a,0xd84a4a,0x2a4a8a,0xf0f0f0]);return L;}")
rep("const look=kind==='cop'?{shirt:0x22305a,pants:0x161c30,cap:0x141a2a,shoes:0x111111}:kind==='gang'?{shirt:o.shirt??0x8a1a1a,pants:o.pants??0x1a1a1a,cap:o.cap}:{shirt:pick(SHIRTS),pants:pick(PANTS),hair:pick(HAIRS)};",
    "const look=kind==='cop'?{sex:'m',top:'shirt',police:1,badge:1,shirt:0x22305a,pants:0x161c30,cap:0x141a2a,shoes:0x111111}:kind==='gang'?{sex:'m',shirt:o.shirt??0x8a1a1a,pants:o.pants??0x1a1a1a,cap:o.cap,hair:pick(HAIRS)}:o.look?{}:civLook();")
# 7. player outfits (top = what kind of top)
rep("const OUTFITS=[{n:'Street',shirt:0xffffff,pants:0xffffff,price:0},{n:'Coral Linen',shirt:0xff8a7a,pants:0xf0e8d8,price:300},{n:'Night Out',shirt:0x1a1a1a,pants:0x2a2a30,price:450},{n:'Tropic',shirt:0x2ab8a0,pants:0xe8dcc0,price:350},{n:'Boss Suit',shirt:0xe8e4dc,pants:0xe8e4dc,price:1500},{n:'Track',shirt:0x3a5ad8,pants:0x1a2a6a,price:250},{n:'Sunset',shirt:0xffb03a,pants:0x3a3a3a,price:400},{n:'Royal',shirt:0x6a2ab8,pants:0x1a1a1a,price:900}];",
    "const OUTFITS=[{n:'Street',shirt:0xf2f2f0,pants:0x3a5a8a,price:0},{n:'Coral Linen',shirt:0xff8a7a,pants:0xf0e8d8,price:300,top:'shirt'},{n:'Night Out',shirt:0x1a1a1a,pants:0x2a2a30,price:450,top:'shirt'},{n:'Tropic',shirt:0x2ab8a0,pants:0xe8dcc0,price:350},{n:'Boss Suit',shirt:0xe8e4dc,pants:0xe8e4dc,price:1500,top:'jacket',under:0x8ab8e8},{n:'Track',shirt:0x3a5ad8,pants:0x1a2a6a,price:250},{n:'Sunset',shirt:0xffb03a,pants:0x3a3a3a,price:400},{n:'Royal',shirt:0x6a2ab8,pants:0x1a1a1a,price:900,top:'jacket',under:0x111111}];\nconst PLOOK={sex:'m',skin:0xc89a78,hair:0x1a1410,style:'short',shoes:0xf2f2f0};")
rep("function buildPlayer(){const O=playerOutfit();PL.ch=makeHuman({full:true,shirt:O.shirt,pants:O.pants});PL.ch.root.position.set(PL.x,PL.y,PL.z);}",
    "function playerLook(){const O=playerOutfit();return{...PLOOK,full:true,shirt:O.shirt,pants:O.pants,top:O.top||'tee',under:O.under,shoes:O.top==='jacket'?0x141414:PLOOK.shoes};}\nfunction buildPlayer(){PL.ch=makeHuman(playerLook());PL.ch.root.position.set(PL.x,PL.y,PL.z);}")
rep("function applyOutfit(){const O=playerOutfit();for(const m of PL.ch.mats)if(m.name==='outfit'&&m.userData.U){m.userData.U.uShirt.value.setHex(O.shirt);m.userData.U.uPants.value.setHex(O.pants);}}",
    "function applyOutfit(){const old=PL.ch;const H=makeHuman(playerLook());H.root.position.copy(old.root.position);H.root.rotation.copy(old.root.rotation);H.root.visible=old.root.visible;PL.ch=H;disposeHuman(old);}")
# 8. contacts: dressed by the outfit system
rep("  rosa:{shirt:0x8a3a5a,pants:0x2a2226,skin:0xc8906a,scale:.9,hair:0x7a7670,style:'bun',skirt:0x3a2a4a,apron:0xf0ece0,shoes:0x2a1a14},",
    "  rosa:{sex:'f',top:'shirt',shirt:0x8a3a5a,pants:0x2a2226,skin:0xc8906a,scale:.98,hair:0x7a7670,style:'bun',skirt:0x3a2a4a,skirtLen:'long',apron:0xf0ece0,shoes:0x2a1a14},")
rep("  dex:{shirt:0x2a3e5a,pants:0x2a3e5a,skin:0x7a4e34,scale:1.04,cap:0x1a1a1a,shoes:0x1a1a1a,rag:1},",
    "  dex:{sex:'m',top:'shirt',shirt:0x2a3e5a,pants:0x2a3e5a,skin:0x7a4e34,scale:1.04,cap:0x1a1a1a,shoes:0x1a1a1a,rag:1,hair:0x141010},")
rep("  vince:{shirt:0x16161a,pants:0x16161a,skin:0xd8b090,scale:1.0,hair:0x141414,shoes:0x0a0a0a,tie:0x8a1a2a},",
    "  vince:{sex:'m',top:'jacket',shirt:0x16161a,pants:0x16161a,skin:0xd8b090,scale:1.0,hair:0x141414,style:'short',shoes:0x0a0a0a,tie:0x8a1a2a,under:0xf4f4f0},")
rep("  shaw:{shirt:0x9a8460,pants:0x2a2a30,skin:0xe0b898,scale:1.02,hair:0x6a5a4a,shoes:0x2a1a14},",
    "  shaw:{sex:'m',top:'shirt',shirt:0x9a8460,pants:0x2a2a30,skin:0xe0b898,scale:1.02,hair:0x6a5a4a,style:'buzz',shoes:0x2a1a14},")
rep("  marisol:{shirt:0xd84a7a,pants:0xd8a888,skin:0xd8a888,scale:.92,hair:0x1a120c,style:'long',skirt:0xd84a7a,shoes:0x111111},",
    "  marisol:{sex:'f',top:'tee',shirt:0xd84a7a,pants:0xd8a888,skin:0xd8a888,scale:1.0,hair:0x1a120c,style:'long',skirt:0xd84a7a,skirtLen:'short',shoes:0x111111},")
rep("  king:{shirt:0xece8e0,pants:0xece8e0,skin:0xe8c4a8,scale:1.02,hair:0xc8c4bc,shoes:0xd8d0c0}};",
    "  king:{sex:'m',top:'jacket',shirt:0xece8e0,pants:0xece8e0,skin:0xe8c4a8,scale:1.02,hair:0xc8c4bc,style:'short',shoes:0xd8d0c0,under:0x2a2a30}};")
rep("function dressContact(p,key){const L=CLOOK[key];if(!L)return;const H=p.ch;if(L.style)addHairStyle(H,L.hair,L.style);if(L.skirt)addSkirt(H,L.skirt,key==='marisol'?.42:.66);if(L.apron)addApron(H,L.apron);if(L.tie)addTie(H,L.tie);}",
    "function dressContact(p,key){/* contacts are dressed by makeHuman from CLOOK */}")
rep("const p=new Ped('civ',x,z,{persist:true,full:true,name:SPEAK[key]?SPEAK[key][0]:key,look:{shirt:L.shirt,pants:L.pants,shoes:L.shoes,hair:L.hair},skin:L.skin,scale:L.scale});",
    "const p=new Ped('civ',x,z,{persist:true,full:true,name:SPEAK[key]?SPEAK[key][0]:key,look:{...L},skin:L.skin,scale:L.scale});")
rep("  if(L.cap)addCap(p.ch,L.cap);dressContact(p,key);p.contact=key;","  dressContact(p,key);p.contact=key;")
drv=open('/home/claude/hgen/driver.js').read()
cut('function geoDriver(){','function haloMat(){',drv)
rep("let HEADBEAM=null,DRVB=null,DRVH=null,HALO=null,SKID=null;","let HEADBEAM=null,DRVB=null,DRVH=null,DRVF=null,HALO=null,SKID=null;")
rep("DRVH=new THREE.InstancedMesh(dg.head,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6}),MAXC);\n  for(const m of[DRVB,DRVH]){m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(MAXC*3),3);",
    "DRVH=new THREE.InstancedMesh(dg.head,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6}),MAXC);DRVF=new THREE.InstancedMesh(dg.fixed,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7}),MAXC);\n  for(const m of[DRVB,DRVH,DRVF]){m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(MAXC*3).fill(1),3);")
rep("DRVB.setMatrixAt(dn,_m4);DRVH.setMatrixAt(dn,_m4);","DRVB.setMatrixAt(dn,_m4);DRVH.setMatrixAt(dn,_m4);DRVF.setMatrixAt(dn,_m4);")
rep("DRVB.count=DRVH.count=dn;for(const m of[DRVB,DRVH]){","DRVB.count=DRVH.count=DRVF.count=dn;for(const m of[DRVB,DRVH,DRVF]){")
rep("_c.setHex(isP?c.pass.skin:c===PL.car?0xffffff:SKINC[(h>>>8)%SKINC.length]);","_c.setHex(isP?c.pass.skin:c===PL.car?PLOOK.skin:SKINC[(h>>>8)%SKINC.length]);")
open(P,'w').write(s)
print('patched ok', len(s))
