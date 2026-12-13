/* ============================================================
   features/audio.js — Background ambience player + expanding label pill.
   Depends on: none
   ============================================================ */
const audio=document.getElementById('bgAudio'),toggle=document.getElementById('audioToggle'),label=document.getElementById('audioLabel');function audioState(){const on=!audio.paused;toggle.classList.toggle('playing',on);label.textContent=on?'إيقاف الأجواء الصوتية':'تشغيل الأجواء الصوتية'}toggle.addEventListener('click',async()=>{if(audio.paused){try{await audio.play()}catch(e){label.textContent='اضغط مرة أخرى للتشغيل'}}else audio.pause();audioState()});audio.addEventListener('play',audioState);audio.addEventListener('pause',audioState);
// محاولة التشغيل التلقائي؛ سيُظهر المتصفح زر التشغيل إذا منع ذلك.
window.addEventListener('load',()=>audio.play().catch(()=>{}));
/* 08 expanding button: audio pill grows to fit its label */
const lab=document.getElementById('audioLabel'),fit=()=>lab.style.maxWidth=lab.scrollWidth+'px';
new MutationObserver(fit).observe(lab,{childList:true,characterData:true,subtree:true});setTimeout(()=>{lab.classList.add('open');fit()},900);
