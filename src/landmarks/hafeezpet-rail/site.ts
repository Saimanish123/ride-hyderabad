// The railway through Hafeezpet and Hafizpet station. Tracks: OpenStreetMap; platforms, roofs, footbridges and houses: pictures from above of December 2026 (+-1.5 m),
// pictures from the street of October 2026 and a newspaper picture of the new hall of May 2026. What is known and what is a guess: docs/research/landmarks/hafizpet-station.md
import lines from './tracks.json' with { type: 'json' }
import built from './edges.json' with { type: 'json' }
import { frame, type Point } from '../../areas/miyapur/geometry.ts'
import { TEX } from '../../core/texindex.ts'
import type { Look, Mesher, V3 } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import type { Part } from '../index.ts'

/** u runs along the tracks to the east, v across them to the south. */
export const AT: Point = [-2200, -4940], ANGLE = 4.4
export const { world } = frame(AT, ANGLE)
const A = ANGLE * Math.PI / 180
export const local = (x: number, z: number): Point => [(x - AT[0]) * Math.cos(A) + (z - AT[1]) * Math.sin(A), (z - AT[1]) * Math.cos(A) - (x - AT[0]) * Math.sin(A)]
/** Edges of the flyover's deck over the rails, and the old footbridge's floor, x y z in the world. pipeline/kondapur/rail.py takes both from the baked decks. */
export const walls = built.walls as [number, number, number][][], oldBridge = built.bridge as [number, number, number][]

export interface Stop { x: number; y: number; z: number; u: number; v: number; s: number }
export interface Rail { id: string; p: Stop[] }
type Ground = Pick<Ctx['ground'], 'base'>
/** Top of the rails over the smoothed ground: ballast 0.35 m, rail and pad 0.2 m. */
const OVER = .55
const made = new WeakMap<object, Rail[]>()
/** Every track with a point at least every 8 m; y is the top of its rails: the mean ground of 60 m, for a railway has no bumps. */
export function rails(g: Ground): Rail[] {
  let R = made.get(g); if (R) return R
  R = (lines as { id: string; p: Point[] }[]).map(t => {
    const q: [number, number, number][] = [[t.p[0][0], t.p[0][1], 0]]
    for (let i = 1; i < t.p.length; i++) { const [a, b] = t.p[i - 1], [c, d] = t.p[i], l = Math.hypot(c - a, d - b), n = Math.max(1, Math.ceil(l / 8)), s = q[q.length - 1][2]; for (let k = 1; k <= n; k++) q.push([a + (c - a) * k / n, b + (d - b) * k / n, s + l * k / n]) }
    const at = (s: number): Point => { let i = 1; while (i < q.length - 1 && q[i][2] < s) i++; const a = q[i - 1], b = q[i], f = Math.max(0, Math.min(1, (s - a[2]) / (b[2] - a[2] || 1))); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f] }
    const step = 6, far = Math.ceil(q[q.length - 1][2] / step), h = Array.from({ length: far + 1 }, (_, i) => g.base(...at(i * step)))
    const y = (s: number) => { let t = 0, n = 0; for (let i = Math.round(s / step) - 5; i <= Math.round(s / step) + 5; i++) if (i >= 0 && i <= far) { t += h[i]; n++ } return t / n + OVER }
    return { id: t.id, p: q.map(([x, z, s]) => { const [u, v] = local(x, z); return { x, y: y(s), z, u, v, s } }) }
  })
  made.set(g, R); return R
}
const mix = (a: Stop, b: Stop, f: number): Stop => ({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f, u: a.u + (b.u - a.u) * f, v: a.v + (b.v - a.v) * f, s: a.s + (b.s - a.s) * f })
/** The point of a track at a place along the station, or at a length of its own ('s'). */
export const on = (t: Rail, w: number, by: 'u' | 's' | 'x' = 'u'): Stop | null => { const p = t.p; if (w < p[0][by] || w > p[p.length - 1][by]) return null; let i = 1; while (p[i][by] < w && i < p.length - 1) i++; return mix(p[i - 1], p[i], (w - p[i - 1][by]) / (p[i][by] - p[i - 1][by] || 1)) }
/** The piece of a track between two places. */
export function piece(t: Rail, a: number, b: number, by: 'u' | 's' | 'x' = 'x'): Stop[] {
  const p = t.p, lo = Math.max(a, p[0][by]), hi = Math.min(b, p[p.length - 1][by]); if (hi - lo < .5) return []
  return [on(t, lo, by)!, ...p.filter(q => q[by] > lo + .3 && q[by] < hi - .3), on(t, hi, by)!]
}
/** Draws in world directions for a model that stands at `at`; heights are given over the model's own ground. */
export const inWorld = (at: Point, f: (m: Mesher, ctx: Ctx, y: number) => void): Part => (m, ctx, y) => { m.push().move(-at[0], -y, -at[1]); f(m, ctx, y); m.pop() }
/** Draws in the station's frame, heights in metres over the sea as everywhere in the map. */
export const inStation = (at: Point, f: (m: Mesher, ctx: Ctx) => void): Part => (m, ctx, y) => { m.push().move(AT[0] - at[0], -y, AT[1] - at[1]).turn(ANGLE); f(m, ctx); m.pop() }
export const base = (ctx: Ctx, u: number, v: number) => ctx.ground.base(...world([u, v]))

/** Side of a platform: -1 north, 1 south. Its edge follows the outer track at 1.68 m, its floor lies 0.76 m over the rails (Indian high-level platform, 760 to 840 mm). */
export type Side = -1 | 1
export const PLATFORM = { [-1]: { u: [-152, 409], back: [[-152, -22], [-64, -22], [-64, -27], [0, -27], [0, -22], [15, -22], [15, -23.5], [100, -23.5], [100, -22], [409, -22]] }, [1]: { u: [-117, 440], back: [[-117, 21.5], [-62, 21.5], [-62, 27], [0, 27], [0, 21.5], [440, 21.5]] } } as Record<Side, { u: Point; back: Point[] }>
export function edgeAt(ctx: Ctx, side: Side, u: number): { v: number; y: number } {
  const R = rails(ctx.ground); let best: Stop | null = null; for (const t of R) { if (t.id === 's' || t.id === 'f') continue; const q = on(t, u); if (q && (!best || q.v * side > best.v * side)) best = q }
  return { v: best!.v + side * 1.68, y: best!.y + .76 }
}
export const HOUSE = { hall: [15.5, 98.6, -55, -37.6], solar: [19.5, 66.5, -37.6, -24], office: [67, 93.7, -37.6, -24], old: [62.5, 95, 14.4, 21.6] } as const

export const concrete: Look = { tex: TEX.concrete, col: 0xa9a59c, rough: .92, age: .55 }
export const block: Look = { tex: TEX.concrete, col: 0xd6d3ca, rough: .9, age: .5 }
export const steel: Look = { tex: TEX.galvanised, col: 0x9a9c9a, metal: .35, rough: .55, age: .35 }
export const cream: Look = { tex: TEX.plaster_clean, col: 0xe3d6b4, rough: .88, age: .5 }
export const paint = (col: number, age = .4): Look => ({ col, rough: .6, metal: .1, age })
export const quadUp = (m: Mesher, a: V3, b: V3, c: V3, d: V3) => m.quad(a, b, c, d)
