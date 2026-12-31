"""The railway through Hafeezpet: tracks for src/landmarks/hafeezpet-rail and the ground they lie on.   HYD_AREA=kondapur data/.venv/bin/python pipeline/kondapur/rail.py

Tracks are OpenStreetMap's (ODbL), five side by side at the station. Platforms, roofs and buildings are measured from pictures from above of December 2026 (+-1.5 m) and the
place of the tracks; docs/research/landmarks/hafizpet-station.md. The station's own frame: u along the tracks to the east, v across them to the south."""
import json, math, os, sys
from pathlib import Path
os.environ.setdefault('HYD_AREA', 'kondapur'); sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import numpy as np
from shapely import LineString, Point, Polygon, box
from shapely.affinity import rotate, translate
from shapely.ops import unary_union
from geo import PX0, PX1, WORLD, load_osm, way_xz

OUT = Path(__file__).resolve().parents[2] / 'src/landmarks/hafeezpet-rail/tracks.json'
AT, ANGLE = (-2200., -4940.), 4.4
# number in the frame, north to south, and the ways of each
WAYS = {'a': [543479378], 'b': [543479376], 'c': [817638534, 817638535], 'd': [817638536, 817638537, 591843461], 'e': [543479377], 'f': [245665821], 's': [1027492996]}
# u from, to; v from, to
PLATFORMS = [(-152, 409, -29, -10), (-117, 440, 9.5, 27.5)]
LAWNS = [(22, -78, 6.5), (37, -78, 5), (66, -78, 5), (81, -78, 6.5), (95, -78, 5)]      # middle and radius
HOUSES = [(14, 100, -56, -22), (54, 93, 11, 27)]


def local(q, a=AT, w=math.radians(ANGLE)):
    d = np.asarray(q, float) - a; return np.c_[d[:, 0] * math.cos(w) + d[:, 1] * math.sin(w), d[:, 1] * math.cos(w) - d[:, 0] * math.sin(w)]


def place(b): return translate(rotate(b, ANGLE, origin=(0, 0)), *AT)


def smooth(p, r=9., n=3):
    """Corners of the mapped line become bends about 2 r long: rails have no corners."""
    p = [np.asarray(q, float) for q in p]; out = [p[0]]
    for a, b, c in zip(p, p[1:], p[2:]):
        l, m = np.hypot(*(b - a)), np.hypot(*(c - b)); t = min(r, l * .45, m * .45); u, v = b + (a - b) / l * t, b + (c - b) / m * t
        out += [(1 - s) ** 2 * u + 2 * s * (1 - s) * b + s * s * v for s in np.linspace(0, 1, n + 1)]
    return np.array([*out, p[-1]])


def tracks():
    osm = {w['id']: way_xz(w) for w in load_osm('roads') if w['tags'].get('railway') == 'rail'}; out = []
    for k, ids in WAYS.items():
        lines = [osm[i] for i in ids if i in osm]
        while len(lines) > 1:       # join end to end, whatever way each was drawn
            a = lines.pop(0)
            for i, b in enumerate(lines):
                j = next((np.vstack([x, y[1:]]) for x in (a, a[::-1]) for y in (b, b[::-1]) if np.hypot(*(x[-1] - y[0])) < .5), None)
                if j is not None: lines[i] = j; break
            else: raise SystemExit(f'track {k} falls apart')
        p = lines[0]; p = p if p[0][0] < p[-1][0] else p[::-1]
        g = LineString(smooth(p)).intersection(box(PX0 + .5, -9e9, PX1 - .5, 9e9)); g = max(getattr(g, 'geoms', [g]), key=lambda q: q.length)
        out.append(dict(id=k, p=[[round(x, 2), round(z, 2)] for x, z in g.simplify(.02).coords]))
    return out


def yard():
    """Where stones lie, what is paved, and what plants keep off."""
    t = [LineString(q['p']) for q in tracks()]; bed = unary_union([q.buffer(2.6, cap_style='flat') for q in t]).buffer(1.2).buffer(-1.2)
    paved = unary_union([place(box(u0, v0, u1, v1)) for u0, u1, v0, v1 in PLATFORMS + HOUSES])
    return bed, paved.difference(bed), unary_union([bed.buffer(1.2), paved.buffer(1.5)])


def front():
    """The forecourt of the new hall, from the newspaper picture of May 2026: a drive along the hall, a paved walk to it, red beds and round lawns on both sides. guess: every measure (+-3 m), and that the walk reaches the road's edge."""
    walk = box(45.5, -93, 56.5, -65.9); whole = box(10, -90, 104, -66); drive = box(10, -66, 104, -55.9); lawns = unary_union([Point(u, v).buffer(r) for u, v, r in LAWNS])
    paved = unary_union([walk, drive]); beds = whole.difference(unary_union([walk, lawns]))
    return {k: place(g) for k, g in dict(paved=paved, beds=beds, lawns=lawns, all=unary_union([whole, paved]).buffer(1)).items()}


def edges():
    """From the baked decks: the outer (left) edge of the flyover where the landmark draws what stands on it, and the floor of the old footbridge."""
    D = {d['id']: d for d in json.loads((Path(WORLD) / 'decks.json').read_text())}; walls = []
    for d in D.values():
        for s0, s1 in d.get('open', []):
            p = np.array(d['pts']); s = np.r_[0, np.cumsum(np.hypot(*np.diff(p[:, [0, 2]], axis=0).T))]; q = np.unique(np.r_[np.arange(s0, s1, 4.), s1]); c = np.c_[[np.interp(q, s, p[:, k]) for k in range(3)]].T
            t = np.gradient(c[:, [0, 2]], axis=0); t /= np.hypot(*t.T)[:, None]; h = d['w'] / 2; walls.append([[round(float(v), 3) for v in (a + b[1] * h, y, z - b[0] * h)] for (a, y, z), b in zip(c, t)])
    return dict(walls=walls, bridge=D['kondapur-foot-bridge-1']['pts'])


if __name__ == '__main__':
    (OUT.parent / 'edges.json').write_text(json.dumps(edges(), separators=(',', ':')) + '\n')
    T = tracks(); OUT.write_text(json.dumps(T, separators=(',', ':')) + '\n')
    for q in T: p = np.array(q['p']); print(q['id'], len(p), 'points', p[0], p[-1], 'v at the station', [round(float(np.interp(u, *local(p).T)), 1) for u in (-170, -100, 0, 100, 200, 300, 400)])
