"""Find every fixed line of dialogue in coralheat.html -> lines.json [[speaker, text], ...]"""
import re, json, sys
s = open(sys.argv[1], encoding='utf8').read()
KEYS = "nico|rosa|dex|vince|shaw|marisol|king|thug|radio|cop|fare|guard|racer|boss"
LIT = r"'(?:[^'\\]|\\.)*'"
out = []


def unq(t):
    return t[1:-1].replace("\\'", "'")


def expr_end(i):
    """index of the ']' closing the [key, expr] pair starting before i"""
    d = 0; q = None; j = i
    while j < len(s):
        ch = s[j]
        if q:
            if ch == '\\': j += 2; continue
            if ch == q: q = None
        elif ch in "'\"`": q = ch
        elif ch in '([{': d += 1
        elif ch in ')]}':
            if d == 0: return j
            d -= 1
        j += 1
    return j


for m in re.finditer(r"\[\s*'(" + KEYS + r")'\s*,", s):
    k = m.group(1); e = s[m.end():expr_end(m.end())]
    if k == 'fare':
        for place in ['Ocean Drive', 'the port', 'downtown', 'Little Havana', 'the beach']:
            out.append([k, f'Take me to {place}, please.'])
        for t in re.findall(LIT, e):
            t = unq(t)
            if t[0].isupper() and not t.startswith('Take me') and t not in ['Ocean Drive', 'Little Havana']:
                out.append([k, t])
        continue
    if '+' in re.sub(LIT, '', e) or '`' in e:
        print('skip dynamic', k, e[:80]); continue
    for t in re.findall(LIT, e):
        out.append([k, unq(t)])
c = s[s.find('const CALLS='):]; c = c[:c.find('};') + 2]
for k, arr in re.findall(r"(\w+):\[((?:'(?:[^'\\]|\\.)*',?)+)\]", c):
    for t in re.findall(LIT, arr):
        out.append([k, unq(t)])
seen = set(); res = []
for k, t in out:
    if (k, t) in seen or t.startswith('#') or t.lower() == 'radio': continue
    seen.add((k, t)); res.append([k, t])
json.dump(res, open(sys.argv[2], 'w'), ensure_ascii=False, indent=0)
print(len(res), 'lines')
