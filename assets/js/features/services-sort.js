/* ============================================================
   features/services-sort.js — Drag & drop reordering of service cards (FLIP, auto-scroll, touch long-press).
   Depends on: core/globals.js, effects/fx-engine.js
   ============================================================ */
/* 10 animated sorting (FLIP, interruptible) + 11 drag & drop + 13 animated undo */
let hist=[],drag=null,suppress=false,slots=[],tT=0;
function flip(fn,{dur=440,stagger=0,skip}={}){const ks=order(),first=new Map(ks.map(k=>[k,k.getBoundingClientRect()]));ks.forEach(k=>k._f&&k._f.cancel());fn();
order().forEach((k,i)=>{if(k===skip)return;const a=first.get(k),b=k.getBoundingClientRect(),dx=a.left-b.left,dy=a.top-b.top;if(dx||dy)k._f=k.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'translate(0,0)'}],{duration:dur,delay:stagger*i,easing:EASE,fill:'backwards'})});renumber()}
function renumber(){order().forEach((c,i)=>{const n=c.querySelector('.nc');if(n&&n._n!==undefined&&n._n!==i+1){n._n=i+1;count(n,i+1,{dur:450,fmt:pad})}})}
grid.addEventListener('click',e=>{if(suppress){e.stopPropagation();e.preventDefault()}},true);
grid.addEventListener('contextmenu',e=>{if(e.target.closest('.service'))e.preventDefault()});
grid.addEventListener('pointerdown',e=>{const c=e.target.closest('.service');if(!c||!e.isPrimary||e.button>0||!c.classList.contains('visible'))return;const st=drag={c,id:e.pointerId,x:e.clientX,y:e.clientY,touch:e.pointerType==='touch',on:false,t:0};if(st.touch)st.t=setTimeout(()=>begin(st),320)});
/* slots are read from layout (offset*), so hover-lift / reveal offsets never pollute them */
function begin(st){if(drag!==st)return;st.on=true;suppress=true;
const r=st.c.getBoundingClientRect(),g=grid.getBoundingClientRect(),ox=g.left+scrollX-grid.offsetLeft,oy=g.top+scrollY-grid.offsetTop;
st.orig=order();st.i=st.orig.indexOf(st.c);
slots=st.orig.map(c=>({x:ox+c.offsetLeft,y:oy+c.offsetTop,w:c.offsetWidth,h:c.offsetHeight}));
const s=slots[st.i];
st.gx=st.x-(r.left+r.width/2);st.gy=st.y-(r.top+r.height/2);
st.cx=r.left+r.width/2+scrollX-(s.x+s.w/2);st.cy=r.top+r.height/2+scrollY-(s.y+s.h/2);st.sc=1;st.rot=0;st.sy=0;st.lastSwap=0;
st.c._f&&st.c._f.cancel();st.c.classList.remove('settling');
st.c.classList.add('dragging');document.body.classList.add('is-dragging');document.documentElement.style.scrollBehavior='auto';
try{st.c.setPointerCapture(st.id)}catch(_){}
dragStep(st,0);dragLoop(st);FX.pick(st.c)}
/* card follows the pointer with a soft lag, leans into the movement, grows slightly */
function dragCenter(st){const s=slots[st.i],gr=grid.getBoundingClientRect(),left=gr.left+scrollX,right=gr.right+scrollX;
 const wanted=st.x+scrollX-st.gx,half=s.w/2;
 return Math.max(left+half,Math.min(right-half,wanted))}
function dragStep(st,dt){const s=slots[st.i],centerX=dragCenter(st),tx=centerX-(s.x+s.w/2),ty=st.y+scrollY-st.gy-(s.y+s.h/2),k=1-Math.exp(-dt*26),px=st.cx;
 st.cx+=(tx-st.cx)*k;st.cy+=(ty-st.cy)*k;st.sc+=(1.035-st.sc)*(1-Math.exp(-dt*14));
 const vx=dt?(st.cx-px)/dt:0,tr=Math.max(-5,Math.min(5,vx*.011));st.rot+=(tr-st.rot)*(1-Math.exp(-dt*9));
 st.cur=`translate3d(${st.cx.toFixed(2)}px,${st.cy.toFixed(2)}px,0) scale(${st.sc.toFixed(4)}) rotate(${st.rot.toFixed(2)}deg)`;st.c.style.transform=st.cur}
/* Swap only after a meaningful move; rate-limit layout reads and FLIP animations. */
function dragSlot(d){const now=performance.now();if(now-(d.lastSwap||0)<180)return;
 const cx=dragCenter(d),cy=d.y+scrollY-d.gy;let best=d.i,bd=1e9,cd=0;
 slots.forEach((s,j)=>{const q=Math.hypot(cx-(s.x+s.w/2),cy-(s.y+s.h/2));if(j===d.i)cd=q;if(q<bd){bd=q;best=j}});
 if(best===d.i||cd-bd<28||bd>cd*.82)return;
 const so=slots[d.i],sn=slots[best],o=order().filter(k=>k!==d.c);
 d.lastSwap=now;
 flip(()=>grid.insertBefore(d.c,o[best]||null),{skip:d.c,dur:260});
 d.cx+=so.x+so.w/2-(sn.x+sn.w/2);d.cy+=so.y+so.h/2-(sn.y+sn.h/2);d.i=best;dragStep(d,0);FX.swap(best)}
/* one rAF loop while dragging: smooth follow + edge auto-scroll */
function dragLoop(st){let last=performance.now();const f=now=>{if(drag!==st||!st.on)return;const dt=Math.max(0,Math.min((now-last)/1000,.05));last=now;
const m=96;let v=0;if(st.y<m)v=-(m-st.y)/m;else if(st.y>innerHeight-m)v=(st.y-innerHeight+m)/m;
if(v){st.sy+=Math.sign(v)*Math.pow(Math.abs(v),1.5)*850*dt;const n=Math.trunc(st.sy);if(n){st.sy-=n;const b=scrollY;scrollBy(0,n);if(scrollY!==b)dragSlot(st)}}
dragStep(st,dt);st.raf=requestAnimationFrame(f)};st.raf=requestAnimationFrame(f)}
addEventListener('pointermove',e=>{const d=drag;if(!d||e.pointerId!==d.id)return;const mv=Math.hypot(e.clientX-d.x,e.clientY-d.y);
if(!d.on){if(d.touch){if(mv>10){clearTimeout(d.t);drag=null}}else if(mv>7){d.x=e.clientX;d.y=e.clientY;begin(d)}return}
d.x=e.clientX;d.y=e.clientY;dragSlot(d)});
addEventListener('touchmove',e=>{if(drag&&drag.on)e.preventDefault()},{passive:false});
/* drop: glide from where the card is NOW to its slot (the old code animated the wrong way = visible jump) */
function end(e){const d=drag;if(!d||e.pointerId!==d.id)return;clearTimeout(d.t);drag=null;if(!d.on)return;cancelAnimationFrame(d.raf);
const c=d.c,from=d.cur||'translate3d(0,0,0) scale(1) rotate(0deg)';c.classList.add('settling');c.style.transform='';c.classList.remove('dragging');document.body.classList.remove('is-dragging');document.documentElement.style.scrollBehavior='';
const a=c.animate([{transform:from},{transform:'translate3d(0,0,0) scale(1) rotate(0deg)'}],{duration:620,easing:'cubic-bezier(.2,1.05,.3,1)'});c._f=a;
const fin=()=>c.classList.remove('settling');a.onfinish=fin;a.oncancel=fin;
setTimeout(()=>suppress=false,90);FX.drop(c);
if(order().some((k,i)=>k!==d.orig[i])){hist.push(d.orig);toast()}}
addEventListener('pointerup',end);addEventListener('pointercancel',end);
