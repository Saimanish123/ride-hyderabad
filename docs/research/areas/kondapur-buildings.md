# Kondapur and Hafeezpet: buildings

7,422 buildings in `public/world/areas/kondapur/buildings/all.json`, made by `pipeline/kondapur/buildings.py`. Outlines come from OpenStreetMap (ODbL) and, where it has none, from Overture Maps.

## Heights
| Source | Buildings | Share |
|---|---|---|
| Open height map of mid 2023, corrected with NASA's laser | 6,978 | 94 % |
| Storeys counted on pictures from the street | 181 | 2.4 % |
| Height or storeys written on OpenStreetMap | 8 | 0.1 % |
| **Guess** from plot and use: newer than the height map or not on it | 255 | 3.4 % |

## Read from the street
Fronts on the main road from z -2364 to -4768, on pictures of 2026; 27 of the boards on older ones of 2024.
- 268 buildings with storeys, use and the nearest wall and colour of the building kit (`readings.json`).
- 110 outlines set by hand, good to about 3 m, where the maps are wrong or silent; 46 mapped buildings that are gone.
- 549 boards with their place, floor, width, colours and month (`boards.json`): 502 sure, 33 likely, 14 not certain. 255 shops carry their real name; the rest are invented by the rule in CLAUDE.md.

## Still wrong or missing
- No building of this stretch is a model of its own; all are drawn by the building kit, so shapes are right only in outline and height.
- Away from the main road nothing was read: use, wall and colour there follow rules (guess).
- Fronts north of z -4800 (east) and -4745 (west) up to Miyapur were not read, nor the small houses near z -3055 to -3073.
- 179 names stand on boards of upper floors that the kit cannot show yet.
