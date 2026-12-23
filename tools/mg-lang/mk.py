import json,sys,re,os
# "English = Spanish" lines -> lang file
import glob
for src in sorted(os.path.basename(x)[:-4] for x in glob.glob('tools/mg-lang/*.txt')):
    out='es' if src=='common' else 'es-'+src
    p='tools/mg-lang/'+src+'.txt'
    if not os.path.exists(p):continue
    d={}
    for l in open(p,encoding='utf-8'):
        l=l.rstrip('\n')
        if not l.strip() or l.startswith('//'):continue
        a,b=l.split(' = ',1) if ' = ' in l else (None,l)
        if a is None:print('bad line',src,l[:80]);continue
        a=a.strip().replace('’',"'");b=b.strip()
        if a.count('*')+a.count('#')!=b.count('*')+b.count('#') and '*' in a:print('stars',src,l[:90])
        elif '#' in b and b.count('#')>a.count('#'):print('nums',src,l[:90])
        d[a]=b
    open('lang/'+out+'.js','w',encoding='utf-8').write('mgES('+json.dumps(d,ensure_ascii=False,separators=(',',':'))+');\n');print(out,len(d))
