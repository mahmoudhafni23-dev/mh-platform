# Manual browser smoke test: every page and tool loads at 1280 and 375 px with no console errors, failed requests or horizontal overflow.
# Run from anywhere: python3 tests/ui_smoke.py  (needs playwright + chrome)
import subprocess,sys,time,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
_srv=subprocess.Popen([sys.executable,'-m','http.server','8765'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
import atexit;atexit.register(_srv.terminate)
import json,sys
from playwright.sync_api import sync_playwright
urls=['/','/#/tools','/#/library','/#/videos','/#/account']+['/tools/%s/index.html'%m for m in ['soil','aggregate','cement','materials','mixdesign','water','asphalt','plate','qc','reports','center','lab']]+['/builder/index.html']
res=[]
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for vw,name in [((1280,800),'desk'),((375,740),'mob')]:
        ctx=br.new_context(viewport={'width':vw[0],'height':vw[1]},service_workers='block')
        for u in urls:
            pg=ctx.new_page();errs=[];fails=[]
            pg.on('console',lambda m,errs=errs:errs.append(m.text[:140]) if m.type in('error',) else None)
            pg.on('pageerror',lambda e,errs=errs:errs.append('PAGEERR '+str(e)[:140]))
            pg.on('requestfailed',lambda r,fails=fails:fails.append(r.url[-60:]))
            pg.on('response',lambda r,fails=fails:fails.append('%s %s'%(r.status,r.url[-60:])) if r.status>=400 else None)
            try:
                pg.goto('http://localhost:8765'+u,wait_until='networkidle',timeout=30000);pg.wait_for_timeout(600)
                ov=pg.evaluate('()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth})')
            except Exception as e:
                ov={'err':str(e)[:80]}
            res.append((name,u,ov,errs[:3],fails[:3]));pg.close()
        ctx.close()
    br.close()
for r in res: print(r)
