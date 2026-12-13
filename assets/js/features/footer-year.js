/* ============================================================
   features/footer-year.js — Footer year (counts up to the current year).
   Depends on: effects/counter.js
   ============================================================ */
document.getElementById('year').textContent=new Date().getFullYear();
const yr=document.getElementById('year'),Y=new Date().getFullYear();yr._v=Y-24;yr.textContent=Y-24;
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){count(yr,Y,{dur:1500});o.disconnect()}}).observe(yr);
