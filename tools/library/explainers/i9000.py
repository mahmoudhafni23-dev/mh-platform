# -*- coding: utf-8 -*-
import os,re
from common import page, ltr
from rawlib import render, table
OUT="/tmp/i9000.pdf"
D=os.path.dirname(os.path.abspath(__file__))
L=lambda x: ltr(str(x))
def T(head,rows): return table([L(h) if h.isascii() else h for h in head],[[L(c) if str(c).isascii() else c for c in r] for r in rows])
parts=[open(os.path.join(D,f'i9000_{k}.txt'),encoding='utf8').read() for k in 'abcde']
# index from definition headings in b,c,d
idx=[]
for k in 'bcd':
    t=open(os.path.join(D,f'i9000_{k}.txt'),encoding='utf8').read()
    for m in re.finditer(r'<b>\[\[(3\.\d+\.\d+)\]\] ([^(<]*?) \(',t):
        num,terms=m.group(1),m.group(2)
        terms=re.sub(r' \(verb\)','',terms)
        for tm in [x.strip() for x in terms.split('/')]:
            if tm: idx.append((tm.replace('&lt;','<'),num))
idx=sorted(set(idx),key=lambda x:(x[0].lower(),x[1]))
# split in 3 columns table
n=len(idx);c=(n+2)//3
rows=[]
for i in range(c):
    r=[]
    for j in range(3):
        k=i+j*c
        r+= [idx[k][0],idx[k][1]] if k<n else ['','']
    rows.append(r)
IDX=T(['Term','No.','Term','No.','Term','No.'],rows)
bib=[('[1]','ISO 704:2009, Terminology work — Principles and methods'),('[2]','ISO 1087-1:2000, Terminology work — Vocabulary — Part 1: Theory and application'),('[3]','ISO 3534-2, Statistics — Vocabulary and symbols — Part 2: Applied statistics'),('[4]','ISO 9001, Quality management systems — Requirements'),('[5]','ISO 9004, Managing for the sustained success of an organization — A quality management approach'),('[6]','ISO 10001:2007, Customer satisfaction — Guidelines for codes of conduct for organizations'),('[7]','ISO 10002:2014, Customer satisfaction — Guidelines for complaints handling in organizations'),('[8]','ISO 10003:2007, Customer satisfaction — Guidelines for dispute resolution external to organizations'),('[9]','ISO 10004:2012, Customer satisfaction — Guidelines for monitoring and measuring'),('[10]','ISO 10005:2005, Guidelines for quality plans'),('[11]','ISO 10006:2003, Guidelines for quality management in projects'),('[12]','ISO 10007:2003, Guidelines for configuration management'),('[13]','ISO 10008, Customer satisfaction — Guidelines for business-to-consumer electronic commerce transactions'),('[14]','ISO 10012:2003, Measurement management systems — Requirements for measurement processes and measuring equipment'),('[15]','ISO/TR 10013, Guidelines for quality management system documentation'),('[16]','ISO 10014, Guidelines for realizing financial and economic benefits'),('[17]','ISO 10015, Guidelines for training'),('[18]','ISO/TR 10017, Guidance on statistical techniques for ISO 9001:2000'),('[19]','ISO 10018:2012, Guidelines on people involvement and competence'),('[20]','ISO 10019:2005, Guidelines for the selection of QMS consultants and use of their services'),('[21]','ISO 10241-1, Terminological entries in standards — Part 1: General requirements and examples of presentation'),('[22]','ISO 10241-2, Terminological entries in standards — Part 2: Adoption of standardized terminological entries'),('[23]','ISO 14001, Environmental management systems — Requirements with guidance for use'),('[24]','ISO/TS 16949, Particular requirements for the application of ISO 9001:2008 for automotive production and relevant service part organizations'),('[25]','ISO/IEC 17000, Conformity assessment — Vocabulary and general principles'),('[26]','ISO 19011:2011, Guidelines for auditing management systems'),('[27]','ISO/IEC 27001, Information security management systems — Requirements'),('[28]','ISO 31000, Risk management — Principles and guidelines'),('[29]','ISO 50001, Energy management systems — Requirements with guidance for use'),('[30]','IEC 60050-192, International electrotechnical vocabulary — Part 192: Dependability'),('[31]','ISO/IEC Guide 2, Standardization and related activities — General vocabulary'),('[32]','ISO Guide 73, Risk management — Vocabulary'),('[33]','ISO/IEC Guide 99, International vocabulary of metrology (VIM)'),('[34]','Quality management principles (available from www.iso.org)')]
BIB=T(['No.','Reference'],[list(b) for b in bib])
s=render(''.join(parts))
for k,v in {'@@T_IDX@@':IDX,'@@T_BIB@@':BIB}.items():
    assert k in s,k
    s=s.replace(k,v)
assert '@@' not in s
print(len(idx),'index terms')
page('ISO 9000:2015','أنظمة إدارة الجودة: الأساسيات والمفردات','شرح بالعامية المصرية',s,'ISO 9000:2015 fourth edition',OUT)
print('ok')
