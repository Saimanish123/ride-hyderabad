"""Where Kondapur touches the areas that were there before it: HITEC City in the south (z -2434.696), Miyapur in the north (z -5300.076).

The neighbours stay as they are. Beyond the border line everything is theirs: road edges with their heights, decks, the height grid, the ground's polygons and
the paint, taken from the results of their own bakes (data/build, data/build/miyapur; both in world metres). A side without results stays open."""
from geo import *
import shapely
from shapely import LineString, Point

QU = 1 / 256
class Side:
    def __init__(s, area, z, sign):
        s.area, s.z, s.sign = area, z, sign                       # sign +1: the neighbour lies at greater z (south)
        s.dir = area_build(area); s.cut = round(z / QU) * QU      # the line on the plan's own grid of 1/256 m
        s.row = math.floor(z / STEP) * STEP if sign > 0 else math.ceil(z / STEP) * STEP      # last row of the height grid that is theirs: both rows round the line are, so that heights on the line agree
        s._ = {}
    def __call__(s, name):
        if name not in s._:
            with open(f'{s.dir}/{name}.pkl', 'rb') as f: s._[name] = pickle.load(f)
        return s._[name]
    def beyond(s, z): return (np.asarray(z) - s.z) * s.sign > 0
    def grid(s):
        """Their height grid's origin and size, from its tiles."""
        P = AREAS['areas'][[a['id'] for a in AREAS['areas']].index(s.area)]
        if s.area == 'hitec': f = P['fetch']; b = (f[1] - LON0) * MX, -(f[2] - LAT0) * MZ, (f[3] - LON0) * MX, -(f[0] - LAT0) * MZ
        else: b = P['box']
        x0, z0 = math.floor(b[0] / TILE) * TILE, math.floor(b[1] / TILE) * TILE; h = s('level')['h']
        assert h.shape == (int((math.floor(b[3] / TILE) + 1) * TILE - z0) // 4 + 1, int((math.floor(b[2] / TILE) + 1) * TILE - x0) // 4 + 1), (s.area, h.shape)
        return x0, z0, h
    def region(s):
        """Their part of our tiles: their own tiles, beyond the line."""
        x0, z0, h = s.grid(); z1 = z0 + (h.shape[0] - 1) * STEP; x1 = x0 + (h.shape[1] - 1) * STEP; X0, X1 = max(TX0, x0), min(TX1, x1)
        return shapely.box(X0, s.cut, X1, min(TZ1, z1)) if s.sign > 0 else shapely.box(X0, max(TZ0, z0), X1, s.cut)

def ready(area):
    """Miyapur counts as ready once its bake lies in world metres."""
    f = f'{area_build(area)}/level.pkl'
    if not os.path.exists(f) or not os.path.exists(f'{area_build(area)}/polys.pkl'): return False
    if area == 'hitec': return True
    with open(f, 'rb') as h: L = pickle.load(h)
    return min(e['p'][:, 1].min() for e in L['edges']) < -6000

_S = []
def sides():
    if not _S:
        _S.append(Side('hitec', PZ1, 1))
        if ready('miyapur'): _S.append(Side('miyapur', PZ0, -1))
        else: print('    Miyapur is not there yet in world metres: the northern border stays open')
    return _S

def edges(s):
    """Their road edges on our tiles and up to 60 m beyond, as edges of our graph. Node names: ('<area>', number)."""
    L = s('level'); win = shapely.box(TX0 - 60, TZ0 - 60, TX1 + 60, TZ1 + 60); out = []; near = {}
    for i, e in enumerate(L['edges']):
        p = np.asarray(e['p'], float)
        if not s.beyond(p[:, 1] + s.sign * .02).all() or not LineString(p).intersects(win): continue
        q = {'hw': e['cls'], 'width': None, 'passage': False, 'fix': True, 'w0': e['w'], 'layer': 0, 'emb': False, 'steps': False, 'rab': False, **e}
        q.update(a=(s.area, e['a']), b=(s.area, e['b']), p=p.copy(), y0=np.asarray(e['y'], float).copy(), out=True, given=(s.area, i), fix=True); q.pop('y', None); q.pop('s0', None); q.pop('dash', None); out.append(q)
        for k, n in (('a', 0), ('b', -1)):
            if abs(p[n][1] - s.z) < .02: near.setdefault(q[k], []).append((q, n))
    return out, near

def decks(E):
    """Their decks that reach our tiles, linked to the edges of our graph."""
    win = shapely.box(TX0 - 30, TZ0 - 30, TX1 + 30, TZ1 + 30); by = {e['given']: e for e in E if e.get('given')}; out = []
    for s in sides():
        for d in s('level')['decks']:
            p = np.asarray(d['p'], float)
            if not s.beyond(p[:, 1] + s.sign * .02).all() or not LineString(p).intersects(win): continue
            q = {**d, 'p': p.copy(), 'y': np.asarray(d['y'], float).copy(), 'e': by.get((s.area, d.get('i'))), 'i': -1, 'given': s.area, 'cover': d.get('cover') or [], 'draw': d.get('draw', True), 'lift': d.get('lift', False)}
            if 'gy' not in q: x0, z0, h = s.grid(); q['gy'] = Grid(h / 100., x0, z0).at(p[:, 0], p[:, 1])
            out.append(q)
    return out
