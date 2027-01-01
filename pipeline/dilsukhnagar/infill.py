"""Houses that no map draws, read off the open height map of mid 2023 (Google Open Buildings 2.5D Temporal, CC BY 4.0): a roof with no outline on it.

What is left of the roofs after all outlines, streets, the metro and open land are taken away is split where its height steps, turned to the houses and streets beside it and filled with rectangles.
Known: that a roof is there, its place to about 2 m and its height. guess: where one house ends and the next begins in a long low roof (plots of about 11 m), and the narrow gaps between them."""
import json
import math
from pathlib import Path

import numpy as np
import shapely
from scipy import ndimage as nd
from shapely import LineString, Polygon, STRtree

import geo

LOW = 2.6           # metres of roof that count as a house
LEAST = 28.         # square metres of the smallest house
NARROW = 5          # metres: narrower than this is the blurred edge of a roof beside it


class Sheet:
    """A yes-or-no map on the grid of the height map; shapes of the world are drawn where they lie in it."""
    def __init__(self, r, by):
        self.r, self.by = r, by
        self.m = np.zeros(r.h.shape, bool)

    def draw(self, p):
        r = self.r
        p = shapely.affinity.translate(p, *self.by)
        a, b, c, d = (int(np.floor(v)) for v in p.bounds)
        a, b, c, d = max(a, r.x0), max(b, r.z0), min(c, r.x0 + self.m.shape[1] - 1), min(d, r.z0 + self.m.shape[0] - 1)
        if c < a or d < b:
            return
        X, Z = np.meshgrid(np.arange(a, c + 1), np.arange(b, d + 1))
        k = shapely.contains_xy(p, X + .5, Z + .5)
        self.m[Z[k] - r.z0, X[k] - r.x0] = True


def turn(at, tree, lines, reach=45.):
    """The way the walls run near a place, 0 to 90 degrees, from the walls and streets round it."""
    c = s = 0.
    for k in tree.query(at, predicate='dwithin', distance=reach):
        q = lines[k]
        (x0, z0), (x1, z1) = q
        l = math.hypot(x1 - x0, z1 - z0)
        w = l / (4 + LineString(q).distance(at))
        a = 4 * math.atan2(z1 - z0, x1 - x0)
        c += w * math.cos(a)
        s += w * math.sin(a)
    return math.atan2(s, c) / 4


def widest(m):
    """The largest rectangle of yes cells: rows from, to, columns from, to."""
    best, h = (0, 0, 0, 0, 0), np.zeros(m.shape[1] + 1, int)
    for i, row in enumerate(m):
        h[:-1] = np.where(row, h[:-1] + 1, 0)
        stack = [-1]
        for j, v in enumerate(h.tolist()):
            while stack[-1] >= 0 and h[stack[-1]] >= v:
                t = int(h[stack.pop()])
                a = t * (j - stack[-1] - 1)
                if a > best[0]:
                    best = a, i - t + 1, i + 1, stack[-1] + 1, j
            stack.append(j)
    return best


def levels(h, m):
    """Splits a roof where its height steps."""
    v = nd.median_filter(h, 3)
    step = nd.maximum_filter(np.where(m, v, -1), 3) - nd.minimum_filter(np.where(m, v, 99), 3)
    core = nd.binary_opening(m & (step < np.maximum(1.5, .22 * v)), np.ones((2, 2)))
    lab, n = nd.label(core)
    if n:
        size = nd.sum(core, lab, range(n + 1))
        lab[size[lab] < 14] = 0
    if not lab.any():
        return [m]
    near = nd.distance_transform_edt(lab == 0, return_distances=False, return_indices=True)
    lab = np.where(m, lab[near[0], near[1]], 0)
    return [lab == k for k in np.unique(lab) if k]


def trees():
    """Is it trees that the height map took for a roof? Green in Sentinel-2 of December 2026 or high in the canopy map, on a small patch lower than 11 m."""
    a = np.load(f'{geo.RAW}/sat/s2_2026-12-13.npz')
    red, ir = a['B04'].astype(float), a['B08'].astype(float)
    green = geo.Grid((ir - red) / np.maximum(ir + red, 1))
    c = np.load(f'{geo.RAW}/chm/chm_v2.npz')
    h, X, Z = c['h'], c['x'], c['z']

    def f(p, roof):
        if roof > 11:
            return False
        q = p.centroid
        i, j = int(np.searchsorted(X, q.x)), int(np.searchsorted(Z, q.y))
        top, n = float(h[max(j - 2, 0):j + 3, max(i - 2, 0):i + 3].mean()), float(green.at(q.x, q.y))
        return n > .42 or n > .3 and top > 4 or top > 6 and p.area < 90
    return f


def houses(r, by, outlines, roads, decks, closed, green, bounds, log=print):
    """r the height map, by its offset from the streets, outlines all houses there are, closed land that no house may take, green land where
    only what is taller than its trees is a house."""
    full, shut = Sheet(r, by), Sheet(r, by)
    for p in outlines:
        full.draw(p)
    for line, hw in roads:
        shut.draw(line.buffer(hw + 1.2, quad_segs=3))
    for p in [*decks, *closed]:
        shut.draw(p)
    park = Sheet(r, by)
    for p in green:
        park.draw(p)
    shut.m |= park.m & (r.h < 9)
    x0, z0, x1, z1 = bounds
    inside = np.zeros_like(full.m)
    inside[int(z0) - r.z0:int(z1) - r.z0, int(x0) - r.x0:int(x1) - r.x0] = True
    free = (r.h > LOW) & inside & ~shut.m & ~nd.binary_dilation(full.m)
    free = nd.binary_opening(free, np.ones((4, 4)))
    lab, n = nd.label(free)
    walls = [(tuple(q[i]), tuple(q[i + 1])) for p in outlines for q in [list(p.exterior.coords)] for i in range(len(q) - 1) if math.dist(q[i], q[i + 1]) > 3]
    walls += [(tuple(q[i]), tuple(q[i + 1])) for line, _ in roads for q in [list(line.coords)] for i in range(len(q) - 1) if math.dist(q[i], q[i + 1]) > 5]
    tree = STRtree([LineString(w) for w in walls])
    out, tree_there, wood = [], trees(), 0
    for k, box in enumerate(nd.find_objects(lab), 1):
        m = lab[box] == k
        if m.sum() < LEAST:
            continue
        cz, cx = (float(v) for v in nd.center_of_mass(m))
        cz, cx = cz + box[0].start + .5, cx + box[1].start + .5
        t = turn(shapely.Point(cx + r.x0 - by[0], cz + r.z0 - by[1]), tree, walls)
        c, s = math.cos(t), math.sin(t)
        half = int(math.hypot(*m.shape) / 2) + 2
        V, U = np.mgrid[-half:half, -half:half] + .5
        X, Z = cx + U * c - V * s, cz + U * s + V * c
        ix, iz = np.clip(X.astype(int), 0, lab.shape[1] - 1), np.clip(Z.astype(int), 0, lab.shape[0] - 1)
        g, h = lab[iz, ix] == k, r.h[iz, ix]
        g = nd.binary_closing(g, np.ones((3, 3))) & ~(full.m | shut.m)[iz, ix]
        for part in levels(h, g):
            part = part.copy()
            while True:
                a, i0, i1, j0, j1 = widest(part)
                if a < LEAST or min(i1 - i0, j1 - j0) < NARROW:
                    break
                part[i0:i1, j0:j1] = False
                top = float(np.percentile(h[i0:i1, j0:j1], 80))
                side = 11. if top < 9 else 16. if top < 17 else 34.
                nu, nv = (max(1, round(l / side - .15)) for l in (j1 - j0, i1 - i0))
                gap = .45 if top < 9 else .25
                for p in range(nu):
                    for q in range(nv):
                        u0, u1 = j0 + (j1 - j0) * p / nu + gap - half, j0 + (j1 - j0) * (p + 1) / nu - gap - half
                        v0, v1 = i0 + (i1 - i0) * q / nv + gap - half, i0 + (i1 - i0) * (q + 1) / nv - gap - half
                        if min(u1 - u0, v1 - v0) < 3.4 or (u1 - u0) * (v1 - v0) < .75 * LEAST:
                            continue
                        P = Polygon([(cx + u * c - v * s + r.x0 - by[0], cz + u * s + v * c + r.z0 - by[1]) for u, v in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))])
                        if tree_there(P, top):
                            wood += 1
                        else:
                            out.append(P)
    log(f'roofs that no map draws: {n} patches, {len(out)} houses, {wood} left out as trees')
    return out


def sheet(r, by, p):
    """The height map under one outline, turned so that its longest wall runs along the rows: heights, inside, well inside, and the way back to the world."""
    q = shapely.affinity.translate(p, *by)
    e = max(zip(q.exterior.coords, q.exterior.coords[1:]), key=lambda w: math.dist(*w))
    t = math.atan2(e[1][1] - e[0][1], e[1][0] - e[0][0])
    c, s = math.cos(t), math.sin(t)
    x, z = q.centroid.coords[0]
    half = int(math.hypot(q.bounds[2] - q.bounds[0], q.bounds[3] - q.bounds[1]) / 2) + 4
    V, U = np.mgrid[-half:half, -half:half] + .5
    X, Z = x + U * c - V * s, z + U * s + V * c
    ix, iz = np.clip((X - r.x0).astype(int), 0, r.h.shape[1] - 1), np.clip((Z - r.z0).astype(int), 0, r.h.shape[0] - 1)
    back = lambda i0, i1, j0, j1, grow=0.: Polygon([(x + u * c - v * s - by[0], z + u * s + v * c - by[1]) for u, v in
        ((j0 - half - grow, i0 - half - grow), (j1 - half + grow, i0 - half - grow), (j1 - half + grow, i1 - half + grow), (j0 - half - grow, i1 - half + grow))])
    return r.h[iz, ix], shapely.contains_xy(q, X, Z), shapely.contains_xy(q.buffer(-1.2), X, Z), back


def court(r, by, p):
    """One large house of one height round an open yard: its outline with the yard cut out of it; None: it is not such a house. The blurred walls make a yard look about 1 m smaller than it is."""
    if p.area < 350:
        return None
    h, m, core, back = sheet(r, by, p)
    top = float(np.percentile(h[core], 75))
    if top < 5:
        return None
    roof = nd.binary_opening(m & (h > .62 * top), np.ones((3, 3)))
    label, n = nd.label(roof)
    if not n:
        return None
    main = label == 1 + int(np.argmax(nd.sum(roof, label, range(1, n + 1))))
    a, b = np.percentile(h[main], (12, 88))
    if main.sum() < .5 * m.sum() or b - a > max(2.8, .22 * top):
        return None
    yard, cut = nd.binary_opening(core & (h < .5 * top), np.ones((4, 4))), []
    while len(cut) < 4:
        a, i0, i1, j0, j1 = widest(yard)
        if a < 40 or min(i1 - i0, j1 - j0) < NARROW:
            break
        yard[i0:i1, j0:j1] = False
        cut.append(back(i0, i1, j0, j1, .5))
    if not cut:
        return None
    g = p.difference(shapely.union_all(cut)).buffer(-1.4, join_style='mitre').buffer(1.4, join_style='mitre').intersection(p)
    return g if g.geom_type == 'Polygon' and g.area > .45 * p.area and g.is_valid else None


def split(r, by, p):
    """The houses inside one outline, where the height map shows an open yard in it or roofs of clearly different heights; None: it is one house."""
    h, m, core, back = sheet(r, by, p)
    if core.sum() < 80:
        return None
    bare = float((h[core] < 2).mean())
    parts = [k for k in levels(h, nd.binary_opening(m & (h > 2.2), np.ones((3, 3)))) if k.sum() >= 40]
    tops = [float(np.median(h[k])) for k in parts]
    if not (.22 < bare < .85 and bare * p.area > 45) and not (len(tops) > 1 and max(tops) - min(tops) > max(3.2, .35 * max(tops))):
        return None
    out = []
    for part in parts:
        part = part.copy()
        while True:
            a, i0, i1, j0, j1 = widest(part)
            if a < 35 or min(i1 - i0, j1 - j0) < NARROW:
                break
            part[i0:i1, j0:j1] = False
            g = back(i0, i1, j0, j1).buffer(-.08, join_style='mitre').intersection(p)
            if g.geom_type == 'Polygon' and g.area > 30:
                out.append(g)
    return sorted(out, key=lambda g: -g.area) if sum(g.area for g in out) > .5 * (1 - min(bare, .5)) * p.area else None
