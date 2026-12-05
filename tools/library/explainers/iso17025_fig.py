# -*- coding: utf-8 -*-
from common import page, ltr, tbl, steps, ul, note, warn, fig
def c(x): return '(' + ltr(x) + ')'
ST='<style>text{font-family:sans-serif;font-size:10px;fill:#333;text-anchor:middle} .b{fill:#fff;stroke:#333;stroke-width:1.5} .g{fill:#d9d9d9;stroke:#555;stroke-width:1.5} .d{fill:#fff;stroke:#333;stroke-width:1.5;stroke-dasharray:4 3}</style>'
def box(x,y,w,h,lines,cls='b'):
    t=''.join(f'<text x="{x+w/2}" y="{y+h/2-(len(lines)-1)*6+4+i*12:.0f}">{l}</text>' for i,l in enumerate(lines))
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="5" class="{cls}"/>'+t
F='<svg viewBox="0 0 740 330" xmlns="http://www.w3.org/2000/svg" dir="ltr">'+ST+(
 '<defs><marker id="ar" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="#333"/></marker></defs>'
 '<rect x="80" y="10" width="580" height="270" class="b"/>'
 '<text x="140" y="26" style="text-anchor:start">Handling of test or calibration items (7.4)</text>'
 '<polygon points="90,35 610,35 640,70 610,105 90,105" class="g"/>'
 + box(100,50,95,40,['Sampling (7.3)'],'d') + box(210,45,95,50,['Preparation','of item']) + box(320,45,160,50,['Calibration / test','execution']) + box(495,45,95,50,['Release of item'])
 + box(255,125,110,30,['Technical records (7.5)']) + box(255,160,110,34,['Control of data /','information (7.11)'])
 + box(120,140,100,40,['Resource'],'g') + box(400,140,100,40,['Management'],'g') + box(520,140,115,40,['Nonconforming','work (7.10)'])
 + '<polygon points="90,205 610,205 640,235 610,265 90,265" class="g"/>'
 + box(100,212,90,46,['Review of requests,','tenders, contracts','(7.1)']) + box(200,212,90,46,['Selection,','verification,','validation (7.2)']) + box(300,212,95,46,['Ensuring validity','of results (7.7)']) + box(405,212,95,46,['Evaluation of','uncertainty (7.6)']) + box(510,212,90,46,['Reporting of','results (7.8)'])
 + box(5,90,60,35,['Item']) + box(675,90,60,35,['Item'],'d') + box(5,210,60,40,['Request']) + box(675,210,60,40,['Report of','results'])
 + '<path d="M705 205 L705 135" stroke="#333" stroke-width="2" fill="none" marker-end="url(#ar)"/>'
 + '<path d="M705 255 L705 305 L35 305 L35 255" stroke="#333" stroke-width="2" fill="none" marker-end="url(#ar)"/><text x="370" y="298">Complaints (7.9)</text>'
 + '</svg>')

