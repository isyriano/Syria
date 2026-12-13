/* ============================================================
   components/toast.js — "Order changed — undo" toast and the undo action.
   Depends on: components/buttons.js, features/services-sort.js
   ============================================================ */
/* animated undo */
const T=document.createElement('div');T.className='toast';T.innerHTML='<span>تم تغيير ترتيب الخدمات</span><button type="button">تراجع</button><i></i>';document.body.appendChild(T);
const tb=T.querySelector('button'),bar=T.querySelector('i');bindBtn(tb);tb.addEventListener('click',undo);
function toast(){clearTimeout(tT);if(!T.classList.contains('show'))FX.toast();T.classList.add('show');bar.getAnimations().forEach(a=>a.cancel());bar.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:5500,easing:'linear'});tT=setTimeout(()=>T.classList.remove('show'),5500)}
function undo(){const prev=hist.pop();if(!prev)return;FX.undo();flip(()=>grid.append(...prev),{dur:620,stagger:.03});if(hist.length)toast();else{clearTimeout(tT);T.classList.remove('show')}}
