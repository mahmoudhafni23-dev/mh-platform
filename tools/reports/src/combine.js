/* MH Combined Report (Module 9, Phase 3): pure logic. Display layer only: it never computes an engineering
   value. Each test report is produced unchanged by its own module and is embedded as received. */
(function(root){
'use strict';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MODULES=[
 {id:'soil',key:'mh.soil.v1',path:'../soil/index.html',name:['التربة','Soil']},
 {id:'aggregate',key:'mh.agg.v1',path:'../aggregate/index.html',name:['الركام','Aggregates']},
 {id:'asphalt',key:'mh.asphalt.v1',path:'../asphalt/index.html',name:['الأسفلت','Asphalt']},
 {id:'cement',key:'mh.cem.v1',path:'../cement/index.html',name:['الأسمنت','Cement']},
 {id:'mixdesign',key:'mh.mix.v1',path:'../mixdesign/index.html',name:['تصميم الخلطات','Mix design']},
 {id:'water',key:'mh.water.v1',path:'../water/index.html',name:['المياه والإضافات','Water & admixtures']},
 {id:'materials',key:'mh.mat.v1',path:'../materials/index.html',name:['الخرسانة والمواد','Concrete & materials']},
 {id:'plate',key:'mh.plate.v1',path:'../plate/index.html',name:['تحميل اللوحة','Plate load']},
 {id:'qc',key:'mh.qc.v1',path:'../qc/index.html',name:['ضبط الجودة','Quality control']}
];
const L=(lg)=>lg==='en'?'en':'ar';
const T={
 title:['تقرير مجمع','Combined report'],
 lab:['معمل محمود حفني','Mahmoud Hefny Lab'],
 ref:['مرجع التقرير المجمع','Combined report ref.'],
 issue:['تاريخ الإصدار','Issue date'],
 contents:['محتويات التقرير بترتيب الاختيار','Contents, in the order selected'],
 no:['#','#'],module:['الموديول','Module'],test:['الاختبار','Test'],std:['المواصفة','Standard'],project:['المشروع','Project'],
 sample:['العينة','Sample'],date:['تاريخ الاختبار','Test date'],rno:['رقم تقرير الاختبار','Test report no.'],
 prepared:['أعدّه','Prepared by'],reviewed:['راجعه','Reviewed by'],approved:['اعتمده','Approved by'],sign:['الأسماء والتوقيعات','Names and signatures'],
 note:['كل اختبار أدناه يحتفظ برأسه ومشروعه وعينته ومراجعه وتوقيعاته كما صدر من موديوله. صفحة المحتويات هذه تسرد الاختبارات بالترتيب المختار فقط ولا تصدر أي حكم قبول مجمع.','Each test below keeps its own header, project, sample, reviewer and signatures exactly as issued by its module. This contents page only lists the tests in the selected order and issues no combined acceptance verdict.'],
 empty:['لم يتم اختيار أي اختبار.','No test selected.'],
 sec:['اختبار','Test'],of:['من','of'],
 titleLbl:['العنوان','Title']
};
const tr=(k,lg)=>T[k][L(lg)==='en'?1:0];
const compact=d=>String(d||'').replace(/-/g,'');
/* ---- selection (pure, immutable) ---- */
const refOf=(modId,recId)=>modId+':'+recId;
const has=(sel,ref)=>sel.indexOf(ref)>=0;
const add=(sel,ref)=>has(sel,ref)?sel.slice():sel.concat([ref]);
const remove=(sel,ref)=>sel.filter(x=>x!==ref);
const move=(sel,ref,dir)=>{const i=sel.indexOf(ref);if(i<0)return sel.slice();const j=i+(dir<0?-1:1);if(j<0||j>=sel.length)return sel.slice();const o=sel.slice();const t=o[i];o[i]=o[j];o[j]=t;return o};
const moveTo=(sel,ref,pos)=>{const i=sel.indexOf(ref);if(i<0)return sel.slice();const o=sel.filter(x=>x!==ref);const p=Math.max(0,Math.min(o.length,pos));o.splice(p,0,ref);return o};
/* ---- flatten module lists into one catalogue ---- */
function catalogue(mods){const out=[];(mods||[]).forEach(m=>{const md=MODULES.find(x=>x.id===m.id);if(!md)return;(m.records||[]).forEach(r=>{out.push({ref:refOf(m.id,r.id),mod:m.id,modName:md.name,id:r.id,test:r.test,name:r.name,std:r.std,project:r.project,sample:r.sample,date:r.date,updated:r.updated||0})})});return out}
/* ---- report number of a test, same rule the single report uses ---- */
const testRno=(meta,today,test)=>'MH-'+compact(meta&&meta.date||today)+'-'+String((meta&&meta.sample)||'X')+(test?'-'+String(test).toUpperCase().replace(/[^A-Z0-9]/g,''):'');
const combRef=(issue,n)=>'MH-COMB-'+compact(issue)+'-'+n;
/* sections: [{ref,mod,modName,name,std,meta,html}] */
function stdShort(x){const m=String(x||'').match(/\b(?:ASTM|AASHTO|ACI|BS EN|BS|DIN|ISO|EN)\s+[A-Z]{0,2}\s?\d[\w\/.\-]*/g)||[];const u=[];m.forEach(v=>{v=v.replace(/\s+/g,' ');if(u.indexOf(v)<0)u.push(v)});return u.length?u.slice(0,2).join(' \u00b7 '):String(x||'').split(' / ')[0].slice(0,40)}
function contentsRows(sections,lg,today){return sections.map((s,i)=>({n:i+1,module:s.modName[L(lg)==='en'?1:0],test:s.name[L(lg)==='en'?1:0],std:stdShort(s.std),project:(s.meta&&s.meta.project)||'',sample:(s.meta&&s.meta.sample)||'',date:(s.meta&&s.meta.date)||'',rno:testRno(s.meta,today,s.test),prepared:(s.meta&&s.meta.tech)||'',reviewed:(s.meta&&s.meta.reviewer)||'',approved:(s.meta&&s.meta.approver)||''}))}
function coverHTML(sections,o){
 o=o||{};const lg=L(o.lang),issue=o.issue||'',rows=contentsRows(sections,lg,issue);
 const head='<div class="rhead"><img class="rlogo" src="../../media/logo.jpg" alt="MH"><div class="rlab"><b>'+esc(tr('lab',lg))+'</b><small>MAHMOUD HEFNY PLATFORM &middot; ENGINEERING &amp; MATERIALS TESTING</small></div><div class="rno"><b>'+esc(tr('title',lg))+'</b><br>'+esc(tr('ref',lg))+': <span dir="ltr">'+esc(o.ref||'')+'</span><br>'+esc(tr('issue',lg))+': <span dir="ltr">'+esc(issue)+'</span></div></div>';
 let s='<div class="rpt rcover">'+head+'<h1 class="rt">'+esc(o.title?o.title:tr('title',lg))+'</h1><h2>'+esc(tr('contents',lg))+'</h2>';
 if(!rows.length)s+='<div class="rna">'+esc(tr('empty',lg))+'</div>';
 else s+='<table class="calc ctoc"><tr><th>'+esc(tr('no',lg))+'</th><th class="l">'+esc(tr('module',lg))+' / '+esc(tr('test',lg))+'</th><th>'+esc(tr('std',lg))+'</th><th class="l">'+esc(tr('project',lg))+'</th><th>'+esc(tr('sample',lg))+'</th><th>'+esc(tr('date',lg))+'</th><th>'+esc(tr('rno',lg))+'</th><th class="l">'+esc(tr('sign',lg))+'</th></tr>'+
  rows.map(r=>'<tr><td>'+r.n+'</td><td class="l">'+esc(r.module)+'<br><b>'+esc(r.test)+'</b></td><td dir="ltr">'+esc(r.std)+'</td><td class="l">'+esc(r.project||'—')+'</td><td dir="ltr">'+esc(r.sample||'—')+'</td><td dir="ltr" style="white-space:nowrap">'+esc(r.date||'—')+'</td><td dir="ltr">'+esc(r.rno)+'</td><td class="l">'+esc(tr('prepared',lg))+': '+esc(r.prepared||'—')+'<br>'+esc(tr('reviewed',lg))+': '+esc(r.reviewed||'—')+'<br>'+esc(tr('approved',lg))+': '+esc(r.approved||'—')+'</td></tr>').join('')+'</table>';
 s+='<div class="rna">'+esc(tr('note',lg))+'</div>';
 s+='<div class="rfoot"><span>'+esc(tr('ref',lg))+'</span><span dir="ltr">'+esc(o.ref||'')+'</span></div></div>';
 return s;
}
/* whole document: cover (optional) + each section untouched, in selection order */
function docHTML(sections,o){
 o=o||{};const lg=L(o.lang),N=sections.length;const parts=[];
 if(o.cover!==false)parts.push(coverHTML(sections,o));
 sections.forEach((s,i)=>{parts.push('<section class="csec" data-n="'+(i+1)+'" data-ref="'+esc(s.ref)+'" data-mod="'+esc(s.mod)+'"><div class="cband">'+esc(tr('sec',lg))+' '+(i+1)+' '+esc(tr('of',lg))+' '+N+' &middot; '+esc(s.modName[lg==='en'?1:0])+' &middot; '+esc(s.name[lg==='en'?1:0])+'</div>'+s.html+'</section>')});
 return parts.join('<div class="pb"></div>');
}
/* Excel (.xls HTML) assembly: same shape as the single-report export */
function xlsDoc(tables){
 const css='<style>td,th{border:1px solid #999;padding:3px;mso-number-format:"\\@"}th{background:#E0C477}</style>';
 const body=tables.map(tb=>'<table><tr><th colspan="'+Math.max(1,tb.head.length)+'">'+esc(tb.title)+'</th></tr><tr>'+tb.head.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr>'+tb.rows.map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</table><br>').join('');
 return '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8">'+css+'</head><body>'+body+'</body></html>';
}
function coverTable(sections,o){o=o||{};const lg=L(o.lang),rows=contentsRows(sections,lg,o.issue||'');
 return {title:tr('contents',lg)+' ('+(o.ref||'')+')',head:[tr('no',lg),tr('module',lg),tr('test',lg),tr('std',lg),tr('project',lg),tr('sample',lg),tr('date',lg),tr('rno',lg),tr('prepared',lg),tr('reviewed',lg),tr('approved',lg)],rows:rows.map(r=>[String(r.n),r.module,r.test,r.std,r.project,r.sample,r.date,r.rno,r.prepared,r.reviewed,r.approved])}}
/* ---- report center helpers (pure, read-only) ---- */
const norm=x=>String(x==null?'':x).toLowerCase().replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[\u0623\u0625\u0622]/g,'\u0627').replace(/\u0649/g,'\u064a').replace(/\u0629/g,'\u0647').replace(/[\u0660-\u0669]/g,d=>d.charCodeAt(0)-0x660).replace(/[\u06f0-\u06f9]/g,d=>d.charCodeAt(0)-0x6f0);
function filterCat(cat,f){f=f||{};const q=norm(f.q).trim();return (cat||[]).filter(c=>{
 if(f.mod&&c.mod!==f.mod)return false;
 if(f.from&&(!c.date||c.date<f.from))return false;
 if(f.to&&(!c.date||c.date>f.to))return false;
 if(q){const hay=norm([c.name&&c.name[0],c.name&&c.name[1],c.modName&&c.modName[0],c.modName&&c.modName[1],c.std,c.project,c.sample,c.date,c.test].join(' '));if(q.split(/\s+/).some(w=>hay.indexOf(w)<0))return false}
 return true})}
function sortCat(cat,key,dir,lang){const k=key||'updated',d=dir==='asc'?1:-1,li=lang==='en'?1:0;const val=c=>k==='name'?norm(c.name&&c.name[li]):k==='mod'?c.mod:k==='updated'?(c.updated||0):k==='std'?norm(stdShort(c.std)):norm(c[k]);
 const empty=v=>v===''||v==null||v===0;
 return (cat||[]).slice().sort((a,b)=>{const x=val(a),y=val(b);if(empty(x)!==empty(y))return empty(x)?1:-1;return x<y?-d:x>y?d:(a.ref<b.ref?-1:1)})}
function modCounts(cat){const o={};(cat||[]).forEach(c=>{o[c.mod]=(o[c.mod]||0)+1});return o}
function parseSel(h){const m=String(h||'').match(/sel=([^&]*)/);if(!m)return[];const out=[];decodeURIComponent(m[1]).split(',').forEach(r=>{if(r&&out.indexOf(r)<0)out.push(r)});return out}
function selLink(sel){return '../reports/index.html#sel='+encodeURIComponent((sel||[]).join(','))}
const api={filterCat,sortCat,modCounts,parseSel,selLink,stdShort,MODULES,esc,tr,refOf,has,add,remove,move,moveTo,catalogue,testRno,combRef,contentsRows,coverHTML,docHTML,xlsDoc,coverTable};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MHCOMB=api;
})(typeof window!=='undefined'?window:globalThis);
