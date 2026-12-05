/* MH Report Center / Combined report UI (Module 9, Phase 3). Read-only: it only reads the modules' records
   through their own display hook (MH.ui.rpt) in hidden same-origin frames and never writes any module storage. */
(function(){
const C=window.MHCOMB,$=s=>document.querySelector(s),esc=C.esc;
const lgGet=()=>{try{return localStorage.getItem('cc-lang')||'ar'}catch(e){return'ar'}};
let lang=lgGet()==='en'?'en':'ar',sel=[],mods=[],cat=[],wins={},busy=false,info='';
const U={
 h:['التقرير المجمع','Combined report'],
 sub:['اختر الاختبارات من أي موديول ورتبها كما تريد، ثم أنشئ تقريراً واحداً. هذه الصفحة للعرض فقط ولا تغيّر أي بيانات.','Pick tests from any module, order them as you like, then build one report. This page is display only and changes no data.'],
 avail:['الاختبارات المتاحة','Available tests'],chosen:['الاختبارات المختارة بالترتيب','Selected tests, in order'],
 add:['إضافة','Add'],rm:['إزالة من التقرير','Remove from report'],up:['أعلى','Up'],dn:['أسفل','Down'],
 none:['لا توجد اختبارات محفوظة في هذا المتصفح. احفظ نتيجة من أحد الموديولات أولاً.','No saved tests in this browser. Save a result in one of the modules first.'],
 nosel:['لم يتم اختيار أي اختبار بعد.','Nothing selected yet.'],
 gen:['إنشاء التقرير','Generate report'],print:['طباعة / PDF','Print / PDF'],xls:['تصدير Excel','Export Excel'],
 ttl:['عنوان التقرير (اختياري)','Report title (optional)'],lg:['English','عربي'],clr:['مسح الاختيار','Clear selection'],
 mod:['الموديول','Module'],loading:['جارٍ قراءة السجلات...','Reading records...'],done:['تم إنشاء التقرير.','Report generated.'],
 fail:['تعذر إنشاء أحد الأقسام.','A section could not be generated.'],
 back:['الرئيسية','Home']
};
const t=k=>U[k][lang==='en'?1:0];
const ro=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())};
function readKey(key){try{const s=JSON.parse(localStorage.getItem(key)||'null');return s&&s.records?s.records.length:0}catch(e){return 0}}
function frame(m){return new Promise(res=>{const f=document.createElement('iframe');f.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none;z-index:-1;border:0';f.src=m.path;let n=0;const tick=()=>{try{const w=f.contentWindow;if(w&&w.MH&&w.MH.ui&&w.MH.ui.rpt)return res(w)}catch(e){}if(++n>100)return res(null);setTimeout(tick,100)};f.onload=tick;document.body.appendChild(f)})}
async function load(){
 info=t('loading');draw();
 const todo=C.MODULES.filter(m=>readKey(m.key)>0);
 const ws=await Promise.all(todo.map(frame));
 mods=[];wins={};
 todo.forEach((m,i)=>{const w=ws[i];if(!w)return;wins[m.id]=w;let rs=[];try{rs=w.MH.ui.rpt.list()}catch(e){}mods.push({id:m.id,records:rs})});
 cat=C.catalogue(mods);info='';const pre=C.parseSel(location.hash);if(pre.length&&!sel.length)sel=pre;sel=sel.filter(r=>cat.some(c=>c.ref===r));draw();
}
const find=ref=>cat.find(c=>c.ref===ref);
function draw(){
 const app=$('#app');const r=lang==='en';document.documentElement.lang=lang;document.documentElement.dir=r?'ltr':'rtl';
 const li=c=>'<div class="rrow"><b>'+esc(c.name[r?1:0])+'</b> <span class="note">'+esc(c.modName[r?1:0])+' &middot; <span dir="ltr">'+esc(C.stdShort(c.std))+'</span> &middot; '+esc(c.project||'-')+' &middot; <span dir="ltr">'+esc(c.sample||'-')+' '+esc(c.date||'')+'</span></span>';
 const av=cat.length?cat.map(c=>li(c)+'<span class="rbtn"><button class="btn sm" data-a="add" data-r="'+esc(c.ref)+'"'+(C.has(sel,c.ref)?' disabled':'')+'>'+t('add')+'</button></span></div>').join(''):'<p class="note">'+(info||t('none'))+'</p>';
 const ch=sel.length?sel.map((ref,i)=>{const c=find(ref);return c?'<div class="srow"><span class="n">'+(i+1)+'</span>'+li(c)+'<span class="rbtn"><button class="btn sec sm" data-a="up" data-r="'+esc(ref)+'"'+(i===0?' disabled':'')+'>'+t('up')+'</button><button class="btn sec sm" data-a="dn" data-r="'+esc(ref)+'"'+(i===sel.length-1?' disabled':'')+'>'+t('dn')+'</button><button class="btn sec sm" data-a="rm" data-r="'+esc(ref)+'">'+t('rm')+'</button></span></div></div>':''}).join(''):'<p class="note">'+t('nosel')+'</p>';
 app.innerHTML='<main style="padding:16px;max-width:1000px;margin:auto"><div class="row"><a class="btn sec sm" href="../../index.html">'+t('back')+'</a><button class="btn sec sm" id="bLang">'+t('lg')+'</button></div><h1>'+t('h')+'</h1><p class="note">'+t('sub')+'</p>'+
 '<div class="card"><h3>'+t('avail')+'</h3>'+av+'</div><div class="card"><h3>'+t('chosen')+'</h3>'+ch+'<label>'+t('ttl')+'<input id="rTitle"></label><div class="row"><button class="btn" id="bGen"'+(sel.length&&!busy?'':' disabled')+'>'+t('gen')+'</button><button class="btn sec" id="bPrint">'+t('print')+'</button><button class="btn sec" id="bXls">'+t('xls')+'</button><button class="btn sec sm" id="bClr">'+t('clr')+'</button></div><p class="note" id="rMsg"></p></div></main>';
 const tt=window.__title;if(tt)$('#rTitle').value=tt;
}
let last=null;
async function gen(){
 busy=true;const msg=$('#rMsg');msg.textContent=t('loading');
 const sections=[];let bad=0;
 for(const ref of sel){const c=find(ref),w=wins[c.mod];let o=null;try{o=w.MH.ui.rpt.html(c.id,lang)}catch(e){}if(!o){bad++;continue}sections.push({ref,test:c.test,mod:c.mod,modName:c.modName,name:o.name&&o.name[0]?o.name:c.name,std:o.std||c.std,meta:o.meta,html:o.html})}
 const issue=ro(),n=1,ref=C.combRef(issue,sections.length);const title=($('#rTitle')||{}).value||'';window.__title=title;
 const o={lang,issue,ref,title};last={sections,o};
 $('#reportOut').innerHTML='<div class="calc-wrap">'+C.docHTML(sections,o)+'</div>';
 busy=false;msg.textContent=bad?t('fail'):t('done');$('#bGen').disabled=!sel.length;
}
function xls(){
 if(!last)return;const {sections,o}=last;const tabs=[C.coverTable(sections,o)];const en=lang==='en';
 const txt=c=>c.textContent.replace(/\s+/g,' ').trim();
 const headingOf=tb=>{let n=tb.closest('.tw')||tb;while(n&&n.previousElementSibling){n=n.previousElementSibling;if(/^H[2-4]$/.test(n.tagName))return txt(n)}return ''};
 document.querySelectorAll('#reportOut section.csec').forEach((s,i)=>{const nm=sections[i].name[en?1:0];s.querySelectorAll('table').forEach(tb=>{
  if(tb.closest('.rhead'))return;const trs=[...tb.rows];if(!trs.length)return;
  const rows=trs.map(r=>[...r.cells].map(txt));const sig=tb.classList.contains('sig');const hd=sig?(en?'Names and signatures':'\u0627\u0644\u0623\u0633\u0645\u0627\u0621 \u0648\u0627\u0644\u062a\u0648\u0642\u064a\u0639\u0627\u062a'):headingOf(tb);const allTh=[...trs[0].cells].every(c=>c.tagName==='TH');
  const kv=trs.every(r=>r.cells.length>=2&&r.cells[0].tagName==='TH'&&r.cells[1].tagName==='TD');
  let head,body;if(allTh){head=rows[0];body=rows.slice(1)}else if(kv){head=[en?'Item':'\u0627\u0644\u0628\u0646\u062f',en?'Value':'\u0627\u0644\u0642\u064a\u0645\u0629'];body=rows}else{head=rows[0].map((_,k)=>(en?'Column ':'\u0639\u0645\u0648\u062f ')+(k+1));body=rows}
  tabs.push({title:(i+1)+'. '+nm+(hd?' - '+hd:(kv?' - '+(en?'Report information':'\u0645\u0639\u0644\u0648\u0645\u0627\u062a \u0627\u0644\u062a\u0642\u0631\u064a\u0631'):'')),head,rows:body})})});
 const blob=new Blob(['\ufeff'+C.xlsDoc(tabs)],{type:'application/vnd.ms-excel'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=o.ref+'.xls';document.body.appendChild(a);a.click();a.remove();
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');if(!b)return;const a=b.dataset&&b.dataset.a,r=b.dataset&&b.dataset.r;
 if(a==='add')sel=C.add(sel,r);else if(a==='rm')sel=C.remove(sel,r);else if(a==='up')sel=C.move(sel,r,-1);else if(a==='dn')sel=C.move(sel,r,1);
 else if(b.id==='bGen'){gen();return}else if(b.id==='bPrint'){window.print();return}else if(b.id==='bXls'){xls();return}
 else if(b.id==='bClr')sel=[];else if(b.id==='bLang'){lang=lang==='en'?'ar':'en';try{localStorage.setItem('cc-lang',lang)}catch(x){}}else return;
 draw();
});
window.MHREP={state:()=>({sel:sel.slice(),cat:cat.length,lang}),gen,ready:load()};
draw();
})();
