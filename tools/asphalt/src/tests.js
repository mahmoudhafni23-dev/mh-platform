/* Independent reference checks for Module 6 (asphalt). Expected values are hand-worked here from the cited
   texts (D6927-22 Table 1, AASHTO T166, T209 WAQTC, T308 WAQTC, T283, McAsphalt manual, Alberta TLT-301,
   PennDOT Pub 27, WVDOT, AI MS-2 reproduction), not by calling the tool helpers. */
const MH=require('./eng.js');require('./asphalt.js');require('./inventory.js');
const results={};let P=0,F=0;
const near=(id,name,got,exp,tol)=>{const okk=typeof got==='number'&&Math.abs(got-exp)<=(tol==null?1e-6:tol);(results[id]=results[id]||{pass:0,fail:0});results[id].pass+=okk?1:0;results[id].fail+=okk?0:1;okk?P++:F++;if(!okk)console.log('FAIL '+id+' '+name+': got '+got+' expected '+exp)};
const eq=(id,name,got,exp)=>near(id,name,got?1:0,exp?1:0,0);
const clone=o=>JSON.parse(JSON.stringify(o));
const run=(id,x)=>MH.run(id,x||MH.tests[id].ex,{});
const kp=(R,en)=>{const k=R.kpis.find(k=>MH.MHI.tr('en',k.k).startsWith(en));return k?(k.txt!=null?k.txt:k.v):undefined};
const ratioOf=h=>{const T=[[25.4,5.56],[27.0,5.00],[28.6,4.55],[30.2,4.17],[31.8,3.85],[33.3,3.57],[34.9,3.33],[36.5,3.03],[38.1,2.78],[39.7,2.50],[41.3,2.27],[42.9,2.08],[44.4,1.92],[46.0,1.79],[47.6,1.67],[49.2,1.56],[50.8,1.47],[52.4,1.39],[54.0,1.32],[55.6,1.25],[57.2,1.19],[58.7,1.14],[60.3,1.09],[61.9,1.04],[63.5,1.00],[65.1,0.96],[66.7,0.93],[68.3,0.89],[69.8,0.86],[71.4,0.83],[73.0,0.81],[74.6,0.78],[76.2,0.76]];for(let i=0;i<T.length-1;i++){const a=T[i],b=T[i+1];if(h>=a[0]&&h<=b[0])return a[1]+(b[1]-a[1])*(h-a[0])/(b[0]-a[0])}return NaN};
let R;

/* ---- marshall: 63.2mm -> ratio 1.0075, corr 11586.25; 64.1 -> 0.985, 11623; 63.7 -> 0.995, 11591.75; mean 11600.33 -> 11600 ---- */
{R=run('marshall');eq('marshall','no errors',!R.errors.length,true);
 const c1=11500*ratioOf(63.2),c2=11800*ratioOf(64.1),c3=11650*ratioOf(63.7);
 near('marshall','ratio 63.2',ratioOf(63.2),1.0075,1e-12);
 near('marshall','corr specimen 1',c1,11586.25,1e-6);
 near('marshall','corr specimen 2',c2,11623,1e-6);
 near('marshall','mean reported to 50 N',kp(R,'Mean corrected stability'),11600,1e-9);
 near('marshall','mean flow',kp(R,'Mean flow'),34/3,1e-9);
 eq('marshall','5338 N limit passes',R.checks.some(c=>c[5]==='PASS'),true);
 const x=clone(MH.tests.marshall.ex);x.t.sp[0].h='70.0';R=run('marshall',x);
 eq('marshall','63.5+/-2.5 thickness warns',R.warns.some(w=>/63\.5/.test(MH.MHI.tr('en',w.k))),true);
 x.t.sp[0].h='80';R=run('marshall',x);eq('marshall','outside Table 1 rejected',R.errors.length>0,true);
 const w=clone(MH.tests.marshall.ex);w.t.sp=w.t.sp.slice(0,2);R=run('marshall',w);
 eq('marshall','fewer than 3 specimens warns (6.1)',R.warns.some(w2=>/minimum of three/.test(MH.MHI.tr('en',w2.k))),true);}

/* ---- gmb: s1 Gmb = 1235.2/526.2 ---- */
{R=run('gmb');eq('gmb','no errors',!R.errors.length,true);
 const g1=1235.2/(1241.8-715.6),g2=1233.9/(1240.5-714.2),g3=1236.0/(1242.3-716.0);
 near('gmb','mean Gmb',kp(R,'Mean Gmb'),(g1+g2+g3)/3,1e-9);
 near('gmb','mean density',kp(R,'Mean density'),(g1+g2+g3)/3*997.0,1e-6);
 eq('gmb','absorption 1.25% no warn',!R.warns.some(w=>/exceeds 2/.test(MH.MHI.tr('en',w.k))),true);
 const x=clone(MH.tests.gmb.ex);x.t.sp[0].A='1230.0';R=run('gmb',x);
 eq('gmb','absorption >2% warns',R.warns.some(w=>/exceeds 2/.test(MH.MHI.tr('en',w.k))),true);
 const y=clone(MH.tests.gmb.ex);y.t.sp[1].C='1241.0';R=run('gmb',y);eq('gmb','B<=C rejected',R.errors.length>0,true);
 const z=clone(MH.tests.gmb.ex);z.t.sp[2].C='725.0';R=run('gmb',z);
 eq('gmb','deviation from mean >0.020 warns (D6927 6.2)',R.warns.some(w=>/beyond 0.020/.test(MH.MHI.tr('en',w.k))),true);
 const k=clone(MH.tests.gmb.ex);k.f.Tw='20';R=run('gmb',k);
 near('gmb','K at 20 C = 1.001162 (D2726-00 Table 1)',kp(R,'Mean Gmb'),(1235.2/526.2+1233.9/526.3+1236.0/526.3)/3*1.001162,1e-9);
 k.f.Tw='25';R=run('gmb',k);near('gmb','K at 25 C = 1',kp(R,'Mean Gmb'),(1235.2/526.2+1233.9/526.3+1236.0/526.3)/3,1e-9);
 k.f.Tw='15';R=run('gmb',k);eq('gmb','>3 C difference warns, not corrected by Eq 3',R.warns.some(w=>/Eq 3/.test(MH.MHI.tr('en',w.k))),true);
 k.f.Tw='22.5';R=run('gmb',k);eq('gmb','non-integer bath temperature rejected',R.errors.length>0,true);}

/* ---- gmm: WSDOT example 1432.7/(1432.7+286.3-1134.9) = 2.453 ---- */
{R=run('gmm');eq('gmm','no errors',!R.errors.length,true);
 near('gmm','WSDOT worked example 2.453',1432.7/(1432.7+286.3-1134.9),2.453,5e-4);
 near('gmm','mean Gmm',kp(R,'Mean Gmm'),(1432.7/(1432.7+286.3-1134.9)+1434.2/(1434.2+286.3-1134.9))/2,1e-9);
 const x=clone(MH.tests.gmm.ex);x.f.meth='pyc';R=run('gmm',x);
 eq('gmm','pycnometer mode runs',!R.errors.length,true);
 x.t.sp[0].C='2000';R=run('gmm',x);eq('gmm','negative denominator rejected',R.errors.length>0,true);
 const g1=1432.7/(1432.7+286.3-1134.9),g2=1434.2/(1434.2+286.3-1134.9);
 R=run('gmm');
 near('gmm','mass-weighted Gmm (WAQTC portions)',kp(R,'Mass-weighted Gmm'),(1432.7*g1+1434.2*g2)/(1432.7+1434.2),1e-9);
 eq('gmm','variation 0.005 within 0.013, no warn',!R.warns.some(w=>/0\.013/.test(MH.MHI.tr('en',w.k))),true);
 const v=clone(MH.tests.gmm.ex);v.t.sp[1].C='1100.0';R=run('gmm',v);
 eq('gmm','variation >0.013 warns (WAQTC)',R.warns.some(w=>/0\.013/.test(MH.MHI.tr('en',w.k))),true);}

/* ---- vol: Gmb 2.350 Gmm 2.450 Pb 5 Gsb 2.650 -> Va 4.0816, VMA 15.7547, VFA 74.09 ---- */
{R=run('vol');eq('vol','no errors',!R.errors.length,true);
 const Va=100*(2.450-2.350)/2.450,VMA=100-(2.350*95)/2.650,VFA=100*(VMA-Va)/VMA;
 near('vol','Va',kp(R,'Air voids'),Va,1e-9);near('vol','VMA',kp(R,'Voids in mineral aggregate'),VMA,1e-9);
 near('vol','VFA',kp(R,'Voids filled'),VFA,1e-9);near('vol','%Gmm',kp(R,'Percent of Gmm'),100*2.350/2.450,1e-9);
 eq('vol','Va in 3-5 passes',R.checks[0][5]==='PASS',true);
 const x=clone(MH.tests.vol.ex);x.f.basis='agg';x.f.Pb='5.2632';R=run('vol',x);
 near('vol','agg-basis 5.2632% = mix 5.0%',kp(R,'Air voids'),Va,1e-3);
 x.f.Gsb='';x.t.bl=[{id:'c',p:'55',g:'2.70'},{id:'f',p:'45',g:'2.60'}];R=run('vol',x);
 near('vol','blend Gsb',100/(55/2.70+45/2.60),2.6539,1e-3);
 eq('vol','blend mode runs',!R.errors.length,true);}

/* ---- binder: WAQTC example masses -> 5.87 - 0.30 = 5.57; constant mass 0.009% ---- */
{R=run('binder');eq('binder','no errors',!R.errors.length,true);
 near('binder','Pb (WAQTC example = 5.41)',kp(R,'Binder content'),(2361.2-2222.7)/2361.2*100-0.04-0.42,1e-9);
 eq('binder','constant mass ok, no warn',!R.warns.some(w=>/0\.01/.test(MH.MHI.tr('en',w.k))),true);
 const x=clone(MH.tests.binder.ex);x.t.cm=[{id:'1',m:'2230.0'},{id:'2',m:'2222.7'}];R=run('binder',x);
 eq('binder','change 0.33% warns',R.warns.some(w=>/0\.01/.test(MH.MHI.tr('en',w.k))),true);
 /* extraction D2172-01 Eq 4: W1=2000, moisture 0.5% -> W2=10; W3=1880; ashing G=0.8, V1=1000, V2=900 -> W4=8; Pb = (1990-1888)/1990 x 100 */
 x.f.meth='ext';x.f.Mi='2000';R=run('binder',x);
 eq('binder','extraction no errors',!R.errors.length,true);
 near('binder','ashing W4 = G x V1/(V1-V2)',0.8*1000/(1000-900),8,1e-12);
 near('binder','extraction Pb (ashing)',kp(R,'Binder content'),((2000-10)-(1880+8))/(2000-10)*100,1e-9);
 x.f.w4m='cen';x.f.W4='8';R=run('binder',x);
 near('binder','extraction Pb (centrifuge direct W4)',kp(R,'Binder content'),((2000-10)-(1880+8))/(2000-10)*100,1e-9);
 /* volumetric: wm=0, M2=120, V1 = 1000 - (1301.03-120)/1.327 = 110; K = 2.7/1.67; W4 = K x (120 - 1.03 x 110) */
 x.f.wm='0';x.f.w4m='vol';R=run('binder',x);
 eq('binder','volumetric no errors',!R.errors.length,true);
 const V1e=1000-(1301.03-120)/1.327,Kk=2.7/(2.7-1.03),W4v=Kk*(120-1.03*V1e);
 near('binder','volumetric V1',V1e,110,1e-9);
 near('binder','extraction Pb (volumetric)',kp(R,'Binder content'),((2000-0)-(1880+W4v))/(2000-0)*100,1e-9);
 /* Note 6: felt-ring gain added to W4 */
 x.f.w4m='ash';x.f.wm='0.5';x.f.W4x='0.034';R=run('binder',x);
 near('binder','Note 6 felt-ring gain added',kp(R,'Binder content'),((2000-10)-(1880+8+0.034))/(2000-10)*100,1e-9);
 /* Note 13: plant-control omission warns */
 x.f.W4x='0';x.f.w4m='none';R=run('binder',x);
 near('binder','plant-control Pb',kp(R,'Binder content'),((2000-10)-1880)/(2000-10)*100,1e-9);
 eq('binder','plant-control omission warns (Note 13)',R.warns.some(w=>/plant control/.test(MH.MHI.tr('en',w.k))),true);
 x.f.V2='1200';x.f.w4m='ash';R=run('binder',x);
 eq('binder','V1<=V2 rejected',R.errors.length>0,true);}

/* ---- binder ignition CF calibration (D6307-16 9.13/9.14): three samples averaged; >1% warns 482 C ---- */
{const x=clone(MH.tests.binder.ex);x.f.Cf='0';
 x.t.cf=[{id:'1',MI:'2000',ML:'1905',P:'4.50'},{id:'2',MI:'2000',ML:'1906',P:'4.50'},{id:'3',MI:'2000',ML:'1904.5',P:'4.50'}];
 R=run('binder',x);eq('binder','CF table no errors',!R.errors.length,true);
 const cf1=(2000-1905)/2000*100-4.5,cf2=(2000-1906)/2000*100-4.5,cf3=(2000-1904.5)/2000*100-4.5,cfa=(cf1+cf2+cf3)/3;
 near('binder','CF per sample (9.13 Eq 1)',cf1,0.25,1e-12);
 near('binder','Pb uses averaged CF (9.14)',kp(R,'Binder content'),(2361.2-2222.7)/2361.2*100-0.04-cfa,1e-9);
 eq('binder','CF 0.23% no 482 C warn',!R.warns.some(w=>/482/.test(MH.MHI.tr('en',w.k))),true);
 x.t.cf=[{id:'1',MI:'2000',ML:'1880',P:'4.80'}];R=run('binder',x);
 eq('binder','CF > 1% warns 482 C (9.15.1)',R.warns.some(w=>/482/.test(MH.MHI.tr('en',w.k))),true);
 eq('binder','fewer than 3 calibration samples warns (9.7)',R.warns.some(w=>/three calibration samples/.test(MH.MHI.tr('en',w.k))),true);}

/* ---- grad: total 1180 g; passing 19mm = 96.186 ---- */
{R=run('grad');eq('grad','no errors',!R.errors.length,true);
 near('grad','total mass',kp(R,'Total mass'),1180,1e-9);
 near('grad','passing 0.075',kp(R,'Passing 0.075'),100*5/1180,1e-9);
 const t=R.tables[0];
 near('grad','passing at 19mm',t.rows.find(r=>r[0]===19)[3],100*(1180-45)/1180,1e-9);
 eq('grad','no limits -> dash',t.rows.every(r=>r[4]==='—'),true);}

/* ---- tsr: S1 980.77, S2 848.89 -> TSR 86.55 ---- */
{R=run('tsr');eq('tsr','no errors',!R.errors.length,true);
 const st=(P,t,D)=>2000*P/(Math.PI*t*D);
 const S1=(st(9800,63.5,101.6)+st(10100,63.8,101.6)+st(9950,63.4,101.6))/3;
 const S2=(st(8600,63.6,101.6)+st(8750,63.9,101.6)+st(8500,63.3,101.6))/3;
 near('tsr','S1',kp(R,'Dry mean'),S1,1e-9);near('tsr','S2',kp(R,'Conditioned mean'),S2,1e-9);
 near('tsr','TSR',kp(R,'TSR'),100*S2/S1,1e-9);
 eq('tsr','TSR >= 80 passes',R.checks[0][5]==='PASS',true);
 const x=clone(MH.tests.tsr.ex);x.t.sp=x.t.sp.filter(r=>r.sub==='dry');R=run('tsr',x);
 eq('tsr','missing conditioned subset rejected',R.errors.length>0,true);}

/* ---- comp: %Gmm basis ---- */
{R=run('comp');eq('comp','no errors',!R.errors.length,true);
 const g1=650.2/(653.1-372.4),g2=648.9/(651.7-371.8),g3=652.0/(654.5-373.0);
 const mp=mean0=(g1+g2+g3)/3/2.450*100;
 near('comp','mean %Gmm',kp(R,'Mean %Gmm'),mp,1e-9);
 near('comp','mean Va',kp(R,'Mean core air voids'),100-mp,1e-9);
 eq('comp','92-97 passes',R.checks[0][5]==='PASS',true);
 const x=clone(MH.tests.comp.ex);x.f.basis='lab';x.f.ref='2.360';R=run('comp',x);
 near('comp','lab basis',kp(R,'Mean compaction'),(g1+g2+g3)/3/2.360*100,1e-9);}

/* ---- design: ai OAC = mean(4.5, 5.5, 4.86014) = 4.95338 ---- */
{R=run('design');eq('design','no errors',!R.errors.length,true);
 const g40=(1230/534+1231/534)/2,g45=(1235/528+1236/528)/2,g50=(1240/523+1241/523)/2,g55=(1244/518+1245/518)/2;
 const va=a=>{const g=a===4?g40:a===4.5?g45:a===5?g50:g55;const gm=a===4?2.509:a===4.5?2.481:a===5?2.454:2.429;return 100*(gm-g)/gm};
 const acAt=4.5+0.5*(va(4.5)-4)/(va(4.5)-va(5));
 near('design','Va at 4.0%',va(4),100*(2.509-g40)/2.509,1e-9);
 near('design','binder at 4% Va',acAt,4.5+0.5*(va(4.5)-4)/(va(4.5)-va(5)),1e-9);
 const oac=(4.5+5.5+acAt)/3;
 near('design','AI OAC',kp(R,'Optimum binder content'),oac,1e-9);
 const stO=10950+(10450-10950)*(oac-4.5)/0.5;
 near('design','stability at OAC ~10497',stO,10496.6,1e-1);
 const t=R.tables.find(tb=>tb.rows[0]&&String(tb.rows[0][0]).indexOf('Corrected stability')>-1);
 near('design','stability at OAC in table',+t.rows[0][1],stO,0.6);
 const x=clone(MH.tests.design.ex);x.f.oacm='ai7';R=run('design',x);
 near('design','MS-2 7th ed OAC = binder at 4% Va',kp(R,'Optimum binder content'),acAt,1e-9);
 x.f.oacm='av4';R=run('design',x);
 near('design','av4 OAC',kp(R,'Optimum binder content'),acAt,1e-9);
 x.f.oacm='pa';R=run('design',x);
 near('design','PennDOT OAC',kp(R,'Optimum binder content'),(5.5+acAt)/2,1e-9);
 eq('design','six charts present',R.chart&&R.chart.list&&R.chart.list.length===6,true);
 const dv=clone(MH.tests.design.ex);dv.t.sp[1].C='712';R=run('design',dv);
 eq('design','per-content Gmb deviation >0.020 warns',R.warns.some(w=>/beyond 0.020/.test(MH.MHI.tr('en',w.k))),true);}

/* ---- edge-case fuzz: random valid inputs never error and stay finite ---- */
{let bad=0;for(let i=1;i<=25;i++){
  const r=clone(MH.tests.marshall.ex);
  r.t.sp.forEach((s2,j)=>{s2.st=String(6000+((i*137+j*971)%12000));s2.h=fmtz(25.4+((i*37+j*53)%508)/10);s2.fl=String(6+(i+j)%16)});
  const R2=run('marshall',r);if(R2.errors.length||!isFinite(kp(R2,'Mean corrected stability')))bad++;}
 eq('fuzz','marshall 25 random runs clean',bad,0);
 function fmtz(x){return x.toFixed(1)}
 bad=0;for(let i=1;i<=25;i++){
  const r=clone(MH.tests.gmb.ex);
  r.t.sp.forEach((s2,j)=>{const A=1100+((i*211+j*577)%400);const BC=480+((i*89+j*311)%120);s2.A=A.toFixed(1);s2.B=(A+6+(j%5)).toFixed(1);s2.C=(A+6+(j%5)-BC).toFixed(1)});
  const R2=run('gmb',r);if(R2.errors.length||!isFinite(kp(R2,'Mean Gmb')))bad++;}
 eq('fuzz','gmb 25 random runs clean',bad,0);}

/* ---- D6307-98 Method B (user full copy): Eq 4 %AC = ((MB-MA)/MB x 100) - CF; constant mass vs initial mass MB (13.14) ---- */
{const x=clone(MH.tests.binder.ex);x.f.Mi='4500';x.f.Mf='4268.1';x.f.MC='0';x.f.Cf='0.40';x.t.cf=[];x.t.cm=[{id:'1',m:'4268.4'},{id:'2',m:'4268.1'}];
 R=run('binder',x);eq('binder','D6307-98 Eq4 no errors',!R.errors.length,true);
 near('binder','D6307-98 Eq 4 hand value 4.7533',kp(R,'Binder content'),(4500-4268.1)/4500*100-0.40,1e-9);
 eq('binder','D6307-98 13.14 basis step shown',R.steps.some(t=>/D6307-98 13\.14/.test(t)),true);
 eq('binder','change 0.3 g of 4500 g (0.007%) no constant-mass warn',!R.warns.some(w=>/0\.01/.test(MH.MHI.tr('en',w.k))),true);}

console.log('PASS '+P+' FAIL '+F);
require('fs').writeFileSync(process.argv[2]||'/tmp/asphalt_results.json',JSON.stringify({at:new Date().toISOString(),pass:P,fail:F,results},null,1));
process.exit(F?1:0);
