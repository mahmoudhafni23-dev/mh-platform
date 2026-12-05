# -*- coding: utf-8 -*-
from common import ltr, tbl, steps, ul, note, warn, fig
L = ltr
_ST='<style>table.cl{direction:ltr;font-size:9pt;border-collapse:collapse;width:100%}table.cl th,table.cl td{text-align:center;padding:3px 4px;border:1px solid #bbb;vertical-align:middle}table.cl th{background:#2b2b2e;color:#fff}table.cl tr{page-break-inside:avoid}</style>'
T1=(_ST+'<table class="cl"><tr><th>Maximum Measurable CBR</th><th colspan="2">Minimum Load Capacity</th></tr><tr><th></th><th>(lbf)</th><th>(kN)</th></tr>'
 '<tr><td>20</td><td>2500</td><td>11.2</td></tr><tr><td>50</td><td>5000</td><td>22.3</td></tr><tr><td>&gt;50</td><td>10 000</td><td>44.5</td></tr></table>')
_c1=[('1.954','49.63'),('2.416','61.37'),('1/16','1.59'),('1/4','6.4'),('3/8','9.53'),('7/16','11.11'),('1/2','12.70'),('5/8','15.9'),('3/4','19.1'),('1 1/8','28.58')]
_c2=[('1 1/4','31.8'),('1 3/8','34.90'),('1 1/2','38.1'),('1 3/4','44.5'),('1 1/8','28.58'),('2','50.8'),('2 1/8','53.98'),('2 3/4','69.85'),('3','76.20'),('4 1/4','108.0')]
_c3=[('4 1/2','114.3'),('4 3/4','120.7'),('5 7/8','149.2'),('5 15/16','150.8'),('6.000','152.4'),('6 7/32','158.0'),('7.000','177.8'),('7 1/2','190.5'),('8 3/8','212.7'),('9 3/8','238.1')]
_h='<th>Inch-Pound Units, in.</th><th>SI Equivalent, mm</th>'
T2=(_ST+'<table class="cl"><tr>'+_h*3+'</tr>'+''.join('<tr>'+''.join(f'<td>{a[0]}</td><td>{a[1]}</td>' for a in r)+'</tr>' for r in zip(_c1,_c2,_c3))+'</table>'
 '<table class="cl" style="margin-top:6px"><tr><th>Inch-Pound Units, lb</th><th>SI Equivalent, kg</th><th>Inch-Pound Units, psi</th><th>SI Equivalent, MPa</th></tr>'
 +''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td></tr>' for a,b,c,d in [('0.10','2.5','200','1.4'),('0.20','5.1','400','2.8'),('0.30','7.6','600','4.1'),('0.40','10.2','800','5.5'),('0.50','12.7','1000','6.9'),('','','1200','8.3'),('','','1400','9.7')])
 +'</table>')
