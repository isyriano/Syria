(()=>{"use strict";
const SUPABASE_URL="https://rhpgcwwinldxgqbwwvhd.supabase.co",KEY="sb_publishable_xY2bIW87F-nme9MJ7qR2fw_Q_chu122",BUCKET="profile-avatars",db=window.supabase.createClient(SUPABASE_URL,KEY),$=id=>document.getElementById(id);
let user=null,avatarPath=null,previewUrl=null,busy=false,nameBusy=false;
const fallback='data:image/svg+xml;charset=UTF-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="#202630"/><circle cx="50" cy="37" r="18" fill="#cbd2dc" opacity=".78"/><path d="M17 91c3-22 16-33 33-33s30 11 33 33" fill="#cbd2dc" opacity=".78"/></svg>');
const note=m=>{const n=$("profileNotice");n.textContent=m;n.classList.add("show");clearTimeout(note.t);note.t=setTimeout(()=>n.classList.remove("show"),5000)};
const wait=p=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error("انتهت مهلة الاتصال. حاول مجدداً.")),18000))]);
async function show(path){avatarPath=path||null;if(previewUrl){window.URL.revokeObjectURL(previewUrl);previewUrl=null;}if(!path){$("avatarPreview").src=fallback;return;}const {data,error}=await wait(db.storage.from(BUCKET).createSignedUrl(path,3600));$("avatarPreview").src=!error&&data?.signedUrl?data.signedUrl:fallback;}
async function boot(session){user=session?.user||null;if(!user){location.replace("login.html");return;}const {data,error}=await wait(db.from("profiles").select("display_name,avatar_path,bio,role").eq("id",user.id).maybeSingle());if(error)throw error;const displayName=data?.display_name||user.email?.split("@")[0]||"متعلّم";
$("profileName").textContent=displayName;
$("displayNameInput").value=data?.display_name||"";
$("profileGreeting").textContent="أهلاً، "+displayName;$("bioInput").value=data?.bio||"";$("publicProfileLink").href="public-profile.html?id="+encodeURIComponent(user.id);
await show(data?.avatar_path);}
$("saveDisplayName").addEventListener("click",async()=>{
 if(nameBusy)return;
 const value=$("displayNameInput").value.trim();
 if(value.length<2||value.length>40){note("الاسم يجب أن يكون بين حرفين و40 حرفاً.");return;}
 if(/[<>]/.test(value)){note("يرجى حذف الرموز غير المسموحة من الاسم.");return;}
 nameBusy=true;const b=$("saveDisplayName"),old=b.textContent;b.disabled=true;b.textContent="جارٍ حفظ الاسم...";
 try{
  const {error}=await wait(db.from("profiles").update({display_name:value}).eq("id",user.id));
  if(error)throw error;
  $("profileName").textContent=value;
  $("profileGreeting").textContent="أهلاً، "+value;
  note("تم تحديث اسم العرض بنجاح.");
 }catch(e){note("تعذّر حفظ الاسم: "+e.message);}
 finally{nameBusy=false;b.disabled=false;b.textContent=old;}
});

$("saveBio").addEventListener("click",async()=>{const bio=$("bioInput").value.trim();if(bio.length>240){note("النبذة يجب ألا تتجاوز 240 حرفاً.");return;}const b=$("saveBio");b.disabled=true;try{const {error}=await wait(db.from("profiles").update({bio}).eq("id",user.id));if(error)throw error;note("تم حفظ النبذة.");}catch(e){note("تعذّر حفظ النبذة: "+e.message);}finally{b.disabled=false;}});
$("avatarFile").addEventListener("change",()=>{const f=$("avatarFile").files?.[0];if(!f)return;if(!["image/jpeg","image/png","image/webp","image/gif"].includes(f.type)||f.size>5*1024*1024){note("اختر صورة JPG أو PNG أو WEBP أو GIF بحجم لا يتجاوز 5 MB.");$("avatarFile").value="";return;}if(previewUrl)window.URL.revokeObjectURL(previewUrl);previewUrl=window.URL.createObjectURL(f);$("avatarPreview").src=previewUrl;});
$("uploadAvatar").addEventListener("click",async()=>{if(busy)return;const file=$("avatarFile").files?.[0];if(!file){note("اختر صورة أولاً.");return;}busy=true;const b=$("uploadAvatar");b.disabled=true;b.textContent="جارٍ رفع الصورة...";let newPath=null;try{const ext=file.name.split(".").pop().toLowerCase().replace(/[^a-z0-9]/g,"")||"jpg";newPath=`${user.id}/${crypto.randomUUID()}.${ext}`;const {error:upErr}=await wait(db.storage.from(BUCKET).upload(newPath,file,{contentType:file.type,upsert:false}));if(upErr)throw upErr;const old=avatarPath;const {error:dbErr}=await wait(db.from("profiles").update({avatar_path:newPath}).eq("id",user.id));if(dbErr){await db.storage.from(BUCKET).remove([newPath]);throw dbErr;}avatarPath=newPath;$("avatarFile").value="";await show(newPath);if(old)await db.storage.from(BUCKET).remove([old]);note("تم تحديث صورتك الشخصية بنجاح.");}catch(e){note("تعذّر حفظ الصورة: "+e.message);}finally{busy=false;b.disabled=false;b.textContent="حفظ الصورة";}});
$("removeAvatar").addEventListener("click",async()=>{if(busy||!avatarPath)return; if(!confirm("هل تريد إزالة صورتك الشخصية؟"))return;busy=true;const b=$("removeAvatar");b.disabled=true;try{const old=avatarPath;const {error}=await wait(db.from("profiles").update({avatar_path:null}).eq("id",user.id));if(error)throw error;avatarPath=null;await show(null);await db.storage.from(BUCKET).remove([old]);note("تمت إزالة الصورة الشخصية.");}catch(e){note("تعذّرت إزالة الصورة: "+e.message);}finally{busy=false;b.disabled=false;}});
$("year").textContent=new Date().getFullYear();db.auth.getSession().then(({data,error})=>{if(error)throw error;return boot(data.session)}).catch(e=>note("تعذّر تحميل الملف الشخصي: "+e.message));db.auth.onAuthStateChange((_e,s)=>{if(!s)location.replace("login.html")});
})();
