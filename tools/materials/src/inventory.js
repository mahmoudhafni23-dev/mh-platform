/* Inventory of every tool requested in the master spec. Status: impl (built here), exist (already live), part (exists, to be extended), pend, na. Tested / verified texts are filled honestly. */
(function(root){const MH=root.MH||require('./eng.js');
const S='../soil/index.html',LAB='../lab/index.html';
const soilT=['27 فحصاً مرجعياً (حزمة التربة)','27 reference checks (soil suite)'];
const labT=['لم يُدقَّق في هذه الجولة','Not re-audited in this pass'];
const x=(n,std,s,o)=>Object.assign({n,std,s},o||{});
const P=(ar,en,std)=>x([ar,en],std,'pend');
const I=(id)=>({id});
MH.inventory=[
{m:'0',name:['موجود سابقاً: منصة التربة','Existing: Soil platform'],items:[
 x(['تحليل منخلي D6913','Sieve D6913'],'ASTM D6913','exist',{link:S,tested:soilT,ver:['حسابات منخلية عادية راجعتها يدوياً. لا مصدر مجاني للحدود','Plain sieve arithmetic checked by hand'] }),
 x(['بروكتور D698/D1557','Proctor D698/D1557'],'ASTM D698/D1557','exist',{link:S,tested:soilT,ver:['حسابات عادية راجعتها يدوياً','Plain arithmetic checked by hand']}),
 x(['CBR D1883','CBR D1883'],'ASTM D1883','exist',{link:S,tested:soilT,ver:['مطابق USACE CRD-C 654','Matches USACE CRD-C 654']}),
 x(['مخروط رملي D1556','Sand cone D1556'],'ASTM D1556','exist',{link:S,tested:soilT,ver:['مطابق INDOT (ملخص T 191)','Matches INDOT (T 191 summary)']}),
 x(['أتربرج D4318','Atterberg D4318'],'ASTM D4318','exist',{link:S,tested:soilT,ver:['مطابق Alberta TLT 412 وNYSDOT GTM-7b','Matches Alberta TLT 412 and NYSDOT GTM-7b']}),
 x(['هيدروميتر D7928','Hydrometer D7928'],'ASTM D7928','exist',{link:S,tested:soilT,ver:['مطابق Utah وLADOTD TR 407','Matches Utah and LADOTD TR 407']}),
 x(['كثافة نوعية D854','Specific gravity D854'],'ASTM D854','exist',{link:S,tested:soilT,ver:['مطابق Caltrans CTM 209 (معامل الحرارة غير مراجع)','Matches Caltrans CTM 209 (temperature factor not checked)']}),
 x(['تصنيف USCS','USCS classification'],'ASTM D2487','exist',{link:S,tested:soilT,ver:['لم يُراجع مع مصدر مجاني','Not checked against a free source']}),
 x(['تصنيف AASHTO','AASHTO classification'],'AASHTO M 145','exist',{link:S,tested:soilT,ver:['معادلة GI مطابقة. حدود المجموعات لم تُراجع','GI equation matches. Group limits not checked']})]},
{m:'0b',name:['موجود سابقاً: معمل الخرسانة والركام','Existing: Concrete & Aggregate Lab'],items:[
 x(['تحليل منخلي للركام + حدود C33','Aggregate sieve + C33 limits'],'ASTM C136 / C33','exist',{link:LAB,tested:labT}),
 x(['الكثافة النوعية والامتصاص خشن/ناعم','Specific gravity & absorption coarse/fine'],'ASTM C127 / C128','exist',{link:LAB,tested:labT}),
 x(['الكثافة الوزنية والفراغات','Bulk density and voids'],'ASTM C29','exist',{link:LAB,tested:labT}),
 x(['تصميم خلطة (الحجم المطلق)','Mix design (absolute volume)'],'ACI 211.1','part',{link:LAB,tested:labT}),
 x(['تصحيح الخلطة التجريبية','Trial batch correction'],'ACI 211.1','part',{link:LAB,tested:labT}),
 x(['مقارنة بإضافات وبدون','With vs without additions'],'-','exist',{link:LAB,tested:labT}),
 x(['حاسبة الدفعة وتصحيح الرطوبة','Batch calculator and moisture correction'],'-','part',{link:LAB,tested:labT}),
 x(['سجل العملاء والمشاريع والتقارير','Clients, projects and report log'],'-','exist',{link:LAB,tested:labT}),
 x(['بطاقتا الأسفلت وPlate Load في المكتبة','Asphalt and Plate Load cards in the library'],'-','pend',{ver:['بطاقات فارغة بلا صفحة أداة','Empty cards, no tool page']})]},
{m:'1',name:['الموديول 1: اختبارات الخرسانة','Module 1: Concrete testing'],items:['slump','ctemp','unitwt','airp','airv','sampl','comp','spec','flex','split','core'].map(I)},
{m:'2',name:['الموديول 2: تصميم الخلطات','Module 2: Concrete mix design'],items:[
 x(['تصميم خلطة ACI 211.1 الكامل (Grade، Target strength، SCM، إضافات، Batch، Trial، تقرير)','Full ACI 211.1 mix design (grade, target strength, SCM, admixtures, batch, trial, report)'],'ACI 211.1 / 301 / ASTM C94','part',{ver:['أساس موجود في معمل الخرسانة، يُوسَّع دون إعادة بنائه','Base exists in the lab suite and will be extended, not rebuilt']})]},
{m:'3',name:['الموديول 3: اختبارات الركام','Module 3: Aggregates testing'],items:[
 x(['منخلي C136','Sieve C136'],'ASTM C136','exist',{link:LAB,tested:labT}),P('مار من 75 ميكرون','Finer than 75 µm','ASTM C117'),
 x(['كثافة نوعية وامتصاص خشن','SG & absorption coarse'],'ASTM C127','exist',{link:LAB,tested:labT}),x(['كثافة نوعية وامتصاص ناعم','SG & absorption fine'],'ASTM C128','exist',{link:LAB,tested:labT}),x(['وزن حجمي','Bulk density'],'ASTM C29','exist',{link:LAB,tested:labT}),
 P('تآكل لوس أنجلوس','Los Angeles abrasion','ASTM C131/C535'),P('السلامة (Soundness)','Soundness','ASTM C88'),P('كتل الطين والجسيمات الهشة','Clay lumps and friable particles','ASTM C142'),P('معادل الرمل','Sand equivalent','ASTM D2419'),P('الشوائب العضوية','Organic impurities','ASTM C40')]},
{m:'4',name:['الموديول 4: اختبارات الأسمنت','Module 4: Cement testing'],items:[P('القوام القياسي','Standard consistency','ASTM C187'),P('زمن الشك','Setting time','ASTM C191'),P('مقاومة الضغط للمونة','Mortar compressive strength','ASTM C109'),P('النعومة بنفاذية الهواء','Fineness (air permeability)','ASTM C204'),P('تمدد الأوتوكلاف','Autoclave expansion','ASTM C151'),P('التحليل الكيميائي','Chemical analysis','ASTM C114')]},
{m:'5',name:['الموديول 5: المياه والإضافات','Module 5: Water & admixtures'],items:[P('pH','pH','-'),P('الكلوريدات','Chloride','-'),P('الكبريتات','Sulfate','-'),P('المواد الذائبة الكلية','Total dissolved solids','-'),P('كثافة الإضافات','Density of admixtures','-'),P('حاسبة الجرعة','Dosage calculator','-'),P('حاسبة استهلاك الإضافات','Admixture consumption','-'),P('حاسبة w/c','W/C ratio calculator','-'),P('حاسبة تصحيح مياه الخرسانة','Concrete water correction','-')]},
{m:'6',name:['الموديول 6: الأسفلت','Module 6: Asphalt'],items:[P('مارشال ثبات وانسياب','Marshall stability & flow','ASTM D6927'),P('الوزن النوعي الحجمي','Bulk specific gravity','ASTM D2726'),P('الوزن النوعي الأقصى النظري','Max theoretical SG','ASTM D2041'),P('الفراغات الهوائية / VMA / VFA','Air voids / VMA / VFA','-'),P('محتوى الأسفلت','Asphalt content','-'),P('التدرج','Gradation','-'),P('الحساسية للرطوبة','Moisture susceptibility','-'),P('الكثافة والدمك','Density & compaction','-'),P('تصميم مارشال مع OAC ورسوم','Marshall design with OAC and graphs','-')]},
{m:'7',name:['الموديول 7: اختبار تحميل اللوحة','Module 7: Plate load test'],items:[P('تحميل اللوحة','Plate load test','ASTM D1195 / D1196')]},
{m:'8',name:['الموديول 8: أدوات ضبط الجودة','Module 8: QC engineering tools'],items:[P('20 أداة يومية (دفعة، رطوبة، امتصاص، مياه، w/c، محصول، حجم، مقاومة، تطور مقاومة، سجلات هبوط/حرارة، تذاكر، زمن تسليم، قبول/رفض، NCR، طلب فحص، موافقات مواد، معايرة، سجل معدات، تقرير يومي)','20 daily tools (batch, moisture, absorption, water, w/c, yield, volume, strength, development, slump/temp logs, tickets, delivery time, accept/reject, NCR, inspection request, material approval, calibration, equipment register, daily report)','-'),P('الضبط الإحصائي (متوسط، SD، CV، متوسط متحرك، خرائط تحكم، اتجاه، مقارنة خلطات، قيم شاذة)','Statistical QC (mean, SD, CV, moving average, control charts, trend, mix comparison, outliers)','ACI 214 / 318')]},
{m:'9',name:['الموديول 9: نظام التقارير الموحد','Module 9: Unified reporting'],items:[
 x(['تقرير موحد: شعار، مشروع، عميل، مقاول، استشاري، عينة، مواصفة وإصدار، بيانات، خطوات، نتائج، رسوم، قبول، إعداد/مراجعة/اعتماد، PDF وExcel','Unified report: logo, project, client, contractor, consultant, sample, standard & edition, data, steps, results, graphs, acceptance, prepared/reviewed/approved, PDF and Excel'],'-','impl',{tested:['فُحص بصرياً على أدوات الموديول 1','Checked visually on Module 1 tools'],ver:['—','—']})]},
{m:'10',name:['الموديول 10: إدارة البيانات المركزية','Module 10: Central data management'],items:[
 x(['مشاريع وعينات وسجل اختبارات وبحث وتقارير مجمعة وربط العينة بعدة اختبارات','Projects, samples, test history, search, combined reports, one sample linked to several tests'],'-','impl',{tested:['اختُبر في المتصفح','Browser tested'],ver:['—','—']}),
 x(['حفظ تلقائي ونسخ احتياطي JSON/Excel ونسخ محلية قابلة للاستعادة','Autosave, JSON/Excel backup, restorable local snapshots'],'-','impl',{tested:['اختُبر في المتصفح','Browser tested'],ver:['—','—']}),
 x(['مستخدمون وصلاحيات وقاعدة بيانات سحابية','Users, permissions, cloud database'],'-','na',{ver:['ممكنة فقط بخدمة خارجية (Supabase/Firebase) بموافقتك','Only with an external service (Supabase/Firebase) with your approval']})]},
{m:'11',name:['الموديول 11: الدقة الفنية','Module 11: Technical accuracy'],items:[x(['فصل الحساب عن القبول، الإصدار في التقرير، خطوات وافتراضات ظاهرة، حالات اختبار مستقلة','Calculation separated from acceptance, edition in report, steps and assumptions shown, independent test cases'],'-','impl',{tested:['مطبق على أدوات الموديول 1','Applied to Module 1 tools'],ver:['—','—']})]}
];
})(typeof window!=='undefined'?window:globalThis);
