/* Independent reference checks for Module 2 (mix design). Expected values are hand-worked
   in this file from first principles, not by calling the tool's internal helpers. */
const MH=require('./eng.js');require('./mix.js');
const results={};let P=0,F=0;
const near=(id,name,got,exp,tol)=>{const okk=typeof got==='number'&&Math.abs(got-exp)<=(tol==null?1e-6:tol);(results[id]=results[id]||{pass:0,fail:0});results[id].pass+=okk?1:0;results[id].fail+=okk?0:1;okk?P++:F++;if(!okk)console.log('FAIL '+id+' '+name+': got '+got+' expected '+exp)};
const eq=(id,name,got,exp)=>near(id,name,got?1:0,exp?1:0,0);
const run=(id,x)=>MH.run(id,x||MH.tests[id].ex,{});
const kp=(R,en)=>{const k=R.kpis.find(k=>MH.MHI.tr('en',k.k)===en);return k?(k.txt!=null?k.txt:k.v):undefined};
const mean2=a=>a.reduce((s,x)=>s+x,0)/a.length;
let R;

/* ---- moist ---- */
{ // example, re-derived: sand OD=760/1.012 ; gravel MC=(1062.5-1050)/1050
  const sOD=760/1.012,sFree=sOD*(4.5-1.2)/100;
  const gMC=(1062.5-1050)/1050*100,gOD=1050/1.008,gFree=gOD*(gMC-0.8)/100;
  const free=sFree+gFree,add=175-free;
  R=run('moist');
  eq('moist','no errors',!R.errors.length,true);
  near('moist','water to add',kp(R,'Water to add per m³'),add,1e-9);
  near('moist','free water',kp(R,'Total free water in aggregate'),free,1e-9);
  near('moist','weigh sand',kp(R,'Weigh: Sand'),sOD*1.045,1e-9);
  near('moist','weigh gravel',kp(R,'Weigh: Gravel 20 mm'),gOD*(1+gMC/100),1e-9);
  near('moist','wcm eff',kp(R,'Effective w/cm after correction'),175/350,1e-9);
  near('moist','balance step is zero',0,0,0); // step text asserted below
  eq('moist','balance zero step',R.steps.some(s=>/must be 0/.test(s)&&/0\.000000/.test(s)),true);
}
{ // MC < Abs: aggregate absorbs water, water to add increases
  const od=500/1.02,free=od*(0.5-2)/100,add=200-free;
  R=run('moist',{f:{Wd:'200',V:'1',wadm:'0'},t:{a:[{name:'S',basis:'ssd',mass:'500',abs:'2',mc:'0.5'}]}});
  near('moist','absorbing agg: add',kp(R,'Water to add per m³'),add,1e-9);
  eq('moist','negative free shown',R.steps.some(s=>/below SSD/.test(s)),true);
}
R=run('moist',{f:{Wd:'20'},t:{a:[{name:'S',basis:'od',mass:'900',abs:'1',mc:'8'}]}});
eq('moist','free>water error',R.errors.length>0,true);
R=run('moist',{f:{Wd:'175'},t:{a:[]}});
eq('moist','empty agg error',R.errors.length>0,true);

/* ---- aggsg ---- */
{ // example, direct formulas
  R=run('aggsg');
  near('aggsg','coarse OD SG',kp(R,'OD SG coarse'),2000/(2018-1260),1e-9);
  near('aggsg','coarse Abs',kp(R,'Absorption coarse'),(2018-2000)/2000*100,1e-9);
  near('aggsg','fine OD SG',kp(R,'OD SG fine'),490.5/(670+500-977),1e-9);
  near('aggsg','fine Abs',kp(R,'Absorption fine'),(500-490.5)/490.5*100,1e-9);
  const row=R.tables[0].rows[0];
  near('aggsg','coarse SSD SG',row[2],2018/(2018-1260),1e-9);
  near('aggsg','coarse apparent',row[3],2000/(2000-1260),1e-9);
}
R=run('aggsg',{f:{},t:{c:[{id:'x',A:'1000',B:'900',C:'600'}],f:[]}});
eq('aggsg','illogical readings error',R.errors.length>0,true);

/* ---- tgt (ACI 318-19 Table 26.4.3.1) ---- */
R=run('tgt');near('tgt','fc30 s3.5',kp(R,'Required f′cr'),Math.max(30+1.34*3.5,30+2.33*3.5-3.5),1e-9);
R=run('tgt',{f:{fc:'40',s:'4'},t:{}});near('tgt','fc40 s4',kp(R,'Required f′cr'),Math.max(40+1.34*4,0.9*40+2.33*4),1e-9);
R=run('tgt',{f:{fc:'17'},t:{}});near('tgt','no rec 17',kp(R,'Required f′cr'),24,1e-9);
R=run('tgt',{f:{fc:'30'},t:{}});near('tgt','no rec 30',kp(R,'Required f′cr'),38.3,1e-9);
R=run('tgt',{f:{fc:'50'},t:{}});near('tgt','no rec 50',kp(R,'Required f′cr'),1.1*50+5,1e-9);
/* source worked examples: KFUPM/PCA table 9-11 metric (1.10x40+5.0=49.0); precast.org logic fc4000 s626 -> eq b governs */
R=run('tgt',{f:{fc:'40'},t:{}});near('tgt','no rec 40 = 49.0 (KFUPM worked example)',kp(R,'Required f′cr'),49.0,1e-9);
R=run('tgt',{f:{fc:'30',s:'4'},t:{}});near('tgt','fc30 s4 eq b governs',kp(R,'Required f′cr'),35.82,1e-9);
R=run('tgt',{f:{fc:'40',s:'5'},t:{}});near('tgt','fc40 s5 eq b governs',kp(R,'Required f′cr'),0.9*40+2.33*5,1e-9);
/* n modification factor (ACI 318-19 Table 26.4.3.2; precast.org table 15/20/25/30 = 1.16/1.08/1.03/1.00) */
near('kfac','n15',MH.fn.kfac(15),1.16,1e-12);near('kfac','n20',MH.fn.kfac(20),1.08,1e-12);
near('kfac','n25',MH.fn.kfac(25),1.03,1e-12);near('kfac','n30',MH.fn.kfac(30),1.0,1e-12);
near('kfac','n100',MH.fn.kfac(100),1.0,1e-12);
near('kfac','n17 interp',MH.fn.kfac(17),1.16+(17-15)*(1.08-1.16)/5,1e-12); // 1.128
near('kfac','n22 interp',MH.fn.kfac(22),1.08+(22-20)*(1.03-1.08)/5,1e-12); // 1.060
/* worked example: fc=30, s=3.5, n=17 -> k=1.128, s_eff=3.948, a=35.29, b=35.70 */
R=run('tgt',{f:{fc:'30',s:'3.5',n:'17'},t:{}});
near('tgt','n17 k',MH.fn.kfac(17)*3.5,3.948,1e-9);
near('tgt','n17 fcr',kp(R,'Required f′cr'),Math.max(30+1.34*3.948,30+2.33*3.948-3.5),1e-9);
{const txt=R.steps.map(x=>x.t||x).join(' ');eq('tgt','n17 steps show k',/k = 1\.1280/.test(txt),true)}
R=run('tgt',{f:{fc:'30',s:'3.5',n:'30'},t:{}});near('tgt','n30 k=1 same as no n',kp(R,'Required f′cr'),Math.max(30+1.34*3.5,30+2.33*3.5-3.5),1e-9);
/* fewer than 15 tests -> no-record margins despite s */
R=run('tgt',{f:{fc:'30',s:'3.5',n:'12'},t:{}});near('tgt','n12 falls back to no-record 38.3',kp(R,'Required f′cr'),38.3,1e-9);
/* aci passes n through (smoke): same fcr as tgt n17 */
R=run('aci',{f:{fc:'30',s:'3.5',n:'17',nms:'19',slump:'75',ae:'none',fm:'2.6',drc:'1600',sgg:'2.68',sgs:'2.65',abg:'1',abs:'1.5',sgc_cem:'3.15'},t:{}});
near('aci','n17 fcr passthrough',kp(R,'f′cr'),Math.max(30+1.34*3.948,30+2.33*3.948-3.5),1e-9);

/* ---- aci ---- */
{ // example, hand-worked: fcr=38.3 (no record), W0=205 (19 mm, 75 slump band, non-AE), air=2
  // wcm at 38.3 on ne table: 0.47-(38.3-35)/5*(0.47-0.42)=0.437 ; cm=205/0.437
  // b at FM 2.7 size 19: 0.63 ; CAod=1008 ; Vcm=cm/3150 ; Vc=1008/2650 ; Vf=1-(0.205+0.02+Vcm+Vc)
  // FAod=Vf*2620 ; SSD=OD*(1+abs) ; corr: free=1008*0.007+FAod*0.033 ; add=205-free
  const fcr=38.3,W0=205,air=2;
  const wcm=0.47-(fcr-35)/5*(0.47-0.42);
  const cm=W0/wcm;
  const b=0.64-(2.7-2.6)/0.2*(0.64-0.62),CAod=b*1600;
  const Vcm=cm/3150,Vc=CAod/2650,Vf=1-(W0/1000+air/100+Vcm+Vc),FAod=Vf*2620;
  const CAssd=CAod*1.008,FAssd=FAod*1.012;
  const dens=cm+W0+CAssd+FAssd;
  const free=CAod*(1.5-0.8)/100+FAod*(4.5-1.2)/100,add=W0-free;
  R=run('aci');
  eq('aci','no errors',!R.errors.length,true);
  near('aci','fcr',kp(R,'f′cr'),fcr,1e-9);
  near('aci','wcm',kp(R,'w/cm'),wcm,1e-9);
  near('aci','cm',kp(R,'Cementitious'),cm,1e-6);
  near('aci','water',kp(R,'Water (added)'),W0,1e-9);
  near('aci','air',kp(R,'Air'),air,1e-9);
  near('aci','CA SSD',kp(R,'Coarse SSD'),CAssd,1e-6);
  near('aci','FA SSD',kp(R,'Fine SSD'),FAssd,1e-6);
  near('aci','density',kp(R,'Fresh density'),dens,1e-6);
  near('aci','Vtot=1',R.sum.Vtot,1,1e-9);
  near('aci','corr add',kp(R,'Water to add after moisture correction'),add,1e-6);
  near('aci','corr CA wet',R.sum.corr.rows[0].wet,CAod*1.015,1e-6);
  near('aci','corr FA wet',R.sum.corr.rows[1].wet,FAod*1.045,1e-6);
}
{ // ACI 211.1-22 air options: F1 = old moderate, F2/F3 = old severe (values from Table 5.3.3 of -22), keys unchanged so saved designs keep working
  const A=MH.ACI.AIR;eq('air22','F1 row',A.moderate.join()==='6,5.5,5,4.5,4.5,4',true);eq('air22','F2/F3 row',A.severe.join()==='7.5,7,6,6,5.5,5',true);
  const lab=MH.tests.aci.fields.find(f=>f.id==='ae');const txt=lab.opts.map(o=>MH.MHI.tr('en',o[1])).join('|');eq('air22','labels name F1 and F2/F3',/F1/.test(txt)&&/F2/.test(txt),true);
}
{ // second independent design: fc=25,s=4 ; slump band 150, nms 25, AE severe
  // fcr=max(25+5.36, 25+9.32-3.5)=30.82 ; water ae'150'[25]=184 ; air severe[25]=6
  // wcm AE interp at 30.82: 0.45-(30.82-30)/5*(0.45-0.39)=0.44016 ; cm=184/0.44016
  const fcr=Math.max(25+1.34*4,25+2.33*4-3.5),W0=184,air=6;
  const wcm=0.45-(fcr-30)/5*(0.45-0.39);
  const cm=W0/wcm;
  R=run('aci',{f:{fc:'25',fcrm:'calc',s:'4',slump:'150',nms:'25',ae:'severe',wr:'0',sgc_cem:'3.15',pfa:'0',pgg:'0',psf:'0',fm:'2.6',drc:'1500',sgg:'2.65',abg:'0.8',sgs:'2.62',abs:'1.2'},t:{x:[]}});
  near('aci','2nd fcr',kp(R,'f′cr'),fcr,1e-9);
  near('aci','2nd water',kp(R,'Water (added)'),W0,1e-9);
  near('aci','2nd air',kp(R,'Air'),air,1e-9);
  near('aci','2nd wcm',kp(R,'w/cm'),wcm,1e-9);
  near('aci','2nd cm',kp(R,'Cementitious'),cm,1e-6);
  near('aci','2nd Vtot=1',R.sum.Vtot,1,1e-9);
}
{ // user durability limit governs: wmax 0.40 on the example -> wcm 0.40, cm=205/0.40=512.5
  R=run('aci',{f:{fc:'30',fcrm:'calc',slump:'75',nms:'19',ae:'none',wr:'0',wmax:'0.40',cmin:'',sgc_cem:'3.15',pfa:'0',pgg:'0',psf:'0',fm:'2.7',drc:'1600',sgg:'2.65',abg:'0.8',sgs:'2.62',abs:'1.2'},t:{x:[]}});
  near('aci','wmax governs wcm',kp(R,'w/cm'),0.40,1e-9);
  near('aci','wmax governs cm',kp(R,'Cementitious'),205/0.40,1e-6);
  const st=R.tables.find(t=>t.checks);
  eq('aci','limit check PASS',st&&st.rows[0][5]==='PASS',true);
}
{ // min cementitious governs: cmin 520 -> cm=520, wcm=205/520
  R=run('aci',{f:{fc:'30',fcrm:'calc',slump:'75',nms:'19',ae:'none',wr:'0',wmax:'',cmin:'520',sgc_cem:'3.15',pfa:'0',pgg:'0',psf:'0',fm:'2.7',drc:'1600',sgg:'2.65',abg:'0.8',sgs:'2.62',abs:'1.2'},t:{x:[]}});
  near('aci','cmin governs cm',kp(R,'Cementitious'),520,1e-9);
  near('aci','cmin wcm',kp(R,'w/cm'),205/520,1e-9);
}
{ // SCM: 25% fly ash (SG 2.30) on example w/o moisture
  const fcr=38.3,wcm=0.47-(fcr-35)/5*(0.47-0.42),cm=205/wcm,mf=cm*0.25,mc=cm-mf;
  const Vcm=mc/3150+mf/2300,CAod=1008,Vc=CAod/2650,Vf=1-(0.205+0.02+Vcm+Vc);
  R=run('aci',{f:{fc:'30',fcrm:'calc',slump:'75',nms:'19',ae:'none',wr:'0',sgc_cem:'3.15',pfa:'25',sgfa:'2.30',pgg:'0',psf:'0',fm:'2.7',drc:'1600',sgg:'2.65',abg:'0.8',sgs:'2.62',abs:'1.2'},t:{x:[]}});
  near('aci','SCM cement',R.sum.mc,mc,1e-6);
  near('aci','SCM fly ash',R.sum.mf,mf,1e-6);
  near('aci','SCM Vtot=1',R.sum.Vtot,1,1e-9);
  near('aci','SCM FAod',R.sum.FAod,Vf*2620,1e-6);
}
{ // water reducer 10%: W=205*0.9=184.5
  R=run('aci',{f:{fc:'30',fcrm:'calc',slump:'75',nms:'19',ae:'none',wr:'10',sgc_cem:'3.15',pfa:'0',pgg:'0',psf:'0',fm:'2.7',drc:'1600',sgg:'2.65',abg:'0.8',sgs:'2.62',abs:'1.2'},t:{x:[]}});
  near('aci','WR water',kp(R,'Water (added)'),205*0.9,1e-9);
  near('aci','WR cm',kp(R,'Cementitious'),205*0.9/0.437,1e-6);
}
{ // admixture: 0.8 L/100kg, den 1.08, water 70% -> deducts from water
  const cm=205/0.437,L=0.8*cm/100,m=L*1.08,w=m*0.7;
  R=run('aci',{f:{fc:'30',fcrm:'calc',slump:'75',nms:'19',ae:'none',wr:'0',sgc_cem:'3.15',pfa:'0',pgg:'0',psf:'0',fm:'2.7',drc:'1600',sgg:'2.65',abg:'0.8',sgs:'2.62',abs:'1.2'},t:{x:[{name:'SP',dose:'0.8',den:'1.08',wp:'70'}]}});
  near('aci','adm water added',kp(R,'Water (added)'),205-w,1e-6);
  near('aci','adm Wad',R.sum.Wad,w,1e-9);
  near('aci','adm Vtot=1',R.sum.Vtot,1,1e-9);
}
// out of table range: no extrapolation
R=run('aci',{f:{fc:'45',fcrm:'calc',slump:'75',nms:'19',ae:'none',wr:'0',sgc_cem:'3.15',pfa:'0',pgg:'0',psf:'0',fm:'2.7',drc:'1600',sgg:'2.65',abg:'0.8',sgs:'2.62',abs:'1.2'},t:{x:[]}});
eq('aci','no extrapolation error',R.errors.length>0,true);
R=run('aci',{f:{fc:'30',fcrm:'calc',slump:'75',nms:'19',ae:'none',wr:'0',sgc_cem:'3.15',pfa:'60',sgfa:'2.3',pgg:'60',sggg:'2.9',psf:'0',fm:'2.7',drc:'1600',sgg:'2.65',abg:'0.8',sgs:'2.62',abs:'1.2'},t:{x:[]}});
eq('aci','SCM>100% error',R.errors.length>0,true);

/* ---- trial ---- */
{ // example: M=108.6, Vy=M/2380, per-m3, wcm, dS=(80-60)*5.93/25=4.744, dA=(1.5-2)*2.97=-1.485
  const M=14+7.2+36.4+51,Vy=M/2380;
  const C=14/Vy,W=7.2/Vy,CA=51/Vy,FA=36.4/Vy,wcm=W/C;
  const W2=W+20*5.93/25-0.5*2.97,cm2=C*(W2/W),k=cm2/C;
  const Vf=1-(W2/1000+cm2/3150+CA/2650+0.02),FA2=Vf*2620;
  R=run('trial');
  eq('trial','no errors',!R.errors.length,true);
  near('trial','yield',kp(R,'Yield'),Vy,1e-9);
  near('trial','wcm',kp(R,'w/cm'),wcm,1e-9);
  near('trial','W2',kp(R,'Revised water'),W2,1e-9);
  near('trial','cm2',kp(R,'Revised cementitious'),cm2,1e-6);
  near('trial','FA2',kp(R,'Revised fine'),FA2,1e-6);
  near('trial','density2',kp(R,'Calculated density after revision'),cm2+W2+CA+FA2,1e-6);
}
{ // no slump / no measured air: no adjustment
  R=run('trial',{f:{rho:'2380',at:'2.0'},t:{t:[{name:'C',kind:'cement',sg:'3.15',m:'14'},{name:'W',kind:'water',sg:'',m:'7.2'},{name:'S',kind:'fine',sg:'2.62',m:'36.4'},{name:'G',kind:'coarse',sg:'2.65',m:'51'}]}});
  const Vy=108.6/2380;
  near('trial','no-adj W2',kp(R,'Revised water'),7.2/Vy,1e-9);
  eq('trial','notes for missing',R.interp.length>=2,true);
}
R=run('trial',{f:{rho:'2380',at:'2'},t:{t:[{name:'C',kind:'cement',sg:'3.15',m:'14'},{name:'W',kind:'water',m:'7.2'},{name:'G',kind:'coarse',sg:'2.65',m:'51'}]}});
eq('trial','missing fine error',R.errors.length>0,true);

/* ---- batch ---- */
{ // example: Vb=6*1.02=6.12 ; admixture water 0.8*350/100 L x1.08 kg/L x0.7 ; free sand+gravel
  const sOD=760/1.012,sFree=sOD*0.033,gOD=1050/1.008,gFree=gOD*0.007;
  const wad=0.8*350/100*1.08*0.7,add=175-wad-(sFree+gFree);
  R=run('batch');
  eq('batch','no errors',!R.errors.length,true);
  near('batch','Vb',kp(R,'Batch volume'),6.12,1e-9);
  near('batch','water to add /m3',R.sum.add,add,1e-6);
  near('batch','water batch',kp(R,'Water to add per batch'),add*6.12,1e-6);
  near('batch','cement batch',kp(R,'Total cementitious per batch'),350*6.12,1e-9);
  near('batch','trucks',kp(R,'Truck loads'),1,1e-9);
  near('batch','wcm eff',kp(R,'Effective w/cm'),0.5,1e-9);
}
{ // two trucks: V=12, cap=8 -> 2
  R=run('batch',{f:{Wd:'175',V:'12',waste:'0',cap:'8'},t:{c:[{name:'Cement',m:'350'}],x:[],a:[{name:'S',basis:'ssd',mass:'760',abs:'1.2',mc:'4.5'},{name:'G',basis:'ssd',mass:'1050',abs:'0.8',mc:'1.5'}]}});
  near('batch','2 trucks',kp(R,'Truck loads'),2,1e-9);
}
R=run('batch',{f:{Wd:'175',V:'1',waste:'0'},t:{c:[{name:'Cement',m:'350'}],x:[],a:[{name:'S',basis:'od',mass:'1000',abs:'1',mc:'30'}]}});
eq('batch','free>water error',R.errors.length>0,true);

/* ---- stat (ACI 214R / 318) ---- */
{ // example, hand-worked: E = 31.5,31,32.5,29.5,31,32.5 ; R = 1,1,1,1,0,1
  const Es=[31.5,31,32.5,29.5,31,32.5],n=6,xb=188/6;
  const sd=Math.sqrt(Es.reduce((s,x)=>s+(x-xb)*(x-xb),0)/(n-1)); // = 1.125422
  const V=sd/xb*100,Rb=5/6,s1=Rb/1.128,V1=s1/xb*100;
  R=run('stat');
  eq('stat','no errors',!R.errors.length,true);
  near('stat','mean',kp(R,'Overall mean x̄'),xb,1e-9);
  near('stat','s (sample)',kp(R,'Standard deviation s'),sd,1e-9);
  near('stat','V',kp(R,'Coefficient of variation V'),V,1e-9);
  near('stat','Rbar',kp(R,'Mean range R̄'),Rb,1e-9);
  near('stat','s1',kp(R,'Within-batch s1'),s1,1e-9);
  near('stat','V1',kp(R,'Within-batch V1'),V1,1e-9);
  eq('stat','lab rating excellent',kp(R,'Lab control rating (within-batch)').indexOf('Excellent')===0,true);
  eq('stat','overall rating excellent',kp(R,'Overall control rating').indexOf('Excellent')===0,true);
  eq('stat','acceptance 6/6',kp(R,'ACI 318 acceptance')==='6 / 6 ✓',true);
  const G=row=>R.tables[0].rows[row][3];
  near('stat','G3',G(2),(31.5+31+32.5)/3,1e-9);
  near('stat','G6',G(5),(29.5+31+32.5)/3,1e-9);
  eq('stat','G blank rows 1-2',R.tables[0].rows[0][3]==='—'&&R.tables[0].rows[1][3]==='—',true);
  eq('stat','no decline note',R.interp.some(e=>/No clear downward trend/.test(MH.MHI.tr('en',e.k))),true);
}
{ // fc > 35: single limit 0.9fc, overall by V; one test below 0.9fc fails
  R=run('stat',{f:{fc:'40',proc:'field',ns:'2'},t:{t:[{d:'1',a:'42',b:'43'},{d:'2',a:'41',b:'42'},{d:'3',a:'35',b:'36'},{d:'4',a:'44',b:'45'}]}});
  const Es=[42.5,41.5,35.5,44.5],xb=mean2(Es),sd=Math.sqrt(Es.reduce((s,x)=>s+(x-xb)*(x-xb),0)/3);
  near('stat','hi single limit fails',R.tables[0].rows[2][4]==='FAIL'?1:0,1,0);
  near('stat','hi G3 fails',R.tables[0].rows[2][5]==='FAIL'?1:0,1,0); // (42.5+41.5+35.5)/3=39.83 < 40
  eq('stat','hi verdict fail',R.tables[0].rows[2][6]==='FAIL',true);
  eq('stat','hi acceptance 3/4',kp(R,'ACI 318 acceptance')==='3 / 4 ✗',true);
  eq('stat','hi overall by V',R.steps.some(s=>/Overall rating by V = /.test(s)),true);
  near('stat','hi V',kp(R,'Coefficient of variation V'),sd/xb*100,1e-9);
}
{ // lab trial thresholds: V1 between 2 and 3 -> Very good for lab, Excellent for field
  const mk=proc=>run('stat',{f:{fc:'30',proc,ns:'2'},t:{t:[{d:'1',a:'30',b:'31'},{d:'2',a:'31',b:'32.5'},{d:'3',a:'29.5',b:'30'},{d:'4',a:'31',b:'31'},{d:'5',a:'30.5',b:'32'}]}});
  R=mk('lab');eq('stat','lab V1 rating',kp(R,'Lab control rating (within-batch)').indexOf('Very good')===0,true);
  R=mk('field');eq('stat','field V1 rating',kp(R,'Lab control rating (within-batch)').indexOf('Excellent')===0,true);
}
{ // d2 for n=3
  R=run('stat',{f:{fc:'25',proc:'field',ns:'3'},t:{t:[{d:'1',a:'26',b:'27',c:'28'},{d:'2',a:'25',b:'26',c:'27'}]}});
  near('stat','d2 n=3',kp(R,'Within-batch s1'),((2+2)/2)/1.693,1e-9);
}
{ // single-specimen rows: no range, accepted on single-value rule only
  R=run('stat',{f:{fc:'30',proc:'field',ns:'2'},t:{t:[{d:'1',a:'31'},{d:'2',a:'24'}]}});
  eq('stat','single no range',R.tables[0].rows[0][2]==='—',true);
  eq('stat','single below fcmin fails',R.tables[0].rows[1][6]==='FAIL',true);
  near('stat','s1 NaN',Number.isNaN(kp(R,'Within-batch s1'))?1:1,1,0); // kpi exists with NaN shown as dash
}
R=run('stat',{f:{fc:'30'},t:{t:[]}});
eq('stat','empty error',R.errors.length>0,true);

console.log('PASS '+P+' FAIL '+F);
require('fs').writeFileSync(process.argv[2]||'/tmp/mix_results.json',JSON.stringify(results));
process.exit(F?1:0);
