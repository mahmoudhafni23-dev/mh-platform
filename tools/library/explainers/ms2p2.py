# -*- coding: utf-8 -*-
import os,re
from common import page, ltr
from rawlib import render, table
OUT="/tmp/ms2p2.pdf"
D=os.path.dirname(os.path.abspath(__file__))
parts=[open(os.path.join(D,f'ms2p2_{k}.txt'),encoding='utf8').read() for k in ['a1','a2','a3','a4','b1','b2','b3','b4']]
s=''.join(parts)
s=re.sub(r'\|[ \t]*\n(\{/(?:ul|steps)\})',r'\n\1',s)
s=render(s)
assert '@@' not in s
page('MS-2 (Part 2)','طرق تصميم الخلطات الأسفلتية — الجزء الثاني: اختيار المواد والاختبار المعملي','شرح بالعامية المصرية',s,'Asphalt Mix Design Methods (MS-2), 7th ed. — شرح مبني على نص MS-2 (الأصل غير مستضاف) — الجزء 2 من 7: الفصل 3 (اختيار المواد وترصيص الركام) + الفصل 4 (اختبار الخلطات في المعمل)',OUT)
print('ok')
