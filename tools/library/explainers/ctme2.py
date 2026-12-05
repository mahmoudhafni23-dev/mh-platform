# -*- coding: utf-8 -*-
import os,re
from common import page, ltr
from rawlib import render, table
OUT="/tmp/ctme2.pdf"
D=os.path.dirname(os.path.abspath(__file__))
parts=[open(os.path.join(D,f'ctme2_{k}.txt'),encoding='utf8').read() for k in ['a1','a2','b1','b2','c1','c2']]
s=''.join(parts)
s=re.sub(r'\|[ \t]*\n(\{/(?:ul|steps)\})',r'\n\1',s)
s=re.sub(r'(?m)^([A-Za-z])',lambda m:'&#8207;'+m.group(1),s)
s=render(s)
assert '@@' not in s
page('NRMCA CTME (Part 2)','دليل NRMCA CTME: أساسيات الخرسانة الجيدة — الجزء الثاني من 7: السلاج ودخان السيليكا والإماهة والركام','شرح بالعامية المصرية',s,'NRMCA CTME Student Guide, Fundamentals of Quality Concrete (Oct 2019) — شرح مبني على نص دليل NRMCA CTME (الأصل غير مستضاف) — الجزء 2 من 7: الفصول 4 و5 و6 و7 (أسمنت السلاج، دخان السيليكا، الإماهة وبنية المسام والنفاذية، الركام المستخدم في الخرسانة)',OUT)
print('ok')
