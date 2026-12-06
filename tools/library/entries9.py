# -*- coding: utf-8 -*-
# Batch 6: SCC explainers built from user-supplied copies
ENTRIES = []

def _e(code,org,topic,edition,title_ar,title_en,desc_ar,desc_en,kw,url,items,src=None):
    ENTRIES.append(dict(code=code,org=org,topic=topic,edition=edition,title_ar=title_ar,title_en=title_en,desc_ar=desc_ar,desc_en=desc_en,keywords=kw,official_url=url,
     source_ar=src or ("الشرح مبني على نسخة المستخدم من "+edition+" وكل رقم فيه منسوب لبند المواصفة. ملف PDF يتضمن الجداول والأشكال (معاد رسمها وبناؤها)."),importance=4,
     explain=[{"h":"محتوى الشرح","items":items}]))

_e("WSDOT FOP ASTM C1611","WSDOT","concrete","WSDOT FOP C1611 (2017)","اختبار انتشار الرزغة للخرسانة ذاتية الدمك SCC (WSDOT C1611)","Slump Flow of Self-Consolidating Concrete (WSDOT FOP for ASTM C1611)",
 "شرح تعليمي بالعامية المصرية لإجراء WSDOT الميداني لاختبار انتشار الرزغة للخرسانة ذاتية الدمك: التعريفات الأربعة، القاعدة 36 in.، إجراء B بالقالب المقلوب الإجباري، الرفع 9±3 in. في 3±1 s خلال 2.5 دقيقة، قياس القطرين شاملاً الهالة وقاعدة الإلغاء، وكشف تقييم الأداء. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the WSDOT field procedure for the SCC slump-flow test: the four definitions, 36 in. base plate, mandatory inverted-mold Procedure B, the 9±3 in. lift in 3±1 s within 2.5 minutes, two-diameter measurement including halo and the invalidity rule, performance exam checklist.",
 "WSDOT ASTM C1611 انتشار رزغة خرسانة ذاتية الدمك slump flow SCC","https://wsdot.wa.gov/engineering-standards/all-manuals-and-standards/manuals/materials-manual",
 ["إجراء B بالقالب المقلوب إجباري عند WSDOT. (8.2)","الرفع 9±3 in. في 3±1 s والاختبار كله خلال 2.5 دقيقة. (8.3)","الهالة تدخل في قطر الانتشار وفرق القطرين أكتر من 2 in. يلغي الاختبار. (8.4، 8.5)","الإبلاغ بالمتوسط لأقرب 1/4 in. على تذكرة التسليم مع اسم المختبِر. (9.2، 10)"],
 src="الشرح مبني على نسخة المستخدم من WSDOT FOP for ASTM C1611 (M 46-01.27، إبريل 2017) — وثيقة حكومية عامة — وكل رقم فيه منسوب لبند المواصفة.")

_e("WSDOT FOP ASTM C1621","WSDOT","concrete","WSDOT FOP C1621 (2017)","اختبار قابلية مرور الخرسانة ذاتية الدمك بحلقة J-Ring (WSDOT C1621)","Passing Ability of Self-Consolidating Concrete by J-Ring (WSDOT FOP for ASTM C1621)",
 "شرح تعليمي بالعامية المصرية لإجراء WSDOT الميداني لاختبار قابلية المرور بحلقة J-Ring: أبعاد الحلقة و16 سيخاً مع الأشكال 1 إلى 3 من المصدر وملحوظة عن أخطاء التحويل المطبوعة في الأصل، إجراء B المقلوب، الاختباران خلال 6 دقائق، فرق الانتشارين وجدول تقييم الانسداد، وكشف تقييم الأداء. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the WSDOT field procedure for the J-Ring passing-ability test: ring dimensions and 16 rods with the original Figs 1-3 cropped from the source and dimension table including a note on the printed conversion errors in the source, inverted Procedure B, both tests within 6 minutes, flow difference and the blocking assessment table, performance exam checklist.",
 "WSDOT ASTM C1621 حلقة J-Ring قابلية مرور خرسانة ذاتية الدمك passing ability SCC","https://wsdot.wa.gov/engineering-standards/all-manuals-and-standards/manuals/materials-manual",
 ["الحلقة قطر 12 in. و16 سيخاً قطر 5/8 in. طول 4 in. مع شكل 1 من المصدر. (3.2.2، 6.1، شكل 1)","فرق أقل من 1 in. مرور كويس وأكتر من 2 in. ضعيف مع نفس وضع القالب. (5.1)","الاختباران مع الحلقة ومن غيرها خلال 6 دقائق بنفس إجراء الملء. (8.5)","جدول تقييم الانسداد الثلاثي والإبلاغ لأقرب 1/2 in. (10، 11)"],
 src="الشرح مبني على نسخة المستخدم من WSDOT FOP for ASTM C1621/C1621M (M 46-01.27، إبريل 2017) — وثيقة حكومية عامة — وكل رقم فيه منسوب لبند المواصفة. ملف PDF يتضمن الأشكال الثلاثة مقصوصة من المصدر.")

_e("BS EN 12350-9:2010","BS","concrete","BS EN 12350-9:2010","اختبار قمع V للخرسانة ذاتية الدمك SCC (BS EN 12350-9)","Testing fresh concrete - Part 9: Self-compacting concrete - V-funnel test (BS EN 12350-9)",
 "شرح تعليمي بالعامية المصرية لاختبار قمع V الأوروبي للخرسانة ذاتية الدمك: اللزوجة وقابلية الملء، أبعاد القمع مع شكل 1 من المصدر، عينة 12 L، انتظار 10±2 s والقياس لـ 0.1 s حتى أول رؤية رأسية، قاعدة الانسدادين، بنود التقرير، وجدول التكرارية وإعادة الإنتاج. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the European V-funnel test for SCC: viscosity and filling ability, funnel dimensions with the original Figs 1-3 cropped from the source, 12 L sample, the 10±2 s wait and 0.1 s timing to first vertical see-through, the two-blockage rule, report items, repeatability and reproducibility table.",
 "BS EN 12350-9 قمع V خرسانة ذاتية الدمك V-funnel SCC لزوجة","https://standards.iteh.ai/catalog/standards/cen/9b2251a3-93f7-4b36-9ff0-b072dc1/en-12350-9-2010",
 ["الاختبار غير مناسب لركام أكبر من 22.4 mm. (1)","انتظار 10±2 s بعد الملء ثم فتح البوابة والقياس لـ 0.1 s حتى أول رؤية رأسية خلال القمع. (6)","انسداد أول يعاد الاختبار وانسداد ثانٍ يعني خرسانة غير مؤهلة. (6)","جدول r وR: من 0.4/0.6 s عند 3.0 s لحد 4.4/6.6 s فوق 15 s. (جدول 1)"],
 src="الشرح مبني على نسخة المستخدم المرخصة من BS EN 12350-9:2010 وكل رقم فيه منسوب لبند المواصفة. ملف PDF يتضمن شكل القمع معاد رسمه وجدول الدقة معاد بناؤه. (المصدر مرخص — لا يستضاف.)")
