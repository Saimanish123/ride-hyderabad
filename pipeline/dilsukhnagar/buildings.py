"""Dilsukhnagar's ordinary buildings. Run after the roads and level are baked. Adapted from pipeline/jubilee/buildings.py (pull request 90)."""
import json
import math
import os
import random
import sys
import zlib
from collections import Counter
from pathlib import Path

os.environ.setdefault('HYD_AREA', 'dilsukhnagar')
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import shapely
import shapely.affinity
from shapely import LineString, Polygon, STRtree, box

import bake_buildings as city
import buildings_lib as lib
import geo
from dilsukhnagar import align, facts, infill, lake, places, street
from miyapur.heights import Heights as Measured

BOX = box(geo.PX0, geo.PZ0, geo.PX1, geo.PZ1)
# Known places that OpenStreetMap has only as a point: the house the point stands in gets its tags. Sai Baba Temple; the bus station; Megha, Miraj (Shalini, Shivani) and Asian Shiva Ganga cinemas
SITES = (2429327526, 6898477086, 2429327991, 4415867094, 8110782547)


class Roofs(lib.Raster):
    """The height map, read where the roofs lie in it: it is off the streets by `by` (align.py)."""
    def __init__(self, by):
        super().__init__()
        self.by = by

    def under(self, p):
        return super().under(shapely.affinity.translate(p, *self.by))


class Heights(Measured):
    def __init__(self, by=(0, 0)):
        self.raster = Roofs(by)
        self.laser = {}
        self.fix = city.Survey().fix
        self.out = Counter()

    def stands(self, b):
        """The height map of mid 2023 misses low roofs, and with them many a house at a crossing. A house stays, as a low one, that somebody drew by hand,
        that its maker is sure of, or that has something low on it in the height map. guess: that these still stand; they are 3 to 4.5 m high."""
        if super().stands(b):
            return True
        r, a, conf = b['r'], b['poly'].area, b.get('conf', 1)
        some = r is not None and (r[0] >= 1.5 or r[3] >= .1)
        if r is None or not (b['src'] == 'osm' or a >= 25 and (b['src'] == 'google' and conf >= .75 or some and conf >= .66)):
            return False
        b['low'], b['seen'], b['roof'], b['how'] = True, False, None, None
        self.out['low, kept'] += 1
        return True


def at(s, v):
    """World place of a point `s` metres east of the middle of Dilsukhnagar station along the line and `v` metres south of it."""
    (ax, az), (bx, bz) = facts.S_AXIS
    l = math.hypot(bx - ax, bz - az); ux, uz = (bx - ax) / l, (bz - az) / l
    return (ax + bx) / 2 + s * ux - v * uz, (az + bz) / 2 + s * uz + v * ux


def plot(q):
    return Polygon([at(q[0], q[2]), at(q[1], q[2]), at(q[1], q[3]), at(q[0], q[3])])


def seen(raw):
    """What street photos correct on the maps: houses that are gone, that were built since, or go on."""
    for b in raw:
        if b['id'] in facts.GONE:
            continue
        q = plot(facts.GROWN[b['id']]) if b['id'] in facts.GROWN else Polygon(facts.FORWARD[b['id']]) if b['id'] in facts.FORWARD else None
        yield b if q is None else dict(b, poly=q)
    for i, q in facts.NEW.items():
        yield dict(id=i, src='osm', tags={'building': 'commercial'}, poly=plot(q), part=False, n=0)
    for i, q in facts.ROWS.items():
        yield dict(id=i, src='osm', tags={'building': 'retail'}, poly=Polygon(q), part=False, n=0)


# Placed after street photos: these stay where they are, and what is beside them gives way.
PINNED = {facts.TOWER[0]} | set(facts.FRONTS) | facts.ROW | facts.PAVILION | set(facts.NEW) | set(facts.ROWS) | set(facts.FORWARD) | set(street.SEEN) | {l['b'] for l in places.items() if 'look' in l or l['id'] == 'bus-station'}


def placed():
    """All outlines, moved to where the streets say that they stand (align.py), and how far the height map lies off the streets."""
    raw = lib.load(set(), city.log)
    wide = BOX.buffer(120, join_style='mitre')
    move, by = align.offsets([b for b in raw if wide.contains(b['poly'].centroid)], city.log)
    return [b if b['id'] in PINNED or b['id'] not in move else dict(b, poly=shapely.affinity.translate(b['poly'], *move[b['id']])) for b in raw], by


def footprints(raw, roads, water):
    raw = list(seen(raw))
    bs = [b for b in raw if b['id'] not in facts.STATION_PARTS
          and b.get('conf', 1) >= .62 and BOX.contains(b['poly'].centroid)]
    bs.sort(key=lambda b: b['id'])
    bs = lib.merge(bs, PINNED, city.log)
    lanes = STRtree([line.buffer(hw + .4, quad_segs=4) for line, hw, cls, layer, tunnel, *_ in roads
                     if not tunnel and layer >= 0])
    # Where the metro crosses an outline, the viaduct stays and the house gives way.
    above = STRtree([LineString([(x, z) for x, _, z in d['pts']]).buffer(d['w'] / 2 + .5, cap_style='flat')
                     for d in json.loads(Path(geo.WORLD, 'decks.json').read_text())])
    wet = shapely.union_all(water)
    for b in bs:
        p = b['poly']
        if wet.contains(p.representative_point()):
            continue
        for tree in (lanes, above):
            hits = tree.query(p, predicate='intersects')
            if len(hits):
                p = lib.biggest(p.difference(shapely.union_all(tree.geometries[hits])))
                if p is None or p.area < .5 * b['poly'].area:
                    break
        else:
            q = lib.tidy(p, .15)
            q = lib.on_grid(q) if q is not None else None
            if q is not None and q.is_valid and q.area >= 15 and BOX.contains(q.centroid):
                yield dict(b, poly=q, whole=b['poly'], dos={})


OPEN = {('leisure', k) for k in ('park', 'garden', 'pitch', 'playground', 'stadium', 'track')} | {('landuse', k) for k in ('cemetery', 'grass', 'plant_nursery', 'recreation_ground')} | {
    ('natural', k) for k in ('water', 'wetland')} | {('amenity', 'grave_yard')}


def closed(raw, water):
    """Land on which no house may be added: water, what street photos show open or built otherwise, and the space before the doors of the places with a model of their own."""
    for w in water:
        yield w.buffer(1)
    for b in raw:
        if b['id'] in facts.GONE or b['id'] in facts.STATION_PARTS:
            yield b['poly'].buffer(2)
    yield Polygon(facts.FUEL)
    yield Polygon(facts.SWITCHYARD)
    yield from map(Polygon, facts.CLEAR)
    yield plot((-235., 480., -26., 26.))                    # NH 65 where every front was read off street photos
    for x, z in facts.STATIONS.values():
        yield box(x - 95, z - 34, x + 95, z + 34)
    yield lake.STALLS.buffer(3)
    for k, s in json.loads((places.HERE / 'sites.json').read_text(encoding='utf-8')).items():
        if s['h'] and 'b' not in s:
            yield Polygon(s['p']).buffer(1.5)
        (ax, az), (bx, bz) = s['at']
        w = math.dist(*s['at']); ux, uz = (bx - ax) / w, (bz - az) / w; mx, mz = (ax + bx) / 2, (az + bz) / 2
        half, far = min(w / 2, 14), min(max(s['clear'], 3), 14)
        yield Polygon([(mx + ux * p - uz * q, mz + uz * p + ux * q) for p, q in ((-half, 0), (half, 0), (half, far), (-half, far))])


def green():
    """Parks, playgrounds, burial grounds."""
    for e in geo.load_osm('land'):
        if e['type'] == 'way' and len(e.get('geometry') or []) > 3 and OPEN & set(e.get('tags', {}).items()):
            yield Polygon(geo.way_xz(e)).buffer(0)
    for s in json.loads((places.HERE / 'sites.json').read_text(encoding='utf-8')).values():
        if not s['h']:
            yield Polygon(s['p'])


def found(bs, raw, roads, water, sizes):
    """Houses that only the height map shows (infill.py)."""
    decks = [LineString([(x, z) for x, _, z in d['pts']]).buffer(d['w'] / 2 + 6) for d in json.loads(Path(geo.WORLD, 'decks.json').read_text())]
    ways = [(line, hw) for line, hw, cls, layer, tunnel, *_ in roads if not tunnel and layer >= 0]
    for p in infill.houses(sizes.raster, sizes.raster.by, [Polygon(b['poly'].exterior) for b in bs], ways, decks, closed(raw, water), green(), (geo.PX0, geo.PZ0, geo.PX1, geo.PZ1), city.log):
        q = lib.on_grid(p); c = q.centroid if q is not None else None
        if q is None or not q.is_valid or q.area < 18 or not BOX.contains(c):
            continue
        b = sizes.look(dict(id=f'h{c.x:.0f}_{c.y:.0f}', src='google', conf=1, tags={}, poly=q, part=False, n=0, dos={}))
        if b['seen']:
            yield b


def opened(p):
    """The game draws a plain house from its outer line alone and would roof over a yard. A joint 0.3 m wide from each yard to the nearest outside wall makes one line of both; light shafts under 14 m2 are left out."""
    for hole in sorted((Polygon(r) for r in p.interiors), key=lambda h: -h.area):
        if hole.area < 14:
            continue
        c, best = list(hole.exterior.coords), None
        for (ax, az), (bx, bz) in zip(c, c[1:]):
            l = math.dist((ax, az), (bx, bz))
            if l < 2:
                continue
            mx, mz, nx, nz = (ax + bx) / 2, (az + bz) / 2, (bz - az) / l, (ax - bx) / l
            for k in (1, -1):
                ray = LineString([(mx, mz), (mx + nx * k * 90, mz + nz * k * 90)])
                if hole.contains(shapely.Point(mx + nx * k * .4, mz + nz * k * .4)):
                    continue
                hit = ray.intersection(p.exterior)
                if hit.is_empty:
                    continue
                d = shapely.Point(mx, mz).distance(hit) + .5
                if best is None or d < best[0]:
                    best = d, LineString([(mx - nx * k * .5, mz - nz * k * .5), (mx + nx * k * d, mz + nz * k * d)])
        q = lib.on_grid(p.difference(best[1].buffer(.15, cap_style='flat'))) if best else None
        if q is not None and q.is_valid and q.area > p.area - 12:
            p = q
    return Polygon(p.exterior)


def for_ground(bs):
    """The same houses for the ground (geo.load_houses), before the lanes are cut out of them: lanes are as wide as the houses beside them let them be."""
    ll = lambda p: [dict(lon=round(x / geo.MX + geo.LON0, 7), lat=round(geo.LAT0 - z / geo.MZ, 7)) for x, z in p.exterior.coords]
    Path(geo.RAW, 'houses.json').write_text(json.dumps([dict(type='way', id=b['id'], tags=b['tags'], geometry=ll(b.get('whole', b['poly']))) for b in bs]))


def apart(bs, sizes):
    """Outlines that hold several roofs or an open yard become several houses; the largest keeps the number and what the map says of it."""
    held, n, courts = PINNED | set(places.take([(b['id'], b['poly']) for b in bs])), 0, 0
    for b in bs:
        whole = infill.court(sizes.raster, sizes.raster.by, b['poly']) if b['id'] not in held else None
        whole = whole and lib.on_grid(whole)
        if whole and whole.is_valid:
            courts += 1
            yield sizes.look(dict(b, poly=whole, whole=whole, dos={}))
            continue
        parts = infill.split(sizes.raster, sizes.raster.by, b['poly']) if b['id'] not in held and b['poly'].area > 160 else None
        parts = [q for q in (lib.on_grid(g) for g in parts or []) if q is not None and q.is_valid and q.area > 25]
        if not parts:
            yield b
            continue
        n += 1
        for k, q in enumerate(parts):
            yield sizes.look(dict(b, poly=q, whole=q, dos={}, **({} if k == 0 else dict(id=f"{b['id']}.s{k}", tags={'building': 'yes'}, n=0))))
    city.log('outlines that hold several houses:', n, '; large houses round a yard:', courts)


def choose(b, h):
    """guess: kit and untagged use from nearby places, height and plot."""
    area = b['poly'].area
    use, style = city.of_tags(b['tags'], area)
    if b['tags'].get('amenity') == 'bus_station':
        return 'office', 'office_small'      # guess: a plain public building
    if style:
        return use, style
    if use is None:
        kind = b['kind']
        if kind in ('worship:hindu', 'worship:muslim'):
            return 'worship', 'temple' if kind == 'worship:hindu' else 'mosque'
        if kind in ('school', 'hospital', 'hotel'):
            return kind, 'institute' if kind == 'school' else kind
        # guess: a house right at a main road, or every second one at a road of the next class, has shops at street level, as in all street photos of this section.
        near = min((d for _, l, cls, d in b.get('edges', ()) if cls == b['front'] and l > 4), default=99)
        lane = b['front'] == 'main' and near < 12 or b['front'] == 'mid' and near < 7 and zlib.crc32(b['id'].encode()) % 2
        if b['named'] or b['pl'] or (lane or any(LineString(q).distance(b['poly']) < 9 for q in facts.SHOP_STREETS)) and h > 3.4 and area > 40:
            use = 'shop'
        elif area < 36 and h < 6:
            return 'shed', 'tin_shed'
        else:
            use = 'apartments' if h > 12 else 'house'
    if use == 'shop':
        return use, 'mixed_shop'
    if use == 'office':
        return use, 'office_small' if h < 22 else 'it_beige'
    if use == 'apartments':
        return use, 'apt_tower' if h > 25 else 'apt_balcony'
    return use, 'villa' if area > 180 else 'house'


def make(b, styles, sizes, ground):
    seed = zlib.crc32(b['id'].encode()) & 65535
    rng = random.Random(seed)
    city.base(b, ground)
    if b['id'] in street.SEEN:
        return read(b, styles, sizes, seed, rng)
    lv = city.tag_levels(b['tags'])
    h = lib.num(b['tags'].get('height'))
    if lv or h:
        src = 'tag'
    else:
        h, lv, src = sizes.top(b) or (None, None, 'guess')
    use, style = choose(b, h or 3.1 * (lv or 1) + 1)
    kit = styles[style]
    # guess: floor spacing, unmeasured storeys, facade and palette.
    if h is None:
        # What the height map does not see is low: it misses roofs of one storey, seldom taller ones.
        unseen = b['r'] is not None and b['r'][3] < .35 and not b['tags'].get('name')
        lv = lv or (1 if unseen else city.guess_levels(b, use, rng))
        h = city.height_of(lv, kit)
    h, lv = sizes.snap(h, lv, src, style, kit)
    return city.emit(b, styles, style, use, seed, rng, h, lv, src)


def read(b, styles, sizes, seed, rng):
    """A house whose storeys, walls and boards were read off street photos (street.py). A measured height that agrees with the storeys counted gives the metres."""
    r, known = street.SEEN[b['id']], sizes.top(b)
    kit = styles[r['style']]
    lv = r.get('lv') or (known and known[1]) or city.tag_levels(b['tags']) or 2     # the upper storeys did not fit in the photo
    h, src = city.height_of(lv, kit), 'dossier'
    if 'h' in r:            # metres read off the photos
        h = r['h']
    elif known and .82 < known[0] / h < 1.22:
        h, src = known[0], known[2]
    b['dos'] = dict(name=r.get('name', ''))
    o = city.emit(b, styles, r['style'], r['use'], seed, rng, h, lv, src)
    o.update({k: r[k] for k in ('look', 'col') if k in r})
    return o


def rows(ground, water):
    roads, source = lib.roads()
    city.log('roads from', source)
    raw, by = placed()
    sizes = Heights(by)
    bs = [b for b in footprints(raw, roads, water) if sizes.stands(b)]
    city.log('left out:', dict(sizes.out))
    bs = list(apart(bs, sizes))
    bs += found(bs, raw, roads, water, sizes)
    for_ground(bs)
    bs = [b for b in bs if b['id'] != facts.TOWER[0]]
    for b in bs:
        if b['poly'].interiors:
            b['poly'] = opened(b['poly'])
    tree = STRtree([b['poly'] for b in bs])
    for i, e in ((n['id'], n) for n in geo.load_osm('nodes') if n['id'] in SITES):
        for k in tree.query(shapely.Point(*geo.ll2xz(e['lat'], e['lon'])), predicate='within'):
            bs[k]['tags'] = {**bs[k]['tags'], **e['tags']}
    for b in bs:
        if b['id'] in facts.ROW:
            b['dos'] = dict(lm='dilsukhnagar-row')
        elif b['id'] in facts.FRONTS or b['id'] in facts.PAVILION:
            b['dos'] = dict(lm='dilsukhnagar-fronts')
        if b['id'] in facts.PLAIN:
            b['tags'] = {**b['tags'], 'building': facts.PLAIN[b['id']]}
    own = places.take([(b['id'], b['poly']) for b in bs])
    for b in bs:
        if b['id'] in own:
            b['dos'] = dict(lm='dilsukhnagar-places')
    names, why = city.named_places()
    names, lost = street.add(names, why, [(b['id'], b['poly']) for b in bs], roads)
    if lost:
        city.log('read off photos, but not found on the highway:', lost)
    city.fronts(bs, tree, roads)
    city.attach(bs, tree, city.near_places(names))
    city.attach_names(bs, tree, names, why)
    styles = json.loads(Path(geo.ROOT, 'src/build/styles.json').read_text())
    result = [make(b, styles, sizes, ground) for b in bs]
    city.shops(bs, result, styles, why)
    for row in result:
        if row['id'] in street.SEEN:         # what the photos do not show is not made up here
            row['shop'] = [q if q['name'] else {k: v for k, v in q.items() if k != 'name'} for q in row.get('shop', []) if 'name' in q]
            row['boards'] = [q for q in row.get('boards', []) if q.get('name')]
            for k in ('shop', 'boards'):
                if not row[k]:
                    del row[k]
        if row['id'] in facts.FRONTS:
            row['h'], row['src'] = facts.FRONTS[row['id']], 'dossier'
    city.log(len(result), 'buildings', dict(Counter(o['src'] for o in result)))
    return result


def front(p, i):
    """The wall of an outline that looks at the highway, from left to right for who stands there."""
    if i in facts.EDGE:
        return facts.EDGE[i]
    (ax, az), (bx, bz) = facts.S_AXIS
    l = math.hypot(bx - ax, bz - az); ux, uz = (bx - ax) / l, (bz - az) / l; mx, mz = at(0, 0)
    q = [((x - mx) * ux + (z - mz) * uz, (z - mz) * ux - (x - mx) * uz) for x, z in p]
    north = sum(v for _, v in q) < 0
    best = None
    for k, a in enumerate(q):
        j = (k + 1) % len(q); b = q[j]; w = math.dist(a, b)
        if w < 4 or abs(b[0] - a[0]) < .8 * w:
            continue
        d = abs(a[1] + b[1]) / 2 - .15 * w      # the nearest one, a long wall before a short one
        if best is None or d < best[0]:
            best = d, *((k, j) if (a[0] < b[0]) == north else (j, k))
    return [p[best[1]], p[best[2]]]


def main():
    level = geo.load('level')
    out = Path(geo.WORLD)
    result = rows(geo.Grid(level['h'] / 100), [w['poly'] for w in level['water']])
    (out / 'buildings').mkdir(parents=True, exist_ok=True)
    (out / 'buildings/all.json').write_text('[' + ','.join(map(city.fmt, result)) + ']')
    ring = lambda r: [[round(float(x), 1), round(float(z), 1)] for x, z in r['p']]
    fronts = {r['id']: dict(p=ring(r), y=r['y'], h=r['h'], at=front(ring(r), r['id'])) for r in result if r['id'] in facts.FRONTS}
    if len(fronts) < len(facts.FRONTS):
        city.log('fronts without a house:', sorted(set(facts.FRONTS) - set(fronts)))
    Path(geo.ROOT, 'src/landmarks/dilsukhnagar-fronts').mkdir(parents=True, exist_ok=True)
    Path(geo.ROOT, 'src/landmarks/dilsukhnagar-fronts/houses.json').write_text('{\n' + ',\n'.join(f' {json.dumps(k)}: {json.dumps(v)}' for k, v in fronts.items()) + '\n}\n')
    places.write(result, geo.Grid(level['h'] / 100))
    (out / 'towers.json').write_text(json.dumps(dict(v=1, towers=[])))


if __name__ == '__main__':
    main()
