(()=>{"use strict";
const SUPABASE_URL="https://rhpgcwwinldxgqbwwvhd.supabase.co",KEY="sb_publishable_xY2bIW87F-nme9MJ7qR2fw_Q_chu122",BUCKET="profile-avatars",db=window.supabase.createClient(SUPABASE_URL,KEY),$=id=>document.getElementById(id);
let user=null,currentRole="user",members=[],selected=null,avatarObjectUrl=null,busy=false;
const fallback='data:image/svg+xml;charset=UTF-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="#202630"/><circle cx="50" cy="37" r="18" fill="#cbd2dc"/><path d="M17 91c3-22 16-33 33-33s30 11 33 33" fill="#cbd2dc"/></svg>');
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const roleLabel=role=>role==="owner"?"المالك":role==="admin"?"أدمن":"طالب";
const wait=p=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error("انتهت مهلة الاتصال. حاول مجدداً.")),18000))]);
const note=(m,isError=false)=>{const n=$("notice");n.textContent=m;n.classList.toggle("error",isError);n.classList.add("show");clearTimeout(note.t);note.t=setTimeout(()=>n.classList.remove("show"),5000)};
function relativeTime(value){if(!value)return"لم يسجل أي ظهور بعد";const ms=Date.now()-new Date(value).getTime();if(!Number.isFinite(ms))return"وقت غير معروف";if(ms<60000)return"نشط الآن تقريباً";if(ms<3600000)return`منذ ${Math.floor(ms/60000)} دقيقة`;if(ms<86400000)return`منذ ${Math.floor(ms/3600000)} ساعة`;return new Date(value).toLocaleString("ar",{dateStyle:"medium",timeStyle:"short"});}
async function avatar(path){if(!path)return fallback;const {data,error}=await wait(db.storage.from(BUCKET).createSignedUrl(path,3600));return !error&&data?.signedUrl?data.signedUrl:fallback;}
async function boot(session){user=session?.user||null;if(!user){location.replace("login.html");return;}const {data,error}=await wait(db.from("profiles").select("display_name,role").eq("id",user.id).maybeSingle());if(error||!(data?.role==="admin"||data?.role==="owner")){note("هذه الصفحة مخصصة للأدمن فقط.",true);location.replace("lessons.html");return;}currentRole=data.role;$("adminGreeting").textContent="أهلاً، "+(data.display_name||user.email||(currentRole==="owner"?"المالك":"الأدمن"));await load();}
async function load(){ $("membersList").innerHTML='<div class="empty-state">جارٍ تحميل الأعضاء...</div>';const {data,error}=await wait(db.rpc("admin_list_members"));if(error)throw error;members=data||[];members.sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0));await render();}
async function render(){
 const q=$("memberSearch").value.trim().toLocaleLowerCase("ar");
 const filtered=members.filter(m=>(m.display_name||"").toLocaleLowerCase("ar").includes(q));
 $("memberCount").textContent=`${members.length} عضو · ${filtered.length} نتيجة`;
 if(!filtered.length){$("membersList").innerHTML='<div class="empty-state">لا يوجد أعضاء مطابقون للبحث.</div>';return;}
 const cards=await Promise.all(filtered.map(async m=>({m,src:await avatar(m.avatar_path)})));
 $("membersList").innerHTML=cards.map(({m,src})=>`<article class="member-row"><img class="member-row-avatar" src="${src}" alt=""><div class="member-row-info"><h3>${esc(m.display_name||"عضو بلا اسم")}</h3><div class="member-row-meta"><span>${roleLabel(m.role)}</span><span>انضم: ${m.created_at?new Date(m.created_at).toLocaleDateString("ar"):"غير معروف"}</span><span>آخر ظهور: ${esc(relativeTime(m.last_seen_at))}</span></div></div><div class="member-row-actions">${(m.role==="user"||currentRole==="owner")&&m.role!=="owner"?`<button class="btn small member-edit-button" data-edit-member="${esc(m.id)}" type="button">تعديل الملف</button>`:""}${currentRole==="owner"&&m.role!=="owner"?`<button class="btn small" data-change-role="${esc(m.id)}" type="button">${m.role==="admin"?"إزالة الأدمن":"تعيين أدمن"}</button>`:""}${m.role!=="owner"&&(m.role!=="admin"||currentRole==="owner")?`<button class="btn small danger" data-delete-member="${esc(m.id)}" type="button">حذف الحساب</button>`:""}</div></article>`).join("");
 $("membersList").querySelectorAll("[data-edit-member]").forEach(b=>b.addEventListener("click",()=>openEditor(b.dataset.editMember)));
 $("membersList").querySelectorAll("[data-change-role]").forEach(b=>b.addEventListener("click",()=>changeRole(b.dataset.changeRole)));
 $("membersList").querySelectorAll("[data-delete-member]").forEach(b=>b.addEventListener("click",()=>deleteMember(b.dataset.deleteMember)));
}
async function openEditor(id){selected=members.find(m=>m.id===id);if(!selected)return;$("editDisplayName").value=selected.display_name||"";$("editBio").value=selected.bio||"";$("editMemberName").textContent=selected.display_name||"عضو بلا اسم";$("editMemberMeta").textContent=`${roleLabel(selected.role)} · ${relativeTime(selected.last_seen_at)}`;$("editAvatarFile").value="";$("editNotice").textContent="";if(avatarObjectUrl){window.URL.revokeObjectURL(avatarObjectUrl);avatarObjectUrl=null;}$("editAvatarPreview").src=await avatar(selected.avatar_path);$("memberEditor").showModal();}

async function deleteMember(id){
 const member=members.find(m=>m.id===id);if(!member||member.role==="owner"||(member.role==="admin"&&currentRole!=="owner"))return;
 const label=member.display_name||"هذا العضو";if(!confirm(`سيتم حذف حساب ${label} نهائياً. ستبقى الدروس، وستُخفى هوية تعليقاته. لا يمكن التراجع. هل أنت متأكد؟`))return;
 try{const {data:{session}}=await wait(db.auth.getSession());const {data,error}=await wait(db.functions.invoke("admin-delete-user",{body:{targetUserId:id},headers:{Authorization:`Bearer ${session.access_token}`}}));if(error)throw error;if(!data?.success)throw new Error(data?.error||"لم يتم تأكيد الحذف.");note("تم حذف الحساب نهائياً.");await load();}catch(e){note("تعذّر حذف الحساب: "+e.message,true);}
}
async function changeRole(id){
 if(currentRole!=="owner")return;
 const member=members.find(m=>m.id===id);
 if(!member||member.role==="owner")return;
 const nextRole=member.role==="admin"?"user":"admin";
 const action=nextRole==="admin"?"منح صلاحية الأدمن":"سحب صلاحية الأدمن";
 if(!confirm(`هل تريد ${action} من ${member.display_name||"هذا العضو"}؟`))return;
 try{
  const {data,error}=await wait(db.rpc("set_member_role",{target_user_id:id,new_role:nextRole}));
  if(error)throw error;
  if(data!==true)throw new Error("لم يتم تأكيد تغيير الصلاحية.");
  note(nextRole==="admin"?"تم تعيين العضو أدمن بنجاح.":"تمت إزالة صلاحية الأدمن بنجاح.");
  await load();
 }catch(e){note("تعذّر تغيير الصلاحية: "+e.message,true);}
}
$("editAvatarFile").addEventListener("change",()=>{const f=$("editAvatarFile").files?.[0];if(!f)return;if(!["image/jpeg","image/png","image/webp","image/gif"].includes(f.type)||f.size>5*1024*1024){$("editNotice").textContent="اختر صورة مدعومة لا يتجاوز حجمها 5 MB.";$("editAvatarFile").value="";return;}if(avatarObjectUrl)window.URL.revokeObjectURL(avatarObjectUrl);avatarObjectUrl=window.URL.createObjectURL(f);$("editAvatarPreview").src=avatarObjectUrl;});
async function save(e){e.preventDefault();if(busy||!selected)return;const name=$("editDisplayName").value.trim(),file=$("editAvatarFile").files?.[0],bio=$("editBio").value.trim();if(bio.length>240){$("editNotice").textContent="النبذة لا تتجاوز 240 حرفاً.";return;}if(name.length<2||name.length>40||/[<>]/.test(name)){$("editNotice").textContent="الاسم يجب أن يكون بين حرفين و40 حرفاً، دون رموز HTML.";return;}busy=true;const b=$("saveMemberEdit");b.disabled=true;b.textContent="جارٍ الحفظ...";let newPath=null;try{if(file){const ext=file.name.split(".").pop().toLowerCase().replace(/[^a-z0-9]/g,"")||"jpg";newPath=`${selected.id}/admin-${crypto.randomUUID()}.${ext}`;const {error}=await wait(db.storage.from(BUCKET).upload(newPath,file,{contentType:file.type,upsert:false}));if(error)throw error;}const updates={display_name:name,bio};if(newPath)updates.avatar_path=newPath;const {error:updateError}=await wait(db.from("profiles").update(updates).eq("id",selected.id));if(updateError)throw updateError;if(newPath&&selected.avatar_path)await db.storage.from(BUCKET).remove([selected.avatar_path]);$("memberEditor").close();note("تم تحديث بيانات العضو بنجاح.");await load();}catch(err){if(newPath)await db.storage.from(BUCKET).remove([newPath]);$("editNotice").textContent="تعذّر حفظ التعديلات: "+err.message;}finally{busy=false;b.disabled=false;b.textContent="حفظ التعديلات";}}
$("memberEditForm").addEventListener("submit",save);$("closeMemberEditor").addEventListener("click",()=>$("memberEditor").close());$("cancelMemberEdit").addEventListener("click",()=>$("memberEditor").close());$("memberSearch").addEventListener("input",()=>render().catch(e=>note(e.message,true)));$("refreshMembers").addEventListener("click",()=>load().catch(e=>note("تعذّر تحديث القائمة: "+e.message,true)));$("signOut").addEventListener("click",async()=>{const {error}=await db.auth.signOut();if(error)note(error.message,true);else location.replace("lessons.html")});$("year").textContent=new Date().getFullYear();
db.auth.onAuthStateChange((_event,session)=>{if(!session)location.replace("login.html")});wait(db.auth.getSession()).then(({data,error})=>{if(error)throw error;return boot(data.session)}).catch(e=>note("تعذّر تحميل إدارة الأعضاء: "+e.message,true));
})();
