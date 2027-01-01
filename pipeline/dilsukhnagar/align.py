"""How far each outline lies off the streets, measured on the open height map of mid 2023 (Google Open Buildings 2.5D Temporal).

The outlines come from several hands and machines, each traced over another satellite picture. The height map tells where the roofs are: an outline is slid over it, up to 9 m each way,
until it holds as much roof as it can and has as little beside it. One house says little, so houses near each other and of the same mapping session (OpenStreetMap numbers close together) are
added up. Streets are measured the same way, turned round. Houses are then moved so that they lie to the height map as the streets do: the streets, the metro and every photo stay where they are."""
import json
from pathlib import Path

import numpy as np
import shapely
import shapely.ops
from scipy.spatial import cKDTree
from shapely import LineString, STRtree

import buildings_lib as lib
import geo

N = 9; SIDE = 2 * N + 1
DZ, DX = (v.ravel() for v in np.mgrid[-N:N + 1, -N:N + 1])
LEAST = 1.          # metres: less than this is within the error and moves nothing
CACHE = Path(geo.RAW, 'align.json')
RULES = 3


def pixels(p, r):
    a, b, c, d = (int(np.floor(v)) for v in p.bounds); X, Z = np.meshgrid(np.arange(a, c + 1), np.arange(b, d + 1)); k = shapely.contains_xy(p, X + .5, Z + .5)
    z, x = Z[k] - r.z0, X[k] - r.x0
    if len(z) > 300: k = np.random.default_rng(1).choice(len(z), 300, False); z, x = z[k], x[k]
    return z, x


def score(p, ring, H, r):
    """Mean height inside less mean height beside it, for every shift."""
    if ring.is_empty: return None
    a, b = pixels(p, r), pixels(ring, r)
    if len(a[0]) < 12 or len(b[0]) < 12: return None
    at = lambda q: H[np.clip(q[0][:, None] + DZ, 0, H.shape[0] - 1), np.clip(q[1][:, None] + DX, 0, H.shape[1] - 1)].mean(0)
    return (at(a) - at(b)).astype(np.float32), min(len(a[0]), len(b[0]), 150)


def peak(o):
    o = o.reshape(SIDE, SIDE); i, j = np.unravel_index(o.argmax(), o.shape)
    if i in (0, SIDE - 1) or j in (0, SIDE - 1): return None
    f = lambda a, b, c: (a - c) / (2 * (a - 2 * b + c)); return j - N + f(o[i, j - 1], o[i, j], o[i, j + 1]), i - N + f(o[i - 1, j], o[i, j], o[i + 1, j])


def cubes(bs):
    r = lib.Raster(); H = np.clip(r.h, 0, 9).astype(np.float32); P = np.array([b['poly'] for b in bs], object); tree = STRtree(P); out = []
    for n, b in enumerate(bs):
        p = b['poly']; q = p.buffer(3.5, join_style='mitre').difference(p.buffer(.3)); near = [k for k in tree.query(q, predicate='intersects') if k != n and bs[k]['src'] == b['src']]
        s = score(p, q.difference(shapely.union_all(P[near])) if near else q, H, r)
        if s: out.append((n, *s))
    way = []
    for e in json.loads(Path(geo.WORLD, 'roads.json').read_text())['edges']:
        if e['cls'] not in ('residential', 'tertiary', 'secondary') or e['bridge'] or e['tunnel']: continue
        l = LineString([(p[0], p[2]) for p in e['pts']]); w = max(e['w'] / 2, 1.8); cut = lambda t, d: t.buffer(d, cap_style='flat')
        for s in np.arange(0, l.length, 30.):
            t = shapely.ops.substring(l, s, min(s + 30, l.length))
            if t.length < 8: continue
            v = score(cut(t, w), cut(t, w + 4.5).difference(cut(t, w + 1)), H, r)
            if v: way.append(((t.centroid.x, t.centroid.y), -v[0], v[1]))
    return out, way


def number(b): return int(b['id'][1:].split('.')[0]) if b['src'] == 'osm' and b['id'][1:].split('.')[0].isdigit() else 0


def streets(way):
    """Where the streets lie on the height map: a slow field, for one street says little."""
    X = np.array([w[0] for w in way]); C = np.array([w[1] for w in way]); W = np.array([w[2] for w in way], float); tree = cKDTree(X); mid = np.array(peak((C * W[:, None]).sum(0) / W.sum()))
    pull = .03 * ((DX - mid[0]) ** 2 + (DZ - mid[1]) ** 2)
    def at(x, z):
        k = tree.query_ball_point((x, z), 600); w = W[k] * np.exp(-((X[k] - (x, z)) ** 2).sum(1) / (2 * 220. ** 2)); v = peak((C[k] * w[:, None]).sum(0) / max(w.sum(), 1e-6) - pull) if len(k) > 30 else None
        return mid if v is None else np.array(v)
    return at, mid


def field(bs, out, use=None):
    """Offset of every outline against the height map. `use`: the measured ones that may vote."""
    n = np.array([o[0] for o in out]); C = np.array([o[1] for o in out]); W = np.array([o[2] for o in out], float); XY = np.array([bs[k]['poly'].centroid.coords[0] for k in n]); src = np.array([bs[k]['src'] for k in n]); num = np.array([number(bs[k]) for k in n], float)
    if use is not None: W = W * use
    all_xy = np.array([b['poly'].centroid.coords[0] for b in bs]); res = np.zeros((len(bs), 2)); grade = np.zeros(len(bs))
    for s in {b['src'] for b in bs}:
        k = np.flatnonzero(src == s); own = np.array([i for i, b in enumerate(bs) if b['src'] == s])
        if len(k) < 60: continue
        mid = np.array(peak((C[k] * W[k, None]).sum(0) / W[k].sum()) or (0, 0)); res[own] = mid
        pull = .02 * ((DX - mid[0]) ** 2 + (DZ - mid[1]) ** 2); tree = cKDTree(XY[k])
        for i in own:
            near = k[tree.query_ball_point(all_xy[i], 170)]
            if not len(near): continue
            w = W[near] * np.exp(-((XY[near] - all_xy[i]) ** 2).sum(1) / (2 * 55. ** 2))
            if s == 'osm': d = np.abs(num[near] - number(bs[i])); w = w * np.where(d < 4000, 1, np.where(d < 3e6, .3, .04))
            t = w.sum(); v = peak((C[near] * w[:, None]).sum(0) / (t + 500) - pull)
            if v is not None: res[i] = v; grade[i] = t
    return res, grade


def offsets(bs, log=print):
    """{id: (east, south)} metres to add to an outline so that it lies to the streets as the maps' streets lie to the ground, and the field of the streets on the height map."""
    key = [RULES, len(bs), round(sum(b['poly'].area for b in bs))]
    if CACHE.exists():
        c = json.loads(CACHE.read_text())
        if c['key'] == key: return c['move'], c['street']
    out, way = cubes(bs); res, _ = field(bs, out); at, mid = streets(way); move = {}
    for b, v in zip(bs, res):
        d = v - at(*b['poly'].centroid.coords[0])
        if np.hypot(*d) >= LEAST: move[b['id']] = [round(float(q), 2) for q in d]
    CACHE.write_text(json.dumps(dict(key=key, move=move, street=[round(float(q), 2) for q in mid]))); log(f'outlines moved: {len(move)} of {len(bs)}; the height map lies {mid.round(1).tolist()} m off the streets')
    return move, [round(float(q), 2) for q in mid]
