(()=>{'use strict';
const path=location.pathname,root=path.endsWith('/index.html')||path.endsWith('/'),inPages=path.includes('/pages/'),base=inPages?'':'pages/';
const url=(p)=>inPages?(p==='index.html'?'../index.html':p):(p==='index.html'?'index.html':'pages/'+p);
const fallback=()=>{const p=location.pathname;if(/admin-editor\.html$/.test(p))return 'admin-lessons.html';if(/admin-members\.html$/.test(p))return 'lessons.html';if(/lesson\.html$/.test(p))return 'lessons.html';if(/login\.html$/.test(p))return 'lessons.html';if(/profile\.html$/.test(p))return 'lessons.html';if(/admin-lessons\.html$/.test(p))return 'lessons.html';return 'lessons.html'};
const header=document.querySelector('.topbar');if(!header)return;
let auth=header.querySelector('.learning-top-auth');
if(root&&!auth){auth=document.createElement('div');auth.className='learning-top-auth';auth.innerHTML='<span id="topGreeting">جارٍ التحقق من الحساب...</span><a class="btn small" id="topAuthLink" href="'+url('login.html')+'?next=../index.html">تسجيل الدخول</a><button class="btn small hidden" id="topSignOut" type="button">تسجيل الخروج</button>';header.appendChild(auth)}
const menuBtn=document.createElement('button');menuBtn.type='button';menuBtn.className='global-menu-toggle';menuBtn.setAttribute('aria-label','فتح قائمة التنقل');menuBtn.setAttribute('aria-expanded','false');menuBtn.innerHTML='<span></span><span></span><span></span>';
if(auth){const signout=auth.querySelector('#signOut,#topSignOut');if(signout)signout.insertAdjacentElement('afterend',menuBtn);else auth.appendChild(menuBtn)}else header.appendChild(menuBtn);
const panel=document.createElement('aside');panel.className='global-nav-panel';panel.id='globalNavPanel';panel.setAttribute('aria-hidden','true');panel.innerHTML='<div class="global-nav-head"><strong>التنقّل</strong><button type="button" class="global-nav-close" aria-label="إغلاق القائمة">×</button></div>'+(root?'<a href="#about">◉ <span>من أنا</span></a><a href="#services">⌘ <span>الخدمات</span></a><a href="#method">▧ <span>أسلوبي</span></a><a href="#contact">✉ <span>تواصل معي</span></a>':'')+(!root?'<a href="'+url('index.html')+'">⌂ <span>الصفحة الرئيسية</span></a>':'')+'<a href="'+url('lessons.html')+'">▤ <span>قائمة الدروس</span></a><a class="global-profile-link" href="'+url('public-profile.html')+'" hidden>♙ <span>صفحتي العامة</span></a><div class="global-admin-links" hidden><a href="'+url('admin-editor.html')+'">＋ <span>محرر الدروس</span></a><a href="'+url('admin-members.html')+'">♙ <span>إدارة الأعضاء</span></a></div>';
document.body.appendChild(panel);const shade=document.createElement('button');shade.className='global-nav-shade';shade.type='button';shade.setAttribute('aria-label','إغلاق القائمة');document.body.appendChild(shade);
function close(){panel.classList.remove('open');shade.classList.remove('open');menuBtn.setAttribute('aria-expanded','false');panel.setAttribute('aria-hidden','true')}
function open(){panel.classList.add('open');shade.classList.add('open');menuBtn.setAttribute('aria-expanded','true');panel.setAttribute('aria-hidden','false')}
menuBtn.addEventListener('click',()=>panel.classList.contains('open')?close():open());panel.querySelector('.global-nav-close').addEventListener('click',close);shade.addEventListener('click',close);document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
if(!root){const back=document.createElement('button');back.type='button';back.className='global-back-button';back.innerHTML='<span aria-hidden="true">↶</span> رجوع';back.setAttribute('aria-label','العودة إلى الصفحة السابقة');back.addEventListener('click',()=>{const current=location.pathname;if(/\/pages\/lessons\.html$/.test(current)){location.href=url('index.html');return}const ref=document.referrer;try{if(ref&&new window.URL(ref).origin===location.origin&&history.length>1){history.back();return}}catch(_){}location.href=url(fallback())});document.body.appendChild(back)}
// Share the same persisted Supabase session across the homepage and learning pages.
const adminLinks=panel.querySelector('.global-admin-links');const publicProfileLink=panel.querySelector('.global-profile-link');
function initAuth(){
 if(!window.supabase?.createClient)return;
 try{
  const db=window.supabase.createClient('https://rhpgcwwinldxgqbwwvhd.supabase.co','sb_publishable_xY2bIW87F-nme9MJ7qR2fw_Q_chu122');
  const greeting=header.querySelector('#topGreeting'),loginLink=header.querySelector('#topAuthLink'),signOut=header.querySelector('#topSignOut');
  let revision=0,liveProfileChannel=null,liveProfileUser=null,currentSession=null;
  async function renderSession(session){
   currentSession=session||null;const ticket=++revision,user=session?.user||null;
   if(liveProfileUser!==user?.id){if(liveProfileChannel)db.removeChannel(liveProfileChannel);liveProfileChannel=null;liveProfileUser=user?.id||null;}
   if(root&&greeting&&loginLink&&signOut){
    if(!user){greeting.textContent='أهلاً بك في مساحة التعلم';loginLink.classList.remove('hidden');signOut.classList.add('hidden');}
    else{greeting.textContent='جارٍ التحقق من الحساب...';loginLink.classList.add('hidden');signOut.classList.remove('hidden');}
   }
   if(!user){if(adminLinks)adminLinks.hidden=true;if(publicProfileLink)publicProfileLink.hidden=true;return;}
   let profile=null;
   try{const result=await db.from('profiles').select('display_name,role').eq('id',user.id).maybeSingle();if(!result.error)profile=result.data;}catch(_){}
   if(ticket!==revision)return;
   const name=profile?.display_name||user.user_metadata?.display_name||user.email?.split('@')[0]||'متعلّم';
   if(root&&greeting){greeting.textContent='أهلاً، '+name;greeting.style.removeProperty('color');greeting.style.removeProperty('font-family');}
   if(adminLinks)adminLinks.hidden=profile?.role!=='admin'&&profile?.role!=='owner';if(publicProfileLink){publicProfileLink.href=url('public-profile.html')+'?id='+encodeURIComponent(user.id);publicProfileLink.hidden=false;}if(!liveProfileChannel){liveProfileChannel=db.channel('global-profile-'+user.id).on('postgres_changes',{event:'UPDATE',schema:'public',table:'profiles',filter:'id=eq.'+user.id},()=>renderSession(currentSession)).subscribe();}
  }
  db.auth.onAuthStateChange((_event,session)=>{setTimeout(()=>renderSession(session),0)});
  db.auth.getSession().then(({data,error})=>{if(error)throw error;return renderSession(data?.session||null)}).catch(()=>{if(root&&greeting){greeting.textContent='تعذّر التحقق من الحساب';}});
  if(root&&signOut)signOut.addEventListener('click',async()=>{signOut.disabled=true;try{const {error}=await db.auth.signOut();if(error)throw error;await renderSession(null);}catch(e){greeting.textContent='تعذّر تسجيل الخروج';}finally{signOut.disabled=false;}});
 }catch(_){}
}
initAuth();
})();