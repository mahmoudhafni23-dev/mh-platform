# -*- coding: utf-8 -*-
# Batch 7: ACI 211.1-22 mix proportioning explainer built from user-supplied copy
ENTRIES = []

def _e(code,org,topic,edition,title_ar,title_en,desc_ar,desc_en,kw,url,items,src=None):
    ENTRIES.append(dict(code=code,org=org,topic=topic,edition=edition,title_ar=title_ar,title_en=title_en,desc_ar=desc_ar,desc_en=desc_en,keywords=kw,official_url=url,
     source_ar=src or ("الشرح مبني على نسخة المستخدم من "+edition+" وكل رقم فيه منسوب لبند الدليل. ملف PDF يتضمن الجداول (معاد بناؤها)."),importance=5,
     explain=[{"h":"محتوى الشرح","items":items}]))

_e("ACI PRC-211.1-22","ACI","concrete","ACI PRC-211.1-22","دليل اختيار نسب خلط الخرسانة العادية وعالية الكثافة (ACI 211.1)","Selecting Proportions for Normal-Density and High-Density Concrete (ACI 211.1-22)",
 "شرح تعليمي بالعامية المصرية لدليل تصميم الخلطات الخرسانية: الخطوات التسع بطريقة الحجوم المطلقة، جداول الهبوط ومية الخلط والهواء وتعديلات المية وعلاقة w/cm بالمقاومة وحجم الركام الكبير معاد بناؤها، جداول فئات التعرض S وF وW وC وحدود الهواء والمواد التكميلية والكبريتات، هامش مقاومة التصميم بالانحراف المعياري أو بدونه، معادلة تصحيح رطوبة الركام، قواعد التعديل بعد الخلطة التجريبية، تأثير الإضافات الكيميائية والمواد الأسمنتية التكميلية، الأمثلة الأربعة المحسوبة، جدول خلطات الوظائف الصغيرة، وملحق الخرسانة عالية الكثافة. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the concrete mixture proportioning guide: the nine-step absolute-volume procedure, rebuilt slump/mixing-water/air/water-adjustment/wcm-strength/coarse-aggregate-volume tables, S/F/W/C exposure-class tables with air/SCM/sulfate limits, required average strength with and without standard deviation, aggregate moisture correction equation, trial-batch adjustment rules, chemical admixture and SCM effects, the guide's four worked examples, small-job mixture table, high-density concrete appendix.",
 "ACI 211.1 تصميم خلطات خرسانية نسب خلط حجوم مطلقة مية اسمنت ركام mixture proportioning absolute volume w/cm","https://www.concrete.org/store/productdetail.aspx?ItemID=211122",
 ["الخطوات التسع من الهبوط حتى الخلطة التجريبية وقواعد أكبر مقاس ركام 1/5 و1/3 و3/4. (5.3، 5.3.2)","جدول 5.3.3 لمية الخلط والهواء لكل المقاسات السبعة وجدول 5.3.3.1 لتعديلات المية معاد بناؤهما كاملين.","علاقة w/cm بالمقاومة (جدول 5.3.4) وجداول التعرض 4.7.3a-d وهامش fcr' (4.7.4.1، 4.7.4.3، 4.7.4.4).","معادلة تصحيح الرطوبة w_batched = (1+MC)/(1+A) x w_SSD وقواعد التعديل 10 lb لكل بوصة هبوط و5 lb لكل 1% هواء. (5.3.9.1، 5.3.10)","الأمثلة الأربعة المحسوبة بأرقام الدليل نفسه وجدول A.7.1 لخلطات الوظائف الصغيرة وملحق B للخرسانة عالية الكثافة."])
