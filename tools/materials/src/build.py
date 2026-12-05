import re,sys,json,os
d=lambda f:open(f).read()
tpl='''<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Materials Testing Platform | MH</title>
<style>%s
%s
%s
%s</style><script data-goatcounter="https://mahmoudhefni.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script></head><body><div class="app" id="app"></div>
<script>%s</script><script>%s</script><script>%s</script><script>%s</script><script>%s</script><script>MH.testResults=%s;</script><script>%s</script><script>%s</script></body></html>'''
base=d('base.css')
base=re.sub(r'#reportBody\{[^\n]*\n','',base)
extra2='''main{min-width:0}.app>main{min-width:0}.calc a,.card a{color:var(--y)}.tw table{max-width:none}.steps li{font-family:ui-monospace,Consolas,monospace;font-size:12.5px}.modrow td{background:var(--panel2);color:var(--y);font-weight:700;text-align:start}.calc.inv td.l,.calc.inv th{text-align:start}td.ok{color:var(--ok,#35d07f);font-weight:700}td.bad{color:var(--bad,#ff5d5d);font-weight:700}
.rpt td.ok{color:#0a7a3d}.rpt td.bad{color:#b3261e}table.inp select,table.inp input{min-width:84px}.tcard{text-decoration:none;color:inherit}label input[type=date],label input[type=time]{width:100%}'''
res=d('/tmp/mat_results.json') if os.path.exists('/tmp/mat_results.json') else '{}'
files=[x for x in ['concrete.js','mix.js','aggregates.js','cement.js','water.js','asphalt.js','plate.js','qc.js'] if os.path.exists(x)]
out=tpl%(d('fonts.css'),base,d('extra.css'),extra2,d('i18n.js'),d('i18n_x.js'),d('eng.js'),'\n'.join(d(f) for f in files),d('inventory.js'),res,d('ui_head.js')+d('ui_tail.js'),'')
open(sys.argv[1],'w').write(out)
print(len(out))
