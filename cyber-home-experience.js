/* CYBER home experience: rotating world spotlight, account card and own online presence */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const SUPABASE_URL='https://izixnrbnmqurmmywxefu.supabase.co';
const SUPABASE_KEY='sb_publishable_At7uz5tej6TPjrpOlh26Hw__uZ3zece';
let client=null,ownPresence=null,currentUser=null,rotateTimer=null,slideIndex=0,slides=[];
const reduceMotion=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('cyber-reduced-motion');
const safeName=s=>String(s||'').trim();
function initials(name){const n=safeName(name);return (n.split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('')||'G').toUpperCase();}
function status(text,state){const el=$('cyberTopStatus');if(!el)return;el.dataset.state=state;const span=$('cyberTopStatusText');if(span)span.textContent=text;}
function setAvatar(name,url){
 const photo=$('cyberTopPhoto'),letters=$('cyberTopInitials');
 if(letters)letters.textContent=initials(name);
 let valid='';
 try{const parsed=new URL(String(url||''));if(parsed.protocol==='https:'||parsed.protocol==='http:')valid=parsed.href}catch(e){}
 if(valid&&photo){photo.onload=()=>{photo.hidden=false;if(letters)letters.hidden=true};photo.onerror=()=>{photo.hidden=true;if(letters)letters.hidden=false};photo.src=valid;}
 else if(photo){photo.hidden=true;photo.removeAttribute('src');if(letters)letters.hidden=false;}
}
function renderXP(){
 let d={xp:0};try{d=window.CYBER?.getPlayerData?.()||JSON.parse(localStorage.getItem('cyber_player_v2')||'{}')}catch(e){}
 const xp=Math.max(0,Number(d.xp)||0);
 if($('cyberSideLevel'))$('cyberSideLevel').textContent='LVL '+(Math.floor(xp/250)+1);
 if($('cyberSideXP'))$('cyberSideXP').textContent=xp.toLocaleString()+' XP';
}
async function stopPresence(){
 if(ownPresence&&client){try{await client.removeChannel(ownPresence)}catch(e){}}
 ownPresence=null;
}
async function startPresence(user,profile){
 await stopPresence();
 if(!client||!user)return;
 const channel=client.channel('cyber-presence:'+user.id,{config:{private:true,presence:{key:user.id}}});
 ownPresence=channel;
 status('CONNECTING…','pending');
 channel.subscribe(async state=>{
  if(state==='SUBSCRIBED'){
   try{
    await channel.track({user_id:user.id,username:profile?.username||'',display_name:profile?.display_name||'',online_at:new Date().toISOString()});
    status('ONLINE NOW','online');
   }catch(e){status('PRESENCE SETUP NEEDED','pending');}
  }else if(state==='CHANNEL_ERROR'||state==='TIMED_OUT'){
   status('PRESENCE SETUP NEEDED','pending');
  }else if(state==='CLOSED'){
   status('OFFLINE','offline');
  }
 });
}
function setUser(user){
 currentUser=user||null;
 if(!user){
  setAvatar('Guest Player','');
  if($('cyberTopName'))$('cyberTopName').textContent='GUEST PLAYER';
  if($('cyberTopHandle'))$('cyberTopHandle').textContent='Sign in to connect your profile';
  status('OFFLINE','offline');
  stopPresence();
  renderXP();
  return;
 }
 let metadata=user.user_metadata||{};
 let name=safeName(metadata.display_name||metadata.full_name||metadata.name)||safeName(user.email?.split('@')[0])||'CYBER PLAYER';
 let photo=metadata.avatar_url||metadata.picture||metadata.photo_url||'';
 setAvatar(name,photo);
 if($('cyberTopName'))$('cyberTopName').textContent=name.toUpperCase();
 if($('cyberTopHandle'))$('cyberTopHandle').textContent='CYBER PLAYER';
 status('CONNECTING…','pending');
 renderXP();
 if(client){
  client.from('cyber_profiles').select('username,display_name').eq('id',user.id).maybeSingle().then(({data,error})=>{
   if(currentUser?.id!==user.id)return;
   if(!error&&data){
    const label=safeName(data.display_name)||safeName(data.username)||name;
    if($('cyberTopName'))$('cyberTopName').textContent=label.toUpperCase();
    if($('cyberTopHandle'))$('cyberTopHandle').textContent=data.username?'@'+data.username:'CYBER PLAYER';
    name=label;
   }
   startPresence(user,data||{});
  }).catch(()=>startPresence(user,{}));
 }else status('ONLINE · LOCAL','online');
}
function cardData(){
 const grid=$('gameGrid');if(!grid)return [];
 return [...grid.querySelectorAll('.game-card')].map(card=>{
  const title=card.querySelector('h3')?.textContent?.trim()||'CYBER GAME';
  const link=card.querySelector('.game-foot a[href]');
  const art=card.querySelector('.art');
  if(!link||!art||/coming soon/i.test(card.innerText))return null;
  return {title,description:card.querySelector('.game-info p')?.textContent?.trim()||'Jump into this world and start playing.',type:card.querySelector('.game-foot span')?.textContent?.trim()||'CYBER ORIGINAL',href:link.getAttribute('href'),art:art.cloneNode(true),tag:card.querySelector('.tag')?.textContent?.trim()||'AVAILABLE'};
 }).filter(Boolean);
}
function buildDots(){
 const dots=$('cyberSpotlightDots');if(!dots)return;dots.replaceChildren();
 slides.forEach((slide,i)=>{
  const b=document.createElement('button');b.type='button';b.className='spotlight-dot'+(i===slideIndex?' active':'');b.setAttribute('aria-label','Show '+slide.title);b.setAttribute('aria-current',String(i===slideIndex));
  b.addEventListener('click',()=>showSlide(i,true));dots.append(b);
 });
}
function showSlide(index,manual=false){
 if(!slides.length)return;
 slideIndex=(index+slides.length)%slides.length;
 const s=slides[slideIndex],frame=$('cyberSpotlight'),art=$('cyberSpotlightArt');
 if(!frame||!art)return;
 frame.classList.add('is-changing');
 art.replaceChildren(s.art.cloneNode(true));
 const title=$('cyberSpotlightTitle'),description=$('cyberSpotlightDescription'),type=$('cyberSpotlightType'),play=$('cyberSpotlightPlay'),count=$('cyberSpotlightCount');
 if(title)title.textContent=s.title;
 if(description)description.textContent=s.description;
 if(type)type.textContent=s.type.toUpperCase()+' · '+s.tag;
 if(play){play.href=s.href;play.innerHTML='PLAY '+s.title.toUpperCase()+' <span>↗</span>';}
 if(count)count.textContent=String(slideIndex+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
 $('cyberSpotlightDots')?.querySelectorAll('.spotlight-dot').forEach((dot,i)=>{dot.classList.toggle('active',i===slideIndex);dot.setAttribute('aria-current',String(i===slideIndex))});
 setTimeout(()=>frame.classList.remove('is-changing'),450);
 if(manual)restartRotation();
}
function stopRotation(){clearInterval(rotateTimer);rotateTimer=null;}
function restartRotation(){
 stopRotation();if(reduceMotion()||slides.length<2||document.hidden)return;
 rotateTimer=setInterval(()=>showSlide(slideIndex+1),6500);
}
function refreshSlides(){
 const next=cardData();if(!next.length)return;
 const activeTitle=slides[slideIndex]?.title;
 slides=next;
 const found=slides.findIndex(s=>s.title===activeTitle);
 slideIndex=found>=0?found:Math.min(slideIndex,slides.length-1);
 buildDots();showSlide(slideIndex);restartRotation();
}
function initSlider(){
 refreshSlides();
 $('cyberSpotlightPrev')?.addEventListener('click',()=>showSlide(slideIndex-1,true));
 $('cyberSpotlightNext')?.addEventListener('click',()=>showSlide(slideIndex+1,true));
 const frame=$('cyberSpotlight');
 frame?.addEventListener('mouseenter',stopRotation);
 frame?.addEventListener('mouseleave',restartRotation);
 frame?.addEventListener('focusin',stopRotation);
 frame?.addEventListener('focusout',restartRotation);
 document.addEventListener('visibilitychange',()=>document.hidden?stopRotation():restartRotation());
 const grid=$('gameGrid');
 if(grid&&'MutationObserver'in window){let queued=false;new MutationObserver(()=>{if(queued)return;queued=true;setTimeout(()=>{queued=false;refreshSlides()},350)}).observe(grid,{childList:true,subtree:true});}
}
function initAccount(){
 const signIn=$('heroAccount');
 signIn?.addEventListener('click',()=>{if($('accountBtn'))$('accountBtn').click()});
 if(!window.supabase?.createClient){setUser(null);return}
 try{client=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);}
 catch(e){setUser(null);return}
 client.auth.getSession().then(({data,error})=>{if(!error)setUser(data.session?.user||null)}).catch(()=>setUser(null));
 client.auth.onAuthStateChange((_event,session)=>setUser(session?.user||null));
 window.CYBERHomeExperience={
  setUser,
  refreshAccount:user=>setUser(user||currentUser),
  refreshXP:renderXP
 };
 window.addEventListener('storage',renderXP);
 setInterval(renderXP,5000);
}
function init(){
 initSlider();initAccount();renderXP();
 document.addEventListener('cyber:player-updated',renderXP);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();