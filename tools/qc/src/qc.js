/* MODULE 8 - QC engineering tools: daily plant/site calculations, logs, quality documents,
   statistical QC. Rules: no invented formulas or limits; every equation cites its source;
   acceptance limits come only from user input or the project's own limits record (plimits);
   statistical control limits are always distinguished from project acceptance limits.
   His 2026-12-05 directive folded in: per-project acceptance limits with source+edition (plimits),
   calibration tracking with expiry warnings (calib), locked report versions with audit trail (UI layer). */
(function(root){
const MH=root.MH||require('./eng.js');
const {f,sel,txt,tcol,ncol,scol,N,ok,blank,mean,sd,rowsOf}=MH;
MH.group('q_calc',['الحسابات اليومية','Daily calculations'],8);
MH.group('q_log',['السجلات اليومية','Daily logs'],8);
MH.group('q_doc',['مستندات الجودة','Quality documents'],8);
MH.group('q_stat',['الضبط الإحصائي','Statistical quality control'],8);
const SRC={
 c566:'ASTM C566/C127/C128 moisture and absorption definitions (free sources as in the mix design platform) and ACI 211.1-91 §6.3.8 batch-adjustment practice (see that platform sources)',
 c138:'ASTM C138/C138M-24a: density = mass of measure / volume of measure; yield (m3) = total batch mass / density; cement content (kg/m3) = batch cement mass / yield (free sources as listed on the concrete testing platform)',
 c39:'ASTM C39/C39M: compressive strength = maximum load / loaded area; cylinder area = pi.d^2/4 (checked against the free sources listed on the concrete testing platform)',
 a214:'ACI 214R-11 Guide to Evaluation of Strength Test Results of Concrete: mean, sample standard deviation s (n-1 divisor), coefficient of variation V = s/x-bar x 100, moving average and control-chart practice (definitions cross-checked cell by cell against the user\'s reference workbook citing the same ACI 214R-11 tables, as on the mix design platform)',
 c94:'ASTM C94/C94M and AASHTO M 157 commonly specify discharge within 90 min of batching or 300 drum revolutions - VERIFY against your project copy; the limit applied here is the one you enter',
 arith:'Direct arithmetic (no standard formula): stated with each step',
 stats:'Least-squares straight line (numerical method): slope b = (n.Sxy - Sx.Sy)/(n.Sxx - Sx^2), intercept a = (Sy - b.Sx)/n, R^2 from the correlation coefficient',
 outl:'Screening rule (common statistical practice, NOT a standard criterion): flag values with |z| = |x - mean|/s above 3. For formal outlier testing use ASTM E178 on your copy'
};
const fmt=(x,n)=>ok(x)?MH.fx(+x,n==null?2:n):'—';
const rowsOK=(d,id,cols)=>rowsOf(d,id,cols).filter(r=>!r.empty);
const LIMO=u=>(u==='°C'||u==='pH')?{}:{min:0};
const limF=(u)=>[f('lmin',['حد أدنى (اختياري، من مواصفة المشروع)','Min limit (optional, from the project spec)'],u,LIMO(u)),f('lmax',['حد أقصى (اختياري، من مواصفة المشروع)','Max limit (optional, from the project spec)'],u,LIMO(u))];
/* acceptance-limit resolution: entered fields first, else the project's saved plimits record (with its source+edition) */
const PLKEYS={slump:['slmin','slmax'],temp:['tpmin','tpmax'],str:['fcmin',null],wc:[null,'wcmax'],dt:[null,'dtmax'],air:['aimin','aimax']};
function lim2(d,meta,key){
 const lo=N(d.f.lmin),hi=N(d.f.lmax);
 if(ok(lo)||ok(hi))return {lo,hi,from:'fields'};
 const P=MH.qlimits&&MH.qlimits(meta&&meta.project);
 if(P&&P.f){const m=PLKEYS[key];if(m){const l2=N(P.f[m[0]]),h2=m[1]?N(P.f[m[1]]):NaN;
  if(ok(l2)||ok(h2))return {lo:l2,hi:h2,from:'project',src:P.f.lsrc||'',ed:P.f.led||''}}}
 return null;
}
function limNote(R,L){
 if(!L)return 0;
 if(L.from==='project')R.assumeT('حُدود القبول مأخوذة من سجل حدود قبول المشروع المحفوظ (المصدر: {s}، الإصدار: {e})','Acceptance limits taken from the saved project acceptance-limits record (source: {s}, edition: {e})',{s:L.src||'—',e:L.ed||'—'});
 else R.assumeT('حُدود القبول مدخلة يدوياً في هذه الأداة','Acceptance limits entered manually in this tool');
 return 1;
}
/* least squares */
function linfit(pts){const n=pts.length;if(n<2)return null;let sx=0,sy=0,sxx=0,sxy=0,syy=0;
 pts.forEach(p=>{sx+=p[0];sy+=p[1];sxx+=p[0]*p[0];sxy+=p[0]*p[1];syy+=p[1]*p[1]});
 const dn=n*sxx-sx*sx;if(Math.abs(dn)<1e-12)return null;
 const b=(n*sxy-sx*sy)/dn,a=(sy-b*sx)/n;const dn2=n*syy-sy*sy;
 const r2=(dn>0&&dn2>0)?Math.pow((n*sxy-sx*sy)/Math.sqrt(dn*dn2),2):NaN;
 return {a,b,r2};}

/* ============ 1. batch: concrete batch calculator ============ */
MH.def({id:'batch',grp:'q_calc',std:'تناسب مباشر من الخلطة المعتمدة / Direct scaling of the approved mix',ed:'حساب مباشر (لا معادلة مواصفة) / Direct arithmetic (no standard formula)',verify:['تناسب حسابي مباشر: كمية الباتش = كمية المتر المكعب × الحجم × (1 + الهالك%) — لا معادلة مواصفة','Direct arithmetic: batch quantity = per-m3 quantity x volume x (1 + waste%); no standard formula'],
 name:['حاسبة الباتش (كميات الخلطة)','Concrete batch calculator'],
 desc:['حساب كميات كل مادة لحجم صبة معيّن من كميات المتر المكعب المعتمدة، مع نسبة هالك اختيارية.','Batch quantities for a pour volume from the approved per-m3 quantities, with an optional waste factor.'],
 about:['أدخل حجم الصبة ونسبة الهالك (إن وجدت) وكميات الخلطة المعتمدة لكل متر مكعب (أسمنت، ماء، ركام، إضافات...). الكمية = كمية المتر المكعب × الحجم × (1 + الهالك/100). هذا تناسب حسابي مباشر وليس معادلة مواصفة.','Enter the pour volume, the waste percentage (if any) and the approved per-m3 mix quantities (cement, water, aggregates, admixtures...). Quantity = per-m3 quantity x volume x (1 + waste/100). This is direct arithmetic, not a standard formula.'],
 steps:[['أدخل حجم الصبة بالمتر المكعب','Enter the pour volume in m3'],['أدخل نسبة الهالك إن وجدت','Enter the waste percentage if any'],['سجّل كميات المتر المكعب المعتمدة لكل مادة','Record the approved per-m3 quantity of each material']],
 fields:[f('V',['حجم الصبة المطلوب','Required pour volume'],'m³',{req:1,min:0.001}),f('waste',['نسبة الهالك (اختياري)','Waste percentage (optional)'],'%',{min:0,max:50,def:'0'})],
 tables:[{id:'mt',title:['كميات الخلطة المعتمدة لكل متر مكعب','Approved mix quantities per m3'],add:true,cols:[
  tcol('mat',['المادة','Material']),ncol('q',['الكمية لكل م³','Quantity per m3'],'kg',{min:0}),tcol('u',['الوحدة','Unit'])],rows:6}],
 ex:{f:{V:'6',waste:'2'},t:{mt:[{mat:'أسمنت','q':'350',u:'kg'},{mat:'ماء','q':'165',u:'l'},{mat:'رمل','q':'700',u:'kg'},{mat:'ركام كبير','q':'1100',u:'kg'},{mat:'ملدن','q':'3.5',u:'l'}]}},
 calc(d,R){
  const V=N(d.f.V),w=N(d.f.waste)||0,k=1+w/100;
  const rows=rowsOK(d,'mt',['mat','q']).filter(r=>ok(N(r.raw.q)));
  if(!rows.length)return R.err('أدخل مادة واحدة على الأقل بكمية صحيحة','Enter at least one material with a valid quantity');
  R.step('Batch factor: volume V = '+fmt(V,3)+' m3 x (1 + '+fmt(w,1)+'/100) = '+fmt(V*k,4)+' m3-equivalent');
  R.tab('كميات الباتش','Batch quantities',[['المادة','Material'],['لكل م³','Per m3'],['كمية الباتش','Batch quantity'],['الوحدة','Unit']],
   rows.map(r=>[r.raw.mat||'—',N(r.raw.q),N(r.raw.q)*V*k,r.raw.u||'kg']),[0,2,3,0]);
  const tot=rows.filter(r=>(r.raw.u||'kg')==='kg').reduce((s,r)=>s+N(r.raw.q)*V*k,0);
  R.kpi('إجمالي كتلة الباتش (المواد بالكجم)','Total batch mass (kg-based materials)',tot,'kg',0,1);
  R.eq('Q = q x V x (1 + w/100)');R.src(SRC.arith,'arith');
 }});

/* ============ 2. moist: moisture correction ============ */
MH.def({id:'moist',grp:'q_calc',std:'ASTM C566 / C127 / C128 + ACI 211.1 §6.3.8',ed:'كما في منصة تصميم الخلطات (مطابق) / As in the mix design platform (matched)',
 verify:['معادلات الرطوبة والامتصاص وتصحيح ماء الخلط مطابقة لتعريفات C566/C127/C128 وممارسة ACI 211.1 §6.3.8 كما تحققت في منصة تصميم الخلطات','Moisture, absorption and mix-water correction equations match the C566/C127/C128 definitions and the ACI 211.1 §6.3.8 practice as verified on the mix design platform'],
 name:['تصحيح رطوبة الركام','Aggregate moisture correction'],
 desc:['تصحيح كميات الركام وماء الخلط حسب الرطوبة الفعلية والامتصاص للرمل والركام الكبير.','Correct aggregate masses and mix water for actual moisture and absorption of fine and coarse aggregate.'],
 about:['الرطوبة السطحية تزيد وزن الركام وتضيف ماءً للخلطة. كتلة الركام الرطب = الجافة × (1 + الرطوبة/100)، وتصحيح الماء = كتلة الركام الجافة × (الرطوبة − الامتصاص)/100 لكل نوع ركام.','Surface moisture increases aggregate mass and adds water to the batch. Wet mass = dry mass x (1 + moisture/100); water correction = dry mass x (moisture - absorption)/100 for each aggregate.'],
 steps:[['أدخل كميات الركام الجافة (أو SSD) من الخلطة','Enter the dry (or SSD) aggregate masses from the mix'],['أدخل الرطوبة المقاسة والامتصاص لكل نوع','Enter the measured moisture and the absorption for each'],['راجع الكميات المصححة وتصحيح الماء','Review the corrected masses and the water correction']],
 fields:[f('fa',['كمية الرمل (جافة)','Fine aggregate (dry)'],'kg',{req:1,min:0}),f('fm',['رطوبة الرمل','Fine moisture'],'%',{req:1,min:0,max:30}),f('fb',['امتصاص الرمل','Fine absorption'],'%',{req:1,min:0,max:15}),
  f('ca',['كمية الركام الكبير (جاف)','Coarse aggregate (dry)'],'kg',{min:0}),f('cm',['رطوبة الركام الكبير','Coarse moisture'],'%',{min:0,max:30}),f('cb',['امتصاص الركام الكبير','Coarse absorption'],'%',{min:0,max:15}),
  f('w0',['ماء الخلط التصميمي','Design mix water'],'kg',{req:1,min:0})],
 ex:{f:{fa:'700',fm:'5',fb:'1.5',ca:'1100',cm:'1',cb:'0.5',w0:'165'}},
 calc(d,R){
  const fa=N(d.f.fa),fm=N(d.f.fm),fb=N(d.f.fb),ca=N(d.f.ca),cm=N(d.f.cm),cb=N(d.f.cb),w0=N(d.f.w0);
  const fw=fa*(1+fm/100),cw=ok(ca)?ca*(1+cm/100):NaN;
  const dwc=fa*(fm-fb)/100+(ok(ca)?ca*(cm-cb)/100:0);
  R.step('Wet fine = '+fmt(fa,1)+' x (1 + '+fmt(fm,2)+'/100) = '+fmt(fw,1)+' kg');
  if(ok(ca))R.step('Wet coarse = '+fmt(ca,1)+' x (1 + '+fmt(cm,2)+'/100) = '+fmt(cw,1)+' kg');
  R.step('Water correction = '+fmt(fa,1)+' x ('+fmt(fm,2)+' - '+fmt(fb,2)+')/100'+(ok(ca)?' + '+fmt(ca,1)+' x ('+fmt(cm,2)+' - '+fmt(cb,2)+')/100':'')+' = '+fmt(dwc,1)+' kg');
  R.kpi('كمية الرمل الرطبة','Wet fine aggregate',fw,'kg',1,1);
  if(ok(ca))R.kpi('كمية الركام الكبير الرطبة','Wet coarse aggregate',cw,'kg',1,1);
  R.kpi('ماء الخلط بعد التصحيح','Corrected mix water',w0-dwc,'kg',1,1);
  R.tab('الملخص','Summary',[['البند','Item'],['القيمة','Value'],['الوحدة','Unit']],[
   [MH.L('تصحيح الماء (يُطرح من ماء الخلط)','Water correction (deducted from mix water)'),fmt(dwc,1),'kg'],
   [MH.L('ماء الخلط التصميمي','Design mix water'),fmt(w0,1),'kg'],
   [MH.L('ماء الخلط بعد التصحيح','Corrected mix water'),fmt(w0-dwc,1),'kg']]);
  if(dwc<0)R.note('التصحيح سالب: الركام أجف من حالة الامتصاص؛ أضف '+fmt(-dwc,1)+' كجم ماء بدلاً من الطرح','Negative correction: the aggregate is drier than the absorption state; add '+fmt(-dwc,1)+' kg water instead of deducting');
  R.eq('Wwet = Wdry x (1 + M/100)','dW = Wdry x (M - A)/100');R.src(SRC.c566,'c566');
 }});

/* ============ 3. abs: aggregate absorption ============ */
MH.def({id:'abs',grp:'q_calc',std:'ASTM C127 / C128',ed:'كما في منصة الركام (مطابق) / As in the aggregate platform (matched)',
 verify:['معادلة الامتصاص A% = (SSD − جاف)/جاف × 100 مطابقة لمعادلات C127/C128 §10 كما تحققت في منصة الركام','Absorption A% = (SSD - OD)/OD x 100 matches the C127/C128 §10 equations as verified on the aggregate platform'],
 name:['امتصاص الركام','Aggregate absorption'],
 desc:['حساب نسبة الامتصاص من الكتلة الجافة بالفرن والكتلة المشبعة سطحياً جافة.','Absorption percentage from oven-dry and saturated surface-dry masses.'],
 about:['الامتصاص A% = (B − A)/A × 100 حيث A كتلة العينة الجافة بالفرن وB كتلتها مشبعة سطحياً جافة (C127 للركام الكبير، C128 للرمل).','Absorption A% = (B - A)/A x 100, where A is the oven-dry mass and B the saturated surface-dry mass (C127 coarse, C128 fine).'],
 steps:[['جفف العينة بالفرن ووزنها (A)','Oven-dry the sample and weigh it (A)'],['أشبعها ثم جفف سطحها ووزنها (B)','Soak it, surface-dry it and weigh it (B)']],
 fields:[f('od',['الكتلة الجافة بالفرن A','Oven-dry mass A'],'g',{req:1,min:0.001}),f('ssd',['الكتلة المشبعة سطحياً جافة B','SSD mass B'],'g',{req:1,min:0.001})],
 ex:{f:{od:'2900',ssd:'3000'}},
 calc(d,R){
  const A=N(d.f.od),B=N(d.f.ssd);const ab=(B-A)/A*100;
  R.step('Absorption = ('+fmt(B,1)+' - '+fmt(A,1)+') / '+fmt(A,1)+' x 100 = '+fmt(ab,2)+' %');
  R.kpi('الامتصاص','Absorption',ab,'%',2,1);
  if(ab<0)R.warn('الكتلة المشبعة أقل من الجافة؛ راجع القياسات','SSD mass is below the dry mass; check the measurements');
  R.eq('A% = (B - A)/A x 100');R.src('ASTM C127/C128 §10 (free sources as listed on the aggregate platform)','c127');
 }});

/* ============ 4. wadd: water addition calculator ============ */
MH.def({id:'wadd',grp:'q_calc',std:'موازنة كتلية + تعريف w/c / Mass balance + w/c definition',ed:'حساب مباشر (لا معادلة مواصفة) / Direct arithmetic (no standard formula)',
 verify:['موازنة كتلية مباشرة: أقصى ماء = الهدف × الأسمنتيات؛ w/c الجديد = (الحالي + المضاف)/الأسمنتيات — لا معادلة مواصفة','Direct mass balance: max water = target x cementitious; new w/c = (current + added)/cementitious; no standard formula'],
 name:['حاسبة إضافة الماء','Water addition calculator'],
 desc:['أقصى ماء يمكن إضافته دون تجاوز w/c المستهدف، أو w/c الجديد بعد إضافة ماء معلومة.','Maximum water that can be added without exceeding a target w/c, or the new w/c after a known addition.'],
 about:['وضعان: (أ) من الماء الحالي والأسمنتيات وw/c المستهدف يُحسب أقصى ماء مضاف = الهدف × الأسمنتيات − الحالي. (ب) من إضافة معلومة يُحسب w/c الجديد. تذكّر أن ماء الركام السطحي جزء من ماء الخلط الفعلي.','Two modes: (a) from the current water, the cementitious content and the target w/c, the maximum addition = target x cementitious - current. (b) from a known addition, the new w/c. Remember aggregate surface moisture is part of the actual mix water.'],
 steps:[['أدخل ماء الخلط الفعلي الحالي (شامل تصحيح الرطوبة)','Enter the current actual mix water (including moisture correction)'],['أدخل محتوى الأسمنتيات بالباتش','Enter the batch cementitious content'],['اختر الوضع وأدخل الهدف أو الإضافة','Choose the mode and enter the target or the addition']],
 fields:[f('w0',['ماء الخلط الحالي الفعلي','Current actual mix water'],'kg',{req:1,min:0}),f('cem',['محتوى الأسمنتيات','Cementitious content'],'kg',{req:1,min:0.001}),
  sel('mode',['الوضع','Mode'],[['max','أقصى إضافة ممكنة لهدف w/c','Maximum addition for a target w/c'],['new','w/c الجديد بعد إضافة معلومة','New w/c after a known addition']]),
  f('tgt',['w/c المستهدف (وضع أ)','Target w/c (mode a)'],'-',{min:0.1,max:1.5}),f('add',['الماء المضاف (وضع ب)','Water added (mode b)'],'kg',{min:0})].concat(limF('-')),
 ex:{f:{w0:'165',cem:'350',mode:'max',tgt:'0.50'}},
 calc(d,R){
  const w0=N(d.f.w0),cem=N(d.f.cem);R.kpi('w/c الحالي','Current w/c',w0/cem,'-',3);
  if(d.f.mode==='max'){const tg=N(d.f.tgt);if(!ok(tg))return R.err('أدخل w/c المستهدف','Enter the target w/c');
   const mx=tg*cem-w0;R.step('Max water = '+fmt(tg,2)+' x '+fmt(cem,0)+' = '+fmt(tg*cem,1)+' kg; addition = '+fmt(tg*cem,1)+' - '+fmt(w0,1)+' = '+fmt(mx,1)+' kg');
   if(mx<0){R.kpiT('أقصى إضافة','Maximum addition','0 kg - الحالي يتجاوز الهدف بالفعل / already above target',1);R.warn('w/c الحالي {c} أعلى من الهدف {t}؛ لا يجوز أي إضافة','Current w/c {c} already exceeds the target {t}; no addition is allowed',{c:fmt(w0/cem,3),t:fmt(tg,2)})}
   else R.kpi('أقصى ماء يمكن إضافته','Maximum water addition',mx,'kg',1,1)}
  else{const ad=N(d.f.add);if(!ok(ad))return R.err('أدخل كمية الماء المضاف','Enter the water added');
   const nw=(w0+ad)/cem;R.step('New w/c = ('+fmt(w0,1)+' + '+fmt(ad,1)+') / '+fmt(cem,0)+' = '+fmt(nw,3));
   R.kpi('w/c بعد الإضافة','w/c after addition',nw,'-',3,1)}
  const L=lim2(d,{},'wc');if(limNote(R,L))R.check('w/c النهائي','Final w/c',d.f.mode==='max'?N(d.f.tgt):((w0+N(d.f.add))/cem),L.lo,L.hi,'-',3);
  R.eq('Wmax = target x C - W0','w/c = W / C');R.src(SRC.arith,'arith');
 }});

/* ============ 5. wc: water/cement ratio ============ */
MH.def({id:'wc',grp:'q_calc',std:'تعريف w/c وw/cm (ACI 211.1) / w/c and w/cm definition (ACI 211.1)',ed:'تعريف (راجع نسختك) / Definition (check your copy)',
 verify:['تعريف النسبة الماء/أسمنت و/أسمنتيات كتلةً بكتلة كما في ACI 211.1؛ حساب مباشر','Water/cement and water/cementitious ratios by mass as defined in ACI 211.1; direct arithmetic'],
 name:['نسبة الماء/الأسمنت','Water/cement ratio'],
 desc:['حساب w/c وw/cm من كميات الباتش الفعلية، والمقارنة بحد المشروع.','w/c and w/cm from actual batch quantities, with comparison against the project limit.'],
 about:['w/c = كتلة الماء الكلية ÷ كتلة الأسمنت. عند وجود رماد أو خبث أو سيليكا تُحسب w/cm = الماء ÷ مجموع الأسمنتيات. استخدم الماء الفعلي بعد تصحيح رطوبة الركام.','w/c = total water mass / cement mass. With fly ash, slag or silica fume, w/cm = water / total cementitious. Use the actual water after the aggregate moisture correction.'],
 steps:[['أدخل الماء الفعلي الكلي بالباتش','Enter the total actual batch water'],['أدخل الأسمنت وأي إضافات معدنية','Enter the cement and any supplementary cementitious materials']],
 fields:[f('w',['الماء الكلي الفعلي','Total actual water'],'kg',{req:1,min:0}),f('c',['الأسمنت','Cement'],'kg',{req:1,min:0.001}),f('scm',['إضافات معدنية (رماد/خبث/سيليكا)','Supplementary cementitious (ash/slag/silica)'],'kg',{min:0})].concat(limF('-')),
 ex:{f:{w:'170',c:'350',scm:'50'}},
 calc(d,R){
  const w=N(d.f.w),c=N(d.f.c),scm=N(d.f.scm)||0;
  R.kpi('w/c','w/c',w/c,'-',3,1);
  R.step('w/c = '+fmt(w,1)+' / '+fmt(c,1)+' = '+fmt(w/c,3));
  if(scm>0){R.kpi('w/cm','w/cm',w/(c+scm),'-',3,1);R.step('w/cm = '+fmt(w,1)+' / ('+fmt(c,1)+' + '+fmt(scm,1)+') = '+fmt(w/(c+scm),3))}
  const L=lim2(d,{},'wc');if(limNote(R,L))R.check('w/cm (أو w/c)','w/cm (or w/c)',w/(c+scm),L.lo,L.hi,'-',3);
  R.eq('w/c = W / C','w/cm = W / (C + SCM)');R.src('ACI 211.1 definitions (check your copy)','aci211');
 }});

/* ============ 6. yield: concrete yield ============ */
MH.def({id:'yield',grp:'q_calc',std:'ASTM C138 (كثافة) + حساب مباشر / ASTM C138 (density) + direct arithmetic',ed:'C138/C138M-24a (كما في أداة الخرسانة) / C138/C138M-24a (as in the concrete testing tool)',
 verify:['المحصول = كتلة الباتش الكلية ÷ الكثافة الطازجة (C138)، والمحصول النسبي = الفعلي ÷ التصميمي × 100 — مطابق لتعريف الكثافة C138 وحساب مباشر','Yield = total batch mass / fresh density (C138); relative yield = actual / design x 100 - matches the C138 density definition plus direct arithmetic'],
 name:['محصول الخرسانة','Concrete yield'],
 desc:['المحصول الفعلي للباتش من كتلته الكلية وكثافة الخرسانة الطازجة، والمحصول النسبي ومحتوى الأسمنت الفعلي.','Actual batch yield from its total mass and the fresh density, plus relative yield and actual cement content.'],
 about:['المحصول Y (م³) = الكتلة الكلية للباتش ÷ الكثافة الطازجة (تُقاس بالمخبار حسب C138). المحصول النسبي = Y ÷ الحجم التصميمي × 100. محتوى الأسمنت الفعلي = كتلة الأسمنت بالباتش ÷ Y.','Yield Y (m3) = total batch mass / fresh density (measured with the C138 measure). Relative yield = Y / design volume x 100. Actual cement content = batch cement mass / Y.'],
 steps:[['اجمع كتلة الباتش الكلية (كل المواد بالكجم)','Sum the total batch mass (all materials in kg)'],['قِس الكثافة الطازجة حسب C138','Measure the fresh density per C138'],['أدخل الحجم التصميمي للباتش لمقارنة المحصول النسبي','Enter the design batch volume for the relative yield']],
 fields:[f('M',['كتلة الباتش الكلية','Total batch mass'],'kg',{req:1,min:0.001}),f('rho',['الكثافة الطازجة (C138)','Fresh density (C138)'],'kg/m³',{req:1,min:1000,max:3500}),f('Vd',['الحجم التصميمي','Design volume'],'m³',{min:0.001}),f('cem',['كتلة الأسمنت بالباتش (اختياري)','Batch cement mass (optional)'],'kg',{min:0})],
 ex:{f:{M:'14400',rho:'2400',Vd:'6',cem:'2100'}},
 calc(d,R){
  const M=N(d.f.M),rho=N(d.f.rho),Vd=N(d.f.Vd),cem=N(d.f.cem);
  const Y=M/rho;R.step('Yield Y = '+fmt(M,0)+' / '+fmt(rho,0)+' = '+fmt(Y,3)+' m3');
  R.kpi('المحصول الفعلي Y','Actual yield Y',Y,'m³',3,1);
  if(ok(Vd)){R.kpi('المحصول النسبي','Relative yield',Y/Vd*100,'%',1,1);R.step('Relative yield = '+fmt(Y,3)+' / '+fmt(Vd,2)+' x 100 = '+fmt(Y/Vd*100,1)+' %')}
  if(ok(cem)){R.kpi('محتوى الأسمنت الفعلي','Actual cement content',cem/Y,'kg/m³',0,1);R.step('Cement content = '+fmt(cem,0)+' / '+fmt(Y,3)+' = '+fmt(cem/Y,1)+' kg/m3')}
  R.eq('Y = M / rho','relative yield = Y / Vd x 100','cement content = C / Y');R.src(SRC.c138,'c138');
 }});

/* ============ 7. vol: concrete volume ============ */
MH.def({id:'vol',grp:'q_calc',std:'هندسة (لا مواصفة) / Geometry (no standard)',ed:'—',
 verify:['حجوم هندسية مباشرة (مستطيل/أسطوانة) × عدد العناصر × (1+الهالك)','Direct geometric volumes (rectangular/cylindrical) x element count x (1+waste)'],
 name:['حاسبة حجم الخرسانة','Concrete volume calculator'],
 desc:['حجم صبة العناصر (بلاطة، عمود دائري أو مستطيل، قاعدة، حائط) مع العدد والهالك.','Pour volume of elements (slab, round or rectangular column, footing, wall) with count and waste.'],
 about:['الحجم = حجم العنصر الواحد × العدد × (1 + الهالك/100). البلاطة والقاعدة والحائط: الطول × العرض × السماكة. العمود الدائري: π/4 × القطر² × الارتفاع. المستطيل: a × b × h.','Volume = single element volume x count x (1 + waste/100). Slab, footing and wall: length x width x thickness. Round column: pi/4 x dia2 x height. Rectangular: a x b x h.'],
 steps:[['اختر شكل العنصر','Choose the element shape'],['أدخل الأبعاد بالمتر والعدد','Enter the dimensions in metres and the count']],
 fields:[sel('sh',['الشكل','Shape'],[['slab','بلاطة / قاعدة / حائط (ط×عرض×سماكة)','Slab / footing / wall (L x W x t)'],['rcol','عمود دائري (π/4 d² h)','Round column (pi/4 d2 h)'],['ccol','عمود مستطيل (a×b×h)','Rectangular column (a x b x h)']]),
  f('a',['الطول / القطر / a','Length / diameter / a'],'m',{req:1,min:0.001}),f('b',['العرض / b (للمستطيل فقط)','Width / b (rectangular only)'],'m',{min:0}),f('h',['السماكة / الارتفاع','Thickness / height'],'m',{req:1,min:0.001}),
  f('n',['عدد العناصر','Number of elements'],'-',{def:'1',min:1}),f('waste',['نسبة الهالك','Waste percentage'],'%',{min:0,max:50,def:'0'})],
 ex:{f:{sh:'slab',a:'12',b:'8',h:'0.15',n:'1',waste:'5'}},
 calc(d,R){
  const a=N(d.f.a),b=N(d.f.b),h=N(d.f.h),n=N(d.f.n)||1,w=N(d.f.waste)||0;
  let v;
  if(d.f.sh==='rcol')v=Math.PI/4*a*a*h;
  else if(d.f.sh==='ccol'){if(!ok(b))return R.err('أدخل b للعمود المستطيل','Enter b for the rectangular column');v=a*b*h}
  else{if(!ok(b))return R.err('أدخل العرض','Enter the width');v=a*b*h}
  const T=v*n*(1+w/100);
  R.step('Element volume = '+fmt(v,3)+' m3; total = '+fmt(v,3)+' x '+fmt(n,0)+' x (1 + '+fmt(w,1)+'/100) = '+fmt(T,3)+' m3');
  R.kpi('الحجم الكلي المطلوب','Total required volume',T,'m³',2,1);
  R.kpi('حجم العنصر الواحد','Single element volume',v,'m³',3);
  R.eq('V = geometry x n x (1 + w/100)');R.src(SRC.arith,'arith');
 }});

/* ============ 8. comp: compressive strength ============ */
MH.def({id:'comp',grp:'q_calc',std:'ASTM C39 (+ BS EN 12390-3 للمكعب) / ASTM C39 (+ BS EN 12390-3 for cubes)',ed:'C39/C39M (كما في أداة الخرسانة) / C39/C39M (as in the concrete testing tool)',
 verify:['f = P/A للأسطوانة A = πd²/4 مطابقة لـ C39 كما تحققت في أداة الخرسانة؛ المكعب A = a² حسب BS EN 12390-3 (مُسمّى صراحة)','f = P/A with cylinder A = pi.d2/4 matches C39 as verified in the concrete testing tool; cube A = a2 per BS EN 12390-3 (named explicitly)'],
 name:['مقاومة الضغط','Compressive strength'],
 desc:['مقاومة الضغط لكل عينة ومتوسطها من الحمل الأقصى والأبعاد، والمقارنة بمقاومة المشروع المطلوبة.','Compressive strength of each specimen and its average from the maximum load and dimensions, compared with the required project strength.'],
 about:['f = P/A. للأسطوانة A = πd²/4 (C39). للمكعب A = a² (BS EN 12390-3، مُسمّى صراحة وليس ASTM). أدخل صفاً لكل عينة؛ يُحسب المتوسط ويُقارن بالحد الأدنى للمشروع (من الحقول أو من سجل حدود قبول المشروع).','f = P/A. Cylinder: A = pi.d2/4 (C39). Cube: A = a2 (BS EN 12390-3, named explicitly, not ASTM). One row per specimen; the average is computed and compared with the project minimum (from the fields or the project limits record).'],
 steps:[['اختر شكل العينة وأدخل الأبعاد','Choose the specimen shape and enter the dimensions'],['سجّل الحمل الأقصى لكل عينة','Record the maximum load of each specimen']],
 fields:[sel('sh',['شكل العينة','Specimen shape'],[['cyl','أسطوانة (C39)','Cylinder (C39)'],['cube','مكعب (BS EN 12390-3)','Cube (BS EN 12390-3)']]),
  f('d',['القطر / الضلع','Diameter / side'],'mm',{req:1,min:10})].concat(limF('MPa')),
 tables:[{id:'sp',title:['العينات','Specimens'],add:true,cols:[tcol('lbl',['العينة','Specimen']),ncol('P',['الحمل الأقصى P','Max load P'],'kN',{min:0})],rows:3}],
 ex:{f:{sh:'cyl',d:'150',lmin:'30'},t:{sp:[{lbl:'1',P:'700'},{lbl:'2',P:'715'},{lbl:'3',P:'690'}]}},
 calc(d,R){
  const dia=N(d.f.d);const A=d.f.sh==='cyl'?Math.PI/4*dia*dia:dia*dia;
  R.step('Loaded area A = '+fmt(A,1)+' mm2 ('+(d.f.sh==='cyl'?'pi.d2/4':'a2')+')');
  const rows=rowsOK(d,'sp',['P']).filter(r=>ok(N(r.raw.P)));
  if(!rows.length)return R.err('أدخل عينة واحدة على الأقل','Enter at least one specimen');
  const fs=rows.map(r=>N(r.raw.P)*1000/A);
  R.tab('النتائج','Results',[['العينة','Specimen'],['P (kN)','P (kN)'],['f (MPa)','f (MPa)']],rows.map((r,i)=>[r.raw.lbl||String(i+1),N(r.raw.P),fs[i]]),[0,1,2]);
  const m=mean(fs);R.kpi('متوسط مقاومة الضغط','Mean compressive strength',m,'MPa',2,1);
  R.step('f = P x 1000 / A for each specimen; mean = '+fmt(m,2)+' MPa over n = '+fs.length);
  if(fs.length>1)R.kpi('الانحراف المعياري','Standard deviation',sd(fs),'MPa',2);
  const L=lim2(d,{},'str');if(limNote(R,L))R.check('متوسط المقاومة','Mean strength',m,L.lo,L.hi,'MPa',2);
  R.eq('f = P / A');R.src(SRC.c39,'c39');
 }});

/* ============ 9. sdev: strength development tracker ============ */
MH.def({id:'sdev',grp:'q_log',std:'نِسَب مئوية من مقاومة العمر المرجعي / Percentages of the reference-age strength',ed:'حساب مباشر / direct arithmetic',
 verify:['النسبة = مقاومة العمر ÷ مقاومة العمر المرجعي × 100؛ حساب مباشر بلا أي منحنى معياري مفترض','Ratio = strength at age / strength at the reference age x 100; direct arithmetic with no assumed standard curve'],
 name:['متابعة تطور المقاومة مع الزمن','Strength development tracker'],
 desc:['سجل المقاومة عند الأعمار المختلفة ونسبتها من مقاومة العمر المرجعي (28 يوم افتراضياً) مع منحنى.','Log strength at different ages as a percentage of the reference-age strength (28 days by default) with a curve.'],
 about:['أدخل العمر بالأيام والمقاومة المقاسة. تُحسب النسبة من مقاومة العمر المرجعي: إما قيمة مقاسة في السجل (صف عمره = العمر المرجعي) أو قيمة تُدخل يدوياً (تصميمية/متوقعة). لا تُفترض أي نسب معيارية (مثل 65% عند 7 أيام) — تُعرض القياسات فقط.','Enter the age in days and the measured strength. The percentage of the reference-age strength is computed: either a measured value in the log (a row whose age equals the reference age) or a manually entered (design/expected) value. No standard ratios (like 65% at 7 days) are assumed - only measurements are shown.'],
 steps:[['حدد العمر المرجعي (28 يوماً افتراضياً)','Set the reference age (28 days by default)'],['سجّل المقاومة عند كل عمر','Record the strength at each age'],['أدخل مقاومة العمر المرجعي يدوياً إن لم توجد في السجل','Enter the reference strength manually if not in the log']],
 fields:[f('refa',['العمر المرجعي','Reference age'],'days',{def:'28',min:1}),f('reff',['مقاومة العمر المرجعي يدوياً (عند غيابها في السجل)','Manual reference strength (if not in the log)'],'MPa',{min:0})].concat(limF('MPa')),
 tables:[{id:'sp',title:['السجل','Log'],add:true,cols:[ncol('age',['العمر','Age'],'days',{min:0}),ncol('f',['المقاومة','Strength'],'MPa',{min:0})],rows:5}],
 ex:{f:{refa:'28',reff:'40'},t:{sp:[{age:'3',f:'22.5'},{age:'7',f:'31.0'},{age:'28',f:'40.2'}]}},
 calc(d,R){
  const ra=N(d.f.refa)||28;const rows=rowsOK(d,'sp',['age','f']).filter(r=>ok(N(r.raw.age))&&ok(N(r.raw.f))).map(r=>({age:N(r.raw.age),f:N(r.raw.f)}));
  if(!rows.length)return R.err('أدخل صفاً واحداً على الأقل (عمر + مقاومة)','Enter at least one row (age + strength)');
  rows.sort((a,b)=>a.age-b.age);
  const refrow=rows.find(r=>Math.abs(r.age-ra)<1e-9);let fr=refrow?refrow.f:N(d.f.reff);
  if(!ok(fr)||fr<=0)return R.err('لا توجد مقاومة مرجعية: أضف صفاً بعمر {a} يوم أو أدخلها يدوياً','No reference strength: add a row at age {a} days or enter it manually',{a:fmt(ra,0)});
  R.assumeT('المقاومة المرجعية عند {a} يوم = {f} MPa ({s})','Reference strength at {a} days = {f} MPa ({s})',{a:fmt(ra,0),f:fmt(fr,1),s:refrow?'measured':'manual entry'});
  R.tab('التطور','Development',[['العمر (يوم)','Age (days)'],['المقاومة (MPa)','Strength (MPa)'],['% من المرجعية','% of reference']],
   rows.map(r=>[r.age,r.f,r.f/fr*100]),[0,2,1]);
  const last=rows[rows.length-1];
  R.kpi('أعلى مقاومة مسجلة','Highest recorded strength',Math.max.apply(null,rows.map(r=>r.f)),'MPa',1,1);
  R.kpiT('نسبة آخر قراءة من المرجعية','Latest reading vs reference',fmt(last.f/fr*100,1)+' % '+MH.L('عند','at')+' '+fmt(last.age,0)+' '+MH.L('يوم','days'));
  const L=lim2(d,{},'str');if(limNote(R,L))R.check('مقاومة العمر المرجعي','Reference-age strength',fr,L.lo,L.hi,'MPa',1);
  R.chartXY({title:['تطور المقاومة مع العمر','Strength development with age'],xl:['العمر (يوم)','Age (days)'],yl:['المقاومة (MPa)','Strength (MPa)'],series:[{pts:rows.map(r=>[r.age,r.f]),color:'#C9A64B',dots:1}]});
  R.eq('ratio = f(age) / f(reference) x 100');R.src(SRC.arith,'arith');
 }});

/* ============ 10. slumplog: slump monitoring log ============ */
function logStats(rows,key){
 const vs=rows.map(r=>N(r.raw[key])).filter(ok);
 if(!vs.length)return null;
 return {n:vs.length,m:mean(vs),min:Math.min.apply(null,vs),max:Math.max.apply(null,vs),sd:vs.length>1?sd(vs):NaN};
}
MH.def({id:'slumplog',grp:'q_log',std:'ASTM C143 (قياس) + إحصاءات وصفية / ASTM C143 (measurement) + descriptive statistics',ed:'C143/C143M-20 (كما في أداة الخرسانة) / C143/C143M-20 (as in the concrete testing tool)',
 verify:['إحصاءات وصفية مباشرة (متوسط/مدى/انحراف) على قراءات مقاسة حسب C143؛ لا حدود مدمجة','Direct descriptive statistics (mean/range/SD) on readings measured per C143; no built-in limits'],
 name:['سجل متابعة الهبوط','Slump monitoring log'],
 desc:['سجل قراءات الهبوط لكل عربة/دفعة مع الوقت، إحصاءاتها، وعدد القراءات خارج حدود المشروع.','Log slump readings per truck/batch with time, their statistics, and the count outside the project limits.'],
 about:['سجّل وقت وقراءة الهبوط لكل دفعة (تُقاس حسب C143). تُحسب الإحصاءات الوصفية وعدد القراءات خارج الحدود. الحدود من حقولك أو من سجل حدود قبول المشروع.','Log the time and slump reading of each batch (measured per C143). Descriptive statistics and the out-of-limits count are computed. Limits come from your fields or the project limits record.'],
 steps:[['سجّل قراءة الهبوط ووقتها لكل دفعة','Log the slump reading and its time for each batch'],['أدخل حدود المشروع أو سجّلها في أداة حدود القبول','Enter the project limits or record them in the limits tool']],
 fields:limF('mm'),
 tables:[{id:'lg',title:['السجل','Log'],add:true,cols:[tcol('tm',['الوقت','Time']),tcol('tk',['العربة / التذكرة','Truck / ticket']),ncol('sl',['الهبوط','Slump'],'mm',{min:0,max:300})],rows:8}],
 ex:{f:{lmin:'75',lmax:'125'},t:{lg:[{tm:'08:10',tk:'T-101',sl:'100'},{tm:'09:25',tk:'T-102',sl:'120'},{tm:'10:40',tk:'T-103',sl:'90'},{tm:'12:05',tk:'T-104',sl:'140'}]}},
 calc(d,R){
  const rows=rowsOK(d,'lg',['sl']).filter(r=>ok(N(r.raw.sl)));
  if(!rows.length)return R.err('أدخل قراءة واحدة على الأقل','Enter at least one reading');
  const s=logStats(rows,'sl');
  R.kpi('عدد القراءات','Readings',s.n,'-',0);
  R.kpi('متوسط الهبوط','Mean slump',s.m,'mm',0,1);
  R.kpi('المدى (أدنى - أقصى)','Range (min - max)',s.max-s.min,'mm',0);
  if(ok(s.sd))R.kpi('الانحراف المعياري','Standard deviation',s.sd,'mm',1);
  const L=lim2(d,{},'slump');limNote(R,L);
  let out=0;
  const body=rows.map((r,i)=>{const v=N(r.raw.sl);let st='—';
   if(L&&(ok(L.lo)||ok(L.hi))){st=((!ok(L.lo)||v>=L.lo-1e-9)&&(!ok(L.hi)||v<=L.hi+1e-9))?'PASS':'FAIL';if(st==='FAIL')out++}
   return [r.raw.tm||'—',r.raw.tk||String(i+1),v,st]});
  R.tab('السجل مع الحالة','Log with status',[['الوقت','Time'],['العربة','Truck'],['الهبوط (مم)','Slump (mm)'],['الحالة','Status']],body,[0,0,0,0]);
  if(L&&(ok(L.lo)||ok(L.hi))){R.kpi('قراءات خارج الحدود','Out-of-limits readings',out,'-',0,out>0?1:0);
   if(out>0)R.warn('{n} قراءة خارج حدود القبول المدخلة','{n} readings outside the entered acceptance limits',{n:out})}
  R.chartXY({xint:1,title:['الهبوط مع تسلسل القراءات (الذهبي) وحدود المشروع','Slump by reading sequence (gold) with project limits'],xl:['القراءة #','Reading #'],yl:['الهبوط (مم)','Slump (mm)'],series:[{pts:rows.map((r,i)=>[i+1,N(r.raw.sl)]),color:'#C9A64B',dots:1}],
   hlines:(L&&ok(L.lo)?[{y:L.lo,color:'#e07070',dash:[4,4]}]:[]).concat(L&&ok(L.hi)?[{y:L.hi,color:'#e07070',dash:[4,4]}]:[])});
  R.eq('mean, range, sample SD (descriptive)');R.src(SRC.arith,'arith');
 }});

/* ============ 11. templog: concrete temperature log ============ */
MH.def({id:'templog',grp:'q_log',std:'ASTM C1064 (قياس) + إحصاءات وصفية / ASTM C1064 (measurement) + descriptive statistics',ed:'C1064/C1064M-23 (كما في أداة الخرسانة) / C1064/C1064M-23 (as in the concrete testing tool)',
 verify:['إحصاءات وصفية مباشرة على قراءات مقاسة حسب C1064؛ لا حدود مدمجة','Direct descriptive statistics on readings measured per C1064; no built-in limits'],
 name:['سجل حرارة الخرسانة','Concrete temperature log'],
 desc:['سجل حرارة الخرسانة الطازجة (والجو اختيارياً) لكل دفعة مع الإحصاءات وفحص حدود المشروع.','Log fresh concrete temperature (and optionally ambient) per batch with statistics and project-limit checks.'],
 about:['سجّل حرارة الخرسانة عند التسليم لكل دفعة (تُقاس حسب C1064). الحدود (مثلاً من مواصفة المشروع أو SBC) تُدخل في الحقول أو في سجل حدود قبول المشروع.','Log the concrete temperature at delivery for each batch (measured per C1064). Limits (e.g. from the project spec or SBC) are entered in the fields or in the project limits record.'],
 steps:[['سجّل حرارة الخرسانة ووقتها لكل دفعة','Log the concrete temperature and time for each batch'],['سجّل حرارة الجو عند الحاجة','Log the ambient temperature when needed']],
 fields:limF('°C'),
 tables:[{id:'lg',title:['السجل','Log'],add:true,cols:[tcol('tm',['الوقت','Time']),tcol('tk',['العربة / التذكرة','Truck / ticket']),ncol('tc',['حرارة الخرسانة','Concrete temp'],'°C',{min:-5,max:60}),ncol('ta',['حرارة الجو (اختياري)','Ambient temp (optional)'],'°C',{min:-10,max:60})],rows:8}],
 ex:{f:{lmax:'32'},t:{lg:[{tm:'08:10',tk:'T-101',tc:'28',ta:'30'},{tm:'09:25',tk:'T-102',tc:'31',ta:'33'},{tm:'10:40',tk:'T-103',tc:'34',ta:'35'}]}},
 calc(d,R){
  const rows=rowsOK(d,'lg',['tc']).filter(r=>ok(N(r.raw.tc)));
  if(!rows.length)return R.err('أدخل قراءة واحدة على الأقل','Enter at least one reading');
  const s=logStats(rows,'tc');
  R.kpi('عدد القراءات','Readings',s.n,'-',0);
  R.kpi('متوسط حرارة الخرسانة','Mean concrete temperature',s.m,'°C',1,1);
  R.kpi('أقصى حرارة','Maximum temperature',s.max,'°C',1,s.max>(N(d.f.lmax)||Infinity)?1:0);
  const L=lim2(d,{},'temp');limNote(R,L);
  let out=0;
  const body=rows.map((r,i)=>{const v=N(r.raw.tc);let st='—';
   if(L&&(ok(L.lo)||ok(L.hi))){st=((!ok(L.lo)||v>=L.lo-1e-9)&&(!ok(L.hi)||v<=L.hi+1e-9))?'PASS':'FAIL';if(st==='FAIL')out++}
   return [r.raw.tm||'—',r.raw.tk||String(i+1),v,ok(N(r.raw.ta))?N(r.raw.ta):'—',st]});
  R.tab('السجل مع الحالة','Log with status',[['الوقت','Time'],['العربة','Truck'],['الخرسانة °C','Concrete °C'],['الجو °C','Ambient °C'],['الحالة','Status']],body);
  if(L&&(ok(L.lo)||ok(L.hi))&&out>0)R.warn('{n} قراءة خارج حدود القبول المدخلة','{n} readings outside the entered acceptance limits',{n:out});
  R.chartXY({xint:1,title:['حرارة الخرسانة (الذهبي) والجو (الأزرق)','Concrete (gold) and ambient (blue) temperatures'],xl:['القراءة #','Reading #'],yl:['°C','°C'],
   series:[{pts:rows.map((r,i)=>[i+1,N(r.raw.tc)]),color:'#C9A64B',dots:1}].concat(rows.some(r=>ok(N(r.raw.ta)))?[{pts:rows.filter(r=>ok(N(r.raw.ta))).map((r,i)=>[i+1,N(r.raw.ta)]),color:'#7090e0',dots:1}]:[]),
   hlines:(L&&ok(L.lo)?[{y:L.lo,color:'#e07070',dash:[4,4]}]:[]).concat(L&&ok(L.hi)?[{y:L.hi,color:'#e07070',dash:[4,4]}]:[])});
  R.eq('mean, max, sample SD (descriptive)');R.src(SRC.arith,'arith');
 }});

/* ============ 12. ticket: batch ticket review ============ */
MH.def({id:'ticket',grp:'q_log',std:'موازنة كتلية + C94/M157 (ملاحظة مرجعية) / Mass balance + C94/M157 (reference note)',ed:'حساب مباشر؛ C94 راجع نسختك / direct arithmetic; C94 check your copy',
 verify:['w/c الفعلي = (ماء الخلطة + المضاف) ÷ الأسمنتيات الفعلي — موازنة كتلية مباشرة؛ زمن التسليم = فرق الأزمنة؛ ملاحظة C94 نص مرجعي للتحقق من نسختك وليست حداً مدمجاً','Actual w/c = (batched + added water) / actual cementitious - direct mass balance; delivery time = clock difference; the C94 note is reference text to verify against your copy, not a built-in limit'],
 name:['مراجعة تذكرة التشغيل (الباتش)','Batch ticket review'],
 desc:['مراجعة تذكرة عربة: w/c الفعلي مقابل التصميمي، الماء المضاف بالموقع، وزمن التسليم مقابل حد المشروع.','Review a truck ticket: actual vs design w/c, water added on site, and delivery time against the project limit.'],
 about:['أدخل بيانات التذكرة: الأسمنتيات والماء المصمم والفعلي وأي ماء أضيف بالموقع وأزمنة الخلط والوصول والتفريغ. يُحسب w/c الفعلي وانحرافه عن التصميمي وزمن التسليم. ملاحظة: يشيع في ASTM C94/AASHTO M157 تحديد التفريغ خلال 90 دقيقة أو 300 لفة — تحقق من نسختك؛ الحد المطبق هنا هو الذي تدخله أنت.','Enter the ticket data: design and actual cementitious and water, any water added on site, and the batching, arrival and discharge times. Actual w/c, its deviation from design, and the delivery time are computed. Note: ASTM C94/AASHTO M157 commonly specify discharge within 90 min or 300 drum revolutions - verify against your copy; the limit applied here is the one you enter.'],
 steps:[['انقل الكميات المصممة والفعلية من التذكرة','Copy the design and actual quantities from the ticket'],['سجّل أي ماء أضيف في الموقع','Record any water added on site'],['سجّل الأزمنة: الخلط، الوصول، نهاية التفريغ','Record the times: batching, arrival, end of discharge']],
 fields:[txt('tno',['رقم التذكرة / العربة','Ticket / truck no.']),
  f('cd',['الأسمنتيات التصميمي','Design cementitious'],'kg',{req:1,min:0.001}),f('ca',['الأسمنتيات الفعلي','Actual cementitious'],'kg',{req:1,min:0.001}),
  f('wd',['الماء التصميمي','Design water'],'kg',{req:1,min:0}),f('wb',['الماء الفعلي بالمحطة','Actual batched water'],'kg',{req:1,min:0}),f('wa',['ماء مضاف بالموقع','Water added on site'],'kg',{min:0,def:'0'}),
  txt('tb',['وقت الخلط (HH:MM)','Batching time (HH:MM)']),txt('ta',['وقت الوصول (HH:MM)','Arrival time (HH:MM)']),txt('td',['وقت نهاية التفريغ (HH:MM)','Discharge end time (HH:MM)']),
  f('rev',['لفات الدرام (اختياري)','Drum revolutions (optional)'],'-',{min:0})].concat(limF('-')),
 tables:[],
 ex:{f:{tno:'T-101',cd:'2100',ca:'2100',wd:'990',wb:'960',wa:'40',tb:'07:30',ta:'08:05',td:'08:40',lmax:'0.50'}},
 calc(d,R){
  const cd=N(d.f.cd),ca=N(d.f.ca),wd=N(d.f.wd),wb=N(d.f.wb),wa=N(d.f.wa)||0;
  const wcD=wd/cd,wcA=(wb+wa)/ca;
  R.kpi('w/c التصميمي','Design w/c',wcD,'-',3);
  R.kpi('w/c الفعلي (شامل ماء الموقع)','Actual w/c (incl. site water)',wcA,'-',3,1);
  R.step('Actual w/c = ('+fmt(wb,0)+' + '+fmt(wa,0)+') / '+fmt(ca,0)+' = '+fmt(wcA,3)+'; design = '+fmt(wd,0)+' / '+fmt(cd,0)+' = '+fmt(wcD,3));
  R.kpi('الانحراف عن التصميمي','Deviation from design',(wcA-wcD)/wcD*100,'%',1);
  if(wa>0)R.note('أُضيف {w} كجم ماء بالموقع؛ وثّق إذن الإضافة ومسؤولها','{w} kg of water were added on site; document the addition approval and its authorizer',{w:fmt(wa,0)});
  if(ok(N(d.f.rev)))R.kpi('لفات الدرام','Drum revolutions',N(d.f.rev),'-',0);
  const dt=MH.dtime(d.f.tb,d.f.td);
  if(ok(dt)){R.kpi('زمن التسليم (خلط → نهاية تفريغ)','Delivery time (batching to discharge end)',dt,'min',0,1);
   R.step('Delivery time = '+d.f.td+' - '+d.f.tb+' = '+fmt(dt,0)+' min (midnight wrap handled)')}
  const dar=MH.dtime(d.f.tb,d.f.ta);if(ok(dar))R.kpi('زمن الوصول للموقع','Travel time to site',dar,'min',0);
  R.note(SRC.c94,'');
  const L=lim2(d,{},'wc');if(limNote(R,L))R.check('w/c الفعلي','Actual w/c',wcA,L.lo,L.hi,'-',3);
  const LD=lim2(d,{},'dt');
  if(LD&&(ok(LD.hi)||ok(LD.lo))&&ok(dt)){limNote(R,LD);R.check('زمن التسليم','Delivery time',dt,LD.lo,LD.hi,'min',0)}
  R.eq('w/c = (Wbatched + Wadded) / Cactual','deviation = (actual - design)/design x 100');R.src(SRC.arith,'arith');
 }});

/* ============ 13. deltime: delivery time tracker ============ */
MH.def({id:'deltime',grp:'q_log',std:'فرق أزمنة + C94/M157 (ملاحظة مرجعية) / Clock differences + C94/M157 (reference note)',ed:'حساب مباشر؛ C94 راجع نسختك / direct arithmetic; C94 check your copy',
 verify:['الأزمنة = فروق الساعة (معالجة منتصف الليل)؛ لا حدود مدمجة؛ ملاحظة C94 نص مرجعي للتحقق من نسختك','Times are clock differences (midnight wrap handled); no built-in limits; the C94 note is reference text to verify against your copy'],
 name:['متابعة زمن تسليم الخرسانة','Concrete delivery time tracker'],
 desc:['زمن كل عربة من الخلط إلى نهاية التفريغ، إحصاءات الأسطول، وعدد العربات المتجاوزة لحد المشروع.','Each truck\u2019s time from batching to discharge end, fleet statistics, and the count exceeding the project limit.'],
 about:['سجّل لكل عربة أزمنة الخلط والوصول ونهاية التفريغ. يُحسب زمن الرحلة وزمن الانتظار بالموقع والزمن الكلي. الحد (مثل 90 دقيقة إن اعتمده مشروعك) يُدخل في الحقول أو في سجل حدود القبول.','For each truck log the batching, arrival and discharge-end times. Travel time, site waiting time and total time are computed. The limit (e.g. 90 min if your project adopts it) is entered in the fields or the limits record.'],
 steps:[['سجّل أزمنة كل عربة','Log each truck\u2019s times'],['أدخل حد الزمن الأقصى من مواصفة المشروع','Enter the maximum time limit from the project spec']],
 fields:[f('lmax2',['الحد الأقصى لزمن التسليم (اختياري، من مواصفة المشروع)','Max delivery time (optional, from the project spec)'],'min',{min:1})],
 tables:[{id:'lg',title:['الأسطول','Fleet'],add:true,cols:[tcol('tk',['العربة / التذكرة','Truck / ticket']),tcol('tb',['الخلط','Batched']),tcol('ta',['الوصول','Arrived']),tcol('td',['نهاية التفريغ','Discharge end'])],rows:8}],
 ex:{f:{lmax2:'90'},t:{lg:[{tk:'T-101',tb:'07:30',ta:'08:05',td:'08:40'},{tk:'T-102',tb:'08:00',ta:'08:50',td:'09:35'},{tk:'T-103',tb:'09:10',ta:'09:40',td:'10:15'}]}},
 calc(d,R){
  const rows=rowsOK(d,'lg',['tb','td']).map(r=>({tk:r.raw.tk||'',tot:MH.dtime(r.raw.tb,r.raw.td),trv:MH.dtime(r.raw.tb,r.raw.ta),wait:MH.dtime(r.raw.ta,r.raw.td)})).filter(r=>ok(r.tot));
  if(!rows.length)return R.err('أدخل عربة واحدة على الأقل بوقتي الخلط ونهاية التفريغ','Enter at least one truck with batching and discharge-end times');
  const lim=N(d.f.lmax2);let out=0;
  const body=rows.map((r,i)=>{let st='—';if(ok(lim)){st=r.tot<=lim+1e-9?'PASS':'FAIL';if(st==='FAIL')out++}
   return [r.tk||String(i+1),fmt(r.tot,0),ok(r.trv)?fmt(r.trv,0):'—',ok(r.wait)?fmt(r.wait,0):'—',st]});
  R.tab('أزمنة التسليم (دقيقة)','Delivery times (min)',[['العربة','Truck'],['الكلي','Total'],['رحلة','Travel'],['بالموقع','On site'],['الحالة','Status']],body);
  const tots=rows.map(r=>r.tot);
  R.kpi('متوسط الزمن الكلي','Mean total time',mean(tots),'min',0,1);
  R.kpi('أقصى زمن','Maximum time',Math.max.apply(null,tots),'min',0);
  if(ok(lim)){R.kpi('عربات متجاوزة للحد','Trucks over the limit',out,'-',0,out>0?1:0);
   if(out>0)R.warn('{n} عربة تجاوزت حد الزمن المدخل','{n} trucks exceeded the entered time limit',{n:out})}
  else R.note('لم يُدخل حد أقصى؛ الحالات غير محسوبة','No maximum limit entered; statuses not computed');
  R.note(SRC.c94,'');
  R.eq('total = t(discharge end) - t(batched)');R.src(SRC.arith,'arith');
 }});

/* ============ 14. rejlog: acceptance / rejection log ============ */
MH.def({id:'rejlog',grp:'q_doc',std:'سجل إداري + فحص حدود مدخلة / Administrative log + entered-limit checks',ed:'—',
 verify:['الفحص آلي مقابل حدود يدخلها المستخدم في كل صف؛ القرار النهائي قرار المستخدم ويُسجَّل','The check is automatic against user-entered per-row limits; the final decision is the user\u2019s and is recorded'],
 name:['سجل قبول / رفض الخرسانة','Concrete acceptance / rejection log'],
 desc:['سجل قرارات القبول والرفض لكل دفعة/عينة مع البند والقيمة والحدود والسبب، ونسبة المرفوض.','Log acceptance/rejection decisions per batch/sample with item, value, limits and reason, plus the rejection rate.'],
 about:['لكل قرار: البند (هبوط، مقاومة، حرارة...)، القيمة، حدود المشروع، القرار والسبب. يقترح السجل الحالة آلياً من الحدود، لكن القرار النهائي المسجل هو قرارك.','For each decision: the item (slump, strength, temperature...), the value, the project limits, the decision and the reason. The log suggests the status automatically from the limits, but the recorded final decision is yours.'],
 steps:[['سجّل كل قرار قبول أو رفض مع سببه','Log every acceptance or rejection decision with its reason'],['راجع النسب الإجمالية','Review the overall rates']],
 fields:[],
 tables:[{id:'lg',title:['القرارات','Decisions'],add:true,cols:[
  tcol('dt',['التاريخ','Date']),tcol('it',['البند','Item']),ncol('v',['القيمة','Value'],'-',{}),
  ncol('lo',['الحد الأدنى','Min'],'-',{}),ncol('hi',['الحد الأقصى','Max'],'-',{}),
  scol('dec',['القرار','Decision'],[['A','قبول','Accept'],['R','رفض','Reject'],['C','قبول مشروط','Conditional']]),
  tcol('rs',['السبب / الإجراء','Reason / action'])],rows:8}],
 ex:{t:{lg:[{dt:'2026-12-01',it:'هبوط',v:'140',hi:'125',dec:'R',rs:'هبوط أعلى من الحد'},{dt:'2026-12-01',it:'مقاومة 28ي',v:'41',lo:'30',dec:'A',rs:''}]}},
 calc(d,R){
  const rows=rowsOK(d,'lg',['it','dec']);
  if(!rows.length)return R.err('أدخل قراراً واحداً على الأقل','Enter at least one decision');
  const cnt={A:0,R:0,C:0};let auto=0,mismatch=0;
  const body=rows.map((r,i)=>{const d0=r.raw.dec||'A';cnt[d0]=(cnt[d0]||0)+1;
   const v=N(r.raw.v),lo=N(r.raw.lo),hi=N(r.raw.hi);let st='—';
   if(ok(v)&&(ok(lo)||ok(hi))){st=((!ok(lo)||v>=lo-1e-9)&&(!ok(hi)||v<=hi+1e-9))?'PASS':'FAIL';auto++;
    if((st==='FAIL'&&d0==='A')||(st==='PASS'&&d0==='R'))mismatch++}
   return [r.raw.dt||'—',r.raw.it||'—',ok(v)?v:'—',ok(lo)?lo:'—',ok(hi)?hi:'—',d0==='A'?'قبول':d0==='R'?'رفض':'مشروط',st,r.raw.rs||'—']});
  R.tab('السجل','Log',[['التاريخ','Date'],['البند','Item'],['القيمة','Value'],['أدنى','Min'],['أقصى','Max'],['القرار','Decision'],['الفحص الآلي','Auto check'],['السبب','Reason']],body);
  const n=rows.length;
  R.kpi('إجمالي القرارات','Total decisions',n,'-',0);
  R.kpi('نسبة الرفض','Rejection rate',(cnt.R||0)/n*100,'%',1,(cnt.R||0)>0?1:0);
  R.kpi('قبول مشروط','Conditional',cnt.C||0,'-',0);
  if(mismatch>0)R.warn('{n} قرار يخالف الفحص الآلي للحدود المدخلة؛ راجعها ووثّق المبرر','{n} decisions disagree with the automatic check of the entered limits; review them and document the justification',{n:mismatch});
  R.src(SRC.arith,'arith');
 }});

/* ============ 15. ncr: non-conformance report generator ============ */
MH.def({id:'ncr',grp:'q_doc',std:'نموذج توثيق إداري / Administrative documentation form',ed:'—',
 verify:['نموذج توثيق بلا معادلات؛ يُنشئ سجل عدم مطابقة منظم بالحقول المدخلة','Documentation form with no equations; produces a structured NCR record from the entered fields'],
 name:['إنشاء تقرير عدم مطابقة (NCR)','Non-conformance report (NCR) generator'],
 desc:['إنشاء تقرير عدم مطابقة منظم: الوصف، المرجع، السبب الجذري، المعالجة، الإجراء التصحيحي، المسؤول والحالة.','Produce a structured NCR: description, reference, root cause, disposition, corrective action, responsible and status.'],
 about:['وثّق عدم المطابقة فور حدوثها: ماذا حدث، مقابل أي متطلب (بند المواصفة ورقمها)، السبب الجذري، المعالجة، الإجراء التصحيحي، المسؤول وتاريخ الاستحقاق والحالة. يُحفظ كسجل مقفل ضمن مشروعك مع ترقيم الإصدارات.','Document the non-conformance as it happens: what happened, against which requirement (spec clause and number), the root cause, the disposition, the corrective action, the responsible person, the due date and the status. Saved as a locked record in your project with version numbering.'],
 steps:[['رقّم التقرير وسجّل وصف عدم المطابقة والمرجع','Number the report and record the non-conformance description and reference'],['حدد المعالجة والإجراء التصحيحي والمسؤول','Set the disposition, corrective action and responsible'],['تابع الحالة حتى الإغلاق وسجّل التعديل كإصدار جديد','Track the status to closure and save any update as a new version']],
 fields:[txt('no',['رقم التقرير NCR','NCR no.']),txt('ref',['المتطلب المرجعي (البند/المواصفة)','Reference requirement (clause/standard)']),
  txt('desc',['وصف عدم المطابقة','Non-conformance description']),txt('cause',['السبب الجذري','Root cause']),
  sel('disp',['المعالجة','Disposition'],[['rw','إعادة عمل','Rework'],['rp','إصلاح','Repair'],['ui','استخدام كما هو','Use as-is'],['rj','رفض','Reject'],['pd','قيد الدراسة','Pending']]),
  txt('act',['الإجراء التصحيحي','Corrective action']),txt('resp',['المسؤول عن التنفيذ','Action responsible']),
  txt('due',['تاريخ الاستحقاق (YYYY-MM-DD)','Due date (YYYY-MM-DD)']),
  sel('st',['الحالة','Status'],[['op','مفتوح','Open'],['cl','مغلق','Closed']])],
 ex:{f:{no:'NCR-2026-014',ref:'SBC 304 البند 8.4',desc:'هبوط الدفعة T-104 = 140 مم أعلى من الحد الأقصى 125 مم',cause:'إضافة ماء بالموقع دون إذن',disp:'rj',act:'رفض الدفعة وتنبيه المشرفين',resp:'م. محمود',due:'2026-12-10',st:'op'}},
 calc(d,R){
  const g=k=>String(d.f[k]||'').trim();
  if(!g('no')&&!g('desc'))return R.err('أدخل رقم التقرير ووصف عدم المطابقة','Enter the NCR number and the non-conformance description');
  R.tab('تقرير عدم المطابقة','Non-conformance report',[['البند','Item'],['المحتوى','Content']],[
   ['رقم التقرير','NCR no.',g('no')||'—'],['المرجع','Reference',g('ref')||'—'],['الوصف','Description',g('desc')||'—'],
   ['السبب الجذري','Root cause',g('cause')||'—'],
   ['المعالجة','Disposition',({rw:'إعادة عمل',rp:'إصلاح',ui:'استخدام كما هو',rj:'رفض',pd:'قيد الدراسة'})[d.f.disp]||'—'],
   ['الإجراء التصحيحي','Corrective action',g('act')||'—'],['المسؤول','Responsible',g('resp')||'—'],
   ['الاستحقاق','Due',g('due')||'—'],['الحالة','Status',d.f.st==='cl'?'مغلق':'مفتوح']]);
  R.kpiT('حالة التقرير','NCR status',d.f.st==='cl'?'مغلق / Closed':'مفتوح / Open',d.f.st!=='cl'?1:0);
  if(g('due')&&d.f.st!=='cl'){const dd=MH.pdate(g('due')),t0=MH.todayMs();
   if(ok(dd)&&dd<t0)R.warn('تاريخ استحقاق التقرير ({d}) تجاوز تاريخ اليوم والتقرير ما زال مفتوحاً','The NCR due date ({d}) has passed and it is still open',{d:g('due')})}
  R.src(SRC.arith,'arith');
 }});

/* ============ 16. insp: inspection request generator ============ */
MH.def({id:'insp',grp:'q_doc',std:'نموذج توثيق إداري / Administrative documentation form',ed:'—',
 verify:['نموذج توثيق بلا معادلات؛ يُنشئ طلب فحص منظم','Documentation form with no equations; produces a structured inspection request'],
 name:['إنشاء طلب فحص (WIR)','Inspection request (WIR) generator'],
 desc:['إنشاء طلب فحص/استلام أعمال منظم: النشاط، الموقع، المراجع، التاريخ والوقت المطلوبان وحالته.','Produce a structured work inspection request: activity, location, references, requested date and time, and its status.'],
 about:['أنشئ طلب فحص للاستشاري قبل تنفيذ البند: نوع النشاط، الموقع/العنصر، المراجع (رسومات، اعتمادات مواد، NCR)، التاريخ والوقت المطلوبان للفحص.','Raise an inspection request to the consultant before executing the item: activity type, location/element, references (drawings, material approvals, NCRs), and the requested inspection date and time.'],
 steps:[['سجّل النشاط والموقع والمراجع','Record the activity, location and references'],['حدد موعد الفحص المطلوب','Set the requested inspection time'],['حدّث الحالة بعد رد الاستشاري وسجّلها كإصدار جديد','Update the status after the consultant reply as a new version']],
 fields:[txt('no',['رقم الطلب','Request no.']),txt('act',['النشاط / البند','Activity / item']),txt('loc',['الموقع / العنصر','Location / element']),
  txt('ref',['المراجع (رسومات/اعتمادات)','References (drawings/approvals)']),txt('dt',['تاريخ الفحص المطلوب','Requested inspection date']),txt('tm',['وقت الفحص المطلوب','Requested inspection time']),
  sel('st',['الحالة','Status'],[['rq','مطلوب','Requested'],['ac','مقبول للفحص','Accepted'],['rj','مرفوض / يعاد','Rejected / resubmit'],['dn','تم الفحص','Inspected']])],
 ex:{f:{no:'WIR-2026-081',act:'صب بلاطة الدور الثالث',loc:'محاور A-C / 1-4',ref:'لوحة S-301 + اعتماد خلطة MX-40',dt:'2026-12-06',tm:'09:00',st:'rq'}},
 calc(d,R){
  const g=k=>String(d.f[k]||'').trim();
  if(!g('no')&&!g('act'))return R.err('أدخل رقم الطلب والنشاط','Enter the request number and activity');
  R.tab('طلب فحص','Inspection request',[['البند','Item'],['المحتوى','Content']],[
   ['رقم الطلب','Request no.',g('no')||'—'],['النشاط','Activity',g('act')||'—'],['الموقع','Location',g('loc')||'—'],
   ['المراجع','References',g('ref')||'—'],['الموعد المطلوب','Requested slot',(g('dt')||'—')+' '+(g('tm')||'')],
   ['الحالة','Status',({rq:'مطلوب',ac:'مقبول للفحص',rj:'مرفوض / يعاد',dn:'تم الفحص'})[d.f.st]||'—']]);
  R.kpiT('حالة الطلب','Request status',({rq:'مطلوب',ac:'مقبول للفحص',rj:'مرفوض / يعاد',dn:'تم الفحص'})[d.f.st]||'—');
  R.src(SRC.arith,'arith');
 }});

/* ============ 17. matappr: material approval tracker ============ */
MH.def({id:'matappr',grp:'q_doc',std:'سجل إداري / Administrative log',ed:'—',
 verify:['أيام الانتظار = اليوم − تاريخ التقديم؛ حد التذكير قابل للتعديل وليس حداً من مواصفة','Pending days = today - submittal date; the reminder threshold is adjustable and is not a specification limit'],
 name:['متابعة اعتمادات المواد','Material approval tracker'],
 desc:['سجل تقديمات المواد وحالات اعتمادها وأيام الانتظار، مع تنبيه للمتأخر عن حد تذكير تختاره.','Log material submittals, their approval status and pending days, with a reminder past a threshold you choose.'],
 about:['سجّل كل تقديم مادة: المرجع، تاريخ التقديم، الحالة (مقدم/معتمد/معتمد بملاحظات/مرفوض/إعادة تقديم) وتاريخ الرد. تُحسب أيام الانتظار للتقديمات المفتوحة وتُنبّه إن تجاوزت حد التذكير (افتراضي 14 يوماً — عدّله؛ ليس حداً من مواصفة).','Log each material submittal: reference, submittal date, status (submitted/approved/approved as noted/rejected/resubmit) and response date. Pending days are computed for open submittals and flagged past the reminder threshold (default 14 days - adjust it; not a specification limit).'],
 steps:[['سجّل كل تقديم مادة بتاريخه','Log each material submittal with its date'],['حدّث الحالة عند ورود الرد','Update the status when the reply arrives']],
 fields:[f('warn',['حد تذكير الانتظار (قابل للتعديل)','Pending reminder threshold (adjustable)'],'days',{def:'14',min:1})],
 tables:[{id:'lg',title:['التقديمات','Submittals'],add:true,cols:[
  tcol('mat',['المادة','Material']),tcol('ref',['مرجع التقديم','Submittal ref.']),tcol('ds',['تاريخ التقديم','Submitted']),
  scol('st',['الحالة','Status'],[['S','مقدم','Submitted'],['A','معتمد','Approved'],['N','معتمد بملاحظات','Approved as noted'],['R','مرفوض','Rejected'],['RS','إعادة تقديم','Resubmit']]),
  tcol('dr',['تاريخ الرد','Response date']),tcol('rm',['ملاحظات','Remarks'])],rows:8}],
 ex:{f:{warn:'14'},t:{lg:[{mat:'أسمنت',ref:'SUB-001',ds:'2026-11-20',st:'A',dr:'2026-11-27'},{mat:'رمل',ref:'SUB-002',ds:'2026-11-25',st:'S'},{mat:'ملدن',ref:'SUB-003',ds:'2026-11-10',st:'S'}]}},
 calc(d,R,meta){
  const rows=rowsOK(d,'lg',['mat']);
  if(!rows.length)return R.err('أدخل تقديماً واحداً على الأقل','Enter at least one submittal');
  const now=(meta&&meta.todayMs)||MH.todayMs();const wk=N(d.f.warn)||14;
  const cnt={};let late=0;
  const body=rows.map(r=>{const st=r.raw.st||'S';cnt[st]=(cnt[st]||0)+1;
   const ds=MH.pdate(r.raw.ds);let pd='—';
   if(ok(ds)&&(st==='S'||st==='RS')){pd=Math.floor((now-ds)/MH.DAY);if(pd>wk)late++}
   return [r.raw.mat||'—',r.raw.ref||'—',r.raw.ds||'—',({S:'مقدم',A:'معتمد',N:'بملاحظات',R:'مرفوض',RS:'إعادة'})[st],pd,r.raw.dr||'—',r.raw.rm||'—']});
  R.tab('السجل','Log',[['المادة','Material'],['المرجع','Ref.'],['التقديم','Submitted'],['الحالة','Status'],['أيام الانتظار','Pending days'],['الرد','Response'],['ملاحظات','Remarks']],body);
  R.kpi('إجمالي التقديمات','Total submittals',rows.length,'-',0);
  R.kpi('مفتوحة (مقدم/إعادة)','Open (submitted/resubmit)',(cnt.S||0)+(cnt.RS||0),'-',0);
  R.kpi('متجاوزة لحد التذكير','Past the reminder threshold',late,'-',0,late>0?1:0);
  if(late>0)R.warn('{n} تقديم مفتوح تجاوز {w} يوماً بلا رد؛ راجع الاستشاري','{n} open submittals passed {w} days without reply; follow up with the consultant',{n:late,w:fmt(wk,0)});
  R.assumeT('حد التذكير {w} يوم قابل للتعديل وليس حداً تعاقدياً','The {w}-day reminder threshold is adjustable and is not a contractual limit',{w:fmt(wk,0)});
  R.src(SRC.arith,'arith');
 }});

/* ============ 18. calib: calibration due date tracker ============ */
MH.def({id:'calib',grp:'q_doc',std:'حساب تواريخ مباشر / Direct date arithmetic',ed:'—',
 verify:['تاريخ الاستحقاق = تاريخ المعايرة + فترة المعايرة بالشهور (30.44 يوم/شهر)؛ الحالات: متأخر/قريب/سارٍ مقابل تاريخ اليوم؛ حد التنبيه المبكر قابل للتعديل','Due date = calibration date + interval in months (30.44 days/month); statuses: overdue / due soon / valid against today; the early-warning window is adjustable'],
 name:['متابعة تواريخ معايرة الأجهزة','Equipment calibration due date tracker'],
 desc:['سجل معايرات الميزان والمكبس والأفران وغيرها مع فترة المعايرة، وتنبيه آلي عند القرب أو الانتهاء.','Log calibrations of the balance, compression machine, ovens and others with their interval, with automatic due-soon and overdue warnings.'],
 about:['لكل جهاز: تاريخ آخر معايرة وفترتها بالشهور ورقم الشهادة. يُحسب تاريخ الاستحقاق القادم والأيام المتبقية من اليوم، والحالة: منتهٍ (أحمر)، قريب الانتهاء خلال نافذة التنبيه (افتراضي 30 يوماً)، أو سارٍ. جهاز منتهي المعايرة لا تصح نتائجه للاعتماد حتى يُعاير.','For each device: last calibration date, its interval in months, and the certificate number. The next due date and remaining days from today are computed, with the status: overdue (red), due within the warning window (default 30 days), or valid. A device with expired calibration is not fit for acceptance results until recalibrated.'],
 steps:[['سجّل كل جهاز وتاريخ آخر معايرة وفترتها','Log each device with its last calibration date and interval'],['راجع التنبيهات دورياً وجدد المعايرة قبل الانتهاء','Review the warnings regularly and recalibrate before expiry']],
 fields:[f('warn',['نافذة التنبيه المبكر (قابلة للتعديل)','Early-warning window (adjustable)'],'days',{def:'30',min:1})],
 tables:[{id:'lg',title:['الأجهزة والمعايرات','Equipment and calibrations'],add:true,cols:[
  tcol('eq',['الجهاز','Equipment']),tcol('sn',['الرقم المسلسل','Serial no.']),tcol('dc',['تاريخ آخر معايرة','Last calibration']),
  ncol('iv',['فترة المعايرة','Interval'],'months',{min:0.5}),tcol('cr',['رقم الشهادة','Certificate no.'])],rows:8}],
 ex:{f:{warn:'30'},t:{lg:[{eq:'ميزان رقمي',sn:'BAL-01',dc:'2026-06-15',iv:'12',cr:'C-1001'},{eq:'مكبس 2000kN',sn:'PRS-01',dc:'2026-01-10',iv:'12',cr:'C-1002'},{eq:'فرن',sn:'OVN-01',dc:'2026-10-01',iv:'12',cr:'C-1003'}]}},
 calc(d,R,meta){
  const rows=rowsOK(d,'lg',['eq','dc','iv']).filter(r=>ok(MH.pdate(r.raw.dc))&&ok(N(r.raw.iv)));
  if(!rows.length)return R.err('أدخل جهازاً واحداً على الأقل بتاريخ معايرة وفترة صحيحين (YYYY-MM-DD)','Enter at least one device with a valid calibration date and interval (YYYY-MM-DD)');
  const now=(meta&&meta.todayMs)||MH.todayMs();const wk=N(d.f.warn)||30;
  let ov=0,soon=0;
  const body=rows.map(r=>{
   const due=MH.pdate(r.raw.dc)+N(r.raw.iv)*30.4375*MH.DAY;
   const left=Math.round((due-now)/MH.DAY);
   let st,stT;
   if(left<0){st='over';stT='منتهية';ov++}else if(left<=wk){st='soon';stT='قريبة الانتهاء';soon++}else{st='ok';stT='سارية'}
   return [r.raw.eq||'—',r.raw.sn||'—',r.raw.dc,MH.fdate(due),left,stT,r.raw.cr||'—',st]});
  R.tab('المعايرات','Calibrations',[['الجهاز','Equipment'],['مسلسل','Serial'],['آخر معايرة','Last cal.'],['الاستحقاق القادم','Next due'],['الأيام المتبقية','Days left'],['الحالة','Status'],['الشهادة','Certificate']],body.map(r=>r.slice(0,7)));
  R.kpi('أجهزة مسجلة','Registered devices',rows.length,'-',0);
  R.kpi('معايرة منتهية','Expired calibrations',ov,'-',0,ov>0?1:0);
  R.kpi('تنتهي خلال '+fmt(wk,0)+' يوماً','Expiring within '+fmt(wk,0)+' days',soon,'-',0,soon>0?1:0);
  body.filter(r=>r[7]!=='ok').forEach(r=>R.warn('{eq}: المعايرة {st} (الاستحقاق {d}، {l} يوم)','{eq}: calibration {st} (due {d}, {l} days)',{eq:r[0],st:r[5],d:r[3],l:r[4]}));
  R.assumeT('الشهر = 30.44 يوم في حساب الاستحقاق؛ نافذة التنبيه {w} يوم قابلة للتعديل','Month = 30.44 days in the due-date computation; the {w}-day warning window is adjustable',{w:fmt(wk,0)});
  R.src(SRC.arith,'arith');
 }});

/* ============ 19. equip: laboratory equipment register ============ */
MH.def({id:'equip',grp:'q_doc',std:'سجل إداري / Administrative register',ed:'—',
 verify:['سجل جرد بلا معادلات','Inventory register with no equations'],
 name:['سجل معدات المعمل','Laboratory equipment register'],
 desc:['سجل معدات المعمل: البيان، المسلسل، المدى/السعة، الموقع، الحالة، وملاحظات، مع إحصاء بالحالة.','Register laboratory equipment: description, serial, range/capacity, location, condition and remarks, with a status count.'],
 about:['جرد أصول المعمل وربطها بمتابعة المعايرة (أداة المعايرة). الحالة: عامل / يحتاج صيانة / خارج الخدمة.','Inventory the lab assets and link them to the calibration tracker (calibration tool). Condition: in service / needs maintenance / out of service.'],
 steps:[['سجّل كل جهاز ببياناته','Register each device with its data'],['حدّث الحالة عند الصيانة أو الإخراج من الخدمة','Update the condition on maintenance or decommissioning']],
 fields:[],
 tables:[{id:'lg',title:['الأجهزة','Equipment'],add:true,cols:[
  tcol('eq',['الجهاز','Equipment']),tcol('sn',['الرقم المسلسل','Serial no.']),tcol('rg',['المدى / السعة','Range / capacity']),
  tcol('loc',['الموقع','Location']),scol('cn',['الحالة','Condition'],[['OK','عامل','In service'],['MN','يحتاج صيانة','Needs maintenance'],['OS','خارج الخدمة','Out of service']]),
  tcol('rm',['ملاحظات','Remarks'])],rows:10}],
 ex:{t:{lg:[{eq:'ميزان 30kg',sn:'BAL-01',rg:'0.1g',loc:'معمل 1',cn:'OK'},{eq:'مكبس 2000kN',sn:'PRS-01',rg:'2000 kN',loc:'معمل الكسر',cn:'OK'},{eq:'هزاز مناخل',sn:'SHK-01',rg:'-',loc:'معمل 1',cn:'MN',rm:'صوت غير طبيعي'}]}},
 calc(d,R){
  const rows=rowsOK(d,'lg',['eq']);
  if(!rows.length)return R.err('أدخل جهازاً واحداً على الأقل','Enter at least one device');
  const cnt={OK:0,MN:0,OS:0};rows.forEach(r=>cnt[r.raw.cn||'OK']=(cnt[r.raw.cn||'OK']||0)+1);
  R.tab('السجل','Register',[['الجهاز','Equipment'],['مسلسل','Serial'],['المدى','Range'],['الموقع','Location'],['الحالة','Condition'],['ملاحظات','Remarks']],
   rows.map(r=>[r.raw.eq||'—',r.raw.sn||'—',r.raw.rg||'—',r.raw.loc||'—',({OK:'عامل',MN:'يحتاج صيانة',OS:'خارج الخدمة'})[r.raw.cn||'OK'],r.raw.rm||'—']));
  R.kpi('إجمالي الأجهزة','Total equipment',rows.length,'-',0);
  R.kpi('عاملة','In service',cnt.OK||0,'-',0);
  R.kpi('تحتاج صيانة','Need maintenance',cnt.MN||0,'-',0,(cnt.MN||0)>0?1:0);
  R.kpi('خارج الخدمة','Out of service',cnt.OS||0,'-',0,(cnt.OS||0)>0?1:0);
  if((cnt.MN||0)+(cnt.OS||0)>0)R.note('راجع أداة متابعة المعايرة للأجهزة غير العاملة قبل استخدام نتائجها','Check the calibration tracker for the non-service devices before using their results');
  R.src(SRC.arith,'arith');
 }});

/* ============ plimits: project acceptance limits record (his directive point 5) ============ */
MH.def({id:'plimits',grp:'q_doc',std:'حدود المشروع يحددها المستخدم / Project limits set by the user',ed:'يُسجَّل مصدر وإصدار كل مجموعة حدود / each limits set records its source and edition',
 verify:['لا حدود مدمجة إطلاقاً؛ هذه الأداة تخزن حدود مشروعك فقط مع مصدرها وإصدارها، وتقرأها باقي أدوات المنصة تلقائياً عند غياب إدخال يدوي','Absolutely no built-in limits; this tool stores only your project limits with their source and edition, and the platform tools read them automatically when no manual entry exists'],
 name:['حدود قبول المشروع (مصدر + إصدار)','Project acceptance limits (source + edition)'],
 desc:['سجل حدود القبول المعتمدة للمشروع (هبوط، حرارة، مقاومة، w/c، زمن تسليم، هواء) مع مصدرها ورقم إصدارها؛ تستخدمها أدوات المنصة تلقائياً.','Record the project acceptance limits (slump, temperature, strength, w/c, delivery time, air) with their source and edition; the platform tools use them automatically.'],
 about:['اتفق على حدود القبول من مواصفات المشروع (أو SBC/SASO عند الاشتراط) وسجّلها هنا مرة واحدة لكل مشروع مع المصدر ورقم الإصدار. احفظ السجل تحت اسم المشروع نفسه (أي رقم عينة، مثلاً QC). أدوات الهبوط والحرارة والمقاومة والتذكرة وزمن التسليم تقرأ هذه الحدود تلقائياً إذا لم تُدخل حدوداً يدوياً فيها، وتذكر المصدر في تقريرها. أي تعديل يُحفظ كإصدار جديد (سجل التدقيق).','Agree the acceptance limits from the project specifications (or SBC/SASO when required) and record them here once per project with source and edition. Save the record under the same project name (any sample no., e.g. QC). The slump, temperature, strength, ticket and delivery-time tools read these limits automatically when no manual limits are entered, and cite the source in their report. Any change is saved as a new version (audit trail).'],
 steps:[['راجع مواصفة المشروع أو SBC/SASO المعتمدة','Review the project spec or the adopted SBC/SASO'],['أدخل الحدود المعتمدة مع المصدر ورقم الإصدار','Enter the adopted limits with source and edition'],['احفظ السجل تحت اسم المشروع؛ الأدوات تقرأه تلقائياً','Save the record under the project name; the tools read it automatically']],
 fields:[f('slmin',['الهبوط: أدنى','Slump: min'],'mm',{min:0}),f('slmax',['الهبوط: أقصى','Slump: max'],'mm',{min:0}),
  f('tpmin',['حرارة الخرسانة: أدنى','Concrete temperature: min'],'°C',{}),f('tpmax',['حرارة الخرسانة: أقصى','Concrete temperature: max'],'°C',{}),
  f('fcmin',['مقاومة الضغط المطلوبة: أدنى','Required compressive strength: min'],'MPa',{min:0}),
  f('wcmax',['w/cm: أقصى','w/cm: max'],'-',{min:0.1,max:1.5}),
  f('dtmax',['زمن التسليم: أقصى','Delivery time: max'],'min',{min:1}),
  f('aimin',['محتوى الهواء: أدنى','Air content: min'],'%',{min:0}),f('aimax',['محتوى الهواء: أقصى','Air content: max'],'%',{min:0}),
  txt('lsrc',['مصدر الحدود (مواصفة المشروع / SBC / SASO...)','Limits source (project spec / SBC / SASO...)']),txt('led',['رقم الإصدار / سنة المواصفة','Edition / year of the source'])],
 ex:{f:{slmin:'75',slmax:'125',tpmax:'32',fcmin:'40',wcmax:'0.45',dtmax:'90',aimin:'4',aimax:'6',lsrc:'مواصفة مشروع X - القسم 03300',led:'2025'}},
 calc(d,R){
  const g=k=>N(d.f[k]);
  const rows=[['الهبوط (مم)','Slump (mm)',g('slmin'),g('slmax')],['حرارة الخرسانة (°C)','Concrete temperature (°C)',g('tpmin'),g('tpmax')],
   ['مقاومة الضغط (MPa)','Compressive strength (MPa)',g('fcmin'),NaN],['w/cm','w/cm',NaN,g('wcmax')],
   ['زمن التسليم (دقيقة)','Delivery time (min)',NaN,g('dtmax')],['محتوى الهواء (%)','Air content (%)',g('aimin'),g('aimax')]];
  if(!rows.some(r=>ok(r[2])||ok(r[3])))return R.err('أدخل حداً واحداً على الأقل','Enter at least one limit');
  R.tab('حدود قبول المشروع','Project acceptance limits',[['البند','Item'],['أدنى','Min'],['أقصى','Max']],rows.map(r=>[r[0],ok(r[2])?r[2]:'—',ok(r[3])?r[3]:'—']));
  R.kpiT('المصدر','Source',String(d.f.lsrc||'—'));
  R.kpiT('الإصدار','Edition',String(d.f.led||'—'),1);
  R.note('هذه الحدود ملك لمشروعك وتُقرأ تلقائياً في أدوات: الهبوط، حرارة الخرسانة، مقاومة الضغط، مراجعة التذكرة، زمن التسليم — ما لم تُدخل حدوداً يدوية في الأداة نفسها','These limits belong to your project and are read automatically in the slump, temperature, strength, ticket and delivery-time tools - unless manual limits are entered in the tool itself');
  R.src('User-defined project limits; no standard content','user');
 }});

/* ============ 20. dailyrep: daily QC report generator ============ */
MH.def({id:'dailyrep',grp:'q_doc',std:'تجميع سجلات يومية / Daily log compilation',ed:'—',
 verify:['تجميع مباشر لسجلات اليوم بلا معادلات','Direct compilation of the day logs with no equations'],
 name:['تقرير ضبط الجودة اليومي','Daily QC report generator'],
 desc:['تقرير اليوم: الأحوال، أنشطة الفحص والصب، العينات والنتائج والملاحظات، مع إحصاء تلقائي.','The day\u2019s report: conditions, inspection and pouring activities, samples, results and remarks, with automatic counts.'],
 about:['جمّع أحداث اليوم في سجل واحد: الطقس ودرجة الحرارة، ثم صفاً لكل نشاط (صب، فحص، أخذ عينات، استلام مواد...) مع وقته ونتيجته. يُحفظ التقرير مقفلاً بإصدارات مرقمة.','Compile the day\u2019s events in one log: weather and temperature, then one row per activity (pouring, inspection, sampling, material receiving...) with its time and outcome. The report is saved locked with numbered versions.'],
 steps:[['سجّل أحوال اليوم العامة','Record the general day conditions'],['أضف صفاً لكل نشاط بوقته ونتيجته','Add one row per activity with time and outcome'],['راجع الإحصاء واحفظ التقرير','Review the counts and save the report']],
 fields:[txt('wth',['الطقس','Weather']),f('ta',['حرارة الجو العظمى','Max ambient temperature'],'°C',{}),txt('cub',['عدد المكعبات/الأسطوانات المأخوذة','Cubes/cylinders taken'])],
 tables:[{id:'lg',title:['أنشطة اليوم','Day activities'],add:true,cols:[
  tcol('tm',['الوقت','Time']),tcol('act',['النشاط','Activity']),tcol('loc',['الموقع / العنصر','Location / element']),
  tcol('smp',['العينة / التذكرة','Sample / ticket']),tcol('res',['النتيجة','Outcome']),tcol('rm',['ملاحظات','Remarks'])],rows:10}],
 ex:{f:{wth:'مشمس',ta:'35',cub:'12'},t:{lg:[{tm:'08:00',act:'صب بلاطة',loc:'محاور A-C',smp:'T-101',res:'هبوط 100 مم - مقبول'},{tm:'11:00',act:'أخذ عينات كسر',loc:'نفس الموقع',smp:'S-33',res:'6 أسطوانات'}]}},
 calc(d,R){
  const rows=rowsOK(d,'lg',['act']);
  if(!rows.length)return R.err('أدخل نشاطاً واحداً على الأقل','Enter at least one activity');
  R.tab('سجل اليوم','Day log',[['الوقت','Time'],['النشاط','Activity'],['الموقع','Location'],['العينة','Sample'],['النتيجة','Outcome'],['ملاحظات','Remarks']],
   rows.map(r=>[r.raw.tm||'—',r.raw.act||'—',r.raw.loc||'—',r.raw.smp||'—',r.raw.res||'—',r.raw.rm||'—']));
  R.kpi('أنشطة مسجلة','Logged activities',rows.length,'-',0,1);
  const smp=rows.filter(r=>String(r.raw.smp||'').trim());R.kpi('عينات/تذاكر مرتبطة','Linked samples/tickets',smp.length,'-',0);
  R.src(SRC.arith,'arith');
 }});

/* ============ 21. sstat: descriptive strength statistics ============ */
function valsOf(d,tid,col){return rowsOK(d,tid,[col]).map(r=>N(r.raw[col])).filter(ok)}
MH.def({id:'sstat',grp:'q_stat',std:'ACI 214R-11 (تعريفات) / ACI 214R-11 (definitions)',ed:'ACI 214R-11 (راجع نسختك) / (check your copy)',
 verify:['المتوسط والانحراف المعياري للعينة (مقسوم على n−1) ومعامل التغير V = s/x̄ × 100 مطابقة لتعريفات ACI 214R-11 كما طوبقت خلية خلية مع ملف الإكسل المرجعي في منصة تصميم الخلطات','Mean, sample standard deviation (n-1 divisor) and coefficient of variation V = s/x-bar x 100 match the ACI 214R-11 definitions as cross-checked cell by cell against the reference workbook on the mix design platform'],
 name:['الإحصاء الوصفي للمقاومة','Descriptive strength statistics'],
 desc:['المتوسط، الانحراف المعياري، معامل التغير، المدى، لمجموعة نتائج مقاومة.','Mean, standard deviation, coefficient of variation and range of a strength result set.'],
 about:['أدخل نتائج المقاومة (MPa). يُحسب المتوسط x̄، والانحراف المعياري للعينة s (مقسوماً على n−1 حسب ACI 214R)، ومعامل التغير V = s/x̄ × 100، وأدنى وأقصى قيمة والمدى. هذه إحصاءات وصفية وليست حدود قبول.','Enter the strength results (MPa). The mean x-bar, the sample standard deviation s (n-1 divisor per ACI 214R), the coefficient of variation V = s/x-bar x 100, the minimum, maximum and range are computed. These are descriptive statistics, not acceptance limits.'],
 steps:[['أدخل نتائج المقاومة لكل اختبار','Enter the strength result of each test'],['راجع الإحصاءات الوصفية','Review the descriptive statistics']],
 fields:[],
 tables:[{id:'sp',title:['النتائج','Results'],add:true,cols:[ncol('f',['المقاومة','Strength'],'MPa',{min:0})],rows:10}],
 ex:{t:{sp:[{f:'38.5'},{f:'41.2'},{f:'39.8'},{f:'40.5'},{f:'37.9'},{f:'42.1'},{f:'40.0'},{f:'39.1'}]}},
 calc(d,R){
  const vs=valsOf(d,'sp','f');
  if(vs.length<2)return R.err('أدخل نتيجتين على الأقل','Enter at least two results');
  const m=mean(vs),s=sd(vs);
  if(vs.length<15)R.warn('تنبيه إحصائي احترازي: عينة صغيرة (n = {n} أقل من 15): الانحراف المعياري s والمؤشرات المبنية عليه وصفية وغير ممثلة إحصائياً. تنصح ACI 214R-11 بما لا يقل عن 15 اختباراً (ويُفضَّل 30) لتقدير الانحراف المعياري في نتائج مقاومة الخرسانة. وفي سياق متطلبات سجلات اختبارات مقاومة الضغط تحديداً، تشترط ACI 301 (1.7.3.3) وACI 318 (26.12) سجلاً من 15 اختباراً على الأقل عند اعتماد s في حساب المقاومة المطلوبة وأحكام القبول. هذا تنبيه احترازي وليس حد قبول أو رفض للخرسانة.','Precautionary statistical notice - small sample (n = {n}, below 15): s and derived indicators are descriptive and not statistically representative. ACI 214R-11 recommends at least 15 tests (preferably 30) to estimate the standard deviation of concrete strength results. In the specific context of compressive-strength test record requirements, ACI 301 (1.7.3.3) and ACI 318 (26.12) call for a record of at least 15 tests when s is used for required-strength and acceptance decisions. This is a precautionary notice, not an acceptance or rejection limit for concrete.',{n:vs.length});
  R.kpi('عدد النتائج n','Count n',vs.length,'-',0);
  R.kpi('المتوسط x̄','Mean x-bar',m,'MPa',2,1);
  R.kpi('الانحراف المعياري s','Standard deviation s',s,'MPa',2,1);
  R.kpi('معامل التغير V','Coefficient of variation V',s/m*100,'%',1,1);
  R.kpi('المدى (أدنى - أقصى)','Range (min - max)',Math.min.apply(null,vs)+' - '+Math.max.apply(null,vs),'MPa',1);
  R.step('s = sqrt(SUM(x - x-bar)^2 / (n - 1)) = '+fmt(s,3)+' MPa; V = s/x-bar x 100 = '+fmt(s/m*100,2)+' %');
  R.note('إحصاءات وصفية فقط؛ حدود القبول تأتي من مواصفة المشروع وليس من هذه الأداة','Descriptive statistics only; acceptance limits come from the project specification, not from this tool');
  R.eq('s = sqrt(SUM(x-xbar)^2/(n-1))','V = s/xbar x 100');R.src(SRC.a214,'a214');
 }});

/* ============ 22. schart: moving average + control charts ============ */
MH.def({id:'schart',grp:'q_stat',std:'ACI 214R-11 (متوسط متحرك وخرائط تحكم) / ACI 214R-11 (moving average and control charts)',ed:'ACI 214R-11 (راجع نسختك) / (check your copy)',
 verify:['المتوسط المتحرك بنافذة k وحدود التحكم x̄±3s إحصائية صرفة (Shewhart) وتُميَّز صراحة عن حدود قبول المشروع؛ مطابقة لممارسة ACI 214R-11','The k-window moving average and the x-bar +/- 3s control limits are purely statistical (Shewhart) and are explicitly distinguished from project acceptance limits; matching ACI 214R-11 practice'],
 name:['المتوسط المتحرك وخرائط التحكم','Moving average and control charts'],
 desc:['خريطة القيم الفردية والمتوسط المتحرك مع حدود تحكم إحصائية (±3s)، مميَّزة عن حدود قبول المشروع.','Individuals and moving-average charts with statistical control limits (±3s), distinguished from project acceptance limits.'],
 about:['ارسم نتائج المقاومة المتتابعة: القيم الفردية، والمتوسط المتحرك بنافذة k (3 افتراضياً حسب ممارسة ACI 214R). تُرسم خطوط المنتصف x̄ وحدود التحكم x̄ ± 3s — وهي حدود إحصائية لسلوك العملية وليست حدود قبول؛ حدود القبول (مثل f′c) تُدخل منفصلة وتظهر بخط مختلف. النقاط خارج ±3s إشارة تحقق إحصائية وليست رفضاً آلياً.','Plot successive strength results: individual values and the k-window moving average (3 by default per ACI 214R practice). The center line x-bar and the x-bar +/- 3s control limits are drawn - statistical limits on process behavior, NOT acceptance limits; acceptance limits (like f′c) are entered separately and drawn with a different line. Points beyond +/- 3s are a statistical warning, not an automatic rejection.'],
 steps:[['أدخل النتائج بترتيبها الزمني','Enter the results in time order'],['اختر نافذة المتوسط المتحرك','Choose the moving-average window'],['أدخل حد القبول الأدنى من مواصفة المشروع لمقارنته بصرياً','Enter the project minimum acceptance limit for visual comparison']],
 fields:[f('k',['نافذة المتوسط المتحرك','Moving-average window'],'-',{def:'3',min:2,max:10}),f('fcl',['حد القبول الأدنى f′c (اختياري، من مواصفة المشروع)','Min acceptance limit f′c (optional, from the project spec)'],'MPa',{min:0})],
 tables:[{id:'sp',title:['النتائج بترتيب الزمن','Results in time order'],add:true,cols:[tcol('lbl',['الاختبار / التاريخ','Test / date']),ncol('f',['المقاومة','Strength'],'MPa',{min:0})],rows:12}],
 ex:{f:{k:'3',fcl:'30'},t:{sp:[{lbl:'1',f:'38.5'},{lbl:'2',f:'41.2'},{lbl:'3',f:'39.8'},{lbl:'4',f:'40.5'},{lbl:'5',f:'37.9'},{lbl:'6',f:'42.1'},{lbl:'7',f:'33.0'},{lbl:'8',f:'39.1'}]}},
 calc(d,R){
  const rows=rowsOK(d,'sp',['f']).filter(r=>ok(N(r.raw.f)));
  if(rows.length<3)return R.err('أدخل 3 نتائج على الأقل','Enter at least three results');
  const vs=rows.map(r=>N(r.raw.f));const k=Math.round(N(d.f.k)||3);
  const m=mean(vs),s=sd(vs),ucl=m+3*s,lcl=m-3*s;
  if(vs.length<15)R.warn('تنبيه إحصائي احترازي: عينة صغيرة (n = {n} أقل من 15): الانحراف المعياري s والمؤشرات المبنية عليه وصفية وغير ممثلة إحصائياً. تنصح ACI 214R-11 بما لا يقل عن 15 اختباراً (ويُفضَّل 30) لتقدير الانحراف المعياري في نتائج مقاومة الخرسانة. وفي سياق متطلبات سجلات اختبارات مقاومة الضغط تحديداً، تشترط ACI 301 (1.7.3.3) وACI 318 (26.12) سجلاً من 15 اختباراً على الأقل عند اعتماد s في حساب المقاومة المطلوبة وأحكام القبول. هذا تنبيه احترازي وليس حد قبول أو رفض للخرسانة.','Precautionary statistical notice - small sample (n = {n}, below 15): s and derived indicators are descriptive and not statistically representative. ACI 214R-11 recommends at least 15 tests (preferably 30) to estimate the standard deviation of concrete strength results. In the specific context of compressive-strength test record requirements, ACI 301 (1.7.3.3) and ACI 318 (26.12) call for a record of at least 15 tests when s is used for required-strength and acceptance decisions. This is a precautionary notice, not an acceptance or rejection limit for concrete.',{n:vs.length});
  const ma=vs.map((_,i)=>i<k-1?NaN:mean(vs.slice(i-k+1,i+1)));
  R.kpi('المتوسط x̄','Mean x-bar',m,'MPa',2,1);
  R.kpi('الانحراف المعياري s','Standard deviation s',s,'MPa',2);
  R.kpi('حد التحكم الأعلى x̄+3s','Upper control limit x-bar+3s',ucl,'MPa',2);
  R.kpi('حد التحكم الأدنى x̄-3s','Lower control limit x-bar-3s',lcl,'MPa',2);
  const outPts=vs.map((v,i)=>({v,i})).filter(p=>p.v>ucl+1e-9||p.v<lcl-1e-9);
  R.tab('القيم والمتوسط المتحرك ('+k+')','Values and moving average ('+k+')',[['#','#'],['الاختبار','Test'],['القيمة','Value'],['المتوسط المتحرك','Moving avg'],['خارج ±3s؟','Beyond ±3s?']],
   rows.map((r,i)=>[i+1,r.raw.lbl||String(i+1),vs[i],ok(ma[i])?ma[i]:'—',(vs[i]>ucl+1e-9||vs[i]<lcl-1e-9)?'⚠':'']),[0,0,2,2,0]);
  if(outPts.length)R.warn('{n} نقطة خارج حدود التحكم الإحصائية (x̄±3s): إشارة تحقق في العملية وليست رفضاً آلياً','{n} points beyond the statistical control limits (x-bar +/- 3s): a process warning, not an automatic rejection',{n:outPts.length});
  R.assumeT('حدود التحكم x̄±3s إحصائية (سلوك العملية) ومختلفة عن حدود قبول المشروع','The x-bar +/- 3s control limits are statistical (process behavior) and different from project acceptance limits');
  const fcl=N(d.f.fcl);
  const hl=[{y:m,color:'#888888',dash:[6,4]},{y:ucl,color:'#e07070',dash:[4,4]},{y:lcl,color:'#e07070',dash:[4,4]}];
  if(ok(fcl))hl.push({y:fcl,color:'#35d07f',dash:[8,3]});
  R.chartXY({title:['خريطة التحكم: فردية (ذهبي)، متوسط متحرك (أخضر)، x̄±3s (أحمر متقطع)'+(ok(fcl)?'، حد القبول (أخضر متقطع)':''),'Control chart: individuals (gold), moving average (green), x-bar +/- 3s (red dashed)'+(ok(fcl)?', acceptance limit (green dashed)':'')],
   xl:['التسلسل','Sequence'],yl:['المقاومة (MPa)','Strength (MPa)'],
   series:[{pts:vs.map((v,i)=>[i+1,v]),color:'#C9A64B',dots:1},{pts:vs.map((v,i)=>[i+1,ma[i]]).filter(p=>ok(p[1])),color:'#35d07f'}],hlines:hl});
  R.eq('MA(k) = mean of last k results','UCL/LCL = x-bar +/- 3s (statistical)');R.src(SRC.a214,'a214');
 }});

/* ============ 23. strend: strength trend analysis ============ */
MH.def({id:'strend',grp:'q_stat',std:'مربعات صغرى (طريقة عددية) / Least squares (numerical method)',ed:'—',
 verify:['خط الاتجاه بأقل مربعات (معادلات الميل والمقطع وR² مذكورة صراحة)؛ طريقة عددية عامة وليست معادلة مواصفة','Trend line by least squares (slope, intercept and R2 equations stated); a general numerical method, not a standard formula'],
 name:['تحليل اتجاه المقاومة','Strength trend analysis'],
 desc:['خط اتجاه المقاومة مع الزمن/التسلسل بالمربعات الصغرى: الميل، المقطع، معامل التحديد R².','Strength trend line over time/sequence by least squares: slope, intercept, coefficient of determination R².'],
 about:['أدخل الزمن (أيام من بداية المتابعة أو رقم تسلسلي) والمقاومة. يُلاءم خط مستقيم بالمربعات الصغرى ويُحسب ميله (MPa لكل وحدة زمن) وR². ميل سالب مع R² عالٍ إشارة تدهور في العملية تستحق التحقيق.','Enter the time (days from monitoring start or a sequence number) and the strength. A straight line is fitted by least squares; its slope (MPa per time unit) and R2 are computed. A negative slope with high R2 is a process deterioration signal worth investigating.'],
 steps:[['أدخل أزواج (الزمن، المقاومة) بترتيبها','Enter the (time, strength) pairs in order'],['راجع الميل وR² والتفسير','Review the slope, R2 and interpretation']],
 fields:[f('thr',['عتبة R² للدلالة (قابلة للتعديل)','R² significance threshold (adjustable)'],'-',{def:'0.5',min:0.05,max:1})],
 tables:[{id:'sp',title:['البيانات','Data'],add:true,cols:[ncol('x',['الزمن / التسلسل','Time / sequence'],'-',{min:0}),ncol('f',['المقاومة','Strength'],'MPa',{min:0})],rows:10}],
 ex:{f:{thr:'0.5'},t:{sp:[{x:'1',f:'41.0'},{x:'2',f:'40.2'},{x:'3',f:'39.0'},{x:'4',f:'38.1'},{x:'5',f:'37.0'},{x:'6',f:'36.2'}]}},
 calc(d,R){
  const rows=rowsOK(d,'sp',['x','f']).filter(r=>ok(N(r.raw.x))&&ok(N(r.raw.f)));
  if(rows.length<3)return R.err('أدخل 3 نقاط على الأقل','Enter at least three points');
  const pts=rows.map(r=>[N(r.raw.x),N(r.raw.f)]);const lf=linfit(pts);
  if(pts.length<10)R.warn('نقاط قليلة (n = {n} أقل من 10): خط الاتجاه وR² حساسان جداً لكل نقطة وقد يضللان؛ اجمع بيانات أكثر قبل الحكم على سلوك العملية','Few points (n = {n}, below 10): the trend line and R² are highly sensitive to each point and can mislead; collect more data before judging process behavior',{n:pts.length});
  R.kpi('ميل الاتجاه','Trend slope',lf.b,'MPa/unit',3,1);
  R.kpi('المقطع عند الصفر','Intercept at zero',lf.a,'MPa',2);
  R.kpi('معامل التحديد R²','R²',lf.r2,'-',3);
  R.step('slope b = (n.Sxy - Sx.Sy)/(n.Sxx - Sx^2) = '+fmt(lf.b,4)+'; intercept a = '+fmt(lf.a,3)+'; R2 = '+fmt(lf.r2,3));
  const thr=N(d.f.thr)||0.5;
  if(ok(lf.r2)&&lf.r2>=thr){
   if(lf.b<0)R.warn('اتجاه هابط ذو دلالة (R²={r} ≥ {t}): المقاومة تتناقص بمعدل {b} MPa لكل وحدة زمن — حقق في العملية','Significant downward trend (R2={r} >= {t}): strength is decreasing by {b} MPa per time unit - investigate the process',{r:fmt(lf.r2,2),t:fmt(thr,2),b:fmt(Math.abs(lf.b),3)});
   else R.note('اتجاه صاعد ذو دلالة (R²={r} ≥ {t}) بمعدل {b} MPa لكل وحدة زمن','Significant upward trend (R2={r} >= {t}) at {b} MPa per time unit',{r:fmt(lf.r2,2),t:fmt(thr,2),b:fmt(lf.b,3)})}
  else R.note('لا اتجاه ذا دلالة عند العتبة R²={t} (R²={r})؛ التشتت عشوائي غالباً','No significant trend at the R2={t} threshold (R2={r}); the scatter is likely random',{t:fmt(thr,2),r:fmt(lf.r2,3)});
  R.assumeT('عتبة الدلالة R²={t} قابلة للتعديل وليست معياراً من مواصفة','The R2={t} significance threshold is adjustable and is not a specification criterion',{t:fmt(thr,2)});
  R.chartXY({xint:1,title:['النتائج (ذهبي) وخط الاتجاه (أخضر)','Results (gold) and trend line (green)'],xl:['الزمن / التسلسل','Time / sequence'],yl:['المقاومة (MPa)','Strength (MPa)'],
   series:[{pts:pts,color:'#C9A64B',dots:1},{pts:[[pts[0][0],lf.a+lf.b*pts[0][0]],[pts[pts.length-1][0],lf.a+lf.b*pts[pts.length-1][0]]],color:'#35d07f'}]});
  R.eq('b = (n.Sxy - Sx.Sy)/(n.Sxx - Sx^2)','a = (Sy - b.Sx)/n','R2 = r^2');R.src(SRC.stats,'stats');
 }});

/* ============ 24. smix: comparison between mix designs ============ */
MH.def({id:'smix',grp:'q_stat',std:'إحصاء وصفي مقارن / Comparative descriptive statistics',ed:'—',
 verify:['مقارنة وصفية (متوسط، انحراف، معامل تغير، فرق المتوسطات) بلا اختبار دلالة مفترض؛ للفصل الإحصائي الرسمي استخدم اختباراً مقبولاً خارجياً','Descriptive comparison (mean, SD, CV, difference of means) with no assumed significance test; use an accepted external test for formal statistical separation'],
 name:['مقارنة بين خلطتين','Comparison between two mix designs'],
 desc:['قارن إحصاءات مجموعتي نتائج (خلطة أ وخلطة ب): المتوسط والانحراف ومعامل التغير وفرق المتوسطات.','Compare the statistics of two result sets (mix A and mix B): mean, SD, CV and the difference of means.'],
 about:['أدخل نتائج كل خلطة. تُعرض إحصاءات كل مجموعة وفرق المتوسطات ونسبته. المقارنة وصفية: فرق المتوسطات وحده لا يثبت فروقاً معنوية؛ عند الحاجة لحكم رسمي استخدم اختبار دلالة مقبولاً (راجع ACI 214R أو مرجعاً إحصائياً).','Enter each mix\u2019s results. Each set\u2019s statistics, the difference of means and its ratio are shown. The comparison is descriptive: a difference of means alone does not prove significance; when a formal judgment is needed use an accepted significance test (see ACI 214R or a statistics reference).'],
 steps:[['أدخل نتائج الخلطة أ','Enter mix A results'],['أدخل نتائج الخلطة ب','Enter mix B results'],['قارن الإحصاءات وفرق المتوسطات','Compare the statistics and the difference of means']],
 fields:[txt('na',['اسم الخلطة أ','Mix A name']),txt('nb',['اسم الخلطة ب','Mix B name'])],
 tables:[{id:'a',title:['نتائج الخلطة أ','Mix A results'],add:true,cols:[ncol('f',['المقاومة','Strength'],'MPa',{min:0})],rows:6},
  {id:'b',title:['نتائج الخلطة ب','Mix B results'],add:true,cols:[ncol('f',['المقاومة','Strength'],'MPa',{min:0})],rows:6}],
 ex:{f:{na:'MX-40',nb:'MX-40P'},t:{a:[{f:'40.1'},{f:'39.5'},{f:'41.0'},{f:'40.4'}],b:[{f:'42.3'},{f:'43.0'},{f:'41.8'},{f:'42.6'}]}},
 calc(d,R){
  const A=valsOf(d,'a','f'),B=valsOf(d,'b','f');
  if(A.length<2||B.length<2)return R.err('أدخل نتيجتين على الأقل لكل خلطة','Enter at least two results per mix');
  const na=String(d.f.na||'A'),nb=String(d.f.nb||'B');
  const sA={n:A.length,m:mean(A),s:sd(A)},sB={n:B.length,m:mean(B),s:sd(B)};
  if(sA.n<15||sB.n<15)R.warn('تنبيه إحصائي احترازي: إحدى المجموعتين أو كلتاهما صغيرة (n أقل من 15): الانحرافات المعيارية والمقارنة المبنية عليها وصفية وغير ممثلة إحصائياً؛ تنصح ACI 214R-11 بما لا يقل عن 15 اختباراً لتقدير الانحراف المعياري في نتائج مقاومة الخرسانة. لا تُبنى أحكام معنوية على فرق المتوسطات وحده. هذا تنبيه احترازي وليس حد قبول أو رفض.','Precautionary statistical notice - one or both sets are small (n below 15): the standard deviations and any comparison built on them are descriptive and not statistically representative; ACI 214R-11 recommends at least 15 tests to estimate the standard deviation of concrete strength results. Do not base significance judgments on the difference of means alone. This is a precautionary notice, not an acceptance or rejection limit.');
  R.tab('الإحصاءات','Statistics',[['المجموعة','Set'],['n','n'],['المتوسط','Mean'],['الانحراف s','SD s'],['V %','CV %']],
   [[na+' / A',sA.n,sA.m,sA.s,sA.s/sA.m*100],[nb+' / B',sB.n,sB.m,sB.s,sB.s/sB.m*100]],[0,0,2,2,1]);
  const df=sB.m-sA.m;
  R.kpi('فرق المتوسطات (ب − أ)','Difference of means (B - A)',df,'MPa',2,1);
  R.kpi('نسبة الفرق','Difference ratio',df/sA.m*100,'%',1);
  R.step('B - A = '+fmt(sB.m,2)+' - '+fmt(sA.m,2)+' = '+fmt(df,2)+' MPa ('+fmt(df/sA.m*100,1)+'%)');
  R.note('مقارنة وصفية؛ فرق المتوسطات لا يثبت دلالة إحصائية وحده. عند الحاجة لحكم رسمي استخدم اختبار دلالة مقبولاً خارج المنصة','Descriptive comparison; a difference of means alone does not establish statistical significance. For a formal judgment use an accepted significance test outside the platform');
  R.eq('d = mean(B) - mean(A)');R.src(SRC.arith,'arith');
 }});

/* ============ 25. sout: abnormal result identification ============ */
MH.def({id:'sout',grp:'q_stat',std:'قاعدة فحص ±3s (ممارسة شائعة) + ASTM E178 (للفحص الرسمي) / ±3s screening (common practice) + ASTM E178 (formal)',ed:'راجع نسختك لـ E178 / check your copy for E178',
 verify:['قاعدة الفرز |z| > 3 ممارسة إحصائية شائعة مُسمّاة صراحة وليست معيار مواصفة؛ تُحال الفحوص الرسمية إلى ASTM E178 دون نسخ جداوله','The |z| > 3 screening rule is explicitly named common statistical practice, not a specification criterion; formal testing is referred to ASTM E178 without copying its tables'],
 name:['كشف النتائج الشاذة','Abnormal result identification'],
 desc:['فرز النتائج الشاذة إحصائياً بقاعدة |z| > 3 مع عرض درجة z لكل قيمة وإحالة الفحص الرسمي إلى ASTM E178.','Screen statistically abnormal results with the |z| > 3 rule, showing each value\u2019s z score and referring formal testing to ASTM E178.'],
 about:['تُحسب درجة z = (x − x̄)/s لكل نتيجة؛ ما تجاوز |z| = 3 يُعلَّم كقيمة شاذة تحتاج تحقيقاً (خطأ تسجيل؟ عينة تالفة؟ خلل خلطة؟). هذه قاعدة فرز شائعة وليست معيار قبول؛ للفصل الرسمي في استبعاد قيمة استخدم ASTM E178 على نسختك. لا تُحذف أي قيمة آلياً.','z = (x - x-bar)/s is computed for each result; any |z| beyond 3 is flagged as an abnormal value needing investigation (recording error? damaged specimen? batching fault?). This is a common screening rule, not an acceptance criterion; for a formal decision to discard a value use ASTM E178 on your copy. No value is removed automatically.'],
 steps:[['أدخل نتائج المجموعة','Enter the set results'],['راجع درجات z والقيم المعلَّمة','Review the z scores and flagged values'],['حقق في سبب كل قيمة معلَّمة قبل أي استبعاد','Investigate the cause of each flagged value before any discard']],
 fields:[],
 tables:[{id:'sp',title:['النتائج','Results'],add:true,cols:[tcol('lbl',['الاختبار','Test']),ncol('f',['المقاومة','Strength'],'MPa',{min:0})],rows:10}],
 ex:{t:{sp:[{lbl:'1',f:'38.5'},{lbl:'2',f:'41.2'},{lbl:'3',f:'39.8'},{lbl:'4',f:'40.5'},{lbl:'5',f:'28.0'},{lbl:'6',f:'42.1'},{lbl:'7',f:'40.0'},{lbl:'8',f:'39.1'}]}},
 calc(d,R){
  const rows=rowsOK(d,'sp',['f']).filter(r=>ok(N(r.raw.f)));
  if(rows.length<4)return R.err('أدخل 4 نتائج على الأقل','Enter at least four results');
  const vs=rows.map(r=>N(r.raw.f));const m=mean(vs),s=sd(vs);
  if(vs.length<15)R.warn('تنبيه إحصائي احترازي: عينة صغيرة (n = {n} أقل من 15): الانحراف المعياري s والمؤشرات المبنية عليه وصفية وغير ممثلة إحصائياً. تنصح ACI 214R-11 بما لا يقل عن 15 اختباراً (ويُفضَّل 30) لتقدير الانحراف المعياري في نتائج مقاومة الخرسانة. وفي سياق متطلبات سجلات اختبارات مقاومة الضغط تحديداً، تشترط ACI 301 (1.7.3.3) وACI 318 (26.12) سجلاً من 15 اختباراً على الأقل عند اعتماد s في حساب المقاومة المطلوبة وأحكام القبول. هذا تنبيه احترازي وليس حد قبول أو رفض للخرسانة.','Precautionary statistical notice - small sample (n = {n}, below 15): s and derived indicators are descriptive and not statistically representative. ACI 214R-11 recommends at least 15 tests (preferably 30) to estimate the standard deviation of concrete strength results. In the specific context of compressive-strength test record requirements, ACI 301 (1.7.3.3) and ACI 318 (26.12) call for a record of at least 15 tests when s is used for required-strength and acceptance decisions. This is a precautionary notice, not an acceptance or rejection limit for concrete.',{n:vs.length});
  let nflag=0;
  const body=rows.map((r,i)=>{const z=(vs[i]-m)/s;const fl=Math.abs(z)>3;if(fl)nflag++;
   return [r.raw.lbl||String(i+1),vs[i],z,fl?'⚠ شاذة':'']});
  R.tab('درجات z','Z scores',[['الاختبار','Test'],['القيمة','Value'],['z','z'],['الحالة','Flag']],body,[0,2,2,0]);
  R.kpi('المتوسط x̄','Mean x-bar',m,'MPa',2);
  R.kpi('الانحراف s','SD s',s,'MPa',2);
  R.kpi('قيم معلَّمة (|z|>3)','Flagged values (|z|>3)',nflag,'-',0,nflag>0?1:0);
  if(nflag)R.warn('{n} قيمة تجاوزت قاعدة الفرز |z|>3؛ حقق في سببها قبل أي استبعاد، وللفصل الرسمي استخدم ASTM E178','{n} values beyond the |z|>3 screening rule; investigate their cause before any discard, and use ASTM E178 for a formal decision',{n:nflag});
  else R.note('لا قيم خارج قاعدة الفرز |z|>3 في هذه المجموعة','No values beyond the |z|>3 screening rule in this set');
  R.assumeT('قاعدة |z|>3 فرز شائع وليست معيار مواصفة؛ القيم الصغيرة المجموعات (n<10) تقل فيها حساسية القاعدة','The |z|>3 rule is common screening, not a specification criterion; small sets (n<10) reduce its sensitivity');
  R.eq('z = (x - x-bar)/s');R.src(SRC.outl,'outl');
 }});
})(typeof window!=='undefined'?window:globalThis);
