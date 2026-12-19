(function(){
function bt(){return typeof B!=='undefined'&&B&&!B.busy&&!B.over&&mgKeys.shown('#endB');}
function tg(k){return{down:function(){if(B.pend==null)return;var live=B.en.filter(function(e){return e.hp>0;});var e=live[k];if(!e)return;playCard(B.pend,B.en.indexOf(e));B.pend=null;renderHand();},when:function(){return bt()&&B.pend!=null;}};}
mgKeys({items:'#hand .card',keys:{KeyQ:tg(0),KeyW:tg(1),KeyE:tg(2),KeyR:tg(3),Space:{tap:'#endB',when:bt}},
  help:[['1 - 0','Play a card (cards that need a target wait for one)'],['Q W E R','Aim the waiting card at enemy 1, 2, 3 or 4 (left to right)'],['Space','End turn'],['\u2191 \u2190 \u2193 \u2192','Move the yellow pointer, Space clicks when not in battle']]});
})();
