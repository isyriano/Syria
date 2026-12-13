/* ============================================================
   core/globals.js — Shared constants and the services-grid handle used by other files.
   Depends on: none
   ============================================================ */
const fine=matchMedia('(pointer:fine)').matches,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const pad=n=>String(n).padStart(2,'0'),AR='٠١٢٣٤٥٦٧٨٩',EASE='cubic-bezier(.2,.9,.25,1)';
const grid=document.querySelector('.service-grid'),order=()=>[...grid.children];
