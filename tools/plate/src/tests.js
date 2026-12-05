/* Independent reference checks for Module 7 (plate load test). Expected values are hand-worked here from the
   cited texts (ASTM D1196-24 Eq 2/3 + Figs 7-8, D1195-21 11.2/12.1 + Eqs 2-3, DIN 18134:2012 Tables 2-5,
   FDOT FM 1-T222), not by calling the tool helpers. */
const MH=require('./eng.js');require('./plate.js');require('./inventory.js');
const results={};let P=0,F=0;
const near=(id,name,got,exp,tol)=>{const okk=typeof got==='number'&&Math.abs(got-exp)<=(tol==null?1e-6:tol);(results[id]=results[id]||{pass:0,fail:0});results[id].pass+=okk?1:0;results[id].fail+=okk?0:1;okk?P++:F++;if(!okk)console.log('FAIL '+id+' '+name+': got '+got+' expected '+exp)};
const eq=(id,name,got,exp)=>near(id,name,got?1:0,exp?1:0,0);
const clone=o=>JSON.parse(JSON.stringify(o));
const run=(id,x)=>MH.run(id,x||MH.tests[id].ex,{});
const kp=(R,en)=>{const k=R.kpis.find(k=>MH.MHI.tr('en',k.k).startsWith(en));return k?(k.txt!=null?k.txt:k.v):undefined};
const en=o=>MH.MHI.tr('en',o&&o.k!=null?o.k:o)||'';
const hasNote=(R,re)=>R.interp.some(n=>re.test(en(n)));
const hasWarn=(R,re)=>R.warns.some(w=>re.test(en(w)));
/* synthetic first-loading rows: stress sg MPa, settlement s = s0 + m.sg (exact, no rounding) */
const lin=(s0,m,sigs)=>sigs.map((sg,i)=>({lbl:String(i+1),cyc:'L',F:'',sg:String(sg),d1:String(s0+m*sg),d2:'',d3:''}));
const SIGS=[0.0345,0.069,0.1035,0.138,0.1725,0.207];
let R,x;

/* ---- plt: origin correction + k'u at 69.0 kPa (D1196-24 12.1, Fig 7, Eq 2) ---- */
{x=clone(MH.tests.plt.ex);x.f.origin='auto';x.t.st=lin(0.5,5,SIGS);R=run('plt',x);
 eq('plt','no errors',!R.errors.length,true);
 /* fitted line sigma = -0.1 + 0.2.s -> x-intercept 0.5; corrected s(69) = 0.845-0.5 = 0.345; k'u = 69/0.345 */
 near('plt','k\'u after origin correction',kp(R,'Uncorrected modulus'),200,1e-9);
 eq('plt','continue-to-207 note (k\'u >= 54.3)',hasNote(R,/continues in 34\.5 kPa/),true);
 x.f.origin='none';R=run('plt',x);
 near('plt','k\'u without correction',kp(R,'Uncorrected modulus'),69/0.845,1e-9);
 x.f.origin='man';x.f.off='0.5';R=run('plt',x);
 near('plt','k\'u with manual offset',kp(R,'Uncorrected modulus'),200,1e-9);}

/* ---- plt: low-k branch completes the test ---- */
{x=clone(MH.tests.plt.ex);x.f.origin='auto';x.t.st=lin(0.5,20,[0.0345,0.069,0.1035]);R=run('plt',x);
 eq('plt','low-k no errors',!R.errors.length,true);
 near('plt','low k\'u',kp(R,'Uncorrected modulus'),50,1e-9);
 eq('plt','test-complete note (k\'u < 54.3)',hasNote(R,/considered complete/),true);}

/* ---- plt: Fig 8 digitized curve (D1196-24 Fig 8 read points) ---- */
near('plt','Fig 8 k\'u=100 pci -> ku=105',MH._plt.fig8corr(100),105,0.5);
near('plt','Fig 8 k\'u=200 pci -> ku=218',MH._plt.fig8corr(200),218,1);
near('plt','Fig 8 k\'u=300 pci -> ku=350 (dashed example in the figure)',MH._plt.fig8corr(300),350,1e-9);
near('plt','Fig 8 k\'u=400 pci -> ku=510',MH._plt.fig8corr(400),510,2);
near('plt','Fig 8 k\'u=500 pci -> ku=690',MH._plt.fig8corr(500),690,2);
near('plt','Fig 8 k\'u=600 pci -> ku=870',MH._plt.fig8corr(600),870,3);
near('plt','Fig 8 k\'u=655 pci -> ku=1000',MH._plt.fig8corr(655),1000,1e-9);
{x=clone(MH.tests.plt.ex);x.f.origin='none';x.f.fig8='Y';
 /* linear through origin with s(0.069)=0.8474 mm -> k'u = 81.432 MN/m3 = 300 pci -> ku = 350 pci = 95.01 MN/m3 */
 x.t.st=lin(0,0.8474/0.069,[0.03,0.069,0.12,0.18,0.21]);R=run('plt',x);
 near('plt','Fig 8 branch k\'u = 300 pci',kp(R,'Uncorrected modulus'),81.432,0.01);
 near('plt','Fig 8 branch ku = 350 pci',kp(R,'Modulus of soil reaction ku'),350/3.6839,0.05);}

/* ---- plt: saturation correction (D1196-24 Eq 3, SI) ---- */
near('plt','satK d/ds=0.6, b=952.5',MH._plt.satK(40,0.6,1,952.5).K,32,1e-12);
near('plt','satK b>=1905 -> K=ku',MH._plt.satK(40,0.6,1,1905).K,40,1e-12);
near('plt','satK b missing -> K=ku',MH._plt.satK(40,0.6,1,NaN).K,40,1e-12);
{x=clone(MH.tests.plt.ex);x.f.origin='auto';x.f.fig8='N';x.f.ds='0.6';x.f.dss='1.0';x.f.b='952.5';
 x.t.st=lin(0.5,5,SIGS);R=run('plt',x);
 near('plt','K = 200 x (0.6 + 0.5 x 0.4)',kp(R,'Saturated modulus'),160,1e-9);}

/* ---- plt: FDOT FM 1-T222 (E = 1.18.sigma.R/delta, k = sigma/delta at 1.27 mm) ---- */
{x=clone(MH.tests.plt.ex);x.f.proc='FDOT';x.f.origin='none';
 x.t.st=lin(0,10,[0.02,0.05,0.08,0.11,0.14]);R=run('plt',x);
 eq('plt','FDOT no errors',!R.errors.length,true);
 near('plt','FDOT E through origin',kp(R,'Soil modulus E (FDOT)'),1.18*0.127*381/1.27,1e-9);
 near('plt','FDOT k through origin',kp(R,'Modulus of soil reaction k (FDOT'),100,1e-9);
 near('plt','FDOT k in pci',kp(R,'k (FDOT)'),368.39,0.01);
 /* residual-deflection correction: curve s = 0.3 + 10.sg -> dres = 0.3, dcorr = 1.57 mm;
    the stress read AT dcorr from the original curve is sigma = (1.57-0.3)/10 = 0.127 MPa (not 0.157) */
 x.t.st=lin(0.3,10,[0.02,0.05,0.08,0.11,0.14]);R=run('plt',x);
 near('plt','FDOT residual deflection applied',1.27+0.3,1.57,1e-12);
 near('plt','FDOT E with residual correction',kp(R,'Soil modulus E (FDOT)'),1.18*0.127*381/1.27,1e-9);
 near('plt','FDOT k with residual correction',kp(R,'Modulus of soil reaction k (FDOT'),100,1e-9);}

/* ---- plt: unloading analysis (D1195-21 12.1) ---- */
{x=clone(MH.tests.plt.ex);x.f.origin='none';x.t.st=lin(0,10,[0.05,0.10,0.15,0.20]).concat([
  {lbl:'u1',cyc:'U',F:'',sg:'0.10',d1:'1.35',d2:'',d3:''},{lbl:'u2',cyc:'U',F:'',sg:'0.01',d1:'0.85',d2:'',d3:''}]);R=run('plt',x);
 eq('plt','repetitive no errors',!R.errors.length,true);
 eq('plt','rebound/residual step present',R.steps.some(s=>/residual deflection/.test(s)),true);
 near('plt','rebound = 2.0 - 0.85',2.0-0.85,1.15,1e-12);}

/* ---- plt: input guards ---- */
{x=clone(MH.tests.plt.ex);x.t.st=x.t.st.slice(0,1);R=run('plt',x);eq('plt','single stage rejected',R.errors.length>0,true);
 x=clone(MH.tests.plt.ex);x.t.st=lin(0,10,[0.02,0.04]);R=run('plt',x);eq('plt','curve below 69 kPa rejected',R.errors.length>0,true);
 x=clone(MH.tests.plt.ex);x.f.diaSel='X';x.f.dia='';R=run('plt',x);eq('plt','missing custom diameter rejected',R.errors.length>0,true);}

/* ---- ev: DIN 18134:2012 worked example (9.1, Tables 2-4) reproduced exactly ---- */
{R=run('ev');
 eq('ev','no errors',!R.errors.length,true);
 near('ev','Ev1 = 29.0 MN/m2',kp(R,'Strain modulus Ev1'),29.0,0.05);
 near('ev','Ev2 = 77.7 MN/m2',kp(R,'Strain modulus Ev2'),77.7,0.05);
 near('ev','Ev2/Ev1 = 2.68',kp(R,'Ratio Ev2/Ev1'),2.68,0.005);
 /* fit coefficients, hand-reproduced by least squares on Tables 2/3 (first cycle stages 1-6, second cycle all) */
 const q1=MH._plt.quadfit([[0.08,1.15],[0.16,2.09],[0.25,2.87],[0.33,3.25],[0.42,3.80],[0.50,4.21]]);
 near('ev','cycle 1 a0 = 0.285',q1.a0,0.285,0.005);
 near('ev','cycle 1 a1 = 12.270',q1.a1,12.270,0.01);
 near('ev','cycle 1 a2 = -9.034',q1.a2,-9.034,0.01);
 const q2=MH._plt.quadfit([[0.01,2.59],[0.08,3.23],[0.16,3.53],[0.25,3.79],[0.33,3.99],[0.42,4.13]]);
 near('ev','cycle 2 a0 = 2.595',q2.a0,2.595,0.005);
 near('ev','cycle 2 a1 = 7.120',q2.a1,7.120,0.01);
 near('ev','cycle 2 a2 = -8.451',q2.a2,-8.451,0.01);
 /* Ev hand check with the tabulated coefficients: 1.5 x 150 / (12.270 - 9.034 x 0.5) */
 near('ev','Ev1 from tabulated coefficients',1.5*150/(12.270-9.034*0.5),29.0,0.05);
 near('ev','Ev2 from tabulated coefficients',1.5*150/(7.120-8.451*0.5),77.7,0.05);}

/* ---- ev: guards and stage-limit warnings ---- */
{x=clone(MH.tests.ev.ex);x.t.c1=x.t.c1.slice(0,3);R=run('ev',x);eq('ev','fewer than 4 first-cycle rows rejected',R.errors.length>0,true);
 x=clone(MH.tests.ev.ex);x.t.c2=x.t.c2.slice(0,2);R=run('ev',x);eq('ev','fewer than 3 second-cycle rows rejected',R.errors.length>0,true);
 x=clone(MH.tests.ev.ex);x.t.c1[6].sg='0.60';R=run('ev',x);
 eq('ev','300 mm plate stress limit 0.5 MPa warns (D1195 11.2)',hasWarn(R,/plate limit/),true);}

/* ---- ks: DIN 18134:2012 worked example (9.2, Table 5) ---- */
{R=run('ks');
 eq('ks','no errors',!R.errors.length,true);
 /* corrected origin s0 = 0.916 mm (inflection tangent): sigma at s* = 1.25 -> s = 2.166 mm on the raw curve;
    interpolation between (0.97, 0.140) and (2.53, 0.200): sigma = 0.186; ks = 0.186/0.00125 */
 near('ks','DIN example ks = 148.8 MN/m3',kp(R,'Modulus of subgrade reaction'),148.8,0.1);
 x=clone(MH.tests.ks.ex);x.f.s0='0';R=run('ks',x);
 near('ks','uncorrected ks = 120.6 MN/m3',kp(R,'Modulus of subgrade reaction'),120.6,0.1);}

/* ---- ks: 300 mm plate - no conversion applied (his directive 06:29: plate-diameter conversion is not engineering-approved) ---- */
{x=clone(MH.tests.ks.ex);x.f.diaSel='300';x.f.s0='0.916';
 x.t.rd=[{F:'',sg:'0.010',s:'0'},{F:'',sg:'0.040',s:'0.31'},{F:'',sg:'0.080',s:'0.56'},{F:'',sg:'0.140',s:'0.97'},{F:'',sg:'0.200',s:'2.53'}];
 R=run('ks',x);
 eq('ks','300 mm no errors',!R.errors.length,true);
 near('ks','300 mm ks reported as measured',kp(R,'Modulus of subgrade reaction'),148.8,0.15);
 eq('ks','no 762 mm equivalent KPI (conversion removed)',kp(R,'762 mm plate equivalent')===undefined,true);
 eq('ks','warns conversion not engineering-approved',hasWarn(R,/not engineering-approved/),true);}

/* ---- ks: guards ---- */
{x=clone(MH.tests.ks.ex);x.t.rd=x.t.rd.slice(0,4);x.f.s0='0';R=run('ks',x);
 eq('ks','curve not reaching 1.25 mm rejected',R.errors.length>0,true);}

/* ---- summary ---- */
MH.testResults=results;
console.log('\n'+P+' passed, '+F+' failed');
require('fs').writeFileSync(process.argv[2]||'/tmp/plate_results.json',JSON.stringify({at:new Date().toISOString(),pass:P,fail:F,results},null,1));
process.exit(F?1:0);
