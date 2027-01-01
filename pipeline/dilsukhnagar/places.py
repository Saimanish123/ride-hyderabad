"""Temples, mosques, churches, theatres, malls, hotels, restaurants, parks and grounds that have a model of their own: where each stands and which way it looks.
Reads src/landmarks/dilsukhnagar-places/list.json (names and sources, written by hand) and writes sites.json beside it. Called by buildings.py; the outlines are those of all.json."""
import json
import math
from pathlib import Path

import numpy as np
import shapely
from shapely import LineString, Point, Polygon, STRtree, box
from shapely.affinity import rotate, translate

import geo
from dilsukhnagar import facts

HERE = Path(geo.ROOT, 'src/landmarks/dilsukhnagar-places')
LAND = ('park', 'ground', 'graves')
FOOT = ('foot', 'footway', 'path', 'steps', 'pedestrian')


def items():
    return [l for l in json.loads((HERE / 'list.json').read_text(encoding='utf-8')) if not l.get('skip')]


def lanes():
    E = json.loads(Path(geo.WORLD, 'roads.json').read_text(encoding='utf-8'))['edges']
    return [(LineString([(q[0], q[2]) for q in e['pts']]), e['w'] / 2, e['cls']) for e in E if e['cls'] not in FOOT]


def take(houses):
    """Id of the house of each place. `houses`: (id, polygon). A place without one gets the nearest house that nothing else draws."""
    held = facts.ROW | set(facts.FRONTS) | facts.PAVILION | {l['b'] for l in items() if l['b']}
    free = [(i, p) for i, p in houses if i not in held and p.area > 60]
    tree, out = STRtree([p for _, p in free]), {}
    known = {i for i, _ in houses}
    for l in items():
        if l['kind'] in LAND or 'size' in l or 'plot' in l:
            continue
        if l['b']:
            if l['b'] in known:
                out[l['b']] = l['id']
        else:
            k = [free[i] for i in tree.query(Point(l['at']), predicate='dwithin', distance=30) if free[i][0] not in out]
            if k:
                out[min(k, key=lambda q: q[1].distance(Point(l['at'])))[0]] = l['id']
    return out


def front(p, roads, tree, houses, near):
    """The wall that looks at the street: the nearest road seen from its middle without another house between, a long wall before a short one, a street before a back lane.
    Sai Baba Temple so looks at Sai Baba Temple Road, whose gateway on NH 65 the street photos show.
    guess: that the door is on that side. Returns left and right end for who looks at it, and the metres free before it."""
    c = list(shapely.normalize(p.simplify(.4)).exterior.coords)[:-1]
    ring = shapely.LinearRing(c); s = 1 if ring.is_ccw else -1; best = None
    for i, a in enumerate(c):
        b = c[(i + 1) % len(c)]; w = math.dist(a, b)
        if w < 3:
            continue
        nx, nz = s * (b[1] - a[1]) / w, -s * (b[0] - a[0]) / w; m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        ray = LineString([(m[0] + nx * .3, m[1] + nz * .3), (m[0] + nx * 45, m[1] + nz * 45)])
        wall = min((houses[k].distance(Point(m)) for k in near.query(ray, predicate='intersects') if not houses[k].intersects(p.buffer(-.3))), default=99)
        d = 99; pull = 99
        for k in tree.query(ray, predicate='dwithin', distance=6):
            line, hw, cls = roads[k]; q = line.intersection(ray) if line.intersects(ray) else None
            e = (Point(m).distance(q) if q is not None and not q.is_empty else Point(m).distance(line) + 4) - hw
            d = min(d, e)
            pull = min(pull, e + (25 if wall < e else 0) + (-16 if cls in ('trunk', 'primary', 'secondary') else -6 if cls == 'tertiary' else 7 if hw < 2.3 else 0))
        score = pull - .35 * min(w, 25)
        if best is None or score < best[0]:
            best = score, (a, b), max(0, min(d, wall, 30)), s
    (a, b), clear = best[1], best[2]
    # Left to right for who stands outside. Here z runs south, so a ring that shapely calls counter-clockwise runs clockwise on the ground.
    return ([b, a] if best[3] > 0 else [a, b]), clear


def free_plot(l, roads, tree, houses, near):
    """guess: the place of a building that no outline shows, the nearest plot of its size to the mapped point that no house and no road touches."""
    w, d = l['size']; x, z = l['at']; o = Polygon([(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)]); best = None
    for r in range(0, 26, 2):
        for k in range(1 if r == 0 else 12):
            cx, cz = x + r * math.cos(k * math.pi / 6), z + r * math.sin(k * math.pi / 6)
            for deg in range(0, 180, 15):
                p = translate(rotate(o, deg, origin=(0, 0)), cx, cz)
                if len(near.query(p.buffer(1), predicate='intersects')) or any(roads[i][0].distance(p) < roads[i][1] + 1 for i in tree.query(p, predicate='dwithin', distance=12)):
                    continue
                q = tree.nearest(p); s = r + .1 * abs(roads[q][0].distance(p)) + abs(math.sin(2 * math.radians(deg))) * .5
                if best is None or s < best[0]:
                    best = s, p
        if best:
            return best[1]
    return None


def land(l, ways, roads, tree, houses, near):
    p = Polygon(geo.way_xz(ways[int(l['b'][1:])])).buffer(0).intersection(box(geo.PX0 + 2, geo.PZ0 + 2, geo.PX1 - 2, geo.PZ1 - 2))   # Two parks go on beyond the end of the area.
    for k in tree.query(p, predicate='dwithin', distance=12):
        p = p.difference(roads[k][0].buffer(roads[k][1] + .6))
    for k in near.query(p, predicate='intersects'):
        p = p.difference(houses[k].buffer(.8, join_style='mitre'))
    p = p.buffer(-1).buffer(1, join_style='mitre')
    p = max(getattr(p, 'geoms', [p]), key=lambda q: q.area)
    return Polygon(p.simplify(.4).exterior)


def write(result, ground):
    roads = lanes(); tree = STRtree([r[0] for r in roads]); ids = [r['id'] for r in result]; rows = {r['id']: r for r in result}
    houses = [Polygon(r['p']).buffer(0) for r in result]; near = STRtree(houses); own = {v: k for k, v in take(list(zip(ids, houses))).items()}
    ways = {e['id']: e for e in geo.load_osm('land') if e['type'] == 'way'}
    ways.update({e['id']: e for e in geo.load_osm('buildings') if e['type'] == 'way' and e['id'] not in ways}); out = {}
    one = lambda v: round(float(v), 1)
    for l in items():
        if l['kind'] in LAND:
            p = land(l, ways, roads, tree, houses, near); at, clear = front(p, roads, tree, houses, near)
            c = p.centroid; out[l['id']] = dict(p=[[one(x), one(z)] for x, z in list(p.exterior.coords)[:-1]], y=round(float(ground.at(c.x, c.y)), 2) if hasattr(ground, 'at') else 0, h=0, at=[[one(v) for v in q] for q in at], clear=one(clear))
            continue
        if 'plot' in l:     # Part of a larger house, drawn round its end; the first two points are the left and right end of the front.
            q = l['plot']; g = ground.at(*np.mean(q, 0)) if hasattr(ground, 'at') else 0
            clear = min(roads[i][0].distance(LineString(q[:2])) - roads[i][1] for i in tree.query(LineString(q[:2]), predicate='dwithin', distance=40))
            out[l['id']] = dict(p=q, y=round(float(g), 2), h=l['h'], at=q[:2], clear=one(max(0, min(30, clear)))); continue
        if 'size' in l:
            p = free_plot(l, roads, tree, houses, near)
            if p is None:
                print('no room for', l['id']); continue
            r = dict(p=[[one(x), one(z)] for x, z in list(p.exterior.coords)[:-1]], y=0, h=l['h'])
        elif l['id'] in own:
            r = rows[own[l['id']]]; p = Polygon(r['p']).buffer(0)
        else:
            print('no house for', l['id']); continue
        if 'look' in l:     # The side that street photos show as the front, left to right.
            q = LineString(l['look']); at = l['look']; clear = max(0, min(30, min([roads[i][0].distance(q) - roads[i][1] for i in tree.query(q, predicate='dwithin', distance=40)] or [30])))
        else: at, clear = front(p, roads, tree, houses, near)
        out[l['id']] = dict(p=[[one(x), one(z)] for x, z in r['p']], y=r['y'], h=l.get('h', r['h']), at=[[one(v) for v in q] for q in at], clear=one(clear), **({'b': own[l['id']]} if l['id'] in own else {}))
    (HERE / 'sites.json').write_text('{\n' + ',\n'.join(f' {json.dumps(k)}: {json.dumps(v)}' for k, v in out.items()) + '\n}\n', encoding='utf-8', newline='\n')
    # Carriageways near them, as [x, z, x, z, half width], for what stands before the doors.
    F = STRtree([Polygon(v['p']).buffer(14) for v in out.values()]); L = []
    for line, hw, _ in roads:
        c = list(line.simplify(.15).coords)
        L += [[*map(one, (*a, *b)), round(hw, 1)] for a, b in zip(c, c[1:]) if len(F.query(LineString([a, b]), predicate='intersects'))]
    (HERE / 'lanes.json').write_text('[\n' + ',\n'.join(map(json.dumps, L)) + '\n]\n', newline='\n')
    print(len(out), 'places with a model,', len(L), 'lanes near them')
    return out
