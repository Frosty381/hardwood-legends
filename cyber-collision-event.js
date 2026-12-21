(()=>{'use strict';
const start=Date.parse('2026-12-22T12:00:00+10:30'),now=()=>Date.now(),$=id=>document.getElementById(id);
const worlds=[
 {name:'HARDWOOD LEGENDS',task:'Recover the court fragment: finish a match or complete a training run.'},
 {name:'CYBER STRIKE',task:'Recover the combat fragment: finish a round and return to the event page.'},
 {name:'VOLLEYBALL LEGENDS',task:'Recover the rally fragment: complete a match or a practice session.'},
 {name:'DUSTLINE OPEN RANGE',task:'Recover the frontier fragment: complete a mission or explore objective.'},
 {name:'BATTLE SHENANIGANS',task:'Recover the chaos fragment: finish a battle and return here.'}
];
const key='cyber_collision_quests_v1';
const read=()=>{try{return JSON.parse(localStorage.getItem(key)||'[]')}catch(e){return[]}};
const save=a=>{try{localStorage.setItem(key,JSON.stringify(a))}catch(e){}};
function cracks(n,host){if(!host)return;host.replaceChildren();for(let i=0;i<n;i++){const x=80+(i*137)%540,y=15+(i*47)%105,paths=['M '+x+' '+y+' l -28 -18 l -19 4','M '+x+' '+y+' l 22 18 l 8 24','M '+x+' '+y+' l 5 -28 l 24 -13','M '+x+' '+y+' l -18 25 l -26 10'];paths.forEach(d=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);host.append(p)})}}
function tick(){const left=start-now(),elapsed=Math.max(0,now()-(start-14*60*60*1000)),crackCount=Math.min(9,1+Math.floor(elapsed/(90*60*1000)));cracks(crackCount,$('crackLines'));if(left>0){const values=[Math.floor(left/86400000),Math.floor(left/3600000)%24,Math.floor(left/60000)%60,Math.floor(left/1000)%60];$('clock').innerHTML=values.map((v,i)=>'<div class="unit"><b>'+String(v).padStart(2,'0')+'</b><small>'+['DAYS','HOURS','MINUTES','SECONDS'][i]+'</small></div>').join('');}else{$('clock').innerHTML='<div class="unit"><b>LIVE</b><small>EVENT ACTIVE</small></div>';startEvent()}}
function startEvent(){const board=$('questBoard');if(!board)return;board.style.display='block';$('signalTitle').textContent='BREACH CONFIRMED · ALL WORLDS COLLIDING';$('signalText').textContent='The game worlds have collided. Complete the five recovery missions to repair the network.';const done=read();$('quests').innerHTML=worlds.map((w,i)=>'<article class="quest '+(done.includes(i)?'done':'')+'" data-q="'+i+'"><h3>'+w.name+'</h3><p>'+w.task+'</p><button type="button">'+(done.includes(i)?'✓ FRAGMENT RECOVERED':'MARK MISSION COMPLETE')+'</button></article>').join('');update();$('quests').onclick=e=>{const b=e.target.closest('button'),card=e.target.closest('[data-q]');if(!b||!card)return;const id=Number(card.dataset.q),list=read();if(!list.includes(id))list.push(id);save(list);card.classList.add('done');b.textContent='✓ FRAGMENT RECOVERED';update()};if(!sessionStorage.getItem('cyber_collision_scene_seen')){$('cutscene').classList.add('show');sessionStorage.setItem('cyber_collision_scene_seen','yes')}}
function update(){const n=read().length;$('progress').style.width=(n/5*100)+'%';$('progressText').textContent=n+' / 5 worlds stabilised'+(n===5?' · NETWORK RESTORED':'')}
$('closeScene')?.addEventListener('click',()=>$('cutscene').classList.remove('show'));tick();setInterval(tick,1000);
})();