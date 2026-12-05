import re,sys
d=lambda f:open(f).read()
R='../../reports/src/'
base=re.sub(r'#reportBody\{[^\n]*\n','',d(R+'base.css'))
src=d('../../materials/src/build.py')
extra2=re.search(r"extra2='''(.*?)'''",src,re.S).group(1)
page=re.search(r"page='''(.*?)'''",d(R+'build.py'),re.S).group(1)
out='''<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Report Center | MH</title>
<style>%s
%s
%s
%s
%s</style></head><body><div class="app" id="app"></div><div id="reportOut" style="max-width:1000px;margin:0 auto;padding:0 16px 24px"></div><script>%s</script><script>%s</script></body></html>'''%(d(R+'fonts.css'),base,d(R+'extra.css'),extra2,page,d(R+'combine.js'),d('ui.js'))
open(sys.argv[1],'w').write(out);print(len(out))
