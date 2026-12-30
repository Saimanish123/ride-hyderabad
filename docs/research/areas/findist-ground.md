# Financial District: roads and ground

West of HITEC City: x -5200 to -2230, z 500 to 3000 in metres of the one map (`docs/AREAS.md`), from the Microsoft and Wipro campuses to Prestige High Fields, with the Outer Ring Road between them and HITEC City.
Sources: OpenStreetMap for every line (ODbL), Copernicus GLO-30 for the bare ground, 29 points of NASA's ICESat-2 laser (`data/survey`), and HITEC City's own bake along the border. No street pictures were used.
In code (`pipeline/findist/`): `facts.py`, `seam.py` (the neighbour, along a line from north to south), `roads.py` (plan), `level.py` (heights), `local.py` (ground and paint on shared tiles). What does not depend on the direction of the line is Kondapur's.

## Bake
HITEC City's ground must be baked first: the seam reads its `level`, `polys` and `paint` from `data/build`. Then `HYD_AREA=findist data/.venv/bin/python pipeline/bake_ground.py`.

## Border with HITEC City
The line is x -2230.452, where its roads really end (-2230 in `areas.json`). In the test bake of 30 December 2026 26 roads joined without being moved, without a step in height or width, and none of HITEC City's heights changed. One service road only grazes the line at z 1162. One road at z 2822 crosses it south of HITEC City's tiles, where nobody has the ground yet: it ends there.

## Outer Ring Road
`motorway` in OpenStreetMap; `roads_graph.py` makes `trunk` of it. Only its bridges are marked as raised, not the banks between them.

## Open
- **The ring road is too low at its bridges** near (-2745, 1745) and (-2830, 2095): the road below has no room to pass. The banks between the bridges have to be told to the bake (`emb`), with a source for their height.
- A deck of Shilpa Layout Flyover ends in the air at (-2203, 232), on HITEC City's side, 9 m above the ground.
- 12.5 % of the road network hangs together with the rest only outside the box, or not at all.
- The lanes, kerbs, medians, signs and plants of the real streets were not looked at.
- `pipeline/verify_ground.py` has HITEC City's box written into it and stops with an error on this area.
