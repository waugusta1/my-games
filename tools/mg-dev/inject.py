#!/usr/bin/env python3
"""Paste mg-dev.js into every game, right before the mg-fit script so it runs before the game itself.
Run from the repo root: python3 tools/mg-dev/inject.py [file.html ...]   (safe to run again)"""
import glob, re, sys
SKIP = {'lastlight-pc.html', 'index.html'}
js = '<script>' + open('tools/mg-dev/mg-dev.js').read().strip() + '</script>'
for f in sys.argv[1:] or sorted(glob.glob('*.html')):
    if f in SKIP: continue
    s = open(f, encoding='utf-8', newline='').read()
    s0 = s
    s = re.sub(r'<script>/\*mg-dev\*/.*?</script>', '', s, flags=re.S)
    m = re.search(r'<script>/\*mg-fit\*/.*?</script>', s, flags=re.S)
    if not m: print('no mg-fit:', f); continue
    s = s[:m.start()] + js + s[m.start():]
    if s != s0: open(f, 'w', encoding='utf-8', newline='').write(s); print('ok', f)
