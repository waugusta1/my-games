/*mg-scroll*/(function(){
/* Keeps a scrolling list where it was when a game redraws the same screen after a tap (buy, plant, equip...). */
var set=[],snap=[],mo=null,tm=0;
function can(e){var s=getComputedStyle(e);return(/auto|scroll/.test(s.overflowY)&&e.scrollHeight>e.clientHeight+2)||(/auto|scroll/.test(s.overflowX)&&e.scrollWidth>e.clientWidth+2);}
function add(e){if(e&&e.nodeType===1&&e!==document.documentElement&&e!==document.body&&set.indexOf(e)<0)set.push(e);}
function words(e){var t=(e.textContent||'').slice(0,6000).toLowerCase().match(/[a-z\u00c0-\u024f]{3,}/g)||[],o={},n=0;t.forEach(function(w){if(!o['$'+w]){o['$'+w]=1;n++;}});return{o:o,n:n};}
function same(a,b){if(!a.n||!b.n)return false;var k=0;for(var w in a.o)if(b.o[w])k++;return k/(a.n+b.n-k)>=.6;}
function peers(tag,id,cls){return Array.prototype.filter.call(document.getElementsByTagName(tag),function(x){return x.id===id&&x.className===cls;});}
function take(e){
  for(var x=e.target;x&&x.nodeType===1&&x!==document.body;x=x.parentElement)if(set.indexOf(x)<0&&can(x))add(x);
  set=set.filter(function(x){return x.isConnected;});snap=[];
  set.forEach(function(x){if(!x.clientHeight)return;snap.push({el:x,t:x.scrollTop,l:x.scrollLeft,tag:x.tagName,id:x.id,cls:x.className,i:peers(x.tagName,x.id,x.className).indexOf(x),p:x.parentElement,w:words(x)});});
  if(!snap.length)return stop();
  if(!mo)mo=new MutationObserver(check);
  mo.observe(document.body,{childList:true,subtree:true});clearTimeout(tm);tm=setTimeout(stop,900);
}
function stop(){clearTimeout(tm);if(mo)mo.disconnect();snap=[];}
function put(x,s){if(s.t>0&&x.scrollTop===0)x.scrollTop=s.t;if(s.l>0&&x.scrollLeft===0)x.scrollLeft=s.l;}
function check(rec){
  snap.forEach(function(s){var x=s.el;
    if(x.isConnected){if((s.t>0&&x.scrollTop===0||s.l>0&&x.scrollLeft===0)&&rec.some(function(r){return r.addedNodes.length&&x.contains(r.target);})&&same(s.w,words(x)))put(x,s);return;}
    var c=peers(s.tag,s.id,s.cls),n=c[s.i]||c[0];if(!n||!same(s.w,words(n)))return;
    n.style.animation='none';if(n.parentElement&&n.parentElement!==s.p&&n.parentElement!==document.body)n.parentElement.style.animation='none';
    put(n,s);add(n);s.el=n;s.p=n.parentElement;s.w=words(n);});
}
function safe(f){return function(e){try{f(e);}catch(_){}};}
addEventListener('scroll',safe(function(e){add(e.target);}),{capture:true,passive:true});
['pointerdown','pointerup','click','keydown'].forEach(function(k){addEventListener(k,safe(take),{capture:true,passive:true});});
})();
