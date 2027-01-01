"""Roads of Dilsukhnagar in plan; called by roads_graph.py. No other area touches this one yet, so nothing is taken over from a neighbour."""
from geo import *
import shapely
from shapely import LineString
from . import facts, level

SIGNALS = facts.SIGNALS
ROOM = 1.23 + .6    # half a pier of the viaduct (src/ground/deck.ts) and the kerb of the median before it
TAPER = 15.         # metres over which a side street follows the road it joins


def _axis():
    """The viaduct's line, drawn on straight for 200 m at both ends."""
    p = level.line(); u, v = p[0] - p[3], p[-1] - p[-4]
    return LineString(np.concatenate([[p[0] + u / np.hypot(*u) * 200], p, [p[-1] + v / np.hypot(*v) * 200]]))


def _place(ln, q):
    """Metres along the line, metres to its right, and the unit vector to the right."""
    pts = shapely.points(np.atleast_2d(q)); s = shapely.line_locate_point(ln, pts); on = shapely.get_coordinates(shapely.line_interpolate_point(ln, s))
    d = shapely.get_coordinates(shapely.line_interpolate_point(ln, np.minimum(s + 1, ln.length))) - shapely.get_coordinates(shapely.line_interpolate_point(ln, np.maximum(s - 1, 0)))
    d /= np.hypot(*d.T)[:, None]; n = np.stack([-d[:, 1], d[:, 0]], 1)
    return s, ((np.atleast_2d(q) - on) * n).sum(1), n


def clear_piers(E, pos, c):
    """OpenStreetMap draws both carriageways of the highway up to 3.5 m too near the tracks between Musarambagh station and Moosarambagh junction, so that the piers would stand in the lanes.
    They stand in the median: the carriageways move aside, no further than the piers need. The outlines of the station's stairs, as far to the left of the tracks as to the right, say that the tracks are right."""
    ln = _axis(); N = int(ln.length // 2) + 2; need = {1: np.zeros(N), -1: np.zeros(N)}; road = []
    for e in E:
        if e['cls'] != 'trunk' or e['bridge'] or e['tunnel']: continue
        p = shapely.get_coordinates(LineString(e['p']).segmentize(3.)); s, v, _ = _place(ln, p); near = np.abs(v) < 16
        if near.mean() < .8: continue
        side = 1 if np.median(v) > 0 else -1; road.append((e, p, side)); lack = np.where(near, e['w'] / 2 + ROOM - side * v, 0)
        np.maximum.at(need[side], np.round(s / 2).astype(int), np.maximum(lack, 0))
    from scipy import ndimage as nd
    shift = {k: nd.gaussian_filter1d(nd.maximum_filter1d(a, 25), 5) for k, a in need.items()}      # reaches at least as far as is needed, begins and ends softly
    to = lambda q, side: (lambda s, v, n: n * (side * np.interp(s / 2, np.arange(N), shift[side]))[:, None])(*_place(ln, q))
    # Where photos show the inner lane right beside the wall of the median, the carriageway comes back to it.
    mid = _place(ln, np.array([np.mean(facts.S_AXIS, 0)]))[0][0]; at = np.arange(N) * 2.; way = np.sign(shapely.get_coordinates(ln.interpolate(mid + 5))[0, 0] - shapely.get_coordinates(ln.interpolate(mid))[0, 0])
    soft = np.zeros(N)
    for r in facts.HUG:
        here = np.sort(mid + way * np.array(r)); t = np.clip(np.minimum(at - here[0], here[1] - at) / 40 + 1, 0, 1); soft = np.maximum(soft, t * t * (3 - 2 * t))
    for side in shift:
        far = np.zeros(N); n = np.zeros(N)
        for e, p, k in road:
            if k == side: s, v, _ = _place(ln, LineString(p).segmentize(1.).coords); i = np.round(s / 2).astype(int); np.add.at(far, i, side * v - e['w'] / 2 - ROOM); np.add.at(n, i, 1)
        if n.any(): far = np.interp(np.arange(N), np.flatnonzero(n), far[n > 0] / n[n > 0]); shift[side] = (1 - soft) * shift[side] - soft * nd.gaussian_filter1d(far, 4)      # out where it lies too near, in where it lies too far
    moved = {}
    for e, p, side in road:
        d = to(p, side)
        if np.hypot(*d.T).max() < .02: continue
        e['p'] = p + d
        for key, k in (('a', 0), ('b', -1)): moved.setdefault(e[key], d[k])
    done = {id(e) for e, _, _ in road}
    for e in E:
        for key, k in (('a', 0), ('b', -1)):
            if e[key] not in moved: continue
            d = moved[e[key]]; gap = pos[e[key]] + d - e['p'][k]
            if np.hypot(*gap) < 1e-6: continue
            if id(e) not in done: e['p'] = shapely.get_coordinates(LineString(e['p']).segmentize(4.))
            s = cum(e['p']); s = s if k == 0 else s[-1] - s; t = np.clip(1 - s / min(TAPER, s.max()), 0, 1); e['p'] = e['p'] + (t * t * (3 - 2 * t))[:, None] * gap
    for n, d in moved.items(): pos[n] = pos[n] + d
    c(f'highway: carriageways moved clear of the metro piers by up to {shift[1].max():.1f} m on the south side and {shift[-1].max():.1f} m on the north side, {len(moved)} nodes')


def fix(E, pos, edge_nodes, c):
    for e in E:
        e['given'] = None
        if e['cls'] == 'trunk' and e['oneway'] and not (e['bridge'] or e['tunnel']):
            x, z = np.mean(e['p'], 0) - np.mean(facts.S_AXIS, 0); a, b = facts.FOUR[1 if e['p'][-1][0] < e['p'][0][0] else -1]
            if e['lanes'] == 2 or a < x < b: e['lanes'] = 4 if a < x < b else facts.LANES; e['w'] = e['w0'] = e['lanes'] * facts.LANE_W + .6
            for side, a, b, w in facts.NARROW:
                if side == (1 if e['p'][-1][0] < e['p'][0][0] else -1) and a < x < b: e['w'] = e['w0'] = w
        if e['cls'] in ('residential', 'service') and e['surf'] != 'dirt': e['surf'] = 'concrete'
        if e['name'] == facts.MOUTH[0] and e['oneway'] and np.max(e['p'][:, 1]) > 7470: e['w'] = e['w0'] = facts.MOUTH[1]
        if e['name'] in facts.WIDTHS and not e['oneway']: e['lanes'], w = facts.WIDTHS[e['name']]; e['w'] = e['w0'] = w
    clear_piers(E, pos, c)
    return E


def after(E, pos, c):
    return E
