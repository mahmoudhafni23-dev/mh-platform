/* MODULE 6 - Asphalt testing & Marshall mix design (ASTM D6927, D2726/AASHTO T166, D2041/T209, T308, T283;
   volumetrics per McAsphalt manual + Alberta TLT-301; design procedure per PennDOT Pub 27, WVDOT, McAsphalt, AI MS-2).
   Rules: no invented formulas/limits. Every equation cites its source; acceptance limits are presets that the user selects and edits. */
(function(root){
const MH=root.MH||require('./eng.js');
const {f,sel,txt,tcol,ncol,scol,N,ok,blank,mean,rowsOf}=MH;
MH.group('a_test',['اختبارات الخلطة الأسفلتية','Asphalt mixture tests'],6);
MH.group('a_design',['تصميم خلطة مارشال','Marshall mix design'],6);
const SRC={
 marshall:'ASTM D6927-22, full free text: 6.3.2/6.4 specimen removed from the 60 +/- 1 C bath, loaded at 50 +/- 5 mm/min within 30 s; 6.5 flow recorded at the maximum load in units of 0.01 in. (0.25 mm); Table 1 stability correlation factors by specimen volume / thickness (4 in. diameter), corrected stability = measured stability x correlation ratio; 7.1 laboratory-molded thickness 63.5 +/- 2.5 mm; 8.1.5 stability reported to the nearest 50 N; replicate specimens used for stability and flow must have bulk specific gravities within +/-0.020 of the mean (ASTM D6926-16 8.1, verbatim from your copy; Note 9: for two specimens, 1s = 0.007 and d2s = 0.020 for bulk specific gravity). https://doluongvietnam.vn/uploads/files/D%206927%20-%2022.pdf',
 gmb:'ASTM D2726/D2726M-19, full text (free mirror): 11.1 Gmb = A/(B-C); 11.2 density = Gmb x 997.0 kg/m3 at 25 C; 11.3 absorption by volume = (B-A)/(B-C) x 100; 11.4 if absorption exceeds 2.0 % use D1188 or D6752; 10.1.1 immerse 3-5 min at 25 +/- 1 C (10-15 min if the specimen differs from the bath by more than 2 C); 10.1.2 SSD within 15 s of removal; 12.1 report Gmb to the third decimal, density to four significant figures, absorption to the nearest 0.1 %. Matches AASHTO T 166 Method A (INDOT full text). https://pdfcoffee.com/bulk-specific-gravity-and-density-of-non-absorptive-compacted-asphalt-mixtures-3-pdf-free.html',
 gmm:'ASTM D2041/D2041M-19, full text (free mirror): vacuum to 4 kPa [30 mm Hg] residual or less, held 15 +/- 2 min; bowl Gmm = A/(A-(C-B)) = A/(A+B-C); flask Gmm = A/(A+D-E); report Gmm to the third decimal; report the weighted average Gmm for portions; single-operator d2s 0.023. AASHTO T 209 (WAQTC FOP 2025), full free WSDOT text: bowl in water Gmm = A/(A + B - C), dry sample, or ASSD/(ASSD + B - C) for mixes with uncoated aggregate; pycnometer / volumetric flask Gmm = A/(A + D - E) (D = flask + water at 25 C, E = flask + water + sample); report Gmm to 0.001 and density to 1 kg/m3; vacuum 4.0 +/- 0.6 kPa (30 +/- 5 mmHg) residual for 15 +/- 1 min (apparatus capable of 3.4 kPa / 25 mmHg); density of water at 25 C = 997.1 kg/m3; replicate results must not vary by more than 0.013; for portions of one large sample Gmm(avg) = sum(Ax x Gmmx)/sum(Ax). https://www.wsdot.wa.gov/publications/manuals/fulltext/M46-01/t209.pdf',
 vol:'ASTM D3203/D3203M-11, full text (free mirror): percent air voids = 100 x (1 - bulk sp gr / theoretical maximum sp gr); single-operator acceptable range of two results 2.8 % (relative). McAsphalt Industries, Basic Asphalt Materials Mixture Design and Testing (Oct 2012, free), Mix Design Volumetric: Va = 100 x (Gmm - Gmb)/Gmm; VMA = 100 - (Gmb x Ps)/Gsb with Ps = aggregate % by total mix mass; VFA = 100 x (VMA - Va)/VMA; blend Gsb = sum(Pi) / sum(Pi/Gi). Same relations in Alberta TLT-301 (03) 8.2. https://fr.mcasphalt.com/wp-content/uploads/download-manager-files/McA%20Asphalt%20Technician%20Training%20Manual.pdf',
 binder:'AASHTO T 308 (WAQTC FOP 2025, equivalent to the ignition method), full free WSDOT text: Method B external balance; burn to constant mass, %change = (Mp - Mn)/Mp x 100 <= 0.01 % (0.02 % allowed by agency for loss-prone aggregate); corrected Pb = (Mi - Mf)/Mi x 100 - MC - Cf (MC moisture %, Cf aggregate correction factor for the mix). https://www.wsdot.wa.gov/publications/manuals/fulltext/M46-01/t308.pdf  |  ASTM D6307-16 (user copy, pages 1-3): 3.1 content by difference from residual aggregate and moisture, reported on a moisture-free basis, Method B for furnaces without an internal weighing system; Table 1 minimum sample mass by NMAS (0.5 kg at 4.75 mm up to 4 kg at 37.5 mm; 2 kg at 19 mm); 8.1.1 constant mass = mass loss not over 0.01 % of sample mass for three consecutive 1-min intervals, furnace capability 580 C; 9.7/9.13/9.14 calibration factor CF = ((MI - ML)/MI x 100) - P per sample, averaged over three samples per mix type; 9.15.1 if CF exceeds 1.0 %, lower the convection furnace to 482 +/- 5 C, repeat, and use that factor even if it still exceeds 1.0 % (9.4.1 default 540 +/- 5 C). ASTM D6307-98 (user full copy, Method B): 12.12-12.23 calibration at 540 +/- 5 C, first heat at least 45 min, cool at least 10 min, weigh ML, reheat 15 min and repeat until the change in ML is not over 0.01 % of the initial mass MI, CF = ((MI - ML)/MI x 100) - P (Eq 3), three samples averaged; 13.7-13.16 test sample same sequence with MB/MA, constant mass change not over 0.01 % of MB, % AC = ((MB - MA)/MB x 100) - CF (Eq 4), 13.2 oven-dry at 110 +/- 5 C or determine moisture (D1461) to correct the mass loss; 14.1 report items; 15 precision applies to Method A only, Method B precision not determined.',
 d2172:'ASTM D2172/D2172M-01, full free text: 9.2 W2 = moisture percent (D1461) x W1; 11.6.1.2 ashing W4 = G x V1/(V1 - V2); 11.6.2 centrifuge W4 measured directly; 11.6.3.2/11.6.3.3 volumetric V1 = Vf - (Mc - M2)/G1 and fines M3 = K(M2 - G3 x V1) with K = G2/(G2 - G3); 12.1 Eq 4 bitumen content = [(W1 - W2) - (W3 + W4)]/(W1 - W2) x 100 on a moisture-free basis; -01 Note 6 (-11 Note 7) felt filter-ring gain added to W4; -11 Note 13 W4 omissible for plant control; Sec 30 precision tables (d2s 0.59 % single-operator, absorption < 1.25 %). Pages 2-5 and 10-12 of the user\u2019s D2172/D2172M-11 copy confirmed every computational element: W2 = moisture % x W1 (9.2), ashing Eq 1, volumetric Eqs 2-3, the Section 12 Eq 4 bitumen-content formula, Note 7 (felt-ring gain, = -01 Note 6), Note 13 (plant control) and the precision tables - all identical to -01. Extraction fully verified against both editions. https://idoc.tips/d-2172-01-rdixnzi-pdf-free.html',
 grad:'AASHTO T 11 (full free INDOT text) for washing over the 75 um sieve, with C136-style sieve mass balance: % retained per sieve, cumulative % passing; the same computation pattern as the aggregates tests (ASTM C136). https://www.in.gov/indot/div/mt/aashto/testmethods/aashto_t11.pdf',
 tsr:'AASHTO T 283 (full free INDOT text): indirect tensile strength St = 2000 x P / (pi x t x D) kPa (P in N, t and D in mm) or 2P/(pi x t x D) psi; TSR = S2/S1 with S1 = mean dry-subset strength and S2 = mean conditioned-subset strength (vacuum saturation then water bath conditioning per the method). https://www.in.gov/indot/div/mt/aashto/testmethods/aashto_t283.pdf',
 comp:'Field compaction control relations: compaction % = 100 x Gmb(core)/Gmb(reference); the reference (laboratory Marshall Gmb or maximum theoretical Gmm, i.e. %Gmm control) is chosen by the project specification; core Gmb by AASHTO T 166 / ASTM D2726; air voids of a core Va = 100 x (1 - Gmb/Gmm) (McAsphalt manual).',
 design:'Marshall design procedure from free official sources: PennDOT Pub 27 Ch.2 (at least 4-5 binder contents x 3 specimens, six graphs vs binder content, modified OAC = average of binder content at maximum unit weight and at 4 % air voids; criteria for their mixes), WVDOT Attachment 1 (OAC selected at 4.0 % air voids), McAsphalt manual (OAC at 4 % air voids when stability and flow pass), HK HyD RD/GN/022 (Asphalt Institute MS-2 OAC = numerical average of binder contents at maximum stability, maximum compacted density and the median of the air-voids limits). https://www.pa.gov/content/dam/copapwp-pagov/en/penndot/documents/public/pubsforms/publications/pub-27/chapter_2.pdf',
 aicrit:'Asphalt Institute MS-2, 7th ed. (2014), checked against your copy: Table 7.2 Marshall Mix Design Criteria - light traffic 35 blows, stability min 3336 N (750 lb), flow 8-18 (0.01 in.); medium 50 blows, 5338 N (1200 lb), flow 8-16; heavy 75 blows, 8006 N (1800 lb), flow 8-14; air voids 3-5 % for all (target 4 %, Note 7); VFA 70-80 / 65-78 / 65-75. Note 1: all criteria, not stability alone, must be considered; Note 5: the upper flow limit is waived for polymer- or rubber-modified binders. Min VMA by NMAS and design air voids, Table 7.3: 37.5 mm 10/11/12, 25 mm 11/12/13, 19 mm 12/13/14, 12.5 mm 13/14/15, 9.5 mm 14/15/16, 4.75 mm 16/17/18, 2.36 mm 19/20/21, 1.18 mm 21.5/22.5/23.5 % at 3/4/5 % design air voids. OAC per 7.4.4: the binder content at the median of the air-voids limits (4 %), with all Table 7.2 criteria verified at that content.'
};
/* D6927-22 Table 1: thickness (mm) -> stability correlation ratio (4 in. / 101.6 mm diameter specimens) */
const T1=[[25.4,5.56],[27.0,5.00],[28.6,4.55],[30.2,4.17],[31.8,3.85],[33.3,3.57],[34.9,3.33],[36.5,3.03],[38.1,2.78],[39.7,2.50],[41.3,2.27],[42.9,2.08],[44.4,1.92],[46.0,1.79],[47.6,1.67],[49.2,1.56],[50.8,1.47],[52.4,1.39],[54.0,1.32],[55.6,1.25],[57.2,1.19],[58.7,1.14],[60.3,1.09],[61.9,1.04],[63.5,1.00],[65.1,0.96],[66.7,0.93],[68.3,0.89],[69.8,0.86],[71.4,0.83],[73.0,0.81],[74.6,0.78],[76.2,0.76]];
const ratioOf=h=>MH.lin(T1,h);
const GW=997.0; // density of water at 25 C = 997.0 kg/m3 (ASTM D2726-19 11.2, D2041; WAQTC T209 prints 997.1 - identical at report precision)
const fmt=(x,n)=>ok(x)?MH.fx(+x,n==null?2:n):'—';
const rowsOK=(d,id,cols)=>rowsOf(d,id,cols).filter(r=>!r.empty);
const LIMO=u=>(u==='°C'||u==='pH')?{}:{min:0};
const limF=(u)=>[f('lmin',['حد أدنى (اختياري، من مواصفة المشروع)','Min limit (optional, from the project spec)'],u,LIMO(u)),f('lmax',['حد أقصى (اختياري، من مواصفة المشروع)','Max limit (optional, from the project spec)'],u,LIMO(u))];
/* corrected stability helper shared by marshall and design */
function corrStab(meas,h,R,tag){
  const r=ratioOf(h);
  if(!ok(r)){R.err(tag+': سماكة {h} مم خارج مدى جدول 1 في D6927 (25.4–76.2 مم)',tag+': thickness {h} mm is outside D6927 Table 1 (25.4-76.2 mm)',{h:fmt(h,1)});return NaN}
  return meas*r;
}

/* ================= Marshall stability & flow (D6927) ================= */
MH.def({id:'marshall',grp:'a_test',std:'ASTM D6927',ed:'D6927-22 (full free text)',
 verify:['الإجراء وجدول التصحيح (جدول 1) وحدود التقرير مطابقة للنص الكامل المجاني D6927-22','Procedure, Table 1 correlation factors and report rounding checked against the full free D6927-22 text'],
 name:['ثبات وانسياب مارشال','Marshall stability & flow'],
 desc:['تصحيح الثبات المقاس بمعامل جدول 1 حسب سماكة العينة وحساب متوسط الثبات والانسياب لعينات مكررة.','Correct the measured stability with the Table 1 factor by specimen thickness and average stability and flow over replicate specimens.'],
 about:['يُغمر القالب في حمام مائي 60±1°م (30–40 دقيقة) ثم يُحمَّل بمعدل 50±5 مم/دقيقة خلال 30 ثانية من إخراجه. الثبات المقاس يُضرب في معامل التصحيح من جدول 1 حسب حجم/سماكة العينة (قطر 101.6 مم). الانسياب يُسجل عند أقصى حمل بوحدات 0.01 بوصة (0.25 مم). الثبات يُقرَّب لأقرب 50 نيوتن في التقرير.','The specimen is conditioned in a 60 +/- 1 C water bath (30-40 min) and loaded at 50 +/- 5 mm/min within 30 s of removal. The measured stability is multiplied by the Table 1 correlation factor for the specimen volume/thickness (101.6 mm diameter). Flow is recorded at maximum load in 0.01 in. (0.25 mm) units. Stability is reported to the nearest 50 N.'],
 steps:[['اطبع القوالب بعدد الطرقات المطلوب وحدد السماكة (D3549)','Compact the specimens with the required blows and measure the thickness (D3549)'],['اجعل سماكة القوالب المخبرية ضمن 63.5±2.5 مم وإلا استخدم معامل التصحيح','Keep laboratory-molded thickness within 63.5 +/- 2.5 mm, otherwise the correction factor applies'],['رطّب في حمام 60±1°م ثم حمّل بمعدل 50±5 مم/دقيقة خلال 30 ثانية وسجل أقصى حمل والانسياب','Condition in the 60 +/- 1 C bath, load at 50 +/- 5 mm/min within 30 s and record the peak load and flow']],
 fields:[sel('blows',['عدد الطرقات لكل وجه (معلومة)','Blows per face (information)'],[['50','50','50'],['35','35','35'],['75','75','75']])].concat(limF('N')),
 tables:[{id:'sp',title:['العينات (قطر 101.6 مم)','Specimens (101.6 mm diameter)'],cols:[tcol('id',['العينة','Specimen']),ncol('st',['الثبات المقاس','Measured stability'],'N',{min:0}),ncol('h',['السماكة','Thickness'],'mm',{min:25.4,max:76.2}),ncol('fl',['الانسياب','Flow'],'0.01 in',{min:0})],rows:3}],
 calc(d,R){
  const rows=rowsOK(d,'sp',['st','h','fl']);if(!rows.length)return R.err('أدخل عينة واحدة على الأقل','Enter at least one specimen');
  const out=[];
  rows.forEach(r=>{const st=N(r.raw.st),h=N(r.raw.h),fl=N(r.raw.fl);
   if(!ok(st)||!ok(h)){R.err('الصف {row}: أدخل الثبات المقاس والسماكة','Row {row}: enter the measured stability and thickness',{row:r.i+1});return}
   const ratio=ratioOf(h);
   if(!ok(ratio))return R.err('الصف {row}: السماكة خارج مدى جدول 1 (25.4–76.2 مم)','Row {row}: thickness outside Table 1 (25.4-76.2 mm)',{row:r.i+1});
   const corr=st*ratio,rep=MH.roundTo(corr,50);
   out.push({id:r.raw.id||r.i+1,st,h,ratio,corr,rep,fl:ok(fl)?fl:NaN});
   R.step('Specimen '+(r.raw.id||r.i+1)+': ratio('+fmt(h,1)+' mm) = '+fmt(ratio,2)+' (Table 1, interpolated between listed thicknesses); corrected stability = '+fmt(st,0)+' x '+fmt(ratio,2)+' = '+fmt(corr,0)+' N -> reported '+fmt(rep,0)+' N');
   if(h<61||h>66)R.warn('العينة {id}: السماكة {h} مم خارج 63.5±2.5 مم (7.1)؛ التصحيح مطبق وأهلية القالب المخبري على المعمل','Specimen {id}: thickness {h} mm outside 63.5 +/- 2.5 mm (7.1); the correction is applied and lab-mold eligibility is the laboratory call',{id:r.raw.id||r.i+1,h:fmt(h,1)})});
  if(R.errors.length)return;
  if(out.length<3)R.warn('عدد العينات {n} أقل من ثلاثة؛ D6927 6.1 يشترط ثلاث عينات على الأقل لكل خلطة','Specimen count {n} is below three; D6927 6.1 requires a minimum of three specimens per mixture',{n:out.length});
  R.tab('نتائج العينات','Specimen results',[['العينة','Specimen'],['الثبات المقاس','Measured'],['معامل التصحيح','Ratio'],['الثبات المصحح','Corrected'],['مقرَّب 50 N','Rounded 50 N'],['الانسياب 0.01in','Flow 0.01 in']],
   out.map(o=>[o.id,o.st,o.ratio,o.corr,o.rep,ok(o.fl)?o.fl:'—']),[0,0,2,0,0,1]);
  const mc=mean(out.map(o=>o.corr)),mcr=MH.roundTo(mc,50);
  R.kpi('متوسط الثبات المصحح','Mean corrected stability',mcr,'N',0,1);
  R.step('Mean corrected stability = '+out.map(o=>fmt(o.corr,0)).join(' + ')+' / '+out.length+' = '+fmt(mc,0)+' N -> reported '+fmt(mcr,0)+' N (8.1.5, nearest 50 N)');
  const fls=out.map(o=>o.fl).filter(ok);
  if(fls.length){const mf=mean(fls);R.kpi('متوسط الانسياب','Mean flow',mf,'0.01 in',1);R.kpi('متوسط الانسياب','Mean flow',mf*0.25,'mm',2);
   R.check('الانسياب (0.25 مم)','Flow (0.25 mm)',mf,d.f.fmin,d.f.fmax,'0.01 in',1)}
  R.check('الثبات المصحح','Corrected stability',mcr,d.f.lmin,d.f.lmax,'N',0);
  R.assumeT('معامل التصحيح يُستكمل خطياً بين سماكات جدول 1 المدرجة؛ عند السماكات المدرجة تماماً تُستخدم قيمة الجدول نفسها','The correlation factor is linearly interpolated between the listed Table 1 thicknesses; at a listed thickness the table value itself is used');
  R.eq('corrected stability = measured stability x correlation ratio (D6927-22 Table 1)','flow recorded at peak load, units 0.01 in. = 0.25 mm (D6927-22 6.5)');
  R.src(SRC.marshall)},
 ex:{f:{blows:'50',lmin:'5338',lmax:''},t:{sp:[{id:'1',st:'11500',h:'63.2',fl:'11'},{id:'2',st:'11800',h:'64.1',fl:'12'},{id:'3',st:'11650',h:'63.7',fl:'11'}]}}});

/* ================= Bulk specific gravity Gmb (D2726 / T166) ================= */
MH.def({id:'gmb',grp:'a_test',std:'ASTM D2726 / AASHTO T166',ed:'D2726-19 (full free text) + T166 (INDOT full text)',
 verify:['المعادلة وحد الامتصاص 2% وكثافة الماء 997.0 وقواعد التقرير مطابقة للنص الكامل المجاني ASTM D2726-19 ولـ AASHTO T166','Equation, the 2 % absorption limit, the 997.0 water density and the report rules checked against the full free ASTM D2726-19 text and AASHTO T166'],
 name:['الكثافة النوعية الحجمية للقالب المدموق','Bulk specific gravity of compacted mix (Gmb)'],
 desc:['حساب Gmb من الوزن الجاف والمشبع سطحي الجفاف والمغمور، مع فحص الامتصاص واتساق العينات المكررة.','Gmb from dry, SSD and immersed masses, with the absorption check and replicate agreement.'],
 about:['الطريقة A: توزن العينة جافة A ثم مغمورة 3–5 دقائق في ماء 25±1°م C (10–15 دقيقة إن اختلفت حرارة العينة عن الحمام أكثر من 2°م) ثم سطحية الجفاف B خلال 15 ثانية من إخراجها؛ Gmb = A/(B−C) لثلاث خانات. امتصاص الماء الحجمي (B−A)/(B−C)×100 يجب ألا يتجاوز 2% وإلا استخدمت طريقة أخرى (D1188/D6752). ثباتات D6927 تشترط اتفاق Gmb للعينات المكررة عند نفس النسبة ضمن 0.020 من المتوسط.','Method A: weigh the specimen dry A, after 3-5 min in 25 +/- 1 C water C (10-15 min if its temperature differs from the bath by more than 2 C), and surface-dry B within 15 s of removal; Gmb = A/(B-C) to three decimals. Water absorption by volume (B-A)/(B-C) x 100 must not exceed 2 %, otherwise another method applies (D1188/D6752). D6927 requires replicate Gmb at the same binder content to agree within 0.020 of the mean.'],
 steps:[['جفف العينة لوزن ثابت وبرّدها ثم زنها (A)','Dry the specimen to constant mass, cool and weigh (A)'],['اغمرها 3–5 دقائق في ماء 25±1°م وزنها مغمورة (C)','Immerse 3-5 min in 25 +/- 1 C water and weigh immersed (C)'],['جفف السطح بمنشفة مبللة سريعاً وزنها (B)','Blot the surface quickly with a damp towel and weigh (B)']],
 fields:[f('Tw',['حرارة حمام الماء عند الوزن المغمور (°م، درجة صحيحة 10–30، اختياري؛ فارغ = 25)','Water-bath temperature at the immersed weighing (whole C, 10-30, optional; blank = 25)'],'°C',{min:10,max:30})].concat(limF('')),
 tables:[{id:'sp',title:['العينات','Specimens'],cols:[tcol('id',['العينة','Specimen']),ncol('A',['جافة A','Dry A'],'g',{min:0}),ncol('B',['مشبعة سطحية B','SSD B'],'g',{min:0}),ncol('C',['مغمورة C','In water C'],'g',{min:0})],rows:3}],
 calc(d,R){
  const rows=rowsOK(d,'sp',['A','B','C']);if(!rows.length)return R.err('أدخل عينة واحدة على الأقل','Enter at least one specimen');
  const out=[];
  const KT={10:1.002661,11:1.002567,12:1.002458,13:1.002338,14:1.002204,15:1.002060,16:1.001903,17:1.001734,18:1.001555,19:1.001364,20:1.001162,21:1.000950,22:1.000728,23:1.000495,24:1.000253,25:1.000000,26:0.999738,27:0.999467,28:0.999187,29:0.998898,30:0.998599},twRaw=d.f.Tw,hasTw=twRaw!==''&&twRaw!=null,Tw=N(twRaw);let Kf=1;
  if(hasTw){if(!ok(Tw)||Tw!==Math.round(Tw)||!(Tw in KT))return R.err('حرارة الحمام تُدخل درجة صحيحة من 10 إلى 30 °م (جدول 1)','Water-bath temperature must be a whole degree from 10 to 30 C (Table 1)');
   Kf=KT[Tw];R.step('Temperature factor K from D2726-00 Table 1 at '+Tw+' C = '+Kf+' (Eq 2: Gmb at 25 C = K x Gmb measured at the bath temperature)');
   R.assumeT('طُبق معامل K من جدول 1 في D2726-00 (نص المستخدم) على Gmb','K from D2726-00 Table 1 (the user-supplied text) was applied to Gmb');
   if(Math.abs(25-Tw)>3)R.warn('فرق حرارة الحمام عن 25°م أكبر من 3°م: بند 10.2.1 يطلب تصحيح كتلة الماء المزاح بالمعادلة 3 (ΔT×Ks×(B−C)، Ks = 6×10⁻⁵) ولم يُطبق لأن النص لا يحدد كيف يُضاف؛ تحتاج تحقق','Bath differs from 25 C by more than 3 C: 10.2.1 requires a correction to the displaced-water mass (Eq 3: dT x Ks x (B-C), Ks = 6e-5); not applied because the supplied text does not say how it is combined; verify')}
  rows.forEach(r=>{const A=N(r.raw.A),B=N(r.raw.B),C=N(r.raw.C);
   if(!ok(A)||!ok(B)||!ok(C)){R.err('الصف {row}: أكمل الأوزان الثلاثة','Row {row}: complete the three masses',{row:r.i+1});return}
   if(B<=C)return R.err('الصف {row}: يجب B أكبر من C','Row {row}: B must exceed C',{row:r.i+1});
   if(B<A)R.warn('الصف {row}: B أقل من A؛ راجع التوزين','Row {row}: B below A; check the weighing',{row:r.i+1});
   const g=A/(B-C)*Kf,ab=(B-A)/(B-C)*100,den=g*GW;
   out.push({id:r.raw.id||r.i+1,g,ab,den});
   R.step('Specimen '+(r.raw.id||r.i+1)+': Gmb = A/(B-C) = '+fmt(A,1)+'/('+fmt(B,1)+' - '+fmt(C,1)+') = '+fmt(g,4)+' -> '+fmt(g,3)+'; absorbed water = ('+fmt(B,1)+' - '+fmt(A,1)+')/('+fmt(B,1)+' - '+fmt(C,1)+') x 100 = '+fmt(ab,2)+' % -> reported '+fmt(ab,1)+' % (12.1.5)');
   if(ab>2)R.warn('العينة {id}: الامتصاص {a}% يتجاوز 2%؛ استخدم D1188 أو D6752 (T166)','Specimen {id}: absorption {a} % exceeds 2 %; use D1188 or D6752 (T166)',{id:r.raw.id||r.i+1,a:fmt(ab,2)})});
  if(R.errors.length)return;
  if(out.length<3)R.warn('عدد العينات {n} أقل من ثلاثة؛ D6927 6.1 يشترط ثلاث عينات على الأقل لكل خلطة','Specimen count {n} is below three; D6927 6.1 requires a minimum of three specimens per mixture',{n:out.length});
  R.tab('نتائج العينات','Specimen results',[['العينة','Specimen'],['Gmb','Gmb'],['الكثافة','Density'],['الامتصاص %','Absorption %']],
   out.map(o=>[o.id,o.g,o.den,ok(o.ab)?+MH.fx(o.ab,1):o.ab]),[0,3,0,1]);
  const m=mean(out.map(o=>o.g));
  R.kpi('متوسط Gmb','Mean Gmb',m,'',3,1);
  R.kpi('متوسط الكثافة','Mean density',m*GW,'kg/m³',0);
  if(out.length>1){const dv=Math.max(...out.map(o=>Math.abs(o.g-m)));
   R.step('Replicate agreement: max deviation from the mean = '+fmt(dv,4)+' (D6927 6.2 / D6926: replicate specimens at the same binder content shall agree within 0.020 of the mean)');
   if(dv>0.020)R.warn('انحراف عينة عن المتوسط {r} يتجاوز 0.020 (D6927 6.2 / D6926)؛ راجع القياسات','A specimen deviates from the mean by {r}, beyond 0.020 (D6927 6.2 / D6926); review the measurements',{r:fmt(dv,4)})}
  R.check('Gmb','Gmb',m,d.f.lmin,d.f.lmax,'',3);
  R.eq('Gmb = A / (B - C)  (D2726 11.1 / T166 Method A, reported to 0.001)','absorption % = (B - A)/(B - C) x 100 (limit 2.0 %, D2726 11.3/11.4, reported to 0.1 %)','density = Gmb x '+GW+' kg/m3 (water at 25 C, D2726 11.2)');
  R.src(SRC.gmb)},
 ex:{f:{lmin:'',lmax:''},t:{sp:[{id:'1',A:'1235.2',B:'1241.8',C:'715.6'},{id:'2',A:'1233.9',B:'1240.5',C:'714.2'},{id:'3',A:'1236.0',B:'1242.3',C:'716.0'}]}}});

/* ================= Maximum theoretical specific gravity Gmm (D2041 / T209) ================= */
MH.def({id:'gmm',grp:'a_test',std:'ASTM D2041 / AASHTO T209',ed:'D2041-19 (full free text) + T209 WAQTC FOP 2025 (WSDOT full text)',
 verify:['معادلتا الوعاء والمطار والتقرير لثلاث خانات والمتوسط الموزون للأجزاء مطابقة للنصين الكاملين المجانيين ASTM D2041-19 وWAQTC FOP T209','Bowl and flask equations, third-decimal reporting and the weighted average for portions checked against both full free texts: ASTM D2041-19 and WAQTC FOP T209'],
 name:['الكثافة النوعية القصوى النظرية (رايس)','Maximum theoretical specific gravity (Rice, Gmm)'],
 desc:['حساب Gmm بطريقة الوعاء في الماء أو بالمطار القياسي بعد التفريغ الهوائي، لعينة واحدة أو عينات مكررة.','Gmm by the water-bowl or pycnometer method after vacuum de-airing, for one or more replicate samples.'],
 about:['تُفكك العينة وتُفرَّغ هوائياً (ضغط متبقٍ 4.0±0.6 kPa أي 30±5 mmHg لمدة 15±1 دقيقة؛ الجهاز قادر على 3.4 kPa) ثم تُوزن: طريقة الوعاء Gmm = A/(A + B − C) حيث B وزن الوعاء المغمور وC وزن الوعاء مع العينة مغمورين؛ للخلطات المحتوية ركاماً غير متغلف تُستخدم كتلة السطح الجاف ASSD بدلاً من A. طريقة المطار Gmm = A/(A + D − E) حيث D كتلة المطار مملوءاً ماء عند 25°م وE كتلته مع العينة. يُسجل Gmm لثلاث خانات والكثافة لأقرب 1 kg/m³.','The sample is separated and vacuum de-aired (4.0 +/- 0.6 kPa / 30 +/- 5 mmHg residual, 15 +/- 1 min; apparatus capable of 3.4 kPa), then weighed: bowl method Gmm = A/(A + B - C) with B the submerged bowl mass and C the submerged bowl-plus-sample mass; for mixes with uncoated aggregate the SSD mass ASSD replaces A. Pycnometer method Gmm = A/(A + D - E) with D the flask-plus-water mass at 25 C and E the flask-plus-water-plus-sample mass. Gmm is reported to 0.001 and density to 1 kg/m3.'],
 steps:[['فكك العينة وجففها أو سجّل كتلة السطح الجاف للركام غير المتغلف','Separate the sample and dry it, or record the SSD mass for uncoated aggregate'],['فرّغ الهواء حتى ضغط متبقٍ 4.0±0.6 kPa (30±5 mmHg) لمدة 15±1 دقيقة مع الرج','Apply vacuum to 4.0 +/- 0.6 kPa (30 +/- 5 mmHg) residual for 15 +/- 1 min with agitation'],['زن بالوعاء المغمور أو أكمل المطار بالماء وزن عند 25±1°م','Weigh in the submerged bowl, or fill the pycnometer and weigh at 25 +/- 1 C']],
 fields:[sel('meth',['الطريقة','Method'],[['bowl','وعاء في الماء (عينة جافة)','Bowl in water (dry sample)'],['bowls','وعاء في الماء (سطح جاف SSD، ركام غير متغلف)','Bowl in water (SSD, uncoated aggregate)'],['pyc','مطار/قارورة حجمية (عينة جافة)','Pycnometer / volumetric flask (dry sample)'],['pycs','مطار/قارورة حجمية (SSD)','Pycnometer / volumetric flask (SSD)']])].concat(limF('')),
 tables:[{id:'sp',title:['العينات','Samples'],cols:[tcol('id',['العينة','Sample']),ncol('A',['كتلة العينة A (أو ASSD)','Sample mass A (or ASSD)'],'g',{min:0}),ncol('B',['الوعاء مغمور B / المطار+ماء D','Bowl in water B / flask+water D'],'g',{min:0}),ncol('C',['الوعاء+العينة مغمورين C / المطار+ماء+عينة E','Bowl+sample in water C / flask+water+sample E'],'g',{min:0})],rows:2}],
 calc(d,R){
  const rows=rowsOK(d,'sp',['A','B','C']);if(!rows.length)return R.err('أدخل عينة واحدة على الأقل','Enter at least one sample');
  const pyc=d.f.meth==='pyc'||d.f.meth==='pycs';
  const out=[];
  rows.forEach(r=>{const A=N(r.raw.A),B=N(r.raw.B),C=N(r.raw.C);
   if(!ok(A)||!ok(B)||!ok(C)){R.err('الصف {row}: أكمل الكتل الثلاث','Row {row}: complete the three masses',{row:r.i+1});return}
   const den=A+B-C;
   if(den<=0)return R.err('الصف {row}: المقام غير موجب؛ راجع الكتل','Row {row}: non-positive denominator; check the masses',{row:r.i+1});
   const g=A/(A+B-C),dn=g*GW;
   out.push({id:r.raw.id||r.i+1,g,dn});
   R.step('Sample '+(r.raw.id||r.i+1)+': Gmm = A/(A + B - C) = '+fmt(A,1)+'/('+fmt(A,1)+' + '+fmt(B,1)+' - '+fmt(C,1)+') = '+fmt(g,4)+' -> '+fmt(g,3)+'; density = '+fmt(dn,1)+' -> '+fmt(MH.round(dn,0),0)+' kg/m3')});
  if(R.errors.length)return;
  R.tab('نتائج العينات','Sample results',[['العينة','Sample'],['Gmm','Gmm'],['الكثافة القصوى','Max density']],out.map(o=>[o.id,o.g,o.dn]),[0,3,0]);
  const m=mean(out.map(o=>o.g));
  R.kpi('متوسط Gmm','Mean Gmm',m,'',3,1);
  R.kpi('الكثافة القصوى','Maximum density',MH.round(m*GW,0),'kg/m³',0);
  if(out.length>1){const rg=Math.max(...out.map(o=>o.g))-Math.min(...out.map(o=>o.g));
   R.step('Replicate variation = '+fmt(rg,4)+' (WAQTC T209: replicate results must not vary by more than 0.013)');
   if(rg>0.013)R.warn('تباين العينات المكررة {r} يتجاوز 0.013 (WAQTC T209)؛ لا تُستخدم النتائج معاً','Replicate variation {r} exceeds 0.013 (WAQTC T209); the results must not be used together',{r:fmt(rg,4)});
   let sa=0,sg=0;out.forEach((o,i)=>{const A=N(rowsOK(d,'sp',['A','B','C'])[i].raw.A);sa+=A;sg+=A*o.g});
   R.kpi('متوسط Gmm موزون بالكتلة الجافة (لأجزاء عينة واحدة)','Mass-weighted Gmm (portions of one sample)',sg/sa,'',3);
   R.step('Gmm(avg) = sum(Ax x Gmmx)/sum(Ax) = '+fmt(sg/sa,4)+' (WAQTC T209, for large samples tested a portion at a time)')}
  R.check('Gmm','Gmm',m,d.f.lmin,d.f.lmax,'',3);
  R.eq(pyc?'Gmm = A/(A + D - E)  (T209 pycnometer / volumetric flask)':'Gmm = A/(A + B - C)  (T209 bowl in water)','density = Gmm x '+GW+' kg/m3 (water at 25 C), reported to 1 kg/m3');
  R.src(SRC.gmm)},
 ex:{f:{meth:'bowl',lmin:'',lmax:''},t:{sp:[{id:'1',A:'1432.7',B:'286.3',C:'1134.9'},{id:'2',A:'1434.2',B:'286.3',C:'1134.9'}]}}});

/* ================= Volumetrics: air voids, VMA, VFA ================= */
MH.def({id:'vol',grp:'a_test',std:'ASTM D3203 (air voids)',ed:'D3203-11 (full free text) + McAsphalt manual + Alberta TLT-301',
 verify:['معادلة الفراغات الهوائية مطابقة للنص الكامل المجاني ASTM D3203-11 (Va = 100(1 − Gmb/Gmm))، وVMA وVFA وGsb مطابقة لدليل McAsphalt المجاني ولـ Alberta TLT-301 (03) 8.2','Air-voids equation checked against the full free ASTM D3203-11 text (Va = 100(1 - Gmb/Gmm)); VMA, VFA and blend-Gsb equations checked against the free McAsphalt manual and Alberta TLT-301 (03) 8.2'],
 name:['الفراغات الهوائية وVMA وVFA','Air voids, VMA and VFA'],
 desc:['حساب نسب الفراغات من Gmb وGmm وGsb ونسبة البيتومين، مع دمج كثافات مكونات الركام عند الحاجة.','Void ratios from Gmb, Gmm, Gsb and binder content, with blend-Gsb combining when needed.'],
 about:['Va = 100×(Gmm−Gmb)/Gmm؛ VMA = 100 − (Gmb×Ps)/Gsb حيث Ps نسبة الركام من كتلة الخلطة الكلية (100 − Pb عندما تكون Pb نسبة من كتلة الخلطة)؛ VFA = 100×(VMA−Va)/VMA. عند اختلاف كثافات مكونات الركام: Gsb = ΣPi / Σ(Pi/Gi).','Va = 100 x (Gmm - Gmb)/Gmm; VMA = 100 - (Gmb x Ps)/Gsb with Ps the aggregate % of total mix mass (100 - Pb when Pb is % of total mix); VFA = 100 x (VMA - Va)/VMA. With different aggregate specific gravities: Gsb = sum(Pi) / sum(Pi/Gi).'],
 steps:[['حدد Gmb (D2726/T166) وGmm (D2041/T209)','Determine Gmb (D2726/T166) and Gmm (D2041/T209)'],['احسب Gsb لخليط الركام أو أدخله من المعمل','Compute the blend Gsb or enter it from the laboratory'],['أدخل نسبة البيتومين وحدد أساسها (من كتلة الخلطة أو من كتلة الركام)','Enter the binder content and its basis (of total mix or of aggregate)']],
 fields:[f('Gmb',['Gmb للقالب المدموق','Compacted-specimen Gmb'],'-',{req:1,min:1,max:3.5}),
  f('Gmm',['Gmm القصوى النظرية','Maximum theoretical Gmm'],'-',{req:1,min:1,max:3.5}),
  sel('basis',['أساس نسبة البيتومين','Binder content basis'],[['mix','% من كتلة الخلطة الكلية','% of total mix mass'],['agg','% من كتلة الركام','% of aggregate mass']]),
  f('Pb',['نسبة البيتومين Pb','Binder content Pb'],'%',{req:1,min:0,max:15}),
  f('Gsb',['Gsb للركام (اتركه فارغاً لحسابه من جدول المكونات)','Aggregate Gsb (leave blank to compute from the blend table)'],'-',{min:1,max:3.5})].concat(limF('%')),
 tables:[{id:'bl',title:['مكونات الركام (لحساب Gsb عند ترك الحقل فارغاً)','Aggregate fractions (for Gsb when the field is blank)'],cols:[tcol('id',['المكون','Fraction']),ncol('p',['النسبة من الركام','% of aggregate'],'%',{min:0,max:100}),ncol('g',['الكثافة النوعية الحجمية','Bulk SG'],'-',{min:1,max:3.5})],rows:3}],
 calc(d,R){
  const Gmb=N(d.f.Gmb),Gmm=N(d.f.Gmm),Pb0=N(d.f.Pb);
  if(![Gmb,Gmm,Pb0].every(ok))return R.err('أدخل Gmb وGmm ونسبة البيتومين','Enter Gmb, Gmm and the binder content');
  if(Gmm<Gmb)return R.err('Gmm أقل من Gmb؛ راجع القيم','Gmm is below Gmb; check the values');
  const Pb=d.f.basis==='agg'?100*Pb0/(100+Pb0):Pb0,Ps=100-Pb;
  if(d.f.basis==='agg')R.step('Pb as % of total mix = 100 x '+fmt(Pb0,2)+' / (100 + '+fmt(Pb0,2)+') = '+fmt(Pb,3)+' %');
  let Gsb=N(d.f.Gsb);
  if(!ok(Gsb)){
   const rows=rowsOK(d,'bl',['p','g']);
   if(!rows.length)return R.err('أدخل Gsb أو أكمل جدول المكونات','Enter Gsb or complete the blend table');
   let sp=0,sg=0;rows.forEach(r=>{const p=N(r.raw.p),g=N(r.raw.g);if(!ok(p)||!ok(g)||g<=0){R.err('الصف {row}: أكمل النسبة والكثافة','Row {row}: complete the % and the SG',{row:r.i+1});return}sp+=p;sg+=p/g});
   if(R.errors.length)return;
   if(Math.abs(sp-100)>0.5)R.warn('مجموع نسب المكونات {s}% بعيد عن 100%','The fractions sum to {s} %, away from 100 %',{s:fmt(sp,1)});
   Gsb=sp/sg;
   R.step('Gsb = sum(Pi) / sum(Pi/Gi) = '+fmt(sp,1)+' / '+fmt(sg,4)+' = '+fmt(Gsb,4)+' (McAsphalt manual)');
  }
  const Va=100*(Gmm-Gmb)/Gmm,VMA=100-(Gmb*Ps)/Gsb,VFA=ok(VMA)&&VMA>0?100*(VMA-Va)/VMA:NaN;
  R.step('Va = 100 x (Gmm - Gmb)/Gmm = 100 x ('+fmt(Gmm,3)+' - '+fmt(Gmb,3)+')/'+fmt(Gmm,3)+' = '+fmt(Va,2)+' %');
  R.step('VMA = 100 - (Gmb x Ps)/Gsb = 100 - ('+fmt(Gmb,3)+' x '+fmt(Ps,2)+')/'+fmt(Gsb,3)+' = '+fmt(VMA,2)+' %  (Ps = 100 - Pb = '+fmt(Ps,2)+' %)');
  R.step('VFA = 100 x (VMA - Va)/VMA = 100 x ('+fmt(VMA,2)+' - '+fmt(Va,2)+')/'+fmt(VMA,2)+' = '+fmt(VFA,1)+' %');
  R.kpi('الفراغات الهوائية Va','Air voids Va',Va,'%',2,1);
  R.kpi('فراغات الركام المعدني VMA','Voids in mineral aggregate VMA',VMA,'%',2);
  R.kpi('الفراغات المملوءة بالأسفلت VFA','Voids filled with asphalt VFA',VFA,'%',1);
  R.kpi('نسبة الدمك %Gmm','Percent of Gmm',100*Gmb/Gmm,'%',2);
  R.check('Va','Va',Va,d.f.lmin,d.f.lmax,'%',2);
  R.eq('Va = 100 x (1 - Gmb/Gmm)  (D3203-11)','VMA = 100 - (Gmb x Ps)/Gsb,  Ps = 100 - Pb (% of total mix)  (McAsphalt / TLT-301)','VFA = 100 x (VMA - Va)/VMA  (McAsphalt / TLT-301)','blend Gsb = sum(Pi) / sum(Pi/Gi)  (McAsphalt)');
  R.src(SRC.vol)},
 ex:{f:{Gmb:'2.350',Gmm:'2.450',basis:'mix',Pb:'5.0',Gsb:'2.650',lmin:'3',lmax:'5'},t:{bl:[]}}});

/* ================= Asphalt binder content (ignition T308 / extraction) ================= */
MH.def({id:'binder',grp:'a_test',std:'AASHTO T308 / ASTM D6307 (ignition) / ASTM D2172 (extraction)',ed:'T308 WAQTC FOP 2025 (WSDOT full text) + D6307-16 (your copy pages 1-3) + D6307-98 (your full 5-page copy: Method B Sections 11-15) + D2172-11/-01 (extraction fully verified against your -11 copy)',
 verify:['معادلة الحرق وفحص ثبات الكتلة 0.01% مطابقان للنص الكامل المجاني WAQTC FOP T308؛ معايرة معامل التصحيح (CF = فرق الفقد − P لثلاث عينات ومتوسطها) وقاعدة خفض الحرارة إلى 482°م عند تجاوز CF لـ 1.0% وجدول كتل العينات مطابقة لنسختك من D6307-16 (صفحات 1-3)، وإجراء الطريقة B ومعادلتاها (3) و(4) وقسم الدقة تحققت سطراً سطراً من نسختك الكاملة من D6307-98 (الأقسام 11-15)؛ وضع الاستخلاص مطابق تماماً لـ ASTM D2172: المعادلات 1-4 وتصحيح الرطوبة W2 والملاحظات 7 و13 تحققت سطراً سطراً من نسختك من D2172-11 ومطابقتها للنص الكامل المجاني لـ -01','The ignition equation and the 0.01 % constant-mass check match the full free WAQTC FOP T308 text; the correction-factor calibration (CF = burn-off difference - P for three samples, averaged), the 482 C rule when CF exceeds 1.0 % and the sample-mass table match your D6307-16 copy (pages 1-3), and the Method B procedure, its Eqs (3) and (4) and the precision section were verified line by line against your full D6307-98 copy (Sections 11-15); the extraction mode fully matches ASTM D2172: Eqs 1-4, the W2 moisture correction and Notes 7 and 13 verified line by line against your D2172-11 copy and the full free -01 text'],
 name:['محتوى البيتومين في الخلطة','Asphalt binder content'],
 desc:['نسبة البيتومين بفرن الحرق مع معامل التصحيح وفحص ثبات الكتلة، أو بالاستخلاص بالمذيب مع تصحيح الرطوبة والغرامات المعدنية (D2172).','Binder content by the ignition oven with the correction factor and constant-mass check, or by solvent extraction with the moisture and mineral-matter corrections (D2172).'],
 about:['فرن الحرق (T308 الطريقة B بميزان خارجي): تُحرق العينة حتى ثبات الكتلة — تغير أقل من 0.01% بين حرقتين متتاليتين (يجوز 0.02% بموافقة الجهة للركام سريع الفقد) — ثم Pb = (Mi − Mf)/Mi × 100 − MC − Cf حيث MC رطوبة العينة المرافقة وCf معامل تصحيح الركام للخلطة. الاستخلاص بالمذيب (D2172-01 القسم 12، المعادلة 4): Pb = [(W1 − W2) − (W3 + W4)]/(W1 − W2) × 100 حيث W1 كتلة جزء الاختبار، W2 كتلة الماء فيه = نسبة الرطوبة (9.1، طريقة D1461) × W1، W3 كتلة الركام المستخلص الجاف، W4 كتلة الغرامات المعدنية في المستخلص وتُحدد بإحدى ثلاث طرق: التفحيم (11.6.1) W4 = G×V1/(V1 − V2)، الطرد المركزي (11.6.2) بقياس W4 مباشرة، أو الحجمية (11.6.3) M3 = K(M2 − G3×V1e) مع K = G2/(G2 − G3) وV1e = Vf − (Mc − M2)/G1 وM2 = (W1 − W2) − W3. عند عدم استخدام حلقات ترشيح عديمة الرماد تُضاف زيادة كتلة حلقة اللباد إلى W4 (ملاحظة 6 في -01؛ ملاحظة 7 في -11). يجوز إهمال W4 لمراقبة المصنع فقط (ملاحظة 13). نتيجة الاستخلاص تُعبَّر كنسبة من الخلطة الخالية من الرطوبة.','Ignition oven (T308 Method B, external balance): burn to constant mass - change below 0.01 % between successive burns (0.02 % allowed by the agency for loss-prone aggregate) - then Pb = (Mi - Mf)/Mi x 100 - MC - Cf, with MC the companion-sample moisture and Cf the aggregate correction factor for the mix. Solvent extraction (D2172-01 Section 12, Eq 4): Pb = [(W1 - W2) - (W3 + W4)]/(W1 - W2) x 100, with W1 the test portion mass, W2 the water mass in it = moisture percent (9.1, D1461 method) x W1, W3 the dry extracted aggregate mass, and W4 the mineral matter in the extract determined by one of three methods: ashing (11.6.1) W4 = G x V1/(V1 - V2), centrifuge (11.6.2) measured directly, or volumetric (11.6.3) M3 = K(M2 - G3 x V1e) with K = G2/(G2 - G3), V1e = Vf - (Mc - M2)/G1 and M2 = (W1 - W2) - W3. When ashless filter rings are not used, add the felt-ring mass gain to W4 (-01 Note 6; -11 Note 7). W4 may be omitted for plant control only (Note 13). The extraction result is reported on a moisture-free mixture basis.'],
 steps:[['الطريقة B (D6307-98 13.7-13.15): سخّن العينة عند 540±5°م ≥ 45 دقيقة، برّدها ≥ 10 دقائق، زن (MA)، أعدها للفرن ≥ 15 دقيقة، برّد ≥ 10 دقائق وزن، وكرر حتى لا يتجاوز التغير 0.01% من الكتلة الابتدائية MB','Method B (D6307-98 13.7-13.15): heat the sample at 540 +/- 5 C for at least 45 min, cool at least 10 min, weigh (MA), return to the furnace for at least 15 min, cool at least 10 min and weigh, and repeat until the change is not over 0.01 % of the initial mass MB'],['جفف العينة أو حدد رطوبتها (T329 / D1461)؛ وكتلة عينة الحرق لا تقل عن جدول 1 في D6307 (0.5 كجم لركام 4.75 مم حتى 4 كجم لركام 37.5 مم؛ 2 كجم لركام 19 مم)','Dry the sample or determine its moisture (T329 / D1461); the ignition sample mass must meet the D6307 Table 1 minimum (0.5 kg for 4.75 mm NMAS up to 4 kg for 37.5 mm; 2 kg for 19 mm)'],['للحرق: حدد Cf بحرق ثلاث عينات معايرة (D6307 9.7) أو أدخل قيمة الجهة، ثم احرق عند 540±5°م حتى ثبات الكتلة (تغير ≤ 0.01%)','Ignition: determine Cf by burning three calibration samples (D6307 9.7) or enter the agency value, then burn at 540 +/- 5 C to constant mass (change <= 0.01 %)'],['للاستخلاص: استخلص بالمذيب وجفف الركام حتى ثبات الكتلة وزنه (W3)','Extraction: extract with solvent, dry the aggregate to constant mass and weigh it (W3)'],['للاستخلاص: حدد الغرامات المعدنية W4 بالتفحيم أو الطرد المركزي أو الحجمية (أو أهملها لمراقبة المصنع فقط)','Extraction: determine the mineral matter W4 by ashing, centrifuge, or the volumetric method (or omit it for plant control only)']],
 fields:[sel('meth',['الطريقة','Method'],[['ign','فرن الحرق (T308)','Ignition oven (T308)'],['ext','الاستخلاص بالمذيب (D2172)','Solvent extraction (D2172)']]),
  f('Mi',['كتلة العينة الابتدائية Mi / جزء الاختبار W1','Initial sample mass Mi / test portion W1'],'g',{req:1,min:0}),
  f('Mf',['كتلة العينة بعد الحرق Mf (وضع الحرق)','Sample mass after burn Mf (ignition mode)'],'g',{min:0,pos:1}),
  f('MC',['رطوبة العينة المرافقة MC (0 إن جُففت)','Companion moisture MC (0 if oven-dried)'],'%',{min:0,def:'0'}),
  f('Cf',['معامل تصحيح الركام Cf (يُحسب من جدول المعايرة إن مُلئ)','Aggregate correction factor Cf (computed from the calibration table when filled)'],'%',{def:'0'}),
  f('wm',['رطوبة الخلطة % بطريقة D1461 (وضع الاستخلاص، 0 إن كانت جافة)','Mix moisture % by D1461 (extraction mode, 0 if dry)'],'%',{min:0,def:'0'}),
  f('W3',['كتلة الركام المستخلص الجاف W3 (وضع الاستخلاص)','Dry extracted aggregate mass W3 (extraction mode)'],'g',{min:0,pos:1}),
  sel('w4m',['طريقة تحديد الغرامات المعدنية في المستخلص W4 (وضع الاستخلاص)','Mineral-matter-in-extract W4 method (extraction mode)'],[['ash','التفحيم 11.6.1','Ashing 11.6.1'],['cen','الطرد المركزي 11.6.2 (W4 مباشرة)','Centrifuge 11.6.2 (direct W4)'],['vol','الحجمية 11.6.3','Volumetric 11.6.3'],['none','بدون (مراقبة مصنع فقط، ملاحظة 13)','None (plant control only, Note 13)']]),
  f('G',['التفحيم: كتلة الرماد في الجزء المأخوذ G','Ashing: ash in aliquot G'],'g',{min:0}),
  f('V1',['التفحيم: الحجم الكلي للمستخلص V1','Ashing: total extract volume V1'],'mL',{min:0,pos:1}),
  f('V2',['التفحيم: الحجم بعد سحب الجزء V2','Ashing: volume after aliquot removed V2'],'mL',{min:0,pos:1}),
  f('W4',['الطرد المركزي: الغرامات المعدنية المقاسة W4','Centrifuge: measured mineral matter W4'],'g',{min:0}),
  f('G1',['الحجمية: الثقل النوعي للمذيب G1 (D2111)','Volumetric: solvent sp gr G1 (D2111)'],'',{min:0,pos:1}),
  f('G2',['الحجمية: الثقل النوعي للغرامات G2 (C128)','Volumetric: fines sp gr G2 (C128)'],'',{min:0,pos:1}),
  f('G3',['الحجمية: الثقل النوعي للبيتومين G3 (D70)','Volumetric: asphalt sp gr G3 (D70)'],'',{min:0,pos:1}),
  f('Vf',['الحجمية: حجم القارورة المعايرة','Volumetric: calibrated flask volume'],'mL',{min:0,pos:1}),
  f('Mc',['الحجمية: كتلة محتويات القارورة (مستخلص + مذيب تكملة)','Volumetric: mass of flask contents (extract + solvent fill)'],'g',{min:0,pos:1}),
  f('W4x',['غرامات إضافية تُضاف لـ W4 (زيادة كتلة حلقة اللباد، ملاحظة 6 في -01؛ اختياري)','Extra fines added to W4 (felt filter-ring gain, -01 Note 6; optional)'],'g',{min:0,def:'0'})].concat(limF('%')),
 tables:[{id:'cm',title:['فحص ثبات الكتلة (وضع الحرق): أوزان متتابعة','Constant-mass check (ignition mode): successive masses'],cols:[tcol('id',['القراءة','Reading']),ncol('m',['الكتلة بعد الحرق','Mass after burn'],'g',{min:0})],rows:2},
  {id:'cf',title:['معايرة معامل التصحيح (D6307 9.13): ثلاث عينات لكل نوع خلطة','Correction-factor calibration (D6307 9.13): three samples per mix type'],cols:[tcol('id',['العينة','Sample']),ncol('MI',['الكتلة قبل الحرق MI','Mass before ignition MI'],'g',{min:0}),ncol('ML',['الكتلة بعد الحرق ML','Mass after ignition ML'],'g',{min:0}),ncol('P',['نسبة البيتومين الفعلية P','Actual binder P'],'%',{min:0})],rows:3}],
 calc(d,R){
  const Mi=N(d.f.Mi);
  if(!ok(Mi)||Mi<=0)return R.err('أدخل الكتلة الابتدائية','Enter the initial mass');
  let Pb;
  if(d.f.meth==='ign'){
   const Mf=N(d.f.Mf),MC=ok(N(d.f.MC))?N(d.f.MC):0;
   let Cf=ok(N(d.f.Cf))?N(d.f.Cf):0;
   const cfr=rowsOK(d,'cf',['MI','ML','P']).filter(r=>ok(N(r.raw.MI))&&N(r.raw.MI)>0&&ok(N(r.raw.ML))&&ok(N(r.raw.P)));
   if(cfr.length){const cfs=[];
    cfr.forEach(r=>{const mi=N(r.raw.MI),ml=N(r.raw.ML),p=N(r.raw.P),cfv=(mi-ml)/mi*100-p;cfs.push(cfv);
     R.step('Calibration sample '+(r.raw.id||r.i+1)+': CF = ((MI - ML)/MI x 100) - P = (('+fmt(mi,1)+' - '+fmt(ml,1)+')/'+fmt(mi,1)+' x 100) - '+fmt(p,2)+' = '+fmt(cfv,2)+' %  (D6307-16 9.13, Eq 1)')});
    Cf=mean(cfs);
    R.step('Average CF = '+fmt(Cf,2)+' % over '+cfs.length+' sample(s)  (D6307-16 9.14)');
    if(cfs.length<3)R.warn('عينات المعايرة أقل من ثلاث؛ D6307 9.7 يشترط ثلاث عينات معايرة لكل نوع خلطة','Fewer than three calibration samples; D6307 9.7 requires three calibration samples for each mix type');
    if(Cf>1.0)R.warn('معامل التصحيح {c}% يتجاوز 1.0%؛ للفرن الحراري (convection) خفّض الحرارة إلى 482±5°م وأعد المعايرة واستخدم معامل 482°م حتى لو تجاوز 1.0% (D6307-16 9.15.1)','The calibration factor {c} % exceeds 1.0 %; for a convection furnace lower the temperature to 482 +/- 5 C, repeat the calibration, and use the 482 C factor even if it still exceeds 1.0 % (D6307-16 9.15.1)',{c:fmt(Cf,2)})}
   if(!ok(Mf))return R.err('أدخل الكتلة بعد الحرق','Enter the mass after burn');
   if(Mf>Mi)return R.err('الكتلة بعد الحرق أكبر من الابتدائية؛ راجع القيم','The post-burn mass exceeds the initial mass; check the values');
   const crows=rowsOK(d,'cm',['m']).map(r=>N(r.raw.m));
   if(crows.length>=2){const ch=(crows[crows.length-2]-crows[crows.length-1])/crows[crows.length-2]*100;
    R.step('Constant mass: %change = (Mp - Mn)/Mp x 100 = ('+fmt(crows[crows.length-2],1)+' - '+fmt(crows[crows.length-1],1)+')/'+fmt(crows[crows.length-2],1)+' x 100 = '+fmt(ch,3)+' % (limit 0.01 %)');
    if(ch>0.01)R.warn('ثبات الكتلة {c}% يتجاوز 0.01%؛ واصل الحرق أو تأكد من سماح الجهة بـ 0.02% (T308 ملاحظة 6)','Constant-mass change {c} % exceeds 0.01 %; continue burning or confirm the agency allows 0.02 % (T308 Note 6)',{c:fmt(ch,3)})}
   else R.warn('لم تُدخل قراءات ثبات الكتلة؛ T308 يشترط تغيراً ≤ 0.01% بين حرقتين','No constant-mass readings entered; T308 requires a change <= 0.01 % between successive burns');
   Pb=(Mi-Mf)/Mi*100-MC-Cf;
   R.step('Pb = (Mi - Mf)/Mi x 100 - MC - Cf = ('+fmt(Mi,1)+' - '+fmt(Mf,1)+')/'+fmt(Mi,1)+' x 100 - '+fmt(MC,2)+' - '+fmt(Cf,2)+' = '+fmt(Pb,2)+' %');
   R.eq('Pb = (Mi - Mf)/Mi x 100 - MC - Cf  (T308 Method B)','constant mass: %change = (Mp - Mn)/Mp x 100 <= 0.01 % (0.02 % by agency)');
   if(crows.length>=2){const chi=(crows[crows.length-2]-crows[crows.length-1])/Mi*100;R.step('D6307-98 13.14 basis: change as % of initial mass MB = ('+fmt(crows[crows.length-2],1)+' - '+fmt(crows[crows.length-1],1)+')/'+fmt(Mi,1)+' x 100 = '+fmt(chi,3)+' % (limit 0.01 %)')}
   R.note('توثيق: الطريقة B تحققت من نسختك الكاملة من ASTM D6307-98 (الأقسام 11-15): المعادلتان (3) و(4) مطابقتان، والإجراء 12.12-12.23 و13.7-13.15. ملاحظة دقة: بيانات الدقة (انحراف قياسي 0.04% داخل المعمل و0.06% بين المعامل) تخص الطريقة A فقط؛ دقة الطريقة B لم تُحدد في D6307-98 (القسم 15، ملاحظة 9). ملاحظة إصدار: نسخة 1998 تحدد 540±5°م فقط؛ قاعدة 482°م عند تجاوز CF لـ 1.0% من نسخة D6307-16','Documentation: Method B verified against your full ASTM D6307-98 copy (Sections 11-15): Eqs (3) and (4) match, procedure 12.12-12.23 and 13.7-13.15. Precision note: the precision data (0.04 % single-laboratory and 0.06 % multi-laboratory standard deviation) apply to Method A only; the precision of Method B has not been determined in D6307-98 (Section 15, Note 9). Edition note: the 1998 edition specifies 540 +/- 5 C only; the 482 C rule when CF exceeds 1.0 % comes from the D6307-16 copy');
   R.src(SRC.binder);
  }else{
   const W1=Mi;
   const wm=ok(N(d.f.wm))?N(d.f.wm):0;
   const W3=N(d.f.W3);
   if(!ok(W3))return R.err('أدخل كتلة الركام المستخلص W3','Enter the extracted aggregate mass W3');
   if(W3>W1)return R.err('كتلة الركام أكبر من كتلة الخلطة؛ راجع القيم','The aggregate mass exceeds the mix mass; check the values');
   const W2=wm/100*W1;
   R.step('W2 = moisture% x W1 = '+fmt(wm,2)+' % x '+fmt(W1,1)+' = '+fmt(W2,2)+' g  (D2172 9.2)');
   const W4x=ok(N(d.f.W4x))?N(d.f.W4x):0;
   const M2e=(W1-W2)-W3; /* mass of asphalt and fines in the extract */
   let W4=0;
   const w4m=d.f.w4m||'ash';
   if(w4m==='ash'){
    const G=N(d.f.G),V1=N(d.f.V1),V2=N(d.f.V2);
    if(!ok(G)||!ok(V1)||!ok(V2))return R.err('أدخل G وV1 وV2 لطريقة التفحيم','Enter G, V1 and V2 for the ashing method');
    if(V1<=V2)return R.err('يجب أن يكون الحجم الكلي V1 أكبر من الحجم بعد سحب الجزء V2','Total volume V1 must exceed the volume after the aliquot V2');
    W4=G*V1/(V1-V2);
    R.step('W4 = G x V1/(V1 - V2) = '+fmt(G,3)+' x '+fmt(V1,0)+'/('+fmt(V1,0)+' - '+fmt(V2,0)+') = '+fmt(W4,3)+' g  (D2172 11.6.1.2, ashing)');
    R.eq('W4 = G x V1/(V1 - V2)  (D2172-01 11.6.1.2, ashing)');
   }else if(w4m==='cen'){
    W4=N(d.f.W4);
    if(!ok(W4))return R.err('أدخل الغرامات المعدنية المقاسة W4','Enter the measured mineral matter W4');
    R.step('W4 = '+fmt(W4,3)+' g  (D2172 11.6.2, centrifuge, measured directly)');
    R.eq('W4 measured directly  (D2172-01 11.6.2, centrifuge)');
   }else if(w4m==='vol'){
    const G1=N(d.f.G1),G2=N(d.f.G2),G3=N(d.f.G3),Vf=N(d.f.Vf),Mc=N(d.f.Mc);
    if(!ok(G1)||!ok(G2)||!ok(G3)||!ok(Vf)||!ok(Mc))return R.err('أدخل G1 وG2 وG3 وحجم القارورة وكتلة محتوياتها للطريقة الحجمية','Enter G1, G2, G3, the flask volume and the mass of its contents for the volumetric method');
    if(G2<=G3)return R.err('يجب أن يكون الثقل النوعي للغرامات G2 أكبر من ثقل البيتومين G3','The fines sp gr G2 must exceed the asphalt sp gr G3');
    if(Mc<=M2e)return R.err('كتلة محتويات القارورة يجب أن تتجاوز كتلة البيتومين والغرامات M2 = '+fmt(M2e,1)+' g','The flask-contents mass must exceed the asphalt+fines mass M2 = '+fmt(M2e,1)+' g');
    const V1e=Vf-(Mc-M2e)/G1;
    if(V1e<=0||V1e>=Vf)return R.err('حجم البيتومين والغرامات المحسوب '+fmt(V1e,1)+' mL خارج حدود القارورة؛ راجع القيم','The computed asphalt+fines volume '+fmt(V1e,1)+' mL is outside the flask bounds; check the values');
    const K=G2/(G2-G3);
    W4=K*(M2e-G3*V1e);
    if(W4<0)return R.err('كتلة الغرامات المحسوبة سالبة؛ راجع الثقل النوعي والكتل','The computed fines mass is negative; check the specific gravities and masses');
    R.step('M2 = (W1 - W2) - W3 = '+fmt(M2e,1)+' g  (asphalt + fines in the extract)');
    R.step('V1 = Vf - (Mc - M2)/G1 = '+fmt(Vf,0)+' - ('+fmt(Mc,1)+' - '+fmt(M2e,1)+')/'+fmt(G1,3)+' = '+fmt(V1e,2)+' mL  (D2172 11.6.3.2)');
    R.step('K = G2/(G2 - G3) = '+fmt(G2,3)+'/('+fmt(G2,3)+' - '+fmt(G3,3)+') = '+fmt(K,4));
    R.step('W4 = M3 = K x (M2 - G3 x V1) = '+fmt(K,4)+' x ('+fmt(M2e,1)+' - '+fmt(G3,3)+' x '+fmt(V1e,2)+') = '+fmt(W4,3)+' g  (D2172 11.6.3.3, volumetric)');
    R.eq('V1 = Vf - (Mc - M2)/G1  (D2172-01 11.6.3.2)','W4 = K(M2 - G3 x V1),  K = G2/(G2 - G3)  (D2172-01 11.6.3.3, volumetric)');
   }else{
    R.warn('أُهملت الغرامات المعدنية W4؛ لا يجوز ذلك إلا لمراقبة بيتومين الخلطة أثناء الإنشاء (مراقبة المصنع) حسب ملاحظة 13 في D2172','Mineral matter W4 omitted; that is allowed only for paving-mixture bitumen control during construction (plant control), per D2172 Note 13');
    R.eq('W4 = 0  (D2172 Note 13, plant control only)');
   }
   if(W4x>0){W4+=W4x;R.step('W4 += '+fmt(W4x,3)+' g (felt filter-ring mass gain, D2172-11 Note 7 = -01 Note 6) -> W4 = '+fmt(W4,3)+' g')}
   if(W3+W4>W1-W2)return R.err('الركام + الغرامات أكبر من كتلة الخلطة الجافة؛ راجع القيم','Aggregate + fines exceed the moisture-free mix mass; check the values');
   Pb=((W1-W2)-(W3+W4))/(W1-W2)*100;
   R.step('Pb = [(W1 - W2) - (W3 + W4)]/(W1 - W2) x 100 = [('+fmt(W1,1)+' - '+fmt(W2,2)+') - ('+fmt(W3,1)+' + '+fmt(W4,3)+')]/('+fmt(W1,1)+' - '+fmt(W2,2)+') x 100 = '+fmt(Pb,2)+' %');
   R.step('Precision guidance (D2172-01 Sec 30): for aggregate absorption < 1.25 %, single-operator acceptable range of two results (d2s) is 0.59 % (centrifuge A and vacuum E) and 0.54 % (reflux B/C/D); multilaboratory d2s 0.59-0.65 %. For absorption > 2.5 %, single-operator d2s 0.85 (A), 0.54 (B/C/D), 0.76 (E); multilaboratory 1.05, 1.05, 0.82.');
   R.eq('Pb = [(W1 - W2) - (W3 + W4)]/(W1 - W2) x 100  (D2172 12.1, Eq 4 - identical in your -11 copy and the -01 full text)');
   R.src(SRC.binder);R.src(SRC.d2172)}
  R.kpi('نسبة البيتومين Pb','Binder content Pb',Pb,'%',2,1);
  R.check('Pb','Pb',Pb,d.f.lmin,d.f.lmax,'%',2);
  },
 ex:{f:{meth:'ign',Mi:'2361.2',Mf:'2222.7',MC:'0.04',Cf:'0.42',wm:'0.5',W3:'1880',w4m:'ash',G:'0.8',V1:'1000',V2:'900',W4:'8',G1:'1.327',G2:'2.700',G3:'1.030',Vf:'1000',Mc:'1301.03',W4x:'0',lmin:'',lmax:''},t:{cm:[{id:'1',m:'2222.9'},{id:'2',m:'2222.7'}]}}});

/* ================= Extracted-aggregate gradation ================= */
const SIEVES=[[37.5,'37.5'],[25,'25'],[19,'19'],[12.5,'12.5'],[9.5,'9.5'],[4.75,'4.75 (No.4)'],[2.36,'2.36 (No.8)'],[1.18,'1.18 (No.16)'],[0.6,'0.60 (No.30)'],[0.3,'0.30 (No.50)'],[0.15,'0.15 (No.100)'],[0.075,'0.075 (No.200)']];
MH.def({id:'grad',grp:'a_test',std:'AASHTO T11 / ASTM C136 (math)',ed:'T11 (INDOT full text) + aggregates sieve math',
 verify:['حساب النسب المارة مطابق للنمط المدقق في اختبارات الركام (C136) وغسل T11 مطابق للنص المجاني الكامل','The passing-percentage math matches the audited aggregates pattern (C136) and the T11 wash matches the full free text'],
 name:['التحليل المنخلي للركام المستخلص','Extracted aggregate gradation'],
 desc:['توزين منخلي للركام بعد الاستخلاص أو الحرق مع منحنى التدرج ومقارنة اختيارية بحدود لكل منخل.','Sieve weighing of the aggregate after extraction or ignition with the gradation curve and optional per-sieve limits.'],
 about:['تُوزن الكتل المحجوزة على المناخل وتُحسب النسبة المحجوزة والمارة التراكمية؛ يُضاف فقد الغسل (T11) للمار من منخل 0.075 مم. الحدود لكل منخل اختيارية وتُدخل من مواصفة المشروع.','Retained masses are weighed and per-sieve retained and cumulative passing percentages computed; the wash loss (T11) is added to the material passing the 0.075 mm sieve. Per-sieve limits are optional and come from the project specification.'],
 steps:[['جفف الركام المستخلص وزنه كاملاً','Dry the extracted aggregate and weigh it all'],['اغسل على منخل 0.075 مم عند الحاجة وسجل الفقد (T11)','Wash over the 0.075 mm sieve when required and record the loss (T11)'],['غربل وزن المحجوز على كل منخل','Sieve and weigh the retained mass on each sieve']],
 fields:[],
 tables:[{id:'sv',title:['المناخل','Sieves'],cols:[scol('sz',['المنخل (مم)','Sieve (mm)'],SIEVES.map(s=>[String(s[0]),s[1],s[1]])),ncol('ret',['المحجوز','Retained'],'g',{min:0}),ncol('pmin',['حد أدنى مار %','Min passing %'],'%',{min:0,max:100}),ncol('pmax',['حد أقصى مار %','Max passing %'],'%',{min:0,max:100})],rows:10},
  {id:'aux',title:['قياسات إضافية','Auxiliary'],cols:[tcol('id',['البند','Item']),ncol('v',['القيمة','Value'],'g',{min:0})],rows:2,add:0}],
 calc(d,R){
  const rows=rowsOK(d,'sv',['sz','ret']);
  if(!rows.length)return R.err('أدخل منخلاً واحداً على الأقل','Enter at least one sieve');
  let wash=0;const ar=rowsOK(d,'aux',['id','v']);ar.forEach(r=>{const id=String(r.raw.id||'').toLowerCase();if(/غسل|wash/.test(id))wash=N(r.raw.v)||0});
  const tot=rows.reduce((s,r)=>s+N(r.raw.ret),0)+wash;
  if(tot<=0)return R.err('مجموع الكتل صفر','The masses sum to zero');
  if(wash>0)R.step('Wash loss added to the 0.075 mm passing: '+fmt(wash,1)+' g (T11)');
  let cum=0;const out=[];
  rows.forEach(r=>{const sz=N(r.raw.sz),ret=N(r.raw.ret);
   if(!ok(sz)||!ok(ret)){R.err('الصف {row}: أكمل المنخل والمحجوز','Row {row}: complete the sieve and retained',{row:r.i+1});return}
   cum+=ret;const pass=100*(tot-cum)/tot;
   out.push({sz,ret,pass,pmn:N(r.raw.pmin),pmx:N(r.raw.pmax)})});
  if(R.errors.length)return;
  out.sort((a,b)=>b.sz-a.sz);
  R.tab('النتائج','Results',[['المنخل مم','Sieve mm'],['المحجوز g','Retained g'],['المحجوز %','Retained %'],['المار %','Passing %'],['الحالة','Status']],
   out.map(o=>{let st='—';if(ok(o.pmn)||ok(o.pmx))st=((!ok(o.pmn)||o.pass>=o.pmn-1e-9)&&(!ok(o.pmx)||o.pass<=o.pmx+1e-9))?'PASS':'FAIL';return [o.sz,o.ret,100*o.ret/tot,o.pass,st]}),[2,1,1,1,0]);
  const pan=100*(tot-out.reduce((s,o)=>s+o.ret,0))/tot;
  R.kpi('الكتلة الكلية','Total mass',tot,'g',1);
  R.kpi('المار من 0.075 مم','Passing 0.075 mm',out.length?out[out.length-1].pass:NaN,'%',1);
  R.chartXY({type:'grad',series:[{pts:out.map(o=>[o.sz,o.pass]),color:'#C9A64B',dots:1}],tick:SIEVES.map(s=>s[0])});
  R.eq('passing % = 100 x (total - cumulative retained) / total','wash loss added to the 0.075 mm passing (T11)');
  R.src(SRC.grad)},
 ex:{f:{},t:{sv:[{sz:'19',ret:'45'},{sz:'12.5',ret:'180'},{sz:'9.5',ret:'220'},{sz:'4.75',ret:'310'},{sz:'2.36',ret:'260'},{sz:'0.3',ret:'120'},{sz:'0.075',ret:'40'}],aux:[{id:'فقد الغسل',v:'5'}]}}});

/* ================= Moisture susceptibility (T283, TSR) ================= */
MH.def({id:'tsr',grp:'a_test',std:'AASHTO T283',ed:'T283 (INDOT full text)',
 verify:['معادلتا القوة وTSR مطابقتان للنص الكامل المجاني لـ INDOT T283: St = 2000P/(πtD) kPa وTSR = S2/S1','Strength and TSR equations checked against the full free INDOT T283 text: St = 2000P/(pi x t x D) kPa and TSR = S2/S1'],
 name:['الحساسية للرطوبة (نسبة القوة غير المباشرة TSR)','Moisture susceptibility (indirect tensile strength ratio, TSR)'],
 desc:['قوة الشد غير المباشر لمجموعتين (جافة ومرطبة) ونسبة TSR مع حد قبول اختياري.','Indirect tensile strength of two subsets (dry and conditioned) and the TSR ratio with an optional acceptance limit.'],
 about:['تُقسم العينات مجموعتين: جافة S1 ومرطبة S2 (إشباع بالتفريغ ثم حمام مائي حسب الطريقة). قوة الشد غير المباشر St = 2000×P/(π×t×D) بوحدة kPa عندما يكون P بالنيوتن والسماكة t والقطر D بالمم (بالوحدات الإنجليزية St = 2P/(πtD) psi). TSR = S2/S1 وتُسجل عادة كنسبة مئوية؛ حدود القبول (مثل 80%) من مواصفة المشروع.','Specimens are split into a dry subset S1 and a conditioned subset S2 (vacuum saturation then water-bath conditioning per the method). Indirect tensile strength St = 2000 x P/(pi x t x D) in kPa when P is in newtons and the thickness t and diameter D in mm (in English units St = 2P/(pi x t x D) psi). TSR = S2/S1, usually reported as a percentage; acceptance limits (such as 80 %) come from the project specification.'],
 steps:[['اطبع 6 قوالب على الأقل (قطر 150 مم وسماكة 63.5 مم للخلطات المخبرية) عند فراغات هوائية 7±0.5% وقسّمها مجموعتين متقاربتين','Compact at least 6 specimens (150 mm diameter x 63.5 mm for laboratory mixes) at 7 +/- 0.5 % air voids and split them into two subsets of similar air voids'],['أشبع المجموعة المرطبة بالتفريغ (10–26 in Hg) حتى تشبع 70–80% ثم جمّدها عند −18±3°م لمدة 24±1 ساعة وأتبعها بحمام مائي حسب الطريقة','Vacuum-saturate the conditioned subset (10-26 in Hg) to 70-80 % saturation, freeze at -18 +/- 3 C for 24 +/- 1 h, then water-bath condition per the method'],['اسحق كل عينة قطرياً بمعدل 50 مم/دقيقة وسجل أقصى حمل','Load each specimen diametrally at 50 mm/min and record the peak load']],
 fields:[f('lmin',['حد أدنى لـ TSR (اختياري، من مواصفة المشروع)','Min TSR (optional, from the project spec)'],'%',{})],
 tables:[{id:'sp',title:['العينات','Specimens'],cols:[tcol('id',['العينة','Specimen']),scol('sub',['المجموعة','Subset'],[['dry','جافة','Dry'],['wet','مرطبة','Conditioned']]),ncol('P',['أقصى حمل P','Peak load P'],'N',{min:0}),ncol('t',['السماكة t','Thickness t'],'mm',{min:0}),ncol('D',['القطر D','Diameter D'],'mm',{min:0,def:'150'})],rows:6}],
 calc(d,R){
  const rows=rowsOK(d,'sp',['sub','P','t','D']);
  if(!rows.length)return R.err('أدخل عينة واحدة على الأقل','Enter at least one specimen');
  const dry=[],wet=[];
  rows.forEach(r=>{const P=N(r.raw.P),t=N(r.raw.t),D=ok(N(r.raw.D))?N(r.raw.D):101.6;
   if(!ok(P)||!ok(t)){R.err('الصف {row}: أكمل الحمل والسماكة','Row {row}: complete the load and thickness',{row:r.i+1});return}
   const st=2000*P/(Math.PI*t*D);
   (r.raw.sub==='wet'?wet:dry).push({id:r.raw.id||r.i+1,st});
   R.step('Specimen '+(r.raw.id||r.i+1)+' ('+(r.raw.sub==='wet'?'conditioned':'dry')+'): St = 2000 x '+fmt(P,0)+' / (pi x '+fmt(t,1)+' x '+fmt(D,1)+') = '+fmt(st,0)+' kPa')});
  if(R.errors.length)return;
  if(!dry.length||!wet.length)return R.err('أدخل مجموعة جافة ومجموعة مرطبة','Enter both a dry and a conditioned subset');
  const S1=mean(dry.map(o=>o.st)),S2=mean(wet.map(o=>o.st)),tsr=100*S2/S1;
  R.step('S1 (dry mean) = '+fmt(S1,0)+' kPa;  S2 (conditioned mean) = '+fmt(S2,0)+' kPa');
  R.step('TSR = S2/S1 x 100 = '+fmt(S2,0)+' / '+fmt(S1,0)+' x 100 = '+fmt(tsr,1)+' %');
  R.tab('النتائج','Results',[['المجموعة','Subset'],['n','n'],['متوسط St','Mean St']],[['جافة / Dry',dry.length,S1],['مرطبة / Conditioned',wet.length,S2]],[0,0,0]);
  R.kpi('متوسط St الجافة S1','Dry mean S1',S1,'kPa',0);
  R.kpi('متوسط St المرطبة S2','Conditioned mean S2',S2,'kPa',0);
  R.kpi('TSR','TSR',tsr,'%',1,1);
  R.check('TSR','TSR',tsr,d.f.lmin,'','%',1);
  R.eq('St = 2000 x P / (pi x t x D) kPa  (P in N; t, D in mm)','TSR = S2/S1  (S2 conditioned, S1 dry)');
  R.src(SRC.tsr)},
 ex:{f:{lmin:'80'},t:{sp:[{id:'1',sub:'dry',P:'9800',t:'63.5',D:'101.6'},{id:'2',sub:'dry',P:'10100',t:'63.8',D:'101.6'},{id:'3',sub:'dry',P:'9950',t:'63.4',D:'101.6'},{id:'4',sub:'wet',P:'8600',t:'63.6',D:'101.6'},{id:'5',sub:'wet',P:'8750',t:'63.9',D:'101.6'},{id:'6',sub:'wet',P:'8500',t:'63.3',D:'101.6'}]}}});

/* ================= Density and compaction evaluation ================= */
MH.def({id:'comp',grp:'a_test',std:'AASHTO T166 + project basis',ed:'General relations (project-chosen basis)',
 verify:['علاقات الدمك والفراغات مطابقة لتعريفات دليل McAsphalt المجاني؛ أساس المقارنة (مارشال مخبري أو Gmm) تختاره مواصفة المشروع','The compaction and air-void relations match the free McAsphalt manual definitions; the comparison basis (lab Marshall or Gmm) is chosen by the project specification'],
 name:['تقييم كثافة ودمك الموقع','Field density and compaction evaluation'],
 desc:['حساب Gmb للكورات ونسبة الدمك على أساس مخبري أو نسبة %Gmm مع الفراغات الهوائية، وحدود مشروع اختيارية.','Core Gmb and compaction on a laboratory or %Gmm basis with air voids, and optional project limits.'],
 about:['تُقاس كثافة الكورات بطريقة T166 ثم تُقارن بالمرجع الذي تحدده مواصفة المشروع: نسبة دمك = 100 × Gmb(كور) / Gmb(مرجع مارشال مخبري)، أو على أساس Gmm حيث %Gmm = 100 × Gmb/Gmm والفراغات الهوائية للكور Va = 100 × (1 − Gmb/Gmm). لا حدود مضمنة؛ تُدخل من مواصفة المشروع.','Core density is measured per T166 and compared with the reference chosen by the project specification: compaction % = 100 x Gmb(core)/Gmb(lab Marshall reference), or on a Gmm basis where %Gmm = 100 x Gmb/Gmm and the core air voids Va = 100 x (1 - Gmb/Gmm). No built-in limits; they are entered from the project specification.'],
 steps:[['قس Gmb لكل كور بطريقة T166','Measure each core Gmb per T166'],['حدد المرجع المعتمد في المشروع: مارشال مخبري أو Gmm','Set the project reference: laboratory Marshall or Gmm'],['أدخل حدود القبول من مواصفة المشروع','Enter the acceptance limits from the project specification']],
 fields:[sel('basis',['أساس المقارنة','Comparison basis'],[['lab','نسبة من Gmb مارشال المخبري','% of laboratory Marshall Gmb'],['gmm','نسبة من Gmm (%Gmm)','% of Gmm (%Gmm)']]),
  f('ref',['قيمة المرجع (Gmb مخبري أو Gmm)','Reference value (lab Gmb or Gmm)'],'-',{req:1,min:1,max:3.5})].concat(limF('%')),
 tables:[{id:'sp',title:['الكورات','Cores'],cols:[tcol('id',['الكور','Core']),ncol('A',['جافة A','Dry A'],'g',{min:0}),ncol('B',['مشبعة سطحية B','SSD B'],'g',{min:0}),ncol('C',['مغمورة C','In water C'],'g',{min:0})],rows:3}],
 calc(d,R){
  const ref=N(d.f.ref);
  if(!ok(ref))return R.err('أدخل قيمة المرجع','Enter the reference value');
  const rows=rowsOK(d,'sp',['A','B','C']);if(!rows.length)return R.err('أدخل كوراً واحداً على الأقل','Enter at least one core');
  const gmm=d.f.basis==='gmm',out=[];
  rows.forEach(r=>{const A=N(r.raw.A),B=N(r.raw.B),C=N(r.raw.C);
   if(!ok(A)||!ok(B)||!ok(C)||B<=C){R.err('الصف {row}: أكمل الأوزان وتحقق B أكبر من C','Row {row}: complete the masses with B above C',{row:r.i+1});return}
   const g=A/(B-C),pc=100*g/ref,va=100*(1-g/ref);
   out.push({id:r.raw.id||r.i+1,g,pc,va});
   R.step('Core '+(r.raw.id||r.i+1)+': Gmb = '+fmt(A,1)+'/('+fmt(B,1)+' - '+fmt(C,1)+') = '+fmt(g,3)+(gmm?'; %Gmm = 100 x '+fmt(g,3)+'/'+fmt(ref,3)+' = '+fmt(pc,1)+' %; Va = 100 x (1 - '+fmt(g,3)+'/'+fmt(ref,3)+') = '+fmt(va,1)+' %':'; compaction = 100 x '+fmt(g,3)+'/'+fmt(ref,3)+' = '+fmt(pc,1)+' %'))});
  if(R.errors.length)return;
  R.tab('نتائج الكورات','Core results',[['الكور','Core'],['Gmb','Gmb'],gmm?['%Gmm','%Gmm']:['الدمك %','Compaction %'],['Va %','Va %']],
   out.map(o=>[o.id,o.g,o.pc,gmm?o.va:'—']),[0,3,1,1]);
  const m=mean(out.map(o=>o.pc));
  R.kpi(gmm?'متوسط %Gmm':'متوسط الدمك',gmm?'Mean %Gmm':'Mean compaction',m,'%',1,1);
  if(gmm)R.kpi('متوسط فراغات الكورات','Mean core air voids',mean(out.map(o=>o.va)),'%',1);
  R.check(gmm?'%Gmm':'الدمك %',gmm?'%Gmm':'Compaction %',m,d.f.lmin,d.f.lmax,'%',1);
  R.eq('Gmb(core) = A/(B - C)  (T166)','compaction % = 100 x Gmb(core)/Gmb(reference)  or  %Gmm = 100 x Gmb/Gmm','core air voids Va = 100 x (1 - Gmb/Gmm)');
  R.src(SRC.comp);R.src(SRC.gmb)},
 ex:{f:{basis:'gmm',ref:'2.450',lmin:'92',lmax:'97'},t:{sp:[{id:'C1',A:'650.2',B:'653.1',C:'372.4'},{id:'C2',A:'648.9',B:'651.7',C:'371.8'},{id:'C3',A:'652.0',B:'654.5',C:'373.0'}]}}});

/* ================= Marshall mix design with OAC ================= */
const AIC={
 light:{name:['معهد الأسفلت MS-2 (الطبعة 7، جدول 7.2): حركة خفيفة (35 طرقة)','Asphalt Institute MS-2 (7th ed., Table 7.2): light traffic (35 blows)'],src:SRC.aicrit,smin:3336,fmin:8,fmax:18,vmin:3,vmax:5,vfmin:70,vfmax:80},
 medium:{name:['معهد الأسفلت MS-2 (الطبعة 7، جدول 7.2): حركة متوسطة (50 طرقة)','Asphalt Institute MS-2 (7th ed., Table 7.2): medium traffic (50 blows)'],src:SRC.aicrit,smin:5338,fmin:8,fmax:16,vmin:3,vmax:5,vfmin:65,vfmax:78},
 heavy:{name:['معهد الأسفلت MS-2 (الطبعة 7، جدول 7.2): حركة ثقيلة (75 طرقة)','Asphalt Institute MS-2 (7th ed., Table 7.2): heavy traffic (75 blows)'],src:SRC.aicrit,smin:8006,fmin:8,fmax:14,vmin:3,vmax:5,vfmin:65,vfmax:75}};
MH.PRESETS=MH.PRESETS||{};MH.PRESET_FILL=MH.PRESET_FILL||{};
MH.PRESETS.design=AIC;
Object.assign(MH.PRESET_FILL,{design:(k,d)=>{const p=AIC[k];if(p){['smin','fmin','fmax','vmin','vmax','vfmin','vfmax'].forEach(f2=>{d.f[f2]=p[f2]===''?'':String(p[f2])})}}});
const interpAt=(pts,x)=>{
 // linear interpolation of pts [[x,y]...] sorted by x; NaN outside
 if(pts.length<2)return NaN;
 const p=pts.slice().sort((a,b)=>a[0]-b[0]);
 if(x<p[0][0]||x>p[p.length-1][0])return NaN;
 for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];
  if(x>=a[0]&&x<=b[0]){return b[0]===a[0]?a[1]:a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}}
 return NaN};
const solveX=(pts,y)=>{
 // x where curve (linear between points) crosses y
 const p=pts.slice().sort((a,b)=>a[0]-b[0]);
 for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];
  if((a[1]-y)*(b[1]-y)<=0&&a[1]!==b[1])return a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]);
  if(a[1]===y)return a[0]}
 return NaN};
MH.def({id:'design',grp:'a_design',std:'Marshall (D6926/D6927/D2726/D2041) + agency procedure',ed:'PennDOT Pub 27 / WVDOT / McAsphalt / AI MS-2 7th ed. 2014 (your copy) / D6926-16 (your copy)',
 verify:['إجراء التصميم وطرق OAC مطابقة للمصادر الرسمية المجانية (PennDOT Pub 27، WVDOT، McAsphalt) ولنسختك من MS-2 الطبعة السابعة (جدول 7.2 للمعايير بقيمه الدقيقة، وجدول 7.3 لأدنى VMA، و7.4.4 لاختيار OAC عند 4% فراغات)؛ طريقة المتوسط الثلاثي للطبعات الأقدم من RD/GN/022؛ تجهيز العينات (الخلط والتكييف ساعتين والطرق على الوجهين) مطابق لنسختك من D6926-16','The design procedure and OAC methods match free official sources (PennDOT Pub 27, WVDOT, McAsphalt) and your MS-2 7th ed. copy (Table 7.2 criteria with their exact values, Table 7.3 minimum VMA, and 7.4.4 OAC at 4 % air voids); the average-of-three method for earlier editions comes from RD/GN/022; specimen preparation (mixing, 2 h conditioning, compaction on both faces) matches your D6926-16 copy'],
 name:['تصميم خلطة مارشال مع OAC','Marshall mix design with OAC'],
 desc:['عينات بعدة نسب بيتومين، حساب الخواص الحجمية لكل نسبة، ست رسوم بيانية، واختيار نسبة البيتومين المثلى حسب المنهج المعتمد.','Specimens at several binder contents, volumetrics per content, six graphs, and optimum binder content by the adopted method.'],
 about:['تُدخل عينات بعدة نسب بيتومين (يفضل 3 عينات × 5 نسب، PennDOT Pub 27؛ نحو 1200 جم لكل عينة 63.5 مم حسب D6926-16 6.3.1) مع أوزانها وثباتها وسماكتها وانسيابها وGmm؛ تحسب الأداة لكل نسبة متوسط Gmb والثبات المصحح (جدول 1 من D6927) والانسياب وVa وVMA وVFA، وترسم ست منحنيات مقابل نسبة البيتومين، وتختار OAC حسب المنهج: عند 4% فراغات هوائية مع تحقق كل المعايير (معهد الأسفلت MS-2 الطبعة 7، 7.4.4؛ وأيضاً McAsphalt/WVDOT)، أو متوسط الثبات الأقصى والكثافة القصوى و4% فراغات (طبعات MS-2 الأقدم حسب RD/GN/022)، أو متوسط الكثافة القصوى و4% فراغات (PennDOT المعدل). معايير القبول حدود قابلة للتعديل تُملأ من حد مسبق بمصدره وتبقى قابلة للتعديل؛ أدنى VMA يُدخل يدوياً من جدول 7.3 حسب المقاس الاسمي الأقصى والفراغات التصميمية (مثلاً 13% لركام 19 مم عند 4% فراغات).','Enter specimens at several binder contents (preferably 3 specimens x 5 contents, PennDOT Pub 27) with masses, stability, thickness, flow and Gmm. Per content the tool averages Gmb, corrected stability (D6927 Table 1), flow, Va, VMA and VFA, draws six curves against binder content, and selects the OAC by the adopted method: at 4 % air voids (McAsphalt/WVDOT), the average of maximum stability, maximum density and 4 % air voids (Asphalt Institute MS-2 per RD/GN/022), or the average of maximum density and 4 % air voids (modified PennDOT). Acceptance criteria are editable limits filled from a sourced preset.'],
 steps:[['حضّر دفعة نحو 1200 جم لكل عينة واخلطها عند حرارة الخلط (D6926-16 6.3.1)','Prepare a batch of about 1200 g per specimen and mix at the mixing temperature (D6926-16 6.3.1)'],['كيّف الخلطة السائبة ساعتين ± 5 دقائق عند حرارة الدمك ±3°م مع التقليب بعد 60±5 دقيقة (D6926-16 6.3.2)','Condition the loose mix for 2 h +/- 5 min at the compaction temperature +/- 3 C, stirring after 60 +/- 5 min (D6926-16 6.3.2)'],['اطبع 3 عينات على الأقل لكل نسبة بعدد الطرقات نفسه على الوجهين (D6926-16 6.4.2)','Compact at least 3 specimens per content with the same number of blows on both faces (D6926-16 6.4.2)'],['قس Gmb لكل قالب وGmm لكل نسبة ثم اختبر الثبات والانسياب (D6927)','Measure Gmb per specimen and Gmm per content, then test stability and flow (D6927)'],['راجع المنحنيات الست واختر منهج OAC المعتمد في مشروعك','Review the six curves and select the OAC method your project adopts']],
 fields:[sel('oacm',['منهج اختيار OAC','OAC selection method'],[['ai7','معهد الأسفلت MS-2 (الطبعة 7): عند 4% فراغات + تحقق كل المعايير','AI MS-2 (7th ed.): at 4 % air voids + full criteria check'],['av4','عند فراغات هوائية 4% (McAsphalt / WVDOT)','At 4 % air voids (McAsphalt / WVDOT)'],['ai','معهد الأسفلت (طبعات أقدم): متوسط (أقصى ثبات، أقصى كثافة، 4% فراغات)','Asphalt Institute (earlier eds.): average (max stability, max density, 4 % voids)'],['pa','PennDOT المعدل: متوسط (أقصى كثافة، 4% فراغات)','Modified PennDOT: average (max density, 4 % voids)']]),
  f('vt',['هدف الفراغات الهوائية','Air-voids target'],'%',{min:2,max:6,def:'4.0'}),
  f('Gsb',['Gsb للركام (أو احسبه من جدول المكونات)','Aggregate Gsb (or compute from the blend table)'],'-',{min:1,max:3.5}),
  sel('preset',['معايير قبول مسبقة بمصدرها (تملأ الحدود وتبقى قابلة للتعديل)','Sourced criteria preset (fills limits; stays editable)'],[['','بدون (إدخال يدوي)','None (manual)'],['light','AI MS-2 خفيفة','AI MS-2 light'],['medium','AI MS-2 متوسطة','AI MS-2 medium'],['heavy','AI MS-2 ثقيلة','AI MS-2 heavy']]),
  f('smin',['أدنى ثبات مصحح','Min corrected stability'],'N',{min:0}),
  f('fmin',['أدنى انسياب','Min flow'],'0.01 in',{min:0}),f('fmax',['أقصى انسياب','Max flow'],'0.01 in',{min:0}),
  f('vmin',['أدنى Va','Min Va'],'%',{min:0}),f('vmax',['أقصى Va','Max Va'],'%',{min:0}),
  f('vfmin',['أدنى VFA','Min VFA'],'%',{min:0}),f('vfmax',['أقصى VFA','Max VFA'],'%',{min:0}),
  f('vmmin',['أدنى VMA','Min VMA'],'%',{})],
 tables:[{id:'bl',title:['مكونات الركام (Gsb)','Aggregate fractions (Gsb)'],cols:[tcol('id',['المكون','Fraction']),ncol('p',['% من الركام','% of aggregate'],'%',{min:0,max:100}),ncol('g',['Gsb','Bulk SG'],'-',{min:1,max:3.5})],rows:3},
  {id:'gr',title:['تدرج الركام (JMF)','Aggregate gradation (JMF)'],cols:[scol('sz',['المنخل مم','Sieve mm'],SIEVES.map(s=>[String(s[0]),s[1],s[1]])),ncol('pp',['المار %','Passing %'],'%',{min:0,max:100})],rows:6},
  {id:'sp',title:['العينات','Specimens'],cols:[tcol('id',['العينة','Specimen']),ncol('ac',['نسبة البيتومين (من كتلة الخلطة)','Binder % (of total mix)'],'%',{min:0,max:15}),ncol('A',['جافة A','Dry A'],'g',{min:0}),ncol('B',['مشبعة B','SSD B'],'g',{min:0}),ncol('C',['مغمورة C','Water C'],'g',{min:0}),ncol('Gmm',['Gmm','Gmm'],'-',{min:1,max:3.5}),ncol('st',['الثبات المقاس','Measured stability'],'N',{min:0}),ncol('h',['السماكة','Thickness'],'mm',{min:25.4,max:76.2}),ncol('fl',['الانسياب','Flow'],'0.01 in',{min:0})],rows:15}],
 calc(d,R){
  const vt=ok(N(d.f.vt))?N(d.f.vt):4.0;
  let Gsb=N(d.f.Gsb);
  if(!ok(Gsb)){
   const rows=rowsOK(d,'bl',['p','g']);
   if(rows.length){let sp=0,sg=0;rows.forEach(r=>{const p=N(r.raw.p),g=N(r.raw.g);if(ok(p)&&ok(g)&&g>0){sp+=p;sg+=p/g}});
    if(sp>0&&sg>0){Gsb=sp/sg;R.step('Blend Gsb = sum(Pi)/sum(Pi/Gi) = '+fmt(Gsb,4)+' (McAsphalt manual)')}}
   if(!ok(Gsb))return R.err('أدخل Gsb أو أكمل جدول المكونات','Enter Gsb or complete the blend table');}
  const rows=rowsOK(d,'sp',['ac','A','B','C','st','h']);
  if(rows.length<2)return R.err('أدخل عينتين على الأقل','Enter at least two specimens');
  const spec=[];
  rows.forEach(r=>{const ac=N(r.raw.ac),A=N(r.raw.A),B=N(r.raw.B),C=N(r.raw.C),st=N(r.raw.st),h=N(r.raw.h),Gmm=N(r.raw.Gmm),fl=N(r.raw.fl);
   if(![ac,A,B,C,st,h].every(ok)){R.err('الصف {row}: أكمل نسبة البيتومين والأوزان والثبات والسماكة','Row {row}: complete binder %, masses, stability and thickness',{row:r.i+1});return}
   if(B<=C){R.err('الصف {row}: يجب B أكبر من C','Row {row}: B must exceed C',{row:r.i+1});return}
   const ratio=ratioOf(h);
   if(!ok(ratio)){R.err('الصف {row}: السماكة خارج جدول 1','Row {row}: thickness outside Table 1',{row:r.i+1});return}
   spec.push({id:r.raw.id||r.i+1,ac,g:A/(B-C),st:st*ratio,fl:ok(fl)?fl:NaN,Gmm:ok(Gmm)?Gmm:NaN})});
  if(R.errors.length)return;
  const acs=[...new Set(spec.map(s=>s.ac))].sort((a,b)=>a-b);
  if(acs.length<2)return R.err('أدخل نسبتي بيتومين مختلفتين على الأقل','Enter at least two different binder contents');
  const G=acs.map(ac=>{const ss=spec.filter(s=>s.ac===ac);
   const o={ac,n:ss.length,g:mean(ss.map(s=>s.g)),st:mean(ss.map(s=>s.st))};
   const fls=ss.map(s=>s.fl).filter(ok);o.fl=fls.length?mean(fls):NaN;
   const gm=ss.map(s=>s.Gmm).filter(ok);o.Gmm=gm.length?mean(gm):NaN;
   o.den=o.g*GW;o.Ps=100-ac;
   if(ok(o.Gmm)){o.Va=100*(o.Gmm-o.g)/o.Gmm;o.VMA=100-(o.g*o.Ps)/Gsb;o.VFA=o.VMA>0?100*(o.VMA-o.Va)/o.VMA:NaN}
   return o});
  G.forEach(o=>{const ss=spec.filter(s=>s.ac===o.ac);const gs=ss.map(s=>s.g);
   const dv=Math.max(...gs.map(g=>Math.abs(g-o.g)));
   if(ss.length>1&&dv>0.020)R.warn('النسبة {a}%: انحراف Gmb لعينة عن المتوسط {r} يتجاوز 0.020 (D6927 6.2 / D6926)','At {a} %: a specimen Gmb deviates from the mean by {r}, beyond 0.020 (D6927 6.2 / D6926)',{a:fmt(o.ac,1),r:fmt(dv,4)})});
  R.tab('النتائج لكل نسبة بيتومين','Results per binder content',[['البيتومين %','Binder %'],['n','n'],['Gmb','Gmb'],['الكثافة','Density'],['الثبات المصحح N','Corr. stability N'],['الانسياب','Flow'],['Va %','Va %'],['VMA %','VMA %'],['VFA %','VFA %']],
   G.map(o=>[o.ac,o.n,o.g,o.den,o.st,ok(o.fl)?o.fl:'—',ok(o.Va)?o.Va:'—',ok(o.VMA)?o.VMA:'—',ok(o.VFA)?o.VFA:'—']),[2,0,3,0,0,1,2,2,1]);
  const withV=G.filter(o=>ok(o.Va));
  let OAC=NaN,detail='';
  const acAtVa=withV.length>=2?solveX(withV.map(o=>[o.ac,o.Va]),vt):NaN;
  const maxSt=G.reduce((m,o)=>o.st>m.st?o:m,G[0]),maxDen=G.reduce((m,o)=>o.den>m.den?o:m,G[0]);
  if(d.f.oacm==='ai7'){OAC=acAtVa;detail='OAC = binder content at '+fmt(vt,1)+' % air voids (median), with all Table 7.2 criteria verified at it (AI MS-2 7th ed. 7.4.4)'}
  else if(d.f.oacm==='av4'){OAC=acAtVa;detail='OAC = binder content at '+fmt(vt,1)+' % air voids (McAsphalt / WVDOT)'}
  else if(d.f.oacm==='ai'){if(ok(acAtVa)){OAC=mean([maxSt.ac,maxDen.ac,acAtVa]);detail='OAC = mean of binder at max stability ('+fmt(maxSt.ac,2)+' %), max density ('+fmt(maxDen.ac,2)+' %) and '+fmt(vt,1)+' % air voids ('+fmt(acAtVa,2)+' %) (earlier MS-2 editions, per RD/GN/022)'}}
  else{if(ok(acAtVa)){OAC=mean([maxDen.ac,acAtVa]);detail='OAC = mean of binder at max density ('+fmt(maxDen.ac,2)+' %) and '+fmt(vt,1)+' % air voids ('+fmt(acAtVa,2)+' %) (modified PennDOT)'}}
  if(!ok(acAtVa))R.warn('منحنى الفراغات الهوائية لا يعبر {v}% ضمن النسب المدخلة؛ وسّع مدى النسب','The air-voids curve does not cross {v} % within the entered contents; widen the range',{v:fmt(vt,1)});
  const list=[{t:['الكثافة × نسبة البيتومين','Density vs binder'],y:G.map(o=>[o.ac,o.den]),yl:['الكثافة kg/m³','Density kg/m³'],col:'#C9A64B'},
   {t:['الثبات × نسبة البيتومين','Stability vs binder'],y:G.map(o=>[o.ac,o.st]),yl:['الثبات N','Stability N'],col:'#35d07f'},
   {t:['الانسياب × نسبة البيتومين','Flow vs binder'],y:G.filter(o=>ok(o.fl)).map(o=>[o.ac,o.fl]),yl:['الانسياب 0.01in','Flow 0.01 in'],col:'#F5F2E9'},
   {t:['Va × نسبة البيتومين','Va vs binder'],y:withV.map(o=>[o.ac,o.Va]),yl:['Va %','Va %'],col:'#7ab3ff'},
   {t:['VMA × نسبة البيتومين','VMA vs binder'],y:withV.map(o=>[o.ac,o.VMA]),yl:['VMA %','VMA %'],col:'#ff9d5d'},
   {t:['VFA × نسبة البيتومين','VFA vs binder'],y:withV.filter(o=>ok(o.VFA)).map(o=>[o.ac,o.VFA]),yl:['VFA %','VFA %'],col:'#d17aff'}];
  R.chart={type:'xymulti',list:list.filter(c=>c.y.length>=2).map(c=>({title:MH.L(c.t[0],c.t[1]),xl:MH.L('نسبة البيتومين %','Binder %'),yl:MH.L(c.yl[0],c.yl[1]),series:[{pts:c.y,color:c.col,dots:1}]}))};
  if(ok(OAC)){
   R.kpi('نسبة البيتومين المثلى OAC','Optimum binder content OAC',OAC,'%',2,1);
   R.step(detail+' -> OAC = '+fmt(OAC,2)+' %');
   const atO={st:interpAt(G.map(o=>[o.ac,o.st]),OAC),den:interpAt(G.map(o=>[o.ac,o.den]),OAC),
    fl:G.filter(o=>ok(o.fl)).length>=2?interpAt(G.filter(o=>ok(o.fl)).map(o=>[o.ac,o.fl]),OAC):NaN,
    Va:withV.length>=2?interpAt(withV.map(o=>[o.ac,o.Va]),OAC):NaN,
    VMA:withV.length>=2?interpAt(withV.map(o=>[o.ac,o.VMA]),OAC):NaN,
    VFA:withV.filter(o=>ok(o.VFA)).length>=2?interpAt(withV.filter(o=>ok(o.VFA)).map(o=>[o.ac,o.VFA]),OAC):NaN};
   R.tab('الخواص عند OAC (استكمال خطي)','Properties at OAC (linear interpolation)',[['الخاصية','Property'],['القيمة','Value']],
    [['الثبات المصحح N / Corrected stability N',ok(atO.st)?MH.fx(atO.st,0):'—'],['الكثافة kg/m³ / Density',ok(atO.den)?MH.fx(atO.den,0):'—'],['الانسياب 0.01in / Flow',ok(atO.fl)?MH.fx(atO.fl,1):'—'],['Va %',ok(atO.Va)?MH.fx(atO.Va,2):'—'],['VMA %',ok(atO.VMA)?MH.fx(atO.VMA,2):'—'],['VFA %',ok(atO.VFA)?MH.fx(atO.VFA,1):'—']]);
   const p=d.f.preset&&AIC[d.f.preset];
   if(p)R.step('Criteria preset: '+MH.MHI.tr('en',p.name)+' (values below are the typed, editable ones)');
   R.check('الثبات عند OAC','Stability at OAC',atO.st,d.f.smin,'','N',0);
   R.check('الانسياب عند OAC','Flow at OAC',atO.fl,d.f.fmin,d.f.fmax,'0.01 in',1);
   R.check('Va عند OAC','Va at OAC',atO.Va,d.f.vmin,d.f.vmax,'%',2);
   R.check('VMA عند OAC','VMA at OAC',atO.VMA,d.f.vmmin,'','%',2);
   R.check('VFA عند OAC','VFA at OAC',atO.VFA,d.f.vfmin,d.f.vfmax,'%',1);
  }
  R.assumeT('القيم عند OAC وبين النقاط تُستكمل خطياً بين متوسطات النسب المدخلة؛ المواصفات الأصلية ترسم منحنيات ملساء وتُقرأ منها','Values at the OAC and between points are linearly interpolated between the entered content averages; the reference procedures draw smooth curves and read from them');
  R.assumeT('نسبة البيتومين مدخلة كنسبة من كتلة الخلطة الكلية؛ Ps = 100 − Pb','Binder content is entered as % of total mix mass; Ps = 100 - Pb');
  R.eq('per content: mean Gmb, corrected stability (D6927 Table 1), flow; Va/VMA/VFA as the volumetrics tool','OAC by the selected method: 4% air voids (MS-2 7th 7.4.4 / McAsphalt / WVDOT) / earlier-MS-2 average / modified PennDOT average');
  R.src(SRC.design);if(d.f.preset&&AIC[d.f.preset])R.src(SRC.aicrit)},
 ex:{f:{oacm:'ai',vt:'4.0',Gsb:'2.650',preset:'heavy',smin:'8006',fmin:'8',fmax:'14',vmin:'3',vmax:'5',vfmin:'65',vfmax:'75',vmmin:''},
  t:{bl:[],gr:[{sz:'19',pp:'100'},{sz:'12.5',pp:'90'},{sz:'4.75',pp:'55'},{sz:'0.075',pp:'6'}],
   sp:[{id:'1',ac:'4.0',A:'1230',B:'1236',C:'702',st:'9800',h:'63.5',fl:'10',Gmm:'2.510'},
       {id:'2',ac:'4.0',A:'1231',B:'1237',C:'703',st:'9900',h:'63.5',fl:'10',Gmm:'2.508'},
       {id:'3',ac:'4.5',A:'1235',B:'1240',C:'712',st:'10900',h:'63.5',fl:'11',Gmm:'2.480'},
       {id:'4',ac:'4.5',A:'1236',B:'1241',C:'713',st:'11000',h:'63.5',fl:'12',Gmm:'2.482'},
       {id:'5',ac:'5.0',A:'1240',B:'1244',C:'721',st:'10500',h:'63.5',fl:'13',Gmm:'2.455'},
       {id:'6',ac:'5.0',A:'1241',B:'1245',C:'722',st:'10400',h:'63.5',fl:'13',Gmm:'2.453'},
       {id:'7',ac:'5.5',A:'1244',B:'1247',C:'729',st:'9100',h:'63.5',fl:'15',Gmm:'2.430'},
       {id:'8',ac:'5.5',A:'1245',B:'1248',C:'730',st:'9000',h:'63.5',fl:'15',Gmm:'2.428'}]}}});
})(typeof window!=='undefined'?window:globalThis);
