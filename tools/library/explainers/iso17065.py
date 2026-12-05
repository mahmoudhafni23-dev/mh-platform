# -*- coding: utf-8 -*-
"""ISO/IEC 17065:2012 explainer, full coverage."""
from common import page
from iso17065_a import A
from iso17065_b import B
OUT = "/tmp/iso17065.pdf"
page('ISO/IEC 17065:2012', 'متطلبات الجهات المانحة لشهادات المنتجات والعمليات والخدمات', 'شرح كامل بالعامية المصرية', A+B, 'ISO/IEC 17065:2012 first edition', OUT)
