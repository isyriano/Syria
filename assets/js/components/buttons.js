/* ============================================================
   components/buttons.js — Spring physics engine + press / magnetic-hover behaviour for buttons. Defines bindBtn().
   Depends on: core/globals.js
   ============================================================ */
/* spring engine: retargetable mid-flight, keeps velocity (interruptible) */
const live=new Set();let lastT=0;
function tick(t){const dt=Math.min((t-lastT)/1000,.032);lastT=t;live.forEach(s=>{let rest=true;for(const k in s.p){s.v[k]+=(s.k*(s.t[k]-s.p[k])-s.d*s.v[k])*dt;s.p[k]+=s.v[k]*dt;if(Math.abs(s.v[k])>.02||Math.abs(s.t[k]-s.p[k])>.002)rest=false}
if(rest){s.p={...s.t};s.v={x:0,y:0,s:0};live.delete(s)}s.el.style.transform=`translate3d(${s.p.x}px,${s.p.y}px,0) scale(${s.p.s})`});if(live.size)requestAnimationFrame(tick)}
function springOf(el,k=230,d=26){const s={el,k,d,p:{x:0,y:0,s:1},v:{x:0,y:0,s:0},t:{x:0,y:0,s:1}};s.to=o=>{Object.assign(s.t,o);if(!live.size){lastT=performance.now();requestAnimationFrame(tick)}live.add(s)};return s}
/* 01 press + 05 magnetic */
function bindBtn(el){const s=springOf(el),o={mx:0,my:0,h:0,d:0},go=()=>s.to({x:o.mx,y:o.my-(o.h?4:0),s:o.d?.94:o.h?1.02:1});
el.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){o.h=1;go()}});
el.addEventListener('pointerleave',()=>{o.h=o.d=o.mx=o.my=0;go()});
el.addEventListener('pointerdown',()=>{o.d=1;go()});addEventListener('pointerup',()=>{if(o.d){o.d=0;go()}});
if(fine&&!reduce)el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),cx=r.left+r.width/2-s.p.x,cy=r.top+r.height/2-s.p.y;o.mx=Math.max(-12,Math.min(12,(e.clientX-cx)*.28));o.my=Math.max(-8,Math.min(8,(e.clientY-cy)*.28));go()})}
document.querySelectorAll('.btn,.audio-control,.menu,.fx-control').forEach(bindBtn);
