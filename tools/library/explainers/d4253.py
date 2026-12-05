# -*- coding: utf-8 -*-
import os
from common import page, ltr
from rawlib import render, table
OUT="/tmp/d4253.pdf"
H=os.path.dirname(os.path.abspath(__file__))
raw=''.join(open(os.path.join(H,'d4253_%s.txt'%k),encoding='utf8').read() for k in 'abc')
L=lambda x: ltr(str(x))
def T(head,rows): return table([L(h) if h.isascii() else h for h in head],[[L(c) for c in r] for r in rows])
tabs={
'@@TF2@@':T(['Mold ft³ (cm³)','A','B','C','D','E','F'],[
 ['0.100 (2830)','6.000 (152.40)','6.112 (155.24)','7.13 (181.1)','6.50 (165.1)','0.50 (12.7)','1.13 (28.7)'],
 ['0.500 (14 200)','11.000 (279.40)','9.092 (230.94)','12.13 (308.0)','9.50 (241.3)','0.63 (16.0)','2.00 (50.8)']]),
'@@TF4@@':T(['Mold ft³ (cm³)','A, in. (mm)','B, in. (mm)','Guide Sleeve'],[
 ['0.100 (2830)','0.50 (12.7)','1.38 (34.9)','Steel tubing, 6 in. (150 mm) ID, 1/4 in. (6.4 mm) wall, 12 in. long (305 mm)'],
 ['0.500 (14 200)','0.63 (15.9)','1.50 (38.1)','Steel pipe, 11 in. (280 mm) ID, 3/8 in. (9.5 mm) wall, 8 in. (200 mm) long']]),
'@@TF5@@':T(['Mold ft³ (cm³)','D, in. (mm)','H, in. (mm)','Standard Pipe, in. (mm)','Total Weight Required, lb (kg)'],[
 ['0.100 (2830)','5.94 (151)','6.0 (150)','4.0 (100)','56.5 ± 0.5 (25.6 ± 0.2)'],
 ['0.500 (14 200)','10.88 (276)','9.0 (230)','10 (250)','190 ± 2 (86.2 ± 0.9)']]),
'@@T1@@':T(['Maximum Particle Size (100 % Passing) in. (mm)','Mass of Specimen Required (kg)','Size of Mold to be Used, ft³ (cm³)'],[
 ['3 (75)','34','0.500 (14 200)'],['1½ (38.1)','34','0.500 (14 200)'],['¾ (19.0) or less','11','0.100 (2830)']]),
'@@T2@@':T(['Temperature °C','°F','Volume of Water per Gram, mL/g'],[[str(c),'%.1f'%(c*1.8+32),v] for c,v in zip(range(15,31),'1.00090 1.00106 1.00122 1.00140 1.00160 1.00180 1.00201 1.00223 1.00246 1.00271 1.00296 1.00322 1.00350 1.00378 1.00407 1.00437'.split())]),
'@@T3@@':T(['Volume Requirements','Dial Reading Units: mm','Dial Reading Units: in.'],[['m³','0.001','0.0254'],['cm³','0.1','0.2540']]),
'@@T4@@':T(['Soil Type','Number of Acceptable Triplicate Test Labs','Average Value (A) (lbf/ft³)','Standard Deviation (B) (lbf/ft³)','Acceptable Range of Two Results (C) (lbf/ft³)'],[
 ['Single-Operator Results (Within-Laboratory Repeatability): SP','8','117.3','0.6','1.5'],
 ['Multilaboratory Results (Between-Laboratory Reproducibility): SP','8','117.3','1.0','2.7']]),
'@@T5@@':T(['Soil Type','Number of Test Labs','Average Value (lbf/ft³)','Standard Deviation (lbf/ft³)','Acceptable Range of Two Results (lbf/ft³)'],[
 ['Multilaboratory Results, Reproducibility (Single Test Performed by Each Laboratory): SP','12','116.9','1.8','5.1']]),
}
assert [round(c*1.8+32,1) for c in (15,30)]==[59.0,86.0]
s=render(raw)
for k,v in tabs.items():
    assert k in s,k
    s=s.replace(k,v)
assert '@@' not in s
page('ASTM D4253-14','أقصى كثافة دليلية للتربة بالطاولة الهزازة','شرح بالعامية المصرية',s,'ASTM D4253-14',OUT)
print('ok')
