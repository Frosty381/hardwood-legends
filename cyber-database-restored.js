(()=> {
  const expiresAt = new Date('2026-12-22T16:01:00+10:30').getTime();
  if (Date.now() >= expiresAt) return;
  if (document.getElementById('cyber-database-restored')) return;

  const style = document.createElement('style');
  style.textContent = `
    #cyber-database-restored{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:22px;background:rgba(3,5,13,.84);backdrop-filter:blur(14px);animation:cyberRestoreFade .45s ease both}
    #cyber-database-restored .restore-card{position:relative;overflow:hidden;width:min(560px,100%);padding:clamp(26px,5vw,46px);text-align:center;border:1px solid #69eaff88;border-radius:20px;background:radial-gradient(ellipse at 50% 0%,#24627a66,transparent 58%),linear-gradient(145deg,#151b31,#0b0e19 70%);box-shadow:0 25px 100px #000b,0 0 65px #42dfff22;animation:cyberRestoreRise .65s cubic-bezier(.2,.8,.2,1) both}
    #cyber-database-restored .restore-orb{width:76px;height:76px;margin:0 auto 20px;border:1px solid #6feaffaa;border-radius:50%;display:grid;place-items:center;color:#8df2ff;font-size:35px;background:radial-gradient(circle,#4bdcff33,#172b47 70%);box-shadow:0 0 35px #48dcff55, inset 0 0 20px #48dcff22}
    #cyber-database-restored .restore-kicker{font:800 10px/1.4 'DM Sans',sans-serif;letter-spacing:.25em;color:#76eaff;text-transform:uppercase}
    #cyber-database-restored h2{margin:13px 0 12px;color:#f8fbff;font:900 clamp(38px,8vw,62px)/.9 'Barlow Condensed','Arial Narrow',sans-serif;letter-spacing:.015em;text-transform:uppercase}
    #cyber-database-restored h2 span{display:block;color:#79eaff;text-shadow:0 0 25px #45dfff66}
    #cyber-database-restored p{max-width:410px;margin:0 auto;color:#b9c6d8;font:500 14px/1.75 'DM Sans',sans-serif}
    #cyber-database-restored .restore-close{margin-top:25px;padding:12px 24px;border:1px solid #73eaff88;border-radius:8px;background:linear-gradient(110deg,#167d9b,#5142a6);color:white;font:800 11px 'DM Sans',sans-serif;letter-spacing:.12em;text-transform:uppercase;cursor:pointer}
    #cyber-database-restored .restore-close:hover{filter:brightness(1.18)}
    #cyber-database-restored .restore-spark{position:absolute;width:5px;height:5px;border-radius:50%;background:#8ceeff;box-shadow:0 0 13px #70eaff;animation:cyberSpark 2.4s ease-in-out infinite}
    #cyber-database-restored .s1{top:18%;left:12%}#cyber-database-restored .s2{top:27%;right:14%;animation-delay:.5s}#cyber-database-restored .s3{bottom:20%;left:19%;animation-delay:1s}#cyber-database-restored .s4{bottom:16%;right:18%;animation-delay:1.4s}
    @keyframes cyberRestoreFade{from{opacity:0}to{opacity:1}}@keyframes cyberRestoreRise{from{opacity:0;transform:translateY(18px) scale(.97)}to{opacity:1;transform:none}}@keyframes cyberSpark{0%,100%{opacity:.2;transform:scale(.6)}50%{opacity:1;transform:scale(1.7)}}
    @media(prefers-reduced-motion:reduce){#cyber-database-restored,#cyber-database-restored *{animation:none!important;transition:none!important}}
  `;
  document.head.append(style);
  const overlay = document.createElement('div');
  overlay.id = 'cyber-database-restored';
  overlay.setAttribute('role','dialog');
  overlay.setAttribute('aria-modal','true');
  overlay.setAttribute('aria-labelledby','cyber-restore-title');
  overlay.innerHTML = `<section class="restore-card"><i class="restore-spark s1"></i><i class="restore-spark s2"></i><i class="restore-spark s3"></i><i class="restore-spark s4"></i><div class="restore-orb" aria-hidden="true">✓</div><div class="restore-kicker">CYBER 2027 REFRESH</div><h2 id="cyber-restore-title">WE DID A REFRESH<span>FOR 2027.</span></h2><p>We did a refresh for 2027 for you. CYBER has a cleaner look, a sharper home screen and smoother ways to jump into your favourite worlds. Thanks for being part of CYBER.</p><button class="restore-close" type="button">ENTER CYBER</button></section>`;
  document.body.append(overlay);
  const close = () => overlay.remove();
  overlay.querySelector('button').addEventListener('click',close);
  overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
  document.addEventListener('keydown',function onKey(e){if(e.key==='Escape'){close();document.removeEventListener('keydown',onKey);}});
})();