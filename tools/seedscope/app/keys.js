(function(){var on=function(){return window.SS&&SS.on();},h=function(k){return{when:on,down:function(){SS.hold(k,true);},up:function(){SS.hold(k,false);}};},t=function(f,r){return{when:on,down:f,repeat:r};};
mgKeys({keys:{ArrowLeft:h('l'),KeyA:h('l'),ArrowRight:h('r'),KeyD:h('r'),ArrowUp:h('u'),KeyW:h('u'),ArrowDown:h('d'),KeyS:h('d'),
Equal:t(function(){SS.z(1.6);},true),Minus:t(function(){SS.z(.625);},true),Digit1:t(function(){SS.dim(0);}),Digit2:t(function(){SS.dim(-1);}),Digit3:t(function(){SS.dim(1);}),
KeyF:t(function(){SS.btn('#find');}),KeyL:t(function(){SS.btn('#layers');}),KeyG:t(function(){SS.btn('#goto');}),KeyU:t(function(){SS.btn('#cutb');}),KeyP:t(function(){SS.btn('#pin');}),KeyB:t(function(){SS.btn('#save');})},
esc:function(){return SS.esc();},
help:[['Arrows or WASD','Move the map'],['+ and -','Zoom'],['1, 2, 3','Overworld, Nether, End'],['F','Find'],['L','Layers'],['G','Go to coordinates'],['U','Look underground'],['P','Pin the middle'],['B','Save the seed']]});})();
