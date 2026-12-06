/* MODULE 4 - Cement testing (ASTM C187, C191, C109, C204, C151, C188, C114; acceptance presets from ASTM C150).
   Rules: no invented formulas/limits. Every equation cites its source; acceptance limits are presets that the user selects and edits. */
(function(root){
const MH=root.MH||require('./eng.js');
const {f,sel,txt,tcol,ncol,scol,N,ok,blank,mean,rowsOf}=MH;
MH.group('c_phys',['الخواص الفيزيائية','Physical properties'],4);
MH.group('c_chem',['التحليل الكيميائي','Chemical analysis'],4);
const MIR='https://dl.azmanco.com/standards/ASTM-C/ASTM-C-Series-Full/C/';
const SRC={
 c187:'ASTM C187 (C187-04 text): 6.1 650 g cement, 6.3 normal consistency = plunger penetration 10 +/- 1 mm in 30 s, 5.1 conditions, 7.1 water % to 0.1 %, reported to 0.5 %. '+MIR+'C187.pdf',
 c191:'ASTM C191 (Vicat): eq (1) initial set interpolated to 25 mm: time = (H-E)/(C-D) x (C-25) + E, 11.1 to nearest 1 min, 11.2 final set to nearest 5 min, 14.3 verification. '+MIR+'C191.pdf',
 c109:'ASTM C109/C109M-08 text (and -01 cross-checked): 10.1.1 1:2.75 by mass, w/c 0.485 portland / 0.460 air-entraining, 10.6.3 load rate 900-1800 N/s, 11 fm = P/A, 12 report, 13.2/13.3 permissible range 8.7 % (3 cubes) / 7.6 % (2 cubes). '+MIR+'C109.pdf',
 c204:'ASTM C204-07 Blaine air permeability: eq 3-8 (section 6.1), Tables 1-3, b = 0.9, rho = 3.15 for portland, e = 0.500 +/- 0.005, 7.2 two tests within 2 %. '+MIR+'C204.pdf',
 c151:'ASTM C151/C151M: 10.1 650 g paste at normal consistency, 12.1 expansion = change in comparator reading as % of effective gage length, 0.01 %, minus sign for contraction, 13.1 precision. '+MIR+'C151.pdf',
 c114:'ASTM C114-09 text: 5.4 insoluble residue, 15 SO3 (BaSO4 x 34.3 for 1 g), 16.1.3 loss on ignition (950 +/- 50 C), 6.2.4 SiO2, Table 3 rounding. '+MIR+'C114.pdf',
 c150:'ASTM C150/C150M-07 Tables 1 and 3 and Annex A1 (potential phases, Bogue). '+MIR+'C150.pdf'
};
const PSRC='ASTM C150/C150M-07, Table 1 / Table 3 (ASTM). Edition: C150-07. Check the edition required by your project.';
const TYPES=[['I','Type I'],['IA','Type IA'],['II','Type II'],['IIA','Type IIA'],['III','Type III'],['IIIA','Type IIIA'],['IV','Type IV'],['V','Type V']];
const TYPEOPTS=[['','بدون (إدخال يدوي)','None (manual entry)']].concat(TYPES.map(t=>[t[0],'ASTM C150 '+t[1],'ASTM C150 '+t[1]]));
const mkP=(fn)=>{const o={};TYPES.forEach(t=>{const v=fn(t[0]);if(v)o[t[0]]=Object.assign({name:['ASTM C150 '+t[1],'ASTM C150 '+t[1]],src:PSRC},v)});return o};
/* ---- C150 Table 3 (physical) and Table 1 (chemical) ---- */
const STR={I:{3:12,7:19},IA:{3:10,7:16},II:{3:10,7:17},IIA:{3:8,7:14},III:{1:12,3:24},IIIA:{1:10,3:19},IV:{7:7,28:17},V:{3:8,7:15,28:21}};
const BL_MAX={II:1,IIA:1,IV:1};
const CHEM={I:{mg:6,so3a:3,so3b:3.5,loi:3,ir:.75},IA:{mg:6,so3a:3,so3b:3.5,loi:3,ir:.75},II:{al:6,fe:6,mg:6,so3a:3,so3b:'',loi:3,ir:.75,c3a:8,sum:100},IIA:{al:6,fe:6,mg:6,so3a:3,so3b:'',loi:3,ir:.75,c3a:8,sum:100},
 III:{mg:6,so3a:3.5,so3b:4.5,loi:3,ir:.75,c3a:15},IIIA:{mg:6,so3a:3.5,so3b:4.5,loi:3,ir:.75,c3a:15},IV:{fe:6.5,mg:6,so3a:2.3,so3b:'',loi:2.5,ir:.75,c3a:7,c3s:35,c2s:40},V:{mg:6,so3a:2.3,so3b:'',loi:3,ir:.75,c3a:5,c4af2:25}};
MH.C150={STR,BL_MAX,CHEM};
MH.PRESETS={
 c191:{vicat:{name:['ASTM C150 جدول 3: زمن الشك فيكات (البدء) لا أقل من 45 دقيقة ولا أكثر من 375 دقيقة (كل الأنواع)','ASTM C150 Table 3: Vicat time of setting (initial) not less than 45 min, not more than 375 min (all types)'],src:PSRC,min:45,max:375}},
 c109:mkP(t=>({l1:STR[t][1]||'',l3:STR[t][3]||'',l7:STR[t][7]||'',l28:STR[t][28]||''})),
 c204:mkP(t=>(t==='III'||t==='IIIA')?null:{bmin:280,bany:260,bmax:BL_MAX[t]?420:'',bmaxany:BL_MAX[t]?430:''}),
 c151:{all:{name:['ASTM C150 جدول 3: تمدد الأوتوكلاف الأقصى 0.80% (كل الأنواع)','ASTM C150 Table 3: autoclave expansion max 0.80 % (all types)'],src:PSRC,lim:0.8}},
 c114:mkP(t=>({al:CHEM[t].al==null?'':CHEM[t].al,fe:CHEM[t].fe==null?'':CHEM[t].fe,mg:CHEM[t].mg,so3a:CHEM[t].so3a,so3b:CHEM[t].so3b,loi:CHEM[t].loi,ir:CHEM[t].ir,c3a:CHEM[t].c3a==null?'':CHEM[t].c3a,c3s:CHEM[t].c3s==null?'':CHEM[t].c3s,c2s:CHEM[t].c2s==null?'':CHEM[t].c2s,sum:CHEM[t].sum==null?'':CHEM[t].sum,c4af2:CHEM[t].c4af2==null?'':CHEM[t].c4af2}))
};
const SV=(o,k)=>o[k]===''||o[k]==null?'':String(o[k]);
MH.PRESET_FILL={
 c191:(k,d)=>{const p=MH.PRESETS.c191[k];if(p){d.f.lmin=String(p.min);d.f.lmax=String(p.max)}},
 c109:(k,d)=>{const p=MH.PRESETS.c109[k];if(p){d.f.l1=SV(p,'l1');d.f.l3=SV(p,'l3');d.f.l7=SV(p,'l7');d.f.l28=SV(p,'l28')}},
 c204:(k,d)=>{const p=MH.PRESETS.c204[k];if(p){d.f.bmin=SV(p,'bmin');d.f.bany=SV(p,'bany');d.f.bmax=SV(p,'bmax');d.f.bmaxany=SV(p,'bmaxany')}},
 c151:(k,d)=>{const p=MH.PRESETS.c151[k];if(p)d.f.lim=String(p.lim)},
 c114:(k,d)=>{const p=MH.PRESETS.c114[k];if(p)['al','fe','mg','so3a','so3b','loi','ir','c3a','c3s','c2s','sum','c4af2'].forEach(x=>{d.f['l_'+x]=SV(p,x)})}
};
const presetNote=(tool,d,R)=>{const k=d.f.preset;const p=k&&MH.PRESETS[tool]&&MH.PRESETS[tool][k];if(!p)return null;
 R.step('Preset limits: '+MH.MHI.tr('en',p.name)+' ('+(p.src||PSRC)+'); values are editable and the typed values below are the ones used.');return p};
const fmt=(x,n)=>ok(x)?(+x).toFixed(n==null?2:n):'—';
const r2=(x,n)=>MH.round(x,n);
const rowsOK=(d,id,cols)=>rowsOf(d,id,cols).filter(r=>!r.empty);
const presetSel=(tool)=>sel('preset',['حد مسبق من ASTM C150 (يملأ الحدود ويبقى قابلاً للتعديل)','Preset from ASTM C150 (fills the limits; stays editable)'],tool==='c191'?[['','بدون (إدخال يدوي)','None (manual entry)'],['vicat','ASTM C150 جدول 3 (فيكات)','ASTM C150 Table 3 (Vicat)']]:tool==='c151'?[['','بدون (إدخال يدوي)','None (manual entry)'],['all','ASTM C150 جدول 3 (0.80%)','ASTM C150 Table 3 (0.80 %)']]:TYPEOPTS);
const cond=(R,d,mode)=>{ // laboratory conditions: C187 5.1/5.2 (default), C191-08 9.1-9.3, C109-08 7.1/7.2
 const a=N(d.f.tair),w=N(d.f.twat),h=N(d.f.rh),m=mode||'c187';
 const rg=m==='c187'?[20,27.5]:[20,26],cl=m==='c187'?'C187 5.1':m==='c191'?'C191 9.1':'C109 7.1',cw=m==='c187'?'C187 5.1':m==='c191'?'C191 9.2':'C109 7.1',ch=m==='c187'?'C187 5.2':m==='c191'?'C191 9.3':'C109 7.2';
 if(ok(a)&&(a<rg[0]||a>rg[1]))R.warn('درجة حرارة المعمل خارج '+rg[0]+'–'+rg[1]+'°م ('+cl+')','Lab air temperature is outside '+rg[0]+'-'+rg[1]+' C ('+cl+')');
 if(ok(w)&&Math.abs(w-23)>2.0+1e-9)R.warn('درجة حرارة ماء الخلط خارج 23.0 ± 2.0°م ('+cw+')','Mixing water temperature is outside 23.0 +/- 2.0 C ('+cw+')');
 if(ok(h)&&h<50)R.warn('الرطوبة النسبية أقل من 50% ('+ch+')','Relative humidity is below 50 % ('+ch+')')};
const envF=(mode)=>{const r=mode&&mode!=='c187'?'23 ± 3':'20–27.5',rr=mode&&mode!=='c187'?'23 +/- 3':'20-27.5';return [f('tair',['حرارة المعمل ('+r+')','Lab air temperature ('+rr+')'],'°C',{}),f('twat',['حرارة ماء الخلط (23 ± 2)','Mixing water temperature (23 +/- 2)'],'°C',{}),f('rh',['الرطوبة النسبية (≥ 50)','Relative humidity (>= 50)'],'%',{min:0,max:100})]};

/* ================= C187 normal consistency ================= */
MH.def({id:'c187',grp:'c_phys',std:'ASTM C187',ed:'C187-04 text (verify against your copy)',
 verify:['الصيغ والحدود مطابقة لنص C187 (6.1، 6.3، 7.1)؛ النسبة المئوية = ماء/أسمنت × 100','Clauses and rules checked against the C187 text (6.1, 6.3, 7.1); water % = water / cement x 100'],
 name:['القوام القياسي للأسمنت','Normal consistency of hydraulic cement'],
 desc:['نسبة الماء التي تعطي اختراقاً 10 ± 1 مم لمكبس فيكات خلال 30 ثانية.','The water content that gives 10 +/- 1 mm Vicat plunger penetration in 30 s.'],
 about:['يُخلط 650 غ من الأسمنت بكميات ماء متدرجة، ويُقاس اختراق المكبس بعد 30 ثانية. المقبول: 10 ± 1 مم. القوام القياسي هو نسبة الماء إلى وزن الأسمنت الجاف.','650 g of cement is mixed with trial water contents and the plunger penetration is read after 30 s. Acceptable: 10 +/- 1 mm. Normal consistency is the water as a percentage of dry cement mass.'],
 steps:[['اخلط الأسمنت والماء ثم عبّئ الحلقة','Mix cement and water and fill the ring'],['أنزل المكبس خلال 30 ثانية من انتهاء الخلط واقرأ الاختراق بعد 30 ثانية','Release the plunger within 30 s of the end of mixing and read the penetration after 30 s'],['كرر بمحتويات ماء مختلفة حتى 10 ± 1 مم','Repeat with other water contents until 10 +/- 1 mm']],
 fields:[f('cem',['كتلة الأسمنت (C187 6.1: 650 غ)','Cement mass (C187 6.1: 650 g)'],'g',{req:1,min:1,def:'650'})].concat(envF()),
 tables:[{id:'tr',title:['المحاولات','Trials'],cols:[tcol('id',['المحاولة','Trial']),ncol('w',['ماء الخلط','Mixing water'],'g',{min:0}),ncol('s',['قراءة البداية (مم)','Start reading'],'mm',{}),ncol('e',['قراءة النهاية (مم)','End reading'],'mm',{})],rows:4}],
 calc(d,R){
  const cem=N(d.f.cem);if(!ok(cem)||cem<=0)return R.err('أدخل كتلة الأسمنت','Enter the cement mass');
  const rows=rowsOK(d,'tr',['w','s','e']);if(!rows.length)return R.err('أدخل محاولة واحدة على الأقل','Enter at least one trial');
  const out=[];
  rows.forEach(r=>{const w=N(r.raw.w),s=N(r.raw.s),e=N(r.raw.e);if(![w,s,e].every(ok)||w<=0||e>s){R.err('الصف {row}: قراءات غير منطقية','Row {row}: unrealistic readings',{row:r.i+1});return}
   const wp=w/cem*100,pen=s-e;out.push({id:r.raw.id||r.i+1,w,wp,pen});
   R.step('Trial '+(r.raw.id||r.i+1)+': water % = '+fmt(w,1)+' / '+fmt(cem,1)+' x 100 = '+fmt(wp,1)+' %;  penetration = start - end = '+fmt(s,1)+' - '+fmt(e,1)+' = '+fmt(pen,1)+' mm')});
  if(R.errors.length)return;
  cond(R,d);
  R.tab('نتائج المحاولات','Trial results',[['المحاولة','Trial'],['الماء','Water','g'],['الماء % من الأسمنت','Water % of cement','%'],['الاختراق','Penetration','mm'],['الحالة (10 ± 1)','Within 10 +/- 1']],out.map(o=>[o.id,o.w,r2(o.wp,1),o.pen,Math.abs(o.pen-10)<=1+1e-9?'✓':'—']),[0,1,1,1,0]);
  const good=out.filter(o=>Math.abs(o.pen-10)<=1+1e-9).sort((a,b)=>Math.abs(a.pen-10)-Math.abs(b.pen-10));
  const so=out.slice().sort((a,b)=>a.wp-b.wp);let interp=NaN;
  for(let i=0;i<so.length-1;i++){const a=so[i],b=so[i+1];if(a.pen<=10&&b.pen>=10&&b.pen>a.pen){interp=a.wp+(10-a.pen)*(b.wp-a.wp)/(b.pen-a.pen);break}}
  if(good.length){const g=good[0],nc=r2(g.wp,1),rep=r2(Math.round(nc*2+1e-9)/2,1);
   R.step('Normal consistency = water % of the trial closest to 10 mm = '+fmt(nc,1)+' % (C187 7.1: calculate to 0.1 %), reported to the nearest 0.5 % = '+fmt(rep,1)+' %');
   R.kpi('القوام القياسي (0.1%)','Normal consistency (0.1 %)',nc,'%',1,1).kpi('القوام القياسي المبلّغ (0.5%)','Reported value (nearest 0.5 %)',rep,'%',1,1).kpi('الاختراق المعتمد','Penetration used',g.pen,'mm',1).kpi('كتلة الماء المطلوبة لـ 650 غ','Water for 650 g paste',rep/100*650,'g',1);
   R.check('الاختراق مقابل 10 ± 1 مم (C187 6.3)','Penetration vs 10 +/- 1 mm (C187 6.3)',g.pen,9,11,'mm',1);
   R.sum={nc,rep}}
  else{R.warn('لا توجد محاولة ضمن 10 ± 1 مم: كرر بمحتوى ماء مختلف.','No trial is within 10 +/- 1 mm: repeat with another water content.');R.sum={}}
  if(ok(interp))R.note('تقدير بالاستيفاء الخطي للماء عند 10 مم تماماً: '+fmt(interp,2)+'% (للاسترشاد فقط وليس من نص C187).','Linear interpolation to exactly 10 mm: '+fmt(interp,2)+' % (guide only, not a C187 rule).');
  R.chartXY({title:MH.L('الاختراق مقابل نسبة الماء','Penetration vs water %'),xl:MH.L('الماء % من الأسمنت','Water % of cement'),yl:MH.L('الاختراق (مم)','Penetration (mm)'),series:[{pts:so.map(o=>[o.wp,o.pen]),color:'#C9A64B',dots:1,line:true}],hlines:[{y:10,color:'#35d07f'},{y:9,color:'#888',dash:1},{y:11,color:'#888',dash:1}]});
  R.note('الدقة (C187 8.1): اختباران من نفس المشغّل يجب ألا يختلفا عن 0.7 نقطة مئوية.','Precision (C187 8.1): two properly conducted tests by the same operator should agree within 0.7 percentage point.');
  R.eq('Water % = water mass / dry cement mass x 100;  penetration = start reading - end reading;  target 10 +/- 1 mm');
  R.src(SRC.c187);
  R.assumeT('كتلة الأسمنت الافتراضية 650 غ حسب C187 6.1 (نموذج معمل الإمتياز يستخدم 500 غ: عدّل الحقل إن لزم).','Default cement mass is 650 g per C187 6.1 (the Al-Imtiaz lab form uses 500 g: edit the field if you use that).');
  R.note('نتيجة حساب فقط. لا حدود قبول مضمنة غير شرط 10 ± 1 مم من المواصفة.','Calculation only. The only built-in rule is the 10 +/- 1 mm requirement from the standard.')},
 ex:{f:{cem:'650',tair:'23',twat:'23',rh:'60'},t:{tr:[{id:'1',w:'143',s:'40',e:'37'},{id:'2',w:'156',s:'40',e:'34'},{id:'3',w:'162.5',s:'40',e:'31'},{id:'4',w:'169',s:'40',e:'30'},{id:'5',w:'175.5',s:'40',e:'28'}]}}});

/* ================= C191 setting time ================= */
const IMP=[['','—','—'],['c','دائرة كاملة','Complete circle'],['n','لا دائرة كاملة','No complete circle']];
MH.def({id:'c191',grp:'c_phys',std:'ASTM C191',ed:'C191-08 text (verify against your copy)',
 verify:['معادلة الشك الابتدائي (1) والتقريب (1 دقيقة، 5 دقائق للنهائي) من نص C191 بمثال محلول','Eq (1) for initial set and the rounding rules (1 min, 5 min for final) from the C191 text with a hand-worked example'],
 name:['زمن الشك (فيكات)','Time of setting (Vicat needle)'],
 desc:['زمن الشك الابتدائي بالاستيفاء إلى اختراق 25 مم، والنهائي عند غياب الأثر الدائري الكامل.','Initial set interpolated to 25 mm penetration; final set when the needle leaves no complete circular impression.'],
 about:['الزمن يُحسب من أول تلامس بين الأسمنت والماء. أول قراءة بعد 30 دقيقة ثم كل 15 دقيقة (كل 10 دقائق للنوع III). الشك الابتدائي: E آخر قراءة > 25 مم، H أول قراءة < 25 مم، C وD اختراقاهما: t = (H−E)/(C−D) × (C−25) + E.','Time is counted from the first contact of cement and water. First reading at 30 min, then every 15 min (every 10 min for Type III). Initial set: E is the last reading above 25 mm, H the first below 25 mm, C and D their penetrations: t = (H-E)/(C-D) x (C-25) + E.'],
 steps:[['حضّر عجينة بالقوام القياسي وسجّل زمن أول تلامس','Prepare paste at normal consistency and record the time of first contact'],['اقرأ الاختراق بإبرة 1 مم بعد 30 دقيقة ثم بفواصل ثابتة','Read the penetration with the 1 mm needle at 30 min and then at fixed intervals'],['عند غياب الأثر الدائري الكامل أضف قراءتي تحقق (خلال 90 ث)','When no complete circular impression remains, add two verification readings (within 90 s)']],
 fields:[sel('type',['نوع الأسمنت (للفاصل الزمني)','Cement type (reading interval)'],[['x','أخرى: كل 15 دقيقة','Other: every 15 min'],['III','النوع III: كل 10 دقائق','Type III: every 10 min']]),
  f('t0',['زمن أول تلامس ماء/أسمنت','Time of first contact, water and cement'],'',{type:'time',req:1}),f('nc',['القوام القياسي المستخدم (اختياري)','Normal consistency used (optional)'],'%',{min:0}),
  {id:'ver',type:'check',unit:'-',label:MH.L('تمت قراءتا التحقق للشك النهائي خلال 90 ث (C191 14.3)','Two verification readings done for final set within 90 s (C191 14.3)')},
  presetSel('c191'),f('lmin',['الحد الأدنى للشك الابتدائي (اختياري)','Min initial set (optional)'],'min',{min:0}),f('lmax',['الحد الأقصى للشك الابتدائي (اختياري)','Max initial set (optional)'],'min',{min:0})].concat(envF('c191')),
 tables:[{id:'r',title:['قراءات فيكات','Vicat readings'],cols:[{id:'t',type:'time',label:MH.L('الوقت','Time')},ncol('p',['الاختراق','Penetration'],'mm',{min:0,max:40}),scol('i',['أثر الإبرة','Needle impression'],IMP)],rows:8}],
 calc(d,R){
  const t0=d.f.t0;if(!ok(MH.ptime(t0)))return R.err('أدخل زمن أول تلامس','Enter the time of first contact');
  const rows=rowsOK(d,'r',['t','p','i']);if(rows.length<2)return R.err('أدخل قراءتين على الأقل','Enter at least two readings');
  const pts=[];let bad=0;
  rows.forEach(r=>{const el=MH.dtime(t0,r.raw.t),p=N(r.raw.p);if(!ok(el)||!ok(p)){R.err('الصف {row}: الوقت والاختراق مطلوبان','Row {row}: time and penetration are required',{row:r.i+1});bad=1;return}pts.push({el,p,imp:r.raw.i||'',i:r.i})});
  if(bad)return;
  pts.sort((a,b)=>a.el-b.el);
  R.tab('القراءات','Readings',[['الوقت من التلامس','Elapsed time','min'],['الاختراق','Penetration','mm'],['الأثر','Impression']],pts.map(p=>[p.el,p.p,p.imp==='n'?'—':p.imp==='c'?'●':'']),[0,1,0]);
  R.chartXY({title:MH.L('الاختراق مقابل الزمن','Penetration vs time'),xl:MH.L('الزمن (دقيقة)','Time (min)'),yl:MH.L('الاختراق (مم)','Penetration (mm)'),series:[{pts:pts.map(p=>[p.el,p.p]),color:'#C9A64B',dots:1,line:true}],hlines:[{y:25,color:'#35d07f'}]});
  let init=NaN,first25=NaN,iex='';
  for(let i=0;i<pts.length;i++){if(pts[i].p<=25){first25=pts[i].el;break}}
  const hi=pts.findIndex(p=>p.p<25);
  if(hi===0){R.warn('أول قراءة أقل من 25 مم: لا استيفاء ممكن؛ الشك الابتدائي أبكر من أول قراءة. أعد الاختبار بقراءات أبكر.','The first reading is already below 25 mm: no interpolation is possible, initial set is earlier than the first reading. Repeat the test with earlier readings.')}
  else if(hi>0){const E=pts[hi-1],H=pts[hi];const Cc=E.p,D=H.p;
   if(Cc===25){init=E.el}else{init=(H.el-E.el)/(Cc-D)*(Cc-25)+E.el;
    iex='t = (H-E)/(C-D) x (C-25) + E = ('+H.el+'-'+E.el+')/('+fmt(Cc,1)+'-'+fmt(D,1)+') x ('+fmt(Cc,1)+'-25) + '+E.el+' = '+fmt(init,2)+' min'}
   R.step(iex||('Reading of exactly 25 mm at '+E.el+' min'));
   R.step('Initial set to the nearest 1 min (C191 11.1) = '+Math.round(init+1e-9)+' min')}
  else{const ex25=pts.find(p=>p.p===25);if(ex25)init=ex25.el;else R.warn('لم تصل أي قراءة إلى أقل من 25 مم بعد.','No reading has dropped below 25 mm yet.')}
  const initR=ok(init)?Math.round(init+1e-9):NaN;
  if(ok(initR))R.kpi('الشك الابتدائي (استيفاء إلى 25 مم)','Initial set (interpolated to 25 mm)',initR,'min',0,1).kpiT('الشك الابتدائي hh:mm','Initial set as clock time',MH.fmin((MH.ptime(t0)+initR)%1440));
  if(ok(first25))R.kpi('أول قراءة ≤ 25 مم (بدون استيفاء)','First reading <= 25 mm (no interpolation)',first25,'min',0);
  const fin=pts.find(p=>p.imp==='n');let finR=NaN;
  if(fin){finR=Math.round(fin.el/5+1e-9)*5;R.step('Final set: first reading with no complete circular impression at '+fin.el+' min; rounded to the nearest 5 min (C191 11.2) = '+finR+' min');
   R.kpi('الشك النهائي (أقرب 5 دقائق)','Final set (nearest 5 min)',finR,'min',0,1).kpiT('الشك النهائي hh:mm','Final set as clock time',MH.fmin((MH.ptime(t0)+finR)%1440));
   if(!d.f.ver)R.warn('الشك النهائي يتطلب قراءتي تحقق خلال 90 ث (C191 14.3): لم تُسجَّل.','Final set needs two verification readings within 90 s (C191 14.3): not recorded.')}
  else R.note('لم يُسجَّل بعد أثر بلا دائرة كاملة: الشك النهائي غير محدد.','No reading without a complete circular impression yet: final set is not determined.');
  const mn=d.f.lmin,mx=d.f.lmax,ps=presetNote('c191',d,R);
  if(ok(initR)&&(!blank(mn)||!blank(mx)))R.check('الشك الابتدائي مقابل الحدود','Initial set vs limits',initR,mn,mx,'min',0);
  R.note('C150-07 جدول 3 الهامش I: زمن الشك هو الشك الابتدائي حسب C191، فالحدان 45 و375 دقيقة ينطبقان على الشك الابتدائي كما هو مطبوع (النص الحرفي في النسخة الإنجليزية). تنبيه: نماذج المعمل تقارن 375 بالشك النهائي؛ راجع الإصدار المعتمد في مشروعك.','ASTM C150-07 Table 3: "Time of setting; Vicat test (I): min, not less than 45; min, not more than 375". Footnote I: "The time of setting is that described as initial setting time in Test Method C 191." So, as printed, both limits apply to the INITIAL set. Flag: the lab forms compare 375 against the FINAL set; confirm the convention in your project edition. The tool shows the limit as printed and does not change your convention.');
  if(fin&&!blank(mx))R.note('للعلم فقط: الشك النهائي '+finR+' دقيقة مقابل '+mx+' (اصطلاح نماذج المعمل، ليس حكم C150).','For information only: final set '+finR+' min against '+mx+' min (lab-form convention, not the C150 ruling).');
  const iv=d.f.type==='III'?10:15;R.assumeT('فاصل القراءة المتوقع: كل '+iv+' دقيقة بعد أول 30 دقيقة (للتحقق فقط).','Expected reading interval: every '+iv+' min after the first 30 min (informational).');
  cond(R,d,'c191');
  R.note('الدقة (C191 15.1.1): اختباران من نفس المشغّل لا يختلفان عن 34 دقيقة (ابتدائي) و56 دقيقة (نهائي).','Precision (C191 15.1.1): two tests by the same operator on similar paste should not differ by more than 34 min (initial) and 56 min (final).');
  R.eq('Initial set: t = (H-E)/(C-D) x (C-25) + E  [E = last time with penetration > 25 mm, H = first time below 25 mm, C and D their penetrations];  final set = first time with no complete circular impression, to 5 min');
  R.src(SRC.c191);R.sum={init:initR,fin:finR}},
 ex:{f:{t0:'10:30',type:'x',ver:true,tair:'23',twat:'23',rh:'60'},t:{r:[{t:'11:00',p:'40',i:'c'},{t:'11:15',p:'38',i:'c'},{t:'11:30',p:'34',i:'c'},{t:'11:45',p:'29',i:'c'},{t:'12:00',p:'22',i:'c'},{t:'12:15',p:'12',i:'c'},{t:'13:30',p:'0',i:'c'},{t:'15:20',p:'0',i:'n'}]}}});

/* ================= C109 mortar cubes ================= */
const MXT=[['port','بورتلاندي: w/c = 0.485','Portland: w/c = 0.485'],['ae','بورتلاندي بمواد جلب هواء: w/c = 0.460','Air-entraining portland: w/c = 0.460'],['oth','أسمنت آخر: السيولة 110 ± 5','Other cement: flow 110 +/- 5']];
MH.def({id:'c109',grp:'c_phys',std:'ASTM C109/C109M',ed:'C109/C109M-08 text; -01 cross-checked',
 verify:['fm = P/A، مدى مكعبات الدفعة 8.7% و7.6%، قاعدة 1.5% للمساحة: مطابقة لنص C109-08 وC109-01','fm = P/A, the 8.7 % / 7.6 % batch range rule and the 1.5 % area rule match the C109-08 and C109-01 text'],
 name:['مقاومة الضغط لمكعبات مونة الأسمنت (50 مم)','Compressive strength of cement mortar cubes (50 mm)'],
 desc:['مقاومة كل مكعب ومتوسط كل عمر مع فحص المدى المسموح بين المكعبات.','Strength per cube and the mean per age, with the permissible range check between cubes.'],
 about:['مونة 1 أسمنت : 2.75 رمل بالكتلة، w/c = 0.485 (بورتلاندي) أو 0.460 (جلب هواء). مكعبات 50 مم. المقاومة fm = P/A بالميغاباسكال، P بالنيوتن وA بالمم². يُستخدم الحجم الفعلي إذا اختلفت المساحة عن الاسمية أكثر من 1.5%.','Mortar 1 cement : 2.75 sand by mass, w/c 0.485 (portland) or 0.460 (air-entraining). 50 mm cubes. Strength fm = P/A in MPa with P in N and A in mm2. The measured area is used if it differs from nominal by more than 1.5 %.'],
 steps:[['اخلط المونة وقس السيولة وصب المكعبات','Mix the mortar, measure flow and mould the cubes'],['عالج المكعبات في الماء/الغرفة الرطبة حتى العمر المطلوب','Cure in moist closet / water to the test age'],['حمّل بمعدل 900–1800 نيوتن/ث وسجّل الحمل الأقصى','Load at 900-1800 N/s and record the maximum load']],
 fields:[sel('mix',['نوع الأسمنت للمونة','Cement for the mortar'],MXT),f('mc',['كتلة الأسمنت','Cement mass'],'g',{min:0}),f('ms',['كتلة الرمل (2.75 × الأسمنت)','Sand mass (2.75 x cement)'],'g',{min:0}),f('mw',['كتلة الماء','Water mass'],'g',{min:0}),f('flow',['السيولة','Flow'],'%',{min:0}),f('rate',['معدل التحميل المقاس (اختياري)','Measured load rate (optional)'],'N/s',{min:0}),
  presetSel('c109'),f('l1',['الحد الأدنى يوم 1 (اختياري)','Min 1 day (optional)'],'MPa',{min:0}),f('l3',['الحد الأدنى 3 أيام','Min 3 days'],'MPa',{min:0}),f('l7',['الحد الأدنى 7 أيام','Min 7 days'],'MPa',{min:0}),f('l28',['الحد الأدنى 28 يوماً','Min 28 days'],'MPa',{min:0})].concat(envF('c109')),
 tables:[{id:'c',title:['المكعبات','Cubes'],cols:[tcol('id',['المكعب','Cube']),ncol('age',['العمر','Age'],'day',{min:0}),ncol('a',['البعد 1 (50 اسمي)','Dimension 1 (nominal 50)'],'mm',{min:0}),ncol('b',['البعد 2 (50 اسمي)','Dimension 2 (nominal 50)'],'mm',{min:0}),ncol('P',['الحمل الأقصى','Maximum load'],'kN',{min:0})],rows:6}],
 calc(d,R){
  const rows=rowsOK(d,'c',['age','P']);if(!rows.length)return R.err('أدخل مكعباً واحداً على الأقل','Enter at least one cube');
  const mc=N(d.f.mc),ms=N(d.f.ms),mw=N(d.f.mw);
  if(ok(mc)&&ok(mw)&&mc>0){const wc=mw/mc;const req=d.f.mix==='port'?0.485:d.f.mix==='ae'?0.46:NaN;
   R.step('w/c = '+fmt(mw,1)+' / '+fmt(mc,1)+' = '+fmt(wc,3));R.kpi('w/c','w/c',wc,'',3);
   if(ok(req)){R.step('Required w/c (C109 10.1.1) = '+req);if(Math.abs(wc-req)>0.005)R.warn('w/c يبتعد عن '+req+' (C109 10.1.1).','w/c differs from '+req+' (C109 10.1.1).')}
   if(ok(ms)){const ra=ms/mc;R.step('Sand : cement = '+fmt(ms,1)+' / '+fmt(mc,1)+' = '+fmt(ra,3)+' (C109 10.1.1: 2.75)');if(Math.abs(ra-2.75)>0.02)R.warn('نسبة الرمل للأسمنت تبتعد عن 2.75.','Sand to cement ratio differs from 2.75.')}}
  const fl=N(d.f.flow);if(ok(fl)){R.kpi('السيولة','Flow',fl,'%',0);if(d.f.mix==='oth'&&Math.abs(fl-110)>5)R.warn('السيولة خارج 110 ± 5.','Flow is outside 110 +/- 5.')}
  const rt=N(d.f.rate);if(ok(rt)&&(rt<900||rt>1800))R.warn('معدل التحميل خارج 900–1800 نيوتن/ث (C109 10.6.3).','Load rate is outside 900-1800 N/s (C109 10.6.3).');
  const cubes=[];let bad=0;
  rows.forEach(r=>{const age=N(r.raw.age),P=N(r.raw.P)*1000;let a=N(r.raw.a),b=N(r.raw.b);if(!ok(a))a=50;if(!ok(b))b=50;
   if(!(a>0&&b>0)){R.err('الصف {row}: أبعاد المكعب يجب أن تكون أكبر من صفر','Row {row}: cube dimensions must be greater than zero',{row:r.i+1});bad=1;return}
   if(ok(age)&&age<=0){R.err('الصف {row}: العمر يجب أن يكون أكبر من صفر','Row {row}: age must be greater than zero',{row:r.i+1});bad=1;return}
   if(!ok(age)||!ok(P)||P<=0){R.err('الصف {row}: العمر والحمل مطلوبان','Row {row}: age and load are required',{row:r.i+1});bad=1;return}
   const A=a*b,dev=Math.abs(A-2500)/2500*100,Au=dev>1.5?A:2500,fm=P/Au;
   cubes.push({id:r.raw.id||r.i+1,age,A,Au,fm,dev,P});
   R.step('Cube '+(r.raw.id||r.i+1)+': A = '+fmt(a,2)+' x '+fmt(b,2)+' = '+fmt(A,1)+' mm2 ('+fmt(dev,2)+' % from 2500)'+(dev>1.5?' -> actual area used':' -> nominal 2500 mm2 used')+';  fm = P/A = '+fmt(P,0)+' N / '+fmt(Au,1)+' = '+fmt(fm,2)+' MPa')});
  if(bad)return;
  R.tab('نتائج المكعبات','Cube results',[['المكعب','Cube'],['العمر','Age','day'],['المساحة','Area','mm²'],['المساحة المستخدمة','Area used','mm²'],['الحمل','Load','kN'],['المقاومة','Strength','MPa']],cubes.map(c=>[c.id,c.age,c.A,c.Au,c.P/1000,c.fm]),[0,0,1,1,2,2]);
  const ages=[...new Set(cubes.map(c=>c.age))].sort((a,b)=>a-b),lim={1:d.f.l1,3:d.f.l3,7:d.f.l7,28:d.f.l28},summ=[],pts=[];
  ages.forEach(age=>{let g=cubes.filter(c=>c.age===age).map(c=>c.fm),n=g.length;pts.push(...g.map(v=>[age,v]));
   if(n<2){R.warn('العمر {age} يوم: مكعب واحد فقط؛ C109 13.2 يتطلب 2 أو 3 مكعبات.','Age {age} d: one cube only; C109 13.2 expects 2 or 3 cubes.',{age});summ.push([age,n,g[0],g[0],'—','1 cube']);return}
   if(n>3){R.warn('العمر {age} يوم: أكثر من 3 مكعبات؛ قاعدة المدى في C109 معرّفة لمكعبين أو ثلاثة فقط.','Age {age} d: more than 3 cubes; the C109 range rule is defined for 2 or 3 cubes only.',{age});const m=mean(g);summ.push([age,n,m,m,'—','not evaluated']);return}
   let m=mean(g),rg=(Math.max(...g)-Math.min(...g))/m*100,lm=n===3?8.7:7.6,st='OK';
   R.step('Age '+age+' d: mean = '+fmt(m,3)+' MPa, range = (max - min)/mean = '+fmt(rg,2)+' % vs '+lm+' % limit (C109 13.2, '+n+' cubes)');
   if(rg>lm){if(n===3){const far=g.map((v,i)=>[Math.abs(v-m),i]).sort((a,b)=>b[0]-a[0])[0][1];const keep=g.filter((v,i)=>i!==far),m2=mean(keep),rg2=Math.abs(keep[0]-keep[1])/m2*100;
     R.step('Range exceeds 8.7 %: discard the cube furthest from the mean ('+fmt(g[far],2)+' MPa); remaining two: mean = '+fmt(m2,3)+', range = '+fmt(rg2,2)+' % vs 7.6 % (C109 13.3)');
     if(rg2>7.6){st='RETEST';R.warn('العمر {age} يوم: المدى يتجاوز الحد حتى بعد استبعاد مكعب: أعد الاختبار.','Age {age} d: range still exceeds the limit after discarding one cube: retest.',{age});summ.push([age,n,m,NaN,rg,'retest']);return}
     m=m2;n=2;st='1 discarded';R.warn('العمر {age} يوم: استُبعد مكعب (C109 13.3).','Age {age} d: one cube discarded (C109 13.3).',{age})}
    else{st='RETEST';R.warn('العمر {age} يوم: مدى المكعبين يتجاوز 7.6%: أعد الاختبار.','Age {age} d: two-cube range exceeds 7.6 %: retest.',{age});summ.push([age,n,m,NaN,rg,'retest']);return}}
   const rep=r2(m,1);summ.push([age,n,m,rep,rg,st]);
   R.kpi('متوسط '+age+' يوم (0.1)','Mean '+age+' d (0.1 MPa)',rep,'MPa',1,1);
   if(!blank(lim[age]))R.check('المقاومة '+age+' يوم مقابل الحد الأدنى','Strength '+age+' d vs minimum',rep,lim[age],'','MPa',1)});
  R.tab('متوسط كل عمر','Mean per age',[['العمر','Age','day'],['عدد المكعبات','Cubes'],['المتوسط (غير مقرّب)','Mean (unrounded)','MPa'],['المبلّغ (0.1)','Reported (0.1)','MPa'],['المدى %','Range %','%'],['الحالة','Status']],summ,[0,0,3,1,2,0]);
  cond(R,d,'c109');
  {const rr=summ.filter(x=>ok(x[3])).sort((a,b)=>a[0]-b[0]);if(d.f.preset)for(let q=1;q<rr.length;q++)if(rr[q][3]<rr[q-1][3])R.warn('جدول C150 3 هامش G: المقاومة عند أي عمر يجب ألا تقل عن عمر سابق (العمر '+rr[q][0]+' يوم أقل من '+rr[q-1][0]+' يوم).','C150 Table 3 footnote G: strength at any age shall be not less than at any previous age (age '+rr[q][0]+' d is below age '+rr[q-1][0]+' d).')}
  R.note('تفاوت زمن الكسر المسموح (C109 10.6.1): 24 ساعة ± 0.5 ساعة، 3 أيام ± 1 ساعة، 7 أيام ± 3 ساعات، 28 يوماً ± 12 ساعة. للأنواع II وIIA حدود اختيارية أقل (جدول C150 3 هامش H): 3 أيام 7.0 / 6.0 و7 أيام 12.0 / 9.0 ميغاباسكال عند طلب حرارة الإماهة.','Permissible test-age tolerance (C109 10.6.1): 24 h +/- 0.5 h, 3 d +/- 1 h, 7 d +/- 3 h, 28 d +/- 12 h. Types II and IIA have optional lower limits when a heat-of-hydration limit is specified (C150 Table 3 footnote H): 3 d 7.0 / 6.0 and 7 d 12.0 / 9.0 MPa. The presets hold the primary values.');
  const ps=presetNote('c109',d,R);
  R.chartXY({title:MH.L('المقاومة مقابل العمر','Strength vs age'),xl:MH.L('العمر (يوم)','Age (days)'),yl:MH.L('المقاومة (ميغاباسكال)','Strength (MPa)'),series:[{pts:pts,color:'#8a8a8a',dots:1},{pts:summ.filter(s=>ok(s[3])).map(s=>[s[0],s[3]]),color:'#C9A64B',dots:1,line:true}],hlines:[]});
  R.eq('fm = P / A  (MPa, P in N, A in mm2);  range % = (max - min)/mean x 100 <= 8.7 % (3 cubes) or 7.6 % (2 cubes)');
  R.src(SRC.c109);R.src(SRC.c150);
  R.assumeT('الحمل بالكيلونيوتن ويُحوَّل إلى نيوتن (× 1000). نموذج معمل الإمتياز يضرب kN × 0.408 وهو ثابت يعتمد على kgf ويزيد النتيجة 2% (المقاومة = kN × 0.400 لمكعب 2500 مم²).','Load is entered in kN and converted to N (x 1000). The Al-Imtiaz lab form multiplies kN x 0.408, a kgf-based constant that raises the result by 2 % (strength = kN x 0.400 for a 2500 mm2 cube).');
  R.note('لا حدود قبول مضمنة: تُملأ الحدود الدنيا من حد مسبق C150 أو يدوياً.','No built-in limits: the minimum limits come from a C150 preset or manual entry.');
  R.sum={ages:summ.map(s=>({age:s[0],rep:s[3]}))}},
 ex:{f:{mix:'port',mc:'500',ms:'1375',mw:'242',flow:'108',rate:'1200',preset:'I',l3:'12',l7:'19'},t:{c:[{id:'A1',age:'3',a:'50',b:'50',P:'30.0'},{id:'A2',age:'3',a:'50',b:'50',P:'30.5'},{id:'A3',age:'3',a:'50',b:'50',P:'31.0'},{id:'B1',age:'7',a:'50',b:'50',P:'50.0'},{id:'B2',age:'7',a:'50',b:'50',P:'49.0'},{id:'B3',age:'7',a:'50',b:'50',P:'43.0'}]}}});

/* ================= C204 Blaine ================= */
const HG=[[18,13.55,17.98],[20,13.55,18.08],[22,13.54,18.18],[24,13.54,18.28],[26,13.53,18.37],[28,13.53,18.47],[30,13.52,18.57],[32,13.52,18.67],[34,13.51,18.76]];
MH.C204T=HG;
const hgD=T=>MH.lin(HG.map(x=>[x[0],x[1]]),T),eta=T=>MH.lin(HG.map(x=>[x[0],x[2]]),T);
MH.def({id:'c204',grp:'c_phys',std:'ASTM C204',ed:'C204-07 text (verify against your copy)',
 verify:['المعادلات 3–8 قُرئت من صفحة المواصفة نفسها (صورة الصفحة) والجدول 1 للزوجة؛ مثال محلول مستقل','Equations 3-8 were read from the page image of the standard itself, Table 1 for viscosity; independent worked example'],
 name:['النعومة بنفاذية الهواء (بلين)','Fineness by air permeability (Blaine)'],
 desc:['السطح النوعي S بالمتر²/كغ من زمن انخفاض المانومتر، مع معايرة بعينة قياسية.','Specific surface S in m2/kg from the manometer time of flow, calibrated against a standard sample.'],
 about:['S = Ss·√T/√Ts (معادلة 3) عند نفس المسامية والحرارة (±3°م). المعادلات 4–8 تضيف لزوجة الهواء η والمسامية e وكثافة العينة ρ. القيم: b = 0.9، ρ = 3.15 للبورتلاندي، المسامية 0.500 ± 0.005.','S = Ss x sqrt(T)/sqrt(Ts) (eq 3) at the same porosity and temperature (+/- 3 C). Eq 4-8 add air viscosity eta, porosity e and sample density rho. Values: b = 0.9, rho = 3.15 for portland, porosity 0.500 +/- 0.005.'],
 steps:[['عاير الجهاز بعينة قياسية: Ss وTs','Calibrate with the standard sample: Ss and Ts'],['حضّر طبقة بمسامية 0.500 بكتلة W = ρV(1−e)','Prepare a bed of porosity 0.500 with mass W = rho V (1 - e)'],['قس زمن المانومتر T والحرارة','Measure the manometer time T and the temperature']],
 fields:[f('Ss',['السطح النوعي للعينة القياسية Ss','Standard sample specific surface Ss'],'m²/kg',{req:1,min:1}),f('Ts',['زمن العينة القياسية Ts','Standard sample time Ts'],'s',{req:1,min:0.1}),f('tTs',['حرارة معايرة العينة القياسية','Standard sample test temperature'],'°C',{req:1,min:18,max:34}),f('es',['مسامية العينة القياسية es','Standard sample porosity es'],'',{def:'0.500',min:0.3,max:0.7}),f('rhos',['كثافة العينة القياسية ρs','Standard sample density rho_s'],'Mg/m³',{def:'3.15',min:2,max:4}),
  f('rho',['كثافة العينة ρ (بورتلاندي 3.15)','Test sample density rho (portland 3.15)'],'Mg/m³',{def:'3.15',min:2,max:4}),f('e',['مسامية طبقة العينة e (0.500 ± 0.005)','Test bed porosity e (0.500 +/- 0.005)'],'',{def:'0.500',min:0.3,max:0.7}),
  f('WA',['كتلة الزئبق مع الخلية WA (اختياري)','Mercury mass, full cell WA (optional)'],'g',{min:0}),f('WB',['كتلة الزئبق بالطبقة WB (اختياري)','Mercury mass with bed WB (optional)'],'g',{min:0}),f('tHg',['حرارة الزئبق (اختياري)','Mercury temperature (optional)'],'°C',{min:18,max:34}),
  presetSel('c204'),f('bmin',['الحد الأدنى للمتوسط (اختياري)','Min average (optional)'],'m²/kg',{min:0}),f('bany',['الحد الأدنى لعينة واحدة','Min any one sample'],'m²/kg',{min:0}),f('bmax',['الحد الأقصى للمتوسط','Max average'],'m²/kg',{min:0}),f('bmaxany',['الحد الأقصى لعينة واحدة','Max any one sample'],'m²/kg',{min:0})],
 tables:[{id:'r',title:['اختبارات النفاذية','Permeability tests'],cols:[tcol('id',['الاختبار','Test']),ncol('T',['زمن المانومتر T','Manometer time T'],'s',{min:0.1}),ncol('tt',['الحرارة','Temperature'],'°C',{min:18,max:34})],rows:2}],
 calc(d,R){
  const Ss=N(d.f.Ss),Ts=N(d.f.Ts),tTs=N(d.f.tTs),es=N(d.f.es),rs=N(d.f.rhos),rho=N(d.f.rho),e=N(d.f.e),b=0.9;
  if(![Ss,Ts,tTs,es,rs,rho,e].every(ok))return R.err('أكمل بيانات المعايرة والعينة','Complete the calibration and sample data');
  const rows=rowsOK(d,'r',['T','tt']);if(!rows.length)return R.err('أدخل اختباراً واحداً على الأقل','Enter at least one test');
  if(Math.abs(e-0.5)>0.005+1e-9)R.warn('مسامية الطبقة خارج 0.500 ± 0.005 (المسامية 0.530 ± 0.005 للنوع III الناعم جداً).','Bed porosity is outside 0.500 +/- 0.005 (0.530 +/- 0.005 is allowed for very fine Type III).');
  if(Math.abs(e-0.5)>0.02&&Math.abs(e-0.53)>0.005+1e-9)R.warn('المسامية بعيدة عن القيم المرجعية.','Porosity is far from the reference values.');
  const WA=N(d.f.WA),WB=N(d.f.WB),tH=N(d.f.tHg);
  if(ok(WA)&&ok(WB)&&ok(tH)){const D=hgD(tH),V=(WA-WB)/D;if(ok(D)&&V>0){const W=rho*V*(1-e);R.step('Bulk volume V = (WA - WB)/D = ('+fmt(WA,3)+' - '+fmt(WB,3)+')/'+fmt(D,3)+' = '+fmt(V,3)+' cm3 (to 0.005 cm3);  sample mass W = rho V (1 - e) = '+fmt(rho,2)+' x '+fmt(V,3)+' x '+fmt(1-e,3)+' = '+fmt(W,3)+' g');R.kpi('الحجم الكلي V','Bulk volume V',V,'cm³',3).kpi('كتلة العينة W = ρV(1−e)','Sample mass W = rho V (1 - e)',W,'g',3)}}
  const out=[];let bad=0,eqno=0;
  rows.forEach(r=>{const T=N(r.raw.T),tt=N(r.raw.tt);if(!ok(T)||!ok(tt)){R.err('الصف {row}: الزمن والحرارة مطلوبان','Row {row}: time and temperature are required',{row:r.i+1});bad=1;return}
   const useEta=Math.abs(tt-tTs)>3+1e-9,sameE=Math.abs(e-es)<1e-12,sameR=Math.abs(rho-rs)<1e-12;
   const en=eta(tt),ens=eta(tTs);
   let S=Ss*Math.sqrt(T)/Math.sqrt(Ts);let ex='eq 3: S = Ss sqrt(T) / sqrt(Ts)';
   if(useEta){S*=Math.sqrt(ens)/Math.sqrt(en);ex='eq 4: S = Ss sqrt(T) sqrt(eta_s) / (sqrt(Ts) sqrt(eta))'}
   if(!sameE){S*=(b-es)*Math.sqrt(e*e*e)/(Math.sqrt(es*es*es)*(b-e));ex=(useEta?'eq 6':'eq 5')+' (porosity differs)'}
   if(!sameR){S*=(rs/rho);ex=(useEta?'eq 8':'eq 7')+' (density'+(sameE?'':' and porosity')+' differ)'}
   eqno=ex;out.push({id:r.raw.id||r.i+1,T,tt,S,ex});
   R.step('Test '+(r.raw.id||r.i+1)+': '+ex+';  T = '+fmt(T,1)+' s at '+fmt(tt,1)+' C'+(useEta?' (eta_s = '+fmt(ens,2)+', eta = '+fmt(en,2)+' uPa.s from Table 1)':' (temperature within 3 C of the calibration: viscosity ratio omitted)')+' -> S = '+fmt(S,1)+' m2/kg')});
  if(bad)return;
  R.tab('النتائج','Results',[['الاختبار','Test'],['T','T','s'],['الحرارة','Temp','°C'],['S','S','m²/kg'],['S','S','cm²/g']],out.map(o=>[o.id,o.T,o.tt,o.S,o.S*10]),[0,1,1,1,0]);
  let S=out[0].S;
  if(out.length>=2){const a=out[0].S,b2=out[1].S,df=Math.abs(a-b2)/mean([a,b2])*100;S=mean(out.map(o=>o.S));
   R.step('Two tests: difference = '+fmt(df,2)+' % of their mean. C204 7.1: for portland cements report a single determination on a single bed. C204 7.2 (very high fineness materials): report the average of two tests only if they agree within 2 %. Single-operator precision (8.1): two tests should not differ by more than 3.4 % of their average.');
   if(df>2)R.warn('الاختباران يختلفان أكثر من 2% (C204 7.2): للمواد شديدة النعومة تُهمل القيمتان ويُعاد الاختبار.','The two tests differ by more than 2 % (C204 7.2: for very high fineness materials, discard both and repeat).');
   if(df>3.4)R.warn('الفرق يتجاوز 3.4% من المتوسط (حد دقة المشغّل الواحد، C204 8.1).','The difference exceeds 3.4 % of the average (single-operator precision limit, C204 8.1).')}
  const Sr=Math.round(S+1e-9);
  R.step('Rounding (C204 6.3): cm2/g to the nearest 10 units, m2/kg to the nearest unit: S = '+fmt(S,2)+' m2/kg -> '+Sr+' m2/kg = '+(Sr*10)+' cm2/g');
  R.kpi('S غير مقرّب','S unrounded',S,'m²/kg',2).kpi('السطح النوعي S (أقرب 1)','Specific surface S (reported)',Sr,'m²/kg',0,1).kpi('السطح النوعي (أقرب 10)','Specific surface (reported)',Sr*10,'cm²/g',0);
  const ps=presetNote('c204',d,R);
  if(!blank(d.f.bmin)||!blank(d.f.bmax))R.check('S (متوسط) مقابل الحدود','S (average) vs limits',Sr,d.f.bmin,d.f.bmax,'m²/kg',0);
  if(!blank(d.f.bany)||!blank(d.f.bmaxany))R.check('S (عينة واحدة) مقابل الحدود','S (any one sample) vs limits',Sr,d.f.bany,d.f.bmaxany,'m²/kg',0);
  R.note('جدول C150 3 هامش F: حدا النعومة الأقصى (متوسط وعينة واحدة) للأنواع II وIIA لا يسريان إذا كان C3S + 4.75 C3A ≤ 90 (احسبه في أداة C114).','C150 Table 3 footnote F: the maximum fineness limits (average and single sample) for Types II and IIA do not apply if C3S + 4.75 C3A is 90 or less (compute it in the C114 tool).');
  R.note('المعايرة (C204 4.6.3): ثلاث قياسات على الأقل لكل من ثلاث طبقات منفصلة من العينة القياسية.','Calibration (C204 4.6.3): at least three time-of-flow determinations on each of three separately prepared beds of the standard sample.');
  R.eq('Eq 3: S = Ss sqrt(T)/sqrt(Ts);  Eq 4 adds sqrt(eta_s)/sqrt(eta);  Eq 5-8 add (b-es) sqrt(e^3) / (sqrt(es^3)(b-e)) and rho_s/rho;  b = 0.9;  W = rho V (1-e);  V = (WA-WB)/D');
  R.src(SRC.c204);R.src(SRC.c150);
  R.assumeT('اللزوجة من الجدول 1 مع استيفاء خطي بين درجات الحرارة (كل 2°م). لا تُستخدم اللزوجة إذا كان فرق الحرارة 3°م أو أقل (معادلة 3).','Viscosity from Table 1 with linear interpolation between its 2 C steps. Viscosity is omitted when the temperature difference is 3 C or less (eq 3).');
  R.note('المتوسطات من خمس عينات متتالية؛ هذه الأداة تحسب اختباراً واحداً أو اثنين.','The C150 average limits apply to the last five consecutive samples; this tool computes one or two tests.');
  R.sum={S}},
 ex:{f:{Ss:'382',Ts:'62',tTs:'22',es:'0.500',rhos:'3.15',rho:'3.15',e:'0.500',WA:'55.0',WB:'44.0',tHg:'22',preset:'II',bmin:'280',bany:'260',bmax:'420',bmaxany:'430'},t:{r:[{id:'1',T:'58',tt:'23'},{id:'2',T:'58.5',tt:'23'}]}}});

/* ================= C151 autoclave ================= */
MH.def({id:'c151',grp:'c_phys',std:'ASTM C151/C151M',ed:'C151/C151M text (verify against your copy)',
 verify:['التمدد = تغير القراءة ÷ الطول الفعال × 100 بدقة 0.01% (C151 12.1) ومثال محلول','Expansion = change in reading / effective gage length x 100 to 0.01 % (C151 12.1) with a worked example'],
 name:['تمدد الأوتوكلاف','Autoclave expansion'],
 desc:['تغير طول منشورات العجينة القياسية بعد الأوتوكلاف كنسبة من الطول الفعال.','Length change of normal-consistency paste bars after autoclaving, as a percentage of the effective gage length.'],
 about:['تُصب منشورات من عجينة بالقوام القياسي (650 غ أسمنت)، تُقاس بعد 24 ساعة، تُوضع في الأوتوكلاف (2 ± 0.07 ميغاباسكال لثلاث ساعات على الأقل) ثم تُقاس ثانية. التمدد % = (القراءة بعد − القراءة قبل) / الطول الفعال × 100، والإشارة السالبة انكماش.','Bars of normal-consistency paste (650 g cement) are measured at 24 h, autoclaved (2 +/- 0.07 MPa for at least 3 h) and measured again. Expansion % = (reading after - reading before) / effective gage length x 100; a minus sign is a contraction.'],
 steps:[['اصنع المنشورات بالقوام القياسي وعالجها 24 ساعة','Mould bars at normal consistency and cure 24 h'],['اقرأ طول كل منشور قبل الأوتوكلاف','Take the comparator reading of each bar before autoclaving'],['أوتوكلاف 2 ميغاباسكال لا أقل من 3 ساعات ثم اقرأ بعد التبريد','Autoclave at 2 MPa for at least 3 h, cool, and read again']],
 fields:[f('G',['الطول الفعال للقياس (250 مم = 10 بوصة حسب C490: يُراجَع على جهازك)','Effective gage length (250 mm = 10 in. per C490: confirm on your comparator)'],'mm',{req:1,def:'250',min:1}),f('cem',['كتلة الأسمنت (650 غ)','Cement mass (650 g)'],'g',{def:'650',min:1}),f('wp',['ماء القوام القياسي','Normal consistency water'],'%',{min:0}),f('pr',['ضغط البخار (2 ± 0.07)','Steam pressure (2 +/- 0.07)'],'MPa',{min:0}),f('tup',['زمن رفع الضغط إلى 2 ميغاباسكال (45–75 دقيقة)','Time to reach 2 MPa (45-75 min)'],'min',{min:0}),f('tcool',['زمن التبريد إلى أقل من 0.07 ميغاباسكال (≤ 90 دقيقة)','Cooling time to below 0.07 MPa (<= 90 min)'],'min',{min:0}),f('hr',['زمن الضغط (≥ 3 ساعات)','Time at pressure (>= 3 h)'],'h',{min:0}),presetSel('c151'),f('lim',['الحد الأقصى للتمدد (اختياري)','Max expansion (optional)'],'%',{min:0})],
 tables:[{id:'b',title:['المنشورات','Bars'],cols:[tcol('id',['المنشور','Bar']),ncol('l0',['القراءة قبل الأوتوكلاف','Reading before'],'mm',{}),ncol('l1',['القراءة بعد الأوتوكلاف','Reading after'],'mm',{})],rows:2}],
 calc(d,R){
  const G=N(d.f.G);if(!ok(G)||G<=0)return R.err('أدخل الطول الفعال','Enter the effective gage length');
  const rows=rowsOK(d,'b',['l0','l1']);if(!rows.length)return R.err('أدخل منشوراً واحداً على الأقل','Enter at least one bar');
  const out=[];let bad=0;
  rows.forEach(r=>{const a=N(r.raw.l0),b=N(r.raw.l1);if(!ok(a)||!ok(b)){R.err('الصف {row}: القراءتان مطلوبتان','Row {row}: both readings are required',{row:r.i+1});bad=1;return}
   const x=(b-a)/G*100;out.push({id:r.raw.id||r.i+1,a,b,x});R.step('Bar '+(r.raw.id||r.i+1)+': expansion = (L1 - L0)/G x 100 = ('+fmt(b,3)+' - '+fmt(a,3)+')/'+fmt(G,1)+' x 100 = '+fmt(x,3)+' % -> '+fmt(r2(x,2),2)+' %')});
  if(bad)return;
  R.tab('النتائج','Results',[['المنشور','Bar'],['قبل','Before','mm'],['بعد','After','mm'],['التمدد (0.01%)','Expansion (0.01 %)','%']],out.map(o=>[o.id,o.a,o.b,r2(o.x,2)]),[0,3,3,2]);
  const xs=out.map(o=>o.x),m=mean(xs),rep=r2(m,2);
  R.kpi('متوسط التمدد (0.01%)','Mean expansion (0.01 %)',rep,'%',2,1);
  if(xs.length>1){const rg=Math.max(...xs)-Math.min(...xs);R.step('Range between bars = '+fmt(rg,3)+' % (C151 13.1 single-operator difference limit 0.07 %)');if(rg>0.07+1e-9)R.warn('الفرق بين المنشورات يتجاوز 0.07%. حد C151 13.1 معرّف لاختبارين من نفس المشغّل على خلطات متشابهة، فهو مؤشر فقط لمنشورات الخلطة الواحدة.','The range between bars exceeds 0.07 %. C151 13.1 defines 0.07 % for two tests by one operator on similar batches, so for bars of one batch it is an indicator only.')}
  const pr=N(d.f.pr),hr=N(d.f.hr);if(ok(pr)&&Math.abs(pr-2)>0.07+1e-9)R.warn('ضغط البخار خارج 2 ± 0.07 ميغاباسكال.','Steam pressure is outside 2 +/- 0.07 MPa.');if(ok(hr)&&hr<3)R.warn('زمن الضغط أقل من 3 ساعات.','Time at pressure is below 3 h.');
  const tu=N(d.f.tup),tc=N(d.f.tcool);if(ok(tu)&&(tu<45||tu>75))R.warn('زمن رفع الضغط خارج 45–75 دقيقة (C151 apparatus section, 11.1).','Time to reach 2 MPa is outside 45-75 min (C151 apparatus section, 11.1).');if(ok(tc)&&tc>90)R.warn('زمن التبريد أطول من 1.5 ساعة (C151 11.1).','Cooling time is longer than 1.5 h (C151 11.1).');
  const ps=presetNote('c151',d,R);if(!blank(d.f.lim))R.check('التمدد مقابل الحد الأقصى','Expansion vs maximum',rep,'',d.f.lim,'%',2);
  R.eq('Autoclave expansion % = (L1 - L0) / effective gage length x 100, to 0.01 %; a decrease in length is shown with a minus sign');
  R.src(SRC.c151);R.src(SRC.c150);
  R.assumeT('الطول الفعال الافتراضي 250 مم من C490 (غير مذكور في نص C151): تأكد من مقياس الجهاز. مستوى التحقق: قيد مراجعة الخبير.','Default effective gage length 250 mm comes from C490 (it is not stated in the C151 text): confirm on your comparator. Verification level: pending expert review.');
  R.sum={rep}},
 ex:{f:{G:'250',cem:'650',wp:'26',pr:'2.0',hr:'3.2',preset:'all',lim:'0.8'},t:{b:[{id:'1',l0:'10.000',l1:'10.175'},{id:'2',l0:'9.980',l1:'10.105'}]}}});

/* ================= C188 density of hydraulic cement (Le Chatelier flask) - READY FOR REVIEW, not approved =================
   Source: ASTM C188-95 (Reapproved 2003) text supplied by the owner (Dec 6, 2026). Nothing here is taken from memory:
   clauses are cited. Items the text does not give are flagged "needs verification" and are not computed. */
MH.C188={MIN_G:0.05,PORTLAND_G:64,INIT:[0,1],FINAL:[18,24],DT:0.2,REPEAT:0.03,MULTI:0.10,SD1:0.012,SD2:0.037,WATER:1,DEC:3,ROUND:0.01,
 TEMPCORR:'needs verification'};
SRC.c188='ASTM C188-95 (2003) text: 3.1.2 neck graduated 0-1 and 18-24 mL in 0.1 mL, 3.2 kerosine/naphtha density > 0.73 g/mL at 23 +/- 2 C, 4.2 first reading between 0 and 1 mL, 4.3 cement weighed to 0.05 g (about 64 g portland), 4.4 flask temperature variation <= 0.2 C between readings, 5.1-5.2 density = mass / displaced volume, Notes 4-6, 6.1 single-operator limit 0.03, 6.2 multilaboratory limit 0.10.';
SRC.c188paper='Supplementary (not the standard): M. A. Helsel, C. F. Ferraris, D. P. Bentz, NIST, Comparative study of methods to measure the density of cementitious powders (13 pp, author manuscript; discusses C188-14, kerosene vs alcohol, helium pycnometry).';
/* ================= C188 density of hydraulic cement ================= */
MH.def({id:'c188',grp:'c_phys',std:'ASTM C188',ed:'C188-95 (2003) text (ready for review: not approved)',status:'rev',
 verify:['جاهزة للمراجعة وليست معتمدة. المعادلة والخطوات من نص C188-95 (2003) المرفوع فقط (5.1، 5.2، الملاحظات 4 إلى 6)؛ معامل تصحيح الحرارة غير موجود في النص: «تحتاج تحقق»','Ready for review, not approved. Equation and steps come only from the supplied C188-95 (2003) text (5.1, 5.2, Notes 4-6); the temperature correction factor is not in that text: "needs verification"'],
 name:['كثافة الأسمنت (قارورة لو شاتيليه)','Density of hydraulic cement (Le Chatelier flask)'],
 desc:['كتلة الأسمنت مقسومة على حجم السائل المزاح في قارورة لو شاتيليه، والوزن النوعي للأسمنت.','Mass of cement divided by the volume of liquid it displaces in a Le Chatelier flask, and the specific gravity.'],
 about:['تُملأ القارورة بكيروسين خالٍ من الماء أو نافثا حتى نقطة بين 0 و1 مل، وتُسجل القراءة الأولى بعد غمر القارورة في حمام مائي ثابت الحرارة. يُضاف نحو 64 غ من الأسمنت البورتلاندي (بدقة 0.05 غ) على دفعات صغيرة، وتُدار القارورة حتى تزول الفقاعات، ثم تُؤخذ القراءة النهائية في الحمام نفسه بحيث لا يتغير الفرق في حرارة القارورة أكثر من 0.2°م بين القراءتين. الكثافة = الكتلة ÷ الحجم المزاح، والوزن النوعي = الكثافة ÷ كثافة الماء (1 عند 4°م). معامل تصحيح الحرارة غير مذكور في نص C188: تحتاج تحقق.','The flask is filled with water-free kerosine or naphtha to a point between 0 and 1 mL and the first reading is taken after immersion in a constant-temperature bath. About 64 g of portland cement (weighed to 0.05 g) is added in small increments and the flask is rolled until no more air rises; the final reading is taken in the same bath so the flask temperature differs by no more than 0.2 C between readings. Density = mass / displaced volume; specific gravity = density / density of water (1 at 4 C). A temperature correction factor is not given in the C188 text: needs verification.'],
 steps:[['املأ القارورة بالسائل حتى نقطة بين 0 و1 مل (C188 4.2)','Fill the flask with the liquid to a point between 0 and 1 mL (C188 4.2)'],['اغمر في الحمام المائي وسجل القراءة الأولى (4.2، 4.4)','Immerse in the water bath and record the first reading (4.2, 4.4)'],['أضف نحو 64 غ أسمنت بدقة 0.05 غ على دفعات صغيرة (4.3)','Add about 64 g cement weighed to 0.05 g in small increments (4.3)'],['أزل الفقاعات بالتدوير ثم اغمر وسجل القراءة النهائية (4.3، 4.4)','Remove air by rolling, immerse and record the final reading (4.3, 4.4)'],['الكثافة = الكتلة ÷ (القراءة النهائية − الأولى) (5.2)','Density = mass / (final - first reading) (5.2)']],
 fields:[txt('liq',['السائل المستخدم (3.2: كيروسين خالٍ من الماء أو نافثا، كثافته أكبر من 0.73 غ/مل عند 23 ± 2°م)','Liquid used (3.2: water-free kerosine or naphtha, density above 0.73 g/mL at 23 +/- 2 C)'],{}),f('ldens',['كثافة السائل (اختياري، يجب أن تتجاوز 0.73)','Liquid density (optional, must exceed 0.73)'],'g/mL',{})],
 tables:[{id:'r',title:['الاختبارات','Tests'],cols:[tcol('id',['الاختبار','Test']),ncol('m',['كتلة الأسمنت','Cement mass'],'g',{}),ncol('v0',['القراءة الأولى','First reading'],'mL',{}),ncol('v1',['القراءة النهائية','Final reading'],'mL',{}),ncol('t0',['حرارة القارورة عند القراءة الأولى','Flask temp at first reading'],'°C',{}),ncol('t1',['حرارة القارورة عند القراءة النهائية','Flask temp at final reading'],'°C',{})],rows:2}],
 calc(d,R){
  const C=MH.C188;
  const rows=rowsOK(d,'r',['m','v0','v1','t0','t1']);if(!rows.length)return R.err('أدخل اختباراً واحداً على الأقل (الكتلة والقراءتان)','Enter at least one test (mass and both readings)');
  const out=[];let bad=0;
  rows.forEach(r=>{const n=r.i+1,raw=r.raw;
   if(blank(raw.m)||blank(raw.v0)||blank(raw.v1)){R.err('الصف {row}: الكتلة والقراءة الأولى والنهائية مطلوبة (خانة فارغة)','Row {row}: mass, first reading and final reading are required (empty field)',{row:n});bad=1;return}
   const m=N(raw.m),v0=N(raw.v0),v1=N(raw.v1);
   if(![m,v0,v1].every(ok)){R.err('الصف {row}: قيمة غير رقمية','Row {row}: a value is not a number',{row:n});bad=1;return}
   if(m===0){R.err('الصف {row}: كتلة الأسمنت صفر','Row {row}: cement mass is zero',{row:n});bad=1;return}
   if(m<0){R.err('الصف {row}: كتلة الأسمنت سالبة','Row {row}: cement mass is negative',{row:n});bad=1;return}
   if(v0<0||v1<0){R.err('الصف {row}: القراءة لا يمكن أن تكون سالبة','Row {row}: a reading cannot be negative',{row:n});bad=1;return}
   if(v1<v0){R.err('الصف {row}: القراءة النهائية أقل من الأولى؛ يجب أن تكون النهائية أكبر','Row {row}: the final reading is lower than the first reading; the final reading must be larger',{row:n});bad=1;return}
   if(v1===v0){R.err('الصف {row}: القراءتان متساويتان (حجم مزاح صفر)','Row {row}: the readings are equal (zero displaced volume)',{row:n});bad=1;return}
   const V=v1-v0,rho=m/V,rho3=r2(rho,C.DEC),rep=r2(Math.round(rho3/C.ROUND+1e-9)*C.ROUND,2);
   R.step('Test '+(raw.id||n)+': V = final - first = '+fmt(v1,2)+' - '+fmt(v0,2)+' = '+fmt(V,2)+' mL (C188 5.1); density = '+fmt(m,2)+' / '+fmt(V,2)+' = '+fmt(rho3,3)+' g/cm3 -> '+fmt(rep,2)+' Mg/m3 (5.2, Note 5)');
   if(Math.abs(m/C.MIN_G-Math.round(m/C.MIN_G))>1e-6)R.warn('الصف {row}: الكتلة ليست من مضاعفات 0.05 غ (4.3: تُوزن لأقرب 0.05 غ).','Row {row}: mass is not a multiple of 0.05 g (4.3: weigh to the nearest 0.05 g).',{row:n});
   if(v0>C.INIT[1])R.warn('الصف {row}: القراءة الأولى فوق 1 مل (4.2: بين 0 و1 مل).','Row {row}: first reading is above 1 mL (4.2: between 0 and 1 mL).',{row:n});
   if(v1<C.FINAL[0]||v1>C.FINAL[1])R.warn('الصف {row}: القراءة النهائية خارج التدريج 18 إلى 24 مل (4.3، 3.1.2): راجع كمية الأسمنت.','Row {row}: final reading is outside the 18-24 mL graduations (4.3, 3.1.2): check the cement quantity.',{row:n});
   const t0=N(raw.t0),t1=N(raw.t1);
   if(ok(t0)&&ok(t1)&&Math.abs(t1-t0)>C.DT+1e-9)R.warn('الصف {row}: تغير حرارة القارورة بين القراءتين أكبر من 0.2°م (4.4).','Row {row}: flask temperature changed by more than 0.2 C between readings (4.4).',{row:n});
   out.push({id:raw.id||n,m,v0,v1,V,rho3,rep})});
  if(bad)return;
  R.tab('النتائج','Results',[['الاختبار','Test'],['الكتلة','Mass','g'],['الأولى','First','mL'],['النهائية','Final','mL'],['الحجم المزاح','Displaced volume','mL'],['الكثافة (3 منازل)','Density (3 dp)','Mg/m3'],['الكثافة المقرّبة (0.01)','Density (0.01)','Mg/m3']],out.map(o=>[o.id,o.m,o.v0,o.v1,r2(o.V,2),o.rho3,o.rep]),[0,2,2,2,2,3,2]);
  const mn=mean(out.map(o=>o.rho3)),rep=r2(Math.round(r2(mn,3)/C.ROUND+1e-9)*C.ROUND,2);
  R.kpi('الكثافة','Density',rep,'Mg/m³ (g/cm³)',2,1).kpi('الوزن النوعي (الكثافة ÷ 1)','Specific gravity (density / 1)',rep,'',2);
  if(out.length>1){const rg=Math.max(...out.map(o=>o.rho3))-Math.min(...out.map(o=>o.rho3));R.step('Difference between tests = '+fmt(rg,3)+' (C188 6.1: single operator, portland cement, should not exceed 0.03)');
   if(rg>C.REPEAT+1e-9)R.warn('الفرق بين الاختبارين يتجاوز 0.03 (C188 6.1).','The two tests differ by more than 0.03 (C188 6.1).')}
  const ld=N(d.f.ldens);if(ok(ld)&&ld<=0.73)R.warn('كثافة السائل لا تتجاوز 0.73 غ/مل (3.2).','Liquid density does not exceed 0.73 g/mL (3.2).');
  R.note('الكثافة بالميغاغرام/م³ تساوي عددياً غ/سم³ (الملاحظة 5). يُحسب الوزن النوعي بقسمة الكثافة على كثافة الماء عند 4°م (1) حسب الملاحظة 6.','Density in Mg/m3 equals g/cm3 numerically (Note 5). Specific gravity = density / density of water at 4 C (1), per Note 6.');
  R.note('معامل تصحيح الحرارة: غير موجود في نص C188 المرفوع (البند 4.4 يحدد فقط ألا يتغير فرق حرارة القارورة أكثر من 0.2°م بين القراءتين). تحتاج تحقق، ولا يُطبّق أي تصحيح.','Temperature correction factor: not in the supplied C188 text (clause 4.4 only limits the flask temperature variation to 0.2 C between readings). Needs verification; no correction is applied.');
  R.note('مرجع مساعد (ورقة بحثية وليست المواصفة): Helsel, Ferraris, Bentz (NIST) "Comparative study of methods to measure the density of cementitious powders" (تشير إلى C188-14). كثافة الأسمنت البورتلاندي المفترضة 3150 كجم/م³ (3.15) ولا تصح للأسمنت المطحون معه حجر جيري؛ كثافة الرماد المتطاير قد تنخفض إلى 2200 كجم/م³. مصادر الخطأ: تغير حرارة السائل (معامل تمدد الكيروسين 9.9×10⁻⁴ لكل °م حسب الورقة)، وخطأ قراءة الهلال (parallax)، وكمية العينة. النتائج بالكيروسين والكحول والهيليوم في الورقة بحث لا بديل عن طريقة C188 المرفقة.','Supplementary reference (a research paper, not the standard): Helsel, Ferraris, Bentz (NIST), "Comparative study of methods to measure the density of cementitious powders" (refers to C188-14). The commonly assumed portland cement density is 3150 kg/m3 (3.15) and does not hold for cement with interground limestone; fly ash can be as low as 2200 kg/m3. Error sources: liquid temperature change (kerosene volumetric expansion 9.9e-4 per C, as quoted in the paper), meniscus parallax, and specimen quantity. The paper\'s kerosene, alcohol and helium results are research findings and do not replace the supplied C188 method.');
  R.eq('Density (Mg/m3 = g/cm3) = mass of cement, g / displaced volume, cm3 (C188 5.2); displaced volume = final reading - first reading (5.1); calculate to 3 decimals, round to 0.01 (Note 5); Sp gr = density / 1 (Note 6)');
  R.src(SRC.c188);R.src(SRC.c188paper);
  R.assumeT('الحالة: جاهزة للمراجعة وليست معتمدة. معامل تصحيح الحرارة: تحتاج تحقق. حد الدقة 0.03 و0.10 (6.1، 6.2) خاص بالأسمنت البورتلاندي.','Status: ready for review, not approved. Temperature correction factor: needs verification. The 0.03 / 0.10 precision limits (6.1, 6.2) are for portland cement.');
  R.sum={rep}},
 ex:{f:{liq:'Kerosine',ldens:'0.78'},t:{r:[{id:'1',m:'64.00',v0:'0.5',v1:'20.8',t0:'23.0',t1:'23.1'},{id:'2',m:'64.00',v0:'0.2',v1:'20.5',t0:'23.0',t1:'23.0'}]}}});

/* ================= C114 chemical analysis ================= */
const DEC={SiO2:1,Al2O3:1,Fe2O3:2,CaO:1,MgO:1,SO3:2,LOI:1,Na2O:2,K2O:2,SrO:2,TiO2:2,P2O5:2,ZnO:2,Mn2O3:3,S:2,Cl:3,IR:2,FL:1,CO2:1,WSA:2,ORG:3};
MH.C114DEC=DEC;
const RAWK=[['IR','المتبقي غير الذائب (IR)','Insoluble residue (IR)'],['LOI','الفقد بالحرق (LOI، 950°م)','Loss on ignition (LOI, 950 C)'],['SO3','SO3 (BaSO4 × 0.343)','SO3 (BaSO4 x 0.343)'],['SiO2','SiO2 (الكتلة الوزنية)','SiO2 (gravimetric mass)']];
MH.def({id:'c114',grp:'c_chem',std:'ASTM C114 · C150 Annex A1',ed:'C114-09 text; C150-07 (verify against your copies)',
 verify:['العوامل 34.3 (SO3) و200 (SiO2 لعينة 0.5 غ) والتقريب في الجدول 3 من نص C114؛ معادلات Bogue من ملحق A1 لـ C150-07','The 34.3 (SO3) and 200 (SiO2, 0.5 g sample) factors and the Table 3 rounding come from the C114 text; Bogue equations from C150-07 Annex A1'],
 name:['التحليل الكيميائي للأسمنت والمركبات','Chemical analysis and potential phases'],
 desc:['من الأوزان إلى النسب المئوية، التقريب حسب الجدول 3، ثم المركبات المحتملة C3S وC2S وC3A وC4AF والمقارنة بحدود C150.','From masses to percentages, Table 3 rounding, then C3S, C2S, C3A, C4AF and the C150 limit comparison.'],
 about:['المتبقي غير الذائب %، الفقد بالحرق %، SO3 % = كتلة BaSO4 × 0.343 × 100 / كتلة العينة (34.3 لعينة 1 غ)، SiO2 % = كتلة SiO2 × 100 / كتلة العينة (×200 لعينة 0.5 غ). تُدخَل النتائج الأخرى (Al2O3، Fe2O3، CaO، MgO...) كنسب جاهزة من التحليل.','Insoluble residue %, loss on ignition %, SO3 % = BaSO4 mass x 0.343 x 100 / sample mass (34.3 for a 1 g sample), SiO2 % = SiO2 mass x 100 / sample mass (x200 for a 0.5 g sample). Other results (Al2O3, Fe2O3, CaO, MgO ...) are entered as percentages from the analysis.'],
 steps:[['ادخل أوزان العينات الوزنية (IR، LOI، SO3، SiO2) إن وُجدت','Enter the gravimetric masses (IR, LOI, SO3, SiO2) if you have them'],['ادخل نسب الأكاسيد الأخرى من التحليل','Enter the other oxide percentages from the analysis'],['اختر النوع من C150 لملء الحدود وراجع القبول','Choose the C150 type to fill the limits and review acceptance']],
 fields:[
  f('Al2O3',['Al2O3 %','Al2O3 %'],'%',{min:0,max:100}),f('Fe2O3',['Fe2O3 %','Fe2O3 %'],'%',{min:0,max:100}),f('CaO',['CaO %','CaO %'],'%',{min:0,max:100}),f('MgO',['MgO %','MgO %'],'%',{min:0,max:100}),f('Na2O',['Na2O %','Na2O %'],'%',{min:0,max:100}),f('K2O',['K2O %','K2O %'],'%',{min:0,max:100}),f('CO2',['CO2 % (صفر ما لم يُستخدم حجر جيري)','CO2 % (zero unless limestone is used)'],'%',{min:0,max:100}),
  f('SiO2',['SiO2 % (إن لم تُدخَل أوزان)','SiO2 % (if no masses are entered)'],'%',{min:0,max:100}),f('SO3',['SO3 % (إن لم تُدخَل أوزان)','SO3 % (if no masses are entered)'],'%',{min:0,max:100}),f('LOI',['LOI % (إن لم تُدخَل أوزان)','LOI % (if no masses are entered)'],'%',{min:0,max:100}),f('IR',['IR % (إن لم تُدخَل أوزان)','IR % (if no masses are entered)'],'%',{min:0,max:100}),
  presetSel('c114'),f('l_al',['Al2O3 أقصى','Al2O3 max'],'%',{min:0}),f('l_fe',['Fe2O3 أقصى','Fe2O3 max'],'%',{min:0}),f('l_mg',['MgO أقصى','MgO max'],'%',{min:0}),f('l_so3a',['SO3 أقصى (C3A ≤ 8%)','SO3 max (C3A <= 8 %)'],'%',{min:0}),f('l_so3b',['SO3 أقصى (C3A > 8%)','SO3 max (C3A > 8 %)'],'%',{min:0}),f('l_loi',['LOI أقصى','LOI max'],'%',{min:0}),f('l_ir',['IR أقصى','IR max'],'%',{min:0}),f('l_c3a',['C3A أقصى (اختياري)','C3A max (optional)'],'%',{min:0}),f('l_c3s',['C3S أقصى (اختياري)','C3S max (optional)'],'%',{min:0}),f('l_c2s',['C2S أدنى (اختياري)','C2S min (optional)'],'%',{min:0}),f('l_sum',['C3S + 4.75 C3A أقصى (II/IIA)','C3S + 4.75 C3A max (II/IIA)'],'%',{min:0}),f('l_c4af2',['C4AF + 2 C3A أقصى (النوع V)','C4AF + 2 C3A max (Type V)'],'%',{min:0}),f('l_alk',['القلويات المكافئة أقصى (اختياري، 0.60 لأسمنت منخفض القلوية)','Equivalent alkalies max (optional, 0.60 low-alkali)'],'%',{min:0})],
 tables:[{id:'raw',title:['الأوزان الوزنية','Gravimetric masses'],cols:[scol('k',['التحديد','Determination'],RAWK),ncol('m',['كتلة العينة','Sample mass'],'g',{min:0}),ncol('x',['الكتلة المقاسة (متبقٍّ/فقد/BaSO4/SiO2)','Measured mass (residue / loss / BaSO4 / SiO2)'],'g',{min:0}),ncol('bl',['الفراغ (blank، اختياري)','Blank (optional)'],'g',{min:0})],rows:4}],
 calc(d,R){
  const val={};const rows=rowsOK(d,'raw',['m','x']);const rawOut=[];
  rows.forEach(r=>{const m=N(r.raw.m),x0=N(r.raw.x),bl=ok(N(r.raw.bl))?N(r.raw.bl):0,x=x0-bl,k=r.raw.k||'IR';if(!ok(m)||!ok(x0)||m<=0){R.err('الصف {row}: الكتلتان مطلوبتان','Row {row}: both masses are required',{row:r.i+1});return}
   let v,ex;if(k==='SO3'){v=x*0.343/m*100;ex='SO3 % = BaSO4 x 0.343 x 100 / sample = '+fmt(x,4)+' x 0.343 x 100 / '+fmt(m,4)+' (= BaSO4 g x 34.3 for a 1 g sample)'}
   else{v=x/m*100;ex=(k==='IR'?'IR % = residue / sample x 100':k==='LOI'?'LOI % = loss / sample x 100':'SiO2 % = SiO2 / sample x 100 (x200 for 0.5 g)')+' = '+fmt(x,4)+' / '+fmt(m,4)+' x 100'}
   if(bl)ex='(blank-corrected: '+fmt(x0,4)+' - '+fmt(bl,4)+' = '+fmt(x,4)+' g)  '+ex;
   if(v>100)R.err('الصف {row}: النتيجة تتجاوز 100%','Row {row}: result exceeds 100 %',{row:r.i+1});
   if(!val[k])val[k]=[];val[k].push(v);rawOut.push([MH.MHI.tr('en',RAWK.find(z=>z[0]===k)?L2(RAWK.find(z=>z[0]===k)):''),m,x0,v]);R.step(ex+' = '+fmt(v,3)+' %')});
  function L2(z){return MH.L(z[1],z[2])}
  if(R.errors.length)return;
  const get=(k,fk)=>{if(val[k])return mean(val[k]);const v=N(d.f[fk||k]);return ok(v)?v:NaN};
  const ox={SiO2:get('SiO2'),Al2O3:N(d.f.Al2O3),Fe2O3:N(d.f.Fe2O3),CaO:N(d.f.CaO),MgO:N(d.f.MgO),SO3:get('SO3'),LOI:get('LOI'),IR:get('IR'),Na2O:N(d.f.Na2O),K2O:N(d.f.K2O),CO2:N(d.f.CO2)};
  const rep={};Object.keys(ox).forEach(k=>{if(ok(ox[k]))rep[k]=r2(ox[k],DEC[k])});
  if(!Object.keys(rep).length)return R.err('أدخل نتيجة واحدة على الأقل','Enter at least one result');
  R.tab('النتائج المبلّغة (الجدول 3)','Reported results (Table 3 rounding)',[['المكوّن','Component'],['القيمة','Value','%'],['المبلّغ','Reported','%'],['الخانات العشرية','Decimals']],Object.keys(rep).map(k=>[k,ox[k],rep[k],DEC[k]]),[0,3,2,0]);
  Object.keys(rep).forEach(k=>R.kpi(k,k,rep[k],'%',DEC[k],['SO3','LOI','IR'].includes(k)?1:0));
  const tot=['SiO2','Al2O3','Fe2O3','CaO','MgO','SO3'].every(k=>ok(ox[k]))?['SiO2','Al2O3','Fe2O3','CaO','MgO','SO3'].reduce((s,k)=>s+ox[k],0)+(ok(ox.LOI)?ox.LOI:0):NaN;
  if(ok(tot)){R.kpi('مجموع الأكاسيد + LOI','Sum of oxides + LOI',tot,'%',2);if(tot<98||tot>101)R.warn('مجموع الأكاسيد + LOI بعيد عن 100%: راجع النتائج.','The sum of oxides + LOI is far from 100 %: review the results.')}
  const A=ox.Al2O3,Fe=ox.Fe2O3,C=ox.CaO,S=ox.SiO2,SO=ox.SO3,CO=ok(ox.CO2)?ox.CO2:0;let ph=null;
  if([A,Fe,C,S,SO].every(ok)){const ratio=A/Fe;
   if(ratio>=0.64){const c3s=4.071*C-7.6*S-6.718*A-1.43*Fe-2.852*SO-5.188*CO,c2s=2.867*S-0.7544*c3s,c3a=2.65*A-1.692*Fe,c4af=3.043*Fe;ph={c3s,c2s,c3a,c4af,ratio,ss:NaN};
    R.step('A/F = '+fmt(ratio,2)+' >= 0.64: C3S = 4.071C - 7.600S - 6.718A - 1.430F - 2.852 SO3 - 5.188 CO2 = '+fmt(c3s,2)+' (A1.1);  C2S = 2.867S - 0.7544 C3S = '+fmt(c2s,2)+' (A1.2);  C3A = 2.650A - 1.692F = '+fmt(c3a,2)+' (A1.3);  C4AF = 3.043F = '+fmt(c4af,2)+' (A1.4)')}
   else{const ss=2.1*A+1.702*Fe,c3s=4.071*C-7.6*S-4.479*A-2.859*Fe-2.852*SO-5.188*CO,c2s=2.867*S-0.7544*c3s;ph={c3s,c2s,c3a:0,c4af:NaN,ratio,ss};
    R.step('A/F = '+fmt(ratio,2)+' < 0.64: ss(C4AF + C2F) = 2.100A + 1.702F = '+fmt(ss,2)+' (A1.5);  C3S = 4.071C - 7.600S - 4.479A - 2.859F - 2.852 SO3 - 5.188 CO2 = '+fmt(c3s,2)+' (A1.6);  C2S = '+fmt(c2s,2)+' (A1.2);  C3A = 0')}
   R.tab('المركبات المحتملة (C150 ملحق A1)','Potential phases (C150 Annex A1)',[['المركب','Phase'],['القيمة','Value','%']],[['C3S',ph.c3s],['C2S',ph.c2s],['C3A',ph.c3a],['C4AF',ph.c4af],['ss(C4AF + C2F)',ph.ss],['C3S + 4.75 C3A',ph.c3s+4.75*ph.c3a]].filter(x=>ok(x[1])),[0,1]);
   R.kpi('C3S','C3S',r2(ph.c3s,1),'%',1).kpi('C2S','C2S',r2(ph.c2s,1),'%',1).kpi('C3A','C3A',r2(ph.c3a,1),'%',1);if(ok(ph.c4af))R.kpi('C4AF','C4AF',r2(ph.c4af,1),'%',1);
   if(ok(ph.c4af)&&ok(ph.c3a))R.kpi('C4AF + 2 C3A','C4AF + 2 C3A',r2(ph.c4af+2*ph.c3a,1),'%',1)}
  else R.note('أدخل SiO2 وAl2O3 وFe2O3 وCaO وSO3 لحساب المركبات المحتملة.','Enter SiO2, Al2O3, Fe2O3, CaO and SO3 to compute the potential phases.');
  const alk=ok(ox.Na2O)&&ok(ox.K2O)?ox.Na2O+0.658*ox.K2O:NaN;if(ok(alk))R.kpi('القلويات المكافئة Na2O + 0.658 K2O','Equivalent alkalies Na2O + 0.658 K2O',r2(alk,2),'%',2);
  const ps=presetNote('c114',d,R),L=d.f,chk=(ar,en,k,lk,dec)=>{if(rep[k]!=null&&!blank(L[lk]))R.check(ar,en,rep[k],'',L[lk],'%',dec)};
  chk('Al2O3 مقابل الأقصى','Al2O3 vs max','Al2O3','l_al',1);chk('Fe2O3 مقابل الأقصى','Fe2O3 vs max','Fe2O3','l_fe',2);chk('MgO مقابل الأقصى','MgO vs max','MgO','l_mg',1);chk('LOI مقابل الأقصى','LOI vs max','LOI','l_loi',1);chk('IR مقابل الأقصى','IR vs max','IR','l_ir',2);
  const dp=v=>{const t=String(v).trim(),q=t.indexOf('.');return q<0?0:t.length-q-1};
  const rp=(v,lim)=>r2(v,dp(lim)); /* C150 A1.1: calculated phases are rounded to the places of the table entry before comparison */
  if(rep.SO3!=null){const c3a=ph?rp(ph.c3a,'8'):NaN;let lk='l_so3a';if(ok(c3a)&&c3a>8){lk=blank(L.l_so3b)?'':'l_so3b';R.step('C3A = '+fmt(ph.c3a,2)+' % -> '+c3a+' % (rounded to the places of the Table 1 entry, C150 A1.1) > 8 %: the SO3 limit for C3A > 8 % applies (C150 Table 1)')}
   else if(ok(c3a))R.step('C3A = '+fmt(ph.c3a,2)+' % -> '+c3a+' % (rounded per C150 A1.1) <= 8 %: the SO3 limit for C3A <= 8 % applies');
   if(lk&&!blank(L[lk]))R.check('SO3 مقابل الأقصى','SO3 vs max',rep.SO3,'',L[lk],'%',2);else if(!lk)R.note('لا حد SO3 لـ C3A > 8% لهذا النوع (غير قابل للتطبيق في C150).','No SO3 limit for C3A > 8 % for this type (not applicable in C150).');
   if(!ph)R.note('SO3 يعتمد على C3A: أدخل بقية الأكاسيد لحسابه.','The SO3 limit depends on C3A: enter the other oxides so that C3A can be computed.')}
  if(ph){const pc=(ar,en,v,lim,kind)=>{if(blank(lim))return;const d0=dp(lim);if(kind==='min')R.check(ar,en,r2(v,d0),lim,'','%',d0);else R.check(ar,en,r2(v,d0),'',lim,'%',d0)};
   pc('C3A مقابل الأقصى','C3A vs max',ph.c3a,L.l_c3a);pc('C3S مقابل الأقصى','C3S vs max',ph.c3s,L.l_c3s);pc('C2S مقابل الأدنى','C2S vs min',ph.c2s,L.l_c2s,'min');
   pc('C3S + 4.75 C3A مقابل الأقصى','C3S + 4.75 C3A vs max',ph.c3s+4.75*ph.c3a,L.l_sum);if(ok(ph.c4af))pc('C4AF + 2 C3A مقابل الأقصى','C4AF + 2 C3A vs max',ph.c4af+2*ph.c3a,L.l_c4af2);
   R.note('المركبات المحسوبة تُقرَّب إلى خانات مدخل الجدول قبل المقارنة (C150 A1.1)، أي إلى أعداد صحيحة لحدود C3A وC3S وC2S. يُحتسب CO2 صفراً ما لم يُدخَل.','Calculated phases are rounded to the places of the table entry before comparison (C150 A1.1), i.e. whole numbers for the C3A, C3S and C2S limits. CO2 is taken as zero unless entered.')}
  R.note('الحدود المرتبطة بهوامش جدول C150 1: Fe2O3 للنوع II/IIA (B,C) وC3S/C2S للنوع IV (B) لا تنطبق عند طلب حد حرارة الإماهة (جدول 4)؛ وC3A وC4AF + 2C3A للنوع V (C) لا تنطبقان عند طلب حد مقاومة الكبريتات (جدول 4).','C150 Table 1 footnotes: the Fe2O3 limit for Type II/IIA (B,C) and the C3S / C2S limits for Type IV (B) do not apply when the Table 4 heat-of-hydration limit is specified; the Type V C3A and C4AF + 2 C3A limits (C) do not apply when the Table 4 sulfate-resistance limit is specified.');
  if(ok(alk)&&!blank(L.l_alk))R.check('القلويات المكافئة مقابل الأقصى','Equivalent alkalies vs max',r2(alk,2),'',L.l_alk,'%',2);
  R.eq('IR % = (residue - blank)/sample x 100;  LOI % = loss/sample x 100;  SO3 % = BaSO4 x 0.343 x 100/sample;  SiO2 % = SiO2 x 100/sample;  C3S = 4.071C - 7.600S - 6.718A - 1.430F - 2.852 SO3 - 5.188 CO2;  C2S = 2.867S - 0.7544 C3S;  C3A = 2.650A - 1.692F;  C4AF = 3.043F');
  R.src(SRC.c114);R.src(SRC.c150);
  R.assumeT('تُقرَّب النتائج حسب الجدول 3 من C114 قبل المقارنة (C150 A1.1). CO2 = صفر ما لم يُدخَل.','Results are rounded per C114 Table 3 before comparison (C150 A1.1). CO2 is taken as zero unless entered.');
  R.assumeT('قيمة SO3 للأسمنت النوع I تعتمد على C3A المحسوب من التحليل؛ لا تُطبَّق حدود Annex A2 (الحجر الجيري) هنا.','The SO3 limit depends on the C3A computed from the analysis; the limestone content (C150 Annex A2) is not evaluated here.');
  R.note('مستوى التحقق: المعادلات من النصوص المنشورة؛ التحليل الكيميائي نفسه (الطريقة المرجعية) خارج الحاسبة.','Verification level: equations from the published texts; the wet-chemistry procedures themselves are outside the calculator.');
  R.sum={rep,ph}},
 ex:{f:{Al2O3:'5.2',Fe2O3:'3.2',CaO:'63.5',MgO:'2.1',Na2O:'0.20',K2O:'0.60',CO2:'0',preset:'I',l_al:'',l_fe:'',l_mg:'6',l_so3a:'3',l_so3b:'3.5',l_loi:'3',l_ir:'0.75'},t:{raw:[{k:'IR',m:'1.0000',x:'0.0062'},{k:'LOI',m:'1.0000',x:'0.0213'},{k:'SO3',m:'1.0000',x:'0.0752'},{k:'SiO2',m:'0.5000',x:'0.1065'}]}}});

if(typeof module!=='undefined')module.exports=MH;})(typeof window!=='undefined'?window:globalThis);
