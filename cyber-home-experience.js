/* CYBER home experience: rotating world spotlight, account card and own online presence */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const SUPABASE_URL='https://izixnrbnmqurmmywxefu.supabase.co';
const SUPABASE_KEY='sb_publishable_At7uz5tej6TPjrpOlh26Hw__uZ3zece';
let client=null,ownPresence=null,currentUser=null,pendingProfileId=null,rotateTimer=null,slideIndex=0,slides=[];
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
 if(user&&currentUser?.id===user.id&&(pendingProfileId===user.id||ownPresence))return;
 currentUser=user||null;
 if(!user){
  pendingProfileId=null;
  setAvatar('Guest Player','');
  if($('cyberTopName'))$('cyberTopName').textContent='GUEST PLAYER';
  if($('cyberTopHandle'))$('cyberTopHandle').textContent='Sign in to connect your profile';
  status('OFFLINE','offline');
  stopPresence();
  renderXP();
  return;
 }
 pendingProfileId=user.id;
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
  }).catch(()=>{if(currentUser?.id===user.id){pendingProfileId=null;startPresence(user,{})}});
 }else status('ONLINE · LOCAL','online');
}
function xmlText(value){return String(value||'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[ch]));}
function posterFor(title,type,index){
 const t=(title+' '+type).toLowerCase();
 const palettes=[
  ['#081a35','#135c9b','#79e8ff'],['#111c3d','#3559ad','#ffc17e'],['#101a29','#426b55','#a8f28d'],
  ['#152a26','#33765d','#f4d181'],['#092b4d','#087fae','#9aeaff'],['#422719','#b66c34','#ffd38c'],
  ['#091b39','#2154a0','#83f4ff'],['#29153f','#75348d','#ff9ed5'],['#102e55','#367cc7','#b4edff']
 ];
 const [dark,mid,glow]=palettes[index%palettes.length];
 let scene='';
 if(/basket|court|mba|nba/.test(t)){
  scene='<path d="M520 675 L760 390 L1200 450 L1200 675Z" fill="#13294b" opacity=".8"/><path d="M560 675 L820 420 L1200 480 M710 675 L940 470 M870 675 L1060 505" stroke="#8ceaff" stroke-width="4" opacity=".45" fill="none"/><path d="M1040 170 L1150 170 L1150 300" stroke="#e8faff" stroke-width="8" fill="none"/><rect x="1015" y="160" width="150" height="12" rx="4" fill="#e8faff"/><path d="M1088 302 q-55 0 -55 48 q0 48 55 48 q55 0 55 -48 q0 -48 -55 -48" stroke="#ffbb79" stroke-width="8" fill="none"/><circle cx="860" cy="365" r="66" fill="#ef8b42" stroke="#ffc48a" stroke-width="9"/><path d="M794 365 H926 M860 299 V431 M814 321 Q860 365 906 409 M906 321 Q860 365 814 409" stroke="#633b32" stroke-width="7" fill="none"/><circle cx="640" cy="280" r="38" fill="#f1be99"/><path d="M604 330 Q640 305 678 334 L715 500 L665 520 L628 440 L585 515 L542 491Z" fill="#d9f0ff"/><path d="M610 480 L585 640 L635 640 L664 512 L700 640 L750 640 L701 470Z" fill="#183d6c"/>';
 }else if(/last stand|royale|outbreak/.test(t)){
  scene='<circle cx="940" cy="165" r="78" fill="'+glow+'" opacity=".72"/><path d="M0 495 L170 375 L300 470 L440 340 L630 485 L810 330 L1000 475 L1200 355 L1200 675 L0 675Z" fill="#172e45"/><path d="M0 558 L230 450 L400 550 L640 430 L850 555 L1040 450 L1200 540 L1200 675 L0 675Z" fill="#0a1629"/><g fill="#13243b"><path d="M210 440 L260 300 L310 440Z M255 440 V280 H275 V440Z M960 478 L1010 300 L1060 478Z M1005 478 V270 H1028 V478Z"/></g><circle cx="620" cy="375" r="31" fill="#c9e2f1"/><path d="M576 421 Q620 389 663 422 L692 560 L650 570 L624 490 L593 570 L552 560Z" fill="#91cda9"/><path d="M578 548 L562 660 H605 L631 565 L664 660 H707 L675 545Z" fill="#243c55"/><path d="M574 427 L520 500 L540 516 L605 460 M659 427 L714 487 L692 505 L632 462" stroke="#9fc8dd" stroke-width="26" stroke-linecap="round" fill="none"/>';
 }else if(/bastion|defense|tower/.test(t)){
  scene='<path d="M0 505 Q250 440 440 510 T820 495 T1200 510 V675 H0Z" fill="#142d2c"/><path d="M240 520 V320 H365 V520 M220 350 L302 260 L385 350Z M835 520 V300 H970 V520 M810 330 L900 235 L995 330Z" fill="#294b4d" stroke="#95e3be" stroke-width="7"/><path d="M365 420 H835 V520 H365Z" fill="#203e43" stroke="#8de6b6" stroke-width="7"/><path d="M530 520 V425 Q600 340 670 425 V520Z" fill="#091a25" stroke="#e2ca8b" stroke-width="7"/><path d="M295 280 V190 M900 250 V145" stroke="#f9d995" stroke-width="9"/><path d="M300 194 L380 220 L300 246Z M905 150 L988 177 L905 205Z" fill="#f2b96f"/><g fill="#f8db9a"><circle cx="500" cy="320" r="7"/><circle cx="730" cy="300" r="6"/><circle cx="770" cy="390" r="5"/></g>';
 }else if(/volley/.test(t)){
  scene='<path d="M350 675 L520 390 L1200 440 L1200 675Z" fill="#075b8a" opacity=".75"/><path d="M420 675 L610 430 L1200 480 M650 675 L790 455" stroke="#9ceaff" stroke-width="4" fill="none" opacity=".6"/><path d="M785 265 V595 M1000 260 V610 M785 310 L1000 310 M785 345 L1000 345" stroke="#e8faff" stroke-width="6" opacity=".85"/><circle cx="915" cy="195" r="49" fill="#f4a34d" stroke="#fff2cd" stroke-width="8"/><path d="M870 180 Q915 155 960 210 M915 146 Q900 195 945 235 M874 215 Q920 205 958 170" stroke="#9a4c35" stroke-width="7" fill="none"/><circle cx="555" cy="225" r="33" fill="#f4c5a4"/><path d="M526 270 L590 267 L635 405 L567 430 L510 350Z" fill="#f2fbff"/><path d="M548 406 L485 565 L530 585 L600 458 L620 595 L670 590 L626 405Z" fill="#245a9d"/><path d="M585 285 L680 190 L695 207 L620 340" stroke="#f2c4a2" stroke-width="24" stroke-linecap="round" fill="none"/>';
 }else if(/dust|western|range/.test(t)){
  scene='<circle cx="940" cy="170" r="90" fill="#ffd28a" opacity=".88"/><path d="M0 460 L230 310 L355 420 L540 275 L700 465 L910 300 L1200 455 V675 H0Z" fill="#6b3c36"/><path d="M0 545 Q230 475 430 555 T840 535 T1200 560 V675 H0Z" fill="#3c2b30"/><path d="M100 595 Q350 510 575 605 T1050 592" stroke="#e8a96e" stroke-width="8" fill="none" opacity=".5"/><path d="M515 450 Q575 400 640 445 L688 505 L622 523 L550 505Z" fill="#1a1b27"/><path d="M545 442 L510 400 L527 380 L572 425 M625 442 L672 390 L691 402 L656 463" stroke="#1b1b25" stroke-width="19" stroke-linecap="round" fill="none"/><circle cx="585" cy="366" r="25" fill="#d9a77d"/><path d="M560 349 Q580 315 620 338 L629 360 L562 362Z" fill="#241a21"/>';
 }else if(/deflect|wave|survival/.test(t)){
  scene='<circle cx="870" cy="335" r="210" fill="none" stroke="#86eaff" stroke-width="13" opacity=".65"/><circle cx="870" cy="335" r="165" fill="none" stroke="#8b9fff" stroke-width="5" opacity=".65"/><circle cx="870" cy="335" r="91" fill="'+glow+'" opacity=".8"/><circle cx="870" cy="335" r="46" fill="#fff" opacity=".9"/><path d="M560 120 L700 250 M1100 130 L1000 250 M520 520 L710 430 M1140 540 L1010 430" stroke="#b9f6ff" stroke-width="11" stroke-linecap="round"/><path d="M130 420 Q300 180 560 280 Q700 335 610 470 Q400 620 130 420Z" fill="#2975d0" opacity=".38" stroke="#a0efff" stroke-width="9"/><g fill="#c9faff"><circle cx="240" cy="190" r="8"/><circle cx="420" cy="120" r="6"/><circle cx="1090" cy="280" r="8"/><circle cx="1050" cy="590" r="6"/></g>';
 }else if(/shenanigan|arena/.test(t)){
  scene='<ellipse cx="860" cy="525" rx="420" ry="95" fill="#171a38" stroke="#ff9ed5" stroke-width="9"/><ellipse cx="860" cy="520" rx="300" ry="58" fill="none" stroke="#b8a3ff" stroke-width="5" opacity=".85"/><path d="M600 480 Q850 230 1110 480" stroke="#ff8ddd" stroke-width="13" fill="none" opacity=".8"/><circle cx="640" cy="245" r="38" fill="#e5c0b4"/><path d="M596 290 L680 280 L715 440 L670 472 L595 430Z" fill="#ee8bd3"/><path d="M610 420 L560 595 L605 612 L656 478 L685 612 L732 595 L681 420Z" fill="#593c93"/><path d="M650 310 L760 205 L780 225 L694 366" stroke="#f0c0af" stroke-width="25" stroke-linecap="round" fill="none"/><circle cx="980" cy="265" r="39" fill="#d8b4a8"/><path d="M934 310 L1020 310 L1050 450 L1000 480 L930 440Z" fill="#91dcf8"/><path d="M950 440 L900 605 L945 622 L995 486 L1025 625 L1072 603 L1020 435Z" fill="#334d8f"/>';
 }else{
  scene='<path d="M0 455 Q140 400 280 450 T560 440 T840 450 T1120 438 T1400 450 V675 H0Z" fill="#173c68"/><g fill="#d5f4ff" opacity=".8"><ellipse cx="300" cy="210" rx="140" ry="35"/><ellipse cx="390" cy="205" rx="90" ry="48"/><ellipse cx="990" cy="280" rx="180" ry="40"/><ellipse cx="1080" cy="270" rx="110" ry="55"/></g><path d="M570 320 L785 270 L890 315 L785 347 L700 420 L675 410 L710 337 L570 340Z" fill="#e8f6ff" stroke="#a0dcff" stroke-width="8"/><path d="M775 275 L810 200 L845 285 M790 340 L825 405 L855 330" stroke="#c4edff" stroke-width="13" fill="none"/><circle cx="700" cy="330" r="13" fill="#ffdc9a"/>';
 }
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+dark+'"/><stop offset=".56" stop-color="'+mid+'"/><stop offset="1" stop-color="#081326"/></linearGradient><radialGradient id="glow"><stop stop-color="'+glow+'" stop-opacity=".85"/><stop offset="1" stop-color="'+glow+'" stop-opacity="0"/></radialGradient><pattern id="grid" width="54" height="54" patternUnits="userSpaceOnUse"><path d="M54 0H0V54" fill="none" stroke="#d5efff" stroke-opacity=".11" stroke-width="1"/></pattern><filter id="blur"><feGaussianBlur stdDeviation="35"/></filter></defs><rect width="1200" height="675" fill="url(#bg)"/><ellipse cx="885" cy="285" rx="440" ry="330" fill="url(#glow)" filter="url(#blur)"/><rect width="1200" height="675" fill="url(#grid)" opacity=".55"/><path d="M0 540 Q300 490 600 540 T1200 530 V675 H0Z" fill="#071326" opacity=".32"/>'+scene+'<path d="M0 612 Q350 570 700 622 T1200 605" stroke="'+glow+'" stroke-width="3" opacity=".36" fill="none"/><rect x="18" y="18" width="1164" height="639" rx="22" fill="none" stroke="#e6f6ff" stroke-opacity=".18" stroke-width="2"/></svg>';
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
function cardDataIndex(card){return [...(card.parentElement?.querySelectorAll('.game-card')||[])].indexOf(card);}
function cardData(){
 const grid=$('gameGrid');if(!grid)return [];
 return [...grid.querySelectorAll('.game-card')].map(card=>{
  const title=card.querySelector('h3')?.textContent?.trim()||'CYBER GAME';
  const link=card.querySelector('.game-foot a[href]');
  const art=card.querySelector('.art');
  if(!link||!art||/coming soon/i.test(card.innerText))return null;
  const genre=card.querySelector('.game-foot span')?.textContent?.trim()||'CYBER ORIGINAL';
  return {title,description:card.querySelector('.game-info p')?.textContent?.trim()||'Jump into this world and start playing.',type:genre,href:link.getAttribute('href'),poster:posterFor(title,genre,cardDataIndex(card)),tag:card.querySelector('.tag')?.textContent?.trim()||'AVAILABLE'};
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
 const img=document.createElement('img');img.className='spotlight-poster';img.src=s.poster;img.alt=s.title+' game artwork';img.decoding='async';art.replaceChildren(img);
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