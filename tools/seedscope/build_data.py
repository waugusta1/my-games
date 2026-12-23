import glob,json,struct,sys,os,collections,re
from nbt import load
from mats import mats,mat_of
R='/home/claude/w/mcdata/data/minecraft/'
M,ix=mats()
KEEP=set('air water lava grass_block dirt coarse_dirt podzol mud clay gravel sand red_sand sandstone red_sandstone snow_block powder_snow ice packed_ice blue_ice moss_block pale_moss_block mycelium calcite stone deepslate andesite diorite granite tuff dripstone_block terracotta white_terracotta orange_terracotta yellow_terracotta brown_terracotta red_terracotta light_gray_terracotta netherrack nether_bricks red_nether_bricks soul_sand soul_soil basalt blackstone magma_block glowstone shroomlight nether_wart_block warped_wart_block crimson_nylium warped_nylium crimson_stem warped_stem end_stone obsidian crying_obsidian purpur_block stone_bricks mossy_stone_bricks cracked_stone_bricks cobblestone mossy_cobblestone iron_bars bookshelf cobweb spawner chest rail oak_planks oak_fence dark_oak_planks dark_oak_fence dark_oak_log spruce_planks spruce_log glass prismarine prismarine_bricks dark_prismarine sea_lantern gold_block chiseled_sandstone cut_sandstone blue_terracotta sculk sulfur cinnabar void portal endportal eyeframe eyefilled wall_dark tall_grass fl_red fl_yellow fl_blue fl_white fl_pink dead_bush cactus bamboo sugar_cane lily_pad mushroom red_mushroom_block brown_mushroom_block mushroom_stem kelp seagrass coral leaf_litter pumpkin melon red_wool cobbled_deepslate smooth_basalt lantern'.split())|{m[0] for m in M if m[0].endswith('_leaves')}
D='north_up'
DIRS={'down':0,'up':1,'north':2,'south':3,'west':4,'east':5}
def st(n): return n.replace('minecraft:','')
names={}
def nid(n):
    n=st(n)
    if n not in names:names[n]=len(names)
    return names[n]
nid('empty')
pieces=[];pidx={};unk=collections.Counter()
JOB={'lectern','cartography_table','fletching_table','smithing_table','stonecutter','loom','composter','cauldron','water_cauldron','blast_furnace','smoker','grindstone','brewing_stand','barrel'}
def template(loc):
    loc=st(loc)
    if loc in pidx:return pidx[loc]
    fn=R+'structure/'+loc+'.nbt'
    if not os.path.exists(fn):
        print('missing in game data',loc);pidx[loc]=len(pieces);pieces.append(dict(name=loc,size=(0,0,0),jig=[],col={},info={},kind=0));return pidx[loc]
    t=load(fn)
    pal=t.get('palette') or t['palettes'][0]
    sx,sy,sz=t['size']
    jig=[];col={};info=collections.Counter()
    for b in t['blocks']:
        p=pal[b['state']];n=st(p['id']);x,y,z=b['pos']
        if n=='jigsaw' and b.get('nbt'):
            nb=b['nbt'];f,tp=p['properties']['orientation'].split('_')
            joint=nb.get('joint') or ('aligned' if DIRS[f]>1 else 'rollable')
            jig.append((y,x,z,DIRS[f],DIRS[tp],1 if joint=='rollable' else 0,nid(nb['name']),nid(nb['target']),nb['pool'],nb.get('selection_priority',0),nb.get('placement_priority',0)))
            n=st(nb['final_state'].split('[')[0])
        if n.endswith('_bed') and p.get('properties',{}).get('part')=='head':info['bed']+=1
        if n in('chest','trapped_chest','oxidized_copper_chest'):info['chest']+=1
        if n in JOB:info[n]+=1
        if n in('trial_spawner','spawner','vault','bell','suspicious_sand','suspicious_gravel'):info[n]+=1
        m=mat_of(n,ix)
        if m is None:continue
        if m[0]=='?':unk[n]+=1;continue
        col.setdefault((x,z),{})[y]=ix[m]
    jig.sort(key=lambda j:j[:3])
    for e in t.get('entities',[]):
        i=e.get('nbt',{}).get('id','');info['e:'+st(i)]+=1
    P=dict(name=loc,size=(sx,sy,sz),jig=jig,col=col,info=info,kind=0)
    pidx[loc]=len(pieces);pieces.append(P);return pidx[loc]
def finish(P):
    sx,sy,sz=P['size'];nm=P['name']
    # cut height for the inside view: two blocks above the entrance floor
    ej=[j for j in P['jig'] if j[3]>1]
    fl=min([j[0] for j in ej]) if ej else 0
    if sy<=2:cut=sy
    else:cut=min(sy-1,fl+1)
    if nm.startswith('bastion') :cut=sy//2
    if nm.startswith('ancient_city'):cut=min(sy-1,fl+3)
    if nm.startswith('trail'):cut=sy
    top=bytearray();ins=bytearray()
    for z in range(sz):
        for x in range(sx):
            c=P['col'].get((x,z),{})
            ys=sorted(c,reverse=True)
            # small see-through things never hide what is under them in the roof view
            if ys:top+=bytes((c[ys[0]],min(255,ys[0]+1)))
            else:top+=b'\0\0'
            yi=[y for y in ys if y<=cut]
            if yi:ins+=bytes((c[yi[0]],min(255,yi[0]+1)))
            else:ins+=b'\0\0'
    P['top']=bytes(top);P['ins']=bytes(ins);P['cut']=max(0,cut)
def feature(f):
    f=st(f) if isinstance(f,str) else 'inline'
    k='feature:'+f
    if k in pidx:return pidx[k]
    j=(0,0,0,0,3,1,nid('bottom'),nid('empty'),'minecraft:empty',0,0)
    P=dict(name=k,size=(1,1,1),jig=[j],col={},info={},kind=1)
    pidx[k]=len(pieces);pieces.append(P);return pidx[k]
def listel(els):
    ids=[elem(e)[0] for e in els];k='list:'+'+'.join(pieces[i]['name'] for i in ids)
    if k in pidx:return pidx[k]
    s=[max(pieces[i]['size'][a] for i in ids) for a in range(3)]
    col={}
    for i in ids:
        for c,v in pieces[i]['col'].items():col.setdefault(c,{}).update(v)
    inf=collections.Counter()
    for i in ids:inf.update(pieces[i]['info'])
    P=dict(name=pieces[ids[0]]['name'],size=tuple(s),jig=pieces[ids[0]]['jig'],col=col,info=inf,kind=0)
    pidx[k]=len(pieces);pieces.append(P);return pidx[k]
def elem(e):
    t=st(e['element_type'])
    pr=1 if e.get('projection')=='rigid' else 0
    if t=='empty_pool_element':return (0xffff,1)
    if t=='feature_pool_element':return (feature(e['feature']),pr)
    if t=='list_pool_element':return (listel(e['elements']),pr)
    return (template(e['location']),pr)
pools=[];plix={}
for f in sorted(glob.glob(R+'worldgen/template_pool/**/*.json',recursive=True)):
    plix[os.path.relpath(f,R+'worldgen/template_pool')[:-5]]=len(plix)
for p in plix:
    j=json.load(open(R+'worldgen/template_pool/'+p+'.json'))
    ex=[]
    for e in j['elements']:
        i,pr=elem(e['element']);ex+=[(i,pr)]*e['weight']
    pools.append((p,plix[st(j['fallback'])],ex))
extra=['igloo/top','igloo/bottom','igloo/middle']+['ruined_portal/portal_%d'%i for i in range(1,11)]+['ruined_portal/giant_portal_%d'%i for i in(1,2,3)]
extra+=[os.path.relpath(f,R+'structure')[:-4] for d in('shipwreck','underwater_ruin','end_city') for f in sorted(glob.glob(R+'structure/'+d+'/*.nbt'))]
for e in extra:template(e)
def vis(P):
    r=set()
    for c in P['col'].values():
        ys=sorted(c,reverse=True);r.add(c[ys[0]])
        for y in ys:r.add(c[y]) if y<=P['size'][1]//2+1 else 0
    return r
cnt=collections.Counter(M[m][0] for P in pieces for m in vis(P))
order=[n for n,_ in cnt.most_common() if n not in KEEP]
used=KEEP|set(order[:255-len(KEEP)])
drop=[n for n in {M[m][0] for P in pieces for c in P['col'].values() for m in c.values()} if n not in used]
print('folded',len(drop),drop)
bad=KEEP-set(ix);assert not bad,bad
M2=[m for m in M if m[0] in used];nx={m[0]:i for i,m in enumerate(M2)};
def near(m):
    if m[0] in nx:return nx[m[0]]
    from mats import h
    a=h(m[2]);return min(range(1,len(M2)),key=lambda i:sum((p-q)**2 for p,q in zip(a,h(M2[i][2])))+(0 if M2[i][1]==m[1] else 900))
rm=[near(m) for m in M]
for P in pieces:P['col2']={c:{y:rm[m] for y,m in v.items()} for c,v in P['col'].items()}
for P in pieces:P['col']=P['col2']
M=M2;assert len(M)<256,len(M)
for P in pieces:finish(P)
if unk:print('UNMAPPED',unk)
# binary
b=bytearray();pr=b'';jr=b'';mp=b'';nj=0;nm=b''
for P in pieces:
    pr+=struct.pack('<4B2HII',*P['size'],P['kind'],len(P['jig']),P['cut'],nj,len(mp))
    pr+=struct.pack('<I',len(nm));nm+=P['name'].encode()+b'\0'
    for y,x,z,f,t,jt,n,tg,po,sp,pp in P['jig']:
        po=st(po);pi=plix.get(po,-1)
        if pi<0:
            assert 'spawner/contents' in po or po=='none',po
            pi=-2-['trial_chambers/spawner/contents/ranged','trial_chambers/spawner/contents/slow_ranged','trial_chambers/spawner/contents/melee','trial_chambers/spawner/contents/small_melee'].index(po)
        jr+=struct.pack('<6B3h2b',x,y,z,f,t,jt,n,tg,pi,sp,pp);nj+=1
    mp+=P['top']+P['ins']
po=b'';el=b'';ne=0
for p,fb,ex in pools:
    po+=struct.pack('<HHII',fb,len(ex),ne,len(nm));nm+=p.encode()+b'\0'
    for i,r in ex:el+=struct.pack('<HH',i,r);ne+=1
def al(x):return x+b'\0'*(-len(x)%4)
secs=[al(x) for x in(pr,jr,po,el,mp,nm)]
off=4*10;hd=[0x53534431,len(pieces),len(pools)]
for s in secs:hd.append(off);off+=len(s)
hd.append(off)
out=struct.pack('<10I',*hd)+b''.join(secs)
os.makedirs('out',exist_ok=True)
open('out/structs.bin','wb').write(out)
json.dump(dict(mats=M,names=[P['name'] for P in pieces],info=[{k:v for k,v in P['info'].items()} for P in pieces],size=[P['size'] for P in pieces]),open('out/meta.json','w'),separators=(',',':'))
open('mat_ids.h','w').write('enum{'+','.join('M_'+m[0] for m in M)+'};\n#define N_city_anchor %d\n'%names['city_anchor'])
import zlib
print(len(M),'mats',len(pieces),'pieces',len(pools),'pools',nj,'jigs',len(out),'bytes, gz',len(zlib.compress(out,9)),'meta',os.path.getsize('out/meta.json'))
