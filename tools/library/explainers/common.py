import os,subprocess,html,re
HERE=os.path.dirname(os.path.abspath(__file__))
CSS=open(os.path.join(HERE,'style.css')).read()
def ltr(t): return f'<span class="ltr">{t}</span>'
def page(code,title_ar,subtitle,body,source_note,out_pdf):
    h=f'''<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>شرح {code} — محمود حفني</title><style>{CSS}</style></head><body>
<div class="footer">شرح {code} | إعداد: محمود حفني — MH</div>
<div class="cover"><img src="assets/mh.png" alt="MH"><h1>{title_ar}</h1><div class="sub">{ltr(code)} — {subtitle}</div>
<div class="by">إعداد: م. محمود حفني</div><div class="by">مهندس جيولوجي — اختبارات مواد وضبط جودة</div>
<div class="disc"><b>تنبيه:</b> هذا الملف شرح تعليمي بالعامية المصرية كتبته بنفسي بالاستناد إلى نسختي من المواصفة ({source_note}). الأرقام والحدود منقولة بدقة مع رقم البند، والرسومات مرسومة من جديد. الشرح ليس ترجمة حرفية ولا يغني عن المواصفة الرسمية، ولازم ترجع للنص الأصلي من ASTM أو الجهة المصدرة قبل أي قرار رسمي أو تقرير معتمد.</div></div>
{body}</body></html>'''
    hp=os.path.join(HERE,os.path.basename(out_pdf)+'.html')
    open(hp,'w').write(h)
    subprocess.run(['/usr/bin/google-chrome','--headless','--no-sandbox','--disable-gpu','--no-pdf-header-footer','--print-to-pdf='+out_pdf,'file://'+hp],check=True,capture_output=True)
    os.remove(hp)
def tbl(head,rows):
    return '<table><tr>'+''.join(f'<th>{x}</th>' for x in head)+'</tr>'+''.join('<tr>'+''.join(f'<td>{x}</td>' for x in r)+'</tr>' for r in rows)+'</table>'
def steps(items): return '<ol class="steps">'+''.join(f'<li>{i}</li>' for i in items)+'</ol>'
def ul(items): return '<ul>'+''.join(f'<li>{i}</li>' for i in items)+'</ul>'
def note(t): return f'<div class="note">{t}</div>'
def warn(t): return f'<div class="warn">{t}</div>'
def fig(svg,cap): return f'<div class="fig">{svg}<div class="cap">{cap}</div></div>'
