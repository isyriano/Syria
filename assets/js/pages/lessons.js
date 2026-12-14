(()=>{"use strict";
const URL="https://rhpgcwwinldxgqbwwvhd.supabase.co",KEY="sb_publishable_xY2bIW87F-nme9MJ7qR2fw_Q_chu122",db=window.supabase.createClient(URL,KEY),$=id=>document.getElementById(id);
let user=null,profile=null,lessons=[],generation=0,loading=false,sortOrder="newest";
const avatarFallback='data:image/svg+xml;charset=UTF-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="#202630"/><circle cx="50" cy="37" r="18" fill="#cbd2dc"/><path d="M17 91c3-22 16-33 33-33s30 11 33 33" fill="#cbd2dc"/></svg>');
const note=m=>{const n=$("notice");if(!n)return;n.textContent=m;n.classList.add("show");clearTimeout(note.t);note.t=setTimeout(()=>n.classList.remove("show"),4500)};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const withTimeout=(promise,ms=16000)=>Promise.race([promise,new Promise((_,reject)=>setTimeout(()=>reject(new Error("انتهت مهلة الاتصال. تحقق من الإنترنت ثم أعد المحاولة.")),ms))]);
async function setMemberAvatar(path){const img=$("memberAvatar");img.onerror=()=>{img.onerror=null;img.src=avatarFallback;};img.src=avatarFallback;if(!path)return;try{const {data,error}=await withTimeout(db.storage.from("profile-avatars").createSignedUrl(path,3600),12000);if(!error&&data?.signedUrl)img.src=data.signedUrl;}catch(_){img.src=avatarFallback;}}
function setLoading(message="جارٍ تحميل الدروس..."){$("lessonGrid").innerHTML=`<div class="empty-state" role="status">${message}</div>`;}
function showLoadError(message){$("lessonGrid").innerHTML=`<div class="empty-state load-error"><p>${esc(message)}</p><button class="btn small" id="retryLessons" type="button">إعادة المحاولة</button></div>`;$("retryLessons")?.addEventListener("click",()=>load());}
async function refresh(session){
 const current=++generation;loading=true;user=session?.user||null;profile=null;
 if(!user){loading=false;$("guestWelcome").classList.remove("hidden");$("memberPanel").classList.add("hidden");$("topGreeting").textContent="أهلاً بك في مساحة التعلم";$("topAuthLink").classList.remove("hidden");$("topSignOut").classList.add("hidden");return;}
 $("guestWelcome").classList.add("hidden");$("memberPanel").classList.remove("hidden");$("topGreeting").textContent="جارٍ التحقق من الحساب...";$("topAuthLink").classList.add("hidden");$("topSignOut").classList.remove("hidden");$("memberName").textContent="...";$("memberAvatar").src=avatarFallback;$("rolePill").textContent="عضو";$("adminEntry").classList.add("hidden");setLoading();
 try{
  let result=await withTimeout(db.from("profiles").select("display_name,role,avatar_path").eq("id",user.id).maybeSingle());
  if(result.error&&/avatar_path|column/i.test(result.error.message||"")){result=await withTimeout(db.from("profiles").select("display_name,role,avatar_path").eq("id",user.id).maybeSingle());}
  if(current!==generation)return;
  if(result.error){note("تعذّر تحميل بيانات الملف الشخصي؛ سيتم عرض الدروس المنشورة فقط.");profile={display_name:user.user_metadata?.display_name||"",role:"user"};}
  else profile=result.data||{display_name:user.user_metadata?.display_name||"",role:"user"};
  const name=profile.display_name||user.email?.split("@")[0]||"متعلّم";
  const memberName=$("memberName");memberName.style.removeProperty("color");memberName.style.removeProperty("font-family");
  if($("publicProfileLink"))$("publicProfileLink").href="public-profile.html?id="+encodeURIComponent(user.id);
  $("memberName").textContent=name;$("topGreeting").textContent="أهلاً، "+name;
  await setMemberAvatar(profile.avatar_path);
  $("rolePill").textContent=profile.role==="owner"?"المالك":profile.role==="admin"?"الأدمن":"طالب";
  $("adminEntry").classList.toggle("hidden",!(profile.role==="admin"||profile.role==="owner"));
  if(!window.__syrianoProfileLive){window.__syrianoProfileLive=true;db.channel("my-profile-live-"+user.id).on("postgres_changes",{event:"UPDATE",schema:"public",table:"profiles",filter:"id=eq."+user.id},async payload=>{const n=payload.new||{};profile={...profile,...n};const nm=profile.display_name||"متعلّم";$("memberName").textContent=nm;$("topGreeting").textContent="أهلاً، "+nm;if(n.avatar_path!==undefined)await setMemberAvatar(n.avatar_path);}).subscribe();}
  await load(current);
 }catch(err){if(current!==generation)return;loading=false;showLoadError("تعذّر تجهيز مكتبة الدروس: "+err.message);}
}
$("topSignOut").addEventListener("click",async()=>{const b=$("topSignOut");b.disabled=true;try{const {error}=await withTimeout(db.auth.signOut());if(error)throw error;location.replace("lessons.html");}catch(e){note("تعذّر تسجيل الخروج: "+e.message);b.disabled=false;}});
async function load(expected=generation){
 if(!user){return;}if(loading&&expected===generation)setLoading();else setLoading();
 try{
  let q=db.from("lessons").select("id,title,slug,description,status,created_at,published_at,updated_at,cover_image").order("created_at",{ascending:false});
  if(!(profile?.role==="admin"||profile?.role==="owner"))q=q.eq("status","published");
  const {data,error}=await withTimeout(q);
  if(expected!==generation)return;
  if(error)throw error;
  lessons=data||[];
  await Promise.all(lessons.map(async lesson=>{lesson.coverUrl=null;if(!lesson.cover_image)return;try{const signed=await withTimeout(db.storage.from("lesson-media").createSignedUrl(lesson.cover_image,3600),10000);if(!signed.error)lesson.coverUrl=signed.data?.signedUrl||null;}catch(_){lesson.coverUrl=null;}}));
  if(expected!==generation)return;loading=false;render();
 }catch(err){if(expected!==generation)return;loading=false;showLoadError("تعذّر تحميل الدروس: "+err.message);}
}
function lessonTime(lesson){
 const value=lesson.published_at||lesson.created_at||lesson.updated_at;
 const time=value?Date.parse(value):0;
 return Number.isFinite(time)?time:0;
}
function render(){
 const term=$("lessonSearch").value.trim().toLowerCase(),rows=lessons.filter(l=>(l.title+" "+(l.description||"")).toLowerCase().includes(term));
 rows.sort((a,b)=>{
  const delta=lessonTime(a)-lessonTime(b);
  return sortOrder==="oldest"?delta:-delta;
 });
 const numbers=new Map(lessons.filter(x=>x.status==="published").sort((a,b)=>lessonTime(a)-lessonTime(b)).map((x,n)=>[x.id,n+1]));
 $("lessonGrid").innerHTML=rows.length?rows.map(l=>`<a class="lesson-entry" href="lesson.html?id=${encodeURIComponent(l.id)}">${l.coverUrl?`<div class="lesson-entry-media"><img class="lesson-cover" src="${esc(l.coverUrl)}" alt=""></div>`:""}<div class="lesson-entry-body"><div class="lesson-card-info"><span class="lesson-no">${l.status==="published"&&numbers.has(l.id)?"درس "+numbers.get(l.id).toLocaleString("ar"):"مسودة"}</span><span class="lesson-date">${(l.published_at||l.created_at)?new Date(l.published_at||l.created_at).toLocaleDateString("ar"):"—"}</span></div><div class="lesson-meta">${l.status==="published"?"درس منشور":"مسودة"}</div><h3>${esc(l.title)}</h3><p>${esc(l.description||"اكتشف محتوى هذا الدرس.")}</p><div class="lesson-card-bottom"><span>تاريخ النشر: ${(l.published_at||l.created_at)?new Date(l.published_at||l.created_at).toLocaleDateString("ar"):"—"}</span><strong>افتح الدرس <b>←</b></strong></div></div></a>`).join(""):'<div class="empty-state">لا توجد دروس مطابقة حالياً.</div>';
}
$("lessonSearch").addEventListener("input",render);$("lessonSort").addEventListener("change",e=>{sortOrder=e.target.value==="oldest"?"oldest":"newest";render();});$("year").textContent=new Date().getFullYear();
// Avoid Supabase auth-lock deadlocks: defer work triggered by auth events outside the callback.
db.auth.onAuthStateChange((_event,session)=>{setTimeout(()=>refresh(session),0);});
withTimeout(db.auth.getSession()).then(({data,error})=>{if(error)throw error;return refresh(data.session);}).catch(err=>{loading=false;showLoadError("تعذّر التحقق من جلسة الدخول: "+err.message);note("يمكنك إعادة تحميل الصفحة أو المحاولة مجدداً.");});
})();