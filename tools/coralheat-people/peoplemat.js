function peopleMat(){const m=PBASE.clone();m.envMapIntensity=.7;m.extensions={derivatives:true};const pc=[],pr=[];for(let i=0;i<16;i++){pc.push(new THREE.Color(1,1,1));pr.push(new THREE.Vector2(.8,0));}
  const U={uPC:{value:pc},uPR:{value:pr}};m.userData.U=U;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float slot;uniform vec3 uPC[16];uniform vec2 uPR[16];varying vec3 vPC;varying vec2 vPR;varying vec3 vRest;varying float vSlot;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\n{int pSlot=int(slot+.5);vPC=uPC[pSlot];vPR=uPR[pSlot];vRest=position;vSlot=slot;}');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vPC;varying vec2 vPR;varying vec3 vRest;varying float vSlot;
float chh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float chn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(chh(i),chh(i+vec3(1,0,0)),f.x),mix(chh(i+vec3(0,1,0)),chh(i+vec3(1,1,0)),f.x),f.y),mix(mix(chh(i+vec3(0,0,1)),chh(i+vec3(1,0,1)),f.x),mix(chh(i+vec3(0,1,1)),chh(i+vec3(1,1,1)),f.x),f.y),f.z);}
/* one noise layer that fades out before it gets smaller than a pixel (no shimmer) */
float chL(vec3 q){float f=clamp(1.3-length(fwidth(q))*1.6,0.,1.);return (chn(q)-.5)*f;}
/* surface detail by part: skin, hair strands, cloth, denim, leather */
float chDetail(vec3 p,float sl,out float alb){alb=0.;
  if(sl<.5){float a=chL(p*320.),b=chL(p*90.);alb=b*.06;return a*.5+b*.5;}
  if(sl>2.5&&sl<3.5){float st=chL(vec3(p.x*420.,p.y*45.,p.z*420.))+chL(vec3(p.x*1100.,p.y*120.,p.z*1100.))*.6;alb=st*.38;return st;}
  if(sl>6.5&&sl<7.5){float w=chL(p*28.),t=chL(vec3((p.x+p.y)*420.,(p.y-p.z)*420.,p.z*30.));alb=w*.1+t*.06;return w*.8+t*.25;}
  if(sl>8.5&&sl<10.5){float n=chL(p*260.);alb=n*.05;return n*.5;}
  if(sl>3.5){float w=chL(p*22.)+chL(p*55.)*.5,f=chL(p*380.);alb=w*.035+f*.03;return w+f*.12;}
  return 0.;}
vec3 chPerturb(vec3 sp,vec3 sn,vec2 dh){vec3 sx=dFdx(sp),sy=dFdy(sp);vec3 r1=cross(sy,sn),r2=cross(sn,sx);float det=dot(sx,r1);vec3 g=sign(det)*(dh.x*r1+dh.y*r2);return normalize(abs(det)*sn-g);}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
diffuseColor.rgb*=vPC;float chAlb;float chHt=chDetail(vRest,vSlot,chAlb);diffuseColor.rgb*=1.+chAlb;`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float amp=vSlot<.5?.00022:(vSlot>2.5&&vSlot<3.5)?.0009:(vSlot>6.5&&vSlot<7.5)?.0012:.0016;normal=chPerturb(-vViewPosition,normal,vec2(dFdx(chHt),dFdy(chHt))*amp);}`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=vPR.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vPR.y;');};
  m.customProgramCacheKey=()=>'chpeople4';return m;}
