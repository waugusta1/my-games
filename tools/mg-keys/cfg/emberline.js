(function(){
function bt(){return scr==='battle'&&B&&!B.busy;}
function fl(f){return{down:function(){if(B.sel<0)return;var C=CARDS[B.hand[B.sel].id];if(C.t==='u'||C.tg)playOn(f);else castNow();},when:function(){return bt()&&B.sel>=0;}};}
mgKeys({items:'#hand .card',keys:{KeyQ:fl(0),KeyW:fl(1),KeyE:fl(2),Space:{tap:'#bell',when:bt}},
  help:[['1 - 0','Pick a card from your hand'],['Q W E','Play it on the top, middle or bottom floor'],['Space','Ring the bell (end turn)']]});
})();
