(function(){
function on(){return typeof G!=='undefined'&&G&&!G.over&&!paused;}
var nop={down:function(){},when:on};
mgKeys({keys:{KeyW:nop,KeyS:nop,ArrowLeft:nop,ArrowRight:nop,Equal:{tap:'[data-a="zin"]'},Minus:{tap:'[data-a="zout"]'},
  Digit1:{tap:'[data-a="ts1"]',when:on},Digit2:{tap:'[data-a="ts2"]',when:on},Digit4:{tap:'[data-a="ts4"]',when:on}},
  help:[['W S','Order the boat shallower or deeper'],['\u2190 \u2192','Turn the periscope'],['+ -','Zoom the plot in and out'],['1 2 4','Time speed'],['Mouse','Tap the plot to set waypoints']]});
mgKeys.every(function(dt){if(!on())return;var z=(mgKeys.held('KeyS')?1:0)-(mgKeys.held('KeyW')?1:0);if(z){var mx=depMax();G.o.ordZ=clamp((G.o.ordZ||0)+z*dt*mx*0.25,PD,crushD()*1.1);}
  var a=(mgKeys.held('ArrowRight')?1:0)-(mgKeys.held('ArrowLeft')?1:0);if(a&&G.o.scope&&typeof PZ!=='undefined'){PZ.az=wrap(PZ.az+a*dt*45);}});
})();
