(function(){
var K=[{l:['KeyA'],r:['KeyD'],d:['KeyS','KeyW','Space']},{l:['ArrowLeft'],r:['ArrowRight'],d:['ArrowDown','ArrowUp','Enter']}];
function play(){return state==='play';}
var keys={};K.forEach(function(k,i){k.l.concat(k.r).forEach(function(c){keys[c]={down:function(){var j=J[i];if(j&&!j.cpu){j.aiming=true;}},when:play};});
  k.d.forEach(function(c){keys[c]={down:function(){var j=J[i];if(j&&!j.cpu){j.aiming=false;drop(j);}},when:play};});});
mgKeys({keys:keys,help:[['A D','Player 1: move the flower'],['S W Space','Player 1: drop it'],['\u2190 \u2192','Player 2: move'],['\u2193 \u2191 Enter','Player 2: drop']]});
mgKeys.every(function(dt){if(!play())return;K.forEach(function(k,i){var j=J[i];if(!j||j.cpu)return;var t=(mgKeys.any(k.r)?1:0)-(mgKeys.any(k.l)?1:0);if(t){try{if(jarCenter(i).rot)t=-t;}catch(e){}j.aim=Math.max(0,Math.min(JW,(j.aim==null?JW/2:j.aim)+t*dt*JW*0.85));}});});
})();
