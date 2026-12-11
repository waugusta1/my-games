"""Build the Coral Heat people: man.glb, man_lo.glb, woman.glb, woman_lo.glb"""
import sys, time
import numpy as np
from sdf import *
from body import *
import glb

T0 = time.time()


def log(*a):
    print(f'[{time.time() - T0:6.1f}s]', *a, flush=True)


def hairline(p, Q, levels, k=0.006):
    """region above a hairline given as (angle_deg, y) pairs around the head (0 = front, 90 = left)"""
    c = Q(0, 1.68, -0.01)
    ang = np.radians([a for a, _ in levels]); ys = np.array([Q(0, y, 0)[1] for _, y in levels], F)
    order = np.argsort(ang); ang = ang[order]; ys = ys[order]
    ang = np.concatenate([ang - 2 * np.pi, ang, ang + 2 * np.pi]); ys = np.concatenate([ys, ys, ys])

    def fn(P):
        th = np.arctan2(P[:, 0] - c[0], P[:, 2] - c[2])
        h = np.interp(th, ang, ys)
        return (h - P[:, 1]) * 0.8
    return Func(fn, c - 0.2, c + 0.2)


def hl_func(Q, levels):
    c = Q(0, 1.68, -0.01)
    ang = np.radians([a for a, _ in levels]); ys = np.array([Q(0, y, 0)[1] for _, y in levels], F)
    order = np.argsort(ang); ang = ang[order]; ys = ys[order]
    ang = np.concatenate([ang - 2 * np.pi, ang, ang + 2 * np.pi]); ys = np.concatenate([ys, ys, ys])
    return lambda P: np.interp(np.arctan2(P[:, 0] - c[0], P[:, 2] - c[2]), ang, ys)


def taper_hair(cran, hl, thick, ramp=0.03, base=0.0015, extra=None, noise=None, topk=1.0, headsh=None, quiff=None):
    """hair that thins to nothing at the hairline (no helmet rim); topk = extra thickness on the crown"""
    cy = float(cran.c[1]); ry = float(cran.r[1])
    hsd = headsh if headsh is not None else cran

    def fn(P):
        up = np.clip((P[:, 1] - (cy - 0.005)) / (ry * 0.85), 0, 1)
        h = hl(P)
        t = base + thick * (0.3 + topk * 0.7 * up * up) * np.clip((P[:, 1] - h) / ramp, 0, 1) ** 0.7 - 0.006 * np.clip((h - P[:, 1]) / 0.008, 0, 1)
        if quiff is not None:
            qc, qr, qa = quiff
            t = t + qa * np.exp(-(((P[:, 0] - qc[0]) / qr[0]) ** 2 + ((P[:, 2] - qc[2]) / qr[2]) ** 2)) * np.clip((P[:, 1] - h) / (ramp * 1.5), 0, 1)
        d = hsd.ev(P) - t
        if noise is not None:
            d = d + noise(P) * np.clip((P[:, 1] - h) / ramp, 0, 1)
        return np.maximum(d, (h - 0.02 - P[:, 1]) * 0.8)
    sh = Func(fn, cran.lo - 0.03, cran.hi + 0.03)
    if extra:
        sh = Union([(sh, 0)] + extra)
    return Sub(sh, Offset(hsd, -0.003), 0)


def strands(amp, freq):
    def fn(P):
        return amp * (np.sin(P[:, 0] * freq * 1.3 + np.sin(P[:, 2] * freq * .7) * 1.5) * np.sin(P[:, 2] * freq + P[:, 1] * 9))
    return fn


def build(sex):
    p = P_(sex)
    m = p['m']
    B = bones_for(sex)
    segs = weight_segments(B, p)
    s = p['hd']
    o = V(0, p['head'] - 1.565 * s, -0.015 * (1 - s))
    head, Q = head_parts(p, o)
    eyes_c, eye_r = eyeball_centres(p, Q)
    neck = RoundCone(V(0, p['neck'] - 0.06, -0.03), V(0, p['head'] + 0.04, -0.012), 0.058 if m else 0.047, 0.05 if m else 0.042)
    torso = torso_parts(p)
    arms = [arm_parts(p, sx) for sx in (1, -1)]
    hands = [hand(p, sx) for sx in (1, -1)]
    legs = [leg_parts(p, sx) for sx in (1, -1)]
    torso_top = Inter(torso, Plane(V(0, p['shy'] - 0.12, 0), V(0, -1, 0)), 0.01)
    skin_items = [(head, 0), (neck, 0.03), (torso_top, 0.04)]
    for a, h in zip(arms, hands):
        skin_items += [(a[0], 0.035), (h[0], 0.012)]
    if not m:
        for l in legs:
            skin_items.append((l[0], 0.03))
    skin = Union(skin_items)
    # eyeballs are carved slightly into the head so lids wrap them
    eyesh = Union([Sphere(c, eye_r) for c in eyes_c])
    body_solid = Union([(skin, 0), (eyesh, 0)] + [(l[0], .03) for l in legs])
    global BODY_FULL
    bf = [(head, 0), (neck, 0.03), (torso, 0.04)]
    for a, h in zip(arms, hands):
        bf += [(a[0], 0.035), (h[0], 0.012)]
    bf += [(l[0], 0.03) for l in legs]
    BODY_FULL = Union(bf)

    # ---------------- clothes
    hip, shy = p['hip'], p['shy']
    T_simple = torso_parts(p, simple=True)
    T_fit = T_simple
    neck_cut = Ellipsoid(V(0, shy + 0.047, 0.004), V(0.071 if m else 0.066, 0.064, 0.112))

    def sleeve(sx, length, r0, r1, fit):
        a, (S, E, W, d) = arm_parts(p, sx)
        if length == 'short':
            sl = RoundCone(S - d * 0.02, S + d * 0.19, r0, r1)
            sl = Inter(Offset(sl, fit), Plane(S + d * 0.165, d), 0.004)
        else:
            sl = Union([RoundCone(S - d * 0.02, E, r0, r1 * 0.95), (RoundCone(E, W - d * 0.012, r1 * 0.95, r1 * 0.78), 0.02)])
            sl = Inter(Offset(sl, fit), Plane(W - d * 0.012, d), 0.003)
        return sl

    kk = 1.0 if m else 0.88

    def ellcyl(y0, y1, a0, b0, a1, b1, zc=-0.004):
        def fn(P):
            t = np.clip((P[:, 1] - y0) / (y1 - y0), 0, 1)
            a = a0 + (a1 - a0) * t; bb = b0 + (b1 - b0) * t
            r = np.sqrt((P[:, 0] / a) ** 2 + ((P[:, 2] - zc) / bb) ** 2)
            d = (r - 1) * np.minimum(a, bb)
            return np.maximum(d, np.maximum(y0 - P[:, 1], P[:, 1] - y1))
        return Func(fn, V(-a0 - a1, y0, -0.3), V(a0 + a1, y1, 0.3))
    drape = ellcyl(hip - 0.08, shy - 0.13, 0.172 if m else 0.166, 0.126 if m else 0.115, 0.165 if m else 0.145, 0.12 if m else 0.108)
    T_simple = Union([(T_simple, 0), (drape, 0.05)])
    tee = Union([(Offset(T_simple, 0.012), 0)] + [(sleeve(sx, 'short', 0.056 * kk, 0.051 * kk, 0.004), 0.04) for sx in (1, -1)])
    tee = Sub(tee, neck_cut, 0.006)
    tee = Inter(tee, Plane(V(0, hip - 0.045, 0), V(0, -1, 0)), 0.012)

    shirt = Union([(Offset(T_simple, 0.016), 0)] + [(sleeve(sx, 'long', 0.056 * kk, 0.05 * kk, 0.004), 0.035) for sx in (1, -1)])
    shirt = Sub(shirt, Ellipsoid(V(0, shy + 0.05, 0.0), V(0.064 if m else .06, 0.06, 0.1)), 0.004)
    shirt = Inter(shirt, Plane(V(0, hip + 0.0, 0), V(0, -1, 0)), 0.01)  # tucked in
    collar_core = RoundCone(V(0, shy - 0.02, -0.022), V(0, shy + 0.08, -0.022), 0.074 if m else .068, 0.064 if m else .058)
    collar = Inter(Shell(collar_core, 0.0045), Union([Plane(V(0, shy + 0.06, 0), V(0, 1, 0.55))]), 0.003)
    collar = Inter(collar, Plane(V(0, shy + 0.008, 0), V(0, -1, -0.5)), 0.003)
    collar = Sub(collar, Box(V(0, shy + 0.04, 0.07), V(0.016, 0.06, 0.04)), 0.003)

    # suit jacket: worn over the shirt, open V at the front
    jk = Union([(Offset(T_simple, 0.03), 0)] + [(sleeve(sx, 'long', 0.06 * kk, 0.054 * kk, 0.012), 0.04) for sx in (1, -1)])
    jk = Inter(jk, Plane(V(0, hip - 0.13, 0), V(0, -1, 0)), 0.012)
    vy0 = hip + 0.235 * (shy - hip) / 0.455

    def vfn(P):
        a = (vy0 + 2.5 * np.abs(P[:, 0])) - P[:, 1]
        b = 0.015 - P[:, 2]
        return np.maximum(a * 0.55, b)
    vreg = Func(vfn, V(-0.3, vy0 - 0.01, 0.0), V(0.3, shy + 0.3, 0.3))
    jk = Sub(jk, vreg, 0.004)
    jk = Sub(jk, Ellipsoid(V(0, shy + 0.06, -0.01), V(0.068 if m else .062, 0.07, 0.1)), 0.004)
    under = Inter(Offset(T_simple, 0.019), vreg, 0.002)
    under = Inter(under, Plane(V(0, shy + 0.065, 0), V(0, 1, 0.2)), 0.002)
    tiew = Func(lambda P: np.maximum(np.abs(P[:, 0]) - (0.018 + np.clip((shy + 0.02 - P[:, 1]) * 0.08, 0, 0.012)), np.maximum(P[:, 1] - (shy + 0.02), (hip + 0.21) - P[:, 1])), V(-0.05, hip, 0), V(0.05, shy + 0.1, 0.3))
    tie = Inter(Inter(Offset(T_simple, 0.0235), tiew, 0.003), Plane(V(0, 0, 0.03), V(0, 0, -1)), 0.002)
    tie = Union([tie, (Ellipsoid(V(0, shy + 0.012, 0.115 if m else .105), V(0.016, 0.014, 0.012)), 0.004)])

    # trousers
    pl = []
    for sx in (1, -1):
        hx = p['hipx'] * sx
        H = V(hx * 0.95, hip - 0.06, 0.0); K = V(hx + sx * .004, p['knee'], 0.012); A = V(hx + sx * 0.006, 0.07, -0.018)
        pl.append((RoundCone(H, K, 0.1 if m else .102, 0.067 if m else .062), 0.04))
        pl.append((RoundCone(K, A, 0.067 if m else .062, 0.062 if m else .057), 0.03))
    pants_top = Inter(Offset(T_fit, 0.014), Plane(V(0, hip + 0.03, 0), V(0, 1, 0.12)), 0.006)
    pants = Union([(pants_top, 0)] + pl + [(Offset(l[0], 0.012), 0.03) for l in legs])
    pants = Inter(pants, Plane(V(0, hip + 0.03, 0), V(0, 1, 0.12)), 0.006)
    pants = Inter(pants, Plane(V(0, 0.066, 0), V(0, -1, 0)), 0.004)
    belt = Inter(Inter(Offset(T_fit, 0.019), Plane(V(0, hip + 0.027, 0), V(0, 1, 0.12)), 0.003), Plane(V(0, hip - 0.002, 0), V(0, -1, -0.12)), 0.003)
    buckle = Box(V(0, hip + 0.013, 0.108 if m else .11), V(0.021, 0.016, 0.006), None, 0.004)

    # skirts (women): a soft cone from the waist
    def skirt_shape(length, flare):
        top = hip + 0.06
        c = Func(lambda P: (np.sqrt((P[:, 0] / 1.0) ** 2 + ((P[:, 2] + 0.012) / 0.86) ** 2) - (0.16 + flare * np.clip((top - P[:, 1]) / length, 0, 1) ** 1.3 * 1.0 + 0.0)) * 0.9, V(-0.5, hip - length - 0.05, -0.5), V(0.5, top + 0.05, 0.5))
        sk = Union([(Offset(Inter(T_fit, Plane(V(0, hip + 0.06, 0), V(0, 1, 0))), 0.024), 0), (Inter(c, Plane(V(0, top - 0.04, 0), V(0, 1, 0))), 0.03)])
        sk = Inter(sk, Plane(V(0, top, 0), V(0, 1, 0)), 0.006)
        sk = Inter(sk, Plane(V(0, top - length, 0), V(0, -1, 0)), 0.006)
        return Union([(sk, 0)] + [(Offset(l[0], 0.012), 0.02) for l in legs]) if False else sk

    # shoes
    shoes = [shoe(p, sx) for sx in (1, -1)]
    shoe_u = Union([s_[0] for s_ in shoes]); sole_u = Union([s_[1] for s_ in shoes])

    # ---------------- hair & hats
    cran = Ellipsoid(Q(0, 1.682, -0.014), V(0.0755, 0.097, 0.099) * s)
    H_short = [(0, 1.733), (18, 1.735), (34, 1.728), (50, 1.71), (66, 1.698), (78, 1.69), (85, 1.655), (92, 1.69), (110, 1.672), (140, 1.638), (180, 1.618), (-140, 1.638), (-110, 1.672), (-92, 1.69), (-85, 1.655), (-78, 1.69), (-66, 1.698), (-50, 1.71), (-34, 1.728), (-18, 1.735)]
    hair = {}
    if m:
        hlS = hl_func(Q, H_short)
        hair['hair_short'] = taper_hair(cran, hlS, 0.0105, 0.05, noise=strands(0.0011, 150), topk=1.1, headsh=head, quiff=(Q(0, 0, 0.0), V(0.055, 0, 0.08), 0.006))
        hair['hair_buzz'] = taper_hair(cran, hl_func(Q, [(a, y + (0.004 if abs(a) < 70 else 0)) for a, y in H_short]), 0.004, 0.012, base=0.001, topk=0.6, headsh=head)
        cf = lambda P: 0.0022 * np.sin(P[:, 0] * 300) * np.sin(P[:, 1] * 300) * np.sin(P[:, 2] * 300)
        hair['hair_curly'] = taper_hair(cran, hl_func(Q, [(a, y - 0.004) for a, y in H_short]), 0.016, 0.03, noise=cf, topk=0.8, headsh=head)
    else:
        H_f = [(0, 1.732), (30, 1.722), (60, 1.705), (78, 1.69), (90, 1.7), (115, 1.672), (150, 1.63), (180, 1.615), (-150, 1.63), (-115, 1.672), (-90, 1.7), (-78, 1.69), (-60, 1.705), (-30, 1.722)]
        cap = taper_hair(cran, hl_func(Q, H_f), 0.008, 0.035, noise=strands(0.0008, 170), topk=0.8, headsh=head)
        fall = Union([(Box(Q(0, 1.6, -0.07), V(0.085, 0.13, 0.045) * s, None, 0.035 * s), 0), (Ellipsoid(Q(0, 1.52, -0.075), V(0.105, 0.07, 0.045) * s), 0.04)])
        sides = Union([RoundCone(Q(sx * 0.07, 1.72, 0.03), Q(sx * 0.085, 1.56, -0.02), 0.02 * s, 0.026 * s) for sx in (1, -1)])
        lng = Union([(cap, 0), (fall, 0.04), (sides, 0.03)])
        lng = Warp(lng, lambda P: 0.0018 * np.sin(P[:, 0] * 180 + P[:, 2] * 60), 0.002)
        lng = Sub(lng, Union([(Offset(cran, -0.003), 0), (RoundCone(Q(0, 1.66, 0.04), Q(0, 1.5, 0.06), 0.068 * s, 0.075 * s), 0.02), (Offset(RoundCone(V(0, p['neck'] - 0.06, -0.03), V(0, p['head'] + 0.04, -0.012), 0.047, 0.042), 0.006), 0.01)]), 0.004)
        lng = Inter(lng, Plane(Q(0, 1.75, 0.09), V(0, 0.35, 1)), 0.01)
        hair['hair_long'] = lng
        bun = Union([(cap, 0), (Sphere(Q(0, 1.735, -0.105), 0.042 * s), 0.02)])
        hair['hair_bun'] = Sub(Warp(bun, strands(0.0012, 160), 0.0015), Offset(cran, -0.003), 0)
    # caps
    capc = Inter(Offset(cran, 0.012), Plane(Q(0, 1.688, 0.0), V(0, -1, 0.2)), 0.004)
    capc = Sub(capc, Offset(cran, 0.0), 0)
    brim = Inter(Ellipsoid(Q(0, 1.704, 0.1), V(0.078, 0.006, 0.07) * s), Plane(Q(0, 1.7, 0.05), V(0, 0, -1)), 0.004)
    capbase = Union([(capc, 0), (brim, 0.006), (Sphere(Q(0, 1.783, -0.01), 0.008 * s), 0.003)])
    pcrown = Union([(RoundCone(Q(0, 1.69, -0.012), Q(0, 1.765, -0.012), 0.084 * s, 0.096 * s), 0)])
    pcrown = Inter(Box(Q(0, 1.74, -0.012), V(0.1, 0.045, 0.11) * s, None, 0.012), Func(lambda P, c=Q(0, 1.7, -0.012): np.sqrt(((P[:, 0] - c[0]) / 1.0) ** 2 + ((P[:, 2] - c[2]) / 1.12) ** 2) - (0.084 * s + np.clip(P[:, 1] - c[1], 0, 0.1) * 0.25), Q(-.2, 1.6, -.2), Q(.2, 1.9, .2)), 0.008)
    pcrown = Sub(pcrown, Offset(cran, 0.0), 0)
    visor = Inter(Ellipsoid(Q(0, 1.7, 0.095), V(0.078, 0.0055, 0.055) * s), Plane(Q(0, 1.7, 0.055), V(0, 0, -1)), 0.003)

    # brows
    brow_pts = []
    for sx in (1, -1):
        pts = [Q(sx * 0.012, 1.6855, 0.087), Q(sx * 0.028, 1.6885, 0.086), Q(sx * 0.045, 1.6875, 0.077), Q(sx * 0.056, 1.683, 0.066)] if m else [Q(sx * 0.013, 1.687, 0.087), Q(sx * 0.03, 1.6915, 0.085), Q(sx * 0.046, 1.6905, 0.076), Q(sx * 0.055, 1.685, 0.066)]
        brow_pts.append(pts)

    parts = []

    def add(name, shape, h, tri_hi, tri_lo, mat, wmode='body', rough=0.8, vis=True, color=None, lo=True, warps=None):
        parts.append(dict(name=name, shape=shape, h=h, hi=tri_hi, lo=tri_lo, mat=mat, wmode=wmode, rough=rough, vis=vis, color=color, in_lo=lo, warps=warps))

    hw = [(Q(0, 1.66, 0.02), 0.115, 2.3, 0.115 + 2 * 1.3 * 0.115)]
    for sx in (1, -1):
        d_ = V(sx * np.cos(A_ANG), -np.sin(A_ANG), 0)
        hw.append((V(sx * p['sh'], p['shy'], -0.035) + d_ * (p['ua'] + p['fa'] + 0.07 * p['hs']), 0.075, 1.7, 0.075 + 2 * 0.7 * 0.075))
    hy = p['head']
    hand_pl = []
    for sx in (1, -1):
        d_ = V(sx * np.cos(A_ANG), -np.sin(A_ANG), 0)
        hand_pl.append((V(sx * p['sh'], p['shy'], -0.035) + d_ * (p['ua'] + p['fa'] - 0.012), d_))

    def skin_regions(C):
        r = np.full(len(C), 3)
        r[C[:, 1] > hy - 0.03 + 0.25 * C[:, 2]] = 0
        for i, (o_, d_) in enumerate(hand_pl):
            r[(C - o_) @ d_ > 0] = 1 + i
        return r
    add('skin', skin, 0.0021, [7600, 1700, 1700, 4600] if m else [7600, 1700, 1700, 7000], [1150, 220, 220, 850] if m else [1000, 190, 190, 1050], 'skin', color='skin', rough=0.6, warps=None)
    parts[-1]['regions'] = skin_regions
    add('tee', tee, 0.004, 2800, 600, 'shirt', color='cloth')
    add('shirt', shirt, 0.004, 3000, 650, 'shirt', vis=False, color='cloth')
    add('collar', collar, 0.003, 500, 150, 'shirt', vis=False, color='cloth')
    add('jacket', jk, 0.004, 3600, 800, 'jacket', vis=False, color='cloth')
    add('undershirt', under, 0.003, 400, 120, 'undershirt', vis=False, color='cloth')
    add('tie', tie, 0.0025, 300, 80, 'tie', vis=False, color='cloth', rough=0.5)
    add('pants', pants, 0.004, 2800, 600, 'pants', color='jeans')
    add('belt', Union([belt, (buckle, 0.003)]), 0.003, 500, 120, 'belt', vis=False, color='cloth', rough=0.5)
    add('shoes', shoe_u, 0.003, 2000, 320, 'shoes', color='cloth', rough=0.55)
    add('soles', sole_u, 0.003, 700, 100, 'soles', color='cloth', rough=0.9)
    if not m:
        add('skirt_long', skirt_shape(0.62, 0.11), 0.004, 1600, 450, 'skirt', vis=False, color='cloth')
        add('skirt_short', skirt_shape(0.40, 0.09), 0.004, 1300, 380, 'skirt', vis=False, color='cloth')
        apr = Inter(Inter(Offset(Union([skirt_shape(0.5, 0.1)]), 0.006), Plane(V(0, 0, 0.03), V(0, 0, -1)), 0.004), Func(lambda P: np.abs(P[:, 0]) - 0.13, V(-.2, 0, 0), V(.2, 2, .3)), 0.004)
        add('apron', apr, 0.004, 700, 200, 'apron', vis=False, color='cloth', wmode='skirt')
    for hn, hsh in hair.items():
        add(hn, hsh, 0.0028, 3000 if hn != 'hair_buzz' else 1400, 480 if hn != 'hair_buzz' else 240, 'hair', wmode='hairlong' if hn == 'hair_long' else 'head', vis=False, color='hair', rough=0.7)
    add('cap', capbase, 0.003, 1100, 300, 'cap', wmode='head', vis=False, color='cloth')
    add('police_cap', Union([pcrown]), 0.003, 1100, 300, 'cap', wmode='head', vis=False, color='cloth')
    add('police_visor', visor, 0.0025, 300, 80, 'visor', wmode='head', vis=False, color='cloth', rough=0.3)
    add('badge', Ellipsoid(V(0.075 if m else .07, shy - 0.08, 0.135 if m else .125), V(0.018, 0.022, 0.006)), 0.002, 120, 40, 'badge', vis=False, color=None, rough=0.25)

    # everything solid, for ambient occlusion
    solid = Union([(body_solid, 0), (Union([tee, pants, shoe_u]), 0)])
    hair_any = Union(list(hair.values()))

    out_hi, out_lo = [], []
    for pt in parts:
        log('meshing', pt['name'])
        v, f = mesh(pt['shape'], pt['h'])
        log('  ', len(v), 'verts', len(f), 'tris')
        if len(f) == 0:
            log('  EMPTY'); continue
        for lod in ('hi', 'lo'):
            tgt = pt[lod]
            if pt.get('regions'):
                if lod == 'lo':
                    v, f = mesh(pt['shape'], pt['h'] * 2.2)
                v2, f2 = simplify_regions(v, f, pt['regions'], tgt)
            else:
                v2, f2 = simplify(v, f, tgt, pt['warps'])
            n2 = grad(pt['shape'], v2)
            f2 = fix_winding(v2, f2, n2)
            col = colours(pt, v2, n2, p, Q, eyes_c, eye_r, solid, hair_any)
            j, w = weights(pt, v2, B, segs, p)
            rec = dict(name=pt['name'], mat=pt['mat'], v=v2, n=n2, c=col, j=j, w=w, f=f2, visible=pt['vis'], rough=pt['rough'])
            (out_hi if lod == 'hi' else out_lo).append(rec)
            log('  ', lod, len(f2), 'tris')
    # eyes and brows (built directly)
    for lod, res in (('hi', (32, 20)), ('lo', (10, 6))):
        ev, ef, ec = eye_mesh(eyes_c, eye_r, *res)
        en = ev - np.repeat(np.array(eyes_c), len(ev) // 2, 0); en /= np.linalg.norm(en, axis=1, keepdims=True)
        j, w = skin_weights(ev, B, segs, only={'Head'})
        (out_hi if lod == 'hi' else out_lo).append(dict(name='eyes', mat='eyes', v=ev, n=en, c=ec, j=j, w=w, f=ef, visible=True, rough=0.12))
        bv, bf, bn = brow_mesh(brow_pts, skin, 6 if lod == 'hi' else 3, m)
        j, w = skin_weights(bv, B, segs, only={'Head'})
        (out_hi if lod == 'hi' else out_lo).append(dict(name='eyebrows', mat='eyebrows', v=bv, n=bn, c=np.full((len(bv), 4), 255, np.uint8), j=j, w=w, f=bf, visible=True, rough=0.9))
    return B, out_hi, out_lo


def colours(pt, v, n, p, Q, eyes_c, eye_r, solid, hair_any):
    N = len(v)
    c = np.ones((N, 3), np.float32)
    # ambient occlusion from the whole figure
    ao = np.zeros(N, np.float32)
    for i, dd in enumerate((0.006, 0.014, 0.03, 0.06)):
        dv = solid.ev(v + n * dd)
        ao += np.clip(dd - dv, 0, None) / dd * (0.5 ** i)
    ao = np.clip(1 - ao * (0.32 if pt['color'] == 'skin' else 0.5), 0.45 if pt['color'] != 'hair' else 0.72, 1)
    kind = pt['color']
    if kind == 'skin':
        lips = Union([Ellipsoid(Q(0, 1.6035, 0.0805), V(0.023, 0.0075, 0.011) * p['hd']), Ellipsoid(Q(0, 1.5925, 0.0775), V(0.021, 0.009, 0.011) * p['hd'])])
        dl = lips.ev(v)
        lk = np.clip(1 - (dl - 0.0006) / 0.0032, 0, 1) * (v[:, 2] > Q(0, 0, 0.07)[2])
        lipc = np.array([0.78, 0.5, 0.48] if p['m'] else [0.76, 0.4, 0.44], np.float32)
        c = c * (1 - lk[:, None]) + lipc * lk[:, None]
        for ec in eyes_c:
            de = np.linalg.norm(v - ec, axis=1) - eye_r
            lash = np.clip(1 - de / (0.0035 if p['m'] else 0.0045), 0, 1) * (v[:, 1] > ec[1] - 0.003)
            c *= (1 - 0.7 * lash)[:, None] if p['m'] else (1 - 0.85 * lash)[:, None]
        for sx in (1, -1):
            dn = np.linalg.norm((v - Q(sx * 0.0088, 1.631, 0.0925)) / np.array([0.0042, 0.0022, 0.004]), axis=1)
            c *= (1 - 0.75 * np.clip(1.4 - dn, 0, 1))[:, None]
        dm = np.linalg.norm((v - Q(0, 1.5985, 0.088)) / np.array([0.023, 0.0018, 0.012]), axis=1)
        c *= (1 - 0.45 * np.clip(1.3 - dm, 0, 1))[:, None]
        # subtle darker where hair would shadow / stubble on jaw for men
        if p['m']:
            jaw = np.clip((Q(0, 1.625, 0)[1] - v[:, 1]) / 0.03, 0, 1) * np.clip((v[:, 1] - Q(0, 1.55, 0)[1]) / 0.02, 0, 1) * (np.abs(v[:, 2] - 0.02) < 0.1) * (v[:, 1] > 1.5 * p['hd'])
            c *= (1 - 0.1 * jaw)[:, None]
        # nails a touch lighter
    elif kind == 'jeans':
        # side seams and a light fade on the thighs
        seam = np.zeros(N, np.float32)
        for sx in (1, -1):
            dx = np.abs(np.abs(v[:, 0]) - (p['hipx'] + 0.095)) * (np.sign(v[:, 0]) == sx)
            seam += np.exp(-(np.abs(v[:, 2] + 0.005) / 0.004) ** 2) * (v[:, 1] < p['hip'] - 0.05) * (np.sign(v[:, 0]) == sx) * (np.abs(v[:, 0]) > p['hipx'] + 0.03)
        c *= (1 - 0.25 * np.clip(seam, 0, 1))[:, None]
        fade = np.exp(-((v[:, 1] - (p['knee'] + 0.18)) / 0.12) ** 2) * (v[:, 2] > 0.02)
        c *= (1 + 0.12 * fade)[:, None]
        c = np.clip(c, 0, 1)
    elif kind == 'hair':
        c *= (0.88 + 0.12 * np.sin(v[:, 0] * 900 + v[:, 2] * 400) * np.sin(v[:, 1] * 300))[:, None]
    c *= ao[:, None]
    return np.concatenate([np.clip(c * 255, 0, 255), np.full((N, 1), 255)], 1).astype(np.uint8)


def weights(pt, v, B, segs, p):
    wm = pt['wmode']
    if wm == 'head':
        return skin_weights(v, B, segs, only={'Head'})
    if wm == 'hairlong':
        j, w = skin_weights(v, B, segs, only={'Head', 'Neck', 'Spine2'}, boost={'Head': 3.0})
        return j, w
    if wm == 'skirt':
        return skin_weights(v, B, segs, only={'Hips', 'LeftUpLeg', 'RightUpLeg', 'Spine'}, boost={'Hips': 2.5})
    if pt['name'].startswith('skirt'):
        return skin_weights(v, B, segs, only={'Hips', 'LeftUpLeg', 'RightUpLeg', 'Spine', 'LeftLeg', 'RightLeg'}, boost={'Hips': 2.0})
    if pt['color'] != 'skin':
        # clothes copy the weights of the body under them, so they move exactly like the skin they cover
        q = v.copy()
        for _ in range(3):
            d = BODY_FULL.ev(q)
            n = grad(BODY_FULL, q)
            q = q - n * d[:, None]
        return skin_weights(q, B, segs)
    return skin_weights(v, B, segs)


def eye_mesh(centres, r, nu, nv):
    V_, Fc, C = [], [], []
    base = 0
    for c in centres:
        verts, cols = [], []
        for i in range(nv + 1):
            th = np.pi * i / nv          # 0 at the front pole
            for jj in range(nu):
                ph = 2 * np.pi * jj / nu
                d = np.array([np.sin(th) * np.cos(ph), np.sin(th) * np.sin(ph), np.cos(th)], np.float32)
                verts.append(c + d * r)
                ang = th
                if ang < 0.3:
                    col = (6, 5, 5)
                elif ang < 0.66:
                    t = (ang - 0.3) / 0.36
                    col = (int(34 + 30 * t), int(22 + 16 * t), int(14 + 8 * t))
                elif ang < 0.74:
                    col = (22, 16, 13)
                else:
                    col = (226, 220, 212) if ang < 1.6 else (205, 186, 180)
                cols.append(col + (255,))
        for i in range(nv):
            for jj in range(nu):
                a = base + i * nu + jj; b = base + i * nu + (jj + 1) % nu
                c2 = a + nu; d2 = b + nu
                Fc += [[a, c2, b], [b, c2, d2]]
        V_ += verts; C += cols; base += len(verts)
    return np.array(V_, np.float32), np.array(Fc, np.int32), np.array(C, np.uint8)


def brow_mesh(brows, skin, seg, m):
    """thin tapered strips lying on the skin"""
    V_, Fc, N_ = [], [], []
    for pts in brows:
        pts = np.array(pts, np.float32)
        # resample along a smooth curve
        t = np.linspace(0, 1, seg * 3 + 1)
        cur = np.array([np.interp(t, np.linspace(0, 1, len(pts)), pts[:, k]) for k in range(3)]).T.astype(np.float32)
        cur = project(skin, cur, 4)
        nr = grad(skin, cur)
        cur = cur + nr * 0.0012
        base = len(V_)
        for i, q in enumerate(cur):
            tt = t[i]
            wdt = (0.0029 if m else 0.002) * np.sin(np.pi * (0.12 + 0.88 * tt)) ** 0.6 * (1.15 - 0.45 * tt) + 0.0004
            tg = cur[min(i + 1, len(cur) - 1)] - cur[max(i - 1, 0)]; tg /= np.linalg.norm(tg)
            up = np.cross(nr[i], tg); up /= np.linalg.norm(up)
            if up[1] < 0:
                up = -up
            V_ += [q + up * wdt, q - up * wdt * 0.6]
            N_ += [nr[i], nr[i]]
        for i in range(len(cur) - 1):
            a = base + 2 * i
            Fc += [[a, a + 1, a + 2], [a + 1, a + 3, a + 2]]
    v = np.array(V_, np.float32); f = np.array(Fc, np.int32); n = np.array(N_, np.float32)
    h = len(f) // 2
    f = np.concatenate([fix_winding(v, f[:h], n), fix_winding(v, f[h:], n)])
    return v, f, n


if __name__ == '__main__':
    sex = sys.argv[1]
    out = sys.argv[2]
    B, hi, lo = build(sex)
    bl = [(n, par, pos) for n, par, pos in B]
    s1 = glb.write(out + '.glb', bl, hi)
    s2 = glb.write(out + '_lo.glb', bl, [x for x in lo])
    log('wrote', out, s1, s2)
