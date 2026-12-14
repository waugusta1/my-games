"""Signed distance grid for a triangle mesh (voxelise surface, fill inside, Euclidean distance transform)."""
import numpy as np
from scipy import ndimage
from sdf import Shape, F


def sample_surface(v, f, spacing):
    """points on every triangle, about `spacing` apart"""
    a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]
    L = np.maximum(np.linalg.norm(b - a, axis=1), np.maximum(np.linalg.norm(c - b, axis=1), np.linalg.norm(a - c, axis=1)))
    n = np.clip(np.ceil(L / spacing).astype(int), 1, 64)
    out = []
    for k in np.unique(n):
        sel = n == k
        A, B, C = a[sel], b[sel], c[sel]
        ij = [(i, j) for i in range(k + 1) for j in range(k + 1 - i)]
        for i, j in ij:
            u, w = i / k, j / k
            out.append(A + (B - A) * u + (C - A) * w)
    return np.concatenate(out)


class GridSDF(Shape):
    def __init__(self, vol, lo, h):
        self.vol = vol.astype(F); self.lo0 = np.asarray(lo, F); self.h = F(h)
        n = np.array(vol.shape)
        self.lo = self.lo0.copy(); self.hi = self.lo0 + (n - 1) * self.h

    def ev(self, P, blo=None, bhi=None):
        q = (np.asarray(P, F) - self.lo0) / self.h
        n = np.array(self.vol.shape)
        qc = np.clip(q, 0, n - 1.001)
        i = np.floor(qc).astype(np.int64); t = (qc - i).astype(F)
        V = self.vol
        x0, y0, z0 = i[:, 0], i[:, 1], i[:, 2]
        x1, y1, z1 = x0 + 1, y0 + 1, z0 + 1
        tx, ty, tz = t[:, 0], t[:, 1], t[:, 2]
        c00 = V[x0, y0, z0] * (1 - tx) + V[x1, y0, z0] * tx
        c10 = V[x0, y1, z0] * (1 - tx) + V[x1, y1, z0] * tx
        c01 = V[x0, y0, z1] * (1 - tx) + V[x1, y0, z1] * tx
        c11 = V[x0, y1, z1] * (1 - tx) + V[x1, y1, z1] * tx
        d = (c00 * (1 - ty) + c10 * ty) * (1 - tz) + (c01 * (1 - ty) + c11 * ty) * tz
        # outside the grid: add the distance to the grid box
        out = np.linalg.norm(q - qc, axis=1) * self.h
        return (d + out).astype(F)


def mesh_sdf(v, f, h, pad=0.06, blur=0.0):
    lo = v.min(0) - pad; hi = v.max(0) + pad
    n = np.ceil((hi - lo) / h).astype(int) + 1
    pts = sample_surface(v, f, h * 0.45)
    ijk = np.round((pts - lo) / h).astype(np.int64)
    shell = np.zeros(tuple(n), bool)
    shell[ijk[:, 0], ijk[:, 1], ijk[:, 2]] = True
    shell = ndimage.binary_dilation(shell, iterations=1)
    inside = ndimage.binary_fill_holes(shell)
    inside &= ~shell | inside
    # signed distance: outside positive
    dout = ndimage.distance_transform_edt(~inside) * h
    din = ndimage.distance_transform_edt(inside) * h
    sd = (dout - din).astype(F)
    # the dilated shell makes the surface ~h too fat: pull it back
    sd += F(h * 1.0)
    if blur > 0:
        sd = ndimage.gaussian_filter(sd, blur / h)
    return GridSDF(sd, lo, h), inside.mean()
