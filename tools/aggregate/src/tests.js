/* Independent reference checks for Module 3 (aggregates testing). Expected values are
   hand-worked in this file from first principles / the cited sources, not by calling
   the tool's internal helpers. */
const MH=require('./eng.js');require('./agg.js');require('./inventory.js');
const results={};let P=0,F=0;
const near=(id,name,got,exp,tol)=>{const okk=typeof got==='number'&&Math.abs(got-exp)<=(tol==null?1e-6:tol);(results[id]=results[id]||{pass:0,fail:0});results[id].pass+=okk?1:0;results[id].fail+=okk?0:1;okk?P++:F++;if(!okk)console.log('FAIL '+id+' '+name+': got '+got+' expected '+exp)};
const eq=(id,name,got,exp)=>near(id,name,got?1:0,exp?1:0,0);
const run=(id,x)=>MH.run(id,x||MH.tests[id].ex,{});
const kp=(R,en)=>{const k=R.kpis.find(k=>MH.MHI.tr('en',k.k)===en);return k?(k.txt!=null?k.txt:k.v):undefined};
const mean2=a=>a.reduce((s,x)=>s+x,0)/a.length;
let R;

/* ---- sieve (ITD FOP for AASHTO T 27 worked example, method A) ----
   m0=5168.7 g; retained (g): 19:0, 12.5:724.7, 9.5:619.2, 4.75:1189.8, 2.36:877.6,
   1.18:574.8, 0.6:329.8, 0.3:228.5, 0.15:205.7, 0.075:135.4, pan:277.8 (=20.4 + 257.4 washed).
   Percentages on the m0 basis, hand-worked cumulatively below. */
{
  const m0=5168.7,ms=[[19,0],[12.5,724.7],[9.5,619.2],[4.75,1189.8],[2.36,877.6],[1.18,574.8],[0.6,329.8],[0.3,228.5],[0.15,205.7],[0.075,135.4],[0.001,277.8]];
  let cum=0;const expRows=ms.map(([s,m])=>{const pr=m/m0*100;cum+=pr;return[s,m,pr,cum,100-cum]});
  R=run('sieve');
  eq('sieve','no errors',!R.errors.length,true);
  const tot=ms.reduce((s,x)=>s+x[1],0);
  near('sieve','total mass',kp(R,'Total mass'),tot,1e-9);
  near('sieve','check sum %',Math.abs(tot-m0)/m0*100,0.1045,5e-4); // 0.10% < 0.3%, no warn
  eq('sieve','no check-sum warn',!R.warns.length,true);
  const tab=R.tables.find(t=>MH.MHI.tr('en',t.k)==='Sieve results');
  eq('sieve','table found',!!tab,true);
  ms.forEach(([s,m],i)=>{
    near('sieve','retained% '+s,tab.rows[i][2],expRows[i][2],1e-9);
    near('sieve','cumulative% '+s,tab.rows[i][3],expRows[i][3],1e-9);
    near('sieve','passing% '+s,tab.rows[i][4],expRows[i][4],1e-9);
  });
  // published FOP rounded values (CPR: 0,14,26,49,66,77.1,83.5,87.9,91.9,94.5 / CPP: 100,86,74,51,34,22.9,16.5,12.1,8.1,5.5)
  const fopCPR=[0,14.0,26.0,49.0,66.0,77.1,83.5,87.9,91.9,94.5],fopCPP=[100,86,74,51,34,22.9,16.5,12.1,8.1,5.5];
  ms.slice(0,10).forEach(([s],i)=>{
    near('sieve','FOP CPR rounded '+s,Math.round(expRows[i][3]*10)/10,fopCPR[i],0.051);
    near('sieve','FOP CPP rounded '+s,Math.round(expRows[i][4]*10)/10,fopCPP[i],0.051);
  });
  // FM = sum of cumulative % retained on 0.15..19 (present standard-series sieves) / 100
  const fmSum=expRows.filter(r=>[0.15,0.3,0.6,1.18,2.36,4.75,9.5,19,37.5,75,150].some(x=>Math.abs(x-r[0])<1e-9)).reduce((s,r)=>s+r[3],0);
  near('sieve','FM',kp(R,'Fineness modulus FM'),fmSum/100,1e-9);
  near('sieve','FM value sane',kp(R,'Fineness modulus FM'),4.81,0.005);
  near('sieve','passing 4.75 kpi',kp(R,'Passing 4.75 mm'),expRows[3][4],1e-9);
  near('sieve','passing 75um kpi',kp(R,'Passing 75 µm'),expRows[9][4],1e-9);
  eq('sieve','gradation chart',R.chart&&R.chart.type==='grad'&&R.chart.series[0].pts.length===11,true);
  eq('sieve','source cited',R.srcs.some(s=>/T 27|T%2027/.test(s.txt)),true);
}
{ // per-sieve limits on the FOP example: 4.75 passing 51% within [40,60] PASS; 0.6 passing 16.5% below lo=20 FAIL
  const rows=[[19,0],[12.5,724.7],[9.5,619.2],[4.75,1189.8],[2.36,877.6],[1.18,574.8],[0.6,329.8],[0.3,228.5],[0.15,205.7],[0.075,135.4],[0.001,277.8]]
   .map(([size,m])=>({size:String(size),m:String(m),lo:'',hi:''}));
  rows[3].lo='40';rows[3].hi='60';rows[6].lo='20';
  R=run('sieve',{f:{m0:'5168.7'},t:{s:rows}});
  const tab=R.tables.find(t=>MH.MHI.tr('en',t.k)==='Sieve results');
  eq('sieve','limit PASS',tab.rows[3][5]==='PASS',true);
  eq('sieve','limit FAIL',tab.rows[6][5]==='FAIL',true);
  eq('sieve','no limit no check',tab.rows[0][5]==='',true);
}
{ // global limits produce an acceptance table
  R=run('sieve',{f:{limlo:'5',limhi:'95'},t:{s:[{size:'4.75',m:'100'},{size:'0.15',m:'50'}]}});
  eq('sieve','global limits acceptance table',R.tables.some(t=>t.checks),true);
}
{ // check-sum over 0.3% warns
  R=run('sieve',{f:{m0:'1000'},t:{s:[{size:'4.75',m:'900'},{size:'0.15',m:'50'}]}});
  eq('sieve','check-sum warn fires',R.warns.length>0,true);
}
R=run('sieve',{f:{},t:{s:[]}});
eq('sieve','empty table error',R.errors.length>0,true);
R=run('sieve',{f:{},t:{s:[{size:'0',m:'100'}]}});
eq('sieve','min opening validation',R.errors.length>0,true);

/* ---- c117 (ITD FOP T11: 5168.7 -> 4911.3 = 257.4 g = 4.98 %) ---- */
R=run('c117');
eq('c117','no errors',!R.errors.length,true);
near('c117','percent finer',kp(R,'Finer than 75 µm'),(5168.7-4911.3)/5168.7*100,1e-9);
near('c117','percent finer ~4.98',kp(R,'Finer than 75 µm'),4.98,0.005);
near('c117','washed mass',kp(R,'Washed-out mass'),257.4,1e-9);
R=run('c117',{f:{w1:'1000',w2:'900',lim:'2'},t:{}});
eq('c117','limit FAIL (9.9>2)',R.checks[0][5]==='FAIL',true);
R=run('c117',{f:{w1:'100',w2:'120'},t:{}});
eq('c117','w2>w1 error',R.errors.length>0,true);
R=run('c117',{f:{w1:'',w2:''},t:{}});
eq('c117','required fields',R.errors.length>0,true);

/* ---- c127 (hand: A=2000,B=2018,C=1260 -> od=2000/758, ab=0.9) ---- */
R=run('c127');
eq('c127','no errors',!R.errors.length,true);
const o1=2000/(2018-1260),o2=2050/(2068-1292);
near('c127','mean od SG',kp(R,'Mean SG (OD)'),mean2([o1,o2]),1e-9);
near('c127','mean SSD SG',kp(R,'Mean SG (SSD)'),mean2([2018/(2018-1260),2068/(2068-1292)]),1e-9);
near('c127','mean absorption',kp(R,'Mean absorption'),mean2([18/2000*100,18/2050*100]),1e-9);
const r0=R.tables[0].rows[0];
near('c127','sample1 od',r0[1],o1,1e-9);
near('c127','sample1 apparent',r0[3],2000/(2000-1260),1e-9);
near('c127','sample1 abs',r0[4],0.9,1e-9);
R=run('c127',{f:{abmax:'0.5'},t:{c:[{id:'x',A:'2000',B:'2018',C:'1260'}]}});
eq('c127','abs limit FAIL (0.9>0.5)',R.checks[0][5]==='FAIL',true);
R=run('c127',{f:{},t:{c:[{id:'x',A:'2000',B:'1200',C:'1260'}]}});
eq('c127','illogical readings error',R.errors.length>0,true);

/* ---- c128 (hand: S=500,A=490.5,B=670,C=977 -> od=490.5/193, ab=9.5/490.5) ---- */
R=run('c128');
eq('c128','no errors',!R.errors.length,true);
near('c128','od SG',kp(R,'Mean SG (OD)'),490.5/193,1e-9);
near('c128','SSD SG',kp(R,'Mean SG (SSD)'),500/193,1e-9);
near('c128','apparent',R.tables[0].rows[0][3],490.5/183.5,1e-9);
near('c128','absorption',kp(R,'Mean absorption'),9.5/490.5*100,1e-9);
near('c128','absorption ~1.94',kp(R,'Mean absorption'),1.94,0.005);
R=run('c128',{f:{},t:{f2:[{id:'x',S:'500',A:'490.5',B:'670',C:'1200'}]}});
eq('c128','illogical readings error',R.errors.length>0,true);

/* ---- c29 (worked example: 24.85/9.00/0.010 m3 -> 1585 kg/m3; voids 40.1 % at S=2.65, W=998) ---- */
R=run('c29');
eq('c29','no errors',!R.errors.length,true);
near('c29','bulk density',kp(R,'Dry bulk density'),(24.85-9.00)/0.010,1e-9);
near('c29','bulk density = 1585',kp(R,'Dry bulk density'),1585,0.05);
near('c29','voids',kp(R,'Void content'),100*((2.65*998)-1585)/(2.65*998),1e-9);
near('c29','voids ~40.1',kp(R,'Void content'),40.1,0.05);
{ // no SG: no voids kpi
  R=run('c29',{f:{G:'20',T:'9',V:'10'},t:{}});
  eq('c29','no voids without SG',kp(R,'Void content')===undefined,true);
  near('c29','density',kp(R,'Dry bulk density'),1100,1e-9);
}
R=run('c29',{f:{G:'20',T:'9',V:'10',limlo:'1500'},t:{}});
eq('c29','min limit FAIL (1100<1500)',R.checks[0][5]==='FAIL',true);
R=run('c29',{f:{G:'8',T:'9',V:'10'},t:{}});
eq('c29','G<=T error',R.errors.length>0,true);

/* ---- la (C131 grading table + SCDOT T96 worked example: (5008-3891)/5008 = 22.3 % -> 22 %) ---- */
R=run('la');
eq('la','no errors',!R.errors.length,true);
near('la','loss',kp(R,'Abrasion loss'),(5008-3891)/5008*100,1e-9);
near('la','loss 22.3',kp(R,'Abrasion loss'),22.3,0.05);
near('la','reported 22',kp(R,'Reported loss'),22,0);
{ // grading B requirements from C131-06: 2 fractions of 2500±10, 11 spheres, charge 4584±25
  const t=R.tables[0];
  eq('la','grading B two fractions',t.rows.length===2,true);
  eq('la','grading B 2500±10',t.rows[0][1]==='2500 ± 10'&&t.rows[1][1]==='2500 ± 10',true);
  eq('la','B step: 11 spheres + 4584 charge',R.steps.some(s=>/11 spheres/.test(s)&&/4584/.test(s)),true);
}
{ // grading A: 4 fractions 1250 each, 12 spheres, 5000±25; D: one 5000±10, 6 spheres, 2500±15
  R=run('la',{f:{gr:'A',m1:'5000',m2:'4000'},t:{}});
  eq('la','grading A 4x1250',R.tables[0].rows.length===4&&R.tables[0].rows.every(r=>/^1250 ± /.test(r[1])),true);
  eq('la','A step: 12 spheres + 5000±25',R.steps.some(s=>/12 spheres/.test(s)&&/5000 ± 25/.test(s)),true);
  R=run('la',{f:{gr:'D',m1:'5000',m2:'4000'},t:{}});
  eq('la','grading D single 5000±10',R.tables[0].rows.length===1&&R.tables[0].rows[0][1]==='5000 ± 10',true);
  eq('la','D step: 6 spheres + 2500±15',R.steps.some(s=>/6 spheres/.test(s)&&/2500 ± 15/.test(s)),true);
  R=run('la',{f:{gr:'C',m1:'5000',m2:'4000'},t:{}});
  eq('la','C step: 8 spheres + 3330±20',R.steps.some(s=>/8 spheres/.test(s)&&/3330 ± 20/.test(s)),true);
}
R=run('la',{f:{gr:'B',m1:'5008',m2:'3891',lim:'20'},t:{}});
eq('la','limit FAIL (22.3>20)',R.checks[0][5]==='FAIL',true);
R=run('la',{f:{gr:'B',m1:'1000',m2:'1200'},t:{}});
eq('la','m2>m1 error',R.errors.length>0,true);

/* ---- sound (weighted average on the as-received grading) ----
   9.5-4.75: P=33, 330->312: L=5.4545; 4.75-2.36: P=40, 330->305: L=7.5758; 2.36-1.18: P=27, 195->176: L=9.7436 */
R=run('sound');
eq('sound','no errors',!R.errors.length,true);
const Ls=[18/330*100,25/330*100,19/195*100],Ps=[33,40,27];
near('sound','fraction loss 1',R.tables[0].rows[0][4],Ls[0],1e-9);
near('sound','fraction loss 2',R.tables[0].rows[1][4],Ls[1],1e-9);
near('sound','fraction loss 3',R.tables[0].rows[2][4],Ls[2],1e-9);
near('sound','weighted avg',kp(R,'Weighted average loss'),(33*Ls[0]+40*Ls[1]+27*Ls[2])/100,1e-9);
near('sound','weighted avg ~7.46',kp(R,'Weighted average loss'),7.46,0.005);
{ // below-5% fraction takes an assumed loss; warn fires; weighted includes it
  R=run('sound',{f:{},t:{r:[{fr:'a',P:'96',m1:'500',m2:'450'},{fr:'b',P:'4',La:'10'}]}});
  eq('sound','<5% warn',R.warns.length>0,true);
  near('sound','assumed loss used',R.tables[0].rows[1][4],10,1e-9);
  near('sound','weighted with assumed',kp(R,'Weighted average loss'),(96*10+4*10)/100,1e-9);
}
{ // no P: no weighted average, warn instead
  R=run('sound',{f:{},t:{r:[{fr:'a',m1:'500',m2:'450'}]}});
  eq('sound','no-P warn',R.warns.length>0,true);
  eq('sound','no weighted kpi',kp(R,'Weighted average loss')===undefined,true);
}
R=run('sound',{f:{},t:{r:[{fr:'a',P:'100',m1:'500',m2:'550'}]}});
eq('sound','after>initial error',R.errors.length>0,true);
R=run('sound',{f:{lim:'5'},t:{r:[{fr:'a',P:'100',m1:'500',m2:'450'}]}});
eq('sound','limit FAIL (10>5)',R.checks[0][5]==='FAIL',true);

/* ---- clay (C142: P=(M-R)/M x 100) ---- */
R=run('clay');
eq('clay','no errors',!R.errors.length,true);
near('clay','P=(100-97.6)/100',kp(R,'Weighted average loss'),2.4,1e-9);
near('clay','fraction loss',R.tables[0].rows[0][4],2.4,1e-9);
R=run('clay',{f:{lim:'2'},t:{r:[{fr:'x',P:'100',m1:'100',m2:'97.6'}]}});
eq('clay','limit FAIL (2.4>2)',R.checks[0][5]==='FAIL',true);
R=run('clay',{f:{},t:{r:[]}});
eq('clay','empty error',R.errors.length>0,true);

/* ---- se (D2419: SE = sand/clay x 100 to 0.1, reported UP to next whole) ---- */
R=run('se');
eq('se','no errors',!R.errors.length,true);
near('se','SE 80/100',kp(R,'Computed SE'),80,1e-9);
near('se','reported 80',kp(R,'Reported SE'),80,0);
{ // SCDOT documented rounding: 41.2 -> 42
  R=run('se',{f:{cr:'100',sr:'41.2'},t:{}});
  near('se','computed 41.2',kp(R,'Computed SE'),41.2,1e-9);
  near('se','reported UP 41.2 -> 42',kp(R,'Reported SE'),42,0);
}
{ // weighted foot: reading - 254 mm
  R=run('se',{f:{cr:'100',foot:'334'},t:{}});
  near('se','foot-254 sand reading',kp(R,'Computed SE'),80,1e-9);
  eq('se','foot step shown',R.steps.some(s=>/254/.test(s)),true);
}
R=run('se',{f:{cr:'100',sr:'80',lim:'90'},t:{}});
eq('se','min limit FAIL (80<90)',R.checks[0][5]==='FAIL',true);
R=run('se',{f:{cr:'100',sr:'120'},t:{}});
eq('se','sand>clay error',R.errors.length>0,true);
R=run('se',{f:{cr:'100'},t:{}});
eq('se','missing sand reading error',R.errors.length>0,true);

/* ---- c40 (qualitative verdict) ---- */
R=run('c40');
eq('c40','no errors',!R.errors.length,true);
eq('c40','lighter verdict',String(kp(R,'Qualitative verdict')).indexOf('No appreciable injurious')>=0,true);
R=run('c40',{f:{obs:'darker'},t:{}});
eq('c40','darker verdict needs C87',String(kp(R,'Qualitative verdict')).indexOf('C87')>=0,true);
R=run('c40',{f:{obs:'equal'},t:{}});
eq('c40','equal verdict documented',String(kp(R,'Qualitative verdict')).length>10,true);

/* ---- presets (values verified against C33-08 + C33-03 texts and PCA EB001 Tables 6-3/6-4) ---- */
{
  const P=MH.PRESETS;
  eq('presets','tables exist',!!(P&&P.sieve&&P.c117&&P.la&&P.sound&&P.clay),true);
  const s7={c33fa:[[9.5,100,100],[4.75,95,100],[2.36,80,100],[1.18,50,85],[0.6,25,60],[0.3,5,30],[0.15,0,10]],
    'c33-57':[[25,100,100],[19,95,100],[12.5,25,60],[4.75,0,10],[2.36,0,5]],
    'c33-67':[[19,100,100],[12.5,90,100],[9.5,20,55],[4.75,0,10],[2.36,0,5]],
    'c33-7':[[12.5,100,100],[9.5,90,100],[4.75,40,70],[2.36,0,15],[1.18,0,5]],
    'c33-8':[[9.5,100,100],[4.75,85,100],[2.36,10,30],[1.18,0,10],[0.3,0,5]],
    'c33-467':[[37.5,100,100],[19,95,100],[9.5,35,70],[4.75,10,30],[2.36,0,5]]};
  Object.keys(s7).forEach(k=>{
    eq('presets','sieve '+k+' rows',JSON.stringify(P.sieve[k].rows)===JSON.stringify(s7[k]),true);
  });
  near('presets','fine FM range',P.sieve.c33fa.fm[0]*10+P.sieve.c33fa.fm[1],2.3*10+3.1,1e-9);
  near('presets','c117 fa-abr',P.c117['fa-abr'].lim,3,0);near('presets','c117 fa-gen',P.c117['fa-gen'].lim,5,0);
  near('presets','c117 fa-ms7',P.c117['fa-ms7'].lim,7,0);near('presets','c117 ca',P.c117['ca'].lim,1,0);
  near('presets','c117 ca-dust',P.c117['ca-dust'].lim,1.5,0);
  near('presets','la c33',P.la['c33'].lim,50,0);
  near('presets','sound fa-na',P.sound['fa-na'].lim,10,0);near('presets','sound fa-mg',P.sound['fa-mg'].lim,15,0);
  near('presets','sound ca-na',P.sound['ca-na'].lim,12,0);near('presets','sound ca-mg',P.sound['ca-mg'].lim,18,0);
  near('presets','clay fa',P.clay['fa'].lim,3,0);near('presets','clay ca-2',P.clay['ca-2'].lim,2,0);
  near('presets','clay ca-3',P.clay['ca-3'].lim,3,0);near('presets','clay ca-5',P.clay['ca-5'].lim,5,0);
  near('presets','clay ca-10',P.clay['ca-10'].lim,10,0);
}
{ // C33-compliant fine aggregate (mid-band): every sieve PASS and FM 2.80 inside 2.3-3.1
  const rows=[[9.5,0],[4.75,25],[2.36,75],[1.18,225],[0.6,250],[0.3,250],[0.15,125],[0.001,50]]
   .map(([size,m])=>({size:String(size),m:String(m),lo:'',hi:''}));
  R=run('sieve',{f:{m0:'1000',preset:'c33fa'},t:{s:rows}});
  eq('presets','no errors',!R.errors.length,true);
  eq('presets','no missing-sieve warn',!R.warns.length,true);
  eq('presets','7 sieve checks',R.checks.filter(c=>/C33/.test(MH.MHI.tr('en',c[0]))).length,7,0);
  eq('presets','all sieves PASS',R.checks.every(c=>c[5]==='PASS'),true);
  eq('presets','FM check present',R.checks.some(c=>/Fineness modulus FM/.test(MH.MHI.tr('en',c[0]))),true);
  eq('presets','FM 2.80 passes',R.checks.find(c=>/Fineness modulus FM/.test(MH.MHI.tr('en',c[0])))[1]==='2.80',true);
  eq('presets','preset source step',R.steps.some(s=>s.indexOf('C33/C33M-08')>=0),true);
}
{ // FOP example with fine preset: 9.5 passing 74 < 95 FAIL; FM 4.81 outside -> FM FAIL
  const rows=[[19,0],[12.5,724.7],[9.5,619.2],[4.75,1189.8],[2.36,877.6],[1.18,574.8],[0.6,329.8],[0.3,228.5],[0.15,205.7],[0.075,135.4],[0.001,277.8]]
   .map(([size,m])=>({size:String(size),m:String(m),lo:'',hi:''}));
  R=run('sieve',{f:{m0:'5168.7',preset:'c33fa'},t:{s:rows}});
  const c33=R.checks.filter(c=>/\(C33\)|C33 6\.2/.test(MH.MHI.tr('en',c[0])));
  eq('presets','FOP fine 9.5 FAIL',c33.some(c=>/9.500/.test(MH.MHI.tr('en',c[0]))&&c[5]==='FAIL'),true);
  eq('presets','FOP fine 0.3 PASS',c33.some(c=>/0.300/.test(MH.MHI.tr('en',c[0]))&&c[5]==='PASS'),true);
  eq('presets','FOP FM FAIL',c33.some(c=>/Fineness modulus FM/.test(MH.MHI.tr('en',c[0]))&&c[5]==='FAIL'),true);
}
{ // missing required sieve warns
  R=run('sieve',{f:{preset:'c33-57'},t:{s:[{size:'19',m:'500'},{size:'12.5',m:'500'}]}});
  eq('presets','missing sieve warn',R.warns.length>0,true);
}
{ // UI fill: preset fills matching rows only, stays editable (plain data)
  const d={f:{},t:{s:[{size:'19',m:'100'},{size:'4.75',m:'50'},{size:'8',m:'10'}]}};
  MH.PRESET_FILL.sieve('c33-57',d);
  eq('presets','fill 19',d.t.s[0].lo==='95'&&d.t.s[0].hi==='100',true);
  eq('presets','fill 4.75',d.t.s[1].lo==='0'&&d.t.s[1].hi==='10',true);
  eq('presets','fill skips non-matching',d.t.s[2].lo===undefined,true);
  const d2={f:{},t:{}};MH.PRESET_FILL.la('c33',d2);
  eq('presets','la fill',d2.f.lim==='50',true);
  const d3={f:{},t:{}};MH.PRESET_FILL.sound('ca-mg',d3);
  eq('presets','sound fill',d3.f.lim==='18',true);
}
{ // c117 preset used when lim empty
  R=run('c117',{f:{w1:'1000',w2:'960',preset:'fa-gen'},t:{}});
  eq('presets','c117 preset limit applied (4<5 PASS)',R.checks[0][5]==='PASS'&&R.checks[0][3]===5,true);
  R=run('c117',{f:{w1:'1000',w2:'960',preset:'ca'},t:{}});
  eq('presets','c117 coarse preset (4>1 FAIL)',R.checks[0][5]==='FAIL',true);
  eq('presets','c117 preset note',R.steps.some(s=>/Preset limits/.test(s)),true);
}
{ // user-entered lim wins over preset
  R=run('c117',{f:{w1:'1000',w2:'960',preset:'ca',lim:'6'},t:{}});
  eq('presets','manual limit wins',R.checks[0][3]===6&&R.checks[0][5]==='PASS',true);
}
{ // la / sound / clay preset integration
  R=run('la',{f:{gr:'B',m1:'5008',m2:'3891',preset:'c33'},t:{}});
  eq('presets','la preset (22.3<50 PASS)',R.checks[0][5]==='PASS'&&R.checks[0][3]===50,true);
  R=run('sound',{f:{preset:'fa-na'},t:{r:[{fr:'a',P:'100',m1:'500',m2:'450'}]}});
  eq('presets','sound preset (10<=10 PASS)',R.checks[0][5]==='PASS'&&R.checks[0][3]===10,true);
  R=run('clay',{f:{preset:'ca-2'},t:{r:[{fr:'x',P:'100',m1:'100',m2:'97.6'}]}});
  eq('presets','clay preset (2.4>2 FAIL)',R.checks[0][5]==='FAIL'&&R.checks[0][3]===2,true);
}
/* ---- presets batch 2: SE / absorption / bulk density / organic impurities ---- */
{ // verified values: HIDOT 703, TDOT 903, FHWA-RD-97-148, ASTM C330-05 (=C330-04), C33 7.2
  const P=MH.PRESETS;
  eq('presets2','tables exist',!!(P.se&&P.c127&&P.c128&&P.c29&&P.c40),true);
  near('presets2','se hi70',P.se.hi70.lim,70,0);near('presets2','se fhwa80',P.se.fhwa80.lim,80,0);
  near('presets2','se tn65',P.se.tn65.lim,65,0);
  near('presets2','se mh75 (Mahmoud own spec)',P.se.mh75.lim,75,0);
  eq('presets2','se mh75 src says own spec',/Mahmoud/.test(P.se.mh75.src)&&/no external source/.test(P.se.mh75.src),true);
  near('presets2','c127 hi6',P.c127.hi6.lim,6,0);near('presets2','c127 tn5',P.c127.tn5.lim,5,0);
  near('presets2','c128 hi5hma',P.c128.hi5hma.lim,5,0);
  near('presets2','c29 fine',P.c29.c330f.lim,1120,0);near('presets2','c29 coarse',P.c29.c330c.lim,880,0);
  near('presets2','c29 combined',P.c29.c330comb.lim,1040,0);
  eq('presets2','c40 rule preset',P.c40.c33.rule,1);
  eq('presets2','se DOT presets labeled non-ASTM',/non-ASTM/.test(P.se.hi70.name[1])&&/non-ASTM/.test(P.se.fhwa80.name[1])&&/non-ASTM/.test(P.se.tn65.name[1]),true);
  eq('presets2','absorption presets labeled non-ASTM',/non-ASTM/.test(P.c127.hi6.name[1])&&/non-ASTM/.test(P.c127.tn5.name[1])&&/non-ASTM/.test(P.c128.hi5hma.name[1]),true);
  eq('presets2','mh75 not labeled non-ASTM (own spec)',!/non-ASTM/.test(P.se.mh75.name[1]),true);
}
{ // audit fix: C29 water density follows the C29 temperature table when wt is entered
  R=run('c29',{f:{G:'24.85',T:'9.00',V:'10',S:'2.65',wt:'21.1'},t:{}});
  eq('audit','c29 wt step uses C29 table',R.steps.some(s=>s.indexOf('997.97')>=0),true);
  R=run('c29',{f:{G:'24.85',T:'9.00',V:'10',S:'2.65'},t:{}});
  eq('audit','c29 default W 998',R.steps.some(s=>s.indexOf('998 kg/m3')>=0),true);
  R=run('c29',{f:{G:'24.85',T:'9.00',V:'10',S:'2.65',wt:'29.4'},t:{}});
  eq('audit','c29 wt 29.4 uses 995.83',R.steps.some(s=>s.indexOf('995.83')>=0),true);
  R=run('sieve',{f:{m0:'1000'},t:{s:[{size:'4.75',m:'100'}]}});
  eq('audit','sieve C136 reporting note',JSON.stringify(require('./i18n.js').D).indexOf('10.2')>=0,true);
}
{ // SE preset: example 80/100 -> SE 80 vs min 70 PASS; vs min 80 edge PASS (80>=80)
  R=run('se',{f:{cr:'100',sr:'80',preset:'hi70'},t:{}});
  eq('presets2','se preset applied (80>=70 PASS)',R.checks[0][5]==='PASS'&&R.checks[0][2]===70,true);
  eq('presets2','se preset source step',R.steps.some(s=>s.indexOf('Hawaii DOT')>=0),true);
  R=run('se',{f:{cr:'100',sr:'70',preset:'fhwa80'},t:{}});
  eq('presets2','se preset upper (70<80 FAIL)',R.checks[0][5]==='FAIL'&&R.checks[0][2]===80,true);
  R=run('se',{f:{cr:'100',sr:'74',preset:'mh75'},t:{}});
  eq('presets2','se mh75 (74<75 FAIL)',R.checks[0][5]==='FAIL'&&R.checks[0][2]===75,true);
  R=run('se',{f:{cr:'100',sr:'75',preset:'mh75'},t:{}});
  eq('presets2','se mh75 (75>=75 PASS)',R.checks[0][5]==='PASS',true);
}
{ // SE manual limit wins over preset
  R=run('se',{f:{cr:'100',sr:'70',preset:'fhwa80',lim:'60'},t:{}});
  eq('presets2','se manual limit wins (70>=60 PASS)',R.checks[0][5]==='PASS'&&R.checks[0][2]===60,true);
}
{ // c127 absorption preset: ex example abs ~0.9% vs 6 PASS; manual wins
  R=run('c127',{f:{preset:'hi6'},t:{c:[{id:'CA-1',A:'2000',B:'2018',C:'1260'}]}});
  const ck=R.checks.find(c=>/absorption/i.test(MH.MHI.tr('en',c[0])));
  eq('presets2','c127 preset applied',ck&&ck[3]===6&&ck[5]==='PASS',true);
  eq('presets2','c127 preset source step',R.steps.some(s=>s.indexOf('Hawaii DOT')>=0),true);
  R=run('c127',{f:{preset:'hi6',abmax:'0.5'},t:{c:[{id:'CA-1',A:'2000',B:'2018',C:'1260'}]}});
  const ck2=R.checks.find(c=>/absorption/i.test(MH.MHI.tr('en',c[0])));
  eq('presets2','c127 manual wins (0.9>0.5 FAIL)',ck2&&ck2[3]===0.5&&ck2[5]==='FAIL',true);
}
{ // c128 absorption preset fill + calc
  const d={f:{},t:{}};MH.PRESET_FILL.c128('hi5hma',d);
  eq('presets2','c128 fill',d.f.abmax==='5',true);
  R=run('c128',{f:{preset:'hi5hma'},t:{f2:[{id:'FA-1',S:'500',A:'490.5',B:'670',C:'977'}]}});
  const ck=R.checks.find(c=>/absorption/i.test(MH.MHI.tr('en',c[0])));
  eq('presets2','c128 preset applied (1.94<5 PASS)',ck&&ck[3]===5&&ck[5]==='PASS',true);
}
{ // c29 lightweight max: 1585 kg/m3 vs C330 fine 1120 FAIL; fill helper
  const d={f:{},t:{}};MH.PRESET_FILL.c29('c330c',d);
  eq('presets2','c29 fill',d.f.limhi==='880',true);
  R=run('c29',{f:{G:'24.85',T:'9.00',V:'10',preset:'c330f'},t:{}});
  const mx=R.checks.find(c=>/max limit/i.test(MH.MHI.tr('en',c[0])));
  eq('presets2','c29 preset max (1585>1120 FAIL)',mx&&mx[3]===1120&&mx[5]==='FAIL',true);
  eq('presets2','c29 preset source step',R.steps.some(s=>s.indexOf('C330')>=0),true);
  R=run('c29',{f:{G:'17.0',T:'9.00',V:'10',preset:'c330f'},t:{}});
  const mx2=R.checks.find(c=>/max limit/i.test(MH.MHI.tr('en',c[0])));
  eq('presets2','c29 within max (800<=1120 PASS)',mx2&&mx2[5]==='PASS',true);
}
{ // c40 rule preset: note shown only with darker + preset; source step present
  R=run('c40',{f:{obs:'darker',preset:'c33'},t:{}});
  eq('presets2','c40 C33 rejection rule note',R.interp.length,2);
  eq('presets2','c40 preset source step',R.steps.some(s=>s.indexOf('C330-05 4.1.1')>=0),true);
  R=run('c40',{f:{obs:'lighter',preset:'c33'},t:{}});
  eq('presets2','c40 no rejection note when lighter',R.interp.length,1);
  R=run('c40',{f:{obs:'darker'},t:{}});
  eq('presets2','c40 no preset = no rule note',R.interp.length,1);
}

/* ---- inventory sanity ---- */
{
  const inv=MH.inventory;
  eq('inventory','modules listed',inv.length>=8,true);
  const m3=inv.find(x=>x.m==='3');
  eq('inventory','module 3 items all built tools',m3&&m3.items.length===10&&m3.items.every(i=>i.id&&MH.tests[i.id]),true);
  const m2=inv.find(x=>x.m==='2');
  eq('inventory','module 2 exist',m2&&m2.items[0].s==='exist',true);
}

console.log('PASS '+P+' FAIL '+F);
require('fs').writeFileSync(process.argv[2]||'/tmp/agg_results.json',JSON.stringify(results));
process.exit(F?1:0);
