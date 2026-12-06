// F4: displayed numbers use the same half-up rounding as the engine (not binary toFixed)
let p=0,f=0;const eq=(n,a,b)=>{if(a===b)p++;else{f++;console.log('FAIL',n,a,b)}};
const H=__dirname+'/../tools/';
for(const m of ['aggregate','asphalt','cement','materials','mixdesign','plate','qc','water']){const MH=require(H+m+'/src/eng.js');
 eq(m+' 1.005->1.01',MH.fx(1.005,2),'1.01');eq(m+' 2.675->2.68',MH.fx(2.675,2),'2.68');eq(m+' 0.5->1',MH.fx(0.5,0),'1');eq(m+' 123.456',MH.fx(123.456,1),'123.5')}
console.log(p+' passed, '+f+' failed');process.exit(f?1:0);
