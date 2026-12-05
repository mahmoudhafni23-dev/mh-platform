# -*- coding: utf-8 -*-
import os,re
from common import page, ltr
from rawlib import render, table
OUT="/tmp/ms2p7.pdf"
D=os.path.dirname(os.path.abspath(__file__))
parts=[open(os.path.join(D,f'ms2p7_{k}.txt'),encoding='utf8').read() for k in ['a1','a2','a3','a4','b1','b2','b3','b4','b5']]
s=''.join(parts)
s=re.sub(r'\|[ \t]*\n(\{/(?:ul|steps)\})',r'\n\1',s)
s=re.sub(r'(?m)^([A-Za-z])',lambda m:'&#8207;'+m.group(1),s)
s=render(s)
assert '@@' not in s
page('MS-2 (Part 7)','طرق تصميم الخلطات الأسفلتية — الجزء السابع والأخير: المواد المعاد تدويرها والخلطات الخاصة والتحقق الميداني','شرح بالعامية المصرية',s,'Asphalt Mix Design Methods (MS-2), 7th ed. — شرح مبني على نص MS-2 (الأصل غير مستضاف) — الجزء 7 من 7: الفصول 11 و12 و13 (المواد المعاد تدويرها والخلطات الخاصة والتحقق الميداني)',OUT)
print('ok')
