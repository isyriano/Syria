/* ============================================================
   features/contact-links.js — Wires the WhatsApp / Telegram / Email buttons to CONTACT.
   Depends on: config/contact.js, features/modal.js
   ============================================================ */
document.querySelectorAll('.contact-placeholder').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const ch=a.dataset.channel;let url='';if(ch==='WhatsApp'&&CONTACT.whatsapp)url='https://wa.me/'+CONTACT.whatsapp.replace(/\D/g,'');if(ch==='Telegram'&&CONTACT.telegram)url='https://t.me/'+CONTACT.telegram.replace('@','');if(ch==='Email'&&CONTACT.email)url='mailto:'+CONTACT.email;if(url)window.open(url,'_blank');else{document.getElementById('modalTitle').textContent='بيانات التواصل';document.getElementById('modalDesc').textContent='هذا الزر جاهز. أضف بيانات '+ch+' في قسم CONTACT داخل الملف assets/js/config/contact.js ليعمل مباشرة.';openModal()}}));
