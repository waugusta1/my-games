"""MakeHuman (CC0) body for the Coral Heat people.

Loads the MakeHuman hm08 base mesh, applies the CC0 macro targets (sex, ethnic mix, muscle,
weight, proportions), places the CC0 Mixamo-named rig from MPFB2 on it, folds finger and
twist bones into our 21-bone skeleton and poses the arms to exactly 45 degrees down (the rest
pose our animations expect). Output units: metres, +Y up, +Z forward, +X = the character's left.

Data: MH = makehuman/data from github.com/makehumancommunity/makehuman (CC0 assets)
      MPFB = src/mpfb/data from github.com/makehumancommunity/mpfb2 (CC0 rigs and weights)
"""
import os, json, re
import numpy as np

F = np.float32
MH = os.environ.get('MHDATA', '/home/claude/makehumancommunity/makehuman/makehuman/data')
MPFB = os.environ.get('MPFBDATA', '/home/claude/mpfb2/src/mpfb/data')


def load_obj(path):
    V, VT, faces, fuv, fgrp = [], [], [], [], []
    g = None
    for ln in open(path):
        if ln.startswith('v '):
            V.append([float(x) for x in ln.split()[1:4]])
        elif ln.startswith('vt '):
            VT.append([float(x) for x in ln.split()[1:3]])
        elif ln.startswith('g '):
            g = ln.split()[1]
        elif ln.startswith('f '):
            idx = [p.split('/') for p in ln.split()[1:]]
            faces.append([int(a[0]) - 1 for a in idx])
            fuv.append([int(a[1]) - 1 if len(a) > 1 and a[1] else -1 for a in idx])
            fgrp.append(g)
    return np.array(V, np.float64), np.array(VT, np.float64), faces, fuv, fgrp


def load_target(path):
    d = []
    for ln in open(path):
        if ln[0] in '#\n':
            continue
        a = ln.split()
        if len(a) == 4:
            d.append((int(a[0]), float(a[1]), float(a[2]), float(a[3])))
    if not d:
        return None
    a = np.array(d)
    return a[:, 0].astype(int), a[:, 1:]


# our skeleton (same names and parents as body.py)
OURS = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'HeadTop_End']
for _s in ('Left', 'Right'):
    OURS += [_s + n for n in ('Shoulder', 'Arm', 'ForeArm', 'Hand', 'Hand_End', 'UpLeg', 'Leg', 'Foot', 'ToeBase', 'Toe_End')]
PARENT = {'Hips': None, 'Spine': 'Hips', 'Spine1': 'Spine', 'Spine2': 'Spine1', 'Neck': 'Spine2', 'Head': 'Neck', 'HeadTop_End': 'Head'}
for _s in ('Left', 'Right'):
    PARENT.update({_s + 'Shoulder': 'Spine2', _s + 'Arm': _s + 'Shoulder', _s + 'ForeArm': _s + 'Arm', _s + 'Hand': _s + 'ForeArm', _s + 'Hand_End': _s + 'Hand',
                   _s + 'UpLeg': 'Hips', _s + 'Leg': _s + 'UpLeg', _s + 'Foot': _s + 'Leg', _s + 'ToeBase': _s + 'Foot', _s + 'Toe_End': _s + 'ToeBase'})
# order the list so parents come first (body.py order)
ORDER = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'HeadTop_End']
for _s in ('Left', 'Right'):
    ORDER += [_s + 'Shoulder', _s + 'Arm', _s + 'ForeArm', _s + 'Hand', _s + 'Hand_End', _s + 'UpLeg', _s + 'Leg', _s + 'Foot', _s + 'ToeBase', _s + 'Toe_End']


def our_bone(mx):
    n = mx.split(':')[-1]
    m = re.match(r'(Left|Right)Hand(Thumb|Index|Middle|Ring|Pinky)\d', n)
    if m:
        return m.group(1) + 'Hand'
    return n if n in PARENT else None


SEX = {
    # ethnic mix and build; Coral City is a mixed Latin city
    'm': dict(gender=1.0, race=dict(caucasian=0.45, african=0.25, asian=0.30), muscle=0.62, weight=0.5, prop=0.7, height=0.55),
    'f': dict(gender=0.0, race=dict(caucasian=0.45, african=0.25, asian=0.30), muscle=0.5, weight=0.52, prop=0.75, height=0.55),
}


def macro_targets(o):
    """the same weighting MakeHuman's macro modifiers use, for a young adult (age 25)"""
    g = o['gender']; gw = {'male': g, 'female': 1 - g}
    mu = o['muscle']; we = o['weight']
    mw = {'minmuscle': max(0, 1 - mu * 2), 'averagemuscle': 1 - abs(mu - .5) * 2, 'maxmuscle': max(0, mu * 2 - 1)}
    ww = {'minweight': max(0, 1 - we * 2), 'averageweight': 1 - abs(we - .5) * 2, 'maxweight': max(0, we * 2 - 1)}
    T = {}
    for gn, gv in gw.items():
        if gv <= 0:
            continue
        for r, rv in o['race'].items():
            T[f'macrodetails/{r}-{gn}-young.target'] = T.get(f'macrodetails/{r}-{gn}-young.target', 0) + rv * gv
        for mn, mv in mw.items():
            for wn, wv in ww.items():
                w = gv * mv * wv
                if w <= 0:
                    continue
                T[f'macrodetails/universal-{gn}-young-{mn}-{wn}.target'] = w
                h = o['height']
                if h > .5:
                    T[f'macrodetails/height/{gn}-young-{mn}-{wn}-maxheight.target'] = w * (h - .5) * 2
                elif h < .5:
                    T[f'macrodetails/height/{gn}-young-{mn}-{wn}-minheight.target'] = w * (.5 - h) * 2
                pp = o['prop']
                if pp > .5:
                    T[f'macrodetails/proportions/{gn}-young-{mn}-{wn}-idealproportions.target'] = w * (pp - .5) * 2
    return T


def build_body(sex):
    o = SEX[sex]
    V, VT, faces, fuv, fgrp = load_obj(f'{MH}/3dobjs/base.obj')
    V0 = V.copy()
    for t, w in macro_targets(o).items():
        p = f'{MH}/targets/{t}'
        if not os.path.exists(p):
            print('missing target', t); continue
        r = load_target(p)
        if r is None:
            continue
        idx, d = r
        V[idx] += d * w
    # groups -> vertex sets
    groups = {}
    for f, g in zip(faces, fgrp):
        groups.setdefault(g, set()).update(f)
    groups = {k: np.array(sorted(v)) for k, v in groups.items()}

    # rig
    rig = json.load(open(f'{MPFB}/rigs/standard/rig.mixamo.json'))['bones']

    def jpos(spec):
        st = spec['strategy']
        if st == 'CUBE':
            return V[groups[spec['cube_name']]].mean(0)
        if st in ('MEAN', 'VERTEX'):
            vi = spec.get('vertex_indices') or [spec.get('vertex_index')]
            return V[np.array(vi)].mean(0)
        if st == 'XYZ':
            return V[[spec['x'], spec['y'], spec['z']], [0, 1, 2]]
        raise ValueError(st)
    heads = {k: jpos(b['head']) for k, b in rig.items()}
    tails = {k: jpos(b['tail']) for k, b in rig.items()}

    # weights -> our bones
    W = json.load(open(f'{MPFB}/rigs/standard/weights.mixamo.json'))['weights']
    nb = len(ORDER)
    Wm = np.zeros((len(V), nb))
    for mx, lst in W.items():
        ob = our_bone(mx)
        if ob is None:
            print('unmapped bone', mx); continue
        a = np.array(lst)
        Wm[a[:, 0].astype(int), ORDER.index(ob)] += a[:, 1]

    sw = Wm.sum(1, keepdims=True)
    Wm = np.where(sw > 0, Wm / np.maximum(sw, 1e-9), 0)
    # units, ground
    S = 0.1
    V = V * S
    for k in heads:
        heads[k] = heads[k] * S; tails[k] = tails[k] * S
    body_idx = groups['body']
    y0 = V[body_idx, 1].min()
    V[:, 1] -= y0
    for k in heads:
        heads[k][1] -= y0; tails[k][1] -= y0

    P = {}
    for k in rig:
        n = k.split(':')[-1]
        if n in PARENT:
            P[n] = heads[k].copy()
    P['HeadTop_End'] = tails['mixamorig:Head'].copy()
    for s in ('Left', 'Right'):
        P[s + 'Hand_End'] = tails[f'mixamorig:{s}HandMiddle3'].copy()
        P[s + 'Toe_End'] = tails[f'mixamorig:{s}ToeBase'].copy()

    # arms to exactly 45 degrees below horizontal (in the frontal plane), straight elbows
    for s, sg in (('Left', 1), ('Right', -1)):
        sh = P[s + 'Arm']
        bones = [ORDER.index(s + n) for n in ('Arm', 'ForeArm', 'Hand')]
        w = Wm[:, bones].sum(1)
        # 1) straighten the elbow: rotate forearm+hand about the elbow onto the upper-arm line
        el = P[s + 'ForeArm']; wr = P[s + 'Hand']
        u = el - sh; u /= np.linalg.norm(u)
        f_ = wr - el; L2 = np.linalg.norm(f_)
        R1 = rot_between(f_ / L2, u)
        wf = Wm[:, [ORDER.index(s + 'ForeArm'), ORDER.index(s + 'Hand')]].sum(1)
        V = lbs(V, wf, R1, el)
        for n in ('Hand', 'Hand_End'):
            P[s + n] = (R1 @ (P[s + n] - el)) + el
        # 2) whole arm about the shoulder
        d = P[s + 'Hand'] - sh
        cur = np.array([d[0], d[1], 0.0]); cur /= np.linalg.norm(cur)
        want = np.array([sg * np.cos(np.radians(45)), -np.sin(np.radians(45)), 0.0])
        # also remove any forward/back swing so the arm lies in the frontal plane
        d3 = d / np.linalg.norm(d)
        R2 = rot_between(d3, want)
        V = lbs(V, w, R2, sh)
        for n in ('ForeArm', 'Hand', 'Hand_End'):
            P[s + n] = (R2 @ (P[s + n] - sh)) + sh
    # legs straight down (feet under the hips), like the old rest pose
    for s, sg in (('Left', 1), ('Right', -1)):
        hp = P[s + 'UpLeg']
        bones = [ORDER.index(s + n) for n in ('UpLeg', 'Leg', 'Foot', 'ToeBase')]
        w = Wm[:, bones].sum(1)
        d = P[s + 'Foot'] - hp
        want = np.array([sg * 0.006, d[1], 0.0]); want[2] = d[2]
        R = rot_between(np.array([d[0], d[1], 0.0]), np.array([want[0], want[1], 0.0]))
        V = lbs(V, w, R, hp)
        for n in ('Leg', 'Foot', 'ToeBase', 'Toe_End'):
            P[s + n] = (R @ (P[s + n] - hp)) + hp
    g0 = V[body_idx, 1].min()
    V[:, 1] -= g0
    for k in P:
        P[k] = P[k] - np.array([0, g0, 0])
    # foot bones: keep MH positions
    return dict(V=V, V0=V0 * S, VT=VT, faces=faces, fuv=fuv, fgrp=fgrp, groups=groups, P=P, W=Wm, sex=sex)


def rot_between(a, b):
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b)
    v = np.cross(a, b); c = float(np.dot(a, b))
    if np.linalg.norm(v) < 1e-9:
        return np.eye(3)
    vx = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + vx + vx @ vx * (1 / (1 + c))


def lbs(V, w, R, c):
    w = np.clip(w, 0, 1)[:, None]
    return V * (1 - w) + ((V - c) @ R.T + c) * w


def tri_faces(faces, keep):
    """quads/polys -> triangles, only faces whose group passes keep(g)"""
    out = []
    for f, g in faces:
        if not keep(g):
            continue
        for i in range(1, len(f) - 1):
            out.append([f[0], f[i], f[i + 1]])
    return np.array(out, np.int64)
