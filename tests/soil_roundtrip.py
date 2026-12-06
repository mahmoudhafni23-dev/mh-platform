# Manual browser test for the soil tool: seed one record per test, export the JSON backup, wipe storage, import with REPLACE, compare exactly.
# Run: python3 tests/soil_roundtrip.py  (needs playwright + chrome)
import subprocess,sys,time,os,json,tempfile
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
_srv=subprocess.Popen([sys.executable,'-m','http.server','8766'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
import atexit;atexit.register(_srv.terminate)
from playwright.sync_api import sync_playwright
KEY='mh.soil.v1'
SEED='''([key])=>{const ids=Object.keys(MH.tests);const P={id:'p1',name:'P <b>é</b> ع',client:'',samples:[{id:'s1',no:'S-1'}]};
 const recs=ids.map((id,i)=>({id:'r'+i,projectId:'p1',sampleId:'s1',test:id,meta:{date:'2026-12-07',tech:'ع ✓ é'},data:JSON.parse(JSON.stringify(MH.tests[id].ex||{})),summary:'sum'+i,created:1,updated:2}));
 localStorage.setItem(key,JSON.stringify({v:2,projects:[P],records:recs,active:null,lang:'ar'}));return ids.length}'''
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=br.new_context(service_workers='block',accept_downloads=True);pg=ctx.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:100]))
    u='http://localhost:8766/tools/soil/index.html'
    pg.goto(u,wait_until='networkidle');n=pg.evaluate(SEED,[KEY])
    pg.goto(u+'#projects');pg.reload(wait_until='networkidle')
    before=json.loads(pg.evaluate("k=>localStorage.getItem(k)",KEY))
    with pg.expect_download() as d: pg.click('#pExp')
    path=os.path.join(tempfile.gettempdir(),'soil-bk.json');d.value.save_as(path)
    pg.evaluate("k=>localStorage.removeItem(k)",KEY);pg.reload(wait_until='networkidle')
    answers=iter([False,True])
    pg.on('dialog',lambda dlg:dlg.accept() if next(answers) else dlg.dismiss())
    pg.set_input_files('#pImp',path);pg.wait_for_timeout(600)
    after=json.loads(pg.evaluate("k=>localStorage.getItem(k)",KEY))
    ok=after['records']==before['records'] and after['projects']==before['projects']
    print('soil json',n,len(after['records']),'IDENTICAL' if ok else 'DIFF',errs)
    sys.exit(0 if ok and not errs else 1)
