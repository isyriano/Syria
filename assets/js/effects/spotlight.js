/* ============================================================
   effects/spotlight.js — Cursor spotlight position on cards / contact box.
   Depends on: none
   ============================================================ */
/* 06 spotlight */
document.querySelectorAll('.service,.contact-box').forEach(el=>el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.setProperty('--sx',e.clientX-r.left+'px');el.style.setProperty('--sy',e.clientY-r.top+'px')}));
