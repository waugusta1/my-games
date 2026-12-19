(function(){
function duel(){return $('ov').hidden&&ST==='duel'&&D&&!D.over;}
function plan(){return duel()&&D.phase==='plan';}
var K={};for(var i=0;i<9;i++)(function(i){K['Digit'+(i+1)]={down:function(){var n=D.me.hand.length;if(i>=n)return;var p=handPos(i,n);D.drag={cd:D.me.hand[i],x:p.x,y:p.y-120,ox:0,oy:0,sx:p.x,sy:p.y,moved:1,key:1};SFX.card&&SFX.card();},when:plan};})(i);
['KeyQ','KeyW','KeyE'].forEach(function(c,li){K[c]={down:function(){if(!D.drag||!D.drag.key)return;var cd=D.drag.cd;D.drag=null;playCard(cd,li);},when:plan};});
K.Backspace={down:function(){if(D.pend.length)unplay(D.pend[D.pend.length-1]);},when:plan};
K.Space={down:function(){D.drag=null;endTurnBtn();},when:duel};K.Escape={down:function(){if(D.drag&&D.drag.key){D.drag=null;return;}pauseMenu();},when:duel};
mgKeys({keys:K,help:[['1 - 9','Lift a card from your hand'],['Q W E','Put the lifted card in the left, middle or right lane'],['Backspace','Take back the last card you placed'],['Space','End turn / reveal'],['Esc','Drop the lifted card, or pause']]});
})();
