/* ============================================================
   features/modal.js — Service-card modal: open from a card (FLIP animation), close, reverse mid-flight.
   Depends on: core/globals.js, effects/fx-engine.js
   ============================================================ */
document.querySelectorAll('.service').forEach(card=>card.addEventListener('click',()=>{document.getElementById('modalTitle').textContent=card.dataset.title;document.getElementById('modalDesc').textContent=card.dataset.desc;openModal(card)}));
function closeModal(){closeModalAnim()}document.getElementById('close').onclick=closeModal;document.getElementById('modalOk').onclick=closeModal;document.getElementById('modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});
/* 04 expanding card -> modal (FLIP, reversible mid-flight) */
const M=document.getElementById('modal'),MC=M.querySelector('.modal-card');let ma=null,mFrom=null,mTo=null;
function keys(f){if(!f||!mTo)return[{transform:'translateY(24px) scale(.94)',opacity:0},{transform:'none',opacity:1}];return[{transform:`translate(${f.left-mTo.left}px,${f.top-mTo.top}px) scale(${f.width/mTo.width},${f.height/mTo.height})`,opacity:.25},{transform:'none',opacity:1}]}
function openModal(src){src=src||null;FX.open(src);if(ma&&ma.playbackRate<0&&src===mFrom){M.classList.add('open');ma.reverse();return}
ma&&ma.cancel();mFrom=src;M.classList.add('open');MC.style.transformOrigin=src?'0 0':'50% 50%';mTo=MC.getBoundingClientRect();
ma=MC.animate(keys(src&&src.getBoundingClientRect()),{duration:420,easing:EASE,fill:'both'});
[...MC.children].forEach((c,i)=>c.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:260,delay:130+i*30,easing:'ease-out',fill:'backwards'}))}
function closeModalAnim(){if(!M.classList.contains('open'))return;M.classList.remove('open');FX.close();if(ma){ma.effect.setKeyframes(keys(mFrom&&mFrom.isConnected?mFrom.getBoundingClientRect():null));ma.reverse()}}
