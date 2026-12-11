/* ---------- guns, modelled by Claude: pistol, SMG, pump shotgun and carbine. Barrel along -Z, sockets for the hands ---------- */
const GUNKIT={};
function gunGeo(parts){/* parts: [geometry, colourHex, matrix] -> one geometry with vertex colours */let nv=0,ni=0;const L=[];
  for(const[g0,c,m]of parts){const g=g0.index?g0:g0;g.applyMatrix4(m);L.push([g,new THREE.Color(c)]);nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count;}
  const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),col=new Float32Array(nv*3),idx=new Uint32Array(ni);let vo=0,io=0;
  for(const[g,c]of L){const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const k=vo+i;pos[k*3]=p.getX(i);pos[k*3+1]=p.getY(i);pos[k*3+2]=p.getZ(i);nor[k*3]=n.getX(i);nor[k*3+1]=n.getY(i);nor[k*3+2]=n.getZ(i);col[k*3]=c.r;col[k*3+1]=c.g;col[k*3+2]=c.b;}
    if(g.index){const ix=g.index.array;for(let q=0;q<ix.length;q++)idx[io+q]=ix[q]+vo;io+=ix.length;}else{for(let q=0;q<p.count;q++)idx[io+q]=vo+q;io+=p.count;}vo+=p.count;g.dispose();}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.setAttribute('normal',new THREE.BufferAttribute(nor,3));G.setAttribute('color',new THREE.BufferAttribute(col,3));G.setIndex(new THREE.BufferAttribute(idx,1));G.computeBoundingSphere();return G;}
const _gm=new THREE.Matrix4(),_ge=new THREE.Euler();
function M(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){_ge.set(rx,ry,rz);return new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(_ge),new V3(sx,sy,sz));}
function rbox(w,h,d,r=.004,seg=2){/* bevelled box */const s=new THREE.Shape();const x=w/2-r,y=h/2-r;s.moveTo(-x,-h/2);s.lineTo(x,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-y);s.lineTo(w/2,y);s.quadraticCurveTo(w/2,h/2,x,h/2);s.lineTo(-x,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,y);s.lineTo(-w/2,-y);s.quadraticCurveTo(-w/2,-h/2,-x,-h/2);
  const g=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r*.6,bevelSegments:seg,curveSegments:2});g.translate(0,0,-(d-2*r)/2);return g;}
function prof(pts,w,r=.002){/* side profile (z,y pairs) extruded across x */const s=new THREE.Shape();s.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)s.lineTo(pts[i][0],pts[i][1]);
  const g=new THREE.ExtrudeGeometry(s,{depth:w-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:1});g.translate(0,0,-(w-2*r)/2);g.rotateY(-PI/2);return g;}
function cyl(r1,r2,len,seg=14){const g=new THREE.CylinderGeometry(r1,r2,len,seg,1);g.rotateX(PI/2);return g;}/* along z */
function buildGunKit(){const BLK=0x1b1c1f,DRK=0x2a2b2e,GRY=0x3c3e42,POL=0x222120,WOOD=0x6a4022,WOOD2=0x4e2e16,STEEL=0x55585e,BRS=0xb08a3a;
  const K={};
  /* ---- pistol (compact service pistol) */
  {const P=[];P.push([rbox(.028,.03,.19,.004),DRK,M(0,.035,-.06)]);/* slide */
   for(let i=0;i<7;i++)P.push([new THREE.BoxGeometry(.0295,.018,.0025),BLK,M(0,.036,.012+i*.006)]);/* rear serrations */
   P.push([rbox(.025,.022,.15,.003),POL,M(0,.009,-.05)]);/* frame */
   P.push([prof([[.05,-.02],[.0,-.02],[.02,-.112],[.062,-.122],[.078,-.03],[.07,0]],.028,.004),POL,M(0,0,0)]);/* grip */
   for(let i=0;i<6;i++)P.push([new THREE.BoxGeometry(.0285,.003,.034),BLK,M(0,-.035-i*.013,.03+i*.004,.25)]);/* grip texture */
   P.push([new THREE.TorusGeometry(.016,.003,5,10,PI),POL,M(0,-.006,-.012,0,PI/2,PI)]);/* trigger guard */
   P.push([new THREE.BoxGeometry(.006,.016,.006),BLK,M(0,-.008,-.012,.3)]);/* trigger */
   P.push([cyl(.005,.005,.012,10),BLK,M(0,.034,-.157)]);/* barrel crown */
   P.push([new THREE.BoxGeometry(.006,.006,.006),BLK,M(0,.053,-.145)]);P.push([new THREE.BoxGeometry(.018,.006,.006),BLK,M(0,.053,.025)]);/* sights */
   P.push([rbox(.022,.028,.006,.002),GRY,M(0,-.118,.012,-.18)]);/* mag base */
   K.pistol={g:gunGeo(P),sock:{Grip:[0,-.045,.03],Foregrip:[0,-.05,.0],Muzzle:[0,.034,-.165]}};}
  /* ---- SMG (compact, curved mag, folding stock) */
  {const P=[];P.push([cyl(.022,.022,.27,16),DRK,M(0,.022,-.07)]);/* receiver tube */
   P.push([rbox(.04,.028,.26,.006),BLK,M(0,.003,-.06)]);/* lower */
   P.push([rbox(.042,.034,.13,.008),POL,M(0,.012,-.2)]);/* handguard */
   for(let i=0;i<6;i++)P.push([new THREE.BoxGeometry(.044,.004,.008),BLK,M(0,.012,-.25+i*.02)]);
   P.push([cyl(.009,.009,.09,12),STEEL,M(0,.022,-.29)]);P.push([cyl(.013,.013,.035,12),BLK,M(0,.022,-.345)]);/* barrel, muzzle */
   P.push([prof([[0,0],[-.03,0],[-.042,-.06],[-.05,-.12],[-.03,-.125],[-.018,-.06],[-.008,-.005]],.024,.003),GRY,M(0,-.01,-.035)]);/* curved mag */
   P.push([prof([[.065,-.01],[.02,-.01],[.04,-.1],[.075,-.108],[.085,-.03]],.03,.004),POL,M(0,0,0)]);/* grip */
   P.push([new THREE.TorusGeometry(.018,.003,5,10,PI),BLK,M(0,-.014,.0,0,PI/2,PI)]);P.push([new THREE.BoxGeometry(.006,.016,.006),BLK,M(0,-.016,.0,.3)]);
   P.push([new THREE.BoxGeometry(.008,.02,.03),BLK,M(0,.05,.03)]);P.push([new THREE.BoxGeometry(.012,.016,.012),BLK,M(0,.048,-.22)]);/* sights */
   for(const s of[-1,1])P.push([new THREE.BoxGeometry(.006,.012,.2),BLK,M(s*.022,.0,.17)]);P.push([rbox(.05,.05,.012,.004),POL,M(0,-.012,.27)]);/* folding stock */
   P.push([new THREE.BoxGeometry(.008,.01,.035),GRY,M(.028,.03,-.12)]);/* cocking handle */
   K.smg={g:gunGeo(P),sock:{Grip:[0,-.055,.055],Foregrip:[0,-.012,-.2],Muzzle:[0,.022,-.365]}};}
  /* ---- pump shotgun (wood furniture) */
  {const P=[];P.push([rbox(.04,.05,.2,.006),BLK,M(0,.01,.01)]);/* receiver */
   P.push([cyl(.0115,.0115,.5,14),STEEL,M(0,.026,-.34)]);P.push([cyl(.011,.011,.44,12),DRK,M(0,-.004,-.3)]);/* barrel + tube mag */
   P.push([cyl(.0125,.0125,.012,12),BLK,M(0,.026,-.585)]);P.push([new THREE.SphereGeometry(.004,6,4),BRS,M(0,.04,-.575)]);/* bead */
   P.push([rbox(.044,.04,.17,.012),WOOD,M(0,-.002,-.25)]);for(let i=0;i<9;i++)P.push([new THREE.BoxGeometry(.046,.03,.004),WOOD2,M(0,-.004,-.32+i*.017)]);/* pump with grooves */
   P.push([prof([[.11,.03],[.11,.0],[.16,-.04],[.42,-.085],[.43,-.02],[.43,.04],[.36,.04],[.16,.03]],.042,.006),WOOD,M(0,0,0)]);/* stock */
   P.push([rbox(.046,.13,.02,.006),BLK,M(0,-.018,.435,.12)]);/* butt pad */
   P.push([prof([[.1,-.012],[.06,-.012],[.05,-.08],[.085,-.09],[.12,-.04]],.032,.005),WOOD,M(0,0,0)]);/* wrist */
   P.push([new THREE.TorusGeometry(.019,.003,5,10,PI),BLK,M(0,-.017,.065,0,PI/2,PI)]);P.push([new THREE.BoxGeometry(.006,.018,.006),BLK,M(0,-.018,.065,.3)]);
   P.push([new THREE.BoxGeometry(.03,.002,.12),GRY,M(0,.036,.0)]);/* top */
   K.shotgun={g:gunGeo(P),sock:{Grip:[0,-.06,.085],Foregrip:[0,-.03,-.26],Muzzle:[0,.026,-.6]}};}
  /* ---- carbine (flat top, rails, collapsible stock) */
  {const P=[];P.push([rbox(.036,.05,.25,.004),GRY,M(0,.03,-.02)]);/* upper */
   for(let i=0;i<14;i++)P.push([new THREE.BoxGeometry(.022,.006,.009),BLK,M(0,.058,-.13+i*.016)]);/* top rail */
   P.push([rbox(.034,.042,.19,.004),GRY,M(0,-.012,.005)]);/* lower */
   P.push([rbox(.04,.03,.07,.004),GRY,M(0,-.035,-.045)]);/* mag well */
   P.push([prof([[0,0],[-.06,0],[-.075,-.08],[-.088,-.17],[-.055,-.175],[-.04,-.09],[-.03,0]],.026,.004),DRK,M(0,-.04,-.012)]);/* curved mag */
   P.push([prof([[.075,-.025],[.03,-.025],[.055,-.115],[.09,-.122],[.095,-.035]],.03,.004),POL,M(0,0,0)]);/* grip */
   P.push([new THREE.TorusGeometry(.019,.003,5,10,PI),GRY,M(0,-.028,.03,0,PI/2,PI)]);P.push([new THREE.BoxGeometry(.006,.018,.006),BLK,M(0,-.03,.03,.3)]);
   const hg=new THREE.CylinderGeometry(.026,.026,.3,8,1);hg.rotateX(PI/2);hg.rotateZ(PI/8);P.push([hg,POL,M(0,.03,-.29)]);/* octagonal handguard */
   for(let i=0;i<9;i++)for(const s of[-1,1])P.push([new THREE.BoxGeometry(.004,.012,.018),BLK,M(s*.026,.03,-.42+i*.032)]);/* vents */
   for(let i=0;i<17;i++)P.push([new THREE.BoxGeometry(.02,.005,.008),BLK,M(0,.058,-.43+i*.0175)]);
   P.push([cyl(.0085,.0085,.16,12),STEEL,M(0,.03,-.515)]);P.push([cyl(.012,.012,.05,10),BLK,M(0,.03,-.6)]);/* barrel + flash hider */
   for(let i=0;i<4;i++)P.push([new THREE.BoxGeometry(.003,.026,.012),GRY,M(0,.03,-.61+i*.008,0,0,i*PI/4)]);
   P.push([prof([[0,0],[-.012,0],[-.012,.03],[0,.035]],.008,.0015),BLK,M(0,.06,-.43)]);P.push([rbox(.024,.03,.035,.003),BLK,M(0,.075,.07)]);/* sights */
   P.push([cyl(.016,.016,.14,12),BLK,M(0,.02,.17)]);/* buffer tube */
   P.push([prof([[.18,.04],[.18,-.01],[.2,-.06],[.33,-.09],[.33,.045]],.04,.006),POL,M(0,0,0)]);/* stock */
   P.push([new THREE.BoxGeometry(.012,.01,.03),BLK,M(0,.05,.12)]);/* charging handle */
   P.push([new THREE.BoxGeometry(.006,.014,.012),BLK,M(-.02,-.005,.04)]);/* selector */
   K.rifle={g:gunGeo(P),sock:{Grip:[0,-.07,.072],Foregrip:[0,.0,-.26],Muzzle:[0,.03,-.63]}};}
  Object.assign(GUNKIT,K);GUNKIT.mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.55,envMapIntensity:1});}
function makeGun(kind){if(!GUNKIT.mat)buildGunKit();const K=GUNKIT[kind]||GUNKIT.pistol;const g=new THREE.Mesh(K.g,GUNKIT.mat);g.castShadow=true;const sock={};
  for(const n in K.sock){const o=new THREE.Object3D();o.position.set(...K.sock[n]);o.name=n;g.add(o);sock[n]=o;}
  const holder=new THREE.Group();holder.add(g);scene.add(holder);return{holder,g,sock,kind};}
function makePistol(){if(!GUNKIT.mat)buildGunKit();return makeGun('pistol');}
