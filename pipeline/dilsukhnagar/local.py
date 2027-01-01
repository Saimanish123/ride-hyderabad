"""Ground and paint that only Dilsukhnagar has; called by ground_polys.py, ground_paint.py, ground_kerbs.py. No tile is shared with another area."""
import shapely
from shapely import LineString, Polygon
from shapely.ops import unary_union

from . import facts

LAKE = Polygon()
ZEBRAS = facts.ZEBRAS
BREAKERS = facts.BREAKERS
WALK = 2.4      # guess: as wide as beside the main roads of HITEC City
PAVED = 11.     # metres from the edge of the highway: 10 in the panorama of 2015 (facts.py), from the kerb over shelters and autos to the side road


def kerb_zones(): return {}


def surfaces(E, ln, R):
    """(paved with the roads), (solids beside them). Beside the highway: a footpath with a kerb (yellow and black, as the photos of 2025 and 2026 show it all along; the railing is in src/landmarks/dilsukhnagar-fronts), then hard paved ground up to the side roads and the houses,
    where shelters, autos and stalls stand (panorama of 2015). guess: the same where no picture shows it."""
    from geo import load_houses, way_xz
    high = [i for i in R if E[i]['cls'] == 'trunk' and E[i]['oneway'] and not (E[i]['bridge'] or E[i]['tunnel']) and ln[i].length > 4]
    left = lambda i, d: ln[i].buffer(-d, single_sided=True)      # z points south, so shapely's sides are swapped
    roads = unary_union([ln[i].buffer(E[i]['w'] / 2) for i in R])
    houses = unary_union([Polygon(way_xz(b)).buffer(.4, join_style='mitre') for b in load_houses() if b['type'] == 'way' and len(b.get('geometry') or []) > 3])
    free = lambda g: shapely.difference(shapely.difference(g, roads), houses)
    walk = free(unary_union([left(i, E[i]['w'] / 2 + WALK) for i in high]))
    walk = unary_union([p for p in shapely.get_parts(walk.buffer(-.4).buffer(.4)) if p.area > 5])
    walk = shapely.difference(walk, shapely.box(*facts.FLAT))
    hard = shapely.difference(free(unary_union([left(i, E[i]['w'] / 2 + PAVED) for i in high])), walk.buffer(.01))
    hard = unary_union([p for p in shapely.get_parts(hard.buffer(-.5).buffer(.5)) if p.area > 8])
    side = lambda e: facts.APRON.get(e['cls']) or (3. if e['name'] in facts.WIDTHS else 0)
    beside = unary_union([ln[i].buffer(E[i]['w'] / 2 + side(E[i]), cap_style='flat', quad_segs=2) for i in R if side(E[i]) and E[i]['surf'] != 'dirt' and not (E[i]['bridge'] or E[i]['tunnel'])]).simplify(.05)
    global LAKE; LAKE = unary_union([ln[i].buffer(E[i]['w'] / 2 + 6) for i in R if E[i]['name'] == facts.BUND])
    return [], [('footpath', shapely.difference(walk, roads.buffer(.15))), ('kerb_bw', walk), ('plot', unary_union([hard, shapely.difference(free(unary_union([beside, *map(Polygon, facts.YARDS)])), walk.buffer(.01))]))]


def footpaths(): return [(shapely.difference(shapely.box(13000, 6400, 17000, 10500), LAKE), 0)]      # kerbs only on the highway (above) and along the lake
def theirs(): return [], Polygon()
def paint(out, E, lines, hole, c):
    """No lines on tertiary roads, no centre line on Gaddiannaram Main Road, as in the photos."""
    ln = {i: LineString(e['p']) for i, e in enumerate(E) if not e['out'] and len(e['p']) > 1}; mid = shapely.centroid(out['geom'])
    bare = unary_union([ln[i].buffer(E[i]['w'] / 2) for i in ln if E[i]['cls'] == 'tertiary'] + [ln[i].buffer(.8) for i in ln if E[i]['name'] in facts.WIDTHS]); other = unary_union([ln[i].buffer(E[i]['w'] / 2) for i in ln if E[i]['cls'] in ('trunk', 'primary', 'secondary', 'link') and E[i]['name'] not in facts.WIDTHS])
    shapely.prepare(bare); shapely.prepare(other); keep = ~(shapely.contains(bare, mid) & ~shapely.contains(other, mid)); n = len(keep)
    out = {k: v[keep] if k in ('geom', 'org', 'dir', 'col', 'wear') else v for k, v in out.items()}; out['tree'] = shapely.STRtree(out['geom']); c('paint: strokes left out on roads without lines', n - int(keep.sum())); return out
