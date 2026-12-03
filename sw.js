/* CYBER offline shell — resilient startup */
const CACHE_NAME='cyber-app-v4';
const APP_SHELL=[
 '/hardwood-legends/index.html',
 '/hardwood-legends/manifest.webmanifest',
 '/hardwood-legends/cyber-icon.svg'
];
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE_NAME);
  await Promise.allSettled(APP_SHELL.map(async url=>{
   try{const response=await fetch(url,{cache:'reload'});if(response.ok)await cache.put(url,response);}catch(error){/* Network may be unavailable during install. */ }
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
 if(request.mode==='navigate'){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE_NAME);
   const cached=await cache.match('/hardwood-legends/index.html');
   const network=fetch(request).then(async response=>{
    if(response&&response.ok){await cache.put('/hardwood-legends/index.html',response.clone());}
    return response;
   }).catch(()=>null);
   if(cached){event.waitUntil(network.then(()=>undefined));return cached;}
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
