(function(){var ang=-Math.PI/2+0.0001,charge=false;
function on(){return scr==='battle'&&R_&&R_.battle&&!R_.battle.shot&&!R_.battle.busy&&!window.PAUSED;}
function setAim(){aim={x:LX+Math.cos(ang)*300,y:LY+Math.sin(ang)*300};}
mgKeys({keys:{ArrowLeft:{down:function(){},when:on},ArrowRight:{down:function(){},when:on},KeyA:{down:function(){},when:on},KeyD:{down:function(){},when:on},
  Space:{down:function(){if(!on())return;ang=aim?Math.atan2(aim.y-LY,aim.x-LX):Math.PI/2;setAim();charge=true;},up:function(){if(!charge)return;charge=false;if(aim&&on()){var a=aimAng();aim=null;launch(a);}},when:function(){return on()||charge;}}},
  help:[['Space','Hold to aim, let go to drop the orb'],['\u2190 \u2192 A D','Swing the aim while holding Space'],['Shift','Fine aim']]});
mgKeys.every(function(dt){if(!charge||!aim)return;var t=(mgKeys.any(['ArrowRight','KeyD'])?1:0)-(mgKeys.any(['ArrowLeft','KeyA'])?1:0);if(t){ang-=t*dt*(mgKeys.any(['ShiftLeft','ShiftRight'])?.25:1.2);ang=Math.max(.12,Math.min(Math.PI-.12,ang));setAim();}});
})();
