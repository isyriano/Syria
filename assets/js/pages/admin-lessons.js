(()=>{"use strict";
const URL="https://rhpgcwwinldxgqbwwvhd.supabase.co",KEY="sb_publishable_xY2bIW87F-nme9MJ7qR2fw_Q_chu122",db=window.supabase.createClient(URL,KEY),$=id=>document.getElementById(id);
let user=null,items=[],generation=0;
const note=m=>{const n=$("notice");n.textContent=m;n.classList.add("show");clearTimeout(note.t);note.t=setTimeout(()=>n.classList.remove("show"),4000)};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const wait=p=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error("انتهت مهلة الاتصال. حاول مجدداً.")),16000))]);
async function boot(session){
 const run=++generation;user=session?.user||null;if(!user){location.replace("login.html");return;}
 try{const {data,error}=await wait(db.from("profiles").select("display_name,role").eq("id",user.id).maybeSingle());if(run!==generation)return;if(error||!(data?.role==="admin"||data?.role==="owner")){note("هذه الصفحة مخصصة للأدمن فقط.");location.replace("lessons.html");return;}
 $("adminGreeting").textContent="أهلاً، "+(data.display_name||user.email);await load(run);
 }catch(e){if(run===generation){$("adminLessonGrid").innerHTML=`<div class="empty-state">${esc(e.message)} <button class="btn small" id="retryAdmin">إعادة المحاولة</button></div>`;$("retryAdmin")?.addEventListener("click",()=>boot({user}));}}
}
async function load(run=generation){
 const {data,error}=await wait(db.from("lessons").select("id,title,slug,description,status,created_at,published_at,updated_at").order("created_at",{ascending:false}));
 if(run!==generation)return;if(error)throw error;items=data||[];
 $("adminLessonGrid").innerHTML=items.length?items.map(l=>`<article class="lesson-card lesson-card-large admin-lesson-item"><div class="lesson-meta">${l.status==="published"?"درس منشور":"مسودة"}</div><h3>${esc(l.title)}</h3><p>${esc(l.description||"")}</p><div class="lesson-dates"><span>النشر: ${l.published_at?new Date(l.published_at).toLocaleDateString("ar"):"مسودة"}</span><span>التعديل: ${new Date(l.updated_at||l.created_at).toLocaleDateString("ar")}</span></div><div class="card-actions"><a class="btn small" href="admin-editor.html?id=${encodeURIComponent(l.id)}">تعديل الدرس</a><button data-toggle="${l.id}" type="button">${l.status==="published"?"إلغاء النشر":"نشر"}</button><button data-delete="${l.id}" type="button">حذف</button></div></article>`).join(""):'<div class="empty-state">لا توجد دروس بعد. أنشئ أول درس من الأعلى.</div>';
 $("adminLessonGrid").querySelectorAll("[data-toggle]").forEach(b=>b.onclick=()=>toggle(b.dataset.toggle));$("adminLessonGrid").querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>del(b.dataset.delete));
}
async function toggle(id){const l=items.find(x=>x.id===id);if(!l)return;try{const {error}=await wait(db.from("lessons").update({status:l.status==="published"?"draft":"published",updated_at:new Date().toISOString()}).eq("id",id));if(error)throw error;note("تم تحديث حالة الدرس.");await load();}catch(e){note("تعذّر تحديث الدرس: "+e.message)}}
async function del(id){const l=items.find(x=>x.id===id);if(!l||!confirm(`حذف الدرس «${l.title}»؟ لا يمكن التراجع عن هذا الإجراء.`))return;try{const {error}=await wait(db.from("lessons").delete().eq("id",id));if(error)throw error;note("تم حذف الدرس.");await load();}catch(e){note("تعذّر حذف الدرس: "+e.message)}}
$("signOut").addEventListener("click",async()=>{const b=$("signOut");b.disabled=true;try{const {error}=await wait(db.auth.signOut());if(error)throw error;location.replace("lessons.html")}catch(e){note(e.message);b.disabled=false}});
$("year").textContent=new Date().getFullYear();
db.auth.onAuthStateChange((_e,s)=>setTimeout(()=>boot(s),0));
wait(db.auth.getSession()).then(({data,error})=>{if(error)throw error;return boot(data.session)}).catch(e=>note("تعذّر التحقق من الحساب: "+e.message));
})();