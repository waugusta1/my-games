(function(){
function mover(i,keys){return{up:keys[0],down:keys[1],left:keys[2],right:keys[3],fn:function(dx,dy){if(!cur||!cur.m||!cur.m.humans[i])return;var inp=cur.m.input[i];var l=Math.hypot(dx,dy);
  if(!l){inp.mx=0;inp.mz=0;inp.mag=0;return;}inp.mx=dx/l;inp.mz=dy/l;inp.mag=mgKeys.any(keys[4])?1:0.82;}};}
var P1=[['KeyW'],['KeyS'],['KeyA'],['KeyD'],['ShiftLeft']],P2=[['ArrowUp'],['ArrowDown'],['ArrowLeft'],['ArrowRight'],['ShiftRight']];
var s1=mover(0,P1),s2=mover(1,P2);
mgKeys({sticks:[s1,s2]});
// refresh the sprint speed while a move key is held
mgKeys.every(function(){[s1,s2].forEach(function(s,i){if(s._on){var dx=0,dy=0,k=i?P2:P1;if(mgKeys.any(k[2]))dx--;if(mgKeys.any(k[3]))dx++;if(mgKeys.any(k[0]))dy--;if(mgKeys.any(k[1]))dy++;s.fn(dx,dy);}});});
function b(i,n){return{hold:'#b'+i+n};}
mgKeys({keys:{ShiftLeft:{down:function(){}},ShiftRight:{down:function(){}},
  KeyJ:b(0,'pass'),KeyK:b(0,'shoot'),Space:{hold:'#b0shoot',when:function(){return mgKeys.shown('#b0shoot');}},KeyL:b(0,'through'),KeyI:b(0,'lob'),
  Comma:b(1,'pass'),Period:b(1,'shoot'),Semicolon:b(1,'through'),Quote:b(1,'lob')},
  help:[['W A S D','Run (player 1)'],['Shift','Sprint'],['J','Pass / Switch'],['K Space','Shoot / Tackle (hold to power up)'],['L','Through ball / Press'],['I','Lob, cross / Slide'],
    ['\u2191 \u2190 \u2193 \u2192','Run (player 2 in 2-player)'],[', . ; \'','Player 2: pass, shoot, through, lob'],['Right Shift','Player 2 sprint']]});
})();
