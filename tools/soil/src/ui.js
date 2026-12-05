/* MH Soil Testing Platform - UI, storage, charts, reports */
(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const {N,ok}=MH;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='mh.soil.v1';
let store={projects:[],records:[],active:null,lang:'ar'};
let storeOK=true;
function load(){try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&Array.isArray(s.projects)&&Array.isArray(s.records))store=Object.assign(store,s)}catch(e){storeOK=false}}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(store));return true}catch(e){toast(t('ui.storage'));return false}}
const uid=()=>'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const lang=()=>store.lang==='en'?'en':'ar';
const t=(k,p)=>MHI.tr(lang(),k,p);
const fmt=(x,d)=>ok(x)?x.toFixed(d==null?1:d):'—';
const today=()=>new Date().toISOString().slice(0,10);
let view={n:'home'},CUR={},lastRes=null;
function toast(m){let e=$('#toast');if(!e){e=document.createElement('div');e.id='toast';e.className='toast noprint';document.body.appendChild(e)}e.textContent=m;e.classList.add('show');clearTimeout(e._h);e._h=setTimeout(()=>e.classList.remove('show'),2800)}
const msg=m=>t(m.k,m.p);

/* ---------- charts ---------- */
function chart(o){
  const W=o.w||640,H=o.h||340,m={l:58,r:16,t:16,b:46},iw=W-m.l-m.r,ih=H-m.t-m.b;
  const tx=v=>o.xlog?Math.log10(v):v,x0=tx(o.xmin),x1=tx(o.xmax);
  const X=v=>{let q=(tx(v)-x0)/(x1-x0);if(o.xrev)q=1-q;return m.l+q*iw},Y=v=>m.t+ih-(v-o.ymin)/(o.ymax-o.ymin)*ih;
  const cl=(v)=>Math.min(Math.max(v,o.ymin),o.ymax);
  let s='<svg viewBox="0 0 '+W+' '+H+'" class="chart" xmlns="http://www.w3.org/2000/svg">';
  (o.xticks||[]).forEach(v=>{s+='<line x1="'+X(v)+'" x2="'+X(v)+'" y1="'+m.t+'" y2="'+(m.t+ih)+'" stroke="var(--cgrid)"/><text x="'+X(v)+'" y="'+(H-28)+'" fill="var(--cmut)" font-size="11" text-anchor="middle">'+v+'</text>'});
  (o.yticks||[]).forEach(v=>{s+='<line y1="'+Y(v)+'" y2="'+Y(v)+'" x1="'+m.l+'" x2="'+(m.l+iw)+'" stroke="var(--cgrid)"/><text x="'+(m.l-6)+'" y="'+(Y(v)+4)+'" fill="var(--cmut)" font-size="11" text-anchor="end">'+(Math.round(v*1000)/1000)+'</text>'});
  s+='<rect x="'+m.l+'" y="'+m.t+'" width="'+iw+'" height="'+ih+'" fill="none" stroke="var(--cline)"/>';
  (o.series||[]).forEach(se=>{
    const pts=se.pts.filter(p=>ok(p[0])&&ok(p[1])&&p[0]>=o.xmin-1e-12&&p[0]<=o.xmax+1e-12);
    if(se.line!==false&&pts.length>1)s+='<polyline fill="none" stroke="'+se.color+'" stroke-width="'+(se.sw||2)+'"'+(se.dash?' stroke-dasharray="'+se.dash+'"':'')+' points="'+pts.map(p=>X(p[0]).toFixed(1)+','+Y(cl(p[1])).toFixed(1)).join(' ')+'"/>';
    if(se.dots)pts.forEach(p=>{s+='<circle cx="'+X(p[0]).toFixed(1)+'" cy="'+Y(cl(p[1])).toFixed(1)+'" r="'+(se.r||4)+'" fill="'+se.color+'"/>'});
    if(se.label&&pts.length){const p=pts[pts.length-1];s+='<text x="'+(X(p[0])-4)+'" y="'+(Y(cl(p[1]))-6)+'" fill="'+se.color+'" font-size="11" text-anchor="end">'+se.label+'</text>'}});
  (o.marks||[]).forEach(mk=>{if(!ok(mk.x)||!ok(mk.y))return;
    s+='<line x1="'+X(mk.x)+'" x2="'+X(mk.x)+'" y1="'+Y(mk.y)+'" y2="'+(m.t+ih)+'" stroke="'+mk.color+'" stroke-dasharray="4 3"/><line x1="'+m.l+'" x2="'+X(mk.x)+'" y1="'+Y(mk.y)+'" y2="'+Y(mk.y)+'" stroke="'+mk.color+'" stroke-dasharray="4 3"/><circle cx="'+X(mk.x)+'" cy="'+Y(mk.y)+'" r="5" fill="'+mk.color+'"/>';
    if(mk.label)s+='<text x="'+(X(mk.x)+6)+'" y="'+(Y(mk.y)-6)+'" fill="'+mk.color+'" font-size="11">'+mk.label+'</text>'});
  s+='<text x="'+(m.l+iw/2)+'" y="'+(H-8)+'" fill="var(--cmut)" font-size="12" text-anchor="middle">'+esc(o.xlabel)+'</text><text transform="translate(14,'+(m.t+ih/2)+') rotate(-90)" fill="var(--cmut)" font-size="12" text-anchor="middle">'+esc(o.ylabel)+'</text></svg>';
  return s;
}
const rng=(a,b,s)=>{const r=[];for(let x=Math.ceil(a/s-1e-9)*s;x<=b+1e-9;x+=s)r.push(Math.round(x*1e6)/1e6);return r};
function charts(testId,c){
  if(!c)return [];
  const out=[];
  if(c.type==='grad'){
    const xs=c.series[0].pts.map(p=>p[0]);const xmax=c.xmax||Math.max(100,Math.max(...xs)*1.5),xmin=c.xmin||Math.min(0.05,Math.min(...xs)/2);
    out.push({title:testId==='hydrometer'?'ch.hyd':'ch.grad',svg:chart({xlog:1,xrev:1,xmin,xmax,ymin:0,ymax:100,xticks:(c.tick||[]).filter(v=>v>=xmin&&v<=xmax),yticks:rng(0,100,10),xlabel:t('ax.dia'),ylabel:t('ax.pass'),
      series:c.series.map(s=>({pts:s.pts,color:s.color,dots:s.dots,r:3,line:true})),marks:(c.marks||[]).map((m,i)=>({x:m[0],y:m[1],color:'#35d07f',label:'D'+m[1]}))})});
  }else if(c.type==='proc'){
    const xs=c.pts.map(p=>p[0]),ys=c.pts.map(p=>p[1]);const xmin=Math.floor(Math.min(...xs)-2),xmax=Math.ceil(Math.max(...xs)+2);
    const ymin=Math.floor((Math.min(...ys)-0.08)*20)/20,ymax=Math.ceil((Math.max(...ys)+0.08)*20)/20;
    out.push({title:'ch.proc',svg:chart({xmin,xmax,ymin,ymax,xticks:rng(xmin,xmax,2),yticks:rng(ymin,ymax,0.05),xlabel:t('ax.w'),ylabel:t('ax.rd'),
      series:[{pts:c.zav.filter(p=>p[1]<=ymax),color:'#35d07f',dash:'6 4',label:'ZAV'},{pts:c.fit,color:'#C9A64B'},{pts:c.pts,color:'#F5F2E9',dots:1,line:false}],marks:c.mark?[{x:c.mark[0],y:c.mark[1],color:'#C9A64B'}]:[]})});
  }else if(c.type==='cbr'){
    const mx=Math.max(...c.pts.map(p=>p[0])),my=Math.max(...c.pts.map(p=>p[1]))*1.1||1;const step=my>20?5:my>8?2:my>3?1:0.5;
    const ser=[{pts:c.pts,color:'#F5F2E9',dots:1,r:3}];
    if(c.off>0&&c.tan){ser.push({pts:c.pts.map(p=>[p[0]-c.off,p[1]]),color:'#C9A64B',sw:2});ser.push({pts:[[c.tan.x0,0],[c.tan.x0+my/c.tan.s,my]],color:'#ff5d5d',dash:'5 4',sw:1.5})}
    out.push({title:'ch.cbr',svg:chart({xmin:0,xmax:Math.ceil(mx),ymin:0,ymax:Math.ceil(my/step)*step,xticks:rng(0,Math.ceil(mx),1),yticks:rng(0,Math.ceil(my/step)*step,step),xlabel:t('ax.pen'),ylabel:t('ax.load'),series:ser,
      marks:c.res.filter(r=>ok(r.L)).map(r=>({x:r.x,y:r.L,color:'#35d07f',label:r.x+' mm'}))})});
  }else if(c.type==='atter'){
    if(c.pts.length&&!c.np||c.fit){
      const yv=c.pts.map(p=>p[1]).concat(ok(c.LL)?[c.LL]:[]);const lo=Math.max(0,Math.floor((Math.min(...yv)-5)/5)*5),hi=Math.ceil((Math.max(...yv)+5)/5)*5;
      const line=c.fit?[[10,c.fit.a+c.fit.b],[100,c.fit.a+c.fit.b*2]]:[];
      out.push({title:'ch.flow',svg:chart({xlog:1,xmin:10,xmax:100,ymin:lo,ymax:hi,xticks:[10,15,20,25,30,40,50,70,100],yticks:rng(lo,hi,5),xlabel:t('ax.N'),ylabel:t('ax.w'),series:[{pts:line,color:'#C9A64B'},{pts:c.pts,color:'#F5F2E9',dots:1,line:false}],marks:ok(c.LL)?[{x:25,y:c.LL,color:'#35d07f',label:'LL'}]:[]})});
    }
    const pt=ok(c.LL)&&ok(c.PI)?[[Math.min(c.LL,100),Math.min(c.PI,60)]]:[];
    out.push({title:'ch.plast',svg:chart({xmin:0,xmax:100,ymin:0,ymax:60,xticks:rng(0,100,10),yticks:rng(0,60,10),xlabel:t('ax.LL'),ylabel:t('ax.PI'),
      series:[{pts:[[20,0],[100,58.4]],color:'#C9A64B',label:t('lg.A')},{pts:[[16,0],[16,7.2],[74.67,60]],color:'#999',dash:'5 4',label:t('lg.U')},{pts:[[50,0],[50,60]],color:'#666',dash:'2 3'},{pts:[[0,4],[25.48,4]],color:'#666',dash:'2 3'},{pts:[[0,7],[29.6,7]],color:'#666',dash:'2 3'},{pts:pt,color:'#35d07f',dots:1,line:false,r:6}]})});
  }
  return out;
}

/* ---------- results / tables ---------- */
function th(h){if(Array.isArray(h))return t(h[0])+(h[1]?' <small>('+esc(h[1])+')</small>':'');return t(h)}
function tableHTML(tb){
  let s='<div class="tw"><table class="calc"><tr>'+tb.head.map(h=>'<th>'+th(h)+'</th>').join('')+'</tr>';
  tb.rows.forEach(r=>{s+='<tr>'+r.map((c,i)=>{let v=c;if(typeof c==='number'&&isFinite(c))v=c.toFixed(tb.dec&&tb.dec[i]!=null?tb.dec[i]:2);else if(c==='PASS')return '<td class="ok">'+t('lg.pass')+'</td>';else if(c==='FAIL')return '<td class="bad">'+t('lg.fail')+'</td>';return '<td class="num">'+esc(v)+'</td>'}).join('')+'</tr>'});
  return s+'</table></div>';
}
function kpiHTML(k){const val=k.txt!=null?esc(k.txt):fmt(k.v,k.dec);return '<div class="kpi'+(k.hi?' y':'')+'"><span>'+esc(t(k.k,k.p))+'</span><b>'+val+'</b>'+(k.u&&k.txt==null?'<small>'+esc(k.u)+'</small>':'')+'</div>'}
function resultsHTML(testId,res,forReport){
  let s='';
  if(res.errors&&res.errors.length)return '<div class="card errs"><h2>'+t('ui.fixErrors')+'</h2><ul>'+res.errors.map(e=>'<li>'+esc(msg(e))+'</li>').join('')+'</ul></div>';
  if(res.warns&&res.warns.length)s+='<div class="card"><h2>'+t('sec.warn')+'</h2>'+res.warns.map(w=>'<div class="warn">'+esc(msg(w))+'</div>').join('')+'</div>';
  s+='<div class="card"><h2>'+t('sec.calc')+'</h2>'+res.tables.map(tb=>'<h3>'+t(tb.k)+'</h3>'+tableHTML(tb)).join('')+'</div>';
  s+='<div class="card"><h2>'+t('sec.results')+'</h2><div class="kpis">'+res.kpis.map(kpiHTML).join('')+'</div></div>';
  s+='<div class="card"><h2>'+t('sec.eq')+'</h2><ul class="eq">'+res.eqs.map(e=>'<li dir="ltr">'+esc(e)+'</li>').join('')+'</ul></div>';
  const ch=charts(testId,res.chart);
  if(ch.length)s+='<div class="card"><h2>'+t('sec.charts')+'</h2><div class="'+(ch.length>1?'two':'')+'">'+ch.map(c=>'<div><h3>'+t(c.title)+'</h3>'+c.svg+'</div>').join('')+'</div></div>';
  s+='<div class="card"><h2>'+t('sec.interp')+'</h2><ul>'+res.interp.map(e=>'<li>'+esc(msg(e))+'</li>').join('')+'</ul></div>';
  return s;
}
const summ=res=>(res.kpis||[]).filter(k=>k.hi).map(k=>t(k.k,k.p)+' '+(k.txt!=null?k.txt:fmt(k.v,k.dec)+(k.u?' '+k.u:''))).join(' · ');

/* ---------- test page ---------- */
function newCur(id){
  const T=MH.tests[id],d={f:{},t:{}};
  T.fields.forEach(f=>{if(f.def!==undefined)d.f[f.id]=f.def;else if(f.type==='select')d.f[f.id]=f.opts[0][0]});
  T.tables.forEach(tb=>{const rows=[];const n=Math.max(tb.rows||0,(tb.defRows||[]).length);for(let i=0;i<n;i++)rows.push(Object.assign({},(tb.defRows||[])[i]||{}));d.t[tb.id]=rows});
  const ap=store.projects.find(p=>p.id===store.active);
  return {id,meta:{project:ap?ap.name:'',client:ap?ap.client:'',contractor:ap?(ap.contractor||''):'',consultant:ap?(ap.consultant||''):'',sample:'',date:today(),loc:'',equip:'',tech:'',reviewer:'',approver:'',edition:T.edition,notes:''},d,recId:null,calc:false};
}
function draftSave(c){try{localStorage.setItem('mh.soil.draft.'+c.id,JSON.stringify({meta:c.meta,d:c.d,recId:c.recId}))}catch(e){}}
function getCur(id){
  if(!CUR[id]){CUR[id]=newCur(id);try{const dr=JSON.parse(localStorage.getItem('mh.soil.draft.'+id)||'null');if(dr&&dr.d){CUR[id].meta=Object.assign(CUR[id].meta,dr.meta);CUR[id].d=dr.d;CUR[id].recId=dr.recId;CUR[id].restored=1}}catch(e){}}
  return CUR[id];
}
function fieldHTML(T,f,c){
  const v=c.d.f[f.id]==null?'':c.d.f[f.id],lab=esc(t(f.label))+(f.unit&&f.unit!=='-'?' <i>('+esc(f.unit)+')</i>':'');
  if(f.type==='select')return '<label>'+lab+'<select data-f="'+f.id+'">'+f.opts.map(o=>'<option value="'+esc(o[0])+'"'+(o[0]===v?' selected':'')+'>'+esc(o[1])+'</option>').join('')+'</select></label>';
  if(f.type==='check')return '<label class="row"><input type="checkbox" data-f="'+f.id+'"'+(v?' checked':'')+'> '+lab+'</label>';
  return '<label>'+lab+'<input class="num" inputmode="decimal" data-f="'+f.id+'" value="'+esc(v)+'"></label>';
}
function tableInputHTML(T,tb,c){
  if(tb.when&&Object.keys(tb.when).some(k=>c.d.f[k]!==tb.when[k]))return '';
  const rows=c.d.t[tb.id];
  let s='<div class="card"><h2>'+t(tb.label)+'</h2><div class="tw"><table class="inp"><tr><th>#</th>'+tb.cols.map(col=>'<th>'+esc(t(col.label))+(col.unit&&col.unit!=='-'?' <small>('+esc(col.unit==='pen'?(c.d.f.pu||'mm'):col.unit==='load'?(c.d.f.lu||'kN'):col.unit)+')</small>':'')+'</th>').join('')+'<th></th></tr>';
  rows.forEach((r,i)=>{s+='<tr><td>'+(i+1)+'</td>'+tb.cols.map(col=>'<td><input '+(col.type==='text'?'':'class="num" inputmode="decimal" ')+'data-t="'+tb.id+':'+i+':'+col.id+'" value="'+esc(r[col.id]==null?'':r[col.id])+'"></td>').join('')+'<td><button class="btn sec sm" data-delrow="'+tb.id+':'+i+'">✕</button></td></tr>'});
  s+='</table></div>'+(tb.add?'<div class="row noprint"><button class="btn sec sm" data-addrow="'+tb.id+'">'+t('b.addRow')+'</button></div>':'')+'</div>';
  return s;
}
function inputsHTML(T,c){
  const fs=T.fields;let s='';
  if(fs.length)s+='<div class="card"><div class="grid">'+fs.map(f=>fieldHTML(T,f,c)).join('')+'</div></div>';
  s+=T.tables.map(tb=>tableInputHTML(T,tb,c)).join('');
  return s;
}
const IMPORTS={uscs:['sieve','atterberg'],aashto:['sieve','atterberg'],sandcone:['proctor'],cbr:['proctor'],hydrometer:['gs','sieve'],proctor:['gs']};
function metaHTML(c){
  const m=c.meta,inp=(k,l,ty,li)=>'<label>'+t(l)+'<input data-m="'+k+'"'+(ty?' type="'+ty+'"':'')+(li?' list="'+li+'"':'')+' value="'+esc(m[k])+'"></label>';
  const v2t=(ar,en)=>lang()==='en'?en:ar,inpV=(k,ar,en)=>'<label>'+v2t(ar,en)+'<input data-m="'+k+'" value="'+esc(m[k]||'')+'"></label>';
  return '<div class="card"><h2>'+t('sec.meta')+'</h2><div class="grid">'+inp('project','m.project','text','dl-proj')+inp('client','m.client')+inpV('contractor','المقاول','Contractor')+inpV('consultant','الاستشاري','Consultant')+inp('sample','m.sample','text','dl-samp')+inp('date','m.date','date')+inp('loc','m.location')+inpV('equip','الجهاز / المعدات','Equipment')+inp('tech','m.tech')+inp('reviewer','m.reviewer')+inpV('approver','المعتمد','Approver')+inp('edition','m.edition')+'</div>'+
   '<label style="margin-top:10px">'+t('m.notes')+'<textarea data-m="notes" rows="2">'+esc(m.notes)+'</textarea></label>'+
   '<datalist id="dl-proj">'+store.projects.map(p=>'<option value="'+esc(p.name)+'">').join('')+'</datalist><datalist id="dl-samp">'+sampleNames(m.project).map(x=>'<option value="'+esc(x)+'">').join('')+'</datalist></div>';
}
function sampleNames(pname){const p=store.projects.find(p=>p.name.toLowerCase()===String(pname).trim().toLowerCase());return p?p.samples.map(s=>s.no):[]}
function testPage(id){
  const T=MH.tests[id],c=getCur(id);
  let s='<div class="top"><div><h1>'+t('tn.'+id)+' <small>'+esc(T.std)+'</small></h1><p class="sub">'+t('td.'+id)+' · '+esc(T.edition)+'</p></div></div>';
  if(c.recId)s+='<div class="warn">'+t('ui.editing')+'</div>';
  s+='<details class="card" open><summary>'+t('sec.about')+' / '+t('sec.steps')+'</summary><p>'+t('tp.'+id)+'</p><ol>'+t('ts.'+id).split('|').map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol></details>';
  s+=metaHTML(c);
  s+='<div id="inputs">'+inputsHTML(T,c)+'</div>';
  s+='<div class="row noprint sticky"><button class="btn" id="bCalc">'+t('b.calc')+'</button><button class="btn sec" id="bReset">'+t('b.reset')+'</button><button class="btn sec" id="bSave">'+t('b.save')+'</button>'+(c.recId?'<button class="btn sec" id="bSaveNew">'+t('b.saveNew')+'</button>':'')+'<button class="btn sec" id="bPdf">'+t('b.pdf')+'</button><button class="btn sec" id="bEx">'+t('b.example')+'</button>'+(IMPORTS[id]?'<button class="btn sec" id="bImp">'+t('b.import')+'</button>':'')+'</div>';
  s+='<div id="res">'+(c.calc?'':'<div class="card note">'+t('ui.noResults')+'</div>')+'</div>';
  return s;
}
function recalc(){
  const id=view.id,c=getCur(id);c.calc=true;
  const res=MH.run(id,c.d);lastRes=res;
  $('#res').innerHTML=(c.sample?'<div class="warn">'+t('ui.sampleWarn')+': '+t('ui.sampleData')+'</div>':'')+resultsHTML(id,res);
}
function bindTest(){
  const id=view.id,T=MH.tests[id];
  const root=$('#main');
  root.oninput=root.onchange=e=>{
    const el=e.target,c=getCur(id);let rerender=false;
    if(el.dataset.f!==undefined){const fd=T.fields.find(f=>f.id===el.dataset.f);c.d.f[el.dataset.f]=el.type==='checkbox'?el.checked:el.value;if(e.type==='change'&&(el.tagName==='SELECT'||el.type==='checkbox')){rerender=true}}
    else if(el.dataset.t){const [tb,i,col]=el.dataset.t.split(':');c.d.t[tb][+i][col]=el.value}
    else if(el.dataset.m){c.meta[el.dataset.m]=el.value;if(el.dataset.m==='project'){const dl=$('#dl-samp');if(dl)dl.innerHTML=sampleNames(el.value).map(x=>'<option value="'+esc(x)+'">').join('')}}
    else return;
    c.sample=false;draftSave(c);
    if(rerender){$('#inputs').innerHTML=inputsHTML(T,c)}
    if(c.calc&&e.type==='input'&&(el.dataset.f!==undefined||el.dataset.t))recalc();
    if(rerender&&c.calc)recalc();
  };
  root.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;const c=getCur(id);
    if(b.dataset.addrow){c.d.t[b.dataset.addrow].push({});draftSave(c);$('#inputs').innerHTML=inputsHTML(T,c);if(c.calc)recalc()}
    else if(b.dataset.delrow){const [tb,i]=b.dataset.delrow.split(':');c.d.t[tb].splice(+i,1);draftSave(c);$('#inputs').innerHTML=inputsHTML(T,c);if(c.calc)recalc()}
    else if(b.id==='bCalc'){recalc();$('#res').scrollIntoView({behavior:'smooth'})}
    else if(b.id==='bReset'){if(confirm(t('ui.reset?'))){const old=c.meta;CUR[id]=newCur(id);CUR[id].meta=Object.assign(CUR[id].meta,{project:old.project,client:old.client,tech:old.tech,reviewer:old.reviewer});try{localStorage.removeItem('mh.soil.draft.'+id)}catch(e){}go('test',id)}}
    else if(b.id==='bSave')saveRecord(false);else if(b.id==='bSaveNew')saveRecord(true);
    else if(b.id==='bPdf')exportPdf();
    else if(b.id==='bEx'){CUR[id]=newCur(id);const ex=MH.examples[id]();CUR[id].d=ex.d;CUR[id].meta.sample='';CUR[id].sample=1;Object.assign(CUR[id].meta,ex.meta||{});draftSave(CUR[id]);go('test',id);recalc();toast(t('ui.sampleData'))}
    else if(b.id==='bImp')importLinked();
  };
}
/* ---------- save / records ---------- */
function saveRecord(asNew){
  const id=view.id,c=getCur(id);
  const res=MH.run(id,c.d);
  if(res.errors&&res.errors.length){recalc();toast(t('ui.fixErrors'));return}
  const pn=String(c.meta.project).trim(),sn=String(c.meta.sample).trim();
  if(!pn||!sn){toast(t('ui.needProject'));return}
  let p=store.projects.find(p=>p.name.toLowerCase()===pn.toLowerCase());
  if(!p){p={id:uid(),name:pn,client:c.meta.client||'',loc:'',samples:[],created:Date.now()};store.projects.push(p)}
  else if(!p.client&&c.meta.client)p.client=c.meta.client;
  let sm=p.samples.find(s=>s.no.toLowerCase()===sn.toLowerCase());
  if(!sm){sm={id:uid(),no:sn,desc:c.meta.loc||''};p.samples.push(sm)}
  store.active=p.id;
  let rec=!asNew&&c.recId?store.records.find(r=>r.id===c.recId):null;
  const data={f:JSON.parse(JSON.stringify(c.d.f)),t:JSON.parse(JSON.stringify(c.d.t))};
  if(rec){Object.assign(rec,{projectId:p.id,sampleId:sm.id,meta:Object.assign({},c.meta),data,summary:summ(res),updated:Date.now()})}
  else{rec={id:uid(),projectId:p.id,sampleId:sm.id,test:id,meta:Object.assign({},c.meta),data,summary:summ(res),created:Date.now(),updated:Date.now()};store.records.push(rec)}
  c.recId=rec.id;draftSave(c);
  if(persist()){toast(t('ui.saved'));go('test',id)}
}
function openRecord(rid){
  const r=store.records.find(x=>x.id===rid);if(!r)return;
  CUR[r.test]={id:r.test,meta:Object.assign({},r.meta),d:JSON.parse(JSON.stringify(r.data)),recId:r.id,calc:true};
  draftSave(CUR[r.test]);go('test',r.test);recalc();
}
function recSum(r){try{return MH.run(r.test,r.data)}catch(e){return null}}
function importLinked(){
  const id=view.id,c=getCur(id),srcs=IMPORTS[id];
  const p=store.projects.find(p=>p.name.toLowerCase()===String(c.meta.project).trim().toLowerCase());
  const sm=p&&p.samples.find(s=>s.no.toLowerCase()===String(c.meta.sample).trim().toLowerCase());
  const recs=sm?store.records.filter(r=>r.sampleId===sm.id&&srcs.includes(r.test)).sort((a,b)=>a.updated-b.updated):[];
  let n=0;
  recs.forEach(r=>{const res=recSum(r);if(!res||!res.sum)return;const S=res.sum,f=c.d.f,set=(k,v)=>{if(ok(v)){f[k]=String(Math.round(v*10000)/10000);n++}};
    if(r.test==='sieve'){if(id==='uscs'){set('G',S.gravel);set('S',S.sand);set('F',S.fines);set('Cu',S.Cu);set('Cc',S.Cc)}if(id==='aashto'){set('p10',S.P2);set('p40',S.P0425);set('p200',S.fines)}if(id==='hydrometer')set('n10',S.P2)}
    if(r.test==='atterberg'&&(id==='uscs'||id==='aashto')){if(S.NP){f.np=true;f.LL=S.LL!=null&&ok(S.LL)?String(Math.round(S.LL*10)/10):'';f.PI=''}else{f.np=false;set('LL',S.LL);set('PI',S.PI)}}
    if(r.test==='proctor'){set('mdd',S.MDD);if(id==='sandcone')set('omc',S.OMC)}
    if(r.test==='gs'){if(id==='hydrometer')set('Gs',S.Gs);if(id==='proctor')set('Gs',S.Gs)}});
  if(!n){toast(t('ui.noImport'));return}
  draftSave(c);toast(t('ui.imported')+' ('+n+')');go('test',id);if(c.calc)recalc();
}

/* ---------- reports ---------- */
const v2tR=(ar,en)=>lang()==='en'?en:ar;
function reportHTML(id,meta,d,res){
  const T=MH.tests[id];
  const v2t=v2tR;
  const rno='MH-'+String(meta.date||today()).replace(/-/g,'')+'-'+String(meta.sample||'X')+'-'+String(id).toUpperCase().replace(/[^A-Z0-9]/g,'');
  let s='<div class="rpt"><div class="rhead"><img class="rlogo" src="../../media/logo.jpg" alt="MH"><div class="rlab"><b>'+v2t('معمل محمود حفني','Mahmoud Hefny Lab')+'</b><small>MAHMOUD HEFNY PLATFORM &middot; ENGINEERING &amp; MATERIALS TESTING</small></div><div class="rno"><b>'+t('rp.title')+'</b><br>'+v2t('رقم التقرير','Report No.')+': <span dir="ltr">'+esc(rno)+'</span><br>'+v2t('تاريخ الإصدار','Issue date')+': <span dir="ltr">'+today()+'</span></div></div>';
  s+='<h1 class="rt">'+t('rp.title')+': '+t('tn.'+id)+'</h1>';
  const mr=(a,b)=>'<th class="l">'+t(a)+'</th><td class="l">'+esc(meta[b]||'—')+'</td>';
  const mrv=(ar,en,b)=>'<th class="l">'+v2t(ar,en)+'</th><td class="l">'+esc(meta[b]||'—')+'</td>';
  s+='<table class="meta"><tr>'+mr('m.project','project')+mr('m.client','client')+'</tr><tr>'+mrv('المقاول','Contractor','contractor')+mrv('الاستشاري','Consultant','consultant')+'</tr><tr>'+mr('m.sample','sample')+mr('m.date','date')+'</tr><tr>'+mr('m.location','loc')+'<th class="l">'+t('m.std')+'</th><td class="l" dir="ltr">'+esc(T.std)+'</td></tr><tr><th class="l">'+t('m.edition')+'</th><td class="l" dir="ltr">'+esc(meta.edition||T.edition)+'</td>'+mrv('الجهاز / المعدات','Equipment','equip')+'</tr></table>';
  s+='<h2>'+t('sec.data')+'</h2>';
  const fl=T.fields.filter(f=>d.f[f.id]!==''&&d.f[f.id]!=null&&d.f[f.id]!==false).map(f=>{let v=d.f[f.id];if(f.type==='select'){const o=f.opts.find(o=>o[0]===v);v=o?o[1]:v}if(f.type==='check')v='✓';return '<tr><th class="l">'+esc(t(f.label))+'</th><td class="num l">'+esc(v)+(f.unit&&f.unit!=='-'&&f.type!=='select'?' '+esc(f.unit):'')+'</td></tr>'}).join('');
  if(fl)s+='<table class="meta">'+fl+'</table>';
  T.tables.forEach(tb=>{if(tb.when&&Object.keys(tb.when).some(k=>d.f[k]!==tb.when[k]))return;const rows=(d.t[tb.id]||[]).filter(r=>tb.cols.some(c=>String(r[c.id]||'').trim()!==''));if(!rows.length)return;
    s+='<h3>'+t(tb.label)+'</h3><table class="calc"><tr><th>#</th>'+tb.cols.map(c=>'<th>'+esc(t(c.label))+'</th>').join('')+'</tr>'+rows.map((r,i)=>'<tr><td>'+(i+1)+'</td>'+tb.cols.map(c=>'<td class="num">'+esc(r[c.id]==null?'':r[c.id])+'</td>').join('')+'</tr>').join('')+'</table>'});
  if(res.errors&&res.errors.length)s+='<div class="warn">'+res.errors.map(e=>esc(msg(e))).join('<br>')+'</div>';
  else{s+=resultsHTML(id,res,true).replace(/<div class="card/g,'<div class="rcard');
   if(!res.tables.some(x=>x.checks))s+='<div class="rna">'+v2t('معايير القبول: غير منطبقة — لا توجد حدود قبول معيارية لهذا الاختبار في الأداة؛ تُعرض النتائج دون حكم قبول.','Acceptance criteria: not applicable - no standard acceptance limits exist for this test in the tool; results are shown without an acceptance verdict.')+'</div>'}
  s+='<h2>'+t('sec.notes')+'</h2><div class="notes">'+(meta.notes?esc(meta.notes):'&mdash;')+'</div>';
  s+='<table class="sig"><tr><th class="l">'+v2t('أعدّه','Prepared by')+': '+esc(meta.tech||'')+'</th><th class="l">'+t('rp.rev')+': '+esc(meta.reviewer||'')+'</th><th class="l">'+v2t('اعتمدَه','Approved by')+': '+esc(meta.approver||'')+'</th></tr><tr><td>'+t('rp.sig')+':<br><br></td><td>'+t('rp.sig')+':<br><br></td><td>'+t('rp.sig')+':<br><br></td></tr></table>';
  s+='<div class="rfoot"><span>'+t('rp.disc')+'</span><span dir="ltr">'+esc(rno)+'</span></div></div>';
  return s;
}
function showReport(html,title){
  let o=$('#rep');if(!o){o=document.createElement('div');o.id='rep';document.body.appendChild(o)}
  o.className='overlay';o.innerHTML='<div class="rbar noprint"><button class="btn" id="rPrint">'+t('b.print')+'</button><button class="btn sec" id="rClose">'+t('b.close')+'</button></div><div id="reportBody" dir="'+(lang()==='ar'?'rtl':'ltr')+'">'+html+'</div>';
  document.body.classList.add('rep-open');const ot=document.title;document.title=title||ot;
  const close=()=>{o.className='';o.innerHTML='';document.body.classList.remove('rep-open');document.title=ot};
  $('#rClose').onclick=close;$('#rPrint').onclick=()=>window.print();
  o.scrollTop=0;
}
function exportPdf(){
  const id=view.id,c=getCur(id),res=MH.run(id,c.d);
  if(res.errors&&res.errors.length){recalc();toast(t('ui.fixErrors'));return}
  showReport(reportHTML(id,c.meta,c.d,res),'MH-'+id+'-'+(c.meta.sample||'report'));
}
function recReport(rid){const r=store.records.find(x=>x.id===rid);if(!r)return;const res=MH.run(r.test,r.data);showReport(reportHTML(r.test,r.meta,r.data,res),'MH-'+r.test+'-'+r.meta.sample)}
function projectFile(pid){
  const p=store.projects.find(x=>x.id===pid);if(!p)return;
  const recs=store.records.filter(r=>r.projectId===pid).sort((a,b)=>{const sa=(p.samples.find(s=>s.id===a.sampleId)||{}).no||'',sb=(p.samples.find(s=>s.id===b.sampleId)||{}).no||'';return sa.localeCompare(sb,undefined,{numeric:true})||MH.order.indexOf(a.test)-MH.order.indexOf(b.test)});
  let s='<div class="rpt"><div class="rhead"><div><b style="font-size:20px">'+esc(t('app.name'))+'</b><div class="note">'+esc(t('app.by'))+'</div></div><div class="logo">MH</div></div><h1 class="rt">'+t('ui.projFileTitle')+': '+esc(p.name)+'</h1>'+
   '<table class="meta"><tr><th class="l">'+t('ui.pName')+'</th><td class="l">'+esc(p.name)+'</td><th class="l">'+t('ui.pClient')+'</th><td class="l">'+esc(p.client||'—')+'</td></tr><tr><th class="l">'+t('ui.pLoc')+'</th><td class="l">'+esc(p.loc||'—')+'</td><th class="l">'+t('m.date')+'</th><td class="l">'+today()+'</td></tr></table><h2>'+t('ui.contents')+'</h2>'+
   '<table class="calc"><tr><th>'+t('ui.sample')+'</th><th>'+t('ui.test')+'</th><th>'+t('ui.result')+'</th><th>'+t('m.date')+'</th></tr>'+recs.map(r=>{const sm=p.samples.find(s=>s.id===r.sampleId);return '<tr><td>'+esc(sm?sm.no:'')+'</td><td>'+t('tn.'+r.test)+'</td><td>'+esc(r.summary)+'</td><td>'+esc(r.meta.date||'')+'</td></tr>'}).join('')+'</table><p class="note">'+t('rp.disc')+'</p></div>';
  recs.forEach(r=>{const res=MH.run(r.test,r.data);s+='<div class="pb"></div>'+reportHTML(r.test,r.meta,r.data,res)});
  showReport(s,'MH-project-'+p.name);
}

/* ---------- projects page ---------- */
let psearch='';
function projectsPage(){
  let s='<div class="top"><div><h1>'+t('nav.projects')+'</h1></div><div class="row noprint"><button class="btn" id="pNew">'+t('b.new')+'</button><button class="btn sec" id="pExp">'+t('b.export')+'</button><label class="btn sec fileb">'+t('b.importFile')+'<input type="file" id="pImp" accept="application/json" hidden></label></div></div>';
  s+='<div class="card"><input id="psearch" placeholder="'+esc(t('ui.search'))+'" value="'+esc(psearch)+'"></div><div id="plist">'+projectsList()+'</div>';
  return s;
}
function projectsList(){
  const q=psearch.trim().toLowerCase();let s='';
  if(!store.projects.length)return '<div class="card note">'+t('ui.noProjects')+'</div>';
  const mp=store.projects.slice().sort((a,b)=>(b.id===store.active)-(a.id===store.active)||b.created-a.created);
  mp.forEach(p=>{
    let recs=store.records.filter(r=>r.projectId===p.id);
    const sname=r=>(p.samples.find(x=>x.id===r.sampleId)||{}).no||'';
    if(q){const pm=p.name.toLowerCase().includes(q);recs=recs.filter(r=>pm||sname(r).toLowerCase().includes(q));if(!recs.length&&!pm&&!p.samples.some(x=>x.no.toLowerCase().includes(q)))return}
    recs.sort((a,b)=>sname(a).localeCompare(sname(b),undefined,{numeric:true})||MH.order.indexOf(a.test)-MH.order.indexOf(b.test));
    s+='<div class="card"><div class="top"><h2>'+esc(p.name)+(p.id===store.active?' <span class="tag">'+t('ui.active')+'</span>':'')+' <small class="note">'+esc(p.client||'')+(p.loc?' · '+esc(p.loc):'')+'</small></h2><div class="row noprint">'+(p.id!==store.active?'<button class="btn sec sm" data-act="setact" data-id="'+p.id+'">'+t('ui.setActive')+'</button>':'')+'<button class="btn sec sm" data-act="peditp" data-id="'+p.id+'">'+t('b.edit')+'</button><button class="btn sec sm" data-act="pfile" data-id="'+p.id+'">'+t('b.projFile')+'</button><button class="btn sec sm" data-act="pdelp" data-id="'+p.id+'">'+t('b.del')+'</button></div></div>';
    s+='<h3>'+t('ui.samples')+' ('+p.samples.length+') <button class="btn sec sm" data-act="saddp" data-id="'+p.id+'">'+t('b.addSample')+'</button></h3><div class="chips">'+p.samples.map(x=>'<span class="chip">'+esc(x.no)+(x.desc?' <small>'+esc(x.desc)+'</small>':'')+' <a data-act="seds" data-id="'+p.id+'" data-s="'+x.id+'">✎</a></span>').join('')+'</div>';
    s+='<h3>'+t('ui.records')+' ('+recs.length+')</h3>';
    if(!recs.length)s+='<p class="note">'+t('ui.noRecords')+'</p>';
    else s+='<div class="tw"><table class="calc"><tr><th>'+t('ui.sample')+'</th><th>'+t('ui.test')+'</th><th>'+t('ui.result')+'</th><th>'+t('ui.updated')+'</th><th></th></tr>'+recs.map(r=>'<tr><td>'+esc(sname(r))+'</td><td class="l">'+t('tn.'+r.test)+'</td><td class="l">'+esc(r.summary)+'</td><td class="num">'+new Date(r.updated).toISOString().slice(0,16).replace('T',' ')+'</td><td class="acts"><button class="btn sec sm" data-act="ropen" data-id="'+r.id+'">'+t('b.open')+'</button><button class="btn sec sm" data-act="rrep" data-id="'+r.id+'">'+t('b.report')+'</button><button class="btn sec sm" data-act="rdel" data-id="'+r.id+'">'+t('b.del')+'</button></td></tr>').join('')+'</table></div>';
    s+='</div>';
  });
  return s||'<div class="card note">'+t('ui.noRecords')+'</div>';
}
function modal(title,fields,onOk){
  let o=$('#modal');if(!o){o=document.createElement('div');o.id='modal';document.body.appendChild(o)}
  o.className='overlay m';o.innerHTML='<form class="card mbox"><h2>'+esc(title)+'</h2>'+fields.map(f=>'<label>'+esc(f[1])+'<input name="'+f[0]+'" value="'+esc(f[2]||'')+'"></label>').join('')+'<div class="row"><button class="btn" type="submit">'+t('b.ok')+'</button><button class="btn sec" type="button" id="mx">'+t('b.cancel')+'</button></div></form>';
  const close=()=>{o.className='';o.innerHTML=''};
  $('#mx').onclick=close;$('.mbox input').focus();
  $('.mbox').onsubmit=e=>{e.preventDefault();const v={};fields.forEach(f=>v[f[0]]=$('[name='+f[0]+']',o).value.trim());if(onOk(v)!==false)close()};
}
function bindProjects(){
  $('#psearch').oninput=e=>{psearch=e.target.value;$('#plist').innerHTML=projectsList()};
  $('#pNew').onclick=()=>modal(t('b.new'),[['name',t('ui.pName')],['client',t('ui.pClient')],['loc',t('ui.pLoc')]],v=>{if(!v.name)return false;const p={id:uid(),name:v.name,client:v.client,loc:v.loc,samples:[],created:Date.now()};store.projects.push(p);store.active=p.id;persist();go('projects')});
  $('#pExp').onclick=()=>{const b=new Blob([JSON.stringify(store,null,1)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='mh-soil-backup-'+today()+'.json';document.body.appendChild(a);a.click();a.remove()};
  $('#pImp').onchange=e=>{const f=e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{try{const j=JSON.parse(rd.result);if(!j||!Array.isArray(j.projects)||!Array.isArray(j.records)||!j.projects.every(p=>p&&p.id&&Array.isArray(p.samples))||!j.records.every(r=>r&&r.id&&r.test&&r.data))throw 0;
   const en=store.lang==='en',snap=()=>{try{localStorage.setItem(KEY+'.snap',JSON.stringify({ts:Date.now(),n:store.records.length,json:JSON.stringify(store)}))}catch(x){}};
   if(confirm(en?'Merge the backup into your current data? Nothing is deleted. OK = merge, Cancel = more options.':'دمج النسخة الاحتياطية مع بياناتك الحالية؟ لن يُحذف شيء. موافق = دمج، إلغاء = خيارات أخرى.')){snap();let nr=0;
    j.projects.forEach(p=>{const ex=store.projects.find(x=>x.id===p.id);if(!ex)store.projects.push(p);else p.samples.forEach(s=>{if(!ex.samples.some(x=>x.id===s.id))ex.samples.push(s)})});
    j.records.forEach(r=>{const ex=store.records.find(x=>x.id===r.id);if(!ex){store.records.push(r);nr++}else if((r.updated||0)>(ex.updated||0)){Object.assign(ex,r);nr++}});
    persist();toast(t('ui.backupOk')+' (+'+nr+')');go('projects')}
   else if(confirm(en?'Replace ALL current data with the backup? A safety copy of your current data is saved first. OK = replace, Cancel = do nothing.':'استبدال كل بياناتك الحالية بالنسخة الاحتياطية؟ تُحفظ نسخة أمان من بياناتك الحالية أولاً. موافق = استبدال، إلغاء = لا شيء.')){snap();store=Object.assign({lang:store.lang},j);persist();toast(t('ui.backupOk'));go('projects')}
  }catch(x){toast(t('ui.backupBad'))}};rd.readAsText(f)};
  $('#main').onclick=e=>{
    const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,id=b.dataset.id;
    const P=store.projects.find(x=>x.id===id);
    if(a==='setact'){store.active=id;persist();go('projects')}
    else if(a==='pfile')projectFile(id);
    else if(a==='pdelp'){if(confirm(t('ui.delP?'))){store.projects=store.projects.filter(x=>x.id!==id);store.records=store.records.filter(r=>r.projectId!==id);if(store.active===id)store.active=null;persist();go('projects')}}
    else if(a==='peditp')modal(t('b.edit'),[['name',t('ui.pName'),P.name],['client',t('ui.pClient'),P.client],['loc',t('ui.pLoc'),P.loc]],v=>{if(!v.name)return false;Object.assign(P,v);persist();go('projects')});
    else if(a==='saddp')modal(t('b.addSample'),[['no',t('ui.sNo')],['desc',t('ui.sDesc')]],v=>{if(!v.no)return false;if(P.samples.some(s=>s.no.toLowerCase()===v.no.toLowerCase())){toast(t('ui.dupSample'));return false}P.samples.push({id:uid(),no:v.no,desc:v.desc});persist();go('projects')});
    else if(a==='seds'){const S=P.samples.find(x=>x.id===b.dataset.s);modal(t('b.edit'),[['no',t('ui.sNo'),S.no],['desc',t('ui.sDesc'),S.desc]],v=>{if(!v.no)return false;if(P.samples.some(s=>s!==S&&s.no.toLowerCase()===v.no.toLowerCase())){toast(t('ui.dupSample'));return false}S.no=v.no;S.desc=v.desc;persist();go('projects')})}
    else if(a==='ropen')openRecord(id);
    else if(a==='rrep')recReport(id);
    else if(a==='rdel'){if(confirm(t('ui.del?'))){store.records=store.records.filter(r=>r.id!==id);persist();$('#plist').innerHTML=projectsList()}}
  };
}

/* ---------- home & shell ---------- */
function homePage(){
  const ap=store.projects.find(p=>p.id===store.active);
  let s='<div class="hero"><div class="logo big">MH</div><div><h1>'+t('home.title')+' <small>'+(lang()==='ar'?'Soil Testing Platform':'منصة اختبارات التربة')+'</small></h1><p class="sub">'+t('home.sub')+'</p></div></div>';
  s+='<div class="card"><b>'+t('home.proj')+':</b> '+(ap?esc(ap.name)+(ap.client?' · '+esc(ap.client):''):'<span class="note">'+t('home.noproj')+'</span>')+' <button class="btn sec sm" data-go="projects">'+t('nav.projects')+'</button></div>';
  s+='<div class="cards">'+MH.order.map(id=>{const T=MH.tests[id];return '<div class="tcard" data-go="test:'+id+'"><span class="code">'+esc(T.std.replace('ASTM ',''))+'</span><h3>'+t('tn.'+id)+'</h3><p>'+t('td.'+id)+'</p><small dir="ltr">'+esc(T.edition)+'</small><button class="btn sm">'+t('home.open')+'</button></div>'}).join('')+'</div>';
  s+='<p class="note">'+t('home.note')+'</p><p class="note">'+t('home.edition')+'</p>';
  return s;
}
const GROUPS=[['nav.g1',['sieve','hydrometer','atterberg']],['nav.g2',['proctor','cbr']],['nav.g3',['sandcone','gs']],['nav.g4',['uscs','aashto']]];
function shell(){
  const nav='<h6>'+t('nav.g0')+'</h6><button data-go="home"'+(view.n==='home'?' class="on"':'')+'>'+t('nav.home')+'</button><button data-go="projects"'+(view.n==='projects'?' class="on"':'')+'>'+t('nav.projects')+'</button>'+
   GROUPS.map(g=>'<h6>'+t(g[0])+'</h6>'+g[1].map(id=>'<button data-go="test:'+id+'"'+(view.n==='test'&&view.id===id?' class="on"':'')+'>'+t('tn.'+id).replace('اختبار ','')+' <span class="code">'+esc(MH.tests[id].std.replace('ASTM ','').replace('AASHTO ','').replace(/\/.*/,''))+'</span></button>').join('')).join('');
  document.documentElement.lang=lang();document.documentElement.dir=lang()==='ar'?'rtl':'ltr';
  document.title=t('app.name')+' | MH';
  $('#app').innerHTML='<aside class="noprint"><div class="brand"><div class="logo">MH</div><div><b>'+t('app.name')+'</b><small>'+(lang()==='ar'?'SOIL TESTING PLATFORM':'MH ENGINEERING')+'</small></div></div><div class="row" style="margin:0 0 10px"><button class="btn sec sm" id="bLang">'+t('lang')+'</button><a class="btn sec sm" href="../../#/tools">'+t('nav.back')+'</a></div><nav>'+nav+'</nav></aside><main id="main"></main>';
  $('#bLang').onclick=()=>{store.lang=lang()==='ar'?'en':'ar';persist();go(view.n,view.id,1)};
  $('aside').onclick=e=>{const b=e.target.closest('[data-go]');if(b)navTo(b.dataset.go)};
}
function navTo(x){if(x.startsWith('test:'))go('test',x.slice(5));else go(x)}
function go(n,id,keepScroll){
  view={n,id};shell();const m=$('#main');
  if(n==='home'){m.innerHTML=homePage();m.onclick=e=>{const b=e.target.closest('[data-go]');if(b)navTo(b.dataset.go)}}
  else if(n==='projects'){m.innerHTML=projectsPage();bindProjects()}
  else{m.innerHTML=testPage(id);bindTest();const c=getCur(id);if(c.restored){c.restored=0;toast(t('ui.draft'))}if(c.calc)recalc()}
  try{history.replaceState(null,'','#'+(n==='test'?'t='+id:n))}catch(e){}
  if(!keepScroll)window.scrollTo(0,0);
}
window.addEventListener('afterprint',()=>{});
load();
MH.ui={go,store:()=>store,rpt:{key:KEY,list:()=>store.records.map(r=>{const p=store.projects.find(x=>x.id===r.projectId)||{},s=(p.samples||[]).find(x=>x.id===r.sampleId)||{},T=MH.tests[r.test]||{};return {id:r.id,test:r.test,std:T.std||'',name:T.name||['',''],project:p.name||'',sample:s.no||'',date:(r.meta||{}).date||'',updated:r.updated||0}}),html:(rid,lg)=>{const r=store.records.find(x=>x.id===rid);if(!r)return null;const old=store.lang;store.lang=lg==='en'?'en':'ar';try{const res=MH.run(r.test,r.data);const m=r.meta||{},p=store.projects.find(x=>x.id===r.projectId)||{},s=(p.samples||[]).find(x=>x.id===r.sampleId)||{},T=MH.tests[r.test]||{};const pick={};['project','client','contractor','consultant','sample','date','loc','equip','tech','reviewer','approver','edition'].forEach(k=>{pick[k]=m[k]==null?'':String(m[k])});return {html:reportHTML(r.test,r.meta,r.data,res),title:'MH-'+r.test+'-'+(m.sample||''),meta:pick,test:r.test,std:T.std||'',name:T.name||['','']}}finally{store.lang=old}}}};
const h=location.hash.match(/t=(\w+)/),h2=location.hash.match(/p=(\w+)/);
const legacy={proctor:'proctor',sieve:'sieve',atter:'atterberg',uscs:'uscs',aashto:'aashto',field:'sandcone'};
if(h&&MH.tests[h[1]])go('test',h[1]);else if(h2&&legacy[h2[1]])go('test',legacy[h2[1]]);else if(location.hash==='#projects')go('projects');else go('home');
})();
