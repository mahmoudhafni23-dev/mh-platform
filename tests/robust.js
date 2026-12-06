/* Robustness regression (audit F1): MH.run must never throw, whatever the stored or typed input is.
   It checks behaviour only. No engineering value is asserted here. */
const path=require('path');const T=path.join(__dirname,'..','tools');let pass=0,fail=0;
const ok=(c,m)=>{if(c)pass++;else{fail++;console.log('FAIL',m)}};
const mods={aggregate:'agg',asphalt:'asphalt',cement:'cement',materials:'concrete',mixdesign:'mix',plate:'plate',qc:'qc',water:'water'};
const BAD=['abc','','-1','0','1e9','NaN',null,undefined,'1e-9','  '];
function load(m){if(m==='soil'){const MH=require(T+'/soil/src/core.js');try{require(T+'/soil/src/examples.js')}catch(e){}return MH}
  const MH=require(T+'/'+m+'/src/eng.js');require(T+'/'+m+'/src/'+mods[m]+'.js');return MH}
function run(MH,m,id,d){try{return MH.run(id,d,{})}catch(e){return {threw:e.message}}}
for(const m of Object.keys(mods).concat(['soil'])){
  const MH=load(m);const ids=Object.keys(MH.tests);ok(ids.length>0,m+' has tests');
  for(const id of ids){
    const t=MH.tests[id];
    const base=t.ex?t.ex:(MH.examples&&MH.examples[id]?MH.examples[id]().d:null);
    const empty=run(MH,m,id,{f:{},t:{}});ok(!empty.threw,m+'/'+id+' empty input does not throw: '+empty.threw);
    ok(Array.isArray(empty.errors)||Array.isArray(empty.kpis),m+'/'+id+' empty input returns a result object');
    const g=run(MH,m,id,{f:{},t:{}});
    if(!base)continue;
    for(const v of BAD){
      const d=JSON.parse(JSON.stringify(base));
      for(const k of Object.keys(d.f||{})){if(['select','check','text'].includes((t.fields.find(f=>f.id===k)||{}).type))continue;
        const d2=JSON.parse(JSON.stringify(d));d2.f[k]=v;const r=run(MH,m,id,d2);ok(!r.threw,m+'/'+id+' f.'+k+'='+v+' does not throw: '+r.threw)}
    }
  }
}
console.log('\n'+pass+' passed, '+fail+' failed');process.exit(fail?1:0);
