/* ================= overrides + new pages (materials platform) ================= */
const LG=()=>lang()==='en'?1:0;
const tn=id=>MH.tests[id].name[LG()],td=id=>MH.tests[id].desc[LG()],tp=id=>MH.tests[id].about[LG()],tsteps=id=>MH.tests[id].steps.map(x=>x[LG()]);
const tnk=id=>MH.tests[id]?tn(id):id;
const jc=o=>JSON.parse(JSON.stringify(o));
const nowHM=()=>{const d=new Date();return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)};
MH.qlimits=pn=>{if(!pn)return null;const p=store.projects.find(p=>p.name.toLowerCase()===String(pn).trim().toLowerCase());if(!p)return null;const rs=store.records.filter(r=>r.projectId===p.id&&r.test==='plimits'&&!r.supersededBy).sort((a,b)=>(b.updated||0)-(a.updated||0));return rs.length?rs[0].data:null};
MH.link=(pn,sn)=>{const p=store.projects.find(p=>p.name.toLowerCase()===String(pn||'').trim().toLowerCase());const sm=p&&p.samples.find(s=>s.no.toLowerCase()===String(sn||'').trim().toLowerCase());if(!sm)return [];return store.records.filter(r=>r.sampleId===sm.id&&MH.tests[r.test]).map(r=>({test:r.test,name:tnk(r.test),summary:r.summary,date:r.meta.date||''}))};

/* ---- tables / results ---- */
function cellHTML(c,tb,i){
  if(c&&typeof c==='object'&&c.k)return '<td>'+esc(t(c.k))+'</td>';
  if(typeof c==='number'&&isFinite(c))return '<td class="num">'+c.toFixed(tb.dec&&tb.dec[i]!=null?tb.dec[i]:2)+'</td>';
  if(c==='PASS')return '<td class="ok">'+t('lg.pass')+'</td>';
  if(c==='FAIL')return '<td class="bad">'+t('lg.fail')+'</td>';
  if(c==='DISCARD')return '<td class="bad">'+t('lg.discard')+'</td>';
  if(typeof c==='string'&&/^q\d+$/.test(c))return '<td>'+esc(t(c))+'</td>';
  return '<td class="num">'+esc(c)+'</td>';
}
function tableHTML(tb){
  let s='<div class="tw"><table class="calc"><tr>'+tb.head.map(h=>'<th>'+th(h)+'</th>').join('')+'</tr>';
  tb.rows.forEach(r=>{s+='<tr>'+r.map((c,i)=>cellHTML(c,tb,i)).join('')+'</tr>'});
  return s+'</table></div>';
}
function resultsHTML(testId,res,forReport){
  let s='';
  if(res.errors&&res.errors.length)return '<div class="card errs"><h2>'+t('ui.fixErrors')+'</h2><ul>'+res.errors.map(e=>'<li>'+esc(msg(e))+'</li>').join('')+'</ul></div>';
  if(res.warns&&res.warns.length)s+='<div class="card"><h2>'+t('sec.warn')+'</h2>'+res.warns.map(w=>'<div class="warn">'+esc(msg(w))+'</div>').join('')+'</div>';
  const plain=res.tables.filter(x=>!x.checks),chk=res.tables.filter(x=>x.checks);
  if(plain.length)s+='<div class="card"><h2>'+t('sec.calc')+'</h2>'+plain.map(tb=>'<h3>'+t(tb.k)+'</h3>'+tableHTML(tb)).join('')+'</div>';
  if(res.steps&&res.steps.length)s+='<div class="card"><h2>'+t('sec.stepcalc')+'</h2><ul class="eq steps" dir="ltr">'+res.steps.map(e=>'<li>'+esc(e)+'</li>').join('')+'</ul></div>';
  if(res.kpis.length)s+='<div class="card"><h2>'+t('sec.results')+'</h2><div class="kpis">'+res.kpis.map(kpiHTML).join('')+'</div></div>';
  if(res.eqs.length)s+='<div class="card"><h2>'+t('sec.eq')+'</h2><ul class="eq">'+res.eqs.map(e=>'<li dir="ltr">'+esc(e)+'</li>').join('')+'</ul></div>';
  if(res.srcs&&res.srcs.length)s+='<div class="card"><h2>'+t('sec.srcs')+'</h2><ul class="srcs">'+res.srcs.map(x=>'<li dir="ltr">'+esc(x.txt)+(x.tag?' <span class="note">['+esc(x.tag)+']</span>':'')+'</li>').join('')+'</ul><p class="note">'+t('ui.srcsNote')+'</p></div>';
  if(res.assume&&res.assume.length)s+='<div class="card"><h2>'+t('sec.assume')+'</h2><ul>'+res.assume.map(e=>'<li>'+esc(msg(e))+'</li>').join('')+'</ul></div>';
  const ch=charts(testId,res.chart);
  if(ch.length)s+='<div class="card"><h2>'+t('sec.charts')+'</h2><div class="'+(ch.length>1?'two':'')+'">'+ch.map(c=>'<div><h3>'+t(c.title)+'</h3>'+c.svg+'</div>').join('')+'</div></div>';
  if(chk.length)s+='<div class="card"><h2>'+t('sec.accept')+'</h2>'+chk.map(tb=>tableHTML(tb)).join('')+'<p class="note">'+t('ui.acceptNote')+'</p></div>';
  if(res.interp.length)s+='<div class="card"><h2>'+t('sec.interp')+'</h2><ul>'+res.interp.map(e=>'<li>'+esc(msg(e))+'</li>').join('')+'</ul></div>';
  return s;
}
/* ---- charts ---- */
function niceTicks(a,b,n){const sp=(b-a)||1,raw=sp/(n||6),p=Math.pow(10,Math.floor(Math.log10(raw))),m=raw/p,st=(m<1.5?1:m<3?2:m<7?5:10)*p;const r=[];for(let x=Math.ceil(a/st-1e-9)*st;x<=b+1e-9;x+=st)r.push(+(Math.round(x/st)*st).toPrecision(12));return {t:r,st}}
function xyOne(c){
  let xs=[],ys=[];c.series.forEach(se=>se.pts.forEach(p=>{if(ok(p[0])&&ok(p[1])){xs.push(p[0]);ys.push(p[1])}}));(c.hlines||[]).forEach(h=>ys.push(h.y));
  if(!xs.length)return null;
  let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  if(c.xint){x0=Math.floor(x0)-0.5;x1=Math.ceil(x1)+0.5}else{const pd=(x1-x0)*.08||1;x0-=pd;x1+=pd}
  const py=(y1-y0)*.12||Math.max(1,Math.abs(y1)*.1);y0-=py;y1+=py;if(c.ymin!=null)y0=Math.min(y0,c.ymin);
  const tx=niceTicks(x0,x1,c.xint?Math.min(10,x1-x0):7),ty=niceTicks(y0,y1,6);
  const series=c.series.map(s=>Object.assign({r:4},s)).concat((c.hlines||[]).map(h=>({pts:[[x0,h.y],[x1,h.y]],color:h.color,dash:h.dash,sw:1.5,line:true})));
  return {title:c.title,svg:chart({xmin:x0,xmax:x1,ymin:y0,ymax:y1,xticks:c.xint?tx.t.filter(v=>Number.isInteger(v)):tx.t,yticks:ty.t,xlabel:t(c.xl),ylabel:t(c.yl),series})};
}
function charts(testId,c){
  if(!c)return [];
  if(c.type==='grad'){
    const xs=c.series[0].pts.map(p=>p[0]);const xmax=c.xmax||Math.max(100,Math.max(...xs)*1.5),xmin=c.xmin||Math.min(0.05,Math.min(...xs)/2);
    return [{title:'ch.grad',svg:chart({xlog:1,xrev:1,xmin,xmax,ymin:0,ymax:100,xticks:(c.tick||[]).filter(v=>v>=xmin&&v<=xmax),yticks:rng(0,100,10),xlabel:t('ax.dia'),ylabel:t('ax.pass'),
      series:c.series.map(s=>({pts:s.pts,color:s.color,dots:s.dots,dash:s.dash,r:3,line:true})),marks:(c.marks||[]).map(m=>({x:m[0],y:m[1],color:'#35d07f',label:'D'+m[1]}))})}];
  }
  if(c.type==='xymulti')return (c.list||[]).map(xyOne).filter(Boolean);
  if(c.type!=='xy')return [];
  const one=xyOne(c);return one?[one]:[];
}
/* ---- fields ---- */
function fieldHTML(T,f,c){
  const v=c.d.f[f.id]==null?'':c.d.f[f.id],lab=esc(t(f.label))+(f.unit&&f.unit!=='-'?' <i>('+esc(f.unit)+')</i>':'');
  if(f.type==='select')return '<label>'+lab+'<select data-f="'+f.id+'">'+f.opts.map(o=>'<option value="'+esc(o[0])+'"'+(o[0]===v?' selected':'')+'>'+esc(t(o[1]))+'</option>').join('')+'</select></label>';
  if(f.type==='check')return '<label class="row"><input type="checkbox" data-f="'+f.id+'"'+(v?' checked':'')+'> '+lab+'</label>';
  if(f.type==='date'||f.type==='time')return '<label>'+lab+'<input type="'+f.type+'" data-f="'+f.id+'" value="'+esc(v)+'"></label>';
  if(f.type==='area')return '<label style="grid-column:1/-1">'+lab+'<textarea rows="2" data-f="'+f.id+'">'+esc(v)+'</textarea></label>';
  if(f.type==='text')return '<label>'+lab+'<input data-f="'+f.id+'" value="'+esc(v)+'"></label>';
  return '<label>'+lab+'<input class="num" inputmode="decimal" data-f="'+f.id+'" value="'+esc(v)+'"></label>';
}
function cellInput(tb,col,i,r){
  const v=r[col.id]==null?'':r[col.id],da='data-t="'+tb.id+':'+i+':'+col.id+'"';
  if(col.type==='select')return '<select '+da+'><option value=""></option>'+col.opts.map(o=>'<option value="'+esc(o[0])+'"'+(o[0]===v?' selected':'')+'>'+esc(t(o[1]))+'</option>').join('')+'</select>';
  if(col.type==='date'||col.type==='time')return '<input type="'+col.type+'" '+da+' value="'+esc(v)+'">';
  if(col.type==='text')return '<input '+da+' value="'+esc(v)+'">';
  return '<input class="num" inputmode="decimal" '+da+' value="'+esc(v)+'">';
}
function tableInputHTML(T,tb,c){
  if(tb.when&&Object.keys(tb.when).some(k=>c.d.f[k]!==tb.when[k]))return '';
  const rows=c.d.t[tb.id]||(c.d.t[tb.id]=[]);
  let s='<div class="card"><h2>'+t(tb.label)+'</h2><div class="tw"><table class="inp"><tr><th>#</th>'+tb.cols.map(col=>'<th>'+esc(t(col.label))+(col.unit&&col.unit!=='-'?' <small>('+esc(col.unit)+')</small>':'')+'</th>').join('')+'<th></th></tr>';
  rows.forEach((r,i)=>{s+='<tr><td>'+(i+1)+'</td>'+tb.cols.map(col=>'<td>'+cellInput(tb,col,i,r)+'</td>').join('')+'<td><button class="btn sec sm" data-delrow="'+tb.id+':'+i+'">✕</button></td></tr>'});
  s+='</table></div>'+(tb.add?'<div class="row noprint"><button class="btn sec sm" data-addrow="'+tb.id+'">'+t('b.addRow')+'</button></div>':'')+'</div>';
  return s;
}
/* ---- meta ---- */
const META=[['project','m.project','text','dl-proj'],['client','m.client'],['contractor','m.contractor'],['consultant','m.consultant'],['sample','m.sample','text','dl-samp'],['date','m.date','date'],['loc','m.location'],['equip','m.equip'],['tech','m.prepared'],['reviewer','m.reviewer'],['approver','m.approver'],['edition','m.edition']];
function newCur(id){
  const T=MH.tests[id],d={f:{},t:{}};
  T.fields.forEach(f=>{if(f.def!==undefined)d.f[f.id]=f.def;else if(f.type==='select')d.f[f.id]=f.opts[0][0]});
  T.tables.forEach(tb=>{const rows=[];for(let i=0;i<(tb.rows||0);i++)rows.push({});d.t[tb.id]=rows});
  const ap=store.projects.find(p=>p.id===store.active);
  return {id,meta:{project:ap?ap.name:'',client:ap?ap.client:'',contractor:ap?ap.contractor||'':'',consultant:ap?ap.consultant||'':'',sample:'',date:today(),loc:'',equip:'',tech:'',reviewer:'',approver:'',edition:T.edition,notes:''},d,recId:null,calc:false};
}
function metaHTML(c){
  const m=c.meta,inp=(k,l,ty,li)=>'<label>'+t(l)+'<input data-m="'+k+'"'+(ty?' type="'+ty+'"':'')+(li?' list="'+li+'"':'')+' value="'+esc(m[k])+'"></label>';
  return '<div class="card"><h2>'+t('sec.meta')+'</h2><div class="grid">'+META.map(x=>inp(x[0],x[1],x[2],x[3])).join('')+'</div>'+
   '<label style="margin-top:10px">'+t('m.notes')+'<textarea data-m="notes" rows="2">'+esc(m.notes)+'</textarea></label>'+
   '<datalist id="dl-proj">'+store.projects.map(p=>'<option value="'+esc(p.name)+'">').join('')+'</datalist><datalist id="dl-samp">'+sampleNames(m.project).map(x=>'<option value="'+esc(x)+'">').join('')+'</datalist></div>';
}
function testPage(id){
  const T=MH.tests[id],c=getCur(id);
  let s='<div class="top"><div><h1>'+esc(tn(id))+' <small>'+esc(T.std)+'</small></h1><p class="sub">'+esc(td(id))+' · '+esc(T.edition)+'</p></div></div>';
  if(c.recId)s+='<div class="warn">'+t('ui.editing')+'</div>';
  s+='<details class="card" open><summary>'+t('sec.about')+' / '+t('sec.steps')+'</summary><p>'+esc(tp(id))+'</p><ol>'+tsteps(id).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol><p class="note">'+t('ui.verifyStd')+'</p></details>';
  s+=metaHTML(c);
  s+='<div id="inputs">'+inputsHTML(T,c)+'</div>';
  s+='<div class="row noprint sticky"><button class="btn" id="bCalc">'+t('b.calc')+'</button><button class="btn sec" id="bReset">'+t('b.reset')+'</button><button class="btn sec" id="bSave">'+t('b.save')+'</button>'+(c.recId?'<button class="btn sec" id="bSaveNew">'+t('b.saveNew')+'</button>':'')+'<button class="btn sec" id="bPdf">'+t('b.pdf')+'</button><button class="btn sec" id="bEx">'+t('b.example')+'</button><span class="note" id="asv"></span></div>';
  s+='<div id="res">'+(c.calc?'':'<div class="card note">'+t('ui.noResults')+'</div>')+'</div>';
  return s;
}
/* ---- autosave ---- */
let asT=null;
function autosave(c,res){
  clearTimeout(asT);
  if(c.sample||(res.errors&&res.errors.length))return;
  if(!String(c.meta.project).trim()||!String(c.meta.sample).trim()){const e=$('#asv');if(e)e.textContent=t('ui.autoNeed');return}
  asT=setTimeout(()=>{if(view.n==='test'&&view.id===c.id)saveRecord(false,true)},1200);
}
function saveRecord(asNew,quiet){
  const id=view.id,c=getCur(id);
  const res=MH.run(id,c.d,c.meta);
  if(res.errors&&res.errors.length){if(!quiet){recalc();toast(t('ui.fixErrors'))}return}
  const pn=String(c.meta.project).trim(),sn=String(c.meta.sample).trim();
  if(!pn||!sn){if(!quiet)toast(t('ui.needProject'));return}
  let p=store.projects.find(p=>p.name.toLowerCase()===pn.toLowerCase());
  if(!p){p={id:uid(),name:pn,client:c.meta.client||'',contractor:c.meta.contractor||'',consultant:c.meta.consultant||'',loc:'',samples:[],created:Date.now()};store.projects.push(p)}
  else{if(!p.client&&c.meta.client)p.client=c.meta.client;if(!p.contractor&&c.meta.contractor)p.contractor=c.meta.contractor;if(!p.consultant&&c.meta.consultant)p.consultant=c.meta.consultant}
  let sm=p.samples.find(s=>s.no.toLowerCase()===sn.toLowerCase());
  if(!sm){sm={id:uid(),no:sn,desc:c.meta.loc||''};p.samples.push(sm)}
  store.active=p.id;
  let rec=!asNew&&c.recId?store.records.find(r=>r.id===c.recId):null;
  const data={f:jc(c.d.f),t:jc(c.d.t)};
  store.audit=store.audit||[];
  if(rec&&rec.locked){
    const nv={id:uid(),projectId:p.id,sampleId:sm.id,test:id,meta:Object.assign({},c.meta),data,summary:summ(res),created:Date.now(),updated:Date.now(),ver:(rec.ver||1)+1,prev:rec.id};
    rec.supersededBy=nv.id;store.records.push(nv);
    store.audit.push({ts:Date.now(),act:'supersede',test:id,project:p.name,sample:sm.no,ver:nv.ver});
    rec=nv;
  }
  else if(rec){Object.assign(rec,{projectId:p.id,sampleId:sm.id,meta:Object.assign({},c.meta),data,summary:summ(res),updated:Date.now()})}
  else{rec={id:uid(),projectId:p.id,sampleId:sm.id,test:id,meta:Object.assign({},c.meta),data,summary:summ(res),created:Date.now(),updated:Date.now(),ver:1};store.records.push(rec);
    store.audit.push({ts:Date.now(),act:'create',test:id,project:p.name,sample:sm.no,ver:1})}
  const isNew=c.recId!==rec.id;c.recId=rec.id;draftSave(c);
  if(!persist())return;
  const e=$('#asv');if(quiet){if(e)e.textContent=t('ui.autoSaved')+' '+nowHM()}
  else{toast(t('ui.saved'));go('test',id)}
}
function recSum(r){try{return MH.run(r.test,r.data,r.meta)}catch(e){return null}}
function importLinked(){}
/* ---- reports ---- */
const v2t=(ar,en)=>lang()==='en'?en:ar;
function reportHTML(id,meta,d,res){
  const T=MH.tests[id];
  const rno='MH-'+String(meta.date||today()).replace(/-/g,'')+'-'+String(meta.sample||'X')+'-'+String(id).toUpperCase().replace(/[^A-Z0-9]/g,'');
  let s='<div class="rpt"><div class="rhead"><img class="rlogo" src="../../media/logo.jpg" alt="MH"><div class="rlab"><b>'+v2t('معمل محمود حفني','Mahmoud Hefny Lab')+'</b><small>MAHMOUD HEFNY PLATFORM &middot; ENGINEERING &amp; MATERIALS TESTING</small></div><div class="rno"><b>'+t('rp.title')+'</b><br>'+v2t('رقم التقرير','Report No.')+': <span dir="ltr">'+esc(rno)+'</span><br>'+v2t('تاريخ الإصدار','Issue date')+': <span dir="ltr">'+today()+'</span></div></div>';
  s+='<h1 class="rt">'+t('rp.title')+': '+esc(tn(id))+'</h1>';
  const mr=(a,b)=>'<th class="l">'+t(a)+'</th><td class="l">'+esc(meta[b]||'—')+'</td>';
  s+='<table class="meta"><tr>'+mr('m.project','project')+mr('m.client','client')+'</tr><tr>'+mr('m.contractor','contractor')+mr('m.consultant','consultant')+'</tr><tr>'+mr('m.sample','sample')+mr('m.date','date')+'</tr><tr>'+mr('m.location','loc')+'<th class="l">'+t('m.std')+'</th><td class="l" dir="ltr">'+esc(T.std)+'</td></tr><tr><th class="l">'+t('m.edition')+'</th><td class="l" dir="ltr">'+esc(meta.edition||T.edition)+'</td>'+mr('m.equip','equip')+'</tr></table>';
  s+='<h2>'+t('sec.data')+'</h2>';
  const fl=T.fields.filter(f=>d.f[f.id]!==''&&d.f[f.id]!=null&&d.f[f.id]!==false).map(f=>{let v=d.f[f.id];if(f.type==='select'){const o=f.opts.find(o=>o[0]===v);v=o?t(o[1]):v}if(f.type==='check')v='✓';return '<tr><th class="l">'+esc(t(f.label))+'</th><td class="num l">'+esc(v)+(f.unit&&f.unit!=='-'&&f.type!=='select'?' '+esc(f.unit):'')+'</td></tr>'}).join('');
  if(fl)s+='<table class="meta">'+fl+'</table>';
  T.tables.forEach(tb=>{if(tb.when&&Object.keys(tb.when).some(k=>d.f[k]!==tb.when[k]))return;const rows=(d.t[tb.id]||[]).filter(r=>tb.cols.some(c=>String(r[c.id]||'').trim()!==''));if(!rows.length)return;
    const show=(c,r)=>{let v=r[c.id]==null?'':r[c.id];if(c.type==='select'){const o=(c.opts||[]).find(o=>o[0]===v);v=o?t(o[1]):v}return esc(v)};
    s+='<h3>'+t(tb.label)+'</h3><div class="tw"><table class="calc"><tr><th>#</th>'+tb.cols.map(c=>'<th>'+esc(t(c.label))+(c.unit&&c.unit!=='-'?' <small>('+esc(c.unit)+')</small>':'')+'</th>').join('')+'</tr>'+rows.map((r,i)=>'<tr><td>'+(i+1)+'</td>'+tb.cols.map(c=>'<td class="num">'+show(c,r)+'</td>').join('')+'</tr>').join('')+'</table></div>'});
  if(res.errors&&res.errors.length)s+='<div class="warn">'+res.errors.map(e=>esc(msg(e))).join('<br>')+'</div>';
  else{s+=resultsHTML(id,res,true).replace(/<div class="card/g,'<div class="rcard');
   if(!res.tables.some(x=>x.checks))s+='<div class="rna">'+v2t('معايير القبول: غير منطبقة — لا توجد حدود قبول معيارية لهذا الاختبار في الأداة؛ تُعرض النتائج دون حكم قبول.','Acceptance criteria: not applicable - no standard acceptance limits exist for this test in the tool; results are shown without an acceptance verdict.')+'</div>'}
  s+='<h2>'+t('sec.notes')+'</h2><div class="notes">'+(meta.notes?esc(meta.notes):'&mdash;')+'</div>';
  s+='<table class="sig"><tr><th class="l">'+t('rp.prepared')+': '+esc(meta.tech||'')+'</th><th class="l">'+t('rp.rev')+': '+esc(meta.reviewer||'')+'</th><th class="l">'+t('rp.appr')+': '+esc(meta.approver||'')+'</th></tr><tr><td>'+t('rp.sig')+':<br><br></td><td>'+t('rp.sig')+':<br><br></td><td>'+t('rp.sig')+':<br><br></td></tr></table>';
  s+='<div class="rfoot"><span>'+t('rp.disc')+' '+t('rp.draft')+'</span><span dir="ltr">'+esc(rno)+'</span></div></div>';
  return s;
}
function xlsDoc(tables,backup){
  const css='<style>td,th{border:1px solid #999;padding:3px;mso-number-format:"\\@"}th{background:#E0C477}</style>';
  const body=tables.map(tb=>'<table><tr><th colspan="'+tb.head.length+'">'+esc(tb.title)+'</th></tr><tr>'+tb.head.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr>'+tb.rows.map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</table><br>').join('');
  return '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8">'+css+'</head><body>'+body+(backup?'<!--MHBACKUP:'+backup+'-->':'')+'</body></html>';
}
function download(name,text,mime){const b=new Blob([/json/.test(mime||'')?text:'\ufeff'+text],{type:mime}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
function reportToXls(title){
  const root=$('#reportBody');if(!root)return;
  const tbs=$$('table',root).map((tb,i)=>({title:(tb.previousElementSibling&&/^H[23]$/.test(tb.previousElementSibling.tagName)?tb.previousElementSibling.textContent:title)+'',head:[...(tb.rows[0]?tb.rows[0].cells:[])].map(c=>c.textContent),rows:[...tb.rows].slice(1).map(r=>[...r.cells].map(c=>c.textContent))}));
  download((title||'report')+'.xls',xlsDoc(tbs),'application/vnd.ms-excel');
}
function showReport(html,title){
  let o=$('#rep');if(!o){o=document.createElement('div');o.id='rep';document.body.appendChild(o)}
  o.className='overlay';o.innerHTML='<div class="rbar noprint"><button class="btn" id="rPrint">'+t('b.print')+'</button><button class="btn sec" id="rXls">'+t('b.excel')+'</button><button class="btn sec" id="rClose">'+t('b.close')+'</button></div><div id="reportBody" dir="'+(lang()==='ar'?'rtl':'ltr')+'">'+html+'</div>';
  document.body.classList.add('rep-open');const ot=document.title;document.title=title||ot;
  const close=()=>{o.className='';o.innerHTML='';document.body.classList.remove('rep-open');document.title=ot};
  $('#rClose').onclick=close;$('#rPrint').onclick=()=>window.print();$('#rXls').onclick=()=>reportToXls(title);
  o.scrollTop=0;
}
/* ---- snapshots & backup ---- */
const SNAP='mh.qc.snaps';
function snaps(){try{return JSON.parse(localStorage.getItem(SNAP)||'[]')}catch(e){return []}}
function pushSnap(label){try{const a=snaps();a.unshift({ts:Date.now(),label,n:store.records.length,json:JSON.stringify(store)});localStorage.setItem(SNAP,JSON.stringify(a.slice(0,5)))}catch(e){}}
function autoSnap(){const a=snaps();if((!a.length||Date.now()-a[0].ts>864e5)&&(store.records.length||store.projects.length))pushSnap('auto')}
function validBackup(j){return j&&typeof j==='object'&&Array.isArray(j.projects)&&Array.isArray(j.records)&&j.projects.every(p=>p&&p.id&&p.name&&Array.isArray(p.samples))&&j.records.every(r=>r&&r.id&&r.test&&r.data&&r.meta)}
function exportJson(){const o=Object.assign({},store,{exported:new Date().toISOString(),app:'MH QC & Statistics Platform'});download('mh-qc-backup-'+today()+'.json',JSON.stringify(o,null,1),'application/json');store.lastBackup=Date.now();persist()}
function exportXlsAll(){
  const P=store.projects,pn=id=>(P.find(p=>p.id===id)||{}).name||'',sn=(pid,sid)=>{const p=P.find(p=>p.id===pid);const s=p&&p.samples.find(s=>s.id===sid);return s?s.no:''};
  const tb=[{title:'Projects',head:['id','name','client','contractor','consultant','location'],rows:P.map(p=>[p.id,p.name,p.client||'',p.contractor||'',p.consultant||'',p.loc||''])},
   {title:'Records',head:['project','sample','test','standard','date','result','updated'],rows:store.records.map(r=>[pn(r.projectId),sn(r.projectId,r.sampleId),tnk(r.test),(MH.tests[r.test]||{}).std||'',r.meta.date||'',r.summary||'',new Date(r.updated).toISOString()])},
   {title:'Inputs',head:['project','sample','test','field/table','value'],rows:[].concat(...store.records.map(r=>[].concat(Object.keys(r.data.f||{}).map(k=>[pn(r.projectId),sn(r.projectId,r.sampleId),r.test,k,r.data.f[k]]),...Object.keys(r.data.t||{}).map(k=>r.data.t[k].map((row,i)=>[pn(r.projectId),sn(r.projectId,r.sampleId),r.test,k+'['+(i+1)+']',JSON.stringify(row)]))))) }];
  const b64=btoa(unescape(encodeURIComponent(JSON.stringify(store))));
  download('mh-qc-backup-'+today()+'.xls',xlsDoc(tb,b64),'application/vnd.ms-excel');store.lastBackup=Date.now();persist();
}
function mergeInto(j){
  let np=0,nr=0;
  j.projects.forEach(p=>{const ex=store.projects.find(x=>x.id===p.id);if(!ex){store.projects.push(p);np++}else p.samples.forEach(s=>{if(!ex.samples.some(x=>x.id===s.id))ex.samples.push(s)})});
  j.records.forEach(r=>{const ex=store.records.find(x=>x.id===r.id);if(!ex){store.records.push(r);nr++}else if((r.updated||0)>(ex.updated||0)){Object.assign(ex,r);nr++}});
  return {np,nr};
}
function choose(title,msgTxt,opts){
  let o=$('#modal');if(!o){o=document.createElement('div');o.id='modal';document.body.appendChild(o)}
  o.className='overlay m';o.innerHTML='<div class="card mbox"><h2>'+esc(title)+'</h2><p>'+esc(msgTxt)+'</p><div class="row">'+opts.map((x,i)=>'<button class="btn'+(i?' sec':'')+'" data-i="'+i+'">'+esc(x[0])+'</button>').join('')+'</div></div>';
  o.onclick=e=>{const b=e.target.closest('button[data-i]');if(!b)return;o.className='';o.innerHTML='';opts[+b.dataset.i][1]()};
}
function importText(txt){
  let j=null;
  try{const m=/MHBACKUP:([A-Za-z0-9+\/=]+)/.exec(txt);j=m?JSON.parse(decodeURIComponent(escape(atob(m[1])))):JSON.parse(txt.replace(/^\ufeff/,''))}catch(e){}
  if(!validBackup(j)){toast(t('ui.backupBad'));return}
  const skipped=j.records.filter(r=>!MH.tests[r.test]).length;
  choose(t('ui.importTitle'),t('ui.importMsg')+' ('+j.projects.length+' / '+j.records.length+')'+(skipped?' · '+t('ui.importSkip')+': '+skipped:''),[
   [t('ui.merge'),()=>{pushSnap('before-import');const r=mergeInto(j);persist();toast(t('ui.backupOk')+' (+'+r.nr+')');go('data')}],
   [t('ui.replace'),()=>{pushSnap('before-import');store=Object.assign({v:2,lang:store.lang,lastBackup:store.lastBackup},j,{lang:store.lang});persist();toast(t('ui.backupOk'));go('data')}],
   [t('b.cancel'),()=>{}]]);
}
function dataPage(){
  const snp=snaps(),lb=store.lastBackup?new Date(store.lastBackup).toISOString().slice(0,16).replace('T',' '):'—';
  let s='<div class="top"><div><h1>'+t('nav.data')+'</h1><p class="sub">'+t('data.sub')+'</p></div></div>';
  s+='<div class="card"><h2>'+t('data.status')+'</h2><div class="kpis"><div class="kpi y"><span>'+t('ui.projects')+'</span><b>'+store.projects.length+'</b></div><div class="kpi y"><span>'+t('ui.records')+'</span><b>'+store.records.length+'</b></div><div class="kpi"><span>'+t('data.last')+'</span><b style="font-size:15px">'+lb+'</b></div><div class="kpi"><span>'+t('data.persist')+'</span><b id="persistv" style="font-size:15px">…</b></div></div></div>';
  s+='<div class="card"><h2>'+t('data.backup')+'</h2><p class="note">'+t('data.backupNote')+'</p><div class="row"><button class="btn" id="dJson">'+t('b.export')+'</button><button class="btn sec" id="dXls">'+t('b.exportXls')+'</button><label class="btn sec fileb">'+t('b.importFile')+'<input type="file" id="dImp" accept=".json,.xls,.html,application/json" hidden></label></div></div>';
  const aud=(store.audit||[]).slice().sort((a,b)=>b.ts-a.ts).slice(0,50);
  s+='<div class="card"><h2>'+t('data.audit')+'</h2><p class="note">'+t('data.auditNote')+'</p>'+(aud.length?'<div class="tw"><table class="calc"><tr><th>'+t('ui.updated')+'</th><th>'+t('data.act')+'</th><th>'+t('ui.test')+'</th><th>'+t('ui.pName')+'</th><th>'+t('ui.sample')+'</th><th>'+t('ui.ver')+'</th></tr>'+aud.map(a=>'<tr><td class="num">'+new Date(a.ts).toISOString().slice(0,16).replace('T',' ')+'</td><td>'+t('audit.'+a.act)+'</td><td class="l">'+esc(tnk(a.test))+'</td><td class="l">'+esc(a.project||'')+'</td><td>'+esc(a.sample||'')+'</td><td class="num">v'+(a.ver||1)+'</td></tr>').join('')+'</table></div>':'<p class="note">—</p>')+'</div>';
  s+='<div class="card"><h2>'+t('data.snaps')+'</h2><p class="note">'+t('data.snapNote')+'</p>'+(snp.length?'<div class="tw"><table class="calc"><tr><th>'+t('ui.updated')+'</th><th>'+t('data.kind')+'</th><th>'+t('ui.records')+'</th><th></th></tr>'+snp.map((x,i)=>'<tr><td class="num">'+new Date(x.ts).toISOString().slice(0,16).replace('T',' ')+'</td><td>'+esc(x.label)+'</td><td class="num">'+x.n+'</td><td><button class="btn sec sm" data-rs="'+i+'">'+t('data.restore')+'</button></td></tr>').join('')+'</table></div>':'<p class="note">—</p>')+'</div>';
  s+='<div class="card"><h2>'+t('data.cloud')+'</h2><p>'+t('data.cloudNote')+'</p></div>';
  return s;
}
function bindData(){
  $('#dJson').onclick=exportJson;$('#dXls').onclick=exportXlsAll;
  $('#dImp').onchange=e=>{const f=e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>importText(String(rd.result));rd.readAsText(f);e.target.value=''};
  $('#main').onclick=e=>{const b=e.target.closest('[data-rs]');if(!b)return;const x=snaps()[+b.dataset.rs];if(!x)return;choose(t('data.restore'),t('data.restoreQ'),[[t('b.ok'),()=>{pushSnap('before-restore');try{const j=JSON.parse(x.json);if(!validBackup(j))throw 0;store=Object.assign({v:2},j,{lang:store.lang});persist();toast(t('ui.backupOk'));go('data')}catch(e2){toast(t('ui.backupBad'))}}],[t('b.cancel'),()=>{}]])};
  if(navigator.storage&&navigator.storage.persisted){navigator.storage.persisted().then(p=>{const e=$('#persistv');if(e)e.textContent=p?t('data.yes'):t('data.no')});if(navigator.storage.persist)navigator.storage.persist().then(p=>{const e=$('#persistv');if(e)e.textContent=p?t('data.yes'):t('data.no')})}
  else{const e=$('#persistv');if(e)e.textContent='—'}
}
/* ---- mix library ---- */
const MIXTESTS=null; /* aggregates module: the library lists all saved records */
function libraryPage(){
  const recs=store.records.filter(r=>!MIXTESTS||MIXTESTS.includes(r.test)).sort((a,b)=>(b.updated||0)-(a.updated||0));
  let s='<div class="top"><div><h1>'+t('nav.library')+'</h1><p class="sub">'+t('lib.sub')+'</p></div></div>';
  if(!recs.length)return s+'<div class="card note">'+t('lib.empty')+'</div>';
  s+='<div class="card"><div class="tw"><table class="calc"><tr><th>'+t('ui.test')+'</th><th>'+t('ui.pName')+'</th><th>'+t('ui.sample')+'</th><th>'+t('ui.result')+'</th><th>'+t('ui.ver')+'</th><th>'+t('ui.updated')+'</th><th></th></tr>';
  recs.forEach(r=>{const p=store.projects.find(x=>x.id===r.projectId),sm=p&&p.samples.find(x=>x.id===r.sampleId);
    s+='<tr><td class="l">'+esc(tnk(r.test))+'</td><td class="l">'+esc(p?p.name:(r.meta.project||''))+'</td><td>'+esc(sm?sm.no:(r.meta.sample||''))+'</td><td class="l">'+esc(r.summary||'')+'</td><td class="num">'+(r.locked?'🔒 ':'')+'v'+(r.ver||1)+(r.supersededBy?' →':'')+'</td><td class="num">'+new Date(r.updated||0).toISOString().slice(0,16).replace('T',' ')+'</td><td class="noprint"><button class="btn sec sm" data-lib="open:'+r.id+'">'+t('b.open')+'</button> <button class="btn sec sm" data-lib="dup:'+r.id+'">'+t('lib.dup')+'</button> <button class="btn sec sm" data-lib="lock:'+r.id+'">'+(r.locked?t('ui.unlock'):t('ui.lock'))+'</button>'+'</td></tr>'});
  return s+'</table></div></div>';
}
function dupRecord(rid){
  const r=store.records.find(x=>x.id===rid);if(!r)return;
  CUR[r.test]={id:r.test,meta:Object.assign({},r.meta,{sample:''}),d:jc(r.data),recId:null,calc:false};
  draftSave(CUR[r.test]);go('test',r.test);toast(t('lib.dupDone'));
}
function aciToBatch(rid){
  const r=store.records.find(x=>x.id===rid);if(!r)return;
  const res=recSum(r);if(!res||!res.sum||!ok(res.sum.cm)){toast(t('ui.fixErrors'));return}
  const S=res.sum,f=r.data.f||{};
  const cRows=[];if(ok(S.mc)&&S.mc>0)cRows.push({name:'Cement',m:String(Math.round(S.mc*10)/10)});
  if(ok(S.mf)&&S.mf>0)cRows.push({name:'Fly ash',m:String(Math.round(S.mf*10)/10)});
  if(ok(S.ms)&&S.ms>0)cRows.push({name:'GGBFS',m:String(Math.round(S.ms*10)/10)});
  if(ok(S.mq)&&S.mq>0)cRows.push({name:'Silica fume',m:String(Math.round(S.mq*10)/10)});
  const aRows=[{name:'Coarse',basis:'od',mass:String(Math.round(S.CAod*10)/10),abs:f.abg||'',mc:f.mcg||''},{name:'Fine',basis:'od',mass:String(Math.round(S.FAod*10)/10),abs:f.abs||'',mc:f.mcs||''}];
  CUR.batch={id:'batch',meta:Object.assign({},r.meta,{sample:''}),recId:null,calc:false,d:{f:{Wd:String(Math.round(S.W*100)/100),V:'1',waste:'0',cap:''},t:{c:cRows,x:jc((r.data.t||{}).x||[]),a:aRows}}};
  draftSave(CUR.batch);go('test','batch');toast(t('lib.batchDone'));
}
function bindLibrary(){
  $('#main').onclick=e=>{const b=e.target.closest('[data-lib]');if(!b)return;const [act,rid]=b.dataset.lib.split(':');
    if(act==='open')openRecord(rid);else if(act==='dup')dupRecord(rid);else if(act==='batch')aciToBatch(rid);
    else if(act==='lock'){const r=store.records.find(x=>x.id===rid);if(!r)return;store.audit=store.audit||[];const pj=(store.projects.find(p=>p.id===r.projectId)||{}).name||'';
      r.locked=!r.locked;store.audit.push({ts:Date.now(),act:r.locked?'lock':'unlock',test:r.test,project:pj,sample:'',ver:r.ver||1});
      persist();go('library')}};
}
/* ---- equations & verification page ---- */
function refsPage(){
  let s='<div class="top"><div><h1>'+t('nav.refs')+'</h1><p class="sub">'+t('refs.sub')+'</p></div><div class="row noprint"><button class="btn sec" id="refsPrint">'+t('b.print')+'</button></div></div>';
  s+='<div class="card note">'+t('refs.note')+'</div>';
  MH.order.forEach(id=>{const T=MH.tests[id];let R=null;try{R=MH.run(id,T.ex,{})}catch(e){}
    const TR0=(MH.testResults||{}),tr=TR0[id]||(TR0.results||{})[id];
    s+='<div class="card"><h2>'+esc(tn(id))+' <small dir="ltr">'+esc(T.std)+'</small></h2>';
    s+='<p class="note" dir="ltr">'+esc(T.edition)+'</p>';
    s+='<p><b>'+t('inv.verified')+':</b> '+esc(T.verify?T.verify[LG()]:t('inv.notYet'))+'</p>';
    s+='<p><b>'+t('inv.tested')+':</b> '+(tr?('<span class="ok">'+tr.pass+' ✓</span>'+(tr.fail?' <span class="bad">'+tr.fail+' ✗</span>':'')):t('inv.notYet'))+'</p>';
    if(R&&!R.errors.length){
      if(R.eqs.length)s+='<h3>'+t('sec.eq')+'</h3><ul class="eq">'+R.eqs.map(e=>'<li dir="ltr">'+esc(e)+'</li>').join('')+'</ul>';
      if(R.srcs&&R.srcs.length)s+='<h3>'+t('sec.srcs')+'</h3><ul class="srcs">'+R.srcs.map(x=>'<li dir="ltr">'+esc(x.txt)+(x.tag?' <span class="note">['+esc(x.tag)+']</span>':'')+'</li>').join('')+'</ul>';
      if(R.steps.length)s+='<h3>'+t('refs.example')+'</h3><ul class="eq steps" dir="ltr">'+R.steps.map(e=>'<li>'+esc(e)+'</li>').join('')+'</ul>';
    }else s+='<p class="note">'+t('refs.noExample')+'</p>';
    s+='</div>'});
  return s;
}
/* ---- inventory ---- */
function testedOf(id){const T0=(MH.testResults||{}),r=T0[id]||(T0.results||{})[id];return r?r:null}
function inventoryRows(){
  const out=[];
  MH.inventory.forEach(m=>{m.items.forEach(it=>{
    let status=it.s,tested=it.tested||'—',ver=it.ver||'—',name=it.n,std=it.std||'',link=it.link||'';
    if(it.id&&MH.tests[it.id]){const T=MH.tests[it.id];name=T.name;std=T.std;status='impl';const r=testedOf(it.id);tested=r?{k:r}:'—';ver=T.verify?T.verify:null}
    out.push({m:m.m,mn:m.name,name,std,status,tested,ver,link,id:it.id})})});
  return out;
}
const STAT={impl:['منفّذة','Implemented'],exist:['موجودة سابقاً','Existing'],part:['موجودة جزئياً (تُكمل)','Existing, to extend'],pend:['قيد التنفيذ / لم تبدأ','Pending'],na:['غير ممكنة على الاستضافة المجانية','Not possible on free hosting']};
function inventoryPage(){
  const rows=inventoryRows();
  const cnt=k=>rows.filter(r=>r.status===k).length;
  let s='<div class="top"><div><h1>'+t('nav.inventory')+'</h1><p class="sub">'+t('inv.sub')+'</p></div><div class="row noprint"><button class="btn sec" id="invPrint">'+t('b.print')+'</button></div></div>';
  s+='<div class="card"><div class="kpis">'+['impl','exist','part','pend','na'].map(k=>'<div class="kpi'+(k==='impl'?' y':'')+'"><span>'+STAT[k][LG()]+'</span><b>'+cnt(k)+'</b></div>').join('')+'</div><p class="note">'+t('inv.legend')+'</p></div>';
  let lastM=null;s+='<div class="card"><div class="tw"><table class="calc inv"><tr><th>'+t('inv.tool')+'</th><th>'+t('m.std')+'</th><th>'+t('inv.status')+'</th><th>'+t('inv.tested')+'</th><th>'+t('inv.verified')+'</th></tr>';
  rows.forEach(r=>{if(r.m!==lastM){lastM=r.m;s+='<tr class="modrow"><td colspan="5">'+esc(r.mn[LG()])+'</td></tr>'}
   const nm=Array.isArray(r.name)?r.name[LG()]:r.name;
   const tested=r.tested&&r.tested.k?('<span class="ok">'+r.tested.k.pass+' ✓</span>'+(r.tested.k.fail?' <span class="bad">'+r.tested.k.fail+' ✗</span>':'')):esc(typeof r.tested==='object'&&r.tested.length?r.tested[LG()]:(r.tested||'—'));
   const ver=r.ver===null?'<span class="note">'+t('inv.notYet')+'</span>':esc(Array.isArray(r.ver)?r.ver[LG()]:r.ver);
   s+='<tr><td class="l">'+(r.link?'<a href="'+r.link+'">'+esc(nm)+'</a>':esc(nm))+'</td><td dir="ltr" class="l">'+esc(r.std)+'</td><td class="l">'+STAT[r.status][LG()]+'</td><td class="l">'+tested+'</td><td class="l">'+ver+'</td></tr>'});
  s+='</table></div></div>';
  return s;
}
/* ---- home / shell ---- */
function homePage(){
  const ap=store.projects.find(p=>p.id===store.active);
  let s='<div class="hero"><div class="logo big">MH</div><div><h1>'+t('home.title')+'</h1><p class="sub">'+t('home.sub')+'</p></div></div>';
  s+='<div class="card"><b>'+t('home.proj')+':</b> '+(ap?esc(ap.name)+(ap.client?' · '+esc(ap.client):''):'<span class="note">'+t('home.noproj')+'</span>')+' <button class="btn sec sm" data-go="projects">'+t('nav.projects')+'</button> <button class="btn sec sm" data-go="library">'+t('nav.library')+'</button> <button class="btn sec sm" data-go="inventory">'+t('nav.inventory')+'</button> <button class="btn sec sm" data-go="data">'+t('nav.data')+'</button></div>';
  if(store.records.length&&Date.now()-(store.lastBackup||0)>7*864e5)s+='<div class="warn">'+t('home.backupDue')+' <button class="btn sec sm" data-go="data">'+t('nav.data')+'</button></div>';
  s+='<h2>'+t('home.existing')+'</h2><div class="cards"><a class="tcard" href="../asphalt/index.html"><h3>'+t('home.asph')+'</h3><p>'+t('home.asphD')+'</p><button class="btn sm">'+t('home.open')+'</button></a><a class="tcard" href="../water/index.html"><h3>'+t('home.water')+'</h3><p>'+t('home.waterD')+'</p><button class="btn sm">'+t('home.open')+'</button></a><a class="tcard" href="../mixdesign/index.html"><h3>'+t('home.mix')+'</h3><p>'+t('home.mixD')+'</p><button class="btn sm">'+t('home.open')+'</button></a><a class="tcard" href="../cement/index.html"><h3>'+t('home.cem')+'</h3><p>'+t('home.cemD')+'</p><button class="btn sm">'+t('home.open')+'</button></a><a class="tcard" href="../aggregate/index.html"><h3>'+t('home.agg')+'</h3><p>'+t('home.aggD')+'</p><button class="btn sm">'+t('home.open')+'</button></a><a class="tcard" href="../materials/index.html"><h3>'+t('home.m1')+'</h3><p>'+t('home.m1D')+'</p><button class="btn sm">'+t('home.open')+'</button></a><a class="tcard" href="../soil/index.html"><h3>'+t('home.soil')+'</h3><p>'+t('home.soilD')+'</p><button class="btn sm">'+t('home.open')+'</button></a><a class="tcard" href="../lab/index.html"><h3>'+t('home.lab')+'</h3><p>'+t('home.labD')+'</p><button class="btn sm">'+t('home.open')+'</button></a><a class="tcard" href="../plate/index.html"><h3>'+t('home.plate')+'</h3><p>'+t('home.plateD')+'</p><button class="btn sm">'+t('home.open')+'</button></a></div>';
  MH.groups.forEach(g=>{if(!g.tools.length)return;s+='<h2>'+esc(g.name[LG()])+'</h2><div class="cards">'+g.tools.map(id=>{const T=MH.tests[id];return '<div class="tcard" data-go="test:'+id+'"><span class="code">'+esc(T.std.replace(/ASTM /g,''))+'</span><h3>'+esc(tn(id))+'</h3><p>'+esc(td(id))+'</p><small dir="ltr">'+esc(T.edition)+'</small><button class="btn sm">'+t('home.open')+'</button></div>'}).join('')+'</div>'});
  s+='<p class="note">'+t('home.note')+'</p><p class="note">'+t('home.edition')+'</p>';
  return s;
}
function shell(){
  const on=(k)=>view.n===k?' class="on"':'';
  const nav='<h6>'+t('nav.g0')+'</h6><button data-go="home"'+on('home')+'>'+t('nav.home')+'</button><button data-go="library"'+on('library')+'>'+t('nav.library')+'</button><button data-go="projects"'+on('projects')+'>'+t('nav.projects')+'</button><button data-go="inventory"'+on('inventory')+'>'+t('nav.inventory')+'</button><button data-go="refs"'+on('refs')+'>'+t('nav.refs')+'</button><button data-go="data"'+on('data')+'>'+t('nav.data')+'</button>'+
   MH.groups.filter(g=>g.tools.length).map(g=>'<h6>'+esc(g.name[LG()])+'</h6>'+g.tools.map(id=>'<button data-go="test:'+id+'"'+(view.n==='test'&&view.id===id?' class="on"':'')+'>'+esc(tn(id))+' <span class="code">'+esc(MH.tests[id].std.replace(/ASTM /g,'').replace(/\/.*/,''))+'</span></button>').join('')).join('');
  document.documentElement.lang=lang();document.documentElement.dir=lang()==='ar'?'rtl':'ltr';
  document.title=t('app.name')+' | MH';
  $('#app').innerHTML='<aside class="noprint"><div class="brand"><div class="logo">MH</div><div><b>'+t('app.name')+'</b><small>MH ENGINEERING</small></div></div><div class="row" style="margin:0 0 10px"><button class="btn sec sm" id="bLang">'+t('lang')+'</button><a class="btn sec sm" href="../../#/tools">'+t('nav.back')+'</a></div><nav>'+nav+'</nav></aside><main id="main"></main>';
  $('#bLang').onclick=()=>{store.lang=lang()==='ar'?'en':'ar';persist();go(view.n,view.id,1)};
  $('aside').onclick=e=>{const b=e.target.closest('[data-go]');if(b)navTo(b.dataset.go)};
}
function navTo(x){if(x.startsWith('test:'))go('test',x.slice(5));else go(x)}
function go(n,id,keepScroll){
  view={n,id};shell();const m=$('#main');
  if(n==='home'){m.innerHTML=homePage();m.onclick=e=>{const b=e.target.closest('[data-go]');if(b)navTo(b.dataset.go)}}
  else if(n==='projects'){m.innerHTML=projectsPage();bindProjects()}
  else if(n==='inventory'){m.innerHTML=inventoryPage();$('#invPrint').onclick=()=>window.print()}
  else if(n==='library'){m.innerHTML=libraryPage();bindLibrary()}
  else if(n==='refs'){m.innerHTML=refsPage();$('#refsPrint').onclick=()=>window.print()}
  else if(n==='data'){m.innerHTML=dataPage();bindData()}
  else{m.innerHTML=testPage(id);bindTest();const c=getCur(id);if(c.restored){c.restored=0;toast(t('ui.draft'))}if(c.calc)recalc()}
  try{history.replaceState(null,'','#'+(n==='test'?'t='+id:n))}catch(e){}
  if(!keepScroll)window.scrollTo(0,0);
}
function bindProjects(){_old_bindProjects();$('#pExp').onclick=exportJson;$('#pImp').onchange=e=>{const f=e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>importText(String(rd.result));rd.readAsText(f);e.target.value=''}}
load();
MH.ui={go,store:()=>store,run:(id,d,m)=>MH.run(id,d,m),rpt:{key:KEY,list:()=>store.records.map(r=>{const p=store.projects.find(x=>x.id===r.projectId)||{},s=(p.samples||[]).find(x=>x.id===r.sampleId)||{},T=MH.tests[r.test]||{};return {id:r.id,test:r.test,std:T.std||'',name:T.name||['',''],project:p.name||'',sample:s.no||'',date:(r.meta||{}).date||'',updated:r.updated||0}}),html:(rid,lg)=>{const r=store.records.find(x=>x.id===rid);if(!r)return null;const old=store.lang;store.lang=lg==='en'?'en':'ar';try{const res=MH.run(r.test,r.data,r.meta);const m=r.meta||{},p=store.projects.find(x=>x.id===r.projectId)||{},s=(p.samples||[]).find(x=>x.id===r.sampleId)||{},T=MH.tests[r.test]||{};const pick={};['project','client','contractor','consultant','sample','date','loc','equip','tech','reviewer','approver','edition'].forEach(k=>{pick[k]=m[k]==null?'':String(m[k])});return {html:reportHTML(r.test,r.meta,r.data,res),title:'MH-'+r.test+'-'+(m.sample||''),meta:pick,test:r.test,std:T.std||'',name:T.name||['','']}}finally{store.lang=old}}}};
const h=location.hash.match(/t=(\w+)/);
if(h&&MH.tests[h[1]])go('test',h[1]);else if(['#projects','#inventory','#data','#library','#refs'].includes(location.hash))go(location.hash.slice(1));else go('home');
})();
