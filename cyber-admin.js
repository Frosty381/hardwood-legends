/* CYBER ADMIN SAVE TOOLS — visible only to the verified owner account */
(()=>{'use strict';
const ADMIN='inasi01@s.tatachila.sa.edu.au';
const URL='https://izixnrbnmqurmmywxefu.supabase.co';
const KEY='sb_publishable_At7uz5tej6TPjrpOlh26Hw__uZ3zece';
const h=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function mountLocked(user){
 if(document.getElementById('cyberAdminGateToggle')){const p=document.getElementById('cyberAdminGatePanel');if(p){const email=user&&user.email?String(user.email):'No CYBER account is currently signed in';p.querySelector('[data-account]').textContent=email;}return;}
 const style=document.createElement('style');
 style.textContent=`
 #cyberAdminGateToggle{position:fixed;z-index:2147483646;left:16px;top:16px;border:1px solid #9d72ff;background:#171326;color:#fff;padding:11px 15px;border-radius:12px;font:700 13px system-ui;box-shadow:0 8px 28px #0008;cursor:pointer}
 #cyberAdminGatePanel{position:fixed;z-index:2147483647;left:16px;top:68px;width:min(360px,calc(100vw - 32px));background:#10131d;color:#f4f5ff;border:1px solid #8b65ee;border-radius:16px;padding:16px;box-shadow:0 18px 60px #000b;font:13px system-ui}
 #cyberAdminGatePanel[hidden]{display:none}`;
 const toggle=document.createElement('button');toggle.id='cyberAdminGateToggle';toggle.textContent='⚡ ADMIN TOOLS';
 const panel=document.createElement('section');panel.id='cyberAdminGatePanel';panel.hidden=true;
 const email=user&&user.email?String(user.email):'No CYBER account is currently signed in';
 panel.innerHTML='<b>CYBER Admin Access</b><p style="line-height:1.5;color:#c4c8d4">Current account: <span data-account></span>.</p><p style="line-height:1.5;color:#c4c8d4">Sign in to CYBER using the verified admin account to unlock the admin controls.</p>';panel.querySelector('[data-account]').textContent=email;
 document.body.append(toggle,panel);
 toggle.onclick=()=>{panel.hidden=!panel.hidden};
}
function mount(user){
 if(!user||String(user.email||'').toLowerCase()!==ADMIN){mountLocked(user);return;}
 document.getElementById('cyberAdminGateToggle')?.remove();document.getElementById('cyberAdminGatePanel')?.remove();
 if(document.getElementById('cyberAdminToggle'))return;
 const style=document.createElement('style');style.textContent=`
 #cyberAdminToggle{position:fixed;z-index:999998;left:16px;top:16px;border:1px solid #9d72ff;background:#171326;color:#fff;padding:11px 15px;border-radius:12px;font:700 13px system-ui;box-shadow:0 8px 28px #0008;cursor:pointer}
 #cyberAdminPanel{position:fixed;z-index:999999;left:16px;top:68px;width:min(440px,calc(100vw - 32px));max-height:78vh;overflow:auto;background:#10131d;color:#f4f5ff;border:1px solid #8b65ee;border-radius:16px;padding:16px;box-shadow:0 18px 60px #000b;font:13px system-ui}
 #cyberAdminPanel[hidden]{display:none}#cyberAdminPanel h2{margin:0 0 6px;font-size:19px}#cyberAdminPanel p{color:#aab1c4;line-height:1.45}#cyberAdminPanel button{border:1px solid #51416e;background:#211b31;color:#fff;border-radius:8px;padding:9px 11px;cursor:pointer;font-weight:700;margin:4px 4px 4px 0}#cyberAdminPanel button.primary{background:#7650d8;border-color:#9b7aff}#cyberAdminPanel select,#cyberAdminPanel textarea{box-sizing:border-box;width:100%;background:#090c14;color:#fff;border:1px solid #394154;border-radius:8px;padding:9px;margin:6px 0;font:12px ui-monospace,monospace}#cyberAdminPanel textarea{min-height:130px;resize:vertical}#cyberAdminPanel .row{display:flex;gap:6px;flex-wrap:wrap}#cyberAdminPanel .status{min-height:18px;color:#bda8ff}#cyberAdminPanel label{display:block;margin-top:10px;font-weight:700}`;
 document.head.appendChild(style);
 const toggle=document.createElement('button');toggle.id='cyberAdminToggle';toggle.textContent='⚡ ADMIN TOOLS';
 const panel=document.createElement('section');panel.id='cyberAdminPanel';panel.hidden=true;
 panel.innerHTML='<h2>CYBER Admin Console</h2><p>Signed in as '+h(user.email)+'. Changes below affect this browser’s game saves. Apply changes, then reload the game.</p><div class="row"><button class="primary" id="caMax">MAX ALL SAVED RESOURCES</button><button id="caRefresh">Refresh saves</button></div><label for="caKey">Game save / local save key</label><select id="caKey"></select><label for="caData">Save data (JSON, or a number for score keys)</label><textarea id="caData" spellcheck="false"></textarea><div class="row"><button class="primary" id="caApply">Save edited data</button><button id="caReload">Apply & reload game</button></div><p class="status" id="caStatus" aria-live="polite"></p><button id="caClose">Close</button>';
 document.body.append(toggle,panel);
 const $=id=>panel.querySelector('#'+id),status=m=>{$('caStatus').textContent=m};
 const keys=()=>Object.keys(localStorage).filter(k=>!k.startsWith('sb-')&&!k.startsWith('supabase.')).sort();
 function refresh(selected){const a=keys();$('caKey').replaceChildren();a.forEach(k=>{const o=document.createElement('option');o.value=k;o.textContent=k;$('caKey').append(o)});if(selected&&a.includes(selected))$('caKey').value=selected;load()}
 function load(){const k=$('caKey').value;if(!k){$('caData').value='';return}const raw=localStorage.getItem(k)||'';try{$('caData').value=JSON.stringify(JSON.parse(raw),null,2)}catch(e){$('caData').value=raw}}
 function maxify(v,key=''){
  if(Array.isArray(v))return v.map(x=>maxify(x,key));
  if(v&&typeof v==='object'){for(const k of Object.keys(v))v[k]=maxify(v[k],k);return v}
  if(typeof v==='number'&&/(coin|gem|cash|money|currency|vc|mt|xp|charge|relic|token|credit|gold|shard|point|energy|health|ammo|pack)/i.test(key))return 999999;
  if(typeof v==='boolean'&&/(unlocked|owned|available|purchased|complete|premium)/i.test(key))return true;
  return v;
 }
 function maxAll(){
  const a=keys();let changed=0;
  for(const k of a){const raw=localStorage.getItem(k);try{const v=JSON.parse(raw);const n=maxify(v,k);if(JSON.stringify(n)!==JSON.stringify(v)){localStorage.setItem(k,JSON.stringify(n));changed++}}catch(e){if(/best|score/i.test(k)&&/^\d+$/.test(raw||'')){localStorage.setItem(k,'999999');changed++}}}
  try{const g=JSON.parse(localStorage.getItem('cyber_admin_grants')||'{}');Object.assign(g,{coins:999999999,gems:999999999,cash:999999999,vc:999999999,mt:999999999,xp:999999999,freeResources:true});localStorage.setItem('cyber_admin_grants',JSON.stringify(g))}catch(e){}
  status('Maxed matching saved resources in '+changed+' save(s). Some games store live match currency separately; edit that game’s save or reload to apply.');
  refresh($('caKey').value);
 }
 toggle.onclick=()=>{panel.hidden=!panel.hidden;if(!panel.hidden)refresh()};
 $('caClose').onclick=()=>panel.hidden=true;$('caKey').onchange=load;$('caRefresh').onclick=()=>refresh($('caKey').value);
 $('caMax').onclick=maxAll;
 $('caApply').onclick=()=>{const k=$('caKey').value;if(!k){status('No save key found.');return}const raw=$('caData').value;try{let v;try{v=JSON.parse(raw)}catch(e){v=raw}localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));status('Saved '+k+'. Reload the game to apply it.')}catch(e){status('Could not save: '+e.message)}};
 $('caReload').onclick=()=>{const k=$('caKey').value;if(k){const raw=$('caData').value;try{let v;try{v=JSON.parse(raw)}catch(e){v=raw}localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v))}catch(e){status('Fix the JSON first.');return}}location.reload()};
}
function boot(){
 mountLocked(null);
 let hooked=false;
 const connect=()=>{
  if(hooked||!window.CYBER?.getAuthSession||!window.CYBER?.onAuthStateChange)return false;
  hooked=true;
  Promise.all([window.CYBER.getAuthSession(),window.CYBER.onAuthStateChange(user=>{if(user)mount(user);else{document.getElementById('cyberAdminToggle')?.remove();document.getElementById('cyberAdminPanel')?.remove();mountLocked(null)}})])
   .then(([session])=>{if(session?.user)mount(session.user);else mountLocked(null)})
   .catch(error=>{console.warn('CYBER admin auth check failed:',error);hooked=false;mountLocked(null)});
  return true;
 };
 if(connect())return;
 let tries=0;const timer=setInterval(()=>{tries++;if(connect()||tries>=80)clearInterval(timer)},250);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();