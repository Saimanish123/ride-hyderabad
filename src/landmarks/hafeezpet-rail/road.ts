// What stands on the outer edges of the flyover over the rails: a wall of concrete panels, whitewashed, stained and pasted over with posters, and beyond both of its ends a fence
// of concrete posts with three rails. Pictures from the street, October 2026. pipeline/kondapur/streets.py puts the posters on the walls. guess: how far the fences reach.
import type { Mesher, V3 } from '../../core/mesh.ts'
import type { Solids } from '../../core/solids.ts'
import type { Point } from '../../areas/miyapur/geometry.ts'
import { TEX } from '../../core/texindex.ts'
import { letters } from '../../build/letters.ts'
import { concrete, inWorld, walls } from './site.ts'

const WALL = [-4968, -4934] as const, H = 1.55, KERB = .22, T = .12, IN = .28 /* metres from the deck's edge to the middle of the wall; its face to the road is at .34 */
type P3 = readonly [number, number, number]
const between = (p: readonly P3[], a: number, b: number) => { const o: P3[] = []; for (let i = 1; i < p.length; i++) { const [s, t] = [p[i - 1], p[i]], f = (z: number) => (z - s[2]) / (t[2] - s[2] || 1), c = [f(a), f(b)].sort((x, y) => x - y), l = Math.max(0, c[0]), h = Math.min(1, c[1]); if (h <= l) continue; const at = (k: number): P3 => [s[0] + (t[0] - s[0]) * k, s[1] + (t[1] - s[1]) * k, s[2] + (t[2] - s[2]) * k]; if (!o.length) o.push(at(l)); o.push(at(h)) } return o }
/** Runs of pieces of one length along an edge, drawn in the frame of each: x along the edge in the direction of travel, +z towards the road. */
function along(m: Mesher, p: readonly P3[], step: number, draw: (L: number, i: number, dy: number) => void) {
  const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][2] - p[i - 1][2])); const n = Math.max(1, Math.round(s[s.length - 1] / step)), at = (d: number): P3 => { let i = 1; while (i < s.length - 1 && s[i] < d) i++; const f = (d - s[i - 1]) / (s[i] - s[i - 1] || 1), a = p[i - 1], b = p[i]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f] }
  for (let i = 0; i < n; i++) { const a = at(s[s.length - 1] * i / n), b = at(s[s.length - 1] * (i + 1) / n), L = Math.hypot(b[0] - a[0], b[2] - a[2]); m.push().move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2).turn(Math.atan2(b[2] - a[2], b[0] - a[0]) * 180 / Math.PI).roll(Math.atan2(b[1] - a[1], L) * 180 / Math.PI); draw(L, i, 0); m.pop() }
}
const WASH = [0xc9b8ad, 0xcfc2b8, 0xc4b1a6, 0xd2c8bf, 0xbfaea4]
const wall = (m: Mesher, p: readonly P3[], k: number) => along(m, between(p, ...WALL), 2.05, (L, i) => {
  m.look({ tex: TEX.plaster_stained, col: WASH[(i * 3 + k) % 5], rough: .93, age: .85 }).box(0, KERB, IN, L - .16, H - .1, T, 'bew'); m.look({ ...concrete, col: 0xb7aaa0, age: .8 }).box(-L / 2, KERB - .1, IN, .19, H + .12, .19); m.box(0, KERB + H - .1, IN, L, .07, .18)
  // The two offices of the city painted their names on it in white and blue; the border of their circles runs across the bridge.
  if (i === 7 || i === 8) m.look({ tex: TEX.plaster_stained, col: 0xdedbd2, rough: .9, age: .6 }).quad([-L / 2 + .1, KERB + .12, IN + T / 2 + .004], [L / 2 - .1, KERB + .12, IN + T / 2 + .004], [L / 2 - .1, KERB + H - .16, IN + T / 2 + .004], [-L / 2 + .1, KERB + H - .16, IN + T / 2 + .004])
})
const words = (m: Mesher, p: readonly P3[], k: number) => along(m, between(p, ...WALL), 2.05, (L, i) => { if (i !== 7 && i !== 8) return; m.look({ col: 0x2a4a86, rough: .8, age: .5 }); const T1 = i === 7 ? ['GHMC', 'SERILINGAMPALLY', 'CIRCLE-20'] : ['GHMC', 'CHANDA NAGAR', 'CIRCLE-21']; T1.forEach((w, j) => letters(m, w, 0, KERB + 1.02 - j * .33, IN + T / 2 + .008, j === 1 ? .15 : .2, 0, .15)) })
const fence = (m: Mesher, p: readonly P3[]) => { m.look({ ...concrete, col: 0xb3aca1, age: .75 }); for (const [a, b] of [[-9e3, WALL[0]], [WALL[1], 9e3]]) { const q = between(p, a, b); if (q.length > 1) along(m, q, 2.1, L => { for (const x of [-L / 2, 0]) m.box(x, KERB - .02, IN - .02, .17, 1.12, .17); for (const y of [.3, .62, .94]) m.box(0, KERB + y, IN - .02, L, .11, .09, 'ew') }) } }
/** Pipes and cables along the footway at the foot of the wall. */
const pipes = (m: Mesher, p: readonly P3[]) => { m.look({ col: 0x3b3d3f, rough: .7, age: .6 }); const off = (r: number, h: number): V3[] => p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]); return [q[0] - (b[2] - a[2]) / l * r, q[1] + h, q[2] + (b[0] - a[0]) / l * r] }); const A = off(.44, KERB + .06); for (let i = 1; i < A.length; i++) m.bar(A[i - 1], A[i], .05, .05, 5) }
/** The slab's edge, where the barrier would have closed it. */
export const near = (at: Point) => inWorld(at, m => walls.forEach((p, k) => { wall(m, p, k); fence(m, p); pipes(m, p) }))
export const close = (at: Point) => inWorld(at, m => walls.forEach((p, k) => words(m, p, k)))
export const far = (at: Point) => inWorld(at, m => walls.forEach(p => { along(m, between(p, ...WALL), 12, L => m.look({ col: 0xc8b9ae, rough: .93, age: .7 }).box(0, KERB, IN, L, H, T, 'b')); m.look({ col: 0xb3aca1, rough: .93, age: .7 }); for (const [a, b] of [[-9e3, WALL[0]], [WALL[1], 9e3]]) { const q = between(p, a, b); if (q.length > 1) along(m, q, 12, L => { for (const y of [.3, .62, .94]) m.box(0, KERB + y, IN, L, .11, .09, 'ew') }) } }))
export const solids = (s: Solids) => walls.forEach(p => { for (let i = 1; i < p.length; i++) s.addWall(p[i - 1][0], p[i - 1][2], p[i][0], p[i][2], Math.min(p[i - 1][1], p[i][1]) - .3, Math.max(p[i - 1][1], p[i][1]) + 1.8) })
