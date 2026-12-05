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

_e("ISO/IEC 17065:2012","ISO","quality","2012 (1st ed.)","متطلبات الجهات المانحة لشهادات المنتجات والعمليات والخدمات (ISO/IEC 17065)","ISO/IEC 17065:2012 Conformity assessment - Requirements for bodies certifying products, processes and services",
 "شرح تعليمي بالعامية المصرية لـ ISO/IEC 17065: المصطلحات، المتطلبات العامة (الاتفاقية والحياد والسرية)، الهيكل وآلية الحياد، الموارد والتعهيد، عملية الشهادة من الطلب لحد المراقبة والإيقاف، الشكاوى والتظلمات، نظام الإدارة (خيار A وB)، والملحقان. بكل بند منسوب لرقمه. شرح من إعداد محمود حفني وليس بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of ISO/IEC 17065:2012: terms, general requirements, structure, resources and outsourcing, the certification process 7.2 to 7.13, management system options A and B, and the annexes, all clause-cited. Not a substitute for the official text.",
 "ISO 17065 جهات منح شهادات المنتجات certification body product certification impartiality","https://www.iso.org/standard/46568.html",
 ["العميل واتفاقية الشهادة وبنودها الإلزامية وعلامات المطابقة. (3.1، 4.1.2)","إدارة الحياد: ما لا يجوز للجهة عمله وفترة السنتين للاستشارة. (4.2.6، 4.2.10)","التعهيد: شروط الجهات المنفذة وإبلاغ العميل مقدماً. (6.2.2.4)","مسار الشهادة: طلب، مراجعة طلب، تقييم، مراجعة، قرار، وثائق، مراقبة. (7.2 إلى 7.9)","الإيقاف والسحب والشكاوى والتظلمات ومهلة السنتين. (7.11، 7.13)","نظام الإدارة خيار A (8.2 إلى 8.8) أو خيار B بنظام ISO 9001. (8.1)"],
 src="الشرح مبني على نسخة المستخدم الإنجليزية من ISO/IEC 17065:2012. لم يتم رفع الملف الأصلي لأنه نسخة برخصة ISO. الأرقام منسوبة لبنود المواصفة.")

_e("ISO 10010:2022","ISO","quality","2022","إرشادات لفهم وتقييم وتحسين ثقافة الجودة في المنظمة (ISO 10010)","ISO 10010:2022 Quality management - Guidance to understand, evaluate and improve organizational quality culture",
 "شرح تعليمي بالعامية المصرية لـ ISO 10010: إطار ثقافة الجودة، السياق، تحديد الثقافة المرغوبة والحالية، تحليل السبب الجذري بخمس خطوات «ليه؟»، الاستراتيجية بنُهجها الأربعة، الترسيخ والاستدامة، وجدولا الملحق A كاملين. الشكلان أُعيد رسمهما. شرح من إعداد محمود حفني وليس بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of ISO 10010:2022 quality culture guidance: framework, context, desired and current culture, root cause steps, strategy approaches, embedding and sustaining, and both Annex A tables in full, with both figures redrawn.",
 "ISO 10010 ثقافة الجودة quality culture guidance organizational culture","https://www.iso.org/standard/74403.html",
 ["الدورة الخمسية: السياق، المرغوبة، الحالية، الإجراءات، الترسيخ والاستدامة. (شكل 1، 4 إلى 9)","أدوات القياس والتحليل وتحليل السبب الجذري بسبع خطوات. (6.2، 6.4.3)","أربعة نُهج لاستراتيجية ثقافة الجودة: متابعة وامتثال وابتكار وريادة. (7.2.2)","أبطال ثقافة الجودة والتدريب والتواصل وإدارة التغيير. (9.2 إلى 9.4)","استبيان من 13 عبارة وجدول 13 زوجاً مرغوب وغير مرغوب. (A.1، A.2)"],
 src="الشرح مبني على نسخة المستخدم من ISO 10010:2022. لم يتم رفع الملف الأصلي لأنه نسخة برخصة ISO. الأرقام منسوبة لبنود المواصفة.")

_e("ISO 30405:2016","ISO","quality","2016 (1st ed.)","إرشادات التوظيف في إدارة الموارد البشرية (ISO 30405)","ISO 30405:2016 Human resource management - Guidelines on recruitment",
 "شرح تعليمي بالعامية المصرية لـ ISO 30405: مراحل التوظيف السبع من مجموعة المواهب المحتملة حتى الاستلام، خطة التوظيف وأدوات التقييم، القياس والتحليل والتحسين، وملاحق علامة صاحب العمل والمقاييس (جداول B.1 إلى B.3 كاملة) وأدوات الاستقطاب. الشكلان أُعيد رسمهما. شرح من إعداد محمود حفني وليس بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of ISO 30405:2016 recruitment guidelines: the seven stages, recruitment plan and assessment tools, measurement, analysis and improvement, and Annexes A to D with Tables B.1 to B.3 rebuilt and both figures redrawn.",
 "ISO 30405 التوظيف recruitment guidelines human resource management employer brand","https://www.iso.org/standard/60023.html",
 ["المراحل السبع: مجموعة المواهب المحتملة، المواهب، المتقدمين، التقييم، إدارة المرشحين، ما قبل الاستلام، الاستلام. (4.2 إلى 4.8)","بنود الوصف الوظيفي وخطة التوظيف وأدوات التقييم الأربعة. (4.3.2، 4.3.3)","مجموعات المتقدمين الثلاث وقوالب المقابلات الموحدة. (4.4، 4.5.3)","القياس بالكفاءة والفعالية والأثر وجداول B.1 إلى B.3. (5، الملحق B)","علامة صاحب العمل ومقاييسها. (الملحق A)"],
 src="الشرح مبني على نسخة المستخدم من ISO 30405:2016. لم يتم رفع الملف الأصلي لأنه نسخة ISO بترخيص مستخدم واحد. الأرقام منسوبة لبنود المواصفة.")

_e("ISO/IEC 17025:2017","ISO/IEC","quality","2017 (3rd ed.)","المتطلبات العامة لكفاءة مختبرات الفحص والمعايرة (ISO/IEC 17025)","ISO/IEC 17025:2017 General requirements for the competence of testing and calibration laboratories",
 "شرح تعليمي بالعامية المصرية لـ ISO/IEC 17025:2017 بالكامل: الحياد والسرية، الهيكل، الموارد (أفراد، معدات، تتبع مترولوجي)، عمليات المعمل من مراجعة الطلبات حتى التقارير والشكاوى، نظام الإدارة (الخيار A و B)، والملحقين A و B مع إعادة رسم الشكل B.1. بنود المواصفة مذكورة مع كل نقطة. شرح من إعداد محمود حفني وليس بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of ISO/IEC 17025:2017 covering Clauses 3 to 8 and Annexes A and B, with clause references and Figure B.1 redrawn.",
 "ISO 17025 معمل كفاءة معايرة اختبار laboratory competence accreditation impartiality traceability uncertainty","https://www.iso.org/standard/66912.html",
 ["الحياد والسرية والمتطلبات الهيكلية. (4، 5)","الأفراد والمرافق والمعدات والتتبع المترولوجي. (6)","مراجعة العقود، اختيار الطرائق وتثبيتها، أخذ العينات، عدم اليقين، ضمان صلاحية النتائج. (7.1 إلى 7.7)","محتوى التقارير وبيان المطابقة والشكاوى والعمل غير المطابق. (7.8 إلى 7.11)","نظام الإدارة الخيار A و B. (8)"],
 src="الشرح مبني على نسختي المستخدم الإنجليزية والعربية المترجمة. لم يتم رفع الأصل لأنه نسخة برخصة مستخدم واحد.")

_e("ISO 9001:2015","ISO","quality","2015 (5th ed.)","أنظمة إدارة الجودة: المتطلبات (ISO 9001)","ISO 9001:2015 Quality management systems - Requirements",
 "شرح تعليمي بالعامية المصرية لـ ISO 9001:2015 بالكامل: المقدمة ومنهج العمليات وPDCA والتفكير المبني على المخاطر، ثم البنود 4 إلى 10 (السياق، القيادة، التخطيط، الدعم، التشغيل، تقييم الأداء، التحسين)، والملحقين A و B مع الجدولين A.1 و B.1 والشكلين 1 و2 معاد رسمهم. شرح من إعداد محمود حفني وليس بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of ISO 9001:2015: introduction, Clauses 4 to 10, Annexes A and B with Tables A.1 and B.1, and Figures 1 and 2 redrawn.",
 "ISO 9001 جودة quality management system QMS PDCA risk-based thinking internal audit management review","https://www.iso.org/standard/62085.html",
 ["منهج العمليات وPDCA والتفكير المبني على المخاطر. (0.3)","السياق والقيادة والسياسة والتخطيط. (4 إلى 6)","الموارد والكفاءة والمعلومات الموثقة. (7)","التصميم والمقدمين الخارجيين والإنتاج والإطلاق وعدم المطابقة. (8)","التقييم والتدقيق الداخلي ومراجعة الإدارة والتحسين. (9، 10)"],
 src="الشرح مبني على نسختي المستخدم الإنجليزية (MOTABAQAH) والعربية المترجمة. لم يتم رفع الأصل لأنه نسخة برخصة مستخدم واحد.")

_e("ISO 10005:2018","ISO","quality","2018 (3rd ed.)","إرشادات خطط الجودة (ISO 10005)","ISO 10005:2018 Quality management - Guidelines for quality plans",
 "شرح تعليمي بالعامية المصرية لـ ISO 10005:2018 بالكامل: التغييرات عن إصدار 2005 وجدول المصطلحات، والمقدمة، والبنود 1 إلى 7 (استخدام خطة الجودة، تطويرها، محتواها في 6.1 إلى 6.17، تشغيلها)، والملاحق A (ثلاثة أمثلة منها جدول QPL-005 كامل ومخطط التدفق A.1 معاد رسمه) وB (الشكل B.1) وC (جدول C.1 مع ISO 9001) وD (جدول D.1 مع مبادئ الجودة). شرح من إعداد محمود حفني وليس بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of ISO 10005:2018 covering Clauses 1 to 7 including 6.1 to 6.17, Annex A examples (QPL-005 table rebuilt, Figure A.1 redrawn), Figure B.1 redrawn and Tables C.1 and D.1.",
 "ISO 10005 quality plan خطة الجودة QPL specific case documented information audit","https://www.iso.org/standard/70397.html",
 ["التغييرات عن 2005 والمقدمة ونهج العملية. (0.1 إلى 0.4)","استخدام خطة الجودة وطلبها من المزودين. (4)","تطوير الخطة: السياق والمدخلات والنطاق والإعداد. (5)","محتوى الخطة: 16 موضوعاً من النطاق إلى التدقيق. (6.2 إلى 6.17)","تشغيل الخطة ومراجعتها وتنقيحها، والملاحق A إلى D. (7)"],
 src="الشرح مبني على نسختي المستخدم الإنجليزية. لم يتم رفع الأصل لأنه نسخة برخصة (IHS/ANSI).")

_e("ASTM C566-97 (2004)","ASTM","aggregates","C566-97 (2004)","المحتوى الرطوبي الكلي للركام بالتجفيف (ASTM C566)","Total Evaporable Moisture Content of Aggregate by Drying (ASTM C566)",
 "شرح تعليمي بالعامية المصرية لـ ASTM C566: مصادر الحرارة (فرن 110±5°C وسخان ولمبات وميكروويف) والاحتياطات، حجم العينة بالجدول 1، الإجراء ومعيار الجفاف 0.1%، معادلة p=100(W-D)/D والرطوبة السطحية، والدقة والانحياز، مع مثال محسوب موسوم. شرح من إعداد محمود حفني وليس بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of ASTM C566: heat sources, Table 1 sample sizes, procedure with the 0.1% dryness rule, p = 100(W-D)/D, surface moisture, precision and bias, with a labeled worked example.",
 "ASTM C566 moisture content aggregate drying رطوبة ركام تجفيف evaporable moisture","https://www.astm.org/c0566-97r04.html",
 ["الفرن 110±5°C وبدائل التسخين والاحتياطات. (5)","حجم العينة حسب المقاس الاسمي الأقصى. (6، جدول 1)","التجفيف لحد فقد أقل من 0.1%. (7.4)","معادلة المحتوى الرطوبي والرطوبة السطحية. (8)","الدقة والانحياز. (9)"],
 src="الشرح مبني على نسختي المستخدم (نسخة بترخيص جامعة). لم يتم رفع الأصل.")
_e("ASTM C40-04 (AASHTO T 21)","ASTM","aggregates","C40-04","الشوائب العضوية في الركام الناعم (ASTM C40 / AASHTO T 21)","Organic Impurities in Fine Aggregates for Concrete (ASTM C40 / AASHTO T 21)",
 "شرح تعليمي بالعامية المصرية لاختبار الشوائب العضوية في الرمل: محلول NaOH 3% ومحلول اللون القياسي، الإجراء بـ 24 ساعة، المقارنة بالمحلول القياسي أو بألواح Gardner الخمسة (جدول الألواح)، والتفسير، مع تنبيهات السلامة. شرح من إعداد محمود حفني وليس بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of the organic impurities colorimetric test: 3% NaOH, standard color solution, 24-hour procedure, comparison by solution or the five Gardner glass standards, interpretation.",
 "ASTM C40 AASHTO T21 organic impurities fine aggregate الشوائب العضوية رمل colorimetric Gardner","https://www.astm.org/c0040-04.html",
 ["الزجاجات والعلامات 75 و130 و200 مل. (4.1)","محلول NaOH 3% وثنائي كرومات البوتاسيوم 0.250 جم/100 مل. (5)","24 ساعة والمقارنة باللون القياسي. (8، 9.1)","ألواح Gardner 5 و8 و11 و14 و16. (9.2)","التفسير: أغمق من اللوح 3 يعني احتمال شوائب ضارة. (10)"],
 src="الشرح مبني على نسختي المستخدم (نسخة بترخيص جامعة). لم يتم رفع الأصل.")
_e("ASTM C88-05","ASTM","aggregates","C88-05","ثبات الركام بكبريتات الصوديوم أو الماغنسيوم (ASTM C88)","Soundness of Aggregates by Use of Sodium Sulfate or Magnesium Sulfate (ASTM C88)",
 "شرح تعليمي بالعامية المصرية لاختبار الثبات (Soundness): تحضير المحلولين وحدود الكثافة النوعية، أحجام عينات الناعم والخشن، الغمر 16 إلى 18 ساعة والتجفيف لوزن ثابت، الغسيل بكلوريد الباريوم، الفحص الكمي والنوعي، حساب المتوسط الموزون، والجداول 1 و2 وجدول الدقة كاملة. شرح من إعداد محمود حفني وليس بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of ASTM C88 sulfate soundness: both solutions with specific gravity limits, fine and coarse sample tables, immersion and drying cycles, BaCl2 washing, quantitative and qualitative examination, weighted loss, Tables 1 and 2 and the precision table.",
 "ASTM C88 soundness sodium sulfate magnesium sulfate ثبات ركام كبريتات weathering","https://www.astm.org/c0088-05.html",
 ["محلول Na2SO4 بكثافة نوعية 1.151 إلى 1.174 وMgSO4 من 1.295 إلى 1.308. (5.1)","عينات الناعم 100 جم لكل مقاس والخشن حسب جدول المقاسات. (6، 7)","غمر 16 إلى 18 ساعة ثم تجفيف لوزن ثابت لكل دورة. (8)","الفحص الكمي والنوعي. (9، 10)","التقرير والمتوسط الموزون والدقة. (11، 12)"],
 src="الشرح مبني على نسختي المستخدم (نسخة بترخيص جامعة). لم يتم رفع الأصل.")
_e("ASTM C29/C29M-07 (AASHTO T19)","ASTM","aggregates","C29/C29M-07","الكثافة الظاهرية والفراغات في الركام (ASTM C29 / AASHTO T19)","Bulk Density (Unit Weight) and Voids in Aggregate (ASTM C29/C29M / AASHTO T19)",
 "شرح تعليمي بالعامية المصرية: الأوعية وجداول سعتها وسماكتها (1 و2)، معايرة الوعاء وجدول كثافة الماء (3)، إجراءات الدمك بالقضيب والهز والتجريف، المعادلات من 1 إلى 6 (الكثافة الظاهرية وSSD والفراغات وحجم الوعاء)، والتقرير والدقة، مع مثال محسوب موسوم. شرح من إعداد محمود حفني وليس بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of ASTM C29/C29M: measures (Tables 1 and 2), calibration and water density Table 3, rodding, jigging and shoveling procedures, Equations 1 to 6, report and precision, with a labeled worked example.",
 "ASTM C29 AASHTO T19 bulk density unit weight voids الكثافة الظاهرية الفراغات rodding jigging","https://www.astm.org/c0029_c0029m-07.html",
 ["الوعاء وسعته حسب المقاس الاسمي وسماكة المعدن. (5.3، جداول 1 و2)","معايرة الوعاء سنوياً وجدول كثافة الماء. (8، جدول 3)","اختيار الإجراء: قضيب للمقاس حتى 37.5 مم وهز للأكبر والتجريف عند النص فقط. (9)","M=(G-T)/V ونسبة الفراغات وSSD. (13)","الدقة وحدود الفرق بين نتيجتين. (15)"],
 src="الشرح مبني على نسختي المستخدم (نسخة بترخيص جامعة). لم يتم رفع الأصل.")
_e("ASTM D2487-06 (USCS)","ASTM","soil","D2487-06","تصنيف التربة للأغراض الهندسية - النظام الموحد USCS (ASTM D2487)","Classification of Soils for Engineering Purposes - Unified Soil Classification System (ASTM D2487)",
 "شرح تعليمي بالعامية المصرية: التعاريف، جدول التصنيف كامل، مخططات التدفق للتربة الناعمة والعضوية والخشنة كجداول كاملة، مخطط اللدونة ومنحنى التوزيع معاد رسمهما، المعادلتان Cu وCc، التربة العضوية والخث، التقرير، والملحقات X1 إلى X5. شرح من إعداد محمود حفني وليس بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of ASTM D2487-06 (USCS): definitions, full classification table, flow charts (Figs. 1-3) rebuilt as tables, redrawn plasticity chart and gradation plot, Cu/Cc, organic soils and peat, report, appendices X1-X5.",
 "ASTM D2487 USCS soil classification unified GW GP CL CH ML MH plasticity chart تصنيف التربة","https://www.astm.org/d2487-06.html",
 ["التعاريف: طين وطمي ورمل وزلط وخث. (3)","الجدول 1 ومخططات التدفق للتربة الناعمة والخشنة. (4، 10 إلى 12)","مخطط اللدونة وخطا A وU. (الشكل 4)","Cu وCc وحدود GW وSW. (12.3)","الملحقات: أمثلة وصف وطريقة رطبة وجافة ورموز مختصرة. (X1 إلى X5)"],
 src="الشرح مبني على نسخة المستخدم. لم يتم رفع الأصل.")
_e("ASTM D2488-00/-17 (visual-manual)","ASTM","soil","D2488-00 (+D2488-17 preview)","وصف وتعريف التربة بالطريقة البصرية اليدوية (ASTM D2488)","Description and Identification of Soils, Visual-Manual Procedure (ASTM D2488)",
 "شرح تعليمي بالعامية المصرية: الوصف (زاوية وشكل ولون ورائحة ورطوبة وتفاعل HCl وتماسك وتلاحم وبنية)، اختبارات قوة الجفاف والـdilatancy والمتانة واللدونة، تعريف التربة الناعمة والخشنة، مخططات التدفق كجداول كاملة، الجداول 1 إلى 13، والملحقات X1 إلى X5. مبني على D2488-00 الكاملة مع الفروق الظاهرة من معاينة D2488-17. شرح من إعداد محمود حفني وليس بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of ASTM D2488: descriptive criteria, dry strength, dilatancy, toughness and plasticity tests, fine and coarse soil identification, flow charts as full tables, Tables 1-13, Appendices X1-X5. Based on the full D2488-00 with differences noted from the 6-page D2488-17 preview.",
 "ASTM D2488 visual manual soil identification dry strength dilatancy toughness وصف التربة","https://www.astm.org/d2488-17.html",
 ["معلومات الوصف: الزاوية والشكل واللون والرطوبة والتماسك. (10)","اختبارات قوة الجفاف والـdilatancy والمتانة واللدونة. (14.2 إلى 14.5)","تعريف التربة الناعمة والخشنة برموزها. (14 و15)","التقرير وقائمة الفحص. (16، جدول 13)","الرمز الحدي وتقدير النسب. (X3 وX4)"],
 src="الشرح مبني على نسخ المستخدم (D2488-00 كاملة، وD2488-17 معاينة 6 صفحات). لم يتم رفع الأصل.")

_e("ASTM D2216-98","ASTM","soil","D2216-98","تحديد محتوى الماء (الرطوبة) في التربة والصخر بالكتلة في المعمل (ASTM D2216)","Laboratory Determination of Water (Moisture) Content of Soil and Rock by Mass (ASTM D2216-98)",
 "شرح تعليمي بالعامية المصرية لتحديد محتوى الماء بالكتلة: نطاق التطبيق واستثناءات الجبس والمواد العضوية والأملاح الذائبة، العدة (الفرن والموازين والأوعية والمجفف)، حفظ العينات، جدول أقل كتلة عينة حسب أكبر مقاس حبيبة، اختيار العينة من العينات المقلقلة والسليمة، الإجراء الكامل بكل ملاحظاته التسع، المعادلة بكل رموزها، التقرير، والدقة والانحياز. شرح من إعداد محمود حفني وليس بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of ASTM D2216-98: scope with gypsum, organic and marine-soil exceptions, apparatus (oven, balances, containers, desiccator), sample preservation, minimum specimen mass table by particle size, specimen selection for disturbed and intact samples, full procedure with all nine notes, the equation with all symbols, report, and precision and bias.",
 "ASTM D2216 محتوى الماء الرطوبة التربة الصخر تجفيف فرن water content moisture soil rock oven drying","https://www.astm.org/d2216-98.html",
 ["التجفيف لكتلة ثابتة عند 110±5°م، أو 60°م أو مجفف بحرارة الغرفة للترب الجبسية والعضوية. (1.4، 10.4)","جدول أقل كتلة عينة رطبة حسب أكبر مقاس حبيبة: من 20 جم لحد 50 كجم. (8.2)","الميزان GP1 بقراءة 0.01 جم للعينات حتى 200 جم وGP2 بقراءة 0.1 جم فوقها. (6.2)","المعادلة w = (Mw/Ms) x 100 مع تعريف كل الرموز. (11.1)","الدقة: فرق 7.8% لنفس المشغل و14.0% بين المعامل من متوسط النتيجتين. (13.2)"],
 src="الشرح مبني على نسخة المستخدم من D2216-98. لم يتم رفع الأصل.")

_e("ASTM D3282-93 (AASHTO)","ASTM","soil","D3282-93 (2004)","تصنيف الترب وخلطات التربة والركام لأغراض إنشاء الطرق (ASTM D3282 / AASHTO M145)","Classification of Soils and Soil-Aggregate Mixtures for Highway Construction Purposes (ASTM D3282-93)",
 "شرح تعليمي بالعامية المصرية لتصنيف AASHTO: المصطلحات السبعة، الجدولان 1 و2 كاملين بكل المجموعات والفرعيات، شكل 1 لمديات حد السيولة ومعامل اللدونة معاد رسمه، شكل 2 لمخطط معامل المجموعة من المصدر، معادلة معامل المجموعة بأمثلتها الأربعة المحسوبة، وصف كل مجموعة، قواعد A-2-6/A-2-7 والحالات الخاصة، ومناقشة المعامل. شرح من إعداد محمود حفني وليس بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of ASTM D3282-93 (AASHTO classification): the seven definitions, Tables 1 and 2 in full with every group and subgroup, Fig. 1 LL-PI ranges redrawn, Fig. 2 group index chart from the source, the group index formula with its four worked examples, every group description, A-2-6/A-2-7 rules and special cases, and the group index discussion.",
 "ASTM D3282 AASHTO M145 تصنيف التربة الطرق group index A-1 A-2 A-3 A-4 A-5 A-6 A-7 soil classification highway","https://www.astm.org/d3282-93r04.html",
 ["الجدولان 1 و2 كاملين: حدود نافذ No. 200 (35%) وحد السيولة 40 ومعامل اللدونة 10/11 لكل مجموعة وفرعية. (9، جداول 1 و2)","القراءة من الشمال لليمين بالاستبعاد، والقيم الحدية تُقرَّب لأرقام صحيحة. (9.1.1، ملحوظة 5)","شكل 1 معاد رسمه: فصل A-7-5 عن A-7-6 بخط PI = LL - 30. (شكل 1، جدول 2 حاشية A)","معامل المجموعة (F-35)[0.2+0.005(LL-40)]+0.01(F-15)(PI-10) مع 4 أمثلة محسوبة. (11.1، 11.2)","قواعد خاصة: A-2-6/A-2-7 من جزء PI بس، والسالب وغير اللدنة يُبلَّغ عنها صفر، والمقارنة داخل المجموعة فقط. (11.1.2، 11.1.6، ملحوظة 8)"],
 src="الشرح مبني على نسخة المستخدم من D3282-93 (2004). لم يتم رفع الأصل. شكل 2 مقصوص من المصدر بإذن إعادة الطبع المذكور فيه من AASHTO.")

_e("ASTM D854-02","ASTM","soil","D854-02","الوزن النوعي لحبيبات التربة بالبيكنومتر المائي (ASTM D854)","Specific Gravity of Soil Solids by Water Pycnometer (ASTM D854-02)",
 "شرح تعليمي بالعامية المصرية لاختبار الوزن النوعي: الطريقتان A (الرطبة، المفضلة) وB (المجففة) ومتى تكون A إجبارية، العدة كاملة، معايرة البيكنومتر بخمس قياسات وحدود انحرافها، إزالة الهوا بالغليان أو الفاكيوم أو الاتنين، جدول كثافة المية ومعامل K كاملاً من 15 لـ 30.9°م، المعادلات الخمس، التقرير، والدقة بجدولي 3 و4. شرح من إعداد محمود حفني وليس بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of ASTM D854-02: Methods A (moist, preferred) and B (oven-dry) and when A is mandatory, full apparatus, pycnometer calibration with five measurements and its tolerance limits, deairing by heat, vacuum or both, the complete water density and K table from 15 to 30.9 C, all five equations, report, and precision with Tables 3 and 4.",
 "ASTM D854 الوزن النوعي حبيبات التربة بيكنومتر specific gravity soil solids pycnometer Gs","https://www.astm.org/d0854-02.html",
 ["الطريقة A للعينات الرطبة مفضلة وإجبارية للترب العضوية وعالية اللدونة والمدارية والهالويزيت. (1.2.1)","معايرة البيكنومتر: 5 قياسات كتلة بانحراف ≤0.02 جم و5 حجم بانحراف ≤0.05 مل. (8.1، 8.8)","إزالة الهوا: غليان ساعتين أو فاكيوم ساعتين أو الاتنين ساعة بعد الغليان. (9.5)","المعادلات: Vp وMpw,t وGt وG20=K·Gt والمتوسط مع C127. (8.7، 10.1 إلى 10.4)","جدول كثافة المية وK كاملاً من 15.0 إلى 30.9°م، والدقة: 0.02-0.03 داخل المعمل و0.02-0.08 بين المعامل. (جدول 2، جداول 3 و4)"],
 src="الشرح مبني على نسخة المستخدم من D854-02. لم يتم رفع الأصل.")

_e("ASTM D420-18","ASTM","soil","D420-18","دليل توصيف المواقع لأغراض التصميم الهندسي والإنشاء (ASTM D420)","Site Characterization for Engineering Design and Construction Purposes (ASTM D420-18)",
 "شرح تعليمي بالعامية المصرية لدليل توصيف المواقع: هدف التوصيف ونطاقه، فحص المواد الخطرة والمرافق قبل البدء، قائمة المواصفات المرجعية التسعة وسبعين كاملة مترجمة (من السحب والحفر للاختبارات الموضعية والجيوفيزياء والمياه الجوفية)، وموضوعات القرار السبعة التي يخدمها التوصيف الكافي. شرح من إعداد محمود حفني وليس بديلاً عن النص الرسمي.",
 "Colloquial Egyptian-Arabic explainer of ASTM D420-18: the purpose and scope of site characterization, pre-start checks for hazardous materials and utilities, the complete list of all 79 referenced standards with Arabic translations (sampling, drilling, in-situ testing, geophysics, groundwater), and the seven decision subjects an adequate characterization serves.",
 "ASTM D420 توصيف المواقع استكشاف باطن الأرض site characterization subsurface exploration geotechnical","https://www.astm.org/d0420-18.html",
 ["الهدف: تحديد أنواع التربة والصخر وظروف المياه الجوفية أفقياً ورأسياً وخواصها بالسحب أو الاختبار الموضعي. (1.1)","قبل البدء: فحص المواد الخطرة والأثرية وتحديد المرافق تحت وفوق الأرض. (1.3، 1.3.1)","قائمة 79 مواصفة مرجعية كاملة مترجمة مع تمييز الملغى منها وسنة الإلغاء. (2)","سبع موضوعات لاتخاذ القرار: مكان المنشأ، مصادر الركام، الحفر والنزح، ثبات المنحدرات، السدود والحواجز، الأساسات، توصيفات تفصيلية. (4.1)","الدليل خيارات منظمة لا مسار إلزامي ويُطبق مع الحكم المهني. (1.5)"],
 src="الشرح مبني على نسخة المستخدم من D420-18 (3 صفحات تنتهي عند البند 4.2؛ صفحة ملخص التغييرات ليست في النسخة). لم يتم رفع الأصل.")
