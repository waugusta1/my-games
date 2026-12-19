mgKeys({
  sticks:[{up:['KeyW','ArrowUp'],down:['KeyS','ArrowDown'],left:['KeyA','ArrowLeft'],right:['KeyD','ArrowRight'],
    fn:function(dx,dy){var on=!!(dx||dy);if(on&&(G.paused||G.scene!=='drive'))on=false;var l=Math.hypot(dx,dy)||1;
      JOY.on=on;JOY.x=on?dx/l:0;JOY.y=on?dy/l:0;try{joyK.style.transform=on?'translate('+(JOY.x*60)+'px,'+(JOY.y*60)+'px)':'';}catch(e){}}}],
  keys:{
    Space:{down:function(){if(mgKeys.shown('#shockB'))mgKeys.tap('#shockB');else G.brake=true;},up:function(){G.brake=false;}},
    KeyQ:{tap:'#sirenB'},KeyE:{tap:'#sirenB'},KeyH:{tap:'#hornB'},
    KeyF:{tap:'#shockB'}
  },
  help:[['W A S D','Drive (push the way you want to go)'],['\u2191 \u2190 \u2193 \u2192','Drive too'],['Space','Brake, or Shock on the defibrillator'],['Q E','Siren on and off'],['H','Horn'],['F','Shock']]
});
