/* shared: CTL joystick + look (Black Spur, Nightwood) */
(function(){
var MV={up:['KeyW'],down:['KeyS'],left:['KeyA'],right:['KeyD']};
mgKeys({sticks:[{up:MV.up,down:MV.down,left:MV.left,right:MV.right,fn:function(dx,dy){if(CTL.jid!=null)return;var l=Math.hypot(dx,dy)||1;CTL.jx=dx/l;CTL.jy=dy/l;
  try{var k=document.getElementById('knob'),j=document.getElementById('joy');if(dx||dy){j.classList.add('on');k.style.transform='translate('+(CTL.jx*55)+'px,'+(CTL.jy*55)+'px)';}else{j.classList.remove('on');k.style.transform='translate(0,0)';}}catch(e){}}}]});
mgKeys({keys:{ArrowLeft:{down:function(){}},ArrowRight:{down:function(){}},ArrowUp:{down:function(){}},ArrowDown:{down:function(){}}}});
mgKeys.every(function(dt){if(!CTL.enabled)return;var h=0,v=0;if(mgKeys.held('ArrowLeft'))h-=1;if(mgKeys.held('ArrowRight'))h+=1;if(mgKeys.held('ArrowUp'))v-=1;if(mgKeys.held('ArrowDown'))v+=1;
  if(h||v){CTL.lookDX+=h*520*dt;CTL.lookDY+=v*300*dt;}});
})();
