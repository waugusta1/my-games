import random,re,os,subprocess,sys,zlib,numpy as np
from scipy.signal import fftconvolve,butter,sosfilt
HERE=os.path.dirname(os.path.abspath(__file__));SR=44100
SC=dict(maj=[0,2,4,5,7,9,11],min=[0,2,3,5,7,8,10],dor=[0,2,3,5,7,9,10],mix=[0,2,4,5,7,9,10],lyd=[0,2,4,6,7,9,11],harm=[0,2,3,5,7,8,11],phd=[0,1,4,5,7,8,10],pmaj=[0,2,4,7,9],pmin=[0,3,5,7,10],hira=[0,2,3,7,8],blues=[0,3,5,6,7,10],phr=[0,1,3,5,7,8,10])
RN={'i':0,'ii':2,'iii':4,'iv':5,'v':7,'vi':9,'vii':11}
Q={'':None,'7':[10],'maj7':[11],'m7':[10],'9':[10,14],'6':[9],'add9':[14],'sus4':'s4','sus2':'s2','dim':'d','5':'p'}
def chord(t):
    m=re.match(r'([b#]?)([IViv]+)(.*)',t);r=RN[m[2].lower()]+(-1 if m[1]=='b' else 1 if m[1]=='#' else 0);mi=m[2].islower();q=Q[m[3]]
    if q=='s4':n=[0,5,7]
    elif q=='s2':n=[0,2,7]
    elif q=='d':n=[0,3,6]
    elif q=='p':n=[0,7]
    else:n=[0,3 if mi else 4,7]+(q or [])
    return r%12,n
# drum grids: one char per 16th (x loud, o soft); 12 steps for 3/4 and 6/8
K,SN,HH,OH,RD,CR,CL,RM,TL,TM,TH,TB,CB,SK,CG,CO,WB,CV,TR,MR=36,38,42,46,51,49,39,37,41,45,48,54,56,70,62,64,77,75,81,70
D=dict(
 rock={K:'x.....x.x.......',SN:'....x.......x...',HH:'x.o.x.o.x.o.x.o.'},
 drive={K:'x..xx..xx..xx..x',SN:'....x.......x...',HH:'x.x.x.x.x.x.x.x.'},
 punk={K:'x.x...x.x.x...x.',SN:'..x...x...x...x.'.replace('x.','x.'),CR:'x...............',HH:'x.x.x.x.x.x.x.x.'},
 metal={K:'xxxxxxxxxxxxxxxx',SN:'....x.......x...',RD:'x...x...x...x...'},
 half={K:'x.........x.....',SN:'........x.......',HH:'x.o.x.o.x.o.x.oo'},
 four={K:'x...x...x...x...',CL:'....x.......x...',OH:'..x...x...x...x.',HH:'o.ooo.ooo.ooo.oo'},
 trance={K:'x...x...x...x...',CL:'....x.......x...',OH:'..x...x...x...x.'},
 synthw={K:'x...x...x...x...',SN:'....x.......x...',HH:'o.o.o.o.o.o.o.o.'},
 dnb={K:'x.........x.....',SN:'....x.......x..o',HH:'x.o.x.o.x.o.x.o.',RD:'x...x...x...x...'},
 lofi={K:'x......x.x......',SN:'....x.......x...',HH:'x.oox.o.x.oox.o.'},
 hip={K:'x..x....x.x.....',SN:'....x.......x...',HH:'x.x.x.xxx.x.x.x.'},
 funk={K:'x..x..x...x..x..',SN:'....x..o.o..x..o',HH:'xoxoxoxoxoxoxoxo'},
 disco={K:'x...x...x...x...',SN:'....x.......x...',OH:'..x...x...x...x.',HH:'x...x...x...x...'},
 surf={K:'x...x...x...x...',SN:'....x.x.....x...',RD:'x.x.x.x.x.x.x.x.'},
 swing={RD:'x...x..ox...x..o',HH:'....x.......x...',K:'o.......o.......'},
 brush={RD:'x...x..ox...x..o',SN:'o.o.o.o.o.o.o.o.',HH:'....x.......x...'},
 shuffle={K:'x.......x.......',SN:'....x.......x...',HH:'x..ox..ox..ox..o'},
 train={SN:'xoxxxoxxxoxxxoxx'.replace('x','o',0),K:'x...x...x...x...'},
 polka={K:'x.......x.......',SN:'....x.......x...',HH:'..o...o...o...o.'},
 bossa={K:'x..xx..xx..xx..x',RM:'x..x..x...x..x..',HH:'xoxoxoxoxoxoxoxo'},
 salsa={CV:'x..x..x...x.x...',CG:'..o...oo..o...oo',CO:'x.......x.......',CB:'x...x...x...x...',SK:'xoxoxoxoxoxoxoxo'},
 cumbia={K:'x...x...x...x...',SK:'x.oox.oox.oox.oo',CB:'x...x...x...x...',CG:'..x...x...x..xx.'},
 reggae={K:'........x.......',RM:'........x.......',HH:'x.o.x.o.x.o.x.oo'},
 afro={CG:'x..x..x.x..x.xx.',CO:'..x....x..x....x',SK:'xoxoxoxoxoxoxoxo',CB:'x..x.x..x.x.x...',TL:'x.......x.......'},
 taiko={TL:'x..x..x.x...x...',TM:'......x.....x.x.',K:'x.......x.......'},
 march={SN:'x.ooxoooxx.oxoxo',K:'x.......x.......',CR:'................'},
 battle={TL:'x...x..xx...x.xx',SN:'x.ooo.oox.ooooxx',K:'x.......x.x.....'},
 tek={K:'x...x...x...x...',RM:'...x..x....x..x.',HH:'..x...x...x...x.',CL:'....x.......x...'},
 soft={SK:'x.o.x.o.x.o.x.o.',RM:'....x.......x...'},
 west={K:'x...x...x...x...',TB:'..x...x...x...x.',WB:'x..xx.x.x..xx.x.'},
 waltz={K:'x...........',RD:'....x...x...',HH:'....o...o...'},
 jig={K:'x.....x.....',TB:'..o.x...o.x.',SK:'x.ooo.x.ooo.'},
 six={K:'x.......x...',SN:'......x.....',HH:'x.o.o.x.o.o.'},
 shanty={K:'x.....x.....',TL:'x.....x.....',CL:'......x.....',TB:'....x.....x.'},
 sleigh={TR:'x...o...x...o...',TB:'x.o.x.o.x.o.x.o.',K:'x.......x.......'},
 none={})
# rhythm cells: (start,dur) in beats for one bar
R4=dict(lo=[[(0,4)],[(0,3),(3,1)],[(0,2),(2,2)],[(0,1.5),(1.5,2.5)],[(1,3)]],
 md=[[(0,1),(1,1),(2,2)],[(0,1.5),(1.5,.5),(2,2)],[(0,2),(2,1),(3,1)],[(0,1),(1,.5),(1.5,.5),(2,1),(3,1)],[(.5,.5),(1,1),(2,1.5),(3.5,.5)],[(0,.5),(.5,.5),(1,1),(2,2)]],
 hi=[[(0,.5),(.5,.5),(1,.5),(1.5,.5),(2,1),(3,1)],[(0,.75),(.75,.75),(1.5,.5),(2,.75),(2.75,.75),(3.5,.5)],[(0,.5),(.5,.25),(.75,.25),(1,.5),(1.5,.5),(2,.5),(2.5,.5),(3,1)],[(0,.5),(1,.5),(1.5,.5),(2.5,.5),(3,.5),(3.5,.5)],[(0,1),(1,.5),(1.5,.5),(2,.5),(2.5,.5),(3,.5),(3.5,.5)],[(0,.25),(.25,.25),(.5,.5),(1,.5),(1.5,.5),(2,.25),(2.25,.25),(2.5,.5),(3,1)]],
 syn=[[(0,.75),(.75,.75),(1.5,1),(2.5,.5),(3,1)],[(.5,.5),(1,.5),(1.5,1),(2.5,1),(3.5,.5)],[(0,.5),(.75,.5),(1.5,.5),(2,1),(3.25,.75)],[(0,1.5),(1.5,1),(2.5,1.5)],[(.5,1),(1.5,.5),(2,.5),(2.5,1.5)]])
R3=dict(lo=[[(0,3)],[(0,2),(2,1)]],md=[[(0,1),(1,1),(2,1)],[(0,1.5),(1.5,.5),(2,1)],[(0,2),(2,1)],[(0,1),(1,2)]],hi=[[(0,.5),(.5,.5),(1,1),(2,1)],[(0,1),(1,.5),(1.5,.5),(2,.5),(2.5,.5)],[(0,.5),(.5,.5),(1,.5),(1.5,.5),(2,1)]])
R6=dict(lo=[[(0,1.5),(1.5,1.5)],[(0,3)]],md=[[(0,1),(1,.5),(1.5,1),(2.5,.5)],[(0,1.5),(1.5,1),(2.5,.5)],[(0,1),(1,.5),(1.5,1.5)]],hi=[[(0,.5),(.5,.5),(1,.5),(1.5,1),(2.5,.5)],[(0,.5),(.5,.5),(1,.5),(1.5,.5),(2,.5),(2.5,.5)],[(0,1),(1,.5),(1.5,.5),(2,.5),(2.5,.5)]])
R3['syn']=R3['hi'];R6['syn']=R6['hi']
PM=[['I V vi IV','vi IV I V'],['I vi IV V','ii V I vi'],['I IV I V','IV I ii V'],['I iii IV V','vi iii IV V'],['Iadd9 V IVadd9 IV','vi V IV V'],['I ii IV I','IV V iii vi']]
PN=[['i bVI bIII bVII','iv i bVI bVII'],['i bVII bVI bVII','bVI bVII i i'],['i iv bVII bIII','bVI iv i V'],['i bVI iv V','iv bVII bIII bVI'],['i i bVI V','iv i V i'],['i v bVI bVII','bVI bIII iv V']]
PJ=[['Imaj7 vi7 ii7 V7','iiim7 vi7 ii7 V7'.replace('iiim7','iii7')],['ii7 V7 Imaj7 vi7','IVmaj7 iii7 ii7 V7'],['Imaj7 IVmaj7 iii7 vi7','ii7 V7 Imaj7 I7']]
PJN=[['i7 iv7 bVII7 bIIImaj7','bVImaj7 ii7 V7 i7'],['i7 bVImaj7 ii7 V7','iv7 bVII7 bIIImaj7 V7']]
PDOR=[['i7 IV i7 IV','bIII bVII i7 IV'],['i bVII IV i','bVII IV i i']]
PMIX=[['I bVII IV I','v bVII IV I'],['I I bVII IV','IV I bVII I']]
PL=[['Imaj7 II Imaj7 II'.replace('II','II'),'vi7 II iii7 Imaj7'],['Iadd9 II vi7 Iadd9','iii7 vi7 II I']]
PBL=[['I7 I7 IV7 I7','V7 IV7 I7 V7'],['I7 IV7 I7 I7','IV7 IV7 I7 V7']]
PAR=[['I I bII I','iv bII I I'],['I bII bvii I','iv I bII I']]
PDR=[['i i i i','bVI bVI i i'],['i i bII i','iv i bVI i']]
PIO=[['I V I V','IV I V I'],['I I V V','IV I V I']]
# lead/comp/pad/bass programs (GM numbers, 0-based)
S={}
def st(n,bpm,sc,pr,lead,comp,bass,dr,dens='md',meter=4,pad=None,kit=0,swing=0,rev=.2,lo=67,echo=0,en=None):S[n]=dict(bpm=bpm,sc=sc,pr=pr,lead=lead,comp=comp,bass=bass,dr=dr,dens=dens,meter=meter,pad=pad,kit=kit,swing=swing,rev=rev,lo=lo,echo=echo,en=en)
st('chip',(130,158),'maj',PM,[80,81],[('arp16',[80,81])],('oct8',[81,38]),['rock','drive'],'hi',kit=24,rev=.08,lo=72)
st('chipmin',(136,164),'min',PN,[80,81,62],[('arp16',[80])],('oct8',[38,39]),['drive','four'],'hi',kit=24,rev=.08,lo=70)
st('synthwave',(96,112),'min',PN,[81,62,84],[('arp16',[81,90]),('stab',[62])],('oct8',[38,39]),['synthw'],'md',pad=[90,89],kit=24,rev=.25,echo=1)
st('trance',(128,138),'min',PN,[81,90],[('arp16',[81,88])],('off8',[38,39]),['trance','four'],'syn',pad=[89,95],kit=25,rev=.25,echo=1)
st('house',(118,126),'dor',PDOR,[4,11,81],[('stab',[1,16,5])],('off8',[38,33]),['four'],'syn',pad=[89],kit=25,rev=.18)
st('techno',(126,134),'phr',PDR,[87,80],[('arp16',[38,87]),('stab',[62])],('oct8',[38]),['tek'],'syn',pad=[95],kit=25,rev=.2,echo=1)
st('dnb',(164,174),'min',PN,[81,4,88],[('pad',[89]),('arp8',[5])],('sub',[38,39]),['dnb'],'md',pad=[95],kit=24,rev=.22,echo=1)
st('lofi',(74,86),'maj',PJ,[4,11,26,0],[('keys',[4,5])],('soft',[33,32]),['lofi'],'md',pad=[89],kit=8,swing=.12,rev=.2,lo=64)
st('chill',(84,96),'lyd',PL,[11,88,12],[('arp8',[5,46]),('pad',[89])],('whole',[35,38]),['soft','lofi'],'lo',pad=[91,89],kit=25,rev=.32,echo=1)
st('funk',(98,112),'dor',PDOR,[66,61,16,56],[('scratch',[27,28]),('stab',[61])],('funk',[36,37]),['funk'],'syn',kit=8,rev=.12)
st('disco',(114,124),'min',PN,[48,61,81],[('scratch',[27]),('stab',[48])],('oct8',[33,38]),['disco'],'syn',pad=[48],kit=8,rev=.16)
st('hiphop',(84,96),'min',PN,[11,0,73],[('keys',[0,4]),('pluck',[45])],('sub',[38,33]),['hip'],'md',kit=25,pad=[48],rev=.15,swing=.08)
st('rock',(120,140),'mix',PMIX,[29,30,18],[('power',[29,30])],('root8',[33,34]),['rock','drive'],'md',kit=16,rev=.14)
st('hardrock',(134,152),'min',PN,[30,29],[('power',[30])],('root8',[34]),['drive','punk'],'hi',kit=16,rev=.14)
st('metal',(150,170),'phr',PN,[30,29],[('chug',[30])],('root8',[34]),['metal','drive'],'hi',kit=16,rev=.16)
st('punk',(164,184),'maj',PM,[29,30],[('power',[29])],('root8',[34]),['punk'],'md',kit=16,rev=.1)
st('surf',(150,168),'harm',PN,[27,26],[('scratch',[27]),('power',[28])],('root8',[34]),['surf'],'hi',kit=0,rev=.35)
st('hero',(112,128),'maj',[['I V vi IV','IV V I I'],['I bVII IV I','bVI bVII I I'],['I iii IV V','vi IV bVII V']],[56,60,61],[('ostin',[48]),('pad',[60])],('march',[43,58]),['march'],'md',pad=[48,52],kit=48,rev=.35)
st('battle',(136,156),'harm',PN,[60,56,48],[('ostin16',[48])],('gallop',[43,58]),['battle'],'md',pad=[52,61],kit=48,rev=.33,lo=62)
st('epic',(92,108),'min',PN,[60,48,56],[('ostin',[48]),('pad',[61])],('march',[43]),['taiko'],'lo',pad=[52,48],kit=48,rev=.4,lo=62)
st('mystery',(76,92),'harm',PN,[11,46,71],[('pluck',[45]),('arp8',[46])],('soft',[32,43]),['none','soft'],'md',pad=[48,52],kit=48,rev=.4)
st('spooky',(100,124),'harm',PN,[70,71,6,10],[('oom',[6,45]),],('oom',[43,32]),['waltz'],'md',meter=3,pad=[52],kit=48,rev=.35)
st('dark',(56,68),'phr',PDR,[92,77,52],[('pad',[95,97]),('arp4',[46,14])],('drone',[43,97]),['none','taiko'],'lo',pad=[91,52],kit=48,rev=.5,lo=60)
st('celtic',(104,120),'dor',PDOR,[73,110,75],[('arp8',[25,46])],('oom',[43,32]),['jig'],'hi',meter=6,pad=[109,48],rev=.28)
st('tavern',(112,132),'mix',PMIX,[110,71,72,21],[('strum',[25,24]),('oom',[21])],('oom',[32,43]),['jig'],'hi',meter=6,rev=.2)
st('shanty',(106,122),'min',PN,[21,110,109],[('oom',[21]),('strum',[25])],('oom',[43,58]),['shanty'],'md',meter=6,pad=[52],rev=.25)
st('western',(108,126),'min',PN,[78,22,26],[('strum',[25]),('scratch',[27])],('two',[32,33]),['west','train'],'md',pad=[48],rev=.3)
st('bluegrass',(118,136),'maj',PIO,[105,110,22],[('strum',[25]),('arp16',[105])],('two',[32]),['train'],'hi',rev=.14)
st('ukulele',(108,126),'maj',PM,[78,75,12],[('strum',[24,25])],('two',[32,33]),['soft','polka'],'md',rev=.16,lo=72)
st('latin',(92,104),'min',PJN,[56,73,61],[('montuno',[0])],('tumbao',[32,33]),['salsa'],'syn',rev=.16)
st('cumbia',(90,102),'min',PN,[21,71,22],[('skank',[24,21])],('two',[33,32]),['cumbia'],'syn',rev=.16)
st('marimba',(110,130),'maj',PM,[12,108],[('arp8',[12]),('skank',[24])],('tumbao',[32]),['cumbia','salsa'],'hi',meter=4,rev=.18)
st('reggae',(74,86),'maj',PM,[22,75,56,17],[('skank',[27,16])],('reggae',[33,38]),['reggae'],'syn',rev=.22,echo=1)
st('bossa',(118,134),'maj',PJ,[73,65,11],[('strum',[24]),('keys',[4])],('bossa',[32]),['bossa'],'syn',kit=40,rev=.2)
st('swing',(132,160),'maj',PJ,[66,56,71,11],[('charl',[0,26])],('walk',[32]),['swing'],'hi',kit=32,swing=.17,rev=.18)
st('noirjazz',(78,94),'min',PJN,[59,66,64],[('charl',[4,0])],('walk',[32]),['brush'],'md',kit=40,swing=.17,rev=.3,lo=62)
st('ragtime',(104,120),'maj',PM,[3,71],[('oom',[3])],('oom',[58,32]),['none','polka'],'hi',rev=.12,lo=72)
st('blues',(92,112),'blues',PBL,[27,22,18],[('shuf',[0,26])],('walk',[33]),['shuffle'],'syn',kit=8,swing=.17,rev=.16,lo=62)
st('musicbox',(84,104),'maj',PM,[10,8,9],[('oom',[46,8])],('whole',[32]),['none'],'md',meter=3,pad=[89],rev=.35,lo=76)
st('lullaby',(66,80),'maj',PM,[0,73,71],[('arp8',[0,46])],('whole',[42,32]),['none'],'md',pad=[48,49],rev=.35)
st('waltz',(120,144),'maj',PM,[40,71,73],[('oom',[48,21])],('oom',[43,32]),['waltz'],'md',meter=3,pad=[49],kit=48,rev=.28)
st('orient',(84,104),'hira',[['i i bVI i','bVI v i i'],['i v i bVI','bVI i v i']],[107,77,104],[('arp8',[107,46]),('pluck',[45])],('whole',[43,32]),['none','taiko'],'md',pad=[48,52],kit=48,rev=.35)
st('china',(92,112),'pmaj',[['I vi ii V','IV I ii V'],['I IV vi V','vi ii V I']],[77,107,110],[('arp8',[107,46])],('two',[32]),['soft','none'],'md',pad=[48],rev=.3)
st('arab',(92,110),'phd',PAR,[104,68,111],[('strum',[25]),('arp8',[107])],('two',[43,32]),['afro','cumbia'],'hi',pad=[48],rev=.28)
st('africa',(104,122),'maj',PM,[108,73,12],[('arp16',[108,12]),('strum',[24])],('tumbao',[32,33]),['afro'],'syn',pad=[52],rev=.24)
st('space',(66,82),'lyd',PL,[88,99,82],[('arp8',[98,88]),('pad',[89])],('drone',[39,38]),['none'],'lo',pad=[95,91],rev=.5,echo=1)
st('ocean',(70,88),'maj',PJ,[11,99,79],[('arp8',[46,98])],('whole',[35]),['none','soft'],'lo',pad=[89,49],rev=.45,echo=1)
st('winterb',(100,120),'maj',PM,[14,9,10],[('arp8',[8,46])],('whole',[43]),['sleigh'],'md',pad=[48,49],rev=.35,lo=72)
st('polka',(116,132),'maj',PIO,[21,71],[('oom',[21])],('oom',[58]),['polka'],'hi',rev=.12)
st('kazoo',(120,144),'maj',PM,[78,79,13,12],[('oom',[45,24])],('two',[58,32]),['polka','soft'],'hi',rev=.14,lo=72)
st('candy',(124,142),'maj',PM,[9,13,80],[('stab',[8,12]),('arp16',[11])],('two',[38,33]),['disco','polka'],'hi',kit=24,rev=.16,lo=74)
st('soul',(88,102),'maj',PJ,[16,65,0],[('keys',[17,4])],('soft',[33,36]),['shuffle','lofi'],'syn',pad=[48],kit=8,swing=.1,rev=.18)
st('sport',(116,130),'mix',PMIX,[61,56,81],[('power',[29]),('stab',[61])],('root8',[33,38]),['rock','four'],'syn',pad=[48],kit=16,rev=.16)
st('acoustic',(88,108),'maj',PM,[25,73,0,40],[('arp8',[25,24]),('strum',[25])],('two',[32,35]),['none','soft'],'md',pad=[49],rev=.25)
st('tension',(108,128),'phr',PDR,[92,60,71],[('ostin16',[45,38])],('sub',[43,38]),['tek','half'],'lo',pad=[95,52],kit=48,rev=.3,lo=60)
st('brass',(104,118),'maj',PIO,[56,61,57],[('oom',[60,61])],('oom',[58]),['march'],'md',kit=48,rev=.25)
def near(pc,c):
    n=pc+12*round((c-pc)/12);return n
def voicing(r,ns,c,k):
    out=[]
    for n in ns:
        x=near((r+n+k)%12,c)
        while x in out:x+=12
        out.append(x)
    return sorted(out)
def compose(seed,style,secs=64,key=None,bpm=None):
    R=random.Random(zlib.crc32(seed.encode()));s=S[style];m=s['meter'];B=3 if m in(3,6) else 4;steps=B*4
    bpm=bpm or R.randint(*s['bpm']);k=R.randint(0,11) if key is None else key
    qpm=bpm if m!=6 else bpm*1.5
    n=max(4,round(secs*qpm/60/B/4));forms={4:'ABAC',5:'IAABC',6:'IAABAC',7:'IAABBAC',8:'IAABBCAC',9:'IAABBACCA',10:'IAABBAACCA'}
    form=forms.get(n) or ('IAABBAACCABB'+'AC'*20)[:n]
    pr=R.choice(s['pr']);PA=pr[0].split();PB=pr[1].split();PC=(R.choice(s['pr'])[1]).split()
    prog={'I':PA,'A':PA,'B':PB,'C':PC};lead=R.choice(s['lead']);lead2=R.choice([x for x in s['lead'] if x!=lead] or [lead]);cm=[(p,R.choice(i)) for p,i in s['comp']];bs=R.choice(s['bass'][1]);dr=R.choice(s['dr']);pad=R.choice(s['pad']) if s['pad'] else None
    P={0:(lead,-.08,.92),1:(lead2,.12,.86),2:(cm[0][1],.42,.6),3:(cm[-1][1],-.42,.55),4:(pad if pad is not None else 48,0,.42),5:(bs,0,.86),9:(s['kit'],0,.8),6:(lead,.5,.3)}
    E=[];cells=(R4 if B==4 else R6 if m==6 else R3);scale=SC[s['sc']]
    def add(t,d,ch,key,v):
        if s['swing'] and abs((t*2)%2-1)<1e-6:t+=s['swing']
        if 0<key<128:E.append((t+(R.uniform(0,.012) if ch!=9 else 0),max(.06,d),ch,int(key),max(.08,min(1,v*R.uniform(.92,1.06)))))
    # one motif pair per section letter so repeats are recognisable
    mot={}
    for L in 'ABC':
        dn=s['dens'];pool=cells[dn]
        c1=R.choice(pool);c2=R.choice(pool+cells['lo' if dn=='lo' else 'md']);
        def cont(c):
            o=[0];dirn=R.choice([1,-1])
            for _ in c[1:]:
                o.append(o[-1]+dirn*R.choice([1,1,1,2,0,-1]))
                if R.random()<.28:dirn=-dirn
            return o
        mot[L]=[(c1,cont(c1)),(c2,cont(c2)),R.choice([0,2,3,-1]),R.choice(cells['lo'])]
    def ladder(r,ns):
        cp={(r+x)%12 for x in ns};pcs=set(cp)
        for x in scale:
            if not any((x-c)%12 in(1,11) for c in cp):pcs.add(x%12)
        if 11 in ns and len(pcs)>4:pcs.discard(r);cp.discard(r)
        return [q for q in range(36,108) if (q-k)%12 in pcs],cp
    lo=s['lo'];prev=lo+R.randint(2,7)
    for pi,L in enumerate(form):
        en={'I':.45,'A':.75,'B':.9,'C':1.0}[L];last=pi==n-1;firstA=L=='A' and form.index('A')==pi
        for b in range(4):
            T0=(pi*4+b)*B;r,ns=chord(prog[L][b]);ct=voicing(r,ns,60 if lo<74 else 64,k);root=near((r+k)%12,40)
            if root<34:root+=12
            fifth=root+7
            # ---- melody
            if L!='I':
                M=mot[L];ch=1 if L=='B' else 0;(cell,con)=M[0] if b in(0,2) else M[1]
                if b==3:cell=M[3];con=[0]*len(cell)
                lad,cp=ladder(r,ns);tgt=lo+4+(3 if L=='C' else 0)+(M[2] if b==2 else 0)
                base=prev if b else tgt;base=base if lo-3<=base<=lo+14 else tgt
                i0=min(range(len(lad)),key=lambda i:abs(lad[i]-base))
                for j,((o,d),c) in enumerate(zip(cell,con)):
                    i=max(0,min(len(lad)-1,i0+c));strong=(o%2==0 if B==4 else o%1.5==0)
                    if strong or j==len(cell)-1:
                        i=min(range(len(lad)),key=lambda q:(abs(lad[q]-lad[i])+(0 if (lad[q]-k)%12 in cp else 99)))
                    x=lad[i]
                    while x>lo+17:x-=12
                    while x<lo-5:x+=12
                    v=(.78 if strong else .66)*(.9+.12*en);add(T0+o,d*.93,ch,x,v)
                    if s['echo']:add(T0+o+.75,d*.6,6,x,v*.5)
                    if L=='C' and strong and len(ns)>1:
                        y=[q for q in lad if q<x-2 and (q-k)%12 in cp]
                        if y:add(T0+o,d*.9,1 if ch==0 else 0,y[-1],v*.6)
                    prev=x
            # ---- comping
            for ci,(pt,_) in enumerate(cm):
                if ci==1 and (L=='I' or firstA):continue
                c=2+ci;v=.55*(.75+.35*en)
                up=ct+[ct[0]+12]
                if pt=='pad':
                    for x in ct:add(T0,B*.98,c,x,v*.8)
                elif pt in('arp8','arp16','arp4'):
                    st_=dict(arp8=.5,arp16=.25,arp4=1)[pt];sq=up+up[-2:0:-1] if zlib.crc32(seed.encode())&1 else up;
                    for i in range(int(B/st_)):add(T0+i*st_,st_*(1.6 if pt!='arp16' else .9),c,sq[i%len(sq)]+(12 if pt=='arp16' else 0),v*(.9 if i%4==0 else .7))
                elif pt=='strum':
                    pat=[(0,1),(1,.5),(1.5,.5),(2.5,.5),(3,1)] if B==4 else [(0,1.5),(1.5,1),(2.5,.5)]
                    for o,d in pat:
                        for i,x in enumerate(up if o%1==0 else up[::-1]):add(T0+o+i*.018,d*.9,c,x,v*(.85 if o%2==0 else .65))
                elif pt=='oom':
                    off=[1,3] if B==4 else([1,2] if m==3 else [1,2.5])
                    for o in off:
                        for x in ct:add(T0+o,.4,c,x,v*.85)
                elif pt=='skank':
                    for o in [.5,1.5,2.5,3.5]:
                        for x in ct:add(T0+o,.2,c,x+12*(ct[0]<57),v)
                elif pt=='stab':
                    for o in([0,1.5,3] if b%2==0 else [.5,2,3.5]):
                        for x in ct:add(T0+o,.35,c,x,v)
                elif pt=='scratch':
                    g='x.xx.xx.x.xx.xx.' if (b%2==0) else 'x..x.xx.x.x..xx.'
                    for i,q in enumerate(g):
                        if q=='x':
                            for x in ct[-3:]:add(T0+i/4,.12 if i%4 else .24,c,x+12*(ct[0]<57),v*(.95 if i%4==0 else .65))
                elif pt in('power','chug'):
                    rt=root+12 if root<40 else root;hits=[(0,1.4),(1.5,.9),(2.5,1.4)] if pt=='power' else [(i/2,.2) for i in range(6)]+[(3,.9)]
                    for o,d in hits:
                        for x in(rt,rt+7,rt+12):add(T0+o,d,c,x,v*.95)
                elif pt in('ostin','ostin16'):
                    q=.5 if pt=='ostin' else .25;sq=[ct[0],ct[0],ct[-1],ct[0],ct[1%len(ct)],ct[0],ct[-1],ct[1%len(ct)]]
                    for i in range(int(B/q)):add(T0+i*q,q*.8,c,sq[i%8],v*(1 if i%4==0 else .72))
                elif pt=='montuno':
                    for o,ix in[(0,0),(.5,1),(1,0),(1.5,2),(2.5,1),(3,2),(3.5,0)]:
                        x=ct[ix%len(ct)];add(T0+o,.4,c,x,v);add(T0+o,.4,c,x+12,v*.9)
                elif pt=='keys':
                    for o,d in[(0,1.4),(1.5,1),(3,.9)] if b%2==0 else [(0,2.4),(2.5,1.2)]:
                        for i,x in enumerate(ct):add(T0+o+i*.012,d,c,x,v*.8)
                elif pt=='charl':
                    for o,d in[(0,1),(1.5,.4)] if b%2==0 else [(1.5,.5),(3,.8)]:
                        for x in ct[-3:]:add(T0+o,d,c,x,v*.8)
                elif pt=='shuf':
                    for o in[0,1,2,3]:
                        for x in(ct[0],ct[-1]):add(T0+o,.55,c,x,v*.85)
                        add(T0+o+.5,.25,c,ct[1],v*.6)
                elif pt=='pluck':
                    for o,ix in([(0,0),(1,1),(1.5,2),(2.5,1),(3,2)] if B==4 else [(0,0),(1,1),(2,2)]):add(T0+o,.3,c,ct[ix%len(ct)]+12,v)
            # ---- pad
            if pad is not None and (L in'IBC' or en>.8):
                for x in ct:add(T0,B,4,x,.42*(.7+.4*en))
            # ---- bass
            bp=s['bass'][0];v=.72*(.8+.25*en);nx=near((chord(prog[L][(b+1)%4])[0]+k)%12,40)
            if not(L=='I' and b<2 and pi==0):
                def bn(o,d,x,q=1):add(T0+o,d,5,x,v*q)
                if bp=='oct8':
                    for i in range(B*2):bn(i*.5,.4,root+(12 if i%2 else 0),1 if i%2==0 else .8)
                elif bp=='root8':
                    for i in range(B*2):bn(i*.5,.42,root if i<B*2-1 or b%2==0 else fifth,1 if i%4==0 else .85)
                elif bp=='off8':
                    for i in range(B):bn(i+.5,.4,root,1)
                elif bp=='whole':bn(0,B*.95,root)
                elif bp=='drone':
                    if b%2==0:bn(0,B*2,root)
                elif bp=='soft':bn(0,1.4,root);bn(1.5,.5,root,.7);bn(2.5,1.3,fifth,.8) if B==4 else None
                elif bp=='two':
                    bn(0,.9,root);bn(2 if B==4 else 1.5,.9,fifth if fifth<50 else fifth-12)
                    if b==3 and B==4:bn(3,.8,nx+(-2 if nx>root else 2),.8)
                elif bp=='oom':bn(0,.8,root);(bn(2,.8,fifth-12 if fifth>47 else fifth) if B==4 else bn(1.5,.6,fifth-12 if fifth>47 else fifth,.8) if m==6 else None)
                elif bp=='walk':
                    w=[root,root+ns[1],fifth,(nx+1 if nx>root else nx-1) if abs(nx-root)>2 else root+9]
                    for i in range(4):bn(i,.85,w[i],1 if i%2==0 else .9)
                elif bp=='funk':
                    for o,d,x in[(0,.4,0),(.75,.2,0),(1.5,.3,12),(2.25,.2,10),(2.5,.4,7),(3.25,.2,10),(3.5,.4,12)]:bn(o,d,root+x)
                elif bp=='tumbao':bn(0,.9,root,.8) if b%2==0 else None;bn(1.5,1,fifth);bn(3,.9,root+12)
                elif bp=='bossa':
                    for o,x in[(0,root),(1.5,fifth),(2,fifth),(3.5,root)]:bn(o,.5 if o%1 else 1.3,x)
                elif bp=='reggae':
                    for o,d,x in[(0,.6,root),(1,.4,root),(1.5,.4,fifth),(2.5,.9,root)]:bn(o,d,x)
                elif bp=='sub':bn(0,1.3,root);bn(1.75,.7,root,.8);bn(2.5,1.4,fifth-12 if fifth>46 else fifth,.9)
                elif bp=='march':bn(0,1.8,root);bn(2,.9,fifth-12 if fifth>47 else fifth);bn(3,.9,root)
                elif bp=='gallop':
                    for i in range(4):bn(i,.4,root);bn(i+.5,.2,root,.7);bn(i+.75,.2,root,.75)
            # ---- drums
            g=D[dr];lv=0 if (pi==0 and L=='I') else 1
            for note,p in g.items():
                if L=='I' and note in(SN,CL,OH):continue
                for i,q in enumerate(p[:steps]):
                    if q in'xo' and (lv or note in(K,HH,SK,TB,RD,TL)):add(T0+i/4,.2,9,note,(.82 if q=='x' else .42)*(.8+.2*en)*(.62 if note in(HH,OH,RD,SK,TB,CB) else 1))
            if g and b==3 and L!='I' and B==4 and s['kit']!=40:
                for i,q in enumerate(R.choice([(SN,SN,TH,TL),(TH,TH,TM,TL),(SN,TH,TM,TL)])):add(T0+3+i/4,.2,9,q,.5+.1*i)
            if g and b==0 and pi and L in'BC' and dr not in('soft','bossa','salsa','cumbia','afro','jig','sleigh'):add(T0,1,9,CR,.6)
    return E,P,n*4*B*60/qpm,qpm,s['rev']
def ir(sec,seed=1):
    g=np.random.default_rng(seed);n=int(sec*SR);t=np.arange(n)/SR;x=g.standard_normal((n,2))*np.exp(-t*6.2/sec)[:,None];x=sosfilt(butter(2,[180,5200],'band',fs=SR,output='sos'),x,axis=0);x[:int(.012*SR)]=0;return x/np.sqrt((x**2).sum(0))
IR=ir(1.9);HP=butter(1,220,'high',fs=SR,output='sos');HPB=butter(1,60,'high',fs=SR,output='sos')
def render(seed,style,out,secs=64,key=None,bpm=None,kb=80):
    E,P,L,qpm,rev=compose(seed,style,secs,key,bpm);N=int(L*SR);tail=int(3.5*SR);dry=np.zeros((N+tail,2));send=np.zeros((N+tail,2))
    # every part is rendered alone and set to a target loudness, so the tune always sits on top
    TG={0:1,1:.95,2:.5,3:.36,4:.3,5:.62,6:.2,9:.66};SD={0:1,1:1,2:.9,3:1,4:1.1,5:.05,6:1.4,9:.16}
    if style in('techno','trance','house','dnb','metal'):TG[9]=.85;TG[5]=.75
    for ch in TG:
        ev=[]
        for t,d,c,k,v in E:
            if c==ch:a=int(t*60/qpm*SR);ev.append((a,1,0 if c!=9 else 9,k,v));ev.append((a+int(d*60/qpm*SR),0,0 if c!=9 else 9,k,0))
        if not ev:continue
        ev.sort();f='/tmp/ch_%d'%os.getpid();p,pan,vol=P[ch]
        with open(f+'.txt','w') as h:
            h.write('P %d 0 %d %f 1\n'%(9 if ch==9 else 0,p,.5+pan/2))
            for e in ev:h.write('%d %d %d %d %f\n'%e)
        subprocess.run([HERE+'/synth',HERE+'/GeneralUser-GS.sf2',f+'.txt',f+'.f32',str(N+tail)],check=True);x=np.fromfile(f+'.f32',np.float32).reshape(-1,2).astype(np.float64);os.remove(f+'.txt');os.remove(f+'.f32')
        w=sosfilt(HP if ch!=5 else HPB,x.mean(1));w=w[:len(w)//4410*4410].reshape(-1,4410);e=np.sqrt((w**2).mean(1));e=e[e>e.max()*.06];x*=.12*TG[ch]/max(1e-5,np.sqrt((e**2).mean()))
        dry+=x;send+=x*SD[ch]
    w=np.stack([fftconvolve(send[:,c],IR[:,c]) for c in(0,1)],1)[:N+tail];x=dry+w*rev*1.5
    y=x[:N].copy();y[:tail]+=x[N:N+tail]
    y-=y.mean(0);rms=np.sqrt((y**2).mean());y*=.15/max(rms,1e-6);y=np.tanh(y*1.1)/1.1;pk=abs(y).max();y=y*min(1,.94/pk)
    raw=(y*32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','2','-i','-','-codec:a','libmp3lame','-b:a','%dk'%kb,'-joint_stereo','1','-map_metadata','-1',out],input=raw,check=True)
    return L,rms,pk,qpm
if __name__=='__main__':
    os.makedirs('demo',exist_ok=True)
    for s in S:
        for tk in S[s]['dr']:assert tk in D,tk
        L,r,p,q=render('demo-'+s,s,'demo/%s.mp3'%s,24);print(s,round(L,1),'rms %.3f pk %.2f bpm %d'%(r,p,q))
