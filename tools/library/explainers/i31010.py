# -*- coding: utf-8 -*-
import os,re
from common import page, ltr
from rawlib import render, table
OUT="/tmp/i31010.pdf"
D=os.path.dirname(os.path.abspath(__file__))
L=lambda x: ltr(str(x))
def T(head,rows): return table([L(h) if h.isascii() else h for h in head],[[L(c) if str(c).isascii() else c for c in r] for r in rows])
parts=[open(os.path.join(D,f'i31010_{k}.txt'),encoding='utf8').read() for k in ['a','b','c','d','e','f','g','h','i','j','k','l','m','n','o','p']]

A1=T(['الخاصية (Characteristic)','الوصف (Description)','التفاصيل (Details)'],[
['التطبيق (Application)','إزاي التقنية بتتستخدم في تقييم الخطر (شوف عناوين البنود B.1 لـ B.10)','Elicit views, identify, analyse cause, analyse controls, etc.'],
['النطاق (Scope)','بينطبق على خطر على مستوى المنظمة أو القسم/المشروع أو العمليات الفردية أو المعدات','organization (org), project/department (dep), equipment/process (equip/proc)'],
['الأفق الزمني (Time horizon)','بينظر لخطر قصير أو متوسط أو طويل المدى أو ينطبق على أي أفق زمني','Short, medium, long, any'],
['مستوى القرار (Decision level)','بينطبق على خطر على مستوى استراتيجي أو تكتيكي أو تشغيلي','Strategic (1), tactical (2), operational (3)'],
['احتياجات بيانات البداية (Starting info/data needs)','مستوى معلومات أو بيانات البداية المحتاجة','High, medium, low'],
['الخبرة المتخصصة (Specialist expertise)','مستوى الخبرة المطلوب للاستخدام الصحيح','low: بديهي أو تدريب يوم ليومين؛ moderate: دورة تدريبية أكثر من يومين؛ high: تدريب كبير أو خبرة متخصصة'],
['كيفي – كمي (Qualitative – quantitative)','إذا كانت الطريقة كيفية أو شبه كمية أو كمية','quantitative (quant), qualitative (qual), semi-quantitative (semi-quant), can be used qualitatively or quantitatively (either)'],
['المجهود للتطبيق (Effort to apply)','الوقت والتكلفة المطلوبين لتطبيق التقنية','high, medium, low']])

A3H=['التقنية (Tools and techniques)','تحديد الخطر','العواقب','الاحتمالية','مستوى الخطر','تقييم الخطر','البند']
A3R=[
['ALARP, ALARA and SFAIRP','NA','NA','NA','NA','SA','B.8.2'],
['Bayesian analysis','NA','NA','SA','NA','NA','B.5.2'],
['Bayesian networks','NA','NA','SA','NA','SA','B.5.3'],
['Bow tie analysis','A','SA','A','A','A','B.4.2'],
['Brainstorming','SA','A','NA','NA','NA','B.1.2'],
['Business impact analysis','A','SA','NA','NA','NA','B.5.4'],
['Causal mapping','A','A','NA','NA','NA','B.6.1'],
['Cause-consequence analysis','A','SA','SA','A','A','B.5.5'],
['Checklists, classifications and taxonomies','SA','NA','NA','NA','NA','B.2.2'],
['Cindynic approach','SA','NA','NA','NA','NA','B.3.2'],
['Consequence/likelihood matrix','NA','A','A','SA','A','B.10.3'],
['Cost/benefit analysis','NA','SA','NA','NA','SA','B.9.2'],
['Cross impact analysis','NA','NA','SA','NA','NA','B.6.2'],
['Decision tree analysis','NA','SA','SA','A','A','B.9.3'],
['Delphi technique','SA','NA','NA','NA','NA','B.1.3'],
['Event tree analysis','NA','SA','A','A','A','B.5.6'],
['Failure modes and effects analysis','SA','SA','NA','NA','NA','B.2.3'],
['Failure modes and effects and criticality analysis','SA','SA','SA','SA','SA','B.2.3'],
['Fault tree analysis','A','NA','SA','A','A','B.5.7'],
['F-N diagrams','A','SA','SA','A','SA','B.8.3'],
['Game theory','A','SA','NA','NA','SA','B.9.4'],
['Hazard and operability studies (HAZOP)','SA','A','NA','NA','NA','B.2.4'],
['Hazard analysis and critical control points (HACCP)','SA','SA','NA','NA','SA','B.4.3'],
['Human reliability analysis','SA','SA','SA','SA','A','B.5.8'],
['Ishikawa (fishbone)','SA','A','NA','NA','NA','B.3.3'],
['Layer protection analysis (LOPA)','A','SA','A','A','NA','B.4.4'],
['Markov analysis','A','A','SA','NA','NA','B.5.9'],
['Monte Carlo simulation','NA','A','A','A','SA','B.5.10'],
['Multi-criteria analysis (MCA)','A','NA','NA','NA','SA','B.9.5'],
['Nominal group technique','SA','A','A','NA','NA','B.1.4'],
['Pareto charts','NA','A','A','A','SA','B.8.4'],
['Privacy impact analysis/ data privacy impact assessment (PIA/DPIA)','A','SA','A','A','SA','B.5.11'],
['Reliability centred maintenance','A','A','A','A','SA','B.8.5'],
['Risk indices','NA','SA','SA','A','SA','B.8.6'],
['S-curves','NA','A','A','SA','SA','B.10.4'],
['Scenario analysis','SA','SA','A','A','A','B.2.5'],
['Structured or semi-structured interviews','SA','NA','NA','NA','NA','B.1.5'],
['Structured "What if?" (SWIFT)','SA','SA','A','A','A','B.2.6'],
['Surveys','SA','NA','NA','NA','NA','B.1.6'],
['Toxicological risk assessment','SA','SA','SA','SA','SA','B.7.1'],
['Value at risk (VaR)','NA','A','A','SA','SA','B.7.2']]
A3=T(A3H,A3R)

B1=T(['الكلمة الدليلية (Guideword)','التعريف (Definition)'],[
['No or not (لا / ليس)','No part of the intended result is achieved or the intended condition is absent (مفيش جزء من النتيجة المقصودة بيتحقق أو الحالة المقصودة غائبة)'],
['More (higher) (أكثر/أعلى)','Quantitative increase (زيادة كمية)'],
['Less (lower) (أقل/أدنى)','Quantitative decrease (نقصان كمي)'],
['As well as (بالإضافة لـ)','Qualitative modification/increase, e.g. additional material (تعديل/زيادة نوعية)'],
['Part of (جزء من)','Qualitative modification/decrease, e.g. only one of two components in a mixture (تعديل/نقصان نوعي)'],
['Reverse/opposite (عكس)','Logical opposite of the design intent, e.g. backflow (العكس المنطقي لقصد التصميم)'],
['Other than (غير)','Complete substitution, something completely different happens, e.g. wrong material (استبدال كامل، حاجة مختلفة تماماً بتحصل)'],
['Early (مبكر)','Relative to clock time (بالنسبة للوقت)'],
['Late (متأخر)','Relative to clock time (بالنسبة للوقت)']])

B2=T(['صاحب المصلحة','الأهداف (Goals)','القيم (Values)','القواعد (Rules)','البيانات (Data)','النماذج (Models)'],[
['S1','—','Focus on a restricted number of values','No reference to procedures','No reference to measurements','No reference to models'],
['S2','Inconsistency between goals and rules','Lack of ranking between values','Lack of ranking between rules','Ignorance of experience and feedback from other countries','Ignorance of specific models'],
['S3','Inconsistency between goals and standards','Focus on a specific value (e.g. employment)','Lack of ranking between rules','No attention paid to specific data (e.g. occupational injuries)','Lack of prioritization in selecting models']])

B3=T(['صاحب المصلحة','S1','S2','S3','S4'],[
['S1','—','S1 and S2 do not share the same goals','S1 and S3 do not share the same values','S1 and S4 do not share the same measurement systems'],
['S2','—','—','S2 and S3 do not agree on interpretation of procedures','S2 and S4 do not agree on data'],
['S3','—','—','—','S3 and S4 disagree on interpretation of rules'],
['S4','—','—','—','—']])

B4=T(['الحالة الحالية / التالية','S1, Good','S2, Fair','S3, Poor','S4, Failed'],[
['S1, Good','0,8','0,15','0,05','—'],
['S2, Fair','—','0,85','0,1','0,05'],
['S3, Poor','—','—','0,5','0,5'],
['S4, Failed','1','—','—','—']])

B5=T(['الأنظمة (Systems)','الحالات (States)','التحولات (Transitions)'],[
['Technical systems','Condition of machines','Deterioration, breakdown, repair'],
['Production','Production level','Operation, clean, reset'],
['Marketing','Brand purchased','Brand loyalty, brand switching'],
['Accounting','Accounts receivable status','Payment, write-off, extension'],
['Health care','Patient status','Infection, recovery, treatment, relapse'],
['Reservoir','Quantity of water','Inflows, outflows, evaporation'],
['Human resources','Job categories','Movement between job categories and exit']])

B6=T(['المعدة (Equipment)','نمط الفشل (Failure mode)','فاصل الفشل (ساعات)','اكتشاف الفشل','الأسباب','نوع المهمة','وصف المهمة','فاصل المهمة (ساعات)'],[
['Pressure transmitter – compressor oil pressure','Inaccurate output','80 000','Evident','Out of calibration','Time directed','Verify calibration','16 000'],
['Vibration transducer – compressor vibration','Fails to provide proper output','40 000','Evident','Detector/ sensor failure','Condition directed','Verify accuracy if change in vibration occurs','Continuous on control panel'],
['Level switch – low compressor oil level','Fails to change state on demand','80 000','Hidden','Detector/ sensor failure','Failure finding','Functional test of level switch','8 000'],
['Sensor and wiring – compressor oil temperature','Output high','160 000','Evident','Open circuit','Time directed','Check for loose connections','8 000'],
['Level transmitter – glycol tank','Inaccurate output','40 000','Hidden','Out of calibration','Time directed','Calibrate transmitter preceded by confirmation of glycol fill level','8 000'],
['Pressure transmitter – compressor suction/ discharge pressure','Inaccurate output','80 000','Evident','Out of calibration','Time directed','Verify calibration','16 000'],
['Sensor and wiring – compressor suction/ discharge temperature','Output high','160 000','Evident','Open circuit','Time directed','Check for loose connections','8 000'],
['Vibration transducer – cooler vibration','Fails to provide proper output','40 000','Evident','Detector/ sensor failure','Condition directed','Verify accuracy if change in vibration occurs','Continuous on control panel']])

B7=T(['المنافس (Competitor)','Action 1','Action 2','Action 3','Expected profit','Guaranteed profit','Maximum regret'],[
['Probability','0,4','0,5','0,1','—','—','—'],
['Technology 1','0,10','0,50','0,90','0,38','0,10','0,50'],
['Technology 2','0,50','0,50','0,50','0,50','0,50','0,40'],
['Technology 3','0,60','0,60','0,30','0,57','0,30','0,60']])

s=''.join(parts)
s=re.sub(r'\|[ \t]*\n(\{/(?:ul|steps)\})',r'\n\1',s)
s=render(s)
for k,v in {'@@T_A1@@':A1,'@@T_A3@@':A3,'@@T_B1@@':B1,'@@T_B2@@':B2,'@@T_B3@@':B3,'@@T_B4@@':B4,'@@T_B5@@':B5,'@@T_B6@@':B6,'@@T_B7@@':B7}.items():
    assert k in s,k
    s=s.replace(k,v)
assert '@@' not in s
page('BS EN IEC 31010:2019','تقنيات تقييم المخاطر','شرح بالعامية المصرية',s,'BS EN IEC 31010:2019 / IEC 31010:2019 second edition',OUT)
print('ok')
