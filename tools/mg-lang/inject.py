#!/usr/bin/env python3
"""Paste mg-lang.js into every page, before all other scripts. Run from the repo root (safe to run again)."""
import glob, re, sys
have = ' '.join(sorted(f[8:-3] for f in glob.glob('lang/es-*.js')))
js = '<script>' + open('tools/mg-lang/mg-lang.js', encoding='utf-8').read().strip().replace('/*HAVE*/', have) + '</script>'
for f in sys.argv[1:] or sorted(glob.glob('*.html')):
    if f == 'lastlight-pc.html': continue
    s = open(f, encoding='utf-8', newline='').read()
    s = re.sub(r'<script>/\*mg-lang\*/.*?</script>(?=<script>/\*mg-lang-end)?', '', s, flags=re.S) if '/*mg-lang*/' in s else s
    m = re.search(r'<script>/\*mg-fit\*/.*?</script>', s, flags=re.S) or re.search(r'<meta[^>]+name=["\']viewport["\'][^>]*>', s)
    if not m: print('skipped', f); continue
    s = s[:m.end()] + js + s[m.end():]
    open(f, 'w', encoding='utf-8', newline='').write(s)
