"""Surfaces, kerbs and paint that only Kondapur has, and the neighbours' part of the tiles that both areas touch; called by ground_polys.py, ground_paint.py, ground_kerbs.py."""
from geo import *
import shapely
from shapely import LineString, Point, STRtree
from . import seam, facts

def kerb_zones(): return {}

def surfaces(E, ln, R):
    """(paved with the roads), (solids beside them), as in ground_polys.py."""
    return [], []

def footpaths(): return []

def theirs():
    """Polygons of the neighbours beyond the border lines, and the area they fill."""
    P, R = [], []
    for s in seam.sides():
        box = s.region(); R.append(box); Q = s('polys')['polys']; g = np.array([p for _, p in Q], object); k = STRtree(g).query(box, predicate='intersects')
        for i in sorted(k):
            c = g[i] if shapely.contains(box, g[i]) else shapely.clip_by_rect(g[i], *box.bounds)
            for q in shapely.get_parts(c):
                if q.geom_type == 'Polygon' and q.area > 1e-6: P.append((Q[i][0], q))
    return P, shapely.union_all(R) if R else shapely.Polygon()

def paint(out, E, lines, hole, c):
    """Strokes and speed breakers beyond the borders are the neighbours'; ours end at the line."""
    R = [s.region() for s in seam.sides()]; far = shapely.union_all(R)
    G = shapely.difference(out['geom'], far.buffer(0)); keep = shapely.area(G) > .002; S = {k: [out[k][keep]] for k in ('org', 'dir', 'col', 'wear')}; S['geom'] = [G[keep]]; B = [b for b in out['bumps'] if not far.contains(Point(b[:2]))]; n = int((~keep).sum())
    for s, box in zip(seam.sides(), R):
        q = s('paint'); i = np.sort(q['tree'].query(box, predicate='intersects')); g = q['geom'][i]; inside = shapely.contains(box, g); g = np.where(inside, g, shapely.intersection(g, box)); ok = shapely.area(g) > .0005
        S['geom'].append(g[ok])
        for k in ('org', 'dir', 'col', 'wear'): S[k].append(q[k][i][ok])
        B += [b for b in q['bumps'] if box.contains(Point(b[:2]))]
    out = {k: np.concatenate(v) for k, v in S.items()}; out['bumps'] = B; out['tree'] = STRtree(out['geom']); c('paint: ours without', n, 'strokes beyond the borders, with the neighbours\'', len(out['geom'])); return out
