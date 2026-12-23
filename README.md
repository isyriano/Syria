# مكتبة ديار — Diyar

موقع شخصي للخدمات الرقمية (عربي RTL). **شغّله بفتح `index.html` مباشرة** في أي متصفح حديث — لا يحتاج سيرفر ولا تثبيت.

## هيكل المشروع

```
.
├── index.html                  ← الصفحة الرئيسية (HTML فقط، بدون CSS/JS داخلي)
├── pages/                      ← أي صفحة جديدة تنحط هنا
│   └── _template.html          ← انسخه لإنشاء صفحة جديدة
└── assets/
    ├── css/
    │   ├── main.css            ← الملف الوحيد اللي تربطه الصفحات؛ يستورد الباقي بالترتيب
    │   ├── base/               ← الأساسيات: ألوان (variables)، reset، scrollbar، accessibility
    │   ├── layout/             ← هيكل الصفحة: header، section، footer
    │   ├── sections/           ← ستايل كل قسم: hero، about، services، method، contact
    │   ├── components/         ← عناصر قابلة لإعادة الاستخدام: buttons، modal، toast، audio...
    │   └── effects/            ← مؤثرات: reveal، spotlight، cursor-halo، scroll-progress...
    ├── js/
    │   ├── config/             ← إعدادات تعدّلها (contact.js: واتساب/تلغرام/إيميل)
    │   ├── core/               ← ثوابت ودوال مشتركة (globals.js)
    │   ├── components/         ← سلوك العناصر: buttons، toast، icon-morph
    │   ├── effects/            ← fx-engine (الصوت والجزيئات)، weather (المطر)، counter، spotlight
    │   └── features/           ← وظائف الموقع: navigation، modal، audio، services-sort، reveal...
    ├── images/
    └── audio/
```

## وين أعدّل شو؟

| بدي أغيّر… | الملف |
|---|---|
| رقم واتساب / تلغرام / الإيميل | `assets/js/config/contact.js` |
| ألوان الموقع (الذهبي، الخلفية...) | `assets/css/base/variables.css` |
| نص الصفحة الرئيسية أو أضيف قسم | `index.html` |
| شكل الهيرو / من أنا / الخدمات / الأسلوب / التواصل | `assets/css/sections/<القسم>.css` |
| شكل القائمة العلوية | `assets/css/layout/header.css` |
| شكل الأزرار أو النافذة المنبثقة | `assets/css/components/buttons.css` · `modal.css` |
| أصوات الموقع والجزيئات الذهبية | `assets/js/effects/fx-engine.js` |
| المطر والغبار بالخلفية | `assets/js/effects/weather.js` |
| سحب وإعادة ترتيب كروت الخدمات | `assets/js/features/services-sort.js` |
| الصوت الخلفي | `assets/js/features/audio.js` + `assets/audio/` |

## كيف أضيف…؟

- **كرت خدمة جديد:** انسخ `<article class="service reveal" ...>` داخل `index.html` وعدّل `data-title` و`data-desc` والنص. الترقيم والأيقونة والمودال تشتغل تلقائياً.
- **قسم جديد:** أضف `<section id="..."> ... </section>` في `index.html`، وملف `assets/css/sections/اسم-القسم.css`، وسطر `@import` له في `main.css` ضمن مجموعة `sections`، وأضف رابطه في القائمة (`<nav>`).
- **صفحة جديدة:** انسخ `pages/_template.html` وغيّر اسمه. ستايل خاص بها: `assets/css/pages/اسم-الصفحة.css`، وكود خاص بها: `assets/js/pages/اسم-الصفحة.js` (أنشئ المجلدين عند الحاجة).
- **عنصر (component) جديد:** ملف CSS في `components/` + سطر في `main.css`، وإذا يحتاج سلوك ملف JS في `js/components/`.

## قواعد مهمة (اقرأها قبل ما تضيف ملفات)

1. **ترتيب `@import` في `main.css` مهم.** الملف اللي بعده يقدر يغلب اللي قبله. حافظ على الترتيب: base ← layout ← sections ← components ← effects.
2. **ترتيب `<script>` في `index.html` مهم.** كل ملف ممكن يستخدم أشياء معرّفة في الملفات اللي فوقه. أضف ملفك الجديد قبل `features/reveal.js` (يبقى آخر ملف).
3. الملفات **scripts عادية وليست ES modules** عن قصد، حتى يشتغل الموقع بفتح `index.html` مباشرة. عند النشر على استضافة يمكن الترقية لـ modules لاحقاً.
4. ملفات `assets/js/*` مكتوبة لعناصر الصفحة الرئيسية؛ لا تضفها لصفحة ما فيها هذه العناصر.

## قبل النشر

- ضع بيانات التواصل الحقيقية في `assets/js/config/contact.js` (واتساب بصيغة دولية، تلغرام بدون @).
- الخطوط تُحمَّل من Google Fonts فتحتاج إنترنت؛ الموقع نفسه يعمل محلياً.
- قد تمنع المتصفحات تشغيل الصوت تلقائياً حتى يضغط الزائر زر الصوت.
- `assets/images/phone.png` و`desk.png` غير مستخدمتين حالياً في الموقع (موجودتان للاحتياط).


## نظام الدروس (SYRIANO Learning)

- افتح `pages/lessons.html` للوصول إلى نظام الدروس.
- أُضيف رابط «الدروس» إلى شريط تنقل الصفحة الرئيسية فقط؛ لم تُغيّر أقسام الرئيسية أو وظائفها.
- يعتمد النظام على Supabase Auth وDatabase وStorage، ويحتاج اتصال إنترنت.
- إعدادات Supabase العامة موجودة أعلى `assets/js/pages/lessons.js` (Project URL وPublishable key). لا تضع `service_role` أو أي Secret داخل ملفات الموقع.
- مخزن الصور `lesson-media` يجب أن يبقى Private، مع سياسات Storage التي تسمح بالقراءة للمستخدمين المسجلين والرفع/التعديل/الحذف للأدمن.
- صور الدروس تُعرض عبر Signed URLs مؤقتة، ومحتوى الدرس محفوظ في حقل JSONB.
- حسابات المستخدمين تشاهد الدروس المنشورة وتضيف التعليقات. حساب الأدمن يستطيع إدارة الدروس وحذف التعليقات.
- تأكد من ضبط Site URL / Redirect URLs في Supabase Authentication على `https://isyriano.github.io` و`https://isyriano.github.io/syriano/pages/lessons.html` حتى تعمل روابط تأكيد البريد.


## SYRIANO Learning updates
- Added the learning CTA beside the homepage hero actions.
- Lesson comments display profile names and support threaded replies.
- Lesson publication and last-edit timestamps are displayed.
- Admin lesson creation and management live on `pages/admin-lessons.html`.
- Run `SUPABASE_MIGRATION_UPDATES.sql` once in Supabase SQL Editor before deploying this version.


## إصلاح خطأ published_at
إذا ظهرت رسالة `lessons.published_at does not exist` فهذا يعني أن ترحيل قاعدة البيانات لم يُنفّذ بعد.
افتح Supabase Dashboard → SQL Editor، ثم الصق محتوى `SUPABASE_MIGRATION_UPDATES.sql` كاملاً واضغط Run مرة واحدة.
لا ترفع ملفات الموقع قبل ظهور Success. هذا الترحيل يضيف published_at وparent_id ويجهّز آلية الردود وتاريخ النشر.

## المؤثرات الصوتية
تم تحميل نفس محرك المؤثرات الصوتية المستخدم في الصفحة الرئيسية داخل صفحتي الدروس وإدارة الدروس، مع زر ◆ لتشغيلها أو إيقافها. المتصفح قد لا يصدر الأصوات قبل أول لمسة/نقرة من المستخدم؛ هذا سلوك حماية تلقائي على الهواتف.


## نظام SYRIANO LEARNING (تحديث الواجهة)

- `pages/lessons.html`: مكتبة الدروس ببطاقات عريضة.
- `pages/lesson.html`: صفحة مستقلة لكل درس، تفتح باستخدام `?id=<lesson-id>`.
- `pages/login.html`: صفحة مستقلة لتسجيل الدخول وإنشاء الحساب.
- `pages/admin-lessons.html`: لوحة إدارة المحتوى، ولا تظهر وصلة الوصول إليها للطلاب.
- ملفات `assets/js/pages/`: منطق المكتبة والحساب والدرس ولوحة الإدارة.
- جميع صفحات التعلم تحمّل `fx-engine.js` وتحتوي `#fx` و`#fxToggle` حتى تعمل المؤثرات الصوتية التفاعلية.

### ترحيل Supabase الإضافي

قبل نشر هذا الإصدار، نفّذ مرة واحدة ملف `SUPABASE_PROFILE_DISPLAY_POLICY.sql` من Supabase SQL Editor. يضيف سياسة قراءة للمستخدمين المسجلين على جدول `profiles` حتى تظهر أسماء أصحاب التعليقات ودورهم (طالب/أدمن) في النقاش. جدول `profiles` في المشروع يحتوي بيانات العرض الأساسية فقط: المعرّف والاسم الظاهر والدور وتاريخ الإنشاء.

**تنبيه صوتي:** لم يتضمن الأرشيف ملف موسيقى خلفية ضمن `assets/audio/`. المؤثرات التفاعلية مولّدة برمجياً من `fx-engine.js` وتعمل بعد تفاعل المستخدم الأول بسبب قيود تشغيل الصوت في المتصفحات.


## تحديثات استقرار SYRIANO LEARNING

- تم فصل محرر الدروس في `pages/admin-editor.html` عن لوحة إدارة الدروس.
- لوحة `pages/admin-lessons.html` أصبحت مخصصة لمتابعة الدروس وتغيير حالة النشر والحذف.
- زر تسجيل الدخول يعرض حالة تحميل واضحة، يمنع النقر المتكرر، ويعرض رسالة عند انتهاء مهلة الاتصال.
- تمت معالجة تشغيل استعلامات Supabase بعد أحداث المصادقة خارج callback لتقليل احتمالات التعارض مع قفل Auth.
- مكتبة الدروس تعرض حالة تحميل وخيار إعادة المحاولة عند فشل الاتصال.
- صور الغلاف (إن وُجدت) تُحمّل عبر Signed URLs مع بقاء Storage خاصاً.
- تمت إضافة فحوص احترازية لعناصر Canvas وشريط التقدم وزر المؤثرات.

**تنبيه:** لا يمكن التحقق من إعدادات Supabase الفعلية أو سياسات RLS من ملفات الواجهة وحدها. لا تُعد تشغيل أي Migration قبل فحص حالة قاعدة البيانات. كذلك لا يحتوي الأرشيف على `assets/audio/background-audio.m4a` رغم وجود مرجع إليه في الصفحة الرئيسية؛ لذلك موسيقى الخلفية غير متاحة في هذه الحزمة. المؤثرات التفاعلية في الصفحات تعتمد على التوليد البرمجي وتحتاج إلى تفاعل المستخدم الأول بسبب قيود المتصفح.

## Profile avatars update

Before deploying this build, run `SUPABASE_PROFILE_AVATARS.sql` once in the Supabase SQL Editor as the `postgres` role. It adds `profiles.avatar_path`, creates the private `profile-avatars` bucket and its owner-scoped write policies, and grants authenticated users read access to profile display fields while allowing users to update only their own `avatar_path` column. It does not change `profiles.role` or the lesson-media bucket.

After the migration, deploy the complete project folder. Users can manage their avatar from `pages/profile.html`; avatars are shown in the learning library and beside comments/replies. Images are private and delivered using signed URLs.

The short synthesized effects engine is re-armed on pages restored from browser cache and resumes its AudioContext after a permitted user gesture. A normal full-page navigation creates a new document and browser audio context; the first interaction on the destination page may be required by Android Chrome autoplay restrictions.


## تحديث اسم العرض وترتيب مكتبة الدروس

- صفحة `pages/profile.html` تسمح بتغيير `profiles.display_name` مع إبقاء الدور `role` خارج الواجهة.
- يتطلب ذلك تشغيل `SUPABASE_PROFILE_DISPLAY_NAME.sql` مرة واحدة؛ يمنح المستخدم تحديث عمود `display_name` وصورته فقط، مع استمرار قيد RLS على صفه الشخصي.
- مكتبة الدروس تعرض عمودين بتصميم تحريري مفتوح، وتتحول إلى عمود واحد على الشاشات الأضيق من 380px.
- يمكن ترتيب الدروس من الأحدث إلى الأقدم أو العكس. يعتمد الترتيب على `published_at`، ويستخدم `created_at` كقيمة احتياطية عند غياب تاريخ النشر.
- تم توحيد العلامة الظاهرة في صفحات نظام التعلم إلى «مكتبة ديار» دون تغيير أسماء الملفات أو روابط المشروع أو إعدادات Supabase.


## إدارة الأعضاء وآخر ظهور

أُضيفت صفحة `pages/admin-members.html` لإدارة أسماء وصور الأعضاء من حساب الأدمن فقط. تعرض الصفحة الأعضاء من خلال `admin_list_members()`، وهي دالة تتحقق من صلاحية الأدمن قبل إرجاع قائمة الحسابات وآخر ظهور.

قبل استخدام هذه الميزة، نفّذ مرة واحدة ملف `SUPABASE_ADMIN_MEMBERS.sql` من Supabase SQL Editor بصلاحية postgres. يضيف الملف `profiles.last_seen_at` ودالة `touch_last_seen()` لتسجيل نشاط المستخدم الحالي، ودالة `admin_list_members()` لعرض القائمة للأدمن فقط. كما يضيف صلاحيات تحديث الاسم والصورة للأدمن وسياسات Storage اللازمة. لا يمنح أي صلاحية لتعديل `role`، ويحجب عمود آخر ظهور عن استعلامات الأعضاء العادية.

يتم تسجيل النشاط عند فتح صفحات التعلم وعند عودة الصفحة إلى الواجهة، ثم دورياً أثناء ظهورها. الوقت المعروض تقريبي وقد يتأخر إذا أوقف الهاتف الصفحة في الخلفية أو انقطع الاتصال.

## التحديث الاجتماعي وإدارة الحسابات (ملفات محلية قيد المراجعة)
- `SUPABASE_SOCIAL_PROFILE_DELETE.sql` يضيف التفاعلات والمفضلة والنبذة وتخصيص الإدارة، ويضبط حذف الحسابات بحيث تبقى الدروس وتُجهّل تعليقات الحساب المحذوف.
- `supabase/functions/admin-delete-user/index.ts` هي Edge Function لحذف الحساب عبر Auth Admin API. لا تضع `service_role` في الواجهة؛ تبقى أسرار الخدمة ضمن بيئة Supabase فقط.
- قبل تفعيل الواجهة الجديدة، راجع SQL ونفّذه في Supabase، ثم انشر Edge Function `admin-delete-user`. لم يتم تنفيذ أي من هاتين العمليتين من ChatGPT.
- حذف الطالب متاح للأدمن والمالك، وحذف الأدمن للمالك فقط، وحساب المالك محمي.
- المفضلة تظهر في الصفحة العامة للعضو؛ لذلك قراءتها متاحة للأعضاء المسجلين، بينما لا يمكن تعديلها إلا من صاحب الحساب.
