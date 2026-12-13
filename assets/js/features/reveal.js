/* ============================================================
   features/reveal.js — Scroll-reveal: counters on card numbers, slide-in direction, then starts observing. LOAD LAST so every other file has prepared the DOM first.
   Depends on: core/globals.js, effects/counter.js, effects/fx-engine.js
   ============================================================ */
document.querySelectorAll('.num').forEach(n=>{const m=n.textContent.match(/^(\d+) \/ (.*)$/);if(m){n.innerHTML=`<span class="nc">00</span> / ${m[2]}`;n.firstChild._v=0}});
document.querySelectorAll('.method-item b').forEach(b=>{b.dataset.v=AR.indexOf(b.textContent.trim());b.textContent='٠';b._v=0});
function onReveal(el){setTimeout(()=>el.style.removeProperty('--d'),1500);const d=(parseFloat(el.style.getPropertyValue('--d'))||0)*1000+250;FX.reveal(el,(d-250)/1000);
const n=el.querySelector('.nc');if(n){n._n=order().indexOf(el)+1;setTimeout(()=>count(n,n._n,{dur:900,fmt:pad}),d)}
const b=el.matches('.method-item')&&el.querySelector('b');if(b)setTimeout(()=>count(b,+b.dataset.v,{dur:900,fmt:v=>AR[v]}),d)}
/* 09 slide direction: reveals enter from the side of their column */
document.querySelectorAll('.service-grid,.method').forEach(g=>{const c=getComputedStyle(g).gridTemplateColumns.split(' ').length;[...g.children].forEach((k,i)=>{const col=i%c;k.style.setProperty('--rx',c>1?(1-col*2/(c-1))*34+'px':'0px');k.style.setProperty('--d',(col*.09+Math.floor(i/c)*.05)+'s')})});
document.querySelector('.seal')?.style.setProperty('--rx','44px');const ac=document.querySelector('.about-copy');ac?.style.setProperty('--rx','-44px');ac?.style.setProperty('--d','.12s');
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');onReveal(e.target);observer.unobserve(e.target)}}),{threshold:.12});document.querySelectorAll('.reveal:not(.visible)').forEach(el=>observer.observe(el));
