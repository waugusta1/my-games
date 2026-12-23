import sys,os;from compose import render
OUT='/home/claude/my-games/music/g';os.makedirs(OUT,exist_ok=True);jobs=[]
for l in open('spec2.txt'):
    p=l.split();n=0
    for t in p[2:]:n+=1;jobs.append(('%s-%d'%(p[0],n),t[2:]))
k=int(sys.argv[1]);print(len(jobs))
for i,(a,s) in enumerate(jobs):
    if i%2!=k:continue
    f=OUT+'/'+a+'.mp3'
    if os.path.exists(f):continue
    try:render(a,s,f+'.tmp.mp3',56);os.rename(f+'.tmp.mp3',f)
    except Exception as e:print('ERR',a,s,e)
print('done')
