/* Independent reference checks for Module 5 (water & admixtures). Expected values are hand-worked here from the cited
   texts (D1293-18 preview, D512-89(1999), EPA 375.4, C1603-05a, C1602-06, C494-08a, ACI PRC-211.1-22), not by calling the tool helpers. */
const MH=require('./eng.js');require('./water.js');require('./inventory.js');
const results={};let P=0,F=0;
const near=(id,name,got,exp,tol)=>{const okk=typeof got==='number'&&Math.abs(got-exp)<=(tol==null?1e-6:tol);(results[id]=results[id]||{pass:0,fail:0});results[id].pass+=okk?1:0;results[id].fail+=okk?0:1;okk?P++:F++;if(!okk)console.log('FAIL '+id+' '+name+': got '+got+' expected '+exp)};
const eq=(id,name,got,exp)=>near(id,name,got?1:0,exp?1:0,0);
const clone=o=>JSON.parse(JSON.stringify(o));
const run=(id,x)=>MH.run(id,x||MH.tests[id].ex,{});
const kp=(R,en)=>{const k=R.kpis.find(k=>MH.MHI.tr('en',k.k).startsWith(en));return k?(k.txt!=null?k.txt:k.v):undefined};
let R;

/* ---- pH D1293-12: readings 7.21/7.24/7.22 at 23.5 C -> mean 7.22333, reported (A) 7.22; slope 58.863 ---- */
{R=run('ph');eq('ph','no errors',!R.errors.length,true);
 near('ph','mean pH',kp(R,'Mean pH'),(7.21+7.24+7.22)/3,1e-9);
 near('ph','reported pH (A, 0.01)',kp(R,'Reported pH'),7.22,1e-9);
 near('ph','slope at mean T 23.533 C',kp(R,'Electrode slope'),58.17+(59.16-58.17)*((23.5+23.6+23.5)/3-20)/5,1e-9);
 near('ph','reported temperature',kp(R,'Measurement temperature'),24,1e-9);
 eq('ph','6-9 preset passes',R.checks.length===1&&R.checks[0][5]==='PASS',true);
 eq('ph','adjacent 0.03 within tolerance, no agreement warn',!R.warns.some(w=>/differ by/.test(MH.MHI.tr('en',w.k))),true);
 const x=clone(MH.tests.ph.ex);x.f.lmax='7.0';R=run('ph',x);eq('ph','7.22 > 7.0 flagged',R.checks[0][5]==='FAIL',true);
 x.f.lmin='';x.f.lmax='';R=run('ph',x);eq('ph','no limits -> no status',R.checks[0][5]==='—',true);
 const y=clone(MH.tests.ph.ex);y.t.rd=[{id:'1',ph:'7.2',T:''}];R=run('ph',y);
 eq('ph','missing temperature warns',R.warns.some(w=>/temperature/.test(MH.MHI.tr('en',w.k))),true);
 eq('ph','single portion warns',R.warns.some(w=>/Only one reading/.test(MH.MHI.tr('en',w.k))),true);
 y.t.rd=[{id:'1',ph:'7.21',T:'23.5'},{id:'2',ph:'7.26',T:'23.5'}];R=run('ph',y);
 eq('ph','diff 0.05 > 0.03 warns (well-buffered)',R.warns.some(w=>/differ by/.test(MH.MHI.tr('en',w.k))),true);
 y.f.buf='slight';R=run('ph',y);eq('ph','diff 0.05 ok slightly buffered',!R.warns.some(w=>/differ by/.test(MH.MHI.tr('en',w.k))),true);
 y.t.rd=[{id:'1',ph:'7.21',T:'23.5'},{id:'2',ph:'7.33',T:'23.5'}];R=run('ph',y);
 eq('ph','diff 0.12 > 0.1 warns (slightly buffered)',R.warns.some(w=>/differ by/.test(MH.MHI.tr('en',w.k))),true);
 const z=clone(MH.tests.ph.ex);z.f.meth='B';R=run('ph',z);
 near('ph','reported pH (B, 0.1)',kp(R,'Reported pH'),7.2,1e-9);
 z.t.rd=[{id:'1',ph:'12.55',T:'23.5'},{id:'2',ph:'12.58',T:'23.5'}];z.f.meth='A';R=run('ph',z);
 near('ph','outside 1-12 reported 0.1',kp(R,'Reported pH'),12.6,1e-9);
 eq('ph','buffer pHs shown',R.steps.some(s=>/Borax.*9\.2|pHs = 9\.19/.test(s)),true);}

/* ---- chloride: Method B (1.70 mL net) and Method A (3.40 mL net) both give 60.2701 mg/L on 50 mL at 0.025 N ---- */
{R=run('cl');eq('cl','no errors',!R.errors.length,true);
 near('cl','B: 1.7 x 0.025 x 70906 / 50',kp(R,'Chloride concentration'),1.70*0.025*70906/50,1e-9);
 near('cl','mg in specimen',kp(R,'Chloride in the titrated specimen'),1.70*0.025*70906/1000,1e-9);
 eq('cl','500 ppm preset passes',R.checks[0][5]==='PASS',true);
 const x=clone(MH.tests.cl.ex);x.f.meth='A';x.f.V1='3.45';x.f.V2='0.05';R=run('cl',x);
 near('cl','A: 3.40 x 0.025 x 35453 / 50 = same 60.27',kp(R,'Chloride concentration'),3.40*0.025*35453/50,1e-9);
 near('cl','A equals B value',1.70*0.025*70906/50,3.40*0.025*35453/50,1e-9);
 x.f.V2='9';R=run('cl',x);eq('cl','V2 > V1 warns',R.warns.length>=1,true);
 const y=clone(MH.tests.cl.ex);y.f.V1='0.10';y.f.V2='0';R=run('cl',y);
 eq('cl','specimen below 0.25 mg warns (0.177 mg)',R.warns.some(w=>/0\.25-20 mg/.test(MH.MHI.tr('en',w.k))),true);}

/* ---- sulfate D516-22: standards (0,0.01)(5,0.08)(10,0.15)(20,0.29)(40,0.57) -> a=0.01, b=0.014, r=1; sample 0.29 -> C=20 mg/L ---- */
{R=run('so4');eq('so4','no errors',!R.errors.length,true);
 const mx=15,my=0.22,sxy=14,sxx=1000,syy=0.196,b=sxy/sxx,a=my-b*mx;
 near('so4','calibration b',b,0.014,1e-12);near('so4','calibration a',a,0.01,1e-12);
 near('so4','C from sample 0.29',(0.29-a)/b,20,1e-9);
 near('so4','SO4 mg/L (V=100)',kp(R,'Sulfate concentration'),20,1e-9);
 eq('so4','3000 ppm preset passes',R.checks[0][5]==='PASS',true);
 eq('so4','r=1 -> no r warning',!R.warns.some(w=>/0\.990/.test(MH.MHI.tr('en',w.k))),true);
 let x=clone(MH.tests.so4.ex);x.f.mode='dir';x.f.C='20';x.f.V='50';R=run('so4',x);
 near('so4','direct 20 mg/L, V=50 -> 40 mg/L',kp(R,'Sulfate concentration'),40,1e-9);
 x=clone(MH.tests.so4.ex);x.f.spk='yes';R=run('so4',x);
 near('so4','spike 0.5 mg subtracted -> 15 mg/L',kp(R,'Sulfate concentration'),15,1e-9);
 x=clone(MH.tests.so4.ex);Object.assign(x.f,{rA:'12',rB:'10',rC:'100',rVs:'50',rV:'1'});R=run('so4',x);
 near('so4','spike recovery P = [12x51-10x50]/(100x1) = 112 %',kp(R,'Matrix-spike recovery'),112,1e-9);
 x=clone(MH.tests.so4.ex);Object.assign(x.f,{rA:'12'});R=run('so4',x);
 eq('so4','partial spike inputs -> warning, no crash',R.errors.length===0&&R.warns.length>0,true);
 x=clone(MH.tests.so4.ex);x.f.blk='0.02';R=run('so4',x);
 near('so4','blank 0.02 subtracted -> 18.571 mg/L',kp(R,'Sulfate concentration'),(0.27-0.01)/0.014,1e-9);
 x=clone(MH.tests.so4.ex);x.t.cal[5].ab='0.60';R=run('so4',x);
 eq('so4','aliquot >4 mg warns (4.18 mg)',R.warns.some(w=>/more than 4 mg/.test(MH.MHI.tr('en',w.k))),true);
 x=clone(MH.tests.so4.ex);x.f.T='10';R=run('so4',x);
 eq('so4','T=10 outside 15-30 warns',R.warns.some(w=>/15-30/.test(MH.MHI.tr('en',w.k))),true);
 x=clone(MH.tests.so4.ex);x.t.cal[4].ab='0.40';R=run('so4',x);
 eq('so4','r < 0.990 warns',R.warns.some(w=>/0\.990/.test(MH.MHI.tr('en',w.k))),true);}

/* ---- total solids: 0.2 g in 100 g -> 0.2 % = 2000 ppm; density 1.005 -> estimate 1,625,000 x (1 - 1/1.005) ---- */
{R=run('tds');eq('tds','no errors',!R.errors.length,true);
 near('tds','reported ppm (nearest 1000)',kp(R,'Total solids (reported)'),2000,0);
 near('tds','solids % (0.1)',kp(R,'Total solids %'),0.2,1e-9);
 near('tds','density 201/200',kp(R,'Water density'),1.005,1e-9);
 near('tds','density estimate Eq 6',kp(R,'Solids estimated from density'),1625000*(1-1/1.005),1e-6);
 eq('tds','50000 ppm preset passes',R.checks[0][5]==='PASS',true);
 const x=clone(MH.tests.tds.ex);x.f.m1='40';R=run('tds',x);eq('tds','sample below dish rejected',R.errors.length>0,true);}

/* ---- admixture SG: 1.108 vs initial 1.100 -> tol 0.010, diff 0.008 PASS; 1.112 FAIL; pycnometer 54.4/50 = 1.088 ---- */
{R=run('adens');eq('adens','no errors',!R.errors.length,true);
 near('adens','SG read',kp(R,'Admixture specific gravity'),1.108,1e-9);
 eq('adens','uniformity diff 0.008 PASS',R.checks[0][5]==='PASS',true);near('adens','uniformity tol 0.01',R.checks[0][3],0.01,1e-12);
 const x=clone(MH.tests.adens.ex);x.f.sg='1.112';R=run('adens',x);eq('adens','diff 0.012 > 0.01 FAIL',R.checks[0][5]==='FAIL',true);
 x.f.sg='1.108';x.f.sgi='1.05';R=run('adens',x);
 eq('adens','initial 1.05 -> tol floor 0.01, diff 0.058 FAIL',R.checks[0][5]==='FAIL',true);near('adens','floor tol 0.01',R.checks[0][3],0.01,1e-12);
 const y={f:{meth:'pyc',T:'25',m0:'25.0',mw:'75.0',ma:'79.4'},t:{}};R=run('adens',y);
 near('adens','pycnometer 54.4/50',kp(R,'Admixture specific gravity'),1.088,1e-9);
 y.f.T='30';R=run('adens',y);eq('adens','T 30 outside 25 +/- 1 warns',R.warns.length>=1,true);}

/* ---- dosage: 1.2 % on 350 kg -> 4.2 kg, 3.8889 L, 1111.1 mL/100kg; reverse forms ---- */
{R=run('dose');eq('dose','no errors',!R.errors.length,true);
 near('dose','kg',kp(R,'Quantity by mass'),4.2,1e-9);
 near('dose','L',kp(R,'Quantity by volume'),4.2/1.08,1e-9);
 near('dose','mL/100kg',kp(R,'Equivalent'),1.2*1000/1.08,1e-6);
 const x={f:{mode:'l100',dv:'1.111',cem:'350',den:'1.08'},t:{}};R=run('dose',x);
 near('dose','L/100kg -> %',kp(R,'Dosage'),1.111*1.08/10,1e-9);
 const y={f:{mode:'ml100',dv:'1111',cem:'350',den:'1.08'},t:{}};R=run('dose',y);
 near('dose','mL/100kg -> %',kp(R,'Dosage'),1111*1.08/1000,1e-9);}

/* ---- consumption: 40 m3 x 350 x 1.2 % -> 168 kg, 155.556 L; 9 m3 trucks -> 37.8 kg each ---- */
{R=run('acons');eq('acons','no errors',!R.errors.length,true);
 near('acons','total kg',kp(R,'Total admixture'),168,1e-9);
 const L=168/1.08,n=40/9;
 eq('acons','trucks',kp(R,'Number of trucks'),n,1e-9);
 near('acons','per truck kg',168/n,37.8,1e-9);
 near('acons','per truck L',L/n,35,1e-9);}

/* ---- w/c: 180/360 = 0.5; scm 40 -> 0.45; reverse modes ---- */
{R=run('wc');eq('wc','no errors',!R.errors.length,true);
 near('wc','w/c',kp(R,'w/c'),0.5,1e-9);
 const x=clone(MH.tests.wc.ex);x.f.scm='40';R=run('wc',x);near('wc','w/cm',kp(R,'w/cm'),0.45,1e-9);
 const y={f:{mode:'w',r:'0.5',c:'360'},t:{}};R=run('wc',y);near('wc','water from ratio',kp(R,'Required mixing water'),180,1e-9);
 const z={f:{mode:'c',r:'0.5',w:'180'},t:{}};R=run('wc',z);near('wc','cement from ratio',kp(R,'Required cementitious'),360,1e-9);}

/* ---- water correction: sand 700/6/1.5 + gravel 1100/1/0.5, design 180 ---- */
{R=run('wcorr');eq('wcorr','no errors',!R.errors.length,true);
 near('wcorr','conv batch water 180 - 37',kp(R,'Corrected batch water'),143,1e-9);
 near('wcorr','conv free water 31.5 + 5.5',kp(R,'Total free water'),37,1e-9);
 const x=clone(MH.tests.wcorr.ex);x.f.meth='theo';R=run('wcorr',x);
 const sfw=700/1.015*0.045,gfw=1100/1.005*0.005;
 near('wcorr','theo free water',kp(R,'Total free water'),sfw+gfw,1e-6);
 near('wcorr','theo batch water',kp(R,'Corrected batch water'),180-sfw-gfw,1e-6);
 const y=clone(MH.tests.wcorr.ex);y.f.dw='30';R=run('wcorr',y);
 eq('wcorr','negative batch water warns',R.warns.length>=1,true);
 const z=clone(MH.tests.wcorr.ex);z.t.ag[0].ab='7';R=run('wcorr',z); // absorption above total moisture: free water negative -> water added
 eq('wcorr','below-SSD aggregate adds water',kp(R,'Corrected batch water')>180,true);}

/* ---- presets and inventory ---- */
{eq('presets','cl 500/1000',MH.PRESETS.cl.c1602pre.max===500&&MH.PRESETS.cl.c1602oth.max===1000,true);
 eq('presets','so4 3000 / tds 50000',MH.PRESETS.so4.c1602.max===3000&&MH.PRESETS.tds.c1602.max===50000,true);
 eq('presets','ph 6-9 informational',MH.PRESETS.ph.nat.min===6&&MH.PRESETS.ph.nat.max===9,true);
 const d={f:{}};MH.PRESET_FILL.cl('c1602pre',d);eq('presets','fill cl',d.f.lmax==='500',true);
 const inv=MH.inventory,m5=inv.find(x=>x.m==='5'),m4=inv.find(x=>x.m==='4');
 eq('inventory','module 5 = 9 built tools',m5&&m5.items.length===9&&m5.items.every(i=>i.id&&MH.tests[i.id]),true);
 eq('inventory','module 4 linked as existing',m4&&m4.items[0].s==='exist'&&/cement/.test(m4.items[0].link),true);
 eq('inventory','nine tools with examples',['ph','cl','so4','tds','adens','dose','acons','wc','wcorr'].every(i=>MH.tests[i]&&MH.tests[i].ex),true);}

console.log('PASS '+P+' FAIL '+F);
require('fs').writeFileSync(process.argv[2]||'/tmp/water_results.json',JSON.stringify(results));
process.exit(F?1:0);
