/* ---------- account + cloud saves (My Games Sync) ---------- */
const CS_URL=SYNC_URL;
const CS_SKIP=/^(mg_acct|mg_ghkey$|mg_vapid|mg_push_sent$|mg_sync|mg_devtry$|mg_backup_t$|mg_pubq$|mg_jarvis_url$)/;
const CS_MAXKEY=2500000;
const CSI={user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 12.2a4.1 4.1 0 1 0 0-8.2 4.1 4.1 0 0 0 0 8.2z"/><path d="M4.2 20.4c.9-3.7 4-5.9 7.8-5.9s6.9 2.2 7.8 5.9"/></svg>',
  mail:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 5.5h15a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17V7a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M3.6 6.6l8.4 6.3 8.4-6.3"/></svg>',
  cloud:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18.5a4.5 4.5 0 0 1-.5-9 6 6 0 0 1 11.5 1.2A3.9 3.9 0 0 1 17.5 18.5z"/><path d="M9.3 13.6l2 2 3.6-3.8"/></svg>',
  sync:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 9A8 8 0 0 0 5.2 7.4M4.5 15a8 8 0 0 0 14.3 1.6"/><path d="M19.8 4.2V9h-4.8M4.2 19.8V15H9"/></svg>',
  out:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4.5h3.5A1.5 1.5 0 0 1 19 6v12a1.5 1.5 0 0 1-1.5 1.5H14"/><path d="M10 8l-4 4 4 4M6 12h9"/></svg>',
  undo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 5.5L4 10l4.5 4.5"/><path d="M4.5 10h9.2a5.8 5.8 0 0 1 0 11.6H9"/></svg>'};
function csGet(){try{return JSON.parse(localStorage.getItem('mg_acct')||'null');}catch(e){return null;}}
function csSet(a){try{if(a)localStorage.setItem('mg_acct',JSON.stringify(a));else localStorage.removeItem('mg_acct');}catch(e){}}
function csHashes(){try{return JSON.parse(localStorage.getItem('mg_acct_h')||'{}')||{};}catch(e){return{};}}
function csSetHashes(h){try{localStorage.setItem('mg_acct_h',JSON.stringify(h));}catch(e){}}
function csHash(s){if(s==null)return'x';let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return(h>>>0).toString(36)+':'+s.length;}
function csKeys(){const o=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&!CS_SKIP.test(k))o.push(k);}}catch(e){}return o;}
/* the hub save keeps this device's update-alert setup out of the cloud */
function csVal(k){let v=null;try{v=localStorage.getItem(k);}catch(e){}if(k==='mg_hub'&&v){try{const o=JSON.parse(v);delete o.push;v=JSON.stringify(o);}catch(e){}}return v;}
function csDeepMax(a,b){if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)&&!Array.isArray(b)){const o={...a};for(const k in b)o[k]=k in a?csDeepMax(a[k],b[k]):b[k];return o;}if(typeof a==='number'&&typeof b==='number')return Math.max(a,b);return b;}
function csApply(k,v){try{
  if(v==null){localStorage.removeItem(k);if(k==='mg_hub'){for(const x of Object.keys(hub))if(x!=='push')delete hub[x];}return;}
  if(k==='mg_hub'){let o;try{o=JSON.parse(v)||{};}catch(e){return;}const cur=hub||{};
    if(cur.push)o.push=cur.push;else delete o.push;
    for(const f of['plays','time'])if(cur[f]&&o[f])o[f]=csDeepMax(cur[f],o[f]);
    for(const x of Object.keys(hub))delete hub[x];Object.assign(hub,o);hub.plays=hub.plays||{};hub.last=hub.last||{};hub.time=hub.time||{};hub.fav=hub.fav||[];
    localStorage.setItem('mg_hub',JSON.stringify(hub));return;}
  if(k==='mg_stats'){const cur=localStorage.getItem(k);if(cur){try{v=JSON.stringify(csDeepMax(JSON.parse(cur),JSON.parse(v)));}catch(e){}}}
  localStorage.setItem(k,v);}catch(e){}}

/* play report: a signed-in device reports to its account's own file */
function csReport(){try{const a=csGet();let u;if(a&&a.tok&&a.rid)u=SYNC_URL+'?who='+a.rid;else{const w=mgWho();u=w==='main'?SYNC_URL:SYNC_SPLIT?SYNC_URL+'?who='+w:'';}
  const old=localStorage.getItem('mg_sync')||'';if(u)localStorage.setItem('mg_sync',u);else localStorage.removeItem('mg_sync');if(old!==u)localStorage.removeItem('mg_sync_s3');}catch(e){}}
let csBusy=null,csNote='';
async function csPost(body,{keep,ms}={}){const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),ms||25000);
  try{const r=await fetch(CS_URL,{method:'POST',credentials:'omit',redirect:'follow',keepalive:!!keep,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body),signal:ctl.signal});
    const t=await r.text();let j=null;try{j=JSON.parse(t);}catch(e){}
    if(!j||typeof j!=='object')return{ok:0,err:'old'};return j;}
  catch(e){return{ok:0,err:'net'};}finally{clearTimeout(tm);}}
function csErr(e){return({net:'Could not reach My Games Sync. Are you online?',old:'My Games Sync needs its update first (see the steps Claude gave you).',email:'That email does not look right. Check it and try again.',slow:'Too many codes asked for this email. Wait an hour and try again.',full:'There are already 15 accounts. Ask Claude to allow more.',expired:'That code ran out or had too many tries. Send a new code.',code:'That code is not right. Check the email and try again.',signin:'This device was signed out. Sign in again.',big:'Your saves are too big to upload.',server:'My Games Sync had a problem. Try again in a minute.'})[e]||'Something went wrong. Try again.';}

/* snapshot of what a sign-in replaced, so it can be undone */
function csIdb(){return new Promise((res,rej)=>{const q=indexedDB.open('mg-acct',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error);});}
async function csUndoPut(v){try{const d=await csIdb();await new Promise(r=>{const t=d.transaction('kv','readwrite');if(v)t.objectStore('kv').put(v,'undo');else t.objectStore('kv').delete('undo');t.oncomplete=r;t.onerror=r;});d.close();}catch(e){}}
async function csUndoGet(){try{const d=await csIdb();const v=await new Promise(r=>{const q=d.transaction('kv').objectStore('kv').get('undo');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null);});d.close();return v&&Date.now()-v.t<7*864e5?v:null;}catch(e){return null;}}

/* one round trip: send what changed here, get what changed elsewhere */
async function csSync(o={}){const a=csGet();if(!a||!a.tok||csBusy)return{ok:0,err:'busy'};if(navigator.onLine===false)return{ok:0,err:'net'};
  csBusy='sync';try{
    try{localStorage.setItem('mg_hub',JSON.stringify(hub));}catch(e){}
    const H=csHashes(),now=Date.now(),ch={},keys=csKeys(),seen={};let size=0;csNote='';
    const mode=o.mode||'';
    for(const k of keys){seen[k]=1;const v=csVal(k);if(v&&v.length>CS_MAXKEY){csNote='Some very big saves stay on this device only.';continue;}
      if(mode==='cloud')continue;
      if(mode==='device'||H[k]!==csHash(v)){ch[k]={v,t:now};size+=(v||'').length;}}
    if(mode!=='device'&&mode!=='cloud')for(const k in H)if(!seen[k]&&!CS_SKIP.test(k)&&H[k]!=='x'){ch[k]={v:null,t:now};}
    const since=mode?0:(a.r||0);
    const res=await csPost({a:'sync',tok:a.tok,since,ch},{keep:o.keep&&size<50000,ms:o.keep?8000:45000});
    if(!res.ok){if(res.err==='signin'){a.tok='';a.lost=1;csSet(a);csReport();}a.err=res.err;a.errT=now;csSet(a);return res;}
    const got=res.k||{},undo=mode==='cloud'?{}:null;let applied=0,games=0;
    for(const k in got){if(CS_SKIP.test(k))continue;const cur=csVal(k);if(cur===got[k].v){H[k]=csHash(cur);continue;}
      if(undo&&!(k in undo))undo[k]=(()=>{try{return localStorage.getItem(k);}catch(e){return null;}})();
      csApply(k,got[k].v);H[k]=csHash(got[k].v);applied++;if(k!=='mg_hub'&&k!=='mg_stats')games++;}
    for(const k in ch)if(!(k in got))H[k]=ch[k].v==null?'x':csHash(ch[k].v);
    for(const k in H)if(H[k]==='x')delete H[k];
    csSetHashes(H);
    if(undo&&Object.keys(undo).length)await csUndoPut({t:now,email:a.email,k:undo});
    const b=csGet()||a;b.r=res.r;b.last=Date.now();b.n=res.n;if(res.rid)b.rid=res.rid;delete b.err;delete b.errT;delete b.lost;delete b.fresh;csSet(b);
    csReport();return{ok:1,applied,games};}
  finally{csBusy=null;}}

let csTimer=null;
async function csAuto(){const a=csGet();if(!a||!a.tok||a.fresh||document.hidden)return;const r=await csSync();
  if(r.ok&&r.applied){try{render();}catch(e){}if($('sheet')&&$('sheet').open&&$('csAcc'))openAccount();if(r.games)csToast('Saves updated from your account');}}
function csStart(){if(csTimer)return;csReport();setTimeout(csAuto,1200);csTimer=setInterval(csAuto,90000);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){const a=csGet();if(a&&a.tok&&!a.fresh)csSync({keep:1});}else csAuto();});
  addEventListener('pagehide',()=>{const a=csGet();if(a&&a.tok&&!a.fresh)csSync({keep:1});});
  addEventListener('online',csAuto);
  try{const n=+sessionStorage.getItem('mg_acct_note')||0;if(n&&Date.now()-n<15000){sessionStorage.removeItem('mg_acct_note');setTimeout(()=>csToast('Saves updated from your account'),600);}}catch(e){}}
function csToast(msg){const d=document.createElement('div');d.className='cstoast';d.innerHTML=CSI.cloud+'<span>'+esc(msg)+'</span>';document.body.appendChild(d);requestAnimationFrame(()=>d.classList.add('on'));setTimeout(()=>{d.classList.remove('on');setTimeout(()=>d.remove(),400);},3200);}

/* ---------- account screens ---------- */
let csEmail='',csWait=0;
function csLine(){const a=csGet();if(!a)return'Not signed in. Sign in to keep your saves on every device.';if(!a.tok)return'Signed out on this device. Tap to sign in again.';if(a.fresh)return'Signed in as '+a.email+'. Choose how to combine saves.';return'Signed in as '+a.email+(a.last?'. Synced '+ago(a.last)+'.':'.');}
function csIn(id,attrs,ph){return`<input id="${id}" ${attrs} placeholder="${ph}" class="csin">`;}
function csHead(title){return`<div class="ms" id="csAcc">${dvX()}${dvBack('data-dv-set="1"','Settings')}<h2>${title}</h2>`;}
function csMsg(m){return m?`<p class="dvnote${m[1]?' dvwarn':''}">${esc(m[0])}</p>`:'';}
async function openAccount(view,msg){const a=csGet();
  if(!view)view=a&&a.fresh&&a.tok?'choose':a&&a.tok?'in':csEmail&&csWait?'code':'out';
  if(view==='out'){dvShow(`${csHead('Account')}
    <div class="cshero">${CSI.cloud}<p>Sign in with your email so your saves, badges and stats follow you to any device, like a Mac or a new iPad. Everyone in the family can have their own account.</p></div>
    ${csMsg(msg)}
    <label class="cslab" for="csEm">Your email</label>${csIn('csEm',`type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" value="${esc(csEmail||(a&&a.email)||'')}"`,'name@gmail.com')}
    <p class="cssmall">We email you a 6-digit code. No password needed.</p>
    <div class="acts"><button class="play" data-cs-send="1">${CSI.mail}Send code</button><button class="ghost" data-dv-set="1">Back</button></div></div>`);
    const i=$('csEm');i.onkeydown=e=>{if(e.key==='Enter')csSend();};return;}
  if(view==='code'){dvShow(`${csHead('Check your email')}
    <p>We sent a 6-digit code to <b>${esc(csEmail)}</b>. It can take a minute. Look in spam too.</p>${csMsg(msg)}
    ${csIn('csCode',`inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*"`,'123456')}
    <div class="acts"><button class="play" data-cs-verify="1">Sign in</button><button class="ghost" data-cs-send="1">Send a new code</button><button class="ghost" data-cs-other="1">Use a different email</button></div></div>`);
    const i=$('csCode');i.classList.add('cscode');i.oninput=()=>{i.value=i.value.replace(/\D/g,'').slice(0,6);if(i.value.length===6)csVerify();};return;}
  if(view==='choose'){dvShow(`${csHead('Your account already has saves')}
    <p>This device has its own saves too. When both have a save for the same game, which one should win? Games that only one side has are kept either way, and badges and stats are combined.</p>${csMsg(msg)}
    <div class="cschoice"><button class="srow" data-cs-mode="cloud">${CSI.cloud}<span><b>Use my account's saves</b><small>Best when this is a new or less-used device</small></span>${DVI.chev}</button>
    <button class="srow" data-cs-mode="device">${CSI.user}<span><b>Keep this device's saves</b><small>Best when this device has your newest progress</small></span>${DVI.chev}</button></div>
    <p class="cssmall">Anything replaced can be undone from this screen for 7 days.</p>
    <div class="acts"><button class="ghost" data-cs-out="1">Cancel and sign out</button></div></div>`);return;}
  if(view==='retry'){dvShow(`${csHead('Account')}${csMsg(msg)}<p>You are signed in as <b>${esc(a.email)}</b>, but your saves have not synced yet.</p>
    <div class="acts"><button class="play" data-cs-mode="${esc(arguments[2]||'cloud')}">${CSI.sync}Try again</button><button class="ghost" data-cs-out="1">Cancel and sign out</button></div></div>`);return;}
  if(view==='busy'){dvShow(`${csHead('Account')}<div class="cshero csspin">${CSI.sync}<p>${esc(msg||'Syncing your saves...')}</p></div><div class="acts"><button class="ghost" data-close="1">Close</button></div></div>`);return;}
  if(view==='outq'){dvShow(`${csHead('Sign out of this device?')}<p>Your saves stay on this device and in your account. This device just stops syncing until you sign in again.</p>
    <div class="acts"><button class="play" data-cs-out="1">${CSI.out}Sign out</button><button class="ghost" data-cs-acc="1">Back</button></div></div>`);return;}
  const u=await csUndoGet();
  dvShow(`${csHead('Account')}
    <div class="csme"><i>${esc((a.email||'?')[0].toUpperCase())}</i><span><b>${esc(a.email)}</b><small>${a.err?esc(csErr(a.err)):a.last?'Synced '+esc(ago(a.last)):'Not synced yet'}${a.n?' · '+a.n+' saves in your account':''}</small></span></div>
    ${csMsg(msg)}${csNote?`<p class="dvnote">${esc(csNote)}</p>`:''}
    <p>Saves upload when you come back to the hub or leave the app, and download when the hub opens. The newest save of each game wins. Very big files like Cart Bay games and pet photos stay on each device (use Backup for those).</p>
    <button class="srow" data-cs-now="1">${CSI.sync}<span><b>Sync now</b><small>Send and get the newest saves</small></span>${DVI.chev}</button>
    ${u?`<button class="srow" data-cs-undo="1">${CSI.undo}<span><b>Undo sign-in changes</b><small>Put back the ${Object.keys(u.k).length} save${Object.keys(u.k).length===1?'':'s'} replaced when you signed in</small></span>${DVI.chev}</button>`:''}
    <button class="srow" data-cs-outq="1">${CSI.out}<span><b>Sign out of this device</b><small>Your saves stay here</small></span>${DVI.chev}</button>
    <div class="acts" style="margin-top:14px"><button class="ghost" data-dv-set="1">Back</button><button class="ghost" data-close="1">Close</button></div></div>`);}
async function csSend(){const i=$('csEm');if(i)csEmail=i.value.trim().toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(csEmail)){openAccount('out',[csErr('email'),1]);return;}
  openAccount('busy','Sending a code to '+csEmail+'...');const r=await csPost({a:'code',email:csEmail});
  if(!r.ok){openAccount(csWait?'code':'out',[csErr(r.err),1]);return;}csWait=Date.now();blip('tick');openAccount('code');}
async function csVerify(){const i=$('csCode'),c=(i&&i.value||'').replace(/\D/g,'');if(c.length!==6){openAccount('code',['Type all 6 numbers.',1]);return;}
  openAccount('busy','Signing in...');const r=await csPost({a:'verify',email:csEmail,code:c});
  if(!r.ok){openAccount(r.err==='expired'?'code':'code',[csErr(r.err),1]);return;}
  csWait=0;const own=csKeys().filter(k=>k!=='mg_hub'&&k!=='mg_stats').length;
  csSet({email:r.email,tok:r.tok,r:0,n:r.n,rid:r.rid,fresh:1});csSetHashes({});csReport();
  if(r.n&&own){blip('up');openAccount('choose');return;}
  await csFirst(r.n?'cloud':'device');}
async function csFirst(mode){openAccount('busy',mode==='cloud'?'Getting your saves...':'Uploading your saves...');
  const a=csGet();if(a){a.fresh=0;csSet(a);}
  const r=await csSync({mode});if(!r.ok){const b=csGet();if(!b||!b.tok){openAccount('out',[csErr(r.err),1]);return;}b.fresh=1;csSet(b);openAccount('retry',[csErr(r.err),1],mode);return;}
  blip('up');if(r.applied){try{sessionStorage.setItem('mg_acct_note',String(Date.now()));}catch(e){}openAccount('busy','Done! Loading your saves...');setTimeout(()=>location.reload(),700);return;}
  openAccount('in',['Signed in. Your saves now sync automatically.']);}
async function csOut(){const a=csGet();if(a&&a.tok)csPost({a:'out',tok:a.tok},{ms:6000});csSet(null);csSetHashes({});csReport();csEmail='';csWait=0;render();openAccount('out',['Signed out. Your saves are still on this device.']);}
async function csUndo(){const u=await csUndoGet();if(!u)return openAccount('in');for(const k in u.k)csApply(k,u.k[k]);const H=csHashes();for(const k in u.k)delete H[k];csSetHashes(H);await csUndoPut(null);
  openAccount('busy','Putting your old saves back...');await csSync();try{sessionStorage.setItem('mg_acct_note',String(Date.now()));}catch(e){}location.reload();}
document.addEventListener('click',e=>{const t=e.target,c=s=>t.closest(s);let b;
  if(c('[data-cs-acc]')){openAccount();return;}
  if(c('[data-cs-send]')){csSend();return;}
  if(c('[data-cs-verify]')){csVerify();return;}
  if(c('[data-cs-other]')){csWait=0;openAccount('out');return;}
  if(b=c('[data-cs-mode]')){csFirst(b.dataset.csMode);return;}
  if(c('[data-cs-now]')){(async()=>{openAccount('busy');const r=await csSync();if(r.ok&&r.applied)try{render();}catch(e){}openAccount('in',r.ok?[r.games?'Got your newest saves.':'All synced.']:[csErr(r.err),1]);})();return;}
  if(c('[data-cs-outq]')){openAccount('outq');return;}
  if(c('[data-cs-out]')){csOut();return;}
  if(c('[data-cs-undo]')){csUndo();return;}
});
csStart();
