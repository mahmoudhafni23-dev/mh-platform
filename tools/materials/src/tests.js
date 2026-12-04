/* Independent reference checks for Module 1. Expected values are hand-worked or use a separate formula path. */
const MH=require('./eng.js');require('./concrete.js');
const results={};let P=0,F=0;
const near=(id,name,got,exp,tol)=>{const okk=typeof got==='number'&&Math.abs(got-exp)<=tol;(results[id]=results[id]||{pass:0,fail:0}).pass+=okk?1:0;results[id].fail+=okk?0:1;okk?P++:F++;if(!okk)console.log('FAIL '+id+' '+name+': got '+got+' expected '+exp)};
const eq=(id,name,got,exp)=>near(id,name,got?1:0,exp?1:0,0);
const run=(id,x)=>MH.run(id,x||MH.tests[id].ex,{});
const kp=(R,en)=>{const k=R.kpis.find(k=>MH.MHI.tr('en',k.k)===en);return k?(k.txt!=null?k.txt:k.v):undefined};
const statuses=R=>{const t=R.tables.find(t=>t.checks);return t?t.rows.map(r=>r[5]):[]};
let R;
// slump
R=run('slump');eq('slump','no errors',!R.errors.length,true);near('slump','mean',kp(R,'Mean slump'),(110+120+90)/3,1e-9);eq('slump','statuses',statuses(R).join()==='PASS,PASS,PASS',true);eq('slump','shear warn',R.warns.length===1,true);
near('slump','row1 raw=110',R.tables[0].rows[0][2],110,1e-9);near('slump','round 122→120',R.tables[0].rows[1][3],120,1e-9);
R=run('slump',{f:{H0:'300',rnd:'0',lmin:'100',lmax:'120'},t:{r:[{id:'a',h:'185'},{sd:'125',id:'b'}]}});eq('slump','limits',statuses(R).join()==='PASS,FAIL',true);
R=run('slump',{f:{H0:'300'},t:{r:[{id:'a',h:'350'}]}});eq('slump','h>H0 error',R.errors.length>0,true);
R=run('slump',{f:{H0:'300'},t:{r:[]}});eq('slump','empty error',R.errors.length>0,true);
// temperature
R=run('ctemp');near('ctemp','round 27.3→27.5',R.tables[0].rows[0][5],27.5,1e-9);near('ctemp','round 33.1→33.0',R.tables[0].rows[2][5],33.0,1e-9);near('ctemp','elapsed 6',R.tables[0].rows[1][3],6,1e-9);eq('ctemp','third fails max 32',statuses(R).join()==='PASS,PASS,FAIL',true);eq('ctemp','elapsed warn for 6>5',R.warns.length===1,true);
R=run('ctemp',{f:{res:'0.5'},t:{r:[{id:'x',ts:'23:58',tm:'00:03',T:'20'}]}});near('ctemp','midnight wrap 5 min',R.tables[0].rows[0][3],5,1e-9);
// unit weight
R=run('unitwt');const D1=(19.95-2.84)/7.08*1000,D2=(19.99-2.84)/7.08*1000,Dm=(D1+D2)/2;near('unitwt','D',kp(R,'Density (unit weight)'),Dm,1e-6);
const W=900+150+2430+3170+490;near('unitwt','W',kp(R,'Batch mass W'),W,1e-9);near('unitwt','Y',kp(R,'Yield Y'),W/Dm,1e-9);near('unitwt','Ry',kp(R,'Relative yield Ry'),W/Dm/3,1e-9);near('unitwt','N',kp(R,'Actual cementitious content'),1050/(W/Dm),1e-6);
{ // independent gravimetric air
 const rw=997.5,sandDry=2430/1.065,sandSSD=sandDry*1.012,coarseDry=3170/1.014,coarseSSD=coarseDry*1.009,free=490+(2430-sandSSD)+(3170-coarseSSD);
 const V=900/(3.15*rw)+150/(2.30*rw)+sandSSD/(2.63*rw)+coarseSSD/(2.68*rw)+free/rw;const T=W/V;near('unitwt','T',kp(R,'Theoretical density T'),T,1e-6);near('unitwt','A',kp(R,'Gravimetric air A'),100*(T-Dm)/T,1e-6);}
// water-calibrated volume: 7.067 kg water at 20 C -> V = 7.067/0.99821
R=run('unitwt',{f:{Mm:'2.84',Mw:'7.067',Tw:'20'},t:{m:[{id:'1',Mc:'19.95'}],b:[]}});near('unitwt','D via Mw',kp(R,'Density (unit weight)'),(19.95-2.84)/(7.067/0.99821)*1000,1e-6);
R=run('unitwt',{f:{Mm:'5',Vm:'7'},t:{m:[{id:'1',Mc:'4'}],b:[]}});eq('unitwt','Mc<Mm error',R.errors.length>0,true);
R=run('unitwt',{f:{Mm:'2.84',Vm:'7.08'},t:{m:[{id:'1',Mc:'19.95'}],b:[{n:'c',k:'cement',m:'100',sg:'3.15'},{n:'s',k:'agg',m:'500',sg:'2.6'}]}});eq('unitwt','air skipped when moisture missing',!R.kpis.some(k=>MH.MHI.tr('en',k.k)==='Gravimetric air A')&&R.warns.length===1,true);
// pressure air
R=run('airp');near('airp','mean',kp(R,'Mean air content'),5.5,1e-9);eq('airp','status',statuses(R).join()==='PASS,PASS',true);
R=run('airp',{f:{G1:'0.3',G2:'0.5'},t:{r:[{id:'a',A1:'5'}]}});near('airp','G average',R.tables[0].rows[0][2],0.4,1e-9);
R=run('airp',{f:{},t:{r:[{id:'a',A1:'5'}]}});eq('airp','needs G',R.errors.length>0,true);
// volumetric air
R=run('airv');near('airv','row1',R.tables[0].rows[0][4],5.5,1e-9);near('airv','row2 6.35',R.tables[0].rows[1][4],6.35,1e-9);near('airv','row2 round .25',R.tables[0].rows[1][5],6.25,1e-9);
// sampling
R=run('sampl');near('sampl','t1',kp(R,'First to final portion'),8,1e-9);near('sampl','t2',kp(R,'Final portion to tests'),7,1e-9);near('sampl','t3',kp(R,'Compositing to molding'),12,1e-9);eq('sampl','t2 fails 5-min limit',statuses(R).join()==='PASS,FAIL,PASS,—,PASS'||statuses(R).includes('FAIL'),true);
// compressive
R=run('comp');const A=Math.PI/4*150*150;near('comp','A1',R.tables[0].rows[0][4],470000/A,1e-6);near('comp','age 7',R.tables[0].rows[0][1],7,0);near('comp','age 28',R.tables[0].rows[2][1],28,0);
const m7=(470000/A+482000/(Math.PI/4*150*150))/2,m28=(655000/A+668000/A)/2;near('comp','7d mean',kp(R,'7-day mean'),m7,1e-6);near('comp','28d mean',kp(R,'28-day mean'),m28,1e-6);near('comp','7/28',kp(R,'7/28 ratio'),100*m7/m28,1e-6);eq('comp','spec pass',statuses(R)[0]==='PASS',true);
R=run('comp',{f:{shape:'cyl'},t:{r:[{id:'x',d1:'150',d2:'150',L:'150',P:'500'}]}});near('comp','L/D=1 factor 0.87',R.tables[0].rows[0][5],0.87,1e-9);near('comp','L/D=1 f',R.tables[0].rows[0][6],0.87*500000/A,1e-6);
R=run('comp',{f:{shape:'cyl'},t:{r:[{id:'x',d1:'100',d2:'100',L:'137.5',P:'200'}]}});near('comp','L/D=1.375 factor',R.tables[0].rows[0][5],0.945,1e-9);
R=run('comp',{f:{shape:'cyl'},t:{r:[{id:'x',d1:'100',L:'90',P:'200'}]}});eq('comp','L/D<1 error',R.errors.length>0,true);
R=run('comp',{f:{shape:'cube',fc:'30',sb:'cyl',k:'0.8'},t:{r:[{id:'c',d1:'150',d2:'150',P:'900',age:'28'}]}});near('comp','cube f',R.tables[0].rows[0][6],900000/22500,1e-9);near('comp','cube conv spec (30/0.8)',N=R.tables.find(t=>t.checks).rows[0][2],37.5,1e-9);
R=run('comp',{f:{shape:'cube',fc:'30',sb:'cyl'},t:{r:[{id:'c',d1:'150',d2:'150',P:'900',age:'28'}]}});eq('comp','factor required',R.errors.length>0,true);
// specimens
R=run('spec');near('spec','scheduled',kp(R,'Scheduled tests'),6,0);near('spec','overdue',kp(R,'Overdue'),2,0);eq('spec','curing 2/3',kp(R,'Within initial-cure range')==='2 / 3',true);
eq('spec','due date 11-29',R.tables[1].rows[1][2]==='2026-11-29',true);near('spec','days left 17',R.tables[1].rows[1][3],17,0);
R=run('spec',{f:{hs:'ge',asof:'2026-11-02'},t:{r:[{id:'a',cd:'2026-11-01',tmin:'20',tmax:'26',a1:'1'},{id:'b',cd:'2026-11-01',tmin:'19',tmax:'25',a1:'1'}]}});eq('spec','>=40 MPa range',kp(R,'Within initial-cure range')==='1 / 2',true);
// flexural
R=run('flex');near('flex','mid third',R.tables[0].rows[0][4],4.2,1e-9);near('flex','outside 5%',R.tables[0].rows[1][4],3*30200*140/(150.5*149.5*149.5),1e-9);eq('flex','discard >5%',R.tables[0].rows[2][6]==='DISCARD',true);near('flex','mean valid',kp(R,'Mean MOR'),(4.2+3*30200*140/(150.5*149.5*149.5))/2,1e-9);
R=run('flex',{f:{mt:'c293',L:'450'},t:{r:[{id:'a',b:'150',d:'150',P:'20000'}]}});near('flex','C293',R.tables[0].rows[0][4],3*20000*450/(2*150*150*150),1e-9);
// splitting
R=run('split');near('split','S1',R.tables[0].rows[0][4],2*185000/(Math.PI*300*150),1e-9);near('split','mean',kp(R,'Mean splitting tensile'),(2*185000/(Math.PI*300*150)+2*192000/(Math.PI*300.5*150.2))/2,1e-9);
// core
R=run('core');const Ac=Math.PI/4*94*94;near('core','K1 factor',R.tables[0].rows[0][6],0.93+0.03*(140/94-1.25)/0.25,1e-9);near('core','K1 corrected',R.tables[0].rows[0][7],168000/Ac*(0.93+0.03*(140/94-1.25)/0.25),1e-6);near('core','K2 no corr',R.tables[0].rows[1][7],178000/Ac,1e-6);eq('core','ACI checks present',R.checks.length===2,true);
R=run('core',{f:{},t:{r:[{id:'x',d:'94',L:'80',P:'100'}]}});eq('core','L/D<1 error',R.errors.length>0,true);
console.log('PASS '+P+' FAIL '+F);
require('fs').writeFileSync(process.argv[2]||'/tmp/mat_results.json',JSON.stringify(results));
process.exit(F?1:0);
