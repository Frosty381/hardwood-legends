/* CYBER offline shell — resilient startup without hijacking game pages */
const CACHE_NAME='cyber-app-v10';
const APP_SHELL=[
 '/hardwood-legends/index.html',
 '/hardwood-legends/manifest.webmanifest',
 '/hardwood-legends/cyber-icon.svg',
 '/hardwood-legends/cyber-collision.html',
 '/hardwood-legends/cyber-collision-quest.js'
];
const HOME_PATHS=['/hardwood-legends/','/hardwood-legends/index.html'];
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE_NAME);
  await Promise.allSettled(APP_SHELL.map(async url=>{
   try{const response=await fetch(url,{cache:'reload'});if(response.ok)await cache.put(url,response);}catch(error){/* Offline install is allowed. */}
  }));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith('cyber-app-')&&key!==CACHE_NAME).map(key=>caches.delete(key)));
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method==='GET'){
  const url=new URL(request.url);
  if(request.mode==='navigate'&&url.origin===self.location.origin&&url.pathname==='/hardwood-legends/fortnite.html'&&url.searchParams.get('cyberQuest')==='laststand'){
   event.respondWith((async()=>{
    const upstream=await fetch(request);
    if(!upstream||!upstream.ok)return upstream;
    let source=await upstream.text();
    const winHook="if(win){$('et').textContent='VICTORY ROYALE';";
    if(source.includes(winHook))source=source.replace(winHook,"if(win){window.dispatchEvent(new CustomEvent('cyber:quest-progress',{detail:{type:'victory',value:1}}));$('et').textContent='VICTORY ROYALE';");
    const questScript='<script src="cyber-collision-quest.js"></script>';
    if(!source.includes(questScript)){
     const pos=source.toLowerCase().lastIndexOf('</body>');
     if(pos>=0)source=source.slice(0,pos)+questScript+'\n'+source.slice(pos);
    }
    const headers=new Headers(upstream.headers);
    headers.delete('content-length');headers.delete('content-encoding');
    headers.set('cache-control','no-store');
    return new Response(source,{status:upstream.status,statusText:upstream.statusText,headers});
   })());
   return;
  }
 }
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;
 /* Only the CYBER homepage gets the app-shell fallback. Never rewrite game URLs to index.html. */
 if(request.mode==='navigate'&&HOME_PATHS.includes(url.pathname)){
  const network=fetch(request).then(async response=>{
   if(response&&response.ok){const cache=await caches.open(CACHE_NAME);await cache.put('/hardwood-legends/index.html',response.clone());}
   return response;
  }).catch(()=>null);
  event.respondWith((async()=>{
   const cached=await caches.match('/hardwood-legends/index.html');
   if(cached){network.catch(()=>{});return cached;}
   const response=await network;
   return response||new Response('CYBER is temporarily unavailable. Check your connection and refresh.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  })());
  return;
 }
 if(APP_SHELL.includes(url.pathname)){
  event.respondWith((async()=>{
   const cached=await caches.match(request);
   if(cached)return cached;
   return fetch(request);
  })());
 }
});
