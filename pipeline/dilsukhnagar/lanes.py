# Carriageways near the modelled fronts, for parked bikes and people: src/landmarks/dilsukhnagar-fronts/lanes.json, rows of [x, z, x, z, half width].
import json
from shapely import LineString,MultiPoint
H=json.load(open('src/landmarks/dilsukhnagar-fronts/houses.json',encoding='utf-8')); E=json.load(open('public/world/areas/dilsukhnagar/roads.json',encoding='utf-8'))['edges']
F=[LineString(h['at']).buffer(16) for h in H.values()]; out=[]
for e in E:
    if e['cls'] in('foot','footway','path','steps','pedestrian'): continue
    p=list(LineString([(q[0],q[2]) for q in e['pts']]).simplify(.15).coords)
    for a,b in zip(p,p[1:]):
        l=LineString([a,b])
        if any(l.intersects(f) for f in F): out.append([round(v,1) for v in(*a,*b,e['w']/2)])
open('src/landmarks/dilsukhnagar-fronts/lanes.json','w',newline='\n').write('[\n'+',\n'.join(json.dumps(r) for r in out)+'\n]\n'); print(len(out))
