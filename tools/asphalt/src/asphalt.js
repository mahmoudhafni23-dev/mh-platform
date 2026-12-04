/* MODULE 6 - Asphalt testing & Marshall mix design (ASTM D6927, D2726/AASHTO T166, D2041/T209, T308, T283;
   volumetrics per McAsphalt manual + Alberta TLT-301; design procedure per PennDOT Pub 27, WVDOT, McAsphalt, AI MS-2).
   Rules: no invented formulas/limits. Every equation cites its source; acceptance limits are presets that the user selects and edits. */
(function(root){
const MH=root.MH||require('./eng.js');
const {f,sel,txt,tcol,ncol,scol,N,ok,blank,mean,rowsOf}=MH;
MH.group('a_test',['اختبارات الخلطة الأسفلتية','Asphalt mixture tests'],6);
MH.group('a_design',['تصميم خلطة مارشال','Marshall mix design'],6);
const SRC={
 marshall:'ASTM D6927-22, full free text: 6.3.2/6.4 specimen removed from the 60 +/- 1 C bath, loaded at 50 +/- 5 mm/min within 30 s; 6.5 flow recorded at the maximum load in units of 0.01 in. (0.25 mm); Table 1 stability correlation factors by specimen volume / thickness (4 in. diameter), corrected stability = measured stability x correlation ratio; 7.1 laboratory-molded thickness 63.5 +/- 2.5 mm; 8.1.5 stability reported to the nearest 50 N; 5.x replicate bulk specific gravities within 0.020 of the mean (D6926). https://doluongvietnam.vn/uploads/files/D%206927%20-%2022.pdf',
 gmb:'AASHTO T 166 (equivalent to ASTM D2726), full free INDOT text: Method A Gmb = A / (B - C) to 0.001, A = dry mass, B = saturated surface-dry mass, C = mass in water (3-5 min immersion, 25 +/- 1 C); water absorbed by volume = (B - A)/(B - C) x 100, method valid when <= 2.0 %. https://www.in.gov/indot/div/mt/aashto/testmethods/aashto_t166.pdf',
 gmm:'AASHTO T 209 (WAQTC FOP 2025, equivalent to ASTM D2041), full free WSDOT text: bowl in water Gmm = A/(A + B - C), dry sample, or ASSD/(ASSD + B - C) for mixes with uncoated aggregate; pycnometer / volumetric flask Gmm = A/(A + D - E) (D = flask + water at 25 C, E = flask + water + sample); report Gmm to 0.001 and density to 1 kg/m3; vacuum 3.4 kPa residual. https://www.wsdot.wa.gov/publications/manuals/fulltext/M46-01/t209.pdf',
 vol:'McAsphalt Industries, Basic Asphalt Materials Mixture Design and Testing (Oct 2012, free), Mix Design Volumetric: Va = 100 x (Gmm - Gmb)/Gmm; VMA = 100 - (Gmb x Ps)/Gsb with Ps = aggregate % by total mix mass; VFA = 100 x (VMA - Va)/VMA; blend Gsb = sum(Pi) / sum(Pi/Gi). Same relations in Alberta TLT-301 (03) 8.2. https://fr.mcasphalt.com/wp-content/uploads/download-manager-files/McA%20Asphalt%20Technician%20Training%20Manual.pdf',
 binder:'AASHTO T 308 (WAQTC FOP 2025, equivalent to the ignition method), full free WSDOT text: Method B external balance; burn to constant mass, %change = (Mp - Mn)/Mp x 100 <= 0.01 % (0.02 % allowed by agency for loss-prone aggregate); corrected Pb = (Mi - Mf)/Mi x 100 - MC - Cf (MC moisture %, Cf aggregate correction factor for the mix). https://www.wsdot.wa.gov/publications/manuals/fulltext/M46-01/t308.pdf',
 grad:'AASHTO T 11 (full free INDOT text) for washing over the 75 um sieve, with C136-style sieve mass balance: % retained per sieve, cumulative % passing; the same computation pattern as Module 3 (ASTM C136). https://www.in.gov/indot/div/mt/aashto/testmethods/aashto_t11.pdf',
 tsr:'AASHTO T 283 (full free INDOT text): indirect tensile strength St = 2000 x P / (pi x t x D) kPa (P in N, t and D in mm) or 2P/(pi x t x D) psi; TSR = S2/S1 with S1 = mean dry-subset strength and S2 = mean conditioned-subset strength (vacuum saturation then water bath conditioning per the method). https://www.in.gov/indot/div/mt/aashto/testmethods/aashto_t283.pdf',
 comp:'Field compaction control relations: compaction % = 100 x Gmb(core)/Gmb(reference); the reference (laboratory Marshall Gmb or maximum theoretical Gmm, i.e. %Gmm control) is chosen by the project specification; core Gmb by AASHTO T 166 / ASTM D2726; air voids of a core Va = 100 x (1 - Gmb/Gmm) (McAsphalt manual).',
 design:'Marshall design procedure from free official sources: PennDOT Pub 27 Ch.2 (at least 4-5 binder contents x 3 specimens, six graphs vs binder content, modified OAC = average of binder content at maximum unit weight and at 4 % air voids; criteria for their mixes), WVDOT Attachment 1 (OAC selected at 4.0 % air voids), McAsphalt manual (OAC at 4 % air voids when stability and flow pass), HK HyD RD/GN/022 (Asphalt Institute MS-2 OAC = numerical average of binder contents at maximum stability, maximum compacted density and the median of the air-voids limits). https://www.pa.gov/content/dam/copapwp-pagov/en/penndot/documents/public/pubsforms/publications/pub-27/chapter_2.pdf',
 aicrit:'Asphalt Institute MS-2 Marshall criteria as reproduced in the free University of Memphis CIVL 3137 course slides (Marshall Criteria slide): light traffic 35 blows, stability min 750 lb (3340 N), flow 8-18 (0.01 in.); medium 50 blows, 1200 lb (5340 N), flow 8-16; heavy 75 blows, 1800 lb (8010 N), flow 8-14; air voids 3-5 % for all; heavy-traffic example uses VFA 65-75 % and VMA min 14 % for 3/4 in. (19 mm) NMAS. Verify the full table against your AI MS-2 copy. http://www.ce.memphis.edu/3137/slides/21%20-%20Marshall%20Mix%20Design.pdf'
};
/* D6927-22 Table 1: thickness (mm) -> stability correlation ratio (4 in. / 101.6 mm diameter specimens) */
const T1=[[25.4,5.56],[27.0,5.00],[28.6,4.55],[30.2,4.17],[31.8,3.85],[33.3,3.57],[34.9,3.33],[36.5,3.03],[38.1,2.78],[39.7,2.50],[41.3,2.27],[42.9,2.08],[44.4,1.92],[46.0,1.79],[47.6,1.67],[49.2,1.56],[50.8,1.47],[52.4,1.39],[54.0,1.32],[55.6,1.25],[57.2,1.19],[58.7,1.14],[60.3,1.09],[61.9,1.04],[63.5,1.00],[65.1,0.96],[66.7,0.93],[68.3,0.89],[69.8,0.86],[71.4,0.83],[73.0,0.81],[74.6,0.78],[76.2,0.76]];
const ratioOf=h=>MH.lin(T1,h);
const GW=997.0; // water density kg/m3 at 25 C (module water table at 25 C = 997.05)
const fmt=(x,n)=>ok(x)?(+x).toFixed(n==null?2:n):'—';
const rowsOK=(d,id,cols)=>rowsOf(d,id,cols).filter(r=>!r.empty);
const limF=(u)=>[f('lmin',['حد أدنى (اختياري، من مواصفة المشروع)','Min limit (optional, from the project spec)'],u,{}),f('lmax',['حد أقصى (اختياري، من مواصفة المشروع)','Max limit (optional, from the project spec)'],u,{})];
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
 ex:{f:{blows:'50',lmin:'5340',lmax:''},t:{sp:[{id:'1',st:'11500',h:'63.2',fl:'11'},{id:'2',st:'11800',h:'64.1',fl:'12'},{id:'3',st:'11650',h:'63.7',fl:'11'}]}}});

/* ================= Bulk specific gravity Gmb (D2726 / T166) ================= */
MH.def({id:'gmb',grp:'a_test',std:'ASTM D2726 / AASHTO T166',ed:'T166 (INDOT full text) - equivalent method',
 verify:['المعادلة وحد الامتصاص 2% مطابقان للنص الكامل المجاني لـ AASHTO T166 (الطريقة المكافئة لـ D2726)','Equation and the 2 % absorption limit checked against the full free AASHTO T166 text (the method equivalent to D2726)'],
 name:['الكثافة النوعية الحجمية للقالب المدموق','Bulk specific gravity of compacted mix (Gmb)'],
 desc:['حساب Gmb من الوزن الجاف والمشبع سطحي الجفاف والمغمور، مع فحص الامتصاص واتساق العينات المكررة.','Gmb from dry, SSD and immersed masses, with the absorption check and replicate agreement.'],
 about:['الطريقة A: توزن العينة جافة A ثم بعد 3–5 دقائق في الماء C ثم سطحية الجفاف B؛ Gmb = A/(B−C) لثلاث خانات. امتصاص الماء الحجمي (B−A)/(B−C)×100 يجب ألا يتجاوز 2% وإلا استخدمت طريقة أخرى (D1188/D6752). ثباتات D6927 تشترط اتفاق Gmb للعينات المكررة عند نفس النسبة ضمن 0.020 من المتوسط.','Method A: weigh the specimen dry A, after 3-5 min in water C, and surface-dry B; Gmb = A/(B-C) to three decimals. Water absorption by volume (B-A)/(B-C) x 100 must not exceed 2 %, otherwise another method applies (D1188/D6752). D6927 requires replicate Gmb at the same binder content to agree within 0.020 of the mean.'],
 steps:[['جفف العينة لوزن ثابت وبرّدها ثم زنها (A)','Dry the specimen to constant mass, cool and weigh (A)'],['اغمرها 3–5 دقائق في ماء 25±1°م وزنها مغمورة (C)','Immerse 3-5 min in 25 +/- 1 C water and weigh immersed (C)'],['جفف السطح بمنشفة مبللة سريعاً وزنها (B)','Blot the surface quickly with a damp towel and weigh (B)']],
 fields:limF(''),
 tables:[{id:'sp',title:['العينات','Specimens'],cols:[tcol('id',['العينة','Specimen']),ncol('A',['جافة A','Dry A'],'g',{min:0}),ncol('B',['مشبعة سطحية B','SSD B'],'g',{min:0}),ncol('C',['مغمورة C','In water C'],'g',{min:0})],rows:3}],
 calc(d,R){
  const rows=rowsOK(d,'sp',['A','B','C']);if(!rows.length)return R.err('أدخل عينة واحدة على الأقل','Enter at least one specimen');
  const out=[];
  rows.forEach(r=>{const A=N(r.raw.A),B=N(r.raw.B),C=N(r.raw.C);
   if(!ok(A)||!ok(B)||!ok(C)){R.err('الصف {row}: أكمل الأوزان الثلاثة','Row {row}: complete the three masses',{row:r.i+1});return}
   if(B<=C)return R.err('الصف {row}: يجب B أكبر من C','Row {row}: B must exceed C',{row:r.i+1});
   if(B<A)R.warn('الصف {row}: B أقل من A؛ راجع التوزين','Row {row}: B below A; check the weighing',{row:r.i+1});
   const g=A/(B-C),ab=(B-A)/(B-C)*100,den=g*GW;
   out.push({id:r.raw.id||r.i+1,g,ab,den});
   R.step('Specimen '+(r.raw.id||r.i+1)+': Gmb = A/(B-C) = '+fmt(A,1)+'/('+fmt(B,1)+' - '+fmt(C,1)+') = '+fmt(g,4)+' -> '+fmt(g,3)+'; absorbed water = ('+fmt(B,1)+' - '+fmt(A,1)+')/('+fmt(B,1)+' - '+fmt(C,1)+') x 100 = '+fmt(ab,2)+' %');
   if(ab>2)R.warn('العينة {id}: الامتصاص {a}% يتجاوز 2%؛ استخدم D1188 أو D6752 (T166)','Specimen {id}: absorption {a} % exceeds 2 %; use D1188 or D6752 (T166)',{id:r.raw.id||r.i+1,a:fmt(ab,2)})});
  if(R.errors.length)return;
  R.tab('نتائج العينات','Specimen results',[['العينة','Specimen'],['Gmb','Gmb'],['الكثافة','Density'],['الامتصاص %','Absorption %']],
   out.map(o=>[o.id,o.g,o.den,o.ab]),[0,3,0,2]);
  const m=mean(out.map(o=>o.g));
  R.kpi('متوسط Gmb','Mean Gmb',m,'',3,1);
  R.kpi('متوسط الكثافة','Mean density',m*GW,'kg/m³',0);
  if(out.length>1){const rg=Math.max(...out.map(o=>o.g))-Math.min(...out.map(o=>o.g));
   R.step('Replicate range = '+fmt(rg,4)+' (D6927/D6926 require agreement within 0.020 of the mean for replicate specimens at the same binder content)');
   if(rg>0.040)R.warn('مدى العينات المكررة {r} يتجاوز 0.020 حول المتوسط بكثير؛ راجع القياسات','The replicate range {r} is well beyond 0.020 about the mean; review the measurements',{r:fmt(rg,4)})}
  R.check('Gmb','Gmb',m,d.f.lmin,d.f.lmax,'',3);
  R.eq('Gmb = A / (B - C)  (T166 Method A, to 0.001)','absorption % = (B - A)/(B - C) x 100 (limit 2.0 %)','density = Gmb x '+GW+' kg/m3 (water at 25 C)');
  R.src(SRC.gmb)},
 ex:{f:{lmin:'',lmax:''},t:{sp:[{id:'1',A:'1235.2',B:'1241.8',C:'715.6'},{id:'2',A:'1233.9',B:'1240.5',C:'714.2'},{id:'3',A:'1236.0',B:'1242.3',C:'716.0'}]}}});
