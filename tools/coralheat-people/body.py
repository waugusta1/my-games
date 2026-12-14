"""Coral Heat people, sculpted from signed distance fields.
Rest pose: standing, facing +Z, arms 45 degrees down (A pose). +X is the character's LEFT."""
import numpy as np
from sdf import *

A_ANG = np.radians(45)


def V(*a):
    return np.array(a, F)


def P_(sex):
    m = sex == 'm'
    return dict(
        m=m,
        sh=0.168 if m else 0.152,        # shoulder joint x
        shy=1.43 if m else 1.355,
        hipx=0.092 if m else 0.09,
        hip=0.975 if m else 0.925,
        knee=0.5 if m else 0.475,
        ankle=0.085 if m else 0.08,
        neck=1.465 if m else 1.39,
        head=1.565 if m else 1.485,
        top=1.78 if m else 1.69,
        ua=0.285 if m else 0.265,       # upper arm length
        fa=0.255 if m else 0.235,
        hs=1.0 if m else 0.9,           # hand scale
        hd=1.1 if m else 1.06,         # head scale
    )


def bones_for(sex):
    p = P_(sex)
    d = V(np.cos(A_ANG), -np.sin(A_ANG), 0)
    hip, sh = p['hip'], p['shy']
    span = sh - hip
    B = []

    def add(n, par, pos):
        B.append((n, par, V(*pos)))
        return len(B) - 1
    hips = add('Hips', -1, (0, hip, 0))
    sp = add('Spine', hips, (0, hip + span * .17, 0))
    sp1 = add('Spine1', sp, (0, hip + span * .41, -0.005))
    sp2 = add('Spine2', sp1, (0, hip + span * .68, -0.01))
    nk = add('Neck', sp2, (0, p['neck'], -0.025))
    hd = add('Head', nk, (0, p['head'], -0.015))
    add('HeadTop_End', hd, (0, p['top'], -0.01))
    for s, nm in ((1, 'Left'), (-1, 'Right')):
        dd = d * V(s, 1, 1)
        S = V(s * p['sh'], sh, -0.035)
        E = S + dd * p['ua']; W = E + dd * p['fa']
        c = add(nm + 'Shoulder', sp2, (s * 0.025, sh - 0.005, -0.02))
        a = add(nm + 'Arm', c, S)
        f = add(nm + 'ForeArm', a, E)
        h = add(nm + 'Hand', f, W)
        add(nm + 'Hand_End', h, W + dd * 0.17 * p['hs'])
        ul = add(nm + 'UpLeg', hips, (s * p['hipx'], hip - 0.05, 0))
        lg = add(nm + 'Leg', ul, (s * (p['hipx'] + .003), p['knee'], 0.01))
        ft = add(nm + 'Foot', lg, (s * (p['hipx'] + .005), p['ankle'], -0.025))
        tb = add(nm + 'ToeBase', ft, (s * (p['hipx'] + .008), 0.02, 0.105 if p['m'] else 0.095))
        add(nm + 'Toe_End', tb, (s * (p['hipx'] + .008), 0.02, 0.17 if p['m'] else 0.155))
    return B


def bpos(B, name):
    for n, par, pos in B:
        if n == name:
            return pos
    raise KeyError(name)


# ------------------------------------------------------------------ body parts
def head_parts(p, o):
    """o = head origin offset (the male numbers below are sculpted around (0,0,0) = his head)"""
    s = p['hd']
    fem = not p['m']

    def Q(x, y, z):
        return o + V(x, y, z) * s
    parts = []
    cr = Ellipsoid(Q(0, 1.682, -0.014), V(0.0755, 0.097, 0.099) * s)
    parts.append((cr, 0.0))
    # face mass and jaw
    jaw_w = 0.057 if not fem else 0.047
    parts.append((RoundCone(Q(0, 1.652, 0.018), Q(0, 1.592, 0.036), 0.066 * s, (0.044 if not fem else 0.038) * s), 0.03 * s))
    parts.append((Ellipsoid(Q(0, 1.62, 0.002), V(jaw_w, 0.05, 0.07) * s), 0.025 * s))
    for sx in (1, -1):
        parts.append((Ellipsoid(Q(sx * (0.047 if not fem else 0.041), 1.6 if not fem else 1.604, -0.006), V(0.017, 0.028, 0.032) * s * (1 if not fem else .85)), 0.035 * s))  # jaw corner
        parts.append((Ellipsoid(Q(sx * 0.043, 1.653, 0.053), V(0.021, 0.014, 0.019) * s), 0.02 * s))  # cheekbone
    parts.append((Sphere(Q(0, 1.567, 0.06), (0.024 if not fem else 0.02) * s), 0.025 * s))  # chin
    for sx in (1, -1):
        parts.append((Ellipsoid(Q(sx * 0.039, 1.63, 0.05), V(0.021, 0.022, 0.021) * s * (1 if not fem else 1.12)), 0.025 * s))  # cheek pad (no hollow)
    parts.append((Ellipsoid(Q(0, 1.696, 0.071), V(0.058, 0.014 if not fem else .011, 0.02) * s), 0.02 * s))  # brow ridge
    parts.append((Ellipsoid(Q(0, 1.728, 0.052), V(0.058, 0.04, 0.03) * s), 0.03 * s))  # forehead
    parts.append((Ellipsoid(Q(0, 1.605, 0.06), V(0.033, 0.028, 0.03) * s), 0.02 * s))  # muzzle
    # nose: narrow bridge, rounded tip, soft wings
    nt = 1.0 if not fem else 0.86
    parts.append((RoundCone(Q(0, 1.69, 0.079), Q(0, 1.647, 0.098), 0.0072 * s, 0.0098 * s * nt), 0.012 * s))
    parts.append((Sphere(Q(0, 1.6415, 0.0975 if not fem else .096), 0.0102 * s * nt), 0.008 * s))
    for sx in (1, -1):
        parts.append((Ellipsoid(Q(sx * 0.0118, 1.6365, 0.0875), V(0.0076, 0.0068, 0.0085) * s * nt), 0.006 * s))
    # lips
    parts.append((Ellipsoid(Q(0, 1.6035, 0.0815), V(0.0215, 0.0068 if not fem else .0082, 0.0105 if not fem else .0115) * s), 0.006 * s))
    parts.append((Ellipsoid(Q(0, 1.5935, 0.0785), V(0.0195, 0.0078 if not fem else .0088, 0.0105) * s), 0.006 * s))
    parts.append((Ellipsoid(Q(0, 1.5815, 0.075), V(0.02, 0.006, 0.006) * s), 0.008 * s))  # under-lip
    face = Union(parts)
    # eye sockets: room for the eyeball, then lids (a sphere around the eye with an almond opening)
    ec = [Q(sx * 0.031, 1.6672, 0.0655) for sx in (1, -1)]
    er = 0.0131 * s
    face = Sub(face, Union([Sphere(c + V(0, 0.0008, 0.0035), er + 0.0024 * s) for c in ec]), 0.004 * s)
    lids = []
    for c, sx in zip(ec, (1, -1)):
        lids.append((Sub(Sphere(c, er + 0.0017 * s), eye_wedge(c, sx, s, fem), 0.0012 * s), 0.0))
    face = Union([(face, 0)] + [(l, 0.0045 * s) for l, _ in lids])
    cut = [(Ellipsoid(Q(0, 1.5985, 0.091), V(0.021, 0.0006, 0.006) * s), 0.0)]
    face = Sub(face, Union(cut), 0.001 * s)
    # ears
    ears = []
    for sx in (1, -1):
        e = Ellipsoid(Q(sx * 0.074, 1.662, -0.012), V(0.011, 0.03, 0.019) * s)
        bowl = Ellipsoid(Q(sx * 0.0815, 1.665, -0.007), V(0.006, 0.019, 0.011) * s)
        e = Union([(e, 0), (Ellipsoid(Q(sx * 0.078, 1.639, -0.006), V(0.008, 0.009, 0.008) * s), 0.006)])
        ears.append((Sub(e, bowl, 0.003 * s), 0.008 * s))
    return Union([(face, 0)] + ears), Q


def eye_wedge(c, sx, s, fem=False):
    """almond shaped opening in front of an eye (negative inside the opening)"""
    up = np.radians(16 if not fem else 19); lo = np.radians(16 if not fem else 17); side_o = np.radians(56); side_i = np.radians(56)
    nu = V(0, np.cos(up), -np.sin(up)); nl = V(0, -np.cos(lo), -np.sin(lo))
    no = V(sx * np.cos(side_o), 0, -np.sin(side_o)); ni = V(-sx * np.cos(side_i), 0, -np.sin(side_i))

    def fn(P):
        q = P - c
        x = q[:, 0] * sx
        du = q @ nu - 0.0004 + 0.22 * q[:, 0] ** 2 / 0.012
        dl = q @ nl + 0.0002 + 0.16 * q[:, 0] ** 2 / 0.012
        return np.maximum.reduce([du, dl, q @ no, q @ ni, -q[:, 2] - 0.002])
    return Func(fn, c - 0.03, c + 0.03)


def eyeball_centres(p, Q):
    return [Q(sx * 0.031, 1.6672, 0.0655) for sx in (1, -1)], 0.0131 * p['hd']


def torso_parts(p, fit=0.0, simple=False):
    """fit = extra inflation for clothes; simple = smoother version for fabric"""
    m = p['m']
    hip, sh = p['hip'], p['shy']
    sc = (sh - hip) / (1.43 - 0.975)  # vertical scale vs the male numbers

    def Y(y):
        return hip + (y - 0.975) * sc
    L = []
    w = 1.0 if m else 0.9
    L.append((Ellipsoid(V(0, Y(0.975), -0.01), V(0.158 if m else 0.172, 0.105, 0.105)), 0.04))
    for sx in (1, -1):
        L.append((Ellipsoid(V(sx * 0.066 * (1 if m else 1.08), Y(0.928), -0.052), V(0.078, 0.088, 0.06 if m else .07)), 0.04))
    L.append((Ellipsoid(V(0, Y(1.04), 0.01), V(0.13, 0.07, 0.078)), 0.04))
    L.append((Ellipsoid(V(0, Y(1.10), -0.008 if m else -0.004), V(0.128 if m else 0.12, 0.10, 0.082 if m else 0.082)), 0.05))
    L.append((Ellipsoid(V(0, Y(1.235), -0.004), V(0.15 * w, 0.15, 0.106 if m else 0.096)), 0.05))
    L.append((Ellipsoid(V(0, Y(1.33), 0.0 if m else -0.004), V(0.166 if m else 0.145, 0.105, 0.112 if m else 0.096)), 0.04))
    if m:
        for sx in (1, -1):
            L.append((Ellipsoid(V(sx * 0.072, Y(1.318), 0.044), V(0.088, 0.058, 0.04)), 0.05 if not simple else 0.07))
            L.append((Ellipsoid(V(sx * 0.11, Y(1.27), -0.03), V(0.07, 0.12, 0.07)), 0.04))
    else:
        for sx in (1, -1):
            L.append((Ellipsoid(V(sx * 0.058, Y(1.29), 0.054), V(0.06, 0.056, 0.048)), 0.04 if not simple else .07))
            L.append((Ellipsoid(V(sx * 0.098, Y(1.27), -0.025), V(0.06, 0.11, 0.06)), 0.04))
    L.append((Ellipsoid(V(0, Y(1.40), -0.035), V(0.14 if m else 0.12, 0.06, 0.075)), 0.04))
    for sx in (1, -1):
        S = V(sx * p['sh'], sh, -0.035)
        L.append((RoundCone(V(sx * 0.03, sh + 0.022, -0.04), S + V(-sx * 0.04, -0.004, 0.0), 0.034 if m else .027, 0.027 if m else .023), 0.04))  # trapezius
        L.append((RoundCone(V(sx * 0.02, sh - 0.0, 0.035), S + V(-sx * 0.02, 0.015, 0.035), 0.017), 0.02 if not simple else .03))  # collar bone
        if simple:
            L.append((Ellipsoid(S + V(-sx * 0.004, -0.012, 0.004), V(0.047, 0.058, 0.054) * (1 if m else .86)), 0.045))
    out = Union(L)
    return Offset(out, fit) if fit else out


def arm_parts(p, sx, upto='hand', fit=0.0, sleeve=None):
    d = V(sx * np.cos(A_ANG), -np.sin(A_ANG), 0)
    S = V(sx * p['sh'], p['shy'], -0.035)
    E = S + d * p['ua']; W = E + d * p['fa']
    m = p['m']
    k = 1.12 if m else 0.95
    R = frame_from(d)
    L = []
    L.append((Ellipsoid(S + V(sx * 0.006, -0.012, 0.004), V(0.052, 0.062, 0.058) * k), 0.0))  # deltoid
    L.append((RoundCone(S, E, 0.047 * k, 0.037 * k), 0.03))
    if fit == 0:
        L.append((Ellipsoid(S + d * 0.15 + V(0, 0, 0.012), V(0.036, 0.08, 0.037) * k, R), 0.025))  # biceps
        L.append((Ellipsoid(S + d * 0.13 + V(0, 0, -0.016), V(0.035, 0.088, 0.035) * k, R), 0.025))  # triceps
    if upto in ('fore', 'hand'):
        L.append((RoundCone(E, W, 0.039 * k, 0.026 * k), 0.025))
        if fit == 0:
            L.append((Ellipsoid(E + d * 0.065 + V(0, 0, 0.004), V(0.041, 0.08, 0.036) * k, R), 0.025))
    out = Union(L)
    return out, (S, E, W, d)


def hand(p, sx):
    """relaxed, slightly curled hand"""
    d = V(sx * np.cos(A_ANG), -np.sin(A_ANG), 0)
    S = V(sx * p['sh'], p['shy'], -0.035)
    W = S + d * (p['ua'] + p['fa'])
    s = p['hs']
    u = d
    n = V(-sx * np.cos(A_ANG), -np.sin(A_ANG), 0)  # palm normal (down and in)
    w = V(0, 0, 1)                                 # thumb side
    Rp = np.stack([u, w, n], 1).astype(F)
    L = []
    L.append((Box(W + u * 0.046 * s, V(0.045, 0.04, 0.0125) * s, Rp, 0.011 * s), 0.0))
    L.append((Ellipsoid(W + (u * 0.03 + w * 0.024 + n * 0.008) * s, V(0.026, 0.03, 0.016) * s, np.stack([u, w, n], 1)), 0.012 * s))  # thumb pad
    L.append((Ellipsoid(W + (u * 0.005) * s, V(0.03, 0.022, 0.016) * s, np.stack([w, u, n], 1)), 0.015 * s))  # wrist
    fingers = [  # w offset, base along u, lengths, radius, curl, splay
        (0.029, 0.09, (0.041, 0.025, 0.02), 0.0086, (0.3, 0.45, 0.3), 0.06),
        (0.0095, 0.094, (0.046, 0.028, 0.022), 0.0088, (0.36, 0.5, 0.32), 0.0),
        (-0.0105, 0.091, (0.043, 0.027, 0.021), 0.0083, (0.42, 0.55, 0.34), -0.05),
        (-0.029, 0.084, (0.034, 0.021, 0.018), 0.0074, (0.5, 0.6, 0.38), -0.12),
    ]
    for wo, ub, lens, r, curl, spl in fingers:
        pnt = W + (u * ub + w * wo) * s
        A = 0.0
        for j in range(3):
            A += curl[j]
            dr = u * np.cos(A) + n * np.sin(A) + w * spl
            dr = dr / np.linalg.norm(dr)
            q = pnt + dr * lens[j] * s
            r0 = r * (1 - 0.07 * j) * s
            L.append((RoundCone(pnt, q, r0, r0 * (0.93 if j < 2 else 0.86)), 0.004 * s))
            pnt = q
    pnt = W + (u * 0.022 + w * 0.028 + n * 0.006) * s
    for dv, ln, r in (((0.55, 0.7, 0.4), 0.038, 0.0118), ((0.78, 0.38, 0.55), 0.031, 0.0103), ((0.8, 0.22, 0.6), 0.024, 0.0093)):
        dr = u * dv[0] + w * dv[1] + n * dv[2]; dr /= np.linalg.norm(dr)
        q = pnt + dr * ln * s
        L.append((RoundCone(pnt, q, r * s, r * 0.95 * s), 0.005 * s))
        pnt = q
    return Union(L), W


def leg_parts(p, sx, fit=0.0):
    m = p['m']
    hx = p['hipx'] * sx
    H = V(hx * 0.98, p['hip'] - 0.045, 0.0)
    K = V(hx + sx * .003, p['knee'], 0.012)
    A = V(hx + sx * .005, p['ankle'] + 0.005, -0.02)
    k = 1.0 if m else 0.97
    L = []
    L.append((RoundCone(H, K, 0.088 * k, 0.053 * k), 0.0))
    L.append((Ellipsoid(V(hx + sx * 0.022, p['knee'] + 0.33 * (p['hip'] - p['knee']), 0.0), V(0.06 if m else .066, 0.11, 0.075)), 0.04))
    L.append((Ellipsoid(V(hx, p['knee'] + 0.48 * (p['hip'] - p['knee']) * .9, 0.04), V(0.055, 0.15, 0.05) * k), 0.04))
    L.append((Sphere(K + V(0, 0, 0.008), 0.05 * k), 0.03))
    L.append((RoundCone(K, A, 0.05 * k, 0.032 * k), 0.03))
    L.append((Ellipsoid(V(hx + sx * .003, p['knee'] - 0.13, -0.028), V(0.046, 0.1, 0.046) * k), 0.035))
    L.append((Sphere(A, 0.034 * k), 0.02))
    return Union(L), (H, K, A)


def shoe(p, sx, dress=False):
    x = (p['hipx'] + .006) * sx
    s = 1.0 if p['m'] else 0.92
    L = []
    L.append((Ellipsoid(V(x, 0.052 * s, -0.042 * s), V(0.042, 0.05, 0.052) * s), 0.0))
    L.append((RoundCone(V(x, 0.055 * s, -0.025 * s), V(x + sx * 0.004, 0.042 * s, 0.11 * s), 0.046 * s, 0.038 * s), 0.03))
    L.append((Ellipsoid(V(x + sx * 0.006, 0.036 * s, 0.135 * s), V(0.043, 0.034 if not dress else .028, 0.052) * s), 0.03))
    L.append((Ellipsoid(V(x, 0.085 * s, 0.035 * s), V(0.033, 0.03, 0.05) * s), 0.025))  # tongue / instep
    sh = Union(L)
    sh = Inter(sh, Plane(V(0, 0.002, 0), V(0, -1, 0)), 0.004)
    sh = Inter(sh, Plane(V(x, 0.118 * s, 0.0), V(0, 1, -0.35)), 0.006)  # collar
    sole = Inter(Offset(sh, 0.0035), Plane(V(0, 0.022 * s if not dress else .014, 0), V(0, 1, 0)), 0.002)
    return sh, sole


# ------------------------------------------------------------------ skinning
def weight_segments(B, p):
    """(bone, a, b, radius, sharpness) — vertices are weighted by normalised distance to these"""
    g = {n: pos for n, par, pos in B}
    m = p['m']
    S = []
    S.append(('Hips', g['Hips'] + V(0, -0.06, -0.01), g['Hips'] + V(0, 0.03, 0), 0.15, 5))
    S.append(('Spine', g['Spine'] + V(0, -0.01, 0), g['Spine1'] + V(0, -0.02, 0), 0.15, 5))
    S.append(('Spine1', g['Spine1'], g['Spine2'] + V(0, -0.02, 0), 0.16, 5))
    S.append(('Spine2', g['Spine2'], g['Neck'] + V(0, -0.04, 0), 0.17, 5))
    S.append(('Neck', g['Neck'] + V(0, 0.0, 0), g['Head'] + V(0, -0.005, 0), 0.055, 6))
    S.append(('Head', g['Head'] + V(0, 0.035, 0.0), g['HeadTop_End'] + V(0, -0.06, 0), 0.09, 7))
    for nm in ('Left', 'Right'):
        S.append((nm + 'Shoulder', g[nm + 'Shoulder'] + V(0, 0.01, 0), g[nm + 'Arm'] * V(.8, 1, 1) + V(0, .01, 0), 0.045, 6))
        S.append((nm + 'Arm', g[nm + 'Arm'], g[nm + 'ForeArm'], 0.05, 6))
        S.append((nm + 'ForeArm', g[nm + 'ForeArm'], g[nm + 'Hand'], 0.04, 6))
        S.append((nm + 'Hand', g[nm + 'Hand'], g[nm + 'Hand_End'], 0.045, 7))
        S.append((nm + 'UpLeg', g[nm + 'UpLeg'], g[nm + 'Leg'], 0.09, 5.5))
        S.append((nm + 'Leg', g[nm + 'Leg'], g[nm + 'Foot'], 0.06, 6))
        S.append((nm + 'Foot', g[nm + 'Foot'] + V(0, -.05, -.05), g[nm + 'ToeBase'] + V(0, 0, -0.03), 0.05, 7))
        S.append((nm + 'ToeBase', g[nm + 'ToeBase'], g[nm + 'Toe_End'], 0.04, 7))
    return S


def seg_dist(P, a, b):
    ba = b - a; pa = P - a
    t = np.clip((pa @ ba) / np.dot(ba, ba), 0, 1)
    return np.linalg.norm(pa - np.outer(t, ba), axis=1)


def skin_weights(P, B, segs, only=None, boost=None):
    names = [n for n, _, _ in B]
    W = np.zeros((len(P), len(names)), np.float64)
    for bn, a, b, r, k in segs:
        if only and bn not in only:
            continue
        dn = seg_dist(P, a, b) / r
        w = np.exp(-k * np.maximum(dn - 0.55, 0)) * (1 + 0.5 * np.maximum(1 - dn, 0))
        W[:, names.index(bn)] += w
    if boost:
        for bn, f in boost.items():
            W[:, names.index(bn)] *= f
    # top 4
    idx = np.argsort(-W, axis=1)[:, :4]
    ww = np.take_along_axis(W, idx, 1)
    ww[ww < ww[:, :1] * 0.02] = 0
    ww /= ww.sum(1, keepdims=True)
    return idx.astype(np.uint8), ww.astype(np.float32)
