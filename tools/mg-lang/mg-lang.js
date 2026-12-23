/*mg-lang*/(function(){
/* Spanish mode. The hub setting is localStorage mg_lang ('es'). Word lists: lang/es.js (all games) and lang/es-<game>.js.
   Text is swapped as it appears, in the page and on canvas. Numbers become # and * stands for anything (names).
   Anything inside [data-nt] (chat messages, names people typed) is never touched. */
var L='';try{L=localStorage.getItem('mg_lang')||'';}catch(e){}
window.mgLang=L;window.mgEn=function(s){return s;};if(L!=='es')return;
var id=(location.pathname.split('/').pop()||'index').replace('.html','')||'index',M=new Map(),P=[],C=new Map(),R=new Map(),miss=window.__mgMiss={};
document.documentElement.lang='es';
window.mgES=function(o){for(var k in o){if(k.indexOf('*')>=0)P.push([new RegExp('^'+k.replace(/[.+?^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'(.+?)').replace(/#/g,'(\\d[\\d.,]*)')+'$'),o[k]]);else M.set(k,o[k]);}C.clear();};
function look(s){var v=M.get(s);if(v!==undefined)return v;var n=[],k=s.replace(/\d[\d.,]*\d|\d/g,function(x){n.push(x);return'#';});
  if(n.length){v=M.get(k);if(v!==undefined){var i=0;return v.replace(/#/g,function(){return n[i++];});}}
  if(s.length<260)for(var j=0;j<P.length;j++){var m=P[j][0].exec(s);if(m){var q=1;return P[j][1].replace(/[*#]/g,function(){var w=m[q++]||'',t=M.get(w);return t===undefined?w:t;});}}
  /* same words in capitals, or with a colon at the end */
  if(s.length>2&&s===s.toUpperCase()&&/[A-Z]{2}/.test(s)){var low=s.charAt(0)+s.slice(1).toLowerCase();v=M.get(low);if(v!==undefined)return v.toUpperCase();}
  var e=/^(.*?)(\s?[:.!?,\u00b7]+)$/.exec(s);if(e&&(v=M.get(e[1]))!==undefined)return(e[2].indexOf('!')>=0&&v.charAt(0)!=='\u00a1'?'\u00a1':'')+v+e[2];return undefined;}
function tr(s){if(!s||s.length>1500)return s;var c=C.get(s);if(c!==undefined)return c;var out=s;if(/[A-Za-z]{2}/.test(s)&&!R.has(s.trim())){var a=/^\s*/.exec(s)[0],b=/\s*$/.exec(s)[0],t=s.trim().replace(/\s+/g,' ').replace(/\u2019/g,"'"),v=look(t);if(v!==undefined){out=a+v+b;if(R.size>4000)R.clear();R.set(out.trim(),t);}else if(window.__mgLog)miss[t]=(miss[t]||0)+1;}
  if(C.size>6000)C.clear();C.set(s,out);return out;}
window.mgT=tr;window.mgEn=function(s){return R.get(s)||s;};
var SK={SCRIPT:1,STYLE:1,TEXTAREA:1,NOSCRIPT:1};
function skip(e){return !e||SK[e.nodeName]||(e.closest&&e.closest('[data-nt]'));}
function text(n){var v=n.nodeValue;if(!v||n.__t===v)return;if(skip(n.parentNode))return;var o=tr(v);n.__t=o;if(o!==v)n.nodeValue=o;}
var AT=['placeholder','aria-label','title','alt'];
function attrs(e){for(var i=0;i<4;i++){var v=e.getAttribute(AT[i]);if(v){var o=tr(v);if(o!==v&&!skip(e.nodeName==='TEXTAREA'?e.parentNode:e))e.setAttribute(AT[i],o);}}}
function walk(r){if(r.nodeType===3)return text(r);if(r.nodeType!==1&&r.nodeType!==9)return;if(r.nodeType===1){if(SK[r.nodeName]&&r.nodeName!=='TEXTAREA')return;attrs(r);}
  var w=document.createTreeWalker(r,5),n;while(n=w.nextNode())n.nodeType===3?text(n):attrs(n);}
function go(){walk(document.documentElement);document.title=tr(document.title);
  new MutationObserver(function(q){for(var i=0;i<q.length;i++){var m=q[i];if(m.type==='characterData')text(m.target);else if(m.type==='attributes'){if(m.target.getAttribute(m.attributeName))attrs(m.target);}else for(var j=0;j<m.addedNodes.length;j++)walk(m.addedNodes[j]);}}).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:AT});}
/* canvas text: translated, and squeezed a little if the Spanish is much longer */
try{var X=CanvasRenderingContext2D.prototype,mt=X.measureText;['fillText','strokeText'].forEach(function(f){var o=X[f];X[f]=function(s,x,y,w){s=String(s);var t=tr(s);if(t===s)return w===undefined?o.call(this,s,x,y):o.call(this,s,x,y,w);var a=mt.call(this,s).width*1.35+8;return o.call(this,t,x,y,w===undefined?a:Math.min(w,a));};});
  X.measureText=function(s){return mt.call(this,tr(String(s)));};}catch(e){}
document.write('<script src="lang/es.js"><\/script>'+(' /*HAVE*/ '.indexOf(' '+id+' ')>=0?'<script src="lang/es-'+id+'.js"><\/script>':''));
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
