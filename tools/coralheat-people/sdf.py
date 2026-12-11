"""Small signed-distance-field toolkit for sculpting the Coral Heat people.
Shapes evaluate on (N,3) float32 arrays. Every shape knows its bounding box so a big grid
is only evaluated where a shape can matter."""
import numpy as np

F = np.float32
FAR = F(1.0)


def _norm(v):
    v = np.asarray(v, F)
    return v / np.linalg.norm(v)


def smin(a, b, k):
    if k <= 0:
        return np.minimum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * 0.25


def smax(a, b, k):
    return -smin(-a, -b, k)


class Shape:
    lo = None
    hi = None
    tag = None  # bone / skinning hint

    def hits(self, blo, bhi, m):
        return np.all(self.lo - m <= bhi) and np.all(self.hi + m >= blo)

    def __call__(self, P, blo=None, bhi=None):
        return self.ev(P, blo, bhi)


def frame_from(fwd, up_hint=(0, 1, 0)):
    """3x3 rotation whose columns are local x,y,z; local y = fwd (long axis)."""
    y = _norm(fwd)
    h = np.asarray(up_hint, F)
    if abs(np.dot(h, y)) > 0.95:
        h = np.array([0, 0, 1], F) if abs(y[2]) < 0.9 else np.array([1, 0, 0], F)
    x = _norm(np.cross(y, h))
    z = np.cross(x, y)
    return np.stack([x, y, z], 1).astype(F)


class Ellipsoid(Shape):
    def __init__(self, c, r, R=None, tag=None):
        self.c = np.asarray(c, F); self.r = np.asarray(r, F); self.R = None if R is None else np.asarray(R, F); self.tag = tag
        e = float(np.max(self.r))
        self.lo = self.c - e; self.hi = self.c + e

    def ev(self, P, blo=None, bhi=None):
        q = P - self.c
        if self.R is not None:
            q = q @ self.R
        k0 = np.linalg.norm(q / self.r, axis=1)
        k1 = np.linalg.norm(q / (self.r * self.r), axis=1)
        return (k0 * (k0 - 1) / np.maximum(k1, 1e-9)).astype(F)


class Sphere(Ellipsoid):
    def __init__(self, c, r, tag=None):
        super().__init__(c, (r, r, r), tag=tag)

    def ev(self, P, blo=None, bhi=None):
        return (np.linalg.norm(P - self.c, axis=1) - self.r[0]).astype(F)


class RoundCone(Shape):
    """capsule from a (radius r1) to b (radius r2)"""

    def __init__(self, a, b, r1, r2=None, tag=None):
        if r2 is None:
            r2 = r1
        self.a = np.asarray(a, F); self.b = np.asarray(b, F); self.r1 = F(r1); self.r2 = F(r2); self.tag = tag
        m = max(r1, r2)
        self.lo = np.minimum(self.a, self.b) - m; self.hi = np.maximum(self.a, self.b) + m

    def ev(self, P, blo=None, bhi=None):
        a, b, r1, r2 = self.a, self.b, self.r1, self.r2
        ba = b - a; l2 = F(np.dot(ba, ba)); rr = r1 - r2; a2 = l2 - rr * rr; il2 = F(1.0) / l2
        pa = P - a
        y = pa @ ba
        z = y - l2
        xv = pa * l2 - np.outer(y, ba)
        x2 = np.einsum('ij,ij->i', xv, xv)
        y2 = y * y * l2; z2 = z * z * l2
        k = np.sign(rr) * rr * rr * x2
        d3 = (np.sqrt(np.maximum(x2 * a2 * il2, 0)) + y * rr) * il2 - r1
        d1 = np.sqrt(x2 + z2) * il2 - r2
        d2 = np.sqrt(x2 + y2) * il2 - r1
        out = np.where(np.sign(z) * a2 * z2 > k, d1, np.where(np.sign(y) * a2 * y2 < k, d2, d3))
        return out.astype(F)


class Box(Shape):
    def __init__(self, c, half, R=None, rnd=0.0, tag=None):
        self.c = np.asarray(c, F); self.h = np.asarray(half, F); self.R = None if R is None else np.asarray(R, F); self.rnd = F(rnd); self.tag = tag
        e = float(np.linalg.norm(self.h))
        self.lo = self.c - e; self.hi = self.c + e

    def ev(self, P, blo=None, bhi=None):
        q = P - self.c
        if self.R is not None:
            q = q @ self.R
        q = np.abs(q) - self.h + self.rnd
        o = np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(np.max(q, axis=1), 0) - self.rnd
        return o.astype(F)


class Plane(Shape):
    """half space: negative on the side the normal points AWAY from (d = dot(p-o,n))"""

    def __init__(self, o, n):
        self.o = np.asarray(o, F); self.n = _norm(n)
        self.lo = np.full(3, -9, F); self.hi = np.full(3, 9, F)

    def ev(self, P, blo=None, bhi=None):
        return ((P - self.o) @ self.n).astype(F)


class Func(Shape):
    def __init__(self, fn, lo, hi):
        self.fn = fn; self.lo = np.asarray(lo, F); self.hi = np.asarray(hi, F)

    def ev(self, P, blo=None, bhi=None):
        return self.fn(P).astype(F)


class Union(Shape):
    def __init__(self, items, k=0.0):
        """items: list of shapes or (shape, k) pairs; k = blend radius used when this item joins"""
        self.items = [(i, k) if isinstance(i, Shape) else (i[0], i[1]) for i in items]
        self.lo = np.min([s.lo for s, _ in self.items], 0); self.hi = np.max([s.hi for s, _ in self.items], 0)

    def ev(self, P, blo=None, bhi=None):
        d = None
        for s, k in self.items:
            if blo is not None and not s.hits(blo, bhi, 0.03 + k):
                continue
            v = s.ev(P, blo, bhi)
            d = v if d is None else smin(d, v, k)
        if d is None:
            return np.full(len(P), FAR, F)
        return d


class Sub(Shape):
    """a minus b"""

    def __init__(self, a, b, k=0.0):
        self.a, self.b, self.k = a, b, k
        self.lo, self.hi = a.lo, a.hi

    def ev(self, P, blo=None, bhi=None):
        d = self.a.ev(P, blo, bhi)
        if blo is not None and not self.b.hits(blo, bhi, 0.03 + self.k):
            return d
        return smax(d, -self.b.ev(P, blo, bhi), self.k)


class Inter(Shape):
    def __init__(self, a, b, k=0.0, box_from='a'):
        self.a, self.b, self.k = a, b, k
        src = a if box_from == 'a' else b
        self.lo, self.hi = src.lo, src.hi

    def ev(self, P, blo=None, bhi=None):
        return smax(self.a.ev(P, blo, bhi), self.b.ev(P, blo, bhi), self.k)


class Offset(Shape):
    def __init__(self, a, t):
        self.a, self.t = a, F(t)
        self.lo = a.lo - max(t, 0); self.hi = a.hi + max(t, 0)

    def ev(self, P, blo=None, bhi=None):
        return self.a.ev(P, blo, bhi) - self.t


class Shell(Shape):
    """hollow shell of thickness t around the surface of a"""

    def __init__(self, a, t):
        self.a, self.t = a, F(t)
        self.lo, self.hi = a.lo - t, a.hi + t

    def ev(self, P, blo=None, bhi=None):
        return np.abs(self.a.ev(P, blo, bhi)) - self.t


class Warp(Shape):
    """displace the field (adds a small function of position, eg. hair strands)"""

    def __init__(self, a, fn, amp):
        self.a, self.fn = a, fn
        self.lo, self.hi = a.lo - amp, a.hi + amp

    def ev(self, P, blo=None, bhi=None):
        return self.a.ev(P, blo, bhi) + self.fn(P).astype(F)


def mirror_x(p):
    p = np.asarray(p, F).copy(); p[0] = -p[0]; return p


# ---------------------------------------------------------------- meshing
def mesh(shape, h, pad=0.02, lo=None, hi=None, block=40):
    from skimage.measure import marching_cubes
    lo = (shape.lo - pad) if lo is None else np.asarray(lo, F)
    hi = (shape.hi + pad) if hi is None else np.asarray(hi, F)
    n = np.ceil((hi - lo) / h).astype(int) + 1
    vol = np.full(tuple(n), FAR, F)
    xs = [lo[i] + np.arange(n[i], dtype=F) * h for i in range(3)]
    for i0 in range(0, n[0], block):
        for j0 in range(0, n[1], block):
            for k0 in range(0, n[2], block):
                i1, j1, k1 = min(n[0], i0 + block + 1), min(n[1], j0 + block + 1), min(n[2], k0 + block + 1)
                blo = np.array([xs[0][i0], xs[1][j0], xs[2][k0]], F)
                bhi = np.array([xs[0][i1 - 1], xs[1][j1 - 1], xs[2][k1 - 1]], F)
                if not shape.hits(blo, bhi, 0.03):
                    continue
                X, Y, Z = np.meshgrid(xs[0][i0:i1], xs[1][j0:j1], xs[2][k0:k1], indexing='ij')
                P = np.stack([X.ravel(), Y.ravel(), Z.ravel()], 1)
                vol[i0:i1, j0:j1, k0:k1] = shape.ev(P, blo, bhi).reshape(X.shape)
    if vol.min() >= 0:
        return np.zeros((0, 3), F), np.zeros((0, 3), np.int32)
    v, f, _, _ = marching_cubes(vol, 0.0, spacing=(h, h, h))
    v = v.astype(F) + lo
    return v, f.astype(np.int32)


def grad(shape, P, e=4e-4):
    g = np.zeros_like(P)
    for i in range(3):
        d = np.zeros(3, F); d[i] = e
        g[:, i] = shape.ev(P + d) - shape.ev(P - d)
    n = np.linalg.norm(g, axis=1, keepdims=True)
    return g / np.maximum(n, 1e-9)


def _radial(c, r0, k, r1):
    L = r1 - r0
    rr = np.linspace(0, r1 * 1.001, 4000)
    g = np.where(rr < r0, k * rr, rr + (k - 1) * r0 * np.clip(1 - (rr - r0) / L, 0, 1))
    return rr, g


def warp_pts(P, warps, inverse=False):
    P = P.copy()
    for c, r0, k, r1 in (reversed(warps) if inverse else warps):
        c = np.asarray(c, F)
        rr, g = _radial(c, r0, k, r1)
        d = P - c
        r = np.linalg.norm(d, axis=1)
        m = r < (r1 if not inverse else g[-1])
        if not m.any():
            continue
        rn = np.interp(r[m], g, rr) if inverse else np.interp(r[m], rr, g)
        P[m] = c + d[m] * (rn / np.maximum(r[m], 1e-9))[:, None]
    return P


def simplify(v, f, target, warps=None):
    """quadric decimation; warps = list of (centre, r0, k, r1): regions that keep k times more detail"""
    import fast_simplification as fs
    if len(f) <= target:
        return v, f
    vv = warp_pts(v, warps) if warps else v
    v2, f2 = vv.astype(np.float64), f.astype(np.int32)
    for agg in (2, 3, 4, 6, 8, 11, 15):
        v2, f2 = fs.simplify(v2, f2, target_count=int(target), agg=agg)
        if len(f2) <= target * 1.06:
            break
    if warps:
        v2 = warp_pts(v2, warps, inverse=True)
    return v2.astype(F), f2.astype(np.int32)


def simplify_regions(v, f, region_of, budgets, warps=None):
    """split faces into regions, decimate each keeping the shared borders, stitch back together"""
    cen = v[f].mean(1)
    rid = region_of(cen)
    import fast_simplification as fs
    outv, outf = [], []
    base = 0
    for r, tgt in enumerate(budgets):
        fr = f[rid == r]
        if len(fr) == 0:
            continue
        used = np.unique(fr)
        remap = -np.ones(len(v), np.int64); remap[used] = np.arange(len(used))
        vr = v[used]; fr2 = remap[fr]
        if len(fr2) > tgt:
            vv = warp_pts(vr, warps) if warps else vr
            v2, f2 = vv.astype(np.float64), fr2.astype(np.int32)
            for agg in (2, 3, 4, 6, 8, 11, 15):
                v2, f2 = fs.simplify(v2, f2, target_count=int(tgt), agg=agg, preserve_border=True)
                if len(f2) <= tgt * 1.06:
                    break
            if warps:
                v2 = warp_pts(v2.astype(F), warps, inverse=True)
        else:
            v2, f2 = vr, fr2
        outv.append(np.asarray(v2, F)); outf.append(np.asarray(f2, np.int64) + base); base += len(v2)
    V_ = np.concatenate(outv); F_ = np.concatenate(outf)
    # weld identical border vertices
    key = np.round(V_ / 1e-6).astype(np.int64)
    _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
    inv = inv.ravel()
    V2 = V_[first]
    F2 = inv[F_]
    ok = (F2[:, 0] != F2[:, 1]) & (F2[:, 1] != F2[:, 2]) & (F2[:, 0] != F2[:, 2])
    return V2.astype(F), F2[ok].astype(np.int32)


def project(shape, v, it=3):
    """pull vertices back onto the zero surface after simplification"""
    for _ in range(it):
        d = shape.ev(v)
        n = grad(shape, v)
        v = v - n * d[:, None]
    return v


def fix_winding(v, f, nrm):
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    s = np.einsum('ij,ij->i', fn, nrm[f[:, 0]] + nrm[f[:, 1]] + nrm[f[:, 2]])
    if (s < 0).mean() > 0.5:
        f = f[:, [0, 2, 1]]
    return f
