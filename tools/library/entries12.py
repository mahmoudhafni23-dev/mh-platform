# -*- coding: utf-8 -*-
# Batch 12: D1293 and following
ENTRIES=[]
def _e(code,org,topic,edition,title_ar,title_en,desc_ar,desc_en,kw,url,items,src=None):
    ENTRIES.append(dict(code=code,org=org,topic=topic,edition=edition,title_ar=title_ar,title_en=title_en,desc_ar=desc_ar,desc_en=desc_en,keywords=kw,official_url=url,
        explain=[{"h":"محتوى الشرح","items":items}], importance=4,
        source_ar=src or "الشرح مبني على نسخة المستخدم وكل رقم فيه منسوب لبند المواصفة. ملف PDF يتضمن الجداول والمعادلات."))
_e("ASTM D1293-12","ASTM","water","D1293-12","رقم الهيدروجين (pH) في المياه (ASTM D1293)","Standard Test Methods for pH of Water (ASTM D1293)",
 "شرح تعليمي بالعامية المصرية لمواصفة قياس pH المياه بالقطب الزجاجي: الطريقة A المعملية الدقيقة والطريقة B الروتينية والمستمرة، معادلة الحساب وعامل الميل عند درجات الحرارة (جدول 1)، محاليل المعايرة السبعة بقيمها من 0 لـ 95°C (جدول 2) ومواد NIST (جدول 3) وتحضير كل محلول، المعايرة والإجراء خطوة خطوة، التقرير والدقة والانحياز (جدول 4)، وأجهزة القياس المستمر، وملاحظات الملحق X1 عن أعطال الأقطاب وتنظيفها وتخزينها. شرح من إعداد محمود حفني وليس ترجمة حرفية ولا بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of ASTM D1293-12 pH of water by glass electrode: Method A (precise lab) and Method B (routine/continuous), the calculation equation and slope factors (Table 1), the seven reference buffer solutions with values 0-95 C (Table 2), NIST materials (Table 3) and preparation of each buffer, step-by-step standardization and procedure, report, precision and bias (Table 4), process measurement apparatus, and the Appendix X1 practical notes on faulty electrodes, cleaning and storage.",
 "ASTM D1293 pH المياه قطب زجاجي glass electrode محاليل معايرة buffer بوراكس فثالات فوسفات water",
 "https://www.astm.org/d1293-12.html",
 ["طريقتان: A معملية دقيقة (البنود 8-15) وB روتينية أو مستمرة (البنود 16-24) (1.2، 1.3)",
  "المعادلة pH = pHs + (E−Es)F/2.3026RT وعامل الميل من 0 لـ 95°C بجدول 1 (3.2.1.1)",
  "سبع محاليل معايرة مرجعية بقيم pHs وتحضيرها (11.1، جدولان 2 و3)",
  "معايرة بمحلولين يحصران العينة وسماحية ±0.02 وحدة (12)، وإجراء القياس (13)",
  "التقرير لأقرب 0.01 وحدة بين 1.0 و12.0 (14.2)، والدقة والانحياز من دراسة 1973 وجدول 4 (15)",
  "الطريقة B: معايرة مباشرة وغير مباشرة للأنظمة الانسيابية ودقة 0.1 وحدة (21، 24)",
  "ملاحظات X1: كشف القطب البايظ وتنظيفه (بما فيه HCl 1+9 والهيبوكلوريت) وأخطاء القلوية والتقليب"])

_e("ASTM C188-95 (2003)","ASTM","cement","C188-95 (2003)","كثافة الأسمنت الهيدروليكي - قارورة لو شاتيليه (ASTM C188)","Standard Test Method for Density of Hydraulic Cement (ASTM C188)",
 "شرح تعليمي بالعامية المصرية لمواصفة قياس كثافة الأسمنت بقارورة لو شاتيليه: الجهاز والسائل، الإجراء، حساب الكثافة والوزن النوعي، حدود الدقة، وما لا تذكره المواصفة (معامل تصحيح الحرارة: تحتاج تحقق). مرتبط بأداة C188 في منصة الأسمنت (جاهزة للمراجعة وليست معتمدة).",
 "Colloquial Egyptian-Arabic explainer of ASTM C188 density of hydraulic cement by Le Chatelier flask: apparatus and liquid, procedure, density and specific gravity calculation, precision limits, and what the standard does not state (temperature correction factor: needs verification). Linked to the C188 tool in the cement platform (ready for review, not approved).",
 "ASTM C188 AASHTO T133 كثافة الأسمنت الوزن النوعي قارورة لو شاتيليه Le Chatelier kerosene كيروسين density cement",
 "https://store.astm.org/standards/c188",
 ["الكثافة = كتلة الأسمنت (حوالي 64 جم للبورتلاندي، بدقة 0.05 جم) ÷ الحجم المزاح (5.2، 4.3)",
  "القراءة الأولى بين 0 و1 مل والنهائية في التدريج 18 إلى 24 مل (4.2، 3.1.2)",
  "فرق حرارة القارورة بين القراءتين لا يزيد عن 0.2°م (4.4)",
  "ثلاث منازل عشرية ثم التقريب لأقرب 0.01، والوزن النوعي = الكثافة ÷ 1 (ملحوظتا 5 و6)",
  "حد الدقة: 0.03 لمشغل واحد و0.10 بين معملين (6.1، 6.2)",
  "معامل تصحيح الحرارة غير موجود في النص: تحتاج تحقق"],
 src="الشرح مبني على نسخة المستخدم من C188-95 (2003) وكل رقم منسوب لبند المواصفة. أحدث إصدار على متجر ASTM هو C188-26 (وهو أحدث من النسخة المرفوعة): راجع النسخة المطلوبة في مشروعك.")

_U="https://www.concrete.org"
_e("ACI 214R-11","ACI","concrete","214R-11","تقييم نتايج اختبارات مقاومة الخرسانة (ACI 214R-11)","Guide to Evaluation of Strength Test Results of Concrete (ACI 214R-11)",
 "شرح تعليمي بالعامية المصرية لدليل ACI 214R-11 بكل فصوله: مصادر التغير، المتوسط والانحراف المعياري ومعامل الاختلاف، جداول 4.1 إلى 6.1، معادلات المقاومة المتوسطة المطلوبة بالأمثلة، عدد الاختبارات، رفض العينات، خرائط الضبط وCUSUM. فيه أشكال مرسومة من جديد.",
 "Colloquial Egyptian-Arabic explainer of ACI 214R-11, all chapters: sources of variation, mean/standard deviation/CV, Tables 4.1-6.1, required average strength equations with worked examples, number of tests, rejecting specimens, control charts and CUSUM. Figures redrawn from scratch.",
 "ACI 214R-11 تقييم مقاومة الخرسانة الانحراف المعياري معامل الاختلاف fcr control charts CUSUM statistics strength",
 _U,
 ["مصدرين للتغير: من دفعة لدفعة وداخل الدفعة (جدول 3.1)","المتوسط والانحراف المعياري ومعامل الاختلاف والمدى (4-1 إلى 4-6)، وجدول 4.1 d2 = 1.128/1.693/2.059","جداول 4.3 و4.4 معايير الضبط، وجدول 4.2 النسب المتوقعة تحت fc","جداول 5.1 إلى 5.4 ومعادلات 5-1 إلى 5-4 وأمثلتها (4620 و4660 و4700 و4630 و4710 و10,010 psi)","عدد الاختبارات: واحد يومياً وكل 150 ياردة مكعبة أو 5000 قدم²، وخمس اختبارات لكل فئة","رفض العينة: أكتر من 3 أضعاف الانحراف داخل الدفعة، والتحقيق عند ضعفين","خرائط الضبط (6.5) وCUSUM (6.6.2)","خلية n=7 في جدول 6.1 تحتاج تحقق"],
 src="الشرح مبني على نسخة المستخدم من ACI 214R-11 والأشكال مرسومة من جديد. النص الأصلي غير منشور.")
_e("ACI 311.4R-00","ACI","concrete","311.4R-00","دليل التفتيش على الخرسانة (ACI 311.4R-00)","Guide for Concrete Inspection (ACI 311.4R-00)",
 "شرح تعليمي بالعامية المصرية لدليل ACI 311.4R-00 بكل فصوله وجداوله 3.1 إلى 3.3 وقائمة فحص الملحق I وملخص الملحق II، مع رسم من جديد يوضح مين بيفتش لمين.",
 "Colloquial Egyptian-Arabic explainer of ACI 311.4R-00 covering all chapters, Tables 3.1-3.3, the Appendix I checklist and the Appendix II synopsis, with a redrawn diagram of who inspects for whom.",
 "ACI 311.4R-00 concrete inspection تفتيش الخرسانة inspector checklist",
 _U,
 ["كل الفصول والجداول 3.1 إلى 3.3","قائمة فحص الملحق I وملخص الملحق II","رسم جديد: مين بيفتش لمين (الأصل بلا أشكال)"],
 src="الشرح مبني على نسخة المستخدم من ACI 311.4R-00. النص الأصلي غير منشور.")
_e("ACI 311.5-04","ACI","concrete","311.5-04","فحص الخرسانة الجاهزة في المعمل والمصنع (ACI 311.5-04)","Guide for Concrete Plant Inspection and Testing of Ready-Mixed Concrete (ACI 311.5-04)",
 "شرح تعليمي بالعامية المصرية لـ ACI 311.5-04 الفصول 1 إلى 3 مع رسم من جديد لمسار مناولة العينات. أخطاء الـ OCR والمواضع المشوهة معلّمة تحتاج تحقق.",
 "Colloquial Egyptian-Arabic explainer of ACI 311.5-04, chapters 1-3, with a redrawn specimen-handling flow. OCR typos and garbled spots are flagged.",
 "ACI 311.5-04 ready mixed concrete plant inspection testing خرسانة جاهزة تفتيش المصنع",
 _U,
 ["الفصول 1 إلى 3 كاملة","رسم جديد لمسار مناولة العينات","مواضع مشوهة في النسخة الممسوحة (1.3.9 و2.5.1) تحتاج تحقق"],
 src="الشرح مبني على نسخة ممسوحة ضوئياً من المستخدم، وبعض المواضع محتاجة تحقق.")
_e("ACI 506R-16 (preview)","ACI","concrete","506R-16 (preview)","دليل الشوتكريت: معاينة 8 صفحات (ACI 506R-16)","Guide to Shotcrete (ACI 506R-16), 8-page preview",
 "شرح تعليمي بالعامية المصرية لمعاينة الـ 8 صفحات فقط من ACI 506R-16 (جدول 1.1.1 ورسمين جداد: مسار الخلط الجاف والمبلل ورسم لوح اختبار). الدليل الكامل غير متاح: ده مش شرح للدليل كله.",
 "Colloquial Egyptian-Arabic explainer of the 8-page PREVIEW only of ACI 506R-16 (Table 1.1.1 plus two redrawn figures). The full guide was not supplied.",
 "ACI 506R-16 shotcrete شوتكريت preview dry wet process",
 _U,
 ["المعاينة فقط (8 صفحات): الإصدار الكامل مطلوب لشرح كامل","جدول 1.1.1","رسمان جديدان: العملية الجافة والمبللة، ولوح الاختبار"],
 src="معاينة 8 صفحات فقط من 506R-16. لا يغطي الشرح الدليل كله.")
_e("ACI 211.1-91 (R2002)","ACI","concrete","211.1-91 (R2002)","اختيار نسب الخرسانة العادية والثقيلة والكتلية (ACI 211.1-91)","Standard Practice for Selecting Proportions for Normal, Heavyweight, and Mass Concrete (ACI 211.1-91, R2002)",
 "شرح تعليمي بالعامية المصرية لـ ACI 211.1-91 (إعادة اعتماد 2002) كامل بملاحقه 1 إلى 5 (خرسانة ثقيلة وكتلية)، بالنص الكامل وكل الجداول والمعادلات والأمثلة، مع الشكل الأصلي A5.3 كصورة من المصدر. الأخطاء المطبعية والمواضع غير الواضحة معلّمة تحتاج تحقق. ملحوظة: نسخة 2022 (ACI PRC-211.1-22) موجودة منفصلة في المكتبة.",
 "Colloquial Egyptian-Arabic full-coverage explainer of ACI 211.1-91 (R2002) including Appendices 1-5, with original Fig. A5.3 as a cropped source image. Source typos and unclear spots are flagged. The 2022 edition (PRC-211.1-22) is a separate library entry.",
 "ACI 211.1-91 mix proportioning normal heavyweight mass concrete نسب الخلطة خرسانة ثقيلة كتلية",
 _U,
 ["كل المتن والملاحق 1 إلى 5 بجداولها ومعادلاتها وأمثلتها","الشكل الأصلي A5.3 كصورة من المصدر","مقارنة مع PRC-211.1-22 في ملحوظة المقارنة","أخطاء مطبعية ومواضع غير واضحة معلّمة تحتاج تحقق"],
 src="الشرح مبني على نسخة المستخدم من ACI 211.1-91 (R2002). النص الأصلي غير منشور.")
_e("ACI 237R-07","ACI","concrete","237R-07","الخرسانة ذاتية الدمك SCC (ACI 237R-07)","Self-Consolidating Concrete (ACI 237R-07, Emerging Technology Series)",
 "شرح تعليمي بالعامية المصرية لـ ACI 237R-07 كامل (الأبواب 1 إلى 9): التعريف والتاريخ وحالات دراسة، الخصائص الطازجة والمتصلدة، اختيار نسب الخلطة، الإنتاج، النقل والصب والتشطيب، مواصفات SCC، طرق الاختبار، والمراجع. الصور الأصلية (حالات الدراسة، الشكل 2.1، صور جدول 2.1، جدول 2.5) متقصوصة من المصدر. المواضع غير الواضحة معلّمة تحتاج تحقق.",
 "Colloquial Egyptian-Arabic full-coverage explainer of ACI 237R-07 Self-Consolidating Concrete (Chapters 1-9) with original photos, Fig. 2.1 and Table 2.5 as cropped source images. Unclear spots are flagged.",
 "ACI 237R-07 self-consolidating concrete SCC خرسانة ذاتية الدمك slump flow VSI J-ring L-box",
 _U,
 ["كل الأبواب 1 إلى 9 بجداولها","الصور الأصلية كصور من المصدر","اختبارات slump flow وVSI وT50 وJ-ring وL-box","مواضع غير واضحة معلّمة تحتاج تحقق"],
 src="الشرح مبني على نسخة المستخدم من ACI 237R-07. النص الأصلي غير منشور.")
