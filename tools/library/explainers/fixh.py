import re,sys
s=open(sys.argv[1],encoding='utf-8').read()
tr=str.maketrans('0123456789','٠١٢٣٤٥٦٧٨٩')
def fix(m):
    l=m.group(0)
    l=re.sub(r"\{ltr\('(\d+)'\)\}",lambda k:k.group(1).translate(tr),l)
    l=re.sub(r"\{ltr\('([\d.A-Z]+)'\)\}",lambda k:k.group(1),l)
    l=re.sub(r"\{c\('([\d.]+)'\)\}",lambda k:'('+k.group(1)+')',l)
    return l
s=re.sub(r"<h[12]>.*?</h[12]>",fix,s)
open(sys.argv[1],'w',encoding='utf-8').write(s)
