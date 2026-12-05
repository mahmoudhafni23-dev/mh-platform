# -*- coding: utf-8 -*-
"""ISO/IEC 17025:2017 explainer, full coverage (Arabic, colloquial Egyptian)."""
from common import page
from iso17025_a import A
from iso17025_b import B
from iso17025_c import C
from iso17025_d import D
OUT = "/tmp/iso17025.pdf"
body = A+B+C+D
page('ISO/IEC 17025:2017', 'المتطلبات العامة لكفاءة مختبرات الفحص والمعايرة', 'شرح كامل بالعامية المصرية', body, 'ISO/IEC 17025:2017 third edition', OUT)
