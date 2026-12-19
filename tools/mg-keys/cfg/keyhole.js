(function(){
function on(){return S&&!S.over&&!paused&&scr==='play';}
var DX=[0,1,0,-1],DY=[-1,0,1,0];
function mv(d){return{down:function(){if(S.arm){placeGadget(S.x+DX[d],S.y+DY[d]);}else act(d);},when:on,repeat:true};}
mgKeys({items:'.tool[data-g]',keys:{KeyW:mv(0),ArrowUp:mv(0),KeyD:mv(1),ArrowRight:mv(1),KeyS:mv(2),ArrowDown:mv(2),KeyA:mv(3),ArrowLeft:mv(3),
  Space:{down:function(){act(4);},when:on},KeyX:{down:function(){act(4);},when:on}},
  help:[['W A S D','Sneak one tile (arrows too)'],['Space X','Wait a turn'],['1 - 0','Arm a gadget, then press a direction to place it next to you']]});
})();
