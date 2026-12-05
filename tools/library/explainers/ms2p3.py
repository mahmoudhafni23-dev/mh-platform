# -*- coding: utf-8 -*-
import os,re
from common import page, ltr
from rawlib import render, table
OUT="/tmp/ms2p3.pdf"
D=os.path.dirname(os.path.abspath(__file__))
parts=[open(os.path.join(D,f'ms2p3_{k}.txt'),encoding='utf8').read() for k in ['a1','a2','a3','b1','b2','b3']]
s=''.join(parts)
s=re.sub(r'\|[ \t]*\n(\{/(?:ul|steps)\})',r'\n\1',s)
s=render(s)
assert '@@' not in s
page('MS-2 (Part 3)','طرق تصميم الخلطات الأسفلتية — الجزء الثالث: الخواص الحجمية للخلطات المدموكة','شرح بالعامية المصرية',s,'Asphalt Mix Design Methods (MS-2), 7th ed. — شرح مبني على نص MS-2 (الأصل غير مستضاف) — الجزء 3 من 7: الفصل 5 (الخواص الحجمية للخلطات الرصفية المدموكة)',OUT)
print('ok')
