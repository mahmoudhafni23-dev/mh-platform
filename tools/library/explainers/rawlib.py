# -*- coding: utf-8 -*-
"""Macro renderer: [[x]] -> ltr(x); {ul}a|\nb{/ul}; {steps}..{/steps}; {note}..{/note}; {warn}..{/warn}; {fig}img|caption{/fig}."""
import re
from common import ltr, steps, ul, note, warn, fig
EQ='<style>div.eqbox{direction:ltr;text-align:center;background:#f7f3e6;border:1px solid #d9cfa8;border-radius:6px;padding:6px 10px;margin:6px 0;font-size:11pt}table.cl{direction:ltr;font-size:9pt;border-collapse:collapse;width:80%;margin:6px auto}table.cl th,table.cl td{text-align:center;padding:3px 6px;border:1px solid #bbb}table.cl th{background:#2b2b2e;color:#fff}table.cl td.l{text-align:left}h1,h3{break-after:avoid;page-break-after:avoid}</style>'
def table(head,rows):
    h=''.join(f'<th>{x}</th>' for x in head)
    b=''.join('<tr>'+''.join(f'<td>{x}</td>' for x in r)+'</tr>' for r in rows)
    return EQ+f'<table class="cl"><tr>{h}</tr>{b}</table>'
def tbl(x):
    rows=[[c.strip() for c in l.split(';;')] for l in x.strip().split('\n') if l.strip()]
    h=''.join(f'<th dir="auto">{c}</th>' for c in rows[0])
    b=''.join('<tr>'+''.join(f'<td dir="auto">{c}</td>' for c in r)+'</tr>' for r in rows[1:])
    return EQ+f'<table class="cl" style="width:92%"><tr>{h}</tr>{b}</table>'
def render(raw):
    s=raw
    def wrap(tag,fn):
        nonlocal s
        s=re.sub(r'\{'+tag+r'\}(.*?)\{/'+tag+r'\}',lambda m: fn(m.group(1).strip()),s,flags=re.S)
    sp=lambda x:[i.strip() for i in re.split(r'\|\s*\n',x) if i.strip()]
    wrap('ul',lambda x: ul(sp(x))); wrap('steps',lambda x: steps(sp(x)))
    wrap('tbl',tbl); wrap('note',note); wrap('warn',warn); wrap('fig',lambda x: fig(*x.split('|',1)))
    s=re.sub(r'\[\[(.+?)\]\]',lambda m: ltr(m.group(1)),s)
    for k in ('{ul}','{steps}','[[','{note}','{tbl}','{fig}','{warn}','{/'):
        assert k not in s,('unexpanded',k,s[s.find(k)-100:s.find(k)+60])
    return s
