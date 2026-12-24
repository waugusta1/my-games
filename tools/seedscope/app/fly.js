/* ---------- flying through the world in 3D ---------- */
const F3=(()=>{
const cv=$('#g3'),box=$('#f3');let g=null,VX=null,prog={},buf={},tx={},on=0,ready=0,dead=0;
const Tm=new Map(),cam={x:0,y:90,z:0,yaw:0,pit:-.4,vx:0,vy:0,vz:0,ground:0};
/* always the same object: the settings screen keeps a reference to it while the game reads it every frame */const F3D={time:0,dist:1,sens:1,ghost:0,mode:0,spd:1,br:1};const opt=()=>{const f=S.opt.f3||(S.opt.f3={});for(const k in F3D)if(f[k]===undefined)f[k]=F3D[k];return f};
const DIST=[128,208,304],DN=['Near','Normal','Far'],SPD=[7,18,55],SPN=['Slow','Normal','Fast'],TIMES=['Morning','Noon','Sunset','Night'];
/* ---- pictures for the sides, drawn pixel by pixel like the rest ---- */
const paint=()=>{const src=atlas(),O=new Uint8Array(512*512*4),av=new Uint8Array(32*32*4);const cp=(t,f)=>{const ox=(t%32)*16,oy=(t>>5)*16,s=[0,0,0],n=[0,0];const cnt={};for(let y=0;y<16;y++)for(let x=0;x<16;x++){const c=f(x,y),o=((oy+y)*512+ox+x)*4;O[o]=Math.max(0,Math.min(255,c[0]));O[o+1]=Math.max(0,Math.min(255,c[1]));O[o+2]=Math.max(0,Math.min(255,c[2]));O[o+3]=c[3];if(c[3]){s[0]+=O[o];s[1]+=O[o+1];s[2]+=O[o+2];n[0]++;cnt[c[3]]=(cnt[c[3]]||0)+1}}const k=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];av.set([s[0]/(n[0]||1),s[1]/(n[0]||1),s[2]/(n[0]||1),k?+k[0]:0],t*4)};
 M.forEach((m,i)=>{if(!m)return;const ox=(i%16)*16,oy=(i>>4)*16;cp(i,(x,y)=>{const o=((oy+y)*256+ox+x)*4;return[src[o],src[o+1],src[o+2],src[o+3]]})});
 const DI=h2('866043'),NR=h2('6e3533'),Z=[0,0,0,0];
 VX.ext.forEach(([k,i],e)=>{const m=M[i]||M[1],A=h2(m[2]),B=h2(m[3]),nm=m[0];let sd=e*9973+77;const N=[];for(let q=0;q<256;q++){sd=(sd*1103515245+12345)&0x7fffffff;N.push(sd/0x7fffffff)}
  const mx=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],sh=(c,q,a=255)=>[c[0]*q,c[1]*q,c[2]*q,a],GR=h2('7fb238'),LF=h2('4f9a34'),WD=h2('8f6a3c');
  const blades=(x,y,n,h0,h1,c,a)=>{for(let b=0;b<n;b++){const X0=1.2+b*(13.6/(n-1)),h=h0+N[b+9]*(h1-h0),l=(N[b+40]-.5)*5,q=(15.5-y)/16;if(15.5-y<h&&Math.abs(x-(X0+l*q*q*1.6))<.62)return sh(c,.62+.5*q+N[b]*.12,a)}return Z};
  cp(512+e,(x,y)=>{const r=N[y*16+x],r2=N[((y>>1)*8+(x>>1))&255],dx=x-7.5,dy=y-7.5,D=Math.hypot(dx,dy),Q=Math.max(Math.abs(dx),Math.abs(dy)),up=15-y;
   const topside=(c,a,base)=>{const h=2+Math.floor(N[x+3]*2.6);if(y<h)return sh(c,(.84+r*.28)*(y===h-1?.86:1),a);return sh(base,(y===h?.72:.86)+r2*.2+r*.08)};
   switch(k){
   case'bark':{const st=N[(x*7+(y>>3))&255],b=nm==='birch_log';if(b)return N[((y>>1)*5+(x>>2)*3)&255]>.78?[58,54,48,255]:sh([222,220,210],.9+r*.12);return sh(A,(x%4===Math.floor(N[y>>2]*4)?.7:.9)+st*.22+r*.06)}
   case'side':switch(m[1]){
    case'chest':return y===6?sh(B,.8):Q>7?sh(B,1):sh(mx(A,B,y%5===4?.35:r*.12),.95+r*.08);
    case'barrel':return(y===3||y===12)?sh([92,92,92],.8+r*.2):sh(mx(A,B,x%4===3?.8:r*.25),.95);
    case'shelf':return y%8===7||y%8===0?sh(h2('b18f57'),.9+r*.1):sh([[160,52,40],[52,94,140],[70,120,60],[190,160,70],[120,60,120]][Math.floor(N[(x+(y>>3)*16)&255]*5)],.8+(y%8)*.035);
    case'hay':return y>5&&y<10?sh([150,44,30],.85+r*.2):sh(A,(x%3===1?.76:.94)+r*.16);
    case'spike':return nm==='cactus'?((x%4===1&&y%4===1)?[226,232,190,255]:sh(A,x%4===3?.72:.92+r*.14)):sh(A,(y%8===7?.66:.92)+r*.12);
    case'work':return y<3?sh(A,.95+r*.1):y===3?sh(B,.6):(x===1||x===14||y===15)?sh(B,.75):nm==='crafting_table'?((x>3&&x<7&&y>5&&y<12)||(x>9&&x<12&&y>5&&y<13)?sh([120,120,122],.8+r*.4):sh(h2('b18f57'),.8+r2*.2)):sh(mx(A,B,r2*.6),.86+r*.12);
    case'cake':return y<9?Z:y<11?sh([240,232,222],1):sh([176,112,62],.85+r*.2);
    default:return Q>7?sh(A,.7):sh(mx(A,B,r2*.4),.92+r*.1)}
   case'cut':switch(m[1]){
    case'l':{const h=N[((y>>1)*8+(x>>1)+31)&255]*.55+r*.45;if(h>.76)return Z;return sh(mx(A,B,r2*.8),(r>.7?1.07:r<.25?.84:.96)+r*.05)}
    case'glass':if(nm!=='glass')return Q>7?sh(B[0]>240?A:B,1):sh(A,1);return Q>7?[214,236,242,255]:(x+y===7||x+y===8&&x<5||x+y===22&&x>9)?[240,250,252,255]:Z;
    case'grate':return nm==='iron_bars'?((x%4===1||y===1||y===14)?sh([150,154,158],.75+r*.35):Z):(x%4<1||y%4<1||x%4===3&&y%4===3)?sh(A,.85+r*.2):Z;
    case'web':return(Math.abs(dx+dy)<1||Math.abs(dx-dy)<1||Math.abs(D-5)<.6||Math.abs(D-2.4)<.5||Math.abs(dx)<.6||Math.abs(dy)<.6)?[232,236,238,255]:Z;
    case'rail':return x===3||x===12?sh(B,1):(y%4<2&&x>1&&x<14)?sh(nm==='powered_rail'&&x>6&&x<9?[200,60,40]:WD,.85+r*.2):Z;
    case'lily':return D<7&&!(dx>0&&Math.abs(dy)<dx*.4)?sh(A,.82+r*.25+(Math.abs(dy)<.6?.12:0)):Z;
    case'crop':if(nm==='wheat')return(x%4<2)?(up<14-N[x]*4?sh(up>6?A:h2('7e8f34'),.72+r*.4):Z):(up>4&&up<11&&r>.5?sh(A,.7):Z);if(nm==='berry'){if(D<6.8&&r2>.22)return r>.86?[196,30,36,255]:sh([58,112,46],.7+r*.5);return Z}if(nm==='nether_wart')return up<9&&(x%5<3)&&r2>.25?sh([150,24,30],.7+r*.5):Z;return blades(x,y,6,6,11,[66,150,52],255);
    case'flower':{if(nm==='fl_red'||nm==='fl_yellow'||nm==='fl_blue'||nm==='fl_white'||nm==='fl_pink'||nm==='sunflower'){const cy=nm==='fl_white'?6:5,d=Math.hypot(x-7.5,y-cy);if(d<1)return nm==='fl_yellow'?[214,150,20,255]:nm==='fl_red'?[40,26,22,255]:[246,214,70,255];if(d<2.9&&!(d>2.3&&(x+y)%2))return sh(B,.84+r*.2);if(Math.abs(x-7.5)<.8&&y>cy)return sh(LF,.7+r*.25);if((Math.abs(x-10+(y-11)*.7)<.8||Math.abs(x-5-(y-12)*.7)<.8)&&y>9&&y<15)return sh(LF,.8+r*.2);return Z}return D<5?sh(B,.8+r*.3):Z}
    case'tuft':if(nm==='tall_grass'){return blades(x,y,8,6,14,GR,200)}if(nm==='dead_bush'){return(Math.abs(dx)<.8&&y>8||Math.abs(Math.abs(dx)-(12-y)*.8)<.8&&y>3&&y<13||Math.abs(Math.abs(dx)-(8-y)*.5)<.6&&y<9)?sh(h2('8a6a3a'),.75+r*.35):Z}if(nm==='leaf_litter')return N[((y>>2)*4+(x>>2)+40)&255]>.5&&(x%4)&&(y%4)?sh(B,.8+r*.35):Z;return blades(x,y,6,8,14,LF,255);
    case'spike':if(nm==='sugar_cane')return[2,3,7,8,12,13].includes(x)?sh([138,190,96],(y%5===0?.68:.9)+r*.14):Z;return Math.abs(dx)<3?sh(A,.8+r*.3):Z;
    case'fire':return Z;default:return sh(A,1)}
   case'dlo':case'dup':{const w=k==='dup'&&!/spruce|dark_oak|warped|pale/.test(nm)&&y>2&&y<9&&x>2&&x<13&&x!==7&&x!==8&&y!==5;if(w)return Z;const e=x===0||x===15||(k==='dlo'?y===15:y===0),f=(x===2||x===13)&&y>2&&y<14||(y===3||y===13)&&x>2&&x<13;if(k==='dlo'&&(x===12||x===13)&&(y===1||y===2))return[60,56,50,255];return sh(mx(A,B,e?.7:f?.45:0),.92+r*.1)}
   case'beds':return y<11?sh(y<9?B:mx(A,B,.2),.9+r*.12):sh(h2('9a7646'),.85+r*.15);
   case'gside':return topside(GR,200,DI);case'podside':return topside(h2('6b4a22'),255,DI);case'mycside':return topside(h2('7d6b70'),255,DI);case'snside':return topside([240,248,250],255,DI);case'cnside':return topside(h2('96222a'),255,NR);case'wnside':return topside(h2('1f8074'),255,NR);
   case'ladder':return x===2||x===3||x===12||x===13?sh(WD,.85+r*.2):(y%4===1&&x>1&&x<14)?sh(WD,1.12):(y%4===2&&x>1&&x<14)?sh(WD,.62):Z;
   case'vine':return r2*.6+r*.4>.44?sh(GR,.62+r*.5,200):Z;case'lichen':return r2*.6+r*.4>.62?sh([128,160,144],.8+r*.35):Z;case'sculkv':return r2*.6+r*.4>.6?sh([10,52,62],.8+r*.9):Z;
   case'torch':case'soultorch':case'rtorch':case'ctorch':{const c={torch:[[255,214,96],[255,244,190]],soultorch:[[72,220,226],[200,255,255]],rtorch:[[222,40,24],[255,120,90]],ctorch:[[120,220,110],[220,255,190]]}[k];if(y<8&&y>4)return sh(c[y<7&&(x===7||x===8)?1:0],1);return sh(WD,.8+(x&1)*.2)}
   case'lantern':case'slantern':{const c=k==='lantern'?[255,196,92]:[92,222,226];if(x>5&&x<10&&y>9&&y<14||x>5&&x<10&&y>5&&y<10&&x+y>13)return sh(c,(x===7||x===8)?1.15:.92);return sh([66,72,86],.8+r*.3)}
   case'logfire':return r>.9&&y>9?[255,140,40,255]:sh(h2('5c4326'),(x%4===1?.7:.95)+r*.2);
   case'fern':case'bigfern':{const h=k==='fern'?13:16;if(up>h)return Z;const w=(h-up)*.46*(up>1?1:.4);if(Math.abs(dx)<.7)return sh(GR,.7,200);return Math.abs(dx)<w+.5&&(up+Math.round(Math.abs(dx)))%3!==0?sh(GR,.62+r*.4,200):Z}
   case'sapling':if(Math.abs(dx)<.8&&y>8)return sh(WD,.8+r*.2);return Math.hypot(dx,(y-6)*.95)<5.2&&r2*.5+r*.5>.25?sh(LF,.7+r*.5):Z;
   case'stem2':return Math.abs(dx)<.9?sh(LF,.7+r*.25):(Math.abs(Math.abs(dx)-(y%8)*.5)<1&&y%8<6&&y%8>1)?sh(LF,.9+r*.2):Z;
   case'sunf':{const d=Math.hypot(dx,y-6);return d<2.6?[92,58,24,255]:d<5.8?sh([250,206,40],.86+r*.2):Math.abs(dx)<.9&&y>6?sh(LF,.8):Z}
   case'mushr':case'mushb':{const c=k==='mushr'?[206,40,34]:[150,112,80];if(y>5&&y<11&&Math.abs(dx)<(y<7?2.4:3.8))return r>.88&&k==='mushr'?[244,240,232,255]:sh(c,.85+r*.2);return Math.abs(dx)<1.1&&y>=11?[222,210,190,255]:Z}
   case'front':case'frontlit':if(x>2&&x<13&&y>7&&y<14)return y===8||x===3||x===12?[58,58,60,255]:(y>11&&(x+y)%2)?[74,70,66,255]:[26,24,26,255];if(y>2&&y<5&&x>2&&x<13)return[70,70,72,255];return sh([128,128,130],Q>7?.72:.88+r*.16);
   case'chestf':{const CA=h2(M[MAP.chest][2]),CB=h2(M[MAP.chest][3]);return y===6?sh(CB,.8):Q>7?sh(CB,1):sh(mx(CA,CB,y%5===4?.35:r*.12),.95+r*.08)}
   case'wires':return(Math.abs(dx)<1.1&&r>.12||Math.abs(dy)<1.1&&r>.12||D<2.6)?sh([190,24,14],.7+r*.6):Z;
   case'flame':case'sflame':{const h=6+N[(x>>1)+20]*9*(1-Math.abs(dx)/11);if(up>h)return Z;const q=up/h,c=k==='flame'?mx([255,232,120],[226,72,16],q):mx([190,255,255],[24,150,190],q);return r<.1&&q>.4?Z:sh(c,1)}
   case'roots':return blades(x,y,7,8,15,[186,44,58],255);case'wroots':return blades(x,y,7,7,14,[22,150,130],255);
   case'weep':return(x%5===2||x%5===3&&r2>.4||x%5===1&&r2>.6)?sh([148,18,22],.7+r*.5):Z;case'twist':return(Math.abs(dx+Math.sin(y*.8)*2)<1.6)?sh([24,166,146],.7+r*.5):Z;
   case'cluster':return blades(x,y,5,6,15,[178,132,232],255);case'dripv':return Math.abs(dx)<(15-up)*.32+.6?sh([134,107,92],.75+r*.35):Z;
   case'lever':return y>12||x<5||x>10?sh([120,120,120],.8+r*.3):sh(WD,.9+r*.2);
   default:return sh(A,.9+r*.1)}})});return[O,av]};
/* ---- drawing ---- */
const SKY=`uniform vec3 uT,uH,uSun,uSc;uniform float uDim;
vec3 sky(vec3 d){float h=d.y;vec3 c=mix(uH,uT,smoothstep(-.04,.52,h));if(uDim<.5){float s=max(dot(d,uSun),0.);c+=uSc*(pow(s,7.)*.20+pow(s,48.)*.24)*smoothstep(-.12,.05,h+.1);}return c;}`;
const VS3=`attribute vec4 a,b;uniform mat4 uM;uniform vec3 uO;uniform sampler2D pa;uniform float uW,uL,uK;varying vec2 p;varying vec3 r;varying vec4 l;varying vec3 tn;varying vec2 t;
void main(){vec3 q=a.xyz/16.;q.y-=64.;float w=a.w,wv=floor(w/32768.);w-=wv*32768.;float gl=floor(w/16384.);w-=gl*16384.;float sw=floor(w/8192.);w-=sw*8192.;float f=floor(w/1024.);w-=f*1024.;
 p=f<1.5?q.xz:(f<3.5||f>5.5&&f<6.5)?vec2(q.x,-q.y):vec2(q.z,-q.y);if(sw>.5)p=f>5.5?vec2(p.x,-p.y):p.yx;
 r=q+uO;if(wv>.5)p+=vec2(uK*.03,uK*.05);
 float s=b.x/240.,k=b.y/240.;s=mix(s,s/(4.-3.*s),.35);k=mix(k*k,k,.45);float sh=f<.5?1.:f<1.5?.52:f<3.5?.82:f<5.5?.66:.94;float ao=.46+.18*b.z;l=vec4(s,k,sh*ao,gl);t=vec2(w,wv);tn=texture2D(pa,vec2((b.w+.5)/256.,uW)).rgb*2.;gl_Position=uM*vec4(r,1.);}`;
const FS3=c=>`#extension GL_OES_standard_derivatives : enable
precision highp float;varying vec2 p;varying vec3 r;varying vec4 l;varying vec3 tn;varying vec2 t;uniform sampler2D at,av;uniform vec3 uLc;uniform float uR,uAm,uK,uWet,uPl;${SKY}
void main(){float n=floor(t.x+.5);vec2 o=vec2(mod(n,32.),floor(n/32.));vec2 f=fract(p);vec4 c=texture2D(at,(o+(floor(f*16.)+.5)/16.)/32.);vec4 m=texture2D(av,(o+.5)/32.);
 vec2 fw=fwidth(p)*16.;float k=smoothstep(.55,2.2,max(fw.x,fw.y));
 ${c===1?'if(c.a<.05){if(uPl>.5||k<.8||m.a<.05)discard;c=m;c.rgb*=.8;}':''}c=mix(c,vec4(m.rgb,c.a),k*.9);
 if(c.a<.9&&c.a>.05)c.rgb*=tn;
 vec3 li=uLc*l.x+vec3(1.,.76,.47)*l.y*1.05;li=max(li,vec3(uAm));li=min(li,vec3(1.12));if(l.w>.5)li=vec3(1.25);
 vec3 x=c.rgb*li*(l.w>.5?1.:l.z);float A=1.;vec3 d=normalize(r);
 ${c===2?`if(t.y>.5){A=mix(.66,.86,smoothstep(8.,70.,length(r)));float w=sin(p.x*2.1+uK*1.3)*sin(p.y*1.7-uK);float fr=pow(1.-abs(d.y),4.);vec3 sk=sky(normalize(vec3(d.x,abs(d.y)+.08,d.z)))*max(l.x,.1);x=mix(x*.86,sk,.12+fr*.62)+w*.012*uLc;vec3 h=reflect(d,normalize(vec3(w*.05,1.,cos(p.x*1.6-uK*.8)*.05)));x+=uSc*pow(max(dot(h,uSun),0.),220.)*1.4*l.x;}else A=.56;`:''}
 float fg=smoothstep(uR*.55,uR,length(r.xz));if(uWet>.5){fg=smoothstep(2.,34.,length(r));x=mix(x*vec3(.55,.78,1.),vec3(.04,.16,.34),fg);}else x=mix(x,sky(d),fg);
 ${c===2?'A=mix(A,1.,fg);':''}gl_FragColor=vec4(x,A);}`;
const VSI=`attribute vec4 a,b;attribute vec3 c;uniform mat4 uM;uniform vec3 uO;varying vec2 p;varying vec3 r;varying vec4 l;varying vec3 tn;varying vec2 t;
void main(){r=a.xyz+uO;p=b.xy;float s=mix(c.x,c.x/(4.-3.*c.x),.35),k=mix(c.y*c.y,c.y,.45);l=vec4(s,k,b.z,c.z);t=vec2(a.w,0.);tn=vec3(1.);gl_Position=uM*vec4(r,1.);}`;
const VSS='attribute vec2 a;varying vec2 v;void main(){v=a*2.-1.;gl_Position=vec4(v,1.,1.);}';
const FSS=`precision highp float;varying vec2 v;uniform vec3 uX,uY,uZ;uniform float uK,uN,uCy,uWet,uCl;${SKY}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 d=normalize(uZ+uX*v.x+uY*v.y);vec3 c=sky(d);if(uWet>.5){gl_FragColor=vec4(.04,.16,.34,1.);return;}
 if(uDim<.5){vec3 s=uSun,e=normalize(cross(s,vec3(0.,0.,1.))),u=cross(e,s);
  if(uN>.02&&d.y>0.){vec2 g=d.xz/(d.y+.35)*90.;vec2 i=floor(g);float q=h2(i);if(q>.985){vec2 f=abs(fract(g)-.5);c+=step(max(f.x,f.y),.18)*uN*(.35+.65*h2(i+7.))*smoothstep(0.,.25,d.y);}}
  float ds=dot(d,s);if(ds>.9){vec2 q=vec2(dot(d,e),dot(d,u))/ds;float m=max(abs(q.x),abs(q.y));if(m<.062)c=mix(c,vec3(1.,.97,.82),1.-uN);}
  if(-ds>.9&&uN>.02){vec2 q=vec2(dot(d,e),dot(d,u))/-ds;float m=max(abs(q.x),abs(q.y));if(m<.05){vec2 z=floor((q+.05)*80.);c=mix(c,vec3(.86,.9,.98)*(h2(z+3.)>.78?.8:1.),uN);}}
  float cy=196.-uCy;if(uCl>.5&&d.y*cy>0.&&abs(d.y)>.03){float T=cy/d.y;if(T<1500.){vec2 w=floor((d.xz*T+uO2+vec2(uK*1.4,0.))/12.);float n=vn(w*.17)*.65+vn(w*.41)*.35;if(n>.56){float a=(1.-smoothstep(350.,1400.,T))*.78;c=mix(c,mix(uLc,uH,.25)*(d.y>0.?.93:1.),a);}}}
 }else if(uDim>1.5&&uDim<2.5){vec2 g=vec2(atan(d.x,d.z)*46.,d.y*60.);float q=h2(floor(g));c+=vec3(.07,.04,.1)*step(.9,q)*(q*8.-7.);}
 gl_FragColor=vec4(c,1.);}`.replace('uniform float uK','uniform vec2 uO2;uniform vec3 uLc;uniform float uK');
const mk=(vs,fs)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS)&&!g.isContextLost())console.error(g.getShaderInfoLog(o));g.attachShader(p,o)}g.bindAttribLocation(p,0,'a');g.bindAttribLocation(p,1,'b');g.bindAttribLocation(p,2,'c');g.linkProgram(p);const u={};if(!g.isContextLost())for(let i=0,n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i<n;i++){const q=g.getActiveUniform(p,i).name;u[q]=g.getUniformLocation(p,q)}return{p,u}};
const init=()=>{if(g&&!g.isContextLost()&&!dead)return true;g=cv.getContext('webgl',{alpha:false,antialias:true,depth:true,stencil:false,powerPreference:'high-performance'});if(!g)return false;dead=0;g.getExtension('OES_standard_derivatives');g.getExtension('OES_element_index_uint');
 prog={s:mk(VS3,FS3(0)),c:mk(VS3,FS3(1)),w:mk(VS3,FS3(2)),i:mk(VSI,FS3(1)),k:mk(VSS,FSS),l:mk('attribute vec4 a;uniform mat4 uM;uniform vec3 uO;void main(){gl_Position=uM*vec4(a.xyz+uO,1.);}','precision mediump float;void main(){gl_FragColor=vec4(.02,.03,.04,1.);}')};
 const T=(w,h,d)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,d);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.NEAREST],[g.TEXTURE_MAG_FILTER,g.NEAREST],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);return t};
 const[a,b]=paint();tx={at:T(512,512,a),av:T(32,32,b)};const mkT=T;tx.mk=mkT;buf={q:g.createBuffer(),ix:g.createBuffer(),n:0,l:g.createBuffer()};g.bindBuffer(g.ARRAY_BUFFER,buf.q);g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),g.STATIC_DRAW);
 const e=1.002,z=-.002,c=[[z,z,z],[e,z,z],[e,z,e],[z,z,e],[z,e,z],[e,e,z],[e,e,e],[z,e,e]];g.bindBuffer(g.ARRAY_BUFFER,buf.l);g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7].flatMap(i=>c[i])),g.STATIC_DRAW);return true};
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=1;for(const t of Tm.values())t.vb=null;Tm.clear()});cv.addEventListener('webglcontextrestored',()=>{if(on){dead=1;if(init())tints()}});
const tints=()=>{const d=new Uint8Array(256*2*4).fill(255),pl=h2('91bd59'),wb=h2('3f76e4');for(let i=0;i<256;i++){const n=W.names[i],G=h2(GT[n]||'91bd59'),w=h2(WT[n]||'3f76e4');d.set(G.map((v,k)=>Math.min(255,v/pl[k]*127.5)),i*4);d.set(w.map((v,k)=>Math.min(255,v/wb[k]*127.5)),(256+i)*4)}tx.pa=tx.mk(256,2,d)};
const quads=n=>{if(n<=buf.n)return;n=Math.ceil(n/20000)*20000;const i=new Uint32Array(n*6);for(let q=0;q<n;q++){const v=q*4,o=q*6;i[o]=v;i[o+1]=v+1;i[o+2]=v+2;i[o+3]=v;i[o+4]=v+2;i[o+5]=v+3}g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,buf.ix);g.bufferData(g.ELEMENT_ARRAY_BUFFER,i,g.STATIC_DRAW);buf.n=n};
/* ---- which tiles ---- */
const R=()=>V.dim<0?Math.min(150,DIST[opt().dist]*.6):DIST[opt().dist];const drop=t=>{if(t.vb&&g)g.deleteBuffer(t.vb);if(t.iv&&g)g.deleteBuffer(t.iv);t.vb=t.iv=null};
const key=(x,z)=>x+','+z;let under=0,pend=0;
const ask3=()=>{const r=R(),tx_=Math.floor(cam.x/128),tz=Math.floor(cam.z/128),n=Math.ceil(r/128),L=[];const f=[Math.sin(cam.yaw),-Math.cos(cam.yaw)];
 for(let z=tz-n;z<=tz+n;z++)for(let x=tx_-n;x<=tx_+n;x++){const dx=Math.max(x*128-cam.x,cam.x-x*128-128,0),dz=Math.max(z*128-cam.z,cam.z-z*128-128,0),d=Math.hypot(dx,dz);if(d>r)continue;const t=Tm.get(key(x,z));const deep=under&&d<70||t&&t.vb&&t.deep&&V.dim===0?1:0;if(t&&(t.q||(t.vb&&!t.re&&(t.deep||!deep))))continue;const cx=x*128+64-cam.x,cz=z*128+64-cam.z,l=Math.hypot(cx,cz)||1;L.push([(t&&t.re?-1e4:0)+d+(d>40&&(cx*f[0]+cz*f[1])/l<.2?160:0),x,z,deep])}
 L.sort((a,b)=>a[0]-b[0]);let fr=0;for(const w of WK)if(w.ok&&w.n<1)fr++;
 for(const[,x,z,deep]of L.slice(0,fr)){const k=key(x,z);let t=Tm.get(k);if(!t){t={x,z,vb:null};Tm.set(k,t)}t.q=1;t.re=0;pend++;const tk=tok;if(!ask({op:'mesh',dim:V.dim,x,z,deep,real:S.opt.real?1:0,trees:1,holes:IT.holes(x,z),mask:S.mask&~(1<<12|1<<13|1<<14|1<<16|1<<18|1<<19|1<<10)},m=>{pend--;if(tk!==tok||!on)return;t.q=0;take(t,m)},{set q(v){pend--;t.q=0;if(tk===tok&&!t.vb)Tm.delete(k)}})){t.q=0;pend--;if(!t.vb)Tm.delete(k);break}}
 for(const[k,t]of Tm){if(t.q)continue;const d=Math.hypot(t.x*128+64-cam.x,t.z*128+64-cam.z);if(d>r+260){drop(t);Tm.delete(k)}}return L.length};
const take=(t,m)=>{if(!g||dead)return;const v=t.vb||g.createBuffer();t.vb=v;g.bindBuffer(g.ARRAY_BUFFER,v);g.bufferData(g.ARRAY_BUFFER,m.buf,g.STATIC_DRAW);t.nq=m.buf.length/24;quads(t.nq);t.subs=m.subs;t.bits=m.bits;t.wet=m.wet;t.ht=m.ht;t.y0=m.y0;t.H=m.H;t.deep=m.deep;t.t0=t.t0||performance.now();IT.load(t,m.items)};
const bit=(a,x,y,z)=>{x=Math.floor(x);y=Math.floor(y);z=Math.floor(z);const t=Tm.get(key(x>>7,z>>7));if(!t||!t.bits)return-1;y-=t.y0;if(y<0)return 1;if(y>=t.H)return 0;const o=y*16384+(z&127)*128+(x&127);return t[a][o>>3]>>(o&7)&1};
const htAt=(x,z)=>{x=Math.floor(x);z=Math.floor(z);const t=Tm.get(key(x>>7,z>>7));return t&&t.ht?t.ht[(z&127)*128+(x&127)]:null};
/* ---- time of day ---- */
const TK=[{T:[.33,.54,.9],H:[.96,.86,.74],S:[1,.8,.5],L:[1,.95,.86],e:.52,n:0,a:.14},{T:[.34,.57,.97],H:[.74,.87,1],S:[1,.95,.8],L:[1.02,1.01,.98],e:1.15,n:0,a:.15},{T:[.2,.25,.5],H:[1,.56,.3],S:[1,.5,.2],L:[.98,.7,.52],e:.1,n:.12,a:.08},{T:[.008,.014,.05],H:[.035,.055,.13],S:[.1,.13,.25],L:[.22,.28,.48],e:-.9,n:1,a:.065}];let sky=null;
const mixT=(a,b,k)=>{const o={};for(const q in a)o[q]=Array.isArray(a[q])?a[q].map((v,i)=>v+(b[q][i]-v)*k):a[q]+(b[q]-a[q])*k;return o};
const light=()=>{if(V.dim<0)return{T:[.2,.045,.035],H:[.27,.07,.05],S:[0,0,0],L:[.5,.4,.36],e:1,n:0,a:.42,d:1};if(V.dim>0)return{T:[.05,.035,.075],H:[.085,.06,.12],S:[0,0,0],L:[.72,.7,.8],e:1,n:0,a:.24,d:2};return{...sky,d:0}};
/* ---- one frame ---- */
let res=1.5,slow=0,fast=0,ft=0,kk=0;const PM=new Float32Array(16);
const draw=(dt)=>{const w=Math.round(CW*res),h=Math.round(CH*res);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 g.viewport(0,0,w,h);ug+=((V.dim===0&&under?1:0)-ug)*Math.min(1,dt*2.2);const L0=light(),L=ug>.004?{...L0,T:L0.T.map(v=>v*(1-ug*.985)),H:L0.H.map(v=>v*(1-ug*.985)),S:L0.S.map(v=>v*(1-ug)),n:L0.n*(1-ug),a:L0.a+(.2-L0.a)*ug}:L0,r=R()+(92-R())*ug*ug,wet=bit('wet',cam.x,cam.y,cam.z)===1?1:0;kk+=dt;const sp=Math.sin(cam.pit),cp=Math.cos(cam.pit),sy=Math.sin(cam.yaw),cy=Math.cos(cam.yaw);const F=[sy*cp,sp,-cy*cp],X=[cy,0,sy],U=[X[1]*F[2]-X[2]*F[1],X[2]*F[0]-X[0]*F[2],X[0]*F[1]-X[1]*F[0]];const fv=1.18,tf=Math.tan(fv/2),as=CW/CH,n=.08,f=r*1.6+120;
 const a=1/(tf*as),b=1/tf,c=-(f+n)/(f-n),d=-2*f*n/(f-n);for(let i=0;i<3;i++){PM[i*4]=X[i]*a;PM[i*4+1]=U[i]*b;PM[i*4+2]=-F[i]*c;PM[i*4+3]=F[i]}PM[12]=PM[13]=0;PM[14]=d;PM[15]=0;
 const sun=[Math.cos(L.e)*.94,Math.sin(L.e),-.34*Math.cos(L.e)],sl=Math.hypot(...sun);for(let i=0;i<3;i++)sun[i]/=sl;
 g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.depthMask(true);g.disable(g.BLEND);g.enable(g.CULL_FACE);g.cullFace(g.BACK);g.clear(g.DEPTH_BUFFER_BIT|g.COLOR_BUFFER_BIT);
 g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,tx.at);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,tx.av);g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,tx.pa);
 const com=u=>{g.uniform3fv(u.uT,L.T);g.uniform3fv(u.uH,L.H);g.uniform3fv(u.uSun,sun);g.uniform3fv(u.uSc,L.S);g.uniform1f(u.uDim,L.d);g.uniform1f(u.uWet,wet)};
 const use=(p,tr)=>{g.useProgram(p.p);const u=p.u;com(u);g.uniformMatrix4fv(u.uM,false,PM);g.uniform1i(u.at,0);g.uniform1i(u.av,1);g.uniform1i(u.pa,2);g.uniform1f(u.uW,tr);g.uniform3fv(u.uLc,L.L);g.uniform1f(u.uAm,L.a+[0,.17,.4][opt().br]);g.uniform1f(u.uR,r);g.uniform1f(u.uK,kk%6000);return u};
 /* what is in view */
 const vis=[];const pl=[[F[0],F[1],F[2]]];const hx=Math.atan(tf*as),hy=fv/2;for(const s of[1,-1]){pl.push([0,1,2].map(i=>F[i]*Math.sin(hx)+X[i]*Math.cos(hx)*s));pl.push([0,1,2].map(i=>F[i]*Math.sin(hy)+U[i]*Math.cos(hy)*s))}
 for(const t of Tm.values()){if(!t.vb||!t.subs)continue;const ox=t.x*128-8-cam.x,oz=t.z*128-8-cam.z;for(const s of t.subs){if(s[3]<s[2])continue;const x0=t.x*128+s[0]*32-cam.x,z0=t.z*128+s[1]*32-cam.z,y0=s[2]-cam.y,y1=s[3]-cam.y;const dx=Math.max(x0,-x0-32,0),dz=Math.max(z0,-z0-32,0),dd=Math.hypot(dx,dz);if(dd>r)continue;let ok=1;for(const p of pl){const m=p[0]*(p[0]>0?x0+32:x0)+p[1]*(p[1]>0?y1:y0)+p[2]*(p[2]>0?z0+32:z0);if(m<-.5){ok=0;break}}if(ok)vis.push([Math.hypot(dx,dz,Math.max(y0,-y1,0)),t,s,ox,oz])}}
 vis.sort((p,q)=>p[0]-q[0]);g.enableVertexAttribArray(0);g.enableVertexAttribArray(1);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,buf.ix);let cur=null,tri=0,dc=0;
 const pass=(u,k,far,l)=>{cur=null;for(const q of l){if(q[0]>far)continue;const s=q[2],o=s[4+k*2],c=s[5+k*2];if(!c)continue;if(cur!==q[1]){cur=q[1];g.bindBuffer(g.ARRAY_BUFFER,cur.vb);g.vertexAttribPointer(0,4,g.UNSIGNED_SHORT,false,12,0);g.vertexAttribPointer(1,4,g.UNSIGNED_BYTE,false,12,8);g.uniform3f(u.uO,q[3],-cam.y,q[4])}g.drawElements(g.TRIANGLES,c*6,g.UNSIGNED_INT,o*24);tri+=c*2;dc++}};
 let u=use(prog.s,.25);pass(u,0,1e9,vis);u=use(prog.c,.25);g.uniform1f(u.uPl,0);pass(u,1,1e9,vis);g.uniform1f(u.uPl,1);pass(u,2,Math.min(r*.62,150),vis);g.uniform1f(u.uPl,0);pass(u,3,under?170:56,vis);
 IT.draw(use,vis,dt);
 /* sky behind it all */
 g.useProgram(prog.k.p);u=prog.k.u;com(u);g.uniform3f(u.uZ,...F);g.uniform3f(u.uX,...X.map(v=>v*tf*as));g.uniform3f(u.uY,...U.map(v=>v*tf));g.uniform1f(u.uK,kk%6000);g.uniform1f(u.uN,L.n);g.uniform1f(u.uCy,cam.y);g.uniform1f(u.uCl,ug>.3?0:1);g.uniform2f(u.uO2,cam.x%12000,cam.z%12000);g.uniform3fv(u.uLc,L.L);g.disableVertexAttribArray(1);g.disable(g.CULL_FACE);g.bindBuffer(g.ARRAY_BUFFER,buf.q);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.drawArrays(g.TRIANGLE_STRIP,0,4);
 if(pick){g.useProgram(prog.l.p);g.uniformMatrix4fv(prog.l.u.uM,false,PM);g.uniform3f(prog.l.u.uO,pick.x-cam.x,pick.y-cam.y,pick.z-cam.z);g.bindBuffer(g.ARRAY_BUFFER,buf.l);g.vertexAttribPointer(0,3,g.FLOAT,false,0,0);g.drawArrays(g.LINES,0,24)}
 g.enableVertexAttribArray(1);g.enable(g.CULL_FACE);g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);u=use(prog.w,.75);vis.reverse();pass(u,4,1e9,vis);g.depthMask(true);
 stat={tri,dc,vis:vis.length,tiles:Tm.size,res};
 /* keep it smooth: fewer pixels when it gets slow */
 if(ready){ft=ft*.95+dt*50;if(ft>24)slow+=dt;else slow=0;if(ft<17.6)fast+=dt;else fast=0;if(slow>1.2&&res>.8){res=Math.max(.8,res-.2);slow=0}if(fast>6&&res<Math.min(1.5,DP)){res=Math.min(1.5,DP,res+.1);fast=0}}};
let ug=0,stat={},pick=null,tok=0;
/* ---- moving ---- */
const inp={mx:0,my:0,up:0,dn:0},hk=new Set();const HW=.3,HT=1.75,EY=1.55;
const hit=(x,y,z)=>{for(let Y=Math.floor(y);Y<=Math.floor(y+HT);Y++)for(let Z=Math.floor(z-HW);Z<=Math.floor(z+HW);Z++)for(let X=Math.floor(x-HW);X<=Math.floor(x+HW);X++)if(bit('bits',X,Y,Z)===1)return true;return false};
const move=dt=>{const o=opt(),walk=o.mode===1;if(hk.has('la'))cam.yaw-=dt*1.9;if(hk.has('ra'))cam.yaw+=dt*1.9;if(hk.has('ua'))cam.pit=Math.min(1.5,cam.pit+dt*1.5);if(hk.has('da'))cam.pit=Math.max(-1.5,cam.pit-dt*1.5);
 let mx=inp.mx+(hk.has('r')?1:0)-(hk.has('l')?1:0),my=inp.my+(hk.has('f')?1:0)-(hk.has('b')?1:0),u=(inp.up||hk.has('u')?1:0)-(inp.dn||hk.has('d')?1:0);const m=Math.hypot(mx,my);if(m>1){mx/=m;my/=m}
 const s=walk?(o.spd===0?3:o.spd===1?4.6:8):SPD[o.spd],sy=Math.sin(cam.yaw),cy=Math.cos(cam.yaw),wx=(sy*my+cy*mx)*s,wz=(-cy*my+sy*mx)*s,k=1-Math.pow(walk?.00002:.002,dt);cam.vx+=(wx-cam.vx)*k;cam.vz+=(wz-cam.vz)*k;
 const fy=cam.y-EY,known=bit('bits',cam.x,fy,cam.z)>=0;if(walk){const w=bit('wet',cam.x,fy+.8,cam.z)===1;if(!known)cam.vy=0;else if(w){cam.vy+=((u>0?3.2:-1.6)-cam.vy)*Math.min(1,dt*5)}else{cam.vy=Math.max(-50,cam.vy-29*dt);if(u>0&&cam.ground){cam.vy=8.7;cam.ground=0}}}else cam.vy+=(u*s*.8-cam.vy)*k;
 let x=cam.x,y=fy,z=cam.z;const free=!walk&&o.ghost||hit(x,y,z);const dx=cam.vx*dt,dy=cam.vy*dt,dz=cam.vz*dt,st=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy),Math.abs(dz))/.4));let gr=0;
 for(let i=0;i<st;i++){if(free){x+=dx/st;y+=dy/st;z+=dz/st;continue}
  const try1=(ax,az)=>{if(!hit(x+ax,y,z+az)){x+=ax;z+=az;return 1}if(walk&&cam.ground&&!hit(x,y+1.02,z)&&!hit(x+ax,y+1.02,z+az)){y=Math.floor(y+1.02)+.001;x+=ax;z+=az;lift=1;return 1}return 0};if(!try1(dx/st,0))cam.vx=0;if(!try1(0,dz/st))cam.vz=0;
  if(!hit(x,y+dy/st,z))y+=dy/st;else{if(dy<0){gr=1;const q=Math.floor(y)+.001;if(q<=y&&!hit(x,q,z))y=q}cam.vy=0}}
 cam.ground=gr;if(free&&walk)cam.vy=Math.max(cam.vy,0);const ny=y+EY;if(lift){smooth+=ny-cam.y;lift=0}cam.x=x;cam.z=z;cam.y=Math.max(V.dim===0?-70:-10,Math.min(330,ny));smooth*=Math.pow(.0001,dt);cam.pit=Math.max(-1.52,Math.min(1.52,cam.pit))};let lift=0,smooth=0;
/* ---- tap a block ---- */
__ITEMS__
const tapAt=(px,py)=>{const tf=Math.tan(.59),as=CW/CH,a=(px/CW*2-1)*tf*as,b=(1-py/CH*2)*tf,sp=Math.sin(cam.pit),cp=Math.cos(cam.pit),sy=Math.sin(cam.yaw),cy=Math.cos(cam.yaw);const F=[sy*cp,sp,-cy*cp],X=[cy,0,sy],U=[-sy*sp,cp,cy*sp];const d=[0,1,2].map(i=>F[i]+X[i]*a+U[i]*b),l=Math.hypot(...d);for(let i=0;i<3;i++)d[i]/=l;let hitb=null,hd=130,cube='';const p=[cam.x,cam.y,cam.z],c=p.map(Math.floor),s=d.map(Math.sign),t=d.map((v,i)=>v?((v>0?c[i]+1-p[i]:p[i]-c[i])/Math.abs(v)):1e9),q=d.map(v=>v?1/Math.abs(v):1e9);for(let n=0;n<260;n++){const i=t[0]<t[1]?(t[0]<t[2]?0:2):(t[1]<t[2]?1:2);if(t[i]>130)break;const td=t[i];c[i]+=s[i];t[i]+=q[i];const h=bit('bits',...c);if(h<0)break;if(h){hitb=c.slice();hd=td;break}}
 const it=IT.ray(p,d,hd);if(it){pick={x:it.X,y:it.y,z:it.Z};IT.use(it);return}
 if(!hitb||hitb[1]<(V.dim===0?-64:0)){pick=null;say('');return}pick={x:hitb[0],y:hitb[1],z:hitb[2]};cube=IT.cubeAt(...hitb);const me=pick;click();ask({op:'name',dim:V.dim,...pick,real:S.opt.real?1:0},m=>{if(pick!==me)return;const at='X '+me.x+'  Y '+me.y+'  Z '+me.z;if(cube)m={n:cube};if(m.n){const b=m.n.split('|')[0];say(pretty(b),at);if(hd<26)IT.block(b,me)}else say('Made from the seed',at)})};
let sT=0;const say=(a,b)=>{const e=$('#f3p');e.classList.toggle('on',!!a);if(a){e.querySelector('b').textContent=a;e.querySelector('span').textContent=b||''}clearTimeout(sT);if(a)sT=setTimeout(()=>{pick=null;e.classList.remove('on')},4500)};
/* ---- fingers ---- */
const fg=new Map(),stk=$('#f3s'),knob=stk.firstElementChild;const SR=58;let sid=null;
cv.addEventListener('pointerdown',e=>{if(!on||!ready)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}const q={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),mv:0,k:'look'};if(e.pointerType!=='mouse'&&sid===null&&e.clientX<CW*.4&&e.clientY>CH*.3){q.k='stick';sid=e.pointerId;const x=Math.max(SR+26,Math.min(CW*.4,e.clientX)),y=Math.min(CH-SR-26,e.clientY);q.sx=x;q.sy=y;stk.style.left=x+'px';stk.style.top=y+'px';stk.classList.add('on')}fg.set(e.pointerId,q)});
cv.addEventListener('pointermove',e=>{const q=fg.get(e.pointerId);if(!q)return;const dx=e.clientX-q.x,dy=e.clientY-q.y;q.x=e.clientX;q.y=e.clientY;if(Math.hypot(q.x-q.x0,q.y-q.y0)>8)q.mv=1;if(q.k==='stick'){let a=q.x-q.sx,b=q.y-q.sy;const l=Math.hypot(a,b),m=Math.min(1,l/SR);if(l>SR){a*=SR/l;b*=SR/l}knob.style.transform='translate('+a+'px,'+b+'px)';const z=m<.14?0:(m-.14)/.86;inp.mx=l?a/Math.hypot(a,b)*z:0;inp.my=l?-b/Math.hypot(a,b)*z:0}else if(q.mv){const s=.0042*[.6,1,1.6][opt().sens]*(CW>1000?1:1.2);cam.yaw+=dx*s;cam.pit=Math.max(-1.52,Math.min(1.52,cam.pit-dy*s))}});
const lifted=e=>{const q=fg.get(e.pointerId);if(!q)return;fg.delete(e.pointerId);if(q.k==='stick'){sid=null;inp.mx=inp.my=0;knob.style.transform='';stk.classList.remove('on')}if(e.type==='pointerup'&&!q.mv&&performance.now()-q.t<320)tapAt(q.x,q.y)};cv.addEventListener('pointerup',lifted);cv.addEventListener('pointercancel',lifted);
cv.addEventListener('wheel',e=>{if(!on)return;e.preventDefault();const s=Math.sign(e.deltaY)*-3;cam.x+=Math.sin(cam.yaw)*Math.cos(cam.pit)*s;cam.z-=Math.cos(cam.yaw)*Math.cos(cam.pit)*s;cam.y+=Math.sin(cam.pit)*s},{passive:false});
for(const[q,k]of[['#f3u','up'],['#f3d','dn']]){const b=$(q);b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}inp[k]=1;b.classList.add('on')});const o=()=>{inp[k]=0;b.classList.remove('on')};b.addEventListener('pointerup',o);b.addEventListener('pointercancel',o);b.addEventListener('lostpointercapture',o)}
/* ---- buttons ---- */
const lab=()=>{const o=opt();$('#f3v').querySelector('span').textContent=SPN[o.spd];$('#f3m').querySelector('span').textContent=o.mode?'Walk':'Fly';$('#f3m').classList.toggle('on',!!o.mode);$('#f3t').querySelector('span').textContent=TIMES[o.time];$('#f3t').hidden=V.dim!==0;$('#f3d').hidden=!!o.mode;$('#f3u').setAttribute('aria-label',o.mode?'Jump':'Up')};
const setTime=()=>{const o=opt();o.time=(o.time+1)%4;save();lab()};const setSpd=()=>{const o=opt();o.spd=(o.spd+1)%3;save();lab()};const setMode=()=>{const o=opt();o.mode=o.mode?0:1;cam.vy=0;save();lab();toast(o.mode?'Walking. Up jumps.':'Flying')};
const setUI=()=>{const o=opt(),seg=(n,l,k)=>{const d=el('<div><label>'+n+'</label><div class="tabs"></div></div>');l.forEach((q,i)=>d.lastChild.append(el('<button class="b'+(o[k]===i?' on':'')+'">'+q+'</button>',()=>{o[k]=i;save();lab();setUI()})));return d};dlg('Flying settings',[el('<div class="stack"></div>')]);const s=$('#dlg .stack');s.append(seg('How far you see',DN,'dist'),seg('Look speed',['Slow','Normal','Fast'],'sens'),seg('Brightness',['Moody','Normal','Bright'],'br'));const t=el('<button class="tg'+(o.ghost?' on':'')+'"><span>Go through walls<small>Only while flying</small></span><i></i></button>',e=>{o.ghost=o.ghost?0:1;e.currentTarget.classList.toggle('on',!!o.ghost);save()});s.append(t);if(RW)s.append(el('<button class="b">Go to my base</button>',()=>{const b=RW.head.base[V.dim];dclose();if(b)place(b.x,b.z);else toast('Your base is in the Overworld')}));s.append(el('<button class="b cu">Done</button>',()=>dclose()))};
$('#f3t').onclick=()=>{click();setTime()};$('#f3v').onclick=()=>{click();setSpd()};$('#f3m').onclick=()=>{click();setMode()};$('#f3g').onclick=()=>{click();setUI()};$('#f3b').onclick=()=>{click();exit()};$('#f3z').onclick=()=>{click();exit()};$('#f3q').onclick=()=>{click();pause()};
/* ---- in and out ---- */
const place=(x,z)=>{ready=0;t0=performance.now();cam.x=x+.5;cam.z=z+.5;cam.tx=x;cam.tz=z;cam.yaw=0;cam.pit=-.42;cam.vx=cam.vy=cam.vz=0;cam.y=120;pick=null;$('#f3l').classList.add('on')};let t0=0;
const enter3=(x=V.x,z=V.z)=>{if(!wready){toast('Still loading');return}if(!VX){VX=ssVox(M,MAP)}if(!init()){toast('This device cannot show the map in 3D');return}for(const w of WK)w.w.postMessage({op:'vx',M,MAP});tok++;pend=0;tints();const o=opt();sky={...TK[o.time]};res=Math.min(1.5,DP);ft=16;slow=fast=0;on=1;screen='fly3';closeSheet();dclose();fly=vel=null;tapB=null;dropTiles();ui();box.classList.add('on');lab();place(Math.floor(x),Math.floor(z))};
const exit=()=>{on=0;tok++;IT.reset();box.classList.remove('on');for(const t of Tm.values())drop(t);Tm.clear();for(const w of WK)w.w.postMessage({op:'vxoff'});hk.clear();fg.clear();sid=null;inp.mx=inp.my=inp.up=inp.dn=0;stk.classList.remove('on');say('');cv.width=cv.height=2;V.x=cam.x;V.z=cam.z;V.s=Math.max(V.s,3);screen='map';ui();save();dirty=1};
const begin=()=>{let y=htAt(cam.tx,cam.tz);if(y===null||y<-900)y=V.dim<0?70:64;if(V.dim<0){let best=0;for(let r=0;r<60;r+=3)for(let a=0;a<12;a++){const X=cam.tx+Math.round(Math.cos(a*.524)*r),Z=cam.tz+Math.round(Math.sin(a*.524)*r);for(let Y=36;Y<112;Y+=4){if(hit(X+.5,Y,Z+.5)||bit('bits',X,Y,Z)<0||bit('wet',X,Y,Z)===1)continue;let v=0;for(let k=1;k<13;k++)if(!bit('bits',X,Y+k,Z))v++;else break;let u=0;for(let k=1;k<9;k++)if(!bit('bits',X,Y-k,Z))u++;else break;for(const[dx,dz,w]of[[0,-1,2],[1,-1,1],[-1,-1,1],[1,0,.5],[-1,0,.5]])for(let k=2;k<44;k+=2)if(bit('bits',X+dx*k,Y+1,Z+dz*k)===0)v+=w;else break;v+=Math.min(u,6);v-=r*.35;if(v>best){best=v;cam.x=X+.5;cam.y=Y+2;cam.z=Z+.5}}}if(!best)cam.y=80;cam.pit=-.1}
 else{let mx=y;for(let b=6;b<34;b+=4)for(let a=-6;a<=6;a+=6){const h=htAt(cam.tx+a,cam.tz+b);if(h!==null&&h>-900)mx=Math.max(mx,h)}cam.z=cam.tz+26.5;cam.y=Math.max(y+17,mx+7,V.dim===0?70:60);cam.pit=-.46;if(opt().mode){cam.x=cam.tx+.5;cam.z=cam.tz+.5;const h=htAt(cam.x,cam.z);cam.y=(h===null||h<-900?y:h)+1+EY+.01;cam.pit=-.05}}
 ready=1;$('#f3l').classList.remove('on');if(!S.opt.f3t){S.opt.f3t=1;save();setTimeout(()=>on&&toast('Tap doors, buttons, levers and chests to use them'),700)}};
const CP=$('#f3c'),cc=CP.getContext('2d');let hudT=0;
const hud=()=>{const d=Math.min(2,DP),w=300,h=34;if(CP.height!==h*d||CP.width!==w*d){CP.width=w*d;CP.height=h*d}cc.setTransform(d,0,0,d,0,0);cc.clearRect(0,0,w,h);const N={0:'N',45:'NE',90:'E',135:'SE',180:'S',225:'SW',270:'W',315:'NW'},y=((cam.yaw*57.2958)%360+360)%360;cc.textAlign='center';for(let a=-75;a<=75;a+=1){const q=Math.round(y)+a,m=((q%360)+360)%360;if(m%15)continue;const x=w/2+(q-y)*2;const al=1-Math.abs(x-w/2)/(w/2);cc.globalAlpha=Math.max(0,Math.min(1,al*1.8));cc.fillStyle='#0b0d0f';if(N[m]){cc.font='700 '+(m%90?14:19)+'px '+getComputedStyle(document.body).fontFamily;cc.lineJoin='round';cc.lineWidth=4;cc.strokeStyle='rgba(10,12,14,.8)';cc.strokeText(N[m],x,21);cc.fillStyle=m===0?'#f0a070':'#fff';cc.fillText(N[m],x,21)}else{cc.fillRect(x-2,9,4,12);cc.fillStyle='#fff';cc.fillRect(x-1,10,2,10)}}cc.globalAlpha=1;cc.fillStyle='#e08a5b';cc.fillRect(w/2-1,27,2,7);
 $('#f3x').textContent='X '+Math.floor(cam.x)+'  Y '+Math.floor(cam.y-EY)+'  Z '+Math.floor(cam.z)};
const tick=(t,dt)=>{if(!g||dead||g.isContextLost())return;const stop=busyUI()||$('#sheet').classList.contains('on');if(V.dim===0){const k=1-Math.pow(.12,dt);sky=mixT(sky,TK[opt().time],k)}
 const left=ask3();if(!ready){let need=0,have=0;const X=Math.floor(cam.x/128),Z=Math.floor(cam.z/128);for(let z=-1;z<2;z++)for(let x=-1;x<2;x++){const dx=Math.max((X+x)*128-cam.x,cam.x-(X+x)*128-128,0),dz=Math.max((Z+z)*128-cam.z,cam.z-(Z+z)*128-128,0);if(Math.hypot(dx,dz)>74)continue;need++;const q=Tm.get(key(X+x,Z+z));if(q&&q.vb)have++}$('#f3l i').style.width=Math.max(4,have/need*100)+'%';if(have>=need||performance.now()-t0>25000&&have)begin();else return}
 if(!stop){move(dt);IT.step()}const h=htAt(cam.x,cam.z);under=V.dim!==0||h!==null&&cam.y<h-1&&bit('bits',cam.x,cam.y+0,cam.z)!==-1&&roofed();draw(dt);if(t-hudT>60){hudT=t;hud()}};
/* under ground, not just under a roof: three blocks of rock or more overhead */
const roofed=()=>{let n=0;for(let y=Math.floor(cam.y)+1;y<cam.y+90&&n<3;y++)if(bit('bits',cam.x,y,cam.z)===1)n++;return n>2?1:0};
return{enter:enter3,exit,tick,hk,cam,Tm,get on(){return on},get ready(){return ready},get stat(){return stat},setTime,setSpd,IT,use:()=>tapAt(CW/2,CH/2),setMode,place,opt,begin,bit,htAt,get pick(){return pick},move,inp,left:()=>ask3()}})();
