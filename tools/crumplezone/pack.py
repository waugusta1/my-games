"""Car bodies -> light derby shells split into parts, evenly tessellated so they can crumple. + scenery trees."""
import json,struct,pickle,os,sys,numpy as np, fast_simplification as fs
from scipy.spatial import cKDTree
R='/home/claude/my-games/'
src=open('carsgen.py').read(); ns={}
i=src.index('CT = {'); j=src.index('\n}\n',i)+3; exec(src[i:j],ns); CT=ns['CT']
CTY={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def glb(p):
    b=open(p,'rb').read();n=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+n]);B=b[28+n:]
    def acc(i):
        a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];t=CTY[a['componentType']];c=NC[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride') or t().itemsize*c
        raw=np.frombuffer(B,np.uint8,count=st*(a['count']-1)+t().itemsize*c,offset=o)
        if st==t().itemsize*c: return raw.view(t).reshape(-1,c)
        return np.stack([raw[k*st:k*st+t().itemsize*c] for k in range(a['count'])]).reshape(-1).view(t).reshape(-1,c)
    return J,acc
def load(name):
    if os.path.exists(name+'.pkl'):
        d=pickle.load(open(name+'.pkl','rb')); return d['T'],{k:(v[0],v[1],v[2],v[3]/255.) for k,v in d['parts'].items()}
    for f in ('cars_a','cars_b'):
        J,acc=glb(R+'assets/coralheat/%s.glb'%f);P={}
        for nd in J['nodes']:
            if nd['name'].startswith(name+'__'):
                p=J['meshes'][nd['mesh']]['primitives'][0];A=p['attributes']
                P[nd['name'].split('__')[1]]=(acc(A['POSITION']).astype(float),acc(A['NORMAL'])[:,:3]/127.,acc(p['indices']).reshape(-1,3).astype(int),acc(A['COLOR_0'])[:,:3]/255.)
        if P: return CT[name],P
def weld(v,f,q=2e-4):
    k=np.round(v/q).astype(np.int64);_,ix,inv=np.unique(k,axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1)
    f=inv[f];f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])];return v[ix],f
def dec(v,f,t):
    v,f=weld(v,f)
    if len(f)>t: 
        v,f=fs.simplify(v.astype(np.float64),f.astype(np.int32),target_count=int(t),agg=4)
    return np.asarray(v,float),np.asarray(f,int)
def subdiv(v,f,mx):
    v=list(map(tuple,v))
    for it in range(6):
        V=np.array(v);E={}
        out=[];ch=False
        L=lambda a,b:np.linalg.norm(V[a]-V[b])
        def mid(a,b):
            k=(min(a,b),max(a,b))
            if k not in E: E[k]=len(v);v.append(tuple((V[a]+V[b])/2))
            return E[k]
        for a,b,c in f:
            e=[L(a,b)>mx,L(b,c)>mx,L(c,a)>mx]
            n=sum(e)
            if n==0: out.append((a,b,c));continue
            ch=True
            if n==3:
                x,y,z=mid(a,b),mid(b,c),mid(c,a);out+= [(a,x,z),(x,b,y),(z,y,c),(x,y,z)]
            else:
                while not e[0]: a,b,c=b,c,a;e=e[1:]+e[:1]
                x=mid(a,b)
                if n==1: out+=[(a,x,c),(x,b,c)]
                elif e[1]: y=mid(b,c);out+=[(x,b,y),(a,x,y),(a,y,c)]
                else: z=mid(c,a);out+=[(a,x,z),(x,b,z),(z,b,c)]
        f=out
        if not ch: break
    return np.array(v),np.array(f)
def cut(v,f,ax,val):
    v=[tuple(x) for x in v];V=np.array(v);d=V[:,ax]-val;out=[];E={}
    def x(a,b):
        k=(min(a,b),max(a,b))
        if k not in E:
            t=d[a]/(d[a]-d[b]);E[k]=len(v);v.append(tuple(V[a]+(V[b]-V[a])*t))
        return E[k]
    for t in f:
        s=[1 if d[i]>1e-4 else -1 if d[i]<-1e-4 else 0 for i in t]
        if min(s)>=0 or max(s)<=0: out.append(tuple(t));continue
        a,b,c=t
        if 0 in s:
            while s[0]!=0: a,b,c=b,c,a;s=s[1:]+s[:1]
            m=x(b,c);out+=[(a,b,m),(a,m,c)]
        else:
            while not (s[1]==s[2]): a,b,c=b,c,a;s=s[1:]+s[:1]
            m=x(a,b);n=x(a,c);out+=[(a,m,n),(m,b,c),(m,c,n)]
    return np.array(v),np.array(out)
def crease(v,f,ang=40):
    fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);ar=np.linalg.norm(fn,axis=1)+1e-12;fu=fn/ar[:,None];ct=np.cos(np.radians(ang))
    vf=[[] for _ in range(len(v))]
    for i,t in enumerate(f):
        for c in t: vf[c].append(i)
    ov,on,key=[],[],{};of=np.zeros_like(f)
    for i,t in enumerate(f):
        for j,c in enumerate(t):
            ad=np.array(vf[c]);m=fu[ad]@fu[i]>=ct;n=fn[ad][m].sum(0);n/=np.linalg.norm(n)+1e-12
            k=(c,)+tuple(np.round(n,1))
            if k not in key: key[k]=len(ov);ov.append(v[c]);on.append(n)
            of[i,j]=key[k]
    return np.array(ov),np.array(on),of
def comp(v,f):
    u=np.unique(f);m=-np.ones(len(v),int);m[u]=np.arange(len(u));return v[u],m[f]
buf=bytearray();H={'cars':{},'trees':{}}
def put(a):
    while len(buf)%4: buf.append(0)
    o=len(buf);buf.extend(a.tobytes());return o
def emit(v,f,col,kind,sc=1000,norm=None):
    if norm is None: v,n,f=crease(v,f)
    else: n=norm
    return v,n,f
names=['compact','sedan','wagon','pickup','muscle','yacht','van','bus']
tot={}
for nm in names:
    L=load(nm)
    if not L: print('missing',nm);continue
    T,P=L;pl,pw=T['L'],T['W']/2
    tgt=1700 if nm!="bus" else 2100
    v,f=dec(P['paint'][0],P['paint'][2],tgt)
    # drop the hidden underside
    fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);fu=fn/(np.linalg.norm(fn,axis=1)[:,None]+1e-12);cy=v[f].mean(1)
    f=f[~((fu[:,1]<-.8)&(cy[:,1]<T['clear']+.12))]
    v,f=subdiv(v,f,.5 if nm!="bus" else .62)
    z0=T['A']*pl+.05;z1=pl/2-.3;xh=pw*.8
    zt0=-pl/2+.26;zt1=T['C']*pl-.04
    has_t=nm in('sedan','muscle','yacht')
    planes=[(2,z0),(2,z1),(0,xh),(0,-xh)]+([(2,zt0),(2,zt1)] if has_t else [])
    for a,val in planes: v,f=cut(v,f,a,val)
    tree=cKDTree(P['paint'][0]);
    fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);fu=fn/(np.linalg.norm(fn,axis=1)[:,None]+1e-12);c=v[f].mean(1)
    up=(fu[:,1]>.45)&(np.abs(c[:,0])<xh)&(c[:,1]>T['clear']+.3)
    hood=up&(c[:,2]>z0)&(c[:,2]<z1)
    trunk=up&(c[:,2]>zt0)&(c[:,2]<zt1) if has_t else np.zeros(len(f),bool)
    groups={'body':[(v,f[~hood&~trunk],'paint')],'hood':[(v,f[hood],'paint')]}
    if has_t: groups['trunk']=[(v,f[trunk],'paint')]
    bv,bf,_,_=P['bumpers'][0],P['bumpers'][2],0,0
    bz=bv[bf].mean(1)[:,2]
    for g,s in(('bumpF',bz>0),('bumpR',bz<0)):
        a,b=dec(*comp(bv,bf[s]),420);a,b=subdiv(a,b,.35);groups[g]=[(a,b,'bumpers')]
    for x,t in(('sills',260),('wells',160),('grille',260)):
        if x in P:
            a,b=dec(P[x][0],P[x][2],t);groups['body'].append((a,b,x))
    KD={'paint':0,'bumpers':3,'sills':1,'wells':1,'grille':4}
    parts={};nt=0
    for g,L2 in groups.items():
        VV,NN,FF,CC,KK=[],[],[],[],[];o=0
        for a,b,x in L2:
            a,b=comp(a,b);a,n,b=crease(a,b)
            t=cKDTree(P[x][0]);OV,ON,OC=P[x][0],P[x][1],P[x][3]
            _,ix=t.query(a,k=6);sel=np.argmax(np.einsum('ijk,ik->ij',ON[ix],n),1);col=OC[ix[np.arange(len(a)),sel]]
            k=np.full(len(a),KD[x])
            if x=='paint':
                # paint or dark per face, so the two never blend across a triangle
                fc=a[b].mean(1);fnn=np.cross(a[b[:,1]]-a[b[:,0]],a[b[:,2]]-a[b[:,0]]);fnn/=np.linalg.norm(fnn,axis=1)[:,None]+1e-12
                _,ix=t.query(fc,k=8);w=np.einsum('ijk,ik->ij',ON[ix],fnn);dk=(OC[ix].max(2)<.2);inn=((dk*(w>.4)).sum(1)>((~dk)*(w>.4)).sum(1));inn&=~((fc[:,1]<T['clear']+.3)&~((fc[:,2]>pl/2-.35)&(np.abs(fc[:,0])<pw*.55)))
                # windows openings' edges etc
                key={};ii=[];bb=np.zeros_like(b)
                for q,tr in enumerate(b):
                    for j,vv in enumerate(tr):
                        kk=(vv,bool(inn[q]))
                        if kk not in key: key[kk]=len(ii);ii.append(kk)
                        bb[q,j]=key[kk]
                src=np.array([u for u,_ in ii]);inner=np.array([u for _,u in ii]);a=a[src];n=n[src];col=col[src];b=bb
                k=np.where(inner,2,0);col=np.where(inner[:,None],np.minimum(col,.13),np.where(col.max(1)[:,None]<.3,.75,np.clip(col+.15,0,1)))
            VV.append(a);NN.append(n);FF.append(b+o);CC.append(col);KK.append(k);o+=len(a)
        VV,NN,FF,CC,KK=map(np.concatenate,(VV,NN,FF,CC,KK))
        assert len(VV)<65535
        nt+=len(FF)
        parts[g]=dict(n=len(VV),i=FF.size,p=put(np.round(VV*1000).astype(np.int16)),nm=put(np.round(NN*127).astype(np.int8)),c=put(np.concatenate([np.clip(CC*255,0,255),KK[:,None]*20],1).astype(np.uint8)),x=put(FF.astype(np.uint16)))
    H['cars'][nm]=dict(T={k:T[k] for k in('L','W','H','wb','wr','ww','clear','belt','hood','A','A2','C','C2','seams')},parts=parts);tot[nm]=nt
print(tot)
def tree(name,path,scale):
    J,acc=glb(path);VV,NN,FF,CC=[],[],[],[];o=0
    for nd in J['nodes']:
        if 'mesh' not in nd: continue
        t=np.array(nd.get('translation',[0,0,0]));
        for p in J['meshes'][nd['mesh']]['primitives']:
            a=acc(p['attributes']['POSITION']).astype(float)+t;n=acc(p['attributes']['NORMAL']).astype(float)
            c=J['materials'][p['material']].get('pbrMetallicRoughness',{}).get('baseColorFactor',[1,1,1,1])[:3]
            f=acc(p['indices']).reshape(-1,3).astype(int);VV.append(a);NN.append(n);FF.append(f+o);CC.append(np.tile(c,(len(a),1)));o+=len(a)
    VV,NN,FF,CC=map(np.concatenate,(VV,NN,FF,CC));VV*=scale
    print(name,len(FF),VV.min(0),VV.max(0),CC[:1])
    H['trees'][name]=dict(n=len(VV),i=FF.size,p=put(np.round(VV*1000).astype(np.int16)),nm=put(np.round(NN*127).astype(np.int8)),c=put(np.concatenate([np.clip(CC**(1/2.2)*255,0,255),0*CC[:,:1]],1).astype(np.uint8)),x=put(FF.astype(np.uint16)))
A=R+'assets/'
tree('pine',A+'nightwood/nt/tree_pineTallA_detailed.glb',7);tree('oak',A+'nightwood/nt/tree_default_dark.glb',6);tree('cactus',A+'blackspur/nt/cactus_tall.glb',5);tree('rock',A+'nightwood/nt/rock_largeA.glb',4)
h=json.dumps(H,separators=(',',':')).encode();h+=b' '*((4-len(h)%4)%4)
os.makedirs(A+'crumplezone',exist_ok=True)
open(A+'crumplezone/models.bin','wb').write(b'CZN1'+struct.pack('<I',len(h))+h+bytes(buf));print(len(h)+len(buf))
