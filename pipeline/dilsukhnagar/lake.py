"""The shore of Saroornagar Lake along Mini Tank Bund Road and Priyadarshini Park: where the fence, the palms and the stalls of the photos stand, on the baked water and roads.
Writes src/landmarks/dilsukhnagar-fronts/lake.json; streets.py plants and furnishes the same line. Sources: docs/research/areas/dilsukhnagar.md.
guess: the fence runs along the whole shore between the road and the water; the photos show it at several places without saying which."""
import json
import math
import os
import sys
from pathlib import Path

os.environ.setdefault('HYD_AREA', 'dilsukhnagar')
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from shapely import LineString, Point, Polygon, STRtree
from shapely.ops import linemerge, unary_union

import geo
from dilsukhnagar import facts

HERE = Path(__file__).resolve().parents[2]
WORLD = HERE / 'public/world/areas/dilsukhnagar'
PARK = 487443506
FENCE = 1.6         # guess: metres from the water to the fence
STALLS = LineString([(15404, 8934.8), (15378.6, 8925.2)]).buffer(7).union(Point(15421.5, 8944).buffer(9)).union(LineString([(15146, 8797.5), (15132, 8790.5)]).buffer(5)).union(Point(15560.1, 8986.8).buffer(1.5)).union(Point(15552.8, 8984.1).buffer(1.5))      # the eating house and the shed in dilsukhnagar-fronts/places.ts


def read():
    water = json.loads((WORLD / 'water.json').read_text(encoding='utf-8'))
    lake = Polygon(max((w['rings'][0] for w in water if w['name'] == 'Saroor Nagar Lake'), key=len)).buffer(0)
    edges = json.loads((WORLD / 'roads.json').read_text(encoding='utf-8'))['edges']
    road = [(LineString([(p[0], p[2]) for p in e['pts']]), e['w'] / 2) for e in edges if e['name'] == facts.BUND]
    every = [LineString([(p[0], p[2]) for p in e['pts']]).buffer(e['w'] / 2 + .3) for e in edges if min(p[2] for p in e['pts']) > 8600]
    park = next(Polygon(geo.way_xz(e)).buffer(0) for e in geo.load_osm('land') if e['id'] == PARK)
    houses = [Polygon(b['p']).buffer(.6) for b in json.loads((WORLD / 'buildings/all.json').read_text(encoding='utf-8'))]
    return lake, road, every, park, houses


def shore():
    """The line of the fence from the north-west to the south end of the park, lake on its right, and the bund road's middle line."""
    lake, road, every, park, houses = read()
    tree, lanes = STRtree(houses), unary_union(every)
    ring = LineString(lake.buffer(FENCE, join_style='mitre').simplify(.6).exterior.coords)
    near = unary_union([r.buffer(w + 48) for r, w in road if r.distance(lake) < 60] + [park.buffer(75)])
    parts = ring.intersection(near).difference(lanes).difference(unary_union([houses[i] for i in tree.query(ring, predicate='intersects')]))
    parts = linemerge(parts) if parts.geom_type == 'MultiLineString' else parts
    out = []
    for p in getattr(parts, 'geoms', [parts]):
        if p.length < 12:
            continue
        a, b = Point(p.coords[0]), Point(p.coords[-1])
        out.append(p if a.x + a.y < b.x + b.y else p.reverse())
    return sorted(out, key=lambda p: p.coords[0][0]), road, lake, park


def main():
    lines, road, lake, park = shore()
    data = {'fence': [[[round(x, 1), round(z, 1)] for x, z in p.segmentize(24).coords] for p in lines]}
    out = HERE / 'src/landmarks/dilsukhnagar-fronts/lake.json'
    out.write_text('{"fence": [\n' + ',\n'.join(' ' + json.dumps(p) for p in data['fence']) + '\n]}\n', encoding='utf-8', newline='\n')
    print('fence of the lake', len(lines), 'pieces,', round(sum(p.length for p in lines)), 'm')
    for p in lines:
        print(' ', round(p.length), [round(v) for v in (*p.coords[0], *p.coords[-1])])


if __name__ == '__main__':
    main()
