# -*- coding: utf-8 -*-
_ST='<style>table.cl{direction:ltr;font-size:9pt;border-collapse:collapse;width:100%}table.cl th,table.cl td{text-align:center;padding:3px 4px;border:1px solid #bbb;vertical-align:middle}table.cl th{background:#2b2b2e;color:#fff}table.cl tr.s td{background:#f7f3e6;font-weight:600;text-align:left}table.cl tr{page-break-inside:avoid}h1,h3{break-after:avoid;page-break-after:avoid}</style>'
T2=(_ST+'<table class="cl"><tr><th>Classification</th><th>Minimum Standing Time, h</th></tr>'
 '<tr><td>GW, GP, SW, SP</td><td>No Requirement</td></tr><tr><td>GM, SM</td><td>3</td></tr><tr><td>All other soils</td><td>16</td></tr></table>')
_H=('<tr><th rowspan="2">(1) Number of {}</th><th rowspan="2">(2) Test Value<sup>A</sup> (Units)</th><th colspan="3">(3) Average Value<sup>B</sup></th><th colspan="3">(4) Standard Deviation<sup>C</sup></th><th colspan="3">(5) Acceptable Range of Two Results<sup>D,E</sup></th></tr>'
 '<tr><th>CH</th><th>CL</th><th>ML</th><th>CH</th><th>CL</th><th>ML</th><th>CH</th><th>CL</th><th>ML</th></tr>')
def _r(n,u,*v): return f'<tr><td>{n}</td><td>{u}</td>'+''.join(f'<td>{x}</td>' for x in v)+'</tr>'
T3=(_ST+'<table class="cl">'+_H.format('Triplicate Test Labs (CH / CL / ML)')
 +'<tr class="s"><td colspan="11">Single-Operator Results (Within-Laboratory Repeatability):</td></tr>'
 +_r('11 / 12 / 11','γ<sub>d,max</sub> (pcf)','97.2','109.2','106.3','0.5','0.4','0.5','1.3','1.2','1.3')
 +_r('11 / 12 / 11','w<sub>opt</sub> (%)','22.8','16.6','17.1','0.2','0.3','0.3','0.7','0.9','0.9')
 +'<tr class="s"><td colspan="11">Multilaboratory Results (Between-Laboratory Reproducibility):</td></tr>'
 +_r('11 / 12 / 11','γ<sub>d,max</sub> (pcf)','97.2','109.2','106.3','1.4','0.8','0.6','3.9','2.3','1.6')
 +_r('11 / 12 / 11','w<sub>opt</sub> (%)','22.8','16.6','17.1','0.7','0.5','0.5','1.8','1.5','1.3')+'</table>')
T4=(_ST+'<table class="cl">'+_H.format('Test Laboratories (CH / CL / ML)').replace('<sup>D,E</sup>','').replace('<sup>A</sup>','').replace('<sup>B</sup>','').replace('<sup>C</sup>','')
 +'<tr class="s"><td colspan="11">Multilaboratory Results (Between-Laboratory Reproducibility):</td></tr>'
 +_r('26 / 26 / 25','γ<sub>d,max</sub> (pcf)','97.3','109.2','106.2','1.6','1.1','1.0','4.5','3.0','2.9')
 +_r('26 / 26 / 25','w<sub>opt</sub> (%)','22.6','16.4','16.7','0.9','0.7','1.0','2.4','1.8','2.9')+'</table>')
