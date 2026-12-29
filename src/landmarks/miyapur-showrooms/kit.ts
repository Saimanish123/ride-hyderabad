// What the models of this row share. A front is drawn as one stands before it on the highway and looks south: x from its left end (east) to its right end (west), y over the ground in the middle of the
// front, z out towards the road, so the house itself lies at z below 0.
import type { Look, Mesher, V3 } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { words, wordsWidth } from '../../build/letters.ts'

export type P2 = readonly [number, number]
export const AT: [number, number] = [-1760, -6424]
export const WHITE: Look = { tex: TEX.plaster_clean, col: 0xe6e6e1, rough: 0.85, age: 0.45 }, GREY: Look = { tex: TEX.plaster_stained, col: 0x85827b, rough: 0.9, age: 0.6 }, SLAB: Look = { tex: TEX.concrete, rough: 0.92, age: 0.55 }, STEEL: Look = { tex: TEX.galvanised, col: 0x8e9291, rough: 0.6, metal: 0.3, age: 0.4 }, DARK: Look = { col: 0x1c1e20, rough: 0.7, age: 0.3 }
export const paint = (col: number, rough = 0.6, age = 0.3): Look => ({ col, rough, age }), sheet = (col: number, age = 0.4): Look => ({ tex: TEX.corrugated, col, rough: 0.6, metal: 0.15, age })
export interface Front { a: P2; b: P2 }
export const long = (f: Front) => Math.hypot(f.b[0] - f.a[0], f.b[1] - f.a[1])
/** Place on the map of a point of a front. */
export const spot = (f: Front, x: number, z: number): [number, number] => { const L = long(f), u = (f.b[0] - f.a[0]) / L, w = (f.b[1] - f.a[1]) / L; return [f.a[0] + u * x - w * z, f.a[1] + w * x + u * z] }
export const level = (f: Front, c: Ctx) => { const p = spot(f, long(f) / 2, 0.5); return c.ground.base(p[0], p[1]) }
export function on(m: Mesher, f: Front, c: Ctx, y: number, draw: (L: number) => void) { m.push().move(f.a[0] - AT[0], level(f, c) - y, f.a[1] - AT[1]).turn(Math.atan2(f.b[1] - f.a[1], f.b[0] - f.a[0]) * 180 / Math.PI); draw(long(f)); m.pop() }
/** Box from corner to corner. */
export const B = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, skip = 'b') => m.box((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, skip)
export const text = (m: Mesher, look: Look, s: string, x: number, y: number, z: number, h: number, wide: number, o: { w?: number; d?: number } = {}) => { m.look(look); const w = o.w ?? 0.17; words(m, s, x, y, z, h * Math.min(1, wide / wordsWidth(s, h, w)), { w, d: o.d ?? 0, mid: true }) }
/** A slope of roof between two heights, ribs running down it; x1 > x0. */
export const slope = (m: Mesher, x0: number, y0: number, x1: number, y1: number, back: number, front: number) => m.quad([x0, y0, back], [x0, y0, front], [x1, y1, front], [x1, y1, back])
/** Something laid on the ground between four corners of the map (in order round it), in nu by nv pieces; `look` names each piece or leaves it out. */
export function lay(m: Mesher, c: Ctx, y: number, q: readonly [P2, P2, P2, P2], nu: number, nv: number, up: number, look: (i: number, j: number) => Look | null) {
  const P = (u: number, v: number): V3 => { const x = (q[0][0] * (1 - u) + q[1][0] * u) * (1 - v) + (q[3][0] * (1 - u) + q[2][0] * u) * v, z = (q[0][1] * (1 - u) + q[1][1] * u) * (1 - v) + (q[3][1] * (1 - u) + q[2][1] * u) * v; return [x - AT[0], c.ground.base(x, z) - y + up, z - AT[1]] }
  const flip = (q[1][0] - q[0][0]) * (q[3][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[3][0] - q[0][0]) > 0
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const l = look(i, j); if (!l) continue; const a = P(i / nu, j / nv), b = P((i + 1) / nu, j / nv), d = P(i / nu, (j + 1) / nv), e = P((i + 1) / nu, (j + 1) / nv); m.look(l); if (flip) m.quad(b, a, d, e); else m.quad(a, b, e, d) }
}
/** Walls round an outline of the map, for riders. */
export const fence = (s: Ctx['solids'], c: Ctx, p: readonly P2[], h: number, closed = true) => { for (let i = 0; i < p.length - (closed ? 0 : 1); i++) { const a = p[i], b = p[(i + 1) % p.length], g = [c.ground.base(...a), c.ground.base(...b)]; s.addWall(a[0], a[1], b[0], b[1], Math.min(...g) - 0.6, Math.max(...g) + h) } }
export const block = (f: Front, depth: number): P2[] => { const L = long(f); return [spot(f, 0, 0), spot(f, L, 0), spot(f, L, -depth), spot(f, 0, -depth)] }
