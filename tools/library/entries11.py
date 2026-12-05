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

_e("Gaziantep Univ. CE499 (2020)","University","concrete","CE499 2020","اختبارات الخرسانة الطازجة والمتصلبة - دليل معمل جامعة غازي عنتاب (CE499)","Fresh and Hardened Concrete Tests - Gaziantep University CE499 lab manual (2020)",
 "شرح تعليمي بالعامية المصرية لدليل معمل طلابي: ضغط المكعبات ومقاومة الانحناء والشد بالانشطار ومطرقة الارتداد وسرعة الموجات فوق الصوتية، بالإجراءات والمعادلات وجداول الجودة، مع تنبيهات على أخطاء ومنقولات في المصدر. شرح من إعداد محمود حفني وليس بديلاً عن المواصفات الرسمية.",
 "Colloquial Egyptian-Arabic explainer of a university concrete lab manual: cube compression, flexure, splitting tensile, rebound hammer and UPV, with procedures, formulas and quality tables, plus notes on source oddities. Not a substitute for the official standards.",
 "غازي عنتاب CE499 دليل معمل خرسانة ضغط انحناء انشطار مطرقة شميدت UPV concrete lab manual rebound hammer","",
 ["ضغط المكعبات: العمر والأجهزة والإجراء (12 خطوة) ونسبة المقاومة بالعمر وجدول الرتب C15 حتى C45. (1.2 إلى 1.6.1)","الانحناء: حالات الحساب الثلاث (داخل الثلث الأوسط، خارجه بحد 5%، أو إلغاء النتيجة) ومعدلات التحميل. (2.4، 2.5)","الشد بالانشطار: شرائح بليوود 3.175 مم وعرض 25 مم ومعدل 689 إلى 1380 kPa/min و T = 2P/πLd. (3.4، 3.5)","مطرقة الارتداد: الإجراء وحد 6 وحدات عن المتوسط وجداول الطاقة والجودة. (4.4، جدول 4.1، 4.3)","الموجات فوق الصوتية: طرق ترتيب المحولات والمعايرة وقياس السرعة وعمق الشرخ وجدول الجودة. (5.2 إلى 5.5، جدول 5.2)"],
 src="الشرح مبني على ملف دليل المعمل الذي أرسله المستخدم، ولم يُرفع الملف الأصلي لأنه ورقة طلابية. الأرقام منسوبة لأقسام الملف.")
