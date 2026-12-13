/* ============================================================
   components/icon-morph.js — Service icons: wraps each glyph in two layers so CSS can morph between them.
   Depends on: none
   ============================================================ */
/* 07 icon morphing */
const alt={'▷':'▶','◈':'◆','◎':'◉','▤':'▦','⌘':'✦','⌁':'↯'};
document.querySelectorAll('.service-icon').forEach(i=>{const g=i.textContent.trim();i.innerHTML=`<span class="ic a">${g}</span><span class="ic b">${alt[g]||g}</span>`});
