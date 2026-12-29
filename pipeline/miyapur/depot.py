"""Miyapur depot. Fit the public OSM yard lead, keep a clear crossing
under the elevated portion and simplify the ground tracks for the game.
"""
import json
import math

import numpy as np
from scipy.ndimage import gaussian_filter1d
from shapely import LineString, Point, Polygon
from shapely.ops import unary_union
from geo import way_xz, cum
from roads_graph import fillet, spaced
from .frame import MODELS, OX, OZ, ring

DIR = MODELS/'metro-yard'
SITE = json.loads((DIR/'site.json').read_text())
X,Z = SITE['at']
C,D = math.cos(math.radians(SITE['angle'])),math.sin(math.radians(SITE['angle']))
BUILDINGS = {'w1178108643','w1178108644','w1178115894','w1178115969'}


def grade(x,z,h):
    # A single rail datum through the long workshop bays.
    mask=(abs(x-X)<375)&(abs(z-Z)<266)
    along=(x[mask]-X)*C+(z[mask]-Z)*D
    side=(z[mask]-Z)*C-(x[mask]-X)*D
    dist = np.maximum(abs(along-23)-175,abs(side+14)-87)
    q=np.clip(dist/117,0,1)
    q=q*q*(3-2*q)
    h[mask]=q*h[mask]+(1-q)*SITE['grade']


def pos(u,v):
    return X+u*C-v*D, Z+u*D+v*C


# Everything on the ground of the depot that was measured by hand from the
# pictures of 2026-12 (docs/research/landmarks/metro-yard.json) is in one file,
# shared with the models: u, v in the frame of the sheds or world x, z.
LAYOUT = json.loads((DIR/'layout.json').read_text())
TRACKS = json.loads((DIR/'tracks.json').read_text())


def uv(x,z):
    return (x-X)*C+(z-Z)*D, (z-Z)*C-(x-X)*D


def yard():
    """The land inside the boundary walls, up to the gate on the highway side."""
    a,b,c = (LAYOUT['walls'][k] for k in range(3))
    return Polygon(a+ring([(1240,-300),(1246,-240)])+c+b).buffer(0)


def rect(u,w,v,d):
    return Polygon([pos(u,v),pos(w,v),pos(w,d),pos(u,d)])


def shape(p):
    return Polygon([pos(u,v) for u,v in p])


def beds():
    """Ballast below the tracks; between tracks a few metres apart it is one field."""
    lines = unary_union([LineString(t['p']).buffer(2,cap_style='flat',quad_segs=2) for t in TRACKS])
    return lines.buffer(1.7,quad_segs=2).buffer(-1.7,quad_segs=2).simplify(.1)


KERB = .22      # width of a kerb stone; painted black and white, STRIPE metres for one of each
STRIPE = .92
def tarmac():
    """All that is paved for cars."""
    isles = unary_union([shape(y['island']) for y in LAYOUT['yards'] if y['island']])
    roads = [LineString(r['p']).buffer(r['w']/2,cap_style='flat',join_style='round',quad_segs=6) for r in LAYOUT['roads']]
    return unary_union(roads+[shape(y['p']) for y in LAYOUT['yards']]).buffer(.3).buffer(-.3).difference(isles)


def kerbs(open_):
    """The band of kerb stones round the tarmac in pieces, each with the line along its foot. None where tracks, floors or the open land without a kerb join."""
    out = []
    t = tarmac()
    for g in getattr(t,'geoms',[t]):
        for hole,r in [(False,g.exterior)]+[(True,h) for h in g.interiors]:
            c = np.asarray(r.coords)
            line = LineString(c)
            n = max(1,math.ceil(line.length/18))
            for k in range(n):
                a,b = line.length*k/n,line.length*(k+1)/n
                q = [line.interpolate(a)]+[Point(p) for p in c if a+.05<line.project(Point(p))<b-.05]+[line.interpolate(b)]
                foot = LineString(q)
                band = foot.buffer(KERB,cap_style='flat',join_style='mitre',quad_segs=2).difference(t).difference(open_)
                for p in getattr(band,'geoms',[band]):
                    if p.geom_type=='Polygon' and p.area>.02: out.append((p,foot))
    return out


def areas():
    """Disjoint surfaces by rank: (key, polygon, centre line of a road, foot of a kerb or None)."""
    out,done = [],Polygon()
    def add(key,geom,line=None):
        nonlocal done
        g = geom.difference(done)
        parts = [p for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>(.02 if key=='kerb_bw' else .05)]
        out.extend((key,p,line) for p in parts)
        done = done.union(geom)
    land = yard()
    sheds = [rect(*s) for s in SITE['sheds']]
    floors = [rect(*s) for s in LAYOUT['slabs']]
    for s in floors: add('concrete',s)
    for y in LAYOUT['yards']:
        if y['island']: add('soil',shape(y['island']).buffer(-KERB))
        add('asphalt',shape(y['p']).difference(shape(y['island']) if y['island'] else Polygon()))
    for r in LAYOUT['roads']:
        line = LineString(r['p'])
        add('asphalt',line.buffer(r['w']/2,cap_style='flat',join_style='round',quad_segs=4),(line,r['w']))
    for s in sheds: add('concrete',s)
    rails = unary_union([LineString(t['p']).buffer(1.9,cap_style='flat',quad_segs=2) for t in TRACKS])
    for p,foot in kerbs(unary_union(sheds+floors+[rails])): add('kerb_bw',p,(foot,'kerb'))
    # The small wedges that closing the outline of the tarmac filled.
    add('asphalt',tarmac())
    add('ballast',beds())
    # Rows of pieces of broken stone and earth in the two pits of the building site.
    for p in LAYOUT['pits']: add('plot',shape(p))
    add('path',unary_union([LineString([pos(u,v) for u,v in w]).buffer(.75,quad_segs=2) for w in LAYOUT['walks']]).intersection(shape(LAYOUT['garden'])))
    # What is left is open ground; depot_patch.py strews gravel and bare earth over it.
    add('soil',land)
    return out


def grounds(layer):
    for key,p,_ in areas(): layer(key,p)


# Trees inside the walls: groups seen from the air, u or x range (x and z in Miyapur's own numbers, see frame.py), count.
CLUMPS = [('xz',1290,1312,-765,-655,6)]


def plants(g):
    for u,v,kind,s in LAYOUT['trees']: g.plant(kind,*pos(u,v),s,hand=True)
    rng = np.random.default_rng(1228)
    for kind,a,b,c,d,n in CLUMPS:
        for p,q in rng.uniform([a,c],[b,d],(n,2)):
            x,z = pos(p,q) if kind=='uv' else (p+OX,q+OZ)
            g.plant(rng.choice(['neem','prosopis','prosopis']),x,z,rng.uniform(.45,.8),hand=True)
    # Clipped beds between the inner road and the old drum yard.
    for u in np.arange(-111,-78,1.5): g.plant('duranta' if int(u)%3 else 'lantana',*pos(u,-9.2+.5*math.sin(u)),rng.uniform(.6,1),hand=True)


def resample(p,n):
    s = cum(p)
    t = np.linspace(0,s[-1],n)
    return np.array([np.interp(t,s,v) for v in p.T]).T


def west_end(p,y):
    """Height of the main line from its western end to the station. A picture of the end taken from the street in December 2026 shows the top of the parapet
    10.3 m above the road (+-0.7 m), which puts the deck at 41.0; the general rule of 13.7 m over the ground is right for the station only.
    guess: nearly level where trains reverse (130 m), then one slope of 2.4 % up to the level of the station."""
    s = cum(p); cap = 41.+.003*np.minimum(s,130)+.0238*np.maximum(s-130,0)
    if y[0]<=cap[0]+.2: return y       # done before
    return np.where(s<720,gaussian_filter1d(np.minimum(y,cap),5,mode='nearest'),y)


def profile(t,y0,ground):
    """Height of the lead's deck. m8.png shows it falling from the turnout level
    to the ground just south of the wash plant; 3.2 % fits the picture (+-1 m)."""
    end = ground+.6
    return gaussian_filter1d(np.minimum(y0,end+.0325*(t[-1]-t)),6,mode='nearest')


def runout(start,y,at):
    """Centre line of the pair from the end of the deck to the workshop. The
    moving train keeps 1.9 m to the left of it, that is on the mapped track."""
    a = np.asarray(next(t['p'] for t in TRACKS if t['id']==436410993),float)
    if abs(a[0,1]-start[1])>abs(a[-1,1]-start[1]): a = a[::-1]
    s = cum(a)
    p = resample(a,int(s[-1]/6.5))
    for _ in range(3): p[1:-1] = (p[:-2]+2*p[1:-1]+p[2:])/4
    d = np.gradient(p,axis=0)
    d /= np.hypot(*d.T)[:,None]
    side = np.stack([-d[:,1],d[:,0]],1)*1.9
    q = p+side
    s = cum(q)
    q += (np.asarray(start)-q[0])*np.clip(1-s/38,0,1)[:,None]**2
    q[0] = start
    low = at(q[:,0],q[:,1])+.12
    yy = np.maximum(low,y-.03*s)
    yy = gaussian_filter1d(yy,1.4,mode='nearest')
    yy[0] = y
    return np.stack([q[:,0],yy,q[:,1]],axis=1).round(3).tolist()


def fit(ways,g,main):
    track={w['id']:way_xz(w) for w in ways if w.get('tags',{}).get('railway')=='subway'}
    a=np.vstack([track[436410994],track[436410991][1:]])
    b=track[1178128901][::-1]
    run=LineString(a)
    s=cum(a)
    # The west turnout shares its footprint with the main line until
    # the two elevated structures separate.
    p=resample(a[s>=run.project(LineString(b).interpolate(0))-3],216)
    p=(p+resample(b,216))/2
    parent=LineString(main['p'])
    start=next(i for i,q in enumerate(p) if parent.distance(Point(q))>=9.4)
    p=spaced(fillet(p[start:],38,.74),2,5)
    t=cum(p)
    y0=np.interp(p[0,0],main['p'][:,0],main['y'])
    y=profile(t,y0,float(g.at(p[-1:,0],p[-1:,1])[0]))
    curve=runout(p[-1],y[-1],g.at)
    (DIR/'curve.json').write_text('[\n  '+',\n  '.join(json.dumps(r,separators=(',',':')) for r in curve)+'\n]\n')
    return dict(kind='metro',name='Miyapur depot lead',level=2,w=9.4,p=p,y=y,fill=[],cover=[],i=None,e=None)
