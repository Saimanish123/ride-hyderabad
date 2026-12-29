// Where the Red Line stops in the air, 700 m west of Miyapur station: a buffer stop on each track, a framed hoarding over the whole end of the deck, a tall poster on the last pier and a small board on the median.
// Places and sizes from aerial pictures, December 2026: hoarding 9.2 m wide, from the top of the parapet to 1 m below the girder; buffer stops 22.7 to 27.2 m from the end. The advertisers are invented.
// The deck itself, its closed end and the piers: src/ground/deck.ts (STOP).
import type { Landmark } from '../index.ts'
import type { Mesher } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { words, wordsWidth } from '../../build/letters.ts'
import { MAIN } from '../../areas/miyapur/depot-lead.ts'
import { nets, RAIL } from './way.ts'

const at: [number, number] = [-1837, -6477], WHITE = { col: 0xeceeec, rough: 0.55, age: 0.35 }, RED = 0xb3202a
/** Frame of the end: x to the south across the line, y over the deck, z to the west out of the end; so what looks at the traffic from the west faces +z. `f` gets the height of the deck's end. */
const frame = (m: Mesher, c: Ctx, y: number, f: (deck: number, way: NonNullable<ReturnType<typeof nets>[string]>['way']) => void) => { const n = nets(c)[MAIN]; if (!n) return; const p = n.way.at(0), d = n.way.dir(0); m.push().move(p[0] - at[0], p[1] - y, p[2] - at[1]).turn(Math.atan2(d[0], -d[1]) * 180 / Math.PI); f(p[1], n.way); m.pop() }
const plate = (m: Mesher, col: number, x0: number, y0: number, x1: number, y1: number, z: number, glow = 0) => m.look({ col, rough: 0.6, age: 0.15, glow }).quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z])
const say = (m: Mesher, col: number, s: string, x: number, y: number, z: number, h: number, wide: number, w = 0.16) => { m.look({ col, rough: 0.6, age: 0.1 }); words(m, s, x, y, z, h * Math.min(1, wide / wordsWidth(s, h, w)), { w, mid: true }) }

const L = -4.7, R = 4.5, LOW = -3.15, TOP = 1.05, Z = 0.3
/** White frame, white field, a row of grey towers over trees. guess: the picture on it is our own, laid out like the one that hangs there. */
function hoarding(m: Mesher, far: boolean) {
  const f = 0.27, z = Z + 0.1, a = L + f, b = R - f, lo = LOW + 0.34, hi = TOP - f; m.look(WHITE).box((L + R) / 2, LOW, Z, R - L, 0.34, 0.24, far ? 'n' : '').box((L + R) / 2, hi, Z, R - L, f, 0.2, far ? 'nb' : '').box(L + f / 2, lo, Z, f, hi - lo, 0.2, 'tb').box(R - f / 2, lo, Z, f, hi - lo, 0.2, 'tb')
  m.look({ tex: TEX.galvanised, col: 0x8d9190, rough: 0.6, metal: 0.3, age: 0.5 }).quad([b, lo, Z - 0.05], [a, lo, Z - 0.05], [a, hi, Z - 0.05], [b, hi, Z - 0.05]); plate(m, 0xf0f2f1, a, lo, b, hi, Z + 0.04)
  // Sky, trees and road along the foot of the picture.
  plate(m, 0xdbe7ee, a, lo + 0.5, a + 5.1, lo + 2.6, z - 0.055); plate(m, 0x3d5a35, a, lo + 0.2, b, lo + 0.62, z - 0.04); plate(m, 0x8f9392, a, lo, b, lo + 0.22, z - 0.035); plate(m, 0x7fae4c, a, lo + 0.22, b, lo + 0.28, z - 0.03)
  const T = [[-3.75, 1.75, 0.85, 0xb9bcbd], [-2.75, 2.45, 0.95, 0xa8acae], [-1.65, 2.2, 0.95, 0xb4b7b8], [-0.6, 1.6, 0.8, 0xa2a6a9]] as const; for (const [x, h, w, col] of T) plate(m, col, x - w / 2, lo + 0.5, x + w / 2, lo + 0.5 + h, z - 0.05); if (far) { plate(m, 0x5b7f9d, 0.45, 0.02, 3.9, 0.42, z - 0.04); return }
  for (const [x, h, w] of T) { plate(m, 0x868b8f, x + w / 2 - 0.16, lo + 0.5, x + w / 2, lo + 0.5 + h, z - 0.045); const n = Math.round(h / 0.17); for (let i = 1; i < n; i++) plate(m, 0x5f676d, x - w / 2 + 0.05, lo + 0.5 + i * h / n, x + w / 2 - 0.2, lo + 0.545 + i * h / n, z - 0.045) }
  m.look({ col: 0x2f4a2b, rough: 0.8, age: 0.2 }); for (let i = 0; i < 26; i++) { const x = a + 0.17 + i * (b - a - 0.34) / 25, y = lo + 0.55, r = 0.13 + (i * 7 % 5) * 0.022, p = Array.from({ length: 6 }, (_, k) => m.v(x + Math.cos(k * Math.PI / 3) * r * 1.25, y + Math.sin(k * Math.PI / 3) * r, z - 0.025, 0, 0, 1, k, 0)); for (let k = 1; k < 5; k++) m.tri(p[0], p[k], p[k + 1]) }
  // Steel behind it, down from the parapet.
  m.look({ tex: TEX.galvanised, col: 0x7f8483, rough: 0.6, metal: 0.3, age: 0.5 }); for (let i = 0; i < 6; i++) m.box(L + 0.5 + i * (R - L - 1) / 5, LOW + 0.1, Z - 0.13, 0.08, TOP - LOW - 0.15, 0.12, 'b'); for (const y of [-2.45, 0.4]) m.box((L + R) / 2, y, Z - 0.16, R - L - 0.3, 0.09, 0.07, '')
}
function lines(m: Mesher) {
  const z = Z + 0.055, x = 2.2; say(m, 0x35627f, 'KOTHA ILLU', x, 0.0, z, 0.56, 3.9, 0.17); say(m, 0x35627f, 'TOWERS', x, -0.6, z, 0.4, 3.9, 0.17); say(m, 0x5c6a72, '2 & 3 BHK FLATS', x - 0.3, -1.12, z, 0.27, 2.9); say(m, 0x5c6a72, 'MIYAPUR', x - 0.3, -1.55, z, 0.27, 2.9)
  plate(m, 0xd8c39a, 3.05, -2.15, 4.12, -1.42, z); say(m, 0x4d3b22, 'SITE OFFICE', 3.585, -1.72, z + 0.006, 0.13, 0.95); say(m, 0x4d3b22, 'OPEN DAILY', 3.585, -1.99, z + 0.006, 0.13, 0.95)
}
/** Tall poster on the west face of the last pier. The shaft stands 1 m south of the axis there, inside the median of the map. */
const PX = 1, PZ = 0.15
function poster(m: Mesher, g: number, far: boolean) {
  const w = 0.62, y0 = g + 0.8, y1 = g + 4.7, z = PZ + 0.09; m.look({ col: 0x3a3d40, rough: 0.6, age: 0.4 }).box(PX, y0 - 0.05, PZ + 0.03, w * 2 + 0.1, y1 - y0 + 0.1, 0.09, ''); plate(m, RED, PX - w, y0, PX + w, y1, z); plate(m, 0xf0a328, PX - w + 0.09, y0 + 0.95, PX + w - 0.09, y0 + 2.2, z + 0.004); if (far) return
  // Folded saris on a shelf, the ends hanging down.
  const C = [0x7a1f5c, 0x1f6d5a, 0xd9482b, 0xf6d34a, 0x2d4f9a, 0xc22f56]; C.forEach((c, i) => { const x = PX - 0.45 + i % 3 * 0.45, y = y0 + 1.05 + (i > 2 ? 0.58 : 0); plate(m, c, x - 0.18, y, x + 0.18, y + 0.44, z + 0.008); plate(m, 0xf4e2a6, x - 0.18, y + 0.05, x + 0.18, y + 0.1, z + 0.012) })
}
const cry = (m: Mesher, g: number) => { const z = PZ + 0.1, y = g + 0.8; say(m, 0xfff4e6, 'PATTU', PX, y + 3.3, z, 0.34, 1.1); say(m, 0xfff4e6, 'SAREES', PX, y + 2.83, z, 0.3, 1.1); say(m, 0xffe27a, 'FESTIVE OFFER', PX, y + 2.42, z, 0.15, 1.1); say(m, 0xfff4e6, 'MIYAPUR', PX, y + 0.55, z, 0.19, 1.1); say(m, 0xffe27a, 'X ROADS', PX, y + 0.24, z, 0.19, 1.1) }
/** Buffer stop on one track: two raking frames clamped on the rails, a beam across at the height of the couplers. The trains come from the east. */
function buffer(m: Mesher, c: number) {
  const S = 22.7, E = 27.2, P = (s: number, y: number, x: number) => [x, RAIL + y, -s] as const; m.look({ col: 0xd3d5d0, rough: 0.55, age: 0.5 })
  for (const d of [-0.75, 0.75]) { const x = c + d; m.box(x, RAIL, -(S + E) / 2, 0.17, 0.13, E - S, 'b').box(x, RAIL + 0.1, -(E - 0.35), 0.16, 1.15, 0.2); m.bar(P(E - 0.42, 1.12, x), P(S + 0.25, 0.12, x), 0.075, 0.075, 5).bar(P(S + 2.3, 0.1, x), P(S + 2.3, 0.62, x), 0.05, 0.05, 4).bar(P(S + 2.3, 0.12, x), P(E - 0.4, 0.8, x), 0.04, 0.04, 4) }
  for (const [s, y, h] of [[E - 0.33, 0.78, 0.36], [S + 2.3, 0.08, 0.1], [S + 0.3, 0.08, 0.1]]) m.box(c, RAIL + y, -s, 1.9, h, 0.16, ''); m.bar(P(S + 0.4, 0.13, c - 0.7), P(E - 0.4, 0.13, c + 0.7), 0.035, 0.035, 4)
  m.look({ col: 0x2c2f31, rough: 0.8, age: 0.2 }).box(c, RAIL + 0.76, -(E - 0.2), 0.5, 0.42, 0.14, ''); m.look({ col: 0xc4302b, rough: 0.5, age: 0.2 }); for (const x of [c - 0.7, c + 0.7]) m.box(x, RAIL + 0.86, -(E - 0.245), 0.24, 0.2, 0.012, ''); m.look({ col: 0xff3a2c, glow: 1, age: 0, rough: 0.4 }).box(c, RAIL + 1.2, -(E - 0.33), 0.12, 0.14, 0.12)
}
/** Small white board on two posts in the planting before the pier. Its words cannot be read in the picture: guess. */
const BOARD = { x: 0.6, z: 2.7 }
function board(m: Mesher, g: number, close: boolean) { const { x, z } = BOARD; if (close) { say(m, 0x7c2f24, 'KEEP THE MEDIAN', x, g + 1.42, z + 0.036, 0.075, 0.9); say(m, 0x7c2f24, 'CLEAN', x, g + 1.26, z + 0.036, 0.1, 0.9); return } m.look({ col: 0x6d7274, rough: 0.6, age: 0.5 }); for (const d of [-0.36, 0.36]) m.bar([x + d, g - 0.3, z], [x + d, g + 1.7, z], 0.028, 0.028, 6); m.look({ col: 0xeeeeea, rough: 0.5, age: 0.35 }).box(x, g + 1.05, z + 0.015, 1.02, 0.62, 0.03, ''); plate(m, 0x8e3a2b, x - 0.47, g + 1.09, x + 0.47, g + 1.17, z + 0.034) }
const foot = (c: Ctx, x: number, z: number) => { const w = nets(c)[MAIN]!.way, d = w.dir(0), p = w.at(0, x); return c.ground.base(p[0] - d[0] * z, p[2] - d[1] * z) }

export const end: Landmark = {
  id: 'miyapur-line-end', name: 'End of the Red Line', at, r: 32, reach: 330, closeReach: 90,
  far(m, c, y) { frame(m, c, y, deck => { hoarding(m, true); poster(m, foot(c, PX, 0.4) - deck, true) }) },
  near(m, c, y) { frame(m, c, y, deck => { hoarding(m, false); lines(m); poster(m, foot(c, PX, 0.4) - deck, false); for (const t of [-1.9, 1.9]) buffer(m, t); board(m, foot(c, BOARD.x, BOARD.z) - deck, false) }) },
  close(m, c, y) { frame(m, c, y, deck => { cry(m, foot(c, PX, 0.4) - deck); board(m, foot(c, BOARD.x, BOARD.z) - deck, true) }) },
  solids(s, c) { const w = nets(c)[MAIN]?.way; if (!w) return; const d = w.dir(0); for (const k of [-0.36, 0.36]) { const p = w.at(0, BOARD.x + k), x = p[0] - d[0] * BOARD.z, z = p[2] - d[1] * BOARD.z, g = c.ground.base(x, z); s.addCircle(x, z, 0.06, g - 0.3, g + 1.7) } },
}
