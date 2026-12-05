import os,subprocess,html,re
HERE=os.path.dirname(os.path.abspath(__file__))
CSS=open(os.path.join(HERE,'style.css')).read()
def ltr(t): return f'<span class="ltr">{t}</span>'
def page(code,title_ar,subtitle,body,source_note,out_pdf):
    h=f'''<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>شرح {code} — محمود حفني</title><style>{CSS}</style></head><body>
<div class="cover"><img src="assets/logo.jpg" alt="MH"><h1>{title_ar}</h1><div class="sub">{ltr(code)} — {subtitle}</div>
<div class="by">إعداد: م. محمود حفني</div><div class="by">مهندس جيولوجي — اختبارات مواد وضبط جودة</div>
<div class="disc"><b>تنبيه:</b> هذا الملف شرح تعليمي بالعامية المصرية كتبته بنفسي بالاستناد إلى نسختي من المواصفة ({source_note}). الأرقام والحدود منقولة بدقة مع رقم البند، والرسومات مرسومة من جديد. الشرح ليس ترجمة حرفية ولا يغني عن المواصفة الرسمية، ولازم ترجع للنص الأصلي من ASTM أو الجهة المصدرة قبل أي قرار رسمي أو تقرير معتمد.</div></div>
{body}</body></html>'''
    hp=os.path.join(HERE,os.path.basename(out_pdf)+'.html')
    open(hp,'w').write(h)
    from playwright.sync_api import sync_playwright
    ft=f'<div style="width:100%;font-size:8px;color:#8a8a8e;text-align:center;border-top:0.5px solid #d4af37;margin:0 16mm;padding-top:3px;font-family:sans-serif">شرح {code} | إعداد: محمود حفني — MH | <span class="pageNumber"></span> / <span class="totalPages"></span></div>'
    with sync_playwright() as p:
        br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=br.new_page();pg.goto('file://'+hp);pg.wait_for_timeout(500)
        pg.pdf(path=out_pdf,format='A4',print_background=True,display_header_footer=True,header_template='<div></div>',footer_template=ft,margin={'top':'18mm','bottom':'24mm','left':'16mm','right':'16mm'})
        br.close()
    os.remove(hp)
def tbl(head,rows):
    return '<table><tr>'+''.join(f'<th>{x}</th>' for x in head)+'</tr>'+''.join('<tr>'+''.join(f'<td>{x}</td>' for x in r)+'</tr>' for r in rows)+'</table>'
def steps(items): return '<ol class="steps">'+''.join(f'<li>{i}</li>' for i in items)+'</ol>'
def ul(items): return '<ul>'+''.join(f'<li>{i}</li>' for i in items)+'</ul>'
def note(t): return f'<div class="note">{t}</div>'
def warn(t): return f'<div class="warn">{t}</div>'
def fig(svg,cap): return f'<div class="fig">{svg}<div class="cap">{cap}</div></div>'
