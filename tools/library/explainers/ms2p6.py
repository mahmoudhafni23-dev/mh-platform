# -*- coding: utf-8 -*-
import os,re
from common import page, ltr
from rawlib import render, table
OUT="/tmp/ms2p6.pdf"
D=os.path.dirname(os.path.abspath(__file__))
parts=[open(os.path.join(D,f'ms2p6_{k}.txt'),encoding='utf8').read() for k in ['a1','a2','b1','b2','b3','b4']]
s=''.join(parts)
s=re.sub(r'\|[ \t]*\n(\{/(?:ul|steps)\})',r'\n\1',s)
s=render(s)
assert '@@' not in s
page('MS-2 (Part 6)','طرق تصميم الخلطات الأسفلتية — الجزء السادس: الحساسية للرطوبة واختبارات أداء الخلطات','شرح بالعامية المصرية',s,'Asphalt Mix Design Methods (MS-2), 7th ed. — شرح مبني على نص MS-2 (الأصل غير مستضاف) — الجزء 6 من 7: الفصلان 9 و10 (الحساسية للرطوبة واختبارات أداء الخلطات)',OUT)
print('ok')
