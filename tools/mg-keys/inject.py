#!/usr/bin/env python3
"""Adds the keyboard layer to games. Usage: python3 tools/mg-keys/inject.py [game ids...]
Puts mg-keys.js right after the mg-fit script (or the viewport meta) and cfg/<id>.js just before </body>.
Safe to run again: old blocks are replaced."""
import re, sys, os, subprocess
R = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(R))
eng = open(os.path.join(R, 'mg-keys.js')).read().strip()
GAMES = open(os.path.join(R, 'games.txt')).read().split()
ids = sys.argv[1:] or GAMES
for gid in ids:
    p = os.path.join(ROOT, gid + '.html'); s = open(p).read()
    s = re.sub(r'<script>/\*mg-keys\*/.*?</script>\n?', '', s, flags=re.S)
    s = re.sub(r'<script>/\*mg-keys-cfg\*/.*?</script>\n?', '', s, flags=re.S)
    s = re.sub(r'\n?/\*mg-keys-cfg\*/.*?/\*mg-keys-cfg-end\*/\n?', '\n', s, flags=re.S)
    blk = '<script>/*mg-keys*/' + eng + '</script>\n'
    m = re.search(r'<script>/\*mg-fit\*/.*?</script>\n?', s, re.S)
    if m: i = m.end()
    else:
        m = re.search(r'<meta[^>]+name=["\']viewport["\'][^>]*>\n?', s); i = m.end()
    if not s[i-1:i] == '\n': blk = '\n' + blk
    s = s[:i] + blk + s[i:]
    cp = os.path.join(R, 'cfg', gid + '.js')
    cfg = open(cp).read().strip() if os.path.exists(cp) else ''
    cfg = re.sub(r'^@include (\S+)$', lambda m: open(os.path.join(R, 'cfg', m.group(1))).read().strip(), cfg, flags=re.M)
    mb = re.search(r'<script>\s*__boot\(function\(\)\{', s)
    if cfg and mb:
        # game code lives inside __boot(function(){...}); put the config inside it so it can see the game
        j = s.find('});</script>', mb.end())
        k = s.rfind('})();', mb.end(), j)
        if k > 0 and s[k+5:j].strip() == '': j = k   # game code is in one more (function(){...})() inside
        s = s[:j] + '\n/*mg-keys-cfg*/' + cfg + '\n/*mg-keys-cfg-end*/\n' + s[j:]
    elif cfg:
        j = s.rfind('</body>')
        if j < 0: j = len(s)
        s = s[:j] + '<script>/*mg-keys-cfg*/' + cfg + '</script>\n' + s[j:]
    open(p, 'w').write(s)
    print('ok', gid, 'cfg' if cfg else '')
