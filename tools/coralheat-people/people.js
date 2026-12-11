/* ---------- our own people: sculpted by Claude (assets/coralheat/man|woman[_lo].glb), animated by HumanAnims.
   Each person is ONE skinned mesh: the parts they wear are merged, and a slot per vertex picks its colour. ---------- */
const PSLOT={skin:0,eyes:1,eyebrows:2,hair:3,top:4,undershirt:5,tie:6,pants:7,belt:8,shoes:9,soles:10,cap:11,visor:12,badge:13,skirt:14,apron:15};
function partSlot(n){if(n.startsWith('hair_'))return 3;if(n==='tee'||n==='shirt'||n==='collar'||n==='jacket')return 4;if(n.startsWith('skirt'))return 14;if(n==='cap'||n==='police_cap')return 11;if(n==='police_visor')return 12;return PSLOT[n]??0;}
const PEOPLE={},PCOMBO=new Map();let HANDQ={R:new THREE.Quaternion(),L:new THREE.Quaternion(),LP:new THREE.Quaternion()};
function basisQ(u0,n0,u1,n1){/* rotation taking rest directions (u0,n0) onto (u1,n1) */const a=new THREE.Matrix4(),b=new THREE.Matrix4();
  const U0=u0.clone().normalize(),N0=n0.clone().sub(U0.clone().multiplyScalar(n0.dot(U0))).normalize(),W0=new V3().crossVectors(U0,N0);
  const U1=u1.clone().normalize(),N1=n1.clone().sub(U1.clone().multiplyScalar(n1.dot(U1))).normalize(),W1=new V3().crossVectors(U1,N1);
  a.makeBasis(U0,N0,W0);b.makeBasis(U1,N1,W1);return new THREE.Quaternion().setFromRotationMatrix(b.multiply(a.transpose()));}
function prepPeople(){for(const sx of['m','f'])for(const lo of[0,1]){const g=AS[(sx==='m'?'man':'woman')+(lo?'_lo':'')];if(!g)continue;const parts={};g.scene.traverse(o=>{if(o.isSkinnedMesh)parts[o.name]=o.geometry;});PEOPLE[sx+lo]={g,parts};}
  AS.clips={m:HumanAnims.build(HumanAnims.rigInfo(AS.man.scene)),f:HumanAnims.build(HumanAnims.rigInfo(AS.woman.scene))};
  /* how the hands sit on a gun (holder frame: -Z = barrel, +Y = top). Rest hand: fingers along the arm, palm down-in, thumb forward */
  const c=Math.SQRT1_2;
  HANDQ.R=basisQ(new V3(-c,-c,0),new V3(c,-c,0),new V3(0,-.34,-1),new V3(-1,.05,0));
  HANDQ.L=basisQ(new V3(c,-c,0),new V3(-c,-c,0),new V3(.6,.15,-.78),new V3(.42,.9,.05));
  HANDQ.LP=basisQ(new V3(c,-c,0),new V3(-c,-c,0),new V3(.25,-.35,-.9),new V3(.95,.1,0));}
function peopleTemplate(sx,lo,names){const key=sx+lo+':'+names.join(',');let T=PCOMBO.get(key);if(T)return T;const P=PEOPLE[sx+lo]||PEOPLE[sx+'0'];
  const gs=[];let nv=0,ni=0;for(const n of names){const g=P.parts[n];if(!g)continue;gs.push([g,partSlot(n)]);nv+=g.attributes.position.count;ni+=g.index.count;}
  const pos=new Float32Array(nv*3),nor=new Int8Array(nv*3),col=new Uint8Array(nv*4),si=new Uint8Array(nv*4),sw=new Uint8Array(nv*4),sl=new Uint8Array(nv),idx=new(nv>65535?Uint32Array:Uint16Array)(ni);
  let vo=0,io=0;for(const[g,s]of gs){const A=g.attributes,n=A.position.count,p=A.position,nm=A.normal,cc=A.color,j=A.skinIndex,w=A.skinWeight;
    const nf=nm.normalized?1:127,wf=w.normalized?1:255;
    for(let i=0;i<n;i++){const k=vo+i;pos[k*3]=p.getX(i);pos[k*3+1]=p.getY(i);pos[k*3+2]=p.getZ(i);nor[k*3]=nm.getX(i)*nf;nor[k*3+1]=nm.getY(i)*nf;nor[k*3+2]=nm.getZ(i)*nf;
      if(cc){const cf=cc.normalized?1:255;col[k*4]=cc.getX(i)*cf;col[k*4+1]=cc.getY(i)*cf;col[k*4+2]=cc.getZ(i)*cf;col[k*4+3]=255;}else{col[k*4]=col[k*4+1]=col[k*4+2]=col[k*4+3]=255;}
      si[k*4]=j.getX(i);si[k*4+1]=j.getY(i);si[k*4+2]=j.getZ(i);si[k*4+3]=j.getW(i);sw[k*4]=w.getX(i)*wf;sw[k*4+1]=w.getY(i)*wf;sw[k*4+2]=w.getZ(i)*wf;sw[k*4+3]=w.getW(i)*wf;sl[k]=s;}
    const ix=g.index.array;for(let q=0;q<ix.length;q++)idx[io+q]=ix[q]+vo;vo+=n;io+=ix.length;}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.setAttribute('normal',new THREE.BufferAttribute(nor,3,true));G.setAttribute('color',new THREE.BufferAttribute(col,4,true));
  G.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));G.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4,true));G.setAttribute('slot',new THREE.BufferAttribute(sl,1));G.setIndex(new THREE.BufferAttribute(idx,1));G.computeBoundingSphere();
  const root=THREE.SkeletonUtils.clone(P.g.scene);let proto=null;const rm=[];root.traverse(o=>{if(o.isSkinnedMesh){if(!proto)proto=o;rm.push(o);}});
  const mesh=new THREE.SkinnedMesh(G,PBASE);mesh.name='person';proto.parent.add(mesh);mesh.bind(proto.skeleton,proto.bindMatrix);for(const o of rm)o.parent.remove(o);
  T={scene:root};PCOMBO.set(key,T);return T;}
const PBASE=new THREE.MeshStandardMaterial({vertexColors:true,skinning:true,roughness:.8,metalness:0});
function peopleMat(){const m=PBASE.clone();m.envMapIntensity=.7;const pc=[],pr=[];for(let i=0;i<16;i++){pc.push(new THREE.Color(1,1,1));pr.push(new THREE.Vector2(.8,0));}
  const U={uPC:{value:pc},uPR:{value:pr}};m.userData.U=U;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float slot;uniform vec3 uPC[16];uniform vec2 uPR[16];varying vec3 vPC;varying vec2 vPR;').replace('#include <begin_vertex>','#include <begin_vertex>\n{int pSlot=int(slot+.5);vPC=uPC[pSlot];vPR=uPR[pSlot];}');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vPC;varying vec2 vPR;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vPC;').replace('#include <roughnessmap_fragment>','float roughnessFactor=vPR.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vPR.y;');};
  m.customProgramCacheKey=()=>'chpeople1';return m;}
const HAIR_M=['short','short','short','buzz','curly'],HAIR_F=['long','long','bun'];
function outfitParts(sx,o){const P=['skin','eyes','eyebrows','shoes','soles'];const top=o.top||'tee';
  if(top==='shirt')P.push('shirt','collar');else if(top==='jacket'){P.push('jacket','undershirt');if(o.tie)P.push('tie');}else P.push('tee');
  if(o.skirt&&sx==='f')P.push(o.skirtLen==='short'?'skirt_short':'skirt_long');else P.push('pants');
  if(o.belt||top==='shirt'||top==='jacket')P.push('belt');if(o.badge)P.push('badge');if(o.apron&&sx==='f')P.push('apron');
  if(o.police)P.push('police_cap','police_visor');else if(o.cap)P.push('cap');
  if(o.style!=='bald')P.push('hair_'+o.style);return P;}
const SHOES=[0xf2f2f0,0x1a1a1a,0x5a3a24,0xe8e4dc,0x2a3a5a,0xb02a2a,0x3a3a3a];
function makeHuman(o={}){const sx=o.sex||'m';const full=o.full||!PEOPLE[sx+'1'];
  if(!o.style)o.style=(o.police||o.cap)?(sx==='m'?'buzz':'bun'):pick(sx==='m'?HAIR_M:HAIR_F);if(sx==='f'&&!/long|bun/.test(o.style))o.style='long';if(sx==='m'&&/long|bun/.test(o.style))o.style='short';
  const T=peopleTemplate(sx,full?0:1,outfitParts(sx,o));const root=THREE.SkeletonUtils.clone(T.scene);let mesh=null;root.traverse(m=>{if(m.isSkinnedMesh)mesh=m;});
  const mt=mesh.material=peopleMat();mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
  const H={root,mesh,sex:sx,o,cur:'idle',cast:[mesh],fine:[],eyes:[],mats:[mt]};peopleColours(H);
  if(o.scale)root.scale.setScalar(o.scale*(sx==='f'?1:1));
  const mixer=new THREE.AnimationMixer(root);const A={};const clips=AS.clips[sx];for(const k in HCLIP){const cl=clips.find(c=>c.name===HCLIP[k]);if(cl){A[k]=mixer.clipAction(cl);if(k==='death'||k==='land'||k==='reload'||k==='jump'){A[k].setLoop(THREE.LoopOnce);A[k].clampWhenFinished=k==='death';}}}
  A.idle.time=R()*6;A.idle.play();H.mixer=mixer;H.A=A;H.bones=boneMap(root);scene.add(root);return H;}
function peopleColours(H){const o=H.o,U=H.mesh.material.userData.U,C=U.uPC.value,Rg=U.uPR.value;const set=(s,hex,r,m=0)=>{C[s].setHex(hex);Rg[s].set(r,m);};
  const hair=o.hair??0x2a1c12;const hc=new THREE.Color(hair);
  set(0,o.skin??0xd8a888,.58);set(1,0xffffff,.12);C[2].copy(hc).multiplyScalar(.92);Rg[2].set(.9,0);set(3,hair,.55);
  set(4,o.shirt??0xf2f2f0,o.top==='jacket'?.7:.88);set(5,o.under??0xf4f4f0,.8);set(6,o.tie??0x8a1a2a,.45);set(7,o.pants??0x3a5a8a,.9);set(8,o.beltc??0x241a14,.45);
  set(9,o.shoes??(o.top==='jacket'?0x141414:pick(SHOES)),.5);set(10,o.top==='jacket'||o.police?0x1a1a1a:0xf4f4f2,.85);set(11,o.cap??0x22305a,.75);set(12,0x101010,.25,.2);set(13,0xd8b040,.3,1);set(14,o.skirt??0x3a2a4a,.85);set(15,o.apron??0xf0ece0,.9);}
function addCap(H,col){/* caps are part of the outfit now: rebuild with one */}
