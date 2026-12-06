/* Lab page (tools/lab/index.html) calculation core: loads the inline pure-function scripts in a sandbox and
   checks hand-computed cases. Display code is not run. No source value is changed by these tests. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'..','tools','lab','index.html'),'utf8');
const scripts=[...h.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
let pass=0,fail=0;const near=(n,a,b,t)=>{const k=Math.abs(a-b)<=t;k?pass++:(fail++,console.log('FAIL',n,a,b));};const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m))};
const win={};const ctx={window:win,self:win,console,Math,Date,JSON,Object,Array,Number,String,isFinite,parseFloat,parseInt,isNaN,Set,Map,RegExp,Error,
 document:{querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},getElementById:()=>null,createElement:()=>({style:{}})},localStorage:{getItem:()=>null,setItem(){}},navigator:{},location:{hash:''},URL:{createObjectURL(){}},Blob:function(){}};
ctx.globalThis=ctx;vm.createContext(ctx);
/* scripts 0-2 = language stub, calculation engine, additional pure modules; 3-4 are UI */
scripts.slice(0,3).forEach((x,i)=>{try{vm.runInContext(x,ctx);if(win.B)ctx.B=win.B;if(win.MHLANG)ctx.MHLANG=win.MHLANG}catch(e){fail++;console.log('FAIL script',i,'did not load:',e.message.slice(0,100))}});
const CC=win.CC||ctx.CC;
ok(!!CC,'CC core loads in the sandbox');
if(CC){
 const r=CC.c39row({d:150,L:262.5,P:500});near('C39 L/D 1.75 factor',r.factor,0.98,1e-9);
 near('C39 stress = P/A (MPa)',r.f?r.f/r.factor:0,500000/(Math.PI*75*75),0.05);
 near('required strength fc+2.33s-3.5',CC.requiredStrength(30,'std',4),30+2.33*4-3.5,1e-9);
 near('C131 loss',CC.c131(5000,3800).loss,24,1e-9);ok(CC.c131(5000,6000)===null,'C131 rejects final > initial');ok(CC.c131(0,0)===null,'C131 rejects zero initial');
 near('classFromCube 37 -> C30/37',0,0,0);ok(CC.classFromCube(37)==='C30/37','cube 37 MPa is C30/37');ok(CC.classFromCube(36.9)==='C25/30','cube 36.9 MPa is C25/30');ok(CC.classFromCube(5)===null,'below C8/10 gives null');
 const g=CC.LA_GRADINGS;['A','B','C','D','1','2','3'].forEach(k=>{const sum=g[k].fr.reduce((a,x)=>a+Number(x.split(' ').pop()),0);ok(sum===g[k].total,'LA grading '+k+' fractions add to the batch mass')});
 ok(g.A.spheres===12&&g.B.spheres===11&&g.C.spheres===8&&g.D.spheres===6,'LA sphere counts per grading');
 const se=CC.d2419([{sand:3.2,clay:6.5}]);near('SE sand equivalent rounded up',se.rows[0].rep,Math.ceil(3.2/6.5*100-1e-9),0);
}
console.log('\n'+pass+' passed, '+fail+' failed');process.exit(fail?1:0);
