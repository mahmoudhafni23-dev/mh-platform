# -*- coding: utf-8 -*-
"""Helpers for project-spec explainers: auto-wrap Latin/number runs as LTR."""
import re
from common import page, ltr, tbl, steps, ul, note, warn, fig
_R=re.compile(r"[A-Za-z0-9\u2265\u2264][A-Za-z0-9 ./\\\-:%\u00b2\u00b3\u00b5\u00b0\u2265\u2264\u00d7+,،=<>*&'\u2019\"]*(?:\([A-Za-z0-9 ./\-:%\u00b2\u00b3\u00b5\u00b0\u2265\u2264\u00d7+,=<>]*\))?")
def A(t):
    t=re.sub(r'<span class="ltr">(.*?)</span>',r'\1',t)
    def f(m):
        s=m.group(0); core=s.rstrip(' ,،.:-'); tail=s[len(core):]
        if not re.search(r'[A-Za-z0-9]',core): return s
        return '<span class="ltr">'+core+'</span>'+tail
    parts=re.split(r'(<[^>]+>)',t)
    return ''.join(p if p.startswith('<') and p.endswith('>') else _R.sub(f,p) for p in parts)
_D=str.maketrans('٠١٢٣٤٥٦٧٨٩','0123456789')
def _hd(t): return re.sub(r'(\d)-(\d)',r'\1.\2',t.translate(_D))
def H(t): return '<h1>'+A(_hd(t))+'</h1>'
def H3(t): return '<h3>'+A(_hd(t))+'</h3>'
def U(items): return ul([A(i) for i in items])
def P(t): return '<p>'+A(t)+'</p>'
def N(t): return note(A(t))
def W(t): return warn(A(t))
def T(head,rows): return tbl([A(h) for h in head],[[A(str(c)) for c in r] for r in rows])
