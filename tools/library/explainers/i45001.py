# -*- coding: utf-8 -*-
import os,re
from common import page, ltr
from rawlib import render, table
OUT="/tmp/i45001.pdf"
D=os.path.dirname(os.path.abspath(__file__))
L=lambda x: ltr(str(x))
def T(head,rows): return table([L(h) if h.isascii() else h for h in head],[[L(c) if str(c).isascii() else c for c in r] for r in rows])
parts=[open(os.path.join(D,f'i45001_{k}.txt'),encoding='utf8').read() for k in ['a','b','c','d','d2','e']]
IDXL=[('audit','3.32'),('organization','3.1'),('conformity','3.33'),('participation','3.4'),('competence','3.23'),('outsource, verb','3.29'),('consultation','3.5'),('performance','3.27'),('continual improvement','3.37'),('policy','3.14'),('contractor','3.7'),('procedure','3.26'),('corrective action','3.36'),('process','3.25'),('documented information','3.24'),('requirement','3.8'),('effectiveness','3.13'),('risk','3.20'),('hazard','3.19'),('top management','3.12'),('incident','3.35'),('worker','3.3'),('injury and ill health','3.18'),('workplace','3.6'),('interested party','3.2'),('legal requirements and other requirements','3.9'),('management system','3.10'),('measurement','3.31'),('monitoring','3.30'),('nonconformity','3.34'),('objective','3.16'),('occupational health and safety management system / OH&S management system','3.11'),('occupational health and safety objective / OH&S objective','3.17'),('occupational health and safety opportunity / OH&S opportunity','3.22'),('occupational health and safety performance / OH&S performance','3.28'),('occupational health and safety policy / OH&S policy','3.15'),('occupational health and safety risk / OH&S risk','3.21')]
IDX=T(['Term','No.'],[[a,b] for a,b in sorted(IDXL,key=lambda x:x[0].lower())])
bib=[('[1]','ISO 9000:2015, Quality management systems — Fundamentals and vocabulary'),('[2]','ISO 9001, Quality management systems — Requirements'),('[3]','ISO 14001, Environmental management systems — Requirements with guidance for use'),('[4]','ISO 19011, Guidelines for auditing management systems'),('[5]','ISO 20400, Sustainable procurement — Guidance'),('[6]','ISO 26000, Guidance on social responsibility'),('[7]','ISO 31000, Risk management — Guidelines'),('[8]','ISO 37500, Guidance on outsourcing'),('[9]','ISO 39001, Road traffic safety (RTS) management systems — Requirements with guidance for use'),('[10]','ISO Guide 73:2009, Risk management — Vocabulary'),('[11]','IEC 31010, Risk management — Risk assessment techniques'),('[12]','ILO. Guidelines on occupational safety and health management systems, ILO-OSH 2001. 2nd ed. International Labour Office, Geneva, 2009'),('[13]','ILO. International Labour Standards (including those on occupational safety and health). International Labour Office, Geneva'),('[14]','OHSAS 18001. Occupational health and safety management systems — Requirements. 2nd ed. OHSAS Project Group, London, July 2007, ISBN 978 0 580 50802 8'),('[15]','OHSAS 18002. Occupational health and safety management systems — Guidelines for the implementation of OHSAS 18001:2007. 2nd ed. OHSAS Project Group, London, Nov 2008, ISBN 978 0 580 61674 7')]
BIB=T(['No.','Reference'],[list(b) for b in bib])
PD=T(['مرحلة PDCA (الشكل 1)','البنود','المحتوى'],[
['Plan (التخطيط)','6','المخاطر والفرص، تحديد الأخطار وتقييم المخاطر، المتطلبات القانونية، الأهداف وخطط تحقيقها'],
['Do (الدعم والتشغيل)','7 و8','الموارد والكفاءة والوعي والاتصال والمعلومات الموثقة، التحكم التشغيلي، إدارة التغيير، المشتريات، الطوارئ'],
['Check (تقييم الأداء)','9','المراقبة والقياس وتقييم الامتثال، التدقيق الداخلي، مراجعة الإدارة'],
['Act (التحسين)','10','الحادث وعدم المطابقة والإجراء التصحيحي، التحسين المستمر'],
['القيادة ومشاركة العاملين (مركز الشكل)','5','التزام الإدارة العليا، السياسة، الأدوار، التشاور ومشاركة العاملين'],
['سياق المنظمة (الإطار الخارجي)','4','القضايا الداخلية والخارجية، احتياجات العاملين والأطراف المهتمة، النطاق، النظام']])
HOC=T(['المستوى (8.1.2)','الفكرة','مثال'],[
['1. الإزالة','تشيل الخطر نفسه','وقف استخدام مادة كيميائية خطرة'],
['2. الاستبدال','بدل الخطر بأقل خطورة','دهان مائي بدل دهان بمذيب'],
['3. الضوابط الهندسية / إعادة تنظيم العمل','تعزل الناس عن الخطر','حواجز آلات، تهوية، درابزين'],
['4. الضوابط الإدارية والتدريب','تنظم طريقة العمل','إجراءات، تدريب، ورديات، مراقبة صحية'],
['5. معدات الوقاية الشخصية','آخر خط دفاع','أحذية وخوذات وقفازات وحماية سمع']])
s=render(''.join(parts))
for k,v in {'@@T_IDX@@':IDX,'@@T_BIB@@':BIB,'@@T_PDCA@@':PD,'@@T_HOC@@':HOC}.items():
    assert k in s,k
    s=s.replace(k,v)
assert '@@' not in s

page('ISO 45001:2018','نظم إدارة الصحة والسلامة المهنية: المتطلبات مع إرشادات الاستخدام','شرح بالعامية المصرية',s,'ISO 45001:2018 first edition',OUT)
print('ok')
