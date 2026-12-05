# -*- coding: utf-8 -*-
import os,re
from common import page, ltr
from rawlib import render, table
OUT="/tmp/i14001.pdf"
D=os.path.dirname(os.path.abspath(__file__))
L=lambda x: ltr(str(x))
def T(head,rows): return table([L(h) if h.isascii() else h for h in head],[[L(c) if str(c).isascii() else c for c in r] for r in rows])
parts=[open(os.path.join(D,f'i14001_{k}.txt'),encoding='utf8').read() for k in 'abcde']
# index: all 3.x.y definitions
idx=[]
t=parts[0]
for m in re.finditer(r'<b>\[\[(3\.\d+\.\d+)\]\] ([^(<:]*?) \(',t):
    idx.append((m.group(2).strip(),m.group(1)))
fix=[]
for tm,n in idx:
    if tm=='outsource': tm='outsource (verb)'
    fix.append((tm,n))
fix.append(('legal requirements and other requirements (admitted term for compliance obligations)','3.2.9'))
idx=sorted(set(fix),key=lambda x:x[0].lower())
rows=[[a,b] for a,b in idx]
IDX=T(['Term','No.'],rows)
bib=[('[1]','ISO 14004, Environmental management systems — General guidelines on principles, systems and support techniques'),('[2]','ISO 14006, Environmental management systems — Guidelines for incorporating ecodesign'),('[3]','ISO 14031, Environmental management — Environmental performance evaluation — Guidelines'),('[4]','ISO 14044, Environmental management — Life cycle assessment — Requirements and guidelines'),('[5]','ISO 14063, Environmental management — Environmental communication — Guidelines and examples'),('[6]','ISO 19011, Guidelines for auditing management systems'),('[7]','ISO 31000, Risk management — Principles and guidelines'),('[8]','ISO 50001, Energy management systems — Requirements with guidance for use'),('[9]','ISO Guide 73, Risk management — Vocabulary')]
BIB=T(['No.','Reference'],[list(b) for b in bib])
B1=[('Introduction','','','Introduction'),('Scope','1','1','Scope'),('Normative references','2','2','Normative references'),('Terms and definitions','3','3','Terms and definitions'),('Context of the organization (title only)','4','',''),('','','4','Environmental management system requirements (title only)'),('Understanding the organization and its context','4.1','',''),('Understanding the needs and expectations of interested parties','4.2','',''),('Determining the scope of the environmental management system','4.3','4.1','General requirements'),('Environmental management system','4.4','4.1','General requirements'),('Leadership (title only)','5','',''),('Leadership and commitment','5.1','',''),('Environmental policy','5.2','4.2','Environmental policy'),('Organizational roles, responsibilities and authorities','5.3','4.4.1','Resources, roles, responsibility and authority'),('Planning (title only)','6','4.3','Planning (title only)'),('Actions to address risks and opportunities (title only)','6.1','',''),('General','6.1.1','',''),('Environmental aspects','6.1.2','4.3.1','Environmental aspects'),('Compliance obligations','6.1.3','4.3.2','Legal and other requirements'),('Planning action','6.1.4','',''),('Environmental objectives and planning to achieve them (title only)','6.2','4.3.3','Objectives, targets and programme(s)'),('Environmental objectives','6.2.1','4.3.3','Objectives, targets and programme(s)'),('Planning actions to achieve environmental objectives','6.2.2','4.3.3','Objectives, targets and programme(s)'),('Support (title only)','7','4.4','Implementation and operation (title only)'),('Resources','7.1','4.4.1','Resources, roles, responsibility and authority'),('Competence','7.2','4.4.2','Competence, training and awareness'),('Awareness','7.3','4.4.2','Competence, training and awareness'),('Communication (title only)','7.4','4.4.3','Communication'),('General','7.4.1','4.4.3','Communication'),('Internal communication','7.4.2','4.4.3','Communication'),('External communication','7.4.3','4.4.3','Communication'),
('Documented information (title only)','7.5','4.4.4','Documentation'),('General','7.5.1','4.4.4','Documentation'),('Creating and updating','7.5.2','4.4.5 و 4.5.4','Control of documents / Control of records'),('Control of documented information','7.5.3','4.4.5 و 4.5.4','Control of documents / Control of records'),('Operation (title only)','8','4.4','Implementation and operation (title only)'),('Operational planning and control','8.1','4.4.6','Operational control'),('Emergency preparedness and response','8.2','4.4.7','Emergency preparedness and response'),('Performance evaluation (title only)','9','4.5','Checking (title only)'),('Monitoring, measurement, analysis and evaluation (title only)','9.1','4.5.1','Monitoring and measurement'),('General','9.1.1','4.5.1','Monitoring and measurement'),('Evaluation of compliance','9.1.2','4.5.2','Evaluation of compliance'),('Internal audit (title only)','9.2','4.5.5','Internal audit'),('General','9.2.1','4.5.5','Internal audit'),('Internal audit programme','9.2.2','4.5.5','Internal audit'),('Management review','9.3','4.6','Management review'),('Improvement (title only)','10','',''),('General','10.1','',''),('Nonconformity and corrective action','10.2','4.5.3','Nonconformity, corrective action and preventive action'),('Continual improvement','10.3','',''),('Guidance on the use of this International Standard','Annex A','Annex A','Guidance on the use of this International Standard'),('Correspondence between ISO 14001:2015 and ISO 14001:2004','Annex B','',''),('','','Annex B','Correspondence between ISO 14001:2004 and ISO 9001:2008'),('Bibliography','','','Bibliography'),('Alphabetical index of terms','','','')]
B1T=T(['ISO 14001:2015 clause title','No.','2004 No.','ISO 14001:2004 clause title'],[list(r) for r in B1])
PD=T(['مرحلة PDCA (الشكل 1)','البنود','المحتوى'],[
['Plan (التخطيط)','6.1 و6.2','المخاطر والفرص، الجوانب البيئية، التزامات الامتثال، الأهداف البيئية وخطط تحقيقها'],
['Do (الدعم والتشغيل)','7 و8','الموارد والكفاءة والوعي والاتصال والمعلومات الموثقة، التحكم التشغيلي، الاستعداد للطوارئ'],
['Check (تقييم الأداء)','9','المراقبة والقياس وتقييم الامتثال، التدقيق الداخلي، مراجعة الإدارة'],
['Act (التحسين)','10','عدم المطابقة والإجراء التصحيحي، التحسين المستمر'],
['القيادة (مركز الشكل)','5','التزام الإدارة العليا، السياسة البيئية، الأدوار والمسؤوليات'],
['سياق المنظمة (الإطار الخارجي)','4','القضايا الداخلية والخارجية، الأطراف المهتمة، نطاق النظام، النظام نفسه'],
['النتائج المرجوة (أسفل الشكل)','1 و4.4','تحسين الأداء البيئي، الوفاء بالتزامات الامتثال، تحقيق الأهداف البيئية']])
s=render(''.join(parts))
for k,v in {'@@T_IDX@@':IDX,'@@T_BIB@@':BIB,'@@T_B1@@':B1T,'@@T_PDCA@@':PD}.items():
    assert k in s,k
    s=s.replace(k,v)
assert '@@' not in s
print(len(idx),'index terms')
page('ISO 14001:2015','أنظمة الإدارة البيئية: المتطلبات مع إرشادات الاستخدام','شرح بالعامية المصرية',s,'ISO 14001:2015 third edition',OUT)
print('ok')
