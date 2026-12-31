"""Heights at the borders and of the flyovers; called by roads_profile.py."""
from geo import *
import shapely
from shapely import LineString, Point
from . import seam, facts

BLEND = 52.      # metres over which the ground passes from the neighbour's heights to ours

def known(E):
    """Heights of the neighbours' roads, vertex by vertex: they are not solved again."""
    out = []
    for i, e in enumerate(E):
        if not e.get('given') or e['bridge'] or e['tunnel'] or e['emb']: continue
        s = cum(e['p'])
        for k, y in zip(s, e['y0']): out.append((i, float(k), float(y), 60.))
    return out

def _theirs(s):
    """(rows, columns, their heights) of the part of their grid that lies on ours."""
    x0, z0, h = s.grid(); i0, i1 = max(int((x0 - TX0) / STEP), 0), min(int((x0 - TX0) / STEP) + h.shape[1], NX); j0, j1 = max(int((z0 - TZ0) / STEP), 0), min(int((z0 - TZ0) / STEP) + h.shape[0], NZ)
    a, b = int((TZ0 - z0) / STEP) + j0, int((TX0 - x0) / STEP) + i0
    return slice(j0, j1), slice(i0, i1), h[a:a + j1 - j0, b:b + i1 - i0] / 100.

def hold(E, goal, wr, near):
    for s in seam.sides():
        js, is_, h = _theirs(s); z = (TZ0 + np.arange(NZ) * STEP)[js]; d = np.maximum((s.row - z) * s.sign, 0)[:, None]      # metres on our side of their last row
        t = np.clip(1 - d / BLEND, 0, 1); w = 400 * t ** 3 * (near[js, is_] > 5.7); own = d == 0
        g, r = goal[js, is_], wr[js, is_]; m = (w > r) & ~own; g[m], r[m] = h[m], w[m]; own = np.broadcast_to(own, h.shape); g[own], r[own] = h[own], 1e7

def force(h):
    h = h.copy()
    for s in seam.sides():
        js, is_, q = _theirs(s); z = (TZ0 + np.arange(NZ) * STEP)[js]; own = np.broadcast_to((((s.row - z) * s.sign) <= 0)[:, None], q.shape); v = h[js, is_]
        n = v.copy(); v[own] = q[own]; j = np.flatnonzero(((s.row - z) * s.sign) > 0); k = j[-1] if s.sign > 0 else j[0]
        print(f'    heights of {s.area} kept; largest change of its rows undone {np.abs(n - v).max():.2f} m')
    return h

_D = {}
def decks(E):
    _D['d'] = seam.decks(E); return list(_D['d'])

def ends(E, st):
    """Heights where our decks go on from a neighbour's deck."""
    out = {}
    for s in st:
        for n in (s['a'], s['b']):
            for d in _D.get('d', []):
                if d['e'] is None or n not in (d['e']['a'], d['e']['b']): continue
                out[n] = float(d['y'][0 if d['e']['a'] == n else -1])
    return out

def pins(E, e, p):
    """The same slope behind the border as in front of it: the first two samples of ours lie on the tangent of their last ones."""
    out = []; sc = cum(p)
    if any(w in facts.HAFEEZPET for w in e['ways']) and (e['bridge'] or e['emb']):      # read from pictures, sample by sample
        z, y = np.array(facts.HAF_Y[::-1], float).T
        out += [(min(i, len(p) - 2), float(i == len(p) - 1), float(np.interp(q, z, y)), 6000.) for i, q in enumerate(p[:, 1])]
    for d in _D.get('d', []):
        f = d['e']
        if f is None: continue
        for n, k, m in ((f['a'], 0, 1), (f['b'], -1, -2)):
            if n not in (e['a'], e['b']) or e.get('given'): continue
            u = np.hypot(*(d['p'][k] - d['p'][m])); g = (d['y'][k] - d['y'][m]) / u; q = range(1, min(3, len(p))) if e['a'] == n else range(len(p) - 2, max(len(p) - 4, -1), -1)
            for i in q: a = min(i, len(p) - 2); s = sc[i] if e['a'] == n else sc[-1] - sc[i]; out.append((a, float(i - a), float(d['y'][k] + g * s), 8000.))
    return out

def survey():
    return []

def below(under, g):
    """Railway tracks count as something to pass over: 6.5 m free height (guess: electrified line, 6.25 m is the least the railway asks for)."""
    n = 0
    for e in load_osm('roads'):
        if e['tags'].get('railway') != 'rail' or len(e.get('geometry', [])) < 2: continue
        p = resample(way_xz(e), 8.); k = (p[:, 0] > TX0) & (p[:, 0] < TX1) & (p[:, 1] > TZ0) & (p[:, 1] < TZ1)
        if k.sum() < 2: continue
        p = p[np.flatnonzero(k)[0]:np.flatnonzero(k)[-1] + 1]; under.items.append((LineString(p), p, g.at(p[:, 0], p[:, 1]) + 1.0, 3.2, {'cls': 'rail', 'w': 3.2, 'a': None, 'b': None}, 0.0)); n += 1
    under.t = None
