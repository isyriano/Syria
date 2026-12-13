/* ============================================================
   features/navigation.js — Mobile menu toggle, ☰/× icon morph, sliding indicator and scroll-spy.
   Depends on: effects/fx-engine.js
   ============================================================ */
document.getElementById('menu').onclick=()=>document.getElementById('nav').classList.toggle('open');document.querySelectorAll('.nav a').forEach(a=>a.addEventListener('click',()=>document.getElementById('nav').classList.remove('open')));
const menu=document.getElementById('menu'),nav=document.getElementById('nav');menu.innerHTML='<span class="ic a">☰</span><span class="ic b">×</span>';
new MutationObserver(()=>menu.classList.toggle('open',nav.classList.contains('open'))).observe(nav,{attributes:true,attributeFilter:['class']});
/* 02 tab indicator + scrollspy */
const links=[...nav.querySelectorAll('a')],ind=document.createElement('span');ind.className='nav-ind';nav.appendChild(ind);links.forEach((a,i)=>a.style.setProperty('--i',i));
let active=links[0],hov=false;const place=a=>{ind.style.width=a.offsetWidth+'px';ind.style.transform=`translateX(${a.offsetLeft}px)`};
active.classList.add('on');place(active);requestAnimationFrame(()=>ind.classList.add('ready'));document.fonts?.ready.then(()=>place(active));addEventListener('resize',()=>place(active));
links.forEach(a=>{a.addEventListener('pointerenter',()=>{hov=true;place(a)});a.addEventListener('focus',()=>place(a))});nav.addEventListener('pointerleave',()=>{hov=false;place(active)});
const secs=links.map(a=>document.querySelector(a.getAttribute('href')));
let spy=false;addEventListener('scroll',()=>{if(spy)return;spy=true;requestAnimationFrame(()=>{spy=false;let k=0;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.4)k=i});if(links[k]!==active){active.classList.remove('on');active=links[k];active.classList.add('on');if(!hov)place(active);FX.section(k)}})},{passive:true});
