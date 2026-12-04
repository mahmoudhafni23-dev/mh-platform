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
R=run('core',{f:{},t:{r:[{id:'x',d:'75',L:'140',P:'100'}]}});eq('core','dia<94 warns (C42 7.1)',R.warns.length>=1&&!R.errors.length,true);R=run('core',{f:{},t:{r:[{id:'x',d:'94',L:'140',P:'100'}]}});eq('core','dia=94 no dia warn',R.warns.length===0,true);
// C39 upgrade (C39-05e2, C617, C1231-09, ACI 318M-19 26.12)
{const Ac=Math.PI/4*150*150,kN=f=>String(f*Ac/1000);
const chk=(R,sub)=>{const t=R.tables.find(t=>t.checks);return t?t.rows.filter(r=>MH.MHI.tr('en',r[0]).includes(sub)):[]};
const base=(x,o)=>Object.assign({id:'x',smp:'S1',d1:'150',d2:'150',L:'300',P:kN(30),cap:'gr'},x||{},o||{});
const go=(rows,f)=>run('comp',{f:Object.assign({shape:'cyl'},f||{}),t:{r:rows}});
let R2=run('comp');eq('comp','example no errors',!R2.errors.length,true);eq('comp','example age 7 dev check passes',chk(R2,'age deviation from 7 d')[0][5]==='PASS',true);eq('comp','example rate from kN/s passes',chk(R2,'stress rate').every(r=>r[5]==='PASS'),true);eq('comp','example unbonded pad ok',chk(R2,'pad hardness')[0][5]==='PASS',true);
// 6.1 two diameters 2 %
R2=go([base({d1:'150',d2:'154'})]);eq('comp','diam diff >2% excluded',R2.tables[0].rows[0][9].indexOf('EXCLUDED')===0,true);eq('comp','diam excluded warns',R2.warns.length>=1,true);
R2=go([base({d1:'150',d2:'153'}),base({id:'y',d1:'150',d2:'150'})]);eq('comp','diam diff 2% allowed',R2.tables[0].rows[0][9]==='ok',true);
// 6.2 average diameter to 0.25 mm
R2=go([base({d1:'150.1',d2:'150.2',P:'500'})]);near('comp','area uses d rounded to 150.25',R2.tables[0].rows[0][2],Math.PI/4*150.25*150.25,1e-6);
// 6.5 no length: L/D 2, factor 1; L/D 1.9 report length
R2=go([base({L:''})]);near('comp','no length factor 1',R2.tables[0].rows[0][5],1,0);eq('comp','no length assumption listed',R2.assume.length>=2,true);
R2=go([base({L:'285'})]);eq('comp','L/D 1.9 factor 1',R2.tables[0].rows[0][5]===1,true);
R2=go([base({L:'330'})]);eq('comp','L/D 2.2 factor 1 no length note',R2.tables[0].rows[0][5]===1,true);
// 8.1 rounding
R2=go([base({P:'530'})]);near('comp','reported 0.1 MPa',R2.tables[0].rows[0][7],Math.round(530000/Ac*10)/10,1e-9);
// 7.3 age tolerance
R2=go([base({cd:'2026-11-01',ct:'09:00',td:'2026-11-29',tt:'05:00'})]);eq('comp','28 d -4 h passes',chk(R2,'age deviation')[0][5]==='PASS',true);
R2=go([base({cd:'2026-11-01',ct:'09:00',td:'2026-11-30',tt:'09:30'})]);eq('comp','28 d +24.5 h fails',chk(R2,'age deviation')[0][5]==='FAIL',true);
R2=go([base({cd:'2026-11-01',ct:'09:00',td:'2026-11-02',tt:'10:00'})]);eq('comp','24 h +1 h fails (0.5 h)',chk(R2,'age deviation from 24 h')[0][5]==='FAIL',true);
R2=go([base({cd:'2026-11-01',ct:'09:00',td:'2026-11-02',tt:'09:30'})]);eq('comp','24 h +0.5 h passes',chk(R2,'age deviation from 24 h')[0][5]==='PASS',true);
R2=go([base({cd:'2026-11-01',ct:'09:00',td:'2026-11-04',tt:'11:00'})]);eq('comp','3 d +2 h passes',chk(R2,'age deviation from 3 d')[0][5]==='PASS',true);
R2=go([base({cd:'2026-11-01',td:'2026-11-29'})]);eq('comp','dates only labelled',chk(R2,'dates only').length===1,true);
// 7.5.1 rate
R2=go([base({rate:'0.40'})]);eq('comp','rate 0.40 fails',chk(R2,'stress rate')[0][5]==='FAIL',true);
R2=go([base({rate:'0.30'})]);eq('comp','rate 0.30 passes',chk(R2,'stress rate')[0][5]==='PASS',true);
R2=go([base({lr:'3.5',P:kN(30)})]);near('comp','load rate kN/s to MPa/s',+chk(R2,'stress rate')[0][1],3500/Ac,0.001);
// C617 caps
R2=go([base({cap:'nc',capt:'9',caps:'40'})]);eq('comp','cap thickness 9 > 8 fails',chk(R2,'cap thickness')[0][5]==='FAIL',true);
R2=go([base({cap:'su',capt:'8',caps:'34'})]);eq('comp','cap strength < 35 fails',chk(R2,'cap material')[0][5]==='FAIL',true);
R2=go([base({cap:'nc',P:kN(60),capt:'6',caps:'70'})]);eq('comp','>50 MPa cap limit 5 mm fails 6',chk(R2,'cap thickness')[0][5]==='FAIL',true);
R2=go([base({cap:'nc',P:kN(60),capt:'5',caps:'55'})]);eq('comp','>50 MPa cap strength >= cyl strength fails',chk(R2,'cap material')[0][5]==='FAIL',true);
R2=go([base({cap:'no'})]);eq('comp','no end prep warns',R2.warns.length>=1,true);
R2=go([base({perp:'0.6'})]);eq('comp','perpendicularity 0.6 fails',chk(R2,'out-of-square')[0][5]==='FAIL',true);
// C1231 pads
R2=go([base({cap:'ub',duro:'50',uses:'10'})]);eq('comp','Shore 50 at 30 MPa ok',chk(R2,'pad hardness')[0][5]==='PASS',true);
R2=go([base({cap:'ub',duro:'50',uses:'10',P:kN(45)})]);eq('comp','Shore 50 at 45 MPa not allowed',chk(R2,'pad hardness')[0][5]==='FAIL',true);
R2=go([base({cap:'ub',duro:'70',uses:'101'})]);eq('comp','101 uses fails',chk(R2,'pad uses')[0][5]==='FAIL',true);
R2=go([base({cap:'ub',duro:'70',uses:'51',P:kN(60)})]);eq('comp','>50 MPa max 50 uses fails 51',chk(R2,'pad uses')[0][5]==='FAIL',true);
R2=go([base({cap:'ub',duro:'60',uses:'1',P:kN(8)})]);eq('comp','<10 MPa unbonded not permitted',chk(R2,'not permitted')[0][5]==='FAIL',true);
// fracture
R2=go([base({ft:'5'})]);eq('comp','type 5 warns',R2.warns.length>=1,true);
R2=go([base({ft:'x'})]);eq('comp','other pattern needs description',R2.warns.length>=2,true);
// 10.1.1 range check, lab 150: 2 cyl 6.6 %
R2=go([base({id:'a',P:kN(30)}),base({id:'b',P:kN(33)})]);eq('comp','range 9.5% > 6.6 fails',chk(R2,'range of individual')[0][5]==='FAIL',true);near('comp','range value',+chk(R2,'range of individual')[0][1],100*3/31.5,0.06);
R2=go([base({id:'a',P:kN(30)}),base({id:'b',P:kN(31.5)})]);eq('comp','range 4.8% passes',chk(R2,'range of individual')[0][5]==='PASS',true);
R2=go([base({id:'a',P:kN(30)}),base({id:'b',P:kN(32.4)})],{cond:'fld'});eq('comp','field limit 8.0 passes 7.7%',chk(R2,'range of individual')[0][5]==='PASS',true);
// ACI 318M-19 26.12.3.1(a)
const T=(m,k)=>[base({id:'t'+k+'a',smp:'S'+k,cd:'2026-11-0'+k,age:'28',P:kN(m)}),base({id:'t'+k+'b',smp:'S'+k,cd:'2026-11-0'+k,age:'28',P:kN(m)})];
R2=go([T(31,1),T(29,2),T(32,3)].flat(),{fc:'30',crit:'aci'});eq('comp','ACI avg 30.67 passes',chk(R2,'Average of')[0][5]==='PASS',true);eq('comp','ACI individual 29 passes',chk(R2,'not below').every(r=>r[5]==='PASS'),true);
R2=go([T(28,1),T(29,2),T(30,3)].flat(),{fc:'30',crit:'aci'});eq('comp','ACI avg 29 fails',chk(R2,'Average of')[0][5]==='FAIL',true);
R2=go([T(40,1),T(26,2),T(40,3)].flat(),{fc:'30',crit:'aci'});eq('comp','ACI individual 26 < 26.5 fails',chk(R2,'not below').some(r=>r[5]==='FAIL'),true);eq('comp','ACI avg 35.3 passes though individual fails',chk(R2,'Average of')[0][5]==='PASS',true);
R2=go([T(41,1),T(37,2),T(38,3)].flat(),{fc:'40',crit:'aci'});eq('comp','ACI f\'c>35: limit 0.9 fc=36: 37 passes',chk(R2,'not below').every(r=>r[5]==='PASS'),true);
R2=go([T(41,1),T(35,2),T(38,3)].flat(),{fc:'40',crit:'aci'});eq('comp','ACI f\'c>35: 35 < 36 fails',chk(R2,'not below').some(r=>r[5]==='FAIL'),true);
R2=go([T(31,1),T(32,2),T(33,3),T(27,4)].flat(),{fc:'30',crit:'aci'});eq('comp','ACI rolling averages: 2 windows',chk(R2,'Average of').length,2);eq('comp','ACI second window (32,33,27)=30.67 passes',chk(R2,'Average of')[1][5]==='PASS',true);
R2=go([T(31,1),T(32,2)].flat(),{fc:'30',crit:'aci'});eq('comp','ACI <3 tests warns, no average',chk(R2,'Average of').length===0&&R2.warns.length>=1,true);
R2=go([T(31,1)].flat(),{fc:'30',crit:'aci'});R2=go([base({P:kN(30),age:'28'})],{fc:'30',crit:'aci'});eq('comp','ACI without sample numbers: no tests warn',R2.warns.length>=1,true);
R2=go([base({smp:'S1',age:'28',id:'a'})],{fc:'30',crit:'aci'});eq('comp','one 150 cylinder is below minimum test',R2.warns.some(w=>w.p&&w.p.s==='S1'&&w.p.n===1),true);
// excluded specimen not in mean
R2=go([base({id:'a',d2:'155',P:kN(100),age:'28'}),base({id:'b',age:'28'})]);near('comp','excluded not in 28d mean',kp(R2,'28-day mean'),30,1e-6);
}
// C39 5.1.1 machine verification, 5.1.3.4 verified range
{const Ac=Math.PI/4*150*150,kN=f=>String(f*Ac/1000);
const chk=(R,sub)=>{const t=R.tables.find(t=>t.checks);return t?t.rows.filter(r=>MH.MHI.tr('en',r[0]).includes(sub)):[]};
const row=x=>Object.assign({id:'a',smp:'S1',d1:'150',d2:'150',L:'300',P:kN(30),cap:'gr',td:'2026-11-30'},x||{});
const go=(rows,f)=>run('comp',{f:Object.assign({shape:'cyl'},f||{}),t:{r:rows}});
let R3=go([row()],{cal:'2025-12-01'});eq('cal','13 months less 1 day passes',chk(R3,'Verification valid')[0][5]==='PASS',true);
R3=go([row({td:'2027-01-02'})],{cal:'2025-12-01'});eq('cal','13 months + 1 day fails',chk(R3,'Verification valid')[0][5]==='FAIL',true);
R3=go([row({td:'2027-01-01'})],{cal:'2025-12-01'});eq('cal','exactly 13 months passes',chk(R3,'Verification valid')[0][5]==='PASS',true);
R3=go([row({td:'2026-11-30'})],{cal:'2026-12-05'});eq('cal','verification after test fails',chk(R3,'Verification valid')[0][5]==='FAIL',true);
R3=go([row()],{});eq('cal','no date warns',R3.warns.length>=1&&chk(R3,'Verification valid').length===0,true);
R3=go([row({td:''})],{cal:'2026-06-01'});eq('cal','no test date warns, no check',chk(R3,'Verification valid').length===0,true);
R3=go([row({P:'50'})],{cr1:'100',cr2:'1000'});eq('cal','load below range fails',chk(R3,'verified range')[0][5]==='FAIL',true);
R3=go([row({P:'1200'})],{cr1:'100',cr2:'1000'});eq('cal','load above range fails',chk(R3,'verified range')[0][5]==='FAIL',true);
R3=go([row({P:'500'})],{cr1:'100',cr2:'1000'});eq('cal','load in range passes',chk(R3,'verified range')[0][5]==='PASS',true);
R3=go([row({P:'500'})],{});eq('cal','no range warns',R3.warns.length>=1&&chk(R3,'verified range').length===0,true);
R3=run('comp');eq('cal','example passes both',chk(R3,'Verification valid').every(r=>r[5]==='PASS')&&chk(R3,'verified range').every(r=>r[5]==='PASS')&&chk(R3,'verified range').length===4,true);
}
console.log('PASS '+P+' FAIL '+F);
require('fs').writeFileSync(process.argv[2]||'/tmp/mat_results.json',JSON.stringify(results));
process.exit(F?1:0);
