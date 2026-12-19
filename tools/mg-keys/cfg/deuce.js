(function(){
var L=['KeyA','ArrowLeft'],R=['KeyD','ArrowRight'];
function aim(){return(mgKeys.any(L)?-1:0)+(mgKeys.any(R)?1:0);}
function live(){return typeof scr!=='undefined'&&scr==='match'&&!paused&&M;}
function shot(kind){if(!live())return;var m=M;
  if(m.phase==='serve'&&m.server===0&&save.help<2){if(!m.tossing){m.tossing=true;m.toss=0;try{sfx('tick');}catch(e){}}return;}
  if(m.phase==='rally'&&save.help!==2){var a=aim();shotBuf={dx:a*90,dy:kind==='lob'?60:-140,kind:kind,t:tNow};m.me.swing=m.me.swing||0;}}
function serveHit(){if(!live())return;var m=M;if(m.phase==='serve'&&m.tossing){var peak=.72,q=Math.max(.15,Math.min(1,1-Math.abs(m.toss-peak)/.55));m.tossing=false;var a=aim();doMyServe({dx:a?a*90:0},q);}}
function key(kind){return{down:function(){shot(kind);},up:serveHit,when:live};}
mgKeys({sticks:[{up:['KeyW','ArrowUp'],down:['KeyS','ArrowDown'],left:L,right:R,fn:function(dx,dy){if(!live()||save.help!==0)return;if(stick)return;var l=Math.hypot(dx,dy);stickP=l?{x:dx/l,y:dy/l}:null;}}],
  keys:{Space:key('norm'),KeyJ:key('norm'),KeyK:key('power'),KeyL:key('lob'),KeyH:key('drop')},
  help:[['Space J','Hit. On serve: hold to toss, let go at the top'],['K','Power shot'],['L','Lob'],['H','Drop shot'],['A D \u2190 \u2192','Aim left or right (hold while you hit)'],['W A S D','Move (when running is set to manual)']]});
})();
