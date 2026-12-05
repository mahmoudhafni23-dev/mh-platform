# -*- coding: utf-8 -*-
import os,re
from common import page, ltr
from rawlib import render, table
OUT="/tmp/ctme4.pdf"
D=os.path.dirname(os.path.abspath(__file__))
parts=[open(os.path.join(D,f'ctme4_{k}.txt'),encoding='utf8').read() for k in ['a1','a2','b1','b2','c1','c2','d1','d2','e1']]
s=''.join(parts)
s=re.sub(r'\|[ \t]*\n(\{/(?:ul|steps)\})',r'\n\1',s)
s=re.sub(r'(?m)^([A-Za-z])',lambda m:'&#8207;'+m.group(1),s)
s=render(s)
assert '@@' not in s
page('NRMCA CTME (Part 4)','دليل NRMCA CTME: الجزء الرابع من 7: تناسب الخلطات، الإنتاج والتسليم وASTM C94، الانكماش والتشقق','شرح بالعامية المصرية',s,'NRMCA CTME Student Guide, Proportioning + Production, Delivery and ASTM C94 + Shrinkage & Cracking (Oct 2019) — شرح مبني على نص دليل NRMCA CTME (الأصل غير مستضاف) — الجزء 4 من 7: الفصول 10 و11 و12',OUT)
print('ok')
