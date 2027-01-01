import type { Landmark } from '..'
import type { Ground } from '../../core/ground'
import { BUCKET, PATTERN, type Mesher } from '../../core/mesh'
import LAKE from './lake.json' with { type: 'json' }
import { L } from './looks'
/**
 * The fence between Mini Tank Bund Road and Saroornagar Lake. Photos (Wikimedia Commons: Lake saroornagar.jpg, Saroor nagar Lake.jpg, Street food stall at Saroornagar lake.jpg by Mhdmzml, CC BY-SA 4.0): frames of black
 * iron on posts, a hexagon in the middle of each, held by short bars to the corners, wire mesh behind it. Line: pipeline/dilsukhnagar/lake.py. guess: panels 2.4 m long and 1.25 m high on a low kerb.
 */
type P2 = readonly [number, number]
const RUNS = LAKE.fence as unknown as readonly (readonly P2[])[], LONG = 118, PANEL = 2.4, HIGH = 1.25, IRON = { col: 0x1b1c1e, rough: .5, metal: .4, age: .4 }
/** Points every `PANEL` metres along a run. */
const paces = (run: readonly P2[]): P2[] => { const o: P2[] = []; let left = 0; for (let i = 0; i + 1 < run.length; i++) { const [a, b] = [run[i], run[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let t = left; for (; t < l; t += PANEL) o.push([a[0] + (b[0] - a[0]) * t / l, a[1] + (b[1] - a[1]) * t / l]); left = t - l } return o }
const PIECES: P2[][] = RUNS.flatMap(r => { const p = paces(r), n = Math.max(1, Math.round(p.length * PANEL / LONG)), k = Math.ceil(p.length / n); return Array.from({ length: n }, (_, i) => p.slice(i * k, (i + 1) * k + 1)).filter(q => q.length > 2) })
export const lake: Landmark[] = PIECES.map((p, i): Landmark => {
  const X = p.map(q => q[0]), Z = p.map(q => q[1]), at: [number, number] = [(Math.min(...X) + Math.max(...X)) / 2, (Math.min(...Z) + Math.max(...Z)) / 2], r = Math.max(...p.map(q => Math.hypot(q[0] - at[0], q[1] - at[1]))) + 1
  const V = (g: Ground, y: number, q: P2, h: number): [number, number, number] => [q[0] - at[0], g.base(q[0], q[1]) + h - y, q[1] - at[1]]
  const between = (a: readonly number[], b: readonly number[], t: number, h: number): [number, number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + h, a[2] + (b[2] - a[2]) * t]
  const each = (g: Ground, y: number, f: (a: [number, number, number], b: [number, number, number]) => void, step = 1) => { for (let j = 0; j + step < p.length; j += step) f(V(g, y, p[j], 0), V(g, y, p[j + step], 0)) }
  const both = (m: Mesher, a: readonly number[], b: readonly number[], h0: number, h1: number) => { m.quad(between(a, b, 0, h0), between(a, b, 1, h0), between(a, b, 1, h1), between(a, b, 0, h1)).quad(between(a, b, 1, h0), between(a, b, 0, h0), between(a, b, 0, h1), between(a, b, 1, h1)) }
  return {
    id: 'saroornagar-lake-' + i, name: 'Fence of Saroornagar Lake', at, r, reach: 200, closeReach: 60,
    far(m, c, y) { m.look({ tex: PATTERN.bars, pitch: .3, fill: .2, col: 0x1b1c1e, rough: .6 }, BUCKET.CUT); each(c.ground, y, (a, b) => both(m, a, b, .1, HIGH), 6) },
    near(m, c, y) {
      each(c.ground, y, (a, b) => {
        m.look(L.ledge).bar(between(a, b, 0, .02), between(a, b, 1, .02), .13, .13, 4); m.look(IRON).bar(between(a, b, 0, -.1), between(a, b, 0, HIGH + .1), .035, .035, 5).bar(between(a, b, .02, .2), between(a, b, .98, .2), .02, .02, 4).bar(between(a, b, .02, HIGH), between(a, b, .98, HIGH), .024, .024, 4)
        // The hexagon, 0.72 m across, and its six short bars.
        const mid = (HIGH + .2) / 2, H = (k: number, r: number) => between(a, b, .5 + Math.cos(k * Math.PI / 3) * r / PANEL, mid + Math.sin(k * Math.PI / 3) * r); for (let k = 0; k < 6; k++) m.bar(H(k, .38), H(k + 1, .38), .016, .016, 3)
        for (const [k, t, h] of [[0, .98, mid], [3, .02, mid], [1, .78, HIGH], [2, .22, HIGH], [4, .22, .2], [5, .78, .2]] as const) m.bar(H(k, .38), between(a, b, t, h), .012, .012, 3)
      })
      m.look({ tex: PATTERN.mesh, pitch: .075, fill: .12, col: 0x2a2b2c, rough: .6 }, BUCKET.CUT); each(c.ground, y, (a, b) => both(m, a, b, .2, HIGH))
    },
    solids(s, c) { for (let j = 0; j + 1 < p.length; j += 4) { const a = p[j], b = p[Math.min(p.length - 1, j + 4)], y = Math.min(c.ground.base(a[0], a[1]), c.ground.base(b[0], b[1])); s.addWall(a[0], a[1], b[0], b[1], y - 1, y + 1.8) } },
  }
})
