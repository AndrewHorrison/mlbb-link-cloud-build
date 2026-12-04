const APP_ORIGIN=self.location.origin;
self.addEventListener('install',event=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
// Network-first navigation keeps site releases live in the installed APK.
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||request.mode!=='navigate')return;
 event.respondWith(fetch(request).catch(()=>new Response(
 '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MineCyber is offline</title><body style="margin:0;background:#111315;color:#ecedeb;font:16px system-ui;display:grid;min-height:100vh;place-items:center"><main style="padding:28px;text-align:center"><h2>You are offline</h2><p>Reconnect to the internet and open MineCyber again.</p><button onclick="location.reload()">Try again</button></main></body></html>',
 {status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}}
 )));
});
self.addEventListener('push',event=>{
 let payload={};try{payload=event.data?event.data.json():{}}catch(_){payload={body:event.data?.text()||'A new MineCyber update is available.'}}
 event.waitUntil(self.registration.showNotification(payload.title||'MineCyber',{
  body:payload.body||'A payment request is waiting for review.',
  icon:'/assets/minecyber-app-icon.svg',badge:'/assets/minecyber-app-icon.svg',
  tag:payload.tag||'minecyber-payment',renotify:true,
  data:{url:payload.url||'/?minecyber=payments'}
 }));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const destination=new URL(event.notification.data?.url||'/?minecyber=payments',APP_ORIGIN).href;
 event.waitUntil((async()=>{
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const client of windows){if(client.url.startsWith(APP_ORIGIN)&&'focus'in client){await client.focus();if('navigate'in client)await client.navigate(destination);return}}
  await self.clients.openWindow(destination);
 })());
});
