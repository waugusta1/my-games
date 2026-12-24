/* the family pets, drawn the same way as in Yard Defense */
function hexRGB(h){h=(h||'#999').replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return[(n>>16)&255,(n>>8)&255,n&255];}
function shade(h,f){const c=hexRGB(h).map(v=>Math.max(0,Math.min(255,Math.round(f<0?v*(1+f):v+(255-v)*f))));return'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('');}
function drawAcc(){}
const DEF_FUR={Buster:{type:'van',base:'#f6f2ea',accent:'#d9853b'},Galaxy:{type:'van',base:'#f6f2ea',accent:'#7a716a'},
 Cloudy:{type:'van',base:'#f6f2ea',accent:'#2a2522',spots:1},Man:{type:'van',base:'#f6f2ea',accent:'#6b4f3a'},Bella:{type:'shepherd',base:'#b9793a',accent:'#1f1a17'}};
function furOf(p){return DEF_FUR[p.name];}
function legPath(c,x0,y0,x1,y1,w0,w1,col){const a=Math.atan2(y1-y0,x1-x0)+Math.PI/2,ca=Math.cos(a),sa=Math.sin(a);
  c.fillStyle=col;c.beginPath();c.moveTo(x0+ca*w0,y0+sa*w0);c.lineTo(x1+ca*w1,y1+sa*w1);c.arc(x1,y1,w1,a,a+Math.PI);c.lineTo(x0-ca*w0,y0-sa*w0);c.closePath();c.fill();
  c.beginPath();c.ellipse(x1+3,y1-1,w1*1.35,w1*.85,0,0,7);c.fill();}
function drawPet(c,A,t){
  const p=A.p,f=furOf(p),dog=p.species==='dog',base=f.base,acc=f.accent,dark=shade(base,-.28),light=shade(base,.35);
  const belly=f.type==='tux'?'#f4f0e8':f.type==='shepherd'?shade(base,.25):light,paws=f.type==='tux'?'#f4f0e8':null;
  const tailC=(f.type==='van'||f.type==='shepherd')?acc:base;
  const k=A.scale;c.save();c.translate(A.x,A.y);c.scale(A.dir*k,k);
  c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(0,2,dog?72:58,9,0,0,7);c.fill();
  const pose=A.pose,walk=A.walkT||0,bob=pose==='walk'?Math.abs(Math.sin(walk*2))*3:0,breath=Math.sin(t*2.4+A.seed)*1.2;
  const L=dog?46:34,bodyY=-(L+(dog?20:16))-bob;
  const tailWag=Math.sin(t*(A.happy?14:3)+A.seed)*(A.happy?.5:.18);
  const pattern=(clipFn,sleep)=>{const by=sleep?-30:bodyY;if(f.type==='tabby'||f.type==='patches'||f.type==='shepherd'||(f.type==='van'&&f.spots)){c.save();clipFn();c.clip();c.fillStyle=acc;c.globalAlpha=f.type==='tabby'?.55:.95;
      if(f.type==='tabby')for(let i=-4;i<5;i++){c.beginPath();c.ellipse(i*15,by-14,4,22,.25,0,7);c.fill();}
      else if(f.type==='shepherd'){c.beginPath();c.ellipse(-10,by-20,54,19,-.05,0,7);c.fill();}
      else if(f.type==='van'){c.beginPath();c.ellipse(-18,by-14,13,10,.2,0,7);c.fill();}
      else{c.beginPath();c.ellipse(-24,by-6,26,18,.3,0,7);c.fill();c.beginPath();c.ellipse(22,by-14,16,12,-.2,0,7);c.fill();}c.restore();}};
  if(pose==='sleep'){
    const by=-24+breath;c.fillStyle=base;
    c.lineCap='round';c.strokeStyle=tailC;c.lineWidth=dog?14:11;c.beginPath();c.moveTo(-40,-10);c.quadraticCurveTo(-10,8,34,-4);c.stroke();c.strokeStyle=shade(tailC,-.25);c.lineWidth=dog?6:5;c.beginPath();c.moveTo(20,-4);c.lineTo(34,-4);c.stroke();
    const body=()=>{c.beginPath();c.moveTo(-50,0);c.bezierCurveTo(-62,by-34,30,by-44,46,-6);c.lineTo(-50,0);c.closePath();};
    body();c.fill();pattern(body,1);c.fillStyle=belly;c.beginPath();c.ellipse(26,-8,18,8,0,0,7);c.fill();
    drawHead(c,A,{x:34,y:-22,tilt:.5,sleep:1,dog,base,dark,light,acc,f},t);
    c.restore();return;}
  if(pose==='sit'){
    c.lineCap='round';c.strokeStyle=tailC;c.lineWidth=dog?12:10;c.beginPath();c.moveTo(-30,-8);c.quadraticCurveTo(-50,0,-20+Math.sin(t*2+A.seed)*6,2);c.stroke();
    const body=()=>{c.beginPath();c.moveTo(-34,0);c.bezierCurveTo(-46,-40,-20,-(L+40),14,-(L+38));c.bezierCurveTo(30,-(L+20),28,-20,24,0);c.closePath();};
    c.fillStyle=base;body();c.fill();pattern(body);
    c.fillStyle=belly;c.beginPath();c.ellipse(16,-(L+14),10,20,-.15,0,7);c.fill();
    legPath(c,14,-(L+12),18,-4,8,6,paws||base);legPath(c,4,-(L+12),6,-4,8,6,paws?shade(paws,-.1):dark);
    c.fillStyle=base;c.beginPath();c.ellipse(-22,-12,22,14,0,0,7);c.fill();
    drawHead(c,A,{x:22,y:-(L+52)+breath,tilt:0,dog,base,dark,light,acc,f},t);c.restore();return;}
  const sw=pose==='walk'?Math.sin(walk*2):0,sw2=pose==='walk'?Math.sin(walk*2+Math.PI):0,lift=v=>pose==='walk'?Math.max(0,v)*6:0;
  c.save();c.translate(-50,bodyY+4);c.rotate((f.type==='shepherd'?-.2:-.6)+tailWag);c.lineCap='round';c.strokeStyle=tailC;c.lineWidth=f.type==='shepherd'?15:dog?11:10;c.beginPath();c.moveTo(0,0);
  if(f.type==='shepherd'){c.quadraticCurveTo(-26,10,-34,36);}else if(dog){c.quadraticCurveTo(-18,-22,-10,-44);}else{c.bezierCurveTo(-20,-20,-12,-50,4,-62);}c.stroke();c.strokeStyle=f.type==='shepherd'?shade(acc,.15):dog?light:f.type==='van'?shade(acc,-.2):acc;c.lineWidth=dog?6:7;c.beginPath();if(f.type==='shepherd'){c.moveTo(-30,26);c.lineTo(-34,36);}else if(dog){c.moveTo(-14,-34);c.lineTo(-10,-44);}else{c.moveTo(-2,-56);c.lineTo(4,-62);}c.stroke();c.restore();
  legPath(c,-40,bodyY+10,-40+sw2*12,-lift(sw2),dog?9:8,dog?6:5,paws?shade(paws,-.15):dark);legPath(c,30,bodyY+10,30+sw*12,-lift(sw),dog?9:8,dog?6:5,paws?shade(paws,-.15):dark);
  const body=()=>{c.beginPath();c.moveTo(40,bodyY-18+breath*.5);c.bezierCurveTo(10,bodyY-26,-40,bodyY-26,-58,bodyY-10);c.bezierCurveTo(-66,bodyY+4,-56,bodyY+20,-40,bodyY+18);
    c.bezierCurveTo(-10,bodyY+26,20,bodyY+24,38,bodyY+16);c.bezierCurveTo(50,bodyY+10,50,bodyY-12,40,bodyY-18+breath*.5);c.closePath();};
  c.fillStyle=base;body();c.fill();pattern(body);
  c.save();body();c.clip();c.fillStyle=belly;c.globalAlpha=f.type==='tux'?1:.55;c.beginPath();c.ellipse(4,bodyY+22,44,12,0,0,7);c.fill();c.globalAlpha=.18;c.fillStyle='#fff';c.beginPath();c.ellipse(-6,bodyY-18,40,7,0,0,7);c.fill();c.restore();
  legPath(c,-36,bodyY+8,-36+sw*12,-lift(sw),dog?10:9,dog?7:6,paws||base);legPath(c,34,bodyY+8,34+sw2*12,-lift(sw2),dog?10:9,dog?7:6,paws||base);
  const eat=pose==='eat',hx=eat?62:56,hy=eat?bodyY+30+Math.abs(Math.sin(t*8))*3:bodyY-30+breath*.4;
  c.fillStyle=base;c.beginPath();c.moveTo(22,bodyY-16);c.quadraticCurveTo(hx-14,hy-6,hx,hy-8);c.lineTo(hx+4,hy+14);c.quadraticCurveTo(36,bodyY+16,30,bodyY+14);c.closePath();c.fill();
  drawHead(c,A,{x:hx,y:hy,tilt:eat?.5:A.headTilt||0,dog,base,dark,light,acc,f},t);
  c.restore();
}
function drawHead(c,A,o,t){
  const{x,y,dog,base,dark,light,f}=o;c.save();c.translate(x,y);c.rotate(o.tilt||0);
  const blink=o.sleep||((t+A.seed*3)%4.2)<.12;
  if(dog&&f.type==='shepherd'){
    const ew=Math.sin(t*2+A.seed)*1.5;
    c.fillStyle=shade(f.accent,.1);c.beginPath();c.moveTo(-16,-8);c.lineTo(-12+ew,-44);c.lineTo(2,-14);c.closePath();c.fill();
    c.beginPath();c.moveTo(-4,-12);c.lineTo(4+ew,-46);c.lineTo(12,-12);c.closePath();c.fill();
    c.fillStyle='#c48a72';c.beginPath();c.moveTo(-1,-15);c.lineTo(4+ew,-38);c.lineTo(8,-15);c.closePath();c.fill();
    c.fillStyle=base;c.beginPath();c.ellipse(0,0,21,19,0,0,7);c.fill();
    c.beginPath();c.moveTo(8,-12);c.quadraticCurveTo(36,-8,44,4);c.quadraticCurveTo(42,14,14,15);c.closePath();c.fill();
    c.fillStyle=f.accent;c.beginPath();c.moveTo(22,-8);c.quadraticCurveTo(38,-6,44,4);c.quadraticCurveTo(42,14,22,14);c.quadraticCurveTo(16,4,22,-8);c.fill();
    c.globalAlpha=.55;c.beginPath();c.ellipse(-2,-10,16,9,-.2,0,7);c.fill();c.globalAlpha=1;
    c.fillStyle='#0e0a08';c.beginPath();c.ellipse(43,2,4.5,3.6,0,0,7);c.fill();
    if(A.happy&&!o.sleep){c.fillStyle='#e85a6a';c.beginPath();c.ellipse(28,17,5,7,.2,0,7);c.fill();}
  }else if(dog){
    c.fillStyle=base;c.beginPath();c.ellipse(0,0,22,20,0,0,7);c.fill();
    c.beginPath();c.moveTo(10,-10);c.quadraticCurveTo(34,-8,38,4);c.quadraticCurveTo(38,14,16,14);c.closePath();c.fill();
    c.fillStyle=f.type==='tux'?'#f4f0e8':light;c.beginPath();c.ellipse(26,8,12,7,0,0,7);c.fill();
    c.fillStyle='#1a1412';c.beginPath();c.ellipse(37,1,5,4,0,0,7);c.fill();
    c.strokeStyle='#1a1412';c.lineWidth=2;c.beginPath();c.moveTo(36,6);c.quadraticCurveTo(30,12,22,11);c.stroke();
    if(A.happy&&!o.sleep){c.fillStyle='#e85a6a';c.beginPath();c.ellipse(26,15,5,7,.2,0,7);c.fill();}
    c.fillStyle=f.type==='patches'?f.accent:dark;c.beginPath();c.moveTo(-6,-16);c.bezierCurveTo(-26,-18,-30,10,-18+Math.sin(t*3+A.seed)*2,22);c.bezierCurveTo(-8,14,-2,-4,4,-14);c.closePath();c.fill();
  }else{
    const headP=()=>{c.beginPath();c.moveTo(-18,-6);c.lineTo(-14,-30);c.lineTo(-2,-18);c.quadraticCurveTo(6,-20,10,-18);c.lineTo(18,-30);c.lineTo(22,-4);
    c.bezierCurveTo(26,12,14,20,2,20);c.bezierCurveTo(-14,20,-24,10,-18,-6);};
    c.fillStyle=base;headP();c.fill();
    if(f.type==='van'){c.save();headP();c.clip();c.fillStyle=f.accent;c.beginPath();c.ellipse(-2,-16,30,15,0,0,7);c.fill();
      c.beginPath();c.ellipse(-12,-4,9,9,0,0,7);c.fill();c.fillStyle=base;c.beginPath();c.moveTo(8,-17);c.quadraticCurveTo(13,-8,16,2);c.lineTo(6,2);c.quadraticCurveTo(6,-8,8,-17);c.fill();c.restore();}
    c.fillStyle='#e9a7a7';c.beginPath();c.moveTo(13,-16);c.lineTo(17,-26);c.lineTo(19,-10);c.closePath();c.fill();
    if(f.type==='tux'){c.fillStyle='#f4f0e8';c.beginPath();c.ellipse(14,10,9,7,0,0,7);c.fill();}
    c.fillStyle='#e07a86';c.beginPath();c.moveTo(22,2);c.lineTo(26,3);c.lineTo(23,7);c.closePath();c.fill();
    c.strokeStyle='#3a2a2a';c.lineWidth=1.4;c.beginPath();c.moveTo(23,7);c.quadraticCurveTo(21,12,16,11);c.stroke();
    c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=1;for(let i=0;i<3;i++){c.beginPath();c.moveTo(18,6+i*2);c.quadraticCurveTo(32,4+i*3,42,2+i*5);c.stroke();}
  }
  const ex=dog?12:10,ey=dog?-6:-2;
  if(blink){c.strokeStyle='#1a1412';c.lineWidth=2;c.beginPath();c.moveTo(ex-5,ey);c.quadraticCurveTo(ex,ey+3,ex+5,ey);c.stroke();}
  else{c.fillStyle=dog?'#2a1a10':'#c9d84a';c.beginPath();c.ellipse(ex,ey,dog?4.5:5.5,dog?4.5:5,0,0,7);c.fill();c.fillStyle='#120c0a';c.beginPath();c.ellipse(ex+1,ey,dog?3:1.8,dog?3:4.6,0,0,7);c.fill();
    c.fillStyle='#fff';c.beginPath();c.arc(ex-.5,ey-1.8,1.3,0,7);c.fill();}
  if(o.sleep){c.restore();return;}
  c.restore();
  const p=A.p;c.save();c.translate(x,y);
  if(p.collar&&p.collar.length){const cs=p.collar.map(k=>COLLAR_HEX[k]||'#c33');c.strokeStyle=cs[0];c.lineWidth=5;c.beginPath();c.moveTo(-14,dog?16:14);c.quadraticCurveTo(-2,dog?26:22,10,dog?20:18);c.stroke();
    if(cs[1]){c.strokeStyle=cs[1];c.lineWidth=2;c.stroke();}c.fillStyle='#e9c25a';c.beginPath();c.arc(-2,dog?26:22,3,0,7);c.fill();}
  const acc=A.acc!==undefined?A.acc:'';
  if(acc==='hat_santa'){c.fillStyle='#d6332a';c.beginPath();c.moveTo(-14,-22);c.quadraticCurveTo(0,-56,-30,-48);c.lineTo(14,-18);c.closePath();c.fill();c.fillStyle='#fff';c.beginPath();c.ellipse(0,-20,17,5,-.2,0,7);c.fill();c.beginPath();c.arc(-30,-48,5,0,7);c.fill();}
  if(acc==='bandana'){c.fillStyle='#c8302a';c.beginPath();c.moveTo(-14,12);c.lineTo(10,16);c.lineTo(-4,32);c.closePath();c.fill();c.fillStyle='#fff';c.beginPath();c.arc(-3,20,1.5,0,7);c.arc(1,24,1.5,0,7);c.fill();}
  drawAcc(c,acc,dog);
  if(acc==='bow'){c.fillStyle='#f27aa8';c.beginPath();c.ellipse(-8,-24,7,5,.5,0,7);c.ellipse(4,-26,7,5,-.5,0,7);c.fill();c.fillStyle='#d8508a';c.beginPath();c.arc(-2,-25,3,0,7);c.fill();}
  c.restore();
}