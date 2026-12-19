(function(){
var charging=false;
function aim(){return typeof humanAim==='function'&&humanAim()&&!UI.drag;}
mgKeys({keys:{
  ArrowLeft:{down:function(){}},ArrowRight:{down:function(){}},KeyA:{down:function(){}},KeyD:{down:function(){}},KeyW:{down:function(){}},KeyS:{down:function(){}},KeyQ:{down:function(){}},KeyE:{down:function(){}},
  ArrowUp:{down:function(){}},ArrowDown:{down:function(){}},
  Space:{down:function(){if(!aim())return;charging=true;UI.pow=0;},up:function(){if(!charging)return;charging=false;if(aim()&&UI.pow>0.025){P.seen.coach=1;shoot(UI.ang,UI.pow,UI.spx,-UI.spy);}else UI.pow=0;},when:function(){return aim()||charging;}},
  KeyX:{down:function(){if(aim()){UI.spx=0;UI.spy=0;}}}},
  help:[['\u2190 \u2192','Aim (hold Shift for fine aim)'],['A D','Aim too'],['Space','Hold to build power, let go to shoot'],['W S Q E','Spin: top, back, left, right'],['X','Reset spin'],['\u2191 \u2193','Move the cue ball when it is in hand']]});
mgKeys.every(function(dt){if(!aim()&&!charging)return;var t=(mgKeys.any(['ArrowRight','KeyD'])?1:0)-(mgKeys.any(['ArrowLeft','KeyA'])?1:0);
  if(t){UI.ang+=t*dt*(mgKeys.any(['ShiftLeft','ShiftRight'])?0.12:0.9);}
  if(charging)UI.pow=Math.min(1,UI.pow+dt*0.75);
  var c=cueOf(),lim=c?c.spin:0.6,sx=(mgKeys.any(['KeyE'])?1:0)-(mgKeys.any(['KeyQ'])?1:0),sy=(mgKeys.any(['KeyS'])?1:0)-(mgKeys.any(['KeyW'])?1:0);
  if(sx||sy){UI.spx=clamp(UI.spx+sx*dt*1.2,-lim,lim);UI.spy=clamp(UI.spy+sy*dt*1.2,-lim,lim);var l=Math.hypot(UI.spx,UI.spy);if(l>lim){UI.spx*=lim/l;UI.spy*=lim/l;}}
  var cb=cueBall();if(G.bih&&cb&&!charging){var mv=(mgKeys.any(['ArrowDown'])?1:0)-(mgKeys.any(['ArrowUp'])?1:0);if(mv){var u=cb.x+Math.cos(UI.ang+Math.PI/2)*mv*dt*8,v=cb.y+Math.sin(UI.ang+Math.PI/2)*mv*dt*8;u=clamp(u,R,TW-R);v=clamp(v,R,TH-R);if(G.kitchen)u=Math.min(u,HEADX);if(freeSpot(G.balls,u,v,cb)){cb.x=u;cb.y=v;}}}});
})();
