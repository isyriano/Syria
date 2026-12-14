(()=>{"use strict";
const SUPABASE_URL="https://rhpgcwwinldxgqbwwvhd.supabase.co",KEY="sb_publishable_xY2bIW87F-nme9MJ7qR2fw_Q_chu122",db=window.supabase.createClient(SUPABASE_URL,KEY),$=id=>document.getElementById(id);
let mode="login",busy=false;
const requestedNext=new URLSearchParams(location.search).get("next");
const successTarget=requestedNext==="../index.html"?"../index.html":"lessons.html";
const note=m=>{const n=$("notice");n.textContent=m;n.classList.add("show");clearTimeout(note.t);note.t=setTimeout(()=>n.classList.remove("show"),5000)};
const withTimeout=(promise,ms=18000)=>Promise.race([promise,new Promise((_,reject)=>setTimeout(()=>reject(new Error("انتهت مهلة الاتصال. تحقق من الإنترنت وحاول مجدداً.")),ms))]);
function setBusy(value){
 busy=value;const b=$("authSubmit");b.disabled=value;b.classList.toggle("is-loading",value);b.setAttribute("aria-busy",String(value));
 b.textContent=value?(mode==="signup"?"جارٍ إنشاء الحساب...":"جارٍ تسجيل الدخول..."):(mode==="signup"?"إنشاء الحساب":"تسجيل الدخول ←");
 document.querySelectorAll(".auth-tab").forEach(x=>x.disabled=value);
}
function setMode(m){if(busy)return;mode=m;document.querySelectorAll(".auth-tab").forEach(b=>{b.classList.toggle("active",b.dataset.mode===m);b.disabled=false});$("nameField").classList.toggle("hidden",m!=="signup");$("authHeading").textContent=m==="signup"?"إنشاء حساب جديد":"أهلاً بك في مساحة التعلم";$("authDescription").textContent=m==="signup"?"أنشئ حسابك وابدأ التعلم مباشرة.":"سجّل الدخول لمتابعة الدروس والنقاشات."; $("authSubmit").textContent=m==="signup"?"إنشاء الحساب":"تسجيل الدخول ←";$("password").autocomplete=m==="signup"?"new-password":"current-password";}
document.querySelectorAll(".auth-tab").forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.mode)));
$("authForm").addEventListener("submit",async e=>{
 e.preventDefault();if(busy)return;
 const email=$("email").value.trim(),password=$("password").value,name=$("displayName").value.trim();let switchToLogin=false;
 setBusy(true);
 try{
  if(mode==="login"){
   const {data,error}=await withTimeout(db.auth.signInWithPassword({email,password}));
   if(error)throw error;
   if(!data?.session)throw new Error("تم إرسال الطلب لكن لم تُنشأ جلسة دخول. حاول مجدداً.");
   $("authSubmit").textContent="تم الدخول، جارٍ فتح المكتبة...";
   location.replace(successTarget);
  }else{
   if(!name)throw Error("اكتب الاسم الظاهر أولاً.");
   const {data,error}=await withTimeout(db.auth.signUp({email,password,options:{data:{display_name:name},emailRedirectTo:new URL(successTarget,location.href).href}}));
   if(error)throw error;
   if(data.session){$("authSubmit").textContent="تم إنشاء الحساب، جارٍ فتح المكتبة...";location.replace(successTarget);}
   else{note("تم إنشاء الحساب. افحص بريدك إذا كان تأكيد البريد مفعّلاً، ثم سجّل الدخول.");switchToLogin=true;}
  }
 }catch(err){note(err.message||"تعذّر إتمام العملية.");}
 finally{if(location.pathname.endsWith("/login.html")||location.pathname.endsWith("/login")){setBusy(false);if(switchToLogin)setMode("login");}}
});
$("year").textContent=new Date().getFullYear();
withTimeout(db.auth.getSession()).then(({data,error})=>{if(error)throw error;if(data.session)location.replace(successTarget)}).catch(err=>note("تعذّر التحقق من الجلسة: "+err.message));
})();