"""Coral Heat cars: sculpted bodies from the same numbers the game uses (CT table).
Each car = paint (with a hollow cabin), glass, lights (alpha = light kind), trim (bumpers, grille, wells, mirrors, handles).
Output: assets/coralheat/cars.glb (one node per car type, child meshes named type:part)."""
import sys, json, struct, time
import numpy as np
from sdf import *


def V(*a):
    return np.array(a, F)

T0 = time.time()
CT = {
 'compact': dict(L=3.95, W=1.74, H=1.5, wb=2.5, wr=.31, ww=.2, clear=.16, belt=.6, hood=.58, trunk=.62, A=0.22, A2=0.06, C=-0.46, C2=-0.32, roofW=.8, nose=.42, tail=.58, cls='c', seams=[0.22, -0.15, -0.46]),
 'sedan': dict(L=4.78, W=1.84, H=1.45, wb=2.82, wr=.33, ww=.22, clear=.16, belt=.64, hood=.6, trunk=.66, A=0.165, A2=0.02, C=-0.33, C2=-0.2, roofW=.78, nose=.42, tail=.56, cls='s', seams=[0.165, -0.11, -0.33]),
 'sports': dict(L=4.45, W=1.9, H=1.27, wb=2.62, wr=.34, ww=.25, clear=.12, belt=.62, hood=.54, trunk=.62, A=0.14, A2=-0.04, C=-0.36, C2=-0.2, roofW=.72, nose=.34, tail=.54, cls='p', seams=[0.14, -0.14, -0.2]),
 'super': dict(L=4.6, W=2.02, H=1.14, wb=2.7, wr=.35, ww=.28, clear=.1, belt=.58, hood=.46, trunk=.62, A=0.2, A2=0.03, C=-0.36, C2=-0.13, roofW=.64, nose=.3, tail=.56, cls='x', seams=[0.2, -0.07, -0.13]),
 'suv': dict(L=4.88, W=1.97, H=1.82, wb=2.92, wr=.39, ww=.26, clear=.24, belt=.6, hood=.58, trunk=.62, A=0.24, A2=0.1, C=-0.48, C2=-0.42, roofW=.86, nose=.46, tail=.6, cls='u', seams=[0.24, -0.18, -0.48]),
 'pickup': dict(L=5.35, W=2.0, H=1.88, wb=3.35, wr=.4, ww=.27, clear=.27, belt=.58, hood=.57, trunk=.58, A=0.27, A2=0.13, C=-0.07, C2=-0.02, roofW=.86, nose=.45, tail=.56, cls='u', seams=[0.27, 0.035, -0.07], bed=1),
 'van': dict(L=5.25, W=2.02, H=2.25, wb=3.25, wr=.36, ww=.24, clear=.2, belt=.5, hood=.46, trunk=.5, A=0.4, A2=0.24, C=-0.49, C2=-0.48, roofW=.94, nose=.36, tail=.5, van=1, cls='v', seams=[0.4, -0.14, -0.49]),
 'muscle': dict(L=4.9, W=1.92, H=1.33, wb=2.85, wr=.35, ww=.26, clear=.14, belt=.64, hood=.6, trunk=.64, A=0.15, A2=0, C=-0.34, C2=-0.18, roofW=.76, nose=.5, tail=.58, cls='m', seams=[0.15, -0.11, -0.18]),
}


def log(*a):
    print(f'[{time.time() - T0:6.1f}s]', *a, flush=True)


def sstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def car(T):
    L, W, H, cl = T['L'], T['W'] / 2, T['H'], T['clear']
    A, A2, C, C2 = T['A'], T['A2'], T['C'], T['C2']
    beltH = T['belt'] * H
    van = T.get('van'); bed = T.get('bed')

    def top_y(z):
        zn = z / L
        h0 = np.minimum(T['hood'] * H, beltH)
        noseY = h0 - (.07 if T['cls'] not in 'px' else .13) - (.04 if T['cls'] == 'v' else 0)
        hood = h0 + (noseY - h0) * sstep(A, .5, zn) ** 1.6
        t0 = np.minimum(T['trunk'] * H, beltH + .03)
        trunk = t0 + (t0 - .06 - t0) * sstep(C, -.5, zn) ** 2.2
        roof = H - .02 * ((zn - (A2 + C2) / 2) / ((A2 - C2) / 2 + 1e-6)) ** 2
        ws = H + (hood - H) * sstep(A2, A, zn) ** .85
        rw = trunk + (H - trunk) * sstep(C, C2, zn) ** .8
        t = np.where(zn > A, hood, np.where(zn > A2, ws, np.where(zn > C2, roof, np.where(zn > C, rw, trunk))))
        if van:
            t = np.where(zn < C2 + .01, H - .02, t)
            t = np.where((zn >= C2) & (zn <= A), np.maximum(t, H - .02 - np.clip((zn - A2) / (A - A2 + 1e-6), 0, 1) ** 1.5 * (H - hood) * 0.0), t)
        if bed:
            t = np.where(zn < C, beltH + .02, t)
        return t

    def belt_y(z):
        zn = z / L
        return beltH * (1 - .035 * zn)

    def half_w(y, z):
        zn = z / L
        w = W * (1 - .05 * np.abs(zn * 2) ** 4)
        # plan view rounding at the nose and tail
        pw = np.where(zn > 0, 4.5 if T['cls'] not in 'vu' else 7.0, 6.0)
        w = w * np.clip(1 - np.abs(zn * 2) ** pw, 0.0004, 1) ** (1 / pw)
        b = belt_y(z)
        # slight tuck under at the sills, tumblehome above the belt
        lower = w * (0.955 + 0.045 * np.sin(np.clip((y - cl) / (b - cl), 0, 1) * np.pi * 0.9))
        t = top_y(z)
        k = np.clip((y - b) / np.maximum(t - b, .05), 0, 1)
        upper = w * (0.975 + (T['roofW'] - 0.975) * k ** 1.25)
        return np.where(y < b, lower, upper)

    def body_fn(P):
        x, y, z = P[:, 0], P[:, 1], P[:, 2]
        t = top_y(z)
        dz_e = 3e-3
        slope = (top_y(z + dz_e) - top_y(z - dz_e)) / (2 * dz_e)
        d_top = (y - t) / np.sqrt(1 + slope ** 2)
        d_bot = (cl + .05) - y
        d_x = np.abs(x) - half_w(y, z)
        d_z = np.abs(z) - L / 2
        d = smax(d_x, d_top, .06)
        d = smax(d, d_bot, .05)
        d = smax(d, d_z, .08)
        return d
    lo = V(-W - .1, 0, -L / 2 - .1); hi = V(W + .1, H + .1, L / 2 + .1)
    body = Func(body_fn, lo, hi)
    # wheel arches cut from the sides, with a small lip
    ax = [T['wb'] / 2, -T['wb'] / 2]
    archR = T['wr'] + .065
    arches = []
    for a in ax:
        def cyl(P, a=a, r=archR):
            return np.sqrt((P[:, 1] - T['wr']) ** 2 + (P[:, 2] - a) ** 2) - r
        side = lambda P: (W - .36) - np.abs(P[:, 0])
        arches.append(Func(lambda P, c=cyl, s=side: np.maximum(c(P), s(P)), V(-W - .2, 0, a - archR - .1), V(W + .2, T['wr'] + archR + .1, a + archR + .1)))
    archU = Union(arches)
    # low cars: the hood/deck sits below the wheel tops, so give them proper fender humps over each wheel
    archTop = T['wr'] + archR
    fen = []
    for a in ax:
        ty = float(top_y(np.array([a], F))[0])
        if ty < archTop + .12:
            Rf = archR + .1
            def fz(P, a=a, Rf=Rf):
                x, y, z = P[:, 0], P[:, 1], P[:, 2]
                r = np.sqrt((y - T['wr']) ** 2 + (z - a) ** 2) - Rf
                return np.maximum.reduce([r, (W - .52) - np.abs(x), np.abs(x) - W * .975, (cl + .06) - y])
            fen.append(Func(fz, V(-W - .1, 0, a - Rf - .2), V(W + .1, T['wr'] + Rf + .1, a + Rf + .2)))
    if fen:
        body = Union([(body, 0), (Union(fen), .14)])
    body2 = Sub(body, archU, .02)
    if bed:
        bz = C * L
        bedcut = Box(V(0, beltH + .5, (bz + (-L / 2)) / 2 - .02), V(W - .08, .5, (bz + L / 2) / 2 - .1), None, .02)
        body2 = Sub(body2, bedcut, .01)
    return dict(body=body, body2=body2, top_y=top_y, belt_y=belt_y, half_w=half_w, archR=archR, ax=ax)


def surf_z(shape, x, y, front, L):
    zs = np.linspace(0 if front else -L / 2 - .1, L / 2 + .1 if front else 0, 1200).astype(F)
    P = np.stack([np.full_like(zs, x), np.full_like(zs, y), zs], 1)
    d = shape.ev(P)
    inside = np.where(d < 0)[0]
    if not len(inside):
        return None
    return float(zs[inside.max()] if front else zs[inside.min()])


def simp1(v, f, target, keep=False):
    """one gentle decimation pass: repeated aggressive passes were tearing whole panels off"""
    import fast_simplification as fs
    if len(f) <= target:
        return v, f
    v2, f2 = fs.simplify(v.astype(np.float64), f.astype(np.int32), target_count=int(target), agg=3)
    if len(f2) > target * 1.5 and not keep:
        v2, f2 = fs.simplify(v2, f2, target_count=int(target), agg=6)
    return v2.astype(F), f2.astype(np.int32)


def crease_normals(v, f, gn, ang=38.0):
    """per-corner normals: average of the faces round a vertex that bend less than ang from this face;
    the smooth SDF normal is kept where it agrees, so curves stay smooth and flat panels stay flat"""
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    area = np.linalg.norm(fn, axis=1) + 1e-12
    fu = fn / area[:, None]
    cosT = np.cos(np.radians(ang))
    nv = len(v)
    vf = [[] for _ in range(nv)]
    for fi, tri in enumerate(f):
        for c in tri:
            vf[c].append(fi)
    out_v, out_n, out_f = [], [], np.zeros_like(f)
    key = {}
    for fi, tri in enumerate(f):
        for j, c in enumerate(tri):
            adj = vf[c]
            fa = fu[adj]
            m = fa @ fu[fi] >= cosT
            n = (fn[adj][m]).sum(0)
            n /= (np.linalg.norm(n) + 1e-12)
            g = gn[c] / (np.linalg.norm(gn[c]) + 1e-12)
            if g @ n > .96:
                n = g
            k = (c, round(float(n[0]), 2), round(float(n[1]), 2), round(float(n[2]), 2))
            idx = key.get(k)
            if idx is None:
                idx = key[k] = len(out_v); out_v.append(v[c]); out_n.append(n)
            out_f[fi, j] = idx
    return np.array(out_v, F), np.array(out_n, F), out_f.astype(np.int32)


def build_car(name, T):
    L, W, H = T['L'], T['W'] / 2, T['H']
    A, A2, C, C2 = T['A'], T['A2'], T['C'], T['C2']
    G = car(T)
    body, body2, top_y, belt_y, half_w = G['body'], G['body2'], G['top_y'], G['belt_y'], G['half_w']
    beltH = T['belt'] * H
    van = T.get('van'); bed = T.get('bed')
    # ---- windows
    sB = T['seams'][1] * L

    def win_fn(P):
        x, y, z = P[:, 0], P[:, 1], P[:, 2]
        b = belt_y(z) + .035
        t = top_y(z)
        hw = half_w(y, z)
        zn = z / L
        # windscreen + rear window: central part of the greenhouse top
        front = np.maximum.reduce([b + .02 - y, A2 * L + .035 - z, z - (A * L - .04), np.abs(x) - (hw - .075)])
        if van:
            front = np.maximum.reduce([b + .05 - y, A2 * L - .02 - z, z - (A * L - .03), np.abs(x) - (hw - .08), y - (t - .07)])
        rear = np.maximum.reduce([b + .03 - y, C * L + .05 - z, z - (C2 * L - .035), np.abs(x) - (hw - .075)]) if not (van or bed) else np.full(len(P), 1.0, F)
        if bed:
            rear = np.maximum.reduce([b + .1 - y, (C2 * L - .02) - z, z - (C2 * L + .2), np.abs(x) - (hw - .25), y - (t - .09)])
        # side windows: between the A and C pillars, B pillar left solid
        z0 = C2 * L + .07 if not van else C * L + .45
        z1 = A * L - .1 if not van else A2 * L - .08
        side = np.maximum.reduce([b - y, y - (t - .065), z0 - z, z - z1, (hw - .22) - np.abs(x), .045 - np.abs(z - sB)])
        if van:
            side = np.maximum(side, -(np.abs(z - (C * L + .5 + (A2 * L - C * L) * .45)) - .5))  # vans: front side windows + one rear pair
        return np.minimum.reduce([front, rear, side])
    winR = Func(win_fn, body.lo, body.hi)
    # ---- hollow cabin so the windows show an interior
    zc0 = (C2 * L - .12) if not (van) else (-L / 2 + .25)
    if bed:
        zc0 = C * L + .08
    zc1 = min(A * L + .08, T['wb'] / 2 - G['archR'] - .06)
    if not van:
        zc0 = max(zc0, -T['wb'] / 2 + G['archR'] + .06)
    fl = belt_y(0) - .3
    cab = Inter(Offset(body, -.035), Box(V(0, (fl + H) / 2, (zc0 + zc1) / 2), V(W, (H - fl) / 2, (zc1 - zc0) / 2), None, .05), .02)
    # ---- lights
    xh = W * .64
    hood_front = float(top_y(np.array([L / 2 - .25]))[0])
    yh = hood_front - (.1 if T['cls'] not in 'px' else .07)
    zf = surf_z(body2, xh, yh, True, L)
    yt = float(top_y(np.array([-L / 2 + .25]))[0]) - .1
    zr = surf_z(body2, W * .6, yt, False, L)
    hl = Union([Ellipsoid(V(s * xh, yh, zf), V(.19 if T['cls'] != 'x' else .22, .055 if T['cls'] in 'px' else .068, .26)) for s in (1, -1)])
    tl = Union([Ellipsoid(V(s * W * .6, yt, zr), V(.22, .06, .25)) for s in (1, -1)])
    if T['cls'] in 'svm':
        tl = Union([tl, Box(V(0, yt, zr - .02), V(W * .55, .018, .12), None, .01)])
    # grille + bumpers
    ygr = (T['clear'] + yh) / 2 + .01
    grR = Box(V(0, (T['clear'] + .2 + yh - .05) / 2, L / 2), V(W * (.4 if T['cls'] not in 'px' else .48), max(.04, (yh - .05 - T['clear'] - .2) / 2), .25), None, .03)
    bumpF = Func(lambda P: np.maximum((T['clear'] + .2) - P[:, 1], -(P[:, 2] - (L / 2 - .5))) * -1, V(-W - .1, 0, L / 2 - .6), V(W + .1, .6, L / 2 + .1))
    # region: low front band
    bandF = Func(lambda P: np.maximum(P[:, 1] - (T['clear'] + .2), (L / 2 - .38) - P[:, 2]), V(-W - .1, 0, L / 2 - .6), V(W + .1, .6, L / 2 + .1))
    bandR = Func(lambda P: np.maximum(P[:, 1] - (T['clear'] + .22), P[:, 2] + (L / 2 - .32)), V(-W - .1, 0, -L / 2 - .1), V(W + .1, .6, -L / 2 + .6))
    sill = Func(lambda P: np.maximum(P[:, 1] - (T['clear'] + .1 + (.08 if T['cls'] == 'u' else 0)), np.abs(P[:, 2]) - (L / 2 - .4)), V(-W - .1, 0, -L / 2), V(W + .1, .6, L / 2))
    trimBands = Union([bandF, bandR, sill])
    shell = lambda t_out, t_in: Inter(Offset(body2, t_out), Func(lambda P: -(body2.ev(P) + t_in), body.lo, body.hi))
    bandF2 = Func(lambda P: np.maximum(P[:, 1] - (T['clear'] + .25), (L / 2 - .5) - P[:, 2]), V(-W - .1, 0, L / 2 - .7), V(W + .1, .7, L / 2 + .1))
    bandR2 = Func(lambda P: np.maximum(P[:, 1] - (T['clear'] + .27), P[:, 2] + (L / 2 - .45)), V(-W - .1, 0, -L / 2 - .1), V(W + .1, .7, -L / 2 + .7))
    bumpers = Inter(shell(.016, .03), Union([bandF2, bandR2]), .012)
    sills = Inter(shell(.008, .02), Func(lambda P: np.maximum.reduce([P[:, 1] - (T['clear'] + .1 + (.1 if T['cls'] == 'u' else 0)), np.abs(P[:, 2]) - (T['wb'] / 2 - G['archR'] - .03), (W - .25) - np.abs(P[:, 0])]), V(-W - .1, 0, -L / 2), V(W + .1, .6, L / 2)), .008)

    # ---- the parts
    cutWin = Func(lambda P: np.maximum(win_fn(P), -(body2.ev(P) + .045)), body.lo, body.hi)
    lightPock = Union([Offset(hl, .004), Offset(tl, .004)])
    paint = Sub(Sub(body2, cab, .0), cutWin, .004)
    glass = Inter(Inter(Offset(body2, -.012), Func(lambda P: -(body2.ev(P) + .02), body.lo, body.hi)), winR, .002)
    lightsH = Inter(Inter(Offset(body2, .004), Func(lambda P: -(body2.ev(P) + .01), body.lo, body.hi)), hl, .003)
    lightsT = Inter(Inter(Offset(body2, .004), Func(lambda P: -(body2.ev(P) + .01), body.lo, body.hi)), tl, .003)
    grille = Inter(shell(.009, .03), grR, .004)
    bands = Inter(Inter(Offset(body2, .003), Func(lambda P: -(body2.ev(P) + .02), body.lo, body.hi)), trimBands, .003)
    # wheel wells (dark inner liner)
    wells = []
    for a in G['ax']:
        def wf(P, a=a):
            r = np.sqrt((P[:, 1] - T['wr']) ** 2 + (P[:, 2] - a) ** 2)
            ring = np.abs(r - (G['archR'] + .015)) - .012
            band = np.abs(np.abs(P[:, 0]) - (W - .2)) - .17
            return np.maximum.reduce([ring, band, (T['wr'] - .02) - P[:, 1]])
        wells.append(Func(wf, V(-W - .1, 0, a - .7), V(W + .1, 1.2, a + .7)))
    wells = Inter(Union(wells), Offset(body, .004), .004)  # keep the liners inside the bodywork
    # mirrors and handles
    mz = A * L - .12
    my = belt_y(mz) + .06
    mx = float(half_w(np.array([belt_y(mz) + .02]), np.array([mz]))[0])
    mirrors = Union([Union([(Box(V(s * (mx + .07), my, mz), V(.08, .045, .04), None, .03), 0), (RoundCone(V(s * (mx - .01), my - .02, mz + .01), V(s * (mx + .04), my - .01, mz), .015), .02)]) for s in (1, -1)])
    handles = []
    for sz in (T['seams'][0] - .06, T['seams'][1] - .06):
        if van and sz < T['seams'][1]:
            continue
        z = sz * L
        hx = float(half_w(np.array([belt_y(z) - .12]), np.array([z]))[0])
        for s in (1, -1):
            handles.append(Box(V(s * (hx + .006), belt_y(z) - .11, z), V(.012, .013, .075), None, .008))
    plates = Union([Box(V(0, T['clear'] + .3 if T['cls'] != 'x' else T['clear'] + .22, L / 2 + .0), V(.24, .06, .02), None, .008),
                    Box(V(0, T['clear'] + .38, -L / 2), V(.25, .065, .02), None, .008)])
    plates = Inter(plates, Func(lambda P: -(body2.ev(P) - .012), body.lo, body.hi), .002)
    plates = Inter(plates, Func(lambda P: body2.ev(P) + .02, body.lo, body.hi), .002)
    parts = [('paint', paint, .011, 7500 if T['cls'] in 'uv' or T.get('bed') else 6500), ('glass', glass, .011, 900), ('lightsH', lightsH, .005, 1000), ('lightsT', lightsT, .005, 1200),
             ('wells', wells, .012, 500), ('bumpers', bumpers, .007, 1600), ('sills', sills, .008, 500), ('grille', grille, .005, 900), ('mirrors', mirrors, .006, 400),
             ('handles', Union(handles), .004, 200), ('plates', plates, .005, 120)]
    out = {}
    for nm, sh, h, tgt in parts:
        if nm == 'glass':
            gs = Offset(body2, -.012)
            v, f = mesh(Inter(gs, Offset(winR, .05), .0), h)
            cen = v[f].mean(1)
            keep = (winR.ev(cen) < .004) & (np.abs(gs.ev(cen)) < .004)
            f = f[keep]
            used = np.unique(f); rm = -np.ones(len(v), np.int64); rm[used] = np.arange(len(used)); v = v[used]; f = rm[f].astype(np.int32)
            v2, f2 = simp1(v, f, tgt)
            n2 = grad(gs, v2); f2 = fix_winding(v2, f2, n2)
            v2, n2, f2 = crease_normals(v2, f2, n2)
            out[nm] = (v2, n2, f2, gs); log(name, nm, len(f), '->', len(f2)); continue
        v, f = mesh(sh, h)
        if len(f) == 0:
            log(name, nm, 'EMPTY'); continue
        v2, f2 = simp1(v, f, tgt, keep=(nm == 'paint'))
        n2 = grad(sh, v2)
        f2 = fix_winding(v2, f2, n2)
        v2, n2, f2 = crease_normals(v2, f2, n2)
        out[nm] = (v2, n2, f2, sh)
        log(name, nm, len(f), '->', len(f2))
    return out, G, (body2, cab, winR, trimBands, grR)


def colours(name, T, out, G, body2, cab, trimR, grRr):
    """vertex colours: AO, panel gaps on the paint, dark interior, light kinds in alpha"""
    L, W, H = T['L'], T['W'] / 2, T['H']
    solid = Union([body2])
    res = {}
    for nm, (v, n, f, sh) in out.items():
        N = len(v)
        c = np.ones((N, 3), np.float32)
        ao = np.zeros(N, np.float32)
        for i, dd in enumerate((.02, .05, .1)):
            dv = solid.ev(v + n * dd)
            ao += np.clip(dd - dv, 0, None) / dd * (0.5 ** i)
        ao = np.clip(1 - ao * .45, .4, 1)
        k = np.zeros(N, np.uint8)
        if nm == 'paint':
            inner = cab.ev(v) < .012  # surfaces of the hollow cabin
            c[inner] = (.11, .11, .12)
            # panel gaps: doors, hood, trunk
            gap = np.zeros(N, np.float32)
            belt = G['belt_y'](v[:, 2])
            side = (np.abs(v[:, 0]) > G['half_w'](v[:, 1], v[:, 2]) - .06) & (v[:, 1] < belt + .02) & (v[:, 1] > T['clear'] + .12)
            for i, s in enumerate(T['seams']):
                zz = s * L
                g = np.exp(-((v[:, 2] - zz) / .004) ** 2)
                gap = np.maximum(gap, g * side * (1 if i < 2 or v is None else 1))
            hz = T['A'] * L + .02  # hood seam across the top
            topm = (v[:, 1] > belt - .02) & (np.abs(v[:, 0]) < W * .9)
            gap = np.maximum(gap, np.exp(-((v[:, 2] - hz) / .005) ** 2) * topm * (T['cls'] != 'v'))
            if not T.get('van') and not T.get('bed'):
                tz = T['C'] * L - .02
                gap = np.maximum(gap, np.exp(-((v[:, 2] - tz) / .005) ** 2) * topm)
            c *= (1 - .8 * np.clip(gap, 0, 1))[:, None]
            band = trimR.ev(v) < 0
            gr = (grRr.ev(v) < 0)
            c[band] = (.075, .075, .08)
            slat = .5 + .5 * np.sign(np.sin(v[:, 1] * 150))
            c[gr] = np.stack([.03 + .05 * slat[gr]] * 3, 1)
        elif nm == 'glass':
            pass
        elif nm == 'lightsH':
            c[:] = (.95, .95, .92); k[:] = 0
        elif nm == 'lightsT':
            c[:] = (.75, .05, .04); k[:] = 1
            # amber indicators at the outer ends
            outer = np.abs(v[:, 0]) > W * .78
            c[outer] = (.9, .45, .05)
        elif nm == 'grille':
            sl = .5 + .5 * np.sign(np.sin(v[:, 1] * 110))
            c[:] = (.05, .05, .055)
            c *= (0.6 + 0.4 * sl)[:, None]
        elif nm in ('bumpers', 'sills'):
            c[:] = (.075, .075, .08)
        elif nm == 'wells':
            c[:] = (.03, .03, .03)
        elif nm == 'mirrors':
            c[:] = (.08, .08, .09)
        elif nm == 'handles':
            c[:] = (.55, .56, .58)
        elif nm == 'plates':
            c[:] = (.92, .92, .88); k[:] = 9
        if nm not in ('lightsH', 'lightsT', 'plates'):
            c *= ao[:, None]
        res[nm] = (np.clip(c * 255, 0, 255).astype(np.uint8), k)
    return res


def write_glb(path, cars):
    buf = bytearray(); views = []; accs = []

    def add(arr, target, comp, typ, norm=False, minmax=False):
        nonlocal buf
        while len(buf) % 4:
            buf.append(0)
        off = len(buf); b = arr.tobytes(); buf += b
        views.append({"buffer": 0, "byteOffset": off, "byteLength": len(b), "target": target})
        a = {"bufferView": len(views) - 1, "componentType": comp, "count": int(arr.shape[0]), "type": typ}
        if norm:
            a["normalized"] = True
        if minmax:
            a["min"] = [float(x) for x in arr.min(0)]; a["max"] = [float(x) for x in arr.max(0)]
        accs.append(a); return len(accs) - 1
    nodes = [{"name": "cars", "children": []}]; meshes = []
    mats = [{"name": "m", "pbrMetallicRoughness": {"baseColorFactor": [1, 1, 1, 1], "metallicFactor": 0, "roughnessFactor": .5}}]
    for cname, parts in cars.items():
        for pn, (v, n, f, col, k) in parts.items():
            c4 = np.concatenate([col, (k[:, None].astype(np.int32) * 20).clip(0, 255).astype(np.uint8)], 1)
            nn = np.concatenate([np.clip(np.round(n * 127), -127, 127), np.zeros((len(n), 1))], 1).astype(np.int8)
            at = {"POSITION": add(v.astype(np.float32), 34962, 5126, "VEC3", minmax=True),
                  "NORMAL": add(nn, 34962, 5120, "VEC3", True),
                  "COLOR_0": add(c4, 34962, 5121, "VEC4", True)}
            views[-2]["byteStride"] = 4
            fi = f.astype(np.uint16 if len(v) < 65535 else np.uint32).ravel()
            ii = add(fi.reshape(-1, 1), 34963, 5123 if fi.dtype == np.uint16 else 5125, "SCALAR")
            meshes.append({"name": cname + '__' + pn, "primitives": [{"attributes": at, "indices": ii, "material": 0}]})
            nodes.append({"name": cname + '__' + pn, "mesh": len(meshes) - 1}); nodes[0]["children"].append(len(nodes) - 1)
    while len(buf) % 4:
        buf.append(0)
    gl = {"asset": {"version": "2.0", "generator": "Coral Heat cars (made by Claude)"}, "extensionsUsed": ["KHR_mesh_quantization"], "extensionsRequired": ["KHR_mesh_quantization"],
          "scene": 0, "scenes": [{"nodes": [0]}], "nodes": nodes, "meshes": meshes, "materials": mats, "accessors": accs, "bufferViews": views, "buffers": [{"byteLength": len(buf)}]}
    js = json.dumps(gl, separators=(',', ':')).encode()
    while len(js) % 4:
        js += b' '
    out = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(buf)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(buf), 0x004E4942) + bytes(buf)
    open(path, 'wb').write(out); return len(out)


if __name__ == '__main__':
    names = sys.argv[2:] or list(CT)
    cars = {}
    for nm in names:
        out, G, (body2, cab, winR, tb, gr) = build_car(nm, CT[nm])
        cols = colours(nm, CT[nm], out, G, body2, cab, tb, gr)
        cars[nm] = {pn: (v, n, f, cols[pn][0], cols[pn][1]) for pn, (v, n, f, sh) in out.items()}
    log('wrote', write_glb(sys.argv[1], cars))
