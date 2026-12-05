# -*- coding: utf-8 -*-
from common import page, ltr
from rawlib import render, table
OUT="/tmp/d4254.pdf"
L=lambda x: ltr(str(x))
def T(head,rows): return table([L(h) if h.isascii() else h for h in head],[[L(c) for c in r] for r in rows])
tabs={
'@@TF1@@':T(['Mold ft³ (cm³)','A (ID)','B','C','D','E','F'],[
 ['0.100 (2830)','6.000 (152.40)','6.112 (155.24)','7.13 (181.1)','6.50 (165.1)','0.50 (12.7)','1.13 (28.7)'],
 ['0.500 (14 200)','11.000 (279.40)','9.092 (230.94)','12.13 (308.0)','9.50 (241.3)','0.63 (16.0)','2.00 (50.8)']]),
'@@T1@@':T(['Maximum Size 100 % Passing, in. (mm)','Mass of Specimen Required, kg','Placement Device','Size of Mold, ft³ (cm³)'],[
 ['3 (75)','34','shovel or extra large scoop','0.500 (14 200)'],
 ['1½ (38.1)','34','scoop','0.500 (14 200)'],
 ['¾ (19.0)','11','scoop','0.100 (2830)'],
 ['⅜ (9.5)','11','pouring device, 1 in. (25 mm) spout','0.100 (2830)'],
 ['No. 4 (4.75) or less','11','pouring device, ½ in. (13 mm) spout','0.100 (2830)']]),
'@@T2@@':T(['Temperature °C','°F','Volume of Water per Gram, mL/g'],[[str(c),'%.1f'%(c*1.8+32),v] for c,v in zip(range(15,31),'1.00090 1.00106 1.00122 1.00140 1.00160 1.00180 1.00201 1.00223 1.00246 1.00271 1.00296 1.00322 1.00350 1.00378 1.00407 1.00437'.split())]),
'@@T3@@':T(['Soil Type','Number of Triplicate Test Labs','Average Value (lbf/ft³)','Standard Deviation (lbf/ft³)','Acceptable Range of Two Results (lbf/ft³)'],[
 ['Single-Operator (Within-Laboratory Repeatability): SP','8','98.17','0.50','1.4'],
 ['Multilaboratory (Between-Laboratory Reproducibility): SP','8','98.17','2.49','6.9']]),
'@@T4@@':T(['Soil Type','Number of Test Labs','Average Value (lbf/ft³)','Standard Deviation (lbf/ft³)','Acceptable Range of Two Results (lbf/ft³)'],[
 ['Multilaboratory, Reproducibility (Single Test per Laboratory): SP','12','97.54','2.63','7.3']]),
}
assert [round(c*1.8+32,1) for c in (15,30)]==[59.0,86.0]
RAW=open(''+__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'d4254_raw.txt')+'',encoding='utf8').read()
s=render(RAW)
for k,v in tabs.items():
    assert k in s,k
    s=s.replace(k,v)
assert '@@' not in s
page('ASTM D4254-14','أدنى كثافة دليلية للتربة والكثافة النسبية','شرح بالعامية المصرية',s,'ASTM D4254-14',OUT)
print('ok')
