#!/usr/bin/env python3
"""Paste mg-scroll.js into every game that has a scrolling list, right after the mg-fit script.
Run from the repo root: python3 tools/mg-scroll/inject.py [file.html ...]   (safe to run again)"""
import glob, re, sys
SKIP = {'lastlight-pc.html', 'index.html'}
js = '<script>' + open('tools/mg-scroll/mg-scroll.js').read().strip() + '</script>'
for f in sys.argv[1:] or sorted(glob.glob('*.html')):
    if f in SKIP: continue
    s = open(f, encoding='utf-8', newline='').read()
    s0 = s
    s = re.sub(r'<script>/\*mg-scroll\*/.*?</script>', '', s, flags=re.S)
    if not re.search(r'overflow(-[xy])?: ?(auto|scroll)|overflow: ?hidden auto', s): continue
    m = re.search(r'<script>/\*mg-fit\*/.*?</script>', s, flags=re.S)
    if not m: print('no mg-fit:', f); continue
    s = s[:m.end()] + js + s[m.end():]
    if s != s0: open(f, 'w', encoding='utf-8', newline='').write(s); print('ok', f)
