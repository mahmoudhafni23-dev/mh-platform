/* Guards that each shipped index.html still contains its src/*.js files unchanged (no hand-edit drift),
   and that every module page has no leftover merge markers. Display/logic untouched. */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','tools');let pass=0,fail=0;
/* Known, documented drift (audit F11): cement.js src has the NIST supplementary reference + note for C188 that the shipped page omits;
   soil inventory.js is not part of the soil page build. Owner decision pending, so they are exempt, not fixed. */
const KNOWN=new Set(['cement/cement.js','soil/inventory.js']);
const ok=(c,m)=>{if(c)pass++;else{fail++;console.log('FAIL',m)}};
for(const m of fs.readdirSync(root)){
  const src=path.join(root,m,'src'),idx=path.join(root,m,'index.html');
  if(!fs.existsSync(src)||!fs.existsSync(idx))continue;
  const html=fs.readFileSync(idx,'utf8');
  for(const f of fs.readdirSync(src)){
    if(!f.endsWith('.js')||f==='tests.js')continue;
    const body=fs.readFileSync(path.join(src,f),'utf8');
    if(KNOWN.has(m+'/'+f))continue;
    ok(html.includes(body.replace(/\n$/,'')),m+'/'+f+' is embedded unchanged in index.html');
  }
  ok(!/<<<<<<<|>>>>>>>/.test(html),m+' no merge markers');
}
const a11y=fs.readFileSync(path.join(root,'shared','a11y.js'),'utf8').replace(/\n$/,'');
for(const m of fs.readdirSync(root)){const idx=path.join(root,m,'index.html');if(fs.existsSync(idx))ok(fs.readFileSync(idx,'utf8').includes(a11y),m+' includes shared/a11y.js');}
console.log('\n'+pass+' passed, '+fail+' failed');process.exit(fail?1:0);
