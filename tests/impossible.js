// F3: physically impossible inputs are rejected (zero/negative where the quantity must be positive or non-negative)
const H=__dirname+'/../tools/';let p=0,f=0;const eq=(n,a,b)=>{if(a===b)p++;else{f++;console.log('FAIL',n,a,b)}};
const mods={aggregate:'agg',asphalt:'asphalt',materials:'concrete',qc:'qc',water:'water'};
const clone=o=>JSON.parse(JSON.stringify(o));
function bad(m,id,k,v){const MH=require(H+m+'/src/eng.js');require(H+m+'/src/'+mods[m]+'.js');const x=clone(MH.tests[id].ex);x.f[k]=v;const R=MH.run(id,x,{});return !!R.invalid}
function good(m,id){const MH=require(H+m+'/src/eng.js');require(H+m+'/src/'+mods[m]+'.js');return !MH.run(id,clone(MH.tests[id].ex),{}).invalid}
for(const [m,id,k] of [['aggregate','sieve','m0'],['aggregate','c117','w2'],['asphalt','binder','Mf'],['asphalt','binder','W3'],['asphalt','binder','V1'],['asphalt','binder','Vf'],['asphalt','binder','G1'],['asphalt','binder','G2'],['asphalt','binder','G3'],['asphalt','binder','Mc'],['water','acons','truck']]){
  eq(m+'/'+id+' '+k+'=0 rejected',bad(m,id,k,'0'),true);eq(m+'/'+id+' '+k+'=-1 rejected',bad(m,id,k,'-1'),true);eq(m+'/'+id+' example ok',good(m,id),true)}
for(const [m,id,k] of [['materials','slump','lmin'],['materials','slump','lmax'],['asphalt','vol','lmin'],['water','cl','lmax'],['qc','slumplog','lmin']]) eq(m+'/'+id+' '+k+'=-1 rejected',bad(m,id,k,'-1'),true);
eq('temperature limit may be negative',bad('materials','ctemp','lmin','-1'),false);
console.log(p+' passed, '+f+' failed');process.exit(f?1:0);
