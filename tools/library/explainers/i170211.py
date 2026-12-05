# -*- coding: utf-8 -*-
import os,re
from common import page, ltr
from rawlib import render, table
OUT="/tmp/i170211.pdf"
D=os.path.dirname(os.path.abspath(__file__))
L=lambda x: ltr(str(x))
def T(head,rows): return table([L(h) if h.isascii() else h for h in head],[[L(c) if str(c).isascii() else c for c in r] for r in rows])
parts=[open(os.path.join(D,f'i170211_{k}.txt'),encoding='utf8').read() for k in ['a','b','c','d','e','f']]
bib=[('[1]','ISO 9001, Quality management systems — Requirements'),('[2]','ISO 10002, Quality management — Customer satisfaction — Guidelines for complaints handling in organizations'),('[3]','ISO 14001, Environmental management systems — Requirements with guidance for use'),('[4]','ISO/IEC TS 17021-2, Conformity assessment — Requirements for bodies providing audit and certification of management systems — Part 2: Competence requirements for auditing and certification of environmental management systems'),('[5]','ISO/IEC TS 17021-3 — Part 3: Competence requirements for auditing and certification of quality management systems'),('[6]','ISO/IEC TS 17021-4 — Part 4: Competence requirements for auditing and certification of event sustainability management systems'),('[7]','ISO/IEC TS 17021-5 — Part 5: Competence requirements for auditing and certification of asset management systems'),('[8]','ISO/IEC TS 17021-6 — Part 6: Competence requirements for auditing and certification of business continuity management systems'),('[9]','ISO/IEC TS 17021-7 — Part 7: Competence requirements for auditing and certification of road traffic safety management systems'),('[10]','ISO/IEC TS 17023, Conformity assessment — Guidelines for determining the duration of management system certification audits'),('[11]','ISO/IEC 17030, Conformity assessment — General requirements for third-party marks of conformity'),('[12]','ISO 19011:2011, Guidelines for auditing management systems'),('[13]','ISO 20121, Event sustainability management systems — Requirements with guidance for use'),('[14]','ISO/TS 22003, Food safety management systems — Requirements for bodies providing audit and certification of food safety management systems'),('[15]','ISO 22301, Societal security — Business continuity management systems — Requirements'),('[16]','ISO/IEC 27006, Information technology — Security techniques — Requirements for bodies providing audit and certification of information security management systems'),('[17]','ISO 31000, Risk management — Principles and guidelines'),('[18]','IEC 31010, Risk management — Risk assessment techniques'),('[19]','ISO 39001, Road traffic safety (RTS) management systems — Requirements with guidance for use'),('[20]','ISO 50003, Energy management systems — Requirements for bodies providing audit and certification of energy management systems'),('[21]','ISO 55001, Asset management — Management systems — Requirements')]
BIB=T(['No.','Reference'],[list(x) for x in bib])
X='X'
A1=T(['المعرفة والمهارات (Knowledge and skills)','مراجعة الطلب لتحديد كفاءة الفريق واختيار الأعضاء وتحديد وقت التدقيق','مراجعة تقارير التدقيق واتخاذ قرارات المنح','التدقيق وقيادة فريق التدقيق'],[
['Knowledge of business management practices (ممارسات إدارة الأعمال)','','','X (A.2.1)'],
['Knowledge of audit principles, practices and techniques (مبادئ وممارسات وتقنيات التدقيق)','','X (A.3.1)','X (A.2.2)'],
['Knowledge of specific management system standards/normative documents (مواصفات نظم الإدارة المحددة)','X (A.4.1)','X (A.3.2)','X (A.2.3)'],
['Knowledge of certification body\'s processes (عمليات جهة المنح)','X (A.4.2)','X (A.3.3)','X (A.2.4)'],
['Knowledge of client\'s business sector (قطاع أعمال العميل)','X (A.4.3)','X (A.3.4)','X (A.2.5)'],
['Knowledge of client products, processes and organization (منتجات وعمليات وتنظيم العميل)','X (A.4.4)','','X (A.2.6)'],
['Language skills appropriate to all levels within the client organization (مهارات اللغة)','','','X (A.2.7)'],
['Note-taking and report-writing skills (تدوين الملاحظات وكتابة التقارير)','','','X (A.2.8)'],
['Presentation skills (مهارات العرض)','','','X (A.2.9)'],
['Interviewing skills (مهارات المقابلة)','','','X (A.2.10)'],
['Audit-management skills (مهارات إدارة التدقيق)','','','X (A.2.11)']])
FC='{fig}<img class="src" src="assets/i170211/fc1.png" style="width:75%;max-height:none">|شكل C.1 (من المصدر): مثال لتدفق عملية لتحديد الكفاءة والحفاظ عليها{/fig}'
FE='{fig}<img class="src" src="assets/i170211/fe1.png" style="width:85%;max-height:none">|شكل E.1 (من المصدر): تدفق عملية نموذجي للتدقيق والمنح{/fig}'
s=''.join(parts).replace('@@FIGC@@',FC).replace('@@FIGE@@',FE)
s=re.sub(r'\|[ \t]*\n(\{/(?:ul|steps)\})',r'\n\1',s)
s=render(s)
for k,v in {'@@T_BIB@@':BIB,'@@T_A1@@':A1}.items():
    assert k in s,k
    s=s.replace(k,v)
assert '@@' not in s
page('ISO/IEC 17021-1:2015','متطلبات الجهات اللي بتدقق وتمنح شهادات نظم الإدارة','شرح بالعامية المصرية',s,'ISO/IEC 17021-1:2015 first edition',OUT)
print('ok')
