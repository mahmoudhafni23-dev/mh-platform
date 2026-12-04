# Browser check for the lab review fixes. Run from the repo root: python3 tools/lab/check_review_fixes.py
import subprocess,time,sys
from playwright.sync_api import sync_playwright
srv=subprocess.Popen([sys.executable,'-m','http.server','8769'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
try:
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=b.new_page()
        pg.goto('http://localhost:8769/tools/lab/');pg.wait_for_timeout(800)
        r=pg.evaluate("""()=>{const a=CC.c39row({d:150,L:262.5,P:500}),b=CC.c39row({d:150,L:315,P:500}),c=CC.c39row({d:150,L:325,P:500});
        return {a:[a.factor,a.ldWarn],b:[b.factor,b.ldWarn],c:[c.ldWarn],fcr:CC.requiredStrength(30,'std',4)}}""")
        ok=abs(r['a'][0]-0.98)<1e-9 and not r['a'][1] and not r['b'][1] and r['c'][0] and abs(r['fcr']-(30+2.33*4-3.5))<1e-9
        print('lab review fixes',r,'PASS' if ok else 'FAIL');b.close();sys.exit(0 if ok else 1)
finally: srv.terminate()
