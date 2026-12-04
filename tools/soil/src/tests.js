const MH=require('./core.js');let pass=0,fail=0;
const near=(name,a,b,tol)=>{const okk=Math.abs(a-b)<=tol;okk?pass++:fail++;console.log((okk?'PASS ':'FAIL ')+name+': got '+a+' expected '+b+' (tol '+tol+')')};
const T=(id,f,t)=>MH.run(id,{f:f||{},t:t||{}});
// ---- Sieve: hand case. total 1000 g: retained 4.75:100, 2:150, 0.425:250, 0.075:300, pan 200
let r=T('sieve',{pan:'200'},{s:[{size:'4.75',m:'100'},{size:'2',m:'150'},{size:'0.425',m:'250'},{size:'0.075',m:'300'}]});
near('sieve %pass 0.425',r.tables[0].rows[2][5],50,1e-9);near('sieve fines',r.sum.fines,20,1e-9);near('sieve gravel',r.sum.gravel,10,1e-9);near('sieve sand',r.sum.sand,70,1e-9);
// D60: P(2)=75, P(0.425)=50 -> D60 between: log interp: 60 -> frac (75-60)/25=0.6 between 2 and 0.425
near('sieve D60',r.sum.D60,Math.pow(10,Math.log10(2)-0.6*(Math.log10(2)-Math.log10(0.425))),1e-9);
// P(0.425)=50,P(0.075)=20: D30 frac (50-30)/30
near('sieve D30',r.sum.D30,Math.pow(10,Math.log10(0.425)-(20/30)*(Math.log10(0.425)-Math.log10(0.075))),1e-9);
// ---- Proctor: exact parabola rho_d=1.80-0.0009*(w-14)^2 (omc 14, mdd 1.80)
const V=944,Mm=4000,pts=[8,11,14,17,20].map(w=>{const rd=1.8-0.0009*(w-14)**2,rw=rd*(1+w/100);return {mw:String(Mm+rw*V),can:'20',cw:String(20+100*(1+w/100)),cd:'120'}});
r=T('proctor',{V:'944',Mm:'4000',Gs:'2.70'},{p:pts});near('proctor OMC',r.sum.OMC,14,1e-6);near('proctor MDD',r.sum.MDD,1.8,1e-6);
{const w1=T('proctor',{V:'944',Mm:'4000',Gs:'2.70',meth:'A'},{p:pts}),w2=T('proctor',{V:'944',Mm:'4000',Gs:'2.70',meth:'C'},{p:pts}),w3=T('proctor',{V:'2124',Mm:'4000',Gs:'2.70',meth:'C'},{p:pts.map(q=>Object.assign({},q,{mw:String(4000+(+q.mw-4000)*2124/944)}))});
 const has=x=>x.warns.some(w=>w.k==='warn.moldMethod');near('proctor mold A/944 no warn',has(w1)?1:0,0,0);near('proctor mold C/944 warns',has(w2)?1:0,1,0);near('proctor mold C/2124 no warn',has(w3)?1:0,0,0);}
// moisture: wet 20+108=128 dry 120 can 20 -> w=8%
near('proctor w first',r.tables[0].rows[0][3],8,1e-9);
// ---- CBR: construct load curve with offset. true curve load = 0.0125*x^2... use linear after toe: load=6*(x-0.5) for x>=0.5 , small below
const cp=[0,0.635,1.27,1.905,2.54,3.175,3.81,4.445,5.08,7.62,10.16,12.7].map(x=>({pen:String(x),load:String(x<0.5?0:6*(x-0.5)*0.5)}));
r=T('cbr',{area:'1935'},{c:cp});
// slope 3 kN/mm; intercept 0.5mm -> off 0.5; load at 3.04 = 3*(2.54)=7.62kN => stress 3.938MPa => CBR 57.07
near('cbr offset',r.kpis.find(k=>k.k==='k.offset').v,0.5,1e-9);near('cbr 2.54',r.sum.CBR254,3*2.54*1000/1935/6.9*100,1e-6);
// ---- Sand cone hand case: rho_s 1.40, cone 1500, m1 7000, m2 3000 -> used 4000, hole 2500, V=1785.714; wet 3500 -> rho_w 1.96; w 10 -> rd 1.78182; mdd 1.85 -> RC 96.31
r=T('sandcone',{rhoS:'1.40',cone:'1500',mdd:'1.85',spec:'95'},{f:[{loc:'A',m1:'7000',m2:'3000',wet:'3500',can:'20',cw:'142',cd:'130'}]});
near('sandcone dry',r.sum.dry,3500/(2500/1.4)/(1+12/110),1e-9);near('sandcone RC',r.sum.RC,3500/(2500/1.4)/(1+12/110)/1.85*100,1e-9);
// ---- Atterberg: exact line w=60-15*log10(N): LL = 60-15*log10(25)=39.0685
const llrows=[30,25,20,16].map(n=>{const w=60-15*Math.log10(n);return {n:String(n),can:'10',cw:String(10+100*(1+w/100)),cd:'110'}});
r=T('atterberg',{},{ll:llrows,pl:[{can:'10',cw:'35',cd:'30'},{can:'10',cw:'34.8',cd:'29.9'}]});
near('atter LL',r.sum.LL,60-15*Math.log10(25),1e-9);near('atter PL',r.sum.PL,(5/20*100+4.9/19.9*100)/2,1e-9);near('atter PI',r.sum.PI,r.sum.LL-r.sum.PL,1e-12);
r=T('atterberg',{meth:'one'},{ll:[{n:'20',can:'10',cw:'60',cd:'40'}],pl:[{can:'10',cw:'35',cd:'30'}]});near('atter one-point',r.sum.LL,(20/30*100)*Math.pow(20/25,0.121),1e-9);
// ---- Hydrometer: reference worked examples (geosystems calc doc): 152H, T 23.5, R 34, Gs 2.7, hyg 3.5, Wad 51.7, n10 100, composite pairs (-6.0@20, -5.6@22, -4.7@25) -> Cc=-5.15, Rc=28.85, P=57.0 (rounded)
r=T('hydrometer',{htype:'152H',Gs:'2.7',Wad:'51.7',hyg:'3.5',n10:'100',cmode:'manual'},{h:[{t:'8',T:'23.5',R:'34'},{t:'15',T:'23.5',R:'30'},{t:'30',T:'23.5',R:'26'}],cp:[{T:'20',C:'-6.0'},{T:'22',C:'-5.6'},{T:'25',C:'-4.7'}]});
if(r.errors.length)console.log(JSON.stringify(r.errors));
near('hyd Rc',r.tables[0].rows[0][4],28.85,0.01);near('hyd P(8 min)',r.tables[0].rows[0][8],28.85*(0.6226415*2.7/1.7)/(51.7/1.035)*100,1e-9);
// the source quotes 57.0 using Rc 28.9 & Wb 50.0
near('hyd P vs quoted 57.0',r.tables[0].rows[0][8],57.0,0.3);
// particle size example: eta 0.00925 (23.5C) , L 10.56, Gs 2.7, rho_w .9975, t 8 -> 0.0148 mm
near('Stokes formula',Math.sqrt(30*0.00925*10.56/(980*(2.7-0.9975)*8)),0.0148,0.0001);
// 151H example: R 21.5 Cc -2.2 (manual single) Gs 2.65 WB 63.5 -> 48.8
r=T('hydrometer',{htype:'151H',Gs:'2.65',Wad:'63.5',hyg:'0',cmode:'manual'},{h:[{t:'15',T:'22',R:'21.5'},{t:'30',T:'22',R:'19'},{t:'60',T:'22',R:'17'}],cp:[{T:'22',C:'-2.2'}]});
near('hyd151 P',r.tables[0].rows[0][8],48.8,0.1);
// effective depth 152H at R=0 -> 16.295
r=T('hydrometer',{htype:'152H',Gs:'2.65',Wad:'50',cmode:'manual'},{h:[{t:'2',T:'20',R:'0'},{t:'5',T:'20',R:'10'},{t:'15',T:'20',R:'20'}],cp:[{T:'20',C:'0'}]});
near('L at R=0',r.tables[0].rows[0][5],16.295,0.001);near('L at R=10',r.tables[0].rows[1][5],16.295-1.64,0.001);
// ---- Gs: Ms 50, T 20 (K=1), Mpw 650, Mpws 681.4 -> den 18.6, Gs 2.688
r=T('gs',{},{g:[{id:'1',T:'20',Ms:'50',Mpw:'650',Mpws:'681.4'},{id:'2',T:'25',Ms:'50',Mpw:'650',Mpws:'681.4'}]});
near('Gs 20C',r.tables[0].rows[0][9],50/18.6,1e-9);near('Gs 25C K',r.tables[0].rows[1][8],0.99705/0.99821,1e-9);near('K25 ~ D854 table 0.9988-0.9989',r.tables[0].rows[1][8],0.9988,0.0002);
console.log('\n'+pass+' passed, '+fail+' failed');process.exit(fail?1:0);
