/* MODULE 7 - Plate load test (ASTM D1196/D1196M-24 + AASHTO T222 + CRD-C 655; ASTM D1195/D1195M-21 + DIN 18134:2012;
   FDOT FM 1-T222; Westergaard ks at 1.25 mm).
   Rules: no invented formulas/limits. Every equation cites its source; acceptance limits come only from user input. */
(function(root){
const MH=root.MH||require('./eng.js');
const {f,sel,txt,tcol,ncol,scol,N,ok,blank,mean,rowsOf}=MH;
MH.group('p_test',['اختبار تحميل اللوحة','Plate load test'],7);
MH.group('p_din',['تقييم DIN 18134 ومعامل ويسترجارد','DIN 18134 and Westergaard evaluation'],7);
const SRC={
 d1196:'ASTM D1196/D1196M-24, full text (free mirror): seating per AASHTO T222 (quick load to 0.25-0.50 mm deflection, release, reseat at half that load) and per CRD-C 655 (6.9 kPa then 13.8 kPa); load increments held until the deflection rate is <= 0.02 mm/min for 3 consecutive minutes (CRD-C 655: 10 min); Eq 2: k\'u = 69.0 kPa / average deflection at 69.0 kPa; if k\'u >= 54.3 kPa/mm [200 psi/in.] loading continues in 34.5 kPa increments to 207 kPa; 12.1 and Fig 7: origin correction by a straight line through the origin parallel to the linear portion of the curve; Fig 8: plate-bending correction of k\'u to ku (digitized here from the published curve, approximate); Eq 3 (SI): K = ku[d/ds + (b/1905)(1 - d/ds)], Eq 4 (US): K = ku[d/ds + (b/75)(1 - d/ds)], b = base thickness mm [in.], d/ds = consolidometer deformations of the natural/soaked soil under 69.0 kPa. https://www.insitutek.com/wp-content/uploads/2025/10/ASTM-D1196-D1196M-24-Standard-Test-Method-for-Nonrepetitive-Static-Plate-Tests-of-Soils-and-Flexible-Pavement-Components-for-Use-in-Evaluation-and-Design-of-Airport-and-Highway-Pavements.pdf',
 d1195:'ASTM D1195/D1195M-21, full text (free mirror): repetitive static plate test; 12.1 plot load vs settlement with rebound and residual deflections and the zero-deflection correction; 11.2 (DIN procedure): preload 0.01 MPa (0.005 MPa for the 762 mm plate), at least 6 loading stages, unloading to 50 / 25 / 2 % of the maximum, second loading to the penultimate stage, 120 s holds (60 s for road bases); stage limits 0.5 MPa or 5 mm (300 mm plate), 0.25 MPa or 8 mm (600 mm), 0.2 MPa or 13 mm (762 mm); Eq 2: s = a0 + a1.sigma0 + a2.sigma0^2 by least squares (first stage of the first cycle neglected, first stage of the second cycle included, sigma0max taken from the first cycle); Eq 3: Ev = 1.5.r/(a1 + a2.sigma0max). https://www.insitutek.com/wp-content/uploads/2022/06/ASTM-D1195-D1195M-2021.pdf',
 din:'DIN 18134:2012-04 (English translation, free mirror): 8 test procedure, 9 evaluation. Worked example reproduced exactly by this tool: first cycle a0 = 0.285, a1 = 12.270, a2 = -9.034, Ev1 = 29.0 MN/m2; second cycle a0 = 2.595, a1 = 7.120, a2 = -8.451, Ev2 = 77.7 MN/m2; Ev2/Ev1 = 2.68 (Table 4). ks example with the 762 mm plate: origin corrected by the tangent at the point of inflection, sigma*0 = 0.186 MN/m2 at s* = 1.25 mm, ks = 0.186/0.00125 = 148.8 MN/m3 (9.2, Table 5, Fig 5). https://www.insitutek.com/wp-content/uploads/2022/06/Determining-the-deformation-and-strength-characteristics-of-soil-by-the-plate-loading-test-DIN18134-2012.pdf',
 fdot:'FDOT FM 1-T222 (2025, official free PDF): three seating load applications, each to 0.030 in. (0.762 mm) deflection; E = 1.18.sigma.R/delta with sigma at delta = 0.050 in. (1.27 mm); k (pci) = sigma/delta at delta = 0.050 in.; residual-deflection correction: delta_corrected = 0.050 in. + delta_residual, where delta_residual is the x-intercept of the straight portion of the load-deflection curve; A = pi.R^2, sigma = P/A. https://fdotwww.blob.core.windows.net/sitefinity/docs/default-source/materials/administration/resources/library/publications/fstm/methods/fm1-t222.pdf?sfvrsn=f8e2d5ea_3',
 ksnote:'Insitutek technical note (secondary source; PENDING EXPERT REVIEW): ks (Westergaard modulus) is defined at s = 1.25 mm with the 762 mm plate; for a 300 mm plate the 762-equivalent ks is obtained with the quotient 2.22 (ideal ratio 762/300 = 2.54). https://www.insitutek.com/wp-content/uploads/2025/01/Determination-of-Modulus-of-Subgrade-Reaction-ks-or-Westergaard-Modulus-and-Resilient-Modulus-Mr-using-the-Plate-Load-Test.pdf'
};
const fmt=(x,n)=>ok(x)?(+x).toFixed(n==null?2:n):'—';
const rowsOK=(d,id,cols)=>rowsOf(d,id,cols).filter(r=>!r.empty);
const limF=(u)=>[f('lmin',['حد أدنى (اختياري، من مواصفة المشروع)','Min limit (optional, from the project spec)'],u,{}),f('lmax',['حد أقصى (اختياري، من مواصفة المشروع)','Max limit (optional, from the project spec)'],u,{})];
const PCI=3.6839; /* 1 MN/m3 = 3.6839 lb/in3 (1 pci = 271.447 kPa/m3) */
const areaOf=dia=>Math.PI*dia*dia/4; /* mm2 */
/* read stage rows: stress from load (kN) or direct stress (MPa); settlement = mean of entered dials x lever ratio */
function stages(d,tid,lever,A){
 const out=[];
 rowsOK(d,tid,['F','sg','s','d1','d2','d3']).forEach(r=>{
  const F=N(r.raw.F);let sg=N(r.raw.sg);
  if(ok(F)&&ok(A))sg=F*1000/A;
  let s=NaN;
  if(ok(N(r.raw.s)))s=N(r.raw.s);
  else{const ds=['d1','d2','d3'].map(k=>N(r.raw[k])).filter(ok);if(ds.length)s=mean(ds)}
  if(ok(s))s=s*lever;
  out.push({i:r.i,lbl:r.raw.lbl||String(r.i+1),cyc:r.raw.cyc||'L',F,sg,s});
 });
 return out;
}
function linfit(pts){ /* y = a + b.x least squares */
 const n=pts.length;if(n<2)return null;
 let sx=0,sy=0,sxx=0,sxy=0;pts.forEach(p=>{sx+=p[0];sy+=p[1];sxx+=p[0]*p[0];sxy+=p[0]*p[1]});
 const dn=n*sxx-sx*sx;if(Math.abs(dn)<1e-12)return null;
 const b=(n*sxy-sx*sy)/dn,a=(sy-b*sx)/n;return {a,b};
}
function quadfit(pts){ /* y = a0 + a1.x + a2.x^2 least squares, normal equations */
 const n=pts.length;if(n<3)return null;
 let s0=n,s1=0,s2=0,s3=0,s4=0,t0=0,t1=0,t2=0;
 pts.forEach(p=>{const x=p[0],y=p[1],x2=x*x;s1+=x;s2+=x2;s3+=x2*x;s4+=x2*x2;t0+=y;t1+=x*y;t2+=x2*y});
 const M=[[s0,s1,s2,t0],[s1,s2,s3,t1],[s2,s3,s4,t2]];
 for(let c=0;c<3;c++){let piv=c;for(let r2=c+1;r2<3;r2++)if(Math.abs(M[r2][c])>Math.abs(M[piv][c]))piv=r2;
  if(Math.abs(M[piv][c])<1e-14)return null;
  const tmp=M[c];M[c]=M[piv];M[piv]=tmp;
  for(let r2=0;r2<3;r2++){if(r2===c)continue;const fc=M[r2][c]/M[c][c];for(let k=c;k<4;k++)M[r2][k]-=fc*M[c][k]}}
 return {a0:M[0][3]/M[0][0],a1:M[1][3]/M[1][1],a2:M[2][3]/M[2][2]};
}
/* ASTM D1196-24 Fig 8 digitized (log-log): k'u -> ku, both in lb/in3 */
const FIG8=[[100,105],[200,218],[300,350],[400,510],[500,690],[600,870],[655,1000]];
function fig8corr(kpci){
 const lg=FIG8.map(p=>[Math.log10(p[0]),Math.log10(p[1])]);
 const x=Math.log10(kpci);
 let y;
 if(x<=lg[0][0])y=lg[0][1]+(x-lg[0][0])*(lg[1][1]-lg[0][1])/(lg[1][0]-lg[0][0]);
 else if(x>=lg[lg.length-1][0])y=lg[lg.length-1][1]+(x-lg[lg.length-1][0])*(lg[lg.length-1][1]-lg[lg.length-2][1])/(lg[lg.length-1][0]-lg[lg.length-2][0]);
 else{for(let i=0;i<lg.length-1;i++){if(x>=lg[i][0]&&x<=lg[i+1][0]){y=lg[i][1]+(x-lg[i][0])*(lg[i+1][1]-lg[i][1])/(lg[i+1][0]-lg[i][0]);break}}}
 return Math.pow(10,y);
}
function satK(ku,d,ds,b){ /* D1196-24 Eq 3 (SI); returns {K, note} */
 const r=d/ds;
 if(!ok(b)||b>=1905)return {K:ku,r,full:true};
 return {K:ku*(r+(b/1905)*(1-r)),r,full:false};
}
MH._plt={fig8corr,satK,quadfit,linfit,FIG8};
const diaFields=(def,extra)=>[sel('diaSel',['قطر لوحة التحميل','Loading plate diameter'],[['300','300 mm','300 mm'],['600','600 mm','600 mm'],['762','762 mm','762 mm'],['X','أخرى (أدخلها يدوياً)','Other (enter manually)']],{def:def||'762'}),
 f('dia',['القطر اليدوي (عند اختيار «أخرى»)','Custom diameter (when Other is selected)'],'mm',{min:1})].concat(extra||[]);
const diaOf=d=>d.f.diaSel==='X'?N(d.f.dia):N(d.f.diaSel);

/* ================= plt: stress-settlement curve and modulus of soil reaction k ================= */
MH.def({id:'plt',grp:'p_test',std:'ASTM D1196 / AASHTO T222 / CRD-C 655 / FDOT T222',ed:'D1196-24 + D1195-21 + FDOT FM 1-T222 (2025) (full free texts)',
 verify:['إجراءات الجلوس والتثبيت ومعادلة k\'u عند 69.0 kPa وتصحيح الأصل (شكل 7) وتصحيح التشبع (معادلة 3) مطابقة للنص الكامل المجاني D1196-24؛ منحنى شكل 8 رُقمن من المنحنى المنشور (تقريبي، ويمكن إدخال قيمة دقيقة يدوياً)؛ معادلات FDOT للـ E وk مطابقة للنص الرسمي المجاني FM 1-T222','Seating and holding procedures, the k\'u equation at 69.0 kPa, the Fig 7 origin correction and the Eq 3 saturation correction checked against the full free D1196-24 text; the Fig 8 curve is digitized from the published figure (approximate, with a manual override); the FDOT E and k equations checked against the official free FM 1-T222 text'],
 name:['منحنى الإجهاد والهبوط ومعامل رد فعل التربة k','Stress-settlement curve and modulus of soil reaction k'],
 desc:['إدخال قراءات مراحل التحميل والهبوط، رسم منحنى الإجهاد والهبوط مع تصحيح الأصل، وحساب k\'u عند 69.0 kPa ثم ku بتصحيح انحناء اللوحة وK بتصحيح التشبع، ومعادلات FDOT (E وk).','Enter loading-stage load and settlement readings, plot the stress-settlement curve with the origin correction, and compute k\'u at 69.0 kPa, then ku with the plate-bending correction and K with the saturation correction, plus the FDOT E and k equations.'],
 about:['يُحمَّل اللوح على مراحل بعد الجلوس: حسب AASHTO T222 بحمل سريع يعطي هبوطاً 0.25–0.50 مم ثم يُرفع ويُعاد الجلوس بنصفه؛ وحسب CRD-C 655 بإجهاد 6.9 ثم 13.8 kPa. تُثبَّت كل مرحلة حتى يصبح معدل الهبوط ≤0.02 مم/دقيقة لثلاث دقائق متتالية (عشر دقائق في CRD). يُحسب k\'u = 69.0 kPa ÷ متوسط الهبوط عند 69.0 kPa بعد تصحيح الأصل بخط مستقيم يمر بنقطة الأصل موازياً للجزء الخطي من المنحنى (شكل 7). إذا كان k\'u ≥ 54.3 kPa/mm يُستأنف التحميل بمراحل 34.5 kPa حتى 207 kPa. يُصحَّح k\'u إلى ku بمنحنى شكل 8 (مرونة اللوحة نفسها)، وإلى K للتربة المشبعة بالمعادلة 3. لا يُخرج التقرير أي قدرة تحمل ولا معامل بدون ذكر معادلته وافتراضاته ونطاق تطبيقه.','The plate is loaded in stages after seating: per AASHTO T222 a quick load giving 0.25-0.50 mm deflection, released and reseated at half; per CRD-C 655 a stress of 6.9 then 13.8 kPa. Each stage is held until the deflection rate is <= 0.02 mm/min for 3 consecutive minutes (10 min for CRD). k\'u = 69.0 kPa / mean deflection at 69.0 kPa after the origin correction by a straight line through the origin parallel to the linear portion (Fig 7). If k\'u >= 54.3 kPa/mm, loading continues in 34.5 kPa increments to 207 kPa. k\'u is corrected to ku with the Fig 8 plate-bending curve and to K for the saturated soil with Eq 3. The report never outputs a bearing capacity or a coefficient without naming its equation, assumptions and applicability range.'],
 steps:[['جهّز سطح الاختبار وثبّت اللوحة ونظام القياس وطبّق حمل الجلوس حسب الإجراء المختار','Prepare the test surface, set the plate and measuring system, and apply the seating load of the selected procedure'],['حمّل على مراحل متساوية وسجل قراءات العزوم عند ثبات معدل الهبوط','Load in equal increments and record the dial readings once the deflection rate stabilizes'],['إذا كان k\'u ≥ 54.3 kPa/mm استأنف التحميل بمراحل 34.5 kPa حتى 207 kPa ثم طبّق تصحيح شكل 7','If k\'u >= 54.3 kPa/mm continue in 34.5 kPa increments to 207 kPa, then apply the Fig 7 correction']],
 fields:diaFields('762',[
  sel('proc',['الإجراء المتبع (يُسجَّل في التقرير)','Procedure followed (recorded in the report)'],[['T222','AASHTO T222 / D1196 (طرق — highway)','AASHTO T222 / D1196 (highway)'],['CRD','CRD-C 655 (مطارات — airfield)','CRD-C 655 (airfield)'],['FDOT','FDOT FM 1-T222','FDOT FM 1-T222']]),
  f('lever',['معامل الرافعة (نسبة مضاعفة قراءة العقرب)','Lever ratio (dial multiplier)'],'-',{def:'1',min:0.0001}),
  sel('origin',['تصحيح أصل المنحنى (شكل 7)','Curve origin correction (Fig 7)'],[['auto','تلقائي: خط مستقيم على الجزء الخطي (≥69 kPa)','Automatic: straight line on the linear portion (>= 69 kPa)'],['man','إزاحة يدوية تُدخل أدناه','Manual offset entered below'],['none','بدون تصحيح','No correction']]),
  f('off',['إزاحة الأصل اليدوية على محور الهبوط','Manual origin offset on the settlement axis'],'mm',{min:0}),
  sel('fig8',['تصحيح انحناء اللوحة (شكل 8 من D1196)','Plate-bending correction (D1196 Fig 8)'],[['Y','نعم — منحنى مرقمن (تقريبي)','Yes - digitized curve (approximate)'],['M','قيمة ku تُدخل يدوياً من نسختك','Manual ku value from your copy'],['N','بدون','None']]),
  f('fig8k',['قيمة ku اليدوية (عند اختيار «يدوي»)','Manual ku (when Manual is selected)'],'MN/m³',{min:0}),
  f('ds',['انفعال التربة الطبيعية d في جهاز الإنضمام تحت 69.0 kPa','Natural-soil consolidometer deformation d under 69.0 kPa'],'mm',{min:0}),
  f('dss',['انفعال التربة المشبعة ds تحت 69.0 kPa','Soaked-soil consolidometer deformation ds under 69.0 kPa'],'mm',{min:0}),
  f('b',['سماكة طبقة الأساس b (تصحيح التشبع)','Base course thickness b (saturation correction)'],'mm',{min:0})
 ].concat(limF('MN/m³'))),
 tables:[{id:'st',title:['مراحل التحميل (قراءات العزوم بالمليمتر)','Loading stages (dial readings in mm)'],add:true,cols:[
   tcol('lbl',['المرحلة','Stage']),
   scol('cyc',['الدورة','Cycle'],[['L','تحميل أول','First loading'],['U','تفريغ','Unloading'],['L2','تحميل ثاني','Second loading']],{def:'L'}),
   ncol('F',['الحمل F','Load F'],'kN',{min:0}),
   ncol('sg',['أو الإجهاد σ0','or stress σ0'],'MPa',{min:0}),
   ncol('d1',['عقرب 1','Dial 1'],'mm',{min:0}),
   ncol('d2',['عقرب 2','Dial 2'],'mm',{min:0}),
   ncol('d3',['عقرب 3','Dial 3'],'mm',{min:0})],rows:8}],
 calc(d,R){
  const dia=diaOf(d);
  if(!ok(dia)||dia<=0)return R.err('أدخل قطر لوحة صحيحاً','Enter a valid plate diameter');
  const A=areaOf(dia),lever=ok(N(d.f.lever))?N(d.f.lever):1;
  R.step('Plate diameter d = '+fmt(dia,0)+' mm; area A = pi.d^2/4 = '+fmt(A,0)+' mm2; radius R = '+fmt(dia/2,1)+' mm; lever ratio = '+fmt(lever,3));
  const all=stages(d,'st',lever,A);
  const first=all.filter(r=>r.cyc==='L'&&ok(r.sg)&&ok(r.s)).sort((a,b)=>a.sg-b.sg);
  const unl=all.filter(r=>r.cyc==='U'&&ok(r.sg)&&ok(r.s)).sort((a,b)=>b.sg-a.sg);
  const sec=all.filter(r=>r.cyc==='L2'&&ok(r.sg)&&ok(r.s)).sort((a,b)=>a.sg-b.sg);
  if(first.length<2)return R.err('أدخل مرحلتين صحيحتين على الأقل في دورة التحميل الأولى (حمل أو إجهاد، وقراءة هبوط واحدة على الأقل)','Enter at least two valid first-loading stages (load or stress, plus at least one settlement reading)');
  all.forEach(r=>{if(ok(r.sg)&&!ok(r.s))R.warn('المرحلة {l}: لا توجد قراءة هبوط صالحة؛ أُهملت','Stage {l}: no valid settlement reading; skipped',{l:r.lbl})});
  R.tab('قراءات دورة التحميل الأولى','First-loading readings',[['المرحلة','Stage'],['σ0 (MPa)','σ0 (MPa)'],['s (mm)','s (mm)']],
   first.map(r=>[r.lbl,r.sg,r.s]),[0,4,3]);
  /* --- origin correction (Fig 7) --- */
  let off=0,offNote='';
  if(d.f.origin==='man'){off=N(d.f.off);if(!ok(off)||off<0){R.warn('إزاحة يدوية غير صالحة؛ عُدّلت إلى صفر','Invalid manual offset; set to zero');off=0}
   offNote='manual offset '+fmt(off,3)+' mm entered by the user'}
  else if(d.f.origin==='auto'){
   const linPts=first.filter(r=>r.sg>=0.069).map(r=>[r.s,r.sg]);
   const use=linPts.length>=2?linPts:first.map(r=>[r.s,r.sg]);
   const lf=linfit(use);
   if(lf&&lf.b>0){const xint=-lf.a/lf.b;
    if(xint>0){off=xint;offNote='automatic: least-squares line on the linear portion (sigma = '+fmt(lf.a,4)+' + '+fmt(lf.b,4)+'.s), x-intercept '+fmt(off,3)+' mm'}
    else offNote='automatic: fitted line crosses zero stress at a negative settlement ('+fmt(xint,3)+' mm); no seating gap, no correction applied';
   }else{R.warn('تعذّر ملاءمة خط مستقيم للجزء الخطي؛ لم يُطبَّق تصحيح الأصل','Could not fit a straight line to the linear portion; no origin correction applied');offNote='none (fit failed)'}
   if(linPts.length<2&&lf)R.note('عدد المراحل فوق 69 kPa أقل من اثنتين؛ مُلاءمة الخط تمت على كل المراحل','Fewer than two stages above 69 kPa; the line was fitted on all stages');
  } else offNote='no origin correction applied (user choice)';
  R.assumeT('تصحيح الأصل: {n}','Origin correction: {n}',{n:offNote});
  const corr=first.map(r=>({sg:r.sg,s:Math.max(r.s-off,0)}));
  if(off>0)R.step('Corrected settlement s\' = s - '+fmt(off,3)+' mm (Fig 7: straight line through the origin parallel to the linear portion)');
  /* --- k'u at 69.0 kPa --- */
  if(first[first.length-1].sg<0.069)return R.err('أقصى إجهاد {m} MPa أقل من 69.0 kPa؛ لا يمكن قراءة الهبوط عند 69.0 kPa','Maximum stress {m} MPa is below 69.0 kPa; the deflection at 69.0 kPa cannot be read',{m:fmt(first[first.length-1].sg,3)});
  const curve=corr.map(r=>[r.sg,r.s]);
  const s69=MH.lin(curve,0.069);
  const ku1=69.0/s69;
  R.step('Deflection at sigma = 69.0 kPa from the corrected curve (linear interpolation between measured stages): s = '+fmt(s69,3)+' mm');
  R.kpi('معامل رد فعل التربة k\'u (غير مصحح لانحناء اللوحة)','Uncorrected modulus of soil reaction k\'u',ku1,'MN/m³',1,1);
  R.kpi('k\'u','k\'u',ku1*PCI,'lb/in³',0);
  R.step('k\'u = 69.0 kPa / '+fmt(s69,3)+' mm = '+fmt(ku1,1)+' kPa/mm = '+fmt(ku1,1)+' MN/m3 ('+fmt(ku1*PCI,0)+' lb/in3)  [Eq 2]');
  if(ku1>=54.3)R.note('k\'u = '+fmt(ku1,1)+' ≥ 54.3 kPa/mm: حسب D1196 12.1 يُستأنف التحميل بمراحل 34.5 kPa حتى 207 kPa (تحقق أن بياناتك وصلت 207 kPa قبل اعتماد المنحنى المصحح)','k\'u = '+fmt(ku1,1)+' >= 54.3 kPa/mm: per D1196 12.1 loading continues in 34.5 kPa increments to 207 kPa (verify your data reached 207 kPa before relying on the corrected curve)');
  else R.note('k\'u = '+fmt(ku1,1)+' < 54.3 kPa/mm: يُعد الاختبار مكتملاً عند هذا الحد حسب D1196','k\'u = '+fmt(ku1,1)+' < 54.3 kPa/mm: the test is considered complete at this point per D1196');
  /* --- Fig 8 plate-bending correction --- */
  let ku=ku1,figNote='not applied (user choice)';
  if(d.f.fig8==='M'){const m=N(d.f.fig8k);
   if(ok(m)&&m>0){ku=m;figNote='manual ku = '+fmt(m,1)+' MN/m3 entered by the user from their standard copy'}
   else R.warn('اختيرت قيمة ku يدوية دون إدخالها؛ استُخدم k\'u كما هو','Manual ku selected but not entered; k\'u used as is')}
  else if(d.f.fig8==='Y'){const kp=ku1*PCI,kc=fig8corr(kp);ku=kc/PCI;
   figNote='digitized Fig 8 (log-log interpolation): k\'u = '+fmt(kp,0)+' lb/in3 -> ku = '+fmt(kc,0)+' lb/in3 = '+fmt(ku,1)+' MN/m3';
   if(kp<100||kp>655)R.warn('k\'u = '+fmt(kp,0)+' lb/in³ خارج مدى المنحنى المرقمن (100–655)؛ القيمة استكمال خارجي تقريبي — أدخل القيمة يدوياً من نسختك','k\'u = '+fmt(kp,0)+' lb/in³ is outside the digitized curve range (100-655); the value is an approximate extrapolation - enter the exact value manually from your copy')}
  R.assumeT('تصحيح انحناء اللوحة: {n}','Plate-bending correction: {n}',{n:figNote});
  if(d.f.fig8!=='N'&&Math.abs(ku-ku1)>1e-9){
   R.kpi('معامل رد فعل التربة ku (مصحح لانحناء اللوحة)','Modulus of soil reaction ku (plate-bending corrected)',ku,'MN/m³',1,1);
   R.kpi('ku','ku',ku*PCI,'lb/in³',0)}
  /* --- saturation correction (Eq 3) --- */
  const dn=N(d.f.ds),dso=N(d.f.dss),bb=N(d.f.b);
  let Kfinal=ku;
  if(ok(dn)||ok(dso)){
   if(!ok(dn)||!ok(dso)||dso<=0)R.warn('تصحيح التشبع يتطلب d وds معاً (ds > 0)؛ لم يُطبَّق','The saturation correction needs both d and ds (ds > 0); not applied');
   else{const s=satK(ku,dn,dso,bb);Kfinal=s.K;
    if(s.full){R.note('سماكة الأساس ≥ 1905 مم (أو غير مدخلة): K = ku حسب المعادلة 3','Base thickness >= 1905 mm (or not entered): K = ku per Eq 3')}
    R.kpi('معامل رد فعل التربة المشبعة K','Saturated modulus of soil reaction K',Kfinal,'MN/m³',1,1);
    R.step('Saturation correction (Eq 3, SI): d/ds = '+fmt(dn,3)+'/'+fmt(dso,3)+' = '+fmt(s.r,3)+'; K = ku x [d/ds + (b/1905)(1 - d/ds)] = '+fmt(ku,1)+' x ['+fmt(s.r,3)+' + ('+fmt(ok(bb)?bb:1905,0)+'/1905)(1 - '+fmt(s.r,3)+')] = '+fmt(Kfinal,1)+' MN/m3')}}
  /* --- FDOT FM 1-T222 --- */
  if(d.f.proc==='FDOT'){
   const lf=linfit((first.filter(r=>r.sg>=0.069).length>=2?first.filter(r=>r.sg>=0.069):first).map(r=>[r.s,r.sg]));
   const dres=lf&&lf.b>0?Math.max(-lf.a/lf.b,0):0;
   const dcorr=1.27+dres;
   if(first[first.length-1].s<dcorr)R.warn('أقصى هبوط مقاس {m} مم أقل من δ المصححة {c} مم؛ معادلات FDOT لم تُحسب','Maximum measured deflection {m} mm is below the corrected delta {c} mm; the FDOT equations were not computed',{m:fmt(first[first.length-1].s,2),c:fmt(dcorr,2)});
   else{
    const rawC=first.map(r=>[r.s,r.sg]);
    const sgf=MH.lin(rawC,dcorr);
    const E=1.18*sgf*(dia/2)/1.27,kf=sgf/1.27*1000;
    R.step('FDOT FM 1-T222: residual deflection (x-intercept of the straight portion) = '+fmt(dres,3)+' mm; delta_corrected = 1.27 + '+fmt(dres,3)+' = '+fmt(dcorr,3)+' mm; stress read from the curve at delta_corrected: sigma = '+fmt(sgf,4)+' MPa');
    R.step('E = 1.18.sigma.R/delta = 1.18 x '+fmt(sgf,4)+' MPa x '+fmt(dia/2,1)+' mm / 1.27 mm = '+fmt(E,1)+' MPa');
    R.kpi('معامل مرونة التربة E (FDOT)','Soil modulus E (FDOT)',E,'MPa',1,1);
    R.kpi('معامل رد فعل التربة k (FDOT عند 1.27 مم)','Modulus of soil reaction k (FDOT at 1.27 mm)',kf,'MN/m³',1,1);
    R.kpi('k (FDOT)','k (FDOT)',kf*PCI,'lb/in³',0);
    R.step('k = sigma/delta = '+fmt(sgf,4)+' MPa / 1.27 mm = '+fmt(kf,1)+' MN/m3 ('+fmt(kf*PCI,0)+' pci)');
    R.note('حسب FDOT: ثلاثة أحمال جلوس، كل منها إلى هبوط 0.030 بوصة (0.762 مم)','Per FDOT: three seating load applications, each to 0.030 in. (0.762 mm) deflection');
   }
  }
  /* --- repetitive cycles (D1195 12.1) --- */
  if(unl.length||sec.length){
   const smax=first[first.length-1].s;
   if(unl.length){const sres=unl[unl.length-1].s;
    R.tab('تحليل التفريغ عند أقصى حمل','Unloading analysis at maximum load',[['البند','Item'],['القيمة (مم)','Value (mm)']],[['أقصى هبوط','Maximum deflection',smax],['الهبوط المتبقي بعد التفريغ','Residual deflection after unloading',sres],['الارتداد','Rebound',smax-sres]].map(r=>[r[0]+'','' ,r[2]]).map(r=>[r[0],r[2]]),[0,3]);
    R.step('D1195 12.1: maximum deflection '+fmt(smax,2)+' mm; residual deflection after release '+fmt(unl[unl.length-1].s,2)+' mm; rebound '+fmt(smax-unl[unl.length-1].s,2)+' mm')}
   if(sec.length)R.note('دورة التحميل الثانية مسجلة ('+sec.length+' مرحلة) وتظهر في المنحنى؛ تقييم Ev1/Ev2 يتم في أداة DIN 18134','Second loading cycle recorded ('+sec.length+' stages) and shown on the curve; the Ev1/Ev2 evaluation is in the DIN 18134 tool');
  }
  /* --- acceptance + chart --- */
  R.check('معامل رد فعل التربة النهائي','Final modulus of soil reaction',Kfinal,d.f.lmin,d.f.lmax,'MN/m³',1);
  const ser=[{pts:first.map(r=>[r.s,r.sg*1000]),color:'#C9A64B',dots:1}];
  if(off>0)ser.push({pts:corr.map(r=>[r.s,r.sg*1000]),color:'#35d07f',dots:1});
  if(unl.length)ser.push({pts:unl.map(r=>[r.s,r.sg*1000]),color:'#e07070',dots:1});
  if(sec.length)ser.push({pts:sec.map(r=>[r.s,r.sg*1000]),color:'#7090e0',dots:1});
  R.chartXY({title:['منحنى الإجهاد والهبوط (الذهبي: مقاس، الأخضر: مصحح الأصل، الأحمر: تفريغ، الأزرق: تحميل ثانٍ)','Stress-settlement curve (gold: measured, green: origin-corrected, red: unloading, blue: second loading)'],xl:['الهبوط s (مم)','Settlement s (mm)'],yl:['الإجهاد σ0 (kPa)','Stress σ0 (kPa)'],series:ser,hlines:[{y:69,color:'#888888',dash:[4,4]}]});
  R.eq('k\'u = 69.0 kPa / average deflection at 69.0 kPa (ASTM D1196-24 Eq 2)','origin correction: straight line through the origin parallel to the linear portion (D1196-24 12.1, Fig 7)','ku from k\'u by the Fig 8 plate-bending curve (digitized; approximate)','K = ku[d/ds + (b/1905)(1 - d/ds)] (D1196-24 Eq 3, SI)','FDOT FM 1-T222: E = 1.18.sigma.R/delta and k = sigma/delta at delta = 0.050 in. (1.27 mm), with delta_corrected = 0.050 in. + delta_residual');
  R.src(SRC.d1196);if(d.f.proc==='FDOT')R.src(SRC.fdot);R.src(SRC.d1195);
 },
 ex:{f:{diaSel:'762',dia:'',proc:'T222',lever:'1',origin:'auto',off:'',fig8:'N',fig8k:'',ds:'',dss:'',b:'',lmin:'',lmax:''},
     t:{st:[{lbl:'1',cyc:'L',F:'15.7',sg:'',d1:'0.67',d2:'0.68',d3:''},{lbl:'2',cyc:'L',F:'31.5',sg:'',d1:'0.84',d2:'0.85',d3:''},{lbl:'3',cyc:'L',F:'47.2',sg:'',d1:'1.02',d2:'1.01',d3:''},{lbl:'4',cyc:'L',F:'62.9',sg:'',d1:'1.19',d2:'1.19',d3:''},{lbl:'5',cyc:'L',F:'78.7',sg:'',d1:'1.36',d2:'1.37',d3:''},{lbl:'6',cyc:'L',F:'94.4',sg:'',d1:'1.53',d2:'1.54',d3:''}]}}});
/* ================= ev: DIN 18134 / D1195 strain modulus Ev1/Ev2 ================= */
MH.def({id:'ev',grp:'p_din',std:'DIN 18134 / ASTM D1195',ed:'DIN 18134:2012-04 + D1195-21 (full free texts)',
 verify:['معادلتا الملاءمة s = a0 + a1.σ0 + a2.σ0² وEv = 1.5r/(a1 + a2.σ0max) وقواعد إهمال أول مرحلة مطابقة للنصين الكاملين المجانيين، والمثال المحلول في DIN 18134 (جدول 4) يُعاد إنتاجه تماماً: Ev1 = 29.0 وEv2 = 77.7 والنسبة 2.68','The fit equations s = a0 + a1.σ0 + a2.σ0² and Ev = 1.5r/(a1 + a2.σ0max) and the stage-neglect rules checked against both full free texts; the DIN 18134 worked example (Table 4) is reproduced exactly: Ev1 = 29.0, Ev2 = 77.7, ratio 2.68'],
 name:['معامل الانفعال Ev1/Ev2 (الدورتان)','Strain modulus Ev1/Ev2 (two cycles)'],
 desc:['ملاءمة منحنى الهبوط لدورتي التحميل بكثير حدود من الدرجة الثانية وحساب Ev1 وEv2 ونسبتهما حسب DIN 18134 وASTM D1195.','Fit each loading cycle with a second-degree polynomial and compute Ev1, Ev2 and their ratio per DIN 18134 and ASTM D1195.'],
 about:['يُحمَّل اللوح على ست مراحل على الأقل بعد إجهاد تمهيدي 0.01 MPa (0.005 للوحة 762 مم)، ثم يُفرَّغ إلى 50% و25% و2% من الحمل الأقصى، ثم يُحمَّل ثانية حتى المرحلة قبل الأخيرة من الدورة الأولى. زمن التثبيت 120 ثانية (60 ثانية لأساسات الطرق). حدود المراحل: 0.5 MPa أو 5 مم للوحة 300 مم، 0.25 MPa أو 8 مم للوحة 600 مم، 0.2 MPa أو 13 مم للوحة 762 مم. تُلاءم كل دورة بالعلاقة s = a0 + a1.σ0 + a2.σ0² بأقل مربعات، مع إهمال المرحلة الأولى من الدورة الأولى وتضمين أول مرحلة من الدورة الثانية، ويُؤخذ σ0max من الدورة الأولى للمعادلتين. Ev = 1.5r/(a1 + a2.σ0max). لا يُبنى أي حكم قبول داخل الأداة: النسبة الشائعة في المواصفات الألمانية Ev2/Ev1 ≤ 2.2–2.5 تُدخلها أنت كحد من مواصفة مشروعك.','The plate is loaded in at least six stages after a 0.01 MPa preload (0.005 MPa for the 762 mm plate), unloaded to 50 / 25 / 2 % of the maximum, then reloaded to the penultimate stage of the first cycle. Hold time 120 s (60 s for road bases). Stage limits: 0.5 MPa or 5 mm (300 mm plate), 0.25 MPa or 8 mm (600 mm), 0.2 MPa or 13 mm (762 mm). Each cycle is fitted with s = a0 + a1.σ0 + a2.σ0² by least squares, neglecting the first stage of the first cycle and including the first stage of the second; σ0max is taken from the first cycle for both. Ev = 1.5r/(a1 + a2.σ0max). No acceptance judgement is built in: the common German specification ratio Ev2/Ev1 <= 2.2-2.5 is yours to enter as a project limit.'],
 steps:[['طبّق الإجهاد التمهيدي وثبّت أجهزة القياس ثم حمّل الدورة الأولى على 6 مراحل على الأقل','Apply the preload, set the gauges, then load the first cycle in at least 6 stages'],['فرّغ إلى 50% و25% و2% ثم حمّل الدورة الثانية حتى المرحلة قبل الأخيرة من الدورة الأولى','Unload to 50 / 25 / 2 %, then load the second cycle to the penultimate first-cycle stage'],['أدخل قراءات الدورتين؛ الأداة تُهمل أول مرحلة من الدورة الأولى تلقائياً في الملاءمة','Enter both cycles; the tool automatically neglects the first stage of the first cycle in the fit']],
 fields:diaFields('300',[
  f('lever',['معامل الرافعة (نسبة مضاعفة قراءة العقرب)','Lever ratio (dial multiplier)'],'-',{def:'1',min:0.0001})
 ].concat(limF('Ev2/Ev1'))),
 tables:[
  {id:'c1',title:['الدورة الأولى (شاملة مرحلة الإجهاد التمهيدي)','First cycle (including the preload stage)'],add:true,cols:[
   ncol('F',['الحمل F','Load F'],'kN',{min:0}),ncol('sg',['أو الإجهاد σ0','or stress σ0'],'MPa',{min:0}),ncol('s',['الهبوط s','Settlement s'],'mm',{min:0})],rows:7},
  {id:'c2',title:['الدورة الثانية (شاملة مرحلة الإجهاد التمهيدي)','Second cycle (including the preload stage)'],add:true,cols:[
   ncol('F',['الحمل F','Load F'],'kN',{min:0}),ncol('sg',['أو الإجهاد σ0','or stress σ0'],'MPa',{min:0}),ncol('s',['الهبوط s','Settlement s'],'mm',{min:0})],rows:6}],
 calc(d,R){
  const dia=diaOf(d);
  if(!ok(dia)||dia<=0)return R.err('أدخل قطر لوحة صحيحاً','Enter a valid plate diameter');
  const A=areaOf(dia),r=dia/2,lever=ok(N(d.f.lever))?N(d.f.lever):1;
  const c1=stages(d,'c1',lever,A).filter(x=>ok(x.sg)&&ok(x.s)).sort((a,b)=>a.sg-b.sg);
  const c2=stages(d,'c2',lever,A).filter(x=>ok(x.sg)&&ok(x.s)).sort((a,b)=>a.sg-b.sg);
  if(c1.length<4)return R.err('الدورة الأولى تحتاج 4 قراءات صحيحة على الأقل (بعد إهمال الأولى تبقى 3 للملاءمة)','The first cycle needs at least 4 valid readings (3 remain for the fit after neglecting the first)');
  if(c2.length<3)return R.err('الدورة الثانية تحتاج 3 قراءات صحيحة على الأقل','The second cycle needs at least 3 valid readings');
  if(c1.length<7)R.note('الدورة الأولى بها {n} مراحل؛ DIN 18134 يشترط 6 مراحل تحميل على الأقل بعد التمهيدي','The first cycle has {n} stages; DIN 18134 requires at least 6 loading stages after the preload',{n:c1.length-1});
  const smax=c1[c1.length-1].sg;
  const lim=dia<=450?{p:0.5,s:5}:dia<=681?{p:0.25,s:8}:{p:0.2,s:13};
  if(smax>lim.p+1e-9)R.warn('أقصى إجهاد {m} MPa يتجاوز حد اللوحة {d} مم ({p} MPa) حسب D1195 11.2','Maximum stress {m} MPa exceeds the {d} mm plate limit ({p} MPa) per D1195 11.2',{m:fmt(smax,3),d:fmt(dia,0),p:lim.p});
  if(c1[c1.length-1].s>lim.s)R.warn('أقصى هبوط {m} مم يتجاوز حد اللوحة {d} مم ({s} مم) حسب D1195 11.2','Maximum settlement {m} mm exceeds the {d} mm plate limit ({s} mm) per D1195 11.2',{m:fmt(c1[c1.length-1].s,2),d:fmt(dia,0),s:lim.s});
  const fit1=quadfit(c1.slice(1).map(x=>[x.sg,x.s]));
  const fit2=quadfit(c2.map(x=>[x.sg,x.s]));
  if(!fit1||!fit2)return R.err('تعذّرت ملاءمة كثير الحدود (تحقق من تنوع قراءات الإجهاد)','Polynomial fit failed (check that the stress readings vary)');
  R.assumeT('حسب 12.2.4: أُهملت أول مرحلة من الدورة الأولى (التمهيدي عند σ0 = {p} MPa) في ملاءمتها، وضُمّت أول مرحلة من الدورة الثانية، وσ0max = {m} MPa من الدورة الأولى استُخدم في المعادلتين','Per 12.2.4: the first stage of the first cycle (preload at σ0 = {p} MPa) was neglected in its fit, the first stage of the second cycle was included, and σ0max = {m} MPa from the first cycle was used in both',{p:fmt(c1[0].sg,3),m:fmt(smax,3)});
  R.step('Cycle 1 fit (stages 2-'+c1.length+'): s = '+fmt(fit1.a0,3)+' + '+fmt(fit1.a1,3)+'.σ0 + '+fmt(fit1.a2,3)+'.σ0^2');
  R.step('Cycle 2 fit (all stages): s = '+fmt(fit2.a0,3)+' + '+fmt(fit2.a1,3)+'.σ0 + '+fmt(fit2.a2,3)+'.σ0^2');
  const Ev1=1.5*r/(fit1.a1+fit1.a2*smax),Ev2=1.5*r/(fit2.a1+fit2.a2*smax);
  if(!(Ev1>0)||!(Ev2>0))return R.err('قيمة Ev غير موجبة؛ راجع جودة المنحنى (قاع الملاءمة عند σ0max سالب)','Non-positive Ev; check the curve quality (the fit denominator at σ0max is negative)');
  R.step('Ev1 = 1.5 x '+fmt(r,1)+' mm / ('+fmt(fit1.a1,3)+' + '+fmt(fit1.a2,3)+' x '+fmt(smax,3)+') = '+fmt(Ev1,1)+' MN/m2');
  R.step('Ev2 = 1.5 x '+fmt(r,1)+' mm / ('+fmt(fit2.a1,3)+' + '+fmt(fit2.a2,3)+' x '+fmt(smax,3)+') = '+fmt(Ev2,1)+' MN/m2');
  R.kpi('معامل الانفعال Ev1 (الدورة الأولى)','Strain modulus Ev1 (first cycle)',Ev1,'MN/m²',1,1);
  R.kpi('معامل الانفعال Ev2 (الدورة الثانية)','Strain modulus Ev2 (second cycle)',Ev2,'MN/m²',1,1);
  const ratio=Ev2/Ev1;
  R.kpi('النسبة Ev2/Ev1','Ratio Ev2/Ev1',ratio,'',2,1);
  R.note('النسبة الشائعة في المواصفات الألمانية Ev2/Ev1 ≤ 2.2–2.5 ليست حداً مدمجاً؛ أدخل حد مشروعك في خانتي الحد الأدنى/الأقصى','The common German specification ratio Ev2/Ev1 <= 2.2-2.5 is not a built-in limit; enter your project limit in the min/max fields');
  R.tab('معاملات الملاءمة','Fit coefficients',[['المعامل','Coefficient'],['الدورة الأولى','First cycle'],['الدورة الثانية','Second cycle']],
   [['a0 (mm)',fit1.a0,fit2.a0],['a1 (mm/(MN/m²))',fit1.a1,fit2.a1],['a2 (mm/(MN/m²)²)',fit1.a2,fit2.a2]],[0,3,3]);
  R.check('النسبة Ev2/Ev1','Ratio Ev2/Ev1',ratio,d.f.lmin,d.f.lmax,'',2);
  const mk=(fit)=>{const pts=[];const n=20;for(let i=0;i<=n;i++){const x=smax*i/n;pts.push([fit.a0+fit.a1*x+fit.a2*x*x,x*1000])}return pts};
  R.chartXY({title:['منحنيا الهبوط والإجهاد مع الملاءمتين (الذهبي: أولى، الأخضر: ثانية)','Load-settlement curves with the fits (gold: first cycle, green: second)'],xl:['الهبوط s (مم)','Settlement s (mm)'],yl:['الإجهاد σ0 (kPa)','Stress σ0 (kPa)'],series:[
   {pts:c1.map(x=>[x.s,x.sg*1000]),color:'#C9A64B',dots:1},{pts:mk(fit1),color:'#C9A64B',dash:[5,4],line:true},
   {pts:c2.map(x=>[x.s,x.sg*1000]),color:'#35d07f',dots:1},{pts:mk(fit2),color:'#35d07f',dash:[5,4],line:true}]});
  R.eq('s = a0 + a1.σ0 + a2.σ0^2 (least squares; DIN 18134 12.2 / ASTM D1195-21 Eq 2)','Ev = 1.5.r/(a1 + a2.σ0max) (DIN 18134 Eq 3 / ASTM D1195-21 Eq 3)','first stage of cycle 1 neglected, first stage of cycle 2 included, σ0max from cycle 1 (D1195-21 12.2.4)');
  R.src(SRC.din);R.src(SRC.d1195);
 },
 ex:{f:{diaSel:'300',dia:'',lever:'1',lmin:'',lmax:''},
     t:{c1:[{F:'',sg:'0.01',s:'0'},{F:'',sg:'0.08',s:'1.15'},{F:'',sg:'0.16',s:'2.09'},{F:'',sg:'0.25',s:'2.87'},{F:'',sg:'0.33',s:'3.25'},{F:'',sg:'0.42',s:'3.80'},{F:'',sg:'0.50',s:'4.21'}],
        c2:[{F:'',sg:'0.01',s:'2.59'},{F:'',sg:'0.08',s:'3.23'},{F:'',sg:'0.16',s:'3.53'},{F:'',sg:'0.25',s:'3.79'},{F:'',sg:'0.33',s:'3.99'},{F:'',sg:'0.42',s:'4.13'}]}}});

/* ================= ks: Westergaard / DIN 18134 modulus of subgrade reaction ================= */
MH.def({id:'ks',grp:'p_din',std:'DIN 18134 / Westergaard',ed:'DIN 18134:2012-04 (full free text) + technical note (pending expert review)',
 verify:['تعريف ks = σ*0/0.00125 m عند s* = 1.25 مم باللوحة 762 مم وتصحيح الأصل بمماس نقطة الانعطاف مطابقان للنص الكامل المجاني DIN 18134، والمثال المحلول (جدول 5) يُعاد إنتاجه: ks = 148.8 MN/m³؛ معامل تحويل قطر اللوحة 2.22 من مذكرة فنية ثانوية — بانتظار مراجعة المختص','The definition ks = σ*0/0.00125 m at s* = 1.25 mm with the 762 mm plate and the inflection-tangent origin correction checked against the full free DIN 18134 text, and its worked example (Table 5) is reproduced: ks = 148.8 MN/m³; the 2.22 plate-size quotient comes from a secondary technical note - pending expert review'],
 name:['معامل ويسترجارد ks عند هبوط 1.25 مم','Westergaard modulus ks at 1.25 mm settlement'],
 desc:['قراءة الإجهاد عند هبوط 1.25 مم من منحنى التحميل (مع تصحيح أصل اختياري بمماس نقطة الانعطاف) وحساب ks بلوحة 762 مم، مع تحويل اختياري للأقطار الأخرى.','Read the stress at 1.25 mm settlement from the loading curve (with an optional inflection-tangent origin correction) and compute ks for the 762 mm plate, with an optional conversion for other diameters.'],
 about:['يُعرَّف معامل رد فعل الأساس ks (ويسترجارد) بأنه الإجهاد المقابل لهبوط 1.25 مم مقسوماً على 0.00125 م، وتُقيسه اللوحة 762 مم (DIN 18134، 9.2). عند وجود تقعر في بداية المنحنى يُصحَّح الأصل بمدّ مماس نقطة الانعطاف حتى محور الهبوط ويُؤخذ التقاطع كأصل جديد؛ أدخل هذه الإزاحة في الخانة المخصصة بعد قراءتها من منحنياتك. للوحات الأصغر من 762 مم تُحوَّل النتيجة بقسمة معامل (2.22 للوحة 300 مم) مأخوذ من مذكرة فنية ثانوية — غير معتمد وبانتظار مراجعة المختص.','The modulus of subgrade reaction ks (Westergaard) is the stress at 1.25 mm settlement divided by 0.00125 m, measured with the 762 mm plate (DIN 18134, 9.2). When the curve starts with a concave portion, the origin is corrected by extending the tangent at the point of inflection to the settlement axis and taking the intercept as the new origin; enter this offset in its field after reading it from your plot. For plates smaller than 762 mm the result is converted with a quotient (2.22 for the 300 mm plate) taken from a secondary technical note - not authoritative and pending expert review.'],
 steps:[['حمّل اللوحة على مراحل وسجل الهبوط حتى يتجاوز المنحنى 1.25 مم بعد التصحيح','Load the plate in stages and record settlement until the corrected curve passes 1.25 mm'],['إن وُجد تقعر أولي، ارسم مماس نقطة الانعطاف واقرأ إزاحة الأصل وأدخلها','If an initial concave portion exists, draw the inflection tangent, read the origin offset and enter it'],['الأداة تقرأ الإجهاد عند s* = 1.25 مم وتحسب ks = σ*0/0.00125','The tool reads the stress at s* = 1.25 mm and computes ks = σ*0/0.00125']],
 fields:diaFields('762',[
  f('lever',['معامل الرافعة (نسبة مضاعفة قراءة العقرب)','Lever ratio (dial multiplier)'],'-',{def:'1',min:0.0001}),
  f('s0',['إزاحة أصل المنحنى s0 (من مماس نقطة الانعطاف؛ صفر = بلا تصحيح)','Curve origin offset s0 (from the inflection tangent; zero = no correction)'],'mm',{def:'0',min:0}),
  f('quot',['معامل التحويل إلى معادل اللوحة 762 مم (للأقطار الأخرى فقط)','Quotient to the 762 mm plate equivalent (other diameters only)'],'-',{def:'2.22',min:0.0001})
 ].concat(limF('MN/m³'))),
 tables:[{id:'rd',title:['قراءات التحميل (مراحل التحميل الأولى فقط؛ ما بعد أقصى إجهاد يُهمل)','Loading readings (first loading stages only; anything past the maximum stress is ignored)'],add:true,cols:[
   ncol('F',['الحمل F','Load F'],'kN',{min:0}),ncol('sg',['أو الإجهاد σ0','or stress σ0'],'MPa',{min:0}),ncol('s',['الهبوط s','Settlement s'],'mm',{min:0})],rows:7}],
 calc(d,R){
  const dia=diaOf(d);
  if(!ok(dia)||dia<=0)return R.err('أدخل قطر لوحة صحيحاً','Enter a valid plate diameter');
  const A=areaOf(dia),lever=ok(N(d.f.lever))?N(d.f.lever):1,s0=ok(N(d.f.s0))?N(d.f.s0):0;
  let pts=stages(d,'rd',lever,A).filter(x=>ok(x.sg)&&ok(x.s)).sort((a,b)=>a.sg-b.sg);
  if(pts.length<2)return R.err('أدخل قراءتين صحيحتين على الأقل','Enter at least two valid readings');
  const imax=pts.reduce((bi,x,i)=>x.sg>pts[bi].sg?i:bi,0);
  if(imax<pts.length-1)R.note('أُهملت {n} قراءة بعد أقصى إجهاد (صفوف التفريغ)','{n} readings past the maximum stress were ignored (unloading rows)',{n:pts.length-1-imax});
  pts=pts.slice(0,imax+1);
  const corr=pts.map(x=>({sg:x.sg,s:x.s-s0}));
  if(s0>0)R.assumeT('صحّح المستخدم أصل المنحنى بإزاحة s0 = {o} مم مقروءة من مماس نقطة الانعطاف؛ الهبوط المصحح s* = s − {o}','The user corrected the curve origin with the offset s0 = {o} mm read from the inflection tangent; corrected settlement s* = s − {o}',{o:fmt(s0,3)});
  else R.assumeT('لم يُطبَّق تصحيح أصل؛ إن وُجد تقعر أولي فالقيمة على منحنى غير مصحح وتكون متحفظة','No origin correction applied; with an initial concave portion the value comes from the uncorrected curve and is conservative');
  const curve=corr.filter(x=>x.s>0||x.sg===0).map(x=>[x.s,x.sg]).filter((x,i,a)=>i===0||x[0]>a[i-1][0]);
  if(curve[curve.length-1][0]<1.25)return R.err('أقصى هبوط مصحح {m} مم أقل من 1.25 مم؛ لا يمكن قراءة σ*0','Maximum corrected settlement {m} mm is below 1.25 mm; σ*0 cannot be read',{m:fmt(curve[curve.length-1][0],2)});
  const sg0=MH.lin(curve,1.25);
  const ks=sg0/0.00125; /* sigma in MN/m2 over s in m -> MN/m3 */
  R.step('σ*0 at s* = 1.25 mm (linear interpolation on the corrected curve) = '+fmt(sg0,4)+' MN/m2');
  R.step('ks = σ*0/0.00125 m = '+fmt(sg0,4)+' / 0.00125 = '+fmt(ks,1)+' MN/m3');
  R.kpi('معامل رد فعل الأساس ks (اللوحة '+fmt(dia,0)+' مم)','Modulus of subgrade reaction ks ('+fmt(dia,0)+' mm plate)',ks,'MN/m³',1,1);
  let ks762=ks;
  if(Math.abs(dia-762)>1){
   const q=ok(N(d.f.quot))?N(d.f.quot):2.22;
   ks762=ks/q;
   R.step('Plate-size conversion (secondary technical note, pending expert review): ks(762) = ks/'+fmt(q,3)+' = '+fmt(ks762,1)+' MN/m3');
   R.kpi('ks المعادل للوحة 762 مم','762 mm plate equivalent ks',ks762,'MN/m³',1);
   R.assumeT('معامل التحويل {q} من مذكرة فنية ثانوية (النسبة المثالية 762/{d} = {i}) — بانتظار مراجعة المختص','The conversion quotient {q} comes from a secondary technical note (ideal ratio 762/{d} = {i}) - pending expert review',{q:fmt(q,3),d:fmt(dia,0),i:fmt(762/dia,2)});
  }
  R.check('معامل رد فعل الأساس ks','Modulus of subgrade reaction ks',ks762,d.f.lmin,d.f.lmax,'MN/m³',1);
  R.chartXY({title:['منحنى الإجهاد والهبوط مع قراءة ks عند 1.25 مم','Stress-settlement curve with the ks reading at 1.25 mm'],xl:['الهبوط s* (مم)','Settlement s* (mm)'],yl:['الإجهاد σ0 (kPa)','Stress σ0 (kPa)'],
   series:[{pts:corr.map(x=>[x.s,x.sg*1000]),color:'#C9A64B',dots:1},{pts:[[1.25,sg0*1000]],color:'#e07070',dots:1}],
   hlines:[{y:sg0*1000,color:'#888888',dash:[4,4]}]});
  R.eq('ks = σ*0/0.00125 m at s* = 1.25 mm, 762 mm plate (DIN 18134 9.2)','origin correction by the tangent at the point of inflection (DIN 18134 9.2, Fig 5)','plate-size quotient 2.22 for the 300 mm plate (secondary note, pending expert review)');
  R.src(SRC.din);R.src(SRC.ksnote);
 },
 ex:{f:{diaSel:'762',dia:'',lever:'1',s0:'0.916',quot:'2.22',lmin:'',lmax:''},
     t:{rd:[{F:'4.56',sg:'',s:'0'},{F:'18.24',sg:'',s:'0.31'},{F:'36.48',sg:'',s:'0.56'},{F:'63.85',sg:'',s:'0.97'},{F:'91.21',sg:'',s:'2.53'}]}}});
})(typeof window!=='undefined'?window:globalThis);
