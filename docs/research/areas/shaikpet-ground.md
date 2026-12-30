# Shaikpet: roads and ground

South of HITEC City: x 700 to 2900, z 2435 to 4950 in metres of the one map (`docs/AREAS.md`), from Old Bombay Highway to Galaxy Theatre and the Qutb Shahi tombs.
Sources: OpenStreetMap for every line (ODbL), Copernicus GLO-30 for the bare ground, 53 points of NASA's ICESat-2 laser (`data/survey`), and HITEC City's own bake along the border. No street pictures were used.
In code (`pipeline/shaikpet/`): `facts.py` (the flyover), `seam.py` (the neighbour), `roads.py` (plan), `level.py` (heights), `local.py` (ground and paint on shared tiles). Most of it is Kondapur's; only the neighbour is another one.

## Bake
HITEC City's ground must be baked first: the seam reads its `level`, `polys` and `paint` from `data/build`. Then `HYD_AREA=shaikpet data/.venv/bin/python pipeline/bake_ground.py`.

## Border with HITEC City
The line is z 2434.696, where its roads really end (2435 in `areas.json`). In the test bake of 30 December 2026 24 roads joined without being moved, without a step in height or width, and none of HITEC City's heights changed. One service road only grazes the line at x 1317. Six roads east of x 2304 cross the line where nobody has the ground yet (Film Nagar): they end there.

## Shaikpet Flyover
| What | How known |
|---|---|
| two halves of three lanes, 24 m in all, 2.71 to 2.8 km | published (`docs/research/ground.md`) |
| each half 9.17 m, as in HITEC City's bake | carried on |
| lines, and the southern end near (2728, 3803) | OpenStreetMap |
| heights | solved, at most 8.4 m above the ground; guess: not measured |

## Open
- Road No. 79 near (2271, 2442) comes out at 28 %, over the limit of 12 % for such roads. It lies where HITEC City's last tile and our ground meet.
- The lanes, kerbs, medians, signs and plants of the real streets were not looked at.
- `pipeline/verify_ground.py` has HITEC City's box written into it and stops with an error on this area.
