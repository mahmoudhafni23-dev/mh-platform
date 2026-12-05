# -*- coding: utf-8 -*-
# Batch 8: D6307 and following
ENTRIES = []

def _e(code,org,topic,edition,title_ar,title_en,desc_ar,desc_en,kw,url,items,src=None):
    ENTRIES.append(dict(code=code,org=org,topic=topic,edition=edition,title_ar=title_ar,title_en=title_en,desc_ar=desc_ar,desc_en=desc_en,keywords=kw,official_url=url,
     source_ar=src or ("الشرح مبني على نسخة المستخدم من "+edition+" وكل رقم فيه منسوب لبند المواصفة. ملف PDF يتضمن الجداول والمعادلات."),importance=4,
     explain=[{"h":"محتوى الشرح","items":items}]))

_e("ASTM D6307-98","ASTM","asphalt","D6307-98","محتوى البيتومين في الخلطة الأسفلتية بطريقة الحرق (ASTM D6307)","Asphalt Content of Hot-Mix Asphalt by Ignition Method (ASTM D6307)",
 "شرح تعليمي بالعامية المصرية لاختبار محتوى البيتومين بالحرق عند 540°C: الطريقتان A وB وأجهزة كل منهما وحجم العينة بجدول 1، معايرة معامل CF بثلاث عينات ومعادلاته الأربع، الإجراء الكامل لكل طريقة وشرط ثبات الوزن 0.01%، التقرير، والدقة. مع مثال محسوب بأرقام مفترضة موسومة. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the ignition-method asphalt content test at 540 C: Methods A and B, apparatus, Table 1 sample sizes, three-sample calibration factor CF with all four equations, full procedure for each method with the 0.01% constant-mass rule, report and precision, plus a labeled worked example with assumed numbers.",
 "ASTM D6307 محتوى البيتومين طريقة الحرق ignition furnace asphalt content HMA","https://www.astm.org/d6307-98.html",
 ["الطريقة A بفرن بميزان داخلي والطريقة B بدونه ودرجة الحرق 540±5°C. (3.1، 10.3)","معايرة CF بثلاث عينات لكل نوع خلطة بمعادلتي CF والمتوسط. (9، 12)","ثبات الوزن 0.01% لثلاث فترات متتالية كل 1 min (أ) أو بالتسخين المتكرر 15 min (ب). (10.7، 13.14)","المعادلة %AC = (MB-MA)/MB x 100 - CF مع مثال بأرقام مفترضة موسومة. (10.9، 13.16)","الدقة: انحراف 0.04% داخل المعمل و0.06% بين المعامل. (15.1، 15.2)"])
