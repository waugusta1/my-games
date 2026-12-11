"""Coral Heat guns, sculpted: pistol, smg, shotgun, rifle (carbine). Barrel along -Z.
Each gun -> two meshes: metal and non-metal (polymer / wood), vertex colours. Output assets/coralheat/guns.glb"""
import sys, json, struct
import numpy as np
from sdf import *


def V(*a):
    return np.array(a, F)


def rx(a):
    c, s = np.cos(a), np.sin(a)
    return np.array([[1, 0, 0], [0, c, -s], [0, s, c]], F)


def rbox(c, h, r, rot=None):
    return Box(V(*c), V(*h), None if rot is None else rx(rot), r)


def grooves(base, axis, period, depth, width, side_only=None, lo=None, hi=None):
    """cut repeating grooves across a shape (serrations, rails, pump grooves)"""
    def fn(P):
        q = P[:, axis] / period
        g = (np.abs(q - np.floor(q) - .5) - .5 * (1 - width / period)) * period
        return g
    ref = Func(fn, base.lo, base.hi)
    return ref


def sub_slots(base, axis, period, width, region):
    def fn(P):
        q = P[:, axis] / period
        d = (np.abs(q - np.floor(q) - .5) * period) - width / 2  # negative inside a slot
        return np.maximum(-d * -1, region.ev(P)) if False else np.maximum(d, region.ev(P))
    return Sub(base, Func(fn, region.lo, region.hi), 0.0005)


def pistol():
    metal, poly = [], []
    slide = rbox((0, .035, -.06), (.0135, .015, .095), .004)
    slide = sub_slots(slide, 2, .006, .0024, Box(V(0, .036, .022), V(.02, .012, .016)))  # rear serrations
    slide = Sub(slide, rbox((.011, .046, -.045), (.006, .008, .022), .002), .001)  # ejection port
    slide = Sub(slide, RoundCone(V(0, .034, -.17), V(0, .034, -.15), .0045), .0005)  # bore
    metal += [Union([(slide, 0), (rbox((0, .053, -.143), (.0025, .003, .004), .001), .001), (rbox((0, .053, .028), (.009, .003, .004), .001), .001)])]
    frame = rbox((0, .012, -.058), (.012, .011, .088), .003)
    frame = Union([(frame, 0), (rbox((0, -.048, .034), (.0135, .058, .026), .009, -.32), .012)])
    frame = Union([(frame, 0), (rbox((0, -.105, .055), (.014, .006, .027), .003, -.32), .003)])  # mag base
    guard = Sub(rbox((0, -.006, -.018), (.0055, .015, .026), .012), rbox((0, -.003, -.016), (.02, .010, .019), .008), .002)
    trig = RoundCone(V(0, .0, -.012), V(0, -.016, -.006), .0032, .0028)
    poly += [Union([(frame, 0), (guard, .004), (trig, .002)])]
    sock = dict(Grip=[0, -.045, .03], Foregrip=[0, -.05, .0], Muzzle=[0, .034, -.165])
    return metal, poly, sock


def rifle():
    metal, poly = [], []
    upper = rbox((0, .03, -.02), (.017, .022, .125), .004)
    upper = Sub(upper, rbox((.016, .032, -.01), (.006, .008, .028), .002), .001)  # ejection port
    rail = rbox((0, .057, -.17), (.011, .0045, .3), .001)
    rail = sub_slots(rail, 2, .0158, .0055, Box(V(0, .06, -.17), V(.02, .0025, .31)))
    lower = rbox((0, -.012, .008), (.016, .02, .095), .004)
    well = rbox((0, -.04, -.045), (.019, .018, .036), .004)
    hg = rbox((0, .03, -.29), (.026, .026, .155), .013)
    hg = sub_slots(hg, 2, .032, .016, Box(V(0, .03, -.29), V(.04, .008, .13)))  # side vents
    barrel = Union([RoundCone(V(0, .03, -.44), V(0, .03, -.6), .0088, .0085), (rbox((0, .03, -.47), (.012, .014, .012), .003), .002)])
    fh = Sub(RoundCone(V(0, .03, -.595), V(0, .03, -.64), .0115, .0112), Union([rbox((0, .03, -.625), (.02, .0018, .012), .0005), rbox((0, .03, -.625), (.0018, .02, .012), .0005), RoundCone(V(0, .03, -.65), V(0, .03, -.6), .006)]), .0008)
    fsight = Union([rbox((0, .067, -.43), (.004, .012, .006), .002), rbox((0, .062, .065), (.011, .009, .016), .003)])
    buffer = RoundCone(V(0, .02, .1), V(0, .02, .24), .0155)
    ch = rbox((0, .05, .11), (.014, .005, .012), .002)
    metal += [Union([(upper, 0), (rail, .001), (lower, .004), (well, .006), (barrel, .002), (fh, .001), (fsight, .002), (buffer, .004), (ch, .002)])]
    grip = rbox((0, -.075, .075), (.014, .05, .021), .008, -.36)
    stock = Union([(rbox((0, .006, .29), (.022, .042, .075), .011, .08), 0), (rbox((0, -.03, .3), (.018, .02, .06), .008, .25), .015)])
    stock = Sub(stock, RoundCone(V(0, .02, .2), V(0, .02, .34), .015), .002)
    stock = Union([stock, (RoundCone(V(0, .02, .21), V(0, .02, .34), .016), .003)])
    pad = rbox((0, -.004, .366), (.023, .05, .006), .004, .1)
    guard = Sub(rbox((0, -.03, .035), (.006, .014, .03), .012), rbox((0, -.027, .035), (.02, .009, .023), .008), .002)
    # curved magazine as a chain of slabs
    mag = []
    for i in range(12):
        t = i / 11
        mag.append((rbox((0, -.065 - t * .11, -.048 - t * t * .045), (.012, .012, .029), .004, -.15 - t * .35), .006))
    mag = Union(mag)
    poly += [Union([(hg, 0), (grip, .0), (stock, .0), (pad, .003), (guard, .004), (mag, .0)])]
    sock = dict(Grip=[0, -.07, .072], Foregrip=[0, .0, -.26], Muzzle=[0, .03, -.63])
    return metal, poly, sock


def smg():
    metal, poly = [], []
    rec = Union([RoundCone(V(0, .022, .1), V(0, .022, -.22), .021), (rbox((0, .002, -.04), (.018, .02, .14), .006), .01)])
    rec = Sub(rec, rbox((.02, .03, -.03), (.006, .008, .025), .002), .001)
    barrel = Union([RoundCone(V(0, .022, -.22), V(0, .022, -.33), .009), (RoundCone(V(0, .022, -.33), V(0, .022, -.37), .013), .002)])
    hood = Sub(rbox((0, .05, -.228), (.012, .014, .007), .006), RoundCone(V(0, .052, -.25), V(0, .052, -.21), .0075), .001)
    rsight = rbox((0, .052, .035), (.009, .01, .01), .003)
    rods = Union([RoundCone(V(s * .02, .01, .1), V(s * .02, .01, .27), .004) for s in (1, -1)])
    cock = RoundCone(V(.0, .045, -.06), V(0, .045, -.2), .006)
    metal += [Union([(rec, 0), (barrel, .002), (hood, .003), (rsight, .003), (rods, .002), (cock, .003)])]
    hg = rbox((0, .006, -.19), (.023, .025, .065), .014)
    hg = sub_slots(hg, 2, .016, .006, Box(V(0, -.012, -.19), V(.03, .01, .06)))
    grip = rbox((0, -.06, .06), (.014, .048, .02), .008, -.3)
    mag = Union([(rbox((0, -.028 - t * .1, -.04 - t * t * .09), (.011, .012, .016), .003, -.2 - t * .45), .004) for t in np.linspace(0, 1, 12)])
    butt = rbox((0, .0, .28), (.026, .045, .01), .006)
    guard = Sub(rbox((0, -.02, .012), (.006, .014, .028), .012), rbox((0, -.017, .012), (.02, .009, .021), .008), .002)
    poly += [Union([(hg, 0), (grip, 0), (mag, 0), (butt, 0), (guard, .004)])]
    sock = dict(Grip=[0, -.055, .055], Foregrip=[0, -.012, -.2], Muzzle=[0, .022, -.365])
    return metal, poly, sock


def shotgun():
    metal, poly = [], []
    rec = rbox((0, .012, .02), (.02, .026, .1), .006)
    rec = Sub(rec, rbox((.019, .018, .0), (.006, .01, .035), .002), .001)
    barrel = RoundCone(V(0, .026, -.08), V(0, .026, -.6), .0118, .0112)
    barrel = Sub(barrel, RoundCone(V(0, .026, -.61), V(0, .026, -.58), .0085), .0006)
    tube = RoundCone(V(0, -.004, -.06), V(0, -.004, -.53), .011)
    bead = Sphere(V(0, .039, -.585), .0028)
    guard = Sub(rbox((0, -.018, .065), (.006, .014, .03), .012), rbox((0, -.015, .065), (.02, .009, .023), .008), .002)
    metal += [Union([(rec, 0), (barrel, .004), (tube, .004), (bead, .001), (guard, .004)])]
    pump = rbox((0, -.003, -.26), (.022, .02, .085), .014)
    pump = sub_slots(pump, 2, .017, .006, Box(V(0, -.003, -.26), V(.03, .03, .075)))
    wrist = rbox((0, -.03, .14), (.017, .03, .05), .012, -.55)
    butt = Union([(rbox((0, -.03, .31), (.021, .055, .13), .016, -.12), 0), (wrist, .03)])
    pad = rbox((0, -.045, .44), (.022, .06, .008), .005, -.12)
    poly += [Union([(pump, 0), (butt, 0)])]
    metal.append(pad)
    sock = dict(Grip=[0, -.06, .085], Foregrip=[0, -.03, -.26], Muzzle=[0, .026, -.6])
    return metal, poly, sock


GUNS = dict(pistol=(pistol, (.14, .145, .15), (.075, .075, .08)), smg=(smg, (.15, .155, .165), (.07, .07, .075)),
            shotgun=(shotgun, (.12, .12, .125), (.42, .24, .12)), rifle=(rifle, (.2, .205, .21), (.075, .075, .08)))


def build(path):
    meshes = []
    socks = {}
    for name, (fn, mcol, pcol) in GUNS.items():
        metal, poly, sock = fn()
        socks[name] = sock
        for part, shapes, col in (('metal', metal, mcol), ('poly', poly, pcol)):
            sh = Union(shapes)
            v, f = mesh(sh, .0012 if name == 'pistol' else .0016)
            import fast_simplification as fs
            v2, f2 = fs.simplify(v.astype(np.float64), f, target_count=5000 if name != 'pistol' else 3600, agg=3); v2 = v2.astype(np.float32); f2 = f2.astype(np.int32)
            n2 = grad(sh, v2); f2 = fix_winding(v2, f2, n2)
            ao = np.zeros(len(v2), np.float32)
            for i, dd in enumerate((.002, .005, .012)):
                ao += np.clip(dd - sh.ev(v2 + n2 * dd), 0, None) / dd * .5 ** i
            ao = np.clip(1 - ao * .5, .45, 1)
            c = np.clip(np.array(col)[None, :] * ao[:, None], 0, 1)
            if name == 'shotgun' and part == 'poly':  # wood grain
                g = .85 + .15 * np.sin(v2[:, 2] * 260 + np.sin(v2[:, 1] * 90) * 2.5)
                c *= g[:, None]
            meshes.append((name + '__' + part, v2, n2, f2, (c * 255).astype(np.uint8)))
            print(name, part, len(f), '->', len(f2), flush=True)
    write(path, meshes)
    print(json.dumps(socks))


def write(path, meshes):
    buf = bytearray(); views = []; accs = []

    def add(arr, target, comp, typ, norm=False, minmax=False):
        nonlocal buf
        while len(buf) % 4:
            buf.append(0)
        off = len(buf); b = arr.tobytes(); buf += b
        views.append({"buffer": 0, "byteOffset": off, "byteLength": len(b), "target": target})
        a = {"bufferView": len(views) - 1, "componentType": comp, "count": int(arr.shape[0]), "type": typ}
        if norm: a["normalized"] = True
        if minmax: a["min"] = [float(x) for x in arr.min(0)]; a["max"] = [float(x) for x in arr.max(0)]
        accs.append(a); return len(accs) - 1
    nodes = [{"name": "guns", "children": []}]; ms = []
    for nm, v, n, f, c in meshes:
        at = {"POSITION": add(v.astype(np.float32), 34962, 5126, "VEC3", minmax=True), "NORMAL": add(n.astype(np.float32), 34962, 5126, "VEC3"),
              "COLOR_0": add(np.concatenate([c, np.full((len(c), 1), 255, np.uint8)], 1), 34962, 5121, "VEC4", True)}
        ii = add(f.astype(np.uint16).ravel().reshape(-1, 1), 34963, 5123, "SCALAR")
        ms.append({"name": nm, "primitives": [{"attributes": at, "indices": ii, "material": 0}]})
        nodes.append({"name": nm, "mesh": len(ms) - 1}); nodes[0]["children"].append(len(nodes) - 1)
    while len(buf) % 4: buf.append(0)
    gl = {"asset": {"version": "2.0", "generator": "Coral Heat guns (made by Claude)"}, "scene": 0, "scenes": [{"nodes": [0]}], "nodes": nodes, "meshes": ms,
          "materials": [{"name": "g", "pbrMetallicRoughness": {"baseColorFactor": [1, 1, 1, 1]}}], "accessors": accs, "bufferViews": views, "buffers": [{"byteLength": len(buf)}]}
    js = json.dumps(gl, separators=(',', ':')).encode()
    while len(js) % 4: js += b' '
    out = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(buf)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(buf), 0x004E4942) + bytes(buf)
    open(path, 'wb').write(out); print('wrote', len(out))


if __name__ == '__main__':
    build(sys.argv[1])
