"""Dilsukhnagar's map labels, metro tracks, parks and water in shared map metres. After pipeline/jubilee/maps.py (pull request 90)."""
import json
import os
import sys
from pathlib import Path

os.environ.setdefault('HYD_AREA', 'dilsukhnagar')
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import numpy as np
from shapely import LineString, Polygon, box

import buildings_lib as lib
import geo
import outlines

BOX = box(geo.PX0, geo.PZ0, geo.PX1, geo.PZ1)
STREETS = {}      # Telugu names for street boards: OpenStreetMap has none for the roads here
# OpenStreetMap node: id on our map, kind, name where the node's own is not fit for a label
PLACES = {7246815452: ('musarambagh-metro', 'metro', 'Musarambagh Metro Station'),
          11737669099: ('dilsukhnagar-metro', 'metro', 'Dilsukhnagar Metro Station'),
          11738179197: ('chaitanyapuri-metro', 'metro', 'Chaitanyapuri Metro Station'),
          2429327526: ('dilsukhnagar-sai-baba', 'temple', 'Sai Baba Temple'),
          6898477086: ('dilsukhnagar-bus-station', 'bus', 'TGSRTC Bus Station, Dilsukhnagar')}


def places():
    nodes = {n['id']: n for n in geo.load_osm('nodes')}
    out = []
    for i, (key, kind, name) in PLACES.items():
        n = nodes[i]
        x, z = geo.ll2xz(n['lat'], n['lon'])
        out.append(dict(id=key, name=name, te=n['tags'].get('name:te', '').replace('\u200c', ''), kind=kind, x=round(float(x)), z=round(float(z)), r=45, src=f'n{i}'))
    lake = next(e for e in geo.load_osm('land') if e['id'] == 27934981)
    p = Polygon(geo.way_xz(lake)).buffer(0).representative_point()
    out.append(dict(id='saroornagar-lake', name='Saroornagar Lake', te='', kind='lake', x=round(p.x), z=round(p.y), r=300, src='w27934981'))
    return out


def flat(line):
    return np.round(np.asarray(line.simplify(1).coords), 1).ravel().tolist()


def rings(polygons):
    return [flat(p.exterior) for poly in polygons for p in lib.polys(poly.intersection(BOX))]


def map_data(water):
    parks = [Polygon(geo.way_xz(e)).buffer(0) for e in geo.load_osm('land')
             if e['type'] == 'way' and len(e.get('geometry') or []) > 3 and e.get('tags', {}).get('leisure') in ('park', 'garden', 'nature_reserve')]
    metro = []
    for e in geo.load_osm('roads'):
        if e.get('tags', {}).get('railway') == 'subway' and len(e.get('geometry') or []) >= 2:
            track = LineString(geo.way_xz(e)).intersection(BOX)
            metro.extend(flat(l) for l in getattr(track, 'geoms', [track]) if not l.is_empty and l.geom_type == 'LineString')
    # guess: the label stands between the bus station and the lake
    area = dict(name='Dilsukhnagar', te='దిల్‌సుఖ్‌నగర్'.replace('\u200c', ''), x=15158, z=7900, pull=0)
    return dict(places=places(), areas=[area], water=rings(water), parks=rings(parks), metro=metro, streets=STREETS)


def main():
    data = map_data([w['poly'] for w in geo.load('level')['water']])
    Path(geo.WORLD, 'map.json').write_text(json.dumps(data, separators=(',', ':'), ensure_ascii=False), encoding='utf-8')
    print(len(data['places']), 'places,', len(data['parks']), 'parks,', len(data['metro']), 'metro lines,', len(data['water']), 'waters,', outlines.write(), 'outlines')


if __name__ == '__main__':
    main()
