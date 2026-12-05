# -*- coding: utf-8 -*-
import os
from common import page, ltr
from rawlib import render, table
OUT="/tmp/d1556.pdf"
L=lambda x: ltr(str(x))
def T(head,rows): return table([L(h) if h.isascii() else h for h in head],[[L(c) for c in r] for r in rows])
tabs={'@@T1@@':T(['Maximum Particle Size in. (mm)','Minimum Test Hole Volume cm³','Minimum Test Hole Volume ft³'],[['½ (12.7)','1415','0.05'],['1 (25.4)','2125','0.075'],['1½ (38)','2830','0.1']])}
RAW=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'d1556_raw.txt'),encoding='utf8').read()
s=render(RAW)
for k,v in tabs.items():
    assert k in s,k
    s=s.replace(k,v)
assert '@@' not in s
page('ASTM D1556-07','كثافة التربة في الموقع بطريقة مخروط الرمل','شرح بالعامية المصرية',s,'ASTM D1556-07',OUT)
print('ok')
