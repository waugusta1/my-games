/* Coral Heat people: hand-made animations for our own skeleton (all rest rotations are identity,
   character faces +Z, +X is the character's left). Legs use two-bone IK so feet plant on the ground,
   and the spine is kept upright. */
window.HumanAnims=(function(){
const PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const sstep=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
function rigInfo(root){const B={};root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert();
  root.traverse(o=>{if(o.isBone){const p=new THREE.Vector3().setFromMatrixPosition(o.matrixWorld).applyMatrix4(inv);B[o.name]=p;}});
  const L=n=>B['Left'+n],R=n=>B['Right'+n];
  const hip=B.Hips.y;const up=L('UpLeg'),kn=L('Leg'),an=L('Foot');
  const L1=Math.hypot(kn.y-up.y,kn.z-up.z),L2=Math.hypot(an.y-kn.y,an.z-kn.z);
  const a1=Math.atan2(kn.z-up.z,up.y-kn.y),a2=Math.atan2(an.z-kn.z,kn.y-an.y);
  const arm=L('Arm'),fa=L('ForeArm');const aang=Math.atan2(arm.y-fa.y,fa.x-arm.x);
  return{B,hip,hipJ:up.y,hipJz:up.z,ankle:an.y,L1,L2,a1,a2,aang,hx:up.x};}
/* periodic cubic interpolation through keys [[u,v],...] (u in 0..1) */
function cyc(keys){const k=keys.slice().sort((a,b)=>a[0]-b[0]);const n=k.length;return u=>{u=((u%1)+1)%1;let i=0;while(i<n-1&&k[i+1][0]<=u)i++;
  const p1=k[i],p2=k[(i+1)%n],p0=k[(i-1+n)%n],p3=k[(i+2)%n];const u1=p1[0],u2=p2[0]+(i+1>=n?1:0);const t=(u-u1)/((u2-u1)||1);
  const m1=(p2[1]-p0[1])*.5,m2=(p3[1]-p1[1])*.5;const t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*p1[1]+(t3-2*t2+t)*m1+(-2*t3+3*t2)*p2[1]+(t3-t2)*m2;};}
function lin(keys){return t=>{if(t<=keys[0][0])return keys[0][1];for(let i=0;i<keys.length-1;i++){const a=keys[i],b=keys[i+1];if(t<=b[0]){return lerp(a[1],b[1],sstep((t-a[0])/(b[0]-a[0])));}}return keys[keys.length-1][1];};}
const _e=new THREE.Euler(),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_ax=new THREE.Vector3();
function eul(x,y,z,o='YXZ'){_e.set(x,y,z,o);return new THREE.Quaternion().setFromEuler(_e);}
/* sagittal two-bone leg IK: ankle target (dy below the hip joint, dz forward), foot pitch (+ = toes down), pelvis pitch */
function legIK(rig,dy,dz,footPitch,pelvisPitch,splay=0){const{L1,L2,a1,a2}=rig;let d=Math.hypot(dy,dz);const dmax=L1+L2-1e-4;if(d>dmax){dz*=dmax/d;dy*=dmax/d;d=dmax;}
  const alpha=Math.atan2(dz,dy);/* forward angle of the hip->ankle line */
  const beta=Math.acos(clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1));const bend=PI-Math.acos(clamp((L1*L1+L2*L2-d*d)/(2*L1*L2),-1,1));
  const th1=alpha+beta,th2=th1-bend;/* absolute forward angles of thigh and shin */
  const thighX=-(th1-a1)-pelvisPitch;const legX=a2+th1-a1-th2;const footX=footPitch-(-(th1-a1)+legX);
  return{up:eul(thighX,0,splay),leg:eul(legX,0,0),foot:eul(footX,0,0)};}
function armQ(s,rig,down,swing,out=0,twist=0){/* arm hanging: rotate from the A pose down to the side, then swing (+ = forward) */
  const qz=eul(0,0,-s*(rig.aang-down)+(-s*out));const qx=eul(-swing,twist*s,0);return qx.multiply(qz);}
function elbowQ(s,rig,bend){/* hinge so the forearm folds forward */const d=new THREE.Vector3(s*cos(rig.aang),-sin(rig.aang),0);_ax.crossVectors(d,new THREE.Vector3(0,0,1)).normalize();return new THREE.Quaternion().setFromAxisAngle(_ax,bend);}

/* ------------------------------------------------------------ poses */
function standLegs(rig,P,o){/* both feet planted, slight knee give */const h=rig.hipJ-rig.ankle;const drop=o.drop||0;
  for(const[s,nm]of[[1,'Left'],[-1,'Right']]){const fz=(o.fz&&o.fz[nm])||0;const k=legIK(rig,h-drop-(o.lift&&o.lift[nm]||0),fz-(o.hz||0),o.fp&&o.fp[nm]||0,o.pitch||0,s*(o.splay||0.03));P[nm+'UpLeg']=k.up;P[nm+'Leg']=k.leg;P[nm+'Foot']=k.foot;}}
function gaitLegs(rig,P,u,G){/* u = cycle phase (0..1), G = gait parameters */
  const h=rig.hipJ-rig.ankle;
  for(const[s,nm,off]of[[1,'Left',0],[-1,'Right',.5]]){const p=((u+off)%1+1)%1;let z,lift,fp,toe=0;
    if(p<G.stance){/* foot on the ground, sliding back under the body */const t=p/G.stance;z=lerp(G.zf,G.zb,t);
      fp=t<.12?lerp(G.strike,0,sstep(t/.12)):t<G.heelOff?0:lerp(0,G.push,sstep((t-G.heelOff)/(1-G.heelOff)));
      lift=fp>0?Math.sin(fp)*.13:Math.max(0,-Math.sin(fp))*.045;toe=fp>0?-fp*.9:0;}
    else{const t=(p-G.stance)/(1-G.stance);z=lerp(G.zb,G.zf,sstep(t*1.05));lift=Math.sin(Math.min(1,t*1.15)*PI)*G.lift+(1-t)*G.liftBack*Math.sin(t*PI*.9);
      fp=t<.35?lerp(G.push,G.swingFp,t/.35):lerp(G.swingFp,G.strike,sstep((t-.35)/.65));toe=t<.25?-G.push*.5*(1-t/.25):0;}
    const k=legIK(rig,h-G.hipDrop(u)-lift,z,fp,G.pitch,s*.025);P[nm+'UpLeg']=k.up;P[nm+'Leg']=k.leg;P[nm+'Foot']=k.foot;P[nm+'ToeBase']=eul(toe,0,0);}}
function build(rig){const clips=[];const H0=rig.B.Hips;
  function clip(name,dur,fn,fps=30,loop=true){const n=Math.max(2,Math.round(dur*fps))+1;const times=[];const tracks={};let hp=[];
    for(let i=0;i<n;i++){const t=i/(n-1)*dur;times.push(t);const P={};const hpos=[H0.x,H0.y,H0.z];fn(t,P,hpos);for(const b in P){(tracks[b]=tracks[b]||[]).push(P[b]);}hp.push(...hpos);}
    const T=[];for(const b in tracks){const a=[];for(const q of tracks[b])a.push(q.x,q.y,q.z,q.w);T.push(new THREE.QuaternionKeyframeTrack(b+'.quaternion',times,a));}
    T.push(new THREE.VectorKeyframeTrack('Hips.position',times,hp));const c=new THREE.AnimationClip(name,dur,T);clips.push(c);return c;}
  const ID=new THREE.Quaternion();
  /* ---------- idle: relaxed and upright, breathing, weight shifting */
  const idle=(armed)=>(t,P,hp)=>{const b=sin(t*TAU/4),w=sin(t*TAU/8);
    hp[0]+=w*.012;hp[1]-=.012+.003*b;
    P.Hips=eul(.02,w*.03,w*.025);standLegs(rig,P,{drop:.012+.003*b,splay:.045,fz:{Left:.03,Right:-.02},pitch:.02});
    /* undo the pelvis roll so the chest stays level */
    P.Spine=eul(-.01,-w*.015,-w*.02);P.Spine1=eul(-.015+.006*b,0,-w*.004);P.Spine2=eul(-.02+.01*b,0,0);
    P.Neck=eul(.03,sin(t*TAU/8+1)*.05,0);P.Head=eul(-.01+.01*sin(t*TAU/8+2),sin(t*TAU/8+1)*.07,w*.02);
    P.LeftShoulder=eul(0,0,-.03-.008*b);P.RightShoulder=eul(0,0,.03+.008*b);
    P.LeftArm=armQ(1,rig,.13+.01*b,.04);P.RightArm=armQ(-1,rig,.13+.01*b,.03);
    P.LeftForeArm=elbowQ(1,rig,.22);P.RightForeArm=elbowQ(-1,rig,.24);P.LeftHand=eul(0,.25,0);P.RightHand=eul(0,-.25,0);
    if(armed){P.Spine2=eul(-.02,.05,0);}};
  clip('unarmed_idle',8,idle(false));clip('idle',8,idle(true));
  /* ---------- walk (1.45 m/s at speed 1) */
  const W={T:.94,stance:.6,zf:.3,zb:-.5,strike:-.28,push:.62,heelOff:.5,swingFp:.15,lift:.09,liftBack:.04,pitch:.03,hipDrop:u=>.016+.013*cos(u*TAU*2)};
  const walk=(armed)=>(t,P,hp)=>{const u=t/W.T;const c=sin(u*TAU);
    hp[1]+=-W.hipDrop(u)+.0;hp[0]+=sin(u*TAU)*.018;
    P.Hips=eul(W.pitch,c*.09,-cos(u*TAU*2)*.0+sin(u*TAU)*.035);
    gaitLegs(rig,P,u,W);
    P.Spine=eul(-.01,-c*.04,-sin(u*TAU)*.02);P.Spine1=eul(-.02,-c*.035,0);P.Spine2=eul(-.025,-c*.03,0);
    P.Neck=eul(.02,c*.03,0);P.Head=eul(-.02+.012*cos(u*TAU*2),c*.04,-sin(u*TAU)*.012);
    const sw=armed?.08:.32;P.LeftArm=armQ(1,rig,.13,-c*sw+.03);P.RightArm=armQ(-1,rig,.13,c*sw+.03);
    P.LeftForeArm=elbowQ(1,rig,.28+Math.max(0,-c)*.3);P.RightForeArm=elbowQ(-1,rig,.28+Math.max(0,c)*.3);
    P.LeftShoulder=eul(0,0,-.03);P.RightShoulder=eul(0,0,.03);P.LeftHand=eul(0,.25,0);P.RightHand=eul(0,-.25,0);};
  clip('unarmed_walk',W.T,walk(false));clip('walk',W.T,walk(true));
  /* ---------- run (4.6 m/s at speed 1): upright chest, lean from the ankles, arms pumping */
  const Rg={T:.7,stance:.31,zf:.36,zb:-.56,strike:-.12,push:.75,heelOff:.35,swingFp:.35,lift:.2,liftBack:.32,pitch:.1,hipDrop:u=>.05+.03*cos(u*TAU*2)};
  const run=(armed)=>(t,P,hp)=>{const u=t/Rg.T;const c=sin(u*TAU);
    hp[1]+=-Rg.hipDrop(u)+.01;hp[0]+=sin(u*TAU)*.012;hp[2]+=.02;
    P.Hips=eul(Rg.pitch,c*.14,sin(u*TAU)*.03);gaitLegs(rig,P,u,Rg);
    /* hips lean forward ~6 deg; the spine straightens it back so the chest is up, the head looks ahead */
    P.Spine=eul(-.02,-c*.08,0);P.Spine1=eul(-.03,-c*.07,0);P.Spine2=eul(-.03,-c*.06,0);P.Neck=eul(-.02,c*.06,0);P.Head=eul(-.03+.02*cos(u*TAU*2),c*.07,0);
    const sw=armed?.12:.62;P.LeftArm=armQ(1,rig,.2,-c*sw+.1,0,.0);P.RightArm=armQ(-1,rig,.2,c*sw+.1,0,.0);
    P.LeftForeArm=elbowQ(1,rig,1.45+c*.25);P.RightForeArm=elbowQ(-1,rig,1.45-c*.25);P.LeftHand=eul(.2,.15,0);P.RightHand=eul(.2,-.15,0);
    P.LeftShoulder=eul(0,0,-.05);P.RightShoulder=eul(0,0,.05);};
  clip('unarmed_run',Rg.T,run(false));clip('run',Rg.T,run(true));
  /* ---------- crouch */
  clip('crouch_idle',4,(t,P,hp)=>{const b=sin(t*TAU/4);hp[1]-=.36;hp[2]-=.05;P.Hips=eul(.35,0,0);standLegs(rig,P,{drop:.36,pitch:.35,splay:.12,fz:{Left:.12,Right:-.1},hz:-.05,fp:{Left:0,Right:.35},lift:{Right:.03}});
    P.Spine=eul(.05,0,0);P.Spine1=eul(-.05+.01*b,0,0);P.Spine2=eul(-.08,0,0);P.Neck=eul(-.1,0,0);P.Head=eul(-.12,0,0);
    P.LeftArm=armQ(1,rig,.3,.5);P.RightArm=armQ(-1,rig,.3,.4);P.LeftForeArm=elbowQ(1,rig,1.0);P.RightForeArm=elbowQ(-1,rig,1.1);});
  /* ---------- aim: steady shooter's stance, left foot forward, chest square */
  const aim=(t,P,hp)=>{const b=sin(t*TAU/3);hp[1]-=.035;P.Hips=eul(.05,.28,0);standLegs(rig,P,{drop:.035,pitch:.05,splay:.06,fz:{Left:.16,Right:-.14}});
    P.Spine=eul(-.02,-.08,0);P.Spine1=eul(-.02+.005*b,-.08,0);P.Spine2=eul(-.01,-.08,0);P.Neck=eul(.02,-.05,0);P.Head=eul(.02,-.04,0);
    P.LeftArm=armQ(1,rig,.35,.6);P.RightArm=armQ(-1,rig,.35,.6);P.LeftForeArm=elbowQ(1,rig,1.2);P.RightForeArm=elbowQ(-1,rig,1.2);};
  clip('aim_idle',3,aim);clip('fire',.3,aim);
  clip('reload',1.2,(t,P,hp)=>{aim(t,P,hp);P.Head=eul(.25,-.1,0);P.Neck=eul(.15,0,0);},30,false);
  /* ---------- jump, fall, land */
  clip('unarmed_jump',.75,(t,P,hp)=>{const k=clamp(t/.2,0,1),tk=sstep((t-.08)/.3);hp[1]-=.02;
    P.Hips=eul(.08*(1-tk),0,0);
    for(const[s,nm]of[[1,'Left'],[-1,'Right']]){const lead=s>0;const th=lerp(.05,lead?-.95:-.25,tk),kn=lerp(.1,lead?1.45:1.25,tk),ft=lerp(.4,.25,tk);P[nm+'UpLeg']=eul(th,0,s*.06);P[nm+'Leg']=eul(kn,0,0);P[nm+'Foot']=eul(ft,0,0);}
    P.Spine=eul(-.04,0,0);P.Spine1=eul(-.03,0,0);P.Spine2=eul(-.03,0,0);P.Neck=eul(-.02,0,0);P.Head=eul(-.04,0,0);
    P.LeftArm=armQ(1,rig,lerp(.25,.75,k),lerp(-.3,.6,k),.25*k);P.RightArm=armQ(-1,rig,lerp(.25,.75,k),lerp(-.3,.45,k),.25*k);P.LeftForeArm=elbowQ(1,rig,.5);P.RightForeArm=elbowQ(-1,rig,.6);},30,false);
  clip('fall',1.2,(t,P,hp)=>{const b=sin(t*TAU/1.2);hp[1]-=.03;P.Hips=eul(.05,0,0);
    for(const[s,nm,o]of[[1,'Left',0],[-1,'Right',1.6]]){P[nm+'UpLeg']=eul(-.45+.15*sin(t*TAU/1.2+o),0,s*.08);P[nm+'Leg']=eul(.75+.2*sin(t*TAU/1.2+o+1),0,0);P[nm+'Foot']=eul(.25,0,0);}
    P.Spine=eul(-.04,0,0);P.Spine1=eul(-.02,0,0);P.Spine2=eul(-.02,0,0);P.Head=eul(.08,0,0);
    P.LeftArm=armQ(1,rig,.9+.1*b,.3,.2);P.RightArm=armQ(-1,rig,.9-.1*b,.3,.2);P.LeftForeArm=elbowQ(1,rig,.6);P.RightForeArm=elbowQ(-1,rig,.6);});
  clip('land',.45,(t,P,hp)=>{const k=t<.1?sstep(t/.1):1-sstep((t-.1)/.35);const d=.16*k;hp[1]-=d+.012;P.Hips=eul(.12*k+.02,0,0);
    standLegs(rig,P,{drop:d+.012,pitch:.12*k+.02,splay:.06,fz:{Left:.05,Right:-.03}});P.Spine=eul(.04*k,0,0);P.Spine1=eul(-.02,0,0);P.Spine2=eul(-.03,0,0);P.Head=eul(-.05*k,0,0);
    P.LeftArm=armQ(1,rig,.13+.3*k,.2*k);P.RightArm=armQ(-1,rig,.13+.3*k,.2*k);P.LeftForeArm=elbowQ(1,rig,.25+.4*k);P.RightForeArm=elbowQ(-1,rig,.25+.4*k);},30,false);
  /* ---------- death: knees give, falls back, lands flat on the back */
  clip('death',1.3,(t,P,hp)=>{const k1=sstep(t/.35),k2=sstep((t-.2)/.75),k3=sstep((t-.85)/.3);
    const fall=k2;hp[1]=lerp(H0.y,.13,fall)-.12*k1*(1-fall);hp[2]=H0.z-lerp(0,.62,fall);hp[0]=H0.x+.05*fall;
    P.Hips=eul(lerp(0,-1.5,fall)-.04*k3,lerp(0,.15,fall),lerp(0,.05,fall));
    const kb=lerp(.5*k1,.25,fall);P.LeftUpLeg=eul(lerp(-.35*k1,-.15,fall),0,.12*fall);P.RightUpLeg=eul(lerp(-.2*k1,-.35,fall)+.0,0,-.08*fall);
    P.LeftLeg=eul(lerp(.8*k1,.25,fall),0,0);P.RightLeg=eul(lerp(.6*k1,.55,fall),0,0);P.LeftFoot=eul(.35*fall,0,0);P.RightFoot=eul(.45*fall,0,0);
    P.Spine=eul(lerp(.15*k1,-.05,fall),0,0);P.Spine1=eul(lerp(.1*k1,-.02,fall),0,0);P.Spine2=eul(.05*k1*(1-fall),0,0);P.Neck=eul(lerp(.2*k1,-.15,fall),0,0);P.Head=eul(lerp(.1,-.05,fall),lerp(0,.6,k3),0);
    const ao=lerp(.2,1.05,k2);P.LeftArm=armQ(1,rig,ao,lerp(.4*k1,-.15,fall),0);P.RightArm=armQ(-1,rig,ao*.9,lerp(.5*k1,-.1,fall),0);P.LeftForeArm=elbowQ(1,rig,lerp(.6,.35,fall));P.RightForeArm=elbowQ(-1,rig,lerp(.7,.9,fall));},30,false);
  return clips;}
return{rigInfo,build};})();
