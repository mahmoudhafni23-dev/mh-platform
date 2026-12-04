/* Inventory of every tool requested in the master spec, as of Module 2. Status: impl (built here), exist (already live), part (exists, to be extended), pend, na. */
(function(root){const MH=root.MH||require('./eng.js');
const S='../soil/index.html',LAB='../lab/index.html',MAT='../materials/index.html';
const soilT=['27 فحصاً مرجعياً (حزمة التربة)','27 reference checks (soil suite)'];
const labT=['لم يُدقَّق في هذه الجولة','Not re-audited in this pass'];
const matT=['68 حالة اختبار مرجعية مستقلة ناجحة (الموديول 1)','68 independent reference checks passing (Module 1)'];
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
{m:'2',name:['الموديول 2: تصميم الخلطات الخرسانية','Module 2: Concrete mix design'],items:['moist','aggsg','tgt','aci','trial','batch','stat'].map(I).concat([
 x(['تصدير PDF للتقارير','PDF report export'],'-','impl',{tested:['يعتمد طباعة المتصفح؛ فحص الحوار الأصلي بجهاز المستخدم','Uses the browser print dialog; native dialog check pending on the user device'],ver:['—','—']}),
 x(['حفظ الخلطات واستعادتها (مكتبة الخلطات + نسخ JSON/Excel)','Mix save and restore (mix library + JSON/Excel backups)'],'-','impl',{tested:['اختُبر في المتصفح','Browser tested'],ver:['—','—']}),
 x(['فتح النسخة الاحتياطية في Microsoft Excel الحقيقي','Opening the Excel backup in real Microsoft Excel'],'-','pend',{ver:['ينتظر الفحص على جهاز المستخدم','Pending check on the user device']}),
 x(['تخزين سحابي (Supabase/Firebase)','Cloud storage (Supabase/Firebase)'],'-','na',{ver:['ينتظر قرار المستخدم؛ بلا حسابات أو مصاريف دون موافقة','Awaiting the user decision; no accounts or spending without approval']})])},
{m:'3',name:['الموديول 3: اختبارات الركام','Module 3: Aggregates testing'],items:[
 x(['منخلي C136','Sieve C136'],'ASTM C136','exist',{link:LAB,tested:labT}),P('مار من 75 ميكرون','Finer than 75 µm','ASTM C117'),
 x(['كثافة نوعية وامتصاص خشن','SG & absorption coarse'],'ASTM C127','exist',{link:MAT,tested:matT}),x(['كثافة نوعية وامتصاص ناعم','SG & absorption fine'],'ASTM C128','exist',{link:MAT,tested:matT}),x(['وزن حجمي','Bulk density'],'ASTM C29','exist',{link:LAB,tested:labT}),
 P('تآكل لوس أنجلوس','Los Angeles abrasion','ASTM C131/C535'),P('السلامة (Soundness)','Soundness','ASTM C88'),P('كتل الطين والجسيمات الهشة','Clay lumps and friable particles','ASTM C142'),P('معادل الرمل','Sand equivalent','ASTM D2419'),P('الشوائب العضوية','Organic impurities','ASTM C40')]},
{m:'4',name:['الموديول 4: اختبارات الأسمنت','Module 4: Cement testing'],items:[P('القوام القياسي','Standard consistency','ASTM C187'),P('زمن الشك','Setting time','ASTM C191'),P('مقاومة الضغط للمونة','Mortar compressive strength','ASTM C109'),P('النعومة بنفاذية الهواء','Fineness (air permeability)','ASTM C204'),P('تمدد الأوتوكلاف','Autoclave expansion','ASTM C151'),P('التحليل الكيميائي','Chemical analysis','ASTM C114')]},
{m:'5',name:['الموديول 5: المياه والإضافات','Module 5: Water & admixtures'],items:[P('pH','pH','-'),P('الكلوريدات','Chloride','-'),P('الكبريتات','Sulfate','-'),P('المواد الذائبة الكلية','Total dissolved solids','-'),P('كثافة الإضافات','Density of admixtures','-'),P('حاسبة الجرعة','Dosage calculator','-'),P('حاسبة استهلاك الإضافات','Admixture consumption','-'),P('حاسبة w/c','W/C ratio calculator','-'),P('حاسبة تصحيح مياه الخرسانة','Concrete water correction','-')]},
{m:'6',name:['الموديول 6: الأسفلت','Module 6: Asphalt'],items:[P('مارشال ثبات وانسياب','Marshall stability & flow','ASTM D6927'),P('الوزن النوعي الحجمي','Bulk specific gravity','ASTM D2726'),P('الوزن النوعي الأقصى النظري','Max theoretical SG','ASTM D2041'),P('الفراغات الهوائية / VMA / VFA','Air voids / VMA / VFA','-'),P('محتوى الأسفلت','Asphalt content','-'),P('التدرج','Gradation','-'),P('الحساسية للرطوبة','Moisture susceptibility','-'),P('الكثافة والدمك','Density & compaction','-'),P('تصميم مارشال مع OAC ورسوم','Marshall design with OAC and graphs','-')]},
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
