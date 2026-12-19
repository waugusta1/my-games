(function(){
var K=[[['KeyW'],['KeyS'],['KeyA'],['KeyD']],[['ArrowUp'],['ArrowDown'],['ArrowLeft'],['ArrowRight']]];
var nop={down:function(){}},keys={};K.forEach(function(s){s.forEach(function(a){keys[a[0]]=nop;});});
keys.Space={down:function(){},when:function(){return state==='play';}};
mgKeys({keys:keys,help:[['W A S D','Move the cyan mallet (bottom player)'],['\u2191 \u2190 \u2193 \u2192','Move the magenta mallet (2 players, Friend mode)'],['Shift','Move faster']]});
mgKeys.every(function(dt){if(state!=='play')return;var cx=innerWidth/2,cy=innerHeight/2,f0=toField(cx,cy);
  for(var i=0;i<2;i++){if(i===1&&cpu)continue;var k=K[i],dx=(mgKeys.any(k[3])?1:0)-(mgKeys.any(k[2])?1:0),dy=(mgKeys.any(k[1])?1:0)-(mgKeys.any(k[0])?1:0);if(!dx&&!dy)continue;
    var m=M[i];if(!m||m.ptr!=null)continue;var l=Math.hypot(dx,dy),f1=toField(cx+dx/l*100,cy+dy/l*100),fx=f1.x-f0.x,fy=f1.y-f0.y,fl=Math.hypot(fx,fy)||1;
    var sp=(mgKeys.any(['ShiftLeft','ShiftRight'])?1900:1250)*dt;var bx=(m.tx==null?m.x:m.tx),by=(m.ty==null?m.y:m.ty);
    if(Math.hypot(bx-m.x,by-m.y)>140){bx=m.x;by=m.y;}setTarget(m,{x:bx+fx/fl*sp,y:by+fy/fl*sp});}});
})();
