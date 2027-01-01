// The petrol stations of Dilsukhnagar, drawn with the forecourt of ../petrol-stations. Places and brands: OpenStreetMap (amenity=fuel, 2026); each canopy lies on the roof that the map or the open height map shows there.
// The one on NH 65 follows street photos too (Mapillary, ph4ni, 14 July 2025: 744216328061212, 2239321799918895, 1631216630898370): a flat roof on two rows of white pillars, blue edge, price board by the service road.
// guess: numbers of islands and pumps, offices, boards, air posts, which way the others face (to the road that their lanes join).
import type { Landmark, Part } from '..'
import { station } from '../petrol-stations/model'
import { spot, topOf, type P, type Station } from '../petrol-stations/stations'
import { walls } from '../petrol-stations/walls'
import type { Ctx } from '../../core/types'
/** `rise`: metres by which the roof is higher than usual; `post`, `tap`: price board and air post, along the front and towards the road. */
interface Pump extends Station { name: string; rise?: number; post?: P; tap?: P }
export const PUMPS: readonly Pump[] = [
  { id: 'w357345286', name: 'HP petrol station, NH 65', brand: 'HP', x: 15991.5, z: 7661.5, f: 182, L: 12, W: 21, rows: 2, segs: 2, isl: 7, pumps: 1, rise: .9, office: { u: 0, v: -13, w: 7, d: 4 }, slab: [15, 16, 15], post: [-1, 14.5], tap: [11, -9], src: 'way 232956413; street photos' },
  { id: 'w357463205', name: 'HP petrol station, Saroornagar', brand: 'HP', x: 15802.9, z: 9354.1, f: 106, L: 12.4, W: 14, rows: 2, isl: 7, pumps: 1, slab: [7, 11, 8], tap: [-6.6, -5], src: 'way 357463205; roof in the height map' },
  { id: 'w357615871', name: 'Bharat Petroleum, Saidabad', brand: 'BP', x: 13909, z: 9857.9, f: 115.2, L: 17.6, W: 14, rows: 2, segs: 1, isl: 8, pumps: 2, slab: [10, 8, 8], src: 'node 5641379786 on way 357615871' },
  { id: 'w357161055', name: 'HP petrol station, Saidabad', brand: 'HP', x: 13843, z: 9833, f: 113.2, L: 22.4, W: 7.4, rows: 1, segs: 2, isl: 7, pumps: 1, slab: [12, 5, 5], src: 'node 5677205040 on way 357161055' },
  { id: 'w358007975', name: 'Bharat Petroleum, Mini Tank Bund Road', brand: 'BP', x: 15709.6, z: 9086.4, f: 270, L: 8.8, W: 7, rows: 1, isl: 5.6, pumps: 1, office: { u: 0, v: -8.6, w: 15.5, d: 9.4 }, slab: [8, 4, 4], src: 'node 8111032811 on way 358007975' },
  { id: 'w357781569', name: 'Petrol station, Road No. 13', brand: 'PETROL', x: 14717.3, z: 8805.1, f: 0, L: 14.4, W: 5.4, rows: 1, isl: 7.4, pumps: 2, slab: [9, 4, 3.4], src: 'node 8111043515 on way 357781569; the map names no company' },
]
const world = (at: P, f: (m: Parameters<Part>[0], c: Ctx) => void): Part => (m, c, y) => { m.push().move(-at[0], -y, -at[1]); try { f(m, c) } finally { m.pop() } }
const full = (p: Pump, c: Ctx): Station => ({ ...p, top: topOf(p, c.ground) + (p.rise ?? 0), board: p.post && spot(p, ...p.post), air: p.tap && spot(p, ...p.tap) })
export const fuel: Landmark[] = PUMPS.map(p => { const at: [number, number] = [p.x, p.z]; return {
  id: 'dilsukhnagar-fuel-' + p.id, name: p.name, at, r: 26, reach: 220, closeReach: 0, near: world(at, (m, c) => station(m, c, full(p, c), true)), far: world(at, (m, c) => station(m, c, full(p, c), false)), solids(s, c) { walls(s, c, full(p, c)) },
} })
