const C=require('./combine.js');let p=0,f=0;
const ok=(c,m)=>{if(c)p++;else{f++;console.log('FAIL',m)}};const eq=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+' got '+JSON.stringify(a));
/* selection */
let s=[];s=C.add(s,'soil:1');s=C.add(s,'qc:2');s=C.add(s,'cement:3');
eq(s,['soil:1','qc:2','cement:3'],'add order');
eq(C.add(s,'qc:2'),s,'no duplicates');ok(C.add(s,'qc:2')!==s,'add immutable');eq(s.length,3,'orig untouched');
eq(C.remove(s,'qc:2'),['soil:1','cement:3'],'remove');eq(C.remove(s,'zzz'),s,'remove absent');
eq(C.move(s,'cement:3',-1),['soil:1','cement:3','qc:2'],'up');eq(C.move(s,'soil:1',-1),s,'up at top');
eq(C.move(s,'soil:1',1),['qc:2','soil:1','cement:3'],'down');eq(C.move(s,'cement:3',1),s,'down at end');
eq(C.move(s,'nope',1),s,'move absent');
eq(C.moveTo(s,'cement:3',0),['cement:3','soil:1','qc:2'],'moveTo 0');eq(C.moveTo(s,'soil:1',99),['qc:2','cement:3','soil:1'],'moveTo end');
eq(C.moveTo(s,'soil:1',-5),s,'moveTo clamp');
let t=s;for(let i=0;i<20;i++){t=C.move(t,'qc:2',(i%3)-1||1)}eq(t.slice().sort(),s.slice().sort(),'moves keep set');eq(new Set(t).size,3,'moves keep unique');
ok(C.has(s,'qc:2')&&!C.has(s,'x'),'has');eq(C.refOf('soil','a'),'soil:a','refOf');
/* modules */
eq(C.MODULES.length,9,'9 modules');eq(new Set(C.MODULES.map(m=>m.key)).size,9,'unique keys');eq(new Set(C.MODULES.map(m=>m.id)).size,9,'unique ids');
ok(C.MODULES.every(m=>/^\.\.\/\w+\/index\.html$/.test(m.path)),'paths');ok(C.MODULES.every(m=>/^mh\.\w+\.v1$/.test(m.key)),'keys shape');
/* catalogue */
const cat=C.catalogue([{id:'soil',records:[{id:'a',test:'x',name:['س','S'],std:'D1',project:'P',sample:'1',date:'2026-01-01'}]},{id:'bogus',records:[{id:'z'}]},{id:'qc',records:[{id:'a',name:['ق','Q']}]}]);
eq(cat.length,2,'unknown module ignored');eq(cat[0].ref,'soil:a','cat ref');eq(cat[1].ref,'qc:a','same rec id other module distinct');eq(C.catalogue(null),[],'empty');
/* refs */
eq(C.testRno({date:'2026-12-05',sample:'S1'},'2026-01-01'),'MH-20261205-S1','rno');eq(C.testRno({date:'2026-12-05',sample:'S1'},'2026-01-01','slump'),'MH-20261205-S1-SLUMP','rno with test code');ok(C.testRno({date:'d',sample:'S'},'', 'slump')!==C.testRno({date:'d',sample:'S'},'','c39'),'rno unique per test');eq(C.testRno({},'2026-12-05'),'MH-20261205-X','rno default');
eq(C.combRef('2026-12-05',3),'MH-COMB-20261205-3','comb ref');
/* cover and doc */
const mk=(ref,mod,ar,en,meta,html)=>({ref,mod,modName:[ar+'م',en+'M'],name:[ar,en],std:'STD',meta,html});
const secs=[mk('a','soil','تربة','Soil',{project:'P<1>',sample:'S1',date:'2026-12-01',tech:'T',reviewer:'R',approver:'A'},'<div id="h1">ONE</div>'),mk('b','qc','جودة','QC',{project:'P2',sample:'S2',date:'2026-12-02'},'<div id="h2">TWO</div>')];
const rows=C.contentsRows(secs,'en','2026-12-05');eq(rows.length,2,'rows');eq(rows[0].test,'Soil','row test en');eq(C.contentsRows(secs,'ar','')[0].test,'تربة','row test ar');
eq(rows[0].project,'P<1>','row keeps project');eq(rows[1].project,'P2','project independent');eq(rows[0].reviewed,'R','reviewer own');eq(rows[1].reviewed,'','reviewer not leaked');eq(rows[1].approved,'','signature not leaked');
const cv=C.coverHTML(secs,{lang:'en',issue:'2026-12-05',ref:'MH-COMB-1'});ok(cv.includes('P&lt;1&gt;'),'escaped');ok(!cv.includes('P<1>'),'no raw html');ok(cv.indexOf('Soil')<cv.indexOf('QC'),'cover order');
ok(C.coverHTML([],{lang:'ar'}).includes('لم يتم'),'empty ar');ok(C.coverHTML([],{lang:'en'}).includes('No test selected'),'empty en');
const d=C.docHTML(secs,{lang:'en',issue:'2026-12-05',ref:'R'});ok(d.includes('<div id="h1">ONE</div>')&&d.includes('<div id="h2">TWO</div>'),'sections embedded untouched');ok(d.indexOf('ONE')<d.indexOf('TWO'),'section order');
const d2=C.docHTML(secs.slice().reverse(),{lang:'en'});ok(d2.indexOf('TWO')<d2.indexOf('ONE'),'reversed order honoured');eq((d.match(/class="csec"/g)||[]).length,2,'two sections');
ok(!C.docHTML(secs,{cover:false}).includes('rcover'),'cover optional');ok(d.includes('1 of 2')&&d.includes('2 of 2'),'band numbering');
ok(C.docHTML(secs,{lang:'ar'}).includes('1 من 2'),'band ar');ok(d.includes('../../media/logo.jpg'),'logo');
/* excel */
const ct=C.coverTable(secs,{lang:'en',issue:'x',ref:'R'});eq(ct.head.length,11,'cover cols');eq(ct.rows[0].length,11,'row cols');eq(ct.rows[1][2],'QC','excel order');
const x=C.xlsDoc([ct,{title:'t<',head:['a'],rows:[['<b>']]}]);ok(x.includes('&lt;b&gt;')&&!x.includes('<b>'),'xls escaped');ok(x.startsWith('<html'),'xls html');
eq(C.stdShort('ASTM C143 (قياس) + إحصاءات وصفية / ASTM C143 (measurement) + descriptive statistics'),'ASTM C143','short std 1');
eq(C.stdShort('ASTM C39/C39M (أسطوانات) · BS EN 12390-3 (مكعبات) / ASTM C39/C39M (cylinders) · BS EN 12390-3 (cubes)'),'ASTM C39/C39M · BS EN 12390-3','short std 2');
eq(C.stdShort('ASTM C136/C136M · AASHTO T 27'),'ASTM C136/C136M · AASHTO T 27','short std 3');eq(C.stdShort('ASTM C191'),'ASTM C191','short std 4');eq(C.stdShort(''),'','short std empty');eq(C.stdShort('Own spec'),'Own spec','short std fallback');
eq(C.contentsRows([mk('a','soil','ت','S',{},'')].map(x=>Object.assign(x,{std:'ASTM C191 (x) / ASTM C191 (y)'})),'en','')[0].std,'ASTM C191','cover uses short std');
/* ---- report center helpers ---- */
const CC=[{ref:'soil:1',mod:'soil',modName:['التربة','Soil'],name:['حدود أتربرج','Atterberg limits'],std:'ASTM D4318',project:'Tenth of Ramadan plant',sample:'S-1',date:'2026-11-01',updated:5},
 {ref:'qc:2',mod:'qc',modName:['ضبط الجودة','Quality control'],name:['سجل الهبوط','Slump log'],std:'ASTM C143',project:'New Cairo tower',sample:'S-2',date:'2026-11-10',updated:9},
 {ref:'cement:3',mod:'cement',modName:['الأسمنت','Cement'],name:['زمن الشك','Vicat'],std:'ASTM C191',project:'Tenth of Ramadan plant',sample:'CM-3',date:'2026-12-02',updated:7},
 {ref:'cement:4',mod:'cement',modName:['الأسمنت','Cement'],name:['قوام','Consistency'],std:'ASTM C187',project:'',sample:'',date:'',updated:1}];
eq(C.filterCat(CC,{}).length,4,'filter none');eq(C.filterCat(CC,{mod:'cement'}).map(c=>c.ref),['cement:3','cement:4'],'filter module');
eq(C.filterCat(CC,{q:'ramadan'}).map(c=>c.ref),['soil:1','cement:3'],'filter text project');eq(C.filterCat(CC,{q:'vicat'}).length,1,'filter text name en');
eq(C.filterCat(CC,{q:'زمن'}).length,1,'filter text name ar');eq(C.filterCat(CC,{q:'c191'}).length,1,'filter std case-insens');eq(C.filterCat(CC,{q:'ramadan vicat'}).length,1,'filter words AND');
eq(C.filterCat(CC,{q:'nomatch'}).length,0,'filter none match');eq(C.filterCat(CC,{from:'2026-11-05'}).map(c=>c.ref),['qc:2','cement:3'],'date from (undated excluded)');
eq(C.filterCat(CC,{to:'2026-11-05'}).map(c=>c.ref),['soil:1'],'date to');eq(C.filterCat(CC,{from:'2026-11-01',to:'2026-11-10'}).length,2,'date range inclusive');
eq(C.filterCat(CC,{mod:'cement',q:'vicat',from:'2026-12-01'}).length,1,'combined filters');ok(C.filterCat(CC,{})!==CC,'filter returns copy');eq(C.filterCat(null,{}),[],'filter null');
eq(C.sortCat(CC,'updated','desc').map(c=>c.ref),['qc:2','cement:3','soil:1','cement:4'],'sort updated desc');eq(C.sortCat(CC,'updated','asc')[0].ref,'cement:4','sort asc');
eq(C.sortCat(CC,'date','desc')[0].ref,'cement:3','sort date');eq(CC[0].ref,'soil:1','sort does not mutate');eq(C.sortCat(CC,'mod','asc')[0].mod,'cement','sort module');
eq(C.modCounts(CC),{soil:1,qc:1,cement:2},'counts');eq(C.modCounts([]),{},'counts empty');
eq(C.parseSel('#sel=a%3A1%2Cb%3A2'),['a:1','b:2'],'parseSel');eq(C.parseSel('#sel=a%3A1%2Ca%3A1'),['a:1'],'parseSel dedupe');eq(C.parseSel(''),[],'parseSel empty');eq(C.parseSel('#x=1'),[],'parseSel none');
eq(C.parseSel(C.selLink(['qc:2','soil:1']).split('#')[1]),['qc:2','soil:1'],'selLink round trip keeps order');
eq(C.filterCat(CC,{q:'اترببرج'}).length,0,'ar no false match');eq(C.filterCat(CC,{q:'حدود اتربرج'}).length,1,'ar alef variant matches');eq(C.filterCat(CC,{q:'زمن الشِك'}).length,1,'ar diacritics ignored');
eq(C.filterCat([{ref:'x',name:['مادة الاختبار ٢٣','t'],modName:['',''],std:'',project:'',sample:'',date:''}],{q:'23'}).length,1,'arabic-indic digits match latin');
eq(C.sortCat(CC,'name','asc','en').map(c=>c.ref),['soil:1','cement:4','qc:2','cement:3'],'sort name follows language (en)');
eq(C.sortCat(CC,'date','asc')[3].ref,'cement:4','empty date sorts last asc');eq(C.sortCat(CC,'date','desc')[3].ref,'cement:4','empty date sorts last desc');
eq(C.sortCat(CC,'project','asc')[3].ref,'cement:4','empty project last');
console.log(p+' passed, '+f+' failed');process.exit(f?1:0);
