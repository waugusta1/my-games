(function(){
function fly(){return mode==='fly'&&$('ov').hidden&&F;}
mgKeys({sticks:[{up:['KeyW','ArrowUp'],down:['KeyS','ArrowDown'],left:['KeyA','ArrowLeft'],right:['KeyD','ArrowRight'],fn:function(dx,dy){if(JOY.id!=null)return;if(!(dx||dy)||!fly()){JOY.on=false;return;}var l=Math.hypot(dx,dy);JOY.sx=200;JOY.sy=400;JOY.x=200+dx/l*80;JOY.y=400+dy/l*80;JOY.on=true;}}],
  keys:{Space:{down:function(){BTNS.fire=true;},up:function(){BTNS.fire=false;},when:fly},KeyF:{down:function(){BTNS.fire=true;},up:function(){BTNS.fire=false;},when:fly},
    ShiftLeft:{down:function(){BTNS.boost=true;},up:function(){BTNS.boost=false;},when:fly},KeyB:{down:function(){BTNS.boost=true;},up:function(){BTNS.boost=false;},when:fly},
    KeyE:{down:function(){var s=nearStation();if(s)dock(s);},when:fly},KeyM:{down:function(){openMap();},when:fly},Escape:{down:function(){pauseMenu();},when:fly}},
  help:[['W A S D','Fly: point the ship that way (arrows too)'],['Space F','Fire'],['Shift B','Boost'],['E','Dock at a nearby station'],['M','Star map']]});
})();
