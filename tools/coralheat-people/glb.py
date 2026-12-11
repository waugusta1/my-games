"""Minimal GLB writer: one skeleton, several skinned meshes (each its own material), vertex colours."""
import json, struct
import numpy as np


def q_weights(w):
    w = np.asarray(w, np.float64)
    q = np.floor(w * 255).astype(np.int64)
    rem = 255 - q.sum(1)
    order = np.argsort(-(w * 255 - q), axis=1)
    for k in range(4):
        add = (rem > k).astype(np.int64)
        np.put_along_axis(q, order[:, k:k + 1], np.take_along_axis(q, order[:, k:k + 1], 1) + add[:, None], 1)
    return q.astype(np.uint8)


def write(path, bones, parts, name='Character'):
    """bones: list of (name, parent_index or -1, world_pos)
    parts: list of dict(name, mat, v (N,3), n (N,3), c (N,4 uint8) or None, j (N,4 uint8), w (N,4 float), f (M,3), visible)
    """
    buf = bytearray()
    views, accs = [], []

    def add(arr, target=None, comp=None, typ=None, norm=False, minmax=False, stride=None):
        nonlocal buf
        while len(buf) % 4:
            buf.append(0)
        off = len(buf)
        b = arr.tobytes()
        buf += b
        v = {"buffer": 0, "byteOffset": off, "byteLength": len(b)}
        if target:
            v["target"] = target
        if stride:
            v["byteStride"] = stride
        views.append(v)
        a = {"bufferView": len(views) - 1, "componentType": comp, "count": int(arr.shape[0]), "type": typ}
        if norm:
            a["normalized"] = True
        if minmax:
            a["min"] = [float(x) for x in arr.min(0)]; a["max"] = [float(x) for x in arr.max(0)]
        accs.append(a)
        return len(accs) - 1

    nodes = []
    # node 0: scene root; node 1: armature; bones follow; then meshes
    nodes.append({"name": name, "children": [1]})
    arm = {"name": "Armature", "children": []}
    nodes.append(arm)
    bi0 = len(nodes)
    for i, (bn, par, wp) in enumerate(bones):
        wp = np.asarray(wp, float)
        lp = wp - (np.asarray(bones[par][2], float) if par >= 0 else 0)
        nodes.append({"name": bn, "translation": [float(x) for x in lp]})
    for i, (bn, par, wp) in enumerate(bones):
        if par >= 0:
            nodes[bi0 + par].setdefault("children", []).append(bi0 + i)
        else:
            arm["children"].append(bi0 + i)
    ibm = np.zeros((len(bones), 16), np.float32)
    for i, (bn, par, wp) in enumerate(bones):
        m = np.eye(4, dtype=np.float32); m[:3, 3] = -np.asarray(wp, np.float32)
        ibm[i] = m.T.ravel()  # column major
    ia = add(ibm, None, 5126, "MAT4")
    skins = [{"joints": [bi0 + i for i in range(len(bones))], "inverseBindMatrices": ia, "skeleton": bi0}]
    meshes, mats = [], []
    matidx = {}
    for p in parts:
        mn = p['mat']
        if mn not in matidx:
            matidx[mn] = len(mats)
            m = {"name": mn, "pbrMetallicRoughness": {"baseColorFactor": [1, 1, 1, 1], "metallicFactor": 0.0, "roughnessFactor": float(p.get('rough', 0.8))}}
            mats.append(m)
        attrs = {"POSITION": add(p['v'].astype(np.float32), 34962, 5126, "VEC3", minmax=True),
                 "NORMAL": add(np.concatenate([np.clip(np.round(p['n'] / np.maximum(np.linalg.norm(p['n'], axis=1, keepdims=True), 1e-9) * 127), -127, 127), np.zeros((len(p['n']), 1))], 1).astype(np.int8), 34962, 5120, "VEC3", norm=True, stride=4),
                 "JOINTS_0": add(p['j'].astype(np.uint8), 34962, 5121, "VEC4"),
                 "WEIGHTS_0": add(q_weights(p['w']), 34962, 5121, "VEC4", norm=True)}
        if p.get('c') is not None:
            attrs["COLOR_0"] = add(p['c'].astype(np.uint8), 34962, 5121, "VEC4", norm=True)
        f = p['f'].astype(np.uint16 if len(p['v']) < 65535 else np.uint32).ravel()
        ii = add(f.reshape(-1, 1), 34963, 5123 if f.dtype == np.uint16 else 5125, "SCALAR")
        meshes.append({"name": p['name'], "primitives": [{"attributes": attrs, "indices": ii, "material": matidx[mn]}]})
        nd = {"name": p['name'], "mesh": len(meshes) - 1, "skin": 0}
        if not p.get('visible', True):
            nd["extras"] = {"hidden": 1}
        nodes.append(nd)
        nodes[0]["children"].append(len(nodes) - 1)
    while len(buf) % 4:
        buf.append(0)
    gl = {"asset": {"version": "2.0", "generator": "Coral Heat people (made by Claude)"}, "extensionsUsed": ["KHR_mesh_quantization"], "extensionsRequired": ["KHR_mesh_quantization"],
          "scene": 0, "scenes": [{"nodes": [0]}], "nodes": nodes, "meshes": meshes, "materials": mats,
          "skins": skins, "accessors": accs, "bufferViews": views, "buffers": [{"byteLength": len(buf)}]}
    js = json.dumps(gl, separators=(',', ':')).encode()
    while len(js) % 4:
        js += b' '
    out = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(buf))
    out += struct.pack('<II', len(js), 0x4E4F534A) + js
    out += struct.pack('<II', len(buf), 0x004E4942) + bytes(buf)
    open(path, 'wb').write(out)
    return len(out)
