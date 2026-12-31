/* ===== SKIN DEEP SPA · 3D faces =====
 A real 3D head you can turn all the way around, covered in blackheads. Pull them with the glass suction bulb,
 watch the tube fill up, pour it out on a tissue. Heads: assets/skindeep (built by tools/skindeep-heads, MakeHuman CC0). */
const H3BIN='assets/skindeep/heads-HASH.bin',H3LIB='assets/skindeep/three-r128.js';
S.h3=Object.assign({open:1,done:{},tot:0,most:0,dumps:0,pops:0,end:0,run:{},seen:0},S.h3||{});
const H3F=[
 {n:'Nico',c:1000,deep:6,pim:4,skin:[214,160,132],lip:[176,92,80],hair:[24,17,13],th:.085,stub:.22,shirt:'#201b19',bg:'#d3ccc2',brow:[28,19,14]},
 {n:'Zuri',c:1400,deep:8,pim:6,skin:[134,82,56],lip:[128,60,56],hair:[16,12,11],th:.06,bun:1,stub:0,shirt:'#4a2338',bg:'#d8cdd0',brow:[16,11,9]},
 {n:'Don Beto',c:1800,deep:14,pim:8,skin:[200,150,122],lip:[158,88,78],hair:[52,47,44],th:.05,stub:.3,shirt:'#26364a',bg:'#cdd2d4',brow:[46,40,36],rec:.16},
 {n:'Mei',c:2300,deep:12,pim:12,skin:[238,190,158],lip:[196,102,98],hair:[18,14,16],th:.06,bun:1,stub:0,shirt:'#2c4a40',bg:'#d2d6cc',brow:[30,22,20]},
 {n:'Marcus',c:2900,deep:22,pim:12,skin:[102,62,43],lip:[104,56,50],hair:[12,10,9],th:.026,stub:.34,shirt:'#35302a',bg:'#d6cfc0',brow:[12,9,8]},
 {n:'Abuelo Julián',c:3600,deep:34,pim:16,skin:[222,166,138],lip:[166,100,92],hair:[176,170,162],th:.06,stub:.12,shirt:'#3a2a22',bg:'#ccc8c2',brow:[150,142,134],rec:.2}
];
const H3TOOLS=[['suction','Suction'],['extractor','Extractor'],['spatula','Spatula'],['strip','Strip'],['tweezers','Tweezers'],['needle','Needle'],['swab','Swab'],['tissue','Tissue']];
const H3TIP={suction:'Hold and slide the <b>Suction</b> bulb over the skin. Everything under the glass gets pulled into the tube.',extractor:'Hold the <b>Extractor</b> anywhere. The ring slides onto the nearest blackhead and pulls it out.',spatula:'Slide the <b>Spatula</b> across the skin to scrape plugs up. Lift your finger to wipe it.',strip:'Tap the skin to stick on a <b>Strip</b>. When it turns dry, tap it again to rip it off.',tweezers:'Hold the <b>Tweezers</b> near a blackhead and they grab it. Best for the big deep ones.',needle:'Tap or drag the <b>Needle</b>. It pops red pimples and the blackheads around them.',swab:'Rub the <b>Swab</b> on the skin. It lifts blackheads out and calms the red, and calm skin pays more coins.'};
const H3={ready:0,on:0,mode:'',tool:'suction',yaw:.9,pit:.05,ty:-.2,dist:5,gy:.9,gp:.05,gty:-.2,gd:5};
UPG.push(['h_wide','Wide Bulb','3D Faces: the Suction bulb covers more skin.','vac'],['h_pow','Strong Pump','3D Faces: every tool pulls plugs out faster.','vac'],['h_tube','Long Tube','3D Faces: the tube holds more before you empty it.','vac']);
TRO.push(['h3a','Brand New Face','Clear a whole 3D face',()=>!!S.h3.done[0]],['h3b','Six Faces','Clear all six 3D faces',()=>H3F.every((f,i)=>S.h3.done[i])],['h3c','Pour It Out','Empty the tube 25 times',()=>S.h3.dumps>=25],['h3d','Ten Thousand','Pull 10,000 plugs from 3D faces',()=>S.h3.tot>=10000],['h3e','Never Ending','Pull 5,000 in one Endless face',()=>S.h3.end>=5000]);

(function(){
let T,ren,scene,cam,key,hemi,D=null,head=null,cur=-1,cv3,bad=0;
const v3=()=>new T.Vector3();
let tA,tB,tC,tD,tE,mA,qA,qB,cA;
const hx=c=>new T.Color(c).convertSRGBToLinear(),lin=a=>new T.Color(a[0]/255,a[1]/255,a[2]/255).convertSRGBToLinear();

/* ---------- loading ---------- */
function loadScript(u){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(Error('load '+u));document.head.appendChild(s);});}
async function boot(){if(H3.ready)return;
 if(!window.THREE)await loadScript(H3LIB);T=window.THREE;
 const r=await fetch(H3BIN);if(!r.ok)throw Error('heads '+r.status);const b=await r.arrayBuffer();
 const u=new DataView(b),hl=u.getUint32(4,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,8,hl)));let o=8+hl;
 const take=(C,n)=>{const by=n*C.BYTES_PER_ELEMENT,a=new C(b.slice(o,o+by));o+=by;return a;};
 D={h,pos:take(Int16Array,h.nv*18),uv:take(Uint16Array,h.nv*2),weld:take(Uint16Array,h.nv),tri:take(Uint16Array,h.nt*3),pt:take(Uint16Array,h.np),pu:take(Uint16Array,h.np*2),wt:take(Uint16Array,h.nw),wu:take(Uint16Array,h.nw*2),wa:take(Int16Array,h.nw),hc:take(Int16Array,h.nv*2),at:take(Uint8Array,h.nv*5)};
 cv3=document.createElement('canvas');cv3.id='hc';document.body.insertBefore(cv3,$('hud'));
 ren=new T.WebGLRenderer({canvas:cv3,antialias:true,powerPreference:'high-performance'});ren.outputEncoding=T.sRGBEncoding;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;
 cv3.addEventListener('webglcontextlost',e=>{e.preventDefault();saveRun();bad=1;});
 cv3.addEventListener('webglcontextrestored',()=>{bad=0;ren.shadowMap.needsUpdate=true;});
 tA=v3();tB=v3();tC=v3();tD=v3();tE=v3();mA=new T.Matrix4();qA=new T.Quaternion();qB=new T.Quaternion();cA=new T.Color();
 scene=new T.Scene();cam=new T.PerspectiveCamera(30,1,.1,40);scene.add(cam);
 hemi=new T.HemisphereLight(0xf4f6ff,0x8a6a5a,.56);scene.add(hemi);
 key=new T.DirectionalLight(0xfff4ea,.80);key.castShadow=true;key.shadow.mapSize.set(1024,1024);const sc=key.shadow.camera;sc.left=-1.9;sc.right=1.9;sc.top=1.9;sc.bottom=-1.9;sc.near=1;sc.far=11;key.shadow.bias=-.0012;key.shadow.normalBias=.012;key.shadow.radius=2.5;scene.add(key,key.target);
 makeMats();makeTools();makePools();bindInput();size();H3.ready=1;}
function size(){if(!ren)return;W=innerWidth;H=innerHeight;ren.setPixelRatio(H3.pr||Math.min(devicePixelRatio||1,1.75));ren.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();}
addEventListener('resize',()=>{if(H3.on)size();});

/* ---------- materials ---------- */
let mSkin,mHair,mCloth,mLash,mBrow,mGlass,mPlug,mBh,mMetal,mDark,mGrey,mWhite,streak;
function streakTex(){const c=mkc(256,256),g=c.getContext('2d'),r=mulberry(5);g.fillStyle='#777';g.fillRect(0,0,256,256);for(let i=0;i<900;i++){const x=r()*256|0,v=(60+r()*190)|0,y=r()*256,l=60+r()*196;g.fillStyle='rgb('+v+','+v+','+v+')';const w=r()<.8?1:2;g.fillRect(x,y,w,l);g.fillRect(x,y-256,w,l);}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t;}
/* fine human skin: soft mottling, tiny pores and faint crossing lines, wraps at the edges */
function poreTex(){const N=512,c=mkc(N,N),g=c.getContext('2d'),r=mulberry(11);g.fillStyle='#a0a0a0';g.fillRect(0,0,N,N);
 const wrap=(x,y,R,f)=>{for(const a of[-N,0,N])for(const b of[-N,0,N])if(x+a>-R&&x+a<N+R&&y+b>-R&&y+b<N+R)f(x+a,y+b);};
 for(let i=0;i<260;i++){const R=14+r()*46,v=r()<.5?0:255,al=.035+r()*.05;wrap(r()*N,r()*N,R,(x,y)=>{const q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,'rgba('+v+','+v+','+v+','+al+')');q.addColorStop(1,'rgba('+v+','+v+','+v+',0)');g.fillStyle=q;g.fillRect(x-R,y-R,2*R,2*R);});}
 g.lineWidth=1;for(let i=0;i<1500;i++){const a=(r()<.5?.7:-.75)+(r()-.5)*.7,l=5+r()*13;g.strokeStyle='rgba(40,40,40,'+(.05+r()*.1)+')';wrap(r()*N,r()*N,20,(x,y)=>{g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.5+(r()-.5)*2,y+Math.sin(a)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();});}
 for(let i=0;i<1700;i++){const R=1.5+r()*2,al=.3+r()*.45;wrap(r()*N,r()*N,R*2,(x,y)=>{const q=g.createRadialGradient(x,y,0,x,y,R*1.7);q.addColorStop(0,'rgba(20,20,20,'+al+')');q.addColorStop(1,'rgba(20,20,20,0)');g.fillStyle=q;g.fillRect(x-R*2,y-R*2,R*4,R*4);});}
 return c;}
function makeMats(){
 const bt=new T.CanvasTexture(poreTex());bt.wrapS=bt.wrapT=T.RepeatWrapping;bt.repeat.set(20,20);bt.anisotropy=4;
 streak=streakTex();
 const U=H3.U={uLip:{value:new T.Color()},uHair:{value:new T.Color()},uStub:{value:0},uNz:{value:bt},uSun:{value:v3()},uRec:{value:0}};
 mSkin=new T.MeshStandardMaterial({color:0xffffff,roughness:.6,metalness:0,bumpMap:bt,bumpScale:.0052});
 mSkin.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aM;attribute vec2 aX;attribute float aO;attribute float aR;varying vec4 vM;varying vec2 vX;varying float vO;varying float vR;varying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvM=aM;vX=aX;vO=aO;vR=aR;vP=position;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vM;varying vec2 vX;varying float vO;varying float vR;varying vec3 vP;uniform vec3 uLip;uniform vec3 uHair;uniform vec3 uSun;uniform float uStub;uniform float uRec;uniform sampler2D uNz;')
  .replace('#include <color_fragment>',`
   float n1=texture2D(uNz,vP.zy*.55+vP.x*.2).r,n2=texture2D(uNz,vP.xy*1.7+vP.z*.6).r,n3=texture2D(uNz,vUv*1.0).r;
   vec3 c=diffuseColor.rgb;c*=.86+.22*n1;c*=.9+.16*n2;c*=mix(vec3(.72,.56,.5),vec3(1.),smoothstep(.12,.52,n3));
   float cheek=exp(-dot(vec3(abs(vP.x)-.55,vP.y+.18,vP.z-.75)*vec3(1.6,2.2,1.5),vec3(abs(vP.x)-.55,vP.y+.18,vP.z-.75)*vec3(1.6,2.2,1.5))*3.);
   float bl=clamp(cheek*.45+vM.w*.5+smoothstep(.3,.7,vM.y)*.5,0.,1.);
   c=mix(c,c*vec3(1.12,.80,.76),bl);
   c=mix(c,c*vec3(.93,.80,.78),smoothstep(.2,.7,vM.z)*.45);
   float jaw=smoothstep(-.28,-.5,vP.y)*smoothstep(-1.02,-.8,vP.y)*smoothstep(.15,.5,vP.z);
   float dots=smoothstep(.55,.35,texture2D(uNz,vUv*2.3).r);
   c=mix(c,c*vec3(.50,.50,.54),uStub*jaw*(.55+.6*dots));
   c=mix(c,uLip*(.85+.3*n2),smoothstep(.18,.5,vM.x));
   c=mix(c,uHair*1.5+c*.12,smoothstep(-.07,.03,vX.x-uRec*smoothstep(.55,1.,vP.z)-(n2-.5)*.1)*.93);
   float rr=vR*(.75+.7*n2);c=mix(c,vec3(c.r*1.06,c.g*.62,c.b*.58),clamp(rr,0.,1.)*.75);
   float ao=mix(.42,1.,smoothstep(.12,.8,vO));c*=mix(vec3(ao),vec3(sqrt(ao),ao,ao),.6);
   diffuseColor.rgb=c;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness;roughnessFactor=mix(roughnessFactor,.36,smoothstep(.2,.6,vM.x));roughnessFactor-=vM.w*.1;roughnessFactor+=(n3-.5)*.25;')
  .replace('#include <tonemapping_fragment>','{float nl=dot(normal,uSun);float w=smoothstep(-.45,.1,nl)*(1.-smoothstep(.05,.5,nl));gl_FragColor.rgb+=diffuseColor.rgb*vec3(.17,.035,.018)*w;float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.5);gl_FragColor.rgb+=diffuseColor.rgb*rim*vec3(.2,.15,.13);}\n#include <tonemapping_fragment>');};
 mHair=new T.MeshPhongMaterial({color:0xffffff,shininess:26,specular:0x2a2a2a,side:T.DoubleSide});
 mHair.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U,{uSt:{value:streak}});
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aH;varying vec4 vH;varying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvH=aH;vP=position;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vH;varying vec3 vP;uniform sampler2D uSt;uniform vec3 uHair;uniform float uRec;')
  .replace('#include <color_fragment>',`
   float s1=texture2D(uSt,vec2(vH.x*1.3,vH.y*.35)).r,s2=texture2D(uSt,vec2(vH.x*3.1+.3,vH.y*.7)).r,s=s1*.55+s2*.45;
   float e=vH.z-uRec*smoothstep(.55,1.,vP.z);
   if(e<(s2-.42)*.26+vH.w*.05)discard;
   if(vH.w>.4&&s<.36+vH.w*.12)discard;
   diffuseColor.rgb=uHair*(.35+1.5*s*s+.25*vH.w);`)
  .replace('#include <specularmap_fragment>','float specularStrength=.25+1.6*s*s;');};
 mCloth=new T.MeshStandardMaterial({color:0x222222,roughness:.86,metalness:0,side:T.DoubleSide,bumpMap:streak,bumpScale:.004});
 mLash=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float x=u.x*760.+sin(u.y*300.)*.5;float k=abs(fract(x)-.5);if(k>.17+.05*sin(floor(x)*2.4))discard;gl_FragColor=vec4(.045,.03,.022,1.);}'});
 mBrow=new T.MeshLambertMaterial({color:0xffffff});
 mGlass=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{k:{value:1}},vertexShader:'varying vec3 n;varying vec3 v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader:'varying vec3 n;varying vec3 v;uniform float k;void main(){vec3 N=normalize(n),V=normalize(v);if(dot(N,V)<0.)N=-N;float f=pow(1.-abs(dot(N,V)),2.3);vec3 R=reflect(-V,N);float s=smoothstep(.90,.97,dot(R,normalize(vec3(-.45,.72,.52))))*.85+smoothstep(.965,.985,dot(R,normalize(vec3(.6,.25,.75))))*.5;vec3 c=mix(vec3(.82,.88,.9),vec3(1.),f);gl_FragColor=vec4(c+s,clamp(.055+f*.62+s,0.,.96)*k);}'});
 mPlug=new T.MeshPhongMaterial({vertexColors:true,shininess:30,specular:0x2a2214});
 mBh=new T.MeshPhongMaterial({color:0xffffff,shininess:20,specular:0x2c2116});
 mMetal=new T.MeshPhongMaterial({color:hx('#a9b0b5'),shininess:120,specular:0xffffff});mDark=new T.MeshPhongMaterial({color:hx('#3a3d40'),shininess:50,specular:0x555555});mGrey=new T.MeshPhongMaterial({color:hx('#c9c6bf'),shininess:60,specular:0x666666});mWhite=new T.MeshPhongMaterial({color:hx('#f4efe6'),shininess:20});}

/* ---------- head ---------- */
let HP,HN,RED,redA,tc,tr2,nSkin;
function part(name,geo,mat,sh){let m=head[name];if(m){m.geometry.dispose();m.geometry=geo;}else{m=new T.Mesh(geo,mat);head[name]=m;head.g.add(m);m.frustumCulled=false;}m.castShadow=!!(sh&1);m.receiveShadow=!!(sh&2);m.visible=true;return m;}
function setHead(k){if(cur===k&&head)return;const F=H3F[k],h=D.h,n=h.nv;if(!head){head={g:new T.Group()};scene.add(head.g);}cur=k;
 const p=new Float32Array(n*3),o=k*n*3;for(let i=0;i<n*3;i++)p[i]=D.pos[o+i]/h.s;HP=p;
 const nn=new Float32Array(n*3),t=D.tri,w=D.weld;
 for(let i=0;i<h.nt*3;i+=3){const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(let q=0;q<3;q++){const j=w[t[i+q]]*3;nn[j]+=x;nn[j+1]+=y;nn[j+2]+=z;}}
 for(let i=0;i<n;i++){const j=w[i]*3;let x=nn[j],y=nn[j+1],z=nn[j+2];if(w[i]===i){const l=Math.hypot(x,y,z)||1;nn[j]=x/=l;nn[j+1]=y/=l;nn[j+2]=z/=l;}else{nn[i*3]=nn[j];nn[i*3+1]=nn[j+1];nn[i*3+2]=nn[j+2];const l=Math.hypot(nn[i*3],nn[i*3+1],nn[i*3+2])||1;nn[i*3]/=l;nn[i*3+1]/=l;nn[i*3+2]/=l;}}
 HN=nn;const uv=new Float32Array(n*2);for(let i=0;i<n*2;i++)uv[i]=D.uv[i]/65535;
 const aM=new Uint8Array(n*4),aO=new Uint8Array(n),aX=new Float32Array(n*2);for(let i=0;i<n;i++){for(let q=0;q<4;q++)aM[i*4+q]=D.at[i*5+q];aO[i]=D.at[i*5+4];aX[i*2]=D.hc[i*2]/h.s;aX[i*2+1]=D.hc[i*2+1]/h.s;}
 RED=new Uint8Array(n);redA=new T.BufferAttribute(RED,1,true);redA.setUsage(T.DynamicDrawUsage);
 const g=new T.BufferGeometry(),A=(m,a,s,z)=>g.setAttribute(m,new T.BufferAttribute(a,s,z));A('position',p,3);A('normal',nn,3);A('uv',uv,2);A('aM',aM,4,true);A('aO',aO,1,true);A('aX',aX,2);g.setAttribute('aR',redA);
 const skinT=[],hairT=[],clothT=[];const nb=h.nb*3;
 for(let i=0;i<nb;i+=3){const a=t[i],b=t[i+1],c=t[i+2];const cd=Math.max(aX[a*2+1],aX[b*2+1],aX[c*2+1]),cm=Math.min(aX[a*2+1],aX[b*2+1],aX[c*2+1]),hd=Math.max(aX[a*2],aX[b*2],aX[c*2]);if(cm<.12)skinT.push(a,b,c);if(cd>0)clothT.push(a,b,c);if(hd>-.02)hairT.push(a,b,c);}
 g.setIndex(new T.BufferAttribute(new Uint16Array(skinT),1));part('skin',g,mSkin,3);
 /* triangles for touch */
 nSkin=skinT.length/3;tr2=new Uint16Array(skinT);tc=new Float32Array(nSkin*4);for(let i=0;i<nSkin;i++){const a=tr2[i*3]*3,b=tr2[i*3+1]*3,c=tr2[i*3+2]*3,x=(p[a]+p[b]+p[c])/3,y=(p[a+1]+p[b+1]+p[c+1])/3,z=(p[a+2]+p[b+2]+p[c+2])/3;tc[i*4]=x;tc[i*4+1]=y;tc[i*4+2]=z;tc[i*4+3]=Math.max((p[a]-x)**2+(p[a+1]-y)**2+(p[a+2]-z)**2,(p[b]-x)**2+(p[b+1]-y)**2+(p[b+2]-z)**2,(p[c]-x)**2+(p[c+1]-y)**2+(p[c+2]-z)**2)*1.02;}
 /* shirt with a rolled collar */
 {const q=new Float32Array(n*3);for(let i=0;i<n;i++){const d=aX[i*2+1],ro=.036+.03*Math.min(1,Math.max(0,d)*3)+.03*Math.min(1,Math.max(0,d-.26)*1.2);const cl=d<0?d:0;for(let a=0;a<3;a++)q[i*3+a]=p[i*3+a]+nn[i*3+a]*ro;q[i*3+1]+=cl;}
  const c=new T.BufferGeometry();c.setAttribute('position',new T.BufferAttribute(q,3));c.setAttribute('uv',new T.BufferAttribute(uv.map(x=>x*30),2));c.setIndex(clothT);c.computeVertexNormals();fixSeams(c);part('cloth',c,mCloth,3);
  /* rolled collar: a soft tube all the way round the neck */
  const NB=40,bx=Array.from({length:NB},()=>[0,0,0,0]);for(let i=0;i<nb;i+=3)for(let q=0;q<3;q++){const a=t[i+q],b=t[i+(q+1)%3],da=aX[a*2+1],db=aX[b*2+1];if((da<0)===(db<0))continue;const f=da/(da-db),x=lerp(p[a*3],p[b*3],f),y=lerp(p[a*3+1],p[b*3+1],f),z=lerp(p[a*3+2],p[b*3+2],f),e=bx[Math.floor((Math.atan2(x,z+.15)/TAU+1)*NB)%NB];e[0]+=x;e[1]+=y;e[2]+=z;e[3]++;}
  const cp=bx.filter(e=>e[3]).map(e=>{const x=e[0]/e[3],y=e[1]/e[3],z=e[2]/e[3],l=Math.hypot(x,z+.15);return new T.Vector3(x+x/l*.04,y-.03,z+(z+.15)/l*.04);});
  const cu=new T.CatmullRomCurve3(cp,true),tg=new T.TubeGeometry(cu,120,.062,12,true),tu=tg.attributes.uv;for(let i=0;i<tu.count;i++)tu.setXY(i,tu.getY(i)*2,tu.getX(i)*26);tg.scale(1,1,1);part('collar',tg,mCloth,3);}
 /* hair: a few thin layers of strands over the scalp */
 {const L=F.th>.03?4:2,idx=new Map(),vs=[];for(const i of hairT)if(!idx.has(i)){idx.set(i,vs.length);vs.push(i);}const m=vs.length,q=new Float32Array(m*L*3),qn=new Float32Array(m*L*3),aH=new Float32Array(m*L*4),ix=[];
  for(let l=0;l<L;l++){const f=l/(L-1);for(let j=0;j<m;j++){const i=vs[j],hd=aX[i*2],e=clamp((hd+.02)/.3,0,1),of=.006+F.th*(.55+.45*f)*Math.pow(e,.55)*(1+.55*clamp(p[i*3+1]-.6,0,1)),J=(l*m+j);for(let a=0;a<3;a++){q[J*3+a]=p[i*3+a]+nn[i*3+a]*of;qn[J*3+a]=nn[i*3+a];}
    const x=p[i*3],y=p[i*3+1],z=p[i*3+2];aH[J*4]=Math.atan2(x,y+.35+Math.max(0,-z)*.2);aH[J*4+1]=z*(F.bun?1:.8)+y*.25;aH[J*4+2]=hd;aH[J*4+3]=f;}for(const i of hairT)ix.push(l*m+idx.get(i));}
  const c=new T.BufferGeometry();c.setAttribute('position',new T.BufferAttribute(q,3));c.setAttribute('normal',new T.BufferAttribute(qn,3));c.setAttribute('aH',new T.BufferAttribute(aH,4));c.setIndex(m*L>65535?new T.BufferAttribute(new Uint32Array(ix),1):new T.BufferAttribute(new Uint16Array(ix),1));part('hair',c,mHair,3);}
 if(F.bun){const c=new T.SphereGeometry(.4,28,20),P0=c.attributes.position,aH=new Float32Array(P0.count*4);for(let i=0;i<P0.count;i++){const x=P0.getX(i),y=P0.getY(i),z=P0.getZ(i),a=Math.atan2(y,x),r=Math.hypot(x,y),tw=1+.05*Math.sin(a*3+r*16);P0.setXYZ(i,x*tw,y*tw,z*.72*tw);aH[i*4]=a*.5+r*2.2;aH[i*4+1]=z+r*.4;aH[i*4+2]=1;}c.setAttribute('aH',new T.BufferAttribute(aH,4));c.computeVertexNormals();const m=part('bun',c,mHair,3);m.position.set(0,.62,-1.12);m.rotation.x=-.35;}else if(head.bun)head.bun.visible=false;
 {let x=0,y=0,z=-9,m=0;for(let i=0;i<n;i++)if(aM[i*4]>110){y+=p[i*3+1];z=Math.max(z,p[i*3+2]);m++;}if(!head.mouth){head.mouth=new T.Mesh(new T.SphereGeometry(1,14,8),new T.MeshBasicMaterial({color:0x1c0705}));head.g.add(head.mouth);}head.mouth.position.set(0,y/m,z-.27);head.mouth.scale.set(.27,.1,.17);}
 /* lashes */
 {const c=new T.BufferGeometry();c.setAttribute('position',new T.BufferAttribute(p,3));c.setAttribute('uv',new T.BufferAttribute(uv,2));c.setIndex(new T.BufferAttribute(D.tri.slice(nb),1));part('lash',c,mLash,0);}
 /* eyebrow hairs */
 {if(!head.brow){const c=new T.ConeGeometry(.0044,.07,3,3,true);c.translate(0,.028,0);const P0=c.attributes.position;for(let i=0;i<P0.count;i++)P0.setZ(i,P0.getZ(i)-.9*P0.getY(i)**2);head.brow=new T.InstancedMesh(c,mBrow,h.nw);head.brow.frustumCulled=false;head.g.add(head.brow);}
  const r=mulberry(k+3);for(let i=0;i<h.nw;i++){onTri(D.wt[i],D.wu[i*2]/65535,D.wu[i*2+1]/65535,tA,tB);const a=D.wa[i]/9000;tC.set(Math.sin(a),Math.cos(a),0).addScaledVector(tB,.1);tC.addScaledVector(tB,-tC.dot(tB)*.75).normalize();tD.crossVectors(tC,tB).normalize();tE.crossVectors(tD,tC);mA.makeBasis(tD,tC,tE);const s=.7+r()*.6;tD.set(1,s,1);mA.scale(tD);mA.setPosition(tA);head.brow.setMatrixAt(i,mA);}head.brow.instanceMatrix.needsUpdate=true;}
 const U=H3.U;mSkin.color.copy(lin(F.skin));U.uLip.value.copy(lin(F.lip));U.uHair.value.copy(lin(F.hair));U.uStub.value=F.stub;U.uRec.value=F.rec||0;mCloth.color.copy(hx(F.shirt));mBrow.color.copy(lin(F.brow));scene.background=new T.Color(F.bg);ren.shadowMap.needsUpdate=true;}
function fixSeams(c){const a=c.attributes.normal.array,w=D.weld,n=w.length;for(let i=0;i<n;i++)if(w[i]!==i){const j=w[i]*3;a[j]+=a[i*3];a[j+1]+=a[i*3+1];a[j+2]+=a[i*3+2];}for(let i=0;i<n;i++){const j=w[i]*3,l=Math.hypot(a[j],a[j+1],a[j+2])||1;if(w[i]===i){a[j]/=l;a[j+1]/=l;a[j+2]/=l;}else{a[i*3]=a[j]/l;a[i*3+1]=a[j+1]/l;a[i*3+2]=a[j+2]/l;}}}
function onTri(t,u,v,P,N){const a=D.tri[t*3]*3,b=D.tri[t*3+1]*3,c=D.tri[t*3+2]*3,w=1-u-v;P.set(HP[a]*w+HP[b]*u+HP[c]*v,HP[a+1]*w+HP[b+1]*u+HP[c+1]*v,HP[a+2]*w+HP[b+2]*u+HP[c+2]*v);N.set(HN[a]*w+HN[b]*u+HN[c]*v,HN[a+1]*w+HN[b+1]*u+HN[c+1]*v,HN[a+2]*w+HN[b+2]*u+HN[c+2]*v).normalize();}
/* nearest skin under a screen point (cheap sphere test first, then the few triangles left) */
const HIT={p:null,n:null};
function cast(sx,sy){tA.set(sx/W*2-1,1-sy/H*2,.5).unproject(cam).sub(cam.position).normalize();const o=cam.position,dx=tA.x,dy=tA.y,dz=tA.z;let best=1e9,bi=-1,bu=0,bv=0;
 for(let i=0;i<nSkin;i++){const k=i*4,x=tc[k]-o.x,y=tc[k+1]-o.y,z=tc[k+2]-o.z,b=x*dx+y*dy+z*dz;if(x*x+y*y+z*z-b*b>tc[k+3]||b>best+.3)continue;
  const a=tr2[i*3]*3,q=tr2[i*3+1]*3,c=tr2[i*3+2]*3,e1x=HP[q]-HP[a],e1y=HP[q+1]-HP[a+1],e1z=HP[q+2]-HP[a+2],e2x=HP[c]-HP[a],e2y=HP[c+1]-HP[a+1],e2z=HP[c+2]-HP[a+2],px=dy*e2z-dz*e2y,py=dz*e2x-dx*e2z,pz=dx*e2y-dy*e2x,det=e1x*px+e1y*py+e1z*pz;if(det<1e-10)continue;
  const tx=o.x-HP[a],ty=o.y-HP[a+1],tz=o.z-HP[a+2],u=(tx*px+ty*py+tz*pz)/det;if(u<0||u>1)continue;const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(dx*qx+dy*qy+dz*qz)/det;if(v<0||u+v>1)continue;const t=(e2x*qx+e2y*qy+e2z*qz)/det;if(t>0&&t<best){best=t;bi=i;bu=u;bv=v;}}
 if(bi<0)return null;const a=tr2[bi*3]*3,b=tr2[bi*3+1]*3,c=tr2[bi*3+2]*3,w=1-bu-bv;const p=new T.Vector3(o.x+dx*best,o.y+dy*best,o.z+dz*best),n=new T.Vector3(HN[a]*w+HN[b]*bu+HN[c]*bv,HN[a+1]*w+HN[b+1]*bu+HN[c+1]*bv,HN[a+2]*w+HN[b+2]*bu+HN[c+2]*bv).normalize();return{p,n,d:best};}

/* ---------- tools ---------- */
const TL={},CHA={r:.155,l:.62};let NECK,chamber,chG,chAxis;
function lathe(pts,seg,m){return new T.Mesh(new T.LatheGeometry(pts.map(a=>new T.Vector2(a[0],a[1])),seg||24),m);}
function rod(r0,r1,l,m,seg){const g=new T.CylinderGeometry(r1,r0,l,seg||16);g.translate(0,l/2,0);return new T.Mesh(g,m);}
function makeTools(){
 /* suction: glass bulb, bent glass neck, clear tube that fills up, grey handle */
 {const g=new T.Group();const b=[];for(let i=0;i<=22;i++){const a=-.18+i/22*(Math.PI*.5+.18)*.94;b.push([Math.max(.045,Math.cos(a)*.175),Math.sin(a)*.15+.03]);}b.unshift([.186,.0],[.178,.004]);const bulb=lathe(b,36,mGlass);bulb.rotation.x=Math.PI/2;bulb.renderOrder=5;g.add(bulb);
  const rim=new T.Mesh(new T.TorusGeometry(.181,.007,8,40),mGlass);rim.position.z=.004;rim.renderOrder=5;g.add(rim);H3.bulb=[bulb,rim];
  chAxis=new T.Vector3(0,.86,.51).normalize();const base=new T.Vector3(0,.2,.36);NECK=new T.CatmullRomCurve3([new T.Vector3(0,0,.15),new T.Vector3(0,.02,.25),new T.Vector3(0,.09,.31),base.clone()]);
  const nk=new T.Mesh(new T.TubeGeometry(NECK,16,.052,14),mGlass);nk.renderOrder=5;g.add(nk);
  chG=new T.Group();chG.position.copy(base);chG.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),chAxis);g.add(chG);
  const R=CHA.r+.012,L=CHA.l;const gl=lathe([[.05,-.01],[.09,0],[R*.96,.02],[R,.05],[R,L]],30,mGlass);gl.renderOrder=6;chG.add(gl);H3.chGlass=gl;
  const cap=lathe([[0,L-.01],[R+.004,L-.01],[R+.012,L],[R+.012,L+.07],[R+.004,L+.08],[0,L+.08]],30,mDark);chG.add(cap);
  const hd=lathe([[R+.002,L+.08],[R+.02,L+.1],[R+.03,L+.5],[R+.02,L+1.0],[R-.03,L+1.12],[0,L+1.16]],30,mGrey);chG.add(hd);
  const ring=new T.Mesh(new T.TorusGeometry(R+.028,.007,8,32),mWhite);ring.rotation.x=Math.PI/2;ring.position.y=L+.3;chG.add(ring);
  const led=new T.Mesh(new T.SphereGeometry(.028,12,8),new T.MeshBasicMaterial({color:0x7ce0d4}));led.position.set(0,L+.45,R+.024);led.scale.z=.4;chG.add(led);H3.led=led;TL.suction=g;}
 const stick=(tilt,add)=>{const g=new T.Group(),s=new T.Group();s.rotation.set(tilt,0,-.5);g.add(s);add(s,g);return g;};
 TL.extractor=stick(.75,s=>{const t=new T.Mesh(new T.TorusGeometry(.04,.0085,10,28),mMetal);t.rotation.x=-.75;t.position.y=0;s.add(t);const a=rod(.0085,.02,.5,mMetal);a.position.y=.036;s.add(a);const b=lathe([[.02,0],[.034,.03],[.034,.42],[.028,.5],[.012,.95],[0,1]],14,mMetal);b.position.y=.53;s.add(b);for(let i=0;i<9;i++){const k=new T.Mesh(new T.TorusGeometry(.034,.004,6,16),mDark);k.rotation.x=Math.PI/2;k.position.y=.6+i*.03;s.add(k);}});
 TL.spatula=stick(.95,s=>{const sh=new T.Shape();sh.moveTo(-.17,0);sh.lineTo(.17,0);sh.quadraticCurveTo(.185,.02,.18,.05);sh.quadraticCurveTo(.13,.3,.035,.42);sh.lineTo(-.035,.42);sh.quadraticCurveTo(-.13,.3,-.18,.05);sh.quadraticCurveTo(-.185,.02,-.17,0);const e=new T.ExtrudeGeometry(sh,{depth:.012,bevelEnabled:true,bevelSize:.006,bevelThickness:.004,bevelSegments:2,curveSegments:14});s.add(new T.Mesh(e,mMetal));const b=lathe([[.03,0],[.045,.05],[.052,.3],[.045,.8],[.02,.9],[0,.91]],16,mDark);b.position.set(0,.4,.006);s.add(b);H3.blade=s;});
 TL.tweezers=stick(.7,s=>{for(const d of[-1,1]){const c=new T.CatmullRomCurve3([new T.Vector3(d*.012,0,0),new T.Vector3(d*.03,.25,0),new T.Vector3(d*.085,.6,0),new T.Vector3(d*.06,1,0),new T.Vector3(d*.012,1.25,0)]),g=new T.TubeGeometry(c,24,.017,8);g.scale(1,1,1.7);const m=new T.Mesh(g,mMetal);s.add(m);(H3.twz=H3.twz||[]).push(m);}});
 TL.needle=stick(.6,s=>{s.add(rod(.002,.009,.55,mMetal,8));const m=new T.MeshPhongMaterial({color:hx('#d8788a'),shininess:70,specular:0x888888}),b=lathe([[.01,0],[.03,.05],[.026,.5],[.034,.62],[.012,.7],[0,.705]],16,m);b.position.y=.52;s.add(b);});
 TL.swab=stick(.8,s=>{const g=new T.SphereGeometry(.07,18,14),p=g.attributes.position,r=mulberry(9);for(let i=0;i<p.count;i++){const k=1+.05*Math.sin(p.getX(i)*90+p.getY(i)*70)*Math.sin(p.getZ(i)*80-p.getY(i)*40);p.setXYZ(i,p.getX(i)*k,p.getY(i)*1.35*k,p.getZ(i)*k);}g.computeVertexNormals();const c=new T.Mesh(g,mWhite);c.position.y=.04;s.add(c);const m=new T.MeshPhongMaterial({color:hx('#caa06a'),shininess:20});const a=rod(.018,.018,1.2,m);a.position.y=.1;s.add(a);});
 for(const k in TL){TL[k].visible=false;TL[k].traverse(o=>{o.frustumCulled=false;});scene.add(TL[k]);}}
function placeTool(t,p,n,dt){/* z = away from the skin, y = up on the screen */
 tA.copy(cam.position).sub(p).normalize();const k=H3.tool==='suction'?.45:.25;tB.copy(n).lerp(tA,k).normalize();tC.set(0,1,0).applyQuaternion(cam.quaternion);if(H3.tool==='suction'){tD.set(1,0,0).applyQuaternion(cam.quaternion);tC.addScaledVector(tD,-.18*Math.sign(H3.sx||.01)*Math.min(1,Math.abs(H3.sx||0)*2));}
 tC.addScaledVector(tB,-tC.dot(tB)).normalize();tD.crossVectors(tC,tB).normalize();mA.makeBasis(tD,tC,tB);qA.setFromRotationMatrix(mA);t.quaternion.slerp(qA,Math.min(1,dt*12));tE.copy(p).addScaledVector(n,.006);if(t.position.distanceTo(tE)>1.2||!t.visible){t.position.copy(tE);t.quaternion.copy(qA);}else t.position.lerp(tE,Math.min(1,dt*26));}

/* ---------- instanced plugs and blackheads ---------- */
const CAPM=1100,LM=260;let bhM,bigM,ringM,actM,tubeM,I=null,ACT=[],SLOT=[];
function plugGeo(seg,rings){const g=new T.CylinderGeometry(1,1,1,seg,rings,false);g.rotateX(Math.PI/2);g.translate(0,0,.5);const p=g.attributes.position,c=new Float32Array(p.count*3),a=hx('#4a3014'),b=hx('#cba04a'),d=hx('#f2dfa4');for(let i=0;i<p.count;i++){const z=p.getZ(i),r=.115*(1-.42*(1-z)**2)*(1+.12*Math.sin(z*17))*(z>.99||z<.01?.55:1);p.setXYZ(i,p.getX(i)*r+.16*Math.sin(z*2.6),p.getY(i)*r+.07*Math.sin(z*5),z);const q=z>.9?a.clone().lerp(b,.35):b.clone().lerp(d,clamp((.9-z)*1.1,0,1));c[i*3]=q.r;c[i*3+1]=q.g;c[i*3+2]=q.b;}g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();return g;}
function inst(g,m,n,sh){const k=new T.InstancedMesh(g,m,n);k.instanceMatrix.setUsage(T.DynamicDrawUsage);k.frustumCulled=false;k.count=0;const c=new Float32Array(n*3).fill(1);k.instanceColor=new T.InstancedBufferAttribute(c,3);k.receiveShadow=!!sh;return k;}
function makePools(){const dome=(a,b)=>{const d=new T.SphereGeometry(1,a,b,0,TAU,0,Math.PI*.55);d.rotateX(Math.PI/2);return d;};bhM=inst(dome(9,2),mBh,D.h.np,1);bigM=inst(dome(20,7),mBh,160,1);scene.add(bhM,bigM);ringM=inst(new T.TorusGeometry(1,.13,6,22),new T.MeshBasicMaterial({color:hx('#ffd84a')}),60,0);scene.add(ringM);
 const pg=plugGeo(7,6);actM=inst(pg,mPlug,LM,0);scene.add(actM);tubeM=inst(pg,mPlug,CAPM,0);chG.add(tubeM);
 const r=mulberry(77);for(let i=0;i<CAPM;i++){const a=r()*TAU,q=r()<.6?.72+r()*.24:Math.sqrt(r())*.8;SLOT.push({a,q,u:r(),rx:r()*TAU,ry:(r()-.5)*2,rz:r()*TAU,s:.075+r()*.06,w:.11+r()*.05,l:.72+r()*.5,e:r()});}}
const TINT=[1,.97,.93];
function slotMat(i,cap,M){const s=SLOT[i%CAPM],y=.03+(i+s.u*14)/cap*(CHA.l-.08),R=CHA.r-.035;tD.set(Math.cos(s.a)*s.q*R,clamp(y,.04,CHA.l-.05),Math.sin(s.a)*s.q*R);qB.setFromEuler(new T.Euler(s.rx,s.ry,s.rz));tE.set(s.w,s.w,s.s);M.compose(tD,qB,tE);return s;}
function col(m,i,k){m.instanceColor.setXYZ(i,k*TINT[0],k*TINT[1],k*TINT[2]);}

/* items: every blackhead, deep plug and pimple on this face. st: 0 in the skin, 1 gone */
function makeItems(k,end){const F=H3F[k],np=D.h.np,r=mulberry(k*977+(end?31+(Date.now()&4095):5));
 const blobs=[];for(let i=0;i<7+k;i++){const j=(r()*np)|0;onTri(D.pt[j],D.pu[j*2]/65535,D.pu[j*2+1]/65535,tA,tB);blobs.push([tA.x,tA.y,tA.z,.22+r()*.3,.7+r()]);}
 blobs.push([.62,-.75,.1,.42,1.7],[-.62,-.75,.1,.42,1.5],[0,-.12,1.3,.2,1.7],[.72,.02,-.35,.24,1.2],[-.72,.02,-.35,.24,1.2]);
 const all=[];for(let i=0;i<np;i++){onTri(D.pt[i],D.pu[i*2]/65535,D.pu[i*2+1]/65535,tA,tB);let w=.07;for(const b of blobs){const d=((tA.x-b[0])**2+(tA.y-b[1])**2+(tA.z-b[2])**2)/(2*b[3]*b[3]);w+=b[4]*Math.exp(-d);}
  all.push({i,x:tA.x,y:tA.y,z:tA.z,nx:tB.x,ny:tB.y,nz:tB.z,k:Math.pow(r(),1/w),st:1,ext:0,t:0,len:0,r:0,c:0,ph:r()*TAU,gone:0,v:D.tri[D.pt[i]*3]});}
 const ord=all.slice().sort((a,b)=>b.k-a.k);I={all,ord,left:0,next:0,F,k,end:!!end,pulled:0,time:0,tube:0,cap:tubeCap(),combo:0,red0:0};
 const big=[];let bi=0;const far=o=>big.every(q=>(q.x-o.x)**2+(q.y-o.y)**2+(q.z-o.z)**2>.03);
 const N=Math.min(np,F.c);for(let j=0;j<N;j++)live(ord[j],r);I.next=N;
 for(let j=0;j<N&&bi<F.deep+F.pim;j+=1+((r()*N/(F.deep+F.pim)/1.6)|0)){const o=ord[j];if(!far(o))continue;big.push(o);if(bi<F.deep){o.t=1;o.r=.019+r()*.008;o.len=.34+r()*.2;}else{o.t=2;o.r=.02+r()*.009;o.len=.1;}bi++;}
 for(const o of big)for(const q of all)if(q!==o&&!q.st&&(q.x-o.x)**2+(q.y-o.y)**2+(q.z-o.z)**2<(o.r+.016)**2){q.st=1;I.left--;}
 for(const o of ord){if(I.left>=N)break;if(o.st&&far(o))live(o,r);}I.total=I.left;}
function live(o,r){o.st=0;o.t=0;o.ext=0;o.gone=0;o.r=.0062+Math.pow(r(),1.8)*.0062;o.len=.07+r()*.075;o.c=r();I.left++;}
function tubeCap(){return 520+(S.up.h_tube||0)*115;}
function drawItems3(){let n=0,b=0;for(const o of I.all){if(o.st&&!o.gone)continue;if(o.t&&b<160)setDome(bigM,b++,o,!o.st);else setDome(bhM,n++,o,!o.st);}for(const[m,k]of[[bhM,n],[bigM,b]]){m.count=k;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;}}
/* the last ones get a gold ring so nobody has to hunt for them */
function drawRings(){let n=0;if(I.left<=60&&!DU&&!I.end){const k=1+.18*Math.sin(I.time*5);for(const o of I.all)if(!o.st&&n<60){tB.set(o.nx,o.ny,o.nz);qB.setFromUnitVectors(tC.set(0,0,1),tB);tA.set(o.x,o.y,o.z).addScaledVector(tB,.012);const r=(o.r+.03)*k;tE.set(r,r,r);mA.compose(tA,qB,tE);ringM.setMatrixAt(n++,mA);}}ringM.count=n;ringM.instanceMatrix.needsUpdate=true;}
const ZP=[0,0,1];
function setDome(M,i,o,on){tB.set(o.nx,o.ny,o.nz);tC.set(ZP[0],ZP[1],ZP[2]);qB.setFromUnitVectors(tC,tB);const r=on?o.r:o.r*1.05,h=on?(o.t===2?.7:.62)*r*(o.ext>0&&o.t!==2?.5:1):r*.32;tA.set(o.x,o.y,o.z).addScaledVector(tB,on?-r*.12:-r*.08);tE.set(r,r,h);mA.compose(tA,qB,tE);M.setMatrixAt(i,mA);
 const c=cA;if(!on){const s=I.F.skin;c.setRGB(s[0]/255*1.0,s[1]/255*.72,s[2]/255*.68).convertSRGBToLinear();}
 else if(o.t===2){if(o.op)c.set('#efe0a0');else c.set('#d8503f');c.convertSRGBToLinear();}
 else if(o.t===1)c.set('#1c110a').convertSRGBToLinear();
 else if(o.c<.62)c.setRGB(.03+o.c*.05,.016+o.c*.026,.008+o.c*.012);else c.setRGB(.26+(o.c-.62)*.45,.15+(o.c-.62)*.3,.045+(o.c-.62)*.1);
 M.instanceColor.setXYZ(i,c.r,c.g,c.b);}
let dirty=1;
function redAt(o,v){const w=D.weld;const t=D.pt[o.i]*3;for(let q=0;q<3;q++){const i=D.tri[t+q];RED[i]=Math.min(210,RED[i]+v);}redA.needsUpdate=true;}

/* ---------- pulling ---------- */
function mark(){clearTimeout(H3.sv);H3.sv=setTimeout(saveRun,2500);}
function pullOut(o,how){/* the plug is out: count it and send it off */
 o.st=1;o.gone=1;o.op=0;I.left--;I.pulled++;I.time+=0;dirty=1;S.h3.tot++;S.jar[o.t===2?'pim':'bh']=(S.jar[o.t===2?'pim':'bh']||0)+1;if(o.t===1){S.rec.plug=Math.max(S.rec.plug||0,Math.round(o.len*100));}redAt(o,o.t?90:26);
 const a={o,how,t:0,len:o.len,w:o.t===1?.34:o.t===2?.42:.13+o.r*5,p0:new T.Vector3(o.x,o.y,o.z),n:new T.Vector3(o.nx,o.ny,o.nz),ph:o.ph,q0:new T.Quaternion(),d:.34+Math.random()*.2};a.q0.setFromUnitVectors(tC.set(0,0,1),a.n);a.p0.addScaledVector(a.n,o.len*0);
 if(how==='suction'){const g=TL.suction;g.updateMatrixWorld();a.l0=g.worldToLocal(a.p0.clone());qA.copy(g.quaternion).invert();a.lq=qA.clone().multiply(a.q0);if(I.tube<I.cap)I.tube++;a.slot=I.tube-1;a.d=.42+Math.random()*.22;}
 else if(how==='spatula'){a.off=new T.Vector3((Math.random()-.5)*.3,.03+Math.random()*.16,.02+Math.random()*.03);}
 ACT.push(a);const now=performance.now();if(now-(H3.lp||0)>45){H3.lp=now;const s=.8+Math.random()*.7;if(o.t)AU.squish(1.1);else AU.pop(s);}
 const el=$('h3C');if(el&&now-(H3.pp||0)>160){H3.pp=now;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');}
 if(I.end){I.debt=(I.debt||0)+1;S.h3.end=Math.max(S.h3.end,I.pulled);}mark();}
const PW=()=>1+(S.up.h_pow||0)*.16;
function near(p,r,fn){const r2=r*r;for(const o of I.all){if(o.st)continue;const x=o.x-p.x,y=o.y-p.y,z=o.z-p.z,d=x*x+y*y+z*z;if(d<r2)fn(o,Math.sqrt(d));}}
const bulbR=()=>.165*(1+(S.up.h_wide||0)*.09);
function useTool3(dt){const h=H3.hit;if(!h)return;const t=H3.tool;let n=0;
 if(t==='suction'){if(I.tube>=I.cap){dump();return;}
  const R=bulbR();near(h.p,I.left>60?R:I.left>5?R*1.25:.42,(o,d)=>{if(I.left>60&&o.nx*h.n.x+o.ny*h.n.y+o.nz*h.n.z<.1)return;n++;H3.work.add(o);if(o.t===2&&!o.op){o.ow=(o.ow||0)+dt;if(o.ow>.35){opened(o);dirty=1;}return;}const k=Math.max(.35,1-.55*d/R);o.ext+=dt*PW()*k*(o.t===1?.36:o.t===2?2.4:4.6+Math.sin(o.ph)*1.7);if(o.ext>=1&&I.tube<I.cap)pullOut(o,'suction');});AU.set('steam',n?.10:.05,n?2400:3400);AU.set('ooze',n?.16:.03);}
 else if(t==='extractor'){/* the ring slides onto the nearest blackhead by itself */let o=H3.tw;if(!o||o.st||dist3(o,h.p)>.24)o=H3.tw=pick(h.p,.24,q=>q.t===1?.06:0);
  if(o){n=1;H3.work.add(o);o.ext+=dt*PW()*(o.t===1?1.1:5.5);near(o,.075,q=>{if(q!==o&&!q.t){H3.work.add(q);q.ext+=dt*PW()*5;if(q.ext>=1)pullOut(q,'fly');}});if(o.ext>=1){opened(o);pullOut(o,'fly');H3.tw=null;}}AU.set('ooze',n?.3:0,320);}
 else if(t==='spatula'){const mv=H3.mv||0;if(mv>.001){near(h.p,.2,(o,d)=>{if(I.left>60&&o.nx*h.n.x+o.ny*h.n.y+o.nz*h.n.z<.1)return;n++;H3.work.add(o);o.ext+=Math.min(.12,mv)*(o.t===1?3:7)*PW()*(1-d*2);if(o.ext>=1){opened(o);pullOut(o,'spatula');}});}AU.set('rub',Math.min(.16,mv*3),700);}
 else if(t==='tweezers'){let b=H3.tw;if(!b||b.st||dist3(b,h.p)>.3)b=H3.tw=pick(h.p,.3,q=>q.t===1?.16:0);if(b){n=1;H3.work.add(b);b.ext+=dt*PW()*(b.t===1?1.3:4.2);if(b.ext>=1){opened(b);pullOut(b,'fly');H3.tw=null;}}AU.set('ooze',n?.3:0,420);}
 else if(t==='needle'){H3.nt=(H3.nt||0)-dt;if(H3.nt<=0){H3.nt=.17;poke(h);}}
 else if(t==='swab'){const w=D.weld;let ch=0;for(let i=0;i<RED.length;i++)if(RED[i]){const a=(HP[i*3]-h.p.x)**2+(HP[i*3+1]-h.p.y)**2+(HP[i*3+2]-h.p.z)**2;if(a<.06){RED[i]=Math.max(0,RED[i]-Math.ceil(dt*190*(1-a*12)));ch=1;}}if(ch)redA.needsUpdate=true;const mv=H3.mv||0;if(mv>.001)near(h.p,.15,(o,d)=>{H3.work.add(o);o.ext+=Math.min(.1,mv)*(o.t===1?2.4:9)*PW()*(1-d*3);if(o.ext>=1){opened(o);pullOut(o,'fly');}});AU.set('water',ch||mv>.001?.07:.02);}}
const dist3=(o,p)=>Math.hypot(o.x-p.x,o.y-p.y,o.z-p.z);
function pick(p,r,bonus){let b=null,bd=9;near(p,r,(o,d)=>{const k=d-bonus(o);if(k<bd){bd=k;b=o;}});return b;}
function opened(o){if(o.t===2&&!o.op){o.op=1;AU.splat();}}
function poke(h){const b=pick(h.p,.26,q=>q.t===2?.2:0);if(!b){AU.tick();return;}H3.tw=b;let c=0;opened(b);pullOut(b,'fly');near(b,.09,q=>{if(c<3&&!q.t&&q!==b){c++;pullOut(q,'fly');}});}
function tapTool3(){const h=H3.hit;if(!h)return;H3.tw=null;if(H3.tool==='needle'){H3.nt=.3;poke(h);}
 else if(H3.tool!=='strip'){/* a quick tap counts too */const u=H3.tool==='suction';let k=u?6:H3.tool==='extractor'||H3.tool==='tweezers'?1:3;const L=[];near(h.p,u?bulbR()*.6:.24,(o,d)=>{if(!o.t)L.push([d,o]);});L.sort((a,b)=>a[0]-b[0]);for(const[,o]of L.slice(0,k)){if(u)o.ext=Math.max(o.ext,.75);else pullOut(o,H3.tool==='spatula'?'spatula':'fly');}}
 else if(H3.tool==='strip'){if(H3.strip&&H3.strip.ph===1)peelStrip();else if(!H3.strip)putStrip(h);}}

/* pore strip: a cloth patch that follows the skin */
function putStrip(h){const nx=16,ny=8,g=new T.PlaneGeometry(1,1,nx,ny),p=g.attributes.position;tC.set(0,1,0).applyQuaternion(cam.quaternion);tC.addScaledVector(h.n,-tC.dot(h.n)).normalize();const right=new T.Vector3().crossVectors(tC,h.n).normalize(),up=tC.clone();const base=[],nor=[];const o0=cam.position.clone();
 const svp=cam.position;let ok=0;for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i),wd=1-.26*Math.exp(-u*u*14);const q=h.p.clone().addScaledVector(right,u*.72).addScaledVector(up,v*.36*wd);const s=q.clone().addScaledVector(h.n,.5).project(cam),r=castFrom(q.clone().addScaledVector(h.n,.55),h.n.clone().negate());if(r&&r.d<.95){ok++;base.push(r.p.addScaledVector(r.n,.012));nor.push(r.n);}else{base.push(q);nor.push(h.n);}}
 if(ok<p.count*.45){hint3('That spot is too curved. Try a flatter one.',2);return;}
 if(!H3.stM){const c=mkc(128,64),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,128,64);const r=mulberry(4);for(let i=0;i<900;i++){const k=225+r()*30|0;x.fillStyle='rgb('+k+','+k+','+k+')';x.fillRect(r()*128,r()*64,2,1);}H3.stM=new T.MeshPhongMaterial({map:new T.CanvasTexture(c),side:T.DoubleSide,shininess:12});}
 const m=new T.Mesh(g,H3.stM);m.frustumCulled=false;scene.add(m);const it=[];near(h.p,.45,o=>{if(o.t===1)return;tA.set(o.x-h.p.x,o.y-h.p.y,o.z-h.p.z);const u=tA.dot(right)/.72,v=tA.dot(up)/(.36*(1-.26*Math.exp(-u*u*14)));if(Math.abs(u)<.49&&Math.abs(v)<.49&&Math.abs(tA.dot(h.n))<.25)it.push({o,u,v});});
 H3.strip={m,base,nor,n:h.n.clone(),up,ph:0,t:0,it,nx,ny};shapeStrip(0);AU.nz(.25,.2,'lowpass',900,.8,400);hint3('Wait for it to dry...',2);}
function castFrom(o,d){const sv=cam.position.clone();const s=tc;let best=1e9,bp=null,bn=null;for(let i=0;i<nSkin;i++){const k=i*4,x=s[k]-o.x,y=s[k+1]-o.y,z=s[k+2]-o.z,b=x*d.x+y*d.y+z*d.z;if(b<0||x*x+y*y+z*z-b*b>s[k+3]||b>best)continue;const a=tr2[i*3]*3,n=HN;const nn=n[a]*d.x+n[a+1]*d.y+n[a+2]*d.z;if(nn>-.05)continue;/* flat against the vertex plane */const t=((HP[a]-o.x)*n[a]+(HP[a+1]-o.y)*n[a+1]+(HP[a+2]-o.z)*n[a+2])/nn;if(t>0&&t<best&&Math.abs(t-b)<.12){best=t;bp=new T.Vector3(o.x+d.x*t,o.y+d.y*t,o.z+d.z*t);bn=new T.Vector3(n[a],n[a+1],n[a+2]);}}return bp?{p:bp,n:bn,d:best}:null;}
function shapeStrip(k){/* k 0..1 = how far it has been peeled from the bottom up */const s=H3.strip,p=s.m.geometry.attributes.position,w=s.nx+1;for(let j=0;j<=s.ny;j++)for(let i=0;i<w;i++){const q=j*w+i,v=1-j/s.ny/* 1 top, 0 bottom */,b=s.base[q],f=clamp((k*1.25-v)/.45,0,1.6);tA.copy(b);if(f>0){const L=(k*1.25-v)*.36;tA.addScaledVector(s.n,Math.sin(Math.min(1.7,f*1.5))*L*1.05).addScaledVector(s.up,(1-Math.cos(Math.min(2.6,f*1.9)))*L*1.0);}p.setXYZ(q,tA.x,tA.y,tA.z);}p.needsUpdate=true;s.m.geometry.computeVertexNormals();}
function peelStrip(){const s=H3.strip;s.ph=2;s.t=0;AU.nz(.6,.3,'bandpass',1800,1.2,4200);}
function updStrip(dt){const s=H3.strip;if(!s)return;s.t+=dt;if(s.ph===0){const k=clamp(s.t/1.3,0,1);H3.stM.color.setRGB(lerp(.72,1,k),lerp(.78,.96,k),lerp(.8,.86,k));if(k>=1){s.ph=1;AU.chime();hint3('Dry! Tap the strip to <b>rip it off</b>.',4);}}
 else if(s.ph===2){const k=clamp(s.t/.75,0,1);shapeStrip(k);for(const e of s.it)if(!e.done&&k*1.25>e.v+.5){e.done=1;if(!e.o.st){opened(e.o);pullOut(e.o,'strip');const a=ACT[ACT.length-1];a.st=s;a.e=e;}}if(k>=1){s.ph=3;s.t=0;S.mc.strip=(S.mc.strip||0)+1;}}
 else if(s.ph===3){const k=s.t/.7;s.m.position.copy(s.n).multiplyScalar(k*k*1.2).addScaledVector(s.up,-k*k*2.4);if(k>=1){scene.remove(s.m);s.m.geometry.dispose();ACT=ACT.filter(a=>a.st!==s);H3.strip=null;}}}
function dropStrip(){if(H3.strip){scene.remove(H3.strip.m);H3.strip.m.geometry.dispose();H3.strip=null;}}

/* moving plugs: still coming out of the skin, or on their way */
function drawAct(dt){let n=0;const put=(p,q,w,l)=>{if(n>=LM)return;tE.set(w,w,l);mA.compose(p,q,tE);actM.setMatrixAt(n,mA);col(actM,n,1);n++;};
 for(const o of I.all)if(!o.st&&o.ext>0&&o.t!==2){tB.set(o.nx,o.ny,o.nz);qB.setFromUnitVectors(tC.set(0,0,1),tB);qA.setFromAxisAngle(tC.set(0,0,1),o.ph);qB.multiply(qA);const l=o.len*Math.min(1,o.ext);tA.set(o.x,o.y,o.z).addScaledVector(tB,l*0-.004);const w=o.t===1?.34:.13+o.r*5;put(tA,qB,w*(.35+.65*Math.min(1,o.ext*1.4)),Math.max(.01,l));if(!H3.hold||!H3.work.has(o)){o.ext=Math.max(0,o.ext-dt*.5);}}
 const jar=jarPoint();
 for(let i=ACT.length-1;i>=0;i--){const a=ACT[i];a.t+=dt;const k=clamp(a.t/a.d,0,1);
  if(a.how==='suction'){const g=TL.suction;slotMat(a.slot,I.cap,mA);tA.setFromMatrixPosition(mA).applyQuaternion(chG.quaternion).add(chG.position);
   if(k<.3){const f=k/.3;tB.copy(a.l0);NECK.getPoint(0,tC);tB.lerp(tC,f*f);tB.z+=.05*f;}else if(k<.72){NECK.getPoint((k-.3)/.42,tB);}else{NECK.getPoint(1,tB);tB.lerp(tA,(k-.72)/.28);}
   g.localToWorld(tB);qA.setFromEuler(new T.Euler(a.ph+k*9,k*7,a.ph));qB.copy(g.quaternion).multiply(a.lq).slerp(qA,Math.min(1,k*2.2));put(tB,qB,a.w*lerp(1,.9,k),a.len*lerp(1,.9,k));if(k>=1){ACT.splice(i,1);a.done=1;}}
  else if(a.how==='spatula'){if(H3.hold&&H3.tool==='spatula'&&!a.go&&a.t<9){tB.copy(a.off);H3.blade.localToWorld(tB);qA.setFromEuler(new T.Euler(a.ph,a.ph*2,a.ph*3));if(a.t<.2)tB.lerp(a.p0,1-a.t/.2);put(tB,qA,a.w,a.len);a.last=(a.last||v3()).copy(tB);}else{if(!a.go){a.go=1;a.how='fly';a.t=0;a.p0.copy(a.last||a.p0);a.d=.45+Math.random()*.25;}}}
  else if(a.how==='strip'){const s=a.st;if(!s){ACT.splice(i,1);continue;}const w=s.nx+1,ii=Math.round((a.e.u+.5)*s.nx),jj=Math.round((.5-a.e.v)*s.ny),q=clamp(jj,0,s.ny)*w+clamp(ii,0,s.nx),p=s.m.geometry.attributes.position,nn=s.m.geometry.attributes.normal;tA.set(p.getX(q),p.getY(q),p.getZ(q)).add(s.m.position);tB.set(nn.getX(q),nn.getY(q),nn.getZ(q)).negate();qB.setFromUnitVectors(tC.set(0,0,-1),tB);put(tA,qB,a.w,a.len);}
  else{const e=k*k*(3-2*k);tA.copy(a.p0).addScaledVector(a.n,Math.sin(Math.min(1,k*1.6)*Math.PI/2)*.28);tA.lerp(jar,Math.pow(clamp((k-.2)/.8,0,1),2));qA.setFromEuler(new T.Euler(a.ph+k*5,k*6,0));qB.copy(a.q0).slerp(qA,Math.min(1,k*1.6));const s=1-.72*Math.pow(k,3);put(tA,qB,a.w*s,a.len*s);if(k>=1)ACT.splice(i,1);}}
 actM.count=n;actM.instanceMatrix.needsUpdate=true;actM.instanceColor.needsUpdate=true;}
function jarPoint(){return new T.Vector3(-.86,.45,.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(1.4).add(cam.position);}
let tubeN=-1;
function drawTube(){const fly=ACT.reduce((s,a)=>s+(a.how==='suction'?1:0),0),n=Math.max(0,Math.min(CAPM,I.tube-fly));if(n===tubeN&&H3.tc===I.cap)return;const from=H3.tc===I.cap&&n>tubeN&&tubeN>=0?tubeN:0;H3.tc=I.cap;for(let i=from;i<n;i++){const s=slotMat(i,I.cap,mA);tubeM.setMatrixAt(i,mA);col(tubeM,i,s.l);}tubeN=n;tubeM.count=n;tubeM.instanceMatrix.needsUpdate=true;tubeM.instanceColor.needsUpdate=true;}

/* ---------- pouring the tube on a tissue ---------- */
let DU=null;
function dump(after){if(DU)return;if(!I.tube){hint3('The tube is empty. Pull some first!',2);if(after)after();return;}for(let i=ACT.length-1;i>=0;i--)if(ACT[i].how==='suction')ACT.splice(i,1);
 const n=Math.min(CAPM,I.tube),g=new T.Group();if(!H3.s2){H3.s2=new T.Scene();H3.c2=new T.PerspectiveCamera(30,1,.1,20);const l=new T.DirectionalLight(0xfff4ea,.85);l.position.set(-2,3.5,3);H3.s2.add(l,new T.HemisphereLight(0xffffff,0xa08a78,.6));}H3.s2.add(g);H3.c2.aspect=W/H;H3.c2.updateProjectionMatrix();g.position.set(0,.02,-3.5);g.scale.setScalar(1.15);
 if(!H3.tis){const q=new T.PlaneGeometry(1.75,1.15,14,10),p=q.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.012*Math.sin(p.getX(i)*7+p.getY(i)*3)+.01*Math.sin(p.getY(i)*11));q.computeVertexNormals();H3.tis=q;H3.tisM=new T.MeshPhongMaterial({color:hx('#ddd4c8'),shininess:4,side:T.DoubleSide});}
 const ti=new T.Group();ti.rotation.x=-.62;ti.position.y=-.34;g.add(ti);const sheet=new T.Mesh(H3.tis,H3.tisM);ti.add(sheet);
 const tb=new T.Group();g.add(tb);const R=CHA.r+.012,L=CHA.l;const gl=lathe([[R,0],[R,L]],30,mGlass);gl.renderOrder=6;tb.add(gl);const ring=new T.Mesh(new T.TorusGeometry(R,.009,8,36),mWhite);ring.rotation.x=Math.PI/2;tb.add(ring);const cp=lathe([[0,L],[R+.01,L],[R+.01,L+.07],[R+.02,L+.1],[R+.02,L+.7],[0,L+.75]],30,mGrey);tb.add(cp);const bd=lathe([[R+.014,L-.01],[R+.014,L+.07]],30,mDark);tb.add(bd);
 const im=inst(plugGeo(7,6),mPlug,n,0);im.count=n;g.add(im);const r=mulberry(I.pulled+3),A=[];
 const rad=.15+.23*Math.sqrt(n/700),hgt=.07+.26*Math.cbrt(n/900);
 for(let i=0;i<n;i++){const s=SLOT[i],a=r()*TAU,q=Math.sqrt(r()),top=hgt*Math.pow(1-q*q,.8);A.push({y:.03+(i+s.u*14)/I.cap*(L-.08),s,to:[Math.cos(a)*q*rad*1.35,Math.sin(a)*q*rad*.85,.02+top*(i/n)*(.65+.35*r())],d:.75+(i/n)*1.25+r()*.12,e:[r()*TAU,r()*TAU,r()*TAU],sx:(r()-.5)*.1});}
 DU={g,ti,tb,im,A,n,t:0,after,end:0};H3.hold=0;AU.allOff();I.tube=0;tubeN=-1;S.h3.dumps++;const c=Math.max(1,Math.round(n/8));S.coins+=c;S.earned+=c;DU.c=c;$('h3').classList.add('dump');save();}
function updDump(dt){const d=DU;d.t+=dt;const t=d.t,inn=ease(clamp(t/.5,0,1)),out=ease(clamp((t-3.5)/.45,0,1));d.ti.position.y=-.34-(1-inn)*1.8-out*2;const tilt=ease(clamp((t-.35)/.5,0,1));
 /* the tube comes in upright and tips over the tissue, mouth down */
 const back=ease(clamp((t-2.55)/.5,0,1));d.tb.position.set(lerp(.5,.14,tilt)+back*1.4,lerp(1.2,.02,inn)+back*1.1,.34);d.tb.rotation.set(.35*tilt,0,lerp(0,-.42,tilt));
 d.tb.updateMatrix();d.ti.updateMatrix();const q=new T.Quaternion();
 for(let i=0;i<d.n;i++){const a=d.A[i],s=a.s,R=CHA.r-.02,k=clamp((t-a.d)/.42,0,1);tA.set(Math.cos(s.a)*s.q*R,a.y-Math.max(0,Math.min(a.y,(t-.75)*.2)),Math.sin(s.a)*s.q*R).applyMatrix4(d.tb.matrix);qA.setFromEuler(new T.Euler(s.rx,s.ry,s.rz));qA.premultiply(d.tb.quaternion);
  if(k>0){tB.set(a.to[0],a.to[1],a.to[2]).applyMatrix4(d.ti.matrix);tC.set(a.sx,0,0).applyMatrix4(d.tb.matrix);const f=Math.min(1,k*2.6);if(k<.38){tA.lerp(tC,f);}else{const u=(k-.38)/.62;tA.copy(tC).lerp(tB,u);tA.y=lerp(tC.y,tB.y,u*u);}qB.setFromEuler(new T.Euler(a.e[0],a.e[1],a.e[2]));qA.slerp(qB,k);}
  tE.set(s.w*1.15,s.w*1.15,s.s*1.25);mA.compose(tA,qA,tE);d.im.setMatrixAt(i,mA);col(d.im,i,s.l);}
 d.im.instanceMatrix.needsUpdate=true;d.im.instanceColor.needsUpdate=true;
 if(t>.8&&t<2.3&&Math.random()<dt*26)AU.squish(.7+Math.random()*.8);if(t>2.5&&!d.cs){d.cs=1;AU.coin();toast(d.n+' plugs on the tissue &nbsp; +'+d.c+' coins');}
 if(t>4){H3.s2.remove(d.g);d.im.geometry.dispose();d.im.dispose&&d.im.dispose();DU=null;$('h3').classList.remove('dump');checkTro();const f=d.after;if(f)f();}}

/* ---------- camera, touch, keys ---------- */
const PT=new Map();let PA=null,PZ=null;
function bindInput(){const xy=e=>({x:e.clientX,y:e.clientY});
 cv3.addEventListener('pointerdown',e=>{if(!H3.on||PAUSED||H3.mode!=='play')return;if(e.isPrimary&&PT.size){PT.clear();PA=PZ=null;}PT.set(e.pointerId,xy(e));try{cv3.setPointerCapture(e.pointerId);}catch(_){}if(DU){if(DU.t>1.2&&DU.t<3.4)DU.t=3.4;return;}
  if(PT.size===2){stopHold();const a=[...PT.values()];PZ={d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1,m:[(a[0].x+a[1].x)/2,(a[0].y+a[1].y)/2],gd:H3.gd};PA=null;return;}if(PT.size>2)return;
  grab(e.pointerId,xy(e),offY(e));});
 function grab(id,p,of){let h=cast(p.x,p.y-of);if(!h){h=cast(p.x,p.y);if(h)of=0;}PA={id,x:p.x,y:p.y,lx:p.x,ly:p.y,of,rot:!h};if(h){H3.hold=1;H3.hit=h;H3.fresh=1;const t=TL[H3.tool];tapTool3();}}
 cv3.addEventListener('pointermove',e=>{const q=PT.get(e.pointerId);if(!q)return;q.x=e.clientX;q.y=e.clientY;if(PZ&&PT.size>=2){const a=[...PT.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),m=[(a[0].x+a[1].x)/2,(a[0].y+a[1].y)/2];H3.gd=clamp(PZ.gd*PZ.d/d,2.1,7);turn(m[0]-PZ.m[0],m[1]-PZ.m[1]);PZ.m=m;return;}
  if(PA&&e.pointerId===PA.id){if(PA.rot)turn(q.x-PA.x,q.y-PA.y);PA.x=q.x;PA.y=q.y;}});
 const up=e=>{PT.delete(e.pointerId);if(PZ&&PT.size<2){PZ=null;for(const[id,q]of PT)grab(id,q,e.pointerType==='touch'?offY(e):0);return;}if(PA&&PA.id===e.pointerId){PA=null;stopHold();}};for(const k of['pointerup','pointercancel','lostpointercapture'])cv3.addEventListener(k,e=>{if(PT.has(e.pointerId))up(e);});
 cv3.addEventListener('wheel',e=>{H3.gd=clamp(H3.gd*(1+e.deltaY*.001),2.1,7);},{passive:true});}
const offY=e=>e.pointerType==='touch'?(H<600?34:58/Math.max(.6,window.__mgPhone||1)):0;
function stopHold(){H3.hold=0;AU.allOff();}
function turn(dx,dy){const k=H3.dist/5;H3.gy-=dx*.0062*k;H3.gty=clamp(H3.gty+dy*.0042*k,-1.15,1.05);if((H3.gty>=1.05&&dy>0)||(H3.gty<=-1.15&&dy<0))H3.gp=clamp(H3.gp+dy*.003,-.4,.8);else H3.gp=lerp(H3.gp,clamp((H3.gty+.1)*.32,-.3,.4),.12);}
const KD={};
addEventListener('keydown',e=>{if(!H3.on||H3.mode!=='play'||PAUSED)return;KD[e.code]=1;});addEventListener('keyup',e=>{KD[e.code]=0;});
function camUpdate(dt){const R=(KD.ArrowRight||KD.KeyD||H3.br?1:0)-(KD.ArrowLeft||KD.KeyA||H3.bl?1:0),U=(KD.ArrowUp||KD.KeyW?1:0)-(KD.ArrowDown||KD.KeyS?1:0);if(R)H3.gy+=R*dt*1.6;if(U)H3.gty=clamp(H3.gty+U*dt*1.1,-1.15,1.05);
 if(H3.hold&&PA){/* holding a tool near the edge of the screen turns the head */const x=PA.x/W*2-1,y=(PA.y-PA.of)/H*2-1,q=.55,sp=H3.dist/5;H3.sx=x;if(Math.abs(x)>q)H3.gy+=Math.sign(x)*(Math.abs(x)-q)*dt*2.6*sp;if(y>.5)H3.gty=clamp(H3.gty-(y-.5)*dt*1.9*sp,-1.15,1.05);if(y<-.5)H3.gty=clamp(H3.gty+(-y-.5)*dt*1.9*sp,-1.15,1.05);}
 const k=1-Math.exp(-dt*9);H3.yaw+=(H3.gy-H3.yaw)*k;H3.ty+=(H3.gty-H3.ty)*k;H3.pit+=(H3.gp-H3.pit)*k;H3.dist+=(H3.gd-H3.dist)*k;setCam();}
let sy0=9,sp0=9;
function setCam(){const cp=Math.cos(H3.pit),d=H3.dist*(W<H?1.35:1);cam.position.set(Math.sin(H3.yaw)*cp*d,H3.ty+Math.sin(H3.pit)*d,Math.cos(H3.yaw)*cp*d+.18);cam.lookAt(0,H3.ty,.18);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
 const a=H3.yaw-.72;if(Math.abs(H3.yaw-sy0)>.012){sy0=H3.yaw;key.position.set(Math.sin(a)*4.4,3.3,Math.cos(a)*4.4+.2);key.target.position.set(0,-.15,.15);key.target.updateMatrixWorld();ren.shadowMap.needsUpdate=true;}
 tA.copy(key.position).sub(key.target.position).normalize().transformDirection(cam.matrixWorldInverse);H3.U.uSun.value.copy(tA);}
function spot(quiet){/* fly to the thickest patch that is left */let best=null,bs=-1;const L=I.all.filter(o=>!o.st);if(!L.length)return;if(L.length<=60){/* few left: the nearest one that is not already in front */let bd=99;for(const o of L){const a=Math.abs(((Math.atan2(o.nx,o.nz)-H3.gy+Math.PI)%TAU+TAU)%TAU-Math.PI)+Math.abs(o.y-H3.gty)*.9+(I.vis&&I.vis.has(o)?50:0);if(a<bd){bd=a;best=o;}}if(!I.vis||bd>=50)I.vis=new Set();I.vis.add(best);}else for(let i=0;i<46;i++){const o=L[(Math.random()*L.length)|0];let c=0;for(const q of L)if((q.x-o.x)**2+(q.y-o.y)**2+(q.z-o.z)**2<.12)c++;if(c>bs){bs=c;best=o;}}
 let nx=0,nz=0;for(const q of L)if((q.x-best.x)**2+(q.y-best.y)**2+(q.z-best.z)**2<.12){nx+=q.nx;nz+=q.nz;}const ln=Math.hypot(nx,nz)||1,lp=Math.hypot(best.x,best.z-.18)||1;let y=Math.atan2(nx/ln*.4+best.x/lp*.6,nz/ln*.4+(best.z-.18)/lp*.6),d=y-H3.gy;d=((d+Math.PI)%TAU+TAU)%TAU-Math.PI;H3.gy+=d;H3.gty=clamp(best.y,-1.15,1.05);H3.gp=clamp(best.ny*.5,-.3,.6);H3.gd=L.length<25?2.7:3.5;if(!quiet)AU.nz(.2,.08,'bandpass',700,1,1500);}

/* ---------- frame ---------- */
let last=0,fa=0,fn=0;H3.work=new Set();
function loop(t){if(!H3.on)return;requestAnimationFrame(loop);let dt=Math.min(.05,(t-last)/1000||0);const raw=t-last;last=t;if(bad||document.hidden)return;
 try{if(!PAUSED&&H3.mode==='play')tick(dt*(window.TS||1));else if(H3.mode==='idle'){H3.gy+=dt*.16;camUpdate(dt);}
  if(H3.mode!=='off'){ren.render(scene,cam);if(DU){ren.autoClear=false;ren.clearDepth();ren.render(H3.s2,H3.c2);ren.autoClear=true;}}}catch(e){if(!window.__err){window.__err=String(e&&e.stack||e);console.error(e);}}
 /* slow device: fewer pixels */
 if(raw>0&&raw<400){fa+=raw;if(++fn>=90){const a=fa/fn;fa=fn=0;const pr=ren.getPixelRatio();if(a>25&&pr>.95){H3.pr=Math.max(.95,pr*.86);size();}}}}
function loop1(){ren.render(scene,cam);if(DU){ren.autoClear=false;ren.clearDepth();ren.render(H3.s2,H3.c2);ren.autoClear=true;}}
function tick(dt){I.time+=dt;H3.work.clear();camUpdate(dt);
 if(DU){for(const k in TL)TL[k].visible=false;updDump(dt);}
 else{if(H3.hold&&PA){const h=cast(PA.x,PA.y-PA.of);if(h){H3.mv=H3.fresh?0:H3.hit.p.distanceTo(h.p);H3.hit=h;}else H3.mv=0;H3.fresh=0;const r=H3.tool==='suction'?bulbR():.2;useTool3(dt);}
  const tl=TL[H3.tool];for(const k in TL)if(TL[k]!==tl)TL[k].visible=false;
  if(tl){if(H3.hold&&H3.hit){const v=tl.visible;placeTool(tl,H3.hit.p,H3.hit.n,dt);tl.visible=true;if(H3.tool==='extractor'&&H3.tw&&!H3.tw.st)tl.position.set(H3.tw.x,H3.tw.y,H3.tw.z);if(H3.tool==='tweezers'){const o=H3.tw;if(o&&!o.st)tl.position.set(o.x+o.nx*o.len*o.ext,o.y+o.ny*o.len*o.ext,o.z+o.nz*o.len*o.ext);}if(H3.tool==='needle'&&PA)tl.position.addScaledVector(H3.hit.n,.02*Math.abs(Math.sin(I.time*9)));}
   else if(H3.tool!=='strip'){/* waits at the side of the screen */tA.set(.66,-.7,.5).unproject(cam).sub(cam.position).normalize();tB.copy(tA).multiplyScalar(H3.dist*.8).add(cam.position);const s=!tl.visible;tC.copy(tB);tl.visible=true;qA.copy(cam.quaternion);qB.setFromEuler(new T.Euler(.1,-.3,.18));qA.multiply(qB);if(s){tl.position.copy(tC);tl.quaternion.copy(qA);}else{tl.position.lerp(tC,Math.min(1,dt*7));tl.quaternion.slerp(qA,Math.min(1,dt*7));}}
   else tl.visible=false;}
  if(H3.tool==='suction'){const k=1+(S.up.h_wide||0)*.09;for(const b of H3.bulb)b.scale.set(k,b===H3.bulb[0]?1:k,k);}
  TL.suction.updateMatrixWorld();if(TL.spatula.visible)TL.spatula.updateMatrixWorld();}
 updStrip(dt);drawAct(dt);drawTube();
 if(I.end&&I.debt>0&&I.left<I.total){I.gt=(I.gt||0)+dt;const rate=I.left<I.total*.55?.012:.045;while(I.gt>rate&&I.debt>0){I.gt-=rate;if(!grow(1))break;I.debt--;}}
 if(I.pop&&I.pop.length){I.pt=(I.pt||0)+dt*Math.max(130,I.pop.length*1.6);while(I.pt>=1&&I.pop.length){I.pt--;const o=I.pop.shift();if(!o.st)pullOut(o,'fly');}}
 if(dirty){dirty=0;drawItems3();}drawRings();
 hud3(dt);
 if(I.left<=0&&!I.end&&!DU&&!H3.fin&&!ACT.length&&!H3.strip){H3.fin=1;stopHold();AU.chime();hint3('<b>All clean!</b>',2);const go=()=>setTimeout(result3,500);if(I.tube)dump(go);else go();}}
function grow(n){let c=0;const r=Math.random;for(let g=0;g<n*4+400&&c<n;g++){const o=I.ord[I.next%I.ord.length];I.next++;if(o.st&&!(ACT.some(a=>a.o===o))){live(o,r);c++;}}dirty=1;return c;}

/* ---------- HUD ---------- */
const HI={add1:'<svg viewBox="0 0 40 40"><path d="M20 35C8 27 4 20 6 13c2-6 10-7 14-1 4-6 12-5 14 1 2 7-2 14-14 22z" fill="#e23b36" stroke="#7a120e" stroke-width="1.6"/><path d="M10 14c1-3 4-4 6-3" stroke="#ff9a90" stroke-width="2.4" fill="none" stroke-linecap="round"/><g fill="#2a1408"><circle cx="16" cy="19" r="1.8"/><circle cx="23" cy="17" r="1.5"/><circle cx="21" cy="25" r="1.8"/></g></svg>',
 add2:'<svg viewBox="0 0 40 40"><path d="M8 14h24l-3 21H11z" fill="#ef5a8a" stroke="#7a1a3a" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 14l-1-8 5 1 1 7M19 14l-.5-10h5l.5 10M26 14l2-8 4 2-2 6" fill="#f3cf6a" stroke="#8a6420" stroke-width="1.3" stroke-linejoin="round"/><path d="M13 19h14" stroke="#ffc2d6" stroke-width="2.4" stroke-linecap="round"/></svg>',
 add3:'<svg viewBox="0 0 40 40"><path d="M2 27c4 8 32 8 36 0 1-4-6-1-10-2l-2-13c-1-5-4-5-6-3-2-2-5-2-6 3l-2 13c-4 1-11-2-10 2z" fill="#d98a3a" stroke="#6a3a10" stroke-width="1.6" stroke-linejoin="round"/><path d="M12.4 22c5 2.6 10 2.6 15.2 0" stroke="#7a2a16" stroke-width="3" fill="none"/></svg>',
 pop1:'<svg viewBox="0 0 40 40"><path d="M20 3l4 9 9-4-3 9 8 4-9 4 3 10-9-5-3 8-4-8-9 4 3-9-8-4 9-4-4-9 9 4z" fill="#58b7f0" stroke="#12446a" stroke-width="1.6" stroke-linejoin="round"/><circle cx="20" cy="21" r="5.4" fill="#fff"/><circle cx="20" cy="21" r="2.4" fill="#2a1408"/></svg>',
 pop2:'<svg viewBox="0 0 40 40"><path d="M9 20h22l-3 14H12z" fill="#7fd0f2" stroke="#1d5a78" stroke-width="1.6" stroke-linejoin="round"/><path d="M6 20c0-6 5-7 7-7 1-6 11-7 13-1 5-1 9 3 8 8z" fill="#ff9ec8" stroke="#8a2a5a" stroke-width="1.6" stroke-linejoin="round"/><path d="M13 16c1-2 3-2 4-1M22 11c2 0 3 1 3 3" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="20" cy="8" r="3" fill="#e23b36"/></svg>',
 turn:'<svg viewBox="0 0 24 24" fill="none" stroke="#2a170c" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 13a7 7 0 1 1-2-6"/><path d="M18 2.500v5h-5"/></svg>',
 plus:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="#2a170c" stroke-width="3.4" stroke-linecap="round"/></svg>',minus:'<svg viewBox="0 0 24 24"><path d="M5 12h14" stroke="#2a170c" stroke-width="3.4" stroke-linecap="round"/></svg>'};
let shots=null;
function toolShots(){/* small pictures of the real 3D tools for the tray */if(shots)return shots;shots={};const s2=new T.Scene();s2.background=hx('#d3ccc2');const c2=new T.OrthographicCamera(-.62,.62,.54,-.54,.01,20);c2.position.set(0,0,6);const l=new T.DirectionalLight(0xffffff,1);l.position.set(-2,3,4);s2.add(l,new T.HemisphereLight(0xffffff,0xaa9988,.7));const pr=ren.getPixelRatio();ren.setPixelRatio(1);ren.setSize(148,128,false);const kids=[];
 const mk=(id,o,p,r,z)=>{const g=new T.Group();g.add(o);o.position.set(...p);g.rotation.set(...r);g.scale.setScalar(z);s2.add(g);ren.render(s2,c2);shots[id]=cv3.toDataURL('image/png');s2.remove(g);};
 for(const id in TL){const o=TL[id],v=o.visible,q=o.quaternion.clone(),p=o.position.clone();o.visible=true;o.quaternion.identity();scene.remove(o);if(id==='suction'){const k=tubeM.count;const kn=I;tubeM.count=0;mk(id,o,[0,-.42,0],[.1,.5,-.75],.88);tubeM.count=k;}else mk(id,o,id==='spatula'?[-.18,-.36,0]:[-.24,-.42,0],[0,0,-.1],id==='spatula'?1.05:1);o.visible=v;o.quaternion.copy(q);o.position.copy(p);scene.add(o);}
 const sg=new T.PlaneGeometry(.95,.42,20,6),sp=sg.attributes.position;for(let i=0;i<sp.count;i++){const x=sp.getX(i);sp.setY(i,sp.getY(i)*(1-.3*Math.exp(-x*x*22)));sp.setZ(i,.08*Math.cos(x*3));}sg.computeVertexNormals();mk('strip',new T.Mesh(sg,mWhite),[0,0,0],[-.3,.2,.12],1);
 const tg=new T.PlaneGeometry(.8,.62,20,14),tp=tg.attributes.position;for(let i=0;i<tp.count;i++){const x=tp.getX(i),y=tp.getY(i);tp.setZ(i,.05*Math.sin(x*9+y*4)+.04*Math.sin(y*10-x*3));}tg.computeVertexNormals();mk('tissue',new T.Mesh(tg,mWhite),[0,0,0],[-.35,.25,-.25],1);
 ren.setPixelRatio(pr);size();return shots;}
function buildHud(){let e=$('h3');if(!e){e=document.createElement('div');e.id='h3';document.body.insertBefore(e,$('scr'));}e.className='';e.hidden=false;const sh=toolShots();
 e.innerHTML=`<button id="h3P" class="disc" aria-label="Pause">${IC.pause.replace(/#7a4a36/g,'#2a170c')}</button><div id="h3T">${H3TOOLS.map(t=>`<button class="h3t" data-t="${t[0]}" aria-label="${t[1]}"><i style="background-image:url(${sh[t[0]]})"></i><span>${t[1]}</span></button>`).join('')}</div>
 <div id="h3C"><div class="a">${stk('Blackheads left')}</div><div class="n"></div><div class="b"></div></div>
 <div id="h3L"><small>Tube</small><div class="tb"><i></i></div><small>Pulled</small><b id="h3n">0</b></div><button id="h3X" class="btn b">Empty tube</button>
 <div id="h3E"><button data-e="add1">${HI.add1}<span>Add 100</span></button><button data-e="add2">${HI.add2}<span>Add 200</span></button><button data-e="pop1">${HI.pop1}<span>Pop 100<small></small></span></button><button data-e="pop2">${HI.pop2}<span>Pop 1K<small></small></span></button><button data-e="add3">${HI.add3}<span>Add 1K</span></button></div>
 <button id="h3Rl" class="disc h3r" aria-label="Turn left">${HI.turn}</button><button id="h3Rr" class="disc h3r" aria-label="Turn right"><span style="display:flex;transform:scaleX(-1)">${HI.turn}</span></button><button id="h3Zi" class="disc h3r" aria-label="Zoom in">${HI.plus}</button><button id="h3Zo" class="disc h3r" aria-label="Zoom out">${HI.minus}</button><button id="h3N" class="btn y">Next spot</button><div id="h3H" class="off"></div>`;
 $('h3P').onclick=()=>{AU.click();pause3();};$('h3N').onclick=()=>{AU.click();spot();};$('h3X').onclick=()=>{AU.click();dump();};$('h3Zi').onclick=()=>{AU.click();H3.gd=clamp(H3.gd/1.25,2.1,7);};$('h3Zo').onclick=()=>{AU.click();H3.gd=clamp(H3.gd*1.25,2.1,7);};
 for(const[a,k]of[['h3Rl','bl'],['h3Rr','br']]){const b=$(a),off=()=>{H3[k]=0;};b.addEventListener('pointerdown',()=>{H3[k]=1;H3.gy+=k==='br'?.16:-.16;});['pointerup','pointercancel','pointerleave'].forEach(v=>b.addEventListener(v,off));}
 e.querySelectorAll('[data-t]').forEach(b=>{let last=0;const go=()=>{const n=performance.now();if(n-last<450)return;last=n;AU.click();if(b.dataset.t==='tissue')dump();else setTool(b.dataset.t);};b.addEventListener('pointerdown',go);b.onclick=go;});e.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>gift(b.dataset.e));setTool(H3.tool,1);ht=0;ln=-1;}
function setTool(t,q){H3.tool=t;H3.tw=null;stopHold();document.querySelectorAll('.h3t').forEach(b=>b.classList.toggle('on',b.dataset.t===t));if(!q)hint3(H3TIP[t],3.4);}
let ht=0,ln=-1,hT=0;
function hint3(h,d){const e=$('h3H');if(!e)return;if(e.dataset.h!==h){e.innerHTML=h;e.dataset.h=h;}e.classList.remove('off');hT=d||3;}
const chg=()=>Math.floor(S.h3.tot/400)-S.h3.pops;/* pops you have earned: one for every 400 plugs; Pop 1K costs five */
function hud3(dt){if(hT>0){hT-=dt;if(hT<=0)$('h3H').classList.add('off');}ht-=dt;if(ht>0)return;ht=.08;if(I.left!==ln){ln=I.left;const c=I.left>I.total*.75?'rd':I.left>I.total*.4?'g':'gr';$('h3C').querySelector('.n').innerHTML=stk(Math.max(0,I.left).toLocaleString('en-US'),c);$('h3n').textContent=I.pulled.toLocaleString('en-US');}
 const b=$('h3C').querySelector('.b'),bt=I.end?'Endless · '+I.F.n:'Face '+(I.k+1)+' of 6 · '+I.F.n;if(b.dataset.x!==bt){b.dataset.x=bt;b.innerHTML=stk(bt);}
 $('h3L').querySelector('.tb i').style.width=Math.round(I.tube/I.cap*100)+'%';$('h3X').classList.toggle('nud',I.tube>=I.cap);$('h3X').disabled=!I.tube||!!DU;
 const c=Math.max(0,chg()),g=400-S.h3.tot%400;for(const[k,n]of[['pop1',1],['pop2',5]]){const q=$('h3E').querySelector('[data-e='+k+']'),s=q.querySelector('small'),tx=c>=n?'x'+Math.floor(c/n)+' ready':'pull '+(g+(n-1-c)*400)+' more';q.classList.toggle('no',c<n);if(s.textContent!==tx)s.textContent=tx;}
 const big=I.left<40?I.all.find(o=>!o.st&&o.t):null,nt=big?(big.t===1?'tweezers':big.op?'suction':'needle'):null;if(I.left<=60&&!I.said&&!I.end){I.said=1;hint3('Almost clean! The last ones have <b>gold rings</b>. <b>Next spot</b> takes you to them.',5);}$('h3N').classList.toggle('nud',I.left<=60&&!H3.hold&&!H3.fin);document.querySelectorAll('.h3t').forEach(q=>q.classList.toggle('nud',!!nt&&q.dataset.t===nt&&H3.tool!==nt));}
function gift(k){if(DU||H3.fin)return;if(k.startsWith('add')){const n={add1:100,add2:200,add3:1000}[k],c=grow(n);if(!c){hint3('This face has no room left!',2);AU.tick();return;}if(I.left>I.total)I.total=I.left;AU.squish(1.4);plus('+'+c,'rd');mark();}
 else{const n=k==='pop1'?100:1000,q=k==='pop1'?1:5;if(chg()<q){hint3('Pull more plugs to earn this one.',2);AU.tick();return;}S.h3.pops+=q;const L=I.all.filter(o=>!o.st);tA.copy(cam.position);L.sort((a,b)=>(a.x-tA.x)**2+(a.y-tA.y)**2+(a.z-tA.z)**2-((b.x-tA.x)**2+(b.y-tA.y)**2+(b.z-tA.z)**2));const m=Math.min(n,L.length);I.pop=(I.pop||[]).concat(L.slice(0,m));plus('-'+m,'gr');}}
function plus(t,c){const e=$('h3C');e.querySelectorAll('.plus').forEach(x=>x.remove());const d=document.createElement('div');d.className='plus';d.innerHTML=stk(t,c);e.appendChild(d);setTimeout(()=>d.remove(),1300);}

/* ---------- saving one face half done ---------- */
function saveRun(){clearTimeout(H3.sv);if(!I)return;if(!H3.fin){const n=I.all.length,b=new Uint8Array(Math.ceil(n/8));let left=0;for(let i=0;i<n;i++)if(!I.all[i].st){b[i>>3]|=1<<(i&7);left++;}let s='';for(const x of b)s+=String.fromCharCode(x);if(!I.end&&left)S.h3.run[I.k]={b:btoa(s),p:I.pulled,t:Math.round(I.time),u:I.tube,tt:I.total,l:left};}save();}
function loadRun(k){const r=S.h3.run[k];if(!r||!r.b)return;try{const s=atob(r.b),q=mulberry(k+99);for(let i=0;i<I.all.length;i++){const on=(s.charCodeAt(i>>3)>>(i&7))&1,o=I.all[i];if(on&&o.st)live(o,q);else if(!on&&!o.st){o.st=1;o.gone=1;I.left--;}}I.pulled=r.p||0;I.time=r.t||0;I.tube=Math.min(r.u||0,I.cap);I.total=Math.max(r.tt||0,I.left);for(const o of I.all)if(o.gone)redAt(o,16);}catch(e){}}

/* ---------- screens ---------- */
function enter(){SCENE='h3';hideHUD();clearScr();cv.style.display='none';cv3.style.display='block';if(!H3.on){H3.on=1;last=performance.now();requestAnimationFrame(loop);}}
function leave(){H3.on=0;H3.mode='off';stopHold();dropStrip();if(DU){H3.s2.remove(DU.g);DU=null;}ACT.length=0;const e=$('h3');if(e)e.hidden=true;cv3.style.display='none';cv.style.display='block';I=null;}
const thumbs={};
function thumb(k){if(thumbs[k])return thumbs[k];setHead(k);for(const q in TL)TL[q].visible=false;const m=[bhM.visible,actM.visible];makeItems(k);drawItems3();actM.count=0;ringM.count=0;const pr=ren.getPixelRatio();ren.setPixelRatio(1);ren.setSize(300,360,false);const a=cam.aspect;cam.aspect=300/360;cam.updateProjectionMatrix();const s=[H3.yaw,H3.pit,H3.ty,H3.dist];H3.yaw=k%2?-.55:.55;H3.pit=.05;H3.ty=-.02;H3.dist=6;const w=W,h=H;W=360;H=300;sy0=9;setCam();ren.render(scene,cam);thumbs[k]=cv3.toDataURL('image/jpeg',.85);W=w;H=h;[H3.yaw,H3.pit,H3.ty,H3.dist]=s;cam.aspect=a;ren.setPixelRatio(pr);size();sy0=9;I=null;return thumbs[k];}
window.showFaces=async function(){const l=showLoad(H3.ready?'One moment...':'Getting the faces ready...');try{await boot();await new Promise(r=>setTimeout(r,30));enter();H3.mode='off';const e0=$('h3');if(e0)e0.hidden=true;let h='';for(let k=0;k<6;k++){const F=H3F[k],lk=k+1>S.h3.open,r=S.h3.run[k],d=S.h3.done[k];h+=`<button class="h3f${lk?' lk':''}" data-f="${k}" ${lk?'disabled':''} style="background-image:url(${thumb(k)})">${d?'<span class="ck">'+IC.check(1)+'</span>':lk?'<span class="ck">'+IC.lock+'</span>':''}<div>${stk(F.n,'g')}<small>${lk?'Clear '+H3F[k-1].n+' first':r?r.l.toLocaleString('en-US')+' left':F.c.toLocaleString('en-US')+' blackheads'}</small></div></button>`;}
  h+=`<button class="h3f" data-f="9" style="background:linear-gradient(160deg,#ffcf6a,#e0653a)"><div style="background:none;top:0;display:flex;flex-direction:column;justify-content:center">${stk('Endless')}<small style="color:#4a1c08;font-size:15px">They keep growing back.<br>Best: ${S.h3.end.toLocaleString('en-US')} pulled</small></div></button><div class="panel" style="padding:12px 14px;min-height:0;overflow:hidden"><div class="sub">All 3D faces</div><div style="margin:8px 0">${stk(S.h3.tot.toLocaleString('en-US'),'g',34)}</div><small style="font-weight:800;color:#ffe9b8">plugs pulled</small><div style="margin-top:10px">${coinsHTML()}</div></div>`;
  l.remove();const e=show(`<div class="screen" style="background:linear-gradient(#8a5a40,#3d2517)"><button class="disc back" id="fB" aria-label="Back">${BK}</button><div class="head"><div>${stk('Pick a face','g',40)}<div class="sub">Turn the head all the way around</div></div><div class="tabs"><button class="btn y" id="fS">Shop</button></div></div><div class="h3g">${h}</div></div>`);
  bind(e,{'#fB':()=>{leave();showTitle();},'#fS':()=>{leave();showShop('tools');}});e.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{AU.click();const f=+b.dataset.f;play3(f===9?((Math.random()*Math.min(6,S.h3.open))|0):f,f===9);});
 }catch(err){console.error(err);l.remove();if(cv3)leave();const o=ovOpen(`<div style="text-align:center">${stk('Not loaded','r',40)}</div><p style="text-align:center">The 3D faces could not load. Go online once so they can be saved on this device.</p><div class="row"><button class="btn" id="eX">OK</button></div>`);bind(o,{'#eX':()=>o.remove()});SCENE='none';showTitle();}};
function play3(k,end){enter();setHead(k);H3.fin=0;dropStrip();ACT.length=0;RED.fill(0);redA.needsUpdate=true;makeItems(k,end);if(!end)loadRun(k);tubeN=-1;dirty=1;H3.gy=H3.yaw=1.1;H3.ty=H3.gty=-.2;H3.dist=6.6;H3.gd=5;sy0=9;H3.mode='play';PAUSED=false;H3.tool='suction';buildHud();spot(1);if(!S.h3.seen){S.h3.seen=1;hint3('Hold and slide the <b>Suction</b> bulb over the blackheads. Drag beside the head to turn it.',7);}else hint3(I.end?'Endless: they grow back as fast as you pull.':'Drag beside the head to turn it. <b>Next spot</b> finds the thickest patch.',4);if(AU.c)AU.music();}
function result3(){if(!I||!H3.on)return;const k=I.k;let rd=0,c=0;for(let i=0;i<RED.length;i++)if(D.hc[i*2+1]<0){rd+=RED[i];c++;}const calm=clamp(100-Math.round(rd/c/255*330),0,100),coins=Math.round(I.F.c/12+calm*1.2);S.coins+=coins;S.earned+=coins;S.clients++;S.h3.done[k]=(S.h3.done[k]||0)+1;S.h3.open=Math.max(S.h3.open,Math.min(6,k+2));S.h3.most=Math.max(S.h3.most,I.pulled);delete S.h3.run[k];save();MG('w','3D '+I.F.n);checkTro();const m=Math.floor(I.time/60),s=Math.floor(I.time%60);PAUSED=true;AU.star(2);
 const o=ovOpen(`<div style="text-align:center">${stk('Squeaky clean!','g',46)}</div><p style="text-align:center">${I.F.n} has not felt this smooth in years.</p><div class="statg"><div class="stat"><b>${I.pulled.toLocaleString('en-US')}</b><small>Pulled</small></div><div class="stat"><b>${m}:${String(s).padStart(2,'0')}</b><small>Time</small></div><div class="stat"><b>${calm}%</b><small>Calm skin</small></div></div><div style="text-align:center">${coinsHTML('+'+coins)}</div><div class="row">${k<5?'<button class="btn" id="rN">Next face</button>':''}<button class="btn b" id="rE">Endless</button><button class="btn y" id="rF">All faces</button></div>`,()=>{PAUSED=false;showFaces();});
 bind(o,{'#rN':()=>{o.remove();play3(k+1);},'#rE':()=>{o.remove();play3(k,true);},'#rF':()=>{o.remove();PAUSED=false;showFaces();}});}
function endRun(){if(I&&I.end&&I.pulled){S.h3.end=Math.max(S.h3.end,I.pulled);MG('e','3D Endless',I.pulled);}saveRun();checkTro();}
function pause3(){if(PAUSED||H3.fin)return;PAUSED=true;stopHold();PT.clear();PA=PZ=null;saveRun();const back=()=>{PAUSED=false;};const o=ovOpen(`<div style="text-align:center">${stk('Paused','g',48)}</div><p style="text-align:center">${I.end?'Your best Endless count is saved.':'This face is saved. You can finish it any time.'}</p><div class="row" style="flex-direction:column;align-items:stretch;max-width:340px;margin:6px auto 0"><button class="btn" id="pR">Resume</button><button class="btn w" id="pH">How to play</button><button class="btn w" id="pS">Settings</button>${I.end?'':'<button class="btn w" id="pA">Start this face over</button>'}<button class="btn y" id="pF">All faces</button><button class="btn r" id="pG">Go back to games</button></div>`,back);
 bind(o,{'#pR':()=>{o.remove();back();},'#pH':help3,'#pS':()=>openSettings(),'#pA':()=>{const k=I.k;delete S.h3.run[k];o.remove();play3(k);save();},'#pF':()=>{endRun();o.remove();PAUSED=false;H3.mode='off';showFaces();},'#pG':()=>{endRun();goGames();}});}
function help3(){let h='';for(const t of H3TOOLS){if(!H3TIP[t[0]])continue;h+=`<div style="display:flex;gap:12px;align-items:center;padding:6px 0;border-bottom:2px solid rgba(240,192,96,.25)"><img src="${shots[t[0]]}" alt="" style="width:64px;height:55px;border-radius:8px;flex:none"><p style="font-size:15px">${H3TIP[t[0]]}</p></div>`;}
 const o=ovOpen(`<div>${stk('How to play','g',40)}</div><p>Pull every blackhead off the whole head. <b style="color:#ffd84a">Drag beside the head</b> or hold the round arrows to turn it, use two fingers to zoom. When the tube is full, pour it on the tissue for coins. <b style="color:#ffd84a">Add</b> puts more on, and every 400 you pull earns a <b style="color:#ffd84a">Pop 100</b>.</p><div class="scroll" style="max-height:44vh">${h}</div><div class="row"><button class="btn" id="hX">Got it</button></div>`);bind(o,{'#hX':()=>o.remove()});}
addEventListener('pagehide',()=>{if(H3.on&&I&&H3.mode==='play')endRun();});document.addEventListener('visibilitychange',()=>{if(document.hidden&&H3.on&&I&&H3.mode==='play'){saveRun();stopHold();PT.clear();PA=PZ=null;}});
H3.dbg={get I(){return I;},get DU(){return DU;},play3,spot,dump,cast,setTool,result3,pause3,tick:(d,n)=>{for(let i=0;i<(n||1);i++)tick(d);},draw:()=>loop1(),get cam(){return cam;},get ren(){return ren;},gift,get T(){return T;},get HP(){return HP;}};
window.h3pad={key:(c,v)=>{KD[c]=v;},turn:(x,y,dt)=>{H3.gy+=x*dt*1.9;H3.gty=clamp(H3.gty-y*dt*1.3,-1.15,1.05);},zoom:z=>{H3.gd=clamp(H3.gd*z,2.1,7);},tool:d=>{const L=H3TOOLS.map(t=>t[0]).filter(t=>t!=='tissue');setTool(L[(L.indexOf(H3.tool)+d+L.length)%L.length]);},on:()=>H3.on&&H3.mode==='play'&&!PAUSED};
})();
