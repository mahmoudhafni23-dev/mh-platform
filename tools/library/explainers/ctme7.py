# -*- coding: utf-8 -*-
import os,re
from common import page, ltr
from rawlib import render, table
OUT="/tmp/ctme7.pdf"
D=os.path.dirname(os.path.abspath(__file__))
parts=[open(os.path.join(D,f'ctme7_{k}.txt'),encoding='utf8').read() for k in ['a1','a2','a3','b1','b2']]
s=''.join(parts)
s=re.sub(r'\|[ \t]*\n(\{/(?:ul|steps)\})',r'\n\1',s)
s=re.sub(r'(?m)^([A-Za-z])',lambda m:'&#8207;'+m.group(1),s)
s=render(s)
assert '@@' not in s
page('NRMCA CTME (Part 7)','دليل NRMCA CTME: الجزء السابع من 7: التعامل مع الخرسانة وصبها وتشطيبها والطقس الحار والبارد','شرح بالعامية المصرية',s,'NRMCA CTME Student Guide, Handling, Placing and Finishing + Concrete in Extreme Weather (Oct 2019) — شرح مبني على نص دليل NRMCA CTME (الأصل غير مستضاف) — الجزء 7 من 7 (الأخير): الفصلان 19 و20',OUT)
print('ok')
