(()=>{'use strict';
const style=document.createElement('style');
style.textContent=`
.cyber-xmas-bar{position:relative;z-index:2;background:linear-gradient(100deg,#173b35,#12302d 45%,#382044);border-top:1px solid #7de5b866;border-bottom:1px solid #d8a85e66;color:#fff}
.cyber-xmas-inner{width:min(1200px,calc(100% - 36px));margin:auto;min-height:68px;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 0}
.cyber-xmas-copy{display:flex;align-items:center;gap:12px}.cyber-xmas-icon{font-size:27px;filter:drop-shadow(0 0 12px #f2d28a88)}
.cyber-xmas-copy strong{display:block;font:900 21px "Barlow Condensed";letter-spacing:.06em}.cyber-xmas-copy small{display:block;color:#d1e8dc;font-size:11px;margin-top:2px}
.cyber-xmas-cta{border:1px solid #f0d38b88;background:linear-gradient(110deg,#b63f51,#7b263d);color:#fff;padding:11px 15px;border-radius:8px;font-size:10px;font-weight:900;letter-spacing:.1em;white-space:nowrap}
.cyber-snow{position:fixed;top:-20px;z-index:8;pointer-events:none;color:#fff;text-shadow:0 0 8px #aeeaff;animation:cyberSnowFall linear forwards}
@keyframes cyberSnowFall{to{transform:translate3d(var(--drift),110vh,0) rotate(360deg);opacity:.1}}
.cyber-xmas-lights{height:9px;position:absolute;top:0;left:0;right:0;pointer-events:none;background:radial-gradient(circle,#ffcf70 0 3px,transparent 4px) 0 0/38px 9px,radial-gradient(circle,#70e6c1 0 3px,transparent 4px) 19px 0/38px 9px;filter:drop-shadow(0 0 5px #ffcf70)}
@media(max-width:600px){.cyber-xmas-inner{align-items:flex-start;flex-direction:column}.cyber-xmas-cta{width:100%;text-align:center}}
`;
document.head.append(style);
const header=document.querySelector('header');
if(header&&!document.querySelector('.cyber-xmas-bar')){
 const bar=document.createElement('section');bar.className='cyber-xmas-bar';bar.innerHTML='<div class="cyber-xmas-lights"></div><div class="cyber-xmas-inner"><div class="cyber-xmas-copy"><span class="cyber-xmas-icon">🎄</span><div><strong>CYBER WINTER EVENT</strong><small>Daily mystery presents · Cyber Coins · exclusive cosmetics · a little coal</small></div></div><a class="cyber-xmas-cta" href="cyber-winter.html">OPEN YOUR PRESENT 🎁</a></div>';
 header.insertAdjacentElement('afterend',bar);
}
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 let count=0;const snow=()=>{if(count>22)return;const n=document.createElement('span');n.className='cyber-snow';n.textContent=Math.random()>.45?'❄':'✦';n.style.left=(Math.random()*100)+'vw';n.style.fontSize=(9+Math.random()*12)+'px';n.style.opacity=(.35+Math.random()*.55);n.style.animationDuration=(7+Math.random()*8)+'s';n.style.setProperty('--drift',(Math.random()*100-50)+'px');document.body.append(n);count++;setTimeout(()=>{n.remove();count--},16000)};
 setInterval(snow,850);for(let i=0;i<9;i++)setTimeout(snow,i*160);
}
})();

/* CYBER COLLISION TEASER — escalating fractures, no story spoilers */
(()=>{'use strict';
const start=Date.parse('2026-12-22T12:00:00+10:30'),origin=Date.parse('2026-12-21T22:00:00+10:30');
const header=document.querySelector('header');
if(header&&!document.querySelector('.cyber-collision-teaser')){
 const bar=document.createElement('a');bar.className='cyber-collision-teaser';bar.href='cyber-collision.html';bar.innerHTML='<span>⚠ SIGNAL ANOMALY DETECTED</span><b>SOMETHING IS COMING · 22 DEC · 12:00 PM ADELAIDE</b><span>INVESTIGATE ↗</span>';
 bar.style.cssText='display:flex;justify-content:center;align-items:center;gap:18px;flex-wrap:wrap;padding:12px 18px;background:linear-gradient(90deg,#15152a,#24203d,#15152a);border-bottom:1px solid #9d75ff77;color:#f4f2ff;text-decoration:none;font:800 10px "DM Sans";letter-spacing:.12em;position:relative;z-index:4';
 bar.querySelector('span').style.color='#68e7ff';header.insertAdjacentElement('afterend',bar);
}
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
svg.setAttribute('viewBox','0 0 1000 700');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
svg.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:7;pointer-events:none;opacity:.62';
const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('fill','none');g.setAttribute('stroke','#c9efff');g.setAttribute('stroke-width','1.1');g.setAttribute('filter','drop-shadow(0 0 3px #8deaff)');svg.append(g);document.body.append(svg);
function draw(){g.replaceChildren();const n=Math.min(10,1+Math.floor(Math.max(0,Date.now()-origin)/(90*60*1000)));for(let i=0;i<n;i++){const x=80+(i*173)%840,y=60+(i*97)%560;[['M'+x+' '+y+' l-55 -35 l-26 7'],['M'+x+' '+y+' l38 34 l12 55'],['M'+x+' '+y+' l8 -52 l44 -25'],['M'+x+' '+y+' l-32 42 l-48 15']].forEach(a=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',a[0]);g.append(p)})}}
draw();setInterval(draw,60000);
})();
