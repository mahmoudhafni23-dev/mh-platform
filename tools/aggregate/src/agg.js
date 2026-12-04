/* MODULE 3 - Aggregates testing (ASTM / AASHTO, SI).
   Rules: no invented formulas/limits. Every equation below cites its source; acceptance limits are typed by the user. */
(function(root){
const MH=root.MH||require('./eng.js');
const {f,sel,txt,tcol,ncol,scol,N,ok,blank,mean,rowsOf}=MH;
MH.group('m_grad',['التدرج والغسل','Gradation & washing'],3);
MH.group('m_sg',['الكثافة النوعية والوزن الحجمي','Specific gravity & density'],3);
MH.group('m_dur',['المتانة والشوائب','Durability & deleterious materials'],3);
const SRC={
 t27:'AASHTO T 27 / T 11 (= ASTM C136 / C117) FOP, ITD: % retained and % passing on the initial-dry-mass basis, check sum tolerance 0.3 %, reporting to 1 % (0.1 % on the 75 µm sieve). https://apps.itd.idaho.gov/apps/manuals/LabOperations/Tests/FOP%20for%20AASHTO%20T%2027-T%2011.pdf',
 fm:'Fineness modulus: sum of cumulative % retained on the standard series (150 µm to 37.5 mm+) divided by 100, ASTM C136 §10 / C125 definition; common text e.g. https://civilengineeringforum.me',
 c127:'ASTM C127 / AASHTO T 85 formulas (FHWA mixture manual https://www.fhwa.dot.gov/publications/research/infrastructure/pavements/asphalt/mixture.pdf) - same formulas as the approved Module 2 tool',
 c128:'ASTM C128 / AASHTO T 84 formulas (ITD FOP for AASHTO T 84 https://apps.itd.idaho.gov/apps/manuals/LabOperations/Tests/FOP%20for%20AASHTO%20T%2084-CK.pdf ; FDOT FM 1-T084) - same formulas as the approved Module 2 tool',
 c29:'ASTM C29/C29M: bulk density M = (G - T)/V; voids % = 100 x [(S x W) - M]/(S x W), W = 998 kg/m3 (water density per C29). https://www.civilengineeringforum.me/astm-c29-rodded-unit-weight-of-coarse-aggregates/ (worked example reproduced below)',
 c131:'ASTM C131-06 text (gradings table, charge, 500 revolutions, loss as % of original mass): https://dl.azmanco.com/standards/ASTM-C/ASTM-C-Series-Full/C/C131.pdf ; AASHTO T 96 worked example (SCDOT): https://www.tctc.edu/media/3216/cal2-section-3-la-rev2.pdf',
 c88:'ASTM C88 / AASHTO T 104 practice: per-fraction loss = (initial - after)/initial x 100; weighted average on the as-received grading; fractions below 5 % of the sample are not tested and take the loss of the next size per the cited rule (Kentucky KM 64-610-1408, which follows C88): https://transportation.ky.gov/Materials/Documents/K610_08_08.pdf',
 c142:'ASTM C142-97 (R2004) text: P = (M - R)/M x 100; weighted average by the original grading for coarse aggregate; fractions below 5 % not tested, take the next size value: https://dl.azmanco.com/standards/ASTM-C/ASTM-C-Series-Full/C/C142.pdf',
 d2419:'ASTM D2419 / AASHTO T 176: SE = sand reading / clay reading x 100 to 0.1, reported rounded UP to the next whole number (SCDOT procedure): https://www.tctc.edu/media/3220/cal2-section-7-se-rev2.pdf',
 c40:'ASTM C40/C40M: qualitative colour comparison against the standard solution; lighter than standard = no appreciable injurious organic material; darker = possibly injurious, further testing (e.g. C87 strength effect) is needed. IDOT Manual of Aggregate Quality Test Procedures: https://public.powerdms.com/IDOT/documents/2274963/'
};
MH.SRC=SRC;
/* PRESET acceptance limits (user-selectable; values stay editable after filling).
   Every number verified against two independent free sources:
   A: ASTM C33/C33M-08 full text (https://dl.azmanco.com/standards/ASTM-C/ASTM-C-Series-Full/C/C33.pdf)
   B: ASTM C33-03 full text (identical limits; weebly mirror) and PCA "Design and Control of Concrete
      Mixtures" EB001 15th ed, Chapter 6 (Tables 6-3 / 6-4 grading and FM 2.3-3.1; secement.org mirror).
   C33 Table 1 (fine deleterious), Sec. 6.1 (fine grading), Sec. 6.2 (FM 2.3-3.1), Sec. 8.1 (fine soundness
   10% Na2SO4 / 15% MgSO4), Table 2 (coarse grading), Table 3 + footnote B (coarse: LA abrasion 50%,
   soundness 12% Na2SO4 / 18% MgSO4, clay lumps by class designation). */
const PSRC='ASTM C33/C33M-08 and C33-03 (identical limits in both editions); grading also in PCA EB001 15th ed Tables 6-3/6-4';
MH.PRESETS={
 sieve:{
  c33fa:{name:['C33 ركام ناعم','C33 fine aggregate'],fm:[2.3,3.1],rows:[[9.5,100,100],[4.75,95,100],[2.36,80,100],[1.18,50,85],[0.6,25,60],[0.3,5,30],[0.15,0,10]]},
  'c33-57':{name:['C33 خشن رقم 57 (25–4.75 مم)','C33 coarse No. 57 (25-4.75 mm)'],rows:[[25,100,100],[19,95,100],[12.5,25,60],[4.75,0,10],[2.36,0,5]]},
  'c33-67':{name:['C33 خشن رقم 67 (19–4.75 مم)','C33 coarse No. 67 (19-4.75 mm)'],rows:[[19,100,100],[12.5,90,100],[9.5,20,55],[4.75,0,10],[2.36,0,5]]},
  'c33-7':{name:['C33 خشن رقم 7 (12.5–4.75 مم)','C33 coarse No. 7 (12.5-4.75 mm)'],rows:[[12.5,100,100],[9.5,90,100],[4.75,40,70],[2.36,0,15],[1.18,0,5]]},
  'c33-8':{name:['C33 خشن رقم 8 (9.5–2.36 مم)','C33 coarse No. 8 (9.5-2.36 mm)'],rows:[[9.5,100,100],[4.75,85,100],[2.36,10,30],[1.18,0,10],[0.3,0,5]]},
  'c33-467':{name:['C33 خشن رقم 467 (37.5–4.75 مم)','C33 coarse No. 467 (37.5-4.75 mm)'],rows:[[37.5,100,100],[19,95,100],[9.5,35,70],[4.75,10,30],[2.36,0,5]]}
 },
 c117:{
  'fa-abr':{name:['C33 ناعم — خرسانة معرضة للاحتكاك: 3%','C33 fine, concrete subject to abrasion: 3 %'],lim:3},
  'fa-gen':{name:['C33 ناعم — باقي الخرسانة: 5%','C33 fine, all other concrete: 5 %'],lim:5},
  'fa-ms7':{name:['C33 رمل مصنع (غبار كسر): 7%','C33 manufactured sand, dust of fracture: 7 %'],lim:7},
  'ca':{name:['C33 خشن: 1%','C33 coarse: 1 %'],lim:1},
  'ca-dust':{name:['C33 خشن — غبار كسر سليم: 1.5%','C33 coarse, dust of fracture free of clay/shale: 1.5 %'],lim:1.5}
 },
 la:{'c33':{name:['C33 — كل الفئات: 50%','C33, all class designations: 50 %'],lim:50}},
 sound:{
  'fa-na':{name:['C33 ناعم — كبريتات الصوديوم: 10%','C33 fine, sodium sulfate: 10 %'],lim:10},
  'fa-mg':{name:['C33 ناعم — كبريتات المغنيسيوم: 15%','C33 fine, magnesium sulfate: 15 %'],lim:15},
  'ca-na':{name:['C33 خشن — كبريتات الصوديوم: 12%','C33 coarse, sodium sulfate: 12 %'],lim:12},
  'ca-mg':{name:['C33 خشن — كبريتات المغنيسيوم: 18%','C33 coarse, magnesium sulfate: 18 %'],lim:18}
 },
 se:{
  'hi70':{name:['حد أدنى 70 — HIDOT 703.01 ركام ناعم لخرسانة الأسمنت (AASHTO T 176)؛ FHWA: الولايات التي تشترط الاختبار تستخدم 70–80','Min 70, HIDOT 703.01 PCC fine aggregate (AASHTO T 176) - non-ASTM (DOT); FHWA: states that specify SE use 70-80'],lim:70,src:'Hawaii DOT Standard Specs 703.01 Table 703.01-1 (min 70, waived if passing No. 200 <= 5 %); FHWA-RD-97-148: states specify min SE 70-80 for PCC'},
  'mh75':{name:['حد أدنى 75 — مواصفة محمود الخاصة (مدخل من المستخدم، بلا مصدر خارجي)','Min 75, per Mahmoud’s specification (user-supplied, no external source claimed)'],lim:75,src:'Mahmoud’s own specification, entered at his request; no external source claimed'},
  'fhwa80':{name:['حد أدنى 80 — الطرف الأعلى لمدى FHWA لمواصفات الولايات (70–80)','Min 80, upper end of the FHWA state-spec range (70-80) - non-ASTM (FHWA)'],lim:80,src:'FHWA-RD-97-148: states specify min SE 70-80 for PCC; Hawaii DOT 703.01 uses the lower bound 70'},
  'tn65':{name:['حد أدنى 65 — TDOT 903.11 ركام الخلطات الإسفلتية (T 176)','Min 65, TDOT 903 asphalt-mix aggregate (T 176) - non-ASTM (DOT)'],lim:65,src:'TDOT Standard Specs 903 (min 65, AASHTO T 176); FHWA-RD-97-148 state range 70-80 for PCC is stricter'}
 },
 c127:{
  'hi6':{name:['امتصاص ≤ 6% — HIDOT 703.02 ركام خشن لخرسانة الأسمنت (AASHTO T 85)','Absorption max 6 %, HIDOT 703.02 PCC coarse aggregate (AASHTO T 85) - non-ASTM (DOT)'],lim:6,src:'Hawaii DOT Standard Specs 703 coarse-aggregate table (absorption max 6 %, T 85); TDOT 903 crushed gravel max 5 % (T 85) is a stricter DOT value'},
  'tn5':{name:['امتصاص ≤ 5% — TDOT 903 حصى مجروش للخرسانة (AASHTO T 85)','Absorption max 5 %, TDOT 903 crushed gravel for concrete (AASHTO T 85) - non-ASTM (DOT)'],lim:5,src:'TDOT Standard Specs 903 (crushed gravel absorption max 5 %, T 85); Hawaii DOT 703 max 6 % (T 85)'}
 },
 c128:{
  'hi5hma':{name:['امتصاص ≤ 5% — HIDOT 703 ركام ناعم للخلطات الإسفلتية (AASHTO T 84) — وُجد مصدر حر وحيد، لا حد في C33','Absorption max 5 %, HIDOT 703 HMA fine aggregate (AASHTO T 84) - non-ASTM (DOT), single free source found; C33 has no limit'],lim:5,src:'Hawaii DOT Standard Specs 703 (HMA fine aggregate absorption max 5 %, T 84); only free official source found - ASTM C33 sets no absorption limit'}
 },
 c29:{
  'c330f':{name:['C330 جدول 2 — ركام خفيف ناعم: أقصى كثافة ظاهرية سائبة جافة 1120 كجم/م³ (70 رطل/قدم³)','C330 Table 2, lightweight fine: max dry loose bulk density 1120 kg/m3 (70 lb/ft3)'],lim:1120,src:'ASTM C330-05 Table 2; C330-04 edition (identical limits)'},
  'c330c':{name:['C330 جدول 2 — ركام خفيف خشن: 880 كجم/م³ (55 رطل/قدم³)','C330 Table 2, lightweight coarse: 880 kg/m3 (55 lb/ft3)'],lim:880,src:'ASTM C330-05 Table 2; C330-04 edition (identical limits)'},
  'c330comb':{name:['C330 جدول 2 — ركام خفيف مدمج (ناعم+خشن): 1040 كجم/م³ (65 رطل/قدم³)','C330 Table 2, lightweight combined: 1040 kg/m3 (65 lb/ft3)'],lim:1040,src:'ASTM C330-05 Table 2; C330-04 edition (identical limits)'}
 },
 c40:{
  'c33':{name:['C33 §7.2 + C330 §4.1.1: لون أغمق من القياسي = مرفوض، إلا إذا كانت المقاومة النسبية عند 7 أيام ≥ 95% (C87) — قاعدة قبول لا رقم','C33 7.2 + C330 4.1.1: darker than the standard = reject unless 7-day relative strength >= 95 % (C87) - acceptance rule, not a number'],rule:1,src:'ASTM C33/C33M-08 7.2 (= C33-03 7.2); PCA EB001 15th ed ch.18; ASTM C330-05 4.1.1'}
 },
 clay:{
  'fa':{name:['C33 ناعم: 3%','C33 fine: 3 %'],lim:3},
  'ca-2':{name:['C33 خشن فئة 5S: 2%','C33 coarse class 5S: 2 %'],lim:2},
  'ca-3':{name:['C33 خشن فئات 4S/5M: 3%','C33 coarse classes 4S/5M: 3 %'],lim:3},
  'ca-5':{name:['C33 خشن فئات 2S/3S/2M/3M/4M/1N: 5%','C33 coarse classes 2S/3S/2M/3M/4M/1N: 5 %'],lim:5},
  'ca-10':{name:['C33 خشن فئات 1S/1M/2N: 10%','C33 coarse classes 1S/1M/2N: 10 %'],lim:10}
 }
};
/* fills the editable inputs when a preset is chosen (values can be edited afterwards) */
MH.PRESET_FILL={
 sieve:(k,d)=>{const p=MH.PRESETS.sieve[k];if(!p)return;(d.t.s||[]).forEach(r=>{const sz=parseFloat(r&&r.size);if(!isFinite(sz))return;const pr=p.rows.find(x=>Math.abs(x[0]-sz)<1e-9);if(pr){r.lo=String(pr[1]);r.hi=String(pr[2])}})},
 c117:(k,d)=>{const p=MH.PRESETS.c117[k];if(p)d.f.lim=String(p.lim)},
 la:(k,d)=>{const p=MH.PRESETS.la[k];if(p)d.f.lim=String(p.lim)},
 sound:(k,d)=>{const p=MH.PRESETS.sound[k];if(p)d.f.lim=String(p.lim)},
 clay:(k,d)=>{const p=MH.PRESETS.clay[k];if(p)d.f.lim=String(p.lim)},
 se:(k,d)=>{const p=MH.PRESETS.se[k];if(p)d.f.lim=String(p.lim)},
 c127:(k,d)=>{const p=MH.PRESETS.c127[k];if(p)d.f.abmax=String(p.lim)},
 c128:(k,d)=>{const p=MH.PRESETS.c128[k];if(p)d.f.abmax=String(p.lim)},
 c29:(k,d)=>{const p=MH.PRESETS.c29[k];if(p)d.f.limhi=String(p.lim)}
};
const presetNote=(tool,d,R)=>{const k=d.f.preset;const p=k&&MH.PRESETS[tool]&&MH.PRESETS[tool][k];if(!p)return null;
 R.step('Preset limits: '+MH.MHI.tr('en',p.name)+' / '+MH.MHI.tr('ar',p.name)+' ('+(p.src||PSRC)+')');return p};
const fmt=(x,n)=>ok(x)?(+x).toFixed(n==null?2:n):'—';
const rowsOK=(d,id,cols)=>rowsOf(d,id,cols).filter(r=>!r.empty);

/* ================= TOOL: sieve (C136 / T27) ================= */
const FMSIEVES=[0.15,0.3,0.6,1.18,2.36,4.75,9.5,19,37.5,75,150];
MH.def({id:'sieve',grp:'m_grad',std:'ASTM C136/C136M · AASHTO T 27',ed:'C136/C136M-19 (verify against your copy)',
 verify:['الحساب وطريقة التقريب وتفاوت مجموع الكتل 0.3% مطابقة لـ ITD FOP T27 بمثالها المحلول (أُعيد حسابه في حالات الاختبار). FM = مجموع التراكمي المحجوز / 100 وفق C136','Calculation, rounding and the 0.3 % check-sum tolerance match the ITD FOP for AASHTO T 27, whose worked example is reproduced in the reference tests. FM = sum of cumulative % retained / 100 per C136'],
 name:['التحليل المنخلي للركام','Sieve analysis of aggregate'],
 desc:['نسب المحجوز والمار، معامل النعومة FM، منحنى التدرج، ومقارنة اختيارية بحدود المشروع.','Percent retained and passing, fineness modulus FM, gradation curve, and optional project-limit comparison.'],
 about:['أدخل الكتل المحجوزة على كل منخل (أكبر منخل أولاً). إن غُسلت العينة قبل الغربلة (T11) أضف كمية المادة المغسولة إلى صف الصينية حتى يشمل الحساب مار الـ 75 ميكرون.','Enter the mass retained on each sieve (largest first). If the sample was washed first (T 11), add the washed-out amount to the pan row so the minus-75 µm material is included.'],
 steps:[['جفف العينة وزِنها، رتب المناخل، غربل حتى ثبات الكتلة','Dry and weigh the sample, stack the sieves, sieve to constant mass'],['زِن المحجوز على كل منخل وفي الصينية','Weigh the mass retained on each sieve and in the pan'],['تحقق أن مجموع الكتل يطابق الكتلة الأصلية خلال 0.3%','Check the mass sum agrees with the original mass within 0.3 %']],
 fields:[sel('preset',['حدود مسبقة من المواصفة (تملأ خانات الحدود وتبقى قابلة للتعديل)','Preset specification limits (fills the limit cells; stays editable)'],[['','بدون (إدخال يدوي)','None (manual entry)'],['c33fa','C33 ركام ناعم','C33 fine aggregate'],['c33-57','C33 خشن رقم 57','C33 coarse No. 57'],['c33-67','C33 خشن رقم 67','C33 coarse No. 67'],['c33-7','C33 خشن رقم 7','C33 coarse No. 7'],['c33-8','C33 خشن رقم 8','C33 coarse No. 8'],['c33-467','C33 خشن رقم 467','C33 coarse No. 467']]),
  f('m0',['الكتلة الجافة الأصلية قبل الغربلة (اختياري، لفحص 0.3%)','Original dry mass before sieving (optional, for the 0.3 % check)'],'g',{min:0}),
  f('limlo',['حد أدنى عام للمار % (اختياري، لعرض المقارنة)','Global min passing % (optional, for comparison)'],'%',{min:0,max:100}),f('limhi',['حد أقصى عام للمار % (اختياري)','Global max passing % (optional)'],'%',{min:0,max:100})],
 tables:[{id:'s',title:['المناخل والمحجوز (من الأكبر للأصغر)','Sieves and retained mass (largest first)'],cols:[ncol('size',['فتحة المنخل','Sieve opening'],'mm',{min:0.001}),ncol('m',['الكتلة المحجوزة','Mass retained'],'g',{min:0}),ncol('lo',['حد أدنى مار %','Min passing %'],'%',{min:0,max:100}),ncol('hi',['حد أقصى مار %','Max passing %'],'%',{min:0,max:100})],rows:8}],
 calc(d,R){
  const rows=rowsOK(d,'s',['size','m']).map(r=>({size:N(r.raw.size),m:N(r.raw.m),lo:N(r.raw.lo),hi:N(r.raw.hi),i:r.i}));
  if(!rows.length)return R.err('أدخل صفاً واحداً على الأقل','Enter at least one sieve row');
  for(const r of rows){if(!ok(r.size)||r.size<=0)return R.err('صف {row}: فتحة منخل غير صالحة','Row {row}: invalid sieve opening',{row:r.i+1});if(!ok(r.m)||r.m<0)return R.err('صف {row}: كتلة محجوزة غير صالحة','Row {row}: invalid retained mass',{row:r.i+1})}
  rows.sort((a,b)=>b.size-a.size);
  const m0=N(d.f.m0),tot=rows.reduce((s,r)=>s+r.m,0);
  if(tot<=0)return R.err('مجموع الكتل صفر','Total retained mass is zero');
  const basis=ok(m0)&&m0>0?m0:tot;
  R.step('Total retained on sieves = '+fmt(tot,1)+' g'+(ok(m0)?'; basis for percentages = original dry mass m0 = '+fmt(m0,1)+' g (ITD FOP T27 method)':'; no m0 entered: basis = sum of retained masses'));
  if(ok(m0)&&m0>0){const chk=Math.abs(tot-m0)/m0*100;R.step('Check sum = |Σ - m0|/m0 x 100 = |'+fmt(tot,1)+' - '+fmt(m0,1)+'|/'+fmt(m0,1)+' x 100 = '+fmt(chk,2)+' % (limit 0.3 %)');
   if(chk>0.3)R.warn('فرق مجموع الكتل {v}% أكبر من 0.3%: لا تُستخدم النتائج للقبول وفق T27','Check sum {v}% exceeds 0.3 %: results must not be used for acceptance per T 27',{v:fmt(chk,2)})}
  let cum=0;const out=[],pts=[],bandLo=[],bandHi=[];let fmSum=0;const fmUsed=[];
  rows.forEach(r=>{const pr=r.m/basis*100;cum+=pr;const pass=100-cum;
   if(FMSIEVES.some(x=>Math.abs(x-r.size)<1e-9)){fmSum+=cum;fmUsed.push(r.size)}
   const st=(ok(r.lo)||ok(r.hi))?((ok(r.lo)&&pass<r.lo-1e-9)||(ok(r.hi)&&pass>r.hi+1e-9)?'FAIL':'PASS'):'';
   out.push([r.size,r.m,pr,cum,pass,st]);pts.push([r.size,pass]);if(ok(r.lo))bandLo.push([r.size,r.lo]);if(ok(r.hi))bandHi.push([r.size,r.hi])});
  R.tab('نتائج التحليل المنخلي','Sieve results',[['المنخل','Sieve','mm'],['المحجوز','Retained','g'],['محجوز','Retained','%'],['تراكمي محجوز','Cum. retained','%'],['مار','Passing','%'],['مقارنة','Check']],out,[2,1,1,1,1]);
  rows.forEach((r,k)=>{const d2=r.size<=0.075?1:0;R.step('Sieve '+fmt(r.size,3)+' mm: retained '+fmt(out[k][2],1)+' %, cumulative '+fmt(out[k][3],1)+' %, passing = 100 - '+fmt(out[k][3],1)+' = '+fmt(out[k][4],1)+' %')});
  const fm=fmSum/100;
  if(fmUsed.length)R.step('FM = Σ cumulative % retained on ('+fmUsed.join(', ')+' mm) / 100 = '+fmt(fmSum,1)+' / 100 = '+fmt(fm,2));
  R.kpi('مجموع الكتل','Total mass',tot,'g',1).kpi('معامل النعومة FM','Fineness modulus FM',fmUsed.length?fm:NaN,'',2,1);
  const p475=rows.length?out[rows.findIndex(r=>Math.abs(r.size-4.75)<1e-9)]:null,p75=rows.length?out[rows.findIndex(r=>Math.abs(r.size-0.075)<1e-9)]:null;
  if(p475)R.kpi('المار من 4.75 مم','Passing 4.75 mm',p475[4],'%',1);if(p75)R.kpi('المار من 75 ميكرون','Passing 75 µm',p75[4],'%',1);
  const glo=N(d.f.limlo),ghi=N(d.f.limhi);
  if(ok(glo)||ok(ghi))rows.forEach((r,k)=>R.check('مار منخل '+fmt(r.size,3)+' مم','Passing '+fmt(r.size,3)+' mm',out[k][4],ok(glo)?glo:'',ok(ghi)?ghi:'','%',1));
  const ps=presetNote('sieve',d,R);
  if(ps){const missing=[];
   ps.rows.forEach(([sz,lo,hi])=>{const k=rows.findIndex(r=>Math.abs(r.size-sz)<1e-9);
    if(k<0){missing.push(fmt(sz,3));return}
    R.check('مار منخل '+fmt(sz,3)+' مم (C33)','Passing '+fmt(sz,3)+' mm (C33)',out[k][4],lo,hi,'%',1)});
   if(missing.length)R.warn('مناخل مطلوبة في '+MH.MHI.tr('ar',ps.name)+' غير موجودة في الجدول: '+missing.join(', '),'Sieves required by '+MH.MHI.tr('en',ps.name)+' missing from the table: '+missing.join(', '));
   if(ps.fm&&fmUsed.length)R.check('معامل النعومة FM (C33 6.2)','Fineness modulus FM (C33 6.2)',fm,ps.fm[0],ps.fm[1],'',2)}
  R.eq('% retained = m / basis x 100;  cumulative % retained = Σ;  % passing = 100 - cumulative','FM = Σ cumulative % retained on the standard series / 100','Check sum = |Σ retained - m0| / m0 x 100 ≤ 0.3 %');
  R.assumeT('العرض بدقة حسابية 0.1%؛ تقرير C136 §10.2 الرسمي يطلب أعداداً صحيحة للنسب (0.1% فقط لمار 75µm إذا كان أقل من 10%) وFM لأقرب 0.01.','Display precision is 0.1 %; the formal C136 10.2 report asks whole-number percentages (0.1 % only for passing 75 µm below 10 %) and FM to 0.01.');
  const ser=[{pts:pts.filter(p=>p[0]>0),color:'#F5F2E9',dots:1}];
  if(bandLo.length>1)ser.push({pts:bandLo,color:'#35d07f',dash:'5 4',label:'min'});
  if(bandHi.length>1)ser.push({pts:bandHi,color:'#ff5d5d',dash:'5 4',label:'max'});
  R.chart={type:'grad',series:ser,tick:[0.075,0.15,0.3,0.6,1.18,2.36,4.75,9.5,12.5,19,25,37.5,50]};
  R.src(SRC.t27);R.src(SRC.fm);
  R.assumeT('أساس النسب: الكتلة الأصلية m0 إن أُدخلت، وإلا مجموع المحجوز. التقريب للعرض 1% (0.1% لمنخل 75 ميكرون)؛ الحسابات الداخلية بدقة كاملة.','Percentage basis: original mass m0 when entered, otherwise the retained sum. Display rounds to 1 % (0.1 % on the 75 µm sieve); internals keep full precision.');
  R.note('نتيجة حساب فقط. لا توجد حدود تدرج مضمنة؛ أدخل حدود المشروع لكل منخل لعرض المقارنة.','Calculation only. No built-in gradation limits; enter project limits per sieve to show the comparison.');
  R.sum={tot,fm:fmUsed.length?fm:null};
 },
 ex:{f:{m0:'5168.7'},t:{s:[{size:'19',m:'0'},{size:'12.5',m:'724.7'},{size:'9.5',m:'619.2'},{size:'4.75',m:'1189.8'},{size:'2.36',m:'877.6'},{size:'1.18',m:'574.8'},{size:'0.6',m:'329.8'},{size:'0.3',m:'228.5'},{size:'0.15',m:'205.7'},{size:'0.075',m:'135.4'},{size:'0.001',m:'277.8'}]}}});

/* ================= TOOL: c117 (wash) ================= */
MH.def({id:'c117',grp:'m_grad',std:'ASTM C117 · AASHTO T 11',ed:'C117-17 (verify against your copy)',
 verify:['الصيغة ومثالها المحلول من ITD FOP T27/T11 (5168.7 → 4911.3، مار 4.98%)','Formula and its worked example from the ITD FOP T 27/T 11 (5168.7 -> 4911.3, 4.98 % passing)'],
 name:['المادة المارة من 75 ميكرون بالغسل','Material finer than 75 µm by washing'],
 desc:['نسبة المار من منخل 75 ميكرون بالغسل بالماء.','Percent finer than the 75 µm sieve by washing.'],
 about:['تُغسل العينة الجافة على منخل 75 ميكرون حتى صفاء ماء الغسل، ثم تُجفف وتُوزن.','The dry sample is washed over the 75 µm sieve until the wash water is clear, then dried and weighed.'],
 steps:[['جفف العينة وزِنها (W1)','Dry the sample and weigh it (W1)'],['اغسل على منخل 75 ميكرون حتى صفاء الماء','Wash over the 75 µm sieve until the water runs clear'],['جفف المتبقي وزِن (W2)','Dry the residue and weigh (W2)']],
 fields:[f('w1',['الكتلة الجافة قبل الغسل W1','Dry mass before washing W1'],'g',{req:1,min:0}),f('w2',['الكتلة الجافة بعد الغسل W2','Dry mass after washing W2'],'g',{req:1,min:0}),
  sel('preset',['حد مسبق من المواصفة (يملأ الحد الأقصى ويبقى قابلاً للتعديل)','Preset specification limit (fills the max; stays editable)'],[['','بدون','None'],['fa-abr','C33 ناعم — خرسانة معرضة للاحتكاك: 3%','C33 fine — abrasion: 3 %'],['fa-gen','C33 ناعم — باقي الخرسانة: 5%','C33 fine — other: 5 %'],['fa-ms7','C33 رمل مصنع: 7%','C33 manufactured sand: 7 %'],['ca','C33 خشن: 1%','C33 coarse: 1 %'],['ca-dust','C33 خشن — غبار كسر: 1.5%','C33 coarse — dust of fracture: 1.5 %']]),
  f('lim',['الحد الأقصى للمار % (اختياري، من مواصفة المشروع)','Max passing % (optional, from the project specification)'],'%',{min:0,max:100})],
 tables:[],
 calc(d,R){
  const w1=N(d.f.w1),w2=N(d.f.w2);
  if(!ok(w1)||w1<=0)return R.err('أدخل W1','Enter W1');
  if(!ok(w2)||w2<0)return R.err('أدخل W2','Enter W2');
  if(w2>w1)return R.err('W2 أكبر من W1: راجع القراءات','W2 is larger than W1: check the readings');
  const loss=w1-w2,p=loss/w1*100;
  R.step('Washed-out mass = W1 - W2 = '+fmt(w1,1)+' - '+fmt(w2,1)+' = '+fmt(loss,1)+' g');
  R.step('Percent finer = (W1 - W2)/W1 x 100 = '+fmt(loss,1)+'/'+fmt(w1,1)+' x 100 = '+fmt(p,2)+' %');
  R.kpi('المار من 75 ميكرون','Finer than 75 µm',p,'%',2,1).kpi('الكمية المغسولة','Washed-out mass',loss,'g',1);
  const ps=presetNote('c117',d,R);
  R.check('المار من 75 ميكرون مقابل الحد الأقصى','Finer than 75 µm vs max limit',p,'',ok(N(d.f.lim))?d.f.lim:(ps?ps.lim:''),'%',2);
  R.eq('% finer than 75 µm = (W1 - W2) / W1 x 100');
  R.src(SRC.t27);
  R.note('أكمل التحليل المنخلي الجاف بعد الغسل في أداة «التحليل المنخلي» وأضف الكمية المغسولة لصف الصينية.','Continue the dry sieve analysis in the sieve tool and add the washed-out mass to the pan row.');
  R.sum={p};
 },
 ex:{f:{w1:'5168.7',w2:'4911.3'},t:{}}});

/* ================= TOOL: c127 (coarse SG) ================= */
function sgCalc(kind,d,R,ps){
  const isC=kind==='c';
  const rows=rowsOK(d,kind,isC?['A','B','C']:['S','A','B','C']);
  if(!rows.length)return R.err('أدخل قراءات عينة واحدة على الأقل','Enter at least one sample row');
  const out=[];
  rows.forEach(r=>{const A=N(r.raw.A),B=N(r.raw.B),C=N(r.raw.C),S=N(r.raw.S);
   if(isC){if(![A,B,C].every(ok)||!(B>C)||!(A>C)||B<A*0.999){R.err('الصف {row}: قراءات غير منطقية (يجب B>C وA>C وB≥A)','Row {row}: unrealistic readings (need B>C, A>C, B≥A)',{row:r.i+1});return}
    const od=A/(B-C),ssd=B/(B-C),ap=A/(A-C),ab=(B-A)/A*100;out.push([r.raw.id||r.i+1,od,ssd,ap,ab]);
    R.step('Sample '+(r.raw.id||r.i+1)+': SG_OD = A/(B-C) = '+fmt(A,1)+'/('+fmt(B,1)+'-'+fmt(C,1)+') = '+fmt(od,4)+'; SG_SSD = B/(B-C) = '+fmt(ssd,4)+'; SG_app = A/(A-C) = '+fmt(ap,4)+'; Abs = (B-A)/A x 100 = '+fmt(ab,3)+' %')}
   else{if(![S,A,B,C].every(ok)||!(B+S>C)||!(B+A>C)||S<A*0.999){R.err('الصف {row}: قراءات غير منطقية','Row {row}: unrealistic readings',{row:r.i+1});return}
    const od=A/(B+S-C),ssd=S/(B+S-C),ap=A/(B+A-C),ab=(S-A)/A*100;out.push([r.raw.id||r.i+1,od,ssd,ap,ab]);
    R.step('Sample '+(r.raw.id||r.i+1)+': SG_OD = A/(B+S-C) = '+fmt(A,1)+'/('+fmt(B,1)+'+'+fmt(S,1)+'-'+fmt(C,1)+') = '+fmt(od,4)+'; SG_SSD = S/(B+S-C) = '+fmt(ssd,4)+'; SG_app = A/(B+A-C) = '+fmt(ap,4)+'; Abs = (S-A)/A x 100 = '+fmt(ab,3)+' %')}});
  if(R.errors.length)return;
  R.tab('النتائج','Results',[['العينة','Sample'],['SG جاف OD','SG OD'],['SG مشبع SSD','SG SSD'],['SG ظاهري','Apparent'],['الامتصاص','Absorption','%']],out,[0,3,3,3,2]);
  R.kpi('متوسط SG الجاف','Mean SG (OD)',mean(out.map(r=>r[1])),'',3,1).kpi('متوسط SG المشبع','Mean SG (SSD)',mean(out.map(r=>r[2])),'',3).kpi('متوسط الامتصاص','Mean absorption',mean(out.map(r=>r[4])),'%',2,1);
  const mx=ok(N(d.f.abmax))?N(d.f.abmax):(ps?ps.lim:NaN);
  if(ok(mx))R.check('متوسط الامتصاص مقابل الحد الأقصى','Mean absorption vs max limit',mean(out.map(r=>r[4])),'',mx,'%',2);
  if(isC)R.eq('SG_OD = A/(B-C);  SG_SSD = B/(B-C);  SG_app = A/(A-C);  Abs = (B-A)/A x 100');
  else R.eq('SG_OD = A/(B+S-C);  SG_SSD = S/(B+S-C);  SG_app = A/(B+A-C);  Abs = (S-A)/A x 100');
  R.src(isC?SRC.c127:SRC.c128);
  R.assumeT('الكثافة النوعية نسبية إلى كثافة الماء بدون تصحيح درجة حرارة.','Specific gravity relative to water; no temperature correction applied.');
  R.note('نتيجة حساب فقط. لا حدود امتصاص مضمنة.','Calculation only. No built-in absorption limits.');
  R.sum={od:mean(out.map(r=>r[1])),ab:mean(out.map(r=>r[4])),n:out.length};
}
MH.def({id:'c127',grp:'m_sg',std:'ASTM C127 · AASHTO T 85',ed:'C127-24 (verify against your copy)',
 verify:['الصيغ مطابقة لـ FHWA وAASHTO T 85 (نفس معادلات أداة الموديول 2 المعتمدة)','Formulas match FHWA and AASHTO T 85 (same equations as the approved Module 2 tool)'],
 name:['الكثافة النوعية والامتصاص - ركام خشن','Specific gravity & absorption - coarse'],
 desc:['SG الجاف والمشبع والظاهري ونسبة الامتصاص للركام الخشن.','OD, SSD, apparent SG and absorption of coarse aggregate.'],
 about:['A: كتلة جافة بالفرن. B: كتلة مشبعة جافة السطح في الهواء. C: كتلة ظاهرية مغمورة في الماء.','A: oven-dry mass. B: SSD mass in air. C: apparent mass immersed in water.'],
 steps:[['اغمر 24 ساعة ± 4','Soak for 24 ± 4 h'],['جفف السطح وزِن B، ثم زن مغموراً C','Surface-dry, weigh B, then weigh immersed C'],['جفف في الفرن وزِن A','Oven-dry and weigh A']],
 fields:[sel('preset',['حد مسبق من المواصفة (يملأ الحد الأقصى ويبقى قابلاً للتعديل)','Preset specification limit (fills the max; stays editable)'],[['','بدون (إدخال يدوي)','None (manual entry)'],['hi6','HIDOT 703.02 خرسانة: ≤6% (DOT — ليست ASTM)','HIDOT 703.02 PCC: max 6 % (DOT, not ASTM)'],['tn5','TDOT 903 حصى مجروش: ≤5% (DOT — ليست ASTM)','TDOT 903 crushed gravel: max 5 % (DOT, not ASTM)']]),
 f('abmax',['الحد الأقصى للامتصاص % (اختياري)','Max absorption % (optional)'],'%',{min:0})],
 tables:[{id:'c',title:['قراءات العينات','Sample readings'],cols:[tcol('id',['العينة','Sample']),ncol('A',['A جافة','A dry'],'g',{min:0}),ncol('B',['B مشبعة جافة السطح','B SSD'],'g',{min:0}),ncol('C',['C مغمورة','C immersed'],'g',{min:0})],rows:2}],
 calc(d,R){const ps=presetNote('c127',d,R);sgCalc('c',d,R,ps)},
 ex:{f:{},t:{c:[{id:'CA-1',A:'2000',B:'2018',C:'1260'},{id:'CA-2',A:'2050',B:'2068',C:'1292'}]}}});

/* ================= TOOL: c128 (fine SG) ================= */
MH.def({id:'c128',grp:'m_sg',std:'ASTM C128 · AASHTO T 84',ed:'C128-22 (verify against your copy)',
 verify:['الصيغ مطابقة لـ ITD T 84 وFDOT FM 1-T084 (نفس معادلات أداة الموديول 2 المعتمدة)','Formulas match ITD T 84 and FDOT FM 1-T084 (same equations as the approved Module 2 tool)'],
 name:['الكثافة النوعية والامتصاص - ركام ناعم','Specific gravity & absorption - fine'],
 desc:['SG الجاف والمشبع والظاهري ونسبة الامتصاص للركام الناعم بطريقة البكنومتر.','OD, SSD, apparent SG and absorption of fine aggregate by pycnometer.'],
 about:['S: كتلة مشبعة جافة السطح (500 غ عادة). A: كتلة جافة بالفرن. B: كتلة البكنومتر مملوءاً بالماء. C: كتلة البكنومتر مع العينة والماء.','S: SSD mass (usually 500 g). A: oven-dry mass. B: pycnometer filled with water. C: pycnometer with sample and water.'],
 steps:[['أشبع العينة 24 ساعة ثم جفف السطح حتى اختبار المخروط، زِن S','Soak 24 h, surface-dry to the cone test, weigh S'],['ضعها في البكنومتر مع الماء، أخرج الهواء، زِن C','Place in the pycnometer with water, remove air, weigh C'],['جفف العينة وزِن A','Dry the sample and weigh A']],
 fields:[sel('preset',['حد مسبق من المواصفة (يملأ الحد الأقصى ويبقى قابلاً للتعديل)','Preset specification limit (fills the max; stays editable)'],[['','بدون (إدخال يدوي)','None (manual entry)'],['hi5hma','HIDOT 703 إسفلت: ≤5% (DOT — ليست ASTM، مصدر وحيد)','HIDOT 703 HMA: max 5 % (DOT, not ASTM, single source)']]),
 f('abmax',['الحد الأقصى للامتصاص % (اختياري)','Max absorption % (optional)'],'%',{min:0})],
 tables:[{id:'f2',title:['قراءات العينات','Sample readings'],cols:[tcol('id',['العينة','Sample']),ncol('S',['S مشبعة جافة السطح','S SSD'],'g',{min:0}),ncol('A',['A جافة','A dry'],'g',{min:0}),ncol('B',['B بكنومتر + ماء','B pyc + water'],'g',{min:0}),ncol('C',['C بكنومتر + عينة + ماء','C pyc + sample + water'],'g',{min:0})],rows:2}],
 calc(d,R){const ps=presetNote('c128',d,R);sgCalc('f2',d,R,ps)},
 ex:{f:{},t:{f2:[{id:'FA-1',S:'500',A:'490.5',B:'670',C:'977'}]}}});

/* ================= TOOL: c29 (bulk density) ================= */
MH.def({id:'c29',grp:'m_sg',std:'ASTM C29/C29M',ed:'C29/C29M-23 (verify against your copy)',
 verify:['الصيغتان (الكثافة والفراغات) مع المثال المحلول من civilengineeringforum: 24.85/9.00/0.010 م³ → 1585 كجم/م³ وفراغات 40.1% (باستخدام 998 كجم/م³ لكثافة الماء كما في C29)','Both formulas with the civilengineeringforum worked example: 24.85 / 9.00 / 0.010 m3 -> 1585 kg/m3 and 40.1 % voids (using 998 kg/m3 for water per C29)'],
 name:['الوزن الحجمي (الكثافة الظاهرية) والفراغات','Bulk density (unit weight) & voids'],
 desc:['الوزن الحجمي الجاف بطريقة الدمك ونسبة الفراغات عند توفر الكثافة النوعية.','Dry bulk density by rodding and void content when the bulk SG is available.'],
 about:['تُملأ المكيال المعاير الحجم على ثلاث طبقات مع الدمك 25 مرة لكل طبقة ثم تُوزن.','The calibrated measure is filled in three layers, rodded 25 times each, then weighed.'],
 steps:[['عاير حجم المكيال V','Calibrate the measure volume V'],['املأ على 3 طبقات مع الدمك وسّوِ السطح وزِن G','Fill in 3 rodded layers, strike off, weigh G'],['زِن المكيال فارغاً T','Weigh the empty measure T']],
 fields:[sel('meth',['طريقة الدمك','Compaction method'],[['rod','بالقضيب (25 مرة × 3 طبقات)','Rodding (25 x 3 layers)'],['jig','بالاهتزاز','Jigging'],['shov','بالجرف','Shoveling']]),
  f('G',['كتلة المكيال + الركام G','Mass of measure + aggregate G'],'kg',{req:1,min:0}),f('T',['كتلة المكيال فارغاً T','Mass of empty measure T'],'kg',{req:1,min:0}),
  f('V',['حجم المكيال V','Measure volume V'],'L',{req:1,min:0.1}),f('S',['الكثافة النوعية الجافة S (اختياري، من C127/C128)','Bulk dry SG S (optional, from C127/C128)'],'-',{min:1,max:4}),
  f('limlo',['حد أدنى للوزن الحجمي (اختياري)','Min bulk density (optional)'],'kg/m³',{min:0}),f('wt',['حرارة الماء °C (اختياري، لكثافة الماء في حساب الفراغات)','Water temperature °C (optional, for water density in the voids calc)'],'°C',{min:10,max:35}),
  sel('preset',['حد مسبق من المواصفة (يملأ الحد الأقصى ويبقى قابلاً للتعديل)','Preset specification limit (fills the max; stays editable)'],[['','بدون (إدخال يدوي)','None (manual entry)'],['c330f','ASTM C330 خفيف ناعم: ≤1120','ASTM C330 LW fine: max 1120'],['c330c','ASTM C330 خفيف خشن: ≤880','ASTM C330 LW coarse: max 880'],['c330comb','ASTM C330 خفيف مدمج: ≤1040','ASTM C330 LW combined: max 1040']]),
  f('limhi',['حد أقصى للوزن الحجمي (اختياري)','Max bulk density (optional)'],'kg/m³',{min:0})],
 tables:[],
 calc(d,R){
  const G=N(d.f.G),T=N(d.f.T),V=N(d.f.V),S=N(d.f.S);
  if(!ok(G)||!ok(T)||!ok(V)||V<=0)return R.err('أدخل G وT وV','Enter G, T and V');
  if(G<=T)return R.err('G يجب أن تكون أكبر من T','G must be greater than T');
  const M=(G-T)/(V/1000);
  R.step('Bulk density M = (G - T)/V = ('+fmt(G,3)+' - '+fmt(T,3)+') / '+fmt(V/1000,4)+' m3 = '+fmt(M,1)+' kg/m3');
  R.kpi('الوزن الحجمي الجاف','Dry bulk density',M,'kg/m³',1,1);
  if(ok(S)){const WT=[[15.6,999.01],[18.3,998.54],[21.1,997.97],[23.0,997.54],[23.9,997.32],[26.7,996.59],[29.4,995.83]];
   const t=N(d.f.wt);let W=998,wn='998 kg/m3 (default, about 20 C)';
   if(ok(t)){if(t<=WT[0][0])W=WT[0][1];else if(t>=WT[WT.length-1][0])W=WT[WT.length-1][1];else for(let i=0;i<WT.length-1;i++){const a=WT[i],b=WT[i+1];if(t>=a[0]&&t<=b[0]){W=a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]);break}}wn=fmt(W,2)+' kg/m3 (C29 table at '+fmt(t,1)+' C)'}
   const vd=100*((S*W)-M)/(S*W);
   R.step('Voids = 100 x [(S x W) - M]/(S x W), W = '+wn+' = 100 x ('+fmt(S*W,1)+' - '+fmt(M,1)+')/'+fmt(S*W,1)+' = '+fmt(vd,1)+' %');
   R.kpi('نسبة الفراغات','Void content',vd,'%',1,1)}
  const ps=presetNote('c29',d,R);
  R.check('الوزن الحجمي مقابل الحد الأدنى','Bulk density vs min limit',M,ok(N(d.f.limlo))?N(d.f.limlo):'','','kg/m³',1);
  R.check('الوزن الحجمي مقابل الحد الأقصى','Bulk density vs max limit',M,'',ok(N(d.f.limhi))?N(d.f.limhi):(ps?ps.lim:''),'kg/m³',1);
  R.eq('Bulk density M = (G - T) / V','Voids % = 100 x [(S x W) - M] / (S x W), W from the C29/C29M temperature table');
  R.src(SRC.c29);
  R.assumeT('كثافة الماء من جدول C29/C29M حسب الحرارة (افتراضي 998 كجم/م³ ≈ 20 °م). الكثافة على أساس جاف.','Water density from the C29/C29M temperature table (default 998 kg/m3, about 20 C). Density on a dry basis.');
  R.note('نتيجة حساب فقط؛ الحدود من مواصفة المشروع.','Calculation only; limits come from the project specification.');
  R.sum={M};
 },
 ex:{f:{G:'24.85',T:'9.00',V:'10',S:'2.65'},t:{}}});

/* ================= TOOL: la (Los Angeles) ================= */
const LAGRAD={A:{fracs:[['37.5–25.0 mm',1250,25],['25.0–19.0 mm',1250,25],['19.0–12.5 mm',1250,10],['12.5–9.5 mm',1250,10]],sph:12,ch:'5000 ± 25 g'},
 B:{fracs:[['19.0–12.5 mm',2500,10],['12.5–9.5 mm',2500,10]],sph:11,ch:'4584 ± 25 g'},
 C:{fracs:[['9.5–6.3 mm',2500,10],['6.3–4.75 mm',2500,10]],sph:8,ch:'3330 ± 20 g'},
 D:{fracs:[['4.75–2.36 mm',5000,10]],sph:6,ch:'2500 ± 15 g'}};
MH.def({id:'la',grp:'m_dur',std:'ASTM C131/C131M · C535/C535M · AASHTO T 96',ed:'C131-06 / C131/C131M-20 (verify against your copy)',
 verify:['جدول التدرجات A–D والشحنة من نص ASTM C131-06 (azmanco)؛ صيغة الفقد ومثالها من SCDOT/T96: (5008−3891)/5008 = 22.3% تُقرر 22%','The A-D grading table and charge from the ASTM C131-06 text (azmanco); the loss formula and example from SCDOT/T 96: (5008-3891)/5008 = 22.3 %, reported 22 %'],
 name:['تآكل لوس أنجلوس','Los Angeles abrasion'],
 desc:['نسبة الفقد بالتآكل بعد 500 لفة مع كرات الشحنة، حسب تدرج العينة A–D.','Abrasion loss after 500 revolutions with the steel charge, by sample grading A-D.'],
 about:['اختر التدرج المناسب لحجم الركام. الجدول يبين الكتل المطلوبة لكل مقطع وعدد الكرات وكتلة الشحنة (من نص C131).','Choose the grading matching the aggregate size. The table shows the required fraction masses, sphere count and charge (from the C131 text).'],
 steps:[['اغسل وجفف العينة ثم ركبها حسب التدرج المطلوب (5000 غ إجمالاً)','Wash, dry and recompose the sample to the required grading (5000 g total)'],['شغل الأسطوانة 500 لفة بسرعة 30–33 لفة/دقيقة','Run the drum 500 revolutions at 30-33 rpm'],['غربل على منخل 1.70 مم (رقم 12) وزن الباقي','Sieve over the 1.70 mm (No. 12) sieve and weigh the retained']],
 fields:[sel('gr',['تدرج العينة','Sample grading'],[['A','A (الأخشن: 37.5–9.5 مم، 12 كرة)','A (coarsest: 37.5-9.5 mm, 12 spheres)'],['B','B (19–9.5 مم، 11 كرة)','B (19-9.5 mm, 11 spheres)'],['C','C (9.5–4.75 مم، 8 كرات)','C (9.5-4.75 mm, 8 spheres)'],['D','D (4.75–2.36 مم، 6 كرات)','D (4.75-2.36 mm, 6 spheres)']]),
  f('m1',['كتلة العينة الابتدائية','Initial sample mass'],'g',{req:1,min:0}),f('m2',['الباقي على منخل 1.70 مم بعد الاختبار','Mass retained on 1.70 mm after the test'],'g',{req:1,min:0}),
  sel('preset',['حد مسبق من المواصفة (قابل للتعديل)','Preset specification limit (editable)'],[['','بدون','None'],['c33','C33 — كل الفئات: 50%','C33 — all classes: 50 %']]),
  f('lim',['الحد الأقصى للفقد % (اختياري، من مواصفة المشروع)','Max loss % (optional, from the project specification)'],'%',{min:0,max:100})],
 tables:[],
 calc(d,R){
  const g=LAGRAD[d.f.gr]||LAGRAD.B;
  R.tab('متطلبات تدرج '+d.f.gr,'Grading '+d.f.gr+' requirements',[['المقطع','Fraction'],['الكتلة المطلوبة','Required mass','g']],g.fracs.map(x=>[x[0],x[1]+' ± '+x[2]]),[0,0]);
  R.step('Grading '+d.f.gr+': '+g.sph+' spheres, charge '+g.ch+', 500 revolutions; sieve over 1.70 mm (No. 12)');
  const m1=N(d.f.m1),m2=N(d.f.m2);
  if(!ok(m1)||m1<=0)return R.err('أدخل الكتلة الابتدائية','Enter the initial mass');
  if(!ok(m2)||m2<0)return R.err('أدخل الكتلة النهائية','Enter the final mass');
  if(m2>m1)return R.err('الكتلة النهائية أكبر من الابتدائية','Final mass exceeds the initial mass');
  const loss=(m1-m2)/m1*100;
  R.step('Loss = (m1 - m2)/m1 x 100 = ('+fmt(m1,1)+' - '+fmt(m2,1)+')/'+fmt(m1,1)+' x 100 = '+fmt(loss,1)+' %');
  R.step('Reported loss (nearest whole number) = '+Math.round(loss)+' %');
  R.kpi('فقد التآكل','Abrasion loss',loss,'%',1,1).kpi('الفقد المُقرَّر','Reported loss',Math.round(loss),'%',0);
  const ps=presetNote('la',d,R);
  R.check('فقد التآكل مقابل الحد الأقصى','Loss vs max limit',loss,'',ok(N(d.f.lim))?d.f.lim:(ps?ps.lim:''),'%',1);
  R.eq('Loss % = (initial mass - final mass on 1.70 mm) / initial mass x 100');
  R.src(SRC.c131);
  R.assumeT('الفقد يُقرَّر لأقرب عدد صحيح. C535 للأحجام الأكبر من 19 مم يستخدم نفس الصيغة مع شحنة مختلفة.','The loss is reported to the nearest whole number. C535 for sizes above 19 mm uses the same formula with a different charge.');
  R.note('نتيجة حساب فقط؛ حدود القبول من مواصفة المشروع (مثلاً العديد من المواصفات تشترط ≤ 40% — لا تُضمَّن هنا).','Calculation only; acceptance limits come from the project specification (many specs ask ≤ 40 % — not built in here).');
  R.sum={loss};
 },
 ex:{f:{gr:'B',m1:'5008',m2:'3891'},t:{}}});

/* ================= TOOL: sound (C88) ================= */
function weightedLoss(tool,d,R,unit){
  const rows=rowsOK(d,'r',['fr','m1','m2']);
  if(!rows.length)return R.err('أدخل مقطعاً واحداً على الأقل','Enter at least one fraction row');
  const out=[];let sP=0,sPL=0,anyP=false,warned=false;
  rows.forEach(r=>{const P=N(r.raw.P),m1=N(r.raw.m1),m2=N(r.raw.m2),La=N(r.raw.La);
   let L=null;
   if(ok(m1)&&ok(m2)&&m1>0){if(m2>m1){R.err('الصف {row}: الكتلة بعد الاختبار أكبر من الابتدائية','Row {row}: after-test mass exceeds the initial mass',{row:r.i+1});return}L=(m1-m2)/m1*100}
   else if(ok(La)){L=La}
   else{R.err('الصف {row}: أدخل الكتلتين أو نسبة فقد مفترضة','Row {row}: enter both masses or an assumed loss',{row:r.i+1});return}
   if(ok(P)){anyP=true;sP+=P;sPL+=P*L;if(P<5&&!warned){warned=true;R.warn('مقطع بنسبة أقل من 5% من التدرج الأصلي: وفق C88 لا يُختبر وتُفترض له قيمة المقطع الأكبر أو الأصغر الموجود — أدخل له نسبة فقد مفترضة بدلاً من اختباره','A fraction below 5 % of the original grading: per C88 it is not tested and takes the next present size value — enter an assumed loss for it instead of testing it')}}
   out.push([r.raw.fr||r.i+1,ok(P)?P:'—',ok(m1)?m1:'—',ok(m2)?m2:'—',L]);
   R.step((r.raw.fr||('fraction '+(r.i+1)))+': loss = '+((ok(m1)&&ok(m2))?'('+fmt(m1,1)+' - '+fmt(m2,1)+')/'+fmt(m1,1)+' x 100':'assumed')+' = '+fmt(L,1)+' %')});
  if(R.errors.length)return;
  R.tab('فقد كل مقطع','Loss per fraction',[['المقطع','Fraction'],['% من التدرج الأصلي','% of original grading'],['ابتدائية','Initial','g'],['بعد الاختبار','After','g'],['الفقد','Loss','%']],out,[0,1,1,1,1]);
  let wavg=null;
  if(anyP&&sP>0){wavg=sPL/sP;R.step('Weighted average loss = Σ(P x L)/ΣP = '+fmt(sPL,1)+' / '+fmt(sP,1)+' = '+fmt(wavg,1)+' %');
   R.kpi('متوسط الفقد الموزون','Weighted average loss',wavg,'%',1,1)}
  else R.warn('أدخل نسبة كل مقطع من التدرج الأصلي لحساب المتوسط الموزون','Enter each fraction % of the original grading for the weighted average');
  const ps=presetNote(tool,d,R);
  R.check('متوسط الفقد الموزون مقابل الحد الأقصى','Weighted loss vs max limit',wavg,'',ok(N(d.f.lim))?d.f.lim:(ps?ps.lim:''),'%',1);
  R.sum={wavg};
  return out;
}
MH.def({id:'sound',grp:'m_dur',std:'ASTM C88/C88M · AASHTO T 104',ed:'C88/C88M-18 (verify against your copy)',
 verify:['فقد كل مقطع والمتوسط الموزون وقاعدة المقاطع أقل من 5% مطابقة لـ Kentucky KM 64-610-1408 المتبعة لـ C88/T104','Per-fraction loss, weighted average and the below-5 % fraction rule match Kentucky KM 64-610-1408, which follows C88 / T 104'],
 name:['السلامة بكبريتات الصوديوم/المغنيسيوم','Soundness by sodium/magnesium sulfate'],
 desc:['فقد كل مقطع حجمي بعد دورات الكبريتات والمتوسط الموزون على التدرج الأصلي.','Loss of each size fraction after sulfate cycles and the weighted average on the original grading.'],
 about:['تُفصل العينة إلى مقاطع حجمية، تُغمر في محلول الكبريتات وتُجفف لعدد من الدورات (5 عادة)، ثم يُحسب فقد كل مقطع والمتوسط الموزون.','The sample is split into size fractions, soaked in the sulfate solution and dried for a number of cycles (usually 5); the loss per fraction and the weighted average are computed.'],
 steps:[['افصل المقاطع بالغربلة حتى الرفض وسجّل تدرج العينة كما وردت','Separate the fractions by sieving to refusal; record the as-received grading'],['أغمر في محلول الكبريتات وجفف (5 دورات عادة)','Immerse in the sulfate solution and dry (usually 5 cycles)'],['غربل كل مقطع على منخله المحدد وزِن الباقي','Sieve each fraction on its designated sieve and weigh the retained']],
 fields:[sel('salt',['الملح المستخدم','Salt used'],[['na','كبريتات الصوديوم Na2SO4','Sodium sulfate Na2SO4'],['mg','كبريتات المغنيسيوم MgSO4','Magnesium sulfate MgSO4']]),
  f('cyc',['عدد الدورات','Number of cycles'],'',{min:1,max:20,def:'5'}),
  sel('preset',['حد مسبق من المواصفة (قابل للتعديل)','Preset specification limit (editable)'],[['','بدون','None'],['fa-na','C33 ناعم — Na2SO4: 10%','C33 fine — Na2SO4: 10 %'],['fa-mg','C33 ناعم — MgSO4: 15%','C33 fine — MgSO4: 15 %'],['ca-na','C33 خشن — Na2SO4: 12%','C33 coarse — Na2SO4: 12 %'],['ca-mg','C33 خشن — MgSO4: 18%','C33 coarse — MgSO4: 18 %']]),
  f('lim',['الحد الأقصى للفقد الموزون % (اختياري)','Max weighted loss % (optional)'],'%',{min:0,max:100})],
 tables:[{id:'r',title:['مقاطع العينة','Sample fractions'],cols:[tcol('fr',['المقطع (مثال 9.5–4.75)','Fraction (e.g. 9.5-4.75)']),ncol('P',['% من التدرج الأصلي','% of original'],'%',{min:0,max:100}),ncol('m1',['كتلة ابتدائية','Initial','g'],'g',{min:0}),ncol('m2',['كتلة بعد الاختبار','After test','g'],'g',{min:0}),ncol('La',['فقد مفترض % (للمقاطع <5%)','Assumed loss % (for <5% fractions)'],'%',{min:0,max:100})],rows:4}],
 calc(d,R){
  R.step('Salt: '+(d.f.salt==='mg'?'MgSO4':'Na2SO4')+', cycles: '+(ok(N(d.f.cyc))?fmt(N(d.f.cyc),0):'5'));
  const out=weightedLoss('sound',d,R);if(!out)return;
  R.eq('Fraction loss = (initial - after)/initial x 100','Weighted average = Σ(P x L)/ΣP over all fractions (tested or assumed)');
  R.src(SRC.c88);
  R.assumeT('المقاطع الأقل من 5% من التدرج الأصلي تُدخل بقيمة فقد مفترضة (من المقطع الأكبر أو الأصغر الموجود) بدل اختبارها.','Fractions below 5 % of the original grading are entered with an assumed loss (from the next present size) instead of testing.');
  R.note('لا توجد حدود قبول مضمنة.','No built-in acceptance limits.');
 },
 ex:{f:{cyc:'5'},t:{r:[{fr:'9.5–4.75',P:'33',m1:'330',m2:'312'},{fr:'4.75–2.36',P:'40',m1:'330',m2:'305'},{fr:'2.36–1.18',P:'27',m1:'195',m2:'176'}]}}});

/* ================= TOOL: clay (C142) ================= */
MH.def({id:'clay',grp:'m_dur',std:'ASTM C142/C142M · AASHTO T 112',ed:'C142/C142M-17 (verify against your copy)',
 verify:['P = (M − R)/M × 100 والمتوسط الموزون وقاعدة أقل من 5% من نص ASTM C142-97 (azmanco)','P = (M - R)/M x 100 and the weighted average with the below-5 % rule from the ASTM C142-97 text (azmanco)'],
 name:['كتل الطين والجسيمات الهشة','Clay lumps & friable particles'],
 desc:['نسبة كتل الطين والجسيمات القابلة للتفتيت بالأصابع بعد النقع 24 ساعة.','Percent clay lumps and particles friable by fingers after 24 h soaking.'],
 about:['تُنقع العينة 24 ± 4 ساعة، تُفرك الجسيمات بين الإبهام والسبابة، ثم تُغربل رطبة على المنخل المحدد ويُحسب الفقد.','Soak 24 ± 4 h, roll particles between thumb and forefinger, wet-sieve on the designated sieve, and compute the loss.'],
 steps:[['زن العينة الجافة M','Weigh the dry sample M'],['انقع 24 ساعة، فرّك الجسيمات الهشة','Soak 24 h, break friable particles'],['اغربل رطباً على المنخل المحدد وجفف الباقي R','Wet-sieve on the designated sieve, dry the retained R']],
 fields:[sel('preset',['حد مسبق من المواصفة (قابل للتعديل)','Preset specification limit (editable)'],[['','بدون','None'],['fa','C33 ناعم: 3%','C33 fine: 3 %'],['ca-2','C33 خشن فئة 5S: 2%','C33 coarse class 5S: 2 %'],['ca-3','C33 خشن فئات 4S/5M: 3%','C33 coarse classes 4S/5M: 3 %'],['ca-5','C33 خشن فئات 2S/3S/2M/3M/4M/1N: 5%','C33 coarse classes 2S/3S/2M/3M/4M/1N: 5 %'],['ca-10','C33 خشن فئات 1S/1M/2N: 10%','C33 coarse classes 1S/1M/2N: 10 %']]),
  f('lim',['الحد الأقصى % (اختياري، من مواصفة المشروع)','Max % (optional, from the project specification)'],'%',{min:0,max:100})],
 tables:[{id:'r',title:['مقاطع العينة (مقطع واحد للركام الناعم)','Sample fractions (one fraction for fine aggregate)'],cols:[tcol('fr',['المقطع','Fraction']),ncol('P',['% من التدرج الأصلي','% of original'],'%',{min:0,max:100}),ncol('m1',['كتلة العينة M','Sample mass M','g'],'g',{min:0}),ncol('m2',['الباقي R','Retained R','g'],'g',{min:0}),ncol('La',['فقد مفترض % (للمقاطع <5%)','Assumed loss % (<5% fractions)'],'%',{min:0,max:100})],rows:2}],
 calc(d,R){
  const out=weightedLoss('clay',d,R);if(!out)return;
  R.eq('P = (M - R) / M x 100  (clay lumps and friable particles %)','Coarse aggregate: weighted average by the original grading (C142 §7.2)');
  R.src(SRC.c142);
  R.assumeT('للركام الناعم تُدخل العينة > 1.18 مم كمقطع واحد.','For fine aggregate enter the material coarser than 1.18 mm as a single fraction.');
  R.note('لا توجد حدود قبول مضمنة.','No built-in acceptance limits.');
 },
 ex:{f:{},t:{r:[{fr:'> 1.18 mm',P:'100',m1:'100',m2:'97.6'}]}}});

/* ================= TOOL: se (D2419) ================= */
MH.def({id:'se',grp:'m_dur',std:'ASTM D2419 · AASHTO T 176',ed:'D2419-22 (verify against your copy)',
 verify:['SE = قراءة الرمل/قراءة الطين × 100 لأقرب 0.1، والتقرير للعدد الصحيح الأعلى التالي (SCDOT/D2419)، مع الملاحظة الموثقة 41.2 → 42','SE = sand reading / clay reading x 100 to 0.1, reported UP to the next whole number (SCDOT/D2419), with the documented note 41.2 -> 42'],
 name:['معادل الرمل','Sand equivalent'],
 desc:['نسبة الرمل إلى الشوائب الطينية في الركام الناعم من قراءتي المخبار.','Sand-to-clayey-fines ratio of fine aggregate from the two cylinder readings.'],
 about:['قراءة الطين: قمة الطين المعلق بعد الترسيب. قراءة الرمل: قراءة ثقل القدم ناقص 254 مم (10 بوصة) — أو أدخل قراءة الرمل مباشرة.','Clay reading: top of the suspended clay after settling. Sand reading: weighted-foot reading minus 254 mm (10 in) — or enter the sand reading directly.'],
 steps:[['أدخل العينة ومحلول العمل في المخبار واخفق','Place the sample and working solution in the cylinder and shake'],['اتركها 20 دقيقة ثم اقرأ قمة الطين (قراءة الطين)','Let stand 20 min, read the clay top (clay reading)'],['أنزل ثقل القدم واقرأ قمته؛ قراءة الرمل = القراءة − 254 مم','Lower the weighted foot and read it; sand reading = reading - 254 mm']],
 fields:[f('cr',['قراءة الطين','Clay reading'],'mm',{req:1,min:1}),f('sr',['قراءة الرمل (مباشرة)','Sand reading (direct)'],'mm',{min:0}),f('foot',['أو قراءة ثقل القدم (تُطرح منها 254)','Or weighted-foot reading (minus 254)'],'mm',{min:254}),
  sel('preset',['حد مسبق من المواصفة (يملأ الحد الأدنى ويبقى قابلاً للتعديل)','Preset specification limit (fills the min; stays editable)'],[['','بدون (إدخال يدوي)','None (manual entry)'],['hi70','HIDOT 703.01 خرسانة: ≥70 (DOT — ليست ASTM)','HIDOT 703.01 PCC: min 70 (DOT, not ASTM)'],['mh75','مواصفة محمود: ≥75 (خاصة)','Mahmoud’s spec: min 75 (own)'],['fhwa80','FHWA مدى الولايات — الطرف الأعلى: ≥80 (ليست ASTM)','FHWA state range, upper end: min 80 (not ASTM)'],['tn65','TDOT 903 إسفلت: ≥65 (DOT — ليست ASTM)','TDOT 903 asphalt: min 65 (DOT, not ASTM)']]),
  f('lim',['الحد الأدنى لمعادل الرمل % (اختياري)','Min sand equivalent % (optional)'],'%',{min:0,max:100})],
 tables:[],
 calc(d,R){
  const cr=N(d.f.cr);let sr=N(d.f.sr);const foot=N(d.f.foot);
  if(!ok(cr)||cr<=0)return R.err('أدخل قراءة الطين','Enter the clay reading');
  if(!ok(sr)&&ok(foot)){sr=foot-254;R.step('Sand reading = weighted-foot reading - 254 = '+fmt(foot,1)+' - 254 = '+fmt(sr,1)+' mm')}
  if(!ok(sr)||sr<=0)return R.err('أدخل قراءة الرمل أو قراءة ثقل القدم','Enter the sand reading or the weighted-foot reading');
  if(sr>cr)return R.err('قراءة الرمل أكبر من قراءة الطين: راجع القراءات','Sand reading exceeds the clay reading: check the readings');
  const se=sr/cr*100,rep=Math.ceil(se-1e-9);
  R.step('SE = sand reading / clay reading x 100 = '+fmt(sr,1)+' / '+fmt(cr,1)+' x 100 = '+fmt(se,1)+' %');
  R.step('Reported SE (rounded UP to the next whole number) = '+rep+' %');
  R.kpi('معادل الرمل المحسوب','Computed SE',se,'%',1,1).kpi('معادل الرمل المُقرَّر','Reported SE',rep,'%',0,1);
  const ps=presetNote('se',d,R);
  R.check('المعادل المُقرَّر مقابل الحد الأدنى','Reported SE vs min limit',rep,ok(N(d.f.lim))?N(d.f.lim):(ps?ps.lim:''),'','%',0);
  R.eq('SE = sand reading / clay reading x 100 (to 0.1); reported rounded up to the next whole number');
  R.src(SRC.d2419);
  R.note('نتيجة حساب فقط؛ الحد الأدنى من مواصفة المشروع.','Calculation only; the minimum comes from the project specification.');
  R.sum={se:rep};
 },
 ex:{f:{cr:'100',sr:'80'},t:{}}});

/* ================= TOOL: c40 (organic impurities) ================= */
MH.def({id:'c40',grp:'m_dur',std:'ASTM C40/C40M',ed:'C40/C40M-20 (verify against your copy)',
 verify:['الحكم النوعي من نص الطريقة (IDOT): أفتح من القياسي = لا شوائب عضوية ضارة ظاهرة؛ أغمق = احتمال ضرر ويستلزم اختبارات إضافية (C87)','Qualitative verdict per the method text (IDOT): lighter than standard = no appreciable injurious organics; darker = possibly injurious, further testing (C87) required'],
 name:['الشوائب العضوية في الركام الناعم','Organic impurities in fine aggregate'],
 desc:['مقارنة لون محلول هيدروكسيد الصوديوم باللون القياسي (توثيق نوعي بلا حساب رقمي).','Colour comparison of the sodium hydroxide solution against the standard (qualitative record, no numeric calculation).'],
 about:['اختبار لوني تقريبي: يُقارن لون المحلول فوق العينة بعد 24 ساعة بالمحلول القياسي. لا تعطي الطريقة رقماً، والنتيجة توثق كمقارنة لون فقط.','An approximate colour test: the solution above the sample after 24 h is compared with the standard solution. The method gives no number; the result is a colour comparison only.'],
 steps:[['ضع العينة مع محلول NaOH 3% في الزجاجة','Place the sample with 3 % NaOH solution in the bottle'],['اخفق واتركها 24 ساعة','Shake and let stand 24 h'],['قارن اللون بالمحلول القياسي وسجل الملاحظة','Compare the colour with the standard solution and record it']],
 fields:[sel('preset',['قاعدة قبول مسبقة من المواصفة (تُظهر القاعدة مع النتيجة)','Preset specification acceptance rule (shows the rule with the result)'],[['','بدون (توثيق فقط)','None (documentation only)'],['c33','ASTM C33 §7.2: أغمق = مرفوض إلا بمقاومة ≥95% (C87)','ASTM C33 7.2: darker = reject unless strength >= 95 % (C87)']]),
  sel('obs',['اللون الملاحظ مقارنة بالقياسي','Observed colour vs standard'],[['lighter','أفتح من القياسي','Lighter than the standard'],['equal','مساوٍ للقياسي','Equal to the standard'],['darker','أغمق من القياسي','Darker than the standard']]),
  txt('det',['وصف اللون / ملاحظات المعمل','Colour description / lab notes'],{}),f('sdate',['تاريخ تحضير المحلول القياسي','Standard solution preparation date'],'',{type:'date'})],
 tables:[],
 calc(d,R){
  const obs=d.f.obs;
  const verdict=obs==='lighter'?['لا توجد شوائب عضوية ضارة ظاهرة (لون أفتح من القياسي)','No appreciable injurious organic material (colour lighter than standard)']
   :obs==='equal'?['لون مساوٍ للقياسي: تُوثق وتُقرر حسب متطلبات المشروع؛ الأصل إجراء اختبارات إضافية عند الشك','Colour equal to the standard: document it; project requirements decide, additional testing is the default when in doubt']
   :['لون أغمق من القياسي: الركام قد يحوي شوائب عضوية ضارة؛ يلزم اختبار تأثيرها على المقاومة (مثل C87) قبل الاستخدام','Colour darker than the standard: the aggregate may contain injurious organics; a strength-effect test (e.g. C87) is required before use'];
  const ps=presetNote('c40',d,R);
  if(ps&&obs==='darker')R.note('وفق C33 §7.2: يُرفض الركام، ولا يُستخدم إلا إذا كانت المقاومة النسبية للملاط عند 7 أيام ≥ 95% (اختبار C87).','Per C33 7.2: the aggregate is rejected, and may be used only if 7-day relative mortar strength >= 95 % (C87 test).');
  R.kpiT('الحكم النوعي','Qualitative verdict',verdict[0]+' / '+verdict[1],1);
  R.note(verdict[0],verdict[1]);
  R.step('Observed colour: '+obs+(d.f.det?'; notes: '+d.f.det:''));
  R.eq('Qualitative: lighter than standard = not injurious; darker = possibly injurious -> further tests (C87)');
  R.src(SRC.c40);
  R.assumeT('الطريقة نوعية ولا ينتج عنها رقم؛ القرار النهائي للمهندس المسؤول مع اختبار تأثير المقاومة عند اللون الأغمق.','The method is qualitative and yields no number; the final call belongs to the responsible engineer, with a strength-effect test when the colour is darker.');
  R.sum={obs};
 },
 ex:{f:{obs:'lighter',det:'straw yellow'},t:{}}});

if(typeof module!=='undefined')module.exports=MH;})(typeof window!=='undefined'?window:globalThis);
