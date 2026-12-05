# -*- coding: utf-8 -*-
import os,re
from common import page, ltr
from rawlib import render, table
OUT="/tmp/cpg.pdf"
D=os.path.dirname(os.path.abspath(__file__))
L=lambda x: ltr(str(x))
def T(head,rows): return table([L(h) if h.isascii() else h for h in head],[[L(c) if str(c).isascii() else c for c in r] for r in rows])
parts=[open(os.path.join(D,f'cpg_{k}.txt'),encoding='utf8').read() for k in ['a','b','c','d','e','f']]

GROUPS=T(['مستوى الاستخدام','المجال'],[
['مستوى الشركة (Corporate Level)','السياسة والبرنامج والإطار (policy, program, framework)'],
['المستوى التشغيلي (Operation Level)','المشروع والنشاط والقطاعات (project, activity, sectors)'],
['المراجعة (Audit)','المراجعة والتقييم وإعداد التقارير (audit, evaluation and reporting)']])

USERS=T(['المستخدم الفرد','دوره'],[
['الكتاب (Writers)','الأدلة والإجراءات والممارسات (guides, procedures, practices)'],
['مدير المخاطر (Risk Manager)','تطبيق إدارة المخاطر في المنظمة'],
['المدير (Manager)','أي عملية اتخاذ قرار'],
['طاقم التشغيل (Operation Staff)','ناس بتدير المخاطرة في مجال أو قطاع محدد'],
['المراجعون (Auditors)','توفير التأكد والتحقق من الممارسات'],
['المطورون (Developers)','ناس بتطور الإجراءات']])

TECHS=T(['#','التقنية','#','التقنية'],[
['1','العصف الذهني (Brainstorming)','17','تحليل السبب والأثر (Cause-and-effect analysis)'],
['2','المقابلات المهيكلة وشبه المهيكلة (Structured or semi-structured interviews)','18','تحليل حماية الطبقات (Layer protection analysis - LOPA)'],
['3','دلفاي (Delphi)','19','شجرة القرار (Decision tree)'],
['4','قوائم التحقق (Check-lists)','20','تحليل الموثوقية البشرية (Human reliability analysis)'],
['5','التحليل المبدئي للمخاطر (Primary hazard analysis)','21','تحليل ربطة العنق (Bow tie analysis)'],
['6','دراسات المخاطر وقابلية التشغيل (HAZOP)','22','الصيانة المعتمدة على الموثوقية (Reliability centered maintenance)'],
['7','تحليل المخاطر ونقاط التحكم الحرجة (HACCP)','23','تحليل الدوائر المتسللة (Sneak circuit analysis)'],
['8','تقييم المخاطر البيئية (Environmental risk assessment)','24','تحليل ماركوف (Markov analysis)'],
['9','المنهجية المنظمة «ماذا لو؟» (SWIFT)','25','محاكاة مونت كارلو (Monte Carlo simulation)'],
['10','تحليل السيناريو (Scenario analysis)','26','إحصاءات بايزي وشبكات بايز (Bayesian statistics and Bayes Nets)'],
['11','تحليل أثر الأعمال (Business impact analysis - BIA)','27','منحنيات FN (FN curves)'],
['12','تحليل السبب الجذري (Root cause analysis - RCA)','28','مؤشرات المخاطر (Risk indices)'],
['13','تحليل أنماط الفشل وتأثيراتها (FMEA)','29','مصفوفة العاقبة/الاحتمالية (Consequence/probability matrix)'],
['14','تحليل شجرة الأخطاء (Fault tree analysis - FTA)','30','تحليل التكلفة/العائد (Cost/benefit analysis)'],
['15','تحليل شجرة الأحداث (Event tree analysis - ETA)','31','تحليل القرار متعدد المعايير (Multi-criteria decision analysis - MCDA)'],
['16','تحليل السبب والعاقبة (Cause and consequence analysis)','','']])

MATRIX=T(['التقنية','تحديد المخاطر','العاقبة','الاحتمالية','مستوى المخاطرة','تقييم المخاطر'],[
['العصف الذهني (Brainstorming)','SA','NA','NA','NA','NA'],
['دراسات المخاطر وقابلية التشغيل (HAZOP)','SA','A','A','A','A'],
['تحليل المخاطر ونقاط التحكم الحرجة (HACCP)','SA','SA','NA','NA','SA'],
['تقييم المخاطر البيئية','SA','SA','SA','SA','SA'],
['المنهجية المنظمة «ماذا لو؟» (SWIFT)','SA','SA','SA','SA','SA'],
['تحليل أثر الأعمال (BIA)','A','SA','A','A','A'],
['تحليل السبب الجذري (RCA)','NA','SA','SA','SA','SA'],
['تحليل أنماط الفشل وتأثيراتها (FMEA)','SA','SA','SA','SA','SA'],
['تحليل شجرة الأخطاء (FTA)','A','NA','SA','A','A'],
['تحليل شجرة الأحداث (ETA)','A','SA','A','A','NA'],
['تحليل السبب والعاقبة','A','SA','SA','A','A'],
['تحليل السبب والأثر','SA','SA','NA','NA','NA'],
['مصفوفة العاقبة/الاحتمالية','SA','SA','SA','SA','A']])

s=''.join(parts)
s=re.sub(r'\|[ \t]*\n(\{/(?:ul|steps)\})',r'\n\1',s)
s=render(s)
for k,v in {'@@GROUPS@@':GROUPS,'@@USERS@@':USERS,'@@TECHS@@':TECHS,'@@MATRIX@@':MATRIX}.items():
    assert k in s,k
    s=s.replace(k,v)
assert '@@' not in s
page('Risk Management','إدارة المخاطر','شرح بالعامية المصرية',s,'Risk Management — Based on ISO 31000, ISO 31004 & ISO 31010 (Dr. Mohamed Lashin, CPG Egypt)',OUT)
print('ok')
