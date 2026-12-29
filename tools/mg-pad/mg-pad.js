(function(){
if(window.mgPad)return;
/* ---------- My Games controller layer (Xbox and other standard pads) ----------
   Playing: each game's own map (cfg/<id>.js), the way console games do it (RT fire or gas, LT aim or brake, A jump...).
   Menus: left stick glides a pointer, D-pad jumps from button to button, A press, B back, Menu pause, View = controls card.
   See tools/mg-pad/README.md */
var PID=9101,caps={},W=window,D=document;
function mine(id){return id>=PID&&id<PID+40;}
try{var EP=Element.prototype,sc=EP.setPointerCapture,rc=EP.releasePointerCapture,hc=EP.hasPointerCapture;
  EP.setPointerCapture=function(id){if(mine(id)){caps[id]=this;return;}return sc.call(this,id);};
  EP.releasePointerCapture=function(id){if(mine(id)){delete caps[id];return;}try{return rc.call(this,id);}catch(e){}};
  EP.hasPointerCapture=function(id){return mine(id)?caps[id]===this:hc.call(this,id);};}catch(e){}
/* remember which elements listen for presses, so a button is held or tapped the right way */
var PD=new WeakSet(),CL=new WeakSet(),clist=[];
try{var ET=EventTarget.prototype,ae=ET.addEventListener;ET.addEventListener=function(t,f,o){try{if(this instanceof Element){if(t==='pointerdown'||t==='touchstart'||t==='mousedown')PD.add(this);if((t==='click'||t==='pointerdown'||t==='pointerup')&&!CL.has(this)){CL.add(this);if(clist.length<4000)clist.push(this);}}}catch(e){}return ae.call(this,t,f,o);};}catch(e){}
var N=['A','B','X','Y','LB','RB','LT','RT','VIEW','MENU','L3','R3','UP','DOWN','LEFT','RIGHT'];
var CFG=[{map:{}},{map:{}}],O={};
/* mgPad({A:['k:Space','Jump'],RT:['#fire','Fire'],ls:'wasd',rs:{look:'#c',s:1}, ...}) ; p2:{...} for a second controller */
var OPT={ls:1,rs:1,dp:1};
function take(c,o){for(var k in o){if(N.indexOf(k)>=0){var v=o[k];c.map[k]=Array.isArray(v)?{d:v[0],l:v[1]||'',g:v[2]}:{d:v,l:''};}else if(OPT[k])c[k]=o[k];}}
W.mgPad=function(o){take(CFG[0],o);if(o.p2)take(CFG[1],o.p2);['play','ui','help','extra','ignore','items','esc','enter','pause','note','speed','every','noCursor','ready','scroll','free','off','hover','lsl','rsl','tools','tools2','ptr','fresh','okA','mix'].forEach(function(k){if(k in o)O[k]=o[k];});};
/* ---------- small helpers ---------- */
function $$(s){try{return Array.prototype.slice.call(D.querySelectorAll(s));}catch(e){return[];}}
function ro(el){return el.getBoundingClientRect();}
function own(el){return el&&el.closest&&el.closest('#mgpd,#mgpc,#mgk,#mgkh,#mgpt');}
function shown(el){if(!el||!el.isConnected||el.disabled||el.hidden)return false;var r=ro(el);if(r.width<5||r.height<5||r.bottom<0||r.right<0||r.top>innerHeight||r.left>innerWidth)return false;
  var cs=getComputedStyle(el);if(cs.visibility==='hidden'||cs.pointerEvents==='none'||+cs.opacity<0.05)return false;
  var p=[[.5,.5],[.25,.3],[.75,.7],[.2,.8],[.8,.2]];for(var i=0;i<p.length;i++){var x=r.left+r.width*p[i][0],y=r.top+r.height*p[i][1];if(x<0||y<0||x>=innerWidth||y>=innerHeight)continue;var h=D.elementFromPoint(x,y);if(h&&(h===el||el.contains(h)))return true;}return false;}
function first(s){if(typeof s!=='string')return s;var a=$$(s);for(var i=0;i<a.length;i++)if(shown(a[i]))return a[i];return null;}
mgPad.shown=function(s){return typeof s==='string'?!!first(s):shown(s);};
function label(el){var a=(el.getAttribute('aria-label')||'').trim(),t=(el.innerText||el.textContent||'').replace(/\s+/g,' ').trim();if(W.mgEn){a=mgEn(a);t=mgEn(t);}return t&&t.length<=40?t:(a||t.slice(0,40)||el.title||'');}
function tr(s){try{return W.mgTr?mgTr(s):s;}catch(e){return s;}}
/* ---------- fake touches and keys ---------- */
function pe(type,el,x,y,id,b){var o={bubbles:true,cancelable:true,composed:true,clientX:x,clientY:y,screenX:x,screenY:y,button:type==='pointermove'?-1:0,buttons:b==null?1:b,pointerId:id||PID,pointerType:'touch',isPrimary:true,width:20,height:20,pressure:b===0?0:.5,view:W};
  var e;try{e=new PointerEvent(type,o);}catch(_){e=new MouseEvent(type,o);}e.__pad=1;var t=caps[id||PID]||el||D.body;if(t&&t.isConnected===false)t=D.body;t.dispatchEvent(e);if(type==='pointerup'||type==='pointercancel')delete caps[id||PID];return e;}
function me(type,el,x,y,b){var e=new MouseEvent(type,{bubbles:true,cancelable:true,composed:true,clientX:x,clientY:y,button:0,buttons:b==null?1:b,view:W,detail:1});e.__pad=1;(el||D.body).dispatchEvent(e);}
function mid(el){var r=ro(el);return[Math.max(2,Math.min(innerWidth-2,r.left+r.width/2)),Math.max(2,Math.min(innerHeight-2,r.top+r.height/2))];}
function hit(el,x,y){var h=D.elementFromPoint(x,y);return h&&(h===el||el.contains(h))?h:el;}
var tid=0;
function tap(el){if(!el)return;var c=mid(el),t=hit(el,c[0],c[1]),id=PID+20+(tid++%10);pe('pointerdown',t,c[0],c[1],id);me('mousedown',t,c[0],c[1]);pe('pointerup',t,c[0],c[1],id,0);me('mouseup',t,c[0],c[1],0);if(t.isConnected!==false)me('click',t,c[0],c[1],0);}
mgPad.tap=function(s){tap(first(s));};
mgPad.tapXY=function(x,y){var t=D.elementFromPoint(x,y)||D.body,id=PID+20+(tid++%10);pe('pointerdown',t,x,y,id);me('mousedown',t,x,y);pe('pointerup',t,x,y,id,0);me('mouseup',t,x,y,0);me('click',t,x,y,0);};
function listens(el){for(var e=el;e&&e!==D.body&&e!==D.documentElement;e=e.parentElement){if(PD.has(e)||e.onpointerdown||e.ontouchstart||e.onmousedown)return true;if(e!==el&&CL.has(e)&&(ro(e).width>innerWidth*.7))break;}return false;}
var KN={Space:' ',Enter:'Enter',Escape:'Escape',ShiftLeft:'Shift',ShiftRight:'Shift',ControlLeft:'Control',Tab:'Tab',Backspace:'Backspace',Comma:',',Period:'.',Slash:'/',Quote:"'",Semicolon:';',BracketLeft:'[',BracketRight:']',Minus:'-',Equal:'='};
var kc={};
function key(code,on){var n=kc[code]||0;kc[code]=n=Math.max(0,n+(on?1:-1));if(on?n!==1:n!==0)return;var k=KN[code]||(code.indexOf('Key')===0?code.slice(3).toLowerCase():code.indexOf('Digit')===0?code.slice(5):code);
  var e=new KeyboardEvent(on?'keydown':'keyup',{code:code,key:k,bubbles:true,cancelable:true,composed:true,shiftKey:!!kc.ShiftLeft});e.__pad=1;(D.body||D).dispatchEvent(e);}
function again(code){var k=KN[code]||(code.indexOf('Key')===0?code.slice(3).toLowerCase():code);var e=new KeyboardEvent('keydown',{code:code,key:k,bubbles:true,cancelable:true,composed:true,repeat:!O.fresh});e.__pad=1;(D.body||D).dispatchEvent(e);}
/* step through a row of tools or weapons */
var cycI={};
mgPad.cyc=function(sel,d){var a=$$(sel).filter(function(e){return shown(e)&&!/(^|\s)(lock|locked|empty|lk)(\s|$)/.test(clsn(e));});if(!a.length)return;var i=-1;a.forEach(function(e,k){if(/(^|\s)(on|sel|active|cur|act|picked|eq)(\s|$)/.test(clsn(e))||e.getAttribute('aria-pressed')==='true'||e.getAttribute('aria-selected')==='true')i=k;});if(i<0)i=cycI[sel]==null?(d>0?-1:0):Math.min(cycI[sel],a.length-1);var n=(i+d+a.length)%a.length;cycI[sel]=n;tap(a[n]);try{a[n].scrollIntoView({block:'nearest',inline:'nearest'});}catch(e){}};
/* hold to charge, let go to shoot: a small power bar */
var chg=null;
mgPad.charge=function(fn,o){o=o||{};return{down:function(){chg={t:performance.now(),o:o};css();var b=D.createElement('div');b.id='mgpw';b.style.cssText='position:fixed;left:50%;bottom:'+(o.b||'16%')+';width:260px;height:20px;margin-left:-130px;border-radius:11px;background:rgba(10,14,22,.8);box-shadow:0 0 0 2px rgba(255,255,255,.75);z-index:2147483600;pointer-events:none;overflow:hidden';var z=o.zone||[.62,.78];b.innerHTML='<div style="position:absolute;top:0;bottom:0;left:'+z[0]*100+'%;width:'+(z[1]-z[0])*100+'%;background:#37d073"></div><i style="position:absolute;top:0;bottom:0;left:0;width:5px;background:#fff;box-shadow:0 0 0 2px #0b1018"></i>';D.body.appendChild(b);chg.b=b;(function f(){if(!chg||chg.b!==b)return;chg.v=val();b.lastChild.style.left='calc('+chg.v*100+'% - 2px)';requestAnimationFrame(f);})();function val(){var u=((performance.now()-chg.t)/(o.ms||1000))%2;return u>1?2-u:u;}},
  up:function(){if(!chg)return;var v=chg.v||0;chg.b.remove();chg=null;fn(v);}};};
/* a real swipe, spread over time so games can measure its speed */
mgPad.swipe=function(el,x0,y0,dx,dy,ms){var id=PID+34,t0=performance.now();el=first(el)||D.elementFromPoint(x0,y0);pe('pointerdown',el,x0,y0,id);(function f(){var u=Math.min(1,(performance.now()-t0)/ms);pe('pointermove',el,x0+dx*u,y0+dy*u,id);if(u<1)setTimeout(f,8);else pe('pointerup',el,x0+dx,y0+dy,id,0);})();};
mgPad.key=key;mgPad.press=function(c){key(c,true);setTimeout(function(){key(c,false);},60);};
/* ---------- pressing a mapped button ---------- */
var act={};/* what each held button is doing, by controller */
function down(slot,m){var d=m.d;if(typeof d==='function')d=d(true);if(d&&typeof d==='object'&&!(d instanceof Element)){if(d.down)d.down();act[slot]={up:d.up};return;}
  if(d instanceof Element||(typeof d==='string'&&d.indexOf('k:')!==0)){var mode='';if(typeof d==='string'&&(d[0]==='!'||d[0]==='~')){mode=d[0];d=d.slice(1);}var el=first(d);if(!el)return;
    if(mode==='!'||(mode!=='~'&&!listens(el))){tap(el);return;}
    var c=mid(el),t=hit(el,c[0],c[1]),id=PID+2+(tid++%16);act[slot]={t:t,x:c[0],y:c[1],id:id};pe('pointerdown',t,c[0],c[1],id);me('mousedown',t,c[0],c[1]);return;}
  if(typeof d==='string'){var ks=d.slice(2).split('+');act[slot]={k:ks};ks.forEach(function(c){key(c,true);});}}
function up(slot){var a=act[slot];if(!a)return;delete act[slot];if(a.up)a.up();if(a.k)a.k.forEach(function(c){key(c,false);});if(a.t){pe('pointerup',a.t,a.x,a.y,a.id,0);me('mouseup',a.t,a.x,a.y,0);if(a.t.isConnected)me('click',a.t,a.x,a.y,0);}}
function dropAll(){for(var s in act)up(s);[0,1].forEach(function(p){stick(p,'ls',0,0,0,true);stick(p,'rs',0,0,0,true);});}
/* ---------- sticks while playing ---------- */
var ST={};
var SETS={wasd:['KeyW','KeyS','KeyA','KeyD'],arrows:['ArrowUp','ArrowDown','ArrowLeft','ArrowRight']};
function stick(p,w,x,y,dt,rel){var c=CFG[p][w],q=p+w,s=ST[q]||(ST[q]={});if(!c)return;if(typeof c==='function'){if(x||y||s.fn){c(x,y,dt);s.fn=!!(x||y);}return;}
  if(c==='float')c={at:function(){return{x:innerWidth*.17,y:innerHeight*.66,r:56};}};if(typeof c==='string'&&SETS[c])c={keys:SETS[c]};else if(Array.isArray(c))c={keys:c};
  if(typeof c==='string')c={joy:c};
  if(c.when&&!c.when())x=y=0;
  if(c.keys){var a=[y<-.42,y>.42,x<-.42,x>.42];if(c.pwm){s.ph=((s.ph||0)+dt/.085)%1;a[2]=x<-.06&&Math.abs(x)*1.12>s.ph;a[3]=x>.06&&Math.abs(x)*1.12>s.ph;if(c.pwm===2){a[0]=y<-.06&&Math.abs(y)*1.12>s.ph;a[1]=y>.06&&Math.abs(y)*1.12>s.ph;}}if(c.one&&(a[0]||a[1])&&(a[2]||a[3])){if(Math.abs(x)>Math.abs(y))a[0]=a[1]=false;else a[2]=a[3]=false;}s.k=s.k||[0,0,0,0];for(var i=0;i<4;i++)if(!!a[i]!==!!s.k[i]&&c.keys[i]){s.k[i]=a[i];key(c.keys[i],a[i]);s.rt=0;}if(c.rep&&s.k.some(Boolean)){s.rt=(s.rt||0)+dt*1000;if(s.rt>c.rep*(s.rf?1:1.7)){s.rt=0;s.rf=1;for(i=0;i<4;i++)if(s.k[i])again(c.keys[i]);}}else s.rf=0;return;}
  if(c.joy||c.at){var id=PID+36+(w==='rs'?1:0)+p*2,on=x||y;
    if(on&&!s.on){var g=c.at?c.at():null,el;if(!g){el=first(c.joy);if(!el)return;var r=ro(el);g={x:r.left+r.width/2,y:r.top+r.height/2,r:c.r||Math.min(r.width,r.height)*.42};}if(!g)return;s.g=g;s.t=g.el||(el?hit(el,g.x,g.y):D.elementFromPoint(g.x,g.y))||D.body;s.on=true;pe('pointerdown',s.t,g.x,g.y,id);}
    if(s.on){if(!on){pe('pointerup',s.t,s.g.x,s.g.y,id,0);s.on=false;return;}
      var nx=s.g.x+x*s.g.r,ny=s.g.y+y*s.g.r;if(Math.abs(nx-(s.lx||0))>.4||Math.abs(ny-(s.ly||0))>.4){s.lx=nx;s.ly=ny;pe('pointermove',s.t,nx,ny,id);}}return;}
  if(c.look){var id2=PID+36+(w==='rs'?1:0)+p*2,on2=x||y;
    if(on2&&!s.on){var el2=first(c.look)||D.querySelector(c.look);if(!el2)return;s.x=innerWidth*(c.fx||.72);s.y=innerHeight*(c.fy||.42);s.t=c.el?el2:(D.elementFromPoint(s.x,s.y)||el2);if(c.force!==false)s.t=el2;s.on=true;s.n=0;pe('pointerdown',s.t,s.x,s.y,id2);}
    if(s.on){if(!on2){pe('pointerup',s.t,s.x,s.y,id2,0);s.on=false;return;}
      var k=(c.s||1)*SENS()*dt,ax=x*Math.abs(x),ay=y*Math.abs(y)*(INV()?-1:1);s.x+=ax*620*k;s.y+=ay*420*k*(c.sy||1);pe('pointermove',s.t,s.x,s.y,id2);
      if(c.wrap&&(s.x<innerWidth*.5||s.x>innerWidth*.98||s.y<30||s.y>innerHeight-30)){pe('pointerup',s.t,s.x,s.y,id2,0);s.on=false;}}}}
/* ---------- settings kept for every game ---------- */
var set={s:1,i:0,v:1,g:1};try{var q0=JSON.parse(localStorage.getItem('mg_pad')||'null');if(q0)for(var k0 in q0)set[k0]=q0[k0];}catch(e){}
function keep(){try{localStorage.setItem('mg_pad',JSON.stringify(set));}catch(e){}}
function SENS(){return set.s||1;}function INV(){return !!set.i;}
mgPad.set=set;mgPad.sens=SENS;mgPad.inv=INV;
/* ---------- rumble ---------- */
var last=null,rumT=0;
function rumble(ms,k){if(!set.v||!last||!on)return;try{var g=navigator.getGamepads()[last.index],v=g&&(g.vibrationActuator||(g.hapticActuators&&g.hapticActuators[0]));if(!v)return;ms=Math.min(600,Math.max(30,ms));if(v.playEffect){var r=v.playEffect('dual-rumble',{duration:ms,startDelay:0,strongMagnitude:k||Math.min(1,.25+ms/250),weakMagnitude:Math.min(1,.35+ms/300)});if(r&&r.catch)r.catch(function(){});}else if(v.pulse)v.pulse(k||.6,ms);}catch(e){}}
mgPad.rumble=rumble;
try{var nv=navigator.vibrate&&navigator.vibrate.bind(navigator);var vb=function(p){try{var ms=Array.isArray(p)?p.reduce(function(a,b){return a+b;},0):+p;if(on){if(ms)rumble(ms);return true;}}catch(e){}return nv?nv(p):false;};Object.defineProperty(navigator,'vibrate',{configurable:true,value:vb});}catch(e){}
/* ---------- finding buttons on screen ---------- */
var ESC_RE=/^(close|back|cancel|done|resume|no|x|\u00d7|not now|nevermind|dismiss|leave|skip|keep playing|return)\b/i,ENTER_RE=/^(play|start|continue|next|resume|go(?! back)|ok|okay|fight|begin|new\b|confirm|yes|launch|deal|ready|accept|try again|retry|again|serve|kick off|let'?s|let\b|career|tour|story|campaign|journey|shifts|embark|set sail|onward|spin|roll|reroll|cast|battle|end turn|descend|enter|drive|drop in|tee|hop\b|defend|ski\b|ride|wake up|new voyage|new run|depart|march|sail|got it|done|finish|submit|open|claim|collect|tap to|light the|take)\b/i,GAMES_RE=/games/i;
function pauseBtn(){return first(O.pause||'#pauseB,#pause:not(:has(button)),#pauseBtn,#pauseb,#bPause,#btnPause,[aria-label="Pause"],[aria-label="pause"],[aria-label="Pause game"],.pause:not(:has(button)),[data-pause],[data-a="pause"],[data-act="pause"]');}
mgPad.pauseBtn=pauseBtn;
var SEL='button,[role="button"],[role="tab"],a[href],input:not([type=hidden]),select,textarea,[data-act],[onclick]';
function targets(){var a=$$(SEL+(O.extra?','+O.extra:'')),seen=new Set(a);clist=clist.filter(function(e){return e.isConnected||Math.random()<.98;});clist.forEach(function(e){if(!seen.has(e)&&e.isConnected&&e.tagName!=='CANVAS'){seen.add(e);a.push(e);}});
  $$('body *').forEach(function(e){if(!seen.has(e)&&(e.onclick||e.onpointerdown)&&e.tagName!=='CANVAS'){seen.add(e);a.push(e);}});
  var S=innerWidth*innerHeight;a=a.filter(function(e){if(own(e)||(O.ignore&&e.matches(O.ignore)))return false;if(cardEl)return false;var r=ro(e);if(r.width*r.height>S*.55)return false;return shown(e);});
  var set2=new Set(a),drop=new Set();a.forEach(function(e){for(var p=e.parentElement;p&&p!==D.body;p=p.parentElement)if(set2.has(p)){if(p.matches('button,a,[role="button"]')){if(!e.matches('button,a,input,select'))drop.add(e);}else drop.add(p);}});
  return a.filter(function(e){return !drop.has(e);});}
function gridPts(){try{return W.mgKeys&&mgKeys.gridPoints?mgKeys.gridPoints():null;}catch(e){return null;}}
function z(el){var n=0,e=el;while(e&&e!==D.body){var cs=getComputedStyle(e);if(cs.position!=='static'){var zz=parseInt(cs.zIndex,10);if(zz>n)n=zz;}e=e.parentElement;}return n;}
function area(e){var r=ro(e);return r.width*r.height;}
function rank(l){return /^resume|^continue|^keep playing/i.test(l)?0:/^(close|x|\u00d7)/i.test(l)||l===''?1:/^back$/i.test(l)?2:/^(cancel|done|not now|no)\b/i.test(l)?3:/^back\b/i.test(l)?5:4;}
function clsn(e){return typeof e.className==='string'?e.className:'';}
function escBtn(T){if(O.esc){var x=first(O.esc);if(x)return x;}var P=pauseBtn();var c=T.filter(function(e){if(e===P)return false;var l=label(e),al=e.getAttribute('aria-label')||'';return !GAMES_RE.test(l)&&!GAMES_RE.test(al)&&(ESC_RE.test(l)||ESC_RE.test(al)||/(^|[\s_-])(close|back|backb|x|closeBtn|xbtn|cls)($|[\s_-])/i.test(clsn(e))||(!l&&/close|back/i.test(e.id||'')));});
  c.sort(function(a,b){return z(b)-z(a)||rank(label(a))-rank(label(b));});return c[0]||null;}
function mainBtn(T){if(O.enter){var x=first(O.enter);if(x)return x;}var P=pauseBtn(),best=null,bs=-1e9;T.forEach(function(e){if(e===P)return;var l=label(e),al=e.getAttribute('aria-label')||'',c=clsn(e),id=e.id||'',v=Math.min(18,area(e)/2500);
    if(/^(play|go|start|cont|next|resume|launch|begin|again|tp|tplay)/i.test(id))v+=70;if(ENTER_RE.test(l))v+=60;if(/(^|[\s_-])(pri|primary|main|cta|gold|play|go|ok|next|accent)($|[\s_-])/i.test(c))v+=45;
    if(ESC_RE.test(l)&&!/^(resume|done)/i.test(l)||/^(back|close)/i.test(al)||/(^|[\s_-])(back|close|bk|xbtn)($|[\s_-])/i.test(c))v-=90;if(GAMES_RE.test(l)||GAMES_RE.test(al))v-=160;
    if(/(^|[\s_-])(lock|locked|poor|off)($|[\s_-])/i.test(c)||/\b(locked|unlocks?|unlock at)\b/i.test(l))v-=70;if(/sound|music|setting|reset|erase|delete|language|help|how to/i.test(l+' '+al))v-=55;if(e.matches('[role=tab],.tab,[data-tab],[data-mt]')||/(^|\s)(on|sel|active)(\s|$)/.test(c))v-=40;if(!l&&!al)v-=20;
    if(v>bs){bs=v;best=e;}});return best||T[0]||null;}
/* ---------- playing or in a menu? ---------- */
var ccT=0,ccV=false;
function central(){var a=$$('button,[role="button"],a[href]');for(var i=0;i<a.length;i++){var r=ro(a[i]);if(r.width<5||own(a[i]))continue;var x=(r.left+r.width/2)/innerWidth,y=(r.top+r.height/2)/innerHeight;if(x>.27&&x<.73&&y>.2&&y<.72&&shown(a[i]))return true;}return false;}
function coverMenu(){if(central())return true;var pts=[[.5,.5],[.5,.38],[.42,.62]];var n=0;for(var i=0;i<pts.length;i++){var e=D.elementFromPoint(innerWidth*pts[i][0],innerHeight*pts[i][1]);if(own(e))return false;if(!e||e.tagName==='CANVAS'||e===D.body||e===D.documentElement)continue;
    for(var p=e;p&&p!==D.body;p=p.parentElement){if(p.querySelector('canvas:not([width="0"])')&&ro(p).width>innerWidth*.9&&!p.matches('[role=dialog]'))break;var cs=getComputedStyle(p);if(cs.position==='fixed'||cs.position==='absolute'){var b=p.matches('button')?[p]:$$btn(p);if(b.length&&area(p)>innerWidth*innerHeight*.08){n++;break;}}}}
  return n>=2;}
function $$btn(p){return Array.prototype.slice.call(p.querySelectorAll('button,[role="button"],a[href]')).filter(function(e){return shown(e);});}
function UI(){var u=O.ui;if(typeof u==='function'){try{u=u();}catch(e){u=false;}}return !!u;}
function playing(){if(cardEl)return false;if(O.ui&&UI())return false;if(O.play){try{var r=O.play();if(r!=null)return !!r;}catch(e){}}var P=pauseBtn();return !!P&&!coverMenu();}
/* ---------- pointer and ring ---------- */
var cur={x:innerWidth/2,y:innerHeight/2,vis:false,foc:null,fx:0,fy:0},ring=null,dot=null,T=[],scan=0,wasPlay=null,menuT=0,press=null,css0=false;
function css(){if(css0)return;css0=true;var s=D.createElement('style');s.id='mgp-css';s.textContent='#mgpd{position:fixed;inset:0;width:auto;height:auto;border:0;padding:0;margin:0;background:none;overflow:visible;max-width:none;max-height:none;pointer-events:none;z-index:2147483610}#mgpr{position:absolute;border-radius:12px;box-shadow:0 0 0 3px #fff,0 0 0 6px #1c9c4a,0 0 22px 4px rgba(60,220,120,.55);transition:left .09s,top .09s,width .09s,height .09s,opacity .15s;opacity:0}#mgpp{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;opacity:0;transition:opacity .15s}#mgpp.dn{transform:scale(.82)}'+
 '#mgpd .mgpGl{position:absolute;transform:translate(-50%,-50%)}.mgpg{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;font:800 13px/1 system-ui,-apple-system,sans-serif;color:#fff;background:#23272f;box-shadow:0 0 0 1.5px rgba(255,255,255,.85),0 2px 6px rgba(0,0,0,.5);min-width:24px;height:24px;border-radius:12px;padding:0 6px;letter-spacing:0;text-shadow:none}.mgpg.mgpSQ{border-radius:7px 7px 5px 5px}.mgpg.mgpA{background:#1c8a3f}.mgpg.mgpB{background:#c0282b}.mgpg.mgpX{background:#1d62c4}.mgpg.mgpY{background:#c08a00}.mgpg svg{width:15px;height:15px;display:block}'+
 '#mgpc{position:fixed;inset:0;z-index:2147483645;display:grid;place-items:center;background:rgba(5,7,12,.72);font:15px/1.35 system-ui,-apple-system,sans-serif;color:#eef1f6;text-align:left}#mgpc .mgpPn{position:relative;width:min(840px,94vw);max-height:92vh;overflow:auto;box-sizing:border-box;padding:20px 24px;border-radius:18px;background:#12161f;box-shadow:0 0 0 1px rgba(255,255,255,.14),0 24px 70px rgba(0,0,0,.65)}#mgpc h3{margin:0 50px 2px 0;font:800 23px system-ui;color:#fff}#mgpc p{margin:0 0 12px;color:#aeb6c6;font-size:14px}#mgpc .mgpGr{display:grid;grid-template-columns:1fr 1fr;gap:0 26px}#mgpc .mgpRw{display:flex;align-items:center;gap:12px;padding:7px 0;border-top:1px solid rgba(255,255,255,.08);min-height:27px}#mgpc .mgpRw .mgpg{flex:none;min-width:30px}#mgpc .mgpX0{position:absolute;right:14px;top:14px;width:44px;height:44px;border:0;border-radius:12px;background:#262c3a;color:#fff}#mgpc .mgpX0 svg{width:18px;height:18px}#mgpc .mgpSt{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}#mgpc .mgpSt button{min-height:46px;padding:0 16px;border:0;border-radius:12px;background:#262c3a;color:#fff;font:700 14.5px system-ui}#mgpc .mgpSt button.mgpF,#mgpc .mgpX0.mgpF{outline:3px solid #37d073;outline-offset:2px}#mgpc .mgpSt .mgpOk{background:#1c8a3f}@media(max-width:640px){#mgpc .mgpGr{grid-template-columns:1fr}}'+
 '#mgpt{position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:2147483646;display:flex;align-items:center;gap:10px;padding:10px 18px;border-radius:14px;background:rgba(14,17,25,.94);color:#fff;font:600 15px/1.3 system-ui,sans-serif;box-shadow:0 0 0 1px rgba(255,255,255,.2),0 8px 30px rgba(0,0,0,.4);pointer-events:none;transition:opacity .4s;max-width:88vw}';(D.head||D.documentElement).appendChild(s);}
var SV={UP:'<svg viewBox="0 0 16 16"><path d="M8 3l5 7H3z" fill="#fff"/></svg>',DOWN:'<svg viewBox="0 0 16 16"><path d="M8 13l5-7H3z" fill="#fff"/></svg>',LEFT:'<svg viewBox="0 0 16 16"><path d="M3 8l7-5v10z" fill="#fff"/></svg>',RIGHT:'<svg viewBox="0 0 16 16"><path d="M13 8L6 3v10z" fill="#fff"/></svg>',DP:'<svg viewBox="0 0 16 16"><path d="M6 1h4v5h5v4h-5v5H6v-5H1V6h5z" fill="#fff"/></svg>',VIEW:'<svg viewBox="0 0 16 16"><path d="M2 3h8v7H2zM6 6h8v7H6z" fill="none" stroke="#fff" stroke-width="1.6"/></svg>',MENU:'<svg viewBox="0 0 16 16"><path d="M2 4h12M2 8h12M2 12h12" stroke="#fff" stroke-width="2"/></svg>'};
function glyph(n){var c={A:'mgpA',B:'mgpB',X:'mgpX',Y:'mgpY'}[n]||(/^(LB|RB|LT|RT)$/.test(n)?'mgpSQ':'');return'<span class="mgpg '+c+'">'+(SV[n]||(n==='LS'?'L':n==='RS'?'R':n))+'</span>';}
mgPad.glyph=function(n){css();return glyph(n);};
function dlg(){return D.querySelector('dialog[open]');}
function top(l){var d=dlg();try{if(l.popover!==undefined){if(d!==l.__d||!l.matches(':popover-open')){if(l.matches(':popover-open'))l.hidePopover();l.popover='manual';l.showPopover();l.__d=d;}return;}}catch(e){}var h=d||D.body;if(l.parentNode!==h)h.appendChild(l);}
function lay(){css();if(ring&&ring.isConnected){var l0=ring.parentNode;if(l0.__d!==dlg())top(l0);return;}var l=D.createElement('div');l.id='mgpd';l.innerHTML='<div id="mgpg"></div><div id="mgpr"></div><div id="mgpp"><svg viewBox="0 0 44 44" width="44" height="44"><circle cx="22" cy="22" r="13" fill="rgba(28,156,74,.28)" stroke="#000" stroke-opacity=".5" stroke-width="6"/><circle cx="22" cy="22" r="13" fill="none" stroke="#fff" stroke-width="3"/><circle cx="22" cy="22" r="3.4" fill="#fff" stroke="#000" stroke-opacity=".5"/></svg></div>';D.body.appendChild(l);if(dlg())top(l);ring=l.querySelector('#mgpr');dot=l.querySelector('#mgpp');}
function toast(h,ms){css();var o=D.getElementById('mgpt');if(o)o.remove();var t=D.createElement('div');t.id='mgpt';t.innerHTML=h;(dlg()||D.body||D.documentElement).appendChild(t);setTimeout(function(){t.style.opacity='0';setTimeout(function(){t.remove();},450);},ms||3200);}
mgPad.toast=toast;
function paint(menu){lay();var rg=ring.style,dt=dot.style;if(!menu){rg.opacity='0';dt.opacity='0';return;}
  if(cur.foc&&cur.foc.el&&!cur.foc.el.isConnected)cur.foc=null;
  if(cur.foc){var r=cur.foc.el?ro(cur.foc.el):cur.foc.r;rg.left=(r.left-3)+'px';rg.top=(r.top-3)+'px';rg.width=(r.width+6)+'px';rg.height=(r.height+6)+'px';rg.opacity='1';}else rg.opacity='0';
  dt.left=cur.x+'px';dt.top=cur.y+'px';dt.opacity=cur.vis?'1':'0';dot.className=press?'dn':'';}
/* badges on the on-screen buttons that a controller button works */
var gT=0;function badges(play,t){if(t-gT<420)return;gT=t;lay();var h='',box=ring.parentNode.firstChild;if(play&&set.g){var m=CFG[0].map,seen=new Map();N.forEach(function(n){var c=m[n];if(!c)return;var s=typeof c.g==='string'?c.g:typeof c.d==='string'&&c.d.indexOf('k:')!==0?c.d.replace(/^[!~]/,''):null;if(!s)return;var el=first(s);if(!el||seen.has(el))return;seen.set(el,1);var r=ro(el);h+='<div class="mgpGl" style="left:'+Math.min(innerWidth-20,Math.max(18,r.left+r.width/2))+'px;top:'+Math.max(14,r.top-1)+'px">'+glyph(n)+'</div>';});}
  if(box.__h!==h){box.innerHTML=h;box.__h=h;}}
/* ---------- the controls card ---------- */
var cardEl=null,cardI=0,cardP=false;
function rows(){var L=[],m=CFG[0].map,ls=CFG[0].ls,rs=CFG[0].rs;if(!UI()){if(O.lsl||ls)L.push(['LS',O.lsl||'Move']);if(O.rsl||rs)L.push(['RS',O.rsl||'Look around']);
    ['RT','LT','A','B','X','Y','RB','LB','UP','DOWN','LEFT','RIGHT','L3','R3'].forEach(function(n){if(m[n]&&m[n].l)L.push([n,m[n].l]);});}
  (O.help||[]).forEach(function(r){L.push(r);});
  if(UI()){L.push(['LS','Glide the pointer'],['DP','Jump between buttons and spots'],[m.RT?'A':'A RT',O.okA||'Press, or hold to drag']);if(O.tools)L.push(['LB RB',O.tools2||'Previous or next tool']);if(!m.B||!m.B.l)L.push(['B','Back or close']);['X','Y','LB','RB','LT','RT'].forEach(function(n){if(m[n]&&m[n].l)L.push([n,m[n].l]);});L.push(['RS',rs?(O.rsl||'Move the view'):'Scroll']);}
  L.push(['MENU','Pause and resume'],['VIEW','This card']);return L;}
function opts(){return[['s','Look speed: '+({0.6:'Slow',1:'Normal',1.5:'Fast',2.1:'Very fast'}[set.s]||'Normal')],['i','Up and down: '+(set.i?'Flipped':'Normal')],['v','Rumble: '+(set.v?'On':'Off')],['g','Button hints: '+(set.g?'On':'Off')],['ok','Got it']];}
function card(){if(cardEl){cardEl.remove();cardEl=null;resumeAfter();return;}css();cardP=playing();if(cardP){var P=pauseBtn();if(P)tap(P);}
  cardEl=D.createElement('div');cardEl.id='mgpc';(dlg()||D.body).appendChild(cardEl);cardI=4;drawCard();
  cardEl.addEventListener('click',function(e){var b=e.target.closest('button');if(e.target===cardEl||(b&&b.classList.contains('mgpX0')))return card();if(b)optDo(b.dataset.o);});}
function resumeAfter(){if(!cardP)return;cardP=false;setTimeout(function(){var T2=targets(),r=T2.filter(function(e){return/^(resume|keep playing|continue)/i.test(label(e));})[0]||null;if(r)tap(r);},60);}
function drawCard(){cardEl.innerHTML='<div class="mgpPn" role="dialog" aria-label="Controller"><button class="mgpX0" aria-label="Close"><svg viewBox="0 0 18 18"><path d="M3 3l12 12M15 3L3 15" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg></button><h3>Xbox controller</h3><p>'+(O.note||(UI()?'Point and press, no touching needed.':'In menus: D-pad or left stick to choose, A to press, B to go back.'))+'</p><div class="mgpGr">'+rows().map(function(r){return'<div class="mgpRw">'+r[0].split(' ').map(glyph).join('')+'<span>'+r[1]+'</span></div>';}).join('')+'</div><div class="mgpSt">'+opts().map(function(o,i){return'<button data-o="'+o[0]+'" class="'+(o[0]==='ok'?'mgpOk ':'')+(i===cardI?'mgpF':'')+'">'+o[1]+'</button>';}).join('')+'</div></div>';}
function optDo(o){if(o==='ok')return card();if(o==='s'){var a=[.6,1,1.5,2.1];set.s=a[(a.indexOf(set.s)+1)%4];}else set[o]=set[o]?0:1;keep();if(o==='v'&&set.v)rumble(200);drawCard();}
mgPad.card=card;
/* ---------- menus ---------- */
function focusOn(o){cur.foc=o;var r=o.el?ro(o.el):o.r;cur.x=Math.max(3,Math.min(innerWidth-3,r.left+r.width/2));cur.y=Math.max(3,Math.min(innerHeight-3,r.top+r.height/2));}
function pool(){var L=T.map(function(e){return{el:e};}),g=gridPts();if(g)g.forEach(function(p){var h=D.elementFromPoint(p[0],p[1]);if(!h||(h.tagName!=='CANVAS'&&T.indexOf(h)>=0))return;L.push({r:{left:p[0]-p[2]/2,top:p[1]-p[3]/2,width:p[2],height:p[3]},pt:1});});if(O.items){var q=null;try{q=O.items();}catch(e){}if(q)q.forEach(function(p){L.push({r:{left:p[0]-(p[2]||44)/2,top:p[1]-(p[3]||44)/2,width:p[2]||44,height:p[3]||44},pt:1});});}return L;}
function rc2(o){return o.el?ro(o.el):o.r;}
var rtry=0;
function jump(dx,dy){T=targets();var L=pool();if(!L.length)return;var c=cur.foc?rc2(cur.foc):{left:cur.x-2,top:cur.y-2,width:4,height:4};var cx=c.left+c.width/2,cy=c.top+c.height/2,best=null,bs=1e9;
  L.forEach(function(o){if(cur.foc&&(o.el?o.el===cur.foc.el:(cur.foc.r&&Math.abs(o.r.left-cur.foc.r.left)<3&&Math.abs(o.r.top-cur.foc.r.top)<3)))return;var r=rc2(o),x=r.left+r.width/2,y=r.top+r.height/2;
    var gap=dx?(dx>0?r.left-(c.left+c.width):c.left-(r.left+r.width)):(dy>0?r.top-(c.top+c.height):c.top-(r.top+r.height)),mv=dx?(x-cx)*dx:(y-cy)*dy;if(mv<4||gap<-Math.min(dx?r.width:r.height,dx?c.width:c.height)*.55)return;
    var side=dx?Math.max(0,Math.abs(y-cy)-(r.height+c.height)/2+2):Math.max(0,Math.abs(x-cx)-(r.width+c.width)/2+2),off=dx?Math.abs(y-cy):Math.abs(x-cx);var s=Math.max(0,gap)+side*2.6+off*.25+mv*.05;if(s<bs){bs=s;best=o;}});
  if(best){focusOn(best);cur.vis=false;if(best.el&&best.el.scrollIntoView){var r2=ro(best.el),p=scroller(best.el);if(p){var pr=ro(p);if(r2.top<pr.top+30||r2.bottom>pr.bottom-30||r2.left<pr.left+10||r2.right>pr.right-10){best.el.scrollIntoView({block:'center',inline:'center'});setTimeout(function(){if(cur.foc===best)focusOn(best);},30);}}}}
  else{var p2=scroller(cur.foc&&cur.foc.el||D.elementFromPoint(cur.x,cur.y));if(p2){var b4=p2.scrollTop+p2.scrollLeft;p2.scrollBy(dx*220,dy*Math.min(330,innerHeight*.4));if(!rtry&&p2.scrollTop+p2.scrollLeft!==b4){var of=dy*Math.min(330,innerHeight*.4);if(!cur.foc)cur.y=Math.max(4,Math.min(innerHeight-4,cur.y-of));rtry=1;setTimeout(function(){jump(dx,dy);rtry=0;},70);}}}
  if(on&&W.mgPadTick)W.mgPadTick();}
function scroller(e){for(;e&&e!==D.documentElement;e=e.parentElement){var c=getComputedStyle(e);if((/(auto|scroll)/.test(c.overflowY)&&e.scrollHeight>e.clientHeight+4)||(/(auto|scroll)/.test(c.overflowX)&&e.scrollWidth>e.clientWidth+4))return e;}
  if(D.scrollingElement&&D.scrollingElement.scrollHeight>innerHeight+8&&getComputedStyle(D.body).overflowY!=='hidden')return D.scrollingElement;return null;}
function anyScroller(){var s=scroller(D.elementFromPoint(cur.x,cur.y));if(s)return s;s=scroller(D.elementFromPoint(innerWidth/2,innerHeight/2));if(s)return s;return $$('div,section,main,ul').filter(function(e){return e.scrollHeight>e.clientHeight+8&&e.clientHeight>120&&/(auto|scroll)/.test(getComputedStyle(e).overflowY)&&shown(e);})[0]||null;}
function aDown(){var x=cur.x,y=cur.y,el=cur.foc&&cur.foc.el;if(el){if(!shown(el)){cur.foc=null;T=targets();return;}
    if(el.tagName==='SELECT'){el.selectedIndex=(el.selectedIndex+1)%el.options.length;el.dispatchEvent(new Event('change',{bubbles:true}));return;}
    if(/^(TEXTAREA)$/.test(el.tagName)||(el.tagName==='INPUT'&&!/^(button|checkbox|radio|range|submit|file|color|image|reset)$/.test(el.type))){el.focus();toast(glyph('A')+' <span>Tap the box on the screen to type</span>');return;}
    if(el.type==='range')return;}
  var t=el?hit(el,x,y):(D.elementFromPoint(x,y)||D.body);press={t:t,x0:x,y0:y,mv:0};pe('pointerdown',t,x,y,PID);me('mousedown',t,x,y);}
function aMove(){if(!press)return;var h=caps[PID]||D.elementFromPoint(cur.x,cur.y)||press.t;press.mv=Math.max(press.mv,Math.hypot(cur.x-press.x0,cur.y-press.y0));pe('pointermove',press.t.isConnected?press.t:h,cur.x,cur.y,PID);me('mousemove',h,cur.x,cur.y);}
function aUp(){if(!press)return;var p=press,h=D.elementFromPoint(cur.x,cur.y)||p.t;press=null;pe('pointerup',p.t.isConnected?p.t:h,cur.x,cur.y,PID,0);me('mouseup',h,cur.x,cur.y,0);if(p.mv<14&&(p.t.isConnected)){me('click',p.t,cur.x,cur.y,0);}scan=0;menuT=Math.max(menuT,performance.now()-180);}
function slide(d){var el=cur.foc&&cur.foc.el;if(!el||el.type!=='range')return false;var a=+el.min||0,b=el.max===''?100:+el.max,st=el.step&&el.step!=='any'?+el.step:(b-a)/20;st=Math.max(st,(b-a)/20);el.value=Math.max(a,Math.min(b,+el.value+d*st));el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));return true;}
function auto(){/* choose the main button when a new screen opens */T=targets();var fr=typeof O.free==='function'?O.free():O.free;if(fr&&!coverMenu()){if(!cur.vis&&!cur.foc){cur.x=innerWidth/2;cur.y=innerHeight/2;cur.vis=true;}return;}if(cur.foc&&cur.foc.el&&T.indexOf(cur.foc.el)>=0)return;if(cur.foc&&cur.foc.pt)return;var had=cur.foc;cur.foc=null;if(cur.vis&&!had)return;var m=mainBtn(T);if(m){focusOn({el:m});cur.vis=false;}}
/* ---------- main loop ---------- */
var on=false,prev=[[],[]],rep=[{},{}],lt=0,hello=false,seen0=0;
function dz(x,y){var l=Math.hypot(x,y);if(l<.18)return[0,0];var k=Math.min(1,(l-.18)/.78)/l;return[x*k,y*k];}
function setOn(v){if(on===v)return;on=v;W.mgPadOn=v;try{D.documentElement.classList.toggle('mg-pad',v);}catch(e){}if(!v){dropAll();if(press)aUp();if(ring){ring.style.opacity='0';dot.style.opacity='0';ring.parentNode.firstChild.innerHTML='';ring.parentNode.firstChild.__h='';}}
  else{T=[];scan=0;wasPlay=null;if(!hello){hello=true;var ua=navigator.userActivation,q=ua&&!ua.hasBeenActive;toast(glyph('VIEW')+'<span>'+(q?'Tap the screen once to turn the sound on. ':'')+'View shows the controls</span>',q?5200:3600);}}}
function pads(){var a=[];try{a=navigator.getGamepads?Array.prototype.slice.call(navigator.getGamepads()):[];}catch(e){}return a.filter(function(g){return g&&g.connected!==false&&g.buttons&&g.buttons.length>=4;});}
var RAF=W.requestAnimationFrame.bind(W);/* taken early: the pause screen of some games stops the normal one */
function frame(t){RAF(frame);var dt=Math.min(.05,lt?(t-lt)/1000:.016);lt=t;if(D.hidden)return;var G=pads();if(!G.length){if(on)setOn(false);return;}
  if(O.off&&O.off())return;if(typeof W.mgPadOff==='function'&&W.mgPadOff())return;
  for(var p=0;p<Math.min(2,G.length);p++)one(p,G[p],dt,t);}
var play=false,plT=0;
function one(p,g,dt,t){var b=[],i;for(i=0;i<16;i++){var q=g.buttons[i];b[i]=!!q&&(q.pressed||q.value>.35);}
  var L=dz(g.axes[0]||0,g.axes[1]||0),R=dz(g.axes[2]||0,g.axes[3]||0),any=L[0]||L[1]||R[0]||R[1]||b.some(Boolean);if(any){last=g;if(!on){setOn(true);}}if(!on)return;
  var pr=prev[p],P0=p===1&&(Object.keys(CFG[1].map).length||CFG[1].ls)?1:0;
  if(p===0||G2(t)){if(t-plT>90){plT=t;var np=playing();if(np!==play){play=np;}}}
  if(p===0){if(play!==wasPlay){dropAll();if(press)aUp();wasPlay=play;menuT=t;scan=0;cur.foc=null;if(play)cur.vis=false;for(i=0;i<16;i++)pr[i]=b[i]?'h':0;}
    badges(play,t);}
  function hit1(n){return b[n]&&!pr[n];}
  /* Menu and View always work */
  if(hit1(9)&&!cardEl){var P=pauseBtn(),mm=CFG[P0].map.MENU;if(mm){down(p+'MENU',mm);}else if(P&&play){tap(P);}else{var tt=targets(),e2=tt.filter(function(e){return/^(resume|keep playing|\u25b6 ?resume)/i.test(label(e));})[0]||(P&&(!UI()||shown(P))?P:null)||escBtn(tt);if(e2)tap(e2);else mgPad.press('Escape');}}
  if(!b[9])up(p+'MENU');
  if(hit1(8)){card();}
  if(cardEl){if(hit1(1)||hit1(9))card();else{var d=(hit1(15)||hit1(13)?1:0)-(hit1(14)||hit1(12)?1:0);if(!d&&Math.abs(L[0])>.6&&!pr.sx){d=L[0]>0?1:-1;}pr.sx=Math.abs(L[0])>.6;if(d){cardI=(cardI+d+5)%5;drawCard();}if(hit1(0))optDo(opts()[cardI][0]);if(cardEl&&(R[1]||L[1])){var pp=cardEl.querySelector('.mgpPn');pp.scrollTop+=(R[1]||L[1])*700*dt;}}
    paint(false);for(i=0;i<16;i++)pr[i]=b[i]?(pr[i]||1):0;return;}
  if(play){var m=CFG[P0].map;for(i=0;i<16;i++){if(i===8||i===9)continue;var n=N[i],c=m[n],sl=p+n;if(!c){if(i>=12&&CFG[P0].dp!==false&&CFG[P0].ls){var v=[[0,-1],[0,1],[-1,0],[1,0]][i-12];if(b[i]&&!L[0]&&!L[1]||(b[i]&&pr.dp)){pr.dp=1;L=[Math.max(-1,Math.min(1,(L._d?L[0]:0)+v[0])),Math.max(-1,Math.min(1,(L._d?L[1]:0)+v[1]))];L._d=1;}}continue;}
        if(c.d&&c.d.an){var val=g.buttons[i]?g.buttons[i].value||(g.buttons[i].pressed?1:0):0;if(val||c.on){c.d.an(val);c.on=!!val;}continue;}
        if(hit1(i))down(sl,c);else if(!b[i]&&pr[i])up(sl);}
    if(!L._d)pr.dp=0;stick(p,'ls',L[0],L[1],dt);if(P0===0&&p===1){}else stick(p,'rs',R[0],R[1],dt);if(O.every)try{O.every(dt,{l:L,r:R,b:b});}catch(e){}paint(false);}
  else if(p===0||!P0){var mp=CFG[0].map;if(t-scan>380&&!press){scan=t;auto();}
    var ok=t-menuT>260;
    /* extra buttons for board and card games */
    for(i=1;i<8;i++){if(i===1&&!(UI()&&mp.B))continue;var c2=UI()?mp[N[i]]:null;if(!c2)continue;if(hit1(i)&&ok)down(p+N[i],c2);else if(!b[i]&&pr[i])up(p+N[i]);}
    var ab=UI()&&!mp.RT;if((hit1(0)||ab&&hit1(7))&&ok&&!press)aDown();if(!b[0]&&!(ab&&b[7])&&press)aUp();
    if(UI()&&O.tools){var td=(hit1(5)?1:0)-(hit1(4)?1:0);if(td)mgPad.cyc(O.tools,td);}
    if(hit1(1)&&ok&&!(UI()&&mp.B)){var tg=targets(),eb=escBtn(tg);if(eb)tap(eb);scan=0;}
    if(!UI()||(!mp.LB&&!O.tools)){var tb=(hit1(5)?1:0)-(hit1(4)?1:0);if(tb&&!(UI()&&mp.RB))tabs(tb);}
    [[12,0,-1],[13,0,1],[14,-1,0],[15,1,0]].forEach(function(d){var k=d[0];if(!b[k]){rep[p][k]=0;return;}var go=!pr[k];if(!go){rep[p][k]=(rep[p][k]||0)+dt;if(rep[p][k]>.42){rep[p][k]=.32;go=true;}}if(!go)return;if(d[1]&&slide(d[1]))return;jump(d[1],d[2]);if(press)aMove();});
    if(L[0]||L[1]){var sl2=0;if(!press){var h=D.elementFromPoint(cur.x,cur.y),f=null;for(var e=h;e&&e!==D.body;e=e.parentElement)if(T.indexOf(e)>=0){f=e;break;}cur.foc=f?{el:f}:null;sl2=f&&area(f)<40000?1:0;}cur.vis=true;var sp=(O.speed||1)*(sl2?430:760)*dt,ll=Math.hypot(L[0],L[1]);cur.x=Math.max(3,Math.min(innerWidth-3,cur.x+L[0]*ll*sp));cur.y=Math.max(3,Math.min(innerHeight-3,cur.y+L[1]*ll*sp));if(press)aMove();else if(O.hover){pe('pointermove',D.elementFromPoint(cur.x,cur.y)||D.body,cur.x,cur.y,PID,0);}}
    if(UI()&&CFG[0].rs&&!coverMenu())stick(p,'rs',R[0],R[1],dt);else if(R[0]||R[1]){if(O.scroll)O.scroll(R[0],R[1],dt);else{var s=anyScroller();if(s){s.scrollLeft+=R[0]*900*dt;s.scrollTop+=R[1]*900*dt;}}}
    paint(true);}
  for(i=0;i<16;i++)pr[i]=b[i]?(pr[i]||1):0;}
function G2(){return false;}
function tabs(d){var t=T.filter(function(e){return e.matches('[role=tab],.tab,[data-tab],[class*="tab"]');});if(t.length<2)return;var i=-1;t.forEach(function(e,k){if(e.getAttribute('aria-selected')==='true'||/(^|\s)(on|active|sel|cur|act)(\s|$)/.test(clsn(e)))i=k;});var n=t[(i+d+t.length)%t.length];tap(n);scan=0;setTimeout(function(){T=targets();if(T.indexOf(n)>=0)focusOn({el:n});},60);}
addEventListener('pointerdown',function(e){if(!e.__pad&&e.isTrusted&&on&&!(O.mix&&play&&O.mix()))setOn(false);},true);
addEventListener('keydown',function(e){if(!e.__pad&&e.isTrusted&&on)setOn(false);},true);
addEventListener('gamepadconnected',function(){try{var h=JSON.parse(localStorage.getItem('mg_pad')||'null')||set;h.seen=Date.now();localStorage.setItem('mg_pad',JSON.stringify(h));}catch(e){}});
addEventListener('gamepaddisconnected',function(){if(!pads().length){var P=play&&pauseBtn();if(on&&P)tap(P);setOn(false);}});
D.addEventListener('visibilitychange',function(){if(D.hidden)dropAll();});
W.mgPadPtr=function(){return on&&!!O.ptr;};
mgPad.state=function(){var g=last&&pads().filter(function(q){return q.index===last.index;})[0]||pads()[0];return g?{b:Array.prototype.map.call(g.buttons,function(q){return q.value||(q.pressed?1:0);}),a:Array.prototype.slice.call(g.axes),id:g.id,n:pads().length}:null;};mgPad.focus=function(s){var e=first(s);if(e){T=targets();focusOn({el:e});cur.vis=false;}};mgPad.on=function(){return on;};mgPad.keep=keep;
W.__mgp=function(){return{on:on,play:play,foc:cur.foc&&cur.foc.el?label(cur.foc.el)||cur.foc.el.id:cur.foc?'pt':null,n:T.length,x:cur.x,y:cur.y,card:!!cardEl,cfg:Object.keys(CFG[0].map),ui:UI()};};
RAF(frame);
})();
