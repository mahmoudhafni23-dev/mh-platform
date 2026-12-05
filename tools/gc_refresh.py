#!/usr/bin/env python3
"""Refresh data/gc-stats.json from the GoatCounter API (totals only, no token stored).
Usage: GC_TOKEN_FILE=/path/to/token python3 tools/gc_refresh.py"""
import json,os,urllib.request,datetime
tok=open(os.environ['GC_TOKEN_FILE']).read().strip()
r=urllib.request.Request('https://mahmoudhefni.goatcounter.com/api/v0/stats/total?start=2020-01-01T00:00:00Z&end=2035-01-01T00:00:00Z',headers={'Authorization':'Bearer '+tok})
d=json.load(urllib.request.urlopen(r,timeout=30))
out={'visits':d['total']-d.get('total_events',0),'downloads':d.get('total_events',0),'updated':datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')}
json.dump(out,open(os.path.join(os.path.dirname(__file__),'..','data','gc-stats.json'),'w'))
print(out)
