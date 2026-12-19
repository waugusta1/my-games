@include _fps.js
mgKeys({keys:{KeyF:{hold:'#atk'},Space:{hold:'#atk',when:function(){return mgKeys.shown('#atk');}},KeyE:{hold:'#use'},KeyL:{hold:'#lite'},KeyT:{hold:'#lite'},KeyR:{hold:'#eat'}},
  help:[['W A S D','Walk'],['\u2190 \u2192 \u2191 \u2193','Look around (or drag with the mouse)'],['F Space','Swing the axe'],['E','Use, pick up'],['T','Torch on and off'],['R','Eat']]});
