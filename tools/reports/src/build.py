import re,sys
d=lambda f:open(f).read()
base=re.sub(r'#reportBody\{[^\n]*\n','',d('base.css'))
src=d('../../materials/src/build.py')
m=re.search(r"extra2='''(.*?)'''",src,re.S);extra2=m.group(1)
page='''.app{display:block}html,body{overflow-x:hidden;max-width:100vw}.app>main{min-width:0;max-width:100%!important;box-sizing:border-box}.scrollx{overflow-x:auto;-webkit-overflow-scrolling:touch}.card{max-width:100%;box-sizing:border-box}@media(max-width:700px){.grid2{grid-template-columns:1fr!important}.app>main{padding:10px!important}.srow{flex-wrap:wrap}}.rrow,.srow{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--line,#2a3140);flex-wrap:wrap}.rrow>b{flex:1 1 220px}.srow{flex-wrap:nowrap}.srow .n{min-width:26px;font-weight:700;color:var(--y)}.srow .rrow{flex:1;border:0;padding:0}.rbtn{display:flex;gap:6px}#reportOut .calc-wrap{background:#fff;color:#111;border-radius:8px;padding:8px;margin-top:12px}.cband{background:#E0C477;color:#111;font-weight:700;padding:6px 10px;margin:6px 0;border-radius:4px}.ctoc td,.ctoc th{font-size:11.5px;vertical-align:top}
@media print{.rcover .ctoc{width:100%;table-layout:fixed}.rcover .ctoc td,.rcover .ctoc th{font-size:9.5px;padding:3px 4px;overflow-wrap:anywhere}.rcover .ctoc td:first-child,.rcover .ctoc th:first-child{width:22px}.rcover .rna{margin:6px 0}#reportOut h2,#reportOut h3,#reportOut h4{break-after:avoid;page-break-after:avoid}#reportOut{max-width:none!important;padding:0!important}#reportOut .calc-wrap{padding:0;margin:0}.pb{page-break-after:always}.cband{-webkit-print-color-adjust:exact;print-color-adjust:exact}}'''
out='''<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Combined Report | MH</title>
<style>%s
%s
%s
%s
%s</style></head><body><div class="app" id="app"></div><div id="reportOut" style="max-width:1000px;margin:0 auto;padding:0 16px 24px"></div><script>%s</script><script>%s</script></body></html>'''%(d('fonts.css'),base,d('extra.css'),extra2,page,d('combine.js'),d('ui.js'))
open(sys.argv[1],'w').write(out);print(len(out))
