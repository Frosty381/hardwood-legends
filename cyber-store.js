(()=>{'use strict';
const STORE_KEY='cyber_store_installed_v1';
const GAME_CACHE='cyber-game-downloads-v1';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const read=()=>{try{const x=JSON.parse(localStorage.getItem(STORE_KEY)||'{}');return x&&typeof x==='object'?x:{}}catch(e){return{}}};
const write=x=>{try{localStorage.setItem(STORE_KEY,JSON.stringify(x))}catch(e){}};
let installed=read(),busy=new Set(),games=new Map();
const toast=message=>{let old=$('.cyber-store-toast');if(old)old.remove();const el=document.createElement('div');el.className='cyber-store-toast';el.setAttribute('role','status');el.textContent=message;document.body.append(el);setTimeout(()=>el.remove(),3800)};
const setText=(el,value)=>{if(el&&el.textContent!==value)el.textContent=value};
const gameName=card=>$('h3',card)?.textContent.trim()||'CYBER GAME';
const gameHref=anchor=>{try{const u=new URL(anchor.getAttribute('href'),location.href);if(u.origin!==location.origin||!u.pathname.toLowerCase().endsWith('.html'))return null;return u}catch(e){return null}};
function collect(){
 games=new Map();
 $$('#gameGrid .game-card').forEach(card=>{
  const a=$('.game-foot a[href]',card),u=a&&gameHref(a);
  if(!a||!u||/coming soon/i.test(card.innerText))return;
  const path=u.pathname;
  games.set(path,{id:path,url:u.href,path,name:gameName(card),anchor:a,card});
 });
}
function titleForPath(path){return games.get(path)?.name||decodeURIComponent(path.split('/').pop()||'CYBER Game').replace(/\.html?$/i,'').replace(/[-_]/g,' ')}
function setAnchor(a,path){
 const item=installed[path],isBusy=busy.has(path);
 if(isBusy){setText(a,'PREPARING…');a.classList.remove('cyber-installed');a.setAttribute('aria-label','Preparing game download');return}
 if(item){setText(a,'PLAY NOW  ↗');a.classList.add('cyber-installed');a.setAttribute('aria-label','Play downloaded game '+(item.name||titleForPath(path)));a.dataset.cyberInstalled='true'}
 else{setText(a,'DOWNLOAD  ↓');a.classList.remove('cyber-installed');a.setAttribute('aria-label','Download '+titleForPath(path)+' before playing');a.dataset.cyberInstalled='false'}
}
function refresh(){
 collect();
 games.forEach((g,path)=>setAnchor(g.anchor,path));
 const spotlight=$('#cyberSpotlightPlay'),feature=$('#hqFeatureLink');
 [spotlight,feature].forEach(a=>{
  if(!a)return;const u=gameHref(a);if(!u||!games.has(u.pathname))return;
  const path=u.pathname;
  setText(a,busy.has(path)?'PREPARING DOWNLOAD…':installed[path]?'PLAY GAME  ↗':'DOWNLOAD GAME  ↓');
  a.dataset.cyberGamePath=path;
 });
 renderLibrary();
}
function createStoreChrome(){
 const header=$('.cyber-site-header'),main=$('main');
 if(!header||!main)return;
 const side=document.createElement('aside');side.id='cyberStoreSidebar';side.setAttribute('aria-label','Store navigation');
 side.innerHTML='<div class="cyber-store-side-label">DISCOVER</div><a class="cyber-store-side-link active" href="#store" data-store-nav="store"><span class="store-side-icon">⌂</span><span>Store</span></a><a class="cyber-store-side-link" href="#discover" data-store-nav="discover"><span class="store-side-icon">⌕</span><span>Browse games</span></a><a class="cyber-store-side-link" href="#cyber-library" data-store-nav="library"><span class="store-side-icon">▣</span><span>My Library</span></a><a class="cyber-store-side-link" href="#cyber-library" data-store-nav="downloads"><span class="store-side-icon">↓</span><span>Downloads</span></a><div class="cyber-store-side-spacer"></div><div class="cyber-store-side-label">CYBER COMMUNITY</div><a class="cyber-store-side-link" href="social.html"><span class="store-side-icon">◎</span><span>Friends</span></a><a class="cyber-store-side-link" href="updates.html"><span class="store-side-icon">✦</span><span>News & updates</span></a><div class="cyber-store-side-note">CYBER STORE<br>Discover. Download. Play.</div>';
 document.body.insertBefore(side,main);
 const nav=$('.cyber-site-header .navlinks');
 if(nav&&!$('a[href="#cyber-library"]',nav)){const a=document.createElement('a');a.href='#cyber-library';a.textContent='Library';nav.append(a)}
 const account=document.createElement('button');account.type='button';account.id='cyberStoreAccountButton';account.textContent='ACCOUNT  ↗';account.addEventListener('click',()=>$('#accountBtn')?.click());
 const right=$('.cyber-site-header .header-edition');if(right)right.replaceWith(account);else $('.cyber-site-header .nav')?.append(account);
 const discover=$('#discover');
 if(discover&&!$('#cyber-library')){
  const section=document.createElement('section');section.id='cyber-library';section.className='cyber-library';
  section.innerHTML='<div class="wrap"><div class="store-section-head"><div><h2>My Library</h2><p>Games you have downloaded. The web version is used to launch; some online features still need internet.</p></div><p id="cyberLibraryCount">0 games installed</p></div><div class="cyber-library-list" id="cyberLibraryList"></div></div>';
  discover.parentNode.insertBefore(section,discover);
 }
 const top=$('.cyber-home-top');if(top)top.id='store';
}
function renderLibrary(){
 const host=$('#cyberLibraryList'),count=$('#cyberLibraryCount');if(!host)return;
 const entries=Object.entries(installed).filter(([path])=>path.endsWith('.html'));
 if(count)count.textContent=entries.length+' game'+(entries.length===1?'':'s')+' installed';
 host.replaceChildren();
 if(!entries.length){const blank=document.createElement('div');blank.className='cyber-library-empty';blank.textContent='Your library is empty. Download a game from the Store and it will appear here.';host.append(blank);return}
 entries.sort((a,b)=>(b[1].installedAt||0)-(a[1].installedAt||0)).forEach(([path,item])=>{
  const row=document.createElement('article');row.className='cyber-library-item';
  const icon=document.createElement('div');icon.className='cyber-library-icon';icon.textContent=(item.name||titleForPath(path)).split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toUpperCase();
  const copy=document.createElement('div');copy.className='cyber-library-copy';
  const name=document.createElement('b');name.textContent=item.name||titleForPath(path);
  const meta=document.createElement('span');meta.textContent='INSTALLED · '+(item.size?formatSize(item.size):'DOWNLOAD SAVED');
  copy.append(name,meta);
  const play=document.createElement('a');play.href=path;play.textContent='PLAY';
  const remove=document.createElement('button');remove.type='button';remove.className='cyber-library-remove';remove.textContent='REMOVE';remove.dataset.removeGame=path;
  row.append(icon,copy,play,remove);host.append(row);
 });
}
function formatSize(bytes){if(!bytes)return'';return bytes>1024*1024?(bytes/1024/1024).toFixed(1)+' MB':Math.max(1,Math.round(bytes/1024))+' KB'}
function filenameFor(path){return decodeURIComponent(path.split('/').pop()||'cyber-game.html').replace(/[^\w .()-]/g,'_')}
function triggerDownload(url,filename){
 const a=document.createElement('a');a.href=url;a.download=filename;a.rel='noopener';a.dataset.cyberFileDownload='true';a.style.display='none';document.body.append(a);a.click();a.remove();
}
async function cacheGame(url,blob){
 if(!('caches'in window))return false;
 try{const cache=await caches.open(GAME_CACHE);await cache.put(url,new Response(blob,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}}));return true}catch(e){console.warn('CYBER game cache unavailable',e);return false}
}
async function installGame(g,a){
 if(busy.has(g.id))return;
 busy.add(g.id);refresh();
 const fileName=filenameFor(g.path);
 /* Start the real same-origin file download directly from the user's click. */
 triggerDownload(g.url,fileName);
 toast('Downloading '+g.name+' to your device…');
 try{
  const response=await fetch(g.url,{cache:'no-store'});
  if(!response.ok)throw new Error('Download request failed ('+response.status+')');
  const blob=await response.blob();
  const cached=await cacheGame(g.url,blob);
  installed[g.id]={name:g.name,installedAt:Date.now(),size:blob.size,cached};
  write(installed);
  toast(cached?g.name+' added to My Library.':'Download started for '+g.name+'.');
 }catch(error){
  /* The browser download has already been started; retain the install entry so
     the player can launch the hosted version even if Cache Storage is blocked. */
  installed[g.id]={name:g.name,installedAt:Date.now(),size:0,cached:false};
  write(installed);
  toast('Download started. '+g.name+' is now in My Library.');
  console.warn('CYBER download cache setup failed:',error);
 }finally{busy.delete(g.id);refresh()}
}
function resolveAnchor(anchor){
 if(!anchor)return null;
 const u=gameHref(anchor);if(!u)return null;
 const g=games.get(u.pathname);
 if(g)return g;
 if(anchor.id==='cyberSpotlightPlay'||anchor.id==='hqFeatureLink')return {id:u.pathname,path:u.pathname,url:u.href,name:titleForPath(u.pathname),anchor};
 return null;
}
document.addEventListener('click',event=>{
 const remove=event.target.closest('[data-remove-game]');
 if(remove){const path=remove.dataset.removeGame;delete installed[path];write(installed);if('caches'in window)caches.open(GAME_CACHE).then(c=>c.delete(new URL(path,location.origin).href)).catch(()=>{});refresh();toast('Removed from My Library. The file in your Downloads folder is not deleted.');return}
 const a=event.target.closest('a[href]');if(!a||a.dataset.cyberFileDownload==='true')return;
 const g=resolveAnchor(a);if(!g)return;
 if(!installed[g.id]){event.preventDefault();event.stopImmediatePropagation();installGame(g,a)}
},true);
function watch(){
 const grid=$('#gameGrid');if(grid)new MutationObserver(()=>refresh()).observe(grid,{childList:true});
 ['#cyberSpotlightPlay','#hqFeatureLink'].forEach(sel=>{const a=$(sel);if(a)new MutationObserver(()=>refresh()).observe(a,{attributes:true,attributeFilter:['href']})});
}
createStoreChrome();
refresh();
watch();
$$('#cyberStoreSidebar [data-store-nav]').forEach(a=>a.addEventListener('click',()=>{$$('#cyberStoreSidebar .cyber-store-side-link').forEach(x=>x.classList.toggle('active',x===a))}));
/* The homepage already registers and updates the app service worker. */
})();