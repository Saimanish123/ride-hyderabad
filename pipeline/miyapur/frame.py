"""Where the numbers written in the recipes of this folder become metres of the one map.

Miyapur was measured in metres east and south of 17.495 N, 78.362 E. Those short numbers are easier to read and to compare with the notes in
docs/research/, so the recipes keep them; here(), ring(), rows() and area() add the offset, and nothing is written out without it. Every JSON file
(boards.json, seen.json, the sites of the landmarks ...) holds metres of the map already.
"""
from pathlib import Path

import shapely
from shapely import Polygon, box

import geo

assert geo.AREA == 'miyapur', f'these recipes bake Miyapur, but HYD_AREA is {geo.AREA}'
OX, OZ = -2230.452, -6308.076
MODELS = Path(geo.ROOT, 'src/landmarks')
CODE = Path(geo.ROOT, 'src/areas/miyapur')
WORLD, TILES = Path(geo.WORLD), Path(geo.TILES)


def here(x, z):
    """Metres of the map for a place written in Miyapur's own numbers."""
    return x+OX, z+OZ


def local(x, z):
    """The other way round: a place on the map in Miyapur's own numbers."""
    return x-OX, z-OZ


def ring(points):
    return [here(x, z) for x, z in points]


def rows(table):
    """Lists that begin with a place: (x, z, ...)."""
    return [(*here(x, z), *rest) for x, z, *rest in table]


def area(x0, z0, x1, z1):
    return box(x0+OX, z0+OZ, x1+OX, z1+OZ)


def _others():
    me = next(a for a in geo.AREAS['areas'] if a['id'] == 'miyapur')
    return shapely.union_all([box(*a['box']) for a in geo.AREAS['areas'] if a is not me])


# What lies in the box of a neighbour belongs to the neighbour: its houses, roads and things (docs/AREAS.md). The ground is baked to the edge of the tiles.
OTHERS = _others()
shapely.prepare(OTHERS)


def ours(x, z):
    return not shapely.contains_xy(OTHERS, x, z)


def tile_files(kind):
    """The tiles of this area in public/world/<kind>, where those of all areas lie together."""
    return [f for i, j in sorted(geo.tiles()) if (f := TILES/kind/f't_{i}_{j}.bin').exists()]
