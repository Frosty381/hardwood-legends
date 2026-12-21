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
const pulseStyle=document.createElement('style');pulseStyle.textContent='@keyframes cyberRiftPulse{0%,68%{opacity:.94}76%{opacity:0}88%{opacity:0}100%{opacity:.94}}@media(prefers-reduced-motion:reduce){svg{animation:none!important}}';document.head.append(pulseStyle);
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
svg.setAttribute('viewBox','0 0 1000 700');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
svg.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:7;pointer-events:none;opacity:.94;animation:cyberRiftPulse 8s ease-in-out infinite;will-change:opacity';
const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('fill','none');g.setAttribute('stroke','#c9efff');g.setAttribute('stroke-width','2.4');g.setAttribute('filter','drop-shadow(0 0 3px #8deaff)');svg.append(g);document.body.append(svg);
function draw(){g.replaceChildren();const elapsed=Math.max(0,Date.now()-origin);const hubs=Math.min(18,8+Math.floor(elapsed/(35*60*1000)));for(let i=0;i<hubs;i++){const x=55+(i*137)%900,y=45+(i*211)%610;for(let ray=0;ray<9;ray++){const angle=(Math.PI*2*ray/9)+(i*.37),len=95+(i*29+ray*41)%190,dx=Math.cos(angle),dy=Math.sin(angle),mx=x+dx*len*.55+Math.sin(ray*3+i)*22,my=y+dy*len*.55+Math.cos(ray*2+i)*18,ex=x+dx*len,ey=y+dy*len;const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',`M${x} ${y} L${mx} ${my} L${ex} ${ey}`);p.setAttribute('stroke-width',ray%3===0?'3.6':'2.1');g.append(p);if(ray%2===0){const b=document.createElementNS('http://www.w3.org/2000/svg','path');const bx=mx-dy*(24+ray*2),by=my+dx*(24+ray*2);b.setAttribute('d',`M${mx} ${my} L${bx} ${by} L${bx-dy*28} ${by+dx*28}`);b.setAttribute('stroke-width','1.7');g.append(b)}}}}
draw();setInterval(draw,60000);
})();


/* Homepage-only collision rifts and game-character peeks */
(()=>{'use strict';
if(!document.querySelector('.hero')&&!document.querySelector('#gameGrid'))return;
const css=document.createElement('style');
css.textContent=`
.cyber-rift-peeker{position:fixed;z-index:8;pointer-events:none;width:76px;height:92px;display:flex;align-items:flex-start;justify-content:center;filter:drop-shadow(0 0 12px var(--rift-glow));opacity:0;animation:riftPeek 8s ease-in-out infinite}
.cyber-rift-peeker .rift-face{width:62px;height:66px;border:2px solid var(--rift-glow);border-radius:19px 19px 24px 24px;background:linear-gradient(145deg,var(--rift-a),var(--rift-b));box-shadow:inset 0 -12px 20px #0008,0 0 18px var(--rift-glow);display:flex;align-items:center;justify-content:center;font-size:30px;position:relative}
.cyber-rift-peeker .rift-face:before,.cyber-rift-peeker .rift-face:after{content:"";position:absolute;top:23px;width:6px;height:6px;border-radius:50%;background:#eafaff;box-shadow:0 0 8px #fff}
.cyber-rift-peeker .rift-face:before{left:16px}.cyber-rift-peeker .rift-face:after{right:16px}
.cyber-rift-peeker .rift-label{position:absolute;top:68px;white-space:nowrap;font:800 8px "DM Sans";letter-spacing:.12em;color:#e8f7ff;text-shadow:0 2px 8px #000}
.cyber-rift-left{left:0;top:32%;transform:translateX(-68px);animation-name:riftPeekLeft}
.cyber-rift-right{right:0;top:58%;transform:translateX(68px);animation-name:riftPeekRight}
.cyber-rift-bottom{left:68%;bottom:0;transform:translateY(75px);animation-name:riftPeekBottom}
@keyframes riftPeekLeft{0%,10%,100%{opacity:0;translate:-64px 0}18%,33%{opacity:1;translate:12px 0}43%,55%{opacity:0;translate:-64px 0}}
@keyframes riftPeekRight{0%,30%,100%{opacity:0;translate:64px 0}39%,54%{opacity:1;translate:-12px 0}64%,72%{opacity:0;translate:64px 0}}
@keyframes riftPeekBottom{0%,52%,100%{opacity:0;translate:0 75px}61%,76%{opacity:1;translate:0 -10px}86%,92%{opacity:0;translate:0 75px}}
@media(max-width:600px){.cyber-rift-peeker{scale:.78}.cyber-rift-left{top:40%}.cyber-rift-right{top:68%}}
@media(prefers-reduced-motion:reduce){.cyber-rift-peeker{display:none}}
`;
document.head.append(css);
const cast=[
 {side:'cyber-rift-left',label:'HARDWOOD',emoji:'🏀',a:'#c45b36',b:'#46213b',glow:'#ff9b68'},
 {side:'cyber-rift-right',label:'CYBER STRIKE',emoji:'🥷',a:'#246b91',b:'#191b42',glow:'#67e7ff'},
 {side:'cyber-rift-bottom',label:'VOLLEYBALL',emoji:'🏐',a:'#6b49a8',b:'#20214c',glow:'#b99aff'}
];
cast.forEach((c,i)=>{const el=document.createElement('div');el.className='cyber-rift-peeker '+c.side;el.style.setProperty('--rift-a',c.a);el.style.setProperty('--rift-b',c.b);el.style.setProperty('--rift-glow',c.glow);el.style.animationDelay=(i*1.5)+'s';el.innerHTML='<div class="rift-face">'+c.emoji+'</div><span class="rift-label">'+c.label+'</span>';el.setAttribute('aria-hidden','true');document.body.append(el)});
const extraCast=[
 {label:'DUSTLINE',emoji:'🤠',a:'#9a6738',b:'#34222b',glow:'#e8b76f',side:'left'},
 {label:'BATTLE SHENANIGANS',emoji:'🤖',a:'#a13c68',b:'#321b45',glow:'#ff78bb',side:'right'}
];
extraCast.forEach((c,i)=>{const el=document.createElement('div');el.className='cyber-rift-peeker '+(c.side==='left'?'cyber-rift-left':'cyber-rift-right');el.style.top=(i===0?'76%':'18%');el.style.setProperty('--rift-a',c.a);el.style.setProperty('--rift-b',c.b);el.style.setProperty('--rift-glow',c.glow);el.style.animationDelay=(4+i*2)+'s';el.innerHTML='<div class="rift-face">'+c.emoji+'</div><span class="rift-label">'+c.label+'</span>';el.setAttribute('aria-hidden','true');document.body.append(el)});
})();


/* Rare full character breach: a game-style skin steps through a crack, then retreats */
(()=>{'use strict';
if(!document.querySelector('.hero')&&!document.querySelector('#gameGrid'))return;
const style=document.createElement('style');
style.textContent=`
.cyber-breach{position:fixed;z-index:10;pointer-events:none;width:190px;height:280px;display:flex;align-items:flex-end;justify-content:center;opacity:0;filter:drop-shadow(0 0 18px var(--breach-glow));}
.cyber-breach-portal{position:absolute;bottom:12px;width:150px;height:38px;border:3px solid var(--breach-glow);border-radius:50%;background:radial-gradient(ellipse,#d8faff99 0%,var(--breach-glow) 22%,#172044 70%,transparent 72%);box-shadow:0 0 22px var(--breach-glow),inset 0 0 16px #fff8;transform:scaleX(.2);opacity:0}
.cyber-breach-person{position:relative;width:112px;height:230px;transform:translateY(230px) scale(.75);transform-origin:bottom center}
.cyber-breach-head{position:absolute;top:8px;left:39px;width:36px;height:42px;border-radius:42% 42% 46% 46%;background:linear-gradient(135deg,#d8a77e,#68483f);border:2px solid #171b2d;z-index:2;box-shadow:0 0 9px #fff5}
.cyber-breach-visor{position:absolute;top:20px;left:38px;width:39px;height:13px;border-radius:5px;background:linear-gradient(90deg,#10162a,#8ef5ff,#10162a);z-index:3;box-shadow:0 0 12px var(--breach-glow)}
.cyber-breach-torso{position:absolute;top:48px;left:25px;width:65px;height:91px;border:3px solid #171b2d;border-radius:15px 15px 9px 9px;background:linear-gradient(135deg,var(--breach-a),var(--breach-b));box-shadow:inset 0 0 15px #fff3}
.cyber-breach-torso:after{content:attr(data-mark);position:absolute;inset:25px 0 auto;text-align:center;font:1000 25px 'Barlow Condensed',sans-serif;color:#fff;text-shadow:0 2px 6px #000}
.cyber-breach-arm{position:absolute;top:56px;width:22px;height:91px;border:3px solid #171b2d;border-radius:14px;background:linear-gradient(var(--breach-a),#25243b);transform-origin:top center}
.cyber-breach-arm.left{left:9px;transform:rotate(18deg)}.cyber-breach-arm.right{right:8px;transform:rotate(-22deg)}
.cyber-breach-leg{position:absolute;top:133px;width:27px;height:87px;border:3px solid #171b2d;border-radius:8px 8px 12px 12px;background:linear-gradient(#30344e,#111827)}
.cyber-breach-leg.left{left:27px;transform:rotate(5deg)}.cyber-breach-leg.right{right:25px;transform:rotate(-5deg)}
.cyber-breach-label{position:absolute;bottom:-13px;white-space:nowrap;font:900 10px 'DM Sans',sans-serif;letter-spacing:.16em;color:#fff;text-shadow:0 2px 8px #000,0 0 12px var(--breach-glow)}
.cyber-breach.show{animation:breachAppear 6.2s ease-in-out forwards}
.cyber-breach.show .cyber-breach-person{animation:breachStep 6.2s cubic-bezier(.2,.75,.2,1) forwards}
.cyber-breach.show .cyber-breach-portal{animation:breachPortal 6.2s ease-in-out forwards}
@keyframes breachAppear{0%,100%{opacity:0}12%,82%{opacity:1}}
@keyframes breachStep{0%,8%{transform:translateY(230px) scale(.75)}27%,68%{transform:translateY(0) scale(1)}82%,100%{transform:translateY(230px) scale(.75)}}
@keyframes breachPortal{0%,8%,84%,100%{opacity:0;transform:scaleX(.2)}20%,76%{opacity:1;transform:scaleX(1.1)}}
@media(max-width:600px){.cyber-breach{scale:.72;transform-origin:bottom center}}
@media(prefers-reduced-motion:reduce){.cyber-breach{display:none!important}}
`;
document.head.append(style);
const skins=[
 {name:'LAST STAND // OUTBREAK',mark:'LS',a:'#78944c',b:'#263d32',glow:'#b8ff83'},
 {name:'HARDWOOD // COURTSIDE',mark:'24',a:'#e66d32',b:'#6d263f',glow:'#ffb16c'},
 {name:'CYBER STRIKE // ELITE',mark:'X',a:'#2386a5',b:'#20244f',glow:'#70eaff'},
 {name:'DUSTLINE // WANDERER',mark:'DX',a:'#b47b3f',b:'#493329',glow:'#ffd18a'}
];
function spawn(){
 if(document.hidden)return schedule();
 const skin=skins[Math.floor(Math.random()*skins.length)];
 const el=document.createElement('div');el.className='cyber-breach';
 const side=Math.random();
 el.style.left=(side<.33?'4vw':side<.66?'calc(50vw - 95px)':'calc(96vw - 190px)');
 el.style.bottom='4vh';el.style.setProperty('--breach-a',skin.a);el.style.setProperty('--breach-b',skin.b);el.style.setProperty('--breach-glow',skin.glow);
 el.innerHTML='<div class="cyber-breach-portal"></div><div class="cyber-breach-person"><div class="cyber-breach-head"></div><div class="cyber-breach-visor"></div><div class="cyber-breach-torso" data-mark="'+skin.mark+'"></div><div class="cyber-breach-arm left"></div><div class="cyber-breach-arm right"></div><div class="cyber-breach-leg left"></div><div class="cyber-breach-leg right"></div></div><div class="cyber-breach-label">'+skin.name+'</div>';
 document.body.append(el);requestAnimationFrame(()=>el.classList.add('show'));setTimeout(()=>el.remove(),6500);schedule();
}
function schedule(){setTimeout(spawn,18000+Math.random()*17000)}
schedule();
})();
