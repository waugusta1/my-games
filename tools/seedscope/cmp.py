from t import *
import collections
g=json.load(open('gt.json'));cur=None;c=collections.Counter();c2=collections.Counter();bad=[]
L.ffree=None
for s,x,z,a,b in g:
    if s!=cur:world(int(s));cur=s
    h=L.heightAt(x,z)+1;w=L.ffAt(x,z);c[h-a]+=1;c2[w-b]+=1
    if h!=a and len(bad)<8:bad.append((x,z,a,h))
    if w!=b:print('surf',x,z,'game',b,'mine',w,'floor',a)
print(c.most_common(9),c2.most_common(9),bad)
