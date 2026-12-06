# -*- coding: utf-8 -*-
# Batch 7: ACI 211.1-22 mix proportioning explainer built from user-supplied copy
ENTRIES = []

def _e(code,org,topic,edition,title_ar,title_en,desc_ar,desc_en,kw,url,items,src=None):
    ENTRIES.append(dict(code=code,org=org,topic=topic,edition=edition,title_ar=title_ar,title_en=title_en,desc_ar=desc_ar,desc_en=desc_en,keywords=kw,official_url=url,
     source_ar=src or ("الشرح مبني على نسخة المستخدم من "+edition+" وكل رقم فيه منسوب لبند الدليل. ملف PDF يتضمن الجداول (معاد بناؤها)."),importance=5,
     explain=[{"h":"محتوى الشرح","items":items}]))
