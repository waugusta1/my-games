(function(){var on=function(){return window.SS&&SS.on();},f3=function(){return window.SS&&SS.f3();},any=function(){return on()||f3();},
h=function(k,m){return{when:any,down:function(){if(f3())SS.F3.hk.add(m);else SS.hold(k,true);},up:function(){SS.F3.hk.delete(m);SS.hold(k,false);}};},f=function(m){return{when:f3,down:function(){SS.F3.hk.add(m);},up:function(){SS.F3.hk.delete(m);}};},t=function(g,r){return{when:on,down:g,repeat:r};},b=function(g){return{when:f3,down:g};},two=function(a,c){return{when:any,down:function(){f3()?c():a();}};};
mgKeys({keys:{ArrowLeft:h('l','la'),KeyA:h('l','l'),ArrowRight:h('r','ra'),KeyD:h('r','r'),ArrowUp:h('u','ua'),KeyW:h('u','f'),ArrowDown:h('d','da'),KeyS:h('d','b'),
Space:f('u'),ShiftLeft:f('d'),ShiftRight:f('d'),KeyR:b(function(){SS.btn('#f3v');}),KeyT:b(function(){SS.btn('#f3t');}),KeyM:b(function(){SS.btn('#f3b');}),
KeyV:two(function(){SS.btn('#fly3');},function(){SS.btn('#f3m');}),
Equal:t(function(){SS.z(1.6);},true),Minus:t(function(){SS.z(.625);},true),Digit1:t(function(){SS.dim(0);}),Digit2:t(function(){SS.dim(-1);}),Digit3:t(function(){SS.dim(1);}),
KeyF:t(function(){SS.btn('#find');}),KeyL:t(function(){SS.btn('#layers');}),KeyG:t(function(){SS.btn('#goto');}),KeyU:t(function(){SS.btn('#cutb');}),KeyP:t(function(){SS.btn('#pin');}),KeyB:t(function(){SS.btn('#save');})},
esc:function(){return SS.esc();},
help:[['Arrows or WASD','Move the map'],['+ and -','Zoom'],['1, 2, 3','Overworld, Nether, End'],['F','Find'],['L','Layers'],['G','Go to coordinates'],['U','Look underground'],['P','Pin the middle'],['B','Save the seed'],['V','Fly in 3D'],['In 3D: WASD, Space, Shift','Move, up, down'],['In 3D: mouse drag or arrows','Look around'],['In 3D: V, R, T, M','Walk or fly, speed, time of day, back to the map']]});})();
