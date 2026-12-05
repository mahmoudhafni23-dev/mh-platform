/* Independent reference checks for Module 8 (QC & statistics platform). Expected values are hand-worked here
   from plain arithmetic and the cited definitions (ASTM C39 P/A, C138 yield, C566 moisture correction,
   ACI 214R-11 mean/sd/CV and moving average, least-squares trend, +/-3s screening), not by calling the tool helpers. */
const MH=require('./eng.js');require('./qc.js');require('./inventory.js');
const results={};let P=0,F=0;
const near=(id,name,got,exp,tol)=>{const okk=typeof got==='number'&&Math.abs(got-exp)<=(tol==null?1e-6:tol);(results[id]=results[id]||{pass:0,fail:0});results[id].pass+=okk?1:0;results[id].fail+=okk?0:1;okk?P++:F++;if(!okk)console.log('FAIL '+id+' '+name+': got '+got+' expected '+exp)};
const eq=(id,name,got,exp)=>near(id,name,got?1:0,exp?1:0,0);
const run=(id,x)=>MH.run(id,x||MH.tests[id].ex,{});
const kp=(R,en)=>{const k=R.kpis.find(k=>MH.MHI.tr('en',k.k).startsWith(en));return k?(k.txt!=null?k.txt:k.v):undefined};
const today=()=>new Date();
const dstr=ms=>new Date(ms).toISOString().slice(0,10);
const DAY=86400000;
/* independent statistics (sample SD, n-1) computed here, not via eng.js */
const imean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const isd=a=>{const m=imean(a);return Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/(a.length-1))};

/* ---- batch: direct scaling. V=6 m3, waste 2%: cement 350*6*1.02=2142 ---- */
let R=run('batch');
near('batch','total kg mass',kp(R,'Total batch mass'),(350+700+1100)*6*1.02,1e-9);
near('batch','cement row',R.tables[0].rows[0][2],350*6*1.02,1e-9);
near('batch','water row',R.tables[0].rows[1][2],165*6*1.02,1e-9);

/* ---- moist: wet masses and corrected water ---- */
R=run('moist');
near('moist','wet fine',kp(R,'Wet fine aggregate'),700*1.05,1e-9);
near('moist','wet coarse',kp(R,'Wet coarse aggregate'),1100*1.01,1e-9);
near('moist','corrected water',kp(R,'Corrected mix water'),165-700*(5-1.5)/100-1100*(1-0.5)/100,1e-9);

/* ---- abs: (ssd-od)/od ---- */
R=run('abs');
near('abs','absorption',kp(R,'Absorption'),(3000-2900)/2900*100,1e-9);

/* ---- wadd: current w/c and max addition to reach 0.50 ---- */
R=run('wadd');
near('wadd','current w/c',kp(R,'Current w/c'),165/350,1e-9);
near('wadd','max addition',kp(R,'Maximum water addition'),0.5*350-165,1e-9);

/* ---- wc: definitions ---- */
R=run('wc');
near('wc','w/c',kp(R,'w/c'),170/350,1e-9);
near('wc','w/cm',kp(R,'w/cm'),170/400,1e-9);

/* ---- yield: ASTM C138 style Y = M/rho ---- */
R=run('yield');
near('yield','Y',kp(R,'Actual yield Y'),14400/2400,1e-9);
near('yield','relative yield',kp(R,'Relative yield'),100,1e-9);
near('yield','cement content',kp(R,'Actual cement content'),2100/6,1e-9);

/* ---- vol: slab geometry + waste; cylinder case pi/4 d2 h n ---- */
R=run('vol');
near('vol','single slab',kp(R,'Single element volume'),12*8*0.15,1e-9);
near('vol','total with waste',kp(R,'Total required volume'),12*8*0.15*1.05,1e-9);
R=run('vol',{f:{sh:'rcol',a:'1.2',h:'3',n:'4',waste:'0'}});
near('vol','round column total',kp(R,'Total required volume'),Math.PI/4*1.2*1.2*3*4,1e-9);

/* ---- comp: C39 cylinder f=P/A, A=pi*75^2; mean and sample SD of 3 ---- */
R=run('comp');
const A=Math.PI*75*75,fs=[700,715,690].map(p=>p*1000/A);
near('comp','strength 1',R.tables[0].rows[0][2],fs[0],1e-9);
near('comp','mean',kp(R,'Mean compressive strength'),imean(fs),1e-9);
near('comp','sd',kp(R,'Standard deviation'),isd(fs),1e-9);
R=run('comp',{f:{sh:'cube',d:'150'},t:{sp:[{lbl:'1',P:'1000'}]}});
near('comp','cube 150',R.tables[0].rows[0][2],1000*1000/(150*150),1e-9);

/* ---- sdev: measured reference row wins over manual entry; manual fallback ---- */
R=run('sdev');
near('sdev','ratio at 7d (measured ref 40.2)',R.tables[0].rows[1][2],31/40.2*100,1e-9);
eq('sdev','latest = 100.0%',String(kp(R,'Latest reading vs reference')).startsWith('100.0'),true);
R=run('sdev',{f:{refa:'28',reff:'40'},t:{sp:[{age:'3',f:'22.5'},{age:'7',f:'31.0'}]}});
near('sdev','ratio at 7d (manual ref 40)',R.tables[0].rows[1][2],31/40*100,1e-9);

/* ---- slumplog: descriptive stats + out-of-limits count [75,125] ---- */
R=run('slumplog');
const sl=[100,120,90,140];
near('slumplog','mean',kp(R,'Mean slump'),imean(sl),1e-9);
near('slumplog','sd',kp(R,'Standard deviation'),isd(sl),1e-9);
near('slumplog','range',kp(R,'Range (min - max)'),140-90,1e-9);
near('slumplog','out of limits',kp(R,'Out-of-limits readings'),1,0);

/* ---- templog: mean and max of concrete temps ---- */
R=run('templog');
near('templog','mean',kp(R,'Mean concrete temperature'),(28+31+34)/3,1e-9);
near('templog','max',kp(R,'Maximum temperature'),34,0);

/* ---- ticket: design vs actual w/c, deviation %, clock differences ---- */
R=run('ticket');
near('ticket','design w/c',kp(R,'Design w/c'),990/2100,1e-9);
near('ticket','actual w/c',kp(R,'Actual w/c (incl. site water)'),(960+40)/2100,1e-9);
near('ticket','deviation %',kp(R,'Deviation from design'),((960+40)/2100-990/2100)/(990/2100)*100,1e-9);
near('ticket','delivery time',kp(R,'Delivery time (batching to discharge end)'),70,0);
near('ticket','travel time',kp(R,'Travel time to site'),35,0);

/* ---- deltime: 70, 95, 65 minutes ---- */
R=run('deltime');
near('deltime','mean',kp(R,'Mean total time'),(70+95+65)/3,1e-9);
near('deltime','max',kp(R,'Maximum time'),95,0);
near('deltime','over 90',kp(R,'Trucks over the limit'),1,0);

/* ---- rejlog: 2 decisions, 1 rejected ---- */
R=run('rejlog');
near('rejlog','total',kp(R,'Total decisions'),2,0);
near('rejlog','rejection rate',kp(R,'Rejection rate'),50,1e-9);
near('rejlog','conditional',kp(R,'Conditional'),0,0);

/* ---- ncr / insp: status KPIs ---- */
R=run('ncr');eq('ncr','status open',/Open|مفتوح/.test(String(kp(R,'NCR status'))),true);
R=run('insp');eq('insp','status present',String(kp(R,'Request status')).length>0,true);

/* ---- matappr (dates built from today): 2 open, 1 past the 14-day reminder ---- */
R=run('matappr',{f:{warn:'14'},t:{lg:[
 {mat:'أسمنت',ref:'SUB-A',ds:dstr(today()-20*DAY),st:'A',dr:dstr(today()-13*DAY)},
 {mat:'رمل',ref:'SUB-B',ds:dstr(today()-20*DAY),st:'S'},
 {mat:'ملدن',ref:'SUB-C',ds:dstr(today()-5*DAY),st:'S'}]}});
near('matappr','total',kp(R,'Total submittals'),3,0);
near('matappr','open',kp(R,'Open (submitted/resubmit)'),2,0);
near('matappr','past threshold',kp(R,'Past the reminder threshold'),1,0);

/* ---- calib (dates built from today): iv 12 months; one expired, one within 30 days, one valid ---- */
R=run('calib',{f:{warn:'30'},t:{lg:[
 {eq:'D1',sn:'1',dc:dstr(today()-400*DAY),iv:'12',cr:'C1'},
 {eq:'D2',sn:'2',dc:dstr(today()-345*DAY),iv:'12',cr:'C2'},
 {eq:'D3',sn:'3',dc:dstr(today()-30*DAY),iv:'12',cr:'C3'}]}});
near('calib','devices',kp(R,'Registered devices'),3,0);
near('calib','expired',kp(R,'Expired calibrations'),1,0);
near('calib','expiring',kp(R,'Expiring within 30 days'),1,0);

/* ---- equip: condition counts ---- */
R=run('equip');
near('equip','total',kp(R,'Total equipment'),3,0);
near('equip','in service',kp(R,'In service'),2,0);
near('equip','maintenance',kp(R,'Need maintenance'),1,0);
near('equip','out of service',kp(R,'Out of service'),0,0);

/* ---- plimits: source and edition recorded verbatim ---- */
R=run('plimits');
eq('plimits','source',String(kp(R,'Source')).includes('03300'),true);
eq('plimits','edition',String(kp(R,'Edition'))==='2025',true);

/* ---- dailyrep: activity counts ---- */
R=run('dailyrep');
near('dailyrep','activities',kp(R,'Logged activities'),2,0);
near('dailyrep','linked',kp(R,'Linked samples/tickets'),2,0);

/* ---- sstat: ACI 214R definitions on 8 values ---- */
R=run('sstat');
const sv=[38.5,41.2,39.8,40.5,37.9,42.1,40.0,39.1],sm=imean(sv),ssd=isd(sv);
near('sstat','n',kp(R,'Count n'),8,0);
near('sstat','mean',kp(R,'Mean x-bar'),sm,1e-9);
near('sstat','s',kp(R,'Standard deviation s'),ssd,1e-9);
near('sstat','CV',kp(R,'Coefficient of variation V'),ssd/sm*100,1e-9);

/* ---- schart: x-bar +/- 3s limits and 3-point moving average (ACI 214R) ---- */
R=run('schart');
const cv=[38.5,41.2,39.8,40.5,37.9,42.1,33.0,39.1],cm=imean(cv),csd=isd(cv);
near('schart','mean',kp(R,'Mean x-bar'),cm,1e-9);
near('schart','s',kp(R,'Standard deviation s'),csd,1e-9);
near('schart','UCL',kp(R,'Upper control limit x-bar+3s'),cm+3*csd,1e-9);
near('schart','LCL',kp(R,'Lower control limit x-bar-3s'),cm-3*csd,1e-9);
near('schart','MA3 row3',R.tables[0].rows[2][3],(38.5+41.2+39.8)/3,1e-9);
near('schart','MA3 row4',R.tables[0].rows[3][3],(41.2+39.8+40.5)/3,1e-9);

/* ---- strend: least squares on 6 points, computed independently here ---- */
R=run('strend');
const tx=[1,2,3,4,5,6],tf=[41.0,40.2,39.0,38.1,37.0,36.2];
const mx=imean(tx),my=imean(tf);
let sxy=0,sxx=0,syy=0;for(let i=0;i<tx.length;i++){sxy+=(tx[i]-mx)*(tf[i]-my);sxx+=(tx[i]-mx)**2;syy+=(tf[i]-my)**2}
const slope=sxy/sxx,icept=my-slope*mx,r2=sxy*sxy/(sxx*syy);
near('strend','slope',kp(R,'Trend slope'),slope,1e-9);
near('strend','intercept',kp(R,'Intercept at zero'),icept,1e-9);
near('strend','R2',kp(R,'R²'),r2,1e-9);

/* ---- smix: comparative descriptive statistics ---- */
R=run('smix');
const mA=imean([40.1,39.5,41.0,40.4]),mB=imean([42.3,43.0,41.8,42.6]);
near('smix','diff of means',kp(R,'Difference of means (B - A)'),mB-mA,1e-9);
near('smix','diff ratio',kp(R,'Difference ratio'),(mB-mA)/mA*100,1e-9);

/* ---- sout: +/-3s screening; then a constructed case that must flag one ---- */
R=run('sout');
const ov=[38.5,41.2,39.8,40.5,28.0,42.1,40.0,39.1],om=imean(ov),osd=isd(ov);
near('sout','mean',kp(R,'Mean x-bar'),om,1e-9);
near('sout','s',kp(R,'SD s'),osd,1e-9);
const flagged=ov.filter(v=>Math.abs(v-om)>3*osd).length;
near('sout','flagged',kp(R,'Flagged values (|z|>3)'),flagged,0);
const big=Array(19).fill('40').concat(['50']);
R=run('sout',{t:{sp:big.map((f,i)=>({lbl:String(i+1),f}))}});
const bm=imean(big.map(Number)),bsd=isd(big.map(Number));
near('sout','constructed flagged',kp(R,'Flagged values (|z|>3)'),big.map(Number).filter(v=>Math.abs(v-bm)>3*bsd).length,0);
eq('sout','constructed flags one',kp(R,'Flagged values (|z|>3)')===1,true);

/* ---- smoke: every one of the 26 tools runs its sample data without errors ---- */
for(const id of MH.order){const RR=run(id);eq('smoke',id+' runs clean',!(RR.errors&&RR.errors.length)&&!RR.invalid,true)}

/* ---- summary ---- */
MH.testResults=results;
console.log('\n'+P+' passed, '+F+' failed');
require('fs').writeFileSync(process.argv[2]||'/tmp/qc_results.json',JSON.stringify({at:new Date().toISOString(),pass:P,fail:F,results},null,1));
process.exit(F?1:0);
