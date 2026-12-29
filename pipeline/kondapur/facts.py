"""What was seen of Kondapur's roads (docs/research/areas/kondapur-ground.md): widths and lanes by way, signals, pieces of the flyovers, railings and kerbs.
Ways are OpenStreetMap's numbers. Every value says where it comes from; `guess:` marks the others."""
from geo import *
import shapely
from shapely import LineString, Point

SEAM_LEN = 14.      # metres over which a road keeps its neighbour's width behind a border
FLY_N = 1134082543  # Kothaguda-Kondapur Flyover, northern arm: three lanes, one way towards Kondapur (published)
RAMP_N = 1311256749
WAYS = {
    FLY_N: dict(lanes=3, w=11.0, fix=True),
    RAMP_N: dict(lanes=3, w=11.0, fix=True, emb=True, layer=1),
    1324076734: dict(tunnel=False, layer=0), 1451540496: dict(tunnel=False, layer=0),      # HITEC City's part of the underpass meets the street at the border
    # Hafeezpet Flyover: two halves of two lanes. OpenStreetMap has it as a bridge from z -4688 to -5245; the pictures show plain road at both ends of that (see HAFEEZPET)
    211064283: dict(lanes=2, w=7.4, fix=True), 28669961: dict(lanes=2, w=7.4, fix=True),
    **{w: dict(lanes=2, w=7.4, fix=True, emb=False, layer=0) for w in (1310363915, 1310363914, 310901762)},
    # South of it, z -4616 to -4688: the axes lie 8.2 m apart and pictures of October 2026 show a planted median of 2.5 to 3 m. guess: how much of that the lanes give up; as wide as the piece before.
    **{w: dict(lanes=2, w=6.1, fix=True, emb=False, layer=0) for w in (1310363917, 1310363916)},
}
# The flyover over the railway at Hafeezpet, from pictures of October and November 2026 taken on it, beside it and under it. Level road to z -4752; a ramp between
# painted walls to -4843; girders on flared piers over the lanes, five tracks and the link road to -5115; a ramp between painted walls to -5215.
HAFEEZPET = (211064283, 28669961); HAF_CUTS = (-4752., -4843., -5115., -5215.)
# z and height of the road. Read: 2.9 m above the lane beside it at -4808 and 3.9 m at -5130 (from the height of the camera, good to 0.4 m); room for cars and small lorries, about
# 3.2 m, at -4848, 4.3 m at -5012 and 3.6 m at -5100. guess: the top over the rails, from the free height a wired line needs.
HAF_Y = [(-4752, 29.7), (-4780, 30.9), (-4808, 32.1), (-4848, 33.4), (-4888, 34.4), (-4935, 35.6), (-4970, 35.6), (-5012, 34.0), (-5100, 32.4), (-5130, 30.9), (-5160, 29.4), (-5190, 27.7), (-5215, 26.4)]
# Junctions with signals that OpenStreetMap does not have: place, radius within which junction nodes of larger roads get the flag, source
SIGNALS = [((-1944.8, -3790.1), 2, 'Kondapur junction, south arm: blue mast with a long arm over the northbound lanes (pictures from the street, November 2026)'),
           ((-1954.0, -3813.5), 2, 'Kondapur junction, middle'), ((-1959.2, -3827.8), 2, 'Kondapur junction, north arm')]

# What stands on the outer edges over the rails, z from, to (pictures of October 2026; the walls +-3 m, guess: how far the fences reach)
HAF_WALLS, HAF_FENCES = (-4968., -4934.), (-4992., -4918.)

def deck_more(o):
    """Cross-section of the Hafeezpet flyover: a median 1.5 m wide and 0.3 m high between the halves, a footway of 0.9 m behind a painted kerb on the outside. The deck is as wide
    as the two halves' axes allow; the lanes keep their 7.4 m less what the median takes."""
    if o['name'] != 'Hafeezpet Flyover': return
    o.update(w=8.9, walk=[1.3, 0], median=1); p = np.array(o['pts']); s = cum(p[:, [0, 2]]); z = p[:, 2]
    if z.min() < HAF_FENCES[0] and z.max() > HAF_FENCES[1]: at = sorted(float(np.interp(-q, -z, s) if z[-1] < z[0] else np.interp(q, z, s)) for q in HAF_FENCES); o['open'] = [[round(v, 2) for v in at]]

def road(e):
    for w in e['ways']:
        if w in WAYS: return WAYS[w]
    return {}

def shape(E, pos, split, c):
    """The flyover is cut where its ramp begins, so that only the ramp counts as a neighbour of the roads beside it; behind the border it widens in steps."""
    for e in [e for e in E if any(w in HAFEEZPET for w in e['ways']) and not e.get('given')]:
        s = cum(e['p']); z = e['p'][:, 1]; up = z[-1] < z[0]; at = sorted(float(np.interp(-q if up else q, -z if up else z, s)) for q in HAF_CUTS)
        for q in split(E, pos, e, at, f"haf{next(w for w in e['ways'] if w in HAFEEZPET)}"):      # a name of its own for each half: one name for both made one place of two that lie 460 m apart
            m = float(np.mean(q['p'][[0, -1], 1])); plain = m > HAF_CUTS[0] or m < HAF_CUTS[3]; ramp = not plain and (m > HAF_CUTS[1] or m < HAF_CUTS[2])
            q.update(bridge=not plain and not ramp, emb=ramp, layer=0 if plain else 1)
            if m > HAF_CUTS[0]: q['w'] = 6.4      # level road up to the ramp: a flat median of 1.5 to 2 m with pots on it (pictures of October 2026)
        c('Hafeezpet Flyover cut at', [round(v) for v in at])
    for e in [e for e in E if FLY_N in e['ways'] and not e.get('given') and not e['out']]:
        L = cum(e['p'])[-1]; f = e.get('seam', {}).get('a'); steps = list(np.arange(6, 61, 6.)) if f is not None else []
        parts = split(E, pos, e, steps + [L - 130], 'fly')
        for k, q in enumerate(parts):
            q['seam'] = {'a': f} if k == 0 and f is not None else {}
            q['over'] = k < len(parts) - 1
            if f is not None and k < len(steps): q['w'] = f['w'] + (e['w'] - f['w']) * (k + .5 if k else 0) / len(steps)
        c('Kothaguda-Kondapur Flyover in', len(parts), 'pieces, widths', [round(float(q['w']), 2) for q in parts])
    return E
