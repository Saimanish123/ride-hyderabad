// The two platforms of Hafizpet with what stands on them. Outlines and roofs from the picture from above of December 2026, boards and lamps from the street in October 2026.
import type { Mesher, V3 } from '../../core/mesh.ts'
import { BUCKET, PATTERN } from '../../core/mesh.ts'
import type { Solids } from '../../core/solids.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { word } from '../metro-stations/boards.ts'
import names from './words.json' with { type: 'json' }
import { base, block, concrete, edgeAt, PLATFORM, paint, steel, world, type Side } from './site.ts'

type Word = Parameters<typeof word>[1]
export const NAMES = names as unknown as Record<'te' | 'hi' | 'en' | 'ur', Word>
const SIDES: readonly Side[] = [-1, 1]
const backAt = (side: Side, u: number) => { const b = PLATFORM[side].back; let v = b[0][1]; for (const [x, w] of b) if (x <= u + .01) v = w; return v }
/** Places along a platform where its outline or its slope changes, at least every 14 m. */
const cuts = (side: Side) => { const [a, b] = PLATFORM[side].u, o = new Set<number>([a, a + 9, b - 9, b]); for (const [u] of PLATFORM[side].back) o.add(u); for (let u = a + 14; u < b - 12; u += 14) o.add(u); return [...o].sort((x, y) => x - y) }
/** Height of the floor; ramps of 9 m go down at both ends. */
export function floor(ctx: Ctx, side: Side, u: number) { const [a, b] = PLATFORM[side].u, e = edgeAt(ctx, side, u), r = Math.max(0, 1 - Math.min(u - a, b - u) / 9); return { v: e.v, y: e.y - r * 1.0 } }
export function slabs(m: Mesher, ctx: Ctx) {
  for (const side of SIDES) { const c = cuts(side); for (let i = 1; i < c.length; i++) {
    const [p, q] = [c[i - 1], c[i]], A = floor(ctx, side, p), B = floor(ctx, side, q), w = backAt(side, p), up = (a0: number, a1: number, b0: number, b1: number) => side < 0 ? m.quad([p, A.y, a0], [q, B.y, b0], [q, B.y, b1], [p, A.y, a1], p, 0, q, Math.abs(a1 - a0)) : m.quad([q, B.y, b0], [p, A.y, a0], [p, A.y, a1], [q, B.y, b1], -q, 0, -p, Math.abs(a1 - a0)), s = side
    // White and yellow edge, a tactile strip 0.9 m behind it, grey paving.
    m.look({ tex: TEX.concrete, col: 0xd8cfa6, rough: .9, age: .6 }); up(A.v, A.v + s * .45, B.v, B.v + s * .45); m.look({ tex: TEX.footpath_tile, col: 0xa7a29a, rough: .92, age: .6 }); up(A.v + s * .45, A.v + s * .9, B.v + s * .45, B.v + s * .9); up(A.v + s * 1.2, w, B.v + s * 1.2, w); m.look({ tex: TEX.tactile_yellow, rough: .9, age: .6 }); up(A.v + s * .9, A.v + s * 1.2, B.v + s * .9, B.v + s * 1.2)
    m.look({ ...concrete, col: 0x9c968b, age: .8 }); const f = (x0: number, y0: number, g0: number, v0: number, x1: number, y1: number, g1: number, v1: number) => m.quad([x0, g0, v0], [x1, g1, v1], [x1, y1, v1], [x0, y0, v0])
    if (s < 0) { f(p, A.y, A.y - 1.5, A.v, q, B.y, B.y - 1.5, B.v); f(q, B.y, base(ctx, q, w) - .4, w, p, A.y, base(ctx, p, w) - .4, w) } else { f(q, B.y, B.y - 1.5, B.v, p, A.y, A.y - 1.5, A.v); f(p, A.y, base(ctx, p, w) - .4, w, q, B.y, base(ctx, q, w) - .4, w) }
    if (i > 1) { const o = backAt(side, c[i - 2]); if (o !== w) { const g = Math.min(base(ctx, p, w), base(ctx, p, o)) - .4, out = Math.abs(w) > Math.abs(o); if ((s < 0) === out) m.quad([p, g, w], [p, g, o], [p, A.y, o], [p, A.y, w]); else m.quad([p, g, o], [p, g, w], [p, A.y, w], [p, A.y, o]) } }
  } }
}
/** Blue sheet roofs and the two grey ones: from, to along the platform, near and far edge. guess: their height, 4.4 m over the floor, and the single row of posts. */
export const ROOFS = [[-1, 18, 67.6, -22, -12.8, 0], [-1, 67.9, 91.6, -20.5, -12.8, 1], [-1, 122, 240.8, -21.5, -12.7, 0], [1, 14.3, 62.2, 12.7, 20.3, 0], [1, 130, 241, 12.7, 20.6, 0]] as const
export function roofs(m: Mesher, ctx: Ctx, flat = false) {
  for (const [side, a, b, v0, v1, grey] of ROOFS) { const n = Math.max(1, Math.round((b - a) / (flat ? 30 : 6))), mid = (v0 + v1) / 2, Y = (u: number) => floor(ctx, side, u).y, top = { tex: TEX.corrugated, col: grey ? 0x9b9c98 : 0x3f73ad, rough: .55, metal: .25, age: .55 }, low = { tex: TEX.corrugated, col: grey ? 0x83847f : 0x54779c, rough: .7, metal: .15, age: .5 }
    for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n, P = Y(p) + 4.4, Q = Y(q) + 4.4, r = .75
      m.look(top); m.quad([p, P, v1], [q, Q, v1], [q, Q + r, mid], [p, P + r, mid]); m.quad([q, Q, v0], [p, P, v0], [p, P + r, mid], [q, Q + r, mid]); if (flat) continue
      m.look(low); m.quad([q, Q - .03, v1], [p, P - .03, v1], [p, P + r - .03, mid], [q, Q + r - .03, mid]); m.quad([p, P - .03, v0], [q, Q - .03, v0], [q, Q + r - .03, mid], [p, P + r - .03, mid])
      m.look(paint(0x5b7f9f, .5)); for (const v of [v0 + 1.3, v1 - 1.3]) { m.bar([p + .4, Y(p), v], [p + .4, P + .15, v], .075, .075, 8); if (i === n - 1) m.bar([q - .4, Y(q), v], [q - .4, Q + .15, v], .075, .075, 8) }
      m.box(p + .4, P - .08, mid, .08, .1, v1 - v0 - .3, ''); m.bar([p + .4, P + .05, mid], [p + .4, P + r - .06, mid], .03, .03, 4); for (const d of [-1, 1]) m.bar([p + .4, P + .02, mid + d * (v1 - v0) * .45], [p + .4, P + r - .1, mid + d * .1], .03, .03, 4)
      if (i % 2 === 0) { m.look({ col: 0xf4f1e4, glow: .8, rough: .5 }).box((p + q) / 2, (P + Q) / 2 - .1, mid, 1.2, .06, .09, 't') }
    }
    m.look(paint(grey ? 0x8b8c88 : 0x35659b, .5)); for (const v of [v0, v1]) m.bar([a, Y(a) + 4.38, v], [b, Y(b) + 4.38, v], .07, .07, 6)
  }
}
/** The yellow board at the end of a platform, across the tracks so that a driver can read it; black letters, the four scripts one under the other. */
export const BOARDS = [[-1, -146, -16.5], [1, -110, 16]] as const
export function boards(m: Mesher, ctx: Ctx, letters: boolean) {
  for (const [side, u, v] of BOARDS) for (const d of [-1, 1]) { const y = floor(ctx, side, u).y; m.push().move(u, y, v).turn(d * 90)
    if (!letters) { if (d > 0) { m.look(paint(0x2b2b2b, .3)); for (const x of [-1.45, 1.45]) m.box(x, 0, 0, .12, 3.95, .1) } const W = 1.95, a = 1.35, b = 3.9, r = .28, z = .06, o: [number, number][] = []; for (const [cx, cy, t0] of [[W - r, b - r, 0], [-W + r, b - r, 1], [-W + r, a + r, 2], [W - r, a + r, 3]] as const) for (let k = 0; k <= 3; k++) { const t = (t0 + k / 3) * Math.PI / 2; o.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]) } m.look({ col: 0xf0c313, rough: .5, age: .35 }); const c = m.v(0, (a + b) / 2, z, 0, 0, 1, 0, 0), id = o.map(q => m.v(q[0], q[1], z, 0, 0, 1, q[0], q[1])); id.forEach((k, i) => m.tri(c, k, id[(i + 1) % id.length])) }
    else { m.look({ col: 0x17171a, rough: .6, age: .2 }); ([['te', 3.4], ['hi', 2.85], ['en', 2.33], ['ur', 1.78]] as const).forEach(([k, cy]) => { const w = NAMES[k], em = Math.min(.5, 3.3 / w.w * 1000), s = em / 1000; word(m, w, -w.w * s / 2, cy - w.h * s / 2 + w.b * s, .065, em, 0, 'front') }) }
    m.pop() }
}
/** Lamp posts with blue feet about every 22 m, benches, and the walls behind: white in the south, a blue fence in the north. */
export const lampsAt = (side: Side) => { const [a, b] = PLATFORM[side].u, o: number[] = []; for (let u = a + 14; u < b - 8; u += 22) if (!ROOFS.some(r => r[0] === side && u > r[1] - 5 && u < r[2] + 5) && Math.abs(u + 21.7) > 8 && Math.abs(u - 116.3) > 5 && !(side > 0 && u > 60 && u < 98)) o.push(u); return o }
export const lampV = (side: Side, ctx: Ctx, u: number) => floor(ctx, side, u).v + side * 5.2
export function furniture(m: Mesher, ctx: Ctx) {
  for (const side of SIDES) {
    lampsAt(side).forEach((u, i) => { const y = floor(ctx, side, u).y, v = lampV(side, ctx, u); m.look(paint(0x2f68b0, .5)).bar([u, y, v], [u, y + 1.5, v], .075, .07, 8); m.look(steel).bar([u, y + 1.5, v], [u, y + 6, v], .06, .045, 8); for (const d of [-1, 1]) { m.look(steel).bar([u, y + 5.9, v], [u, y + 6.15, v + d * 1.1], .03, .03, 5); m.look({ col: 0xe9edf0, rough: .5, glow: .9 }).box(u, y + 6.08, v + d * 1.35, .16, .06, .6, '') } if (i % 2) { m.look({ tex: TEX.granite_clad, col: 0x77736e, rough: .5, age: .4 }).box(u + 5, y + .4, v, 1.8, .07, .5, ''); for (const d of [-.65, .65]) m.box(u + 5 + d, y, v, .14, .4, .44) } })
    for (const [, a, b, v0, v1] of ROOFS.filter(r => r[0] === side)) for (let u = a + 5; u < b - 4; u += 12) { const y = floor(ctx, side, u).y; m.look({ tex: TEX.granite_clad, col: 0x6f6a66, rough: .45, age: .4 }).box(u, y + .4, (v0 + v1) / 2, 1.8, .07, .5, ''); for (const d of [-.65, .65]) m.box(u + d, y, (v0 + v1) / 2, .14, .4, .44) }
  }
}
/** Openings: the footbridge's stairs, the new building in the north, the old one in the south. */
const GAPS: Record<Side, readonly (readonly [number, number])[]> = { [-1]: [[-64, 0], [15, 100]], [1]: [[-62, 0], [60, 97]] }
export const backs = (side: Side) => { const [a, b] = PLATFORM[side].u, o: [number, number, number][] = []; let u = a + 9; for (const [p, q] of GAPS[side]) { o.push([u, p, backAt(side, p - 1)]); u = q } o.push([u, b - 9, backAt(side, b - 10)]); return o }
export function fences(m: Mesher, ctx: Ctx) {
  for (const [a, b, v] of backs(1)) for (let u = a; u < b - .1; u += 14) { const q = Math.min(b, u + 14), y = Math.min(floor(ctx, 1, u).y, floor(ctx, 1, q).y); m.look({ tex: TEX.plaster_stained, col: 0xdcdad3, rough: .92, age: .7 }).box((u + q) / 2, y - .1, v - .12, q - u, 1.75, .2, 'bew'); m.look({ ...block, col: 0xc9c6bd }).box((u + q) / 2, y + 1.65, v - .12, q - u, .07, .28, 'ew') }
  for (const [a, b, v] of backs(-1)) for (let u = a; u < b - .1; u += 14) { const q = Math.min(b, u + 14), y0 = floor(ctx, -1, u).y, y1 = floor(ctx, -1, q).y; m.look({ tex: PATTERN.bars, pitch: .14, fill: .2, col: 0x2f68b0, rough: .5, metal: .2 }, BUCKET.CUT); m.quad([u, y0 + .1, v + .1], [q, y1 + .1, v + .1], [q, y1 + 1.45, v + .1], [u, y0 + 1.45, v + .1]); m.quad([q, y1 + .1, v + .09], [u, y0 + .1, v + .09], [u, y0 + 1.45, v + .09], [q, y1 + 1.45, v + .09]); m.look(paint(0x2f68b0, .5)); for (const h of [.12, 1.42]) m.bar([u, y0 + h, v + .1], [q, y1 + h, v + .1], .025, .025, 4); m.box(u, y0, v + .1, .07, 1.5, .07) }
}
export function solids(s: Solids, ctx: Ctx) {
  const line = (a: V3, b: V3, lo: number, hi: number) => s.addWall(...world([a[0], a[2]]), ...world([b[0], b[2]]), lo, hi)
  for (const side of SIDES) { const c = cuts(side); for (let i = 1; i < c.length; i++) { const A = floor(ctx, side, c[i - 1]), B = floor(ctx, side, c[i]), v = backAt(side, c[i - 1]), y = Math.max(A.y, B.y); line([c[i - 1], 0, A.v], [c[i], 0, B.v], y - 1.8, y); line([c[i - 1], 0, v], [c[i], 0, v], y - 2.6, y + (backs(side).some(b => c[i - 1] >= b[0] - 5 && c[i] <= b[1] + 5) ? 1.6 : 0)) } for (const u of [c[0], c[c.length - 1]]) { const f = floor(ctx, side, u); line([u, 0, f.v], [u, 0, backAt(side, u - .5)], f.y - 1.8, f.y + .3) } }
}
