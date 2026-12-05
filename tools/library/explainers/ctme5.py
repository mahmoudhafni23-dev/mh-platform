# -*- coding: utf-8 -*-
import os,re
from common import page, ltr
from rawlib import render, table
OUT="/tmp/ctme5.pdf"
D=os.path.dirname(os.path.abspath(__file__))
parts=[open(os.path.join(D,f'ctme5_{k}.txt'),encoding='utf8').read() for k in ['a1','a2','b1','b2','b3','c1','d1','d2']]
s=''.join(parts)
s=re.sub(r'\|[ \t]*\n(\{/(?:ul|steps)\})',r'\n\1',s)
s=re.sub(r'(?m)^([A-Za-z])',lambda m:'&#8207;'+m.group(1),s)
s=render(s)
assert '@@' not in s
page('NRMCA CTME (Part 5)','دليل NRMCA CTME: الجزء الخامس من 7: أساسيات المتانة والطرق الإحصائية الأساسية','شرح بالعامية المصرية',s,'NRMCA CTME Student Guide, Fundamentals of Durability + Basic Statistical Methods (Oct 2019) — شرح مبني على نص دليل NRMCA CTME (الأصل غير مستضاف) — الجزء 5 من 7: الفصلين 13 و14 (المتانة، الإحصاء)',OUT)
print('ok')
