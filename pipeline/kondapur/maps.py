"""What the map screen shows of Kondapur and Hafeezpet.   HYD_AREA=kondapur data/.venv/bin/python pipeline/kondapur/maps.py"""
import json, os, sys
os.environ.setdefault('HYD_AREA', 'kondapur'); sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from pathlib import Path
import numpy as np
from shapely import Polygon
import geo, outlines

# id, name, Telugu (ours where OpenStreetMap has none), kind, x, z, radius in metres, where it stands: OpenStreetMap's number, or seen from the street in October and November 2026
PLACES = [
    ('kondapur-junction', 'Kondapur junction', 'కొండాపూర్ జంక్షన్', 'junction', -1951, -3803, 40, 'seen'),
    ('kothaguda-flyover', 'Kothaguda–Kondapur Flyover', 'కొత్తగూడ - కొండాపూర్ ఫ్లైఓవర్', 'bridge', -1683, -2850, 60, 'w1134082543'),
    ('hafeezpet-flyover', 'Hafeezpet Flyover', 'హఫీజ్‌పేట్ ఫ్లైఓవర్', 'bridge', None, -4960, 60, 'w211064283'),
    ('hafeezpet-station', 'Hafeezpet railway station', 'హఫీజ్‌పేట్ రైల్వే స్టేషన్', 'metro', -2123, -4914, 60, 'osm node'),
    ('kondapur-depot', 'Kondapur Bus Depot', 'కొండాపూర్ బస్ డిపో', 'bus', -2008, -3035, 60, 'w115108010'),
    ('kims-kondapur', 'KIMS Hospitals, Kondapur', 'కిమ్స్ హాస్పిటల్స్, కొండాపూర్', 'hospital', -1815, -3345, 45, 'seen'),
    ('kondapur-saibaba', 'Kondapur Saibaba Temple', 'కొండాపూర్ సాయిబాబా గుడి', 'temple', -1922, -2737, 30, 'osm node'),
    ('good-health-church', 'Our Lady of Good Health Church', 'అవర్ లేడీ ఆఫ్ గుడ్ హెల్త్ చర్చి', 'church', -2158, -3047, 30, 'osm node'),
    ('rajanna-kunta', 'Rajanna Kunta', 'రాజన్న కుంట', 'lake', -1903, -3084, 60, 'w214170900'),
    ('kotha-kunta', 'Kotha Kunta', 'కొత్త కుంట', 'lake', -2953, -5169, 70, 'w122444393'),
    ('maharishi-school', 'Maharishi Vidya Mandir School', 'మహర్షి విద్యా మందిర్', 'school', -1369, -3510, 60, 'w186643394'),
    ('nerella-park', 'Nerella Park', 'నేరెళ్ల పార్క్', 'park', -2006, -2593, 35, 'w658049832'),
]
AREAS = [('Raghavendra Colony', 'రాఘవేంద్ర కాలనీ', -2010, -3560)]      # name on the arch over its lane


def main():
    level = geo.load('level'); flat = lambda l, d=1: np.round(np.asarray(l.simplify(d).coords), 1).ravel().tolist(); places = []
    for id, name, te, kind, x, z, r, src in PLACES:
        if x is None:      # on the deck itself
            d = min((d['p'] for d in level['decks']), key=lambda p: np.abs(np.asarray(p)[:, 1] - z).min()); q = np.asarray(d); x = float(q[np.abs(q[:, 1] - z).argmin(), 0])
        places.append(dict(id=id, name=name, te=te, kind=kind, x=round(x), z=round(z), r=r, src=src))
    inside = lambda p: geo.PX0 < p.centroid.x < geo.PX1 and geo.PZ0 < p.centroid.y < geo.PZ1
    parks = [Polygon(geo.way_xz(e)).buffer(0) for e in geo.load_osm('land') if e['type'] == 'way' and len(e.get('geometry') or []) > 3 and e.get('tags', {}).get('leisure') in ('park', 'garden')]
    data = dict(places=places, areas=[dict(name=n, te=t, x=x, z=z, pull=0) for n, t, x, z in AREAS],
                water=[flat(p.exterior) for w in level['water'] for p in getattr(w['poly'], 'geoms', [w['poly']]) if not p.is_empty and inside(p)],
                parks=[flat(p.exterior) for p in parks if p.geom_type == 'Polygon' and inside(p)], metro=[], streets={'Gachibowli–Miyapur Road': 'గచ్చిబౌలి – మియాపూర్ రోడ్డు'})
    Path(geo.WORLD, 'map.json').write_text(json.dumps(data, separators=(',', ':'), ensure_ascii=False))
    print(len(places), 'places,', len(data['parks']), 'parks,', len(data['water']), 'waters,', outlines.write(), 'outlines')


if __name__ == '__main__': main()
