"""Build the Coral Heat people from the MakeHuman CC0 body: man.glb, man_lo.glb, woman.glb, woman_lo.glb

The skin is the real MakeHuman hm08 mesh (anatomically sculpted body and face), the eyes are
MakeHuman's high-poly eye proxy with its iris texture baked to vertex colours, the rig and skin
weights are MPFB2's CC0 Mixamo rig. Clothes and hair are sculpted as signed-distance shells
around a blurred copy of that body, so they drape over it instead of showing anatomy.
Same part names, bone names and rest pose (arms 45 degrees down) as the old build.py, so the
game code (people.js, anims.js, driver.js) is unchanged.
usage: python3 build_mh.py OUTDIR
"""
import sys, os, time
import numpy as np
from scipy.spatial import cKDTree
from PIL import Image
from sdf import *
import mh, glb
from mhsdf import mesh_sdf, GridSDF

T0 = time.time()
A_ANG = np.radians(45)


def log(*a):
    print(f'[{time.time() - T0:6.1f}s]', *a, flush=True)


def V(*a):
    return np.array(a, F)


# ------------------------------------------------------------------ helpers from the old build
def hl_func(Q, levels):
    c = Q(0, 1.68, -0.01)
    ang = np.radians([a for a, _ in levels]); ys = np.array([Q(0, y, 0)[1] for _, y in levels], F)
    order = np.argsort(ang); ang = ang[order]; ys = ys[order]
    ang = np.concatenate([ang - 2 * np.pi, ang, ang + 2 * np.pi]); ys = np.concatenate([ys, ys, ys])
    return lambda P: np.interp(np.arctan2(P[:, 0] - c[0], P[:, 2] - c[2]), ang, ys)


def taper_hair(cran, hl, thick, ramp=0.03, base=0.0015, extra=None, noise=None, topk=1.0, headsh=None, quiff=None):
    cy = float(cran.c[1]); ry = float(cran.r[1])
    hsd = headsh

    def fn(P):
        up = np.clip((P[:, 1] - (cy - 0.005)) / (ry * 0.85), 0, 1)
        h = hl(P)
        t = base + 0.0015 + thick * (0.3 + topk * 0.7 * up * up) * np.clip((P[:, 1] - h) / ramp, 0, 1) ** 0.7
        if quiff is not None:
            qc, qr, qa = quiff
            t = t + qa * np.exp(-(((P[:, 0] - qc[0]) / qr[0]) ** 2 + ((P[:, 2] - qc[2]) / qr[2]) ** 2)) * np.clip((P[:, 1] - h) / (ramp * 1.5), 0, 1)
        d = hsd.ev(P) - t
        if noise is not None:
            d = d + noise(P) * np.clip((P[:, 1] - h) / ramp, 0, 1)
        return np.maximum(d, (h - P[:, 1]) * 0.8)
    sh = Func(fn, cran.lo - 0.03, cran.hi + 0.03)
    if extra:
        sh = Union([(sh, 0)] + extra)
    return Sub(sh, Offset(hsd, -0.003), 0)


def strands(amp, freq):
    return lambda P: amp * (np.sin(P[:, 0] * freq * 1.3 + np.sin(P[:, 2] * freq * .7) * 1.5) * np.sin(P[:, 2] * freq + P[:, 1] * 9))


class Clip(Shape):
    """evaluate a big shape only inside a box (keeps grids small)"""
    def __init__(self, s, lo, hi):
        self.s = s; self.lo = np.asarray(lo, F); self.hi = np.asarray(hi, F)

    def ev(self, P, blo=None, bhi=None):
        return self.s.ev(P)


def fit_ellipsoid(P):
    c = (P.max(0) + P.min(0)) / 2
    r = (P.max(0) - P.min(0)) / 2
    return c, r


def vnormals(v, f):
    n = np.zeros_like(v, dtype=np.float64)
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    for k in range(3):
        np.add.at(n, f[:, k], fn)
    return (n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)).astype(F)


def top4(W):
    idx = np.argsort(-W, axis=1)[:, :4]
    ww = np.take_along_axis(W, idx, 1)
    ww[ww < ww[:, :1] * 0.02] = 0
    ww /= np.maximum(ww.sum(1, keepdims=True), 1e-9)
    return idx.astype(np.uint8), ww.astype(np.float32)


def fit_proxy(mhclo, Vb):
    """MakeHuman proxy fitting: each proxy vertex = barycentric mix of 3 base vertices + scaled offset"""
    lines = open(mhclo).read().split('\n')
    sc = {}
    rows = []
    on = False
    for ln in lines:
        a = ln.split()
        if not a:
            continue
        if a[0] in ('x_scale', 'y_scale', 'z_scale'):
            sc[a[0][0]] = (int(a[1]), int(a[2]), float(a[3]))
        elif a[0] == 'verts':
            on = True
        elif on:
            if len(a) == 9:
                rows.append([float(x) for x in a])
            elif len(a) == 1:
                rows.append([float(a[0]), 0, 0, 1, 0, 0, 0, 0, 0])
            else:
                on = False
    R = np.array(rows)
    i = R[:, :3].astype(int); w = R[:, 3:6]; o = R[:, 6:9]
    s = np.array([abs(Vb[sc[k][0], j] - Vb[sc[k][1], j]) / sc[k][2] for j, k in enumerate('xyz')])
    return (Vb[i] * w[:, :, None]).sum(1) + o * s


# ------------------------------------------------------------------ build
def build(sex):
    m = sex == 'm'
    b = mh.build_body(sex)
    Vall = b['V'].astype(F); P = {k: np.asarray(v, F) for k, v in b['P'].items()}
    groups = b['groups']
    faces_body = mh.tri_faces(list(zip(b['faces'], b['fgrp'])), lambda g: g == 'body')
    faces_eyeh = mh.tri_faces(list(zip(b['faces'], b['fgrp'])), lambda g: g in ('helper-l-eye', 'helper-r-eye'))
    faces_lash = mh.tri_faces(list(zip(b['faces'], b['fgrp'])), lambda g: 'eyelashes' in g)
    B = [(n, mh.ORDER.index(mh.PARENT[n]) if mh.PARENT[n] else -1, P[n]) for n in mh.ORDER]
    W = b['W']

    # body signed distance (sharp, for AO / hair / projection) and blurred (for clothes)
    log('sdf')
    allf = np.concatenate([faces_body, faces_eyeh])
    BODY, frac = mesh_sdf(Vall, allf, 0.0035)
    BODYS = GridSDF(__import__('scipy.ndimage', fromlist=['x']).gaussian_filter(BODY.vol, 2.6), BODY.lo0, BODY.h)
    log('  inside', frac)

    # measurements (same names as the old body.py p dict)
    hip = float(P['Hips'][1]); shy = float(P['LeftArm'][1])
    p = dict(m=m, hip=hip, shy=shy, knee=float(P['LeftLeg'][1]), hipx=float(P['LeftUpLeg'][0]), sh=float(P['LeftArm'][0]),
             neck=float(P['Neck'][1]), head=float(P['Head'][1]))
    S_ = {s: P[n + 'Arm'] for s, n in ((1, 'Left'), (-1, 'Right'))}
    E_ = {s: P[n + 'ForeArm'] for s, n in ((1, 'Left'), (-1, 'Right'))}
    W_ = {s: P[n + 'Hand'] for s, n in ((1, 'Left'), (-1, 'Right'))}
    HE = {s: P[n + 'Hand_End'] for s, n in ((1, 'Left'), (-1, 'Right'))}

    # skull -> the old canonical head space (so the old hair & hat designs fit this head)
    hv = Vall[groups['body']]
    eyes_c = []
    eyes_v = fit_proxy(f'{mh.MH}/eyes/high-poly/high-poly.mhclo', b['V'])
    ev_obj = mh.load_obj(f'{mh.MH}/eyes/high-poly/high-poly.obj')
    half = len(eyes_v) // 2
    ex = eyes_v[:, 0]
    for sgn in (1, -1):
        sel = (ex * sgn) > 0
        eyes_c.append(eyes_v[sel].mean(0).astype(F))
    eyey = float(np.mean([e[1] for e in eyes_c])); eyez = float(np.mean([e[2] for e in eyes_c]))
    top = float(P['HeadTop_End'][1])
    sk = hv[(hv[:, 1] > eyey + 0.012) & (np.abs(hv[:, 0]) < 0.13) & (np.abs(hv[:, 2] - P['Head'][2]) < 0.16)]
    cc, cr = fit_ellipsoid(sk)
    # cranium: centre a bit below the top, radii from the skull's widest extents
    cran_c = V(0, top - cr[1] * 0 - 0.097 * ((top - (eyey + 0.012)) / 0.07) * 0 - 0.097, cc[2])
    old_c = V(0, 1.682, -0.014); old_r = V(0.0755, 0.097, 0.099)
    sx_ = cr[0] / old_r[0]; sz_ = cr[2] / old_r[2]
    s = float((sx_ + sz_) / 2)
    o = V(0, top, cc[2]) - (old_c + V(0, old_r[1], 0)) * s
    Q = lambda x, y, z: o + V(x, y, z) * s
    cran = Ellipsoid(Q(0, 1.682, -0.014), old_r * s)
    log('head scale', s, 'cran', cran.c, cran.r, 'eyes', eyes_c)

    BODYc = Clip(BODY, BODY.lo, BODY.hi)

    # ---------------------------------------------------------------- clothes
    def arm_cut(sx, L, r=0.1):
        d = (W_[sx] - S_[sx]); d = d / np.linalg.norm(d)
        beyond = Plane(S_[sx] + d * L, -d)
        cyl = RoundCone(S_[sx] - d * 0.05, HE[sx] + d * 0.08, r, r)
        return Inter(beyond, cyl, 0.0)

    ua = float(np.linalg.norm(E_[1] - S_[1])); fa = float(np.linalg.norm(W_[1] - E_[1]))
    torso_box = Clip(BODYS, V(-0.9, hip - 0.25, -0.4), V(0.9, shy + 0.25, 0.4))
    neck_cut = Ellipsoid(V(0, shy + 0.07, 0.03), V(0.068 if m else 0.062, 0.075, 0.11))

    def top_garment(off, sleeve_len, bottom, neck=neck_cut, flare=0.009):
        g = Func(lambda P_: torso_box.ev(P_) - off - flare * np.clip((hip + 0.09 - P_[:, 1]) / 0.12, 0, 1), torso_box.lo - 0.05, torso_box.hi + 0.05)
        g = Inter(g, Plane(V(0, bottom, 0), V(0, -1, 0)), 0.008)
        for sx in (1, -1):
            g = Sub(g, arm_cut(sx, sleeve_len), 0.004)
        g = Sub(g, neck, 0.006)
        # head and neck above the collar line
        g = Inter(g, Plane(V(0, shy + 0.1, 0), V(0, 1, 0)), 0.0)
        g = Sub(g, RoundCone(V(0, shy + 0.05, P['Neck'][2]), V(0, shy + 0.3, P['Neck'][2] + 0.02), 0.083 if m else 0.073, 0.083 if m else 0.073), 0.008)
        return g

    tee = top_garment(0.012, ua * 0.48, hip - 0.085, flare=0.014)
    shirt = top_garment(0.014, ua + fa - 0.02, hip + 0.0, Ellipsoid(V(0, shy + 0.075, 0.02), V(0.062 if m else .058, 0.075, 0.1)), flare=0.0)
    collar_core = RoundCone(V(0, shy - 0.01, -0.006), V(0, shy + 0.09, -0.012), 0.072 if m else .066, 0.062 if m else .056)
    collar = Inter(Shell(collar_core, 0.0045), Plane(V(0, shy + 0.075, 0), V(0, 1, 0.55)), 0.003)
    collar = Inter(collar, Plane(V(0, shy + 0.02, 0), V(0, -1, -0.5)), 0.003)
    collar = Sub(collar, Box(V(0, shy + 0.05, 0.08), V(0.016, 0.06, 0.04)), 0.003)
    jk = top_garment(0.03, ua + fa - 0.035, hip - 0.13, Ellipsoid(V(0, shy + 0.075, -0.01), V(0.068 if m else .062, 0.08, 0.12)))
    vy0 = hip + 0.235 * (shy - hip) / 0.455

    def vfn(P_):
        a = (vy0 + 2.5 * np.abs(P_[:, 0])) - P_[:, 1]
        return np.maximum(a * 0.55, 0.015 - P_[:, 2])
    vreg = Func(vfn, V(-0.3, vy0 - 0.01, 0.0), V(0.3, shy + 0.3, 0.3))
    jk = Sub(jk, vreg, 0.004)
    under = Inter(Offset(torso_box, 0.019), vreg, 0.002)
    under = Inter(under, Plane(V(0, shy + 0.075, 0), V(0, 1, 0.2)), 0.002)
    for sx in (1, -1):
        under = Sub(under, arm_cut(sx, 0.0, 0.11), 0.0)
    tiew = Func(lambda P_: np.maximum(np.abs(P_[:, 0]) - (0.018 + np.clip((shy + 0.03 - P_[:, 1]) * 0.08, 0, 0.012)), np.maximum(P_[:, 1] - (shy + 0.03), (hip + 0.2) - P_[:, 1])), V(-0.05, hip, 0), V(0.05, shy + 0.1, 0.3))
    tie = Inter(Inter(Offset(torso_box, 0.0235), tiew, 0.003), Plane(V(0, 0, 0.03), V(0, 0, -1)), 0.002)
    knot_z = float(chest_z(BODYS, shy + 0.02)) + 0.022
    tie = Union([tie, (Ellipsoid(V(0, shy + 0.022, knot_z), V(0.016, 0.014, 0.012)), 0.004)])

    # trousers
    BODYL = GridSDF(__import__('scipy.ndimage', fromlist=['x']).gaussian_filter(BODY.vol, 4.5), BODY.lo0, BODY.h)
    leg_box = Clip(BODYL, V(-0.35, 0.0, -0.3), V(0.35, hip + 0.2, 0.3))
    waist = Plane(V(0, hip + 0.025, 0), V(0, 1, 0.12))
    pants = Inter(Offset(leg_box, 0.016), waist, 0.006)
    pants = Inter(pants, Plane(V(0, 0.075, 0), V(0, -1, 0)), 0.004)
    for sx in (1, -1):
        pants = Sub(pants, arm_cut(sx, ua * 0.8, 0.09), 0.0)
    belt = Inter(Inter(Offset(leg_box, 0.017), Plane(V(0, hip + 0.027, 0), V(0, 1, 0.12)), 0.003), Plane(V(0, hip - 0.004, 0), V(0, -1, -0.12)), 0.003)
    bz = float(chest_z(BODYS, hip + 0.013)) + 0.02
    buckle = Box(V(0, hip + 0.012, bz), V(0.021, 0.016, 0.006), None, 0.004)

    # shoes: an upper around the blurred foot and a flat sole
    feet = Clip(BODYS, V(-0.35, -0.02, -0.15), V(0.35, 0.16, 0.32))
    ank = 0.105
    feet = Clip(BODY, V(-0.35, -0.02, -0.15), V(0.35, 0.16, 0.32))
    shoe_up = Inter(Offset(feet, 0.011), Plane(V(0, ank, 0), V(0, 1, -0.25)), 0.006)
    shoe_up = Inter(shoe_up, Plane(V(0, 0.009, 0), V(0, -1, 0)), 0.002)

    def sole_fn(P_):
        Q2 = P_.copy(); Q2[:, 1] = 0.022
        return np.maximum(feet.ev(Q2) - 0.013, np.abs(P_[:, 1] - 0.0075) - 0.0075)
    sole = Func(sole_fn, V(-0.35, -0.01, -0.15), V(0.35, 0.03, 0.32))
    shoe_up = Sub(shoe_up, Offset(BODYc, -0.002), 0)

    # skirts (women)
    def skirt_shape(length, flare):
        top_ = hip + 0.06
        c = Func(lambda P_: (np.sqrt(P_[:, 0] ** 2 + ((P_[:, 2] + 0.012) / 0.86) ** 2) - (0.16 + flare * np.clip((top_ - P_[:, 1]) / length, 0, 1) ** 1.3)) * 0.9, V(-0.5, hip - length - 0.05, -0.5), V(0.5, top_ + 0.05, 0.5))
        skb = Inter(Offset(leg_box, 0.034), Plane(V(0, hip - 0.06, 0), V(0, -1, 0)), 0.01)
        sk_ = Union([(skb, 0), (Inter(c, Plane(V(0, top_ - 0.04, 0), V(0, 1, 0))), 0.03)])
        sk_ = Inter(sk_, Plane(V(0, top_, 0), V(0, 1, 0)), 0.006)
        sk_ = Inter(sk_, Plane(V(0, top_ - length, 0), V(0, -1, 0)), 0.006)
        for sx in (1, -1):
            sk_ = Sub(sk_, arm_cut(sx, ua * 0.8, 0.09), 0.0)
        return sk_

    # ---------------------------------------------------------------- hair & hats (old designs in the fitted head space)
    headsh = Clip(BODY, cran.lo - 0.1, cran.hi + 0.1)
    H_short = [(0, 1.733), (18, 1.735), (34, 1.728), (50, 1.71), (66, 1.698), (78, 1.69), (85, 1.655), (92, 1.69), (110, 1.672), (140, 1.638), (180, 1.618), (-140, 1.638), (-110, 1.672), (-92, 1.69), (-85, 1.655), (-78, 1.69), (-66, 1.698), (-50, 1.71), (-34, 1.728), (-18, 1.735)]
    hair = {}
    if m:
        hair['hair_short'] = taper_hair(cran, hl_func(Q, H_short), 0.0105, 0.05, noise=strands(0.0011, 150), topk=1.1, headsh=headsh, quiff=(Q(0, 0, 0.0), V(0.055, 0, 0.08), 0.006))
        hair['hair_buzz'] = taper_hair(cran, hl_func(Q, [(a, y + (0.004 if abs(a) < 70 else 0)) for a, y in H_short]), 0.004, 0.012, base=0.001, topk=0.6, headsh=headsh)
        cf = lambda P_: 0.0022 * np.sin(P_[:, 0] * 300) * np.sin(P_[:, 1] * 300) * np.sin(P_[:, 2] * 300)
        hair['hair_curly'] = taper_hair(cran, hl_func(Q, [(a, y - 0.004) for a, y in H_short]), 0.016, 0.03, noise=cf, topk=0.8, headsh=headsh)
    else:
        H_f = [(0, 1.718), (30, 1.712), (60, 1.698), (78, 1.688), (90, 1.7), (115, 1.672), (150, 1.63), (180, 1.615), (-150, 1.63), (-115, 1.672), (-90, 1.7), (-78, 1.69), (-60, 1.705), (-30, 1.722)]
        cap = taper_hair(cran, hl_func(Q, H_f), 0.008, 0.035, noise=strands(0.0008, 170), topk=0.8, headsh=headsh)
        y_e = eyey - 0.005
        y_b = y_e - 0.215
        zf = eyez - 0.062

        def fall_fn(P_):
            Q2 = P_.copy(); Q2[:, 1] = np.maximum(P_[:, 1], y_e)
            dn = np.clip((y_e - P_[:, 1]) / (y_e - y_b), 0, 1)
            t = 0.014 + 0.012 * dn ** 1.3 + 0.0025 * np.sin(np.arctan2(P_[:, 0], P_[:, 2] - cc[2]) * 9 + P_[:, 1] * 30)
            d = headsh.ev(Q2) - t
            d = np.maximum(d, (y_b - P_[:, 1]) + 0.012 * np.cos(P_[:, 0] * 40))   # hem, a little uneven
            d = np.maximum(d, (P_[:, 2] - zf) * 0.9)                                # nothing in front of the ears
            return d
        fall = Func(fall_fn, V(-0.2, y_b - 0.05, cc[2] - 0.25), V(0.2, y_e + 0.06, cc[2] + 0.25))
        lng = Union([(cap, 0), (fall, 0.03)])
        lng = Warp(lng, lambda P_: 0.0016 * np.sin(P_[:, 0] * 220 + P_[:, 2] * 70), 0.002)
        lng = Sub(lng, Union([(Offset(headsh, 0.003), 0), (RoundCone(V(0, P['Neck'][1] - 0.05, P['Neck'][2]), V(0, P['Head'][1] + 0.02, P['Head'][2] + 0.01), 0.055 if not m else 0.06, 0.05), 0.01)]), 0.003)
        hair['hair_long'] = lng
        bun = Union([(cap, 0), (Sphere(Q(0, 1.735, -0.105), 0.042 * s), 0.02)])
        hair['hair_bun'] = Sub(Warp(bun, strands(0.0012, 160), 0.0015), Offset(headsh, -0.003), 0)
    capc = Inter(Offset(cran, 0.012), Plane(Q(0, 1.688, 0.0), V(0, -1, 0.2)), 0.004)
    capc = Sub(capc, Offset(cran, 0.0), 0)
    brim = Inter(Ellipsoid(Q(0, 1.704, 0.1), V(0.078, 0.006, 0.07) * s), Plane(Q(0, 1.7, 0.05), V(0, 0, -1)), 0.004)
    capbase = Union([(capc, 0), (brim, 0.006), (Sphere(Q(0, 1.783, -0.01), 0.008 * s), 0.003)])
    pcrown = Inter(Box(Q(0, 1.74, -0.012), V(0.1, 0.045, 0.11) * s, None, 0.012), Func(lambda P_, c=Q(0, 1.7, -0.012): np.sqrt(P_[:, 0] ** 2 + ((P_[:, 2] - c[2]) / 1.12) ** 2) - (0.084 * s + np.clip(P_[:, 1] - c[1], 0, 0.1) * 0.25), Q(-.2, 1.6, -.2), Q(.2, 1.9, .2)), 0.008)
    pcrown = Sub(pcrown, Offset(cran, 0.0), 0)
    visor = Inter(Ellipsoid(Q(0, 1.7, 0.095), V(0.078, 0.0055, 0.055) * s), Plane(Q(0, 1.7, 0.055), V(0, 0, -1)), 0.003)
    badge_z = float(chest_z(BODYS, shy - 0.08, x=0.075 if m else 0.07)) + 0.018
    badge = Ellipsoid(V(0.075 if m else .07, shy - 0.08, badge_z), V(0.018, 0.022, 0.006))

    parts = []

    def add(name, shape, h, tri_hi, tri_lo, mat, wmode='body', rough=0.8, vis=True, color='cloth'):
        parts.append(dict(name=name, shape=shape, h=h, hi=tri_hi, lo=tri_lo, mat=mat, wmode=wmode, rough=rough, vis=vis, color=color))

    add('tee', tee, 0.003, 3400, 1000, 'shirt')
    add('shirt', shirt, 0.004, 3000, 1000, 'shirt', vis=False)
    add('collar', collar, 0.003, 500, 150, 'shirt', vis=False)
    add('jacket', jk, 0.004, 3600, 1100, 'jacket', vis=False)
    add('undershirt', under, 0.003, 400, 120, 'undershirt', vis=False)
    add('tie', tie, 0.0025, 300, 80, 'tie', vis=False, rough=0.5)
    add('pants', pants, 0.0035, 3200, 1000, 'pants', color='jeans')
    add('belt', Union([belt, (buckle, 0.003)]), 0.003, 500, 120, 'belt', vis=False, rough=0.5)
    add('shoes', shoe_up, 0.003, 2000, 320, 'shoes', rough=0.55)
    add('soles', sole, 0.003, 700, 100, 'soles', rough=0.9)
    if not m:
        add('skirt_long', skirt_shape(0.62, 0.11), 0.004, 1600, 450, 'skirt', vis=False, wmode='skirt')
        add('skirt_short', skirt_shape(0.40, 0.09), 0.004, 1300, 380, 'skirt', vis=False, wmode='skirt')
        apr = Inter(Inter(Offset(skirt_shape(0.5, 0.1), 0.006), Plane(V(0, 0, 0.03), V(0, 0, -1)), 0.004), Func(lambda P_: np.abs(P_[:, 0]) - 0.13, V(-.2, 0, 0), V(.2, 2, .3)), 0.004)
        add('apron', apr, 0.004, 700, 200, 'apron', vis=False, wmode='skirt')
    for hn, hsh in hair.items():
        add(hn, hsh, 0.0022, {'hair_buzz': 1800, 'hair_long': 5200}.get(hn, 4200), 480 if hn != 'hair_buzz' else 240, 'hair', wmode='hairlong' if hn == 'hair_long' else 'head', vis=False, color='hair', rough=0.7)
    add('cap', capbase, 0.003, 1100, 300, 'cap', wmode='head', vis=False)
    add('police_cap', pcrown, 0.003, 1100, 300, 'cap', wmode='head', vis=False)
    add('police_visor', visor, 0.0025, 300, 80, 'visor', wmode='head', vis=False, rough=0.3)
    add('badge', badge, 0.002, 120, 40, 'badge', vis=False, color=None, rough=0.25)

    # ---------------------------------------------------------------- weights for anything: copy from the nearest skin
    bodyv = np.unique(faces_body)
    tree = cKDTree(Vall[bodyv])
    Wb = W[bodyv]
    hidx = mh.ORDER.index('Head')

    def body_weights(q, k=4):
        d, i = tree.query(q, k=k)
        wt = 1 / np.maximum(d, 1e-4) ** 2
        Wq = (Wb[i] * wt[:, :, None]).sum(1) / wt.sum(1, keepdims=True)
        return Wq

    def weights_for(pt, v):
        wm = pt['wmode']
        if wm == 'head':
            Wq = np.zeros((len(v), len(mh.ORDER))); Wq[:, hidx] = 1
            return top4(Wq)
        q = v.copy()
        for _ in range(4):
            d = BODY.ev(q); n = grad(BODY, q); q = q - n * d[:, None]
        Wq = body_weights(q)
        if wm == 'hairlong':
            # hair rides on the head, the lower part follows neck and upper back a little
            t = np.clip((P['Head'][1] + 0.02 - v[:, 1]) / 0.12, 0, 1)
            Wh = np.zeros_like(Wq); Wh[:, hidx] = 1
            Wn = np.zeros_like(Wq); Wn[:, mh.ORDER.index('Neck')] = 0.6; Wn[:, mh.ORDER.index('Spine2')] = 0.4
            Wq = Wh * (1 - t[:, None]) + Wn * t[:, None]
        if wm == 'skirt':
            # skirts hang from the hips, legs pull the hem a little
            keep = [mh.ORDER.index(n) for n in ('Hips', 'Spine', 'LeftUpLeg', 'RightUpLeg')]
            W2 = np.zeros_like(Wq); W2[:, keep] = Wq[:, keep]
            W2[:, mh.ORDER.index('Hips')] += 1.2
            Wq = W2
        return top4(Wq)

    # ---------------------------------------------------------------- colours
    solid = Union([(BODYc, 0), (Union([tee, pants, shoe_up]), 0)])

    def ao_of(v, n, kind):
        ao = np.zeros(len(v), F)
        for i, dd in enumerate((0.006, 0.014, 0.03, 0.06)):
            dv = solid.ev(v + n * dd)
            ao += np.clip(dd - dv, 0, None) / dd * (0.5 ** i)
        return np.clip(1 - ao * (0.3 if kind == 'skin' else 0.5), 0.5 if kind != 'hair' else 0.72, 1)

    def cloth_colours(pt, v, n):
        c = np.ones((len(v), 3), F)
        if pt['color'] == 'jeans':
            seam = np.exp(-(np.abs(v[:, 2] + 0.005) / 0.004) ** 2) * (v[:, 1] < hip - 0.05) * (np.abs(v[:, 0]) > p['hipx'] + 0.03)
            c *= (1 - 0.25 * np.clip(seam, 0, 1))[:, None]
            fade = np.exp(-((v[:, 1] - (p['knee'] + 0.18)) / 0.12) ** 2) * (n[:, 2] > 0.3)
            c = np.clip(c * (1 + 0.12 * fade)[:, None], 0, 1)
        elif pt['color'] == 'hair':
            c *= (0.88 + 0.12 * np.sin(v[:, 0] * 900 + v[:, 2] * 400) * np.sin(v[:, 1] * 300))[:, None]
        c *= ao_of(v, n, pt['color'])[:, None]
        return np.concatenate([np.clip(c * 255, 0, 255), np.full((len(v), 1), 255)], 1).astype(np.uint8)

    # skin detail on the full-resolution MakeHuman mesh, then carried to each LOD
    uv = np.zeros((len(Vall), 2))
    for f, fu in zip(b['faces'], b['fuv']):
        for a_, t_ in zip(f, fu):
            uv[a_] = b['VT'][t_]
    def mask(name):
        im = np.asarray(Image.open(f'{mh.MPFB}/textures/{name}').convert('L').resize((512, 512), Image.BILINEAR), F) / 255
        from scipy import ndimage
        im = ndimage.gaussian_filter(im, 1.2)
        x = np.clip((uv[:, 0] * 511).astype(int), 0, 511); y = np.clip(((1 - uv[:, 1]) * 511).astype(int), 0, 511)
        return im[y, x]
    lips = mask('mpfb_lips.jpg'); lids = mask('mpfb_eyelids.jpg')
    vn_full = vnormals(Vall, faces_body)
    skin_c = np.ones((len(Vall), 3), F)
    lipc = np.array([0.80, 0.52, 0.5] if m else [0.78, 0.42, 0.46], F)
    lk = np.clip(lips * 1.4, 0, 1)
    skin_c = skin_c * (1 - lk[:, None]) + lipc * lk[:, None]
    skin_c *= (1 - (0.28 if m else 0.42) * np.clip(lids * 1.2, 0, 1))[:, None]
    if not m:
        # a touch of colour on the cheeks
        for sgn in (1, -1):
            ch = np.exp(-np.sum(((Vall - (eyes_c[0 if sgn > 0 else 1] + V(0.004 * sgn, -0.035, 0.0))) / V(0.02, 0.016, 0.03)) ** 2, 1))
            skin_c = skin_c * (1 - 0.12 * ch[:, None]) + np.array([0.95, 0.62, 0.62], F) * (0.12 * ch[:, None])
    else:
        # stubble shadow on the jaw and upper lip
        mouth = (eyes_c[0] + eyes_c[1]) / 2 + V(0, -0.075, 0)
        jaw = np.exp(-np.sum(((Vall - mouth - V(0, -0.012, -0.03)) / V(0.06, 0.035, 0.055)) ** 2, 1)) * (vn_full[:, 2] > -0.3)
        skin_c *= (1 - 0.13 * jaw * (1 - lk))[:, None]
    # nostrils and inner ears darker (deep, facing away from light)
    nose = (eyes_c[0] + eyes_c[1]) / 2 + V(0, -0.045, 0.012)
    nos = np.exp(-np.sum(((Vall - nose) / V(0.02, 0.008, 0.03)) ** 2, 1)) * (vn_full[:, 1] < -0.4)
    skin_c *= (1 - 0.55 * np.clip(nos, 0, 1))[:, None]
    # fingernails / toenails lighter
    for sgn, n_ in ((1, 'Left'), (-1, 'Right')):
        d = HE[sgn] - W_[sgn]; L = np.linalg.norm(d); d /= L
        t = (Vall - W_[sgn]) @ d
        nail = (t > L * 0.72) * (np.linalg.norm(Vall - W_[sgn], axis=1) < L * 1.4) * np.clip(vn_full @ V(sgn * 0.7, 0.7, 0), 0, 1) ** 2
        skin_c = skin_c * (1 - 0.25 * nail[:, None]) + np.array([1.0, 0.9, 0.88], F) * 0.25 * nail[:, None]

    # eyes: high-poly proxy, iris texture to vertex colours
    eim = np.asarray(Image.open(f'{mh.MH}/eyes/materials/brown_eye.png').convert('RGB'), F) / 255
    e_uv = np.zeros((len(eyes_v), 2))
    for f, fu in zip(ev_obj[2], ev_obj[3]):
        for a_, t_ in zip(f, fu):
            e_uv[a_] = ev_obj[1][t_]
    hh, ww = eim.shape[:2]
    eim = eim * np.array([0.78, 0.86, 0.9], F)
    e_col = eim[np.clip(((1 - e_uv[:, 1]) * (hh - 1)).astype(int), 0, hh - 1), np.clip((e_uv[:, 0] * (ww - 1)).astype(int), 0, ww - 1)]
    # drop the transparent cornea shell (its faces all map to one corner of the texture)
    e_tris = np.array([[f[0], f[i], f[i + 1]] for f, fu in zip(ev_obj[2], ev_obj[3]) for i in range(1, len(f) - 1)
                       if not (np.mean([ev_obj[1][t][0] for t in fu]) > 0.85 and np.mean([ev_obj[1][t][1] for t in fu]) < 0.15)])
    ev_used = np.unique(e_tris); er = -np.ones(len(eyes_v), np.int64); er[ev_used] = np.arange(len(ev_used))
    eyes_v = eyes_v[ev_used]; e_col = e_col[ev_used]; e_tris = er[e_tris]

    brow_pts = []
    for k_, sgn in enumerate((1, -1)):
        e = eyes_c[k_]
        offs = [(-0.017, 0.016), (-0.006, 0.0205), (0.006, 0.022), (0.017, 0.0205), (0.027, 0.015)] if m else [(-0.016, 0.018), (-0.004, 0.0235), (0.009, 0.0255), (0.02, 0.023), (0.028, 0.017)]
        pts = np.array([e + V(sgn * dx, dy, 0.05) for dx, dy in offs], F)
        t = np.linspace(0, 1, 40)
        cur = np.array([np.interp(t, np.linspace(0, 1, len(pts)), pts[:, k]) for k in range(3)]).T.astype(F)
        for _ in range(60):
            cur[:, 2] -= np.clip(headsh.ev(cur), -0.003, 0.003)
        brow_pts.append((cur, t))
    for cur, t in brow_pts:
        d = np.min(np.linalg.norm(Vall[:, None, :] - cur[None, :, :], axis=2), axis=1)
        k = np.argmin(np.linalg.norm(Vall[:, None, :] - cur[None, :, :], axis=2), axis=1)
        tt = t[k]
        wdt = (0.0024 if m else 0.0017) * np.sin(np.pi * (0.1 + 0.9 * tt)) ** 0.5 * (1.2 - 0.5 * tt) + 0.0008
        br = np.clip(1.6 - np.maximum(d - 0.0034, 0) / wdt, 0, 1) * (vn_full[:, 2] > 0.1)
        hairy = 0.85 + 0.15 * np.sin(Vall[:, 0] * 2400 + Vall[:, 1] * 900)
        skin_c *= (1 - (0.93 if m else 0.88) * br * hairy)[:, None]
    out = {'hi': [], 'lo': []}
    # ---- skin (MakeHuman mesh, decimated by region)
    hand_pl = [(W_[sx] - (W_[sx] - S_[sx]) / np.linalg.norm(W_[sx] - S_[sx]) * 0.012, (W_[sx] - S_[sx]) / np.linalg.norm(W_[sx] - S_[sx])) for sx in (1, -1)]
    hy = p['head']

    def skin_regions(C):
        r = np.full(len(C), 3)
        r[C[:, 1] > hy - 0.03 + 0.25 * (C[:, 2] - P['Head'][2])] = 0
        for i, (o_, d_) in enumerate(hand_pl):
            r[(C - o_) @ d_ > 0] = 1 + i
        return r
    used = np.unique(faces_body)
    remap = -np.ones(len(Vall), np.int64); remap[used] = np.arange(len(used))
    sv = Vall[used]; sf = remap[faces_body]
    s_tree = cKDTree(sv)
    for lod, bud in (('hi', [9000, 2600, 2600, 7000] if m else [9000, 2600, 2600, 8000]), ('lo', [1300, 220, 220, 1100] if m else [1200, 200, 200, 1250])):
        v2, f2 = simplify_regions(sv.astype(F), sf.astype(np.int32), skin_regions, bud)
        n2 = vnormals(v2, f2)
        d, i = s_tree.query(v2, k=3)
        wt = 1 / np.maximum(d, 1e-5) ** 2; wt /= wt.sum(1, keepdims=True)
        col = (skin_c[used][i] * wt[:, :, None]).sum(1)
        col *= ao_of(v2, n2, 'skin')[:, None]
        Wq = (W[used][i] * wt[:, :, None]).sum(1)
        j, w = top4(Wq)
        c4 = np.concatenate([np.clip(col * 255, 0, 255), np.full((len(v2), 1), 255)], 1).astype(np.uint8)
        out[lod].append(dict(name='skin', mat='skin', v=v2, n=n2, c=c4, j=j, w=w, f=f2, visible=True, rough=0.6))
        log('skin', lod, len(f2), 'tris')
    # ---- eyes
    for lod in ('hi', 'lo'):
        ev = eyes_v.astype(F); ef = e_tris
        if lod == 'lo':
            ev, ef = simplify(ev, ef.astype(np.int32), 240)
            ecc = e_col[cKDTree(eyes_v).query(ev)[1]]
        else:
            ecc = e_col
        en = np.zeros_like(ev)
        for k_, c_ in enumerate(eyes_c):
            sel = (ev[:, 0] > 0) == (c_[0] > 0)
            en[sel] = ev[sel] - c_
        en /= np.linalg.norm(en, axis=1, keepdims=True)
        Wq = np.zeros((len(ev), len(mh.ORDER))); Wq[:, hidx] = 1
        j, w = top4(Wq)
        c4 = np.concatenate([np.clip(ecc * 255, 0, 255), np.full((len(ev), 1), 255)], 1).astype(np.uint8)
        out[lod].append(dict(name='eyes', mat='eyes', v=ev, n=en, c=c4, j=j, w=w, f=fix_winding(ev, ef.astype(np.int32), en), visible=True, rough=0.12))
    # ---- eyebrows (strips on the brow) + eyelashes (MakeHuman helper geometry)
    lash_v = Vall[np.unique(faces_lash)]
    lremap = -np.ones(len(Vall), np.int64); lremap[np.unique(faces_lash)] = np.arange(len(lash_v))
    lash_f = lremap[faces_lash]
    for lod in ('hi', 'lo'):
        ln_ = vnormals(lash_v, lash_f)
        bf = np.concatenate([lash_f, lash_f[:, ::-1] + len(lash_v)])
        bv = np.concatenate([lash_v, lash_v]); bn = np.concatenate([ln_, -ln_])
        Wq = np.zeros((len(bv), len(mh.ORDER))); Wq[:, hidx] = 1
        j, w = top4(Wq)
        out[lod].append(dict(name='eyebrows', mat='eyebrows', v=bv.astype(F), n=bn.astype(F), c=np.full((len(bv), 4), 255, np.uint8), j=j, w=w, f=bf.astype(np.int32), visible=True, rough=0.9))

    # ---- clothes, hair, hats
    for pt in parts:
        log('meshing', pt['name'])
        v, f = mesh(pt['shape'], pt['h'])
        v, f = drop_bits(v, f)
        if len(f) == 0:
            log('  EMPTY'); continue
        for lod in ('hi', 'lo'):
            if lod == 'lo':
                v, f = drop_bits(*mesh(pt['shape'], max(pt['h'] * 2.2, 0.0065)))
            v2, f2 = simplify(v, f, pt[lod])
            hh_ = pt['h'] * (2.2 if lod == 'lo' else 1)
            while len(f2) > pt[lod] * 1.3 and hh_ < pt['h'] * 4:
                hh_ *= 1.5
                vv, ff = drop_bits(*mesh(pt['shape'], hh_))
                v2, f2 = simplify(vv, ff, pt[lod])
            n2 = grad(pt['shape'], v2)
            f2 = fix_winding(v2, f2, n2)
            col = cloth_colours(pt, v2, n2) if pt['color'] else np.full((len(v2), 4), 255, np.uint8)
            j, w = weights_for(pt, v2)
            out[lod].append(dict(name=pt['name'], mat=pt['mat'], v=v2, n=n2, c=col, j=j, w=w, f=f2, visible=pt['vis'], rough=pt['rough']))
            log('  ', lod, len(f2), 'tris')
    return B, out['hi'], out['lo']


def drop_bits(v, f, keep=0.04):
    """remove small loose pieces (stray blobs where a cut missed)"""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    if len(f) == 0:
        return v, f
    n = len(v)
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]])
    g = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n))
    nc, lab = connected_components(g, directed=False)
    fl = lab[f[:, 0]]
    cnt = np.bincount(fl, minlength=nc)
    ok = cnt[fl] >= keep * cnt.max()
    return v, f[ok]


def chest_z(sd, y, x=0.0):
    """front surface z of a body at height y"""
    zs = np.linspace(0.35, -0.1, 400).astype(F)
    Pp = np.stack([np.full_like(zs, x), np.full_like(zs, y), zs], 1)
    d = sd.ev(Pp)
    k = np.argmax(d <= 0)
    return zs[k]


def brow_mesh(brows, skin, seg, m):
    V_, Fc, N_ = [], [], []
    for pts in brows:
        pts = np.array(pts, F)
        t = np.linspace(0, 1, seg * 3 + 1)
        cur = np.array([np.interp(t, np.linspace(0, 1, len(pts)), pts[:, k]) for k in range(3)]).T.astype(F)
        # slide back onto the skin along -z, then settle
        for _ in range(40):
            d = skin.ev(cur)
            cur[:, 2] -= np.clip(d, -0.004, 0.004)
        cur = project(skin, cur, 4)
        nr = grad(skin, cur)
        cur = cur + nr * 0.0012
        base = len(V_)
        for i, q in enumerate(cur):
            tt = t[i]
            wdt = (0.0031 if m else 0.0021) * np.sin(np.pi * (0.12 + 0.88 * tt)) ** 0.6 * (1.15 - 0.45 * tt) + 0.0004
            tg = cur[min(i + 1, len(cur) - 1)] - cur[max(i - 1, 0)]; tg /= np.linalg.norm(tg)
            up = np.cross(nr[i], tg); up /= np.linalg.norm(up)
            if up[1] < 0:
                up = -up
            V_ += [q + up * wdt, q - up * wdt]; N_ += [nr[i], nr[i]]
        for i in range(len(cur) - 1):
            a = base + 2 * i
            Fc += [[a, a + 1, a + 2], [a + 1, a + 3, a + 2]]
    V_ = np.array(V_, F); N_ = np.array(N_, F); Fc = np.array(Fc, np.int32)
    Fc = fix_winding(V_, Fc, N_)
    return V_, Fc, N_


if __name__ == '__main__':
    outdir = sys.argv[1] if len(sys.argv) > 1 else '.'
    which = sys.argv[2] if len(sys.argv) > 2 else 'mf'
    for sex in which:
        B, hi, lo = build(sex)
        nm = 'man' if sex == 'm' else 'woman'
        bones = [(n, par, wp) for n, par, wp in B]
        for parts, suf in ((hi, ''), (lo, '_lo')):
            sz = glb.write(os.path.join(outdir, nm + suf + '.glb'), bones, parts, nm)
            log(nm + suf, 'tris', sum(len(p_['f']) for p_ in parts), 'visible', sum(len(p_['f']) for p_ in parts if p_['visible']), 'bytes', sz)
