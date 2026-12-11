P='/home/claude/my-games/coralheat.html'
s=open(P).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("  for(let i=0;i<S.length-1;i++){const cy=(S[i].p.yb+S[i].p.top)/2;const cz=(S[i].z+S[i+1].z)/2;",
    "  if(!T.own){/* the old lofted exterior (only when our sculpted body is missing) */\n  for(let i=0;i<S.length-1;i++){const cy=(S[i].p.yb+S[i].p.top)/2;const cz=(S[i].z+S[i+1].z)/2;")
rep("  /* cabin interior: tub, dashboard, seats, steering wheel, so the windows show a real inside */",
    "  }\n  /* cabin interior: tub, dashboard, seats, steering wheel, so the windows show a real inside */")
rep("  if(T.bed){const z0=-L/2+.1,","  if(T.bed&&!T.own){const z0=-L/2+.1,")
rep("function buildCarMeshes(){for(const k of CTYPES){const T0=CT[k];const g=buildCarGeo(T0);for(const key of['paint','glass','trim'])smoothNormals(g[key]);",
    "function buildCarMeshes(){prepCars();for(const k of CTYPES){const T0=CT[k];const g=buildCarGeo(T0);for(const key of['paint','glass','trim'])smoothNormals(g[key]);if(T0.own)ownCarGeo(T0,g);")
rep("function paintMat(T){const m=QUAL.q===2?new THREE.MeshPhysicalMaterial({vertexColors:false,","function paintMat(T){const m=QUAL.q===2?new THREE.MeshPhysicalMaterial({vertexColors:!!T.own,")
rep("new THREE.MeshStandardMaterial({roughness:.3,metalness:.35,envMapIntensity:.95});\n  const seams=","new THREE.MeshStandardMaterial({vertexColors:!!T.own,roughness:.3,metalness:.35,envMapIntensity:.95});\n  const seams=")
rep("function loadAssets(onP){const GLBS=['man','woman','man_lo','woman_lo'];","function loadAssets(onP){const GLBS=['man','woman','man_lo','woman_lo','cars_a','cars_b'];")
rep("else if(/_lo$/.test(g)){tick();res();}","else if(/_lo$|^cars_/.test(g)){tick();res();}")
own='''/* ---------- our sculpted car bodies (assets/coralheat/cars_a|b.glb, made by Claude) ---------- */
function prepCars(){AS.carParts={};for(const f of['cars_a','cars_b']){const g=AS[f];if(!g)continue;g.scene.traverse(o=>{if(!o.isMesh)return;const i=o.name.indexOf('__');if(i<0)return;const t=o.name.slice(0,i),p=o.name.slice(i+2);(AS.carParts[t]=AS.carParts[t]||{})[p]=o.geometry;});}
  for(const k in CT){const base=k==='police'||k==='taxi'?'sedan':k==='swat'?'van':k;if(AS.carParts[base]&&AS.carParts[base].paint)CT[k].own=base;}}
function toCarGeo(list){let n=0;for(const g of list)n+=g.index?g.index.count:g.attributes.position.count;const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3),ak=new Float32Array(n);let o=0;
  for(const g of list){const A=g.attributes,p=A.position,nm=A.normal,c=A.color;const nf=nm.array instanceof Int8Array?127:1,cf=c&&c.array instanceof Uint8Array?255:1;const idx=g.index?g.index.array:null;const cnt=idx?idx.length:p.count;
    for(let q=0;q<cnt;q++){const i=idx?idx[q]:q;pos[o*3]=p.getX(i);pos[o*3+1]=p.getY(i);pos[o*3+2]=p.getZ(i);let nx=nm.getX(i)/nf,ny=nm.getY(i)/nf,nz=nm.getZ(i)/nf;const l=Math.hypot(nx,ny,nz)||1;nor[o*3]=nx/l;nor[o*3+1]=ny/l;nor[o*3+2]=nz/l;
      if(c){col[o*3]=c.getX(i)/cf;col[o*3+1]=c.getY(i)/cf;col[o*3+2]=c.getZ(i)/cf;ak[o]=Math.round((c.itemSize>3?c.getW(i)/cf:0)*255/20);}else{col[o*3]=col[o*3+1]=col[o*3+2]=1;}o++;}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.setAttribute('normal',new THREE.BufferAttribute(nor,3));G.setAttribute('color',new THREE.BufferAttribute(col,3));G.setAttribute('aK',new THREE.BufferAttribute(ak,1));return G;}
function mergeCarGeo(list){list=list.filter(g=>g&&g.attributes.position.count);let n=0;for(const g of list)n+=g.attributes.position.count;const out={position:new Float32Array(n*3),normal:new Float32Array(n*3),color:new Float32Array(n*3),aK:new Float32Array(n)};let o=0;
  for(const g of list){const c=g.attributes.position.count;for(const k in out){const a=g.attributes[k];if(a)out[k].set(a.array.subarray(0,c*a.itemSize),o*a.itemSize);}o+=c;}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(out.position,3));G.setAttribute('normal',new THREE.BufferAttribute(out.normal,3));G.setAttribute('color',new THREE.BufferAttribute(out.color,3));G.setAttribute('aK',new THREE.BufferAttribute(out.aK,1));G.computeBoundingSphere();return G;}
function ownCarGeo(T,g){const P=AS.carParts[T.own];const pick=n=>n.map(k=>P[k]).filter(Boolean);
  g.paint=mergeCarGeo([toCarGeo(pick(['paint']))]);g.glass=mergeCarGeo([toCarGeo(pick(['glass']))]);
  g.trim=mergeCarGeo([toCarGeo(pick(['wells','bumpers','sills','grille','mirrors','handles'])),g.trim]);
  g.lights=mergeCarGeo([toCarGeo(pick(['lightsH','lightsT','plates'])),g.lights]);}
'''
rep("function pick2(T){","%sfunction pick2(T){"%own)
open(P,'w').write(s);print('car patch ok')
