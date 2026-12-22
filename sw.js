/* CYBER offline shell — resilient startup without hijacking game pages */
const CACHE_NAME='cyber-app-v18';
const APP_SHELL=[
 '/hardwood-legends/index.html',
 '/hardwood-legends/manifest.webmanifest',
 '/hardwood-legends/cyber-icon.svg',
 '/hardwood-legends/cyber-2027-modern.css',
 '/hardwood-legends/cyber-2027-home-redesign.css',
 '/hardwood-legends/cyber-white-blue-home.css',
 '/hardwood-legends/cyber-home-experience.js',
 '/hardwood-legends/cyber-luxe-frost.css',
 '/hardwood-legends/cyber-epic-store.css',
 '/hardwood-legends/cyber-store.js'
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
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;
 /* Only the CYBER homepage gets the app-shell fallback. Never rewrite game URLs to index.html. */
 if(request.mode==='navigate'&&HOME_PATHS.includes(url.pathname)){
  /* Network-first: always show the latest homepage after a deployment.
     Use the cached copy only when the player is offline. */
  event.respondWith((async()=>{
   try{
    const response=await fetch(request,{cache:'no-store'});
    if(response&&response.ok){
     const cache=await caches.open(CACHE_NAME);
     await cache.put('/hardwood-legends/index.html',response.clone());
    }
    return response;
   }catch(error){
    const cached=await caches.match('/hardwood-legends/index.html');
    return cached||new Response('CYBER is temporarily unavailable. Check your connection and refresh.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
   }
  })());
  return;
 }
 /* Installed game pages are network-first and fall back to the saved game file offline. */
 if(request.mode==='navigate'&&url.pathname.toLowerCase().endsWith('.html')&&!HOME_PATHS.includes(url.pathname)){
  event.respondWith((async()=>{
   try{return await fetch(request)}catch(error){
    const gameCache=await caches.open('cyber-game-downloads-v1');
    const saved=await gameCache.match(request);
    return saved||new Response('This game is not available offline yet. Connect to the internet and download it from the CYBER Store first.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
   }
  })());
  return;
 }
 if(APP_SHELL.includes(url.pathname)){
  event.respondWith((async()=>{
   const cached=await caches.match(request,{ignoreSearch:true});
   if(cached)return cached;
   return fetch(request);
  })());
 }
});
