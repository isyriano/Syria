/* ============================================================
   features/keyboard.js — Global shortcuts: Esc closes the modal, Ctrl/Cmd+Z undoes a card reorder.
   Depends on: features/modal.js, features/services-sort.js
   ============================================================ */
addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&hist.length){e.preventDefault();undo()}});
