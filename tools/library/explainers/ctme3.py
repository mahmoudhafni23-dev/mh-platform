# -*- coding: utf-8 -*-
import os,re
from common import page, ltr
from rawlib import render, table
OUT="/tmp/ctme3.pdf"
D=os.path.dirname(os.path.abspath(__file__))
parts=[open(os.path.join(D,f'ctme3_{k}.txt'),encoding='utf8').read() for k in ['a1','a2','b1','b2','c1','c2']]
s=''.join(parts)
s=re.sub(r'\|[ \t]*\n(\{/(?:ul|steps)\})',r'\n\1',s)
s=re.sub(r'(?m)^([A-Za-z])',lambda m:'&#8207;'+m.group(1),s)
s=render(s)
assert '@@' not in s
page('NRMCA CTME (Part 3)','دليل NRMCA CTME: الجزء التالت من 7: فحوص وحسابات الركام والإضافات الكيميائية','شرح بالعامية المصرية',s,'NRMCA CTME Student Guide, Aggregates Test Methods & Calculations + Chemical Admixtures (Oct 2019) — شرح مبني على نص دليل NRMCA CTME (الأصل غير مستضاف) — الجزء 3 من 7: الفصلين 8 و9 (فحوص وحسابات الركام، الإضافات الكيميائية)',OUT)
print('ok')
