"""Roads of Kondapur in plan: the ends at the borders, the flyovers' pieces, widths and lanes as seen from the street. Called by roads_graph.py."""
from geo import *
import shapely
from shapely import LineString, Point
from shapely.ops import substring
from . import seam, facts

SIGNALS = facts.SIGNALS

def _split(E, pos, e, cuts, name):
    """Cuts an edge at the given distances; returns the pieces in order."""
    ln = LineString(e['p']); L = ln.length; s = [0.] + [c for c in sorted(cuts) if 2 < c < L - 2] + [L]
    if len(s) == 2: return [e]
    n = [e['a']] + [(name, k) for k in range(len(s) - 2)] + [e['b']]; out = []
    for k, (u, v) in enumerate(zip(s, s[1:])):
        p = shapely.get_coordinates(substring(ln, u, v)); out.append({**e, 'a': n[k], 'b': n[k + 1], 'p': p}); pos[n[k]], pos[n[k + 1]] = p[0], p[-1]
    i = next(k for k, f in enumerate(E) if f is e); E[i:i + 1] = out; return out

def _ends(E, pos, edge_nodes, s, near, c):
    """Our roads begin at exactly the points where the neighbour's end: the end is moved there and the shift fades out over 45 m."""
    n = lost = 0; far = []; taken = set()
    for e in E:
        if e.get('given') or e['out']: continue
        for key, k in (('a', 0), ('b', -1)):
            q = e['p'][k]
            if e[key] not in edge_nodes or abs(q[1] - s.z) > .02: continue
            C = sorted((np.hypot(*(f['p'][m] - q)), str(node), node, f, m) for node, L in near.items() for f, m in L if set(f['ways']) & set(e['ways']) or f['name'] and f['name'] == e['name'])
            if not C or C[0][0] > 9: lost += 1; print('    road at the border of', s.area, 'without a partner:', e['name'], e['ways'][:3], q.round(1), 'nearest', round(C[0][0], 1) if C else None); continue
            d, _, node, f, m = C[0]; to = f['p'][m]; p = shapely.get_coordinates(LineString(e['p']).segmentize(4.)); sc = cum(p); sc = sc if k == 0 else sc[-1] - sc; reach = min(45., sc.max()); t = np.clip(1 - sc / reach, 0, 1)
            p = p + (t * t * (3 - 2 * t))[:, None] * (to - q)
            u = f['p'][1 if m == 0 else -2] - to; u = -u / np.hypot(*u)      # straight on from their last piece for a few metres
            line = to + u * sc[:, None]; w = np.clip(1 - (sc - 2) / 22, 0, 1) * (np.hypot(*(line - p).T) < 3.5); w = (w * w * (3 - 2 * w))[:, None]; p = line * w + p * (1 - w); p[k] = to
            e['p'] = p; e[key] = node; pos[node] = to.copy(); edge_nodes.add(node); taken.add(node); n += 1; far.append(d); e.setdefault('seam', {})[key] = f
    c(f'border to {s.area}: {n} roads begin where its roads end, moved by up to {max(far, default=0):.2f} m; without a partner {lost}; ends of its roads that go nowhere: {[ (f["name"] or f["cls"], np.round(f["p"][m], 1).tolist()) for node, L in near.items() if node not in taken for f, m in L[:1] if TX0 < f["p"][m][0] < TX1 and PX0 < f["p"][m][0] < PX1]}')

def _platforms(E, pos, c):
    """The mapped paths along the platforms of Hafizpet end at the platforms' edge: the slab is a model 1.3 m over the ground, and whoever walked there stood in it to the chest. Bridges stay."""
    from .rail import PLATFORMS, place
    zone = shapely.unary_union([place(shapely.box(u0, v0, u1, v1)) for u0, u1, v0, v1 in PLATFORMS]).buffer(.6); n = gone = 0; keep = []
    for e in E:
        l = LineString(e['p'])
        if e['cls'] != 'foot' or e.get('bridge') or e.get('given') or not l.intersects(zone): keep.append(e); continue
        r = l.difference(zone); n += 1; gone += l.length - r.length
        for g in getattr(r, 'geoms', [r]):
            if g.length < 3: continue
            p = shapely.get_coordinates(g); q = {**e, 'p': p}
            for key, k in (('a', 0), ('b', -1)):
                if np.hypot(*(p[k] - e['p'][k])) > .02: q[key] = ('platform', len(pos)); pos[q[key]] = p[k]
            keep.append(q)
    E[:] = keep; c(f'Hafizpet: {n} paths end at the platforms,', round(gone), 'm taken off')

def fix(E, pos, edge_nodes, c):
    for e in E:
        e['given'] = None
        r = facts.road(e)      # what was seen from the street, by way
        for k in ('lanes', 'w', 'fix', 'name', 'bridge', 'emb', 'tunnel', 'layer', 'surf', 'over'):
            if k in r: e[k] = r[k]
        if 'w' in r: e['w0'] = r['w']
    for s in seam.sides():
        G, near = seam.edges(s); box = s.region(); keep = []
        for e in E:                                              # our own stubs beyond the line give way to their roads
            if not e['out'] or not s.beyond(e['p'][:, 1].mean()): keep.append(e); continue
            r = LineString(e['p']).difference(box.buffer(8)); parts = [g for g in getattr(r, 'geoms', [r]) if g.length > 12 and min(q[0] for q in g.coords) < box.bounds[0]]      # west of their tiles nobody else has the ground
            for g in parts:
                p = shapely.get_coordinates(g); q = {**e, 'p': p}
                for key, k in (('a', 0), ('b', -1)):
                    if np.hypot(*(p[k] - e['p'][k])) > .02: q[key] = ('cut', len(pos)); pos[q[key]] = p[k]
                keep.append(q)
        E[:] = keep; _ends(E, pos, edge_nodes, s, near, c)
        for g in G:
            for key, k in (('a', 0), ('b', -1)): pos.setdefault(g[key], g['p'][k].copy())
        E += G; c(s.area, len(G), 'edges taken over')
    _platforms(E, pos, c)
    return facts.shape(E, pos, _split, c)

def after(E, pos, c):
    """Widths at the borders, and kerb blocks and lane dashes that run on in the same beat."""
    n = 0
    for e in list(E):
        for key, k in (('a', 0), ('b', -1)):
            f = e.get('seam', {}).get(key)
            if f is None: continue
            L = cum(e['p'])[-1]; Lf = float(cum(f['p'])[-1]); ends = f['p'][-1] is not None and np.hypot(*(f['p'][-1] - e['p'][k])) < .05
            if abs(e['w'] - f['w']) > .02 and not e['bridge']:
                parts = _split(E, pos, e, [min(facts.SEAM_LEN, .4 * L)] if k == 0 else [L - min(facts.SEAM_LEN, .4 * L)], ('width', len(pos)))
                g = parts[0 if k == 0 else -1]; g['w'] = f['w']; n += 1
                for q in parts:
                    q['seam'] = {}
                g['seam'] = {key: f}; e = g if len(parts) > 1 else e
    for e in E:      # metres along the neighbour's edge carry on along ours
        for key, k in (('a', 0), ('b', -1)):
            f = (e.get('seam') or {}).get(key)
            if f is None: continue
            L, Lf = float(cum(e['p'])[-1]), float(cum(f['p'])[-1]); at_end = np.hypot(*(f['p'][-1] - e['p'][k])) < .05; sf = Lf if at_end else 0.
            if (k == 0) == at_end: o = sf - (0. if k == 0 else L); e['s0'] = o % 32; d = (3. - o) % 6; e['dash'] = d - 6. if d > 3 else d
    c('roads that take the neighbour\'s width at the border:', n); return E
