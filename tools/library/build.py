# -*- coding: utf-8 -*-
import json, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from entries1 import ENTRIES as E1
from entries2 import ENTRIES as E2
from entries3 import ENTRIES as E3
from entries4 import EXTRA_301
from entries5 import ENTRIES as E5
from entries6 import ENTRIES as E6
from entries7 import ENTRIES as E7
from entries8 import ENTRIES as E8
from entries9 import ENTRIES as E9
from entries10 import ENTRIES as E10
from entries11 import ENTRIES as E11
from entries12 import ENTRIES as E12
from entries13 import ENTRIES as E13
P = os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'library.json')
d = json.load(open(P, encoding='utf-8'))
old = d['standards']
old_by_code = {}
for _s in old:
    old_by_code.setdefault(_s['code'], _s)
std = [s for s in old if s.get('id') == 1]   # keep ACI 301M entry, regenerate the rest
assert std and std[0]['code'].startswith('ACI 301M')
std[0].update(EXTRA_301); std[0]['importance'] = 5
std[0]['title_ar'] = std[0]['title_ar']
today = '2026-12-06'
seen = {std[0]['code']}
used_ids = {std[0]['id']}
next_new_id = max(s['id'] for s in old) + 1
for e in E1 + E2 + E3 + E5 + E6 + E7 + E8 + E9 + E10 + E11 + E12 + E13:
    if e['code'] in seen:
        # a batch re-registering an existing code UPDATES it instead of duplicating
        ex = next(s for s in std if s['code'] == e['code'])
        keep = {k: ex[k] for k in ('id', 'created') if k in ex}
        ex.update(e); ex.update(keep)
        ex['published'] = True; ex['updated'] = today
        print('dedupe: updated existing entry for', e['code'])
        continue
    s = dict(e)
    prev = old_by_code.get(s['code'])
    if prev:
        s['id'] = prev['id']
        s['created'] = prev.get('created', '2026-12-05')
        s['updated'] = prev.get('updated', '2026-12-05')
    else:
        s['id'] = next_new_id; next_new_id += 1
        s['created'] = today; s['updated'] = today
    used_ids.add(s['id'])
    s['published'] = True
    s.setdefault('official_url', '')
    std.append(s); seen.add(s['code'])
FILES = {'الكود المصري لأعمال الطرق، الجزء 4: مواد الطرق واختباراتها (1998)': ('pdfs/ecp-roads-part4-materials-1998.pdf', 275), 'الكود المصري لأعمال الطرق، الجزء 6: التصميم الإنشائي للطرق (1998)': ('pdfs/ecp-roads-part6-structural-design-1998.pdf', 141), 'الكود المصري لأعمال الطرق، الجزء 8: معدات تنفيذ الطرق (1998)': ('pdfs/ecp-roads-part8-equipment-1998.pdf', 99), 'ACI 237R-07': ('pdfs/aci237-explainer-ar.pdf', 56), 'ACI 211.1-91 (R2002)': ('pdfs/aci211-91-explainer-ar.pdf', 67), 'ACI 214R-11': ('pdfs/aci214-explainer-ar.pdf', 25), 'ACI 311.4R-00': ('pdfs/aci311-4-explainer-ar.pdf', 20), 'ACI 311.5-04': ('pdfs/aci311-5-explainer-ar.pdf', 10), 'ACI 506R-16 (preview)': ('pdfs/aci506-explainer-ar.pdf', 13), 'ASTM C188-95 (2003)': ('pdfs/c188-explainer-ar.pdf', 4), 'NRMCA CTME (Part 7)': ('pdfs/ctme7-explainer-ar.pdf', 34), 'NRMCA CTME (Part 6)': ('pdfs/ctme6-explainer-ar.pdf', 60), 'NRMCA CTME (Part 5)': ('pdfs/ctme5-explainer-ar.pdf', 30), 'NRMCA CTME (Part 4)': ('pdfs/ctme4-explainer-ar.pdf', 41), 'NRMCA CTME (Part 3)': ('pdfs/ctme3-explainer-ar.pdf', 37), 'NRMCA CTME (Part 2)': ('pdfs/ctme2-explainer-ar.pdf', 31), 'NRMCA CTME (Part 1)': ('pdfs/ctme1-explainer-ar.pdf', 50), 'ASTM C31/C31M-23': ('pdfs/c31-explainer-ar.pdf', 8), 'ASTM C39/C39M-01': ('pdfs/c39-explainer-ar.pdf', 8), 'ASTM C109/C109M-01': ('pdfs/c109-explainer-ar.pdf', 9), 'ASTM C127-01': ('pdfs/c127-explainer-ar.pdf', 9), 'ASTM C128-01': ('pdfs/c128-explainer-ar.pdf', 8), 'ASTM C131-01': ('pdfs/c131-explainer-ar.pdf', 6), 'ASTM C136-01': ('pdfs/c136-explainer-ar.pdf', 9), 'ASTM C138/C138M-17a': ('pdfs/c138-explainer-ar.pdf', 9), 'ASTM C142/C142M-17': ('pdfs/c142-explainer-ar.pdf', 4), 'ASTM C143/C143M-15a': ('pdfs/c143-explainer-ar.pdf', 5), 'ASTM C172/C172M-14a': ('pdfs/c172-explainer-ar.pdf', 5), 'ASTM C117-17': ('pdfs/c117-explainer-ar.pdf', 5), 'ASTM C231/C231M-97e1': ('pdfs/c231-explainer-ar.pdf', 8), 'ASTM C511-98': ('pdfs/c511-explainer-ar.pdf', 5), 'ASTM C1064/C1064M-01': ('pdfs/c1064-explainer-ar.pdf', 4), 'ASTM D2419-02': ('pdfs/d2419-explainer-ar.pdf', 12), 'ASTM C150/C150M-07': ('pdfs/c150-explainer-ar.pdf', 9), 'ASTM C232/C232M-20': ('pdfs/c232-explainer-ar.pdf', 5), 'ASTM C595/C595M-23': ('pdfs/c595-explainer-ar.pdf', 10), 'ASTM C33/C33M-24a': ('pdfs/c33-explainer-ar.pdf', 16), 'ASTM C1758 (Checklist)': ('pdfs/c1758-explainer-ar.pdf', 3), 'WSDOT FOP ASTM C1611': ('pdfs/c1611-explainer-ar.pdf', 4), 'WSDOT FOP ASTM C1621': ('pdfs/c1621-explainer-ar.pdf', 7), 'BS EN 12350-9:2010': ('pdfs/en12350-9-explainer-ar.pdf', 5), 'ACI PRC-211.1-22': ('pdfs/aci211-1-explainer-ar.pdf', 60), 'ASTM D6307-98': ('pdfs/d6307-explainer-ar.pdf', 6), 'ASTM D1293-12': ('pdfs/d1293-explainer-ar.pdf', 10), 'ACI 211.1-22': ('pdfs/aci211-1-explainer-ar.pdf', 60), 'ASTM C172-08': ('pdfs/c172-explainer-ar.pdf', 5), 'ASTM C150-07': ('pdfs/c150-explainer-ar.pdf', 9), 'Gaziantep Lab Manual': ('pdfs/gaziantep-ce499-explainer-ar.pdf', 29), 'Gaziantep Univ. CE499 (2020)': ('pdfs/gaziantep-ce499-explainer-ar.pdf', 29), 'ISO/IEC 17065:2012': ('pdfs/iso17065-explainer-ar.pdf', 22), 'ISO 10010:2022': ('pdfs/iso10010-explainer-ar.pdf', 15), 'ISO 30405:2016': ('pdfs/iso30405-explainer-ar.pdf', 16), 'ISO/IEC 17025:2017': ('pdfs/iso17025-explainer-ar.pdf', 25), 'ISO 9001:2015': ('pdfs/iso9001-explainer-ar.pdf', 23), 'ISO 10005:2018': ('pdfs/iso10005-explainer-ar.pdf', 31), 'ASTM C566-97 (2004)': ('pdfs/c566-explainer-ar.pdf', 6), 'ASTM C40-04 (AASHTO T 21)': ('pdfs/c40-explainer-ar.pdf', 4), 'ASTM C88-05': ('pdfs/c88-explainer-ar.pdf', 11), 'ASTM C29/C29M-07 (AASHTO T19)': ('pdfs/c29-explainer-ar.pdf', 8), 'ASTM D2487-06 (USCS)': ('pdfs/d2487-explainer-ar.pdf', 19), 'ASTM D2488-00/-17 (visual-manual)': ('pdfs/d2488-explainer-ar.pdf', 19), 'ASTM D2216-98': ('pdfs/d2216-explainer-ar.pdf', 8), 'ASTM D3282-93 (AASHTO)': ('pdfs/d3282-explainer-ar.pdf', 10), 'ASTM D854-02': ('pdfs/d854-explainer-ar.pdf', 14), 'ASTM D420-18': ('pdfs/d420-explainer-ar.pdf', 8), 'ASTM D422-63 (2002)': ('pdfs/d422-explainer-ar.pdf', 16), 'ASTM D1140-00': ('pdfs/d1140-explainer-ar.pdf', 8), 'ASTM D1586-99': ('pdfs/d1586-explainer-ar.pdf', 9), 'ASTM D1587-00': ('pdfs/d1587-explainer-ar.pdf', 8), 'ASTM D2573-01': ('pdfs/d2573-explainer-ar.pdf', 14), 'ASTM D2850-03': ('pdfs/d2850-explainer-ar.pdf', 11), 'ASTM D4318-00': ('pdfs/d4318-explainer-ar.pdf', 21), 'ASTM D1883-14': ('pdfs/d1883-explainer-ar.pdf', 16), 'ASTM D698-12ε1': ('pdfs/d698-explainer-ar.pdf', 19), 'ASTM D2166/D2166M-13': ('pdfs/d2166-explainer-ar.pdf', 10), 'ASTM D2435/D2435M-25e1': ('pdfs/d2435-explainer-ar.pdf', 23), 'ASTM D3080/D3080M-11': ('pdfs/d3080-explainer-ar.pdf', 17), 'ASTM D421-85 (R2007)': ('pdfs/d421-explainer-ar.pdf', 4), 'ASTM D5550-14': ('pdfs/d5550-explainer-ar.pdf', 9), 'ASTM D1195/D1195M-09': ('pdfs/d1195-explainer-ar.pdf', 6), 'ASTM D1196/D1196M-12': ('pdfs/d1196-explainer-ar.pdf', 6), 'ASTM D4253-14': ('pdfs/d4253-explainer-ar.pdf', 22), 'ASTM D4254-14': ('pdfs/d4254-explainer-ar.pdf', 15), 'ASTM D7382-08': ('pdfs/d7382-explainer-ar.pdf', 20), 'ASTM D1556-07': ('pdfs/d1556-explainer-ar.pdf', 13), 'ISO/IEC 17021-3:2017': ('pdfs/iso17021-3-explainer-ar.pdf', 7), 'BS ISO 10013:2021': ('pdfs/iso10013-explainer-ar.pdf', 14), 'ISO 9000:2015': ('pdfs/iso9000-explainer-ar.pdf', 40), 'ISO 14001:2015': ('pdfs/iso14001-explainer-ar.pdf', 36), 'ISO 45001:2018': ('pdfs/iso45001-explainer-ar.pdf', 39), 'ISO 19011:2018': ('pdfs/iso19011-explainer-ar.pdf', 43), 'ISO/IEC 17021-1:2015': ('pdfs/iso17021-1-explainer-ar.pdf', 46), 'BS EN IEC 31010:2019': ('pdfs/iec31010-explainer-ar.pdf', 107), 'ACI 301M-20': ('pdfs/aci301-explainer-ar.pdf', 115), 'CPG Risk Management': ('pdfs/cpg-risk-explainer-ar.pdf', 24), 'MS-2 (Part 1)': ('pdfs/ms2p1-explainer-ar.pdf', 17), 'MS-2 (Part 2)': ('pdfs/ms2p2-explainer-ar.pdf', 34), 'MS-2 (Part 3)': ('pdfs/ms2p3-explainer-ar.pdf', 23), 'MS-2 (Part 4)': ('pdfs/ms2p4-explainer-ar.pdf', 16), 'MS-2 (Part 5)': ('pdfs/ms2p5-explainer-ar.pdf', 42), 'MS-2 (Part 6)': ('pdfs/ms2p6-explainer-ar.pdf', 33), 'MS-2 (Part 7)': ('pdfs/ms2p7-explainer-ar.pdf', 59), 'ASTM D6706-01 (2013)': ('pdfs/d6706-explainer-ar.pdf', 14), 'مواصفة مشروع: الخرسانة المصبوبة في الموقع (نسخة مراجعة لاحقة)': ('pdfs/spec-cip-rev2-explainer-ar.pdf', 27), 'الكود المصري: المواصفات الفنية للخرسانة الجاهزة ومحطات الخلط (قرار 360/2007)': ('pdfs/ec-rmc-explainer-ar.pdf', 68), 'مواصفة مشروع: المدماك الأسمنتي للأرضيات (القسم 7)': ('pdfs/spec-cement-screed-explainer-ar.pdf', 7), 'مواصفة مشروع: الخرسانة المعمارية سابقة الصب (القسم 6)': ('pdfs/spec-precast-architectural-explainer-ar.pdf', 8), 'مواصفة مشروع: الخرسانة الإنشائية سابقة الصب (القسم 5)': ('pdfs/spec-precast-structural-explainer-ar.pdf', 14), 'مواصفة مشروع: الشوتكريت (القسم 4)': ('pdfs/spec-shotcrete-explainer-ar.pdf', 8), 'مواصفة مشروع: الخرسانة للأعمال البحرية (القسم 3)': ('pdfs/spec-marine-concrete-explainer-ar.pdf', 6), 'مواصفة مشروع: الخرسانة الضخمة (القسم 2)': ('pdfs/spec-massive-concrete-explainer-ar.pdf', 5), 'مواصفة مشروع: الخرسانة المصبوبة في الموقع (القسم 1)': ('pdfs/spec-cip-concrete-explainer-ar.pdf', 35)}
for s in std:
    if s['code'] in FILES:
        s['file'], s['pages'] = FILES[s['code']]
        s['file_size'] = os.path.getsize(os.path.join(os.path.dirname(__file__), '..', '..', s['file']))
d['standards'] = std
d['updated'] = today
json.dump(d, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(std), 'standards')

# Stamp the service worker cache version so installed clients pick up this build.
# The SW precaches the app shell cache-first; without a VER change, old JS stays
# pinned on devices that already installed the PWA.
import re as _re, datetime as _dt
SWP = os.path.join(os.path.dirname(__file__), '..', '..', 'sw.js')
sw = open(SWP, encoding='utf-8').read()
ver = 'mh-shell-v' + _dt.datetime.now().strftime('%Y%m%d%H%M')
sw2 = _re.sub(r"mh-shell-v[0-9A-Za-z-]+", ver, sw, count=1)
if sw2 != sw:
    open(SWP, 'w', encoding='utf-8').write(sw2)
print('sw VER =', ver)
