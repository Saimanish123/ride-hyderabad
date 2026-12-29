# Kondapur and Hafeezpet: roads and street

The stretch of the Gachibowli-Miyapur Road between HITEC City (z -2435) and Miyapur (z -5300), with the streets beside it. Metres of the one map (`docs/AREAS.md`), good to 2 to 4 m where a place was read from a picture.
Sources: OpenStreetMap for every line (ODbL), NASA's ICESat-2 laser for open ground and decks (`pipeline/kondapur/laser.py`, public domain), pictures taken from the street, most of them of October and November 2026. No picture is in the repository.
In code: `facts.py` (widths, lanes, flyovers, signals), `level.py` (heights), `seam.py` (borders with the neighbours), `streets.py` (furniture and plants).

## Main road from south to north
| z | What | How known |
|---|---|---|
| -2435 to -3490 | Kothaguda-Kondapur Flyover overhead, three lanes one way to the north; road below in two halves with a planted median and arched railings 0.4 m behind the kerb | published lanes, read |
| -3790 to -3828 | Kondapur signal; blue mast with a long arm on the south arm; police booth and tall lamp mast at the mouth of the KPHB road; lattice power mast at -3846 | read |
| -3873, -3888 | two bus shelters on the west side | read |
| -3920 | gate of the Chandra Rajeswara Rao Foundation | read, gate itself not built |
| -3975 | auto stand under a green net, tea and coconut carts at its north end | read, net not built |
| -4085 | steel arch "Subhash Chandra Bose Nagar" over the lane | read (2024), not built |
| -4600 to -4690 | median 2.5 to 3 m: hedge, young trees every 6 to 8 m, one dark railing | read; ours is 2.1 m wide |
| -4697 to -4715 | gap in the median with a painted crossing | read, ends not measured |
| -4715 to -4752 | flat median of 1.5 to 2 m, pots about 1 m high every 3 to 4 m | read |
| -4752 to -5215 | Hafeezpet flyover | below |

## Hafeezpet flyover
Two halves of two lanes. OpenStreetMap has the whole of z -4688 to -5245 as a bridge; the pictures show level road up to -4752, a ramp between walls to -4843, girders on flared piers to -5115, a ramp to -5215.
| z | Road, m | Read |
|---|---|---|
| -4752 | 29.7 | start of the ramp |
| -4808 | 32.1 | 2.9 m above the lane beside it, to 0.4 m |
| -4848 | 33.4 | about 3.2 m free height below |
| -4935 to -4970 | 35.6 | **guess:** over the rails, from the free height that a wired line needs (6.5 m) |
| -5012 | 34.0 | 4.3 m free height below |
| -5100 | 32.4 | 3.6 m free height below |
| -5130 | 30.9 | 3.9 m above the lane beside it, to 0.4 m |
| -5215 | 26.4 | end of the ramp |

`tests/roads-nodes.test.ts` keeps the ramps below 8 % and the node numbers of its two halves apart.

## Guesses
How much of the median's width the lanes give up south of the flyover; which shrubs stand in the pots and hedges; every single plant that is not in `TREES` or `ROWS`; furniture away from the main road, which follows the rules of `pipeline/town.py`.

## Seen but not built
- At the Hafeezpet flyover: painted ramp walls, steel cages round piers near -5012, lorries parked below. The walls with posters, the pots and the lamps on the median are built since 29 December 2026 (docs/research/landmarks/hafizpet-station.md).
- The three things marked above, the low yellow and black barriers that divide the service lanes near -4668 and -4746, and the white minaret near (-2384, -4777).
- No room was found for a banyan near (-1722, -3266), a rain tree, two copperpods, an auto stand sign and a fruit cart.
- The east side north of z -4800 and the west side north of z -4745 were not read from the street.
