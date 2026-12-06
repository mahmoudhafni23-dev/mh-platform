# Manual browser test: for each of the 8 eng.js tools, seed one record per tool, export JSON and XLS, wipe storage, re-import, and compare records exactly.
# Run: python3 tests/backup_roundtrip.py  (needs playwright + chrome)
import subprocess,sys,time,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
_srv=subprocess.Popen([sys.executable,'-m','http.server','8765'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
import atexit;atexit.register(_srv.terminate)
import json
from playwright.sync_api import sync_playwright
keys={'aggregate':'mh.agg.v1','asphalt':'mh.asphalt.v1','cement':'mh.cem.v1','materials':'mh.mat.v1','mixdesign':'mh.mix.v1','plate':'mh.plate.v1','qc':'mh.qc.v1','water':'mh.water.v1'}
SEED='''([key])=>{const ids=Object.keys(MH.tests);const P={id:'p1',name:'P <b>é</b> ع',client:'',samples:[{id:'s1',no:'S-1'}]};
 const recs=ids.map((id,i)=>({id:'r'+i,projectId:'p1',sampleId:'s1',test:id,meta:{date:'2026-12-06',tech:'ع ✓ é'},data:JSON.parse(JSON.stringify(MH.tests[id].ex)),summary:'sum'+i,created:1,updated:2}));
 localStorage.setItem(key,JSON.stringify({v:2,projects:[P],records:recs,active:null,lang:'ar',lastBackup:0}));return ids.length}'''
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for m,key in keys.items():
        for k,btn in [('json','#dJson'),('xls','#dXls')]:
            ctx=br.new_context(service_workers='block',accept_downloads=True);pg=ctx.new_page();errs=[]
            pg.on('pageerror',lambda e:errs.append(str(e)[:100]))
            u='http://localhost:8765/tools/%s/index.html'%m
            pg.goto(u,wait_until='networkidle');n=pg.evaluate(SEED,[key])
            pg.goto(u+'#data');pg.reload(wait_until='networkidle');
            before=json.loads(pg.evaluate("k=>localStorage.getItem(k)",key))
            with pg.expect_download() as d: pg.click(btn)
            path='/tmp/audit/bk.'+k;d.value.save_as(path)
            pg.evaluate("k=>localStorage.removeItem(k)",key);pg.reload(wait_until='networkidle')
            pg.set_input_files('#dImp',path);pg.wait_for_timeout(300)
            pg.click('#modal button[data-i="1"]');pg.wait_for_timeout(500)
            after=json.loads(pg.evaluate("k=>localStorage.getItem(k)",key))
            ok=after['records']==before['records'] and after['projects']==before['projects']
            print(m,k,n,len(after['records']),'IDENTICAL' if ok else 'DIFF',errs)
            ctx.close()
    br.close()
