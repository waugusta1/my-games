# meta for the exporter, same tables as app.js
import json,re
a=open('app/app.js').read();b=json.load(open('out/blocks.json'));m=json.load(open('out/meta.json'))['mats']
g=lambda n:re.search(r'const '+n+r'=(\{.*?\});',a).group(1)
M=m+[None]*(256-len(m))+b['p2']
BIO=re.findall(r'(\w+):',g('BC'))
open('out/cfg.js','w').write('const BIO='+json.dumps(BIO)+';const M=%s,GT=%s,WT=%s,MAP=%s;\n'%(json.dumps(M,separators=(',',':')),g('GT'),g('WT'),json.dumps(b['map'],separators=(',',':'))))
