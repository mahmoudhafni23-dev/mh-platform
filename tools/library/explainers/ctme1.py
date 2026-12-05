# -*- coding: utf-8 -*-
import os,re
from common import page, ltr
from rawlib import render, table
OUT="/tmp/ctme1.pdf"
D=os.path.dirname(os.path.abspath(__file__))
parts=[open(os.path.join(D,f'ctme1_{k}.txt'),encoding='utf8').read() for k in ['a1','a2','b1','b2','c1','c2']]
s=''.join(parts)
s=re.sub(r'\|[ \t]*\n(\{/(?:ul|steps)\})',r'\n\1',s)
s=re.sub(r'(?m)^([A-Za-z])',lambda m:'&#8207;'+m.group(1),s)
s=render(s)
assert '@@' not in s
page('NRMCA CTME (Part 1)','دليل NRMCA CTME: أساسيات الخرسانة الجيدة — الجزء الأول من 7: أساسيات الخرسانة والأسمنت والرماد المتطاير','شرح بالعامية المصرية',s,'NRMCA CTME Student Guide, Fundamentals of Quality Concrete (Oct 2019) — شرح مبني على نص دليل NRMCA CTME (الأصل غير مستضاف) — الجزء 1 من 7: الفصول 1 و2 و3 (أساسيات الخرسانة، الأسمنت البورتلاندي والمخلوط، الرماد المتطاير والبوزولانات الطبيعية)',OUT)
print('ok')
