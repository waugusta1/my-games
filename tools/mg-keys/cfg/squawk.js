(function(){
function on(){return typeof S!=='undefined'&&S&&!G.paused&&G.mode==='play';}
function P(){return sel&&S.planes.find(function(q){return q.id===sel;});}
function air(){var p=P();return p&&p.st==='air'&&!p.nordo?p:null;}
function cyc(d){var ids=S.planes.filter(function(p){return p.st==='air'||p.st==='gnd'||p.st==='hold';}).map(function(p){return p.id;});if(!ids.length)return;var i=ids.indexOf(sel);i=(i+d+ids.length)%ids.length;select(ids[i]);}
function hdg(d){var p=air();if(!p||p.mode==='loc')return;var cur=(p.mode==='hdg'||p.mode==='hold')?p.th:p.hdg;cmdHdg(p,cur+d);}
mgKeys({items:'#bay .strip[data-id]',keys:{
  Tab:{down:function(e){cyc(e&&e.shiftKey?-1:1);},when:on,repeat:true},BracketRight:{down:function(){cyc(1);},when:on},BracketLeft:{down:function(){cyc(-1);},when:on},
  ArrowLeft:{down:function(){hdg(-10);},when:on,repeat:true},ArrowRight:{down:function(){hdg(10);},when:on,repeat:true},
  ArrowUp:{down:function(){var p=air();if(p)cmdAlt(p,1000);},when:on,repeat:true},ArrowDown:{down:function(){var p=air();if(p)cmdAlt(p,-1000);},when:on,repeat:true},
  Equal:{down:function(){var p=air();if(p)cmdSpd(p,10);},when:on},Minus:{down:function(){var p=air();if(p)cmdSpd(p,-10);},when:on}},
  help:[['1 - 0','Pick a flight strip'],['Tab [ ]','Next or previous plane'],['\u2190 \u2192','Turn the picked plane 10\u00b0'],['\u2191 \u2193','Climb or descend 1,000 ft'],['+ -','Speed up or slow down'],['Mouse','Drag a plane to give a heading, fix or runway']]});
})();
