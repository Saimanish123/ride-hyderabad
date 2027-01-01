"""Reads seen.txt, what street photos show house by house along the highway and in the lanes, for buildings.py: walls and storeys, and every board at its place on the front."""
import math
import re
from pathlib import Path

import shapely
from shapely import LineString, Polygon

import buildings_trades as trades
from miyapur import boards as others

FILE = Path(__file__).with_name('seen.txt')
# The colours a board can have (HUES in src/build/signs.ts), and other words for them.
HUES = re.findall(r"(\w[a-z ]*)'?: 0x\w{6}", re.search(r'export const HUES = \{(.*?)\}', (Path(__file__).parents[2] / 'src/build/signs.ts').read_text(encoding='utf-8'), re.S)[1])
ALSO = {'violet': 'purple', 'golden': 'gold', 'gray': 'grey', 'light grey': 'silver', 'sky blue': 'light blue', 'pale blue': 'light blue', 'pale green': 'light green', 'dark red': 'maroon', 'dark maroon': 'maroon', 'dark purple': 'purple'}



def read(text=None):
    """{house: {lv, use, style, look, col, name, boards: [(from, to, storey, name, telugu, trade, colours)]}}"""
    out, r = {}, None
    for line in (text or FILE.read_text(encoding='utf-8')).splitlines():
        line = line.strip()
        if not line or line.startswith(('#', '==')):
            continue
        if line.startswith('= '):
            head, _, name = line[2:].partition(' name=')
            i, *words = head.split()
            assert i not in out, i
            r = out[i] = dict(use='shop', style='mixed_shop', boards=[])
            for w in words:
                k, _, v = w.partition('=')
                if k == 'look':
                    r['look'], _, c = v.partition(':')
                    r['col'] = int(c or 0)
                    if r['look'] in ('clad', 'bands', 'piers') and not any(q.startswith('style=') for q in words):
                        r['style'] = 'office_small'
                else:
                    r[k] = int(v) if k in ('lv', 'col') else float(v) if k == 'h' else tuple(map(float, v.split(','))) if k == 'at' else v
            if name:
                r['name'] = name
            continue
        span, storey, name, te, trade, colours = (q.strip() for q in line.split('|'))
        a, b = (int(q) / 100 for q in span.split('-'))
        assert 0 <= a < b <= 1, line
        r['boards'].append((a, b, int(storey), name, te or None, trade.lstrip('? '), [c.strip() for c in colours.split(',')]))
    return out


SEEN = read()


def hue(word):
    w = ' '.join(word.lower().replace('-', ' ').split()).split(' and ')[0]       # 'white and red': the first is the larger part
    w = ALSO.get(w, w)
    w = w if w in HUES else w.split()[-1] if w else ''     # 'orange red': the last word is the colour
    w = ALSO.get(w, w)
    return HUES.index(w) if w in HUES else None


def colours(words):
    """Ground and letters as read, packed into the number that signs.ts takes apart again (pairOf)."""
    a, b = (*map(hue, words[:2]), None, None)[:2]
    assert None not in (a, b), f'colours not known: {words}'
    return 64 + 32 * a + b


def front(p, highway):
    """The wall that looks at the highway, from its left end to its right end for who stands before it: the nearest wall more or less along the road, a long one before a short one."""
    c = list(p.exterior.coords)[:-1]
    s = 1 if shapely.LinearRing(c).is_ccw else -1
    best = None
    for k, a in enumerate(c):
        b = c[(k + 1) % len(c)]
        w = math.dist(a, b)
        if w < 2.5:
            continue
        m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        q = highway.interpolate(highway.project(shapely.Point(m)))
        nx, nz = s * (b[1] - a[1]) / w, -s * (b[0] - a[0]) / w      # away from the house
        far = math.hypot(q.x - m[0], q.y - m[1]) or 1
        turn = ((q.x - m[0]) * nx + (q.y - m[1]) * nz) / far
        if turn < .7:
            continue
        score = far - .5 * min(w, 20)
        if best is None or score < best[0]:
            best = score, (a, b)
    if best is None:
        return None
    a, b = best[1]
    return (b, a) if s > 0 else (a, b)


def lane(p, at, roads):
    """The road that a house away from the highway looks at: the one at the point `at` of seen.txt (a corner house has two), else the nearest."""
    here = shapely.Point(at) if at else p
    return min((r[0] for r in roads if r[0].length > 1), key=lambda l: l.distance(here))


def add(named, why, houses, roads):
    """The shops of the map with the boards of the photos in front of them; a shop that is on the map as well stands where its board was seen."""
    lines = [r[0] for r in roads if r[2] == 'trunk' and not r[3]]
    highway = shapely.line_merge(shapely.union_all(lines))
    highway = highway if highway.geom_type == 'LineString' else shapely.MultiLineString(lines)
    by, out, lost = {i: p for i, p in houses}, [], []
    for i, r in SEEN.items():
        wall = front(by[i], lane(by[i], r.get('at'), roads) if r.get('at') or by[i].distance(highway) > 60 else highway) if i in by else None
        if wall is None:
            if r['boards']:
                lost.append(i)
            continue
        (ax, az), (bx, bz) = wall
        long = math.dist(*wall)
        for n, (f, t, storey, name, te, trade, hues) in enumerate(r['boards']):
            m = (f + t) / 2
            wide = (t - f) * long
            out.append(dict(id=f'{i}#{n}', bid=i, x=round(ax + (bx - ax) * m, 2), z=round(az + (bz - az) * m, 2), trade=trade, name=None if name == '-' else name, te=te,
                            level=str(storey), w=trades.words(name) if name != '-' else set(), wide=round(wide, 1), bc=colours(hues)))
    have = list(out)
    for p in named:
        twin = next((q for q in have if q['w'] and math.hypot(p['x'] - q['x'], p['z'] - q['z']) < 45 and (p['w'] <= q['w'] or q['w'] <= p['w'])), None)
        if twin:
            why[p['id']] = 'its board was seen from the street'
        elif p.get('bid') is None:
            out.append(p)
    return out, lost
