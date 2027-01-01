"""Heights of the Red Line viaduct and of the terrace behind the retaining wall; called by roads_profile.py. The other hooks have nothing to add here."""
from geo import *
import shapely
from shapely import LineString
from shapely.ops import linemerge
from . import facts


def known(E):
    """The service road on its terrace, which the height map of the area is too coarse to show: (edge, metres along it, height, weight)."""
    g, out = Grid(load('dem')['bare']), []
    way = shapely.union_all([LineString(e['p']) for e in E if e['cls'] == 'trunk'])
    for i, e in enumerate(E):
        x = np.asarray(e['p'])[:, 0]
        if e['name'] != 'Service Road' or x.min() > 14300 or x.max() < 14300 or np.asarray(e['p'])[:, 1].max() > 7680: continue
        ln = LineString(e['p'])
        for u, up in facts.TERRACE:
            q = ln.intersection(LineString([(u, 7500.), (u, 7800.)])).representative_point()
            r = way.interpolate(way.project(q)) if way.geom_type == 'LineString' else shapely.shortest_line(way, q).interpolate(0)
            out.append((i, float(ln.project(q)), float(g.at(np.array([r.x]), np.array([r.y]))[0]) + up, 1.))
    return out
def hold(E, goal, wr, near): pass
def force(h): return h
def ends(E, st): return {}
def pins(E, e, p): return []
def survey(): return []
def below(under, g): pass


def line():
    """The middle between the two tracks of OpenStreetMap, from west to east."""
    tracks = [LineString(way_xz(e)) for e in load_osm('roads') if e['tags'].get('railway') == 'subway' and len(e.get('geometry') or []) > 1]
    merged = linemerge(tracks)
    a = max(getattr(merged, 'geoms', [merged]), key=lambda l: l.length)
    others = [t for t in tracks if not a.buffer(.5).contains(t)]
    a = a.intersection(shapely.box(TX0 - 30, TZ0 - 30, TX1 + 30, TZ1 + 30))
    a = max(getattr(a, 'geoms', [a]), key=lambda l: l.length)
    p = resample(shapely.get_coordinates(a), 5.)
    if others:
        q = shapely.get_coordinates(shapely.shortest_line(shapely.points(p), shapely.union_all(others)))[1::2]
        off, s = (q - p) / 2, cum(p)
        ok = np.hypot(*off.T) < 5
        assert ok.any(), 'the second track was not found'
        off = np.stack([np.interp(s, s[ok], off[ok, k]) for k in (0, 1)], 1)
        ker = np.ones(9) / 9
        p = p + np.stack([np.convolve(np.pad(off[:, k], 4, 'edge'), ker, 'valid') for k in (0, 1)], 1)
    for _ in range(3): p[1:-1] = (p[:-2] + 2 * p[1:-1] + p[2:]) / 4
    return resample(p if p[0, 0] < p[-1, 0] else p[::-1], 5.)


def metro(c=print):
    import roads_profile as rp
    p = line(); g = Grid(load('dem')['bare']); gy = g.at(p[:, 0], p[:, 1]); s = cum(p); ln = LineString(p); mid = (s[1:] + s[:-1]) / 2
    grade = np.full(len(mid), .03)
    for q in facts.STATIONS.values(): grade[np.abs(mid - ln.project(shapely.Point(q))) < facts.STATION_HALF] = .0002
    away = np.min([np.abs(s - ln.project(shapely.Point(q))) for q in facts.STATIONS.values()], 0) - facts.STATION_HALF
    t = np.clip(away / facts.METRO_RAMP, 0, 1); goal = facts.METRO_Y + (facts.METRO_MID - facts.METRO_Y) * t * t * (3 - 2 * t)
    st = [dict(p=p, a='m0', b='m1', w=facts.METRO_W, target=gy + goal, tw=np.where(away < 0, 6., 1.), grade=grade, R=2200., lo=[(k, gy[k] + 7.2) for k in range(len(p))], hi=[], pins=[])]
    y = rp.lp(st, 'metro', c, facts.METRO, {})[0]
    c(f'    metro: {s[-1]:.0f} m, {(y - gy).min():.1f} to {(y - gy).max():.1f} m above the ground')
    return dict(kind='metro', name=facts.METRO, e=None, i=-1, p=p, y=y, gy=gy, w=facts.METRO_W, cover=[], level=2)


_D = []


def decks(E):
    if not _D: _D.append(metro())
    return list(_D)
