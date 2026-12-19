(function(){
function play(){return ST==='play'&&G&&$('ov').hidden;}
function act(dx,dy){return{down:function(){if(!play()||!G.alive||busy)return;route=null;if(aiming){aiming=false;}playerAct(dx,dy);},when:play,repeat:true};}
function near(){var P=G.P,best=null,bd=1e9;G.mons.forEach(function(m){if(m.hp>0&&canSee(m.x,m.y)){var d=dist(m,P);if(d<bd){bd=d;best=m;}}});return best;}
mgKeys({keys:{
  KeyW:act(0,-1),ArrowUp:act(0,-1),KeyS:act(0,1),ArrowDown:act(0,1),KeyA:act(-1,0),ArrowLeft:act(-1,0),KeyD:act(1,0),ArrowRight:act(1,0),
  KeyQ:act(-1,-1),KeyE:act(1,-1),KeyZ:act(-1,1),KeyC:act(1,1),
  Space:{down:function(){if(!G.alive||busy)return;var P=G.P;aiming=false;route=null;if(G.stairs.x===P.x&&G.stairs.y===P.y&&G.stairs.open)descend();else{endTurn();log('You wait and listen.','#cfc0a0');}},when:play},
  KeyF:{down:function(){if(!G.alive||busy)return;if(aiming){var m=near();if(m)skillAt(m);else aiming=false;}else useSkill();},when:play},
  KeyI:{down:function(){aiming=false;openInv();},when:play},
  KeyT:{down:function(){var P=G.P;if(G.merchant&&dist(G.merchant,P)<=1)openShop();},when:play},
  Escape:{down:function(){pauseMenu();},when:play}},
  help:[['W A S D','Step or attack (arrows work too)'],['Q E Z C','Step diagonally'],['Space','Wait a turn, or go down the stairs when standing on them'],['F','Use your skill (press F again to aim it at the nearest enemy)'],['I','Inventory'],['T','Trade with the merchant next to you']]});
})();
