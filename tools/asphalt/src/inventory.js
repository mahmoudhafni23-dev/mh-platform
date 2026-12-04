/* Inventory of every tool requested in the master spec, as of Module 6. Status: impl (built here), exist (already live), part (exists, to be extended), pend, na. */
(function(root){const MH=root.MH||require('./eng.js');
const S='../soil/index.html',LAB='../lab/index.html',MAT='../materials/index.html',MIX='../mixdesign/index.html';
const soilT=['27 فحصاً مرجعياً (حزمة التربة)','27 reference checks (soil suite)'];
const labT=['لم يُدقَّق في هذه الجولة','Not re-audited in this pass'];
const matT=['68 حالة اختبار مرجعية مستقلة ناجحة (الموديول 1)','68 independent reference checks passing (Module 1)'];
const mixT=['121 حالة اختبار مرجعية ناجحة (الموديول 2)','121 reference checks passing (Module 2)'];
const x=(n,std,s,o)=>Object.assign({n,std,s},o||{});
const P=(ar,en,std)=>x([ar,en],std,'pend');
const I=(id)=>({id});
MH.inventory=[
{m:'0',name:['موجود سابقاً: منصة التربة','Existing: Soil platform'],items:[
 x(['منصة اختبارات التربة (7 اختبارات + USCS + AASHTO)','Soil testing platform (7 tests + USCS + AASHTO)'],'ASTM / AASHTO','exist',{link:S,tested:soilT})]},
{m:'0b',name:['موجود سابقاً: معمل الخرسانة والركام','Existing: Concrete & Aggregate Lab'],items:[
 x(['معمل الخرسانة والركام (منخلي، كثافة، وزن حجمي، خلطة ACI أولية)','Concrete & aggregate lab (sieve, SG, bulk density, basic ACI mix)'],'ASTM / ACI 211.1','exist',{link:LAB,tested:labT})]},
{m:'1',name:['الموديول 1: اختبارات الخرسانة (معتمد ومنشور)','Module 1: Concrete testing (approved, live)'],items:[
 x(['11 أداة: هبوط، حرارة، وزن حجمي، هواء ضغط وحجمي، أخذ عينات، ضغط، عينات ومعالجة، ثني، شق، كورات','11 tools: slump, temperature, unit weight, pressure & volumetric air, sampling, compression, specimens & curing, flexure, splitting, cores'],'ASTM C143/C138/C231/C173/C172/C39/C31/C78/C496/C42','exist',{link:MAT,tested:matT,ver:['معادلات مطابقة لمصادر مجانية مذكورة في صفحة الموديول 1','Equations matched to the free sources listed on the Module 1 page']})]},
{m:'2',name:['الموديول 2: تصميم الخلطات الخرسانية (معتمد ومنشور)','Module 2: Concrete mix design (approved, live)'],items:[x(['7 أدوات: تصحيح رطوبة، كثافة نوعية، مقاومة مطلوبة، تصميم ACI، خلطة تجريبية، باتش، إحصاء مقاومة','7 tools: moisture correction, aggregate SG, required strength, ACI design, trial mix, batch, strength statistics'],'ACI 211.1 / 318 / 214R','exist',{link:MIX,tested:mixT}),
 x(['تصدير PDF للتقارير','PDF report export'],'-','impl',{tested:['يعتمد طباعة المتصفح؛ فحص الحوار الأصلي بجهاز المستخدم','Uses the browser print dialog; native dialog check pending on the user device'],ver:['—','—']}),
 x(['حفظ الخلطات واستعادتها (مكتبة الخلطات + نسخ JSON/Excel)','Mix save and restore (mix library + JSON/Excel backups)'],'-','impl',{tested:['اختُبر في المتصفح','Browser tested'],ver:['—','—']}),
 x(['فتح النسخة الاحتياطية في Microsoft Excel الحقيقي','Opening the Excel backup in real Microsoft Excel'],'-','pend',{ver:['ينتظر الفحص على جهاز المستخدم','Pending check on the user device']}),
 x(['تخزين سحابي (Supabase/Firebase)','Cloud storage (Supabase/Firebase)'],'-','na',{ver:['ينتظر قرار المستخدم؛ بلا حسابات أو مصاريف دون موافقة','Awaiting the user decision; no accounts or spending without approval']})]},
{m:'3',name:['الموديول 3: اختبارات الركام (معتمد ومنشور)','Module 3: Aggregates testing (approved, live)'],items:[x(['10 أدوات ركام: منخلي، غسل، كثافة نوعية، وزن حجمي، لوس أنجلوس، سلامة، كتل طين، معادل رمل، شوائب','10 aggregate tools: sieve, washing, SG, bulk density, LA, soundness, clay lumps, sand equivalent, organic'],'ASTM C136/C117/C127/C128/C29/C131/C88/C142/D2419/C40','exist',{link:'../aggregate/index.html',tested:['237 حالة اختبار مرجعية ناجحة (الموديول 3)','237 reference checks passing (Module 3)']})]},
{m:'4',name:['الموديول 4: اختبارات الأسمنت (معتمد ومنشور)','Module 4: Cement testing (approved, live)'],items:[x(['6 أدوات أسمنت: قوام قياسي، شك، مقاومة مونة، بلين، أوتوكلاف، تحليل كيميائي','6 cement tools: normal consistency, setting, mortar strength, Blaine, autoclave, chemical analysis'],'ASTM C187/C191/C109/C204/C151/C114','exist',{link:'../cement/index.html',tested:['116 حالة اختبار مرجعية ناجحة (الموديول 4)','116 reference checks passing (Module 4)']})]},
{m:'5',name:['الموديول 5: المياه والإضافات (هذه المنصة)','Module 5: Water & admixtures (this platform)'],items:['ph','cl','so4','tds','adens','dose','acons','wc','wcorr'].map(I)},
{m:'6',name:['الموديول 6: الأسفلت (هذه المنصة)','Module 6: Asphalt (this platform)'],items:['marshall','gmb','gmm','vol','binder','grad','tsr','comp','design'].map(I)},
{m:'7',name:['الموديول 7: اختبار تحميل اللوحة','Module 7: Plate load test'],items:[P('تحميل اللوحة','Plate load test','ASTM D1195 / D1196')]},
{m:'8',name:['الموديول 8: أدوات ضبط الجودة','Module 8: QC engineering tools'],items:[P('20 أداة يومية (دفعة، رطوبة، امتصاص، مياه، w/c، محصول، حجم، مقاومة، تطور مقاومة، سجلات هبوط/حرارة، تذاكر، زمن تسليم، قبول/رفض، NCR، طلب فحص، موافقات مواد، معايرة، سجل معدات، تقرير يومي)','20 daily tools (batch, moisture, absorption, water, w/c, yield, volume, strength, development, slump/temp logs, tickets, delivery time, accept/reject, NCR, inspection request, material approval, calibration, equipment register, daily report)','-'),P('الضبط الإحصائي (متوسط، SD، CV، متوسط متحرك، خرائط تحكم، اتجاه، مقارنة خلطات، قيم شاذة)','Statistical QC (mean, SD, CV, moving average, control charts, trend, mix comparison, outliers)','ACI 214 / 318')]},
{m:'9',name:['الموديول 9: نظام التقارير الموحد','Module 9: Unified reporting'],items:[
 x(['تقرير موحد: شعار، مشروع، عميل، مقاول، استشاري، عينة، مواصفة وإصدار، بيانات، خطوات، نتائج، قبول، إعداد/مراجعة/اعتماد، PDF وExcel','Unified report: logo, project, client, contractor, consultant, sample, standard & edition, data, steps, results, acceptance, prepared/reviewed/approved, PDF and Excel'],'-','impl',{tested:['فُحص بصرياً على أدوات الموديول 2','Checked visually on Module 2 tools'],ver:['—','—']})]},
{m:'10',name:['الموديول 10: إدارة البيانات المركزية','Module 10: Central data management'],items:[
 x(['مشاريع وعينات وسجل خلطات وبحث وتقارير مجمعة','Projects, samples, mix history, search, combined reports'],'-','impl',{tested:['اختُبر في المتصفح','Browser tested'],ver:['—','—']}),
 x(['حفظ تلقائي ونسخ احتياطي JSON/Excel ونسخ محلية قابلة للاستعادة','Autosave, JSON/Excel backup, restorable local snapshots'],'-','impl',{tested:['اختُبر في المتصفح','Browser tested'],ver:['—','—']}),
 x(['مستخدمون وصلاحيات وقاعدة بيانات سحابية','Users, permissions, cloud database'],'-','na',{ver:['ممكنة فقط بخدمة خارجية (Supabase/Firebase) بموافقتك','Only with an external service (Supabase/Firebase) with your approval']})]},
{m:'11',name:['الموديول 11: الدقة الفنية','Module 11: Technical accuracy'],items:[x(['فصل الحساب عن القبول، الإصدار في التقرير، خطوات وافتراضات ظاهرة، مصادر لكل معادلة، حالات اختبار مستقلة','Calculation separated from acceptance, edition in report, steps and assumptions shown, sources per equation, independent test cases'],'-','impl',{tested:['مطبق على أدوات الموديول 2','Applied to Module 2 tools'],ver:['—','—']})]}
];
})(typeof window!=='undefined'?window:globalThis);
