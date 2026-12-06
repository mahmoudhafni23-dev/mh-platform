# -*- coding: utf-8 -*-
# Standards that have our own explainer PDF; file/pages are attached in build.py
ENTRIES = []
ENTRIES.append(dict(
 code="ASTM C39/C39M-01", org="ASTM", topic="concrete", edition="C39/C39M-01",
 title_ar="مقاومة الضغط للاسطوانات الخرسانية (ASTM C39)",
 title_en="Compressive Strength of Cylindrical Concrete Specimens (ASTM C39)",
 desc_ar="شرح تعليمي بالعامية المصرية لاختبار كسر الاسطوانات: ماكينة الاختبار وبلوكات التحميل، تجهيز العينة، معدلات التحميل، حساب المقاومة ومعاملات L/D، أنواع الكسر، والدقة. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 desc_en="Colloquial Egyptian-Arabic explainer of the cylinder compressive strength test: machine and bearing blocks, specimen preparation, loading rates, strength calculation and L/D factors, fracture types, precision. Educational explainer, not a literal translation.",
 keywords="ASTM C39 مقاومة ضغط اسطوانات خرسانة كسر compressive strength cylinders",
 official_url="https://www.astm.org/c0039_c0039m-01.html",
 source_ar="الشرح مبني على نسخة المستخدم من C39/C39M-01 وكل رقم فيه منسوب لبند المواصفة. الملف PDF يتضمن الشكلين 1 و2 من المصدر (مقصوصان من الأصل) والجداول.",
 importance=5,
 explain=[{"h":"محتوى الشرح","items":["حدود التطبيق وأهمية الاختبار.","الماكينة ومعايرتها والبلوكات الكروية (جدول الأبعاد).","شروط العينة: الأقطار والاستواء والتعامد.","عمر الاختبار والتفاوتات المسموحة ومعدل التحميل.","حساب المقاومة ومعاملات L/D، أنواع الكسر الخمسة، وبيانات التقرير والدقة.","أخطاء شائعة في المعمل."]}],
))

def _e(code,org,topic,edition,title_ar,title_en,desc_ar,desc_en,kw,url,items):
    ENTRIES.append(dict(code=code,org=org,topic=topic,edition=edition,title_ar=title_ar,title_en=title_en,desc_ar=desc_ar,desc_en=desc_en,keywords=kw,official_url=url,
     source_ar="الشرح مبني على نسخة المستخدم من "+edition+" وكل رقم فيه منسوب لبند المواصفة. ملف PDF يتضمن الجداول والشكلين 1 و2 من المصدر (مقصوصان من الأصل).",importance=4,
     explain=[{"h":"محتوى الشرح","items":items}]))
_e("ASTM C109/C109M-01","ASTM","cement","C109/C109M-01","مقاومة الضغط لمونة الأسمنت (مكعبات 50 مم) (ASTM C109)","Compressive Strength of Hydraulic Cement Mortars, 50-mm Cubes (ASTM C109)",
 "شرح تعليمي بالعامية المصرية لاختبار مكعبات المونة: الأجهزة وأبعاد القوالب، نسب الخلطة، الدك، المعالجة، الكسر، الدقة. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the 50-mm cement mortar cube strength test: apparatus, mold tolerances, batch proportions, tamping, curing, testing, precision.",
 "ASTM C109 مكعبات مونة أسمنت مقاومة ضغط cube mortar","https://www.astm.org/c0109_c0109m-01.html",
 ["نسبة الخلط 1 أسمنت : 2.75 رمل بالوزن، وماء/أسمنت 0.485 (بورتلاند) و0.460 (محبس هواء). (10.1.1)","الدك 32 ضربة لكل مكعب في 4 جولات وطبقتين. (10.4.3)","معدل التحميل 900 – 1800 N/s. (10.6.3)","أعمار الاختبار والتفاوتات: 24 ساعة ±½ ساعة، 3 أيام ±1 ساعة، 7 أيام ±3 ساعات، 28 يوم ±12 ساعة. (10.6.1)","جدول أبعاد القوالب وجدول الدقة (البنود 5.3 و14)."])
_e("ASTM C127-01","ASTM","aggregates","C127-01","الكثافة والكثافة النسبية والامتصاص للركام الخشن (ASTM C127)","Density, Relative Density and Absorption of Coarse Aggregate (ASTM C127)",
 "شرح تعليمي بالعامية المصرية لاختبار كثافة وامتصاص الركام الخشن: الغمر، الوزن في الهواء وتحت الماء، المعادلات، متوسط الأجزاء، والدقة. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the coarse aggregate density, relative density and absorption test: soaking, weighing in air and water, equations, weighted averages, precision.",
 "ASTM C127 كثافة نسبية امتصاص ركام خشن specific gravity absorption coarse","https://www.astm.org/c0127-01.html",
 ["غمر 24 ± 4 ساعة ثم وزن SSD في الهواء ووزن مغموراً عند 23 ± 2.0°C ثم وزن جاف. (8)","الكثافة النسبية OD = A/(B−C)، SSD = B/(B−C)، ظاهرية = A/(A−C). الامتصاص = [(B−A)/A]×100. (9)","جدول أقل كتلة للعينة حسب المقاس الاسمي (7.3).","التقرير: الكثافة لأقرب 10 kg/m³ والنسبية لأقرب 0.01 والامتصاص لأقرب 0.1%. (10)","جدول الدقة (11) وملحق متوسط الأجزاء (X1)."])
_e("ASTM C128-01","ASTM","aggregates","C128-01","الكثافة والكثافة النسبية والامتصاص للركام الناعم (ASTM C128)","Density, Relative Density and Absorption of Fine Aggregate (ASTM C128)",
 "شرح تعليمي بالعامية المصرية لاختبار كثافة وامتصاص الرمل: اختبار المخروط لحالة SSD، البيكنومتر وقارورة لوشاتيليه، المعادلات، والدقة. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the fine aggregate density and absorption test: cone test for SSD, pycnometer and Le Chatelier flask procedures, equations, precision.",
 "ASTM C128 رمل ركام ناعم كثافة امتصاص بيكنومتر SSD fine aggregate","https://www.astm.org/c0128-01.html",
 ["غمر 24 ± 4 ساعة، اختبار المخروط (25 سقطة مدماك) لتحديد حالة SSD. (8)","طريقة البيكنومتر: 500 ± 10 g عند 23.0 ± 2.0°C. (9.2)","طريقة لوشاتيليه: 55 ± 5 g. (9.3)","معادلات 1 – 19 ومعادلات ملحق X1 للعلاقات بين الكثافات والامتصاص.","جدول الدقة (12)."])
_e("ASTM C131-01","ASTM","aggregates","C131-01 (مع ملاحظات من معاينة C131/C131M-14 الجزئية)","مقاومة الركام الخشن الصغير للتآكل والصدم - لوس أنجلوس (ASTM C131)","Resistance to Degradation of Small-Size Coarse Aggregate, Los Angeles Machine (ASTM C131)",
 "شرح تعليمي بالعامية المصرية لاختبار لوس أنجلوس: الماكينة والشحنة وتدرجات العينة، 500 لفة، حساب نسبة الفاقد، والدقة وصيانة الرف. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the Los Angeles abrasion test for small-size coarse aggregate: machine, charge, sample gradings, 500 revolutions, percent loss, precision, shelf maintenance.",
 "ASTM C131 لوس انجلوس تآكل صدم ركام Los Angeles abrasion","https://www.astm.org/c0131_c0131m-14.html",
 ["500 لفة بسرعة 30 – 33 r/min. (9.1)","شحنة الكرات حسب التدرج: A 12 كرة، B 11، C 8، D 6. (6.4.1)","جدول تدرجات العينة A إلى D بكتلة 5000 ± 10 g. (جدول 1)","الفاقد % = (الكتلة الأصلية − النهائية) / الأصلية × 100 ويتسجل لأقرب 1%. (10، 11)","النسخة الكاملة المتاحة 2001؛ إصدار 2014 لدينا منه معاينة تغييرات جزئية فقط."])
_e("ASTM C136-01","ASTM","aggregates","C136-01","التحليل المنخلي للركام الناعم والخشن (ASTM C136)","Sieve Analysis of Fine and Coarse Aggregates (ASTM C136)",
 "شرح تعليمي بالعامية المصرية للتحليل المنخلي: حجم العينة، حدود الحمل على المنخل، معيار كفاية التنخيل، معامل النعومة، والدقة. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the sieve analysis method: sample sizes, sieve loading limits, sieving adequacy criterion, fineness modulus, precision.",
 "ASTM C136 تحليل منخلي تدرج ركام معامل النعومة sieve analysis grading","https://www.astm.org/c0136-01.html",
 ["أقل عينة: ناعم 300 g، وجدول للخشن حسب المقاس الاسمي. (7.3، 7.4)","حد المادة على المنخل: 7 kg/m² لفتحات أقل من 4.75 mm، و2.5 × فتحة × مساحة لفتحات 4.75 mm فأكبر. (8.3، جدول 1)","كفاية التنخيل: لا يمر أكتر من 1% من المحجوز في دقيقة. (8.4)","فرق الكتلة بعد التنخيل لا يزيد عن 0.3% وإلا لا تُستخدم النتائج للقبول. (8.7)","معامل النعومة (9.2) وجداول الدقة (11)."])
