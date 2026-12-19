(function(){
function fight(){return $('ov').hidden&&ST==='fight'&&Q;}
function ok(){return fight()&&!busy&&Q.alive&&Q.F.hp>0;}
function type(ch){if(!ok())return;for(var i=0;i<16;i++){var t=Q.grid[i];if(!t||t.lock||Q.sel.indexOf(i)>=0)continue;var l=String(t.l||'').toUpperCase();if(l===ch||(ch==='Q'&&l==='QU')){Q.sel.push(i);SFX.tap(Q.sel.length);return;}}try{SFX.bad();}catch(e){}}
var K={};'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(function(c){K['Key'+c]={down:function(){type(c);},when:fight,repeat:true};});
K.Backspace={down:function(){if(ok()&&Q.sel.length){Q.sel.pop();SFX.scratch();}},when:fight,repeat:true};
K.Delete={down:function(){if(ok()){Q.sel=[];SFX.scratch();}},when:fight};
K.Enter={down:function(){if(ok())submit();},when:fight};
K.Space={down:function(){if(ok())scramble();},when:fight};
K.Escape={down:function(){pauseMenu();},when:fight};
[1,2,3,4].forEach(function(n){K['Digit'+n]={down:function(){if(ok()&&Q.potions[n-1])usePotion(n-1);},when:fight};});
mgKeys({keys:K,help:[['A - Z','Type a letter to pick that tile'],['Backspace','Take back the last letter'],['Delete','Clear the word'],['Enter','Cast the word'],['Space','Scramble the tiles'],['1 2 3','Drink a potion']]});
})();
