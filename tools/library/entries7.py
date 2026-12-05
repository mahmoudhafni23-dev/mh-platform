# -*- coding: utf-8 -*-
# Standards that have our own explainer PDF; file/pages are attached in build.py
ENTRIES = []

def _e(code,org,topic,edition,title_ar,title_en,desc_ar,desc_en,kw,url,items,src=None):
    ENTRIES.append(dict(code=code,org=org,topic=topic,edition=edition,title_ar=title_ar,title_en=title_en,desc_ar=desc_ar,desc_en=desc_en,keywords=kw,official_url=url,
     source_ar=src or ("الشرح مبني على نسخة المستخدم من "+edition+" وكل رقم فيه منسوب لبند المواصفة. ملف PDF يتضمن الجداول والرسومات (مرسومة من جديد)."),importance=4,
     explain=[{"h":"محتوى الشرح","items":items}]))

_e("ASTM C231/C231M-97e1","ASTM","concrete","C231-97e1","نسبة الهواء في الخرسانة الطازجة بطريقة الضغط (ASTM C231)","Air Content of Freshly Mixed Concrete by the Pressure Method (ASTM C231)",
 "شرح تعليمي بالعامية المصرية لاختبار الهواء بالضغط: النوعان A وB بشكلين مرسومين من جديد، تفاصيل الأجهزة، المعايرة الكاملة من الملحق A1، معامل تصحيح الركام، إجراء كل نوع بالخطوات، معادلات الحساب، والدقة. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the pressure-method air content test: Type A and Type B meters with redrawn figures, apparatus details, full A1 calibration, aggregate correction factor, step-by-step procedures, calculation equations, precision.",
 "ASTM C231 هواء خرسانة طازجة طريقة الضغط air content pressure meter type A type B","https://www.astm.org/c0231_c0231m-97e01.html",
 ["الفرق بين جهازي النوع A (عمود مدرج) والنوع B (عداد ضغط) مع شكلين مرسومين من جديد. (4.1.1)","المعايرة: ثبات الحجم A1.6 إلى A1.9 وحساب الحجم الفعال R والقراءة K لكل نوع. (الملحق A1)","معامل تصحيح الركام G ومعادلتاه (1) و(2). (8.1)","إجراء النوع A بقراءتين h1 وh2 ومعادلاته (3) و(4)، وإجراء النوع B. (8.2، 8.3)","إعادة المعايرة بعد انتقال يزيد عن 183 m (600 ft) ارتفاعاً. (5.1)"],
 src="الشرح مبني على نسخة المستخدم من C231-97e1 وكل رقم فيه منسوب لبند المواصفة. ملف PDF يتضمن الشكلين وجداول الأجهزة والمعايرة معاد رسمها وبناؤها.")

_e("ASTM C511-98","ASTM","cement","C511-98","الدواليب والغرف الرطبة وتنكات التخزين المائي لاختبارات الأسمنت والخرسانة (ASTM C511)","Moist Cabinets, Moist Rooms, and Water Storage Tanks Used in Testing Hydraulic Cements and Concretes (ASTM C511)",
 "شرح تعليمي بالعامية المصرية لمواصفة أماكن المعالجة والتخزين: شروط الحرارة والرطوبة، الترمومترات المسجلة ومعايرتها، الدولاب والغرفة الرطبة، تنكات الماء المشبع بالجير، ورشاش الضباب بشكل مرسوم من جديد. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the moist storage specification: temperature and humidity requirements, recording thermometers and calibration, moist cabinet and room rules, lime-saturated water tanks, redrawn fog spray figure.",
 "ASTM C511 معالجة رطبة غرفة ضباب تنك تخزين جير moist room curing fog room lime water","https://www.astm.org/c0511-98.html",
 ["حرارة 23.0 ± 2.0°C ورطوبة لا تقل عن 95% والأسطح مبلولة شكلاً وملمساً. (4.1)","الترمومتر المسجل يتعاير كل 6 شهور بمرجعي مقروء لـ 0.5°C، والباب مقفول 5 دقائق قبل القراءة. (4.1)","غرف الخرسانة: ماء حر على كل سطح العينة دائماً بلا تقطير ولا جريان. (4.3.3)","ماء التنك مشبع بهيدروكسيد الكالسيوم (C911) مع تقليب كل شهر وتغيير 3 g/L كل 24 شهر. (4.4.1)","شكل 1: رشاش الضباب بكرة 40 mm و3 شقوق وهواء 700 kPa مرسوم من جديد. (ملحوظة 1)"],
 src="الشرح مبني على نسخة المستخدم من C511-98 وكل رقم فيه منسوب لبند المواصفة. ملف PDF يتضمن شكل رشاش الضباب مرسوماً من جديد وجدول الملخص.")

_e("ASTM C1064/C1064M-01","ASTM","concrete","C1064/C1064M-01","قياس درجة حرارة الخرسانة الطازجة (ASTM C1064)","Temperature of Freshly Mixed Portland Cement Concrete (ASTM C1064)",
 "شرح تعليمي بالعامية المصرية لقياس حرارة الخرسانة الطازجة: الوعاء وجهاز القياس والجهاز المرجعي، المعايرة السنوية في حمام، سحب العينة، خطوات القياس الثلاث، والتقرير. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the fresh concrete temperature test: container and measuring device requirements, annual bath calibration, sampling, the three measurement steps, reporting.",
 "ASTM C1064 حرارة خرسانة طازجة قياس temperature fresh concrete thermometer","https://www.astm.org/c1064_c1064m-01.html",
 ["غمر الحساس 3 in. [75 mm] على الأقل وغطاء 3 أضعاف أكبر مقاس للركام. (4.1، 7.1)","دقة الجهاز ±1°F [±0.5°C] والمرجعي ±0.5°F [±0.2°C] متتبع لـ NIST. (4.2، 4.4)","معايرة سنوية عند درجتين بينهما 30°F [15°C] على الأقل في حمام مُدوّر. (5)","الجهاز يفضل 2 min على الأقل لثبات القراءة والقياس كله خلال 5 min من السحب. (7.2، 7.3)","التقرير لأقرب 1°F [0.5°C]. (8.1)"])

_e("ASTM D2419-02","ASTM","aggregates","D2419-02 (يغطي D2419-95)","قيمة مكافئ الرمل للترب والركام الناعم (ASTM D2419)","Sand Equivalent Value of Soils and Fine Aggregate (ASTM D2419)",
 "شرح تعليمي بالعامية المصرية لاختبار مكافئ الرمل: التداخلات والمحاليل الثلاثة، الأجهزة العشرة أشكال مرسومة من جديد، تجهيز العينة بإجرائي A وB، الرجة بثلاث طرق، الري والقراءتين، الحساب والتقريب للأعلى، والدقة. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the sand equivalent test: interferences and the three stock solutions, all ten figures redrawn, specimen prep procedures A and B, three shaking methods, irrigation and both readings, round-up calculation, precision.",
 "ASTM D2419 مكافئ الرمل طين غرين ركام ناعم sand equivalent clay fines T176","https://www.astm.org/d2419-02.html",
 ["حرارة المحلول الشغال 22 ± 3°C وعمره أسبوعان كحد أقصى. (6.1، 6.6)","ثلاث وصفات للمحلول المخزون: فورمالدهيد أو جلوتارالدهيد أو Kathon CG/ICP. (8.1)","الرجة: ميكانيكي 45 ± 1 s، أو رجاج يدوي 100 قذفة، أو يدوي 90 دورة في 30 s. (11.6)","الري لتدريج 15 in. وترسيب 20 min ± 15 s ثم قراءة الطين فالرمل (طرف المؤشر ناقص 10 in.). (11.8 إلى 11.11)","SE = (رمل/طين) × 100 ويُرفع للصحيح الأعلى، والملحق A1 لجهاز 1969. (12، A1)"],
 src="الشرح مبني على نسخة المستخدم من D2419-02 (يغطي D2419-95؛ نفس الطريقة وإصدار 02 جعل وحدات SI قياسية) وكل رقم فيه منسوب لبند المواصفة. ملف PDF يتضمن الأشكال العشرة معاد رسمها والجداول معاد بناؤها.")
