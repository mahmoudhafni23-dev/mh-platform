# -*- coding: utf-8 -*-
import os,re
from common import ltr
from rawlib import render
HERE=os.path.dirname(os.path.abspath(__file__))
CSS=open(os.path.join(HERE,'style.css')).read()
OUT="/tmp/platform-report-v3.pdf"
parts=[open(os.path.join(HERE,f'report3_{k}.txt'),encoding='utf8').read() for k in ['a','b','c']]
s=''.join(parts)
s=re.sub(r'\|[ \t]*\n(\{/(?:ul|steps)\})',r'\n\1',s)
s=re.sub(r'(?m)^([A-Za-z])',lambda m:'&#8207;'+m.group(1),s)
s=render(s)
assert '@@' not in s
title_ar='تقرير شامل عن المنصة: ما تم إنجازه ومراجعة فنية وهندسية كاملة — نسخة مصححة v3'
h=f'''<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>{title_ar} — محمود حفني</title><style>{CSS}</style></head><body>
<div class="cover"><img src="assets/logo.jpg" alt="MH"><h1>{title_ar}</h1><div class="sub">{ltr('MH Platform Report')} — 6 ديسمبر 2026</div>
<div class="by">إعداد: م. محمود حفني</div><div class="by">مهندس جيولوجي — اختبارات مواد وضبط جودة</div>
<div class="disc"><b>عن التقرير:</b> نسخة مصححة (v3) من التقرير الشامل عن منصة محمود حفني للمواصفات الهندسية وشرح الأكواد، بناءً على مراجعتين للمهندس يوم 6 ديسمبر 2026: النسخة v2 طبقت 7 تصحيحات، وهذه النسخة تطبق 3 تعديلات نهائية: إظهار حالة عدم الاعتماد بجوار مركز التقارير والتقرير المجمع في جدول المكونات، وتصحيح عبارة نقاط القوة عن مركز التقارير لتصف التصميم المعتمد فقط، وتخفيف الصياغة القانونية في قسم حقوق النشر لتكون احترازية. الأرقام الموثقة لم تتغير عن النسخة الأولى.</div></div>
{s}</body></html>'''
hp=os.path.join(HERE,'platform-report.html')
open(hp,'w').write(h)
from playwright.sync_api import sync_playwright
ft='<div style="width:100%;font-size:8px;color:#8a8a8e;text-align:center;border-top:0.5px solid #d4af37;margin:0 16mm;padding-top:3px;font-family:sans-serif">تقرير المنصة الشامل — نسخة مصححة v3 | إعداد: محمود حفني — MH | <span class="pageNumber"></span> / <span class="totalPages"></span></div>'
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=br.new_page();pg.goto('file://'+hp);pg.wait_for_timeout(500)
    pg.pdf(path=OUT,format='A4',print_background=True,display_header_footer=True,header_template='<div></div>',footer_template=ft,margin={'top':'18mm','bottom':'24mm','left':'16mm','right':'16mm'})
    br.close()
os.remove(hp)
print('ok')
