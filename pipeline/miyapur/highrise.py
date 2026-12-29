"""The high-rises along Bachupally Road, west and north-west of the metro depot: what was measured and how each wall is divided.

    HYD_AREA=miyapur python pipeline/miyapur/highrise.py          puts them into buildings/all.json and towers.json of the area
    HYD_AREA=miyapur python pipeline/miyapur/highrise.py --dry    only says what it would do

Can be run again at any time and touches no other building. After buildings.py and seen.py it has the last word on these. The distant view leaves
out the boxes that stand under them: src/ground/bake/far_bake.py blocks.

Sources. "map": OpenStreetMap, outlines and tagged storeys. "aerial": three aerial pictures of December 2026 from the north, the west and the
south. Their cameras were worked out from the corners of eight buildings that the map and the open height raster agree on; what is left over is 2 to
6 pixels, so places and heights are good to 2 to 3 m where two pictures show them and to about 5 m where only one does. Walls were straightened with
these cameras and storeys counted on them. "raster": open building heights of mid 2023, which end at about 100 m. "guess": nobody has seen it.

All lengths in metres, all places in metres of the map. Along a wall one counts from its left end as seen from outside; storeys from 0, the ground.
"""
import json, math, sys, zlib
from pathlib import Path

if __name__ == '__main__': sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

WHITE, CREAM, GREY, DARK, BLACK, BROWN = '#e6e7e6', '#b4a694', '#93928e', '#55534f', '#383633', '#54483d'
ROOF = '#a3a19c'
WIN = [2.6, 1.45, .85]


# ---- walls, strip by strip ----------------------------------------------------------------------------------------------------------------------
def z(a, b, col=WHITE, *cols, d=0, **o):
    """A strip of wall from a to b. `cols`: middle, width and kind of its columns of windows ('w' window, 's' small one, 'l' balcony in the wall)."""
    return dict(a=a, b=b, o={'sys': 'punched' if cols else 'panel', 'col': col, **({'cols': [list(c) for c in cols]} if cols else {}), **({'d': d} if d else {}), **o})


def bal(a, b, col=GREY, d=-1.3, deep=None, rail='wall', edge=WHITE, **o):
    """A strip of balconies from side to side, set back so far that they end flush with the wall."""
    return dict(a=a, b=b, o=dict(sys='balcony', col=col, d=d, veranda=dict(deep=-d if deep is None else deep, rail=rail, col=edge), **o))


def at(f0, f1, s):
    """The same, but only from storey f0 up to (not with) f1."""
    return {**s, 'f': [f0, f1]}


def mosaic(f0, f1, a, b, d, cell=1.75):
    """White, grey and dark triangles, as at the head and the foot of the recesses and on the clubhouse."""
    return at(f0, f1, z(a, b, '#b4b7b9', d=d, mosaic=dict(cell=cell, cols=[WHITE, WHITE, '#8b8f93', '#4b5055'])))


def flip(L, cells):
    """The mirrored wall."""
    out = []
    for c in cells:
        o = dict(c['o'])
        if 'cols' in o: o['cols'] = [[round(L-m, 2), w, t] for m, w, t in o['cols']][::-1]
        out.append({**c, 'a': round(L-c['b'], 2), 'b': round(L-c['a'], 2), 'o': o})
    return out[::-1]


def wall(L, cells, **o):
    """A side of a recipe out of strips. Balconies need the system 'balcony' on the wall itself."""
    r = lambda c: dict(u=[round(c['a']/L, 4), round(c['b']/L, 4)], **({'f': c['f']} if 'f' in c else {}), **c['o'])
    zones, boxes = [r(c) for c in cells if 'f' not in c], [r(c) for c in cells if 'f' in c]
    return dict(sys='balcony', col=WHITE, trim='#c9cbcb', glass='grey', mirror=.16, win=WIN, zones=zones, boxes=boxes, **o)     # an empty list too: a side takes what it does not say from `all`


def room(x, z_, w, d, h, kind='room'):
    return dict(kind=kind, at=[round(x, 1), round(z_, 1)], w=w, d=d, h=h)


def rig(ring, heading, *items):
    """Things on the roof: (metres to the right and up in a plan whose top is `heading`, from the middle of the outline, size)."""
    cx, cz = sum(p[0] for p in ring)/len(ring), sum(p[1] for p in ring)/len(ring); a = math.radians(heading)
    return dict(heading=heading, items=[room(cx+u*math.cos(a)+v*math.sin(a), cz+u*math.sin(a)-v*math.cos(a), w, d, h, kind) for kind, u, v, w, d, h in items])


def rect(cx, cz, turn, a, b):
    """A rectangle 2a by 2b whose long side is turned by so many degrees from east to south."""
    c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn))
    return [[round(cx+u*c-v*s, 2), round(cz+u*s+v*c, 2)] for u, v in ((-a, -b), (a, -b), (a, b), (-a, b))]


# ---- Candeur 40: three slabs of 29 by 53.6 m, 40 storeys counted on the straightened walls (3.0 m each), aerial --------------------------------------
LEDGE = dict(cornice=dict(every=9, h=.3, deep=.45, col='#9ea1a3'))
SHORT_S = [z(0, 3.7), z(3.7, 4.6, DARK), z(4.6, 8.9, WHITE, (6.8, 3, 'w')), z(8.9, 10.3, BLACK, (9.6, .75, 's')), z(10.3, 11.2), z(11.2, 14.2, GREY, d=-3), z(14.2, 18.4), z(18.4, 19.3, DARK),
           z(19.3, 24.1, WHITE, (21.3, 3, 'w')), z(24.1, 25.8, BLACK, (24.95, .8, 's')), z(25.8, 29), at(39, 40, z(11.2, 14.2, WHITE, d=.02))]
SHORT_N = [z(0, 1.5), z(1.5, 2.9, BLACK, (2.2, .75, 's')), z(2.9, 5), z(5, 5.85, DARK), z(5.85, 12.6, WHITE, (7.6, 2.8, 'w')), z(12.6, 15.8, BLACK, (13.5, .8, 's'), (14.8, .8, 's')), z(15.8, 17.1),
           z(17.1, 18.5, BLACK, (17.8, .75, 's')), z(18.5, 23.9, WHITE, (21, 3, 'w')), z(23.9, 25.3, BLACK, (24.6, .75, 's')), z(25.3, 29)]
SHORT_E = [z(0, 2), z(2, 3.4, BLACK, (2.7, .75, 's')), z(3.4, 10.6, WHITE, (4.7, 1.8, 'w'), (8.4, 3, 'w')), z(10.6, 14.6, GREY, d=-3), z(14.6, 18.4), z(18.4, 19.3, DARK), z(19.3, 25.2, WHITE, (21.4, 3, 'w')),
           z(25.2, 26.7, BLACK, (25.95, .75, 's')), z(26.7, 28.8), at(39, 40, z(10.6, 14.6, WHITE, d=.02))]
FRAMED = dict(surround=WHITE)
LONG_W = [bal(0, 3.3), z(3.3, 6.6, BROWN, (4.7, 1.4, 'w'), **FRAMED), bal(6.6, 10.6), z(10.6, 18.2, WHITE, (13.9, 2.6, 'w'), (16.9, .8, 's'), **LEDGE), z(18.2, 24.2, GREY, (21.2, .7, 's'), d=-4.5),
          bal(24.2, 28.3), z(28.3, 36, WHITE, (31.7, 2.6, 'w'), (35.1, .8, 's'), **LEDGE), z(36, 36.95, DARK), z(36.95, 41.8, '#c3c5c6', d=-4.5), bal(41.8, 46), z(46, 51.6, BROWN, (48.2, 1.4, 'w'), **FRAMED), z(51.6, 53.6),
          at(26, 31, bal(0, 6.6)), at(26, 31, bal(46, 51.6)), mosaic(38, 40, 18.2, 24.2, -.6), mosaic(7, 10, 18.2, 24.2, -1.5), at(5, 7, z(18.2, 24.2, BLACK, d=-1.7)), mosaic(1, 5, 18.2, 24.2, -1.5)]
HALF_N = [bal(0, 3.6), z(3.6, 5.2, WHITE, (4.4, .7, 's')), bal(5.2, 9), z(9, 11.5, GREY, d=-3), bal(11.5, 15.3), z(15.3, 16.6, **LEDGE), bal(16.6, 21.2)]
MID_N = [z(21.2, 24.4, '#c3c5c6', (22.8, 1, 'w'), d=-6), z(24.4, 29.5, GREY, d=-6), z(29.5, 32.7, BLACK, (31.1, 1.6, 'w'), d=-6), mosaic(38, 40, 21.2, 32.7, -.5), at(30, 31, z(21.2, 32.7, BLACK, d=-3)), at(20, 21, z(21.2, 32.7, BLACK, d=-3)),
         mosaic(8, 10, 21.2, 32.7, -1), at(6, 8, z(21.2, 32.7, BROWN, d=-1.2)), mosaic(4, 6, 21.2, 32.7, -1), at(1, 4, z(21.2, 32.7, BLACK, d=-1.2))]
CENTRAL_N = HALF_N+MID_N+flip(53.9, HALF_N)+[at(22, 31, bal(16.6, 21.2, BROWN, edge=BROWN)), at(22, 31, bal(32.7, 37.3, BROWN, edge=BROWN)), at(1, 13, bal(16.6, 21.2, BROWN, edge=BROWN)), at(1, 13, bal(32.7, 37.3, BROWN, edge=BROWN))]
CENTRAL_S = [z(0, 1.4), z(1.4, 6.7, BROWN, (2.8, .75, 's'), (5.2, .75, 's')), z(6.7, 9.6, DARK, (8.1, 1.5, 'w'), **FRAMED), z(9.6, 12.9, GREY, d=-3), z(12.9, 23.2, WHITE, (14.8, .8, 's'), (17.6, 3.3, 'w'), (20.6, .8, 's'), **LEDGE),
             z(23.2, 30.3, GREY, (28.4, .8, 's'), d=-5), z(30.3, 40.8, WHITE, (32.2, .8, 's'), (35.2, 3.3, 'w'), (38.2, .8, 's'), **LEDGE), z(40.8, 44.6, GREY, d=-3), z(44.6, 50.2, BROWN, (46.1, .75, 's'), (48.7, .75, 's')),
             z(50.2, 53, DARK, (51.6, 1.5, 'w'), **FRAMED), z(53, 53.9), at(24, 31, bal(1.4, 9.6)), at(24, 31, bal(44.6, 53)), mosaic(38, 40, 23.2, 30.3, -.6), mosaic(4, 9, 23.2, 30.3, -1.5), mosaic(1, 3, 23.2, 30.3, -1.5)]
GOLD = dict(col='#c9a45c', h=3, lit=True)


def candeur(b, kind):
    crown = dict(crown=dict(type='parapet', h=1.5, col=WHITE), ground=dict(h=4.6, face='stilt'), roof=['tank'], roofCol=ROOF, far='storeys', night=dict(lit=.34), balcony=dict(every=1, deep=1.3, rail='wall', col=WHITE))
    if kind == 'central':   # its long sides look north, to the clubhouse, and south
        return dict(sides=dict(all=wall(28.8, SHORT_S), north=wall(53.9, CENTRAL_N), south=wall(53.9, CENTRAL_S), east=wall(28.9, SHORT_E)), **crown,
                    rig=rig(b['p'], 9, ('room', 0, 1, 11, 6.5, 7.5), ('room', -15, 1, 7, 6, 4.2), ('room', 15, 1, 7, 6, 4.2), ('solar', -22.4, 0, 4.4, 14, .5), ('solar', -8.6, -9.4, 9, 4.4, .5)))
    return dict(sides=dict(all=wall(53.6, LONG_W), east=wall(53.6, flip(53.6, LONG_W)), north=wall(29, SHORT_N), south=wall(29, SHORT_S)), signs=[dict(text='40', side='south', u=.44, v=.975, **GOLD), dict(text='40', side='north', u=.36, v=.975, **GOLD)], **crown,
                rig=rig(b['p'], 8, ('room', 1, 8, 6, 9, 6.5), ('room', 0, -9, 6.5, 8, 4.4), ('solar', -7, 22, 7, 7, .5), ('solar', 7, 22, 7, 7, .5)))


# ---- Vertex Viraat: six slabs on one plan, 53.3 by 26.2 m, 30 storeys over open columns seven metres high, aerial ------------------------------------
# The letters are ours. B, D and F are painted. A and C stand at full height in bare plaster, E had 21 storeys; nets round the top, cranes and placing booms: work goes on.
def viraat(b, bare, crane=None, boom=None):
    # Block E has no paint at all and measures a tenth darker than the bare A and C in both aerial pictures.
    w, c, s, dk = ('#817b71', '#756e65', '#635e56', '#3c3935') if bare == 'raw' else ('#979085', '#8a8277', '#746e65', '#45423d') if bare else (WHITE, CREAM, '#968f85', '#4b4742')
    led = lambda n: dict(cornice=dict(every=n, h=.35, deep=.5, col=w))
    S = [z(0, 5.9, w), z(5.9, 9.1, dk, d=-1), z(9.1, 13.3, w, (10.9, 1.9, 'w')), z(13.3, 25.3, c, (16.5, .9, 's'), (19.7, 3.7, 'l'), (23.1, 1.4, 'w'), d=1.6, **led(5)), z(25.3, 37.7, c, (28.9, .9, 's'), (32.2, 3.7, 'l'), (35.4, 1.4, 'w'), d=2.6, **led(6)),
         z(37.7, 41.3, s, d=-2.5), z(41.3, 46.9, w), z(46.9, 49.3, dk, d=-1), z(49.3, 53.3, w, (51.2, 1.9, 'w'))]
    W = [z(0, 11.6, c, (1.9, .8, 's'), (5.9, 3.7, 'l'), (9.8, 1.2, 'w'), d=1.2, **led(5)), z(11.6, 14.6, dk, d=-3), z(14.6, 26.2, c, (16.4, .8, 's'), (20.3, 3.7, 'l'), (24.2, 1.2, 'w'), d=1.2, **led(6))]
    r = dict(sides=dict(all=wall(26.2, W), east=wall(26.2, flip(26.2, W)), south=wall(53.3, S), north=wall(53.3, flip(53.3, S))), ground=dict(h=7, face='stilt', **(dict(bare=True) if bare else {})), far='storeys', night=dict(lit=.02 if bare else .12),
             crown=dict(type='flat', h=.8, col=w) if bare else dict(type='parapet', h=2.6, col=w), roof=[], roofCol=ROOF, balcony=dict(every=1, deep=1.2, rail='wall', col=w))
    for q in r['sides'].values(): q.update(col=w, trim=s, win=[1.6, 1.3, .95])
    r['rig'] = rig(b['p'], b['turn'], *([('room', -9, 0, 7, 8, 2.6), ('room', 10, 1, 7, 8, 2.6)] if bare else [('room', -10, 0, 9, 9, 3.6), ('room', 9, 1, 9, 9, 3.6), ('grid', -20, 0, 9, 16, 2.6), ('grid', 21, 0, 8, 16, 2.6)]))
    if bare: r.update(veil=dict(h=7.2, col='#202d2d'), roofCol='#6d6860')
    if boom: r['rig']['items'] += rig(b['p'], b['turn'], ('boom', *boom, 17, 1, 5))['items']
    # Foot of the crane from the south-west corner: metres along the south wall and away from it. Its mast ends 16 m above the roof. guess: the jib
    if crane: u, q = crane[0]-26.65, crane[1]+13.1; t = math.radians(b['turn']); cx, cz = (sum(p[i] for p in b['p'])/4 for i in (0, 1)); r['masts'] = [dict(at=[round(cx+u*math.cos(t)-q*math.sin(t), 1), round(cz+u*math.sin(t)+q*math.cos(t), 1)], top=round(b['y']+b['h']+16, 1), jib=26, col='#c4622c')]
    return r


# ---- Indis Sia Prospera: six long rows, 17 storeys over an open ground floor counted, 59 m, aerial ---------------------------------------------------
def indis(b, dark):
    """Two rows in the west have tall white frames round dark bays; the four in the east pale walls with balconies on every floor. Shafts part the long walls."""
    base = dict(ground=dict(h=4.4, face='stilt'), far='storeys', night=dict(lit=.12), roof=['tank'], roofCol=ROOF, balcony=dict(every=1, deep=1.5, rail='wall', col=WHITE), crown=dict(type='parapet', h=1.8, col=WHITE))
    L = b['long']; k = round(L/23); base['rig'] = rig(b['p'], 17, *[q for i in range(k) for v in [(i+.5)*L/k-L/2] for q in (('room', 3, v, 9, 7, 3.8), *([('grid', -8, v, 7, 13, 3)] if i % 2 == 0 else []))])
    if dark:
        gap = 6.4; n = 5; w = (L-gap*(n-1))/n; at_ = [[round(w*(i+1)+gap*(i+.5), 1), gap] for i in range(n-1)]
        bay = dict(wall(10, [z(0, 1.4), bal(1.4, 8.6, '#4c4a47', d=-1.5, edge='#8f8d88'), z(8.6, 10)]), col=WHITE)
        end = wall(44, [z(0, 1.6), z(1.6, 9.5, '#b9bbbc'), z(9.5, 22, DARK, (13, 1.7, 'w'), (18.6, 1.7, 'w'), **FRAMED), z(22, 24.6, BLACK, d=-2), z(24.6, 28), z(28, 41, DARK, (31.5, 1.7, 'w'), (37.4, 1.7, 'w'), **FRAMED), z(41, 44)])
        north = wall(40, [z(0, 7.6, '#c9cac8', (3.6, 1.5, 'w')), bal(7.6, 13), z(13, 15, '#c9cac8'), bal(15, 20.6), z(20.6, 23.4, BLACK, d=-2), z(23.4, 27, WHITE, (25.4, 1.5, 'w')), bal(27, 35), z(35, 40)])
        return dict(sides=dict(all=end, west=bay, east=bay, north=north), shafts=[dict(side=s, at=at_, deep=4.5, min=60) for s in ('west', 'east')], shaft=dict(wall=dict(sys='punched', col='#a9acae', win=[1.2, 1.3, .95], bay=3.2)), **base)
    pale, back, slab = '#c3bfb5', '#868177', '#d2cfc7'; gap = 4.6; n = round(L/23); w = (L-gap*(n-1))/n; at_ = [[round(w*(i+1)+gap*(i+.5), 1), gap] for i in range(n-1)]
    row = wall(18, [bal(0, 6.4, back, d=0, deep=1.5, edge=slab), z(6.4, 11.6, pale, d=0, sys='punched', bay=2.6, win=[1.3, 1.35, .95]), bal(11.6, 18, back, d=0, deep=1.5, edge=slab)])
    end = wall(30, [bal(0, 3.6, back, d=0, deep=1.5, edge=slab), z(3.6, 5.2, pale), bal(5.2, 9.8, back, d=0, deep=1.5, edge=slab), z(9.8, 11.2, pale), z(11.2, 13.6, DARK, d=-2.4), z(13.6, 15.8), z(15.8, 17, pale), bal(17, 21.7, back, d=0, deep=1.5, edge=slab), z(21.7, 25.6), bal(25.6, 30, back, d=0, deep=1.5, edge=slab)])
    north = wall(30, [bal(0, 4.4, back, d=0, deep=1.5, edge=slab), z(4.4, 13, pale, (7, .8, 's'), (10.6, 1.6, 'w')), z(13, 15.4, DARK, d=-2), z(15.4, 25, pale, (18, 1.6, 'w'), (22, .8, 's')), bal(25, 30, back, d=0, deep=1.5, edge=slab)])
    for q in (row, end, north): q.update(col=pale)
    return dict(sides=dict(all=end, west=row, east=row, north=north), shafts=[dict(side=s, at=at_, deep=3.4, min=60) for s in ('west', 'east')], shaft=dict(wall=dict(sys='punched', col='#b7b3a9', win=[1.1, 1.3, .95], bay=3.2)), **base)


# ---- Blocks of ten to fifteen storeys -----------------------------------------------------------------------------------------------------------
def flats(b, col, strip, roof=('lift', 'tank'), bare=False):
    """Upright strip of a darker paint, a column of balconies, a wall with windows, and again mirrored: a module every 8 to 12 m of a wall.
    Storeys and colours as seen, guess: how many modules a wall has. `bare`: it stands right at a lane, where a porch would be in the way."""
    zones = []
    for lo, hi, n in ((9, 15, 1), (15, 26, 2), (26, 38, 3), (38, 50, 4), (50, 64, 5), (64, 80, 7), (80, 120, 9)):
        for m in range(n):
            u = lambda p, q: [round((m+v)/n, 4) for v in ((p, q) if m % 2 == 0 else (1-q, 1-p))]; L = [lo, hi]
            zones += [dict(u=u(0, .12), sys='panel', col=strip, len=L), dict(u=u(.12, .46), sys='balcony', col=col, len=L, veranda=dict(deep=1.2, rail='wall', col='#d4d1ca')), dict(u=u(.46, 1), sys='punched', bay=2.6, col=col, len=L)]
    side = dict(sys='balcony', col=col, trim='#bdb8ae', glass='grey', mirror=.16, bay=4.2, win=[1.5, 1.35, .95], ac=.07, wash=.1, zones=sorted(zones, key=lambda q: (q['len'][0], q['u'][0])))
    return dict(sides=dict(all=side), balcony=dict(every=2, deep=1.2, rail='wall', col=WHITE), crown=dict(type='parapet', h=1.4, col=col), ground=dict(h=3.4, face='stilt', **(dict(bare=True) if bare else {})), roof=list(roof), roofCol='#a9a59c', far='storeys', night=dict(lit=.32))


def dharmista(b):
    r = flats(b, WHITE, '#74604c', roof=('lift', 'tank', 'solar'))
    return dict(r, shafts=[dict(side=s, at=[[20, 11], [56.5, 9], [87.5, 4]] if s == 'south' else [[13.5, 4], [44.5, 9], [81, 11]], deep=9, min=60) for s in ('south', 'north')], shaft=dict(wall=dict(sys='punched', col='#9d9a94', win=[1.2, 1.3, .95], bay=3.4)),
                signs=[dict(text='RV DHARMISTA', side='south', at='roof', h=2.2, col='#6b5a4a', lit=False)])


def hotel(b):
    """White front with small square windows, tall dark slots over the lower half, black glass at the east end, dark two-storey foot."""
    S = [z(0, 47, WHITE, sys='punched', bay=3.35, win=[1.5, 1.55, .85]), *[q for i in range(4) for q in (z(47+3*i, 49.1+3*i, '#2b2f33', sys='curtain', tint='#2e3336', bay=1.05, mirror=.3, d=-.3), z(49.1+3*i, 50+3*i, d=.15))], z(59, 60), at(1, 6, z(0, 9, WHITE, sys='punched', bay=3.35, win=[1.5, 1.55, .85])), at(1, 6, z(9, 47, WHITE, sys='punched', bay=3.35, win=[1.5, 2.75, .25]))]
    W = [z(0, 24, WHITE, sys='punched', bay=4.2, win=[1.7, 1.55, .85]), at(1, 6, z(0, 24, WHITE, sys='punched', bay=4.2, win=[1.7, 2.75, .25]))]
    return dict(sides=dict(all=wall(24, W), south=wall(60, S), north=wall(60, [z(0, 60, WHITE, sys='punched', bay=3.35, win=[1.5, 1.55, .85])])), crown=dict(type='parapet', h=1.5, col=WHITE), ground=dict(h=6.2, face='glass', entrance='south', canopy=True),
                roof=['lift', 'tank'], roofCol=ROOF, rig=rig(b['p'], 9, *[('solar', u, v, 15, 8, .8) for u in (-20, -3, 14) for v in (-5, 5)]), far='storeys', night=dict(lit=.4), signs=[dict(text='HOTEL SHUBHAM', side='south', at='top', u=.3, h=1.2, col='#c98a2a')])


def unfinished(b):
    """Six storeys behind nets, a white rim round the roof."""
    side = dict(sys='punched', col='#77787a', trim='#5c5d5f', glass='grey', mirror=.05, bay=4.2, win=[3, 2, .5])
    return dict(sides=dict(all=side), crown=dict(type='frame', h=3, col=WHITE), ground=dict(h=4, face='stilt', bare=True), roof=[], roofCol='#6d6860', far='storeys', night=dict(lit=0), veil=dict(h=11, col='#3b4548'))


def braced(b):
    """Eight storeys going up between two rows of Indis, balconies in the rough."""
    side = dict(sys='balcony', col='#8c8a85', trim='#6d6b67', glass='grey', mirror=.05, bay=4.4, win=[2, 1.6, .7])
    return dict(sides=dict(all=side), balcony=dict(every=1, deep=1.4, rail='wall', col='#a29f98'), crown=dict(type='flat', h=.8, col='#8c8a85'), ground=dict(h=6.4, face='stilt', bare=True), roof=[], roofCol='#6d6860', far='storeys', night=dict(lit=0))


def clubhouse(b, part):
    """Curved house in front of the towers: white middle with dark glass between two fields of triangles, darker wings without windows under grey roofs."""
    base = dict(far='storeys', night=dict(lit=.3), roof=[], balcony=dict(every=1, deep=1, rail='wall', col=WHITE)); tri = dict(cell=1.9, cols=[WHITE, WHITE, WHITE, '#8b8f93', '#7b8084'])
    if part == 'mid':
        north = wall(24, [z(6.4, 7.3, BLACK, d=-.4), z(7.3, 16.7, WHITE, (12, 6.6, 'w'), win=[2.1, 2.2, .5]), z(16.7, 17.6, BLACK, d=-.4), *[at(1, 5, z(p, q, '#c4c6c7', d=.02, mosaic=tri)) for p, q in ((0, 6.4), (17.6, 24))]])
        return dict(base, sides=dict(all=dict(sys='panel', col=WHITE), north=north), ground=dict(h=4.4, face='glass', entrance='north', canopy=True), crown=dict(type='parapet', h=1.2, col=WHITE), roofCol=ROOF, rig=rig(b['p'], b['turn'], ('grid', 0, 2.5, 21, 7.5, 2.4), ('room', 3, -5, 5, 5, 4), ('room', -4, -5, 6, 5, 4.6)))
    side = dict(sys='panel', col='#565a5f', trim='#d9dad9')
    return dict(base, sides=dict(all=side, north=dict(side, boxes=[dict(u=[0, 1], f=[1, 3], sys='panel', col='#c4c6c7', d=.4, mosaic=tri)])), ground=dict(h=3.8, face='blank', bare=True, col='#c4c6c7'), crown=dict(type='flat', h=.6, col='#8c9094'), roofCol='#8f9396', rig=rig(b['p'], b['turn'], ('grid', 0, 0, 7, 8, .6)))


# ---- Beyond the border: Candeur Twins and the flats along the lane north of Candeur ------------------------------------------------------------------
def twins(b):
    """47 storeys, tagged and measured (145 m). Brown strip, pale grey walls, balconies in blocks of twelve, dark slot, big tank room under a white frame."""
    tan, g, slab = '#80705c', '#b3b2ad', '#c6c4be'
    S = [z(0, 4.6, tan, cornice=dict(every=4, h=.4, deep=.4, col=WHITE)), z(4.6, 6.6, WHITE, (5.6, 1.1, 'w')), z(6.6, 9, GREY, d=-2), bal(9, 19.4, edge=slab), z(19.4, 21.6, g), bal(21.6, 32.6, edge=slab), z(32.6, 35.2, BLACK, d=-3), z(35.2, 38.4, '#8a8377'),
         z(38.4, 41.4, WHITE, (40, 1.2, 'w')), bal(41.4, 48.4, edge=slab), z(48.4, 50.4, g)]
    E = [z(0, 3, g), bal(3, 12, edge=slab), z(12, 17, g, (14.5, 1.8, 'w')), z(17, 21, GREY, d=-3), bal(21, 30, edge=slab), z(30, 35, g, (32.5, 1.8, 'w')), bal(35, 44, edge=slab), z(44, 48, g)]
    return dict(sides=dict(all=wall(48, E), south=wall(50.4, S), north=wall(50.4, flip(50.4, S))), crown=dict(type='parapet', h=1.8, col=WHITE), ground=dict(h=5, face='stilt'), roof=[], roofCol=ROOF, far='storeys', night=dict(lit=.2), balcony=dict(every=1, deep=1.3, rail='wall', col=WHITE),
                rig=rig(b['p'], 4, ('room', 0, 0, 20, 13, 8), ('grid', -18, 0, 10, 38, 4), ('grid', 18, 0, 10, 38, 4)))


def slab35(b):
    """The 35-storey blocks behind the twins: dark grey between white uprights and brown strips. One is seen from the south, the others take after it.
    Nobody comes nearer than 380 m, so they are drawn in broad strips."""
    g, tan, slab = '#7d8083', '#7a6650', '#a9acad'
    W = [z(0, 2.4, '#c2c5c5'), bal(2.4, 17.6, g, edge=slab), z(17.6, 21, tan), z(21, 24, '#c2c5c5'), z(24, 26.4, BLACK, d=-2), z(26.4, 29.4, '#c2c5c5'), z(29.4, 32.8, tan), bal(32.8, 48, g, edge=slab), z(48, 50.4, '#c2c5c5')]
    return dict(sides=dict(all=dict(wall(50.4, W), col=g)), crown=dict(type='frame', h=4, col=WHITE), ground=dict(h=5, face='stilt'), roof=['lift'], roofCol=ROOF, far='storeys', night=dict(lit=.2), balcony=dict(every=1, deep=1.3, rail='wall', col=slab))


# ---- The list -----------------------------------------------------------------------------------------------------------------------------------
def moved(ring, dx, dz): return [[round(x+dx, 2), round(y+dz, 2)] for x, y in ring]


SEEN = dict(height='measured on aerial pictures, December 2026', floors='counted', sides='read off straightened aerial pictures', colours='seen', roof='estimated')
LESS = dict(SEEN, sides='estimated: rhythm guessed, colours seen')
TOLD = dict(LESS, height='estimated from the storeys', floors='mapped')
AFAR = dict(SEEN, floors='mapped', sides='one side seen from 1.4 km, the others guessed')
V = lambda i, name, cx, cz, turn, h, lv, bare, **o: (i, dict(name='Vertex Viraat '+name, p=rect(cx, cz, turn, 26.65, 13.1), turn=turn, h=h, lv=lv, make=lambda b: viraat(b, bare, **o), evidence=dict(SEEN, outline='aerial pictures and the height raster of 2023: the map has five of the six 30 to 35 m off')))
I = lambda i, p, long, dark, off: (i, dict(name='Indis Sia Prospera', p=p, long=long, h=59, lv=18, make=lambda b: indis(b, dark), evidence=dict(SEEN, outline=off)))
FAR13, FARG = 'moved 13 m north: two aerial pictures and the height raster of 2023', 'moved 12 m north like its neighbours: estimated'
HIGH = dict([
    ('w1446745392', dict(name='Candeur 40: The Crown', h=120.5, lv=40, make=lambda b: candeur(b, 'crown'), evidence=SEEN)),
    ('w1446745393', dict(name='Candeur 40: The Empire', h=117.9, lv=40, make=lambda b: candeur(b, 'empire'), evidence=SEEN)),
    ('w1446745394', dict(name='Candeur 40: The Central', h=120.4, lv=40, make=lambda b: candeur(b, 'central'), evidence=SEEN)),
    V('w1597458051', 'A', -2158.9, -7041.2, 10.8, 103.6, 31, True, crane=(17.4, 8.6)), V('w1597458052', 'B', -2081.5, -7013.5, 10.3, 100.9, 31, False), V('w1597458053', 'C', -2151.4, -6993.2, 8.9, 100.9, 31, True, boom=(4, -3)),
    V('w1597458054', 'D', -2082.2, -6962.8, 8.9, 103.3, 31, False), V('w1597458057', 'F', -2011.4, -6959.1, 7.5, 102.9, 31, False), V('w1597458055', 'E', -1894.6, -6935, 8, 68.9, 22, 'raw', crane=(8.7, 15.2), boom=(6, 6)),
    I('w1597595661', [[-1883.5, -7347.9], [-1847.4, -7336.4], [-1842.5, -7331.7], [-1865.3, -7253.3], [-1908.9, -7268.1]], 82, True, FAR13),
    I('w1597431664', [[-1911.7, -7258.5], [-1883.5, -7249.6], [-1871.2, -7246.6], [-1895.8, -7170.7], [-1938, -7183.7]], 79.5, True, FAR13),
    I('w1597595658', [[-1845.7, -7269.2], [-1835.7, -7267.1], [-1813.5, -7260.1], [-1834.9, -7194.6], [-1845.3, -7162.6], [-1875.1, -7169.7]], 103, False, FAR13),
    I('w1597595659', [[-1789.9, -7249.2], [-1786.1, -7248.6], [-1759.9, -7239.7], [-1783.3, -7144], [-1812.6, -7149.8], [-1806.6, -7181.7]], 98, False, 'moved 10 m north-east: two aerial pictures'),
    I('w1597458050', [[-1771.8, -7372.9], [-1763.2, -7370.1], [-1737.1, -7360.5], [-1766.6, -7250.9], [-1802.7, -7262.4]], 114, False, FARG),
    I('w1597431663', [[-1806.3, -7385.4], [-1801.3, -7383.6], [-1775.2, -7374.1], [-1813.8, -7263], [-1844, -7271.3]], 118, False, FARG),
    ('w1597595662', dict(name='Indis Sia Prospera', p=[[-1871.6, -7372.4], [-1839, -7361], [-1844, -7339.5], [-1876.5, -7350]], h=22, lv=6, make=unfinished, evidence=dict(LESS, outline='feet read off one aerial picture', floors='six counted, not finished; the map says 17'))),
    ('w1597595660', dict(name='Narenn Primark Inspira', p=[[-1836.2, -7194.9], [-1818.9, -7191.4], [-1825.2, -7164.1], [-1841.1, -7167]], h=31, lv=9, make=braced, evidence=dict(LESS, outline='moved 14 m north: its foot in one aerial picture'))),
    ('w1446745396', dict(name='Silpas RV Dharmista', h=47.5, lv=15, make=dharmista, evidence=dict(TOLD, height='estimated: 15 storeys on the map, and its roof is well above the hotel beside it'))),
    ('w1446745398', dict(name='Hotel Shubham Celebrations', h=37, lv=10, make=hotel, evidence=SEEN)),
    ('w1446745400', dict(name='Sri Venkateswara Homes', h=19.6, lv=6, make=lambda b: flats(b, '#d2d3d1', '#8d9092'), evidence=LESS)),
    # Two rows of six storeys either side of a court, not one tower of 17. The feet of the eastern one are in full view in one picture; its neighbour's
    # south end hides behind Viraat E. Drawn by src/build like the other houses of that height.
    ('w1597458063.A', dict(p=[[-1886, -7097], [-1854.5, -7085], [-1880.5, -7016], [-1869.5, -7012], [-1863, -6989], [-1884, -6995], [-1888, -7006], [-1912.5, -7016], [-1900, -7049]], h=17.8, lv=6)),
    ('w1597458063.B', dict(p=[[-1827.4, -7078], [-1797, -7070], [-1833, -6971], [-1861.2, -6982]], h=17.8, lv=6)),
    ('g383_-785', dict(p=[[-1853.5, -7083.5], [-1828.5, -7075.5], [-1834, -7059.5], [-1859.5, -7068.5]], h=15.1, lv=4)),
    *[(i, dict(name='SMR Vinay City', make=lambda b: flats(b, '#b3a188', '#7d674d', bare=b['id'] == 'w355877835'), evidence=dict(LESS, height='raster', floors='raster'))) for i in ('w355877826', 'w355877833', 'w355877835', 'w355877865')],
])


def club():
    """The outline of the map (w1446745395) cut into the parts that differ in height and colour. Middle 18 m, wings 15 m: measured on one picture."""
    M2 = [-2083, -7378.2]; W0, W1, W2, M1, E2, E1, E0 = [-2112.9, -7372.5], [-2103.7, -7377.8], [-2098.4, -7379], [-2091, -7379.3], [-2074.7, -7376.2], [-2067.3, -7371.8], [-2059.7, -7364]
    s0, s1, s2, s3 = [-2100, -7360.9], [-2097.2, -7361.6], [-2079.4, -7360.1], [-2073.3, -7357.1]; ev = dict(SEEN, outline='mapped')
    return dict([('w1446745395.A', dict(name='Candeur 40 clubhouse', p=[W2, M1, M2, E2, s2, [-2081.3, -7361], [-2092.4, -7362.4], s1], turn=5, h=18.2, lv=5, make=lambda b: clubhouse(b, 'mid'), evidence=ev)),
                 ('w1446745395.B', dict(p=[W0, W1, W2, s1, s0], turn=-28, h=15.2, lv=4, make=lambda b: clubhouse(b, 'wing'), evidence=ev)),
                 ('w1446745395.C', dict(p=[E2, E1, E0, s3, s2], turn=36, h=15.2, lv=4, make=lambda b: clubhouse(b, 'wing'), evidence=ev))])


# Outlines of the map (the twins moved 21 m west and 14 m north, where one aerial picture shows their feet). y: ground of the distant view.
BEYOND = dict([
    ('w1597432297', dict(name='Candeur Twins', p=moved([(-2399, -7751), (-2349, -7746), (-2351, -7698), (-2401, -7702)], -23, -14), y=25.4, h=145, lv=47, make=twins, evidence=AFAR)),
    ('w1597432298', dict(name='Candeur Twins', p=moved([(-2337, -7742), (-2294, -7742), (-2292, -7692), (-2341, -7696)], -14, -15), y=25.2, h=145, lv=47, make=twins, evidence=AFAR)),
    ('w1597432294', dict(p=moved([(-2488, -7816), (-2486, -7830), (-2468, -7828), (-2471, -7779), (-2537, -7784), (-2531, -7835), (-2509, -7833), (-2513, -7818)], -6, -7), y=27.6, h=113, lv=35, make=slab35, evidence=AFAR)),
    ('w1597595656', dict(p=moved([(-2411, -7808), (-2409, -7822), (-2391, -7820), (-2394, -7770), (-2460, -7775), (-2454, -7826), (-2432, -7824), (-2436, -7809)], -10, -10), y=27.4, h=113, lv=35, make=slab35, evidence=AFAR)),
    ('w1597595657', dict(p=moved([(-2338, -7798), (-2336, -7813), (-2318, -7810), (-2321, -7761), (-2386, -7766), (-2381, -7817), (-2358, -7815), (-2363, -7800)], -10, -10), y=27, h=113, lv=35, make=slab35, evidence=AFAR)),
    ('w355877834', dict(name='Buddhas Virtue Heights', osm=True, y=23, h=33.5, lv=10, make=lambda b: flats(b, '#b9a98f', '#7d674d'), evidence=TOLD)),
    ('w355877900', dict(osm=True, y=25.8, h=36, lv=11, make=lambda b: flats(b, '#cfc6b7', '#6f6050', roof=('lift', 'solar', 'tank')), evidence=TOLD)),
    ('w1446745388', dict(osm=True, y=25.5, h=36, lv=11, make=lambda b: flats(b, '#cfc6b7', '#6f6050'), evidence=TOLD)),
    ('w1446745389', dict(osm=True, y=26.9, h=36, lv=11, make=lambda b: flats(b, '#cfc6b7', '#6f6050', roof=('lift', 'solar', 'tank')), evidence=TOLD)),
])
GONE = {'ve9370ccb0d'}      # a machine-made outline of 30 m2 under Viraat A
OLD = 'w1446745395'         # the clubhouse, replaced by its three parts


def facts():
    return {**HIGH, **club(), **BEYOND}


def recipe(b):
    """The recipe of one of these buildings from its row in all.json, or nothing."""
    q = facts().get(b['id'])
    if not q or 'make' not in q: return None
    # Above 24 m nobody on a road sees a sill, a flower pot or the upper side of a balcony. That halves what the rows cost beside the rider.
    return dict(q['make']({**b, **{k: v for k, v in q.items() if k in ('turn', 'long')}}), detail=24, evidence=q['evidence'])


def row(b, q):
    """What was measured, on the building's own row."""
    b = {**b, **{k: q[k] for k in ('p', 'h', 'lv', 'name') if k in q}, 'src': 'dossier'}
    if 'y' in q: b.update(y=q['y'], dy=0)
    return b


def apply(rows, mapped):
    """`mapped`: outline of a way of the map, for what stands beyond the tiles of the area."""
    from miyapur import settle
    G, by, F = settle.grid(), {b['id']: b for b in rows}, facts(); was = by.get(OLD)
    out = [b for b in rows if b['id'] not in GONE and b['id'] != OLD]; have = {b['id'] for b in out}
    for i, q in F.items():
        if i in have: continue
        new = dict(id=i, p=[], y=0, h=0, lv=1, use='apartments', style='apt_tower', seed=zlib.crc32(i.encode()) & 65535, col=2, src='dossier', dy=0)
        if was and i.startswith(OLD): new.update(y=was['y'], dy=was.get('dy', 0))
        if q.get('osm'): new['p'] = mapped(i)
        out.append(new)
    done = []
    for b in out:
        q = F.get(b['id'])
        if not q: done.append(b); continue
        n = row(b, q)
        if 'p' in q and 'y' not in q: y, dy = settle.foot(n['p'], G); n.update(y=round(y, 2), dy=round(dy, 1))
        done.append(n)
    return done


def main():
    import geo
    from miyapur import skyline
    from miyapur.frame import WORLD
    raw = {'w'+str(e['id']): e['geometry'] for e in json.loads(Path(geo.ROOT, 'data/raw/miyapur/osm_buildings.json').read_text())['elements'] if e['type'] == 'way' and 'geometry' in e}
    mapped = lambda i: [[round((q['lon']-78.383)*106212, 2), round(-(q['lat']-17.438)*110668, 2)] for q in raw[i][:-1]]
    a, t = WORLD/'buildings/all.json', WORLD/'towers.json'; rows, T = json.loads(a.read_text()), json.loads(t.read_text())
    out = apply(rows, mapped); mine = {x['id']: x for x in skyline.pack([b for b in out if 'make' in facts().get(b['id'], {})])['towers']}
    keep = [x for x in T['towers'] if x['id'] not in mine and x['id'] != OLD]; old = {b['id']: b for b in rows}
    print(len(rows), '->', len(out), 'buildings;', len(T['towers']), '->', len(keep)+len(mine), 'towers; rows changed', sum(old.get(b['id']) != b for b in out), '; recipes', len(json.dumps(list(mine.values())))//1024, 'kB')
    if '--dry' in sys.argv: return
    a.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':'))); t.write_text(json.dumps({**T, 'towers': keep+list(mine.values())}, ensure_ascii=False, separators=(',', ':')))


if __name__ == '__main__':
    main()
