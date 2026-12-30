"""Builds assets/skindeep/heads-*.bin: six real heads (shared topology) for Skin Deep Spa's 3D mode.
Source: MakeHuman base mesh and targets (CC0). MHDATA = makehuman/makehuman/data of
https://github.com/makehumancommunity/makehuman . Run: python3 build.py"""
import os, sys, json, glob, hashlib
import numpy as np
MH=os.environ.get('MHDATA','/home/claude/mh/makehuman/data')
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/skindeep')
V,VT,F,FT,G=[],[],[],[],[];g=''
for l in open(MH+'/3dobjs/base.obj'):
    a=l.split()
    if not a: continue
    if a[0]=='v': V.append([float(x) for x in a[1:4]])
    elif a[0]=='vt': VT.append([float(x) for x in a[1:3]])
    elif a[0]=='g': g=a[1]
    elif a[0]=='f':
        p=[q.split('/') for q in a[1:]]; F.append([int(q[0])-1 for q in p]); FT.append([int(q[1])-1 for q in p]); G.append(g)
V=np.array(V);VT=np.array(VT)
def tgt(p):
    d=np.zeros_like(V)
    for l in open(f'{MH}/targets/{p}.target'):
        if l[0]=='#': continue
        a=l.split()
        if len(a)==4: d[int(a[0])]=[float(x) for x in a[1:]]
    return d
def head(race,gn,age,wt='averageweight',mu='averagemuscle',ex={}):
    P=V.copy()
    for r,w in race.items():
        for ag,aw in age.items(): P+=w*aw*tgt(f'macrodetails/{r}-{gn}-{ag}')
    for ag,aw in age.items(): P+=aw*tgt(f'macrodetails/universal-{gn}-{ag}-{mu}-{wt}')
    for s in ('left','right'): P+=tgt(f'expression/units/caucasian/eye-{s}-closure')
    for k,w in ex.items():
        for q in ([k.replace('*',s) for s in 'lr'] if '*' in k else [k]): P+=w*tgt(q)
    return P
Y={'young':1}
WHO=[
 head({'caucasian':1},'male',Y,ex={'nose/nose-hump-incr':.3,'chin/chin-jaw-drop-incr':.3}),
 head({'african':1},'female',Y,ex={'mouth/mouth-scale-horiz-incr':.3,'cheek/*-cheek-bones-incr':.5}),
 head({'caucasian':.5,'asian':.5},'male',{'young':.45,'old':.55},wt='maxweight',ex={'neck/neck-double-incr':.7,'nose/nose-volume-incr':.6,'head/head-fat-incr':.4}),
 head({'asian':1},'female',Y,ex={'head/head-oval':.6,'nose/nose-point-up':.4}),
 head({'african':1},'male',{'young':.8,'old':.2},mu='maxmuscle',ex={'head/head-square':.6,'chin/chin-width-incr':.4,'neck/neck-scale-horiz-incr':.3}),
 head({'caucasian':1},'male',{'old':1},ex={'nose/nose-volume-incr':.5,'nose/nose-hump-incr':.6,'ears/*-ear-scale-incr':.6,'cheek/*-cheek-volume-decr':.5}),
]
keep=[i for i,g in enumerate(G) if g=='body']
A=WHO[0]
# neck/chest crop on the average mesh, shared by everyone; eyelash strips come along as a second part
top=max(A[v][1] for i in keep for v in F[i])
cut=top-4.6
keep=[i for i in keep if np.mean([A[v][1] for v in F[i]])>cut and abs(np.mean([A[v][0] for v in F[i]]))<2.5]
nb=len(keep)
keep+=[i for i,g in enumerate(G) if 'eyelashes' in g]
F=[F[i] for i in keep];FT=[FT[i] for i in keep]
used=np.unique(np.array(F));mp=-np.ones(len(V),int);mp[used]=np.arange(len(used));F=mp[np.array(F)]
def mag(p): return np.linalg.norm(tgt(p),axis=1)[used]
lip=np.maximum(mag('mouth/mouth-lowerlip-volume-incr'),mag('mouth/mouth-upperlip-volume-incr'));lip/=lip.max()
ear=np.maximum(mag('ears/l-ear-wing-incr'),mag('ears/r-ear-wing-incr'));ear/=ear.max()
lid=np.maximum(mag('expression/units/caucasian/eye-left-closure'),mag('expression/units/caucasian/eye-right-closure'));lid/=lid.max()
nose=mag('nose/nose-volume-incr');nose/=nose.max()
AT=np.stack([lip,ear,lid,nose],1)
P=np.concatenate([w[used] for w in WHO]+[AT],1)
UV=VT;FT=np.array(FT)
def cc(P,F,UV,FT):
    n=len(P);m=len(F)
    fp=P[F].mean(1)
    E=np.stack([F,np.roll(F,-1,1)],2).reshape(-1,2);Es=np.sort(E,1)
    U,inv,cnt=np.unique(Es,axis=0,return_inverse=True,return_counts=True);inv=inv.ravel()
    fe=np.zeros((len(U),P.shape[1]));np.add.at(fe,inv,np.repeat(fp,4,0))
    mid=P[U].mean(1);bd=cnt==1
    ep=np.where(bd[:,None],mid,(mid*2+fe)/4)
    # vertices
    q=np.zeros_like(P);val=np.zeros(n);np.add.at(q,F.ravel(),np.repeat(fp,4,0));np.add.at(val,F.ravel(),1)
    r=np.zeros_like(P);ev=np.zeros(n)
    for k in (0,1): np.add.at(r,U[:,k],mid);np.add.at(ev,U[:,k],1)
    vp=(q/val[:,None]+2*r/ev[:,None]+(val-3)[:,None]*P)/val[:,None]
    bv=np.zeros(n,bool);bv[U[bd].ravel()]=1
    b=np.zeros_like(P)
    for k in (0,1): np.add.at(b,U[bd][:,k],P[U[bd][:,1-k]])
    vp[bv]=(P*.75+b*.125)[bv]
    NP=np.concatenate([vp,ep,fp]);ei=inv.reshape(m,4)+n;fi=np.arange(m)+n+len(U)
    NF=np.stack([F,ei,np.repeat(fi[:,None],4,1),np.roll(ei,1,1)],2).reshape(-1,4)
    # uv: plain split, seams kept by building per-corner
    c=UV[FT];e=(c+np.roll(c,-1,1))/2;f=np.repeat(c.mean(1)[:,None],4,1)
    NC=np.stack([c,e,f,np.roll(e,1,1)],2).reshape(-1,4,2)
    uq,ti=np.unique(np.round(NC.reshape(-1,2),6),axis=0,return_inverse=True)
    return NP,NF,uq,ti.reshape(-1,4)
P,F,UV,FT=cc(P,F,UV,FT)

nb*=4
# every head: middle of the ears at the origin (units stay decimetres)
C0=P[:,:3].copy()
e=P[:,19]>.35
for h in range(6): P[:,h*3:h*3+3]-=P[e][:,h*3:h*3+3].mean(0)*[0,1,1]
Q=P[:,:3]
x,y,z=Q.T
ax=np.abs(x)
# hairline (positive = hair) and collar line (positive = shirt), as signed heights
yb=np.interp(z,[-1.6,-1.05,-.8,-.62,-.45,-.25,.0,.1,.18,.25,.33,.44,.6,.9,1.15,1.6],[-.62,-.6,-.5,-.2,.18,.5,.62,.6,.3,.2,.26,.46,.6,.74,.98,1.02])
hd=np.where(P[:,19]>.12,-.3,y-yb)
cd=(-1.2+(-.34)*(z-.0))-y
at=np.concatenate([np.clip(P[:,18:22],0,1),hd[:,None],cd[:,None]],1)
T=np.concatenate([F[:nb][:,[0,1,2]],F[:nb][:,[0,2,3]]],1).reshape(-1,3)
# visibility from many directions: soft shading (AO) and which faces can ever be seen
S=560;K=S/5.2
vis=np.zeros(len(P));seen=np.zeros(len(T),bool);tot=np.zeros(len(P))
fn=np.cross(Q[T[:,1]]-Q[T[:,0]],Q[T[:,2]]-Q[T[:,0]]);N=np.zeros_like(Q)
for i in range(3): np.add.at(N,T[:,i],fn)
N/=np.linalg.norm(N,axis=1)[:,None]+1e-12
gr=np.pi*(3-5**.5)
nv=70
for k in range(nv):
    dy=1-1.55*(k+.5)/nv;r=(1-dy*dy)**.5;d=np.array([r*np.cos(k*gr),dy,r*np.sin(k*gr)])
    up=np.array([0,1,0]) if abs(dy)<.95 else np.array([1,0,0])
    a=np.cross(up,d);a/=np.linalg.norm(a);b=np.cross(d,a)
    X=(Q@a)*K+S/2;Yy=(Q@b)*K+S/2+60;Z=Q@d;zb=np.full((S,S),-1e9);ib=np.full((S,S),-1)
    fr=np.nonzero(fn@d>0)[0]
    for ti in fr:
        t=T[ti];xx=X[t];yy=Yy[t];x0=max(0,int(xx.min()));x1=min(S-1,int(xx.max())+1);y0=max(0,int(yy.min()));y1=min(S-1,int(yy.max())+1)
        if x1<x0 or y1<y0: continue
        ar=(xx[1]-xx[0])*(yy[2]-yy[0])-(xx[2]-xx[0])*(yy[1]-yy[0])
        if abs(ar)<1e-9: continue
        gy,gx=np.mgrid[y0:y1+1,x0:x1+1]
        w1=((gx-xx[0])*(yy[2]-yy[0])-(xx[2]-xx[0])*(gy-yy[0]))/ar;w2=((xx[1]-xx[0])*(gy-yy[0])-(gx-xx[0])*(yy[1]-yy[0]))/ar
        zz=Z[t[0]]*(1-w1-w2)+w1*Z[t[1]]+w2*Z[t[2]]
        m=(w1>=0)&(w2>=0)&(w1+w2<=1)&(zz>zb[y0:y1+1,x0:x1+1])
        if m.any(): zb[y0:y1+1,x0:x1+1][m]=zz[m];ib[y0:y1+1,x0:x1+1][m]=ti
    seen[np.unique(ib[ib>=0])]=1
    nd=np.clip(N@d,0,1);ix=np.clip(X.round().astype(int),0,S-1);iy=np.clip(Yy.round().astype(int),0,S-1)
    vis+=nd*(Z>zb[iy,ix]-.05);tot+=nd
ao=np.clip(vis/np.maximum(tot,1e-6),0,1)
print('seen',seen.sum(),'of',len(T))
# keep faces whose neighbourhood is ever seen
sv=np.zeros(len(P),bool);sv[T[seen]]=1
qk=sv[F[:nb]].any(1);FB=F[:nb][qk];FTB=FT[:nb][qk];FL=F[nb:];FTL=FT[nb:]
# split vertices at uv seams
A2=np.stack([np.concatenate([FB,FL]).ravel(),np.concatenate([FTB,FTL]).ravel()],1)
uq,ix=np.unique(A2,axis=0,return_inverse=True);ix=ix.reshape(-1,4)
vi=uq[:,0];uv=UV[uq[:,1]]
first=np.full(len(P),-1);
for i,v in enumerate(vi):
    if first[v]<0: first[v]=i
weld=first[vi]
tri=np.concatenate([ix[:,[0,1,2]],ix[:,[0,2,3]]],1).reshape(-1,3)
nbt=len(FB)*2
print('split verts',len(vi),'tris',len(tri),'body',nbt)
pos=np.stack([P[vi][:,h*3:h*3+3] for h in range(6)]);a=at[vi];aov=ao[vi]
# candidate pores
rng=np.random.default_rng(7);TB=tri[:nbt];p0=pos[0]
sk=np.zeros(len(P),bool);sk[T[seen]]=1
ok=(a[TB][:,:,0].max(1)<.1)&(a[TB][:,:,2].max(1)<.55)&(a[TB][:,:,4].max(1)<-.05)&(a[TB][:,:,5].max(1)<-.09)&(aov[TB].min(1)>.3)
ar=np.linalg.norm(np.cross(p0[TB[:,1]]-p0[TB[:,0]],p0[TB[:,2]]-p0[TB[:,0]]),axis=1)*ok
er=a[TB][:,:,1].mean(1)>.35;ar=np.where(er,0,ar)
t=rng.choice(len(TB),160000,p=ar/ar.sum());u=rng.random((160000,2));u=np.where(u.sum(1)[:,None]>1,1-u,u)
q=p0[TB[t,0]]*(1-u.sum(1))[:,None]+p0[TB[t,1]]*u[:,:1]+p0[TB[t,2]]*u[:,1:]
cell={};pick=[];R=.0265
for i,p in enumerate(q):
    c=tuple((p//R).astype(int));good=True
    for dx in(-1,0,1):
        for dy in(-1,0,1):
            for dz in(-1,0,1):
                for j in cell.get((c[0]+dx,c[1]+dy,c[2]+dz),()):
                    if ((q[j]-p)**2).sum()<R*R: good=False
    if good: cell.setdefault(c,[]).append(i);pick.append(i)
    if len(pick)>=7000: break
pick=np.array(pick);print('pores',len(pick))
# eyebrow hairs: rows over the eyes, found by looking at the face from the front
def front(px,py):
    c=p0[TB];a0,b0,c0=c[:,0],c[:,1],c[:,2]
    d=(b0[:,0]-a0[:,0])*(c0[:,1]-a0[:,1])-(c0[:,0]-a0[:,0])*(b0[:,1]-a0[:,1])
    with np.errstate(all='ignore'):
        w1=((px-a0[:,0])*(c0[:,1]-a0[:,1])-(c0[:,0]-a0[:,0])*(py-a0[:,1]))/d;w2=((b0[:,0]-a0[:,0])*(py-a0[:,1])-(px-a0[:,0])*(b0[:,1]-a0[:,1]))/d
    m=np.nonzero((w1>=0)&(w2>=0)&(w1+w2<=1)&(d>1e-9))[0]
    if not len(m): return None
    zz=a0[m,2]*(1-w1[m]-w2[m])+b0[m,2]*w1[m]+c0[m,2]*w2[m];k=m[np.argmax(zz)];return k,w1[k],w2[k]
lidm=a[:,2]>.5;ey=p0[lidm][:,1].mean();ex=np.abs(p0[lidm][:,0]).mean();print('eye',ex,ey)
bt,bu,bang=[],[],[]
for sd in(1,-1):
    for i in range(300):
        s_=rng.random()
        if rng.random()>.2+s_*5: continue
        w=rng.random()-.5
        px=ex-.2+.5*s_;arch=.075*np.sin(np.pi*min(1,s_*1.02)**1.5*.86);thick=.046*(1-s_*.8)*(.7+.3*min(1,s_*8))
        r=front(sd*px,ey+.215+.03*(1-s_)**2+arch+w*thick)
        if r is None: continue
        bt.append(r[0]);bu.append(r[1:]);bang.append(sd*(.2+1.55*s_**.7-w*.35+rng.normal(0,.09)))
bu=np.array(bu)
hdr={'nv':len(vi),'nt':len(tri),'nb':nbt,'np':len(pick),'nw':len(bt),'s':9000}
parts=[(pos.clip(-3.6,3.6)*9000).round().astype('<i2'),(uv*65535).round().clip(0,65535).astype('<u2'),weld.astype('<u2'),tri.astype('<u2'),
 (t[pick]).astype('<u2'),(u[pick]*65535).astype('<u2'),np.array(bt).astype('<u2'),(bu*65535).astype('<u2'),(np.array(bang)*9000).astype('<i2'),
 (a[:,4:6].clip(-3,3)*9000).round().astype('<i2'),(np.concatenate([a[:,:4],aov[:,None]],1)*255).astype('u1')]
h=json.dumps(hdr).encode();h+=b' '*((-len(h)-8)%4+0)
blob=b'SDH1'+np.uint32(len(h)).tobytes()+h+b''.join(p.tobytes() for p in parts)
for f in glob.glob(OUT+'/heads-*.bin'): os.remove(f)
nm='heads-'+hashlib.md5(blob).hexdigest()[:6]+'.bin';open(os.path.join(OUT,nm),'wb').write(blob);print(nm,len(blob),hdr)
