(function(){
function g(){return window.__fw&&__fw.G();}
function on(){var G=g();return G&&!G.paused;}
mgKeys({keys:{Space:{down:function(){__fw.strike();},when:function(){return on()&&mgKeys.shown('#zAnvil');}},KeyJ:{down:function(){__fw.strike();},when:on},
  KeyQ:{down:function(){__fw.quenchTap();},when:on},
  KeyB:{hold:'#bellows',when:on},ShiftLeft:{hold:'#bellows',when:on},
  Digit1:{tap:'#zForge0',when:on},Digit2:{tap:'#zForge1',when:on},Digit3:{tap:'#zForge2',when:on}},
  help:[['Space J','Strike the anvil'],['Q','Quench'],['B Shift','Pump the bellows (hold)'],['1 2 3','Forge slots: start an order or pull the metal out']]});
})();
