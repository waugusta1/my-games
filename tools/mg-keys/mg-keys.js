(function(){
if(window.mgKeys)return;
/* ---------- My Games keyboard layer ----------
   Esc: close / back / resume / pause.  Enter (and Space unless the game uses it): main button.
   Other visible buttons get a letter or number badge (only shown after a key is pressed, hidden again on touch).
   ? opens the controls list. Games add their own keys with mgKeys({...}). */
var SID=9001,capd={};
try{var EP=Element.prototype,sc=EP.setPointerCapture,rc=EP.releasePointerCapture,hc=EP.hasPointerCapture;
  EP.setPointerCapture=function(id){if(id>=SID&&id<SID+60){capd[id]=this;return;}try{return sc.call(this,id);}catch(e){}};
  EP.releasePointerCapture=function(id){if(id>=SID&&id<SID+60){delete capd[id];return;}try{return rc.call(this,id);}catch(e){}};
  EP.hasPointerCapture=function(id){if(id>=SID&&id<SID+60)return capd[id]===this;try{return hc.call(this,id);}catch(e){return false;}};}catch(e){}
var C={keys:{},help:[],items:null,letters:true,space:true,ignore:null,enter:null,esc:null,pause:null,sticks:[]};
var kb=false,held={},assign=new Map(),byKey={},layer=null,helpEl=null,tick=0,toastDone=false;
window.mgKeys=function(o){o=o||{};for(var k in o){if(k==='keys'){for(var q in o.keys)C.keys[q]=o.keys[q];}else if(k==='stick'){C.sticks.push(o.stick);}else if(k==='sticks'){C.sticks=C.sticks.concat(o.sticks);}else C[k]=o[k];}
  C.sticks.forEach(function(s){(s.up||[]).concat(s.down||[],s.left||[],s.right||[]).forEach(function(c){reserved[c]=1;});});
  for(var c in C.keys)reserved[c]=1;};
var reserved={};
var NAMES={Space:'Space',Enter:'Enter',Escape:'Esc',ShiftLeft:'Shift',ShiftRight:'Shift',ArrowUp:'\u2191',ArrowDown:'\u2193',ArrowLeft:'\u2190',ArrowRight:'\u2192',Tab:'Tab',Backquote:'`',Comma:',',Period:'.',Slash:'/',Semicolon:';',Quote:"'",BracketLeft:'[',BracketRight:']',Minus:'-',Equal:'='};
function keyName(c){return NAMES[c]||(c.indexOf('Key')===0?c.slice(3):c.indexOf('Digit')===0?c.slice(5):c);}
mgKeys.name=keyName;
/* ---------- finding things on screen ---------- */
function $$(s){try{return Array.prototype.slice.call(document.querySelectorAll(s));}catch(e){return[];}}
function rectOf(el){var r=el.getBoundingClientRect();return r;}
function shown(el){if(!el||!el.isConnected||el.disabled||el.hidden)return false;if(el.closest&&el.closest('[hidden],[inert]'))return false;
  var r=rectOf(el);if(r.width<4||r.height<4||r.bottom<0||r.right<0||r.top>innerHeight||r.left>innerWidth)return false;
  var cs=getComputedStyle(el);if(cs.visibility==='hidden'||cs.pointerEvents==='none'||+cs.opacity<0.05)return false;
  var pts=[[.5,.5],[.25,.3],[.75,.7],[.2,.8],[.8,.2]];
  for(var i=0;i<pts.length;i++){var x=r.left+r.width*pts[i][0],y=r.top+r.height*pts[i][1];if(x<0||y<0||x>=innerWidth||y>=innerHeight)continue;
    var h=document.elementFromPoint(x,y);if(h&&(h===el||el.contains(h)||(layer&&layer.contains(h))))return true;}
  return false;}
mgKeys.shown=function(s){var e=typeof s==='string'?document.querySelector(s):s;return shown(e);};
function first(s){if(typeof s==='function')return s();var a=$$(s);for(var i=0;i<a.length;i++)if(shown(a[i]))return a[i];return null;}
function label(el){var t=(el.getAttribute('aria-label')||'').trim();var tx=(el.innerText||el.textContent||'').replace(/\s+/g,' ').trim();if(window.mgEn){t=mgEn(t);tx=mgEn(tx);}if(tx&&tx.length<=40)return tx;return t||tx.slice(0,40)||el.title||'';}
/* ---------- fake taps ---------- */
function ev(type,el,x,y,o){o=o||{};var P=type.indexOf('pointer')===0;var init={bubbles:true,cancelable:true,composed:true,clientX:x,clientY:y,screenX:x,screenY:y,button:0,buttons:o.buttons==null?(type==='pointerup'||type==='mouseup'||type==='click'?0:1):o.buttons,view:window};
  if(P){init.pointerId=o.id||1;init.pointerType=o.pt||'mouse';init.isPrimary=true;init.width=1;init.height=1;init.pressure=init.buttons?0.5:0;}
  var E=P&&window.PointerEvent?new PointerEvent(type,init):new MouseEvent(type,init);(el||document.body).dispatchEvent(E);return E;}
function centre(el){var r=rectOf(el);return[r.left+r.width/2,r.top+r.height/2];}
function hitAt(el,x,y){var h=document.elementFromPoint(x,y);return h&&(h===el||el.contains(h))?h:el;}
function tap(el){if(!el)return false;var c=centre(el),t=hitAt(el,c[0],c[1]);ev('pointerdown',t,c[0],c[1]);ev('mousedown',t,c[0],c[1]);ev('pointerup',t,c[0],c[1]);ev('mouseup',t,c[0],c[1]);
  if(t.click&&!(t.closest&&t.closest('canvas')))t.click();else ev('click',t,c[0],c[1]);flash(el);return true;}
function tapXY(x,y){var t=document.elementFromPoint(x,y)||document.body;ev('pointerdown',t,x,y);ev('mousedown',t,x,y);ev('pointerup',t,x,y);ev('mouseup',t,x,y);ev('click',t,x,y);}
mgKeys.tap=function(s){return tap(typeof s==='string'?first(s):s);};mgKeys.tapXY=tapXY;
var holds={},hid=0;
function holdDown(code,el){if(!el)return;var c=centre(el),t=hitAt(el,c[0],c[1]),id=SID+1+(hid++%50);holds[code]={t:t,x:c[0],y:c[1],el:el,id:id};ev('pointerdown',t,c[0],c[1],{id:id,pt:'touch'});ev('mousedown',t,c[0],c[1]);el.classList.add('mgk-on');}
function holdUp(code){var h=holds[code];if(!h)return;delete holds[code];ev('pointerup',h.t,h.x,h.y,{id:h.id,pt:'touch',buttons:0});ev('mouseup',h.t,h.x,h.y);if(h.el)h.el.classList.remove('mgk-on');}
mgKeys.hold=function(code,s){holdDown(code,typeof s==='string'?first(s):s);};mgKeys.release=holdUp;
mgKeys.ev=ev;
/* ---------- joystick emulation ---------- */
function stickTick(){C.sticks.forEach(function(s){var dx=0,dy=0,any=function(a){return(a||[]).some(function(c){return held[c];});};
  if(any(s.left))dx--;if(any(s.right))dx++;if(any(s.up))dy--;if(any(s.down))dy++;
  if(s.fn){var v=dx||dy;if(v||s._on){s.fn(dx,dy);s._on=!!v;}return;}
  var on=dx||dy;
  if(on&&!s._on){var g=typeof s.at==='function'?s.at():null;var el=g?null:first(s.el);if(!g&&!el)return;var r=g||(function(){var q=rectOf(el);return{x:q.left+q.width/2,y:q.top+q.height/2,r:Math.min(q.width,q.height)*0.42};})();
    s._c=r;s._t=document.elementFromPoint(r.x,r.y)||el||document.body;s._on=true;ev('pointerdown',s._t,r.x,r.y,{id:SID,pt:'touch'});}
  if(s._on){var r2=s._c,l=Math.hypot(dx,dy)||1,k=(s.amt||0.95);var x=r2.x+dx/l*r2.r*k,y=r2.y+dy/l*r2.r*k;
    if(!on){ev('pointerup',capd[SID]||s._t,r2.x,r2.y,{id:SID,pt:'touch',buttons:0});s._on=false;delete capd[SID];return;}
    if(x!==s._lx||y!==s._ly){ev('pointermove',capd[SID]||s._t,x,y,{id:SID,pt:'touch'});s._lx=x;s._ly=y;}}});}
/* ---------- choosing keys for buttons ---------- */
var ESC_RE=/^(close|back|cancel|done|resume|no|x|\u00d7|not now|nevermind|dismiss|leave|skip)\b/i,ENTER_RE=/^(play|start|continue|next|resume|go(?! back)|ok|okay|fight|begin|new\b|confirm|yes|launch|deal|ready|accept|try again|retry|serve|kick off|let'?s|let\b|career|tour|story|campaign|journey|shifts|embark|set sail|onward|spin|roll|reroll|cast|battle|end turn|descend|enter|depart|march|sail|got it|done|finish|submit|open|claim|collect)\b/i,GAMES_RE=/games/i;
function pauseBtn(){return first(C.pause||'#pauseB,#pause,#pauseBtn,[aria-label="Pause"],[aria-label="pause"],.pause,[data-pause]');}
function candidates(){var s='button,[role="button"],a[href]'+(C.extra?','+C.extra:'');var a=$$(s).filter(function(e){return !(layer&&layer.contains(e))&&!(C.ignore&&e.matches(C.ignore))&&shown(e);});
  if(helpEl)a=a.filter(function(e){return helpEl.contains(e);});return a;}
function rebuild(){var els=candidates();var used={},out=new Map();byKey={};
  function put(el,code){if(!el||out.has(el)||used[code])return false;used[code]=1;out.set(el,code);byKey[code]=el;return true;}
  for(var c in reserved){var kk=C.keys[c];if(kk&&typeof kk==='object'&&kk.when){var ok=false;try{ok=kk.when();}catch(e){}if(!ok)continue;}used[c]=1;}
  if(!helpEl){var items=C.items?$$(C.items).filter(function(e){return shown(e);}):[];
    items.slice(0,10).forEach(function(el,i){put(el,'Digit'+((i+1)%10));});}
  // Esc
  var esc=C.esc?first(C.esc):null;
  if(!esc){var cl=els.filter(function(e){var l=label(e),cn=typeof e.className==='string'?e.className:'';return !GAMES_RE.test(l)&&(ESC_RE.test(l)||/(^|[\s_-])(close|back|backb|x|closeBtn|xbtn|cls)($|[\s_-])/i.test(cn)||(!l&&/close|back/i.test(e.id||'')));});
    cl.sort(function(a,b){return z(b)-z(a)||rank(label(a))-rank(label(b));});var rs=cl.filter(function(e){return rank(label(e))===0;});if(rs.length)cl=rs.concat(cl.filter(function(e){return rs.indexOf(e)<0;}));esc=cl[0]||null;}
  if(!esc&&!helpEl)esc=pauseBtn();
  if(esc)put(esc,'Escape');
  // Enter
  var en=C.enter?first(C.enter):null;
  if(!en){var pr=els.filter(function(e){var l=label(e);return !out.has(e)&&!GAMES_RE.test(l)&&ENTER_RE.test(l);});pr.sort(function(a,b){return z(b)-z(a)||area(b)-area(a);});en=pr[0]||null;}
  if(!en){var pc=els.filter(function(e){var cn=typeof e.className==='string'?e.className:'';return !out.has(e)&&!GAMES_RE.test(label(e))&&/(^|[\s_-])(pri|primary|main|cta|gold|play|go|ok|start|accent|big)($|[\s_-])/i.test(cn);});pc.sort(function(a,b){return z(b)-z(a)||area(b)-area(a);});en=pc[0]||null;}
  if(en)put(en,'Enter');
  else if(esc&&!used.Enter&&esc!==pauseBtn()&&els.length<=2){byKey.Enter=esc;}
  // numbered buttons ("Shift 1", "Level 3", "2") use their own number
  els.forEach(function(el){if(out.has(el))return;var lb=label(el).replace(/\s+/g,' ').trim(),m=/^(?:[A-Za-z\u00c0-\u024f]+\s+)?([1-9])$/.exec(lb)||/^([1-9])[.)]?(?=\s|$)/.exec(lb);if(m)put(el,'Digit'+m[1]);});
  // letters
  els.forEach(function(el){if(out.has(el))return;var prev=assign.get(el);if(prev&&!used[prev]){put(el,prev);return;}
    if(C.letters===false)return;var l=label(el).toUpperCase().replace(/[^A-Z ]/g,' ');var ws=l.split(/\s+/).filter(Boolean),tries=[];
    ws.forEach(function(w){tries.push(w[0]);});ws.forEach(function(w){for(var i=1;i<w.length;i++)tries.push(w[i]);});
    for(var i=0;i<tries.length;i++){if(put(el,'Key'+tries[i]))return;}});
  // numbers for what is left
  var n=C.items?$$(C.items).filter(function(e){return shown(e);}).length:0;
  els.forEach(function(el){if(out.has(el))return;for(var d=n+1;d<=10;d++){if(put(el,'Digit'+(d%10)))return;}});
  assign=out;}
function z(el){var n=0,e=el;while(e&&e!==document.body){var cs=getComputedStyle(e);if(cs.position==='fixed'||cs.position==='absolute'){var zz=parseInt(cs.zIndex,10);if(zz>n)n=zz;}e=e.parentElement;}return n;}
function area(el){var r=rectOf(el);return r.width*r.height;}
function rank(l){return /^resume|^continue/i.test(l)?0:/^(close|x|\u00d7)$/i.test(l)||l===''?1:/^(close|x|\u00d7)/i.test(l)?1:/^back$/i.test(l)?2:/^(cancel|done|not now|no)\b/i.test(l)?3:/^back\b/i.test(l)?5:4;}
/* ---------- badges ---------- */
function css(){if(document.getElementById('mgk-css'))return;var st=document.createElement('style');st.id='mgk-css';
  st.textContent='#mgk{position:fixed;inset:0;pointer-events:none;z-index:2147483600}#mgk i{position:absolute;min-width:19px;height:19px;padding:0 5px;box-sizing:border-box;border-radius:6px;background:rgba(14,16,24,.88);color:#fff;font:700 11.5px/19px ui-monospace,Menlo,Consolas,monospace;text-align:center;font-style:normal;box-shadow:0 0 0 1px rgba(255,255,255,.55),0 2px 5px rgba(0,0,0,.45);letter-spacing:0;transform:translate(-30%,-35%)}#mgk i.e{background:rgba(120,24,24,.92)}#mgk i.n{background:rgba(22,84,46,.92)}'+
  '.mgk-on{filter:brightness(1.25)}#mgkh{position:fixed;inset:0;z-index:2147483640;display:grid;place-items:center;background:rgba(6,8,14,.6);font:15px/1.35 system-ui,-apple-system,sans-serif;color:#eef}#mgkh .p{position:relative;width:min(560px,92vw);max-height:86vh;overflow:auto;padding:22px 24px 18px;border-radius:16px;background:#141824;box-shadow:0 0 0 1px rgba(255,255,255,.14),0 24px 60px rgba(0,0,0,.6)}#mgkh h3{margin:0 0 4px;font:800 22px system-ui,sans-serif}#mgkh p{margin:0 0 12px;color:#aab;font-size:13.5px}#mgkh table{width:100%;border-collapse:collapse}#mgkh td{padding:6px 4px;border-top:1px solid rgba(255,255,255,.07);vertical-align:top}#mgkh td:first-child{white-space:nowrap;width:1%;padding-right:14px}#mgkh kbd{display:inline-block;min-width:22px;margin:0 3px 3px 0;padding:2px 7px;border-radius:6px;background:#252b3c;box-shadow:0 1px 0 #0a0c12,0 0 0 1px rgba(255,255,255,.18) inset;font:700 12.5px ui-monospace,Menlo,monospace;text-align:center;color:#fff}#mgkh .x{position:absolute;right:12px;top:12px;width:38px;height:38px;border:0;border-radius:10px;background:#252b3c;color:#fff;font:700 20px system-ui;cursor:pointer}#mgkh .ok{margin-top:14px;padding:10px 22px;border:0;border-radius:10px;background:#3d6cf0;color:#fff;font:700 15px system-ui;cursor:pointer}'+
  '#mgkt{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2147483630;padding:9px 16px;border-radius:12px;background:rgba(14,16,24,.9);color:#fff;font:600 14px system-ui,sans-serif;box-shadow:0 0 0 1px rgba(255,255,255,.2);pointer-events:none;transition:opacity .4s}#mgkt kbd{padding:1px 6px;border-radius:5px;background:#2c3346;font:700 12px ui-monospace,monospace}';
  (document.head||document.documentElement).appendChild(st);}
function draw(){if(!kb)return;css();if(!layer){layer=document.createElement('div');layer.id='mgk';document.body.appendChild(layer);}
  rebuild();var h='';assign.forEach(function(code,el){var r=rectOf(el);if(r.width<4)return;h+='<i class="'+(code==='Escape'?'e':code==='Enter'?'n':'')+'" style="left:'+Math.max(2,Math.round(r.left+3))+'px;top:'+Math.max(2,Math.round(r.top+3))+'px">'+keyName(code)+'</i>';});
  layer.innerHTML=h;}
function setKb(on){if(kb===on)return;kb=on;if(!on){if(layer)layer.innerHTML='';if(gEl)gEl.style.display='none';}else{draw();if(!toastDone){toastDone=true;toast('Keyboard on. Press <kbd>?</kbd> for the controls.');}}}
function toast(h){css();var t=document.createElement('div');t.id='mgkt';t.innerHTML=h;document.body.appendChild(t);setTimeout(function(){t.style.opacity='0';setTimeout(function(){t.remove();},500);},3200);}
mgKeys.toast=toast;
/* ---------- help ---------- */
function openHelp(){if(helpEl)return closeHelp();css();helpEl=document.createElement('div');helpEl.id='mgkh';var rows=C.help.map(function(r){return'<tr><td>'+r[0].split(' ').map(function(k){return'<kbd>'+k+'</kbd>';}).join('')+'</td><td>'+r[1]+'</td></tr>';}).join('');
  helpEl.innerHTML='<div class="p" role="dialog" aria-label="Keyboard controls"><button class="x" aria-label="Close">\u00d7</button><h3>Keyboard controls</h3><p>Buttons on screen show their key in a small badge.</p><table>'+rows+
  '<tr><td><kbd>Esc</kbd></td><td>Pause, close or go back</td></tr><tr><td><kbd>Enter</kbd></td><td>Main button (green badge)</td></tr><tr><td><kbd>A</kbd><kbd>1</kbd></td><td>Any button with that badge</td></tr><tr><td><kbd>?</kbd></td><td>Show or hide this list</td></tr></table><button class="ok">Got it</button></div>';
  helpEl.addEventListener('click',function(e){if(e.target===helpEl||e.target.closest('.x,.ok'))closeHelp();});
  document.body.appendChild(helpEl);if(C.onHelp)try{C.onHelp(true);}catch(e){}draw();}
function closeHelp(){if(helpEl){helpEl.remove();helpEl=null;if(C.onHelp)try{C.onHelp(false);}catch(e){}draw();}}
mgKeys.help=openHelp;
/* ---------- key handling ---------- */
function typing(t){return t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))&&!(t.type==='range'||t.type==='checkbox'||t.type==='radio'||t.type==='button');}
function onDown(e){var code=e.code||'';if(!code)return;if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(typing(e.target)){if(code==='Escape'){e.target.blur();e.preventDefault();}return;}
  var wasKb=kb;if(!e.__pad)setKb(true);
  if(e.key==='?'||(code==='Slash'&&e.shiftKey)){openHelp();e.preventDefault();return;}
  if(helpEl){if(code==='Escape'||code==='Enter'||code==='Space'){closeHelp();e.preventDefault();}return;}
  var k=C.keys[code];
  if(k&&(!k.when||k.when())){e.preventDefault();if(e.repeat&&!k.repeat)return;held[code]=1;
    if(typeof k==='string')k={tap:k};
    if(k.tap){var el=first(k.tap);if(el){tap(el);}else if(k.or)fallback(code,e);}
    else if(k.hold){if(!holds[code])holdDown(code,first(k.hold));}
    else if(k.down)k.down(e);
    stickTick();setTimeout(draw,60);return;}
  if(C.sticks.some(function(s){return[s.up,s.down,s.left,s.right].some(function(a){return a&&a.indexOf(code)>=0;});})){e.preventDefault();held[code]=1;stickTick();return;}
  if(!e.__pad)fallback(code,e);}
function fallback(code,e){if(e.repeat)return;rebuild();var el=byKey[code];
  if(!el&&code==='Space'&&C.space!==false)el=byKey.Enter;
  if(!el&&code==='NumpadEnter')el=byKey.Enter;
  if(el){e.preventDefault();tap(el);setTimeout(draw,90);setTimeout(draw,400);}}
function onUp(e){var code=e.code||'';if(!held[code])return;delete held[code];var k=C.keys[code];
  if(k){if(typeof k==='object'){if(k.hold)holdUp(code);else if(k.up)k.up(e);}}
  stickTick();}
function releaseAll(){for(var c in held){delete held[c];var k=C.keys[c];if(k&&typeof k==='object'){if(k.hold)holdUp(c);else if(k.up)try{k.up({code:c});}catch(_){}}}stickTick();}

/* ---------- grid cursor: arrows move a box over a board, Space taps (or drags) there ---------- */
var GR=[];
mgKeys.grid=function(o){o.cx=o.cx||0;o.cy=o.cy||0;GR.push(o);var mvk=o.keys||{up:['ArrowUp'].concat(o.wasd===false?[]:['KeyW']),down:['ArrowDown'].concat(o.wasd===false?[]:['KeyS']),left:['ArrowLeft'].concat(o.wasd===false?[]:['KeyA']),right:['ArrowRight'].concat(o.wasd===false?[]:['KeyD'])};
  function g(){try{return o.grid();}catch(e){return null;}}
  function mv(dx,dy){return{down:function(){var q=g();if(!q)return;if(o.nav)o.nav(dx,dy,q);else{o.cx=Math.max(0,Math.min(q.cols-1,o.cx+dx));o.cy=Math.max(0,Math.min(q.rows-1,o.cy+dy));}if(o.skip){var n=0;while(n++<q.cols*q.rows&&o.skip(o.cx,o.cy)){var nx=o.cx+dx,ny=o.cy+dy;if(nx<0||ny<0||nx>=q.cols||ny>=q.rows)break;o.cx=nx;o.cy=ny;}}
    if(o.drag&&o._down){var c=pt(q);ev('pointermove',capd[SID+59]||o._t,c[0],c[1],{id:SID+59,pt:'touch'});}if(o.move)o.move(o.cx,o.cy);gdraw();},when:function(){return !!g();},repeat:true};}
  function pt(q){if(q.at)return q.at(o.cx,o.cy);return[q.x+(o.cx+.5)*q.cw,q.y+(o.cy+.5)*q.ch];}
  var K={};mvk.up.forEach(function(c){K[c]=mv(0,-1);});mvk.down.forEach(function(c){K[c]=mv(0,1);});mvk.left.forEach(function(c){K[c]=mv(-1,0);});mvk.right.forEach(function(c){K[c]=mv(1,0);});
  (o.pick||['Space']).forEach(function(c){K[c]={when:function(){return !!g();},down:function(){var q=g();if(!q)return;var c2=pt(q);
      if(o.onPick){o.onPick(o.cx,o.cy);}
      else if(o.drag){var t=document.elementFromPoint(c2[0],c2[1])||document.body;o._t=t;o._down=1;ev('pointerdown',t,c2[0],c2[1],{id:SID+59,pt:'touch'});ev('mousedown',t,c2[0],c2[1]);}
      else tapXY(c2[0],c2[1]);setTimeout(gdraw,50);},
    up:function(){if(o.drag&&o._down){var q=g();var c2=q?pt(q):[0,0];o._down=0;ev('pointerup',capd[SID+59]||o._t,c2[0],c2[1],{id:SID+59,pt:'touch',buttons:0});ev('mouseup',o._t,c2[0],c2[1]);ev('click',o._t,c2[0],c2[1]);delete capd[SID+59];}}};});
  mgKeys({keys:K});return o;};
var gEl=null;function gdraw(){var show=false;if(kb)for(var i=0;i<GR.length;i++){var o=GR[i],q=null;try{q=o.grid();}catch(e){}if(!q)continue;
    if(o.cx>=q.cols)o.cx=q.cols-1;if(o.cy>=q.rows)o.cy=q.rows-1;var c=q.at?q.at(o.cx,o.cy):[q.x+(o.cx+.5)*q.cw,q.y+(o.cy+.5)*q.ch],w=q.bw||q.cw,h=q.bh||q.ch;
    if(!gEl){gEl=document.createElement('div');gEl.id='mgkc';gEl.style.cssText='position:fixed;z-index:2147483590;pointer-events:none;border-radius:8px;box-shadow:0 0 0 3px #ffe14d,0 0 0 5px rgba(0,0,0,.6),0 0 18px #ffe14d;transition:left .07s,top .07s;';document.body.appendChild(gEl);}
    gEl.style.left=(c[0]-w/2)+'px';gEl.style.top=(c[1]-h/2)+'px';gEl.style.width=w+'px';gEl.style.height=h+'px';gEl.style.borderRadius=(q.round?'50%':'8px');gEl.style.background=o._down?'rgba(255,225,77,.25)':'transparent';show=true;break;}
  if(gEl)gEl.style.display=show?'block':'none';}
mgKeys.gridDraw=gdraw;
/* centres of the squares of whatever board is open now (used by the controller layer) */
mgKeys.gridPoints=function(){for(var i=0;i<GR.length;i++){var o=GR[i],q=null;try{q=o.grid();}catch(e){}if(!q||q.cols*q.rows>900)continue;var L=[];for(var y=0;y<q.rows;y++)for(var x=0;x<q.cols;x++){if(o.skip&&o.skip(x,y))continue;var c=q.at?q.at(x,y):[q.x+(x+.5)*q.cw,q.y+(y+.5)*q.ch];if(c)L.push([c[0],c[1],q.bw||q.cw,q.bh||q.ch]);}return L;}return null;};
/* free pointer: arrows glide a crosshair, Space clicks there */
mgKeys.pointer=function(o){var P={x:innerWidth/2,y:innerHeight/2,on:false},el=null,mk=o.keys||['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
  function act(){try{return o.when();}catch(e){return false;}}
  var K={};mk.forEach(function(c){K[c]={down:function(){},when:act};});
  (o.pick||['Space']).forEach(function(c){K[c]={down:function(){var t=document.elementFromPoint(P.x,P.y)||document.body;ev('pointerdown',t,P.x,P.y);ev('mousedown',t,P.x,P.y);P.t=t;},up:function(){var t=P.t||document.body;ev('pointerup',t,P.x,P.y,{buttons:0});ev('mouseup',t,P.x,P.y);ev('click',t,P.x,P.y);P.t=null;},when:function(){return act()||!!P.t;}};});
  mgKeys({keys:K});
  mgKeys.every(function(dt){var a=(kb||(window.mgPadPtr&&mgPadPtr()))&&act();if(!el){el=document.createElement('div');el.id='mgkp';el.innerHTML='<svg viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="20" r="11" fill="none" stroke="#000" stroke-width="5" opacity=".55"/><circle cx="20" cy="20" r="11" fill="none" stroke="#ffe14d" stroke-width="2.6"/><path d="M20 2v10M20 28v10M2 20h10M28 20h10" stroke="#000" stroke-width="5" opacity=".55"/><path d="M20 2v10M20 28v10M2 20h10M28 20h10" stroke="#ffe14d" stroke-width="2.6"/></svg>';el.style.cssText='position:fixed;z-index:2147483595;pointer-events:none;width:40px;height:40px;margin:-20px 0 0 -20px;display:none';document.body.appendChild(el);}
    el.style.display=a?'block':'none';if(!a)return;var dx=(held[mk[3]]?1:0)-(held[mk[2]]?1:0),dy=(held[mk[1]]?1:0)-(held[mk[0]]?1:0);
    if(dx||dy){var sp=(held.ShiftLeft||held.ShiftRight?900:420)*dt,l=Math.hypot(dx,dy);P.x=Math.max(4,Math.min(innerWidth-4,P.x+dx/l*sp));P.y=Math.max(4,Math.min(innerHeight-4,P.y+dy/l*sp));
      var t=P.t||document.elementFromPoint(P.x,P.y)||document.body;ev('pointermove',t,P.x,P.y,{buttons:P.t?1:0});ev('mousemove',t,P.x,P.y,{buttons:P.t?1:0});}
    el.style.left=P.x+'px';el.style.top=P.y+'px';});
  return P;};
/* nearest point in a direction (for boards that are not a grid) */
mgKeys.near=function(pts,i,dx,dy){var a=pts[i]||pts[0];if(!a)return 0;var best=i,bs=1e18;for(var j=0;j<pts.length;j++){if(j===i||!pts[j])continue;var vx=pts[j][0]-a[0],vy=pts[j][1]-a[1],f=vx*dx+vy*dy;if(f<=2)continue;var side=Math.abs(vx*dy-vy*dx),sc=f+side*2.2;if(sc<bs){bs=sc;best=j;}}return best;};
mgKeys.pointGrid=function(o){var pts=[];return mgKeys.grid({drag:o.drag,pick:o.pick,onPick:o.onPick,wasd:o.wasd,grid:function(){pts=o.points();if(!pts||!pts.length)return null;return{cols:pts.length,rows:1,at:function(i){return pts[Math.min(i,pts.length-1)];},bw:o.size||44,bh:o.size||44,round:o.round!==false};},
  nav:function(dx,dy){this.cx=mgKeys.near(pts,Math.min(this.cx,pts.length-1),dx,dy);}});};
mgKeys.held=function(c){return !!held[c];};
mgKeys.any=function(a){for(var i=0;i<a.length;i++)if(held[a[i]])return true;return false;};
var loops=[],lt=0;function frame(t){var dt=Math.min(0.05,lt?(t-lt)/1000:0.016);lt=t;if(kb||window.mgPadOn)for(var i=0;i<loops.length;i++){try{loops[i](dt);}catch(e){if(!loops[i].__w){loops[i].__w=1;try{console.warn('mgk loop: '+e.message);}catch(_){}}}}requestAnimationFrame(frame);}
mgKeys.every=function(fn){loops.push(fn);if(loops.length===1)requestAnimationFrame(frame);};
function flash(el){try{el.classList.add('mgk-on');setTimeout(function(){el.classList.remove('mgk-on');},140);}catch(e){}}
addEventListener('keydown',onDown,true);addEventListener('keyup',onUp,true);addEventListener('blur',releaseAll);
document.addEventListener('visibilitychange',function(){if(document.hidden)releaseAll();});
addEventListener('pointerdown',function(e){if(e.isTrusted&&e.pointerType==='touch')setKb(false);},true);
setInterval(function(){if(!kb){if(window.mgPadOn&&C.sticks.length)stickTick();return;}if(!document.hidden)draw();if(GR.length)gdraw();if(C.sticks.length)stickTick();},280);
addEventListener('resize',function(){if(kb)draw();});
})();
