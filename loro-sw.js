// Loro alerts only. The site's own worker (sw.js) keeps doing offline play and update alerts.
const T={en:{msg:'New message',pic:'Sent you a picture',stk:'Sent you a sticker',req:'Wants to be your friend',acc:'You are friends now. Say hello!',test:'Alerts work on this device.',some:'You have a new message.'},
 es:{msg:'Mensaje nuevo',pic:'Te mandó una foto',stk:'Te mandó un sticker',req:'Quiere ser tu amigo',acc:'Ya son amigos. ¡Saluda!',test:'Los avisos funcionan en este dispositivo.',some:'Tienes un mensaje nuevo.'}};
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{};}catch(_){}
  e.waitUntil((async()=>{const t=T[d.l==='es'?'es':'en'],msg=d.k==='msg'||d.k==='pic'||d.k==='stk',tag='loro-'+(d.k==='test'?'test':(msg?'':'f-')+(d.id||'any'));
    let n=1;if(msg)try{(await self.registration.getNotifications({tag})).forEach(o=>{n=Math.max(n,((o.data&&o.data.n)||0)+1);});}catch(_){}
    await self.registration.showNotification((d.n||'Loro')+(n>1?' ('+n+')':''),{body:d.x||t[d.k]||t.some,icon:'icon-192.png',badge:'icon-192.png',tag,renotify:true,data:{n,id:msg||d.k==='acc'?d.id||'':''}});
    if(d.k!=='test'&&self.navigator&&self.navigator.setAppBadge)await self.navigator.setAppBadge().catch(()=>{});
  })());});
self.addEventListener('notificationclick',e=>{e.notification.close();const id=(e.notification.data&&e.notification.data.id)||'',url=new URL('loro.html'+(id?'#f='+id:''),self.location.href).href;
  e.waitUntil((async()=>{const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true}),at=p=>cs.find(c=>p.test(new URL(c.url).pathname));
    // Loro and the hub open the chat themselves; from inside a game a window is opened, so the game can save first
    const c=at(/\/loro\.html$/)||at(/\/(index\.html)?$/);
    if(c){try{await c.focus();}catch(_){}c.postMessage({loro:1,id});return;}
    return self.clients.openWindow(url);})());});
