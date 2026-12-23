from t import *
import random,collections
F=C.CDLL('./libf.so');F.W.argtypes=[C.c_int,C.c_uint64,C.c_int]
import re
def en(p,name):
    s=open(p).read();b=re.search(r'enum '+name+r'\s*\{(.*?)\};',s,re.S).group(1);b=re.sub(r'//[^\n]*|/\*.*?\*/','',b,flags=re.S);d={};v=-1
    for t in b.split(','):
        t=t.strip()
        if not t:continue
        a=[q.strip() for q in t.split('=')]
        if len(a)>1:
            v=d[a[1]] if a[1] in d else int(a[1],0)
        else:v+=1
        d[a[0]]=v
    return d
fm=en('../w/cub-Fezumlix/biomes.h','MCVersion');ft=en('../w/cub-Fezumlix/finders.h','StructureType')
names=dict(village='Village',pyramid='Desert_Pyramid',jungle='Jungle_Temple',hut='Swamp_Hut',igloo='Igloo',outpost='Outpost',mansion='Mansion',monument='Monument',oruin='Ocean_Ruin',shipwreck='Shipwreck',city='Ancient_City',trial='Trial_Chambers',trail='Trail_Ruins',camp='Abandoned_Camp',treasure='Treasure')
rs=dict(village=34,outpost=32,mansion=80,monument=32,oruin=20,shipwreck=24,city=24,trial=34,trail=34,camp=37,treasure=1)
for seed in (12345,-99887766554433221,8675309):
    world(seed);F.W(fm['MC_26_4'],seed&(2**64-1),0);c=collections.Counter();random.seed(1)
    for i in range(20000):
        x,z=random.randint(-40000,40000),random.randint(-40000,40000);y=random.choice([80,16,-5,-10])
        a=L.biomeAt(0,x*4,y*4 if y*4<999 else 998,z*4);b=F.B(x,y,z);c[a==b]+=1
        if a!=b and c[False]<4:print(x,y,z,a,b)
    print(seed,'biomes',c)
    for n,t in names.items():
        r=rs.get(n,32)*16;R=1600 if n=='treasure' else 16000;k=R//r
        mine={q[:2] for q in find(n,-k*r,-k*r,k*r,k*r,4000)};o=(C.c_int*2)();th=set()
        for a in range(-k,k):
            for b in range(-k,k):
                if F.S(ft[t],a,b,o):th.add((o[0],o[1]))
        print(n,len(mine),len(th),'diff',len(mine^th),end='; ')
    o=(C.c_int*40)();F.SH(20,o);L.strongholds(20);L.shPtr.restype=C.POINTER(C.c_int);p=L.shPtr();print('\nsh same',sum(p[i*2]==o[i*2] and p[i*2+1]==o[i*2+1] for i in range(20)))
