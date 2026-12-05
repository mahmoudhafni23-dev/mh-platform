# -*- coding: utf-8 -*-
import os,re
from common import page, ltr
from rawlib import render, table
OUT="/tmp/ms2p1.pdf"
D=os.path.dirname(os.path.abspath(__file__))
parts=[open(os.path.join(D,f'ms2p1_{k}.txt'),encoding='utf8').read() for k in ['a','b']]
s=''.join(parts)
s=re.sub(r'\|[ \t]*\n(\{/(?:ul|steps)\})',r'\n\1',s)
s=render(s)
assert '@@' not in s
page('MS-2 (Part 1)','طرق تصميم الخلطات الأسفلتية — الجزء الأول: المقدمة وسلوك الخلطة','شرح بالعامية المصرية',s,'Asphalt Mix Design Methods (MS-2), 7th ed. — شرح مبني على نص MS-2 (الأصل غير مستضاف) — الجزء 1 من 7: المقدمة + الفصل 1 (مقدمة) + الفصل 2 (سلوك الخلطة)',OUT)
print('ok')
