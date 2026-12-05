/* MODULE 2 - Concrete mix design (ACI 211.1, SI) and aggregate moisture correction.
   Rules: no invented formulas/limits. Every table value below is copied from the cited source; acceptance limits are typed by the user. */
(function(root){
const MH=root.MH||require('./eng.js');
const {f,sel,txt,tcol,ncol,scol,N,ok,blank,mean,rowsOf}=MH;
MH.group('m_moist',['تصحيح رطوبة الركام والكثافة النوعية','Aggregate moisture correction & specific gravity'],2);
MH.group('m_mix',['تصميم الخلطات الخرسانية','Concrete mix design'],2);
MH.group('m_qc',['إحصاء المقاومة وضبط الجودة','Strength statistics & QC'],2);
const SRC={
 aci:'ACI PRC-211.1-22 Tables 5.3.3, 5.3.4 and 5.3.6 (inch-pound, read from the user copy 2026-12-04; SI values are the converted table values): water and entrapped air, required total air for Exposure Classes F1 (6.0/5.5/5.0/4.5/4.5/4.0 %) and F2-F3 (7.5/7.0/6.0/6.0/5.5/5.0 %), w/cm and coarse aggregate volume all agree with the tool. Earlier basis: ACI 211.1-91 (Reapproved 2009) Ch. 6 and Appendix 1 (SI). SI tables read from PCA EB001 Tables 9-3 and 9-5 as reproduced at https://calcengineer.com/construction/concrete-mix-calculator/ ; inch values cross-checked with the ACI 211.1-91 text https://kashanu.ac.ir/Files/aci%20211_1_91.pdf and https://pavementinteractive.org/reference-desk/design/mix-design/aci-mix-design/ ; coarse aggregate table also in the VDOT Concrete Mix Design Manual (Table A1.5.3.6) https://www.vdot.virginia.gov',
 c318:'ACI 318-19 Table 26.4.3.1 (required average strength f\'cr; same rules as 318-11 Table 5.3.2.1/5.3.2.2 and ACI 301-16). VERIFIED 2026-12-04 against: PCI Journal paper reproducing the ACI 301-16 table (pci.org), precast.org worked example, ACI-hosted webinar text (concrete.org) for acceptance 26.12.3.1, PCA EB001 metric Table 9-11 via KFUPM faculty page, and the user\'s reference workbook. Note: PCA metric table writes +8.5 MPa for the 21-35 no-record band; the ACI 318M value +8.3 MPa (= 1200 psi) is used. URLs: https://www.concrete.org/portals/0/files/pdf/webinars/ws_S23_Connolly.pdf , https://faculty.kfupm.edu.sa/ce/sud/Teaching/Solutions/Mix%20proportioning-HW3.htm , https://precast.org/wp-content/uploads/092823_magazine_Inc-May-June-2013.pdf , https://www.pci.org/Common/Uploaded%20files/PCI/Publications/PCI%20Journal/2022/May-June/20-0040_Mante_MJ22.pdf',
 c127:'ASTM C127 / AASHTO T 85 formulas (FHWA mixture manual https://www.fhwa.dot.gov/publications/research/infrastructure/pavements/asphalt/mixture.pdf)',
 c128:'ASTM C128 / AASHTO T 84 formulas (ITD FOP for AASHTO T 84 https://apps.itd.idaho.gov/apps/manuals/LabOperations/Tests/FOP%20for%20AASHTO%20T%2084-CK.pdf ; FDOT FM 1-T084)',
 mois:'Definitions: moisture content MC = (W-D)/D x 100 (ASTM C566), absorption Abs = (SSD-OD)/OD x 100 (ASTM C127/C128). Equations derived algebraically from those definitions (water balance shown step by step). Practice: ACI 211.1-91 section 6.3.8, https://pavementinteractive.org/reference-desk/design/mix-design/aci-mix-design/',
 trial:'ACI PRC-211.1-22 section 5.3.10 trial batch adjustments (read from the user copy, 2026-12-04): 10 lb/yd3 per 1 in. of slump = 5.93 kg/m3 per 25 mm, and 5 lb/yd3 per 1 % air = 2.97 kg/m3 (1 lb/yd3 = 0.5933 kg/m3). Yield per ASTM C138',
 c214:'ACI 214R-11 Guide to Evaluation of Strength Test Results of Concrete: Table 4.1 (d2 = 1.128 / 1.693 / 2.059 for n = 2 / 3 / 4), Eq. (4-5) s1 = R-bar/d2, Eq. (4-6) V1 = s1/x-bar x 100, and the Tables 4.3/4.4 control-level thresholds. Values cross-checked cell by cell against the user\'s reference workbook (Mahmoud\'s Excel, received 2026-12-04), which cites the same tables',
 c318a:'ACI 318-19 section 26.12.3.1 strength acceptance: average of 3 consecutive tests >= f\'c, and no test below f\'c - 3.5 MPa (f\'c <= 35 MPa) or below 0.90 f\'c (f\'c > 35 MPa). VERIFIED 2026-12-04: matches the user\'s reference workbook cell-for-cell and the ACI-hosted webinar text (concrete.org: 500 psi = 3.5 MPa, 0.9 f\'c above 5000 psi)',
};
MH.SRC=SRC;
const lin1=(x0,y0,x1,y1,x)=>y0+(y1-y0)*(x-x0)/(x1-x0);
/* ---------- ACI 211.1 tables (SI) ---------- */
const SIZES=[9.5,12.5,19,25,37.5,50];
const WATER={ne:{'25':[207,199,190,179,166,154],'75':[228,216,205,193,181,169],'150':[243,228,216,202,190,178]},
              ae:{'25':[181,175,168,160,150,142],'75':[202,193,184,175,165,157],'150':[216,205,197,184,174,166]}};
const AIR={none:[3,2.5,2,1.5,1,0.5],mild:[4.5,4,3.5,3,2.5,2],moderate:[6,5.5,5,4.5,4.5,4],severe:[7.5,7,6,6,5.5,5]};
const WCM={ne:[[15,.79],[20,.69],[25,.61],[30,.54],[35,.47],[40,.42]],ae:[[15,.70],[20,.60],[25,.52],[30,.45],[35,.39]]};
const CAV={'9.5':[.50,.48,.46,.44],'12.5':[.59,.57,.55,.53],'19':[.66,.64,.62,.60],'25':[.71,.69,.67,.65],'37.5':[.75,.73,.71,.69],'50':[.78,.76,.74,.72]};
const FMS=[2.4,2.6,2.8,3.0];
MH.ACI={SIZES,WATER,AIR,WCM,CAV,FMS};
function interp(tab,x){ if(!ok(x)||x<tab[0][0]||x>tab[tab.length-1][0])return NaN;for(let i=0;i<tab.length-1;i++){const a=tab[i],b=tab[i+1];if(x>=a[0]&&x<=b[0])return lin1(a[0],a[1],b[0],b[1],x)}return NaN}
function cav(size,fm){const r=CAV[String(size)];if(!r||fm<2.4||fm>3.0)return NaN;for(let i=0;i<3;i++)if(fm>=FMS[i]&&fm<=FMS[i+1])return lin1(FMS[i],r[i],FMS[i+1],r[i+1],fm);return NaN}
MH.fn={interp,cav};
const fmt=(x,n)=>ok(x)?(+x).toFixed(n==null?2:n):'—';
const rowsOK=(d,id,cols)=>rowsOf(d,id,cols).filter(r=>!r.empty);

/* ---------- shared moisture-correction engine ----------
 rows: {name,basis:'od'|'ssd',mass,abs,mc}  (mass per m3 of concrete)
 Water balance: wet = od(1+mc/100); ssd = od(1+abs/100); free = wet-ssd = od(mc-abs)/100 */
function moistRows(rows){
  return rows.map(r=>{const od=r.basis==='ssd'?r.mass/(1+r.abs/100):r.mass;const ssd=od*(1+r.abs/100),wet=od*(1+r.mc/100);return Object.assign({},r,{od,ssd,wet,free:wet-ssd,sens:od/100})});
}
MH.moistRows=moistRows;
function aggRowsRead(d,R,id){
  const out=[];
  rowsOK(d,id,['name','mass','abs','mc','ws','ds']).forEach(r=>{
    const raw=r.raw,mass=N(raw.mass),ab=N(raw.abs),ws=N(raw.ws),ds=N(raw.ds);let mc=N(raw.mc);const nm=raw.name||('#'+(r.i+1));
    if(!ok(mass)||mass<=0||!ok(ab)||ab<0){R.err('الصف {row}: الكتلة أو الامتصاص ناقص','Row {row}: mass or absorption missing',{row:r.i+1});return}
    let src='MC';
    if(ok(ws)&&ok(ds)){if(ds<=0||ws<ds){R.err('الصف {row}: الكتلة الرطبة يجب ألا تقل عن الجافة','Row {row}: wet sample mass must not be less than dry mass',{row:r.i+1});return}mc=(ws-ds)/ds*100;src='C566'}
    else if(!ok(mc)){R.err('الصف {row}: أدخل نسبة الرطوبة أو كتلتي العينة الرطبة والجافة','Row {row}: enter moisture % or wet and dry sample masses',{row:r.i+1});return}
    if(mc<0){R.err('الصف {row}: الرطوبة سالبة','Row {row}: negative moisture',{row:r.i+1});return}
    out.push({name:nm,basis:raw.basis==='ssd'?'ssd':'od',mass,abs:ab,mc,src});
  });
  return out;
}
const AGGCOLS=[tcol('name',['الركام','Aggregate']),scol('basis',['أساس الكتلة','Mass basis'],[['od','جافة بالفرن (OD)','Oven-dry (OD)'],['ssd','مشبعة جافة السطح (SSD)','SSD']]),ncol('mass',['الكتلة التصميمية لكل م³','Design mass per m³'],'kg',{min:0}),ncol('abs',['الامتصاص','Absorption'],'%',{min:0}),ncol('mc',['الرطوبة الكلية (مباشرة)','Total moisture (direct)'],'%',{min:0}),ncol('ws',['كتلة عينة رطبة (C566)','Wet sample (C566)'],'g',{min:0}),ncol('ds',['كتلة العينة بعد التجفيف','Dry sample mass'],'g',{min:0})];
function moistSteps(R,rows){
  rows.forEach(r=>{
    R.step(r.name+': MC = '+(r.src==='C566'?'(wet-dry)/dry x 100 = ':'')+fmt(r.mc,3)+' %   Abs = '+fmt(r.abs,3)+' %');
    R.step(r.name+': OD = '+(r.basis==='ssd'?fmt(r.mass,2)+' / (1 + '+fmt(r.abs,3)+'/100) = ':'')+fmt(r.od,2)+' kg/m3');
    R.step(r.name+': SSD = OD x (1 + Abs/100) = '+fmt(r.od,2)+' x '+fmt(1+r.abs/100,5)+' = '+fmt(r.ssd,2)+' kg/m3');
    R.step(r.name+': wet (as batched) = OD x (1 + MC/100) = '+fmt(r.od,2)+' x '+fmt(1+r.mc/100,5)+' = '+fmt(r.wet,2)+' kg/m3');
    R.step(r.name+': free water = wet - SSD = OD x (MC - Abs)/100 = '+fmt(r.od,2)+' x ('+fmt(r.mc,3)+' - '+fmt(r.abs,3)+')/100 = '+fmt(r.free,2)+' kg/m3'+(r.free<0?'  (aggregate is below SSD: it will absorb this water)':''));
  });
}
/* ================= TOOL: moist ================= */
MH.def({id:'moist',grp:'m_moist',std:'ASTM C566 / C127 / C128 · ACI 211.1 §6.3.8',ed:'Equations from definitions (see sources)',
 verify:['معادلات مستنتجة جبرياً من تعريفات C566/C127؛ اتزان الماء مفحوص بخطوة تحقق. ممارسة التصحيح من ACI 211.1 §6.3.8','Equations derived algebraically from the C566/C127 definitions; water balance checked by an invariant step. Correction practice from ACI 211.1 §6.3.8'],
 name:['تصحيح رطوبة الركام وماء الخلط','Aggregate moisture correction and added water'],
 desc:['الرطوبة الكلية والامتصاص والماء الحر، وكتل الركام التي تُوزن وماء الخلط الذي يُضاف فعلاً.','Total moisture, absorption, free water, the aggregate masses to weigh and the water to actually add.'],
 about:['تُصمَّم الخلطة بركام مشبع جاف السطح (SSD). الركام في المحطة رطب: الماء الحر = كتلة الجاف بالفرن × (الرطوبة الكلية - الامتصاص)/100. ماء الإضافة = ماء التصميم - مجموع الماء الحر. كل خطوة تُعرض بأرقامها.','The mix is designed with aggregate at SSD. Plant aggregate is wet: free water = OD mass x (total moisture - absorption)/100. Water to add = design water - sum of free water. Every step is shown with numbers.'],
 steps:[['خذ عينة ممثلة من كل ركام وزنها رطبة ثم جففها حتى ثبات الكتلة (C566)','Take a representative sample of each aggregate, weigh wet, dry to constant mass (C566)'],['أدخل الامتصاص من اختبار C127/C128 لنفس الركام','Enter the absorption from C127/C128 on the same aggregate'],['أدخل كتل التصميم لكل م³ وماء التصميم الكلي','Enter the design masses per m³ and total design water'],['راجع ماء الإضافة وكتل الوزن ثم اضبط الخلاط','Review water to add and batch masses, then set the plant']],
 fields:[f('Wd',['ماء الخلط التصميمي الكلي','Total design mixing water'],'kg/m³',{req:1,min:1}),f('V',['حجم الخلطة','Batch volume'],'m³',{def:'1',min:0.001}),f('cm',['المواد الأسمنتية لكل م³ (للتحقق من w/cm، اختياري)','Cementitious per m³ (for w/cm check, optional)'],'kg/m³',{min:0}),f('wadm',['ماء داخل الإضافات الكيميائية (اختياري)','Water inside chemical admixtures (optional)'],'kg/m³',{min:0,def:'0'})],
 tables:[{id:'a',title:['الركام','Aggregates'],cols:AGGCOLS,rows:3}],
 calc(d,R){
  const rows0=aggRowsRead(d,R,'a');if(!rows0.length&&!R.errors.length)R.err('أدخل ركاماً واحداً على الأقل','Enter at least one aggregate');if(R.errors.length)return;
  const Wd=N(d.f.Wd),V=N(d.f.V)||1,cm=N(d.f.cm),wadm=ok(N(d.f.wadm))?N(d.f.wadm):0;
  const rows=moistRows(rows0),free=rows.reduce((s,r)=>s+r.free,0),add=Wd-wadm-free;
  moistSteps(R,rows);
  R.step('Σ free water = '+rows.map(r=>fmt(r.free,2)).join(' + ')+' = '+fmt(free,2)+' kg/m3');
  R.step('Water to add = design water - admixture water - Σ free = '+fmt(Wd,2)+' - '+fmt(wadm,2)+' - ('+fmt(free,2)+') = '+fmt(add,2)+' kg/m3');
  if(add<0){R.err('الماء الحر في الركام أكبر من ماء التصميم: لا يمكن تصحيح الخلطة بإضافة ماء سالب. راجع بيانات الرطوبة.','Free water in the aggregate exceeds the design water: the mix cannot be corrected with negative water. Check the moisture data.');return}
  const bal=(rows.reduce((s,r)=>s+r.wet,0)+add+wadm)-(rows.reduce((s,r)=>s+r.ssd,0)+Wd);
  R.step('Water balance check: (Σ wet + water added + admixture water) - (Σ SSD + design water) = '+fmt(bal,6)+' kg/m3 (must be 0)');
  R.tab('الركام لكل م³ ولكل خلطة','Aggregate per m³ and per batch',['#',['كتلة OD','OD mass','kg/m³'],['كتلة SSD','SSD mass','kg/m³'],['كتلة تُوزن (رطبة)','Mass to weigh (wet)','kg/m³'],['الماء الحر','Free water','kg/m³'],['تُوزن للخلطة','Mass to weigh per batch','kg'],['الرطوبة','MC','%'],['الامتصاص','Abs','%']],rows.map(r=>[r.name,r.od,r.ssd,r.wet,r.free,r.wet*V,r.mc,r.abs]),[0,2,2,2,2,1,3,3]);
  R.tab('حساسية الماء لتغير الرطوبة','Water sensitivity to a moisture change',['#',['تغيّر الماء لكل +1% رطوبة','Water change per +1 % moisture','kg/m³'],['لكل خلطة','Per batch','kg']],rows.map(r=>[r.name,r.sens,r.sens*V]),[0,2,2]);
  R.kpi('ماء الإضافة لكل م³','Water to add per m³',add,'kg/m³',2,1).kpi('ماء الإضافة للخلطة','Water to add per batch',add*V,'kg',1,1).kpi('مجموع الماء الحر في الركام','Total free water in aggregate',free,'kg/m³',2);
  rows.forEach(r=>R.kpi('تُوزن: '+r.name,'Weigh: '+r.name,r.wet*V,'kg',1));
  if(ok(cm)&&cm>0){const eff=(add+wadm+free)/cm,des=Wd/cm;R.kpi('w/cm الفعلي بعد التصحيح','Effective w/cm after correction',eff,'',3);R.kpi('w/cm التصميمي','Design w/cm',des,'',3);R.step('Effective w/cm = (water added + admixture water + Σ free)/cm = ('+fmt(add,2)+' + '+fmt(wadm,2)+' + '+fmt(free,2)+') / '+fmt(cm,1)+' = '+fmt(eff,4)+' ; design = '+fmt(Wd,2)+' / '+fmt(cm,1)+' = '+fmt(des,4))}
  R.eq('MC = (W_wet - W_dry) / W_dry x 100','SSD = OD x (1 + Abs/100) ; Wet = OD x (1 + MC/100)','Free water = Wet - SSD = OD x (MC - Abs)/100','Water to add = Wd - W_admix - Σ Free water','If MC < Abs the aggregate absorbs water: free water is negative and water to add increases');
  R.src(SRC.mois,'derived');
  R.assumeT('كتل التصميم لكل م³ مفترضة لركام SSD، وماء التصميم هو ماء الخلطة عند حالة SSD.','Design masses per m³ assume aggregate at SSD; design water is the mixing water at the SSD condition.');
  R.assumeT('الرطوبة الكلية على أساس كتلة الركام الجاف بالفرن.','Moisture content is on an oven-dry mass basis.');
  R.note('هذه نتيجة حساب. لا توجد حدود قبول مضمنة؛ يراجعها المهندس المسؤول.','This is a calculation result. No acceptance limits are built in; the responsible engineer reviews it.');
  R.sum={add,free,n:rows.length};
 },
 ex:{f:{Wd:'175',V:'1',cm:'350',wadm:'0'},t:{a:[{name:'Sand',basis:'ssd',mass:'760',abs:'1.2',mc:'4.5'},{name:'Gravel 20 mm',basis:'ssd',mass:'1050',abs:'0.8',ws:'1062.5',ds:'1050'}]}}});

/* ================= TOOL: aggsg ================= */
MH.def({id:'aggsg',grp:'m_moist',std:'ASTM C127 / C128',ed:'C127-24 / C128-22 (verify against your copy)',
 verify:['الصيغ مطابقة لـ FHWA وITD T 84 وFDOT FM 1-T084','Formulas match FHWA, ITD T 84 and FDOT FM 1-T084'],
 name:['الكثافة النوعية والامتصاص (خشن / ناعم)','Specific gravity and absorption (coarse / fine)'],
 desc:['OD وSSD والظاهرية والامتصاص من قراءات الميزان، كما تدخل في حسابات الخلطة.','OD, SSD, apparent SG and absorption from balance readings, ready for the mix design.'],
 about:['خشن (C127): A جاف، B مشبع جاف السطح، C مغمور. ناعم (C128 بالبكنومتر): S مشبع جاف السطح، A جاف، B بكنومتر+ماء، C بكنومتر+عينة+ماء.','Coarse (C127): A oven-dry, B SSD, C submerged. Fine (C128 pycnometer): S SSD, A oven-dry, B pycnometer+water, C pycnometer+sample+water.'],
 steps:[['خشن: اغمر 24 ساعة، جفف السطح، زن B، زن مغموراً C، جفف زن A','Coarse: soak 24 h, surface-dry, weigh B, weigh submerged C, dry and weigh A'],['ناعم: ضع S في البكنومتر، املأ بالماء، حرّك الهواء، زن C، ثم جفف A','Fine: place S in the pycnometer, fill with water, remove air, weigh C, then dry A']],
 fields:[],
 tables:[{id:'c',title:['خشن C127','Coarse C127'],cols:[tcol('id',['العينة','Sample']),ncol('A',['A كتلة جافة','A oven-dry'],'g',{min:0}),ncol('B',['B مشبعة جافة السطح','B SSD'],'g',{min:0}),ncol('C',['C مغمورة في الماء','C submerged'],'g',{min:0})],rows:2},
  {id:'f',title:['ناعم C128','Fine C128'],cols:[tcol('id',['العينة','Sample']),ncol('S',['S مشبعة جافة السطح','S SSD'],'g',{min:0}),ncol('A',['A كتلة جافة','A oven-dry'],'g',{min:0}),ncol('B',['B بكنومتر + ماء','B pycnometer + water'],'g',{min:0}),ncol('C',['C بكنومتر + عينة + ماء','C pycnometer + sample + water'],'g',{min:0})],rows:2}],
 calc(d,R){
  const c=rowsOK(d,'c',['A','B','C']),fi=rowsOK(d,'f',['S','A','B','C']);
  if(!c.length&&!fi.length)return R.err('أدخل قراءات خشن أو ناعم','Enter coarse or fine readings');
  const ct=[],ft=[];
  c.forEach(r=>{const A=N(r.raw.A),B=N(r.raw.B),C=N(r.raw.C);
   if(![A,B,C].every(ok)||!(B>C)||!(A>C)||B<A*0.999){R.err('خشن الصف {row}: قراءات غير منطقية (يجب B>C وA>C وB≥A)','Coarse row {row}: unrealistic readings (need B>C, A>C, B≥A)',{row:r.i+1});return}
   const od=A/(B-C),ssd=B/(B-C),ap=A/(A-C),ab=(B-A)/A*100;ct.push([r.raw.id||r.i+1,od,ssd,ap,ab]);
   R.step('Coarse '+(r.raw.id||r.i+1)+': OD = A/(B-C) = '+A+'/('+B+'-'+C+') = '+fmt(od,4)+'; SSD = B/(B-C) = '+fmt(ssd,4)+'; apparent = A/(A-C) = '+A+'/('+A+'-'+C+') = '+fmt(ap,4)+'; Abs = (B-A)/A x 100 = '+fmt(ab,3)+' %')});
  fi.forEach(r=>{const S=N(r.raw.S),A=N(r.raw.A),B=N(r.raw.B),C=N(r.raw.C);
   if(![S,A,B,C].every(ok)||!(B+S>C)||!(B+A>C)||S<A*0.999){R.err('ناعم الصف {row}: قراءات غير منطقية','Fine row {row}: unrealistic readings',{row:r.i+1});return}
   const od=A/(B+S-C),ssd=S/(B+S-C),ap=A/(B+A-C),ab=(S-A)/A*100;ft.push([r.raw.id||r.i+1,od,ssd,ap,ab]);
   R.step('Fine '+(r.raw.id||r.i+1)+': OD = A/(B+S-C) = '+A+'/('+B+'+'+S+'-'+C+') = '+fmt(od,4)+'; SSD = S/(B+S-C) = '+fmt(ssd,4)+'; apparent = A/(B+A-C) = '+fmt(ap,4)+'; Abs = (S-A)/A x 100 = '+fmt(ab,3)+' %')});
  if(R.errors.length)return;
  const H=['#',['SG جاف (OD)','SG OD'],['SG مشبع (SSD)','SG SSD'],['SG ظاهري','Apparent SG'],['الامتصاص','Absorption','%']];
  if(ct.length)R.tab('خشن','Coarse',H,ct,[0,3,3,3,2]);if(ft.length)R.tab('ناعم','Fine',H,ft,[0,3,3,3,2]);
  const mk=(lab,en,rows)=>{if(!rows.length)return;R.kpi('SG جاف '+lab,'OD SG '+en,mean(rows.map(r=>r[1])),'',3,1).kpi('امتصاص '+lab,'Absorption '+en,mean(rows.map(r=>r[4])),'%',2,1)};
  mk('خشن','coarse',ct);mk('ناعم','fine',ft);
  R.eq('Coarse: SG_OD = A/(B-C); SG_SSD = B/(B-C); SG_app = A/(A-C); Abs = (B-A)/A x 100','Fine: SG_OD = A/(B+S-C); SG_SSD = S/(B+S-C); SG_app = A/(B+A-C); Abs = (S-A)/A x 100');
  R.src(SRC.c127);R.src(SRC.c128);
  R.assumeT('الكثافة النوعية نسبية إلى كثافة الماء. لا يُطبَّق هنا تصحيح درجة الحرارة.','Specific gravity is relative to water. No temperature correction is applied here.');
  R.note('استخدم SG الجاف (OD) والامتصاص في أدوات تصميم الخلطة. هذه نتيجة حساب بلا حدود قبول.','Use OD SG and absorption in the mix design tools. Calculation result only, no acceptance limits.');
  R.sum={c:ct.length,f:ft.length};
 },
 ex:{f:{},t:{c:[{id:'CA-1',A:'2000',B:'2018',C:'1260'}],f:[{id:'FA-1',S:'500',A:'490.5',B:'670',C:'977'}]}}});

/* ================= TOOL: tgt ================= */
/* ACI 301-16 Table 4.2.3.3(b) modification factor for s when fewer than 30 tests (318-11 Table 5.3.2.1 footnote; precast.org table): 15->1.16, 20->1.08, 25->1.03, 30+->1.00, linear interpolation between */
function kfac(n){if(n>=30)return 1;const P=[[15,1.16],[20,1.08],[25,1.03],[30,1.0]];for(let i=0;i<3;i++){const[x0,k0]=P[i],[x1,k1]=P[i+1];if(n>=x0&&n<=x1)return k0+(n-x0)*(k1-k0)/(x1-x0)}return 1}
MH.fn.kfac=kfac;
function fcrOf(fc,s,n){ // ACI 318-19 Table 26.4.3.1; n = number of tests in the record (optional)
  const norec=()=>fc<21?{v:fc+7.0,eq:'n1'}:fc<=35?{v:fc+8.3,eq:'n2'}:{v:1.1*fc+5.0,eq:'n3'};
  if(ok(s)){
    if(ok(n)&&n<15){const r=norec();r.few=n;return r} // ACI: fewer than 15 tests -> use the no-record margins
    const k=ok(n)?kfac(n):1,se=s*k;
    if(fc<=35)return {v:Math.max(fc+1.34*se,fc+2.33*se-3.5),a:fc+1.34*se,b:fc+2.33*se-3.5,eq:'a',k,se,n:ok(n)?n:null};
    return {v:Math.max(fc+1.34*se,0.9*fc+2.33*se),a:fc+1.34*se,b:0.9*fc+2.33*se,eq:'b',k,se,n:ok(n)?n:null};
  }
  return norec();
}
MH.fn.fcrOf=fcrOf;
MH.def({id:'tgt',grp:'m_mix',std:'ACI 301-16 §4.2.3 (via ACI 318-19 §26.4.3.1(b)) · ACI 214R-11',ed:'ACI 301-16 / ACI 214R-11 (verify against your copy)',
 verify:['معادلات f′cr موثَّقة مقابل مصادر حرة متعددة مطابقة لـ ACI 318-19 جدول 26.4.3.1 وACI 301-16 (PCI Journal، precast.org، PCA EB001 metric جدول 9-11، مرجع المستخدم). ثابت 3.5 MPa يطابق §26.12.3.1. ملاحظة: جدول PCA المترى يطبع 8.5 بدلاً من 8.3 MPa للنطاق 21-35 بدون سجل؛ المستخدم هنا 8.3 (1200 psi =) وفق ACI 318M','f′cr equations verified against multiple free sources matching ACI 318-19 Table 26.4.3.1 and ACI 301-16 (PCI Journal, precast.org, PCA EB001 metric Table 9-11, the user\'s workbook). The 3.5 MPa constant matches §26.12.3.1. Note: the PCA metric table prints 8.5 instead of 8.3 MPa for the 21-35 no-record band; 8.3 (= 1200 psi) per ACI 318M is used here'],
 name:['المقاومة المتوسطة المطلوبة f′cr','Required average strength f′cr'],
 desc:['من المقاومة المحددة f′c والانحراف المعياري للمصنع أو بدونه.','From specified strength f′c with plant standard deviation, or without records.'],
 about:['تُصمَّم الخلطة لمتوسط أعلى من f′c. مع سجل اختبارات يُستخدم الانحراف المعياري s (مصحَّح لعدد الاختبارات من قِبلك). بدون سجل تُستخدم الزيادات الثابتة.','The mix is proportioned for an average above f′c. With a test record the standard deviation s is used (corrected by you for the number of tests). Without records the fixed margins apply.'],
 steps:[['أدخل f′c من مواصفة المشروع','Enter f′c from the project specification'],['أدخل s وعدد اختبارات السجل n إن وُجدا؛ البرنامج يطبق معامل التصحيح تلقائياً عند n أقل من 30','Enter s and the record size n if available; the program applies the modification factor automatically when n is below 30'],['إن تُرك s فارغاً تُطبَّق قواعد عدم وجود سجل','Leave s blank to apply the no-record margins']],
 fields:[f('fc',['المقاومة المحددة f′c','Specified strength f′c'],'MPa',{req:1,min:5,max:100}),f('s',['الانحراف المعياري s (اختياري)','Standard deviation s (optional)'],'MPa',{min:0}),f('n',['عدد الاختبارات في السجل n (اختياري)','Number of tests in the record n (optional)'],'',{min:1,max:10000,dec:0})],tables:[],
 calc(d,R){
  const fc=N(d.f.fc),s=N(d.f.s),n=N(d.f.n);const r=fcrOf(fc,ok(s)?s:NaN,ok(n)?n:NaN);
  if(r.few){R.step('n = '+r.few+' < 15 tests: ACI 318 does not allow s from fewer than 15 tests; the no-record margins below apply (Table 26.4.3.3 / 318-11 Table 5.3.2.2)')}
  if(ok(s)&&!r.few){R.step('s = '+fmt(s,2)+' MPa, f′c = '+fmt(fc,1)+' MPa ('+(fc<=35?'f′c ≤ 35 MPa':'f′c > 35 MPa')+')');
   if(ok(n)){R.step('n = '+fmt(n,0)+' tests -> modification factor k = '+fmt(r.k,4)+' (Table 26.4.3.2: 15->1.16, 20->1.08, 25->1.03, 30+->1.00, interpolated)');
    if(r.k>1)R.step('s (modified) = k x s = '+fmt(r.k,4)+' x '+fmt(s,2)+' = '+fmt(r.se,3)+' MPa')}
   else R.step('No test count entered: s used as entered (assumes a record of 30 tests or more, k = 1.00)');
   R.step('(a) f′cr = f′c + 1.34 s = '+fmt(fc,1)+' + 1.34 x '+fmt(r.se,3)+' = '+fmt(r.a,2)+' MPa');
   R.step('(b) f′cr = '+(fc<=35?'f′c + 2.33 s - 3.5 = '+fmt(fc,1)+' + 2.33 x '+fmt(r.se,3)+' - 3.5':'0.90 f′c + 2.33 s = 0.90 x '+fmt(fc,1)+' + 2.33 x '+fmt(r.se,3))+' = '+fmt(r.b,2)+' MPa');
   R.step('f′cr = larger of (a) and (b) = '+fmt(r.v,2)+' MPa');
   R.eq('f′c ≤ 35: f′cr = max( f′c + 1.34 s ; f′c + 2.33 s - 3.5 )','f′c > 35: f′cr = max( f′c + 1.34 s ; 0.90 f′c + 2.33 s )')}
  if(!ok(s)||r.few){const tx={n1:'f′c < 21: f′cr = f′c + 7.0 = '+fmt(fc,1)+' + 7.0',n2:'21 ≤ f′c ≤ 35: f′cr = f′c + 8.3 = '+fmt(fc,1)+' + 8.3',n3:'f′c > 35: f′cr = 1.10 f′c + 5.0 = 1.10 x '+fmt(fc,1)+' + 5.0'};
   R.step('No test record: '+tx[r.eq]+' = '+fmt(r.v,2)+' MPa');R.eq('No record: f′c < 21: f′c + 7.0 ; 21 to 35: f′c + 8.3 ; > 35: 1.10 f′c + 5.0')}
  R.kpi('f′c','Specified f′c',fc,'MPa',1).kpi('f′cr المطلوبة','Required f′cr',r.v,'MPa',2,1).kpi('الزيادة','Margin',r.v-fc,'MPa',2);
  R.src(SRC.c318);
  R.assumeT('الوحدات MPa. عند إدخال n يطبَّق معامل ACI 301-16 جدول 4.2.3.3(b) تلقائياً (15-29 اختباراً، بالاستكمال الخطي). بدون n يُفترض سجل من 30 اختباراً أو أكثر (k = 1). أقل من 15 اختباراً: تُطبق زيادات عدم وجود سجل.','Units MPa. When n is entered, the ACI 301-16 Table 4.2.3.3(b) factor is applied automatically (15-29 tests, linear interpolation). Without n, a record of 30+ tests is assumed (k = 1). Fewer than 15 tests: the no-record margins apply.');
  R.assumeT('3.5 MPa هي قيمة ACI 318-19 (الإصدارات الأقدم 3.45). راجع نسختك المعتمدة.','3.5 MPa is the ACI 318-19 value (older editions used 3.45). Check your approved copy.');
  R.note('نتيجة حساب لقيمة التصميم، لا تعني قبول الخرسانة. معايير القبول الفعلية من مواصفة المشروع.','This is a design-value calculation, not concrete acceptance. Acceptance criteria come from the project specification.');
  R.sum={fcr:r.v};
 },
 ex:{f:{fc:'30',s:'3.5'},t:{}}});

/* ================= TOOL: aci ================= */
const SLUMP=[['25','25 – 50 mm','25 – 50 mm'],['75','75 – 100 mm','75 – 100 mm'],['150','150 – 175 mm','150 – 175 mm']];
const AEOPT=[['none','بدون هواء مُحبَس (هواء حبيس فقط)','Non-air-entrained (entrapped air only)'],['moderate','هواء مُحبَس: فئة التعرض F1 (ACI 211.1-22) = تعرض متوسط في طبعة 91','Air-entrained: Exposure Class F1 (ACI 211.1-22) = moderate in the 1991 edition'],['severe','هواء مُحبَس: فئتا التعرض F2 وF3 (ACI 211.1-22) = تعرض شديد في طبعة 91','Air-entrained: Exposure Classes F2 and F3 (ACI 211.1-22) = severe in the 1991 edition'],['mild','هواء مُحبَس: تعرض خفيف (طبعة 1991 فقط، غير موجود في 22)','Air-entrained: mild exposure (1991 edition only, not in the 2022 edition)']];
const SZOPT=SIZES.map(x=>[String(x),x+' mm',x+' mm']);
function aciCalc(d,R){
  const fc=N(d.f.fc),sizeI=SIZES.indexOf(N(d.f.nms)),sl=d.f.slump,ae=d.f.ae||'none';
  if(sizeI<0)return R.err('حجم الركام الاسمي غير موجود في جدول ACI','Nominal maximum size not in the ACI table');
  let fcr;
  if(d.f.fcrm==='direct'){fcr=N(d.f.fcr);if(!ok(fcr)){return R.err('أدخل f′cr','Enter f′cr')}R.step('Step 1: f′cr entered directly = '+fmt(fcr,2)+' MPa')}
  else{const s=N(d.f.s),nn=N(d.f.n);const r=fcrOf(fc,ok(s)?s:NaN,ok(nn)?nn:NaN);fcr=r.v;
  if(ok(nn)&&r.few)R.step('Step 1: n = '+fmt(nn,0)+' < 15 tests -> no-record margins apply');
  else if(ok(nn)&&ok(s))R.step('Step 1: n = '+fmt(nn,0)+' tests -> k = '+fmt(r.k,4)+', s (modified) = '+fmt(r.se,3)+' MPa');
  R.step('Step 1: f′cr from f′c = '+fmt(fc,1)+' MPa'+(ok(s)&&!r.few?' and s = '+fmt(ok(nn)?r.se:s,2)+' MPa'+(ok(nn)?' (after the n factor)':''):' (no test record)')+' -> '+fmt(fcr,2)+' MPa (ACI 301-16 §4.2.3 per ACI 318-19 §26.4.3.1(b))')}
  const col=ae==='none'?'ne':'ae',W0=WATER[col][sl][sizeI],air=AIR[ae][sizeI];
  const wr=ok(N(d.f.wr))?N(d.f.wr):0,W=W0*(1-wr/100);
  R.step('Step 2: Table 6.3.3 (SI): nominal max '+SIZES[sizeI]+' mm, slump band starting '+sl+' mm, '+(ae==='none'?'non-air-entrained':'air-entrained, '+({mild:'mild (ACI 211.1-91 only)',moderate:'Exposure Class F1 (-22; moderate in -91)',severe:'Exposure Classes F2/F3 (-22; severe in -91)'}[ae]||ae)+' exposure')+' -> water = '+W0+' kg/m3, air = '+air+' %');
  if(wr>0)R.step('Water after water reducer (user-entered '+fmt(wr,1)+' %): '+W0+' x (1 - '+fmt(wr,1)+'/100) = '+fmt(W,2)+' kg/m3');
  const wcm_t=interp(WCM[col],fcr);
  if(!ok(wcm_t))return R.err('f′cr = '+fmt(fcr,1)+' MPa خارج مدى جدول ACI ('+(col==='ne'?'15 – 40':'15 – 35')+' MPa) لهذا النوع. لا يُستقرأ خارج الجدول. استخدم w/cm من خلطات تجريبية أو من المواصفة.','f′cr = '+fmt(fcr,1)+' MPa is outside the ACI table range ('+(col==='ne'?'15 to 40':'15 to 35')+' MPa) for this type. No extrapolation. Use a w/cm from trial batches or the specification.');
  R.step('Step 3: Table 6.3.4(a) (SI) at f′cr = '+fmt(fcr,2)+' MPa, linear interpolation -> w/cm = '+fmt(wcm_t,4));
  let wcm=wcm_t;const wmax=N(d.f.wmax);
  if(ok(wmax)&&wmax<wcm){wcm=wmax;R.step('User durability limit w/cm max = '+fmt(wmax,3)+' is lower: w/cm used = '+fmt(wcm,4))}
  let cm=W/wcm;const cmin=N(d.f.cmin);R.step('Step 4: cementitious = water / (w/cm) = '+fmt(W,2)+' / '+fmt(wcm,4)+' = '+fmt(cm,1)+' kg/m3');
  if(ok(cmin)&&cm<cmin){cm=cmin;R.step('User minimum cementitious '+fmt(cmin,0)+' kg/m3 governs: cm = '+fmt(cm,1)+'; w/cm becomes '+fmt(W/cm,4));wcm=W/cm}
  const pf=N(d.f.pfa)||0,ps=N(d.f.pgg)||0,pq=N(d.f.psf)||0;
  if(pf+ps+pq>100)return R.err('مجموع نسب الإحلال أكبر من 100%','Replacement percentages add to more than 100 %');
  const mf=cm*pf/100,ms=cm*ps/100,mq=cm*pq/100,mc=cm-mf-ms-mq;
  const sgc=N(d.f.sgc_cem);
  for(const [p,k] of [[pf,'sgfa'],[ps,'sggg'],[pq,'sgsf']]){if(p>0&&!ok(N(d.f[k])))return R.err('أدخل الكثافة النوعية للمادة الإسمنتية المستبدلة','Enter the specific gravity of each cementitious material used')}
  if(pf+ps+pq>0)R.step('SCM (percent of total cementitious by mass): fly ash '+fmt(pf,1)+' %, GGBFS '+fmt(ps,1)+' %, silica fume '+fmt(pq,1)+' % -> cement '+fmt(mc,1)+', fly ash '+fmt(mf,1)+', GGBFS '+fmt(ms,1)+', silica fume '+fmt(mq,1)+' kg/m3');
  const Vcm=mc/(sgc*1000)+(mf>0?mf/(N(d.f.sgfa)*1000):0)+(ms>0?ms/(N(d.f.sggg)*1000):0)+(mq>0?mq/(N(d.f.sgsf)*1000):0);
  let Vad=0,Mad=0,Wad=0;const adm=[];
  rowsOK(d,'x',['name','dose']).forEach(r=>{const dose=N(r.raw.dose),den=N(r.raw.den),wp=ok(N(r.raw.wp))?N(r.raw.wp):0;
   if(!ok(dose)||!ok(den)||den<=0){R.err('إضافة الصف {row}: الجرعة أو الكثافة ناقصة','Admixture row {row}: dose or density missing',{row:r.i+1});return}
   const L=dose*cm/100,m=L*den,w=m*wp/100;Vad+=L/1000;Mad+=m;Wad+=w;adm.push([r.raw.name||r.i+1,dose,L,m,w]);
   R.step('Admixture '+(r.raw.name||r.i+1)+': '+fmt(dose,3)+' L/100 kg x '+fmt(cm,1)+'/100 = '+fmt(L,3)+' L/m3; mass = '+fmt(L,3)+' x '+fmt(den,3)+' = '+fmt(m,3)+' kg; water in it = '+fmt(w,3)+' kg')});
  if(R.errors.length)return;
  const Wadd=W-Wad;if(Wadd<=0)return R.err('ماء الإضافات أكبر من ماء الخلط','Water inside admixtures exceeds the mixing water');
  const fm=N(d.f.fm),b=cav(SIZES[sizeI],fm);
  if(!ok(b))return R.err('معامل نعومة الرمل خارج 2.40 – 3.00 (مدى جدول ACI)','Fine aggregate FM is outside 2.40 to 3.00 (ACI table range)');
  const drc=N(d.f.drc),sgg=N(d.f.sgg),sgs=N(d.f.sgs),abg=N(d.f.abg),abs_=N(d.f.abs);
  const CAod=b*drc;R.step('Step 5: Table 6.3.6 (SI): size '+SIZES[sizeI]+' mm, FM '+fmt(fm,2)+' -> dry-rodded bulk volume b = '+fmt(b,4)+'; coarse OD mass = b x DRC = '+fmt(b,4)+' x '+fmt(drc,0)+' = '+fmt(CAod,1)+' kg/m3');
  const Vw=Wadd/1000,Va=air/100,Vc=CAod/(sgg*1000),Vf=1-(Vw+Vad+Vcm+Va+Vc);
  R.step('Step 6: absolute volumes (m3/m3): water '+fmt(Vw,4)+' + admixture '+fmt(Vad,4)+' + cementitious '+fmt(Vcm,4)+' + air '+fmt(Va,4)+' + coarse '+fmt(Vc,4)+' = '+fmt(Vw+Vad+Vcm+Va+Vc,4));
  if(Vf<=0)return R.err('لا يتبقى حجم للركام الناعم: راجع البيانات','No volume left for fine aggregate: check the inputs');
  const FAod=Vf*sgs*1000;R.step('Fine aggregate volume = 1 - '+fmt(Vw+Vad+Vcm+Va+Vc,4)+' = '+fmt(Vf,4)+' m3; OD mass = '+fmt(Vf,4)+' x '+fmt(sgs,3)+' x 1000 = '+fmt(FAod,1)+' kg/m3');
  const CAssd=CAod*(1+abg/100),FAssd=FAod*(1+abs_/100);
  R.step('SSD masses: coarse = '+fmt(CAod,1)+' x (1 + '+fmt(abg,2)+'/100) = '+fmt(CAssd,1)+'; fine = '+fmt(FAod,1)+' x (1 + '+fmt(abs_,2)+'/100) = '+fmt(FAssd,1)+' kg/m3');
  const dens=mc+mf+ms+mq+Wadd+Mad+CAssd+FAssd;R.step('Fresh density (SSD design) = Σ masses = '+fmt(dens,1)+' kg/m3');
  const rowsT=[['Cement',mc,sgc,mc/(sgc*1000)]];if(mf>0)rowsT.push(['Fly ash',mf,N(d.f.sgfa),mf/(N(d.f.sgfa)*1000)]);if(ms>0)rowsT.push(['GGBFS',ms,N(d.f.sggg),ms/(N(d.f.sggg)*1000)]);if(mq>0)rowsT.push(['Silica fume',mq,N(d.f.sgsf),mq/(N(d.f.sgsf)*1000)]);
  rowsT.push(['Water (added)',Wadd,1,Vw]);adm.forEach(a=>rowsT.push(['Admixture '+a[0],a[3],'—',a[2]/1000]));rowsT.push(['Air',0,'—',Va]);rowsT.push(['Coarse (SSD)',CAssd,sgg,Vc]);rowsT.push(['Fine (SSD)',FAssd,sgs,Vf]);
  R.tab('الخلطة التصميمية لكل م³ (ركام SSD)','Design mix per m³ (aggregate SSD)',[['المادة','Material'],['الكتلة','Mass','kg/m³'],['SG','SG'],['الحجم المطلق','Absolute volume','m³/m³']],rowsT,[0,1,3,4]);
  R.kpi('f′cr','f′cr',fcr,'MPa',2).kpi('w/cm','w/cm',wcm,'',3,1).kpi('المواد الأسمنتية','Cementitious',cm,'kg/m³',1,1).kpi('الماء','Water (added)',Wadd,'kg/m³',1,1).kpi('هواء','Air',air,'%',1).kpi('ركام خشن SSD','Coarse SSD',CAssd,'kg/m³',1,1).kpi('ركام ناعم SSD','Fine SSD',FAssd,'kg/m³',1,1).kpi('الكثافة الطازجة','Fresh density',dens,'kg/m³',0);
  const sumV=Vw+Vad+Vcm+Va+Vc+Vf;R.step('Check: total absolute volume = '+fmt(sumV,6)+' m3 (must be 1.000000)');
  const mcc=N(d.f.mcg),mcf=N(d.f.mcs);let corr=null;
  if(ok(mcc)&&ok(mcf)){const rows=moistRows([{name:'Coarse',basis:'od',mass:CAod,abs:abg,mc:mcc},{name:'Fine',basis:'od',mass:FAod,abs:abs_,mc:mcf}]);const fr=rows[0].free+rows[1].free;corr={rows,add:Wadd-fr};
   R.step('Moisture correction: coarse MC '+fmt(mcc,2)+' %, fine MC '+fmt(mcf,2)+' % -> free water '+fmt(rows[0].free,2)+' + '+fmt(rows[1].free,2)+' = '+fmt(fr,2)+' kg/m3');
   R.step('Water to add at plant = '+fmt(Wadd,2)+' - ('+fmt(fr,2)+') = '+fmt(corr.add,2)+' kg/m3; coarse to weigh '+fmt(rows[0].wet,1)+', fine to weigh '+fmt(rows[1].wet,1)+' kg/m3');
   if(corr.add<0)return R.err('الماء الحر أكبر من ماء الخلط','Free water exceeds the mixing water');
   R.tab('بعد تصحيح الرطوبة (لكل م³)','After moisture correction (per m³)',[['المادة','Material'],['تُوزن','To weigh','kg/m³']],[['Water to add',corr.add],['Coarse (wet)',rows[0].wet],['Fine (wet)',rows[1].wet]],[0,1]);
   R.kpi('ماء الإضافة بعد التصحيح','Water to add after moisture correction',corr.add,'kg/m³',1,1)}
  else R.note('لم تُدخل رطوبة الركام: الخلطة معروضة بحالة SSD. استخدم أداة تصحيح الرطوبة.','Aggregate moisture not entered: mix shown at SSD. Use the moisture correction tool for plant masses.');
  if(ok(wmax)||ok(cmin)){R.check('w/cm مقابل الحد الأقصى المُدخل','w/cm vs entered maximum',wcm,'',ok(wmax)?wmax:'','-',3);R.check('المواد الأسمنتية مقابل الحد الأدنى المُدخل','Cementitious vs entered minimum',cm,ok(cmin)?cmin:'','','kg/m³',1)}
  else R.note('لا توجد حدود متانة مُدخلة (أقصى w/cm، أدنى مواد أسمنتية). أدخلها من مواصفة المشروع.','No durability limits entered (max w/cm, min cementitious). Enter them from the project specification.');
  R.eq('Water, air: ACI 211.1 Table 6.3.3 (SI) by slump band, nominal max size, exposure','w/cm: ACI 211.1 Table 6.3.4(a) vs f′cr, linear interpolation','Cementitious = Water / (w/cm)','Coarse OD mass = b x DRC (b: Table 6.3.6 by FM and size, interpolated in FM)','V_fine = 1 - (V_water + V_admix + V_cementitious + V_air + V_coarse) ; M_fine,OD = V_fine x SG_fine x 1000','SSD mass = OD mass x (1 + Abs/100)');
  R.src(SRC.aci,'ACI 211.1');R.src(SRC.c318);
  R.assumeT('جدول الماء للركام الزاوي جيد التدرج عند 20-25 °م؛ الركام المستدير يحتاج ماء أقل. الجدول للخلطة الأولية فقط وتُعدَّل بخلطات تجريبية.','The water table is for well-graded angular aggregate at 20-25 °C. Rounded aggregate needs less water. The table is a first estimate to be adjusted by trial batches.');
  R.assumeT('الكتل OD تعتمد على SG الجاف (OD) والامتصاص. كثافة الماء 1000 كجم/م³.','OD masses use the OD (bulk) specific gravity and absorption. Water density taken as 1000 kg/m3.');
  R.assumeT('نسب الإحلال بالكتلة من إجمالي المواد الأسمنتية يدخلها المستخدم. لا يوجد تأثير تلقائي للإضافات المعدنية على الماء أو المقاومة.','Replacement percentages (mass of total cementitious) are entered by the user. No automatic effect of SCMs on water or strength is assumed.');
  R.note('هذه نسب خلطة أولية للخلطات التجريبية وليست خلطة معتمدة.','These are first-trial proportions for trial batches, not an approved mix.');
  R.sum={fcr,wcm,cm,W:Wadd,air,CAssd,FAssd,dens,mc,mf,ms,mq,CAod,FAod,corr,Vtot:sumV,adm,Wad,Mad};
}
MH.fn.aciCalc=aciCalc;
const ACIF=[
 f('fc',['المقاومة المحددة f′c','Specified strength f′c'],'MPa',{req:1,min:5,max:100}),
 sel('fcrm',['مصدر f′cr','Source of f′cr'],[['calc','حساب من f′c (ACI 318-19)','Calculate from f′c (ACI 318-19)'],['direct','إدخال f′cr مباشرة','Enter f′cr directly']]),
 f('s',['الانحراف المعياري s (اختياري)','Standard deviation s (optional)'],'MPa',{min:0}),f('n',['عدد الاختبارات n (اختياري)','Number of tests n (optional)'],'',{min:1,max:10000,dec:0}),f('fcr',['f′cr المُدخلة (عند الاختيار)','Entered f′cr (if selected)'],'MPa',{min:5}),
 sel('slump',['هبوط الخلطة (فئة جدول ACI)','Slump (ACI table band)'],SLUMP),sel('nms',['المقاس الاسمي الأقصى للركام','Nominal maximum aggregate size'],SZOPT,{def:'19'}),sel('ae',['الهواء المحبوس / التعرض','Air entrainment / exposure'],AEOPT),
 f('wr',['خفض الماء بالملدّن (مُدخل، اختياري)','Water reduction by admixture (entered, optional)'],'%',{min:0,max:40,def:'0'}),
 f('wmax',['أقصى w/cm للمتانة (من المواصفة، اختياري)','Max w/cm for durability (from spec, optional)'],'-',{min:0.2,max:1}),f('cmin',['أدنى مواد أسمنتية (من المواصفة، اختياري)','Min cementitious (from spec, optional)'],'kg/m³',{min:0}),
 f('sgc_cem',['SG الأسمنت','Cement SG'],'-',{req:1,min:2,max:4}),
 f('pfa',['إحلال رماد متطاير','Fly ash replacement'],'%',{min:0,max:100,def:'0'}),f('sgfa',['SG الرماد المتطاير','Fly ash SG'],'-',{min:1,max:4}),
 f('pgg',['إحلال خبث الأفران GGBFS','GGBFS replacement'],'%',{min:0,max:100,def:'0'}),f('sggg',['SG الخبث','GGBFS SG'],'-',{min:1,max:4}),
 f('psf',['إحلال غبار السيليكا','Silica fume replacement'],'%',{min:0,max:100,def:'0'}),f('sgsf',['SG غبار السيليكا','Silica fume SG'],'-',{min:1,max:4}),
 f('fm',['معامل نعومة الرمل FM','Fine aggregate FM'],'-',{req:1,min:2.4,max:3}),f('drc',['الكتلة الحجمية الجافة المدموكة للخشن (C29)','Coarse dry-rodded bulk density (C29)'],'kg/m³',{req:1,min:500,max:2500}),
 f('sgg',['SG الجاف للخشن','Coarse OD SG'],'-',{req:1,min:1.5,max:4}),f('abg',['امتصاص الخشن','Coarse absorption'],'%',{req:1,min:0,max:20}),
 f('sgs',['SG الجاف للناعم','Fine OD SG'],'-',{req:1,min:1.5,max:4}),f('abs',['امتصاص الناعم','Fine absorption'],'%',{req:1,min:0,max:20}),
 f('mcg',['رطوبة الخشن الحالية (اختياري)','Current coarse moisture (optional)'],'%',{min:0}),f('mcs',['رطوبة الناعم الحالية (اختياري)','Current fine moisture (optional)'],'%',{min:0})];
const ADMT={id:'x',title:['الإضافات الكيميائية (سائلة)','Chemical admixtures (liquid)'],cols:[tcol('name',['الإضافة','Admixture']),ncol('dose',['الجرعة','Dosage'],'L/100 kg cm',{min:0}),ncol('den',['الكثافة','Density'],'kg/L',{min:0.5,max:2}),ncol('wp',['نسبة الماء في السائل','Water share of liquid'],'%',{min:0,max:100})],rows:2};
MH.def({id:'aci',grp:'m_mix',std:'ACI 211.1-91 (SI)',ed:'ACI 211.1-91 (R2009) / PRC-211.1-22 (verify against your copy)',
 verify:['جداول الماء/الهواء وw/cm والركام الخشن مطابقة لنص ACI PRC-211.1-22 (نسخة المستخدم، 2026-12-04) ولمصادر ACI 211.1-91 وPCA EB001 وVDOT. الهواء: F1 = متوسط و F2/F3 = شديد في طبعة 91، وصف خفيف غير موجود في 22. قاعدة f′cr من ACI 318-19 جدول 26.4.3.1 موثَّقة بمصادر حرة متعددة','Water/air, w/cm and coarse aggregate tables match the ACI PRC-211.1-22 text (user copy, 2026-12-04) and ACI 211.1-91, PCA EB001, VDOT. Air: F1 = moderate and F2/F3 = severe of the 1991 edition; the mild row is not in the 2022 edition. The ACI 318-19 Table 26.4.3.1 f′cr rule is verified against multiple free sources'],
 name:['تصميم الخلطة ACI 211.1 (الحجم المطلق)','ACI 211.1 mix design (absolute volume)'],
 desc:['f′cr، الماء والهواء، w/cm، الركام الخشن والناعم، الإحلال بالرماد/الخبث/السيليكا، الإضافات، وتصحيح الرطوبة.','f′cr, water and air, w/cm, coarse and fine aggregate, fly ash/GGBFS/silica fume, admixtures and moisture correction.'],
 about:['الطريقة تسع خطوات: الهبوط، المقاس، الماء والهواء (جدول 6.3.3)، w/cm من f′cr (6.3.4)، المواد الأسمنتية، الركام الخشن من جدول 6.3.6، الناعم بالحجم المطلق، تصحيح الرطوبة، خلطات تجريبية. جميع الجداول بالنظام SI ولا استقراء خارجها.','Nine-step method: slump, size, water and air (Table 6.3.3), w/cm from f′cr (6.3.4), cementitious, coarse aggregate from Table 6.3.6, fine by absolute volume, moisture, trial batches. All tables in SI, no extrapolation outside them.'],
 steps:[['أدخل f′c والهبوط والمقاس والتعرض','Enter f′c, slump, size and exposure'],['أدخل خصائص المواد من اختبارات C127/C128/C29/C136','Enter material properties from C127/C128/C29/C136 tests'],['أدخل الحدود المطلوبة من المواصفة إن وُجدت','Enter any limits required by the specification'],['راجع الخطوات ثم جرّب الخلطة (أداة الخلطة التجريبية)','Review the steps, then trial-batch the mix (trial mix tool)']],
 fields:ACIF,tables:[ADMT],calc:(d,R)=>aciCalc(d,R),
 ex:{f:{fc:'30',fcrm:'calc',s:'',fcr:'',slump:'75',nms:'19',ae:'none',wr:'0',wmax:'',cmin:'',sgc_cem:'3.15',pfa:'0',sgfa:'',pgg:'0',sggg:'',psf:'0',sgsf:'',fm:'2.7',drc:'1600',sgg:'2.65',abg:'0.8',sgs:'2.62',abs:'1.2',mcg:'1.5',mcs:'4.5'},t:{x:[]}}});

/* ================= TOOL: trial ================= */
MH.def({id:'trial',grp:'m_mix',std:'ACI 211.1 §6.3.9 · ASTM C138',ed:'ACI 211.1-91 (verify against your copy)',
 verify:['موثّق: ACI PRC-211.1-22 البند 5.3.10: 10 lb/yd³ لكل 1 بوصة هبوط (5.93 كجم/م³ لكل 25 مم) و5 lb/yd³ لكل 1% هواء (2.97 كجم/م³). الحجم الناتج بصيغة C138','Verified: ACI PRC-211.1-22 section 5.3.10: 10 lb/yd³ per 1 in. slump (5.93 kg/m³ per 25 mm) and 5 lb/yd³ per 1 % air (2.97 kg/m³). Yield per C138 form'],
 name:['حاسبة الخلطة التجريبية','Trial mix calculator'],
 desc:['الحجم الناتج من الكثافة المقاسة، وتعديل الماء للهبوط والهواء، وإعادة حساب الخلطة.','Yield from measured density, water adjustment for slump and air, revised proportions.'],
 about:['من كتل الخلطة التجريبية الفعلية والكثافة المقاسة (C138) يُحسب الحجم الناتج. يُعدَّل الماء بـ 5.93 كجم/م³ لكل 25 مم هبوط (10 lb/yd³ لكل بوصة) و2.97 كجم/م³ لكل 1% هواء (5 lb/yd³)، ويُحافظ على w/cm ويبقى حجم الخشن ثابتاً ويُحسب الناعم بالحجم المطلق.','From the actual trial masses and measured density (C138) the yield is found. Water is adjusted 5.93 kg/m³ per 25 mm slump (10 lb/yd³ per in.) and 2.97 kg/m³ per 1 % air (5 lb/yd³), w/cm is kept, coarse volume is kept and fine aggregate is found by absolute volume.'],
 steps:[['اخلط الخلطة التجريبية بالتصميم وسجل الكتل الفعلية بما فيها أي ماء أضيف','Mix the trial batch and record the actual masses including any water added'],['قس الهبوط والهواء والكثافة الطازجة (C138)','Measure slump, air and fresh density (C138)'],['أدخل الهدف للهبوط والهواء','Enter the target slump and air']],
 fields:[f('rho',['الكثافة الطازجة المقاسة (C138)','Measured fresh density (C138)'],'kg/m³',{req:1,min:1500,max:3500}),f('sm',['الهبوط المقاس','Measured slump'],'mm',{min:0}),f('st',['الهبوط المطلوب','Target slump'],'mm',{min:0}),f('am',['الهواء المقاس','Measured air'],'%',{min:0,max:20}),f('at',['الهواء المطلوب','Target air'],'%',{req:1,min:0,max:20})],
 tables:[{id:'t',title:['كتل الخلطة التجريبية الفعلية','Actual trial batch masses'],cols:[tcol('name',['المادة','Material']),scol('kind',['النوع','Kind'],[['cement','أسمنت','Cement'],['scm','مادة أسمنتية مضافة','SCM'],['water','ماء كلي (بما أضيف)','Water (total added)'],['fine','ركام ناعم (SSD)','Fine aggregate (SSD)'],['coarse','ركام خشن (SSD)','Coarse aggregate (SSD)']]),ncol('sg',['SG','SG'],'-',{min:0.5,max:5}),ncol('m',['الكتلة الفعلية في الخلطة','Actual mass in batch'],'kg',{min:0})],rows:5}],
 calc(d,R){
  const rows=rowsOK(d,'t',['kind','m']).map(r=>({name:r.raw.name||('#'+(r.i+1)),kind:r.raw.kind,sg:N(r.raw.sg),m:N(r.raw.m)}));
  const by=k=>rows.filter(r=>r.kind===k);
  if(!(by('cement').length)||by('water').length!==1||by('fine').length!==1||by('coarse').length!==1)return R.err('يلزم أسمنت، وصف ماء واحد، وركام ناعم واحد، وركام خشن واحد','Need cement, exactly one water row, one fine and one coarse aggregate row');
  if(rows.some(r=>!ok(r.m)||r.m<=0||(r.kind!=='water'&&!(r.sg>0))))return R.err('كتلة أو SG ناقص في أحد الصفوف','Missing mass or SG in a row');
  const rho=N(d.f.rho),M=rows.reduce((s,r)=>s+r.m,0),Vy=M/rho;
  R.step('Batch mass M = '+rows.map(r=>fmt(r.m,2)).join(' + ')+' = '+fmt(M,2)+' kg');
  R.step('Yield Vy = M / density = '+fmt(M,2)+' / '+fmt(rho,1)+' = '+fmt(Vy,5)+' m3 (ASTM C138 form)');
  const pm=rows.map(r=>Object.assign({},r,{p:r.m/Vy}));
  pm.forEach(r=>R.step(r.name+' per m3 of actual concrete = '+fmt(r.m,2)+' / '+fmt(Vy,5)+' = '+fmt(r.p,2)+' kg/m3'));
  const cmRows=pm.filter(r=>r.kind==='cement'||r.kind==='scm'),cm=cmRows.reduce((s,r)=>s+r.p,0),W=pm.find(r=>r.kind==='water').p,CA=pm.find(r=>r.kind==='coarse'),FA=pm.find(r=>r.kind==='fine');
  const wcm=W/cm;R.step('Actual w/cm = '+fmt(W,2)+' / '+fmt(cm,2)+' = '+fmt(wcm,4));
  const sm=N(d.f.sm),st=N(d.f.st),am=N(d.f.am),at=N(d.f.at);
  const dS=(ok(sm)&&ok(st))?(st-sm)*5.93/25:0,dA=ok(am)?(am-at)*2.97:0;
  if(ok(sm)&&ok(st))R.step('Slump adjustment = (target - measured) x 5.93/25 = ('+fmt(st,0)+' - '+fmt(sm,0)+') x 5.93/25 = '+fmt(dS,2)+' kg/m3 of water');else R.note('لم يُدخل الهبوط: لا تعديل للهبوط.','Slump not entered: no slump adjustment.');
  if(ok(am))R.step('Air adjustment = (measured - target) x 2.97 = ('+fmt(am,2)+' - '+fmt(at,2)+') x 2.97 = '+fmt(dA,2)+' kg/m3 of water (more air than target: remove air, add water to hold slump)');else R.note('لم يُدخل الهواء المقاس: لا تعديل للهواء.','Measured air not entered: no air adjustment.');
  const W2=W+dS+dA;R.step('Revised water W2 = '+fmt(W,2)+' + '+fmt(dS,2)+' + '+fmt(dA,2)+' = '+fmt(W2,2)+' kg/m3');
  if(W2<=0)return R.err('الماء المعدَّل غير موجب','Revised water is not positive');
  const cm2=W2/wcm,k=cm2/cm;R.step('Revised cementitious = W2 / w/cm = '+fmt(W2,2)+' / '+fmt(wcm,4)+' = '+fmt(cm2,2)+' kg/m3 (each cementitious material scaled by '+fmt(k,5)+')');
  const Vcm2=cmRows.reduce((s,r)=>s+r.p*k/(r.sg*1000),0),Vc=CA.p/(CA.sg*1000),Vf=1-(W2/1000+Vcm2+Vc+at/100);
  R.step('Coarse kept at '+fmt(CA.p,2)+' kg/m3. Volumes: water '+fmt(W2/1000,4)+' + cementitious '+fmt(Vcm2,4)+' + coarse '+fmt(Vc,4)+' + air '+fmt(at/100,4)+' = '+fmt(1-Vf,4)+' -> fine volume '+fmt(Vf,4)+' m3');
  if(Vf<=0)return R.err('لا يتبقى حجم للناعم','No volume left for fine aggregate');
  const FA2=Vf*FA.sg*1000;R.step('Revised fine mass = '+fmt(Vf,4)+' x '+fmt(FA.sg,3)+' x 1000 = '+fmt(FA2,1)+' kg/m3');
  const out=[];cmRows.forEach(r=>out.push([r.name,r.p,r.p*k]));out.push(['Water',W,W2]);out.push([CA.name,CA.p,CA.p]);out.push([FA.name,FA.p,FA2]);
  R.tab('الخلطة المعدّلة لكل م³','Revised mix per m³',[['المادة','Material'],['من التجربة','From trial','kg/m³'],['المعدّلة','Revised','kg/m³']],out,[0,1,1]);
  const dens2=cm2+W2+CA.p+FA2;R.kpi('الحجم الناتج','Yield',Vy,'m³',4,1).kpi('w/cm','w/cm',wcm,'',3).kpi('الماء المعدّل','Revised water',W2,'kg/m³',1,1).kpi('المواد الأسمنتية المعدّلة','Revised cementitious',cm2,'kg/m³',1,1).kpi('الناعم المعدّل','Revised fine',FA2,'kg/m³',1,1).kpi('الكثافة المحسوبة بعد التعديل','Calculated density after revision',dens2,'kg/m³',0);
  R.eq('Vy = M / density (C138)','Slump: ΔW = (target - measured) mm x 5.93/25 kg/m3 (10 lb/yd3 per in.)','Air: ΔW = (measured air % - target air %) x 2.97 kg/m3 (5 lb/yd3 per 1 %)','C2 = W2 / (w/cm) ; coarse unchanged','V_fine = 1 - (W2/1000 + Σ C_i/(SG_i x 1000) + coarse/(SG x 1000) + air/100)');
  R.src(SRC.trial,'ACI 211.1 §6.3.9');
  R.assumeT('الكتل مُدخلة بحالة SSD للركام. العوامل 2 و3 كجم/م³ تقريبية وفق ACI ويجب التأكد بخلطة تجريبية جديدة.','Masses are entered with aggregate at SSD. The 2 and 3 kg/m³ factors are ACI approximations; confirm with a new trial batch.');
  R.note('الخلطة المعدّلة تحتاج خلطة تجريبية جديدة قبل الاعتماد.','The revised mix needs a new trial batch before it is relied on.');
  R.sum={Vy,W2,cm2,FA2};
 },
 ex:{f:{rho:'2380',sm:'60',st:'80',am:'1.5',at:'2.0'},t:{t:[{name:'Cement',kind:'cement',sg:'3.15',m:'14.0'},{name:'Water',kind:'water',sg:'',m:'7.2'},{name:'Sand',kind:'fine',sg:'2.62',m:'36.4'},{name:'Gravel',kind:'coarse',sg:'2.65',m:'51.0'}]}}});

/* ================= TOOL: batch ================= */
MH.def({id:'batch',grp:'m_mix',std:'ACI 211.1 §6.3.8 · ASTM C94 practice',ed:'Equations from definitions (see sources)',
 verify:['حساب جبري مباشر مع تحقق اتزان الماء وw/cm الفعلي. لا توجد قيم مفترضة للهالك أو الجرعات','Straight algebra with water-balance and effective-w/cm checks. No default wastage or dosages'],
 name:['حاسبة كميات الخلطة (باتش)','Batch quantity calculator'],
 desc:['كميات كل مادة للخلطة مع تصحيح رطوبة الركام والهالك وعدد الشاحنات.','Quantities of every material per batch with aggregate moisture correction, wastage and truck loads.'],
 about:['من الخلطة التصميمية لكل م³ (ركام SSD) ورطوبة الركام تُحسب كتل الوزن وماء الإضافة وكميات الإضافات الكيميائية لحجم الخلطة، مع نسبة هالك يدخلها المستخدم.','From the design mix per m³ (aggregate at SSD) and aggregate moisture, the masses to weigh, water to add and admixture quantities for the batch volume are computed, with a wastage % entered by the user.'],
 steps:[['أدخل الخلطة التصميمية لكل م³ (من أداة التصميم أو المعمل)','Enter the design mix per m³ (from the design tool or the lab)'],['أدخل رطوبة الركام الحالية','Enter current aggregate moisture'],['أدخل حجم الخلطة والهالك وسعة الشاحنة','Enter batch volume, wastage and truck capacity']],
 fields:[f('Wd',['ماء الخلط التصميمي الكلي','Total design mixing water'],'kg/m³',{req:1,min:1}),f('V',['حجم الطلب','Order volume'],'m³',{req:1,min:0.01}),f('waste',['نسبة الهالك (يدخلها المستخدم)','Wastage (entered by user)'],'%',{min:0,max:30,def:'0'}),f('cap',['سعة الشاحنة (اختياري)','Truck capacity (optional)'],'m³',{min:0.1})],
 tables:[{id:'c',title:['المواد الأسمنتية لكل م³','Cementitious per m³'],cols:[tcol('name',['المادة','Material']),ncol('m',['الكتلة لكل م³','Mass per m³'],'kg',{min:0})],rows:2},ADMT,{id:'a',title:['الركام','Aggregates'],cols:AGGCOLS,rows:2}],
 calc(d,R){
  const cm=rowsOK(d,'c',['m']).map(r=>({name:r.raw.name||('#'+(r.i+1)),m:N(r.raw.m)}));
  if(!cm.length||cm.some(r=>!ok(r.m)||r.m<=0))return R.err('أدخل المواد الأسمنتية','Enter the cementitious materials');
  const ag=aggRowsRead(d,R,'a');if(!ag.length&&!R.errors.length)R.err('أدخل ركاماً','Enter aggregates');if(R.errors.length)return;
  const Wd=N(d.f.Wd),Vo=N(d.f.V),waste=ok(N(d.f.waste))?N(d.f.waste):0,cap=N(d.f.cap),CM=cm.reduce((s,r)=>s+r.m,0),Vb=Vo*(1+waste/100);
  R.step('Batch volume = order x (1 + wastage/100) = '+fmt(Vo,3)+' x (1 + '+fmt(waste,1)+'/100) = '+fmt(Vb,3)+' m3');
  let Wad=0;const adm=[];
  rowsOK(d,'x',['name','dose']).forEach(r=>{const dose=N(r.raw.dose),den=N(r.raw.den),wp=ok(N(r.raw.wp))?N(r.raw.wp):0;if(!ok(dose)||!ok(den)||den<=0){R.err('إضافة الصف {row}: ناقصة','Admixture row {row}: incomplete',{row:r.i+1});return}
   const L=dose*CM/100,m=L*den,w=m*wp/100;Wad+=w;adm.push({name:r.raw.name||r.i+1,L,m,w});R.step('Admixture '+(r.raw.name||r.i+1)+': '+fmt(dose,3)+' L/100 kg x '+fmt(CM,1)+'/100 = '+fmt(L,3)+' L/m3; mass '+fmt(m,3)+' kg/m3; water in it '+fmt(w,3)+' kg/m3')});
  if(R.errors.length)return;
  const rows=moistRows(ag);moistSteps(R,rows);const free=rows.reduce((s,r)=>s+r.free,0),add=Wd-Wad-free;
  R.step('Water to add = design water - admixture water - Σ free = '+fmt(Wd,2)+' - '+fmt(Wad,3)+' - ('+fmt(free,2)+') = '+fmt(add,2)+' kg/m3');
  if(add<0)return R.err('الماء الحر أكبر من ماء التصميم','Free water exceeds the design water');
  const tot=[];cm.forEach(r=>tot.push([r.name,r.m,r.m*Vb]));tot.push(['Water to add',add,add*Vb]);rows.forEach(r=>tot.push([r.name+' (wet)',r.wet,r.wet*Vb]));adm.forEach(a=>tot.push(['Admixture '+a.name+' (L)',a.L,a.L*Vb]));
  R.tab('الكميات','Quantities',[['المادة','Material'],['لكل م³','Per m³','kg or L'],['للخلطة (مع الهالك)','Per batch (with wastage)','kg or L']],tot,[0,2,1]);
  const mass=CM+add+rows.reduce((s,r)=>s+r.wet,0)+adm.reduce((s,a)=>s+a.m,0);
  R.kpi('حجم الخلطة','Batch volume',Vb,'m³',3,1).kpi('ماء الإضافة للخلطة','Water to add per batch',add*Vb,'kg',1,1).kpi('مجموع المواد الأسمنتية للخلطة','Total cementitious per batch',CM*Vb,'kg',1).kpi('كتلة الخلطة الكلية','Total batch mass',mass*Vb,'kg',0).kpi('كتلة لكل م³ (تُوزن)','Mass per m³ (as weighed)',mass,'kg/m³',1);
  if(ok(cap)&&cap>0){const full=Math.floor(Vb/cap+1e-9),rem=Vb-full*cap;R.kpi('عدد الشاحنات','Truck loads',Math.ceil(Vb/cap-1e-9),'',0);R.step('Trucks: '+fmt(Vb,3)+' / '+fmt(cap,2)+' = '+fmt(Vb/cap,3)+' -> '+full+' full load(s)'+(rem>1e-6?' + '+fmt(rem,3)+' m3':''))}
  R.step('w/cm check: (water added + admixture water + Σ free)/CM = ('+fmt(add,2)+' + '+fmt(Wad,3)+' + '+fmt(free,2)+') / '+fmt(CM,1)+' = '+fmt((add+Wad+free)/CM,4)+' ; design '+fmt(Wd,2)+' / '+fmt(CM,1)+' = '+fmt(Wd/CM,4));
  R.kpi('w/cm الفعلي','Effective w/cm',(add+Wad+free)/CM,'',3);
  R.eq('Batch volume = order x (1 + wastage/100)','Quantity per batch = quantity per m3 x batch volume','Water to add = Wd - W_admix - Σ OD x (MC - Abs)/100','Wet mass = OD x (1 + MC/100)','Admixture L = dose (L/100 kg) x cementitious / 100');
  R.src(SRC.mois,'derived');
  R.assumeT('الهالك نسبة يحددها المستخدم؛ لا توجد قيمة مفترضة.','Wastage is a user-entered percentage; there is no default value.');
  R.assumeT('ماء الإضافات الكيميائية يُخصم من ماء الخلط المُضاف.','Water inside chemical admixtures is deducted from the mixing water to add.');
  R.note('الكميات حساب فقط، وتُراجع قبل التشغيل في المحطة.','Quantities are calculated only and must be reviewed before use at the plant.');
  R.sum={Vb,add,CM};
 },
 ex:{f:{Wd:'175',V:'6',waste:'2',cap:'8'},t:{c:[{name:'Cement',m:'350'}],x:[{name:'Superplasticizer',dose:'0.8',den:'1.08',wp:'70'}],a:[{name:'Sand',basis:'ssd',mass:'760',abs:'1.2',mc:'4.5'},{name:'Gravel 20 mm',basis:'ssd',mass:'1050',abs:'0.8',mc:'1.5'}]}}});
/* ================= TOOL: stat (ACI 214R / 318 strength statistics) ================= */
const D2={'2':1.128,'3':1.693,'4':2.059};
const RATE=[['ممتاز','Excellent'],['جيد جدًا','Very good'],['جيد','Good'],['مقبول','Acceptable'],['ضعيف','Poor']];
const rate=(v,th)=>{for(let i=0;i<4;i++)if(v<th[i])return RATE[i];return RATE[4]};
const RTH={v1:{field:[3,4,5,6],lab:[2,3,4,5]},s:{field:[2.8,3.4,4.1,4.8],lab:[1.4,1.7,2.1,2.4]},V:{field:[7,9,11,14],lab:[3.5,4.5,5,7]}};
MH.def({id:'stat',grp:'m_qc',std:'ACI 214R-11 / ACI 318-19 §26.12.3',ed:'ACI 214R-11 / ACI 318-19 (verify against your copy)',
 verify:['ثوابت d2 (جدول 4.1) والمعادلتان 4-5 و4-6 وجداول التقييم 4.3/4.4 طُوبقت خلية خلية مع ملف الإكسل المرجعي الخاص بك الذي يستشهد بنفس جداول ACI 214R-11؛ قبول ACI 318-19 §26.12.3 مطابق للمصادر الحرة المذكورة في أداة المقاومة المطلوبة','The d2 constants (Table 4.1), Eqs 4-5/4-6 and the Tables 4.3/4.4 rating thresholds were matched cell by cell against your reference workbook, which cites the same ACI 214R-11 tables; ACI 318-19 §26.12.3 acceptance matches the free sources cited under the required-strength tool'],
 name:['التحليل الإحصائي لمقاومة الخرسانة','Concrete strength statistical analysis'],
 desc:['x̄ وs وV وR̄، الانحراف داخل الشحنة s1 وV1، تقييم المختبر والعملية (جداول 4.3/4.4)، وقبول ACI 318 لكل اختبار.','x̄, s, V, R̄, within-batch s1 and V1, lab and overall control ratings (Tables 4.3/4.4), and ACI 318 acceptance per test.'],
 about:['أدخل نتائج كسر العينات لكل اختبار (حتى 4 عينات). يُحسب متوسط الاختبار والمدى ومتوسط آخر 3 اختبارات، ثم الإحصائيات الكلية والتقييم حسب ACI 214R-11 وقبول ACI 318. الحدود ثابتة من الجداول الرسمية وليست حدود قبول مشروع.','Enter the specimen results for each test (up to 4 specimens). The test average, range and moving 3-test average are computed, then overall statistics, ACI 214R-11 ratings and ACI 318 acceptance. The rating thresholds are fixed from the standard tables, not project acceptance limits.'],
 steps:[['سجّل نتائج الكسر بـ MPa لكل اختبار مع تاريخ الصب','Record the specimen results in MPa for each test with the cast date'],['اختر نوع العملية: إنتاج فعلي أو خلطة تجريبية معملية (يغيّر حدود التقييم)','Choose the process type: field production or lab trial batches (changes the rating thresholds)'],['اختر عدد العينات في الاختبار ليُختار d2 الصحيح','Choose the number of specimens per test so the correct d2 is used'],['راجع التقييم والقبول والملاحظات التلقائية','Review the ratings, acceptance and automatic notes']],
 fields:[f('fc',['المقاومة المحددة f′c','Specified strength f′c'],'MPa',{req:1,min:5,max:120}),
  sel('proc',['نوع العملية (تصنيف ACI 214R)','Process type (ACI 214R class)'],[['field','إنتاج فعلي (موقع/محطة)','Field production (plant/site)'],['lab','خلطة تجريبية (معمل)','Laboratory trial batches']]),
  sel('ns',['عدد العينات بالاختبار (لاختيار d2)','Specimens per test (selects d2)'],[['2','2','2'],['3','3','3'],['4','4','4']])],
 tables:[{id:'t',title:['نتائج الاختبارات','Test results'],cols:[tcol('d',['تاريخ الصب','Cast date']),ncol('a',['عينة 1','Specimen 1'],'MPa',{min:1}),ncol('b',['عينة 2','Specimen 2'],'MPa',{min:1}),ncol('c',['عينة 3','Specimen 3'],'MPa',{min:1}),ncol('e',['عينة 4','Specimen 4'],'MPa',{min:1})],rows:8}],
 calc(d,R){
  const fc=N(d.f.fc),proc=d.f.proc||'field',ns=d.f.ns||'2',d2v=D2[ns]||1.128;
  const raw=rowsOf(d,'t',['d','a','b','c','e']);
  const tests=[];
  raw.forEach(r=>{const v=['a','b','c','e'].map(k=>N(r.raw[k])).filter(ok);if(!v.length)return;
   const E=mean(v),Rg=v.length>=2?Math.max(...v)-Math.min(...v):null;
   tests.push({date:r.raw.d||'',n:v.length,E,Rg,row:r.i})});
  if(tests.length<1)return R.err('أدخل اختباراً واحداً على الأقل بنتيجة واحدة على الأقل','Enter at least one test with at least one result');
  const fcmin=fc<=35?fc-3.5:0.9*fc;
  R.step('ACI 318 single-test limit: f′c = '+fmt(fc,1)+' MPa '+(fc<=35?'≤ 35 -> f′c - 3.5 = '+fmt(fcmin,2):'> 35 -> 0.90 f′c = '+fmt(fcmin,2))+' MPa');
  tests.forEach((t,i)=>{t.G=null;
   if(i>=2){const w=[tests[i-2],tests[i-1],tests[i]];if(w.every(x=>x.E!=null)&&w[0].row+1===w[1].row&&w[1].row+1===w[2].row)t.G=(w[0].E+w[1].E+w[2].E)/3}
   t.okSingle=t.E>=fcmin;t.okAvg=t.G==null||t.G>=fc;t.pass=t.okSingle&&t.okAvg});
  const Es=tests.map(t=>t.E),n=Es.length,xb=mean(Es);
  const sd=n>=2?Math.sqrt(Es.reduce((s,x)=>s+(x-xb)*(x-xb),0)/(n-1)):NaN;
  const V=ok(sd)?sd/xb*100:NaN;
  const Rs=tests.filter(t=>t.Rg!=null).map(t=>t.Rg),Rb=Rs.length?mean(Rs):NaN;
  const s1=ok(Rb)?Rb/d2v:NaN,V1=ok(s1)?s1/xb*100:NaN;
  R.step('Test count n = '+n+'; overall mean x̄ = (Σ test averages)/n = '+fmt(xb,3)+' MPa');
  if(ok(sd))R.step('Sample SD s = sqrt( Σ(x - x̄)² / (n-1) ) = '+fmt(sd,3)+' MPa ; V = s/x̄ x 100 = '+fmt(V,2)+' %');
  if(ok(Rb))R.step('R̄ = mean of test ranges = '+fmt(Rb,3)+' MPa ; d2 (n='+ns+') = '+d2v+' ; s1 = R̄/d2 = '+fmt(s1,3)+' MPa ; V1 = s1/x̄ x 100 = '+fmt(V1,2)+' %');
  const rows=tests.map((t,i)=>[t.date||i+1,t.E,t.Rg==null?'—':t.Rg,t.G==null?'—':t.G,t.okSingle?'PASS':'FAIL',t.G==null?'—':(t.okAvg?'PASS':'FAIL'),t.pass?'PASS':'FAIL']);
  R.tab('نتائج كل اختبار وقبول ACI 318','Per-test results and ACI 318 acceptance',['#',['متوسط الاختبار','Test average','MPa'],['المدى R','Range R','MPa'],['متوسط 3 اختبارات','3-test average','MPa'],['القيمة المنفردة (الحد '+fmt(fcmin,1)+')','Single test (limit '+fmt(fcmin,1)+')'],['متوسط 3 اختبارات (الحد f′c)','3-test average (limit f′c)'],['النتيجة','Verdict']],rows,[0,2,2,2,0,0,0]);
  const npass=tests.filter(t=>t.pass).length;
  R.kpi('عدد الاختبارات','Test count',n,'',0).kpi('المتوسط الكلي x̄','Overall mean x̄',xb,'MPa',2,1).kpi('الانحراف المعياري s','Standard deviation s',sd,'MPa',3,1).kpi('معامل الاختلاف V','Coefficient of variation V',V,'%',2);
  R.kpi('متوسط المدى R̄','Mean range R̄',Rb,'MPa',3).kpi('داخل الشحنة s1','Within-batch s1',s1,'MPa',3,1).kpi('داخل الشحنة V1','Within-batch V1',V1,'%',2,1);
  R.kpiT('قبول ACI 318','ACI 318 acceptance',npass+' / '+n+(npass===n?' ✓':' ✗'),npass===n?1:0);
  let rLab=null,rAll=null;
  if(ok(V1)){rLab=rate(V1,RTH.v1[proc]);R.step('Within-batch rating (V1 = '+fmt(V1,2)+' %, '+(proc==='field'?'field':'lab trial')+' thresholds '+RTH.v1[proc].join(' / ')+') -> '+rLab[1]);
   R.kpiT('تقييم المختبر (داخل الشحنة)','Lab control rating (within-batch)',rLab[1]+' / '+rLab[0],rLab[0]==='ممتاز'||rLab[0]==='جيد جدًا'?1:0)}
  if(fc<=35&&ok(sd)){rAll=rate(sd,RTH.s[proc]);R.step('Overall rating by s = '+fmt(sd,2)+' MPa (f′c ≤ 35), thresholds '+RTH.s[proc].join(' / ')+' -> '+rAll[1])}
  else if(fc>35&&ok(V)){rAll=rate(V,RTH.V[proc]);R.step('Overall rating by V = '+fmt(V,2)+' % (f′c > 35), thresholds '+RTH.V[proc].join(' / ')+' -> '+rAll[1])}
  if(rAll)R.kpiT('تقييم العملية الإجمالية','Overall control rating',rAll[1]+' / '+rAll[0],rAll[0]==='ممتاز'||rAll[0]==='جيد جدًا'?1:0);
  const rtab=(title,th,u)=>R.tab(title[0],title[1],[['النوع','Type'],['ممتاز','Excellent'],['جيد جدًا','Very good'],['جيد','Good'],['مقبول','Acceptable'],['ضعيف','Poor']],[[MH.L(proc==='field'?'إنتاج فعلي (موقع/محطة)':'خلطة تجريبية (معمل)',proc==='field'?'Field production (plant/site)':'Lab trial batch'),'< '+th[0],th[0]+' – '+th[1],th[1]+' – '+th[2],th[2]+' – '+th[3],'> '+th[3]]],[0,0,0,0,0,0]);
  rtab(['حدود تقييم المختبر المطبقة (V1 %) — ACI 214R Table 4.3','Applied lab-control thresholds (V1 %) — ACI 214R Table 4.3'],RTH.v1[proc]);
  if(fc<=35)rtab(['حدود التقييم الإجمالي المطبقة (s, MPa) — ACI 214R Table 4.3','Applied overall thresholds (s, MPa) — ACI 214R Table 4.3'],RTH.s[proc]);
  else rtab(['حدود التقييم الإجمالي المطبقة (V %) — ACI 214R Table 4.4','Applied overall thresholds (V %) — ACI 214R Table 4.4'],RTH.V[proc]);
  if(rLab&&rLab[0]==='ضعيف')R.warn('التذبذب داخل الشحنة مرتفع: غالباً خلل في إجراءات المختبر (أخذ العينات، المعالجة، الكسر) وليس بالضرورة في جودة الخرسانة.','Within-batch variation is high: likely a lab procedure issue (sampling, curing, testing), not necessarily concrete quality.');
  if(rAll&&rAll[0]==='ضعيف')R.warn('تذبذب كبير في جودة الخرسانة المنتجة: راجع ضبط الخلطة ودقة الموازين ورطوبة الركام.','Overall variation is high: review mix control, scale accuracy and aggregate moisture.');
  if(n>=6){const h=Math.floor(n/2),f1=mean(Es.slice(0,n-h)),f2=mean(Es.slice(n-h));
   R.step('Trend: second-half average '+fmt(f2,2)+' vs first-half '+fmt(f1,2)+' MPa (3 % threshold)');
   if(f2<f1*0.97)R.warn('النتائج تنحدر مع الوقت ('+fmt(f2,1)+' مقابل '+fmt(f1,1)+' MPa): راجع الخامات والتحكم في الخلطة مؤخراً.','Results are trending down ('+fmt(f2,1)+' vs '+fmt(f1,1)+' MPa): review materials and mix control recently.');
   else R.note('لا يوجد انحدار واضح في اتجاه النتائج.','No clear downward trend in results.')}
  else R.note('عدد الاختبارات غير كافٍ لتحليل الاتجاه (يلزم 6 على الأقل).','Not enough tests for trend analysis (need at least 6).');
  if(n<30)R.note('عدد الاختبارات أقل من 30: الإحصائيات أولية ويُفضَّل استكمال 30 اختباراً قبل الحكم على العملية.','Fewer than 30 tests: statistics are preliminary; complete 30 tests before judging the process.');
  R.eq('Test average E = mean of specimens ; Range R = max - min','3-test moving average from the 3rd consecutive test','x̄ = ΣE/n ; s = sqrt( Σ(E - x̄)² / (n-1) ) ; V = s/x̄ x 100','R̄ = mean of ranges ; s1 = R̄/d2 (d2 = 1.128 / 1.693 / 2.059 for n = 2 / 3 / 4)','V1 = s1/x̄ x 100','Ratings: ACI 214R-11 Tables 4.3 & 4.4 (fixed thresholds shown above)','ACI 318 acceptance: 3-test average ≥ f′c AND single test ≥ f′c - 3.5 (f′c ≤ 35) or ≥ 0.90 f′c (f′c > 35)');
  R.src(SRC.c214,'ACI 214R-11');R.src(SRC.c318a,'ACI 318');
  R.assumeT('متوسط الـ 3 اختبارات يتطلب 3 صفوف متتالية ممتلئة في الجدول (مثل ملف Excel المرجعي).','The 3-test average requires 3 consecutive filled table rows (like the reference workbook).');
  R.assumeT('s هو انحراف معياري العينة (مقسوم على n-1) مثل Excel STDEV.','s is the sample standard deviation (divided by n-1), like Excel STDEV.');
  R.assumeT('تحليل الاتجاه يقارن النصف الأخير بالنصف الأول من الاختبارات المُدخلة بحد 3%.','The trend check compares the last half of the entered tests with the first half at a 3 % threshold.');
  R.note('تقييمات ACI 214R مستويات ضبط وليست قبولاً أو رفضاً للخرسانة. قبول ACI 318 يعتمد f′c المُدخلة.','ACI 214R ratings are control levels, not concrete acceptance. ACI 318 acceptance uses the entered f′c.');
  R.sum={n,xb,sd,V,Rb,d2:d2v,s1,V1,npass,nfail:n-npass};
 },
 ex:{f:{fc:'30',proc:'field',ns:'2'},t:{t:[{d:'2026-11-01',a:'31.0',b:'32.0'},{d:'2026-11-03',a:'30.5',b:'31.5'},{d:'2026-11-06',a:'32.0',b:'33.0'},{d:'2026-11-09',a:'29.0',b:'30.0'},{d:'2026-11-12',a:'31.0',b:'31.0'},{d:'2026-11-15',a:'32.0',b:'33.0'}]}}});
if(typeof module!=='undefined')module.exports=MH;
})(typeof window!=='undefined'?window:globalThis);
