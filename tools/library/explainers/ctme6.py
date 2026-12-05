# -*- coding: utf-8 -*-
import os,re
from common import page, ltr
from rawlib import render, table
OUT="/tmp/ctme6.pdf"
D=os.path.dirname(os.path.abspath(__file__))
parts=[open(os.path.join(D,f'ctme6_{k}.txt'),encoding='utf8').read() for k in ['a1','a2','b1','c1','d1']]
s=''.join(parts)
s=re.sub(r'\|[ \t]*\n(\{/(?:ul|steps)\})',r'\n\1',s)
s=re.sub(r'(?m)^([A-Za-z])',lambda m:'&#8207;'+m.group(1),s)
s=render(s)
assert '@@' not in s
page('NRMCA CTME (Part 6)','دليل NRMCA CTME: الجزء السادس من 7: متطلبات ACI واختبارات الخرسانة ومراقبة الجودة','شرح بالعامية المصرية',s,'NRMCA CTME Student Guide, ACI Requirements + Fresh Concrete Tests + Testing Hardened Concrete + Quality Control Procedures (Oct 2019) — شرح مبني على نص دليل NRMCA CTME (الأصل غير مستضاف) — الجزء 6 من 7: الفصول 15 إلى 18',OUT)
print('ok')
