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
