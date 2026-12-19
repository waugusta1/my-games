@include _fps.js
mgKeys({keys:{
  Space:{hold:'#jump'},KeyF:{hold:'#fire'},Enter:{hold:'#fire',when:function(){return mgKeys.shown('#fire');}},KeyE:{hold:'#use'},KeyR:{hold:'#reload'},KeyQ:{hold:'#swap'},KeyH:{hold:'#heal'},
  Digit0:{tap:'#lev button[data-i="0"]'},Digit1:{tap:'#lev button[data-i="1"]'},Digit2:{tap:'#lev button[data-i="2"]'},Digit3:{tap:'#lev button[data-i="3"]'}},
  help:[['W A S D','Walk'],['\u2190 \u2192 \u2191 \u2193','Look around (or drag with the mouse)'],['F','Shoot (hold)'],['Space','Jump'],['E','Use'],['R','Reload'],['Q','Swap gun'],['H','Bandage'],['0 1 2 3','Train throttle: stop, 1, 2, 3']]});
