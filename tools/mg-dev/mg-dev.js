/*mg-dev*/(function(){
/* 1. A small log for every game: errors, speed and pages that died (crash). It stays on the device and goes along with the play report.
   2. Only in Developer or Junior developer mode: a pencil tab on the edge of the screen to write an observation without leaving the game. */
var ID=(location.pathname.split('/').pop()||'').replace(/\.html?$/,'');if(!ID||ID==='index')return;
function rd(k){try{return JSON.parse(localStorage.getItem(k)||'null');}catch(e){return null;}}
function wr(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}}
function log(f,id){var L=rd('mg_gl')||{};var g=L[id||ID]=L[id||ID]||{};f(g);g.t=Date.now();wr('mg_gl',L);}
var raf0=window.requestAnimationFrame.bind(window),errN=0,fpsNow=0;
/* a run that was never closed means the page died */
(function(){var r=rd('mg_run');if(r&&r.id)log(function(g){g.c=(g.c||0)+1;g.ct=r.t;},r.id);})();
function beat(){if(!document.hidden)wr('mg_run',{id:ID,t:Date.now()});}
function rest(){try{localStorage.removeItem('mg_run');}catch(e){}}
beat();setInterval(beat,5000);addEventListener('pagehide',rest);addEventListener('pageshow',beat);document.addEventListener('visibilitychange',function(){if(document.hidden)rest();else beat();});
function err(m,w){m=String(m||'').slice(0,160);if(!m||/ResizeObserver|^Script error|AbortError|NotAllowedError|interrupted by|user agent or the platform|Load failed|Failed to fetch|NetworkError/i.test(m))return;errN++;if(errN>40)return;log(function(g){var e=g.e=g.e||[],i;for(i=0;i<e.length;i++)if(e[i][0]===m){e[i][2]++;return;}e.push([m,w||'',1]);if(e.length>5)e.shift();});}
addEventListener('error',function(e){if(e&&e.message)err(e.message,(String(e.filename||'').split('/').pop())+':'+(e.lineno||0));});
addEventListener('unhandledrejection',function(e){var r=e&&e.reason;err(r&&r.message||r,'promise');});
var H=rd('mg_hub')||{},D=H.dev||{},full=!!(D.on&&D.key==='k3'),jr=!full&&!!D.jr,hold=false,held=[],shot=null;
function sample(){if(document.hidden||hold){setTimeout(sample,9000);return;}var n=0,t0=0;raf0(function f(t){if(!t0)t0=t;else n++;if(t-t0<2000&&!document.hidden){raf0(f);return;}if(t-t0>=1900&&!hold){fpsNow=Math.round(n*1000/(t-t0));log(function(g){var a=g.f=g.f||[0,0,999];a[0]++;a[1]+=fpsNow;a[2]=Math.min(a[2],fpsNow);if(a[0]>60){a[1]=Math.round(a[1]/a[0]*30);a[0]=30;}});}setTimeout(sample,13000);});}
setTimeout(sample,9000);
if(!full&&!jr||D.nb===0)return;
/* developer clock: slows down or speeds up the game's own time (frames, timers, performance.now), never the real date */
var spd=1,pn0=performance.now.bind(performance),cr=pn0(),cv=cr,showF=false,F=null,stepN=0;
function vt(t){return cv+(t-cr)*spd;}
function setSpd(k){var t=pn0();cv=vt(t);cr=t;spd=k;}
if(full){performance.now=function(){return vt(pn0());};var sT=window.setTimeout,sI=window.setInterval;
 window.setTimeout=function(f,d){var a=[].slice.call(arguments,2);return sT.apply(window,[f,(d||0)/spd].concat(a));};window.setInterval=function(f,d){var a=[].slice.call(arguments,2);return sI.apply(window,[f,(d||0)/spd].concat(a));};}
/* freeze the game's frames while a note is being written */
window.requestAnimationFrame=function(cb){return raf0(function(t){if(hold){held.push(cb);return;}cb(full?vt(t):t);if(shot){var s=shot;shot=null;s();}});};
var K=[['Bug','#ff6b5a'],['Controls','#5ab4ff'],['Looks','#c58bff'],['Too hard','#ff9f43'],['Too easy','#7ee36b'],['Idea','#ffd34d'],['Other','#c9c3dd']],kind='Bug',pic=null,usePic=true,P=null,T=null,pos=rd('mg_dvpos')||{};
var css='.__dv,.__dv *{box-sizing:border-box;-webkit-tap-highlight-color:transparent;font-family:-apple-system,system-ui,sans-serif;letter-spacing:0;text-transform:none;text-shadow:none}'+
'#__dvt{position:fixed;z-index:2147483000;width:30px;height:64px;padding:0;border:0;background:rgba(16,18,30,.62);color:#fff;display:grid;place-items:center;opacity:.62;touch-action:none;cursor:pointer}#__dvt svg{width:18px;height:18px}#__dvt.l{left:0;border-radius:0 14px 14px 0}#__dvt.r{right:0;border-radius:14px 0 0 14px}#__dvt.d{opacity:1;background:#ffd23a;color:#241a00}'+
'#__dvp{position:fixed;inset:0;z-index:2147483001;background:rgba(6,8,18,.72);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:max(14px,env(safe-area-inset-top)) 14px 14px}'+
'#__dvp>div{width:min(700px,100%);background:#181b2c;color:#f3f4fb;border-radius:20px;padding:18px 20px 20px;box-shadow:0 20px 60px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.1) inset;text-align:left}'+
'#__dvp button,#__dvp textarea,#__dvp h2,#__dvp p{position:static;clip-path:none;transform:none;filter:none;min-width:0;max-width:none;float:none;box-shadow:none;animation:none;font-style:normal}#__dvp button::before,#__dvp button::after,#__dvt::before,#__dvt::after{content:none}#__dvp button{margin:0;width:auto;height:auto;line-height:1.2;white-space:nowrap}'+
'#__dvp h2{margin:0;font-size:22px;font-weight:800;color:#fff}#__dvp p{margin:3px 0 12px;font-size:14px;line-height:1.35;color:#aab0cc}'+
'#__dvp .__h{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}#__dvp button{font-size:15px;font-weight:700;color:#fff;border:0;border-radius:14px;min-height:46px;padding:0 16px;background:rgba(255,255,255,.12);cursor:pointer;display:inline-flex;align-items:center;gap:8px}'+
'#__dvp button.__x{width:46px;padding:0;justify-content:center;flex:none}#__dvp button.__s{background:#ffd23a;color:#241a00}#__dvp .__k{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}#__dvp .__k button{min-height:44px;border-radius:22px;padding:0 11px;font-size:13.500px;gap:6px}#__dvp .__k button.__on{background:#fff;color:#14162a}#__dvp .__k i{width:11px;height:11px;border-radius:50%;display:block}'+
'#__dvp textarea{display:block;width:100%;height:104px;border:0;border-radius:14px;padding:12px 14px;background:#0d0f1c;color:#fff;font-size:17px;line-height:1.4;resize:none;box-shadow:0 0 0 1px rgba(255,255,255,.16) inset;-webkit-user-select:text;user-select:text;touch-action:auto}#__dvp textarea:focus{outline:2px solid #ffd23a}'+
'#__dvp .__b{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:12px}#__dvp .__b img{height:84px;border-radius:9px;display:block;box-shadow:0 0 0 2px #ffd23a}#__dvp .__b img.__off{opacity:.3;box-shadow:none}#__dvp .__m{color:#8ef0b0;font-weight:700}';
var PEN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1.200-4.800L16.500 3.900a2 2 0 0 1 2.800 0l.8.8a2 2 0 0 1 0 2.800L8.800 18.800z"/><path d="M14.500 6l3.500 3.500"/></svg>',X='<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"><path d="M3 3l12 12M15 3L3 15"/></svg>';
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function nameOf(){return (document.title||ID).split(/[|:]/)[0].trim().slice(0,40)||ID;}
function place(){var p=pos[ID]||{s:'l',y:.44};T.className='__dv '+p.s;T.style.top=Math.max(4,Math.min(innerHeight-68,p.y*innerHeight-32))+'px';}
function take(cb){var done=0,fin=function(){if(done)return;done=1;var r=null;try{var W=innerWidth,HH=innerHeight,k=Math.min(1,1280/W),c=document.createElement('canvas'),x=c.getContext('2d'),n=0;c.width=Math.round(W*k);c.height=Math.round(HH*k);x.fillStyle='#10121c';x.fillRect(0,0,c.width,c.height);
  [].forEach.call(document.querySelectorAll('canvas'),function(q){var b=q.getBoundingClientRect();if(b.width*b.height<W*HH*.1||!q.width)return;var s=getComputedStyle(q);if(s.display==='none'||s.visibility==='hidden'||s.opacity==='0')return;x.drawImage(q,b.left*k,b.top*k,b.width*k,b.height*k);n++;});
  if(n){c.toBlob(function(b){cb(b);},'image/jpeg',.82);return;}}catch(e){}cb(r);};shot=fin;setTimeout(function(){shot=null;fin();},350);}
function db(f){try{var r=indexedDB.open('mg-obs',1);r.onupgradeneeded=function(){r.result.createObjectStore('img');};r.onsuccess=function(){f(r.result);};r.onerror=function(){f(null);};}catch(e){f(null);}}
function draw(msg){var u=P.u||'';P.innerHTML='<div><div class="__h"><div><h2>'+(full?'Developer: ':'Note about ')+esc(nameOf())+'</h2><p>The game is frozen while you write. Claude reads these notes and fixes them.'+(full?'<br>Speed '+(fpsNow?fpsNow+' frames a second':'not measured yet')+', '+(errN?errN+' error'+(errN>1?'s':''):'no errors')+' since you opened it.':'')+'</p></div><button class="__x" data-a="x" aria-label="Close">'+X+'</button></div>'+
 (full?'<div class="__k" style="align-items:center;padding:10px 12px;border-radius:14px;background:rgba(255,210,58,.1)"><b style="font-size:14px;color:#ffd23a;margin-right:4px">Game speed</b>'+[.25,.5,1,2,4].map(function(v){return'<button data-v="'+v+'" class="'+(v===spd?'__on':'')+'">'+(v<1?(v===.25?'1/4':'1/2'):v)+'x</button>';}).join('')+'<button data-a="f" class="'+(showF?'__on':'')+'">Show speed meter</button><button data-a="r">Restart the game</button></div>':'')+
 '<div class="__k">'+K.map(function(k){return'<button data-k="'+k[0]+'" class="'+(k[0]===kind?'__on':'')+'"><i style="background:'+k[1]+'"></i>'+k[0]+'</button>';}).join('')+'</div><textarea maxlength="800" placeholder="What should Claude fix or add?"></textarea>'+
 '<div class="__b">'+(pic?'<button data-a="p" style="padding:6px;min-height:0;background:none" aria-label="Picture on or off"><img alt="" class="'+(usePic?'':'__off')+'" src="'+u+'"></button><span style="font-size:14px;color:#aab0cc">'+(usePic?'This picture goes with the note.<br>Tap it to leave it out.':'No picture. Tap to add it back.')+'</span>':'')+
 '<span style="flex:1"></span>'+(msg?'<span class="__m">'+esc(msg)+'</span>':'')+'<button data-a="x">Keep playing</button><button class="__s" data-a="s">'+PEN.replace('<svg','<svg width="18" height="18"')+'Save note</button></div></div>';}
function meter(){if(!showF){if(F){F.remove();F=null;}return;}if(F)return;F=document.createElement('div');F.className='__dv';F.style.cssText='position:fixed;left:50%;bottom:6px;transform:translateX(-50%);z-index:2147482999;pointer-events:none;background:rgba(0,0,0,.7);color:#7dff9a;font:700 14px ui-monospace,Menlo,monospace;padding:5px 11px;border-radius:9px;white-space:pre';document.documentElement.appendChild(F);var n=0,t0=pn0(),w=0,lt=t0;(function f(t){if(!F)return;n++;w=Math.max(w,t-lt);lt=t;if(t-t0>500){F.textContent=Math.round(n*1000/(t-t0))+' fps   worst '+Math.round(w)+' ms'+(spd!==1?'   speed '+spd+'x':'')+(errN?'   '+errN+' errors':'');n=0;w=0;t0=t;}raf0(f);})(t0);}
function open(){if(P)return;take(function(b){if(P)return;pic=b;usePic=!!b;hold=true;P=document.createElement('div');P.id='__dvp';P.className='__dv';P.u=b?URL.createObjectURL(b):'';draw();document.documentElement.appendChild(P);});}
function close(){if(!P)return;if(P.u)URL.revokeObjectURL(P.u);var a=document.activeElement;if(a&&a.blur)a.blur();P.remove();P=null;pic=null;hold=false;var h=held;held=[];h.forEach(function(cb){window.requestAnimationFrame(cb);});}
function save(){var t=P.querySelector('textarea'),x=t.value.trim();if(!x&&!(pic&&usePic)){t.placeholder='Type a note first';t.focus();return;}if(!x)x='See the picture';
 var h=rd('mg_hub')||{},d=h.dev=h.dev||{},o=d.obs=d.obs||{},T0=Date.now(),n={t:T0,k:kind,x:x.slice(0,800),g:1},pf=rd('mg_profile'),v=null;try{v=localStorage.getItem('mg_vapid');}catch(e){}n.w=(v||h.push&&!h.push.shared)?'main':h.push?'sister':'guest';n.by=pf&&pf.name?String(pf.name).slice(0,18):n.w==='main'?'Main iPad':n.w==='sister'?'Sister':'Guest';if(jr)n.j=1;
 var b=pic&&usePic?pic:null;if(b)n.im=1;(o[ID]=o[ID]||[]).push(n);if(!wr('mg_hub',h)){draw('Could not save. Storage is full.');P.querySelector('textarea').value=x;return;}
 if(b)db(function(q){if(!q)return;try{q.transaction('img','readwrite').objectStore('img').put(b,T0+'_0');}catch(e){}});pic=null;draw('Saved');setTimeout(close,650);}
function act(e){var b=e.target.closest&&e.target.closest('button');if(!b)return;if(b.dataset.k){kind=b.dataset.k;[].forEach.call(P.querySelectorAll('[data-k]'),function(q){q.className=q===b?'__on':'';});return;}
 if(b.dataset.v){setSpd(+b.dataset.v);var v0=P.querySelector('textarea').value;draw();P.querySelector('textarea').value=v0;return;}
 var a=b.dataset.a;if(a==='f'){showF=!showF;meter();var v1=P.querySelector('textarea').value;draw();P.querySelector('textarea').value=v1;return;}if(a==='r'){rest();location.reload();return;}if(a==='x')close();else if(a==='s')save();else if(a==='p'){usePic=!usePic;var v=P.querySelector('textarea').value;draw();P.querySelector('textarea').value=v;}}
/* this script loads before the game's own, so its listeners run first and the game never sees taps or keys meant for the note */
var dr=null;
function gate(e){var t=e.target;if(!t||t.nodeType!==1)return;if(P&&P.contains(t)){e.stopImmediatePropagation();if(e.type==='click')act(e);if(e.type==='keydown'&&e.key==='Escape')close();return;}
 if(T&&T.contains(t)){e.stopImmediatePropagation();if(e.type==='pointerdown'){dr={x:e.clientX,y:e.clientY,m:0};try{T.setPointerCapture(e.pointerId);}catch(_){}}
  else if(e.type==='pointermove'&&dr){if(Math.abs(e.clientX-dr.x)+Math.abs(e.clientY-dr.y)>10)dr.m=1;if(dr.m){T.classList.add('d');pos[ID]={s:e.clientX>innerWidth/2?'r':'l',y:e.clientY/innerHeight};place();T.classList.add('d');}}
  else if((e.type==='pointerup'||e.type==='pointercancel')&&dr){var m=dr.m;dr=null;T.classList.remove('d');if(m)wr('mg_dvpos',pos);else if(e.type==='pointerup')setTimeout(open,30);}
  else if(e.type==='touchstart'||e.type==='touchmove'){if(e.cancelable)e.preventDefault();}}
 else if(P&&/^key/.test(e.type)){e.stopImmediatePropagation();if(e.type==='keydown'&&e.key==='Escape')close();}}
['pointerdown','pointermove','pointerup','pointercancel','mousedown','mousemove','mouseup','click','dblclick','touchstart','touchmove','touchend','touchcancel','keydown','keyup','keypress','input','wheel','contextmenu'].forEach(function(t){window.addEventListener(t,gate,{capture:true,passive:false});});
function init(){var s=document.createElement('style');s.textContent=css;document.head.appendChild(s);T=document.createElement('button');T.id='__dvt';T.type='button';T.tabIndex=-1;T.setAttribute('aria-label','Write a note about this game');T.innerHTML=PEN;place();document.documentElement.appendChild(T);addEventListener('resize',place);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
