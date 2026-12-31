// A goods train on the middle track, as in October 2026: open wagons in faded blue. Sizes of the common open wagon of Indian Railways (10.96 m over its couplers, 3.25 m wide,
// 3.3 m high, bogies 6.52 m apart). 53 of them, for the picture from above shows about 580 m of wagons. guess: that they are empty, no engine.
import type { Mesher } from '../../core/mesh.ts'
import type { Solids } from '../../core/solids.ts'
import type { Ctx } from '../../core/types.ts'
import type { Point } from '../../areas/miyapur/geometry.ts'
import { TEX } from '../../core/texindex.ts'
import { inWorld, on, rails, type Stop } from './site.ts'

const STEP = 10.963, FROM = -172, COUNT = 53, SHADES = [0x3d6390, 0x466a92, 0x365a86, 0x55738f, 0x3f5f80]
const train = (ctx: Ctx) => { const t = rails(ctx.ground).find(t => t.id === 'c')!, s0 = on(t, FROM)!.s; return Array.from({ length: COUNT }, (_, i) => { const s = s0 + STEP * (i + .5); return [on(t, s - 3.26, 's')!, on(t, s + 3.26, 's')!] as [Stop, Stop] }) }
function wagon(m: Mesher, i: number) {
  const L = 4.95, W = 1.56, lo = 1.22, hi = 3.24, paint = { tex: TEX.plaster_stained, col: SHADES[i * 7 % 5], rough: .72, metal: .1, age: .75 }, dark = { tex: TEX.rust, col: 0x4e4038, rough: .92, age: .6 }
  m.look(paint).box(0, lo, 0, 2 * L, hi - lo, 2 * W, 'tb'); m.look({ ...paint, col: 0x5d6063 }); for (const z of [-1, 1]) m.quad([z * L * .995, lo + .05, z * (W - .05)], [-z * L * .995, lo + .05, z * (W - .05)], [-z * L * .995, hi, z * (W - .05)], [z * L * .995, hi, z * (W - .05)]); for (const x of [-1, 1]) m.quad([x * (L - .05), lo + .05, -x * W], [x * (L - .05), lo + .05, x * W], [x * (L - .05), hi, x * W], [x * (L - .05), hi, -x * W])
  m.look({ tex: TEX.rust, col: 0x5a4b42, rough: .95, age: .8 }).cap([[-L, -W], [L, -W], [L, W], [-L, W]], lo + .06)
  m.look(paint); for (const z of [-1, 1]) { for (let k = 0; k < 9; k++) m.box(-L + .12 + (2 * L - .24) * k / 8, lo, z * (W + .035), .11, hi - lo - .06, .07, z > 0 ? 'nbt' : 'sbt'); m.box(0, hi - .06, z * (W - .01), 2 * L + .1, .1, .13, 'ew'); m.box(0, lo - .16, z * (W - .06), 2 * L, .17, .14, 'ewt') } for (const x of [-1, 1]) { m.box(x * L, hi - .06, 0, .13, .1, 2 * W, 'ns'); for (const y of [1.75, 2.4]) m.box(x * (L + .04), y, 0, .08, .12, 2 * W - .1, x > 0 ? 'w' : 'e') }
  m.look({ col: 0xd9d8d2, rough: .8, age: .7 }); for (const z of [-1, 1]) m.push().turn(z > 0 ? 0 : 180).quad([-3.1, 2.55, W + .006], [-2.0, 2.55, W + .006], [-2.0, 2.95, W + .006], [-3.1, 2.95, W + .006]).pop()
  m.look(dark).box(0, .78, 0, 2 * L + .6, .34, .4, ''); for (const x of [-1, 1]) { m.box(x * (L + .42), .82, 0, .34, .26, .26); m.box(x * 3.26, .62, 0, .5, .4, 2.0, ''); for (const z of [-1, 1]) { m.box(x * 3.26, .42, z * 1.12, 2.5, .3, .16, ''); for (const w of [-1, 1]) { const X = x * 3.26 + w; m.bar([X, .5, z * .77], [X, .5, z * .9], .5, .5, 10, true) } } }
}
export const near = (at: Point, part: number, of: number) => inWorld(at, (m, ctx) => train(ctx).forEach(([a, b], i) => { if (Math.floor(i * of / COUNT) !== part) return; const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz); m.push().move((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2).turn(Math.atan2(dz, dx) * 180 / Math.PI).roll(Math.atan2(b.y - a.y, l) * 180 / Math.PI); wagon(m, i); m.pop() }))
export const far = (at: Point) => inWorld(at, (m, ctx) => train(ctx).forEach(([a, b], i) => { m.push().move((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2).turn(Math.atan2(b.z - a.z, b.x - a.x) * 180 / Math.PI).look({ col: SHADES[i * 7 % 5], rough: .72, age: .75 }).box(0, 1.1, 0, 9.95, 2.1, 3.2, 'tb').look({ col: 0x4a4340, rough: .95, age: .6 }).box(0, .3, 0, 9.4, .9, 2, 'bt'); m.cap([[-4.95, -1.6], [4.95, -1.6], [4.95, 1.6], [-4.95, 1.6]], 1.6); m.pop() }))
export function solids(s: Solids, ctx: Ctx) { const T = train(ctx); for (let i = 0; i < COUNT; i += 4) { const a = T[i][0], b = T[Math.min(COUNT, i + 4) - 1][1], l = Math.hypot(b.x - a.x, b.z - a.z), x = (b.x - a.x) / l, z = (b.z - a.z) / l; for (const e of [-1.6, 1.6]) s.addWall(a.x - x * 1.7 - z * e, a.z - z * 1.7 + x * e, b.x + x * 1.7 - z * e, b.z + z * 1.7 + x * e, a.y - .5, a.y + 3.3) } }
