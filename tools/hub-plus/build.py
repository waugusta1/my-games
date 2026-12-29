#!/usr/bin/env python3
"""Put hub-plus.css, pets.js and hub-plus.js into index.html, between the hub-plus marks. Run from the repo root."""
import re
R='tools/hub-plus/';rd=lambda n:open(R+n,encoding='utf-8').read().strip()
s=open('index.html',encoding='utf-8',newline='').read()
s=re.sub(r'<!--hub-plus-->.*?<!--/hub-plus-->\n?','',s,flags=re.S)
b='<!--hub-plus--><style>\n'+rd('hub-plus.css')+'\n'+rd('hub-more.css')+'\n</style><script>\nconst PetArt=(function(){\n'+rd('pets.js')+'\nreturn drawPet;})();\n'+rd('hub-plus.js')+'\n'+rd('hub-more.js')+'\n'+rd('dev-more.js')+'\n</script><!--/hub-plus-->\n'
i=s.rindex('</body>');s=s[:i]+b+s[i:]
open('index.html','w',encoding='utf-8',newline='').write(s);print('ok',len(b))
