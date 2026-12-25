import json,numpy as np,cv2,base64
from scipy import ndimage as nd
G=json.load(open('geo.json'));F=json.load(open('fine.json'));W,H,YT,S,X0=G['W'],G['H'],G['YT'],G['S'],G['X0']
K=1.5;w,h=int(W*K),int(H*K)
ss=2;idm=np.zeros((h,w),np.int16);land=np.zeros((h*ss,w*ss),np.uint8)
SH=4
for i,polys in enumerate(F['fine']):
    m=np.zeros((h,w),np.uint8)
    P=[np.round(np.array(p)*K*(1<<SH)).astype(np.int32) for p in polys if len(p)>2]
    cv2.fillPoly(m,P,1,cv2.LINE_8,SH);idm[m>0]=i+1
    cv2.fillPoly(land,[p*ss for p in P],255,cv2.LINE_AA,SH)
land=cv2.resize(land,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255
# sample equirect pictures
X=np.arange(w)/K;Y=np.arange(h)/K
lon=(X/W*360+X0+180)%360-180;y=(YT-Y)/S;lat=np.degrees((np.arctan(np.exp(.8*y))-np.pi/4)*2.5)
def samp(f,fl):
    im=cv2.imread('node_modules/three-globe/example/img/'+f,fl);a,b=im.shape[:2]
    im=np.concatenate([im,im[:,:8]],1)
    mx=np.tile(((lon+180)/360*b-.5).astype(np.float32),(h,1)).clip(0);my=np.tile(((90-lat)/180*a-.5).astype(np.float32)[:,None],(1,w))
    return cv2.remap(im,mx,my,cv2.INTER_CUBIC).astype(np.float32)
top=samp('earth-topology.png',0);bm=samp('earth-blue-marble.jpg',1)[:,:,::-1];nt=samp('earth-night.jpg',1).max(2)
z=cv2.GaussianBlur(top,(0,0),1.1);gx=cv2.Sobel(z,cv2.CV_32F,1,0);gy=cv2.Sobel(z,cv2.CV_32F,0,1)
sh=np.clip(1+(gx*.8+gy*.8)*.012,.62,1.28)
bmb=cv2.GaussianBlur(bm,(0,0),2.2);lum=bmb.mean(2,keepdims=True)
chroma=(bmb-lum)
base=np.array([236,217,172],np.float32)
L=base*(0.90+.13*(lum/255-.35))+chroma*.75
snow=np.clip((lum-165)/60,0,1);L=L*(1-snow)+np.array([242,238,224])*snow
L*=sh[:,:,None]
# sea with engraved water lines
d=nd.distance_transform_edt(land<.5).astype(np.float32);d=cv2.GaussianBlur(d,(0,0),1.2)
sea=np.array([64,126,128],np.float32);deep=np.array([45,102,108],np.float32)
t=np.clip(d/90,0,1)[:,:,None];O=sea*(1-t)+deep*t
pos=[3.2,7.2,12,17.8,24.6,32.6,42]
for i,p in enumerate(pos):
    a=np.exp(-((d-p)/.62)**2)*(.42*(1-i/len(pos))+.05);O=O*(1-a[:,:,None])+np.array([176,214,200])*a[:,:,None]
O*=(1+.10*np.exp(-d/5))[:,:,None]
# graticule
g=np.zeros((h,w),np.float32)
for lo in range(-180,180,20):
    x=((lo-X0)%360)/360*W*K;g[:,int(x)]=1
for la in range(-40,80,20):
    yy=(YT-1.25*np.log(np.tan(np.pi/4+.4*np.radians(la)))*S)*K;g[int(yy)]=1 if la else 1.7
g=(cv2.GaussianBlur(g,(0,0),.6)*.16)[:,:,None];O=O*(1-g)+np.array([190,222,210])*g
l3=land[:,:,None];I=O*(1-l3)+L*l3
# country lines inside regions
ln=np.zeros((h,w),np.uint8)
for l in F['cm']:
    p=np.array(l);p[:,0]+=W if p[:,0].mean()<0 else 0
    cv2.polylines(ln,[np.round(p*K*16).astype(np.int32)],False,255,1,cv2.LINE_AA,4)
a=(ln/255*.20*land)[:,:,None];I=I*(1-a)+np.array([90,60,40])*a
rng=np.random.default_rng(4);n=rng.standard_normal((h,w)).astype(np.float32);n=n*1.6+cv2.GaussianBlur(n,(0,0),1.4)*5+cv2.resize(cv2.GaussianBlur(rng.standard_normal((h//8,w//8)).astype(np.float32),(0,0),6),(w,h))*45
I=np.clip(I+n[:,:,None],0,255).astype(np.uint8)
cv2.imwrite('map-1.jpg',I[:,:,::-1],[cv2.IMWRITE_JPEG_QUALITY,80]);cv2.imwrite('prev.jpg',cv2.resize(I,(1500,int(1500*h/w)),interpolation=cv2.INTER_AREA)[:,:,::-1])
# dots
D=[];cnt=[]
idn=cv2.erode((idm>0).astype(np.uint8),np.ones((2,2)))
for i,r in enumerate(G['r']):
    m=(idm==i+1);mm=m&(idn>0)
    if mm.sum()<40:mm=m
    ys,xs=np.nonzero(mm);A=len(xs)/K/K
    N=int(np.clip(10+8.5*np.sqrt(r['pop']),10,330));sp=1.9;N=min(N,int(A/(sp*sp)*.62)+6,len(xs))
    wt=(np.maximum(nt[ys,xs]-14,0)/255)**.8+.025*(1-.7*(top[ys,xs]>120))+.004
    o=np.argsort(-np.log(rng.random(len(xs)))/wt*-1)[::-1] if 0 else np.argsort(-np.log(rng.random(len(xs)))/wt)
    got=[];s=sp
    cell={}
    for k in o:
        x,y_=xs[k]/K,ys[k]/K;cx,cy=int(x/s),int(y_/s)
        if any((x-a)**2+(y_-b)**2<s*s for u in(-1,0,1) for v in(-1,0,1) for a,b in cell.get((cx+u,cy+v),())):continue
        cell.setdefault((cx,cy),[]).append((x,y_));got.append((x+rng.random()*.5,y_+rng.random()*.5))
        if len(got)>=N:break
    cnt.append(len(got));D+=got
q=np.round(np.array(D)*20).astype('<u2');G['cnt']=cnt;G['dots']=base64.b64encode(q.tobytes()).decode();print(len(D),cnt,len(G['dots']))
# is every hub on its own land?
for i,r in enumerate(G['r']):
    x,y_=r['h'];v=idm[int(y_*K),int(x*K)]
    if v!=i+1:print('hub off',r['id'],v and G['r'][v-1]['id'])
    if r['p'] and idm[int(r['p'][1]*K),int(r['p'][0]*K)]:print('port on land',r['id'])
json.dump(G,open('data.json','w'),separators=(',',':'))
