import re,json,base64,shutil,os,sys,hashlib,glob
R='/home/claude/my-games/';A='/home/claude/ss/'
# the engine's name changes with its content: the iPad keeps asset files by path, so an old engine could stay behind a new page
ENG='engine-'+hashlib.md5(open(A+'out/engine.wasm','rb').read()).hexdigest()[:8]+'.wasm'
t=open(R+'tracelight.html',encoding='utf-8').read()
i=t.index('<style>\n:root');head=t[:i].replace('Tracelight','Seedscope').replace("'tracelight'","'seedscope'")
assert 'racelight' not in head,re.findall('.{40}racelight.{20}',head)
m=json.load(open(A+'out/meta.json'));B=json.load(open(A+'out/blocks.json'));g={}
for k,v in B['map'].items():g.setdefault(v,[]).append(k)
meta=json.dumps(dict(p=B['p2'],b=';'.join('%d:%s'%(v,','.join(k)) for v,k in g.items()),m=m['mats'],n=m['names'],i=[x or 0 for x in m['info']]),separators=(',',':'))
rd=lambda n:open(A+'app/'+n,encoding='utf-8').read()
font=base64.b64encode(open('/home/claude/w/npm/node_modules/@fontsource/pixelify-sans/files/pixelify-sans-latin-600-normal.woff2','rb').read()).decode()
h=head+'<style>\n'+rd('style.css').replace('__FONT__',font)+'</style></head><body>\n'+rd('body.html')+'<script id="wd">\n'+rd('world.js')+rd('rgb.js')+rd('vox.js')+'</script>\n<script id="wk" type="text/js-worker">\n'+rd('worker.js').replace('__RED__',rd('redstone.js'))+'</script>\n<script>\n'+rd('app.js').replace('__FLY__',rd('fly.js').replace('__ITEMS__',rd('items.js'))).replace('__META__',meta).replace('__ENG__',ENG)+'</script>\n<script>/*mg-keys-cfg*/'+rd('keys.js')+'</script>\n</body></html>\n'
open(R+'seedscope.html','w',encoding='utf-8').write(h)
os.makedirs(R+'assets/seedscope',exist_ok=True)
for q in glob.glob(R+'assets/seedscope/engine*.wasm'):os.remove(q)
for f,o in(('engine.wasm',ENG),('structs.bin','structs.bin')):shutil.copy(A+'out/'+f,R+'assets/seedscope/'+o);os.chmod(R+'assets/seedscope/'+o,0o644)
for i in(1,2,3):shutil.copy(A+f'out/m/seedscope-{i}.mp3',R+f'music/g/seedscope-{i}.mp3')
print(len(h))
