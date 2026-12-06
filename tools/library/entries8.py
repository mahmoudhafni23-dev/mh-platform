# -*- coding: utf-8 -*-
# Batch 5: explainers built from user-supplied copies
ENTRIES = []

def _e(code,org,topic,edition,title_ar,title_en,desc_ar,desc_en,kw,url,items,src=None):
    ENTRIES.append(dict(code=code,org=org,topic=topic,edition=edition,title_ar=title_ar,title_en=title_en,desc_ar=desc_ar,desc_en=desc_en,keywords=kw,official_url=url,
     source_ar=src or ("الشرح مبني على نسخة المستخدم من "+edition+" وكل رقم فيه منسوب لبند المواصفة. ملف PDF يتضمن الجداول (معاد بناؤها)."),importance=4,
     explain=[{"h":"محتوى الشرح","items":items}]))

_e("ASTM C1758 (Checklist)","ASTM","concrete","C1758 (كشف إجراءات 2019)","تجهيز عينات الخرسانة ذاتية الدمك SCC (ASTM C1758)","Fabricating Test Specimens with Self-Consolidating Concrete (ASTM C1758 checklist)",
 "شرح تعليمي بالعامية المصرية لكشف إجراءات تجهيز عينات الخرسانة ذاتية الدمك: شرط انتشار الرزغة 500 mm قبل البدء، ملء دورق الصب، أقصى ارتفاع للصب 125 mm، المنع الكامل للهري والطرق، والملء لأعلى من حرف القالب بشوية، مع شرح سبب كل قاعدة. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the SCC specimen fabrication checklist: the 500 mm slump flow gate, filling the pouring vessel, the 125 mm maximum pour height, the full ban on rodding and tapping, filling slightly above the rim, and the reason behind each rule.",
 "ASTM C1758 خرسانة ذاتية الدمك SCC عينات قوالب self-consolidating concrete specimens","https://www.astm.org/c1758-20.html",
 ["شرط البدء: انتشار رزغة 20 in. (500 mm) أو أكثر وإلا تتبع مواصفة العينة الأصلية. (بندان 2 و 3)","أقصى ارتفاع لحرف دورق الصب 5 in. (125 mm) فوق القالب. (بند 7)","ممنوع الهري أو الطرق على جانبي القالب أثناء الملء. (بند 8)","الملء لأعلى من حرف القالب بشوية بتكرار الخطوات 5 إلى 8. (بند 9)"],
 src="الشرح مبني على كشف الإجراءات الميداني (مراجعة 2019) المستند إلى ASTM C1758 الذي أرسله المستخدم، وكل بند فيه منسوب لرقم بند الكشف.")
