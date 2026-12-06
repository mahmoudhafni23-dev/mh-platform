/* MH Materials Platform - engine (no DOM). Tools are registered with MH.def(). */
(function(root){
const MHI=root.MHI||require('./i18n.js');
const MH={tests:{},order:[],groups:[],MHI};
const AR='٠١٢٣٤٥٦٧٨٩';
const N=v=>{if(typeof v==='number')return isFinite(v)?v:NaN;v=String(v==null?'':v).replace(/[٠-٩]/g,d=>AR.indexOf(d)).replace(/٫/g,'.').replace(/,/g,'.').trim();if(v==='')return NaN;const x=Number(v);return isFinite(x)?x:NaN};
const ok=x=>typeof x==='number'&&isFinite(x);
const blank=v=>String(v==null?'':v).trim()==='';
MH.N=N;MH.ok=ok;MH.blank=blank;
/* ---- bilingual keys (cached) ---- */
const cache={};
const L=(ar,en)=>{const c=ar+'\u0001'+en;return cache[c]||(cache[c]=MHI.L(ar,en))};
MH.L=L;
const E=(k,p)=>({k,p:p||{}});
/* ---- helpers ---- */
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const sd=a=>{if(a.length<2)return NaN;const m=mean(a);return Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/(a.length-1))};
const round=(x,n)=>{const f=Math.pow(10,n||0);return Math.round((x+Number.EPSILON*Math.sign(x))*f)/f};
MH.fx=(x,d)=>round(x,d).toFixed(d);
const roundTo=(x,step)=>Math.round(x/step+1e-9)*step;
const RHO=[[10,.99970],[11,.99961],[12,.99950],[13,.99938],[14,.99924],[15,.99910],[16,.99894],[17,.99878],[18,.99860],[19,.99841],[20,.99821],[21,.99799],[22,.99777],[23,.99754],[24,.99730],[25,.99705],[26,.99679],[27,.99652],[28,.99624],[29,.99595],[30,.99565],[31,.99534],[32,.99503],[33,.99470],[34,.99437],[35,.99403]];
function lin(tab,x){if(x<tab[0][0]||x>tab[tab.length-1][0])return NaN;for(let i=0;i<tab.length-1;i++){const a=tab[i],b=tab[i+1];if(x>=a[0]&&x<=b[0])return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}return NaN}
MH.rhoW=T=>lin(RHO,T);MH.lin=lin;
MH.mean=mean;MH.sd=sd;MH.round=round;MH.roundTo=roundTo;
/* dates (UTC based, 'YYYY-MM-DD') */
const pdate=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||'').trim());if(!m)return NaN;return Date.UTC(+m[1],+m[2]-1,+m[3])};
const fdate=ms=>ok(ms)?new Date(ms).toISOString().slice(0,10):'—';
const DAY=86400000;
const ptime=s=>{const m=/^(\d{1,2}):(\d{2})/.exec(String(s||'').trim());return m?(+m[1])*60+(+m[2]):NaN};
const fmin=(m)=>{if(!ok(m))return '—';const h=Math.floor(m/60),mm=Math.round(m%60);return (h<10?'0':'')+h+':'+(mm<10?'0':'')+mm};
const dtime=(a,b)=>{const x=ptime(a),y=ptime(b);if(!ok(x)||!ok(y))return NaN;let d=y-x;if(d<0)d+=1440;return d}; // minutes, wraps midnight
MH.pdate=pdate;MH.fdate=fdate;MH.DAY=DAY;MH.ptime=ptime;MH.fmin=fmin;MH.dtime=dtime;
const todayMs=()=>{const n=new Date();return Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())};
MH.todayMs=todayMs;
const rowsOf=(d,id,cols)=>((d.t&&d.t[id])||[]).map((r,i)=>({i,raw:r,empty:cols.every(c=>blank(r[c]))}));
MH.rowsOf=rowsOf;
const nz=(raw,c)=>N(raw[c]);
MH.col=nz;
/* ---- result builder ---- */
function Res(){
  const R={errors:[],warns:[],kpis:[],tables:[],interp:[],eqs:[],steps:[],assume:[],checks:[],charts:[],srcs:[],sum:{}};
  R.src=(txt,tag)=>{R.srcs.push({txt,tag:tag||''});return R};
  R.err=(ar,en,p)=>{R.errors.push(E(L(ar,en),p));return R};
  R.warn=(ar,en,p)=>{R.warns.push(E(L(ar,en),p));return R};
  R.note=(ar,en,p)=>{R.interp.push(E(L(ar,en),p));return R};
  R.assumeT=(ar,en,p)=>{R.assume.push(E(L(ar,en),p));return R};
  R.eq=(...a)=>{a.forEach(x=>R.eqs.push(x));return R};
  R.step=(s)=>{R.steps.push(s);return R};
  R.kpi=(ar,en,v,u,dec,hi)=>{R.kpis.push({k:L(ar,en),v,u:u||'',dec:dec==null?2:dec,hi:hi?1:0});return R};
  R.kpiT=(ar,en,txt,hi)=>{R.kpis.push({k:L(ar,en),txt:String(txt),hi:hi?1:0});return R};
  R.tab=(ar,en,head,rows,dec)=>{R.tables.push({k:L(ar,en),head:head.map(h=>Array.isArray(h)?[L(h[0],h[1]),h[2]||'']:L(h,h)),rows,dec});return R};
  // acceptance check against project limits entered by the user (never preset)
  R.check=(ar,en,val,min,max,unit,dec)=>{
    const lo=N(min),hi=N(max);
    let st='—';
    if(ok(val)&&(ok(lo)||ok(hi)))st=((!ok(lo)||val>=lo-1e-9)&&(!ok(hi)||val<=hi+1e-9))?'PASS':'FAIL';
    R.checks.push([L(ar,en),ok(val)?round(val,dec==null?1:dec).toFixed(dec==null?1:dec):'—',ok(lo)?lo:'—',ok(hi)?hi:'—',unit||'',st]);
    return st};
  R.chartXY=(c)=>{R.chart=Object.assign({type:'xy'},c);return R};
  return R;
}
MH.Res=Res;
/* ---- tool definition ---- */
// field(id,[ar,en],unit,opts) ; col(id,[ar,en],unit,opts)
const f=(id,lab,unit,o)=>Object.assign({id,unit:unit||'-',label:L(lab[0],lab[1])},o||{});
const sel=(id,lab,opts,o)=>Object.assign({id,type:'select',unit:'-',label:L(lab[0],lab[1]),opts:opts.map(x=>[x[0],L(x[1],x[2])]),def:opts[0][0]},o||{});
const txt=(id,lab,o)=>Object.assign({id,type:'text',unit:'-',label:L(lab[0],lab[1])},o||{});
const tcol=(id,lab,o)=>Object.assign({id,type:'text',label:L(lab[0],lab[1])},o||{});
const ncol=(id,lab,unit,o)=>Object.assign({id,unit:unit||'-',label:L(lab[0],lab[1])},o||{});
const scol=(id,lab,opts,o)=>Object.assign({id,type:'select',label:L(lab[0],lab[1]),opts:opts.map(x=>[x[0],L(x[1],x[2])])},o||{});
MH.f=f;MH.sel=sel;MH.txt=txt;MH.tcol=tcol;MH.ncol=ncol;MH.scol=scol;
MH.def=function(o){
  const T={id:o.id,grp:o.grp,std:o.std,edition:o.ed,fields:o.fields||[],tables:(o.tables||[]).map(t=>({id:t.id,label:L(t.title[0],t.title[1]),cols:t.cols,rows:t.rows==null?3:t.rows,add:t.add===0?0:1,when:t.when})),calc:o.calc,ex:o.ex,
    name:o.name,desc:o.desc,about:o.about,steps:o.steps,verify:o.verify||'',kind:o.kind||'calc',link:o.link};
  MH.tests[o.id]=T;MH.order.push(o.id);
  let g=MH.groups.find(x=>x.id===o.grp);if(!g){return T}
  g.tools.push(o.id);return T;
};
MH.group=(id,name,mod)=>{MH.groups.push({id,name,mod,tools:[]})};
MH.link=()=>[]; // replaced by the UI: (project,sample) -> saved records
/* ---- run: validation + calc ---- */
MH.run=function(id,d0,meta){
  const t=MH.tests[id],d={f:Object.assign({},d0.f||{}),t:d0.t||{}};
  t.fields.forEach(x=>{if(blank(d.f[x.id])&&x.def!==undefined&&x.req!==2)d.f[x.id]=x.def});
  const errs=[];
  const skip=ty=>ty==='select'||ty==='check'||ty==='text'||ty==='date'||ty==='time'||ty==='area';
  t.fields.forEach(x=>{const v=d.f[x.id];
    if(skip(x.type))return;
    if(blank(v)){if(x.req===1)errs.push(E(L('الحقل مطلوب: {f}','Required: {f}'),{f:MHI.tr('ar',x.label)+' / '+MHI.tr('en',x.label)}));return}
    const n=N(v);if(!ok(n)){errs.push(E(L('قيمة غير رقمية في {f}','Not a number: {f}'),{f:MHI.tr('ar',x.label)}));return}
    if(x.pos&&n<=0)errs.push(E(L('{f} يجب أن يكون أكبر من صفر','{f} must be greater than zero'),{f:MHI.tr('ar',x.label)}));else if(x.min!==undefined&&n<x.min)errs.push(E(L('{f} أقل من {v}','{f} is below {v}'),{f:MHI.tr('ar',x.label),v:x.min}));
    if(x.max!==undefined&&n>x.max)errs.push(E(L('{f} أكبر من {v}','{f} is above {v}'),{f:MHI.tr('ar',x.label),v:x.max}))});
  t.tables.forEach(tb=>{if(tb.when&&Object.keys(tb.when).some(k=>d.f[k]!==tb.when[k]))return;
    (d.t[tb.id]||[]).forEach((r,i)=>{tb.cols.forEach(c=>{if(skip(c.type))return;const v=r[c.id];if(blank(v))return;const n=N(v);
      if(!ok(n))errs.push(E(L('الصف {row}: قيمة غير رقمية في {c}','Row {row}: not a number in {c}'),{row:i+1,c:MHI.tr('ar',c.label)}));
      else{if(c.min!==undefined&&n<c.min)errs.push(E(L('الصف {row}: {c} أقل من {v}','Row {row}: {c} is below {v}'),{row:i+1,c:MHI.tr('ar',c.label),v:c.min}));if(c.max!==undefined&&n>c.max)errs.push(E(L('الصف {row}: {c} أكبر من {v}','Row {row}: {c} is above {v}'),{row:i+1,c:MHI.tr('ar',c.label),v:c.max}))}})})});
  if(errs.length)return {errors:errs,warns:[],kpis:[],tables:[],interp:[],eqs:[],steps:[],assume:[],checks:[],srcs:[],invalid:1};
  const R=Res();try{t.calc(d,R,meta||{})}catch(e){R.err('تعذّر إتمام الحساب لهذه المدخلات (قيمة غير متوقعة). راجع القيم المُدخلة.','The calculation could not be completed for these inputs (unexpected value). Check the entered values.')}R.data=d;
  if(R.checks.length&&!R.tables.some(x=>x.checks)){R.tables.push({k:L('مقارنة بحدود المشروع (قبول)','Comparison with project limits (acceptance)'),checks:1,head:[L('البند','Item'),L('القيمة','Value'),L('الحد الأدنى','Min'),L('الحد الأقصى','Max'),L('الوحدة','Unit'),L('الحالة','Status')],rows:R.checks,dec:[0,0,2,2,0,0]})}
  return R;
};
MH.E=E;
MH.qlimits=MH.qlimits||(()=>null);
if(typeof module!=='undefined')module.exports=MH;else root.MH=MH;
})(typeof window!=='undefined'?window:globalThis);
