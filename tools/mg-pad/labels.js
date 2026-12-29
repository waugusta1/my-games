/* node tools/mg-pad/labels.js : writes the button map of every game into index.html (const PADS), for the game sheets and the controller page */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..','..');const t=fs.readFileSync(path.join(__dirname,'cfg.txt'),'utf8'),out={};
const N=['RT','LT','A','B','X','Y','RB','LB','UP','DOWN','LEFT','RIGHT','L3','R3'];
const any=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':k==='style'?{}:any,apply:()=>any,has:()=>true,construct:()=>any});
for(const p of t.split(/^=== /m).slice(1)){const i=p.indexOf('\n'),ids=p.slice(0,i).trim().split(/\s+/);let b=p.slice(i+1).replace(/^@after .*\n/,'');let o={};const mg=Object.assign(q=>{const p2=o.p2||q.p2;o=Object.assign(o,q);if(p2)o.p2=p2;},{charge:()=>({}),cyc(){},tap(){},shown(){},pauseBtn(){}});
  const env=new Proxy({mgPad:mg,Math,Object},{has:()=>true,get:(t,k)=>k===Symbol.unscopables?undefined:k in t?t[k]:any,set:()=>true});
  new Function('env','with(env){'+b.replace(/^function /gm,'var _f=function ').replace(/^let /gm,'var ')+'\n}')(env);
  const ui=o.ui===true,L=[];const lab=v=>Array.isArray(v)?v[1]:'';if(!ui){if(o.lsl||o.ls)L.push(['LS',o.lsl||'Move']);if(o.rsl||o.rs)L.push(['RS',o.rsl||'Look around']);}
  if(ui||typeof o.ui==='function'&&!o.lsl){L.push(['LS','Glide the pointer'],['DP','Jump between buttons'],['A',o.okA||'Press, or hold to drag']);if(o.tools)L.push(['LB','Previous tool'],['RB','Next tool']);if(o.rs)L.push(['RS',o.rsl||'Move the view']);}
  for(const n of N)if(lab(o[n])&&!(ui&&n==='A'))L.push([n,lab(o[n])]);(o.help||[]).forEach(r=>L.push([r[0].split(' ')[0],r[1]]));
  for(const id of ids)if(id!=='index')out[id]={l:L,...(ui?{u:1}:{}),...(o.p2?{p:1}:{}),...(o.note?{n:o.note}:{})};}
const f=path.join(R,'index.html');let s=fs.readFileSync(f,'utf8');const line='/*pads*/const PADS='+JSON.stringify(out)+';/*pads-end*/';
s=s.includes('/*pads*/')?s.replace(/\/\*pads\*\/[\s\S]*?\/\*pads-end\*\//,()=>line):s.replace('const GBT=',()=>line+'\nconst GBT=');fs.writeFileSync(f,s);console.log(Object.keys(out).length,'games',line.length,'chars');
