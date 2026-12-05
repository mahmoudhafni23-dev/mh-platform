# -*- coding: utf-8 -*-
# Batch 5: explainers built from user-supplied copies
ENTRIES = []

def _e(code,org,topic,edition,title_ar,title_en,desc_ar,desc_en,kw,url,items,src=None):
    ENTRIES.append(dict(code=code,org=org,topic=topic,edition=edition,title_ar=title_ar,title_en=title_en,desc_ar=desc_ar,desc_en=desc_en,keywords=kw,official_url=url,
     source_ar=src or ("الشرح مبني على نسخة المستخدم من "+edition+" وكل رقم فيه منسوب لبند المواصفة. ملف PDF يتضمن الجداول (معاد بناؤها)."),importance=4,
     explain=[{"h":"محتوى الشرح","items":items}]))

_e("ASTM C150/C150M-07","ASTM","cement","C150-07","مواصفة الأسمنت البورتلاندي: الأنواع والشروط الكيميائية والفيزيائية (ASTM C150)","Standard Specification for Portland Cement (ASTM C150)",
 "شرح تعليمي بالعامية المصرية لمواصفة الأسمنت البورتلاندي: الأنواع الثمانية، المكونات المسموحة، جداول الشروط الكيميائية والفيزيائية معاد بناؤها بكل حواشيها، معادلات حساب المركبات (Bogue) من الملحق A1، حساب نسبة الحجر الجيري من الملحق A2 مع مثال، السحب والاختبار والرفض، ونموذج شهادة المطحنة X1.1 معاد بناؤه. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the portland cement specification: the eight types, permitted ingredients, chemical and physical requirement tables rebuilt with all footnotes, Bogue compound equations from Annex A1, limestone content calculation from Annex A2 with example, sampling/testing/rejection, rebuilt X1.1 mill test report.",
 "ASTM C150 أسمنت بورتلاندي أنواع Bogue C3S C3A حرارة الإماهة portland cement types","https://www.astm.org/c0150_c0150m-07.html",
 ["الأنواع الثمانية I وIA وII وIIA وIII وIIIA وIV وV واستخدام كل نوع. (4.1)","جدول 1 الكيميائي: حدود SO3 حسب C3A والقلويات الاختيارية 0.60%. (جدول 1)","معادلات Bogue الست A1.1 إلى A1.6 بحالتي A/F. (الملحق A1)","نسبة الحجر الجيري: CO2 x 2.274 وحالة 3.5% محسوبة كاملة. (الملحق A2)","الرفض: سائب بعد 6 شهور وشكاير ناقصة 2% أو متوسط 50 شيكارة. (11.2، 11.3)"])

_e("ASTM C232/C232M-20","ASTM","concrete","C232/C232M-20","اختبار النزف المائي للخرسانة (ASTM C232)","Bleeding of Concrete (ASTM C232)",
 "شرح تعليمي بالعامية المصرية لاختبار النزف المائي: الوعاء وأبعاده وعدة الاختبار، تجهيز العينة لارتفاع 255 mm، خطوات السحب بمواعيدها والإمالة، معادلتا حجم النزف لكل مساحة والنسبة من مية الخلط الصافية مع مثال محسوب، والدقة. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the concrete bleeding test: container dimensions and apparatus, 255 mm fill height, withdrawal schedule and tilting, the bleed-volume and bleeding-percentage equations with a worked example, precision.",
 "ASTM C232 نزف خرسانة مية سطح bleeding fresh concrete","https://www.astm.org/c0232_c0232m-20.html",
 ["الوعاء 14 L قطره 255 mm وارتفاعه 280 mm والامتلاء لحد 255 mm. (5.1، 6.3)","السحب كل 10 min أول 40 min ثم كل 30 min والإمالة بطوبة 50 mm قبل السحب بدقيقتين. (7.1)","ركام أكبر من 50 mm يتغربل رطباً على 37.5 mm. (6.1)","المعادلتان V = V1/A و Bleeding% = (D/C) x 100 مع مثال محسوب بأرقام افتراضية موسومة. (8.1، 8.2)","الدقة: d2s يتراوح 2.0 إلى 5.0% حسب مدى النزف. (10.1.2)"])

_e("ASTM C595/C595M-23","ASTM","cement","C595/C595M-23","مواصفة الأسمنت الهيدروليكي المخلوط (ASTM C595)","Blended Hydraulic Cements (ASTM C595)",
 "شرح تعليمي بالعامية المصرية لمواصفة الأسمنت المخلوط: الأنواع IS وIP وIL وIT وطريقة التسمية بالنسب مع أمثلتها، الخواص الخاصة باللواحق، حدود المكونات، جداول الشروط الكيميائية والفيزيائية والخواص الخاصة وشروط البوزولانا والخبث معاد بناؤها، السحب والرفض والشهادات وسماحيات جدول 5، وملحق مؤشر النشاط A1 بخطواته. صاحب المكتبة يملك أيضاً إصدار C595-08a كاملاً؛ الشرح مبني على الأحدث -23 والإصدار القديم فيه نوعا IS وIP فقط. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the blended cement specification: IS/IP/IL/IT types and percentage naming with examples, special-property suffixes, constituent limits, rebuilt chemical/physical/special-property/pozzolan tables, sampling/rejection/certification with Table 5 tolerances, Annex A1 activity index procedure.",
 "ASTM C595 أسمنت مخلوط خبث بوزولانا حجر جيري IS IP IL IT blended cement slag pozzolan limestone","https://www.astm.org/c0595_c0595m-23.html",
 ["التسمية بالنسبة بين قوسين: IS(20) وIT(S20)(P10) وأمثلة المواصفة كاملة. (4.2، ملحوظة 3)","حدود المكونات: خبث لـ 95% وبوزولانا لـ 40% وحجر جيري من 5% لـ 15%. (7.1، 7.2)","جدول 3 للخواص الخاصة: A وMS وHS وMH وLH وHE بكل قيمها معاد بناؤه. (جدول 3)","سماحيات النسب +/-2.5% و+/-5.0% باحتمالية 99% مع مثالي IP(5) وIP(20). (15.3، ملحوظة 12)","مؤشر النشاط: خلطات 162.5/75 g والتخزين المغلق 27 يوم عند 38°C والحد الأدنى 75%. (الملحق A1)"])

_e("ASTM C33/C33M-24a","ASTM","aggregates","C33/C33M-24a","مواصفة الركام للخرسانة (ASTM C33)","Standard Specification for Concrete Aggregates (ASTM C33)",
 "شرح تعليمي بالعامية المصرية لمواصفة ركام الخرسانة: بيانات الطلب وحدودها الافتراضية، تدرج الرمل بجدول 1 ومعامل النعومة وتغيره، المواد الضارة في الرمل والشوائب العضوية باستثناءاتها، المتانة للرمل والركام الكبير، جدول تدرج الركام الكبير كاملاً لكل أرقام المقاسات الخمسة عشر معاد بناؤه، وفئات المواد الضارة للركام الكبير A إلى E. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the concrete aggregates specification: ordering defaults, fine aggregate grading Table 1 with fineness modulus rules, deleterious substances and organic impurities with exceptions, soundness limits, the full fifteen-size coarse aggregate grading table rebuilt, coarse deleterious classes A to E.",
 "ASTM C33 ركام خرسانة رمل زلط تدرج معامل نعومة متانة concrete aggregates grading fineness modulus soundness","https://www.astm.org/c0033_c0033m-24a.html",
 ["تدرج الرمل بجدول 1 كامل وحدود 75 um الافتراضية 3.0% والاستثناءات. (6.1، جدول 1)","معامل النعومة 2.3 لـ 3.1 وتغير الشحنات لحد 0.20. (6.2، 6.4)","جدول 3 لتدرج الركام الكبير لكل المقاسات من 1 إلى 9 معاد بناؤه بالكامل. (10.1، جدول 3)","المتانة: رمل 10/15% وركام كبير 12/18% صوديوم/ماغنسيوم. (8.1، 11.2.1)","فئات المواد الضارة A إلى E والافتراضية A مع إخطار المشتري. (12.1، جدول 4)"])

_e("ASTM C1758 (Checklist)","ASTM","concrete","C1758 (كشف إجراءات 2019)","تجهيز عينات الخرسانة ذاتية الدمك SCC (ASTM C1758)","Fabricating Test Specimens with Self-Consolidating Concrete (ASTM C1758 checklist)",
 "شرح تعليمي بالعامية المصرية لكشف إجراءات تجهيز عينات الخرسانة ذاتية الدمك: شرط انتشار الرزغة 500 mm قبل البدء، ملء دورق الصب، أقصى ارتفاع للصب 125 mm، المنع الكامل للهري والطرق، والملء لأعلى من حرف القالب بشوية، مع شرح سبب كل قاعدة. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the SCC specimen fabrication checklist: the 500 mm slump flow gate, filling the pouring vessel, the 125 mm maximum pour height, the full ban on rodding and tapping, filling slightly above the rim, and the reason behind each rule.",
 "ASTM C1758 خرسانة ذاتية الدمك SCC عينات قوالب self-consolidating concrete specimens","https://www.astm.org/c1758-20.html",
 ["شرط البدء: انتشار رزغة 20 in. (500 mm) أو أكثر وإلا تتبع مواصفة العينة الأصلية. (بندان 2 و 3)","أقصى ارتفاع لحرف دورق الصب 5 in. (125 mm) فوق القالب. (بند 7)","ممنوع الهري أو الطرق على جانبي القالب أثناء الملء. (بند 8)","الملء لأعلى من حرف القالب بشوية بتكرار الخطوات 5 إلى 8. (بند 9)"],
 src="الشرح مبني على كشف الإجراءات الميداني (مراجعة 2019) المستند إلى ASTM C1758 الذي أرسله المستخدم، وكل بند فيه منسوب لرقم بند الكشف.")
