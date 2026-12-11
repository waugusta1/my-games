function geoDriver(){/* our own man, posed sitting with his hands on the wheel, baked into three static meshes:
   skin (tinted per car), shirt (tinted per car) and the rest (hair, eyes, trousers, shoes) */
  const T=peopleTemplate('m',1,['skin','eyes','eyebrows','tee','pants','shoes','soles','hair_short']);const root=THREE.SkeletonUtils.clone(T.scene);let mesh=null;root.traverse(o=>{if(o.isSkinnedMesh)mesh=o;});
  const b=boneMap(root);const e=(x,y=0,z=0)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ'));
  b.Hips.quaternion.copy(e(-.16));b.Spine.quaternion.copy(e(.05));b.Spine1.quaternion.copy(e(.04));b.Spine2.quaternion.copy(e(.02));b.Neck.quaternion.copy(e(.06));b.Head.quaternion.copy(e(.02));
  for(const[s,n]of[[1,'Left'],[-1,'Right']]){b[n+'UpLeg'].quaternion.copy(e(-1.42,0,s*.1));b[n+'Leg'].quaternion.copy(e(1.3));b[n+'Foot'].quaternion.copy(e(-.05));
    b[n+'Arm'].quaternion.copy(e(-.9,0,-s*.55));b[n+'ForeArm'].quaternion.copy(new THREE.Quaternion());}
  root.updateMatrixWorld(true);
  /* hands on the wheel (10 and 2), elbows down and out */
  const hipL=b.LeftUpLeg.getWorldPosition(new V3()),hipR=b.RightUpLeg.getWorldPosition(new V3());const seat=hipL.clone().add(hipR).multiplyScalar(.5);
  for(const[s,n]of[[1,'Left'],[-1,'Right']]){const sh=b[n+'Arm'].getWorldPosition(new V3());const tgt=new V3(s*.17,seat.y+.36,seat.z+.4);const pole=sh.clone().add(new V3(s*.5,-.6,-.1));ik2(b[n+'Arm'],b[n+'ForeArm'],b[n+'Hand'],tgt,pole);
    b[n+'Hand'].quaternion.copy(e(-.3,s*.4,-s*.5));b[n+'Hand'].updateMatrixWorld(true);}
  root.updateMatrixWorld(true);
  const G=mesh.geometry,A=G.attributes,sk=mesh.skeleton,n=A.position.count;const mats=sk.bones.map((bn,i)=>new THREE.Matrix4().multiplyMatrices(bn.matrixWorld,sk.boneInverses[i]));
  const P=new Float32Array(n*3),N=new Float32Array(n*3);const v=new V3(),nn=new V3(),acc=new V3(),accn=new V3(),t=new V3(),m3=new THREE.Matrix3();
  const sw=A.skinWeight,si=A.skinIndex,wf=sw.array instanceof Uint8Array?255:1,nf=A.normal.array instanceof Int8Array?127:1;
  for(let i=0;i<n;i++){v.fromBufferAttribute(A.position,i).applyMatrix4(mesh.bindMatrix);nn.set(A.normal.getX(i)/nf,A.normal.getY(i)/nf,A.normal.getZ(i)/nf);acc.set(0,0,0);accn.set(0,0,0);
    for(const c of['x','y','z','w']){const w=(c==='x'?sw.getX(i):c==='y'?sw.getY(i):c==='z'?sw.getZ(i):sw.getW(i))/wf;if(w<=0)continue;const bi=c==='x'?si.getX(i):c==='y'?si.getY(i):c==='z'?si.getZ(i):si.getW(i);
      t.copy(v).applyMatrix4(mats[bi]);acc.addScaledVector(t,w);m3.setFromMatrix4(mats[bi]);t.copy(nn).applyMatrix3(m3);accn.addScaledVector(t,w);}
    acc.applyMatrix4(mesh.bindMatrixInverse);acc.sub(seat).add(new V3(0,.035,-.03));accn.normalize();P[i*3]=acc.x;P[i*3+1]=acc.y;P[i*3+2]=acc.z;N[i*3]=accn.x;N[i*3+1]=accn.y;N[i*3+2]=accn.z;}
  const FIX={1:0xffffff,2:0x1a120c,3:0x1e1610,7:0x2e3a52,9:0xe8e8e4,10:0xf2f2f0};const fc=new THREE.Color();
  const split=(keep,fixed)=>{const ix=G.index.array,sl=A.slot,C=A.color,cf=C.array instanceof Uint8Array?255:1;const map=new Int32Array(n).fill(-1);const pos=[],nor=[],col=[],idx=[];
    for(let k=0;k<ix.length;k+=3){const s0=sl.getX(ix[k]);if(!keep(s0))continue;for(let q=0;q<3;q++){const vi=ix[k+q];if(map[vi]<0){map[vi]=pos.length/3;pos.push(P[vi*3],P[vi*3+1],P[vi*3+2]);nor.push(N[vi*3],N[vi*3+1],N[vi*3+2]);
      let r=C.getX(vi)/cf,g=C.getY(vi)/cf,bb=C.getZ(vi)/cf;if(fixed){fc.setHex(FIX[sl.getX(vi)]??0x808080);r*=fc.r;g*=fc.g;bb*=fc.b;}col.push(r,g,bb);}idx.push(map[vi]);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(nor),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(col),3));g.setIndex(idx);g.computeBoundingSphere();return g;};
  return{body:split(s=>s===4),head:split(s=>s===0),fixed:split(s=>s!==0&&s!==4,true)};}
