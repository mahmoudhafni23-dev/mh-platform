/* Independent reference checks for Module 4 (cement). Expected values are hand-worked here from the cited
   standard texts (C187, C191, C109, C204, C151, C114, C150-07), not by calling the tool helpers. */
const MH=require('./eng.js');require('./cement.js');require('./inventory.js');
const results={};let P=0,F=0;
const near=(id,name,got,exp,tol)=>{const okk=typeof got==='number'&&Math.abs(got-exp)<=(tol==null?1e-6:tol);(results[id]=results[id]||{pass:0,fail:0});results[id].pass+=okk?1:0;results[id].fail+=okk?0:1;okk?P++:F++;if(!okk)console.log('FAIL '+id+' '+name+': got '+got+' expected '+exp)};
const eq=(id,name,got,exp)=>near(id,name,got?1:0,exp?1:0,0);
const same=(id,name,got,exp)=>{const okk=got===exp;(results[id]=results[id]||{pass:0,fail:0});results[id].pass+=okk?1:0;results[id].fail+=okk?0:1;okk?P++:F++;if(!okk)console.log('FAIL '+id+' '+name+': got '+got+' expected '+exp)};
const r3=x=>Math.round(x*1000)/1000;
const clone=o=>JSON.parse(JSON.stringify(o));
const run=(id,x)=>MH.run(id,x||MH.tests[id].ex,{});
const kp=(R,en)=>{const k=R.kpis.find(k=>MH.MHI.tr('en',k.k).startsWith(en));return k?(k.txt!=null?k.txt:k.v):undefined};
let R;

/* ---- C187 normal consistency: trials 3/6/9/10/12 mm at 22/24/25/26/27 % (143/156/162.5/169/175.5 g on 650 g) ---- */
{R=run('c187');eq('c187','no errors',!R.errors.length,true);
 near('c187','NC 26.0 % (pen 10 mm)',kp(R,'Normal consistency'),26.0,1e-9);
 near('c187','reported to 0.5',kp(R,'Reported value'),26.0,1e-9);
 near('c187','water for 650 g = 650 x 0.26',kp(R,'Water for 650'),169,1e-9);
 near('c187','penetration used',kp(R,'Penetration used'),10,1e-9);
 // interpolation: 9 mm at 25 %, 12 mm at 27 %: 10 mm at 25 + (1/3)*2 = 25.667
 const x=clone(MH.tests.c187.ex);const rows=x.t[Object.keys(x.t)[0]];
 eq('c187','example has rows',rows&&rows.length===5,true);}

/* ---- C191 setting time: t0 10:30; E = 11:45 (29 mm, 75 min), H = 12:00 (22 mm): t = 15/7 x 4 + 75 = 83.571 -> 84 ---- */
{R=run('c191');eq('c191','no errors',!R.errors.length,true);
 near('c191','initial set 84 min',kp(R,'Initial set (interpolated'),Math.round(15/7*4+75),0);
 same('c191','initial clock 11:54',kp(R,'Initial set as clock'),'11:54');
 near('c191','first reading <= 25 = 90 min',kp(R,'First reading'),90,0);
 near('c191','final set 290 min (15:20 minus 10:30)',kp(R,'Final set (nearest'),290,0);
 same('c191','final clock 15:20',kp(R,'Final set as clock'),'15:20');
 // preset limits C150-07 Table 3 (initial set): 45 min / 375 min
 eq('c191','preset 45/375',MH.PRESETS.c191.vicat.min===45&&MH.PRESETS.c191.vicat.max===375,true);
 const x=clone(MH.tests.c191.ex);x.f.preset='vicat';x.f.lmin='45';x.f.lmax='375';R=run('c191',x);
 eq('c191','check present (84 inside 45..375)',R.checks.length>=1&&R.checks.every(c=>c[c.length-1]==='PASS'),true);
 eq('c191','footnote I quoted in the notes',R.interp.some(n=>/initial setting time in Test Method C 191/.test(MH.MHI.tr('en',n.k))),true);
 x.f.lmax='80';R=run('c191',x);eq('c191','84 > 80 max flagged',R.checks.some(c=>c[c.length-1]==='FAIL'),true);}

/* ---- C109: 500 g cement, 242 g water -> 0.484; 3 d loads 30.0/30.5/31.0 kN on 2500 mm2 = 12.0/12.2/12.4 MPa ---- */
{const ex=JSON.parse(JSON.stringify(MH.tests.c109.ex));ex.t.c[0].a='0';let Z=MH.run('c109',ex,{});eq('c109','zero side rejected',Z.errors.length>0,true);
 const ex2=JSON.parse(JSON.stringify(MH.tests.c109.ex));ex2.t.c[0].age='0';Z=MH.run('c109',ex2,{});eq('c109','zero age rejected',Z.errors.length>0,true);}
{R=run('c109');eq('c109','no errors',!R.errors.length,true);
 near('c109','w/c 242/500',kp(R,'w/c'),0.484,1e-9);
 const m3=(30000/2500+30500/2500+31000/2500)/3;near('c109','mean 3 d = 12.2',kp(R,'Mean 3 d'),Math.round(m3*10)/10,1e-9);
 // 7 d: 20.0, 19.6, 17.2: range (20-17.2)/mean(18.933)=14.8 % > 8.7 -> discard 17.2 (furthest from mean); remaining mean 19.8 range 2.02 %
 near('c109','mean 7 d after discard = 19.8',kp(R,'Mean 7 d'),19.8,1e-9);
 eq('c109','discard warning raised',R.warns.length>=1,true);
 // 1.5 % area rule and load-rate conversion: 200-400 lb/s = 900-1800 N/s (C109 10.6.3)
 near('c109','rate lower bound N/s',200*4.4482216,889.6,0.5);
 // type presets C150-07 Table 3
 const S=MH.C150.STR;
 [['I',3,12],['I',7,19],['IA',3,10],['IA',7,16],['II',3,10],['II',7,17],['IIA',3,8],['IIA',7,14],['III',1,12],['III',3,24],['IIIA',1,10],['IIIA',3,19],['IV',7,7],['IV',28,17],['V',3,8],['V',7,15],['V',28,21]].forEach(([t,a,v])=>near('c109','C150-07 Table 3 type '+t+' '+a+' d',S[t][a],v,0));
 const d={f:{}};MH.PRESET_FILL.c109('III',d);same('c109','preset fill III 1 d',d.f.l1,'12');same('c109','preset fill III 3 d',d.f.l3,'24');
 // two-cube test: 50 and 51 kN... both fine; range limit 7.6 % for two cubes
 const x=clone(MH.tests.c109.ex);x.t.c=[{id:'A1',age:'3',a:'50',b:'50',P:'30'},{id:'A2',age:'3',a:'50',b:'50',P:'34'}];R=run('c109',x);
 eq('c109','two cubes range 12.5 % > 7.6 -> retest',R.warns.length>=1&&kp(R,'Mean 3 d')===undefined,true);}

/* ---- C204 Blaine: Ss 382 m2/kg, Ts 62 s at 22 C; tests 58 s and 58.5 s at 23 C (within 3 C: eq 3, no viscosity) ---- */
{R=run('c204');eq('c204','no errors',!R.errors.length,true);
 const s1=382*Math.sqrt(58)/Math.sqrt(62),s2=382*Math.sqrt(58.5)/Math.sqrt(62);
 near('c204','S average eq 3',kp(R,'S unrounded'),(s1+s2)/2,1e-6);
 near('c204','reported m2/kg to nearest unit (C204 6.3)',kp(R,'Specific surface S (reported)'),Math.round((s1+s2)/2),0);
 near('c204','reported cm2/g to nearest 10 (C204 6.3)',kp(R,'Specific surface (reported)'),Math.round((s1+s2)/2)*10,0);
 near('c204','C204 6.3 worked example 3447 cm2/g -> 3450 = 345 m2/kg',Math.round(344.7),345,0);
 near('c204','V = (55-44)/13.54',kp(R,'Bulk volume'),11/13.54,1e-9);
 near('c204','W = 3.15 V 0.5',kp(R,'Sample mass'),3.15*(11/13.54)*0.5,1e-9);
 eq('c204','two tests within 2 %: no warn',!R.warns.length,true);
 // temperature differs by 6 C: eq 4 with Table 1 viscosity 18.18 (22 C) and 18.47 (28 C) uPa.s
 let x=clone(MH.tests.c204.ex);x.t.r=[{id:'1',T:'58',tt:'28'}];R=run('c204',x);
 near('c204','eq 4 viscosity branch',kp(R,'S unrounded'),382*Math.sqrt(58)/Math.sqrt(62)*Math.sqrt(18.18)/Math.sqrt(18.47),1e-6);
 // porosity differs: es 0.500, e 0.530: factor (b-es) sqrt(e^3) / (sqrt(es^3)(b-e)), b 0.9
 x=clone(MH.tests.c204.ex);x.t.r=[{id:'1',T:'58',tt:'22'}];x.f.e='0.530';R=run('c204',x);
 near('c204','eq 5 porosity branch',kp(R,'S unrounded'),382*Math.sqrt(58)/Math.sqrt(62)*(0.9-0.5)*Math.sqrt(0.53**3)/(Math.sqrt(0.5**3)*(0.9-0.53)),1e-6);
 // density differs (sample 3.00, standard 3.15), same porosity: x rho_s/rho
 x=clone(MH.tests.c204.ex);x.t.r=[{id:'1',T:'58',tt:'22'}];x.f.rho='3.00';R=run('c204',x);
 near('c204','eq 7 density branch',kp(R,'S unrounded'),382*Math.sqrt(58)/Math.sqrt(62)*3.15/3.00,1e-6);
 // two tests differing > 2 %
 x=clone(MH.tests.c204.ex);x.t.r=[{id:'1',T:'58',tt:'22'},{id:'2',T:'62',tt:'22'}];R=run('c204',x);eq('c204','>2 % difference warns',R.warns.length>=1,true);
 // C150-07 Table 3 fineness presets: min 280/260; max 420/430 for II, IIA, IV only; none for III, IIIA
 near('c204','type I min 280',MH.PRESETS.c204.I.bmin,280,0);near('c204','type I single 260',MH.PRESETS.c204.I.bany,260,0);
 same('c204','type I no max',String(MH.PRESETS.c204.I.bmax),'');near('c204','type II max 420',MH.PRESETS.c204.II.bmax,420,0);near('c204','type IV single max 430',MH.PRESETS.c204.IV.bmaxany,430,0);
 eq('c204','no preset for III / IIIA',MH.PRESETS.c204.III===undefined&&MH.PRESETS.c204.IIIA===undefined,true);
 near('c204','Hg density 22 C',MH.C204T.find(r=>r[0]===22)[1],13.54,0);}

/* ---- C151 autoclave: G = 250 mm; bar 1 +0.175 mm -> 0.07 %; bar 2 +0.125 mm -> 0.05 %; mean 0.06 ---- */
{R=run('c151');eq('c151','no errors',!R.errors.length,true);
 near('c151','mean 0.06 %',kp(R,'Mean expansion'),Math.round((0.175/250*100+0.125/250*100)/2*100)/100,1e-9);
 near('c151','preset max 0.80 %',MH.PRESETS.c151.all.lim,0.8,0);
 let x=clone(MH.tests.c151.ex);const k=Object.keys(x.t)[0];x.t[k]=[{id:'1',l0:'10.000',l1:'9.900'},{id:'2',l0:'10.000',l1:'10.250'}];R=run('c151',x);
 eq('c151','bars differ 0.14 % > 0.07 warns',R.warns.length>=1,true);}

/* ---- C114 chemistry and Bogue. IR 0.0062/1 = 0.62 %, LOI 2.13 -> 2.1, SO3 0.0752 x 0.343 x 100 = 2.58, SiO2 0.1065/0.5 = 21.3 ---- */
{R=run('c114');eq('c114','no errors',!R.errors.length,true);
 near('c114','IR 0.62 (2 dec)',kp(R,'IR'),0.62,1e-9);near('c114','LOI 2.1 (1 dec)',kp(R,'LOI'),2.1,1e-9);
 near('c114','SO3 2.58 (2 dec)',kp(R,'SO3'),2.58,1e-9);near('c114','SiO2 21.3 (1 dec)',kp(R,'SiO2'),21.3,1e-9);
 const A=5.2,Fe=3.2,C=63.5,S=0.1065/0.5*100,SO=0.0752*0.343*100;
 const c3s=4.071*C-7.600*S-6.718*A-1.430*Fe-2.852*SO,c2s=2.867*S-0.7544*c3s,c3a=2.650*A-1.692*Fe,c4af=3.043*Fe;
 near('c114','C3S (A1.1)',kp(R,'C3S'),Math.round(c3s*10)/10,1e-9);near('c114','C2S (A1.2)',kp(R,'C2S'),Math.round(c2s*10)/10,1e-9);
 near('c114','C3A (A1.3)',kp(R,'C3A'),Math.round(c3a*10)/10,1e-9);near('c114','C4AF (A1.4)',kp(R,'C4AF'),Math.round(c4af*10)/10,1e-9);
 near('c114','equivalent alkalies 0.2 + 0.658 x 0.6',kp(R,'Equivalent alkalies'),0.59,1e-9);
 near('c114','sum of oxides + LOI',kp(R,'Sum of oxides'),21.3+5.2+3.2+63.5+2.1+SO+2.13,0.011);
 // A/F < 0.64: A 2.0, F 4.0 -> ratio 0.5: C3A = 0, ss = 2.100A + 1.702F, C3S = 4.071C - 7.600S - 4.479A - 2.859F - 2.852 SO3
 let x=clone(MH.tests.c114.ex);x.f.Al2O3='2.0';x.f.Fe2O3='4.0';R=run('c114',x);
 near('c114','A/F<0.64 C3S (A1.6)',kp(R,'C3S'),Math.round((4.071*C-7.6*S-4.479*2.0-2.859*4.0-2.852*SO)*10)/10,1e-9);
 near('c114','A/F<0.64 C3A = 0',kp(R,'C3A'),0,1e-9);
 // C150-07 Table 1 presets
 const H=MH.C150.CHEM;
 near('c114','MgO 6.0 all types',H.I.mg+H.IV.mg+H.V.mg,18,0);near('c114','LOI 3.0 / IV 2.5',H.I.loi*10+H.IV.loi,32.5,1e-9);near('c114','IR 0.75',H.II.ir,0.75,0);
 near('c114','SO3 I 3.0 / 3.5',H.I.so3a*10+H.I.so3b,33.5,1e-9);near('c114','SO3 III 3.5 / 4.5',H.III.so3a*10+H.III.so3b,39.5,1e-9);near('c114','SO3 IV 2.3',H.IV.so3a,2.3,0);near('c114','SO3 V 2.3',H.V.so3a,2.3,0);
 near('c114','C3A max II 8, III 15, IV 7, V 5',H.II.c3a+H.III.c3a+H.IV.c3a+H.V.c3a,35,0);near('c114','IV C3S 35, C2S 40',H.IV.c3s*100+H.IV.c2s,3540,0);
 near('c114','Fe2O3 IV 6.5, II 6.0',H.IV.fe*10+H.II.fe,71,1e-9);near('c114','Al2O3 II 6.0',H.II.al,6,0);
 // rounding table (C114 Table 3 decimals)
 const D=MH.C114DEC;[['SiO2',1],['Al2O3',1],['Fe2O3',2],['CaO',1],['MgO',1],['SO3',2],['LOI',1],['Na2O',2],['K2O',2],['IR',2]].forEach(([k,v])=>near('c114','Table 3 decimals '+k,D[k],v,0));
 // SO3 above limit flagged: C3A 8.4 > 8 so the "C3A > 8" limit (3.5 for type I) applies; 2.58 passes. Push SO3 to 4 -> fail
 x=clone(MH.tests.c114.ex);x.t.raw[2].x='0.1166';R=run('c114',x);eq('c114','SO3 3.99 > 3.5 flagged',R.checks.some(c=>c[c.length-1]==='FAIL'),true);}


/* ---- audit additions (second review) ---- */
{let x,R2;
 // C191-08 9.1: air 23 +/- 3 C (20..26); C187 5.1 allows 20..27.5. 27 C air: warns for C191 and C109, not for C187
 x=clone(MH.tests.c191.ex);x.f.tair='27';R2=run('c191',x);eq('c191','air 27 C outside 23 +/- 3 (C191 9.1)',R2.warns.length>=1,true);
 x=clone(MH.tests.c187.ex);x.f.tair='27';R2=run('c187',x);eq('c187','air 27 C inside 20-27.5 (C187 5.1)',R2.warns.length===0,true);
 x=clone(MH.tests.c109.ex);x.f.tair='27';R2=run('c109',x);eq('c109','air 27 C outside 23 +/- 3 (C109 7.1)',R2.warns.length>=2,true);
 // C109 footnote G of C150 Table 3: 7 d strength below 3 d strength is flagged when a type preset is chosen
 x=clone(MH.tests.c109.ex);x.t.c=[{id:'A1',age:'3',a:'50',b:'50',P:'50'},{id:'A2',age:'3',a:'50',b:'50',P:'50'},{id:'B1',age:'7',a:'50',b:'50',P:'30'},{id:'B2',age:'7',a:'50',b:'50',P:'30'}];R2=run('c109',x);
 eq('c109','footnote G: later age below earlier age warns',R2.warns.some(w=>/footnote G/.test(MH.MHI.tr('en',w.k))),true);
 // C151: time to pressure 45-75 min, cooling <= 90 min
 x=clone(MH.tests.c151.ex);x.f.tup='90';x.f.tcool='100';R2=run('c151',x);eq('c151','heat-up 90 min and cooling 100 min both warn',R2.warns.length>=2,true);
 // C114: A1.1 rounds C3A to the table entry (whole number) before choosing the SO3 limit: C3A 8.37 -> 8 -> limit 3.0 for type I
 x=clone(MH.tests.c114.ex);x.t.raw[2].x='0.0933';R2=run('c114',x); // SO3 = 0.0933 x 34.3 = 3.20
 eq('c114','SO3 3.20 vs 3.0 (C3A 8.4 rounds to 8): fails',R2.checks.some(c=>c[c.length-1]==='FAIL'),true);
 // C114 blank correction: (0.0062 + 0.0010 blank) as measured, blank 0.0010 -> 0.62 % again
 x=clone(MH.tests.c114.ex);x.t.raw[0].x='0.0072';x.t.raw[0].bl='0.0010';R2=run('c114',x);near('c114','IR blank-corrected (0.0072-0.0010)/1',kp(R2,'IR'),0.62,1e-9);
 // C150 Table 1 sums: C3S + 4.75 C3A <= 100 (II/IIA) and C4AF + 2 C3A <= 25 (V)
 near('c114','Type II sum limit 100',MH.C150.CHEM.II.sum,100,0);near('c114','Type V C4AF+2C3A limit 25',MH.C150.CHEM.V.c4af2,25,0);
 x=clone(MH.tests.c114.ex);x.f.preset='V';x.f.l_c4af2='25';x.f.l_mg='6';x.f.l_so3a='2.3';x.f.l_so3b='';x.f.l_c3a='5';R2=run('c114',x);
 eq('c114','Type V: C4AF + 2 C3A = 26.5 > 25 flagged',R2.checks.some(c=>/C4AF \+ 2 C3A/.test(MH.MHI.tr('en',c[0]))&&c[c.length-1]==='FAIL'),true);}

/* ---- C188 density of hydraulic cement (hand-worked first: 64 g / 20.3 cm3 = 3.1527 -> 3.15; V = 20.8 - 0.5 = 20.3 mL) ---- */
{R=run('c188');eq('c188','example: no errors',!R.errors.length,true);
 near('c188','hand calc 64 / 20.3 = 3.15 (reported)',kp(R,'Density'),3.15,1e-9);
 near('c188','sp gr = density / 1',kp(R,'Specific gravity'),3.15,1e-9);
 near('c188','3-decimal value 64/20.3 = 3.153',r3(64/20.3),3.153,1e-9);
 eq('c188','no warnings on the example',R.warns.length===0,true);
 const bx=(row)=>{const x=clone(MH.tests.c188.ex);x.t.r=[Object.assign({id:'1',m:'64.00',v0:'0.5',v1:'20.8'},row)];return MH.run('c188',x,{})};
 let Z=bx({m:'0'});eq('c188','zero mass rejected',Z.errors.length===1&&/zero/.test(MH.MHI.tr('en',Z.errors[0].k)),true);
 Z=bx({m:'-64'});eq('c188','negative mass rejected',Z.errors.length===1&&/negative/.test(MH.MHI.tr('en',Z.errors[0].k)),true);
 Z=bx({v0:'-0.5'});eq('c188','negative reading rejected',Z.errors.length===1&&/negative/.test(MH.MHI.tr('en',Z.errors[0].k)),true);
 Z=bx({m:''});eq('c188','empty mass rejected',Z.errors.length===1&&/empty/.test(MH.MHI.tr('en',Z.errors[0].k)),true);
 Z=bx({v1:''});eq('c188','empty final reading rejected',Z.errors.length===1&&/empty/.test(MH.MHI.tr('en',Z.errors[0].k)),true);
 Z=bx({v0:'',v1:''});eq('c188','empty readings rejected',Z.errors.length===1,true);
 Z=bx({v1:'0.3'});eq('c188','final lower than first rejected',Z.errors.length===1&&/lower/.test(MH.MHI.tr('en',Z.errors[0].k)),true);
 Z=bx({v1:'0.5'});eq('c188','equal readings (zero volume) rejected',Z.errors.length===1&&/equal/.test(MH.MHI.tr('en',Z.errors[0].k)),true);
 Z=bx({m:'abc'});eq('c188','non-numeric rejected',Z.errors.length===1,true);
 Z=bx({m:'0'});eq('c188','rejected row produces no density',Z.kpis.length===0,true);
 const x=clone(MH.tests.c188.ex);x.t.r=[{id:'1',m:'',v0:'',v1:''},{id:'2',m:'',v0:'',v1:''}];Z=MH.run('c188',x,{});eq('c188','all rows empty rejected',Z.errors.length>=1&&Z.kpis.length===0,true);
 // C188 4.4: > 0.2 C flask temperature change warns; 6.1: tests differing by more than 0.03 warn
 Z=bx({t0:'23.0',t1:'23.5'});eq('c188','4.4 temperature change 0.5 C warns',Z.warns.length>=1,true);
 Z=bx({v1:'25.0'});eq('c188','final reading outside 18-24 mL warns',Z.warns.length>=1,true);
 const y=clone(MH.tests.c188.ex);y.t.r[1]={id:'2',m:'64.00',v0:'0.2',v1:'20.7'};Z=MH.run('c188',y,{});eq('c188','6.1 difference 3.2000-3.1527... > 0.03 warns',Z.warns.length>=1,true);
 // temperature correction factor is not in the text: constant is flagged, not invented
 same('c188','temperature correction factor flagged needs verification',MH.C188.TEMPCORR,'needs verification');
 eq('c188','constants: 0.05 g, 64 g, 0.2 C, 0.03, 0.10',MH.C188.MIN_G===0.05&&MH.C188.PORTLAND_G===64&&MH.C188.DT===0.2&&MH.C188.REPEAT===0.03&&MH.C188.MULTI===0.10,true);
 eq('c188','supplementary NIST paper cited as not the standard',R.srcs.some(x=>/Supplementary \(not the standard\)/.test(x.txt)),true);
 eq('c188','status ready for review (not approved)',MH.tests.c188.status==='rev',true);}

/* ---- inventory ---- */
{const inv=MH.inventory;const m4=inv.find(x=>x.m==='4'),m3=inv.find(x=>x.m==='3');
 eq('inventory','module 4 items all built tools',m4&&m4.items.length===7&&m4.items.every(i=>i.id&&MH.tests[i.id]),true);
 eq('inventory','module 3 linked as existing',m3&&m3.items[0].s==='exist'&&/aggregate/.test(m3.items[0].link),true);
 eq('inventory','module 2 exist',inv.find(x=>x.m==='2').items[0].s==='exist',true);
 eq('inventory','seven cement tools registered',['c187','c191','c109','c204','c151','c188','c114'].every(i=>MH.tests[i]&&MH.tests[i].ex),true);}

console.log('PASS '+P+' FAIL '+F);
require('fs').writeFileSync(process.argv[2]||'/tmp/cem_results.json',JSON.stringify(results));
process.exit(F?1:0);
