#!/usr/bin/env python3
"""Refresh data/gc-stats.json from the GoatCounter API (totals only, no token stored).
Usage: GC_TOKEN_FILE=/path/to/token python3 tools/gc_refresh.py"""
import json,os,urllib.request,datetime,time
tok=os.environ.get('GC_TOKEN') or open(os.environ['GC_TOKEN_FILE']).read().strip()
r=urllib.request.Request('https://mahmoudhefni.goatcounter.com/api/v0/stats/total?start=2020-01-01&end=2035-01-01',headers={'Authorization':'Bearer '+tok,'User-Agent':'curl/8'})
d=None
for attempt in range(4):
    try:
        d=json.load(urllib.request.urlopen(r,timeout=30))
        break
    except Exception as e:
        print(f'attempt {attempt+1} failed: {e}')
        if attempt==3: raise
        time.sleep(15*(attempt+1))
out={'visits':d['total']-d.get('total_events',0),'downloads':d.get('total_events',0),'updated':datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')}
path=os.path.join(os.path.dirname(__file__),'..','data','gc-stats.json')
try:
 old=json.load(open(path))
 if old.get('visits')==out['visits'] and old.get('downloads')==out['downloads']:
  out['updated']=old.get('updated',out['updated'])
except Exception:
 pass
json.dump(out,open(path,'w'))
print(out)
