# -*- coding: utf-8 -*-
"""ISO 9001:2015 explainer, full coverage."""
from common import page
from iso9001_a import A
from iso9001_b import B
from iso9001_c import C
OUT = "/tmp/iso9001.pdf"
page('ISO 9001:2015', 'أنظمة إدارة الجودة، المتطلبات', 'شرح كامل بالعامية المصرية', A+B+C, 'ISO 9001:2015 fifth edition', OUT)
