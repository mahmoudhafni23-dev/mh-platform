import re,sys
d=lambda f:open(f).read()
tpl='''<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Soil Testing Platform | MH</title>
<style>%s
%s
%s</style><script data-goatcounter="https://mahmoudhefni.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script></head><body><div class="app" id="app"></div>
<script>%s</script><script>%s</script><script>%s</script><script>%s</script></body></html>'''
base=d('base.css')
# drop old fixed 2-column app grid & print rules from the previous single-page lab; keep variables and component styles
base=re.sub(r'#reportBody\{[^\n]*\n','',base)
out=tpl%(d('fonts.css'),base,d('extra.css'),d('core.js'),d('i18n.js'),d('examples.js'),d('ui.js'))
open(sys.argv[1],'w').write(out)
print(len(out))
