"""Puts src/h3.css and src/h3.js into skindeep.html (between the h3 markers) and fills in the name of the heads file."""
import re,glob,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');os.chdir(R)
p='skindeep.html';s=open(p,encoding='utf8').read();d='tools/skindeep-heads/src/'
css=open(d+'h3.css').read();js=open(d+'h3.js').read()
b=os.path.basename(glob.glob('assets/skindeep/heads-*.bin')[0]);js=js.replace('heads-HASH.bin',b)
def put(s,a,z,body,before):
    blk=a+'\n'+body+z
    if a in s: i=s.index(a);j=s.index(z,i)+len(z);return s[:i]+blk+s[j:]
    i=s.rindex(before);return s[:i]+blk+'\n'+s[i:]
s=put(s,'<style id="h3css">','</style><!--h3css-->',css,'</head><body>\n<canvas id="cv">')
s=put(s,'<script id="h3js">',"</script><!--h3js-->",js,'</body>')
open(p,'w',encoding='utf8').write(s);print('ok',b)
