"""Dilsukhnagar's street furniture and plants on the baked ground. Adapted from pipeline/jubilee/streets.py (pull request 90)."""
import json
import math
import os
import random
import sys
from collections import Counter
from pathlib import Path

os.environ.setdefault('HYD_AREA', 'dilsukhnagar')
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import numpy as np
import shapely
from shapely import LineString, Point, Polygon

import geo
from dilsukhnagar import facts, kerb
from dilsukhnagar import lake as shore
from dilsukhnagar.maps import STREETS
from town import PROPS, SHRUB, SMALL, Town, sample, sid


# NH 65 as the street photos of 2025 and 2026 show it: single young trees, no bushes on the paved ground; steel posts with thick bundles of cable and coils on both sides.
HIGHWAY = LineString([(14560, 7665), (15160, 7685), (15720, 7700)]).buffer(34, cap_style='flat')


# Bandis (push carts and stalls). The places that draw them are mapped; guess: which cart stands there, how many, and on which side. Rows of (what, metres round it, how many, kinds).
DRAW = {
    'temple': (45, 2, ('flower_stall', 'coconut_cart', 'flower_stall', 'fruit_cart')),
    'mosque': (45, 1, ('fruit_cart', 'chaat_cart', 'juice_stand')),
    'cinema': (60, 3, ('mirchi_cart', 'chaat_cart', 'pan_shop', 'juice_stand')),
    'park': (60, 1, ('chaat_cart', 'mirchi_cart', 'coconut_cart')),
    'school': (60, 2, ('chaat_cart', 'juice_stand', 'tiffin_cart', 'fruit_cart')),
    'hospital': (55, 1, ('coconut_cart', 'fruit_cart', 'tiffin_cart')),
    'bus': (32, 2, ('tea_stall', 'pan_shop', 'fruit_cart', 'banana_table')),
}
MOUTH = ('tea_stall', 'tiffin_cart', 'pan_shop', 'idli_bike', 'mirchi_cart', 'fruit_cart', 'juice_stand', 'chaat_cart')     # where a lane opens on a larger road
COLONY = ('veg_cart', 'veg_cart', 'veg_cart', 'istri_cart', 'istri_cart', 'fruit_cart', 'banana_table', 'tea_stall')          # inside the colonies
LANE_EVERY = 330.    # guess: metres of colony lane to one bandi
FOOT = {'banana_table': .85, 'idli_bike': 1.1}


# The bund by the lake (photos 957497231672845, 1118429998655650, 144219291023143, 521262605898301): bare trodden ground with a few large trees between the road and the fence, and a long row of snack carts on it.
BUND_CARTS = ('chaat_cart', 'mirchi_cart', 'chaat_cart', 'coconut_cart', 'juice_stand', 'chaat_cart', 'fruit_cart', 'mirchi_cart', 'veg_cart')


class Plan(Town):
    wildly = False
    bund = None

    def plant(self, name, x, z, *args, **kwargs):
        if self.wildly and HIGHWAY.contains(Point(x, z)):
            return False
        if self.bund is not None and not kwargs.get('hand') and self.bund.contains(Point(x, z)) and (name in SHRUB + SMALL or int(abs(x) * 7 + abs(z) * 13) % 12):
            return False
        if name in SHRUB + SMALL and HIGHWAY.contains(Point(x, z)) and not self.low_strip(x, z):
            return False
        return super().plant(name, x, z, *args, **kwargs)

    def low_strip(self, x, z):
        return self.surface(x, z) in self.median_ids

    def ours(self, x, z):
        return geo.PX0 < x < geo.PX1 and geo.PZ0 < z < geo.PZ1 and super().ours(x, z)

    def add(self, kind, *args, **kwargs):
        if kind.startswith('sign_sp'):
            return False
        return super().add(kind, *args, **kwargs)

    def name_of(self, edge, x, z):
        name = edge.get('name')
        if name in STREETS:
            return self.board(STREETS[name], name)

    def clear_yards(self):
        self.clear.append(self.decks)
        for group in ('land', 'lines'):
            for e in geo.load_osm(group):
                tags = e.get('tags', {})
                if e['type'] != 'way' or len(e.get('geometry') or []) < 4:
                    continue
                if tags.get('landuse') == 'religious' or tags.get('amenity') in (
                        'school', 'college', 'place_of_worship', 'hospital', 'grave_yard'):
                    self.clear.append(Polygon(geo.way_xz(e)).buffer(0))

    def clear_doors(self):
        """No tree or post before the doors and name boards of the places that src/landmarks/dilsukhnagar-places builds, nor in the gate, shelter, playthings or garden beds of a park."""
        here = Path(__file__).resolve().parents[2] / 'src/landmarks/dilsukhnagar-places'
        kinds = {p['id']: p['kind'] for p in json.loads((here / 'list.json').read_text(encoding='utf-8'))}
        for k, s in json.loads((here / 'sites.json').read_text(encoding='utf-8')).items():
            (ax, az), (bx, bz) = s['at']
            w = math.dist(*s['at'])
            ux, uz = (bx - ax) / w, (bz - az) / w
            mx, mz = (ax + bx) / 2, (az + bz) / 2
            land = kinds.get(k) in ('park', 'ground', 'graves')
            half, near, far = (4, -6, 7) if land else (min(w / 2, 9), 0, 11)
            self.clear.append(Polygon([(mx + ux * p - uz * q, mz + uz * p + ux * q)
                                       for p, q in ((-half, near), (half, near), (half, far), (-half, far))]))
        for x, z, r in json.loads((here / 'keep.json').read_text(encoding='utf-8')):
            self.clear.append(Point(x, z).buffer(r))
        self.clear.append(Point(*facts.TOWER[1:3]).buffer(facts.TOWER[3]))
        self.clear += [shapely.box(*q) for q in facts.FOOTBRIDGE]

    def barrier(self):
        """Yellow and black concrete barrier between the carriageways of the tank bund road (photo 1944056619086733); open for 9 m at every end of an edge."""
        for i in self.low:
            e, line = self.edges[i], self.lines[i]
            if e.get('name') != facts.BUND or e['oneway']:
                continue
            at = 9.
            while at < line.length - 9:
                x, z, h = sample(line, at)
                self.put('jersey_yb', x, self.height(x, z), z, h - 90)
                self.reserve(x, z, .5)
                at += 2.05

    def bandi(self, dice, i, s, kind, sides=(1, -1)):
        """One cart beside road `i`, `s` metres along it: its long side to the lane, room for the seller behind it, clear of houses, gates, trees and the lane."""
        e, line = self.edges[i], self.lines[i]
        if not 3.5 < s < line.length - 3.5:
            return False
        near = FOOT.get(kind, 1.25)
        for sd in sides if not e['oneway'] else (1,):
            for out in (near + .1, near + .7, near + 1.5):
                x, z, h = sample(line, s, sd * (e['w'] / 2 + out))
                a = math.radians(h)
                bx, bz = x + (math.cos(a) * -sd) * .75, z + (math.sin(a) * -sd) * .75      # behind the cart: the seller
                if not self.free(x, z, 3.2) or len(self.houses.query(Point(bx, bz), predicate='dwithin', distance=.45)):
                    continue
                if not self.add(kind, x, z, h - 90 * sd, near):
                    continue
                self.stalls.append([round(x, 1), round(z, 1), round((h - 90 * sd) % 360, 1), kind])
                c, n = math.cos(math.radians(h - 90 * sd)), math.sin(math.radians(h - 90 * sd))
                goods = {'veg_cart': ('basket', 'sack', 'crate'), 'istri_cart': ('sack', 'bucket'), 'tea_stall': ('stool', 'stool', 'water_can'), 'tiffin_cart': ('stool', 'water_can', 'bucket'), 'coconut_cart': ('coconut', 'sack')}.get(kind, ('crate', 'basket', 'water_can'))
                for side in (-1, 1):
                    if dice.random() < .7:
                        self.add(dice.choice(goods), x + (near + .5) * c * side, z + (near + .5) * n * side, h + dice.uniform(-15, 15), .3)
                return True
        return False

    def attractions(self):
        """(kind, x, z) of what draws carts: the built places, schools, hospitals and bus stops of the map."""
        here = Path(__file__).resolve().parents[2] / 'src/landmarks/dilsukhnagar-places'
        kinds = {p['id']: p['kind'] for p in json.loads((here / 'list.json').read_text(encoding='utf-8')) if not p.get('skip')}
        for k, s in json.loads((here / 'sites.json').read_text(encoding='utf-8')).items():
            if kinds.get(k) in DRAW:
                (ax, az), (bx, bz) = s['at']
                yield kinds[k], (ax + bx) / 2, (az + bz) / 2
        for group in ('nodes', 'land', 'buildings'):
            for e in geo.load_osm(group):
                what = {'school': 'school', 'college': 'school', 'hospital': 'hospital'}.get(e.get('tags', {}).get('amenity'))
                if not what:
                    continue
                if e['type'] == 'node':
                    yield what, *map(float, geo.ll2xz(e['lat'], e['lon']))
                elif len(e.get('geometry') or []) > 3:
                    c = Polygon(geo.way_xz(e)).centroid
                    yield what, c.x, c.y
        for stop in self.stops:
            yield 'bus', stop['x'], stop['z']

    def bandis(self):
        """Carts at the places that draw them, at the mouths of the lanes and in the colony lanes. A stream of dice of its own, so that nothing else moves."""
        dice, count = random.Random(500061), Counter()
        roads = [i for i in self.low if self.edges[i]['cls'] in ('secondary', 'tertiary', 'residential', 'primary') and self.lines[i].length > 9]
        lines = [self.lines[i] for i in roads]
        for what, x, z in sorted(set((w, round(a, 1), round(b, 1)) for w, a, b in self.attractions())):
            reach, many, kinds = DRAW[what]
            p, got = Point(x, z), 0
            near = sorted((line.distance(p), i) for line, i in zip(lines, roads) if line.distance(p) < reach)[:4]
            for _, i in near:
                at = self.lines[i].project(p)
                for move in (7, -7, 12, -12, 18, -18, 25, -25):
                    if got < many and self.bandi(dice, i, at + move, kinds[(got + int(x)) % len(kinds)]):
                        got += 1
                        count[what] += 1
        big = ('tertiary', 'secondary', 'primary', 'trunk')
        meets = {}
        for i in self.low:
            for n in (self.edges[i]['a'], self.edges[i]['b']):
                meets.setdefault(n, []).append(i)
        for n in sorted(meets):
            lanes = [i for i in meets[n] if self.edges[i]['cls'] == 'residential' and self.lines[i].length > 16]
            if not lanes or not any(self.edges[i]['cls'] in big for i in meets[n]) or dice.random() > .5:
                continue
            i = dice.choice(lanes)
            at = dice.uniform(8, 11)
            count['mouth'] += self.bandi(dice, i, at if self.edges[i]['a'] == n else self.lines[i].length - at, dice.choice(MOUTH), dice.sample((1, -1), 2))
        walk = dice.uniform(0, LANE_EVERY)
        for i in roads:
            if self.edges[i]['cls'] != 'residential':
                continue
            walk += self.lines[i].length
            while walk > LANE_EVERY:
                kind, length = dice.choice(COLONY), self.lines[i].length
                if any(self.bandi(dice, i, dice.uniform(4, length - 4), kind, dice.sample((1, -1), 2)) for _ in range(4) if length > 9):
                    count['colony'] += 1
                    walk -= LANE_EVERY * dice.uniform(.6, 1.4)
                else:
                    break                    # no room here: the next lane gets it
        print('bandis', sum(count.values()), dict(count), dict(Counter(q[3] for q in self.stalls)), flush=True)

    def lakeside(self):
        """Snack carts along the lake side of Mini Tank Bund Road, and royal palms on the far shore. guess: 10 to 14 m from cart to cart, which cart stands where, the palms 8 m apart along the park and the south shore."""
        lines, road, lake, park = shore.shore()
        fence = lines[0]
        ground = fence.buffer(45, single_sided=True).union(fence.buffer(45)).difference(lake.buffer(shore.FENCE - .1))
        self.bund = ground.difference(park.buffer(1))
        self.clear.append(shore.STALLS)
        dice, n = random.Random(500063), 0
        for i in self.low:
            e, line = self.edges[i], self.lines[i]
            if e['cls'] != 'secondary' or not e['oneway'] or e['name'] == facts.BUND or line.distance(fence) > 34 or line.length < 20:
                continue
            at = dice.uniform(5, 9)
            while at < line.length - 5:
                if self.bandi(dice, i, at, BUND_CARTS[n % len(BUND_CARTS)]):
                    n += 1
                    x, z, h = sample(line, at + 2.6, e['w'] / 2 + 3.1)
                    for k in range(dice.randint(2, 4)):
                        self.add('stool', x + dice.uniform(-1.4, 1.4), z + dice.uniform(-.8, .8), dice.uniform(0, 360), .3)
                at += dice.uniform(10, 14)
        far, palms = LineString(lake.buffer(7).exterior), 0
        for at in np.arange(3, far.length, 8):
            x, z, _ = sample(far, at)
            if fence.distance(Point(x, z)) > 40 or park.distance(Point(x, z)) < 8:
                palms += bool(self.plant('royalpalm', x, z, dice.uniform(.9, 1.1), hand=True))
        print('carts on the bund', n, 'palms on the far shore', palms, flush=True)

    def cables(self):
        """Concrete posts with thick bundles in the lanes that Town's dice left without: every lane here has its line. guess: which side."""
        dice, have, n = random.Random(500062), [(r[1], r[3]) for rows in self.items.values() for r in rows if r[0] == PROPS['pole_psc']], 0
        cells = {(int(x // 12), int(z // 12)) for x, z in have}
        for i in self.low:
            e, line = self.edges[i], self.lines[i]
            if e['cls'] != 'residential' or line.length < 30:
                continue
            mid = [line.interpolate(t, normalized=True) for t in (.2, .4, .6, .8)]
            if any((int(p.x // 12) + a, int(p.y // 12) + b) in cells for p in mid for a in (-1, 0, 1) for b in (-1, 0, 1)):
                continue
            side, prev = dice.choice((1, -1)), None
            for at in np.arange(6, line.length - 5, 27):
                for d in (0, 2.5, -2.5, 5):
                    x, z, h = sample(line, min(at + d, line.length - 4), side * (e['w'] / 2 + .6))
                    if self.add('pole_psc', x, z, h, .3):
                        n += 1
                        if prev:
                            for high, many in ((7.95, 2), (6.1, 5), (5.4, 3)):
                                self.wire(prev, (x, z, h), high, many)
                        if dice.random() < .3:
                            self.put('coil_' + dice.choice('abcd'), x, self.height(x, z) + 3.4 + dice.random(), z, h + 90, dice.uniform(.7, 1.2))
                        prev = (x, z, h)
                        break
                else:
                    prev = None
        print('posts in lanes that had none', n, flush=True)

    def beside_highway(self, x, off, east=True):
        """World place and heading at `x` on the highway, `off` metres outside its kerb. `east`: the carriageway of the east-bound traffic, whose left side is the north."""
        for i in self.low:
            e, line = self.edges[i], self.lines[i]
            (a, _), (b, _) = line.coords[0], line.coords[-1]
            if e['cls'] != 'trunk' or (b > a) != east or not min(a, b) <= x <= max(a, b):
                continue
            s = line.project(line.intersection(LineString([(x, -9e4), (x, 9e4)])).representative_point())
            return sample(line, s, e['w'] / 2 + off)

    def seen_things(self):
        """Shelters, booth, bins, carts and trees of the photos (kerb.py), before anything that dice place."""
        n = Counter()
        # The map has one stop here, the photos five shelters: the first of them takes its place.
        stop = next(q for q in self.stops if 14140 < q['x'] < 14240 and q['z'] < 7600)
        for rows in self.items.values():
            rows[:] = [r for r in rows if not (r[0] in (PROPS['bus_shelter'], PROPS['bus_pole']) and math.hypot(r[1] - stop['x'], r[3] - stop['z']) < 6)]
        for rows in self.taken.values():
            rows[:] = [r for r in rows if math.hypot(r[0] - stop['x'], r[1] - stop['z']) > 6]
        for x in kerb.SHELTERS_NORTH + kerb.SHELTERS_SBI:
            u, v, h = self.beside_highway(x, 1.75)
            if self.add('bus_shelter', u, v, h - 90, 1.2, hand=True):
                if not n['shelter']:
                    s = self.lines[stop['edge']].project(Point(u, v))
                    stop.update(x=round(u, 2), z=round(v, 2), h=round(h, 1), s=round(s, 1))
                n['shelter'] += 1
                self.reserve(u - 2, v - .5, 1.2), self.reserve(u + 2, v + .5, 1.2)
        for kind, x, off in kerb.NORTH:
            u, v, h = self.beside_highway(x, off)
            turn, r = h if kind.startswith(('lamp_', 'sign_')) else h - 90, .45 if kind != 'police_booth_hyd' else 1.
            n[kind] += bool(self.add(kind, u, v, turn, r, hand=True) or self.seen(kind, u, v, r, turn, reach=3.))
            if kind.endswith(('_cart', '_stand')):
                self.stalls.append([round(u, 1), round(v, 1), round((h - 90) % 360, 1), kind])
        for x in kerb.SHELTERS_EAST:
            u, v, h = self.beside_highway(x, 2.2)
            if self.add('bus_shelter' if x == kerb.SHELTERS_EAST[2] else 'bus_shelter_long', u, v, h - 90, 1.4, hand=True):
                n['shelter'] += 1
                self.reserve(u - 3, v, 1.4), self.reserve(u + 3, v, 1.4)
        service = next(l for e, l in zip(self.edges, self.lines) if e.get('name') == 'Orchid Hospital Road' and l.intersects(Point(16140, 7687.5).buffer(3)))
        for x in kerb.SELLERS:
            u, v, h = sample(service, service.project(Point(x, 7687.5)), 4.7)
            if v > 7686:      # drawn from east to west
                u, v, h = sample(service, service.project(Point(x, 7687.5)), -4.7)
                h += 180
            if self.add('fruit_cart', u, v, h - 90, .45, hand=True):
                n['seller'] += 1
                self.stalls.append([round(u, 1), round(v, 1), round((h - 90) % 360, 1), 'fruit_cart'])
        for kind, x, off in kerb.SOUTH:
            u, v, h = self.beside_highway(x, off, east=False)
            turn, r = h if kind.startswith(('lamp_', 'sign_', 'pole_')) else h - 90, .45
            n[kind] += bool(self.add(kind, u, v, turn, r, hand=True) or self.seen(kind, u, v, r, turn, reach=3.))
        for x in kerb.SHELTERS_SOUTH:
            u, v, h = self.beside_highway(x, 2.4, east=False)
            kind = 'bus_shelter' if x in kerb.SHORT else 'bus_shelter_long'
            if self.add(kind, u, v, h - 90, 1.4, hand=True):
                n['shelter'] += 1
                c, s = math.cos(math.radians(h - 90)), math.sin(math.radians(h - 90))
                for d in (-3, 3):
                    self.reserve(u + d * c, v + d * s, 1.4)
        for kind, x, z in kerb.POSTS:
            n[kind] += bool(self.add(kind, x, z, 0, .2, hand=True))
        for kind, x, z in kerb.LANES:
            n['lane ' + kind] += bool(self.seen(kind, x, z, .25 if kind.startswith(('pole_', 'lamp_', 'bin_')) else .5, reach=3., hand=True))
        for kind, x, z, size in kerb.LANE_TREES:
            n['lane tree'] += any(self.plant(kind, x + d * math.cos(a), z + d * math.sin(a), size, hand=True) for d in (0, .7, 1.4) for a in ((0,) if not d else (0, 1.57, 3.14, 4.71)))
        dice = random.Random(500064)
        for x in kerb.TREES_NORTH:
            for off in (2.1, 2.6, 1.6, 3.1):
                u, v, _ = self.beside_highway(x, off)
                if self.plant('copperpod', u, v, dice.uniform(.62, .86), hand=True):
                    n['tree'] += 1
                    break
        for x, off in kerb.TREES_EAST:
            for d in (0, .6, -.6, 1.2):
                u, v, _ = self.beside_highway(x, off + d)
                if self.plant('peepal' if x in (15625., 15631.2) else 'neem', u, v, dice.uniform(.5, .8) if off < 5 else dice.uniform(.9, 1.15), hand=True):
                    n['tree east'] += 1
                    break
        for x in kerb.TREES_SOUTH:
            for off in (2.4, 3., 1.8, 3.6):
                u, v, _ = self.beside_highway(x, off, east=False)
                if self.plant('neem', u, v, dice.uniform(.6, .85), hand=True):
                    n['tree south'] += 1
                    break
        for kind, x, z, size in kerb.TREES_BACK:
            n['tree behind'] += bool(self.plant(kind, x, z, size, hand=True))
        for side, x0, x1 in kerb.RAILS:
            for k in range(int((x1 - x0) / 2.42)):
                place = self.beside_highway(x0 + 1.2 + k * 2.42, .35, east=side == 'N')
                if place:
                    n['rail'] += bool(self.add('rail_foot', place[0], place[1], place[2] - 90, .1, hand=True))
        for x0, x1, kinds in kerb.HEDGES:
            for k in range(int((x1 - x0) / 1.9) + 1):
                u, v, _ = self.beside_highway(x0 + k * 1.9, 1.1, east=False)
                n['hedge'] += bool(self.plant(kinds[k % len(kinds)], u, v, dice.uniform(.5, .7), hand=True))
        for x in kerb.PALMS:
            u, v, _ = self.beside_highway(x, 3.2, east=False)
            n['palm'] += bool(self.plant('areca', u, v, dice.uniform(.8, 1.15), hand=True))
        print('read off photos beside the highway', dict(n), flush=True)

    def run(self):
        self.median_ids = sid('median')
        self.clear_yards()
        self.clear_doors()
        self.transit()
        self.seen_things()
        # guess: street dressing, planting positions, sizes and species follow Town's seeded rules.
        # The posts come first, so that lamps and boxes make room for them.
        for i in self.low:
            e, line = self.edges[i], self.lines[i]
            if e['cls'] == 'trunk' and e['oneway'] and line.length > 20:
                self.poles(line, e['w'] / 2 + 1.15, 28)
        self.barrier()
        self.lakeside()
        self.bandis()
        self.streets(self.name_of)
        self.cables()
        self.write_props()
        self.curbs()
        self.shores()
        self.wildly = True
        self.wild(20261213)
        self.write_plants()


def main():
    Plan(500060).run()


if __name__ == '__main__':
    main()
