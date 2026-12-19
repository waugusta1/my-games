(function(){
var U=['KeyW','ArrowUp'],D=['KeyS','ArrowDown'],Lf=['KeyA','ArrowLeft'],Rt=['KeyD','ArrowRight'];
mgKeys({keys:{KeyW:{down:function(){}},ArrowUp:{down:function(){}},KeyS:{down:function(){}},ArrowDown:{down:function(){}},KeyA:{down:function(){}},ArrowLeft:{down:function(){}},KeyD:{down:function(){}},ArrowRight:{down:function(){}},
  Space:{down:function(){if(mgKeys.shown('#swC'))mgKeys.tap('#swC');else if(mgKeys.shown('#throwB'))mgKeys.tap('#throwB');},when:function(){return mgKeys.shown('#swC')||mgKeys.shown('#throwB');}},
  KeyJ:{tap:'#swC'},KeyK:{tap:'#swP'},KeyT:{tap:'#throwB'}},
  help:[['W A S D','Move your bat spot, or aim the pitch'],['\u2191 \u2190 \u2193 \u2192','Same, with the arrows'],['Space J','Contact swing, or throw (press to start the meter, again to let go)'],['K','Power swing'],['T','Throw']]});
mgKeys.every(function(dt){if(typeof G==='undefined'||!G||paused)return;var dx=(mgKeys.any(Rt)?1:0)-(mgKeys.any(Lf)?1:0),dy=(mgKeys.any(U)?1:0)-(mgKeys.any(D)?1:0);if(!dx&&!dy)return;var sp=2.4*dt;
  if(mineBat()&&L.phase!=='aim'){PCI.x=clamp(PCI.x+dx*sp,-1.5,1.5);PCI.y=clamp(PCI.y+dy*sp,1,4.2);}
  else if(L.aim&&L.phase==='aim'&&!meter){L.aim.x=clamp(L.aim.x+dx*sp,-1.6,1.6);L.aim.y=clamp(L.aim.y+dy*sp,.9,4.3);}});
})();
