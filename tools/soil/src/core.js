/* MH Soil Testing Platform - calculation core (no DOM). Each test is a module in MH.tests. */
(function(root){
'use strict';
const MH={tests:{},order:[]};
const AR='٠١٢٣٤٥٦٧٨٩';
const N=v=>{if(typeof v==='number')return isFinite(v)?v:NaN;v=String(v==null?'':v).replace(/[٠-٩]/g,d=>AR.indexOf(d)).replace(/٫/g,'.').replace(/,/g,'.').trim();if(v==='')return NaN;const x=Number(v);return isFinite(x)?x:NaN};
const ok=x=>typeof x==='number'&&isFinite(x);
const blank=v=>String(v==null?'':v).trim()==='';
MH.N=N;MH.ok=ok;
MH.fx=(x,d)=>{const f=Math.pow(10,d||0);return (Math.round((x+Number.EPSILON*Math.sign(x))*f)/f).toFixed(d)};
const E=(k,p)=>({k,p:p||{}});
/* ---- water properties ---- */
// density of water g/cm3 (CRC), 10..35 C
const RHO=[[10,.99970],[11,.99961],[12,.99950],[13,.99938],[14,.99924],[15,.99910],[16,.99894],[17,.99878],[18,.99860],[19,.99841],[20,.99821],[21,.99799],[22,.99777],[23,.99754],[24,.99730],[25,.99705],[26,.99679],[27,.99652],[28,.99624],[29,.99595],[30,.99565],[31,.99534],[32,.99503],[33,.99470],[34,.99437],[35,.99403]];
// viscosity of water, poise, 15..30 C (table used with ASTM D422 hydrometer calculations)
const VIS=[[15,.01141],[16,.01111],[17,.01083],[18,.01056],[19,.01030],[20,.01005],[21,.00981],[22,.00958],[23,.00936],[24,.00914],[25,.00894],[26,.00874],[27,.00855],[28,.00836],[29,.00818],[30,.00801]];
function lin(tab,x){if(x<tab[0][0]||x>tab[tab.length-1][0])return NaN;for(let i=0;i<tab.length-1;i++){const a=tab[i],b=tab[i+1];if(x>=a[0]&&x<=b[0])return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}return NaN}
MH.rhoW=T=>lin(RHO,T);MH.visW=T=>lin(VIS,T);
/* ---- generic helpers ---- */
function moisture(wetcan,drycan,can){ // % of dry mass
  if(![wetcan,drycan,can].every(ok))return {w:NaN};
  if(!(drycan>can))return {err:E('err.dryCan')};
  if(wetcan<drycan)return {err:E('err.wetLtDry')};
  return {w:(wetcan-drycan)/(drycan-can)*100};
}
MH.moisture=moisture;
function linfit(xs,ys){const n=xs.length,mx=xs.reduce((a,b)=>a+b,0)/n,my=ys.reduce((a,b)=>a+b,0)/n;let sxx=0,sxy=0,syy=0;xs.forEach((x,i)=>{sxx+=(x-mx)**2;sxy+=(x-mx)*(ys[i]-my);syy+=(ys[i]-my)**2});if(sxx===0)return null;const b=sxy/sxx,a=my-b*mx;return {a,b,r2:syy===0?1:sxy*sxy/(sxx*syy)}}
MH.linfit=linfit;
function polyfit2(pts){ // least squares y=c0+c1x+c2x^2 ; centered for stability
  const n=pts.length,mx=pts.reduce((s,p)=>s+p[0],0)/n;let s=[0,0,0,0,0],t=[0,0,0];
  pts.forEach(p=>{const x=p[0]-mx,y=p[1];for(let k=0;k<5;k++)s[k]+=x**k;for(let k=0;k<3;k++)t[k]+=y*x**k});
  const M=[[s[0],s[1],s[2]],[s[1],s[2],s[3]],[s[2],s[3],s[4]]];
  const det=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);
  const D=det(M);if(Math.abs(D)<1e-12)return null;
  const c=[0,1,2].map(j=>det(M.map((r,i)=>r.map((v,k)=>k===j?t[i]:v)))/D);
  // convert back to uncentered: y=c0+c1(x-mx)+c2(x-mx)^2
  return [c[0]-c[1]*mx+c[2]*mx*mx,c[1]-2*c[2]*mx,c[2]];
}
MH.polyfit2=polyfit2;
// size (mm) at given % passing, log-linear interpolation. sizes desc, P desc
function dAt(sz,P,p){for(let i=0;i<sz.length-1;i++){if(P[i]>=p&&P[i+1]<=p){if(P[i]===P[i+1])return sz[i+1];const a=Math.log10(sz[i+1]),b=Math.log10(sz[i]);return Math.pow(10,a+(p-P[i+1])/(P[i]-P[i+1])*(b-a))}}return NaN}
// % passing at a given size (mm), log-linear; NaN if outside range
function pAt(sz,P,d){for(let i=0;i<sz.length;i++)if(Math.abs(sz[i]-d)<1e-9)return P[i];for(let i=0;i<sz.length-1;i++){if(sz[i]>d&&sz[i+1]<d){const a=Math.log10(sz[i+1]),b=Math.log10(sz[i]),x=Math.log10(d);return P[i+1]+(x-a)/(b-a)*(P[i]-P[i+1])}}return NaN}
MH.dAt=dAt;MH.pAt=pAt;
const rowsOf=(d,id,cols)=>((d.t&&d.t[id])||[]).map((r,i)=>({i,raw:r,empty:cols.every(c=>blank(r[c]))}));
MH.rowsOf=rowsOf;
const SIEVE_NAMES={75:'3 in',63:'2½ in',50:'2 in',37.5:'1½ in',25:'1 in',19:'¾ in',12.5:'½ in',9.5:'⅜ in',4.75:'No.4',2:'No.10',0.85:'No.20',0.425:'No.40',0.25:'No.60',0.15:'No.100',0.075:'No.200'};
MH.sieveName=s=>SIEVE_NAMES[s]||'';

/* ================= A. Sieve analysis ================= */
const sieveSizes=[75,50,37.5,25,19,12.5,9.5,4.75,2,0.85,0.425,0.25,0.15,0.075];
MH.tests.sieve={id:'sieve',std:'ASTM D6913/D6913M',edition:'D6913/D6913M-17 (2025)',
 fields:[{id:'init',unit:'g',label:'f.initMass'},{id:'pan',unit:'g',label:'f.panMass',req:1,min:0},{id:'tol',unit:'%',label:'f.massTol',def:'1',min:0,max:10}],
 tables:[{id:'s',label:'t.sieveRows',cols:[{id:'size',unit:'mm',label:'c.sieveSize',def:1},{id:'m',unit:'g',label:'c.massRet',min:0}],defRows:sieveSizes.map(s=>({size:String(s)})),rows:14,add:1}],
 calc(d){
  const R={errors:[],warns:[],kpis:[],tables:[],charts:[],interp:[],eqs:[]};
  const rows=rowsOf(d,'s',['size','m']).filter(r=>!r.empty);
  const pan=N(d.f.pan);const sz=[],m=[];
  for(const r of rows){const s=N(r.raw.size),w=N(r.raw.m);
    if(!(s>0)){R.errors.push(E('err.sieveSize',{row:r.i+1}));continue}
    if(blank(r.raw.m)){continue}
    if(!ok(w)||w<0){R.errors.push(E('err.negOrNaN',{row:r.i+1}));continue}
    sz.push(s);m.push(w)}
  if(R.errors.length)return R;
  if(new Set(sz).size!==sz.length){R.errors.push(E('err.dupSize'));return R}
  if(!sz.length||!ok(pan)){R.errors.push(E('err.needSieveData'));return R}
  const idx=sz.map((_,i)=>i).sort((a,b)=>sz[b]-sz[a]);const S=idx.map(i=>sz[i]),M=idx.map(i=>m[i]);
  const tot=M.reduce((a,b)=>a+b,0)+pan;if(!(tot>0)){R.errors.push(E('err.totalZero'));return R}
  let cum=0;const ret=[],cr=[],P=[];
  M.forEach(w=>{cum+=w;ret.push(w/tot*100);cr.push(cum/tot*100);P.push(100-cum/tot*100)});
  R.tables.push({k:'tb.sieve',head:[['c.sieveSize','mm'],'c.sieveName',['c.massRet','g'],['c.pctRet','%'],['c.cumRet','%'],['c.pctPass','%']],
    rows:S.map((s,i)=>[s,MH.sieveName(s)||'-',M[i],ret[i],cr[i],P[i]]).concat([['-','Pan',pan,pan/tot*100,100,0]]),dec:[3,0,1,2,2,2]});
  const init=N(d.f.init),tol=N(d.f.tol);let loss=NaN;
  if(ok(init)){if(!(init>0))R.errors.push(E('err.negOrNaN',{row:'-'}));else{loss=(init-tot)/init*100;if(Math.abs(loss)>(ok(tol)?tol:1))R.warns.push(E('warn.massLoss',{loss:MH.fx(loss,2),tol:ok(tol)?tol:1}))}}
  const p475=pAt(S,P,4.75),p075=pAt(S,P,0.075);
  const gravel=ok(p475)?100-p475:NaN,fines=p075,sand=ok(p475)&&ok(p075)?p475-p075:NaN;
  if(!ok(p475)||!ok(p075))R.warns.push(E('warn.noBracket'));
  const D10=dAt(S,P,10),D30=dAt(S,P,30),D60=dAt(S,P,60),Cu=D60/D10,Cc=D30*D30/(D10*D60);
  if(!ok(D10))R.warns.push(E('warn.noD10'));
  R.eqs=['%ret = m / M_total × 100','%passing = 100 − Σ%ret','Cu = D60 / D10','Cc = D30² / (D10 × D60)'];
  R.kpis=[{k:'k.totalMass',v:tot,u:'g',dec:1},{k:'k.gravel',v:gravel,u:'%',dec:1},{k:'k.sand',v:sand,u:'%',dec:1},{k:'k.fines',v:fines,u:'%',dec:1,hi:1},{k:'k.D10',v:D10,u:'mm',dec:3},{k:'k.D30',v:D30,u:'mm',dec:3},{k:'k.D60',v:D60,u:'mm',dec:3},{k:'k.Cu',v:Cu,dec:2,hi:1},{k:'k.Cc',v:Cc,dec:2,hi:1}];
  if(ok(loss))R.kpis.push({k:'k.massLoss',v:loss,u:'%',dec:2});
  R.chart={type:'grad',series:[{pts:S.map((s,i)=>[s,P[i]]),color:'#C9A64B',dots:1,lab:'c.pctPass'}],marks:[[D10,10],[D30,30],[D60,60]].filter(p=>ok(p[0])),tick:[75,19,4.75,2,0.425,0.075]};
  // interpretation
  if(ok(fines)){
    if(fines<5&&ok(Cu)&&ok(Cc)){const g=gravel>sand,need=g?4:6,well=Cu>=need&&Cc>=1&&Cc<=3;R.interp.push(E(well?'i.wellGraded':'i.poorGraded',{need,Cu:MH.fx(Cu,2),Cc:MH.fx(Cc,2),fr:g?'gravel':'sand'}))}
    else if(fines<5)R.interp.push(E('i.needCuCc'));
    else if(fines<=12)R.interp.push(E('i.dualFines',{f:MH.fx(fines,1)}));
    else R.interp.push(E('i.gradeByFines',{f:MH.fx(fines,1)}));
    R.interp.push(E('i.dominant',{g:MH.fx(gravel,1),s:MH.fx(sand,1),f:MH.fx(fines,1)}));
  }
  R.interp.push(E('i.sieveNote'));
  R.sum={P200:fines,Cu,Cc,D60,D10,D30,gravel,sand,fines,P2:pAt(S,P,2),P0425:pAt(S,P,0.425)};
  return R}};

/* ================= B. Proctor ================= */
MH.tests.proctor={id:'proctor',std:'ASTM D698 / D1557',edition:'D698-12 (2021) · D1557-12 (2021)',
 fields:[{id:'std',type:'select',label:'f.procStd',opts:[['D698','ASTM D698 (Standard)'],['D1557','ASTM D1557 (Modified)']],def:'D698'},
  {id:'meth',type:'select',label:'f.procMeth',opts:[['A','A'],['B','B'],['C','C']],def:'A'},
  {id:'V',unit:'cm³',label:'f.moldVol',req:1,min:100,max:5000,def:'944'},
  {id:'Mm',unit:'g',label:'f.moldMass',req:1,min:0},
  {id:'Gs',unit:'-',label:'f.GsZav',min:1.5,max:4},
  {id:'spec',unit:'%',label:'f.reqComp',min:50,max:110}],
 tables:[{id:'p',label:'t.procPts',cols:[{id:'mw',unit:'g',label:'c.moldWet',min:0},{id:'can',unit:'g',label:'c.can',min:0},{id:'cw',unit:'g',label:'c.canWet',min:0},{id:'cd',unit:'g',label:'c.canDry',min:0}],rows:5,add:1}],
 calc(d){
  const R={errors:[],warns:[],kpis:[],tables:[],charts:[],interp:[],eqs:[]};
  const V=N(d.f.V),Mm=N(d.f.Mm),Gs=N(d.f.Gs),spec=N(d.f.spec);
  const rows=rowsOf(d,'p',['mw','can','cw','cd']).filter(r=>!r.empty);
  const pts=[],tab=[];
  rows.forEach((r,k)=>{const mw=N(r.raw.mw),m=moisture(N(r.raw.cw),N(r.raw.cd),N(r.raw.can));
    if(!ok(mw)||!ok(m.w)){R.errors.push(m.err?Object.assign({},m.err,{p:{row:r.i+1}}):E('err.rowIncomplete',{row:r.i+1}));return}
    if(!(mw>Mm)){R.errors.push(E('err.moldLt',{row:r.i+1}));return}
    const rw=(mw-Mm)/V,rd=rw/(1+m.w/100);pts.push([m.w,rd]);tab.push([k+1,mw-Mm,rw,m.w,rd,rd*9.80665,rd*62.4280])});
  if(R.errors.length)return R;
  if(pts.length<3){R.errors.push(E('err.min3pts'));return R}
  if(pts.length<4)R.warns.push(E('warn.fewPts'));
  {const exp=d.f.meth==='C'?2124:944;if(ok(V)&&Math.abs(V-exp)/exp>0.015)R.warns.push(E('warn.moldMethod',{v:V,m:d.f.meth||'A',e:exp}))}
  R.tables.push({k:'tb.proctor',head:['#',['c.wetSoil','g'],['c.wetDens','Mg/m³'],['c.w','%'],['c.dryDens','Mg/m³'],['c.dryDensK','kN/m³'],['c.dryDensP','pcf']],rows:tab,dec:[0,1,3,2,3,2,1]});
  const c=polyfit2(pts);let omc=NaN,mdd=NaN,fit=[];
  const xs=pts.map(p=>p[0]),mn=Math.min(...xs),mx=Math.max(...xs);
  const best=pts.reduce((a,b)=>b[1]>a[1]?b:a);
  if(c&&c[2]<0){omc=-c[1]/(2*c[2]);mdd=c[0]+c[1]*omc+c[2]*omc*omc;
    const fstep=Math.max(0.1,(mx-mn+2)/5000);for(let x=mn-1;x<=mx+1;x+=fstep)fit.push([x,c[0]+c[1]*x+c[2]*x*x]);
    if(omc<mn||omc>mx){R.warns.push(E('warn.peakOutside'));omc=NaN;mdd=NaN}
  }else R.warns.push(E('warn.noPeak'));
  const sorted=pts.slice().sort((a,b)=>a[0]-b[0]);const bi=sorted.findIndex(p=>p===best);
  if(bi===0||bi===sorted.length-1)R.warns.push(E('warn.maxAtEdge'));
  // ZAV
  let zav=[],sat=NaN;
  if(ok(Gs)){const zstep=Math.max(0.5,(mx-mn+7)/2000);for(let w=Math.max(0,mn-3);w<=mx+4;w+=zstep)zav.push([w,Gs/(1+w/100*Gs)]);
    if(pts.some(p=>p[1]>Gs/(1+p[0]/100*Gs)+1e-9))R.warns.push(E('warn.aboveZav'));
    if(ok(omc))sat=Gs/(1+omc/100*Gs)}
  const target=ok(mdd)&&ok(spec)?mdd*spec/100:NaN;
  R.eqs=['ρ_wet = (M_mold+soil − M_mold) / V','w = (M_can+wet − M_can+dry) / (M_can+dry − M_can) × 100','ρ_d = ρ_wet / (1 + w/100)','ρ_zav = Gs·ρ_w / (1 + w·Gs/100)','γ_d (kN/m³) = ρ_d × 9.80665 ; pcf = ρ_d × 62.428'];
  R.kpis=[{k:'k.OMC',v:omc,u:'%',dec:1,hi:1},{k:'k.MDD',v:mdd,u:'Mg/m³',dec:3,hi:1},{k:'k.MDDk',v:mdd*9.80665,u:'kN/m³',dec:2},{k:'k.MDDp',v:mdd*62.428,u:'pcf',dec:1}];
  if(ok(target))R.kpis.push({k:'k.targetDens',p:{s:spec},v:target,u:'Mg/m³',dec:3});
  if(ok(sat))R.kpis.push({k:'k.satOMC',v:sat,u:'Mg/m³',dec:3});
  R.chart={type:'proc',pts,fit,zav,mark:ok(omc)?[omc,mdd]:null};
  R.interp.push(E('i.procMethod',{std:d.f.std,m:d.f.meth}));
  if(ok(omc))R.interp.push(E('i.procPeak',{omc:MH.fx(omc,1),mdd:MH.fx(mdd,3)}));
  R.interp.push(E('i.procFit'));
  R.sum={OMC:omc,MDD:mdd};
  return R}};

/* ================= C. CBR ================= */
const cbrPen=[0,0.635,1.27,1.905,2.54,3.175,3.81,4.445,5.08,7.62,10.16,12.7];
MH.tests.cbr={id:'cbr',std:'ASTM D1883',edition:'D1883-21',
 fields:[{id:'cond',type:'select',label:'f.cbrCond',opts:[['soaked','Soaked / مغمور'],['unsoaked','Unsoaked / غير مغمور']],def:'soaked'},
  {id:'lu',type:'select',label:'f.loadUnit',opts:[['kN','kN'],['lbf','lbf']],def:'kN'},
  {id:'pu',type:'select',label:'f.penUnit',opts:[['mm','mm'],['in','in']],def:'mm'},
  {id:'area',unit:'mm²',label:'f.pistonArea',def:'1935',min:100,max:5000,req:1},
  {id:'Vm',unit:'cm³',label:'f.moldVol',def:'2124',min:100,max:5000},{id:'Mm',unit:'g',label:'f.moldMass',min:0},{id:'Mmw',unit:'g',label:'f.moldWetSoil',min:0},{id:'w',unit:'%',label:'f.moldW',min:0,max:100},
  {id:'mdd',unit:'Mg/m³',label:'f.mddRef',min:0.5,max:3.5},
  {id:'h0',unit:'mm',label:'f.specH',def:'116.43',min:50,max:200},{id:'d0',unit:'mm',label:'f.swellD0'},{id:'d1',unit:'mm',label:'f.swellD1'},
  {id:'req',unit:'%',label:'f.reqCBR',min:0,max:300}],
 tables:[{id:'c',label:'t.cbrPts',cols:[{id:'pen',unit:'pen',label:'c.pen',min:0},{id:'load',unit:'load',label:'c.load',min:0}],defRows:cbrPen.map(p=>({pen:String(p)})),rows:12,add:1}],
 calc(d){
  const R={errors:[],warns:[],kpis:[],tables:[],charts:[],interp:[],eqs:[]};
  const lf=d.f.lu==='lbf'?0.00444822:1,pf=d.f.pu==='in'?25.4:1,A=N(d.f.area);
  const rows=rowsOf(d,'c',['pen','load']).filter(r=>!r.empty);const pts=[];
  rows.forEach(r=>{const p=N(r.raw.pen),l=N(r.raw.load);if(!ok(p)||!ok(l)||p<0||l<0){R.errors.push(E('err.rowIncomplete',{row:r.i+1}));return}pts.push([p*pf,l*lf])});
  if(R.errors.length)return R;
  if(pts.length<5){R.errors.push(E('err.min5pts'));return R}
  pts.sort((a,b)=>a[0]-b[0]);
  for(let i=1;i<pts.length;i++)if(pts[i][0]===pts[i-1][0]){R.errors.push(E('err.dupPen'));return R}
  if(pts[pts.length-1][0]<5.08)R.warns.push(E('warn.cbrShort'));
  for(let i=1;i<pts.length;i++)if(pts[i][1]<pts[i-1][1]-1e-9){R.warns.push(E('warn.loadDrop'));break}
  // tangent at steepest segment -> offset
  let smax=0,si=-1;for(let i=0;i<pts.length-1;i++){const s=(pts[i+1][1]-pts[i][1])/(pts[i+1][0]-pts[i][0]);if(s>smax){smax=s;si=i}}
  let off=0,tan=null;
  if(si>=0){const x0=pts[si][0]-pts[si][1]/smax;tan={s:smax,x0};if(x0>1e-9){off=x0;}}
  if(off>2.54)R.warns.push(E('warn.bigOffset',{o:MH.fx(off,2)}));
  const loadAt=x=>{for(let i=0;i<pts.length-1;i++)if(x>=pts[i][0]-1e-9&&x<=pts[i+1][0]+1e-9)return pts[i][1]+(pts[i+1][1]-pts[i][1])*(x-pts[i][0])/(pts[i+1][0]-pts[i][0]);return NaN};
  const std=[[2.54,6.9],[5.08,10.3]],res=[];
  std.forEach(([x,sd])=>{const L=loadAt(x+off),stress=L*1000/A,cbr=stress/sd*100;res.push({x,sd,L,stress,cbr})});
  R.tables.push({k:'tb.cbrRaw',head:[['c.pen','mm'],['c.load','kN'],['c.stress','MPa'],['c.corrPen','mm']],rows:pts.map(p=>[p[0],p[1],p[1]*1000/A,p[0]-off]),dec:[3,3,3,3]});
  R.tables.push({k:'tb.cbrRes',head:[['c.stdPen','mm'],['c.loadAtCorr','kN'],['c.stress','MPa'],['c.stdStress','MPa'],['c.cbr','%']],rows:res.map(r=>[r.x,r.L,r.stress,r.sd,r.cbr]),dec:[2,3,3,1,1]});
  const c1=res[0].cbr,c2=res[1].cbr;
  if(!ok(c1)){R.errors.push(E('err.cbrNoData'));return R}
  const sel=ok(c2)&&c2>c1?c2:c1;
  if(ok(c2)&&c2>c1)R.warns.push(E('warn.cbr508'));
  R.eqs=['σ = P / A  (MPa = kN·1000 / mm²)','CBR = σ_corrected / σ_standard × 100','σ_standard = 6.9 MPa @ 2.54 mm ; 10.3 MPa @ 5.08 mm','x_corr = x − x₀  (x₀ = tangent intercept on the penetration axis)'];
  R.kpis=[{k:'k.cbr254',v:c1,u:'%',dec:1,hi:1},{k:'k.cbr508',v:c2,u:'%',dec:1},{k:'k.cbrSel',v:sel,u:'%',dec:1,hi:1},{k:'k.offset',v:off,u:'mm',dec:2}];
  // molding & swell
  const V=N(d.f.Vm),Mm=N(d.f.Mm),Mw=N(d.f.Mmw),w=N(d.f.w);let rd=NaN;
  if([V,Mm,Mw,w].every(ok)){if(Mw>Mm){rd=(Mw-Mm)/V/(1+w/100);R.kpis.push({k:'k.molDry',v:rd,u:'Mg/m³',dec:3});const mdd=N(d.f.mdd);if(ok(mdd)&&mdd>0)R.kpis.push({k:'k.molRC',v:rd/mdd*100,u:'%',dec:1})}else R.errors.push(E('err.moldLt',{row:'-'}))}
  const h0=N(d.f.h0),d0=N(d.f.d0),d1=N(d.f.d1);let sw=NaN;
  if([h0,d0,d1].every(ok)){sw=(d1-d0)/h0*100;R.kpis.push({k:'k.swell',v:sw,u:'%',dec:2})}
  const rq=N(d.f.req);if(ok(rq))R.interp.push(E(sel>=rq?'i.cbrMeets':'i.cbrFails',{c:MH.fx(sel,1),r:rq}));
  R.interp.push(E('i.cbrRule'));R.interp.push(E('i.cbrNoLimit'));
  R.chart={type:'cbr',pts,off,tan,res};
  R.sum={CBR:sel,CBR254:c1,CBR508:c2};
  return R}};

/* ================= D. Sand cone ================= */
MH.tests.sandcone={id:'sandcone',std:'ASTM D1556/D1556M',edition:'D1556/D1556M-15e1',
 fields:[{id:'rhoS',unit:'g/cm³',label:'f.sandDens',min:0.8,max:2.2},{id:'mCal',unit:'g',label:'f.calMass',min:0},{id:'vCal',unit:'cm³',label:'f.calVol',min:1},
  {id:'cone',unit:'g',label:'f.coneSand',req:1,min:0},{id:'mdd',unit:'Mg/m³',label:'f.mddRef',min:0.5,max:3.5},{id:'omc',unit:'%',label:'f.omcRef',min:0,max:60},{id:'spec',unit:'%',label:'f.reqComp',min:50,max:110}],
 tables:[{id:'f',label:'t.fieldPts',cols:[{id:'loc',type:'text',label:'c.loc'},{id:'m1',unit:'g',label:'c.jarBefore',min:0},{id:'m2',unit:'g',label:'c.jarAfter',min:0},{id:'wet',unit:'g',label:'c.wetExc',min:0},{id:'can',unit:'g',label:'c.can',min:0},{id:'cw',unit:'g',label:'c.canWet',min:0},{id:'cd',unit:'g',label:'c.canDry',min:0}],rows:3,add:1}],
 calc(d){
  const R={errors:[],warns:[],kpis:[],tables:[],charts:[],interp:[],eqs:[]};
  let rs=N(d.f.rhoS);const mc=N(d.f.mCal),vc=N(d.f.vCal),cone=N(d.f.cone),mdd=N(d.f.mdd),omc=N(d.f.omc),spec=N(d.f.spec);
  if(ok(mc)&&ok(vc)&&vc>0){const r=mc/vc;if(ok(rs)&&Math.abs(r-rs)>0.01)R.warns.push(E('warn.sandMismatch',{a:MH.fx(r,3),b:rs}));if(!ok(rs))rs=r;R.sandCalc=r}
  if(!ok(rs)){R.errors.push(E('err.needSand'));return R}
  if(!ok(cone)){R.errors.push(E('err.needCone'));return R}
  const rows=rowsOf(d,'f',['loc','m1','m2','wet','can','cw','cd']).filter(r=>!r.empty);const tab=[],sums=[];
  rows.forEach((r,k)=>{const m1=N(r.raw.m1),m2=N(r.raw.m2),wet=N(r.raw.wet),m=moisture(N(r.raw.cw),N(r.raw.cd),N(r.raw.can));
    if(![m1,m2,wet].every(ok)||!ok(m.w)){R.errors.push(m.err?Object.assign({},m.err,{p:{row:r.i+1}}):E('err.rowIncomplete',{row:r.i+1}));return}
    if(!(m1>m2)){R.errors.push(E('err.jarOrder',{row:r.i+1}));return}
    const used=m1-m2,hole=used-cone;
    if(!(hole>0)){R.errors.push(E('err.holeSand',{row:r.i+1}));return}
    const V=hole/rs,rw=wet/V,rd=rw/(1+m.w/100),rc=ok(mdd)?rd/mdd*100:NaN;
    let pass=null;if(ok(rc)&&ok(spec))pass=rc>=spec;
    if(rd<0.8||rd>2.6)R.warns.push(E('warn.densRange',{row:r.i+1,d:MH.fx(rd,3)}));
    tab.push([r.raw.loc||k+1,used,hole,V,rw,m.w,rd,ok(rc)?rc:'-',ok(omc)?m.w-omc:'-',pass===null?'-':(pass?'PASS':'FAIL')]);sums.push({rd,rc,pass,w:m.w,loc:r.raw.loc||k+1})});
  if(R.errors.length)return R;
  if(!tab.length){R.errors.push(E('err.needFieldRows'));return R}
  R.tables.push({k:'tb.field',head:['c.loc',['c.sandUsed','g'],['c.sandHole','g'],['c.holeVol','cm³'],['c.wetDens','Mg/m³'],['c.w','%'],['c.dryDens','Mg/m³'],['c.rc','%'],['c.dw','%'],'c.status'],rows:tab,dec:[0,0,0,0,3,1,3,1,1,0]});
  R.eqs=['M_sand,hole = (M₁ − M₂) − M_cone','V_hole = M_sand,hole / ρ_sand','ρ_wet = M_wet / V_hole','ρ_d = ρ_wet / (1 + w/100)','RC = ρ_d(field) / MDD × 100'];
  const last=sums[sums.length-1];
  R.kpis=[{k:'k.sandDens',v:rs,u:'g/cm³',dec:3},{k:'k.fieldDry',v:last.rd,u:'Mg/m³',dec:3,hi:1,p:{n:last.loc}}];
  if(ok(last.rc))R.kpis.push({k:'k.rcLast',v:last.rc,u:'%',dec:1,hi:1});
  if(sums.length>1){const a=sums.map(s=>s.rc).filter(ok);if(a.length)R.kpis.push({k:'k.rcAvg',v:a.reduce((x,y)=>x+y,0)/a.length,u:'%',dec:1})}
  if(ok(spec)&&sums.every(s=>s.pass!==null)){const np=sums.filter(s=>!s.pass).length;R.interp.push(E(np?'i.fieldFail':'i.fieldPass',{n:np,r:spec}))}
  else R.interp.push(E('i.fieldNoSpec'));
  R.interp.push(E('i.fieldHole'));
  R.sum={RC:last.rc,dry:last.rd};
  return R}};

/* ================= E. Atterberg ================= */
MH.tests.atterberg={id:'atterberg',std:'ASTM D4318',edition:'D4318-17e1',
 fields:[{id:'meth',type:'select',label:'f.llMethod',opts:[['multi','Method A · Multipoint / متعدد النقاط'],['one','Method B · One-point / نقطة واحدة']],def:'multi'},{id:'np',type:'check',label:'f.np'},{id:'wn',unit:'%',label:'f.wn',min:0,max:500}],
 tables:[{id:'ll',label:'t.llPts',cols:[{id:'n',unit:'blows',label:'c.blows',min:1,max:100},{id:'can',unit:'g',label:'c.can',min:0},{id:'cw',unit:'g',label:'c.canWet',min:0},{id:'cd',unit:'g',label:'c.canDry',min:0}],rows:3,add:1},
  {id:'pl',label:'t.plPts',cols:[{id:'can',unit:'g',label:'c.can',min:0},{id:'cw',unit:'g',label:'c.canWet',min:0},{id:'cd',unit:'g',label:'c.canDry',min:0}],rows:2,add:1}],
 calc(d){
  const R={errors:[],warns:[],kpis:[],tables:[],charts:[],interp:[],eqs:[]};
  const np=!!d.f.np;let LL=NaN,flow=NaN,fit=null,pl=[],llpts=[],tabL=[];
  const lr=rowsOf(d,'ll',['n','can','cw','cd']).filter(r=>!r.empty);
  lr.forEach((r,k)=>{const n=N(r.raw.n),m=moisture(N(r.raw.cw),N(r.raw.cd),N(r.raw.can));
    if(!ok(n)||!(n>0)||!ok(m.w)){R.errors.push(m.err?Object.assign({},m.err,{p:{row:r.i+1}}):E('err.rowIncomplete',{row:r.i+1}));return}
    llpts.push([n,m.w]);tabL.push([k+1,n,m.w])});
  const pr=rowsOf(d,'pl',['can','cw','cd']).filter(r=>!r.empty),tabP=[];
  pr.forEach((r,k)=>{const m=moisture(N(r.raw.cw),N(r.raw.cd),N(r.raw.can));if(!ok(m.w)){R.errors.push(m.err?Object.assign({},m.err,{p:{row:r.i+1}}):E('err.rowIncomplete',{row:r.i+1}));return}pl.push(m.w);tabP.push([k+1,m.w])});
  if(R.errors.length)return R;
  if(tabL.length)R.tables.push({k:'tb.ll',head:['#',['c.blows','N'],['c.w','%']],rows:tabL,dec:[0,0,2]});
  if(tabP.length)R.tables.push({k:'tb.pl',head:['#',['c.w','%']],rows:tabP,dec:[0,2]});
  if(np){R.kpis=[{k:'k.state',txt:'NP',hi:1}];R.interp.push(E('i.np'));R.chart={type:'atter',pts:llpts,fit:null,LL:NaN,PI:NaN,np:1};R.sum={LL:NaN,PL:NaN,PI:0,NP:1};return R}
  if(!llpts.length){R.errors.push(E('err.needLL'));return R}
  if(d.f.meth==='one'){const [n,w]=llpts[0];if(n<20||n>30){R.errors.push(E('err.oneRange'));return R}LL=w*Math.pow(n/25,0.121);R.eqs.push('LL = w_N × (N/25)^0.121');if(llpts.length>1)R.warns.push(E('warn.oneUsesFirst'))}
  else{
    if(llpts.length<2){R.errors.push(E('err.needMulti'));return R}
    if(llpts.length<3)R.warns.push(E('warn.llFew'));
    if(llpts.some(p=>p[0]<15||p[0]>35))R.warns.push(E('warn.llRange'));
    fit=linfit(llpts.map(p=>Math.log10(p[0])),llpts.map(p=>p[1]));
    if(!fit){R.errors.push(E('err.sameN'));return R}
    if(fit.b>=0){R.errors.push(E('err.flowSlope'));return R}
    LL=fit.a+fit.b*Math.log10(25);flow=-fit.b;
    if(fit.r2<0.9)R.warns.push(E('warn.llFit',{r2:MH.fx(fit.r2,3)}));
    R.eqs.push('w = a + b·log₁₀(N)  (least squares)','LL = w at N = 25','FI = −b');
  }
  const PL=pl.length?pl.reduce((a,b)=>a+b,0)/pl.length:NaN;
  if(!ok(PL)){R.errors.push(E('err.needPL'));return R}
  if(pl.length<2)R.warns.push(E('warn.plFew'));
  if(pl.length>=2&&Math.max(...pl)-Math.min(...pl)>1.5)R.warns.push(E('warn.plSpread'));
  R.eqs.push('PI = LL − PL','LI = (w_n − PL) / PI');
  if(PL>=LL){R.kpis=[{k:'k.LL',v:LL,u:'%',dec:1},{k:'k.PL',v:PL,u:'%',dec:1},{k:'k.state',txt:'NP',hi:1}];R.interp.push(E('i.plGeLL'));R.chart={type:'atter',pts:llpts,fit,LL,PI:NaN,np:1};R.sum={LL,PL,PI:0,NP:1};return R}
  const PI=LL-PL,wn=N(d.f.wn),LI=ok(wn)?(wn-PL)/PI:NaN;
  const above=PI>=0.73*(LL-20);
  R.kpis=[{k:'k.LL',v:LL,u:'%',dec:1,hi:1},{k:'k.PL',v:PL,u:'%',dec:1,hi:1},{k:'k.PI',v:PI,u:'%',dec:1,hi:1}];
  if(ok(flow))R.kpis.push({k:'k.FI',v:flow,dec:1});
  if(ok(LI))R.kpis.push({k:'k.LI',v:LI,dec:2});
  R.kpis.push({k:'k.rep',txt:Math.round(LL)+' / '+Math.round(PL)+' / '+Math.round(PI)});
  const cls=PI<1?'np':PI<=5?'slight':PI<=10?'low':PI<=20?'med':PI<=40?'high':'vhigh';
  R.interp.push(E('i.plastic',{pi:MH.fx(PI,1),c:cls}));
  let chartCls;if(LL<50)chartCls=(PI>=4&&PI<=7&&above)?'CL-ML':(PI<4||!above)?'ML':'CL';else chartCls=above?'CH':'MH';
  R.interp.push(E('i.chartZone',{z:chartCls,lim:LL<50?'<':'≥',a:above?'above':'below'}));
  if(ok(LI))R.interp.push(E('i.li',{li:MH.fx(LI,2),s:LI<0?'solid':LI<=1?'plastic':'liquid'}));
  R.interp.push(E('i.attNote'));
  R.chart={type:'atter',pts:llpts,fit,LL,PI};R.sum={LL,PL,PI,zone:chartCls};
  return R}};

/* ================= F. Hydrometer ================= */
const CT152=T=>-12.35952257+T*(1.51062059+T*(-0.06923056+T*0.00122483));
const CT151=T=>-7.6338851+T*(0.93361976+T*(-0.04284159+T*0.000758977));
MH.tests.hydrometer={id:'hydrometer',std:'ASTM D7928',edition:'D7928-21e1',
 fields:[{id:'htype',type:'select',label:'f.hType',opts:[['152H','152H (g/L)'],['151H','151H (S.G.)']],def:'152H'},
  {id:'Gs',unit:'-',label:'f.Gs',req:1,min:1.5,max:4},{id:'Wad',unit:'g',label:'f.airDry',req:1,min:1},{id:'hyg',unit:'%',label:'f.hygro',min:0,max:30,def:'0'},
  {id:'n10',unit:'%',label:'f.passN10',min:0,max:100,def:'100'},
  {id:'cm',unit:'-',label:'f.cm',def:'0',min:-5,max:5},
  {id:'cmode',type:'select',label:'f.corrMode',opts:[['auto','Auto: Ct(T) + Cc₂₀'],['manual','Manual table (T, Cc)']],def:'auto'},
  {id:'cc',unit:'-',label:'f.cc20',def:'0',min:-20,max:20},
  {id:'L2',unit:'cm',label:'f.L2',def:'14',min:5,max:30},{id:'VB',unit:'cm³',label:'f.VB',def:'67',min:10,max:200},{id:'A',unit:'cm²',label:'f.Acyl',def:'27.8',min:10,max:100}],
 tables:[{id:'h',label:'t.hydPts',cols:[{id:'t',unit:'min',label:'c.time',min:0.1},{id:'T',unit:'°C',label:'c.temp',min:10,max:40},{id:'R',unit:'-',label:'c.R',min:-20,max:80}],defRows:[{t:'2'},{t:'5'},{t:'15'},{t:'30'},{t:'60'},{t:'250'},{t:'1440'}],rows:7,add:1},
  {id:'cp',label:'t.corrPairs',cols:[{id:'T',unit:'°C',label:'c.temp',min:10,max:40},{id:'C',unit:'-',label:'c.compCorr',min:-30,max:30}],rows:3,add:1,when:{cmode:'manual'}}],
 calc(d){
  const R={errors:[],warns:[],kpis:[],tables:[],charts:[],interp:[],eqs:[]};
  const is152=d.f.htype!=='151H',Gs=N(d.f.Gs),Wad=N(d.f.Wad),hyg=N(d.f.hyg)||0,n10=ok(N(d.f.n10))?N(d.f.n10):100,cm=N(d.f.cm)||0,cc=N(d.f.cc)||0,L2=N(d.f.L2),VB=N(d.f.VB),A=N(d.f.A);
  if(!ok(Gs)||!ok(Wad)){R.errors.push(E('err.needHyd'));return R}
  const Ms=Wad/(1+hyg/100);
  const a=is152?0.6226415*Gs/(Gs-1):NaN;
  let pairs=[];
  if(d.f.cmode==='manual'){rowsOf(d,'cp',['T','C']).filter(r=>!r.empty).forEach(r=>{const T=N(r.raw.T),C=N(r.raw.C);if(ok(T)&&ok(C))pairs.push([T,C])});pairs.sort((x,y)=>x[0]-y[0]);if(!pairs.length){R.errors.push(E('err.needPairs'));return R}}
  const rows=rowsOf(d,'h',['t','T','R']).filter(r=>!r.empty);const tab=[],pts=[];let prevT=0;
  const half=0.5*(L2-VB/A);
  rows.forEach((r,k)=>{const t=N(r.raw.t),T=N(r.raw.T),Rr=N(r.raw.R);
    if(![t,T,Rr].every(ok)||!(t>0)){R.errors.push(E('err.rowIncomplete',{row:r.i+1}));return}
    if(t<=prevT){R.errors.push(E('err.timeOrder',{row:r.i+1}));return}prevT=t;
    const eta=MH.visW(T),rw=MH.rhoW(T);if(!ok(eta)||!ok(rw)){R.errors.push(E('err.tempRange',{row:r.i+1}));return}
    let Ct;if(d.f.cmode==='manual'){if(T<=pairs[0][0])Ct=pairs[0][1];else if(T>=pairs[pairs.length-1][0])Ct=pairs[pairs.length-1][1];else Ct=linPairs(pairs,T);}else Ct=(is152?CT152(T):CT151(T))+cc;
    const Rc=Rr+Ct,Rm=Rr+cm;
    const L1=is152?10.5-(Rm/50)*(10.5-2.3):10.5-(Rm/31)*(10.5-2.3),L=L1+half;
    if(!(L>0)){R.errors.push(E('err.depth',{row:r.i+1}));return}
    const D=Math.sqrt(30*eta/(980*(Gs-rw))*L/t);
    const P=is152?Rc*a/Ms*100:100*Gs/(Ms*(Gs-1))*Rc;
    pts.push({t,T,R:Rr,Rc,L,D,P,Pt:P*n10/100});tab.push([t,T,Rr,Ct,Rc,L,eta,D,P,P*n10/100])});
  if(R.errors.length)return R;
  if(pts.length<3){R.errors.push(E('err.min3pts'));return R}
  R.tables.push({k:'tb.hyd',head:[['c.time','min'],['c.temp','°C'],'c.R',['c.corr',''],['c.Rc',''],['c.L','cm'],['c.eta','poise'],['c.D','mm'],['c.Pfin','%'],['c.Ptot','%']],rows:tab,dec:[1,1,1,2,2,2,5,4,1,1]});
  if(pts.some(p=>p.P>100.5))R.warns.push(E('warn.pOver'));
  for(let i=1;i<pts.length;i++)if(pts[i].P>pts[i-1].P+0.5){R.warns.push(E('warn.pNonMono'));break}
  const SZ=pts.map(p=>p.D),PT=pts.map(p=>p.Pt);
  // sort size desc for interpolation (time ascending -> D descending already)
  const pAtD=x=>pAt(SZ,PT,x);
  const clay=pAtD(0.002),p005=pAtD(0.005),p0075=pAtD(0.075);
  R.eqs=['M_s = M_air-dry / (1 + w_h/100)','R_c = R + C_T(T) + C_c  (or manual composite correction)','152H: P = R_c · a / M_s × 100 ; a = 1.65·Gs / (2.65·(Gs − 1))','151H: P = 100·Gs / (M_s·(Gs − 1)) × R_c  (R_c in thousandths)','L = L₁ + ½(L₂ − V_B/A) ; L₁ = 10.5 − (R_m/50)(10.5−2.3) [152H]','D = √[ 30·η / (980·(Gs − ρ_w)) × L / t ]  (mm)','P_total = P × (% passing No.10 / 100)'];
  R.kpis=[{k:'k.Ms',v:Ms,u:'g',dec:2},{k:'k.a',v:a,dec:4,show:is152},{k:'k.Dmin',v:Math.min(...SZ),u:'mm',dec:4}];
  R.kpis=R.kpis.filter(k=>k.show!==false);
  R.kpis.push({k:'k.clay',v:clay,u:'%',dec:1,hi:1},{k:'k.P005',v:p005,u:'%',dec:1});
  if(ok(p0075))R.kpis.push({k:'k.P0075',v:p0075,u:'%',dec:1});
  if(!ok(clay))R.warns.push(E('warn.noClay'));
  R.interp.push(E('i.hydNote'));if(ok(clay))R.interp.push(E('i.clay',{c:MH.fx(clay,1)}));
  R.chart={type:'grad',series:[{pts:pts.map(p=>[p.D,p.Pt]),color:'#4aa3ff',dots:1,lab:'c.Ptot'}],marks:[],xmin:0.0005,xmax:0.5,tick:[0.5,0.1,0.05,0.01,0.005,0.002,0.001,0.0005]};
  R.sum={clay,P005:p005,P075:p0075};
  return R}};
function linPairs(tab,x){for(let i=0;i<tab.length-1;i++){if(x>=tab[i][0]&&x<=tab[i+1][0])return tab[i][1]+(tab[i+1][1]-tab[i][1])*(x-tab[i][0])/(tab[i+1][0]-tab[i][0])}return NaN}

/* ================= G. Specific gravity ================= */
MH.tests.gs={id:'gs',std:'ASTM D854',edition:'D854-14',
 fields:[{id:'tol',unit:'-',label:'f.gsTol',def:'0.03',min:0,max:1}],
 tables:[{id:'g',label:'t.gsPts',cols:[{id:'id',type:'text',label:'c.pycId'},{id:'T',unit:'°C',label:'c.temp',min:10,max:35},{id:'Ms',unit:'g',label:'c.Ms',min:0},{id:'Mpw',unit:'g',label:'c.Mpw',min:0},{id:'Mpws',unit:'g',label:'c.Mpws',min:0}],rows:2,add:1}],
 calc(d){
  const R={errors:[],warns:[],kpis:[],tables:[],charts:[],interp:[],eqs:[]};
  const rows=rowsOf(d,'g',['id','T','Ms','Mpw','Mpws']).filter(r=>!r.empty),tab=[],vals=[];
  rows.forEach((r,k)=>{const T=N(r.raw.T),Ms=N(r.raw.Ms),Mpw=N(r.raw.Mpw),Mpws=N(r.raw.Mpws);
    if(![T,Ms,Mpw,Mpws].every(ok)||!(Ms>0)){R.errors.push(E('err.rowIncomplete',{row:r.i+1}));return}
    const rT=MH.rhoW(T);if(!ok(rT)){R.errors.push(E('err.tempRange',{row:r.i+1}));return}
    const den=Ms+Mpw-Mpws;if(!(den>0)){R.errors.push(E('err.gsDen',{row:r.i+1}));return}
    const GT=Ms/den,K=rT/MH.rhoW(20),G20=K*GT;
    if(G20<2.0||G20>3.6)R.warns.push(E('warn.gsRange',{row:r.i+1,g:MH.fx(G20,3)}));
    vals.push(G20);tab.push([r.raw.id||k+1,T,Ms,Mpw,Mpws,den,rT,GT,K,G20])});
  if(R.errors.length)return R;
  if(!vals.length){R.errors.push(E('err.needGs'));return R}
  R.tables.push({k:'tb.gs',head:['c.pycId',['c.temp','°C'],['c.Ms','g'],['c.Mpw','g'],['c.Mpws','g'],['c.den','g'],['c.rhoW','g/cm³'],'c.GsT','c.K','c.Gs20'],rows:tab,dec:[0,1,3,3,3,3,5,4,4,3]});
  const avg=vals.reduce((a,b)=>a+b,0)/vals.length,rg=Math.max(...vals)-Math.min(...vals),tol=N(d.f.tol);
  if(vals.length<2)R.warns.push(E('warn.gsOne'));
  if(vals.length>=2&&ok(tol)&&rg>tol)R.warns.push(E('warn.gsSpread',{r:MH.fx(rg,3),t:tol}));
  R.eqs=['G_T = M_s / (M_s + M_pw,T − M_pws,T)','K = ρ_w,T / ρ_w,20°C','G_s(20°C) = K × G_T'];
  R.kpis=[{k:'k.Gs',v:avg,dec:3,hi:1},{k:'k.GsRange',v:rg,dec:3},{k:'k.GsN',v:vals.length,dec:0}];
  R.interp.push(E('i.gsTypical'));R.interp.push(E('i.gsMethod'));
  R.sum={Gs:avg};
  return R}};

/* ---- generic validation + run ---- */
MH.run=function(id,d0){
  const t=MH.tests[id],d={f:Object.assign({},d0.f||{}),t:d0.t||{}};
  t.fields.forEach(f=>{if(blank(d.f[f.id])&&f.def!==undefined&&f.req!==2)d.f[f.id]=f.def});
  const errs=[];
  t.fields.forEach(f=>{const v=d.f[f.id];
    if(f.type==='select'||f.type==='check'||f.type==='text')return;
    if(blank(v)){if(f.req===1)errs.push(E('err.req',{f:f.label}));return}
    const x=N(v);if(!ok(x)){errs.push(E('err.nan',{f:f.label}));return}
    if(f.min!==undefined&&x<f.min)errs.push(E('err.min',{f:f.label,v:f.min}));
    if(f.max!==undefined&&x>f.max)errs.push(E('err.max',{f:f.label,v:f.max}))});
  t.tables.forEach(tb=>{if(tb.when&&Object.keys(tb.when).some(k=>d.f[k]!==tb.when[k]))return;
    (d.t[tb.id]||[]).forEach((r,i)=>{tb.cols.forEach(c=>{if(c.type==='text')return;const v=r[c.id];if(blank(v))return;const x=N(v);
      if(!ok(x))errs.push(E('err.cellNan',{row:i+1,c:c.label,tb:tb.label}));
      else{if(c.min!==undefined&&x<c.min)errs.push(E('err.cellMin',{row:i+1,c:c.label,v:c.min}));if(c.max!==undefined&&x>c.max)errs.push(E('err.cellMax',{row:i+1,c:c.label,v:c.max}))}})})});
  if(errs.length)return {errors:errs,warns:[],kpis:[],tables:[],interp:[],eqs:[],invalid:1};
  let r;try{r=t.calc(d)}catch(e){return {errors:[E('err.calc')],warns:[],kpis:[],tables:[],interp:[],eqs:[],invalid:1}}
  r.data=d;return r;
};
/* ================= H/I. Classification (USCS / AASHTO) ================= */
function uscsCalc(a){
  const {G,S,F,Cu,Cc,LL,PI,np,org}=a,res={warn:[]};
  const fineSym=()=>{ if(np)return 'ML';
    if(!ok(LL)||!ok(PI))return null;const above=PI>=0.73*(LL-20);
    if(LL<50){if(org)return 'OL';if(PI>=4&&PI<=7&&above)return 'CL-ML';if(PI<4||!above)return 'ML';return 'CL'}
    if(org)return 'OH';return above?'CH':'MH'};
  if(F>=50){const sym=fineSym();if(!sym)return {err:E('err.needLLPI')};const coarse=100-F;
    return {sym,fine:1,qual:coarse>=15?(S>=G?'withSand':'withGravel'):null,warn:[]}}
  if(!ok(G)||!ok(S))return {err:E('err.needGS')};
  const grav=G>S,P=grav?'G':'S',needCu=grav?4:6;
  const well=ok(Cu)&&ok(Cc)?(Cu>=needCu&&Cc>=1&&Cc<=3):null;
  const gsym=well===null?null:(P+(well?'W':'P'));
  const fs=()=>{ if(np)return {s:P+'M',z:'M'};if(!ok(LL)||!ok(PI))return null;const above=PI>=0.73*(LL-20);
    if(PI>=4&&PI<=7&&above)return {s:P+'C-'+P+'M',z:'CM'};if(PI<4||!above)return {s:P+'M',z:'M'};return {s:P+'C',z:'C'}};
  let sym;
  if(F<5){if(!gsym)return {err:E('err.needCuCc')};sym=gsym}
  else if(F>12){const f=fs();if(!f)return {err:E('err.needLLPI')};sym=f.s}
  else{if(!gsym)return {err:E('err.needCuCc')};const f=fs();if(!f)return {err:E('err.needLLPI')};
    sym=gsym+'-'+(f.z==='M'?P+'M':P+'C');if(f.z==='CM')res.warn.push(E('warn.clml'))}
  const oth=grav?S:G;
  return {sym,qual:oth>=15?(grav?'withSand':'withGravel'):null,warn:res.warn};
}
MH.tests.uscs={id:'uscs',std:'ASTM D2487',edition:'D2487-17e1',link:1,
 fields:[{id:'G',unit:'%',label:'f.gravel',min:0,max:100},{id:'S',unit:'%',label:'f.sand',min:0,max:100},{id:'F',unit:'%',label:'f.fines',req:1,min:0,max:100},{id:'Cu',unit:'-',label:'k.Cu',min:0},{id:'Cc',unit:'-',label:'k.Cc',min:0},{id:'LL',unit:'%',label:'k.LL',min:0,max:500},{id:'PI',unit:'%',label:'k.PI',min:0,max:500},{id:'np',type:'check',label:'f.np'},{id:'org',type:'check',label:'f.organic'}],tables:[],
 calc(d){const R={errors:[],warns:[],kpis:[],tables:[],interp:[],eqs:[]};
  const a={G:N(d.f.G),S:N(d.f.S),F:N(d.f.F),Cu:N(d.f.Cu),Cc:N(d.f.Cc),LL:N(d.f.LL),PI:N(d.f.PI),np:!!d.f.np,org:!!d.f.org};if(a.np)a.PI=0;
  if(ok(a.G)&&ok(a.S)&&Math.abs(a.G+a.S+a.F-100)>1)R.warns.push(E('warn.sum100'));
  const r=uscsCalc(a);if(r.err){R.errors.push(r.err);return R}
  R.warns.push(...r.warn);
  R.kpis=[{k:'k.uscs',txt:r.sym,hi:1}];R.interp.push(E('i.uscsName',{sym:r.sym,q:r.qual||''}));R.interp.push(E('i.uscsNote'));R.sum={sym:r.sym};
  R.eqs=['F ≥ 50 % → fine-grained (A-line: PI = 0.73 (LL − 20))','F < 50 % → G if gravel > sand, else S','F < 5 %: GW/GP, SW/SP ; 5–12 %: dual ; > 12 %: GM/GC, SM/SC','Well graded: gravel Cu ≥ 4, sand Cu ≥ 6, and 1 ≤ Cc ≤ 3'];
  return R}};
function aashtoCalc(p10,p40,p200,LL,PI,np){
  if(np){PI=0;if(!ok(LL))LL=0}
  let g;
  if(p10<=50&&p40<=30&&p200<=15&&PI<=6)g='A-1-a';
  else if(p40<=50&&p200<=25&&PI<=6)g='A-1-b';
  else if(p40>=51&&p200<=10&&PI===0)g='A-3';
  else if(p200<=35){g=LL<=40?(PI<=10?'A-2-4':'A-2-6'):(PI<=10?'A-2-5':'A-2-7')}
  else{if(LL<=40)g=PI<=10?'A-4':'A-6';else if(PI<=10)g='A-5';else g=PI<=LL-30?'A-7-5':'A-7-6'}
  let GI;const F=p200;
  if(['A-1-a','A-1-b','A-2-4','A-2-5','A-3'].includes(g))GI=0;
  else if(g==='A-2-6'||g==='A-2-7')GI=0.01*(F-15)*(PI-10);
  else GI=(F-35)*(0.2+0.005*(LL-40))+0.01*(F-15)*(PI-10);
  return {g,GI:Math.max(0,Math.round(GI))};
}
MH.aashtoCalc=aashtoCalc;
MH.tests.aashto={id:'aashto',std:'AASHTO M 145',edition:'M 145-91 (2008)',link:1,
 fields:[{id:'p10',unit:'%',label:'f.p10',req:1,min:0,max:100},{id:'p40',unit:'%',label:'f.p40',req:1,min:0,max:100},{id:'p200',unit:'%',label:'f.p200',req:1,min:0,max:100},{id:'LL',unit:'%',label:'k.LL',min:0,max:500},{id:'PI',unit:'%',label:'k.PI',min:0,max:500},{id:'np',type:'check',label:'f.np'}],tables:[],
 calc(d){const R={errors:[],warns:[],kpis:[],tables:[],interp:[],eqs:[]};const np=!!d.f.np,LL=N(d.f.LL),PI=N(d.f.PI);
  if(!np&&(!ok(LL)||!ok(PI))){R.errors.push(E('err.needLLPI'));return R}
  const p10=N(d.f.p10),p40=N(d.f.p40),p200=N(d.f.p200);if(p40>p10||p200>p40)R.warns.push(E('warn.passOrder'));
  const r=aashtoCalc(p10,p40,p200,LL,PI,np);
  R.kpis=[{k:'k.group',txt:r.g,hi:1},{k:'k.GI',v:r.GI,dec:0,hi:1}];R.interp.push(E('i.aashto',{g:r.g,gi:r.GI}));R.interp.push(E('i.aashtoNote'));R.sum={g:r.g,GI:r.GI};
  R.eqs=['GI = (F − 35)[0.2 + 0.005(LL − 40)] + 0.01(F − 15)(PI − 10)','A-2-6, A-2-7: GI = 0.01(F − 15)(PI − 10) ; negative GI = 0'];
  return R}};
MH.uscsCalc=uscsCalc;
MH.order=['sieve','hydrometer','atterberg','proctor','cbr','sandcone','gs','uscs','aashto'];
if(typeof module!=='undefined')module.exports=MH;else root.MH=MH;
})(typeof window!=='undefined'?window:globalThis);
