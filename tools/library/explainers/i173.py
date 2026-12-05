# -*- coding: utf-8 -*-
import os
from common import page, ltr
from rawlib import render, table
OUT="/tmp/i173.pdf"
L=lambda x: ltr(str(x))
def T(head,rows): return table([L(h) if h.isascii() else h for h in head],[[L(c) if str(c).isascii() else c for c in r] for r in rows])
tabs={
'@@T1@@':T(['Verbal form','الأفعال','المعنى'],[['shall','shall','متطلب (إلزامي)'],['should','should','توصية'],['may','may','سماح'],['can','can','إمكانية أو قدرة']]),
'@@T2@@':T(['المعرفة (Knowledge)','مراجعة التقارير واتخاذ قرار الإصدار','التدقيق وقيادة فريق التدقيق'],[['المفاهيم الأساسية ومبادئ إدارة الجودة','6.2','5.2'],['سياق المنظمة','','5.3'],['منتجات وخدمات وعمليات وتنظيم العميل','','5.4']]),
'@@T3@@':T(['الوظيفة','بنود المعرفة','المرجع العام'],[['عضو فريق التدقيق / قائد الفريق','5.2 و5.3 و5.4','بند 5 + 17021-1'],['مراجع التقارير / متخذ القرار','6.2','بند 6 + 17021-1'],['تحديد الكفاءة لكل وظيفة','الجدول A.1 من 17021-1','بند 4']]),
}
RAW=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'i173_raw.txt'),encoding='utf8').read()
s=render(RAW)
for k,v in tabs.items():
    assert k in s,k
    s=s.replace(k,v)
assert '@@' not in s
page('ISO/IEC 17021-3:2017','كفاءة تدقيق وإصدار شهادات أنظمة إدارة الجودة','شرح بالعامية المصرية',s,'ISO/IEC 17021-3:2017',OUT)
print('ok')
