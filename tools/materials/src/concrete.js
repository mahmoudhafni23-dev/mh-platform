/* MODULE 1 - Concrete testing (fresh + hardened). Each tool: inputs -> steps -> results -> separate acceptance check vs limits typed by the user. */
(function(root){
const MH=root.MH||require('./eng.js');
const {f,sel,txt,tcol,ncol,scol,N,ok,blank,mean,sd,rowsOf,dtime,fmin,pdate,fdate,DAY}=MH;
MH.group('c_fresh',['اختبارات الخرسانة الطازجة','Fresh concrete tests'],1);
MH.group('c_hard',['اختبارات الخرسانة المتصلدة','Hardened concrete tests'],1);
const limF=(unit,ar,en)=>[f('lmin',[ar?'الحد الأدنى للمشروع (اختياري)':'Project minimum (optional)',en||'Project minimum (optional)'],unit),f('lmax',['الحد الأقصى للمشروع (اختياري)','Project maximum (optional)'],unit)];
const LIM='لا توجد حدود مشروع مُدخلة، لذلك لا يُصدر الجدول حكماً بالقبول. أدخل الحدود من مواصفة المشروع.';
const LIMe='No project limits entered, so no acceptance statement is made. Enter the limits from the project specification.';
const noLim=(R,d)=>{if(blank(d.f.lmin)&&blank(d.f.lmax))R.note(LIM,LIMe)};
const spread=a=>a.length>1?(Math.max(...a)-Math.min(...a)):NaN;
const rowsOK=(d,id,cols)=>rowsOf(d,id,cols).filter(r=>!r.empty);
const bad=(R,r)=>R.err('الصف {row}: بيانات ناقصة أو غير صالحة','Row {row}: incomplete or invalid data',{row:r.i+1});
const PASSX=s=>s;

/* ---------- 1. Slump C143 ---------- */
MH.def({id:'slump',grp:'c_fresh',std:'ASTM C143/C143M',ed:'C143/C143M-20 (verify against your copy)',
 name:['اختبار الهبوط','Slump test'],desc:['قياس هبوط الخرسانة الطازجة ونوع الهبوط ومقارنته بحدود المشروع.','Slump of fresh concrete, slump type, comparison with project limits.'],
 about:['الهبوط = ارتفاع القالب (300 مم) - ارتفاع العينة بعد رفع القالب عند المركز. يمكن إدخال الارتفاع أو الهبوط مباشرة. تُقارن النتيجة بحدود المشروع التي تدخلها أنت فقط.','Slump = mould height (300 mm) minus the height of the specimen after lifting the cone, measured at the original centre. Enter either the height or the slump directly. Results are compared only with limits you enter.'],
 steps:[['خذ العينة حسب C172 وابدأ الاختبار فوراً','Sample per C172 and start the test without delay'],['املأ القالب على 3 طبقات متساوية الحجم، 25 دكة لكل طبقة','Fill the cone in 3 layers of equal volume, 25 strokes per layer'],['ارفع القالب رأسياً دون التواء','Lift the cone vertically without twisting'],['قِس المسافة من أعلى القالب إلى المركز الأصلي للعينة','Measure from the top of the cone to the displaced original centre'],['سجل نوع الهبوط: حقيقي / قص / انهيار / صفر','Record type: true / shear / collapse / zero']],
 fields:[f('H0',['ارتفاع القالب','Cone height'],'mm',{def:'300',min:100,max:400}),sel('rnd',['تقريب الهبوط المُبلَّغ','Reporting resolution'],[['5','أقرب 5 مم','Nearest 5 mm'],['0','بدون تقريب','No rounding']]),txt('mix',['رمز الخلطة','Mix ID'])].concat(limF('mm')),
 tables:[{id:'r',title:['قراءات الهبوط','Slump readings'],cols:[tcol('id',['رقم الاختبار / الشاحنة','Test / truck no.']),{id:'time',type:'time',label:MH.L('الوقت','Time')},ncol('h',['ارتفاع العينة بعد الرفع','Specimen height after lift'],'mm',{min:0}),ncol('sd',['أو الهبوط مباشرة','or slump directly'],'mm',{min:0}),scol('ty',['نوع الهبوط','Slump type'],[['true','حقيقي','True'],['shear','قص','Shear'],['collapse','انهيار','Collapse'],['zero','صفر','Zero']]),ncol('dur',['زمن العملية من الملء للرفع','Elapsed time fill-to-lift'],'s',{min:0})],rows:3}],
 calc(d,R){
  const H0=N(d.f.H0),rows=rowsOK(d,'r',['id','h','sd']),tab=[],vals=[];
  if(!rows.length)return R.err('أدخل قراءة واحدة على الأقل','Enter at least one reading');
  rows.forEach(r=>{const h=N(r.raw.h),sd0=N(r.raw.sd);let s;
   if(ok(h)){if(h>H0){R.err('الصف {row}: الارتفاع أكبر من ارتفاع القالب','Row {row}: height exceeds cone height',{row:r.i+1});return}s=H0-h}else if(ok(sd0))s=sd0;else{bad(R,r);return}
   const rep=d.f.rnd==='5'?MH.roundTo(s,5):s,ty=r.raw.ty||'true',dur=N(r.raw.dur);
   if(ty==='shear'||ty==='collapse')R.warn('الصف {row}: هبوط {t}. أعد الاختبار بعينة جديدة، وإن تكرر فالخرسانة تفتقر للتماسك واللدونة.','Row {row}: {t} slump. Repeat with a fresh sample; if it recurs the concrete lacks plasticity and cohesion.',{row:r.i+1,t:ty});
   if(ok(dur)&&dur>150)R.warn('الصف {row}: زمن العملية أكبر من 2.5 دقيقة','Row {row}: operation time exceeds 2.5 min',{row:r.i+1});
   vals.push(rep);const st=R.check('هبوط '+(r.raw.id||(r.i+1)),'Slump '+(r.raw.id||(r.i+1)),rep,d.f.lmin,d.f.lmax,'mm',0);
   tab.push([r.raw.id||r.i+1,r.raw.time||'',s,rep,ty,st])});
  if(R.errors.length)return;
  R.tab('نتائج الهبوط','Slump results',['#',['الوقت','Time'],['الهبوط الخام','Raw slump','mm'],['الهبوط المُبلَّغ','Reported','mm'],['النوع','Type'],['الحالة','Status']],tab,[0,0,0,1,0,0,0].slice(0,6));
  R.eq('Slump = H0 − h (mm)','Reported slump rounded to the selected resolution');
  R.step('H0 = '+H0+' mm');
  vals.forEach((v,i)=>R.step('#'+(i+1)+': '+v+' mm'));
  R.kpi('عدد الاختبارات','Tests',vals.length,'',0).kpi('متوسط الهبوط','Mean slump',mean(vals),'mm',0,1).kpi('أدنى هبوط','Minimum',Math.min(...vals),'mm',0).kpi('أعلى هبوط','Maximum',Math.max(...vals),'mm',0);
  noLim(R,d);R.sum={mean:mean(vals),n:vals.length};
  const lim=[];if(!blank(d.f.lmin))lim.push({y:N(d.f.lmin),color:'#ff5d5d',dash:'6 4'});if(!blank(d.f.lmax))lim.push({y:N(d.f.lmax),color:'#ff5d5d',dash:'6 4'});
  R.chartXY({title:MH.L('الهبوط لكل اختبار','Slump per test'),xl:MH.L('رقم الاختبار','Test no.'),yl:MH.L('الهبوط (مم)','Slump (mm)'),series:[{pts:vals.map((v,i)=>[i+1,v]),color:'#C9A64B',dots:1}],hlines:lim,xint:1})},
 ex:{f:{H0:'300',rnd:'5',mix:'C30-S100',lmin:'75',lmax:'125'},t:{r:[{id:'T-101',time:'08:15',h:'190',ty:'true',dur:'120'},{id:'T-102',time:'09:40',h:'178',ty:'true'},{id:'T-103',time:'10:55',h:'212',ty:'shear'}]}}});

/* ---------- 2. Temperature C1064 ---------- */
MH.def({id:'ctemp',grp:'c_fresh',std:'ASTM C1064/C1064M',ed:'C1064/C1064M-23 (verify against your copy)',
 name:['درجة حرارة الخرسانة الطازجة','Fresh concrete temperature'],desc:['تسجيل درجات الحرارة ووقت أخذ العينة والقياس والمقارنة بمتطلبات المشروع.','Record temperatures, sampling and measuring times, compare with project requirements.'],
 about:['يُسجل الوقت من أخذ العينة حتى القياس، وتُقرَّب الحرارة لأقرب 0.5 °C (يمكن تغييره). الحدود تدخلها من مواصفة المشروع.','Time from sampling to measurement is recorded; temperature is rounded to the nearest 0.5 °C (changeable). Limits are the ones you type from the project specification.'],
 steps:[['ضع المقياس في العينة بحيث يغمر المجس بالكامل ويحيط به 75 مم من الخرسانة على الأقل','Immerse the sensor in the sample with at least 75 mm of concrete around it'],['اتركه لا يقل عن دقيقتين أو حتى ثبات القراءة','Leave at least 2 minutes or until the reading stabilises'],['سجل الحرارة والوقت','Record temperature and time']],
 fields:[sel('res',['دقة التقرير','Reporting resolution'],[['0.5','0.5 °C','0.5 °C'],['0.1','0.1 °C','0.1 °C'],['0','بدون تقريب','None']]),f('maxel',['أقصى زمن بين العينة والقياس (اختياري)','Max time sample-to-measurement (optional)'],'min',{min:0})].concat(limF('°C')),
 tables:[{id:'r',title:['قراءات الحرارة','Temperature readings'],cols:[tcol('id',['رقم الاختبار / الشاحنة','Test / truck no.']),{id:'ts',type:'time',label:MH.L('وقت أخذ العينة','Sampling time')},{id:'tm',type:'time',label:MH.L('وقت القياس','Measuring time')},ncol('T',['درجة حرارة الخرسانة','Concrete temp'],'°C',{min:-10,max:80}),ncol('A',['حرارة الجو (اختياري)','Ambient (optional)'],'°C',{min:-30,max:70})],rows:3}],
 calc(d,R){
  const rows=rowsOK(d,'r',['id','T']),tab=[],vals=[];const res=N(d.f.res);
  if(!rows.length)return R.err('أدخل قراءة واحدة على الأقل','Enter at least one reading');
  rows.forEach(r=>{const T=N(r.raw.T);if(!ok(T)){bad(R,r);return}
   const rep=res>0?MH.roundTo(T,res):T,el=dtime(r.raw.ts,r.raw.tm);vals.push(rep);
   if(!blank(d.f.maxel)&&ok(el)&&el>N(d.f.maxel))R.warn('الصف {row}: مرّ {m} دقيقة من أخذ العينة','Row {row}: {m} min elapsed since sampling',{row:r.i+1,m:Math.round(el)});
   const st=R.check('حرارة '+(r.raw.id||r.i+1),'Temp '+(r.raw.id||r.i+1),rep,d.f.lmin,d.f.lmax,'°C',1);
   tab.push([r.raw.id||r.i+1,r.raw.ts||'',r.raw.tm||'',ok(el)?el:'—',T,rep,ok(N(r.raw.A))?N(r.raw.A):'—',st])});
  if(R.errors.length)return;
  R.tab('نتائج الحرارة','Temperature results',['#',['وقت العينة','Sampled'],['وقت القياس','Measured'],['الزمن','Elapsed','min'],['القراءة','Reading','°C'],['المُبلَّغ','Reported','°C'],['الجو','Ambient','°C'],['الحالة','Status']],tab,[0,0,0,0,1,1,1,0]);
  R.eq('Elapsed = t_measure − t_sample (min, midnight handled)','Reported T = reading rounded to selected resolution');
  R.kpi('عدد القراءات','Readings',vals.length,'',0).kpi('المتوسط','Mean',mean(vals),'°C',1,1).kpi('الأدنى','Min',Math.min(...vals),'°C',1).kpi('الأعلى','Max',Math.max(...vals),'°C',1);
  noLim(R,d);R.sum={mean:mean(vals)};
  const lim=[];if(!blank(d.f.lmin))lim.push({y:N(d.f.lmin),color:'#ff5d5d',dash:'6 4'});if(!blank(d.f.lmax))lim.push({y:N(d.f.lmax),color:'#ff5d5d',dash:'6 4'});
  R.chartXY({title:MH.L('درجة الحرارة لكل اختبار','Temperature per test'),xl:MH.L('رقم الاختبار','Test no.'),yl:MH.L('°C','°C'),series:[{pts:vals.map((v,i)=>[i+1,v]),color:'#C9A64B',dots:1}],hlines:lim,xint:1})},
 ex:{f:{res:'0.5',maxel:'5',lmin:'10',lmax:'32'},t:{r:[{id:'T-101',ts:'08:10',tm:'08:14',T:'27.3',A:'31'},{id:'T-102',ts:'09:35',tm:'09:41',T:'29.8',A:'33'},{id:'T-103',ts:'10:50',tm:'10:53',T:'33.1',A:'36'}]}}});

/* ---------- 3. Unit weight, yield, gravimetric air C138 ---------- */
const MATK=[['cement','أسمنت','Cement'],['scm','مضافات أسمنتية (SCM)','SCM'],['agg','ركام','Aggregate'],['water','ماء','Water'],['adm','إضافة كيميائية','Admixture']];
MH.def({id:'unitwt',grp:'c_fresh',std:'ASTM C138/C138M',ed:'C138/C138M-24a (verify against your copy)',
 name:['الوزن الحجمي والمحصول وهواء الخرسانة (وزني)','Unit weight, yield and gravimetric air'],desc:['الكثافة D والمحصول Y والمحصول النسبي ومحتوى الأسمنت الفعلي ومحتوى الهواء الوزني.','Density D, yield Y, relative yield, actual cement content and gravimetric air content.'],
 about:['D = (كتلة الوعاء مع الخرسانة - كتلة الوعاء) / حجم الوعاء. المحصول Y = كتلة كل مواد الخلطة / D. الهواء الوزني = 100 (T - D) / T حيث T الكثافة النظرية بدون هواء من الحجوم المطلقة. إدخال المواد اختياري.','D = (mass of measure with concrete - mass of empty measure) / measure volume. Yield Y = total batch mass / D. Gravimetric air = 100 (T - D) / T where T is the air-free theoretical density from absolute volumes. The batch materials table is optional.'],
 steps:[['عاير الوعاء بالماء لتحديد حجمه (أو أدخل الحجم المعاير)','Calibrate the measure with water, or enter its calibrated volume'],['املأ الوعاء وكثّف واسوِّ السطح ونظف الخارج','Fill, consolidate, strike off and clean the measure'],['زن الوعاء مع الخرسانة','Weigh the measure with concrete'],['أدخل كتل مواد الخلطة من تذكرة الدفعة لحساب Y وT','Enter batch masses from the ticket to get Y and T']],
 fields:[f('Mm',['كتلة الوعاء فارغاً','Mass of empty measure'],'kg',{min:0}),f('Vm',['حجم الوعاء المعاير','Calibrated measure volume'],'L',{min:0}),f('Mw',['أو: كتلة الماء الذي يملأ الوعاء','or: mass of water filling measure'],'kg',{min:0}),f('Tw',['حرارة ماء المعايرة','Calibration water temp'],'°C',{min:10,max:35}),f('Yd',['الحجم المصمم للدفعة (للمحصول النسبي)','Design batch volume (relative yield)'],'m³',{min:0}),f('rw',['كثافة الماء للحجوم المطلقة','Water density for absolute volumes'],'kg/m³',{def:'997.5',min:900,max:1100})],
 tables:[{id:'m',title:['قراءات الكتلة','Mass readings'],cols:[tcol('id',['رقم','No.']),ncol('Mc',['كتلة الوعاء + الخرسانة','Measure + concrete'],'kg',{min:0})],rows:2},{id:'b',title:['مواد الدفعة (اختياري)','Batch materials (optional)'],cols:[tcol('n',['المادة','Material']),scol('k',['النوع','Kind'],MATK),ncol('m',['الكتلة كما خُلطت','Mass as batched'],'kg',{min:0}),ncol('sg',['الوزن النوعي (SSD للركام)','Specific gravity (SSD for aggregates)'],'-',{min:0.5,max:8}),ncol('w',['الرطوبة الكلية للركام (على الجاف)','Aggregate total moisture (dry basis)'],'%',{min:0,max:60}),ncol('a',['امتصاص الركام','Aggregate absorption'],'%',{min:0,max:60})],rows:0}],
 calc(d,R){
  let Vm=N(d.f.Vm);const Mm=N(d.f.Mm);
  if(!ok(Mm)){return R.err('أدخل كتلة الوعاء الفارغ','Enter the empty measure mass')}
  if(!(Vm>0)){const Mw=N(d.f.Mw),Tw=N(d.f.Tw);if(Mw>0&&ok(Tw)){Vm=Mw/MH.rhoW(Tw);R.step('Vm = Mw / ρw(T) = '+Mw+' / '+MH.rhoW(Tw).toFixed(5)+' = '+Vm.toFixed(3)+' L');R.assumeT('حجم الوعاء محسوب من كتلة الماء وكثافته عند الحرارة المُدخلة (جدول كثافة الماء).','Measure volume computed from water mass and water density at the entered temperature.')}else return R.err('أدخل حجم الوعاء أو كتلة ماء المعايرة مع حرارته','Enter the measure volume, or the calibration water mass with its temperature')}
  const rows=rowsOK(d,'m',['id','Mc']),Ds=[];
  if(!rows.length)return R.err('أدخل كتلة الوعاء مع الخرسانة','Enter the mass of the measure with concrete');
  const tab=[];
  rows.forEach(r=>{const Mc=N(r.raw.Mc);if(!ok(Mc)||Mc<=Mm){R.err('الصف {row}: كتلة الوعاء مع الخرسانة يجب أن تتجاوز الفارغ','Row {row}: loaded mass must exceed empty mass',{row:r.i+1});return}
   const D=(Mc-Mm)/Vm*1000;Ds.push(D);tab.push([r.raw.id||r.i+1,Mc,Mc-Mm,D]);R.step('D'+(r.i+1)+' = ('+Mc+' − '+Mm+') / '+Vm.toFixed(3)+' × 1000 = '+D.toFixed(1)+' kg/m³')});
  if(R.errors.length)return;
  const D=mean(Ds);
  R.tab('الكثافة','Density',['#',['الكتلة الكلية','Gross','kg'],['كتلة الخرسانة','Concrete','kg'],['الكثافة D','Density D','kg/m³']],tab,[0,3,3,1]);
  R.eq('D = (Mc − Mm) / Vm','Y = W / D','Ry = Y / Yd','N = Cb / Y','T = W / ΣVabs ,  Vabs = mass / (SG × ρw)','A = 100 (T − D) / T');
  R.kpi('الكثافة (الوزن الحجمي)','Density (unit weight)',D,'kg/m³',0,1);
  R.sum={D};
  const bt=rowsOK(d,'b',['n','m']);
  if(bt.length){
   let W=0,Cb=0,Vabs=0,sgOK=true,water=0,wsum=0;const mt=[];
   bt.forEach(r=>{const m=N(r.raw.m),k=r.raw.k||'agg';if(!ok(m)||m<0){bad(R,r);return}
     W+=m;if(k==='cement'||k==='scm')Cb+=m;
     const sg=N(r.raw.sg);let vol=NaN,carried=0;
     if(k==='agg'){const mo=N(r.raw.w),ab=N(r.raw.a);if(ok(mo)&&ok(ab)){const dry=m/(1+mo/100),ssd=dry*(1+ab/100);carried=m-ssd;if(sg>0)vol=ssd/(sg*N(d.f.rw))}else{sgOK=false}}
     else if(k==='water'){water+=m;wsum+=m}
     else if(sg>0)vol=m/(sg*N(d.f.rw));
     if(k!=='water'&&!ok(vol))sgOK=false;
     if(ok(vol))Vabs+=vol;if(k==='agg')water+=carried;
     mt.push({n:r.raw.n||'',k,m})});
   if(R.errors.length)return;
   const Y=W/D;R.step('W = '+W.toFixed(2)+' kg ; Y = W / D = '+W.toFixed(2)+' / '+D.toFixed(1)+' = '+Y.toFixed(4)+' m³');
   R.kpi('كتلة الدفعة W','Batch mass W',W,'kg',1).kpi('المحصول Y','Yield Y',Y,'m³',3,1);
   if(N(d.f.Yd)>0){const Ry=Y/N(d.f.Yd);R.kpi('المحصول النسبي Ry','Relative yield Ry',Ry,'',3,1);R.step('Ry = '+Y.toFixed(4)+' / '+N(d.f.Yd)+' = '+Ry.toFixed(4));R.sum.Ry=Ry}
   if(Cb>0){R.kpi('محتوى الأسمنت الفعلي','Actual cementitious content',Cb/Y,'kg/m³',0,1);R.sum.N=Cb/Y;R.step('N = '+Cb+' / '+Y.toFixed(4)+' = '+(Cb/Y).toFixed(1)+' kg/m³')}
   R.tab('تركيب الخلطة الفعلي لكل م³','Actual composition per m³',[['المادة','Material'],['النوع','Kind'],['كجم/الدفعة','kg/batch'],['كجم/م³','kg/m³']],mt.map(x=>[x.n,x.k,x.m,x.m/Y]),[0,0,2,1]);
   if(sgOK&&Vabs>0){const rw=N(d.f.rw),water2=water;
     // free water (water batched + moisture carried by aggregates beyond SSD) already summed in 'water'
     Vabs+=water2/rw;const T=W/Vabs,A=100*(T-D)/T;
     R.kpi('الكثافة النظرية T','Theoretical density T',T,'kg/m³',0).kpi('هواء وزني A','Gravimetric air A',A,'%',1,1);R.sum.T=T;R.sum.A=A;
     R.step('ΣVabs = '+Vabs.toFixed(5)+' m³ (ρw = '+rw+') ; T = '+W.toFixed(2)+' / '+Vabs.toFixed(5)+' = '+T.toFixed(1)+' ; A = 100 (T − D)/T = '+A.toFixed(2)+' %');
     R.assumeT('الركام: كتلة SSD = الكتلة الجافة × (1 + الامتصاص). ماء الخلط الفعلي = الماء المضاف + الرطوبة الزائدة عن SSD في الركام. الوزن النوعي للركام على أساس SSD.','Aggregates: SSD mass = dry mass x (1 + absorption). Effective water = batched water + moisture above SSD carried by aggregates. Aggregate SG on SSD basis.');
     if(A<-1||A>15)R.warn('الهواء الوزني خارج المعقول. راجع الأوزان النوعية وكتل الدفعة والرطوبة.','Gravimetric air is implausible. Check specific gravities, batch masses and moisture.')}
   else R.warn('لم يُحسب الهواء الوزني: ينقص الوزن النوعي أو الرطوبة/الامتصاص لبعض المواد.','Gravimetric air not computed: some materials lack specific gravity or aggregate moisture/absorption.');
  }else R.note('أضف مواد الدفعة لحساب المحصول والهواء الوزني.','Add the batch materials to compute yield and gravimetric air.');
 },
 ex:{f:{Mm:'2.84',Vm:'7.08',Yd:'3.00',rw:'997.5'},t:{m:[{id:'1',Mc:'19.95'},{id:'2',Mc:'19.99'}],b:[{n:'Cement',k:'cement',m:'900',sg:'3.15'},{n:'Fly ash',k:'scm',m:'150',sg:'2.30'},{n:'Sand',k:'agg',m:'2430',sg:'2.63',w:'6.5',a:'1.2'},{n:'20 mm',k:'agg',m:'3170',sg:'2.68',w:'1.4',a:'0.9'},{n:'Water',k:'water',m:'490'}]}}});

/* ---------- 4. Air pressure C231 ---------- */
MH.def({id:'airp',grp:'c_fresh',std:'ASTM C231/C231M',ed:'C231/C231M-22 (verify against your copy)',
 name:['الهواء المحبوس بطريقة الضغط','Air content, pressure method'],desc:['محتوى الهواء A = A1 - G مع معامل تصحيح الركام.','Air content A = A1 - G with the aggregate correction factor.'],
 about:['A = A1 - G. A1 القراءة الظاهرية للهواء من المقياس، و G معامل تصحيح الركام الذي يُحدَّد باختبار منفصل على الركام نفسه. لا يصلح للركام المسامي أو الخفيف.','A = A1 - G. A1 is the apparent air reading from the meter and G is the aggregate correction factor determined by a separate test on the same aggregates. Not for porous or lightweight aggregates.'],
 steps:[['حدد معامل تصحيح الركام G للركام المستخدم','Determine G for the aggregate used'],['املأ الوعاء وكثّف واسوِّ السطح','Fill, consolidate and strike off the bowl'],['اضغط للخط المعاير ثم افتح الصمام واقرأ A1 بعد الثبات','Pressurise to the initial line, release, read A1 when stable'],['A = A1 - G','A = A1 - G']],
 fields:[f('G',['معامل تصحيح الركام G (مباشر)','Aggregate correction factor G (direct)'],'%'),f('G1',['أو: تحديد G رقم 1','or: G determination 1'],'%'),f('G2',['تحديد G رقم 2','G determination 2'],'%')].concat(limF('%')),
 tables:[{id:'r',title:['قراءات المقياس','Meter readings'],cols:[tcol('id',['رقم الاختبار / الشاحنة','Test / truck no.']),ncol('A1',['القراءة الظاهرية A1','Apparent air A1'],'%',{min:0,max:50})],rows:3}],
 calc(d,R){
  let G=N(d.f.G);
  if(!ok(G)){const a=N(d.f.G1),b=N(d.f.G2);if(ok(a)&&ok(b)){G=(a+b)/2;R.step('G = ('+a+' + '+b+') / 2 = '+G.toFixed(2)+' %');R.note('فرق تحديدي G: {x}%. تحقق من متطلب التكرار في المواصفة.','Difference between the two G determinations: {x}%. Check the repeat requirement in the standard.',{x:Math.abs(a-b).toFixed(2)})}else if(ok(a))G=a;else return R.err('أدخل معامل تصحيح الركام G','Enter the aggregate correction factor G')}
  const rows=rowsOK(d,'r',['id','A1']),tab=[],vals=[];
  if(!rows.length)return R.err('أدخل قراءة واحدة على الأقل','Enter at least one reading');
  rows.forEach(r=>{const A1=N(r.raw.A1);if(!ok(A1)){bad(R,r);return}const A=A1-G;if(A<0)R.warn('الصف {row}: الهواء سالب بعد التصحيح. راجع G.','Row {row}: air is negative after correction. Check G.',{row:r.i+1});
   vals.push(A);R.step('A = '+A1+' − '+G.toFixed(2)+' = '+A.toFixed(2)+' %');const st=R.check('هواء '+(r.raw.id||r.i+1),'Air '+(r.raw.id||r.i+1),MH.roundTo(A,0.1),d.f.lmin,d.f.lmax,'%',1);tab.push([r.raw.id||r.i+1,A1,G,A,MH.roundTo(A,0.1),st])});
  if(R.errors.length)return;
  R.tab('نتائج الهواء','Air results',['#',['A1','A1','%'],['G','G','%'],['A','A','%'],['المُبلَّغ (0.1)','Reported (0.1)','%'],['الحالة','Status']],tab,[0,2,2,2,1,0]);
  R.eq('A = A1 − G');R.kpi('متوسط الهواء','Mean air content',mean(vals),'%',1,1).kpi('عدد القراءات','Readings',vals.length,'',0);
  R.assumeT('G مُدخل من اختبار الركام. لا تُطبق المواصفة على الركام الخفيف أو المسامي.','G entered from the aggregate test. The method is not applicable to lightweight or porous aggregates.');
  noLim(R,d);R.sum={mean:mean(vals)}},
 ex:{f:{G:'0.4',lmin:'4.0',lmax:'7.0'},t:{r:[{id:'T-101',A1:'5.6'},{id:'T-102',A1:'6.2'}]}}});

/* ---------- 5. Air volumetric C173 ---------- */
MH.def({id:'airv',grp:'c_fresh',std:'ASTM C173/C173M',ed:'C173/C173M-16 (verify against your copy)',
 name:['الهواء المحبوس بالطريقة الحجمية','Air content, volumetric method'],desc:['الهواء = قراءة المقياس + إضافات الماء - تصحيح الكحول.','Air = meter reading + water additions - alcohol correction.'],
 about:['A = قراءة المقياس المستقرة + نسبة الماء المُعاد إضافته عند خروج المستوى عن المقياس - تصحيح الكحول عند استخدام كمية كبيرة منه. لا يوجد معامل تصحيح ركام في هذه الطريقة. قيمة تصحيح الكحول تؤخذ من جدول المواصفة وتُدخل يدوياً.','A = stable meter reading + water additions (if the level went off scale) - alcohol correction when a large amount was used. There is no aggregate correction factor in this method. The alcohol correction comes from the standard table and is entered by hand.'],
 steps:[['املأ الوعاء على طبقتين وكثّف','Fill the bowl in 2 layers and consolidate'],['أضف الماء والكحول واملأ حتى الرقبة','Add water and alcohol and fill to the neck'],['لف الجهاز ثم اقرأ المستوى المستقر','Roll the meter then read the stable level'],['احسب A وقرّب لأقرب 0.25%','Compute A and report to the nearest 0.25 %']],
 fields:limF('%'),
 tables:[{id:'r',title:['قراءات المقياس','Meter readings'],cols:[tcol('id',['رقم الاختبار / الشاحنة','Test / truck no.']),ncol('R',['قراءة المقياس','Meter reading'],'%',{min:0,max:50}),ncol('W',['إضافة الماء','Water addition'],'%',{min:0,max:50}),ncol('C',['تصحيح الكحول (من جدول المواصفة)','Alcohol correction (from standard table)'],'%',{min:0,max:20})],rows:3}],
 calc(d,R){
  const rows=rowsOK(d,'r',['id','R']),tab=[],vals=[];
  if(!rows.length)return R.err('أدخل قراءة واحدة على الأقل','Enter at least one reading');
  rows.forEach(r=>{const Rd=N(r.raw.R);if(!ok(Rd)){bad(R,r);return}const W=ok(N(r.raw.W))?N(r.raw.W):0,C=ok(N(r.raw.C))?N(r.raw.C):0,A=Rd+W-C,rep=MH.roundTo(A,0.25);
   vals.push(A);R.step('A = '+Rd+' + '+W+' − '+C+' = '+A.toFixed(2)+' % → '+rep.toFixed(2));const st=R.check('هواء '+(r.raw.id||r.i+1),'Air '+(r.raw.id||r.i+1),rep,d.f.lmin,d.f.lmax,'%',2);tab.push([r.raw.id||r.i+1,Rd,W,C,A,rep,st])});
  if(R.errors.length)return;
  R.tab('نتائج الهواء','Air results',['#',['القراءة','Reading','%'],['الماء','Water','%'],['الكحول','Alcohol','%'],['A','A','%'],['المُبلَّغ (0.25)','Reported (0.25)','%'],['الحالة','Status']],tab,[0,2,2,2,2,2,0]);
  R.eq('A = R + W − C  (no aggregate correction factor)');R.kpi('متوسط الهواء','Mean air content',mean(vals),'%',2,1).kpi('عدد القراءات','Readings',vals.length,'',0);
  noLim(R,d);R.sum={mean:mean(vals)}},
 ex:{f:{lmin:'4.0',lmax:'7.0'},t:{r:[{id:'T-201',R:'5.5',W:'0',C:'0'},{id:'T-202',R:'6.1',W:'0.5',C:'0.25'}]}}});

/* ---------- 6. Sampling C172 ---------- */
MH.def({id:'sampl',grp:'c_fresh',std:'ASTM C172/C172M',ed:'C172/C172M-17 (verify against your copy)',
 name:['أخذ عينات الخرسانة الطازجة','Sampling fresh concrete'],desc:['بيانات العينة وتوقيتاتها وربطها بباقي اختبارات نفس العينة.','Sample data, timeline, and links to the other tests of the same sample.'],
 about:['يسجل الاختبار مصدر العينة وأوقات الدفعة والعينات الجزئية والتجميع وبدء الاختبارات والصب. حدود الأزمنة معبأة من المواصفة ويمكن تعديلها. تظهر الاختبارات الأخرى المحفوظة لنفس رقم العينة والمشروع.','Records the source, batch time, portion times, composite time, test start and molding. The time limits are pre-filled from the standard and can be edited. Other saved tests with the same sample number and project are listed.'],
 steps:[['خذ جزأين أو أكثر على فترات منتظمة من الثلث الأوسط للحمولة (بعد 10% وقبل 90%)','Take two or more portions at regular intervals from the middle of the load (after 10 % and before 90 %)'],['جمّعها وأعد الخلط (حجم لا يقل عن 28 لتر لعينات المقاومة)','Combine and remix (at least 28 L for strength specimens)'],['ابدأ اختبارات الهبوط والحرارة والهواء خلال الحد المسموح بعد آخر جزء','Start slump, temperature and air within the limit after the final portion'],['ابدأ صب العينات خلال الحد المسموح بعد التجميع','Start molding within the limit after compositing']],
 fields:[txt('tk',['رقم التذكرة / الشاحنة','Ticket / truck no.']),txt('mix',['رمز الخلطة','Mix ID']),txt('sup',['المورد / المحطة','Supplier / plant']),txt('loc',['موضع الصب','Placement location']),sel('src',['مصدر العينة','Sampling source'],[['truck','خلاطة شاحنة','Truck mixer'],['stat','خلاط ثابت','Stationary mixer'],['pump','مضخة','Pump'],['other','أخرى','Other']]),
  {id:'tb',type:'time',unit:'-',label:MH.L('وقت إضافة الماء / الخلط','Time water added / batched')},{id:'t1',type:'time',unit:'-',label:MH.L('وقت أول جزء','First portion time')},{id:'t2',type:'time',unit:'-',label:MH.L('وقت آخر جزء','Final portion time')},{id:'tc',type:'time',unit:'-',label:MH.L('وقت اكتمال التجميع وإعادة الخلط','Composite completed time')},{id:'tt',type:'time',unit:'-',label:MH.L('وقت بدء اختبارات الهبوط/الحرارة/الهواء','Start of slump/temp/air tests')},{id:'tm',type:'time',unit:'-',label:MH.L('وقت بدء الصب في القوالب','Start of molding')},
  f('p1',['نسبة التفريغ عند أول جزء','Discharge at first portion'],'%',{min:0,max:100}),f('p2',['نسبة التفريغ عند آخر جزء','Discharge at final portion'],'%',{min:0,max:100}),f('vol',['حجم العينة المركبة','Composite sample volume'],'L',{min:0}),
  f('x1',['أقصى زمن بين أول وآخر جزء','Max time first-to-final portion'],'min',{def:'15',min:0}),f('x2',['أقصى زمن لبدء الاختبارات بعد آخر جزء','Max time to start tests after final portion'],'min',{def:'5',min:0}),f('x3',['أقصى زمن لبدء الصب بعد التجميع','Max time to start molding after compositing'],'min',{def:'15',min:0}),f('x4',['أقصى زمن من إضافة الماء حتى العينة (اختياري)','Max water-to-sample time (optional)'],'min',{min:0})],
 tables:[],
 calc(d,R,meta){
  const F=d.f,t1=dtime(F.t1,F.t2),t2=dtime(F.t2,F.tt),t3=dtime(F.tc,F.tm),t4=dtime(F.tb,F.t1);
  const rows=[];
  const add=(ar,en,v,lim)=>{const st=ok(v)?R.check(ar,en,v,'',lim,'min',0):'—';rows.push([MH.L(ar,en),ok(v)?v:'—',blank(lim)?'—':N(lim),st])};
  add('من أول جزء إلى آخر جزء','First to final portion',t1,F.x1);add('من آخر جزء إلى بدء الاختبارات','Final portion to start of tests',t2,F.x2);add('من التجميع إلى بدء الصب','Compositing to start of molding',t3,F.x3);if(ok(t4))add('من إضافة الماء إلى أول جزء','Water addition to first portion',t4,F.x4);
  R.tab('التوقيتات (دقيقة)','Timeline (minutes)',[['الفترة','Interval'],['المدة','Duration','min'],['الحد','Limit','min'],['الحالة','Status']],rows,[0,0,0,0]);
  const p1=N(F.p1),p2=N(F.p2);if(ok(p1)&&p1<10)R.warn('أول جزء قبل 10% من التفريغ','First portion taken before 10 % of the load was discharged');if(ok(p2)&&p2>90)R.warn('آخر جزء بعد 90% من التفريغ','Final portion taken after 90 % of the load was discharged');
  const v=N(F.vol);if(ok(v))R.check('حجم العينة (حد أدنى 28 لتر لعينات المقاومة)','Sample volume (28 L minimum for strength specimens)',v,28,'','L',0);
  R.kpi('بين أول وآخر جزء','First to final portion',t1,'min',0,1).kpi('آخر جزء إلى الاختبار','Final portion to tests',t2,'min',0,1).kpi('التجميع إلى الصب','Compositing to molding',t3,'min',0,1);
  if(!ok(t1)&&!ok(t2)&&!ok(t3))R.warn('أدخل أوقات العينة لحساب التوقيتات.','Enter the sample times to compute the timeline.');
  const link=(MH.link(meta.project,meta.sample)||[]).filter(x=>x.test!=='sampl');
  if(link.length)R.tab('اختبارات مرتبطة بنفس العينة','Tests linked to this sample',[['الاختبار','Test'],['النتيجة','Result'],['التاريخ','Date']],link.map(x=>[x.name,x.summary,x.date]),[0,0,0]);
  else R.note('لا توجد اختبارات محفوظة لرقم العينة هذا بعد. احفظ الاختبارات الأخرى بنفس المشروع ورقم العينة لتظهر هنا.','No saved tests for this sample number yet. Save the other tests under the same project and sample number to see them here.');
  R.eq('Δt = t_end − t_start (min)');R.sum={t1,t2,t3}},
 ex:{f:{tk:'T-101',mix:'C30-S100',sup:'Plant A',loc:'Slab L2',src:'truck',tb:'07:45',t1:'08:20',t2:'08:28',tc:'08:32',tt:'08:35',tm:'08:44',p1:'25',p2:'70',vol:'35',x1:'15',x2:'5',x3:'15'},t:{}}});

/* ---------- 7. Compressive strength C39 ---------- */
const FT=[['1','نوع 1 مخروطي','Type 1 cone'],['2','نوع 2','Type 2'],['3','نوع 3','Type 3'],['4','نوع 4','Type 4'],['5','نوع 5','Type 5'],['6','نوع 6','Type 6']];
const LDT=[[1.0,0.87],[1.25,0.93],[1.5,0.96],[1.75,0.98]];
MH.LDfactor=ld=>{if(ld>1.75)return 1;if(ld<1.0)return NaN;return MH.lin(LDT,ld)};
MH.def({id:'comp',grp:'c_hard',std:'ASTM C39/C39M',ed:'C39/C39M-24 (verify against your copy)',
 name:['مقاومة الضغط للأسطوانات والمكعبات','Compressive strength, cylinders and cubes'],desc:['مقاومة الضغط MPa مع نظامين منفصلين (أسطوانة / مكعب) وتتبع 7 و28 يوماً.','Compressive strength in MPa with separate cylinder and cube systems and 7/28-day tracking.'],
 about:['f = P / A. الأسطوانة A = π d²/4 مع معامل L/D عندما L/D ≤ 1.75. المكعب A = ضلع × ضلع. الأسطوانة والمكعب نظامان مختلفان ولا يوجد معامل تحويل في C39. إذا كانت مقاومة المواصفة بنظام مختلف أدخل معامل التحويل الذي تحدده مواصفة المشروع.','f = P / A. Cylinder A = pi d²/4 with the L/D correction when L/D <= 1.75. Cube A = side x side. Cylinder and cube are different systems and C39 gives no conversion factor. If the specified strength is on the other basis, enter the conversion factor given by your project specification.'],
 steps:[['اختبر ضمن زمن العمر المسموح (24 ساعة ±0.5، 3 أيام ±2، 7 أيام ±6 ساعات، 28 يوم ±20 ساعة)','Test within the permissible age tolerance (24 h ±0.5, 3 d ±2 h, 7 d ±6 h, 28 d ±20 h)'],['قس القطر (أو الضلعين) واحسب المساحة','Measure diameter (or sides) and compute area'],['حمّل بمعدل مناسب حتى الكسر وسجل أقصى حمل ونوع الكسر','Load at the specified rate to failure, record peak load and fracture type'],['f = P/A وطبق معامل L/D إن لزم','f = P/A, apply the L/D factor if needed']],
 fields:[sel('shape',['نظام العينة','Specimen system'],[['cyl','أسطوانة','Cylinder'],['cube','مكعب','Cube']]),f('fc',['المقاومة المحددة بالمواصفة (اختياري)','Specified strength (optional)'],'MPa',{min:0}),sel('sb',['نظام مقاومة المواصفة','Basis of specified strength'],[['same','نفس نظام العينة','Same as specimen'],['cyl','أسطوانة','Cylinder'],['cube','مكعب','Cube']]),f('k',['معامل تحويل أسطوانة/مكعب (من مواصفة المشروع)','Cylinder/cube factor (from project spec)'],'-',{min:0.3,max:1.5})],
 tables:[{id:'r',title:['العينات','Specimens'],cols:[tcol('id',['رقم العينة','Specimen ID']),{id:'cd',type:'date',label:MH.L('تاريخ الصب','Cast date')},{id:'td',type:'date',label:MH.L('تاريخ الاختبار','Test date')},ncol('age',['العمر (أيام) إن لم تُدخل التواريخ','Age (days) if no dates'],'d',{min:0}),ncol('d1',['القطر أو الضلع 1','Diameter or side 1'],'mm',{min:1}),ncol('d2',['القطر أو الضلع 2','Diameter or side 2'],'mm',{min:1}),ncol('L',['الطول (أسطوانة)','Length (cylinder)'],'mm',{min:1}),ncol('P',['أقصى حمل','Max load'],'kN',{min:0}),scol('ft',['نوع الكسر','Fracture type'],FT)],rows:3}],
 calc(d,R){
  const cyl=d.f.shape!=='cube',rows=rowsOK(d,'r',['id','P','d1']),tab=[],all=[];
  if(!rows.length)return R.err('أدخل عينة واحدة على الأقل','Enter at least one specimen');
  rows.forEach(r=>{const d1=N(r.raw.d1),d2=ok(N(r.raw.d2))?N(r.raw.d2):d1,P=N(r.raw.P),L=N(r.raw.L);
   if(!(d1>0)||!ok(P)){bad(R,r);return}
   let A,fac=1,note='';
   if(cyl){const dm=(d1+d2)/2;A=Math.PI/4*dm*dm;if(ok(L)&&L>0){const ld=L/dm;fac=MH.LDfactor(ld);if(!ok(fac)){R.err('الصف {row}: L/D أقل من 1.0','Row {row}: L/D below 1.0',{row:r.i+1});return}if(ld<=1.75){note='L/D '+ld.toFixed(2);R.step('Row '+(r.i+1)+': L/D = '+ld.toFixed(2)+' → factor '+fac.toFixed(3))}}}
   else A=d1*d2;
   const raw=P*1000/A,fv=raw*fac;
   let age=NaN;const cd=pdate(r.raw.cd),td=pdate(r.raw.td);if(ok(cd)&&ok(td))age=Math.round((td-cd)/DAY);else if(ok(N(r.raw.age)))age=N(r.raw.age);
   R.step((r.raw.id||('#'+(r.i+1)))+': f = '+P+' kN × 1000 / '+A.toFixed(1)+' mm² = '+raw.toFixed(2)+' MPa'+(fac!==1?' × '+fac.toFixed(3)+' = '+fv.toFixed(2):''));
   all.push({age,f:fv,id:r.raw.id||r.i+1});tab.push([r.raw.id||r.i+1,ok(age)?age:'—',A,P,raw,fac,fv,MH.roundTo(fv,0.1),r.raw.ft||'—']);});
  if(R.errors.length)return;
  R.tab('نتائج العينات','Specimen results',['#',['العمر','Age','d'],['المساحة','Area','mm²'],['الحمل','Load','kN'],['الإجهاد الخام','Raw stress','MPa'],['معامل L/D','L/D factor'],['المقاومة','Strength','MPa'],['المُبلَّغة (0.1)','Reported (0.1)','MPa'],['الكسر','Fracture']],tab,[0,0,1,1,2,3,2,1,0]);
  const ages=[...new Set(all.map(a=>ok(a.age)?a.age:-1))].sort((a,b)=>a-b),grp=[];
  ages.forEach(ag=>{const v=all.filter(a=>(ok(a.age)?a.age:-1)===ag).map(a=>a.f);grp.push({ag,n:v.length,m:mean(v),s:sd(v),rg:spread(v),mn:Math.min(...v)})});
  R.tab('الملخص حسب العمر','Summary by age',[['العمر','Age','d'],['العدد','n'],['المتوسط','Mean','MPa'],['الانحراف المعياري','SD','MPa'],['المدى % من المتوسط','Range % of mean'],['الأدنى','Min','MPa']],grp.map(g=>[g.ag<0?'—':g.ag,g.n,g.m,ok(g.s)?g.s:'—',ok(g.rg)?100*g.rg/g.m:'—',g.mn]),[0,0,2,2,1,2]);
  R.eq(cyl?'A = π d² / 4 ,  f = P / A':'A = a × b ,  f = P / A','f(corrected) = f × factor(L/D)  for L/D ≤ 1.75 (interpolated: 1.00→0.87, 1.25→0.93, 1.50→0.96, 1.75→0.98)');
  R.kpi('عدد العينات','Specimens',all.length,'',0);
  const g28=grp.find(g=>g.ag===28),g7=grp.find(g=>g.ag===7);
  if(g7)R.kpi('متوسط 7 أيام','7-day mean',g7.m,'MPa',1,1);if(g28)R.kpi('متوسط 28 يوماً','28-day mean',g28.m,'MPa',1,1);
  if(g7&&g28){R.kpi('نسبة 7/28','7/28 ratio',100*g7.m/g28.m,'%',0);R.sum.r728=g7.m/g28.m}
  if(!g7&&!g28)R.kpi('متوسط الكل','Overall mean',mean(all.map(a=>a.f)),'MPa',1,1);
  // comparison with the specified strength (information, not acceptance by ACI statistics)
  const fc=N(d.f.fc);
  if(ok(fc)){let eq=fc,ar='',en='';
   if(d.f.sb!=='same'&&((d.f.sb==='cyl')!==cyl)){const k=N(d.f.k);if(!(k>0)){R.err('المقاومة المحددة بنظام مختلف: أدخل معامل التحويل من مواصفة المشروع','Specified strength is on the other basis: enter the conversion factor from the project specification');return}
     eq=cyl?fc*k:fc/k;ar='محوّلة بالمعامل '+k;en='converted with factor '+k;R.assumeT('تحويل أسطوانة/مكعب بمعامل مُدخل من المستخدم ({k}). ليس من C39.','Cylinder/cube conversion uses the user-entered factor ({k}). It is not from C39.',{k:k})}
   const target=g28?g28.m:mean(all.map(a=>a.f));R.check('متوسط '+(g28?'28 يوماً':'العينات')+' مقابل المقاومة المحددة '+ar,(g28?'28-day mean':'Mean')+' vs specified '+en,target,eq,'','MPa',1);
   R.note('هذه مقارنة المتوسط بالحد المُدخل فقط. معايير القبول الإحصائية (ACI 318) في قسم أدوات ضبط الجودة.','This compares the mean with the entered value only. Statistical acceptance (ACI 318) belongs to the QC tools section.')}
  R.sum={mean:mean(all.map(a=>a.f)),g28:g28?g28.m:NaN};
  R.chartXY({title:MH.L('المقاومة مقابل العمر','Strength vs age'),xl:MH.L('العمر (يوم)','Age (days)'),yl:MH.L('المقاومة (MPa)','Strength (MPa)'),series:[{pts:all.filter(a=>ok(a.age)).map(a=>[a.age,a.f]),color:'#F5F2E9',dots:1,line:false},{pts:grp.filter(g=>g.ag>=0).map(g=>[g.ag,g.m]),color:'#C9A64B',dots:1}],hlines:ok(fc)?[{y:fc,color:'#35d07f',dash:'6 4'}]:[]})},
 ex:{f:{shape:'cyl',fc:'30',sb:'same'},t:{r:[{id:'A1',cd:'2026-11-01',td:'2026-11-08',d1:'150',d2:'150',L:'300',P:'470',ft:'1'},{id:'A2',cd:'2026-11-01',td:'2026-11-08',d1:'150.2',d2:'149.8',L:'300',P:'482',ft:'1'},{id:'B1',cd:'2026-11-01',td:'2026-11-29',d1:'150',d2:'150',L:'300',P:'655',ft:'1'},{id:'B2',cd:'2026-11-01',td:'2026-11-29',d1:'150',d2:'150',L:'300',P:'668',ft:'2'}]}}});

/* ---------- 8. Specimens C31 ---------- */
const MOLD=[['c150','أسطوانة 150×300','Cylinder 150x300'],['c100','أسطوانة 100×200','Cylinder 100x200'],['cu150','مكعب 150','Cube 150'],['bm','منشور 150×150×530','Beam 150x150x530']];
MH.def({id:'spec',grp:'c_hard',std:'ASTM C31/C31M',ed:'C31/C31M-24 (verify against your copy)',
 name:['تحضير ومعالجة عينات الخرسانة','Making and curing concrete specimens'],desc:['تسجيل العينات والصب والمعالجة الأولية والنهائية وجدول أعمار الاختبار.','Specimen register, casting, initial and final curing, test-age schedule.'],
 about:['يسجل كل عينة وتاريخ صبها ونوع القالب ودرجة حرارة المعالجة الأولية (أدنى/أعلى) ثم يحسب تاريخ كسر كل عمر مطلوب وموقفه بالنسبة لتاريخ اليوم المُدخل. حد الحرارة الأولية: 16-27 °C لمقاومة محددة أقل من 40 MPa و20-26 °C لـ 40 MPa فأكثر.','Each specimen is registered with its cast date, mould, initial-curing temperature (min/max); due dates for each age are computed with status relative to the as-of date. Initial curing range: 16-27 °C for specified strength below 40 MPa, 20-26 °C for 40 MPa or more.'],
 steps:[['صب العينات فور أخذ العينة حسب C172','Mould specimens promptly after sampling per C172'],['معالجة أولية حتى 48 ساعة في حرارة محكومة مع تسجيل أدنى/أعلى','Initial curing up to 48 h in controlled temperature with min/max record'],['نقل للمعمل ومعالجة قياسية رطبة أو ماء جير','Transport to lab, standard moist curing or lime water'],['اكسر في الأعمار المطلوبة','Test at the required ages']],
 fields:[sel('hs',['فئة المقاومة المحددة','Specified strength class'],[['lt','أقل من 40 MPa','Below 40 MPa'],['ge','40 MPa فأكثر','40 MPa or more']]),{id:'asof',type:'date',unit:'-',label:MH.L('تاريخ اليوم (للموقف)','As-of date (for status)')},txt('smp',['رقم العينة الأم (C172)','Parent sample (C172)'])],
 tables:[{id:'r',title:['سجل العينات','Specimen register'],cols:[tcol('id',['رقم العينة','Specimen ID']),{id:'cd',type:'date',label:MH.L('تاريخ الصب','Cast date')},scol('mo',['القالب','Mould'],MOLD),ncol('tmin',['أدنى حرارة معالجة أولية','Initial-cure min'],'°C',{min:-10,max:60}),ncol('tmax',['أعلى حرارة معالجة أولية','Initial-cure max'],'°C',{min:-10,max:60}),scol('fc',['المعالجة النهائية','Final curing'],[['moist','غرفة رطبة','Moist room'],['lime','ماء جير','Lime water'],['field','موقع (للمقارنة)','Field (comparison)']]),ncol('a1',['عمر اختبار 1','Test age 1'],'d',{min:0}),ncol('a2',['عمر اختبار 2','Test age 2'],'d',{min:0}),ncol('a3',['عمر اختبار 3','Test age 3'],'d',{min:0})],rows:3}],
 calc(d,R){
  const rows=rowsOK(d,'r',['id','cd']);if(!rows.length)return R.err('أدخل عينة واحدة','Enter at least one specimen');
  const lo=d.f.hs==='ge'?20:16,hi=d.f.hs==='ge'?26:27,asof=ok(pdate(d.f.asof))?pdate(d.f.asof):MH.todayMs();
  const reg=[],due=[];let n=0,od=0,cured=0,cok=0;
  rows.forEach(r=>{const cd=pdate(r.raw.cd);if(!ok(cd)){bad(R,r);return}
   const tn=N(r.raw.tmin),tx=N(r.raw.tmax);let st='—';
   if(ok(tn)&&ok(tx)){cured++;st=(tn>=lo&&tx<=hi)?'PASS':'FAIL';if(st==='PASS')cok++;R.check('معالجة أولية '+(r.raw.id||''),'Initial cure '+(r.raw.id||''),tn,lo,'','°C',1);R.checks.pop();}
   reg.push([r.raw.id||r.i+1,r.raw.cd,r.raw.mo||'',ok(tn)?tn:'—',ok(tx)?tx:'—',st]);
   ['a1','a2','a3'].forEach(k=>{const a=N(r.raw[k]);if(!ok(a))return;n++;const dd=cd+a*DAY,rem=Math.round((dd-asof)/DAY);if(rem<0)od++;due.push([r.raw.id||r.i+1,a,fdate(dd),rem,{k:MH.L(rem<0?'متأخر':rem===0?'اليوم':'قادم',rem<0?'Late':rem==0?'Today':'Upcoming')}])})});
  if(R.errors.length)return;
  R.tab('سجل التحضير والمعالجة','Casting and curing register',['#',['تاريخ الصب','Cast date'],['القالب','Mould'],['أدنى °C','Min °C'],['أعلى °C','Max °C'],[`${lo}-${hi} °C`,`${lo}-${hi} °C`]],reg,[0,0,0,1,1,0]);
  R.tab('جدول الاختبارات','Test schedule',['#',['العمر','Age','d'],['تاريخ الكسر','Due date'],['الأيام المتبقية','Days left'],['الموقف','Status']],due,[0,0,0,0,0]);
  R.eq('Due date = cast date + test age','Days left = due date − as-of date');
  R.kpi('عدد العينات','Specimens',rows.length,'',0).kpi('اختبارات مجدولة','Scheduled tests',n,'',0,1).kpi('متأخرة','Overdue',od,'',0,1);
  if(cured)R.kpi('ضمن حد المعالجة الأولية','Within initial-cure range',cok+' / '+cured,'',0);
  R.assumeT('حد المعالجة الأولية: {a}-{b} °C حسب فئة المقاومة المحددة.','Initial-cure range {a}-{b} °C according to the specified strength class.',{a:lo,b:hi});
  R.sum={n,od}},
 ex:{f:{hs:'lt',asof:'2026-11-12',smp:'S-101'},t:{r:[{id:'A1',cd:'2026-11-01',mo:'c150',tmin:'19',tmax:'26',fc:'moist',a1:'7',a2:'28'},{id:'A2',cd:'2026-11-01',mo:'c150',tmin:'19',tmax:'26',fc:'moist',a1:'7',a2:'28'},{id:'B1',cd:'2026-11-05',mo:'cu150',tmin:'15',tmax:'29',fc:'lime',a1:'7',a2:'28'}]}}});

/* ---------- 9. Flexural C78/C293 ---------- */
MH.def({id:'flex',grp:'c_hard',std:'ASTM C78/C78M · C293/C293M',ed:'C78/C78M-22 · C293/C293M-16 (verify)',
 name:['مقاومة الانحناء (معامل الكسر)','Flexural strength (modulus of rupture)'],desc:['معامل الكسر لحمل ثلث البحر (C78) أو حمل المنتصف (C293) مع حالة الكسر خارج الثلث الأوسط.','Modulus of rupture for third-point (C78) or centre-point (C293) loading, with fracture outside the middle third.'],
 about:['C78: R = P L / (b d²) إذا الكسر في الثلث الأوسط. إذا خارجه بما لا يزيد عن 5% من البحر: R = 3 P a / (b d²) وإلا تُهمل النتيجة. C293: R = 3 P L / (2 b d²).','C78: R = P L / (b d²) if the fracture is in the middle third. If outside by no more than 5 % of the span: R = 3 P a / (b d²), otherwise discard. C293: R = 3 P L / (2 b d²).'],
 steps:[['قس العرض b والعمق d عند مقطع الكسر','Measure width b and depth d at the fracture section'],['حمّل المنشور حتى الكسر وسجل أقصى حمل P','Load the beam to failure and record peak load P'],['قس المسافة a من خط الكسر لأقرب مسند على سطح الشد (إن كان الكسر خارج الثلث الأوسط)','Measure a from the fracture line to the nearest support on the tension face (if outside the middle third)']],
 fields:[sel('mt',['طريقة التحميل','Loading method'],[['c78','ثلث البحر (C78)','Third-point (C78)'],['c293','منتصف البحر (C293)','Centre-point (C293)']]),f('L',['البحر بين المسندين','Span between supports'],'mm',{def:'450',min:50}),f('spec',['الحد الأدنى المطلوب (اختياري)','Required minimum (optional)'],'MPa',{min:0})],
 tables:[{id:'r',title:['المناشير','Beams'],cols:[tcol('id',['رقم','ID']),ncol('b',['العرض','Width b'],'mm',{min:1}),ncol('d',['العمق','Depth d'],'mm',{min:1}),ncol('P',['أقصى حمل','Max load'],'N',{min:0}),ncol('a',['المسافة a (إن كان الكسر خارج الثلث الأوسط)','Distance a (if outside middle third)'],'mm',{min:0})],rows:3}],
 calc(d,R){
  const L=N(d.f.L),rows=rowsOK(d,'r',['id','P']),tab=[],vals=[];if(!rows.length)return R.err('أدخل منشوراً واحداً','Enter at least one beam');
  rows.forEach(r=>{const b=N(r.raw.b),dd=N(r.raw.d),P=N(r.raw.P),a=N(r.raw.a);if(!(b>0&&dd>0)||!ok(P)){bad(R,r);return}
   let Rm,loc,valid=true;
   if(d.f.mt==='c293'){Rm=3*P*L/(2*b*dd*dd);loc='C293'}
   else if(!ok(a)||a>=L/3){Rm=P*L/(b*dd*dd);loc='mid'}
   else if(a>=L/3-0.05*L){Rm=3*P*a/(b*dd*dd);loc='out5'}
   else{valid=false;loc='bad'}
   if(!valid){R.warn('الصف {row}: الكسر خارج الثلث الأوسط بأكثر من 5% من البحر. تُهمل النتيجة.','Row {row}: fracture outside the middle third by more than 5 % of span. Result discarded.',{row:r.i+1});tab.push([r.raw.id||r.i+1,b,dd,P,'—','—','DISCARD']);return}
   vals.push(Rm);R.step((r.raw.id||'#'+(r.i+1))+': R = '+Rm.toFixed(3)+' MPa ('+(loc==='out5'?'3Pa/bd²':loc==='C293'?'3PL/2bd²':'PL/bd²')+')');
   R.check('معامل الكسر '+(r.raw.id||r.i+1),'MOR '+(r.raw.id||r.i+1),MH.roundTo(Rm,0.05),d.f.spec,'','MPa',2);
   tab.push([r.raw.id||r.i+1,b,dd,P,Rm,MH.roundTo(Rm,0.05),loc==='out5'?'3Pa/bd²':loc==='C293'?'3PL/2bd²':'PL/bd²'])});
  if(R.errors.length)return;
  R.tab('معامل الكسر','Modulus of rupture',['#',['b','b','mm'],['d','d','mm'],['P','P','N'],['R','R','MPa'],['المُبلَّغ (0.05)','Reported (0.05)','MPa'],['المعادلة','Equation']],tab,[0,1,1,0,3,2,0]);
  R.eq('C78 (mid third): R = P L / (b d²)','C78 (outside ≤ 5 % L): R = 3 P a / (b d²)','C293: R = 3 P L / (2 b d²)');
  if(vals.length){R.kpi('متوسط معامل الكسر','Mean MOR',mean(vals),'MPa',2,1);R.kpi('عدد النتائج الصالحة','Valid results',vals.length,'',0);R.sum={mean:mean(vals)}}
  else R.warn('لا توجد نتائج صالحة','No valid results');
  if(blank(d.f.spec))R.note(LIM,LIMe)},
 ex:{f:{mt:'c78',L:'450',spec:'4.0'},t:{r:[{id:'B1',b:'150',d:'150',P:'31500'},{id:'B2',b:'150.5',d:'149.5',P:'30200',a:'140'},{id:'B3',b:'150',d:'150',P:'29000',a:'100'}]}}});

/* ---------- 10. Splitting tensile C496 ---------- */
MH.def({id:'split',grp:'c_hard',std:'ASTM C496/C496M',ed:'C496/C496M-17 (verify against your copy)',
 name:['مقاومة الشد بالانشطار','Splitting tensile strength'],desc:['T = 2P / (π l d).','T = 2P / (pi l d).'],
 about:['T = 2 P / (π l d) حيث P أقصى حمل، l الطول، d القطر. تُحسب لكل أسطوانة ثم المتوسط.','T = 2 P / (pi l d) where P is peak load, l is length, d is diameter. Computed per cylinder then averaged.'],
 steps:[['قس الطول l والقطر d','Measure length l and diameter d'],['ضع شرائح التحميل ومسنداً على طول الأسطوانة','Place bearing strips and align along the cylinder length'],['حمّل بمعدل ثابت حتى الانشطار وسجل P','Load at a steady rate until splitting, record P']],
 fields:[f('spec',['الحد الأدنى المطلوب (اختياري)','Required minimum (optional)'],'MPa',{min:0})],
 tables:[{id:'r',title:['الأسطوانات','Cylinders'],cols:[tcol('id',['رقم','ID']),ncol('l',['الطول l','Length l'],'mm',{min:1}),ncol('d',['القطر d','Diameter d'],'mm',{min:1}),ncol('P',['أقصى حمل','Max load'],'kN',{min:0})],rows:3}],
 calc(d,R){
  const rows=rowsOK(d,'r',['id','P']),tab=[],vals=[];if(!rows.length)return R.err('أدخل أسطوانة واحدة','Enter at least one cylinder');
  rows.forEach(r=>{const l=N(r.raw.l),dd=N(r.raw.d),P=N(r.raw.P);if(!(l>0&&dd>0)||!ok(P)){bad(R,r);return}
   const T=2*P*1000/(Math.PI*l*dd);vals.push(T);R.step((r.raw.id||'#'+(r.i+1))+': T = 2 × '+P+' × 1000 / (π × '+l+' × '+dd+') = '+T.toFixed(3)+' MPa');
   R.check('شد بالانشطار '+(r.raw.id||r.i+1),'Splitting '+(r.raw.id||r.i+1),MH.roundTo(T,0.05),d.f.spec,'','MPa',2);tab.push([r.raw.id||r.i+1,l,dd,P,T,MH.roundTo(T,0.05)])});
  if(R.errors.length)return;
  R.tab('نتائج الانشطار','Splitting results',['#',['l','l','mm'],['d','d','mm'],['P','P','kN'],['T','T','MPa'],['المُبلَّغ (0.05)','Reported (0.05)','MPa']],tab,[0,1,1,1,3,2]);
  R.eq('T = 2 P / (π l d)');R.kpi('متوسط الشد','Mean splitting tensile',mean(vals),'MPa',2,1).kpi('عدد العينات','Specimens',vals.length,'',0);R.sum={mean:mean(vals)};
  if(blank(d.f.spec))R.note(LIM,LIMe)},
 ex:{f:{spec:'2.5'},t:{r:[{id:'S1',l:'300',d:'150',P:'185'},{id:'S2',l:'300.5',d:'150.2',P:'192'}]}}});

/* ---------- 11. Cores C42 ---------- */
MH.def({id:'core',grp:'c_hard',std:'ASTM C42/C42M',ed:'C42/C42M-20 (verify against your copy)',
 name:['اختبار كور الخرسانة','Concrete core testing'],desc:['مقاومة الضغط للكور مع نسبة L/D والتصحيح المطبق.','Core compressive strength with L/D ratio and the correction applied.'],
 about:['f = P / A ثم يُضرب في معامل L/D عندما L/D ≤ 1.75 (استيفاء بين 1.00→0.87 و1.25→0.93 و1.50→0.96 و1.75→0.98). L/D أقل من 1.0 غير مسموح. يظهر التصحيح لكل كور. معايير القبول لـ ACI 318 اختيارية ومفصولة عن الحساب.','f = P / A then multiplied by the L/D factor when L/D <= 1.75 (interpolating 1.00→0.87, 1.25→0.93, 1.50→0.96, 1.75→0.98). L/D below 1.0 is not allowed. The correction is shown per core. ACI 318 acceptance is optional and separate from the calculation.'],
 steps:[['قس قطرين متعامدين عند منتصف الارتفاع وأوجد المتوسط','Measure two perpendicular diameters at mid-height and average'],['قس الطول بعد التغطية (إن كانت بأغطية ملتصقة)','Measure length after capping (for bonded caps)'],['سجل حالة الرطوبة ووجود حديد','Record moisture condition and any steel'],['اكسر واحسب f ثم صحح L/D','Test, compute f, apply L/D correction']],
 fields:[f('fc',["f'c المحددة (اختياري)","Specified f'c (optional)"],'MPa',{min:0}),f('dmax',['المقاس الاسمي الأقصى للركام الخشن (اختياري)','Nominal max aggregate size (optional)'],'mm',{min:0}),sel('crit',['معيار القبول (اختياري)','Acceptance criterion (optional)'],[['none','بدون','None'],['aci','ACI 318: متوسط ثلاث كور ≥ 85% وكل كور ≥ 75% من f\'c',"ACI 318: mean of 3 cores >= 85 % and each >= 75 % of f'c"]])],
 tables:[{id:'r',title:['الكور','Cores'],cols:[tcol('id',['رقم الكور','Core ID']),ncol('d',['القطر','Diameter'],'mm',{min:1}),ncol('L',['الطول (بعد التغطية)','Length (after capping)'],'mm',{min:1}),ncol('P',['أقصى حمل','Max load'],'kN',{min:0}),scol('mo',['حالة الرطوبة','Moisture condition'],[['ar','كما استُلم','As received'],['sk','منقوع','Soaked'],['dr','جاف بالهواء','Air dried']]),scol('st',['حديد تسليح','Reinforcement'],[['no','لا','None'],['yes','نعم','Present']])],rows:3}],
 calc(d,R){
  const rows=rowsOK(d,'r',['id','P']),tab=[],vals=[];if(!rows.length)return R.err('أدخل كور واحد','Enter at least one core');
  const fc=N(d.f.fc),dmax=N(d.f.dmax);
  rows.forEach(r=>{const dd=N(r.raw.d),L=N(r.raw.L),P=N(r.raw.P);if(!(dd>0&&L>0)||!ok(P)){bad(R,r);return}
   const ld=L/dd;if(ld<1){R.err('الصف {row}: L/D أقل من 1.0 غير مسموح','Row {row}: L/D below 1.0 is not permitted',{row:r.i+1});return}
   if(ld>2.1)R.warn('الصف {row}: L/D أكبر من 2.1. يلزم قص الكور حسب المواصفة.','Row {row}: L/D above 2.1. The core should be trimmed per the standard.',{row:r.i+1});
   if(ok(dmax)&&dmax>0&&dd<2*dmax)R.warn('الصف {row}: القطر أقل من ضعف المقاس الأقصى للركام','Row {row}: diameter is less than twice the maximum aggregate size',{row:r.i+1});
   if(r.raw.st==='yes')R.warn('الصف {row}: وجود حديد. قيّم النتيجة هندسياً قبل استخدامها.','Row {row}: steel present. Evaluate the result by an engineer before use.',{row:r.i+1});
   const A=Math.PI/4*dd*dd,raw=P*1000/A,fac=MH.LDfactor(ld),fv=raw*fac;vals.push(fv);
   R.step((r.raw.id||'#'+(r.i+1))+': L/D = '+ld.toFixed(2)+' ; f = '+raw.toFixed(2)+' × '+fac.toFixed(3)+' = '+fv.toFixed(2)+' MPa');
   tab.push([r.raw.id||r.i+1,dd,L,ld,A,raw,fac,fv,MH.roundTo(fv,0.1)])});
  if(R.errors.length)return;
  R.tab('نتائج الكور','Core results',['#',['القطر','D','mm'],['الطول','L','mm'],['L/D','L/D'],['المساحة','Area','mm²'],['الخام','Raw','MPa'],['معامل L/D','L/D factor'],['المصحح','Corrected','MPa'],['المُبلَّغ','Reported','MPa']],tab,[0,1,1,2,0,2,3,2,1]);
  R.eq('f = P / A ,  A = π D² / 4','f(corr) = f × factor(L/D) for L/D ≤ 1.75');
  R.kpi('متوسط مقاومة الكور','Mean core strength',mean(vals),'MPa',1,1).kpi('أدنى كور','Lowest core',Math.min(...vals),'MPa',1).kpi('عدد الكور','Cores',vals.length,'',0);
  R.assumeT('لم تُطبق تصحيحات الرطوبة أو العمر أو اتجاه الحفر أو الحديد. المواصفة تتطلب تقييماً هندسياً للمقاومة في الموقع.','No corrections for moisture, age, drilling direction or reinforcement are applied. The standard requires an engineering evaluation of in-place strength.');
  if(ok(fc)&&d.f.crit==='aci'){R.check('متوسط الكور مقابل 85% من f\'c',"Mean of cores vs 85 % of f'c",mean(vals),0.85*fc,'','MPa',1);R.check('أدنى كور مقابل 75% من f\'c',"Lowest core vs 75 % of f'c",Math.min(...vals),0.75*fc,'','MPa',1);if(vals.length!==3)R.warn('المعيار مكتوب لمتوسط ثلاث كور. عدد الكور هنا '+vals.length,'The criterion is written for the mean of 3 cores. Cores here: '+vals.length)}
  else R.note('لا يوجد معيار قبول مختار. اختر ACI 318 وأدخل f\'c لإظهار المقارنة.',"No acceptance criterion selected. Choose ACI 318 and enter f'c to show the comparison.");
  R.sum={mean:mean(vals)}},
 ex:{f:{fc:'30',dmax:'20',crit:'aci'},t:{r:[{id:'K1',d:'94',L:'140',P:'168',mo:'ar',st:'no'},{id:'K2',d:'94',L:'188',P:'178',mo:'ar',st:'no'},{id:'K3',d:'94.5',L:'175',P:'171',mo:'sk',st:'no'}]}}});
})(typeof window!=='undefined'?window:globalThis);
