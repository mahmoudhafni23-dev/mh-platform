/* MODULE 5 - Water & admixtures (ASTM D1293, D512, D516/EPA 375.4, C1603, C1602, C494; ACI PRC-211.1-22).
   Rules: no invented formulas/limits. Every equation cites its source; acceptance limits are presets that the user selects and edits. */
(function(root){
const MH=root.MH||require('./eng.js');
const {f,sel,txt,tcol,ncol,scol,N,ok,blank,mean,rowsOf}=MH;
MH.group('w_qual',['اختبارات مياه الخلط والمعالجة','Mixing & curing water tests'],5);
MH.group('w_adm',['الإضافات الكيميائية','Chemical admixtures'],5);
MH.group('w_calc',['حاسبات ماء الخلطة','Mix water calculators'],5);
const MIR='https://dl.azmanco.com/standards/ASTM-C/ASTM-C-Series-Full/C/';
const SRC={
 ph:'ASTM D1293-18 (free preview: full scope, Table 1, 5.1): glass-electrode pH; natural uncontaminated waters typically pH 6-9 (5.1, informational, not an acceptance limit); electrode slope vs temperature Table 1; sampling D3370; temperature compensation corrects the electrode slope only (5.1). https://www.normsplash.com/Samples/ASTM/148197251/ASTM-D1293-18-en.pdf',
 cl:'ASTM D512-89 (reapproved 1999), full free text (archive.org gov.law): Test Method A (mercurimetric) 13.1 Cl mg/L = (V1 - V2) x N x 35453 / S; Test Method B (silver nitrate) 20.1 Cl mg/L = (V1 - V2) x N x 70906 / S; 19.1 sample 0.25-20 mg Cl, pH 8.3, K2CrO4 indicator, brick-red end point. https://archive.org/details/gov.law.astm.d512.1999',
 so4:'ASTM D516-16 (scope verified at astm.org; the text itself is paid - pending expert review of your copy). Calculation follows the equivalent free EPA Method 375.4 (1978): 7.1 mg SO4/L = mg SO4 from the calibration curve x 1000 / mL sample; 1.2 reliable readings need an aliquot of not more than 40 mg SO4; minimum detectable about 1 mg/L; read at 420 nm. https://www.chem.uci.edu/~unicorn/M3LC/handouts/Week8and9/EPASulfateTurbidity.pdf',
 tds:'ASTM C1603-05a full free text: 5.3 Eq 1 density DW = MW / V to 0.001 g/mL; 6.5 Eq 2 S% = MS / MW x 100 to 0.1 % and Eq 3 ppm = S% x 10000 to the nearest 1000; 7.2.1 Eq 6 density-to-solids with DS assumed 2.6 g/mL: ppm = 1,625,000 x (1 - 1/DW). '+MIR+'C1603.pdf',
 c1602:'ASTM C1602/C1602M-06 full free text: Table 2 optional chemical limits for combined mixing water: Cl 500 ppm (prestressed) / 1000 ppm (other reinforced), SO4 3000 ppm, alkalies 600 ppm, total solids 50000 ppm; Table 1 performance: 7-day strength >= 90 % of control, set deviation from 1:00 early to 1:30 later. '+MIR+'C1602.pdf',
 aden:'ASTM C494/C494M-08a full free text: 18.4 specific gravity of liquid admixtures at 25 +/- 1 C by hydrometer (E 100), read at the meniscus base to the nearest 0.005; 6.1.4 uniformity: later samples within 10 % of (SG initial - 1.000), minimum 0.01; 18.3 residue by oven drying 17 h at 105 +/- 3 C. '+MIR+'C494.pdf',
 aci:'ACI PRC-211.1-22 (your copy): 4.7.8.3 total moisture %total = (m - mOD)/mOD x 100 (C566); 4.7.8.4 absorption A% (C127/C128); 4.7.8.5 free moisture %free = %total - A%; 4.7.8.7 free water from SSD weight = mSSD/(1 + A/100) x %free/100; 4.7.8.8 conventional free water = mSSD x %free/100; batch water = design water - total free water (4.7.8).'
};
const PSRC='ASTM C1602/C1602M-06, Table 2 (ASTM). Edition: C1602-06. Check the edition required by your project.';
MH.PRESETS={
 ph:{nat:{name:['إرشادي من D1293 5.1: معظم المياه الطبيعية غير الملوثة بين 6 و9 (معلومة عامة وليست حد قبول)','Guidance from D1293 5.1: most natural uncontaminated waters range pH 6-9 (general information, not an acceptance limit)'],src:'ASTM D1293-18, 5.1 (informational, not a limit). Edition: D1293-18.',min:6,max:9}},
 cl:{c1602pre:{name:['ASTM C1602 جدول 2: كلوريد 500 جزء في المليون كحد أقصى (خرسانة سابقة الإجهاد / كباري)','ASTM C1602 Table 2: chloride 500 ppm max (prestressed concrete / bridge decks)'],src:PSRC,max:500},
     c1602oth:{name:['ASTM C1602 جدول 2: كلوريد 1000 جزء في المليون كحد أقصى (خرسانة مسلحة أخرى)','ASTM C1602 Table 2: chloride 1000 ppm max (other reinforced concrete)'],src:PSRC,max:1000}},
 so4:{c1602:{name:['ASTM C1602 جدول 2: كبريتات SO4 ‏3000 جزء في المليون كحد أقصى','ASTM C1602 Table 2: sulfate SO4 3000 ppm max'],src:PSRC,max:3000}},
 tds:{c1602:{name:['ASTM C1602 جدول 2: إجمالي المواد الصلبة 50000 جزء في المليون كحد أقصى','ASTM C1602 Table 2: total solids 50000 ppm max'],src:PSRC,max:50000}}
};
const SV=(o,k)=>o[k]===''||o[k]==null?'':String(o[k]);
MH.PRESET_FILL={
 ph:(k,d)=>{const p=MH.PRESETS.ph[k];if(p){d.f.lmin=SV(p,'min');d.f.lmax=SV(p,'max')}},
 cl:(k,d)=>{const p=MH.PRESETS.cl[k];if(p){d.f.lmin='';d.f.lmax=SV(p,'max')}},
 so4:(k,d)=>{const p=MH.PRESETS.so4[k];if(p){d.f.lmin='';d.f.lmax=SV(p,'max')}},
 tds:(k,d)=>{const p=MH.PRESETS.tds[k];if(p){d.f.lmin='';d.f.lmax=SV(p,'max')}}
};
const presetNote=(tool,d,R)=>{const k=d.f.preset;const p=k&&MH.PRESETS[tool]&&MH.PRESETS[tool][k];if(!p)return null;
 R.step('Preset limits: '+MH.MHI.tr('en',p.name)+' ('+(p.src||PSRC)+'); values are editable and the typed values below are the ones used.');return p};
const presetSel=(tool,opts)=>sel('preset',['حد مسبق بمصدره (يملأ الحدود ويبقى قابلاً للتعديل)','Sourced preset (fills the limits; stays editable)'],[['','بدون (إدخال يدوي)','None (manual entry)']].concat(opts));
const limF=(u)=>[f('lmin',['حد أدنى (اختياري، من مواصفة المشروع)','Min limit (optional, from the project spec)'],u,{}),f('lmax',['حد أقصى (اختياري، من مواصفة المشروع)','Max limit (optional, from the project spec)'],u,{})];
const fmt=(x,n)=>ok(x)?(+x).toFixed(n==null?2:n):'—';
const r2=(x,n)=>MH.round(x,n);
const rowsOK=(d,id,cols)=>rowsOf(d,id,cols).filter(r=>!r.empty);

/* ================= pH of water (D1293) ================= */
/* D1293-18 Table 1 (verified from the free preview): electrode slope mV per pH unit */
const SLOPE=[[0,54.20],[5,55.19],[10,56.18],[15,57.17],[20,58.17],[25,59.16],[30,60.15],[35,61.14],[40,62.13],[45,63.13],[50,64.12],[55,65.11],[60,66.10],[65,67.09],[70,68.09],[75,69.08],[80,70.07],[85,71.06],[90,72.05],[95,73.05]];
MH.def({id:'ph',grp:'w_qual',std:'ASTM D1293',ed:'D1293-18 preview (verify against your copy)',
 verify:['النطاق وجدول ميل القطب (جدول 1) وعبارة 6–9 في 5.1 مطابقة لمعاينة D1293-18 المجانية؛ باقي تفاصيل الإجراء بانتظار مراجعة النص الكامل','Scope, electrode-slope Table 1 and the 6-9 statement in 5.1 checked against the free D1293-18 preview; the remaining procedure details are pending review of the full text'],
 name:['قياس pH لمياه الخلط','pH of mixing water'],
 desc:['تسجيل قراءات pH بقطب زجاجي مع الحرارة والمقارنة بحدود المشروع.','Record glass-electrode pH readings with temperature and compare with project limits.'],
 about:['يُقاس pH الماء بقطب زجاجي بعد معايرة الجهاز بمحلولين قياسيين على الأقل يحيطان بالقراءة المتوقعة (D1293). المواصفة لا تضع حد قبول؛ الحدود تُدخل من مواصفة المشروع. عبارة D1293 5.1 أن معظم المياه الطبيعية غير الملوثة بين 6 و9 معلومة عامة وليست حداً.','Water pH is measured with a glass electrode after standardizing the meter with at least two buffers bracketing the expected reading (D1293). The standard sets no acceptance limit; limits come from the project specification. The D1293 5.1 statement that most natural uncontaminated waters range pH 6-9 is general information, not a limit.'],
 steps:[['اخزن العينة واختبرها سريعاً لتجنب تغير pH (D3370)','Store the sample and test it promptly to avoid pH change (D3370)'],['عايِر الجهاز بمحلولين قياسيين يحيطان بالقراءة المتوقعة','Standardize the meter with two buffers bracketing the expected reading'],['اغسل القطب وسجّل القراءة بعد الثبات مع حرارة العينة','Rinse the electrode and record the stabilized reading with the sample temperature']],
 fields:[sel('meth',['طريقة القياس','Measurement method'],[['A','الطريقة A: قياس مخبري دقيق','Method A: precise laboratory measurement'],['B','الطريقة B: قياس روتيني / مستمر','Method B: routine or continuous measurement']]),
  presetSel('ph',[['nat','إرشادي D1293 5.1 (6–9، معلومة وليست حداً)','D1293 5.1 guidance (6-9, information not a limit)']])].concat(limF('pH')),
 tables:[{id:'rd',title:['قراءات pH','pH readings'],cols:[tcol('id',['القراءة','Reading']),ncol('ph',['pH','pH'],'pH',{min:0,max:14}),ncol('T',['حرارة العينة','Sample temperature'],'°C',{min:0,max:95})],rows:3}],
 calc(d,R){
  const rows=rowsOK(d,'rd',['ph','T']);if(!rows.length)return R.err('أدخل قراءة واحدة على الأقل','Enter at least one reading');
  const vals=[];
  rows.forEach(r=>{const ph=N(r.raw.ph),T=N(r.raw.T);if(!ok(ph)){R.err('الصف {row}: أدخل pH','Row {row}: enter pH',{row:r.i+1});return}
   vals.push({id:r.raw.id||r.i+1,ph,T:ok(T)?T:NaN});
   R.step('Reading '+(r.raw.id||r.i+1)+': pH = '+fmt(ph,2)+(ok(T)?' at '+fmt(T,1)+' C':' (no temperature recorded)'))});
  if(R.errors.length)return;
  const m=mean(vals.map(v=>v.ph));
  R.step('Mean pH = sum of readings / n = '+vals.map(v=>fmt(v.ph,2)).join(' + ')+' / '+vals.length+' = '+fmt(m,3));
  const Ts=vals.map(v=>v.T).filter(ok);
  if(Ts.length){const mt=mean(Ts);
   if(mt>=0&&mt<=95){const sl=MH.lin(SLOPE,mt);
    if(ok(sl))R.step('Electrode slope at '+fmt(mt,1)+' C (D1293 Table 1, interpolated) = '+fmt(sl,2)+' mV per pH unit');
    R.kpi('ميل القطب عند حرارة القياس','Electrode slope at measurement temperature',sl,'mV/pH',2)}}
  else R.warn('لم تُسجل حرارة العينة؛ عوّض حرارة الجهاز أو سجلها مع القراءة (D1293 5.1: التعويض يصحح ميل القطب فقط)','No sample temperature recorded; use the meter temperature compensation or record it (D1293 5.1: compensation corrects the electrode slope only)');
  R.kpi('متوسط pH','Mean pH',m,'pH',3,1);
  R.kpi('عدد القراءات','Number of readings',vals.length,'',0);
  presetNote('ph',d,R);
  R.check('pH', 'pH',m,d.f.lmin,d.f.lmax,'pH',2);
  R.eq('pH = mean of the stabilized readings (D1293)','slope(T) from D1293-18 Table 1 (interpolation between listed temperatures)');
  R.src(SRC.ph)},
 ex:{f:{meth:'A',preset:'nat',lmin:'6',lmax:'9'},t:{rd:[{id:'1',ph:'7.21',T:'23.5'},{id:'2',ph:'7.24',T:'23.6'},{id:'3',ph:'7.22',T:'23.5'}]}}});

/* ================= Chloride in water (D512) ================= */
MH.def({id:'cl',grp:'w_qual',std:'ASTM D512',ed:'D512-89 (reapproved 1999) (verify against your copy)',
 verify:['المعادلتان والإجراء مطابقان لنص D512-89(1999) الكامل المجاني: الطريقة A ‏13.1 والطريقة B ‏20.1 وشرط 0.25–20 ملغ في 19.1','Equations and procedure checked against the full free D512-89(1999) text: Method A 13.1, Method B 20.1, and the 0.25-20 mg condition in 19.1'],
 name:['محتوى الكلوريد في الماء','Chloride content of water'],
 desc:['حساب تركيز الكلوريد من المعايرة (الطريقة A بالزئبق أو B بنترات الفضة) والمقارنة بحدود C1602 أو المشروع.','Chloride concentration from titration (Method A mercurimetric or B silver nitrate) compared with C1602 or project limits.'],
 about:['الطريقة A: معايرة بمحلول نترات الزئبق القياسي؛ Cl = (V1 − V2) × N × 35453 / S حيث V2 معايرة الشاهد. الطريقة B (موهر): معايرة بنترات الفضة عند pH ‏8.3 بمؤشر كرومات البوتاسيوم حتى اللون الأحمر الطوبي؛ تُعاير العينة ثم نصفها، وCl = (V1 − V2) × N × 70906 / S. العينة في 19.1 تحتوي 0.25–20 ملغ كلوريد.','Method A: titration with standard mercuric nitrate; Cl = (V1 - V2) x N x 35453 / S where V2 is the blank titration. Method B (Mohr): silver nitrate titration at pH 8.3 with potassium chromate indicator to a brick-red end point; the sample and a half portion are titrated, and Cl = (V1 - V2) x N x 70906 / S. The 19.1 specimen contains 0.25-20 mg chloride.'],
 steps:[['خذ حجماً مناسباً من العينة بحيث تحتوي 0.25–20 ملغ كلوريد وعدّل pH إلى 8.3','Take a sample portion containing 0.25-20 mg chloride and adjust the pH to 8.3'],['أضف المؤشر وعايِر حتى نقطة النهاية وسجل حجم المعاير','Add the indicator and titrate to the end point; record the titrant volume'],['في الطريقة B كرر بنصف العينة؛ في A عايِر الشاهد','In Method B repeat with half the sample; in A titrate the blank']],
 fields:[sel('meth',['طريقة الاختبار','Test method'],[['A','الطريقة A: معايرة نترات الزئبق','Method A: mercuric nitrate titration'],['B','الطريقة B: معايرة نترات الفضة (موهر)','Method B: silver nitrate titration (Mohr)']]),
  f('Nn',['عيارية محلول المعايرة N','Titrant normality N'],'eq/L',{req:1,min:0.0001,def:'0.025'}),
  f('S',['حجم العينة الأصلي S','Original sample volume S'],'mL',{req:1,min:1,def:'50'}),
  f('V1',['حجم المعاير للعينة V1','Titrant for the sample V1'],'mL',{req:1,min:0}),
  f('V2',['حجم المعاير للشاهد (A) أو لنصف العينة (B) V2','Titrant for the blank (A) or the half sample (B) V2'],'mL',{req:1,min:0,def:'0'}),
  presetSel('cl',[['c1602pre','C1602 جدول 2: 500 جزء/مليون (سابقة الإجهاد)','C1602 Table 2: 500 ppm (prestressed)'],['c1602oth','C1602 جدول 2: 1000 جزء/مليون (مسلحة أخرى)','C1602 Table 2: 1000 ppm (other reinforced)']])].concat(limF('mg/L')),
 calc(d,R){
  const meth=d.f.meth||'A',Nn=N(d.f.Nn),S=N(d.f.S),V1=N(d.f.V1),V2=N(d.f.V2);
  if(![Nn,S,V1,V2].every(ok)||S<=0||Nn<=0)return R.err('أدخل العيارية وحجم العينة وحجوم المعايرة','Enter the normality, sample volume and titrant volumes');
  if(V2>V1)R.warn('V2 أكبر من V1؛ النتيجة سالبة وغير منطقية','V2 exceeds V1; the result is negative and unrealistic');
  const K=meth==='A'?35453:70906;
  const cl=(V1-V2)*Nn*K/S;
  R.step('Chloride mg/L = (V1 - V2) x N x '+K+' / S = ('+fmt(V1,2)+' - '+fmt(V2,2)+') x '+fmt(Nn,4)+' x '+K+' / '+fmt(S,1)+' = '+fmt(cl,1)+' mg/L (D512 '+(meth==='A'?'13.1':'20.1')+')');
  const mg=cl*S/1000;
  R.step('Chloride in the '+fmt(S,0)+' mL specimen = '+fmt(cl,1)+' x '+fmt(S,1)+' / 1000 = '+fmt(mg,2)+' mg (D512 19.1 requires 0.25-20 mg)');
  if(mg<0.25-1e-9||mg>20+1e-9)R.warn('كمية الكلوريد في العينة {mg} ملغ خارج مدى 19.1 (0.25–20 ملغ)؛ غيّر حجم العينة','The specimen holds {mg} mg chloride, outside the 19.1 range (0.25-20 mg); change the sample volume',{mg:fmt(mg,2)});
  R.kpi('تركيز الكلوريد','Chloride concentration',cl,'mg/L (ppm)',1,1);
  R.kpi('الكلوريد في العينة المقاسة','Chloride in the titrated specimen',mg,'mg',2);
  presetNote('cl',d,R);
  R.check('Cl','Cl',cl,d.f.lmin,d.f.lmax,'mg/L',1);
  R.eq('Method A: Cl = (V1 - V2) x N x 35453 / S (D512 13.1)','Method B: Cl = (V1 - V2) x N x 70906 / S (D512 20.1)');
  R.src(SRC.cl);R.src(SRC.c1602)},
 ex:{f:{meth:'B',Nn:'0.025',S:'50',V1:'3.40',V2:'1.70',preset:'c1602pre',lmax:'500'},t:{}}});

/* ================= Sulfate in water (D516 / EPA 375.4) ================= */
MH.def({id:'so4',grp:'w_qual',std:'ASTM D516',ed:'D516-16 named; calculation per EPA 375.4 (1978) (verify against your copy)',
 verify:['الحساب مطابق لنص EPA 375.4 المجاني (7.1: mg/L = mg SO4 من منحنى المعايرة × 1000 / mL)؛ صيغة D516 نفسها بانتظار مراجعة نسختك','The calculation matches the free EPA 375.4 text (7.1: mg/L = mg SO4 from the calibration curve x 1000 / mL); the D516 formula itself is pending review of your copy'],
 name:['محتوى الكبريتات في الماء','Sulfate content of water'],
 desc:['كبريتات بطريقة العكارة: من قراءة منحنى معايرة جاهز أو ببناء المنحنى من محاليل قياسية، والمقارنة بحدود C1602 أو المشروع.','Turbidimetric sulfate: from a ready calibration-curve reading or by building the curve from standards, compared with C1602 or project limits.'],
 about:['يُرسَّب الكبريتات ككبريتات باريوم معلقة وتُقاس العكارة. النتيجة تُقرأ من منحنى معايرة (قراءة × mg SO4) ثم mg/L = mg × 1000 / mL العينة (EPA 375.4 ‏7.1). يمكن إدخال نقاط المحاليل القياسية لبناء منحنى معايرة خطي داخل الأداة، أو إدخال mg SO4 المقروء من منحنى المعمل مباشرة.','Sulfate is precipitated as a barium sulfate suspension and the turbidity is measured. The result is read from a calibration curve, then mg/L = mg x 1000 / mL of sample (EPA 375.4 7.1). Standard points can be entered to build a linear curve inside the tool, or the mg SO4 read from the laboratory curve can be entered directly.'],
 steps:[['حضّر المحاليل القياسية واقرأ عكارتها لبناء منحنى المعايرة (أو استخدم منحنى المعمل)','Prepare the standards and read their turbidity to build the calibration curve (or use the laboratory curve)'],['عالج العينة بنفس الطريقة واقرأ عكارتها','Treat the sample the same way and read its turbidity'],['احسب mg/L من المنحنى مع مراعاة أي تخفيف','Compute mg/L from the curve, allowing for any dilution']],
 fields:[sel('mode',['مصدر نتيجة القراءة','Reading source'],[['dir','قراءة جاهزة من منحنى المعمل (mg SO4)','Ready reading from the laboratory curve (mg SO4)'],['cal','بناء منحنى معايرة داخل الأداة','Build the calibration curve inside the tool']]),
  f('mg',['mg SO4 المقروء من المنحنى (في وضع القراءة الجاهزة)','mg SO4 read from the curve (direct mode)'],'mg',{min:0}),
  f('S',['حجم العينة','Sample volume'],'mL',{req:1,min:0.1,def:'50'}),
  f('DF',['معامل التخفيف (1 = بدون تخفيف)','Dilution factor (1 = undiluted)'],'-',{min:0.0001,def:'1'}),
  presetSel('so4',[['c1602','C1602 جدول 2: 3000 جزء/مليون','C1602 Table 2: 3000 ppm']])].concat(limF('mg/L')),
 tables:[{id:'cal',title:['نقاط المعايرة (وضع بناء المنحنى): المحاليل القياسية ثم العينة','Calibration points (curve mode): standards then the sample'],cols:[tcol('id',['النقطة','Point']),ncol('mg',['mg SO4 في النقطة','mg SO4 in the point'],'mg',{min:0}),ncol('ab',['قراءة العكارة/الامتصاص','Turbidity / absorbance reading'],'-',{min:0}),scol('ty',['النوع','Type'],[['std','قياسي','Standard'],['smp','عينة','Sample']])],rows:6}],
 calc(d,R){
  const S=N(d.f.S),DF=ok(N(d.f.DF))?N(d.f.DF):1;
  if(!ok(S)||S<=0)return R.err('أدخل حجم العينة','Enter the sample volume');
  let mg=NaN;
  if(d.f.mode==='cal'){
   const rows=rowsOK(d,'cal',['mg','ab','ty']);
   const std=rows.filter(r=>(r.raw.ty||'std')==='std'),smp=rows.filter(r=>r.raw.ty==='smp');
   if(std.length<2)return R.err('أدخل نقطتين قياسيتين على الأقل','Enter at least two standard points');
   if(!smp.length)return R.err('أدخل قراءة العينة','Enter the sample reading');
   const pts=std.map(r=>[N(r.raw.mg),N(r.raw.ab)]);if(!pts.every(p=>p.every(ok)))return R.err('نقاط المعايرة تحتاج قيم mg وقراءة','Calibration points need both mg and reading');
   const n=pts.length,mx=mean(pts.map(p=>p[0])),my=mean(pts.map(p=>p[1]));
   let sxy=0,sxx=0;pts.forEach(p=>{sxy+=(p[0]-mx)*(p[1]-my);sxx+=(p[0]-mx)**2});
   if(sxx===0)return R.err('قيم mg للمحاليل القياسية متطابقة؛ غيّر النقاط','Standard mg values are identical; change the points');
   const b=sxy/sxx,a=my-b*mx;
   R.step('Calibration: absorbance = a + b x mg;  b = Sxy/Sxx = '+fmt(b,5)+', a = '+fmt(a,5)+'  (least squares, n = '+n+')');
   const xr=[Math.min.apply(null,pts.map(p=>p[0])),Math.max.apply(null,pts.map(p=>p[0]))];
   R.chartXY({title:MH.L('منحنى معايرة الكبريتات','Sulfate calibration curve'),xl:MH.L('mg SO4','mg SO4'),yl:MH.L('القراءة','Reading'),series:[{pts:[[xr[0],a+b*xr[0]],[xr[1],a+b*xr[1]]],color:'#35d07f'},{pts:std.map(r=>[N(r.raw.mg),N(r.raw.ab)]),color:'#C9A64B',dots:1,line:false}]});
   const sm=smp[0],ab=N(sm.raw.ab);
   if(!ok(ab))return R.err('قراءة العينة غير رقمية','The sample reading is not numeric');
   mg=(ab-a)/b;
   const mgs=pts.map(p=>p[0]),lo=Math.min.apply(null,mgs),hi=Math.max.apply(null,mgs);
   R.step('Sample reading '+fmt(ab,4)+' -> mg SO4 = (reading - a) / b = ('+fmt(ab,4)+' - '+fmt(a,5)+') / '+fmt(b,5)+' = '+fmt(mg,3)+' mg');
   if(mg<lo-1e-9||mg>hi+1e-9)R.warn('قراءة العينة خارج مدى نقاط المعايرة ({lo}–{hi} mg)؛ وسّع المنحنى أو خفف العينة','The sample result is outside the calibration range ({lo}-{hi} mg); extend the curve or dilute the sample',{lo:fmt(lo,1),hi:fmt(hi,1)});
   R.src('Linear least-squares calibration from the entered standard points (the same regression approach as C1603 Eq 4 for density-solids).')
  }else{
   mg=N(d.f.mg);if(!ok(mg))return R.err('أدخل mg SO4 المقروء من منحنى المعمل','Enter the mg SO4 read from the laboratory curve');
   R.step('mg SO4 from the laboratory calibration curve = '+fmt(mg,3)+' mg')}
  if(mg>40+1e-9)R.note('EPA 375.4 ‏1.2: القراءات الموثوقة تحتاج كمية لا تزيد عن 40 mg SO4 في الجزء المقاس؛ الأفضل تخفيف العينة وإعادة القياس','EPA 375.4 1.2: reliable readings need not more than 40 mg SO4 in the measured aliquot; diluting and re-reading is preferred');
  const so4=mg*1000/S*DF;
  R.step('SO4 mg/L = mg x 1000 / mL x DF = '+fmt(mg,3)+' x 1000 / '+fmt(S,1)+' x '+fmt(DF,3)+' = '+fmt(so4,1)+' mg/L (EPA 375.4 7.1)');
  R.kpi('تركيز الكبريتات SO4','Sulfate concentration SO4',so4,'mg/L (ppm)',1,1);
  presetNote('so4',d,R);
  R.check('SO4','SO4',so4,d.f.lmin,d.f.lmax,'mg/L',1);
  R.eq('mg SO4/L = (mg SO4 from curve) x 1000 / mL sample x DF (EPA 375.4 7.1)','calibration: reading = a + b x mg, least squares over the entered standards');
  R.src(SRC.so4);R.src(SRC.c1602)},
 ex:{f:{mode:'cal',S:'50',DF:'1',preset:'c1602',lmax:'3000'},t:{cal:[{id:'S1',mg:'1',ab:'0.06',ty:'std'},{id:'S2',mg:'2',ab:'0.12',ty:'std'},{id:'S3',mg:'4',ab:'0.24',ty:'std'},{id:'S4',mg:'8',ab:'0.47',ty:'std'},{id:'W',ab:'0.30',ty:'smp'}]}}});

/* ================= Total solids in water (C1603) ================= */
MH.def({id:'tds',grp:'w_qual',std:'ASTM C1603',ed:'C1603-05a (verify against your copy)',
 verify:['المعادلات 1 و2 و3 و6 والتقريب مطابقة لنص C1603-05a المجاني الكامل','Equations 1, 2, 3 and 6 and the rounding rules checked against the full free C1603-05a text'],
 name:['إجمالي المواد الصلبة في الماء','Total solids in water'],
 desc:['قياس المواد الصلبة بالتبخير حسب C1603 مع الكثافة بالمكيال، وتقدير المواد الصلبة من الكثافة عند الحاجة.','Solids by evaporation per C1603 with density-measure support, plus a density-based solids estimate when needed.'],
 about:['تُبخَّر عينة الماء حتى ثبات الوزن وتُحسب نسبة المواد الصلبة = كتلة الباقي الجاف / كتلة العينة × 100 (معادلة 2)، وppm = النسبة × 10000 (معادلة 3). الكثافة تُقاس بمكيال 200 mL (معادلة 1: DW = MW/V). عند عدم وجود علاقة معايرة بين الكثافة والمواد الصلبة يمكن تقدير ppm من الكثافة بافتراض كثافة المواد الصلبة 2.6 g/mL (معادلة 6: ppm = 1,625,000 × (1 − 1/DW)).','A water sample is evaporated to constant mass; solids % = dry residue mass / sample mass x 100 (Eq 2), and ppm = % x 10000 (Eq 3). Density is measured with a 200 mL measure (Eq 1: DW = MW/V). When no tested density-solids relationship exists, ppm can be estimated from density assuming solids density 2.6 g/mL (Eq 6: ppm = 1,625,000 x (1 - 1/DW)).'],
 steps:[['زن الطبق الفارغ وقطعة القماش الزجاجي ثم أضف العينة وزنها','Weigh the empty dish and glass cloth, add the sample and weigh'],['جفف في الميكروويف حتى ثبات الوزن (فرق ≤ 0.5 غ)','Microwave-dry to constant mass (within 0.5 g)'],['احسب النسبة وppm وقس الكثافة بالمكيال عند الحاجة','Compute % and ppm, and measure the density with the measure when needed']],
 fields:[f('m0',['كتلة الطبق والقماش الفارغ','Empty dish and cloth mass'],'g',{req:1,min:0}),
  f('m1',['كتلة الطبق والعينة قبل التجفيف','Dish and sample mass before drying'],'g',{req:1,min:0}),
  f('m2',['كتلة الطبق والباقي الجاف','Dish and dry residue mass'],'g',{req:1,min:0}),
  f('V',['حجم مكيال الكثافة (اختياري)','Density measure volume (optional)'],'mL',{min:1,def:'200'}),
  f('MW',['الكتلة الصافية للماء في المكيال (اختياري)','Net water mass in the measure (optional)'],'g',{min:0}),
  presetSel('tds',[['c1602','C1602 جدول 2: 50000 جزء/مليون','C1602 Table 2: 50000 ppm']])].concat(limF('ppm')),
 calc(d,R){
  const m0=N(d.f.m0),m1=N(d.f.m1),m2=N(d.f.m2);
  if(![m0,m1,m2].every(ok))return R.err('أدخل كتل الطبق والعينة والباقي الجاف','Enter the dish, sample and dry residue masses');
  if(!(m1>m0&&m2>=m0))return R.err('الكتل غير منطقية: العينة يجب أن تكون أكبر من الطبق الفارغ والباقي الجاف لا يقل عنه','Unrealistic masses: the sample must exceed the empty dish and the dry residue must not be below it');
  const MS=m2-m0,MW=m1-m0;
  const sw=MS/MW*100,ppm=sw*10000;
  R.step('MS = '+fmt(m2,1)+' - '+fmt(m0,1)+' = '+fmt(MS,2)+' g;  MW = '+fmt(m1,1)+' - '+fmt(m0,1)+' = '+fmt(MW,1)+' g');
  R.step('S% = MS / MW x 100 = '+fmt(MS,2)+' / '+fmt(MW,1)+' x 100 = '+fmt(sw,3)+' %  -> reported to 0.1 %: '+fmt(MH.round(sw,1),1)+' % (C1603 Eq 2, 6.5)');
  R.step('S ppm = S% x 10000 = '+fmt(sw,3)+' x 10000 = '+fmt(ppm,0)+' ppm -> reported to the nearest 1000: '+fmt(MH.roundTo(ppm,1000),0)+' ppm (C1603 Eq 3, 6.5)');
  R.kpi('المواد الصلبة (مسجلة)','Total solids (reported)',MH.roundTo(ppm,1000),'ppm',0,1);
  R.kpi('المواد الصلبة %','Total solids %',MH.round(sw,1),'%',1);
  const V=N(d.f.V),WM=N(d.f.MW);
  if(ok(WM)&&WM>0&&ok(V)&&V>0){
   const DW=WM/V;R.step('Density DW = MW / V = '+fmt(WM,1)+' / '+fmt(V,0)+' = '+fmt(DW,4)+' g/mL (C1603 Eq 1, to 0.001: '+fmt(MH.round(DW,3),3)+')');
   R.kpi('كثافة الماء','Water density',MH.round(DW,3),'g/mL',3);
   if(DW>1){const est=1625000*(1-1/DW);
    R.step('Estimated solids from density (DS = 2.6 assumed): ppm = 1,625,000 x (1 - 1/'+fmt(DW,4)+') = '+fmt(est,0)+' ppm (C1603 Eq 6, 7.2.1)');
    R.kpi('تقدير المواد الصلبة من الكثافة','Solids estimated from density',est,'ppm',0);
    R.note('التقدير من الكثافة افتراضي (DS = 2.6) ولا يغني عن التبخير أو منحنى معايرة مختبري (C1603 ‏7.2 وملاحظة 4)','The density estimate assumes DS = 2.6 and does not replace evaporation or a tested laboratory curve (C1603 7.2 and Note 4)')}
   if(DW>1.05)R.note('C1602 ملاحظة 4: كثافة أعلى من 1.05 مع مواد صلبة أسمنتية قد تحتاج مثبتات إمساك للمحافظة على جدول 1','C1602 Note 4: density above 1.05 with cementitious solids may require hydration stabilizing admixtures to keep Table 1 compliance')}
  presetNote('tds',d,R);
  R.check('total solids','total solids',ppm,d.f.lmin,d.f.lmax,'ppm',0);
  R.eq('S% = MS / MW x 100 (C1603 Eq 2);  ppm = S% x 10000 (Eq 3)','DW = MW / V (Eq 1);  ppm ~ 1,625,000 x (1 - 1/DW) with DS = 2.6 (Eq 6)');
  R.src(SRC.tds);R.src(SRC.c1602)},
 ex:{f:{m0:'50.0',m1:'150.0',m2:'50.2',V:'200',MW:'201.0',preset:'c1602',lmax:'50000'},t:{}}});

/* ================= Density / specific gravity of admixtures (C494 18.4) ================= */
MH.def({id:'adens',grp:'w_adm',std:'ASTM C494/C494M',ed:'C494/C494M-08a (verify against your copy)',
 verify:['الإجراء 18.4 وقاعدة التوافق 6.1.4 والتقريب 0.005 مطابقة لنص C494/C494M-08a المجاني الكامل','Procedure 18.4, the 6.1.4 uniformity rule and the 0.005 reading resolution checked against the full free C494/C494M-08a text'],
 name:['كثافة الإضافات الكيميائية والتوافق','Density and uniformity of admixtures'],
 desc:['كثافة/وزن نوعي للإضافة السائلة بالهيدروميتر أو بيكномيتر عند 25 ± 1°م، وفحص توافق الدفعات حسب C494 ‏6.1.4.','Specific gravity of a liquid admixture by hydrometer or pycnometer at 25 +/- 1 C, with the C494 6.1.4 lot uniformity check.'],
 about:['يُقاس الوزن النوعي للإضافة السائلة عند 25 ± 1°م بهيدروميتر (E 100) وتُقرأ قاعدة السطح لأقرب 0.005 (C494 ‏18.4). للتوافق بين الدفعات: لا يختلف الوزن النوعي للعينات اللاحقة عن العينة الأولى بأكثر من 10% من فرقها عن الماء عند نفس الحرارة، وبحد أدنى 0.01 (6.1.4). يتوفر أيضاً إدخال بالبيكномيتر (كتلة/حجم).','The specific gravity of a liquid admixture is measured at 25 +/- 1 C with a hydrometer (E 100) read at the meniscus base to the nearest 0.005 (C494 18.4). For lot uniformity, later samples must not differ from the initial sample by more than 10 % of its difference from water at the same temperature, with a minimum of 0.01 (6.1.4). A pycnometer (mass/volume) entry is also available.'],
 steps:[['اضبط حرارة العينة والجهاز على 25 ± 1°م','Bring the sample and instrument to 25 +/- 1 C'],['اقرأ الهيدروميتر عند قاعدة السطح لأقرب 0.005 (أو زن البيكномيتر)','Read the hydrometer at the meniscus base to 0.005 (or weigh the pycnometer)'],['قارن بالعينة المرجعية/الأولى بقاعدة 6.1.4','Compare with the reference/initial sample using the 6.1.4 rule']],
 fields:[sel('meth',['طريقة القياس','Measurement method'],[['hyd','هيدروميتر (قراءة مباشرة)','Hydrometer (direct reading)'],['pyc','بيكномيتر (كتلة/حجم)','Pycnometer (mass/volume)']]),
  f('sg',['قراءة الهيدروميتر (وضع الهيدروميتر)','Hydrometer reading (hydrometer mode)'],'-',{min:0.5,max:3}),
  f('T',['حرارة القياس (25 ± 1)','Measurement temperature (25 +/- 1)'],'°C',{req:1,min:0,max:60,def:'25'}),
  f('m0',['كتلة البيكномيتر الفارغ (وضع البيكномيتر)','Empty pycnometer mass (pycnometer mode)'],'g',{min:0}),
  f('mw',['كتلة البيكnomيتر مع الماء','Pycnometer mass with water'],'g',{min:0}),
  f('ma',['كتلة البيكnomيتر مع الإضافة','Pycnometer mass with admixture'],'g',{min:0}),
  f('sgi',['الوزن النوعي للعينة المرجعية/الأولى (لفحص التوافق، اختياري)','Specific gravity of the reference/initial sample (for the uniformity check, optional)'],'-',{min:0.5,max:3})],
 calc(d,R){
  const T=N(d.f.T);
  if(ok(T)&&(T<24||T>26))R.warn('حرارة القياس {T}°م خارج 25 ± 1°م (C494 ‏18.4.1)','The measurement temperature {T} C is outside 25 +/- 1 C (C494 18.4.1)',{T:fmt(T,1)});
  let sg=NaN;
  if(d.f.meth==='pyc'){
   const m0=N(d.f.m0),mw=N(d.f.mw),ma=N(d.f.ma);
   if(![m0,mw,ma].every(ok)||mw<=m0)return R.err('أدخل كتل البيكnomيتر فارغاً ومع الماء ومع الإضافة','Enter the pycnometer masses empty, with water and with admixture');
   sg=(ma-m0)/(mw-m0);
   R.step('SG = (mass with admixture - empty) / (mass with water - empty) = ('+fmt(ma,2)+' - '+fmt(m0,2)+') / ('+fmt(mw,2)+' - '+fmt(m0,2)+') = '+fmt(sg,4)+' at '+fmt(T,1)+' C (mass/volume basis, same volume)')}
  else{
   sg=N(d.f.sg);if(!ok(sg))return R.err('أدخل قراءة الهيدروميتر','Enter the hydrometer reading');
   R.step('Hydrometer reading at the meniscus base = '+fmt(sg,3)+' (C494 18.4.2: nearest 0.005)')}
  R.kpi('الوزن النوعي للإضافة','Admixture specific gravity',MH.round(sg,3),'SG',3,1);
  const sgi=N(d.f.sgi);
  if(ok(sgi)){
   const tol=Math.max(0.10*(sgi-1.000),0.01);
   R.step('Uniformity tolerance = max(10 % x (SG initial - 1.000), 0.01) = max('+fmt(0.10*(sgi-1.000),4)+', 0.01) = '+fmt(tol,3)+' (C494 6.1.4)');
   const diff=Math.abs(sg-sgi);
   R.step('|SG - SG initial| = |'+fmt(sg,3)+' - '+fmt(sgi,3)+'| = '+fmt(diff,3)+(diff<=tol+1e-9?' <= ':' > ')+fmt(tol,3));
   R.check('uniformity 6.1.4','uniformity 6.1.4',diff,'',String(tol),'SG',3)}
  R.eq('hydrometer: read at the meniscus base to 0.005 at 25 +/- 1 C (C494 18.4)','uniformity: |SG - SG initial| <= max(0.10 x (SG initial - 1.000), 0.01) (C494 6.1.4)');
  R.src(SRC.aden)},
 ex:{f:{meth:'hyd',sg:'1.108',T:'25',sgi:'1.100'},t:{}}});

/* ================= Admixture dosage calculator ================= */
MH.def({id:'dose',grp:'w_adm',std:'حاسبة (بلا حدود مواصفة) / Calculator (no standard limits)',ed:'حاسبة حسابية؛ الجرعة من نشرة الشركة المصنعة / Arithmetic calculator; dosage from the manufacturer datasheet',
 verify:['حاسبة حسابية بلا معادلة مواصفة؛ أصناف الإضافات A–G وS من C494 ‏4.1 (نص مجاني)','Arithmetic calculator with no standard equation; admixture types A-G and S from C494 4.1 (free text)'],
 name:['حاسبة جرعة الإضافة','Admixture dosage calculator'],
 desc:['تحويل الجرعة بين النسبة من وزن الأسمنت وL/100kg وmL/100kg، وحساب الكمية بالكيلو واللتر من كثافة الإضافة.','Convert the dosage between % of cement weight, L/100 kg and mL/100 kg, and compute the quantity in kg and litres from the admixture density.'],
 about:['الجرعة تؤخذ من نشرة الشركة المصنعة (لا حدود مواصفة هنا). الكمية بالكيلو = الجرعة% × وزن المواد الأسمنتية / 100، والحجم باللتر = الكتلة / كثافة الإضافة. التحويل لـ mL/100kg = الجرعة% × 1000 / الكثافة.','The dosage comes from the manufacturer datasheet (no standard limits here). Quantity in kg = dosage % x cementitious weight / 100, and litres = mass / admixture density. Conversion to mL/100 kg = dosage % x 1000 / density.'],
 steps:[['أدخل الجرعة من نشرة المصنع بالصيغة المتاحة','Enter the datasheet dosage in the available form'],['أدخل وزن المواد الأسمنتية وكثافة الإضافة','Enter the cementitious weight and the admixture density'],['راجع الكميات بكل الصيغ','Review the quantity in every form']],
 fields:[sel('mode',['صيغة الجرعة المدخلة','Entered dosage form'],[['pc','% من وزن المواد الأسمنتية','% of cementitious weight'],['l100','لتر لكل 100 كغ أسمنت','L per 100 kg cement'],['ml100','مل لكل 100 كغ أسمنت','mL per 100 kg cement']]),
  f('dv',['قيمة الجرعة','Dosage value'],'-',{req:1,min:0}),
  f('cem',['وزن المواد الأسمنتية','Cementitious weight'],'kg',{req:1,min:0.001}),
  f('den',['كثافة الإضافة','Admixture density'],'kg/L',{req:1,min:0.5,max:3,def:'1.0'}),
  sel('ty',['صنف الإضافة (C494 ‏4.1، إعلامي)','Admixture type (C494 4.1, informational)'],[['','بدون','None'],['A','A - مُقلل مياه','A - Water-reducing'],['B','B - مُبطئ شك','B - Retarding'],['C','C - مُسرع شك','C - Accelerating'],['D','D - مُقلل مياه ومُبطئ','D - Water-reducing and retarding'],['E','E - مُقلل مياه ومُسرع','E - Water-reducing and accelerating'],['F','F - مُقلل مياه عالي المدى','F - High-range water-reducing'],['G','G - عالي المدى ومُبطئ','G - High-range and retarding'],['S','S - أداء خاص','S - Specific performance']])],
 calc(d,R){
  const dv=N(d.f.dv),cem=N(d.f.cem),den=N(d.f.den);
  if(![dv,cem,den].every(ok)||den<=0||cem<=0)return R.err('أدخل الجرعة ووزن المواد الأسمنتية وكثافة الإضافة','Enter the dosage, cementitious weight and admixture density');
  let pc;
  if(d.f.mode==='l100'){pc=dv*den/10;R.step('L/100 kg -> % : kg per 100 kg = '+fmt(dv,3)+' L x '+fmt(den,3)+' = '+fmt(dv*den,3)+' kg -> % = '+fmt(pc,3))}
  else if(d.f.mode==='ml100'){pc=dv*den/1000;R.step('mL/100 kg -> % : kg per 100 kg = '+fmt(dv,0)+' mL / 1000 x '+fmt(den,3)+' = '+fmt(dv*den/1000,4)+' kg -> % = '+fmt(pc,4))}
  else{pc=dv;R.step('Entered dosage = '+fmt(pc,3)+' % of cementitious weight')}
  const kg=pc*cem/100,L=kg/den,ml100=pc*1000/den,l100=ml100/1000;
  R.step('Mass = '+fmt(pc,3)+' % x '+fmt(cem,1)+' kg / 100 = '+fmt(kg,3)+' kg');
  R.step('Volume = mass / density = '+fmt(kg,3)+' / '+fmt(den,3)+' = '+fmt(L,3)+' L');
  R.step('Equivalent: '+fmt(ml100,0)+' mL/100 kg = '+fmt(l100,3)+' L/100 kg');
  R.kpi('الجرعة','Dosage',pc,'%',3,1);
  R.kpi('الكمية بالكتلة','Quantity by mass',kg,'kg',3);
  R.kpi('الكمية بالحجم','Quantity by volume',L,'L',3);
  R.kpi('المكافئ','Equivalent',ml100,'mL/100 kg',0);
  R.eq('kg = % x cementitious kg / 100;  L = kg / density','% = (L or mL per 100 kg) x density / 10 or / 1000');
  R.src('Arithmetic conversions only; the dosage value itself comes from the manufacturer datasheet. Admixture types list from '+SRC.aden)},
 ex:{f:{mode:'pc',dv:'1.2',cem:'350',den:'1.08',ty:'F'},t:{}}});

/* ================= Admixture consumption calculator ================= */
MH.def({id:'acons',grp:'w_adm',std:'حاسبة (بلا حدود مواصفة) / Calculator (no standard limits)',ed:'حاسبة حسابية؛ الجرعة من نشرة الشركة المصنعة / Arithmetic calculator; dosage from the manufacturer datasheet',
 verify:['حاسبة حسابية بلا معادلة مواصفة','Arithmetic calculator with no standard equation'],
 name:['حاسبة استهلاك الإضافة','Admixture consumption calculator'],
 desc:['كمية الإضافة الكلية لصبّة أو مشروع من محتوى الأسمنت والحجم، مع تقسيمها على الشاحنات عند الحاجة.','Total admixture quantity for a pour or project from the cement content and volume, split per truck when needed.'],
 about:['الكمية الكلية = الحجم الكلي × محتوى الأسمنت × الجرعة% / 100، وتُحوَّل للتر بالكثافة. عند إدخال حجم الشاحنة تُقسم الكمية على عدد الشاحنات.','Total quantity = total volume x cement content x dosage % / 100, converted to litres by density. With a truck volume entered, the quantity is split over the number of trucks.'],
 steps:[['أدخل حجم الخرسانة ومحتوى الأسمنت والجرعة','Enter the concrete volume, cement content and dosage'],['أدخل كثافة الإضافة وحجم الشاحنة عند الحاجة','Enter the admixture density and truck volume when needed'],['راجع الكمية الكلية ولكل شاحنة','Review the total and per-truck quantities']],
 fields:[f('vol',['حجم الخرسانة الكلي','Total concrete volume'],'m³',{req:1,min:0.001}),
  f('cc',['محتوى المواد الأسمنتية','Cementitious content'],'kg/m³',{req:1,min:1}),
  f('dv',['الجرعة % من وزن الأسمنت','Dosage % of cement weight'],'%',{req:1,min:0}),
  f('den',['كثافة الإضافة','Admixture density'],'kg/L',{req:1,min:0.5,max:3,def:'1.0'}),
  f('truck',['حجم الشاحنة (اختياري)','Truck volume (optional)'],'m³',{min:0})],
 calc(d,R){
  const vol=N(d.f.vol),cc=N(d.f.cc),dv=N(d.f.dv),den=N(d.f.den),tv=N(d.f.truck);
  if(![vol,cc,dv,den].every(ok)||vol<=0||cc<=0||den<=0)return R.err('أدخل الحجم ومحتوى الأسمنت والجرعة والكثافة','Enter the volume, cement content, dosage and density');
  const cem=vol*cc,kg=dv*cem/100,L=kg/den;
  R.step('Cementitious total = '+fmt(vol,2)+' m3 x '+fmt(cc,0)+' kg/m3 = '+fmt(cem,0)+' kg');
  R.step('Admixture = '+fmt(dv,2)+' % x '+fmt(cem,0)+' / 100 = '+fmt(kg,2)+' kg = '+fmt(L,2)+' L (density '+fmt(den,3)+')');
  R.kpi('كمية الإضافة الكلية','Total admixture',kg,'kg',2,1);
  R.kpi('كمية الإضافة الكلية','Total admixture',L,'L',2);
  if(ok(tv)&&tv>0){const n=vol/tv,kl=kg/n,ll=L/n;
   R.step('Trucks = '+fmt(vol,2)+' / '+fmt(tv,1)+' = '+fmt(n,2)+' -> per truck: '+fmt(kl,2)+' kg = '+fmt(ll,2)+' L');
   R.kpi('عدد الشاحنات','Number of trucks',n,'',2);
   R.kpi('لكل شاحنة','Per truck',kl,'kg',2);
   R.kpi('لكل شاحنة','Per truck',ll,'L',2)}
  R.eq('total kg = volume x cement content x dosage % / 100;  L = kg / density');
  R.src('Arithmetic only; dosage from the manufacturer datasheet.')},
 ex:{f:{vol:'40',cc:'350',dv:'1.2',den:'1.08',truck:'9'},t:{}}});

/* ================= Water/cement ratio calculator ================= */
MH.def({id:'wc',grp:'w_calc',std:'ACI PRC-211.1-22',ed:'ACI PRC-211.1-22 (user copy)',
 verify:['تعريف w/cm مطابق لنسخة المستخدم من ACI PRC-211.1-22 (المياه الحرة على الركام تُخصم عبر أداة تصحيح المياه)','The w/cm definition matches the user copy of ACI PRC-211.1-22 (aggregate free water is handled by the water correction tool)'],
 name:['حاسبة نسبة الماء/الأسمنت','Water/cement ratio calculator'],
 desc:['حساب w/c وw/cm من الماء والأسمنت والإضافات المعدنية، أو حساب الماء أو الأسمنت من النسبة المطلوبة.','Compute w/c and w/cm from water, cement and SCMs, or back-compute water or cement from a target ratio.'],
 about:['w/c = وزن ماء الخلط / وزن الأسمنت. عند وجود مواد أسمنتية تكميلية تُحسب w/cm = الماء / (الأسمنت + المواد التكميلية) وفق ACI 211.1. الماء الحر على سطح الركام جزء من ماء الخلط الفعلي ويُحسب في أداة تصحيح مياه الخرسانة.','w/c = mixing water weight / cement weight. With supplementary cementitious materials, w/cm = water / (cement + SCM) per ACI 211.1. Free water on the aggregate surface is part of the actual mixing water and is handled in the concrete water correction tool.'],
 steps:[['اختر المطلوب: حساب النسبة أو الماء أو الأسمنت','Choose the target: ratio, water or cement'],['أدخل القيم المعروفة','Enter the known values'],['راجع النتيجة وملاحظة الماء الحر','Review the result and the free-water note']],
 fields:[sel('mode',['المطلوب حسابه','Quantity to compute'],[['r','النسبة w/c وw/cm','Ratio w/c and w/cm'],['w','الماء من النسبة والأسمنت','Water from ratio and cement'],['c','الأسمنت من النسبة والماء','Cement from ratio and water']]),
  f('w',['ماء الخلط','Mixing water'],'kg',{min:0}),
  f('c',['الأسمنت','Cement'],'kg',{min:0}),
  f('scm',['مواد أسمنتية تكميلية (بزلان، اختياري)','Supplementary cementitious materials (optional)'],'kg',{min:0}),
  f('r',['النسبة المستهدفة w/c (لوضعي الماء/الأسمنت)','Target w/c ratio (water/cement modes)'],'-',{min:0.1,max:2})],
 calc(d,R){
  const w=N(d.f.w),c=N(d.f.c),scm=ok(N(d.f.scm))?N(d.f.scm):0,r=N(d.f.r);
  const mode=d.f.mode||'r';
  if(mode==='r'){
   if(!ok(w)||!ok(c)||c<=0)return R.err('أدخل الماء والأسمنت','Enter water and cement');
   const wc=w/c,wcm=w/(c+scm);
   R.step('w/c = water / cement = '+fmt(w,1)+' / '+fmt(c,1)+' = '+fmt(wc,3));
   if(scm>0)R.step('w/cm = water / (cement + SCM) = '+fmt(w,1)+' / ('+fmt(c,1)+' + '+fmt(scm,1)+') = '+fmt(wcm,3)+' (ACI 211.1)');
   R.kpi('w/c','w/c',wc,'-',3,1);if(scm>0)R.kpi('w/cm','w/cm',wcm,'-',3,1)}
  else if(mode==='w'){
   if(!ok(r)||!ok(c)||c<=0)return R.err('أدخل النسبة المستهدفة والأسمنت','Enter the target ratio and cement');
   const ww=r*(c+ (ok(N(d.f.scm))?N(d.f.scm):0));
   R.step('water = w/c x (cement + SCM) = '+fmt(r,3)+' x '+fmt(c+ (ok(N(d.f.scm))?N(d.f.scm):0),1)+' = '+fmt(ww,1)+' kg');
   R.kpi('ماء الخلط المطلوب','Required mixing water',ww,'kg',1,1)}
  else{
   if(!ok(r)||!ok(w))return R.err('أدخل النسبة المستهدفة والماء','Enter the target ratio and water');
   const cc=w/r;
   R.step('cementitious = water / w/c = '+fmt(w,1)+' / '+fmt(r,3)+' = '+fmt(cc,1)+' kg');
   R.kpi('المواد الأسمنتية المطلوبة','Required cementitious',cc,'kg',1,1)}
  R.note('الماء الحر على سطح الركام يدخل في ماء الخلط الفعلي؛ احسبه بأداة تصحيح مياه الخرسانة (ACI 211.1 ‏4.7.8)','Free water on the aggregate surface is part of the actual mixing water; compute it with the concrete water correction tool (ACI 211.1 4.7.8)');
  R.eq('w/c = water / cement;  w/cm = water / (cement + SCM) (ACI 211.1-22)');
  R.src(SRC.aci)},
 ex:{f:{mode:'r',w:'180',c:'360',scm:'0'},t:{}}});

/* ================= Concrete water correction (ACI 211.1-22 4.7.8) ================= */
MH.def({id:'wcorr',grp:'w_calc',std:'ACI PRC-211.1-22',ed:'ACI PRC-211.1-22 (user copy), 4.7.8',
 verify:['المعادلات 4.7.8.3 و4.7.8.5 و4.7.8.7 و4.7.8.8 وقاعدة ماء الباتش مطابقة لنسخة المستخدم من ACI PRC-211.1-22','Equations 4.7.8.3, 4.7.8.5, 4.7.8.7, 4.7.8.8 and the batch-water rule checked against the user copy of ACI PRC-211.1-22'],
 name:['حاسبة تصحيح مياه الخرسانة','Concrete water correction calculator'],
 desc:['تصحيح ماء الباتش وأوزان الركام حسب رطوبته الفعلية (الرطوبة الكلية والامتصاص) بطريقة ACI 211.1 النظرية أو التقليدية.','Batch water and aggregate weight correction for actual aggregate moisture (total moisture and absorption), ACI 211.1 theoretical or conventional method.'],
 about:['الرطوبة الحرة = الرطوبة الكلية − الامتصاص (4.7.8.5). الماء الحر لكل ركام: نظرياً = وزن SSD / (1 + A/100) × الرطوبة الحرة/100 (4.7.8.7)، أو تقليدياً = وزن SSD × الرطوبة الحرة/100 (4.7.8.8، يبالغ قليلاً مع الركام الصلب). ماء الباتش = ماء التصميم − مجموع الماء الحر، ويُزاد وزن الركام المُوزون بمقدار رطوبته.','Free moisture = total moisture - absorption (4.7.8.5). Free water per aggregate: theoretical = SSD weight / (1 + A/100) x free%/100 (4.7.8.7), or conventional = SSD weight x free%/100 (4.7.8.8, which slightly overestimates for hard aggregates). Batch water = design water - total free water, and each aggregate batch weight is increased by its moisture.'],
 steps:[['أدخل ماء التصميم (أساس SSD) من الخلطة','Enter the design (SSD-basis) water from the mix'],['أدخل لكل ركام وزن SSD والرطوبة الكلية (C566) والامتصاص (C127/C128)','Enter each aggregate SSD weight, total moisture (C566) and absorption (C127/C128)'],['راجع الماء الحر وماء الباتش وأوزان الركام المعدلة','Review the free water, batch water and adjusted aggregate weights']],
 fields:[f('dw',['ماء التصميم (أساس SSD)','Design water (SSD basis)'],'kg',{req:1,min:0}),
  sel('meth',['طريقة حساب الماء الحر','Free water method'],[['conv','التقليدية 4.7.8.8 (على أساس SSD مباشرة)','Conventional 4.7.8.8 (directly on SSD weight)'],['theo','النظرية 4.7.8.7 (بعد التحويل إلى جاف)','Theoretical 4.7.8.7 (after converting to oven-dry)']])],
 tables:[{id:'ag',title:['الركام','Aggregates'],cols:[tcol('id',['الركام','Aggregate']),ncol('m',['وزن SSD للباتش','SSD batch weight'],'kg',{min:0}),ncol('tm',['الرطوبة الكلية %total','Total moisture %total'],'%',{min:0,max:100}),ncol('ab',['الامتصاص A%','Absorption A%'],'%',{min:0,max:100})],rows:3}],
 calc(d,R){
  const dw=N(d.f.dw);if(!ok(dw))return R.err('أدخل ماء التصميم','Enter the design water');
  const rows=rowsOK(d,'ag',['m','tm','ab']);if(!rows.length)return R.err('أدخل ركاماً واحداً على الأقل','Enter at least one aggregate');
  const theo=d.f.meth==='theo';let free=0;const out=[];
  rows.forEach(r=>{const m=N(r.raw.m),tm=N(r.raw.tm),ab=N(r.raw.ab);
   if(![m,tm,ab].every(ok)||m<=0){R.err('الصف {row}: أدخل وزن SSD والرطوبة والامتصاص','Row {row}: enter SSD weight, moisture and absorption',{row:r.i+1});return}
   const fr=tm-ab;
   const fw=theo?m/(1+ab/100)*fr/100:m*fr/100;
   const bw=theo?m/(1+ab/100)*(1+tm/100):m*(1+fr/100);
   free+=fw;
   out.push({id:r.raw.id||r.i+1,m,tm,ab,fr,fw,bw});
   R.step((r.raw.id||r.i+1)+': %free = '+fmt(tm,2)+' - '+fmt(ab,2)+' = '+fmt(fr,2)+' % (4.7.8.5); free water = '+(theo?fmt(m,1)+' / (1 + '+fmt(ab,2)+'/100) x '+fmt(fr,2)+'/100':fmt(m,1)+' x '+fmt(fr,2)+'/100')+' = '+fmt(fw,2)+' kg ('+(theo?'4.7.8.7':'4.7.8.8')+')')});
  if(R.errors.length)return;
  const bw=dw-free;
  R.step('Batch water = design water - total free water = '+fmt(dw,1)+' - '+fmt(free,2)+' = '+fmt(bw,2)+' kg (4.7.8)');
  if(bw<0)R.warn('ماء الباتش سالب: الماء الحر على الركام أكبر من ماء التصميم؛ راجع القياسات','Batch water is negative: aggregate free water exceeds the design water; review the measurements');
  if(!theo)R.note('الطريقة التقليدية تبالغ قليلاً في الماء الحر مع الركام الصلب (ACI 211.1 ‏4.7.8.8)؛ الفرق عادة داخل تفاوتات وزن C94','The conventional method slightly overestimates free water for hard aggregates (ACI 211.1 4.7.8.8); the difference is usually within C94 weighing tolerances');
  R.tab('تصحيح الركام','Aggregate correction',[['الركام','Aggregate'],['وزن SSD','SSD weight','kg'],['%free','%free','%'],['الماء الحر','Free water','kg'],['وزن الباتش المعدل','Adjusted batch weight','kg']],out.map(o=>[o.id,o.m,r2(o.fr,2),r2(o.fw,2),r2(o.bw,1)]),[0,1,2,2,1]);
  R.kpi('ماء الباتش بعد التصحيح','Corrected batch water',bw,'kg',1,1);
  R.kpi('مجموع الماء الحر','Total free water',free,'kg',2);
  R.eq('%free = %total - A% (4.7.8.5)','conventional: free water = mSSD x %free/100 (4.7.8.8); theoretical: mSSD/(1 + A/100) x %free/100 (4.7.8.7)','batch water = design water - total free water (4.7.8)');
  R.src(SRC.aci)},
 ex:{f:{dw:'180',meth:'conv'},t:{ag:[{id:'Sand',m:'700',tm:'6',ab:'1.5'},{id:'Gravel',m:'1100',tm:'1',ab:'0.5'}]}}});
})(typeof window!=='undefined'?window:globalThis);
