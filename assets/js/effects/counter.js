/* ============================================================
   effects/counter.js — Animated number counter: count(el, to, opts).
   Depends on: core/globals.js
   ============================================================ */
/* 03 number counter (interruptible: restarts from the shown value) */
function count(el,to,{dur=800,fmt=n=>n}={}){const from=el._v??0;cancelAnimationFrame(el._c);if(reduce){el._v=to;el.textContent=fmt(to);return}const t0=performance.now(),step=t=>{const p=Math.min((t-t0)/dur,1);el._v=from+(to-from)*(1-Math.pow(1-p,3));el.textContent=fmt(Math.round(el._v));if(p<1)el._c=requestAnimationFrame(step)};el._c=requestAnimationFrame(step)}
