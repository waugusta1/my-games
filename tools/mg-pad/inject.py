#!/usr/bin/env python3
"""Adds Xbox controller support. Usage: python3 tools/mg-pad/inject.py [ids...]  (safe to run again)
Pastes mg-pad.js right after the mg-fit script and that game's block from cfg.txt near the end of the page.
A block that starts with  @after <text>  is put right after that exact text instead (for games whose state lives in a closure)."""
import re, sys, os, glob
R = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(R))
SKIP = {'lastlight-pc'}
eng = open(R + '/mg-pad.js').read().strip()
cfg = {}
for part in re.split(r'^=== ', open(R + '/cfg.txt').read(), flags=re.M)[1:]:
    h, b = part.split('\n', 1)
    for i in h.split(): cfg[i] = b.strip()
ids = sys.argv[1:] or [os.path.basename(f)[:-5] for f in sorted(glob.glob(ROOT + '/*.html'))]
for g in ids:
    if g in SKIP: continue
    p = f'{ROOT}/{g}.html'; s = open(p, encoding='utf-8', newline='').read(); s0 = s
    s = re.sub(r'\n?<script>/\*mg-pad\*/.*?</script>', '', s, flags=re.S)
    s = re.sub(r'<script>/\*mg-pad-cfg\*/.*?</script>\n?', '', s, flags=re.S)
    s = re.sub(r'\n?/\*mg-pad-cfg\*/.*?/\*mg-pad-cfg-end\*/\n?', '', s, flags=re.S)
    m = re.search(r'<script>/\*mg-fit\*/.*?</script>', s, re.S) or re.search(r'<meta[^>]+name=["\']viewport["\'][^>]*>', s)
    if not m: print('NO SPOT', g); continue
    s = s[:m.end()] + '\n<script>/*mg-pad*/' + eng + '</script>' + s[m.end():]
    c = cfg.get(g, '')
    if c:
        a = re.match(r'@after (.*)\n', c)
        mb = re.search(r'<script>\s*__boot\(function\(\)\{', s)
        if a:
            t = a.group(1); c = c[a.end():]
            if s.count(t) != 1: print('ANCHOR x%d' % s.count(t), g, t)
            j = s.find(t)
            if j < 0: continue
            j += len(t); s = s[:j] + '\n/*mg-pad-cfg*/' + c + '\n/*mg-pad-cfg-end*/\n' + s[j:]
        elif mb:
            j = s.find('});</script>', mb.end()); k = s.rfind('})();', mb.end(), j)
            if k > 0 and re.sub(r'/\*mg-keys-cfg\*/.*?/\*mg-keys-cfg-end\*/', '', s[k+5:j], flags=re.S).strip() == '': j = k
            s = s[:j] + '\n/*mg-pad-cfg*/' + c + '\n/*mg-pad-cfg-end*/\n' + s[j:]
        else:
            j = s.rfind('</body>'); j = len(s) if j < 0 else j
            s = s[:j] + '<script>/*mg-pad-cfg*/' + c + '</script>\n' + s[j:]
    if s != s0: open(p, 'w', encoding='utf-8', newline='').write(s)
    if not c: print('no map:', g)
