# -*- coding: utf-8 -*-
# Standards that have our own explainer PDF; file/pages are attached in build.py
ENTRIES = []

def _e(code,org,topic,edition,title_ar,title_en,desc_ar,desc_en,kw,url,items,src=None):
    ENTRIES.append(dict(code=code,org=org,topic=topic,edition=edition,title_ar=title_ar,title_en=title_en,desc_ar=desc_ar,desc_en=desc_en,keywords=kw,official_url=url,
     source_ar=src or ("الشرح مبني على نسخة المستخدم من "+edition+" وكل رقم فيه منسوب لبند المواصفة. ملف PDF يتضمن الجداول والرسومات (مرسومة من جديد)."),importance=4,
     explain=[{"h":"محتوى الشرح","items":items}]))

_e("ASTM C138/C138M-17a","ASTM","concrete","C138/C138M-17a (مع ملاحظات من C138/C138M-01a)","الكثافة (الوزن الوحدوي) والإنتاجية ونسبة الهواء للخرسانة - الوزنية (ASTM C138)","Density (Unit Weight), Yield, and Air Content (Gravimetric) of Concrete (ASTM C138)",
 "شرح تعليمي بالعامية المصرية لاختبار كثافة الخرسانة الطازجة: الأجهزة والأقدام، اختيار طريقة الدمك حسب الهبوط، المعادلات التسع، المثال الكامل من ملحق المواصفة، والدقة. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the fresh concrete density, yield and gravimetric air content test: apparatus and measures, consolidation by slump, all nine equations, the full appendix sample calculation, precision.",
 "ASTM C138 كثافة وزن وحدوي إنتاجية هواء خرسانة طازجة unit weight yield air content","https://www.astm.org/c0138_c0138m-17a.html",
 ["اختيار طريقة الدمك حسب الهبوط: دك فوق 75 mm، وهزاز تحت 25 mm. (6.1)","الدك 25 ضربة لكل طبقة من 3 (أقدام 14 L). (6.3)","المعادلات التسع: الكثافة والنظرية والإنتاجية والنسبية والأسمنت والهواء. (7)","المثال الحسابي الكامل من ملحق X1 بنتيجة هواء 5.2%.","جدول سعات الأقدام (جدول 1) وجدول الدقة (9)."],
 src="الشرح مبني على نسخة المستخدم من C138/C138M-17a (مع ملاحظات من C138/C138M-01a) وكل رقم فيه منسوب لبند المواصفة. ملف PDF يتضمن الجداول معاد بناؤها.")

_e("ASTM C142/C142M-17","ASTM","aggregates","C142/C142M-17","كتل الطين والحبيبات سهلة التفتت في الركام (ASTM C142)","Clay Lumps and Friable Particles in Aggregates (ASTM C142)",
 "شرح تعليمي بالعامية المصرية لاختبار كتل الطين: العينات بعد C117، النقع 24 ساعة، التكسير بالأصابع، التنخيل الرطب، الحساب والمتوسط المرجح، والدقة. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the clay lumps and friable particles test: samples after C117, 24-h soaking, finger crushing, wet sieving, calculation and weighted average, precision.",
 "ASTM C142 كتل طين حبيبات هشة ركام clay lumps friable particles","https://www.astm.org/c0142_c0142m-17.html",
 ["المادة المتبقية بعد اختبار C117 هي أساس العينة. (6.1)","نقع 24 ± 4 ساعة ثم تكسير بين الإبهام والسبابة بدون ضافر. (7.1)","جدولا أقل كتلة للعينة ومنخل إزالة البقايا. (6.4، 7.1)","P = [(M − R) / M] × 100 ومتوسط مرجح للخشن. (8)","الدقة المؤقتة: مدى 1.7% بين المعملين. (9.1)"])

_e("ASTM C143/C143M-15a","ASTM","concrete","C143/C143M-15a (مع ملاحظات من C143/C143M-00)","هبوط (سلامب) الخرسانة الأسمنتية (ASTM C143)","Slump of Hydraulic-Cement Concrete (ASTM C143)",
 "شرح تعليمي بالعامية المصرية لاختبار السلامب: القالب وأبعاده وفحصه السنوي، الملء على 3 طبقات ودك 25 ضربة، رفع القالب في 5 ثوانٍ، القياس والتقرير، وجدول الدقة. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the slump test: mold dimensions and annual checks, three-layer filling and 25-stroke rodding, 5-second lift, measurement and report, precision table.",
 "ASTM C143 سلامب هبوط خرسانة قوام slump cone consistency","https://www.astm.org/c0143_c0143m-15a.html",
 ["القالب: قاعدة 200 mm وقمة 100 mm وارتفاع 300 mm، مع شكل مرسوم من جديد. (5.1)","3 طبقات × 25 ضربة دك. (7.1، 7.2)","رفع القالب 300 mm رأسياً في 5 ± 2 s، والاختبار كله خلال 2½ min. (7.3)","التقرير لأقرب 5 mm [¼ in.]. (8.1)","جدول الدقة: مشغّل واحد وبين المعامل لثلاثة مديات هبوط. (جدول 1)"],
 src="الشرح مبني على نسخة المستخدم من C143/C143M-15a (مع ملاحظات من C143/C143M-00) وكل رقم فيه منسوب لبند المواصفة. ملف PDF يتضمن شكل القالب مرسوماً من جديد وجدول الدقة معاد بناؤه.")

_e("ASTM C172/C172M-14a","ASTM","concrete","C172/C172M-14a (مع ملاحظات من C172-08)","أخذ عينات الخرسانة الطازجة (ASTM C172)","Sampling Freshly Mixed Concrete (ASTM C172)",
 "شرح تعليمي بالعامية المصرية لممارسة أخذ العينات: المواعيد الزمنية، حجم العينة، الأخذ من كل أنواع الخلاطات، والتنخيل الرطب للركام الكبير. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the fresh concrete sampling practice: time limits, sample size, sampling from every mixer type, wet-sieving of large aggregate.",
 "ASTM C172 أخذ عينات خرسانة طازجة تنخيل رطب sampling composite","https://www.astm.org/c0172_c0172m-14a.html",
 ["15 min كحد أقصى بين أول وآخر جزء من العينة المركبة. (4.1)","بدء الهبوط والحرارة والهواء خلال 5 min من آخر جزء. (4.1.2)","لا عينات قبل صرف 10% أو بعد 90% من الخلطة. (ملحوظة 3)","الخلاطات المستمرة: بعد صرف 140 L وانتظار 2 إلى 5 min. (5.2.4)","التنخيل الرطب للركام الكبير بطبقة حبة واحدة. (6.4)"],
 src="الشرح مبني على نسخة المستخدم من C172/C172M-14a (مع ملاحظات من C172-08) وكل رقم فيه منسوب لبند المواصفة.")

_e("ASTM C117-17","ASTM","aggregates","C117-17","المادة الأنعم من منخل 75 µm في الركام بالغسيل (ASTM C117)","Materials Finer than 75-µm (No. 200) Sieve in Mineral Aggregates by Washing (ASTM C117)",
 "شرح تعليمي بالعامية المصرية لاختبار الغسيل: الإجراء A بماء فقط وB بمادة ترطيب، المنخلين المتعششين، الحساب والتقرير، وجداول الدقة. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the wash test for material finer than the 75-µm sieve: Procedure A (water only) and B (wetting agent), nested sieves, calculation and report, precision tables.",
 "ASTM C117 غسيل دقيق 75 ميكرون مار من 200 washing fines","https://www.astm.org/c0117-17.html",
 ["الإجراء A ماء فقط هو الافتراضي إلا لو محدد غير كده. (1.2، 7.1)","جدول أقل كتلة للعينة حسب المقاس الاسمي (300 إلى 5000 g). (6.2)","التكرار لحد ما ماء الغسيل يصفى تماماً. (8.4)","A = [(B − C) / B] × 100 وتقرير لأقرب 0.1%. (10، 11)","جدول الدقة (جدول 1) ومقارنة عينتي 300 و500 g (جدول 2)."])
