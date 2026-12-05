/* MH Report Center (Module 9, Phase 4). READ ONLY: lists every saved test of every module, filters and previews
   its report. It has no edit, delete, move or save action and writes nothing to any module storage. */
(function(){
const C=window.MHCOMB,$=s=>document.querySelector(s),esc=C.esc;
let lang=(function(){try{return localStorage.getItem('cc-lang')==='en'?'en':'ar'}catch(e){return'ar'}})();
let failed=[],cat=[],wins={},f={q:'',mod:'',from:'',to:''},sortKey='updated',sortDir='desc',pick=[],loading=true,viewing='';
const U={h:['مركز التقارير','Report Center'],sub:['كل الاختبارات المحفوظة في هذا المتصفح من كل المنصات في مكان واحد. للعرض فقط: لا تعديل ولا حذف ولا نقل.','Every saved test from every platform in one place. Read only: no edit, delete or move.'],
 q:['بحث (اسم الاختبار، المشروع، العينة، المواصفة)','Search (test, project, sample, standard)'],mod:['المنصة','Platform'],all:['الكل','All'],from:['من تاريخ','From date'],to:['إلى تاريخ','To date'],
 total:['إجمالي الاختبارات','Total tests'],shown:['المعروض','Shown'],view:['عرض التقرير','View report'],dnote:['عند تحديد تاريخ، تُخفى الاختبارات التي لا تحمل تاريخ اختبار.','With a date filter, tests without a test date are hidden.'],warn:['تعذّر قراءة بعض السجلات من:','Some records could not be read from:'],refresh:['تحديث القائمة','Refresh list'],vfail:['تعذّر عرض هذا التقرير.','This report could not be displayed.'],none:['لا توجد اختبارات مطابقة.','No matching tests.'],empty:['لا توجد اختبارات محفوظة في هذا المتصفح بعد.','No saved tests in this browser yet.'],
 loading:['جارٍ قراءة السجلات...','Reading records...'],lg:['English','عربي'],back:['الرئيسية','Home'],comb:['تقرير مجمع من المحدد','Combined report from selected'],
 th:{test:['الاختبار','Test'],mod:['المنصة','Platform'],std:['المواصفة','Standard'],project:['المشروع','Project'],sample:['العينة','Sample'],date:['تاريخ الاختبار','Test date'],updated:['آخر تحديث','Last updated']},
 print:['طباعة / PDF','Print / PDF'],close:['إغلاق العرض','Close view'],sel:['تحديد','Select'],clr:['مسح الفلاتر','Clear filters']};
const t=k=>U[k][lang==='en'?1:0],th=k=>U.th[k][lang==='en'?1:0],r=()=>lang==='en';
const fmt=ms=>{if(!ms)return'';const d=new Date(ms),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())};
const keyN=m=>{try{const s=JSON.parse(localStorage.getItem(m.key)||'null');return s&&s.records?s.records.length:0}catch(e){return 0}};
function frame(m){return new Promise(res=>{const fr=document.createElement('iframe');fr.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none;z-index:-1;border:0';fr.src=m.path;let n=0;const tick=()=>{try{const w=fr.contentWindow;if(w&&w.MH&&w.MH.ui&&w.MH.ui.rpt)return res(w)}catch(e){}if(++n>100)return res(null);setTimeout(tick,100)};fr.onload=tick;document.body.appendChild(fr)})}
async function load(){loading=true;draw();const todo=C.MODULES.filter(m=>keyN(m)>0);const ws=await Promise.all(todo.map(frame));const mods=[];wins={};
 failed=[];todo.forEach((m,i)=>{const w=ws[i];if(!w){failed.push(m);return}wins[m.id]=w;let rs=[];try{rs=w.MH.ui.rpt.list()}catch(e){failed.push(m);return}if(rs.length<keyN(m))failed.push(m);mods.push({id:m.id,records:rs})});
 cat=C.catalogue(mods);loading=false;draw()}
function rows(){return C.sortCat(C.filterCat(cat,f),sortKey,sortDir,lang)}
function draw(){
 const L=lang;document.documentElement.lang=L;document.documentElement.dir=r()?'ltr':'rtl';
 const counts=C.modCounts(cat),list=rows();
 const chips=C.MODULES.filter(m=>counts[m.id]).map(m=>'<button class="btn sec sm" data-mod="'+m.id+'"'+(f.mod===m.id?' style="outline:2px solid var(--y)"':'')+'>'+esc(m.name[r()?1:0])+' <b>'+counts[m.id]+'</b></button>').join(' ');
 const head=['test','mod','std','project','sample','date','updated'].map(k=>'<th class="l" data-sort="'+k+'" style="cursor:pointer">'+esc(th(k))+(sortKey===k?(sortDir==='asc'?' ▲':' ▼'):'')+'</th>').join('');
 const body=list.map(c=>'<tr><td><input type="checkbox" data-pick="'+esc(c.ref)+'"'+(pick.indexOf(c.ref)>=0?' checked':'')+' aria-label="'+esc(t('sel'))+'"></td><td class="l"><b>'+esc(c.name[r()?1:0])+'</b></td><td class="l">'+esc(c.modName[r()?1:0])+'</td><td dir="ltr">'+esc(C.stdShort(c.std))+'</td><td class="l">'+esc(c.project||'-')+'</td><td dir="ltr">'+esc(c.sample||'-')+'</td><td dir="ltr">'+esc(c.date||'-')+'</td><td dir="ltr">'+esc(fmt(c.updated))+'</td><td><button class="btn sm" data-view="'+esc(c.ref)+'">'+esc(t('view'))+'</button></td></tr>').join('');
 const warn=failed.length&&!loading?'<div class="warn">'+t('warn')+' '+failed.map(m=>esc(m.name[r()?1:0])).join('، ')+'</div>':'';const msg=loading?t('loading'):(!cat.length?t('empty'):(!list.length?t('none'):''));
 const opts='<option value="">'+t('all')+'</option>'+C.MODULES.filter(m=>counts[m.id]).map(m=>'<option value="'+m.id+'"'+(f.mod===m.id?' selected':'')+'>'+esc(m.name[r()?1:0])+'</option>').join('');
 const keepQ=document.activeElement&&document.activeElement.id==='fQ';
 $('#app').innerHTML='<main style="padding:16px;max-width:1100px;margin:auto"><div class="row"><a class="btn sec sm" href="../../index.html">'+t('back')+'</a><button class="btn sec sm" id="bLang">'+t('lg')+'</button></div><h1>'+t('h')+'</h1><p class="note">'+t('sub')+'</p>'+
 '<div class="card"><div class="kpis"><div class="kpi"><small>'+t('total')+'</small><b>'+cat.length+'</b></div><div class="kpi"><small>'+t('shown')+'</small><b>'+list.length+'</b></div></div><div class="row" style="flex-wrap:wrap;gap:6px;margin-top:8px">'+chips+'</div>'+
 '<div class="grid2" style="margin-top:10px"><label>'+t('q')+'<input id="fQ" value="'+esc(f.q)+'"></label><label>'+t('mod')+'<select id="fM">'+opts+'</select></label><label>'+t('from')+'<input type="date" id="fF" value="'+esc(f.from)+'"></label><label>'+t('to')+'<input type="date" id="fT" value="'+esc(f.to)+'"></label></div><button class="btn sec sm" id="bClr">'+t('clr')+'</button> <button class="btn sec sm" id="bRef">'+t('refresh')+'</button>'+((f.from||f.to)?'<p class="note">'+t('dnote')+'</p>':'')+'</div>'+
 '<div class="card scrollx">'+warn+(msg?'<p class="note">'+msg+'</p>':'')+(list.length?'<table class="calc"><tr><th></th>'+head+'<th></th></tr>'+body+'</table>':'')+'<div class="row" style="margin-top:8px"><a class="btn" id="bComb" '+(pick.length?'href="'+C.selLink(pick)+'"':'aria-disabled="true" style="opacity:.5;pointer-events:none"')+'>'+t('comb')+(pick.length?' ('+pick.length+')':'')+'</a></div></div></main>';
 if(keepQ){const q=$('#fQ');q.focus();q.setSelectionRange(q.value.length,q.value.length)}
}
function view(ref){const c=cat.find(x=>x.ref===ref);if(!c)return;const w=wins[c.mod];let o=null;try{o=w.MH.ui.rpt.html(c.id,lang)}catch(e){}
 const out=$('#reportOut');if(!o){out.innerHTML='<div class="warn">'+t('vfail')+'</div>';return}viewing=ref;
 out.innerHTML='<div class="row noprint" style="margin-bottom:8px"><button class="btn" id="bPrint">'+t('print')+'</button><button class="btn sec" id="bClose">'+t('close')+'</button></div><div class="calc-wrap">'+o.html+'</div>';out.scrollIntoView&&out.scrollIntoView()}
document.addEventListener('input',e=>{if(e.target.id==='fQ'){f.q=e.target.value;draw()}else if(e.target.id==='fF'){f.from=e.target.value;draw()}else if(e.target.id==='fT'){f.to=e.target.value;draw()}});
document.addEventListener('change',e=>{if(e.target.id==='fM'){f.mod=e.target.value;draw()}else if(e.target.dataset&&e.target.dataset.pick){const ref=e.target.dataset.pick;pick=e.target.checked?C.add(pick,ref):C.remove(pick,ref);draw()}});
document.addEventListener('click',e=>{const b=e.target.closest('button,th');if(!b)return;
 if(b.dataset.view){view(b.dataset.view);return}if(b.dataset.mod){f.mod=f.mod===b.dataset.mod?'':b.dataset.mod;draw();return}
 if(b.dataset.sort){const k=b.dataset.sort;if(sortKey===k)sortDir=sortDir==='asc'?'desc':'asc';else{sortKey=k;sortDir=k==='updated'||k==='date'?'desc':'asc'}draw();return}
 if(b.id==='bRef'){load();return}if(b.id==='bClr'){f={q:'',mod:'',from:'',to:''};draw();return}if(b.id==='bPrint'){window.print();return}if(b.id==='bClose'){$('#reportOut').innerHTML='';viewing='';return}
 if(b.id==='bLang'){lang=lang==='en'?'ar':'en';try{localStorage.setItem('cc-lang',lang)}catch(x){}draw();if(viewing)view(viewing)}});
window.MHCENTER={state:()=>({total:cat.length,shown:rows().length,lang,viewing,pick:pick.slice()}),ready:load()};
})();
