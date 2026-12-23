import ctypes as C,json,numpy as np,time,sys
from PIL import Image
L=C.CDLL('./libss.so');d=open('out/structs.bin','rb').read();buf=C.create_string_buffer(d,len(d));print('load',L.loadData(buf))
M=json.load(open('out/meta.json'))
def h(c):return [int(c[i:i+2],16) for i in(0,2,4)]
PAL=np.array([h(m[2]) for m in M['mats']]+[[255,0,255]]*(256-len(M['mats'])),float)
T="village pyramid jungle hut igloo outpost mansion monument oruin shipwreck treasure portal city trial trail camp mineshaft well geode stronghold fortress bastion portaln endcity gateway".split()
def world(seed,ver=11):
    s=seed&(2**64-1);L.setWorld(ver,C.c_uint32(s&0xffffffff),C.c_uint32(s>>32))
def find(t,x0,z0,x1,z1,n=400):
    a=(C.c_int*(4*n))();k=L.findIn(T.index(t),x0,z0,x1,z1,a,n);return [tuple(a[i*4:i*4+4]) for i in range(k)]
def tile(dim,tx,tz,mode=0,y=40,fl=6,mask=0xfeffff&~(1<<16)&~(1<<18)):
    o=np.zeros((128,128,4),np.uint8);hh=np.zeros((128,128),np.int16);L.tileBlocks(dim,tx,tz,mode,y,fl,C.c_uint32(mask),o.ctypes.data_as(C.c_void_p),hh.ctypes.data_as(C.c_void_p));return o,hh
def area(dim,cx,cz,n=3,**k):
    tx,tz=cx//128,cz//128;im=np.zeros((128*n,128*n,3));t=time.time()
    for j in range(n):
        for i in range(n):
            o,_=tile(dim,tx+i-n//2,tz+j-n//2,**k);im[j*128:j*128+128,i*128:i*128+128]=PAL[o[...,0]]*(o[...,1:2]/128.)
    print('ms/tile',(time.time()-t)*1000/n/n);return Image.fromarray(im.clip(0,255).astype(np.uint8))
def det(t,s):
    a=(C.c_int*(9*900))();n=L.detail(T.index(t),s[0],s[1],s[2],a,900);return [tuple(a[i*9:i*9+9]) for i in range(n)]
