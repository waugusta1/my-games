(function(){var on=function(){return TL.on();},k=function(f,r){return{when:on,down:f,repeat:r};};
mgKeys({
  keys:{
    ArrowLeft:k(function(){TL.nudge(-6,0);},true),ArrowRight:k(function(){TL.nudge(6,0);},true),ArrowUp:k(function(){TL.nudge(0,-6);},true),ArrowDown:k(function(){TL.nudge(0,6);},true),
    Equal:k(function(){TL.scale(1.03);},true),Minus:k(function(){TL.scale(1/1.03);},true),
    BracketLeft:k(function(){TL.turn(-.026);},true),BracketRight:k(function(){TL.turn(.026);},true),
    Comma:k(function(){TL.op(-4);},true),Period:k(function(){TL.op(4);},true),
    KeyL:k(function(){TL.lock();}),KeyS:k(function(){TL.tap('#t_stick');}),KeyF:k(function(){TL.tap('#t_fit');}),KeyB:k(function(){TL.tap('#t_blink');}),
    Space:{when:on,down:function(){TL.peek(true);},up:function(){TL.peek(false);}}
  },
  esc:function(){return TL.esc();},
  help:[['Arrows','Move the picture'],['+ and -','Bigger / smaller'],['[ and ]','Turn it'],[', and .','Weaker / stronger'],['L','Lock and unlock'],['S','Stick to the paper'],['F','Fit to the paper'],['B','Blink'],['Hold Space','Peek at your drawing']]
});})();
