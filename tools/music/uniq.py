import re,os,collections
os.chdir('/home/claude/my-games');u=collections.defaultdict(set)
T=[f[:-4] for f in os.listdir('music') if f.endswith('.mp3')]
EX={('petlife','pond'),('petlife','aquarium'),('huellitas','aquarium'),('saltwake','rush'),('codered','rush'),('bramblewatch','winter')}
for f in os.listdir('.'):
    if not f.endswith('.html') or f in('index.html','lastlight-pc.html','beatbloom.html'):continue
    s=open(f,encoding='utf-8').read();s=re.sub(r'const FALL=\{.*?\};','',s,flags=re.S)
    for x in set(re.findall(r"['\"/](g/[a-z]+-\d+)(?:\.mp3)?['\"]",s)):u[x].add(f[:-5])
    for t in T:
        if re.search(r"'(music/)?"+t+r"(\.mp3)?'",s) and (f[:-5],t) not in EX:u[t].add(f[:-5])
print('shared:',{k:v for k,v in u.items() if len(v)>1});print(len(u),'tracks in use; not used:',set(T)-set(u))
refs={x for x in u if x[:2]=='g/'};have={'g/'+f[:-4] for f in os.listdir('music/g')};print('not rendered yet',len(refs-have),'orphans',have-refs)
