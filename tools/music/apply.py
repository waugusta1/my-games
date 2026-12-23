import re,os,json
os.chdir('/home/claude/my-games')
CLS={}
for n in 'infinite_peace study_and_relax river_meditation kalimba_relaxation_music lonely_mountain forest_night night_vigil midnight_in_the_green_house shining_stars pond aquarium coy_koi a_place_i_call_home slice_of_life peaceful_days travelers_notebook magic_in_the_garden bonfire brewing_potions mysterious_lights space_ambience winter the_abyss deep_tones aquatic_city_vanished neptunian_princess the_lagoon'.split():CLS[n]='c'
for n in 'take_the_ride rush gotta_keep_on_movin action_strike epic_boss_battle battle_ready strength_of_the_titans city_run'.split():CLS[n]='x'
SM=dict(calm='c',night='c',cozy='c',menu='c',ocean='c',deep='c',boss='x',race='x',storm='x',voidrun='x')
T=[f[:-4] for f in os.listdir('music') if f.endswith('.mp3')];NEAR=dict(c='cmx',m='mcx',x='xmc')
SKIP={('bramblewatch','winter'):r"mus:\['$",('codered','rush'):r"music\($",('huellitas','aquarium'):'NO',('saltwake','rush'):r"music\([^)]*$",('rarepull','circuit'):None}
THEME=dict(deepline='save.snd',lantern='save.snd',keyhole='save.snd',deuce='save.snd',petarena='S.sound',extrainnings='S&&S.sound!==0',redwire='S.opt.mus>0',bloombattle='MG',frogfeast='MG',neonstrike='MG',orbitduel='MG')
def dist(names,mood,tr):
    """give every requested name/style a track of the right mood, and leave no track unused"""
    M={};by={d:[t for t,x in tr if x==d] for d in 'cmx'};cnt={}
    for n in names:
        d=mood(n);pool=next(by[k] for k in NEAR[d] if by[k]);i=cnt.get(d,0);cnt[d]=i+1;M[n]=[pool[i%len(pool)]]
    for t,d in tr:
        if any(t in v for v in M.values()) or not M:continue
        for k in NEAR[d]:
            c=[n for n in names if mood(n)==k]
            if c:M[min(c,key=lambda n:len(M[n]))].append(t);break
    return M
rep=[]
for l in open('/home/claude/mus/spec2.txt'):
    p=l.split();g=p[0];f=g+'.html';s=open(f,encoding='utf-8',newline='').read()
    tr=[(t,CLS.get(t,'m')) for t in p[1].split('+') if t!='-']+[('g/%s-%d'%(g,i+1),t[0]) for i,t in enumerate(p[2:])]
    if g in THEME:
        t=tr[0][0];s=re.sub(r'<script>/\*mg-theme\*/.*?</script>\n?','',s,flags=re.S)
        js='''<script>/*mg-theme*/(function(){var a=null,go=0,K='mg_mus_off_%s';window.MG_MUS=function(v){try{if(v===undefined)return localStorage.getItem(K)!=='1';localStorage.setItem(K,v?'0':'1');}catch(e){return true;}return v;};
function on(){try{return !!(%s);}catch(e){return true;}}
function tick(){if(!go)return;var w=on()&&!document.hidden;if(w){if(!a){a=new Audio('music/%s.mp3');a.loop=true;a.volume=.2;}if(a.paused){var p=a.play();if(p&&p.catch)p.catch(function(){});}}else if(a&&!a.paused)a.pause();}
['pointerdown','keydown'].forEach(function(e){addEventListener(e,function(){go=1;tick();},{capture:true,passive:true});});document.addEventListener('visibilitychange',tick);addEventListener('pagehide',function(){if(a)a.pause();});setInterval(tick,500);
var b=document.getElementById('mgMus');if(b){var d=function(){b.textContent=MG_MUS()?'Music on':'Music off';};d();b.addEventListener('click',function(){MG_MUS(!MG_MUS());d();tick();});}})();</script>
'''%(g,'MG_MUS()' if THEME[g]=='MG' else THEME[g],t)
        if THEME[g]=='MG' and 'id="mgMus"' not in s:
            s,n=re.subn(r'(<button class="btn" id="go">[^<]*</button>)',r'\1<button class="btn ghost" id="mgMus">Music on</button>',s,count=1);assert n==1
            s=s.replace('\U0001F465 ','').replace('\U0001F916 ','')
        j=s.rfind('</body>');j=len(s) if j<0 else j;s=s[:j]+js+s[j:]
        rep.append((g,'theme',t))
    else:
        m=re.search(r'const TRK=\{.*?\]\};',s,flags=re.S)
        if m:
            old=m.group(0);keys=re.findall(r"([a-z]+):\[",old);rest=s.replace(old,'')
            used=set()
            for x in re.findall(r"(?:\.music|\bmusic)\(([^;{}]{1,200}?)\)[;,}]",rest):used|={w for w in re.findall(r"'([a-z]+)'",x) if w in keys}
            used|={w for w in re.findall(r"mus(?:ic)?:'([a-z]+)'",rest) if w in keys}
            if not used:used=set(keys)
            md=lambda n:SM.get(n,'m');A=dist(sorted(used),md,tr);B=dist([k for k in keys if k not in used],md,tr);A.update({k:v for k,v in B.items() if k not in A})
            s=s.replace(old,'const TRK='+json.dumps({k:A[k] for k in keys},separators=(',',':')).replace('"',"'")+';');rep.append((g,{k:A[k] for k in sorted(used)}))
        else:
            pat=re.compile(r"(['\"/])("+'|'.join(sorted(T,key=len,reverse=True))+r")(?=(\.mp3)?['\"])")
            def ok(x):
                n=x.group(2);r=SKIP.get((g,n),0)
                if x.group(1)=='"' and g=='rarepull':return False
                if r=='NO':return False
                if r:return bool(re.search(r,s[max(0,x.start()-40):x.start()+1]))
                return True
            names=sorted({x.group(2) for x in pat.finditer(s) if ok(x)})
            if not names:rep.append((g,'!!! no names'));continue
            own={t for t,_ in tr};M=dist(names,lambda n:CLS.get(n,'m'),tr)
            for t in own&set(names):
                for n in M:
                    if t in M[n] and n!=t and len(M[n])>1:M[n].remove(t)
            cnt={}
            def sub(x):
                if not ok(x):return x.group(0)
                n=x.group(2);i=cnt.get(n,0);cnt[n]=i+1;return x.group(1)+M[n][i%len(M[n])]
            occ={}
            for x in pat.finditer(s):
                if ok(x):occ[x.group(2)]=occ.get(x.group(2),0)+1
            multi=[n for n in M if len(M[n])>occ[n]]
            for n in multi:
                L='['+','.join("'%s'"%t for t in M[n])+'][MGT%%%d]'%len(M[n])
                def lit(x):
                    if not ok(re.match(pat,s[x.start(3)-1:]) and next(y for y in pat.finditer(s) if y.start(2)==x.start(3))):return x.group(0)
                    return ("'music/'+%s+'.mp3'"%L) if x.group(2) else L
                s=re.sub(r"(['\"])(music/)?("+n+r")(\.mp3)?\1",lit,s)
                M.pop(n);names.remove(n)
            if multi:
                s=re.sub(r'(<script>/\*mg-fit\*/.*?</script>)',lambda q:q.group(1)+'<script>/*mg-tune*/window.MGT=Math.floor(Math.random()*12);</script>',s,count=1,flags=re.S)
            cnt.clear()
            if multi:
                s=re.sub(r"(\[[^\[\]]*\]\[MGT%\d\])|(['\"/])("+('|'.join(sorted(M,key=len,reverse=True)) or 'zzzz')+r")(?=(\.mp3)?['\"])",lambda x:x.group(0) if x.group(1) else x.group(2)+M[x.group(3)][0],s)
            else:s=pat.sub(sub,s)
            play={t for t,_ in tr if t in s};rep.append((g,M,'MISSING',own-play) if own-play else (g,M))
    if g!='x':open(f,'w',encoding='utf-8',newline='').write(s)
for r in rep:print(*r)
