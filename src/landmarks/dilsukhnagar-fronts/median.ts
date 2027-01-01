import type { Landmark } from '..'
import type { Ground } from '../../core/ground'
import { BUCKET, PATTERN, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { L } from './looks'
import { axis, EDGE, off, spot, type P2 } from './site'
/**
 * The divider of NH 65 and the railings along its footpaths. Photos along the whole road from Musarambagh station to Dilsukhnagar, 20 October 2024 (Mapillary, Poorna06): a dark concrete wall of about 0.8 m on each side of a
 * hedge, no wider than the piers that stand in it, kerbs in yellow and black (they come with the ground), steel railings between footpath and road near the station. Under Musarambagh station nothing grows between the walls.
 * guess: the same divider from 470 m east of Dilsukhnagar station to the end of the section; the shape of the hedge.
 */
export interface Stretch { id: string; a: number; b: number; /** no hedge */ bare?: true }
export const MEDIAN: readonly Stretch[] = [{ id: 'musarambagh', a: -1556, b: -1385, bare: true }, { id: 'malakpet', a: -1385, b: -1165 }, { id: 'junction', a: -1131, b: -900 }, { id: 'bank-colony', a: -900, b: -680 }, { id: 'gaddiannaram', a: -680, b: -460 },
  { id: 'west', a: -460, b: -100 }, { id: 'station', a: -100, b: 260 }, { id: 'east', a: 260, b: 620 }, { id: 'kothapet', a: 620, b: 900 }, { id: 'chaitanyapuri', a: 900, b: 1178 }]
/** Here the divider is open for turning round: the links between the carriageways in OpenStreetMap (1079653826, 1079653825, 1076615963, 1039764626, 1293022558, 760095644, 1502824768, 1502824769). guess: 9 m wide. */
export const OPEN: readonly (readonly [number, number])[] = [-1002, -908, -623, -470, 177, 348, 674, 690].map(s => [s - 4.5, s + 4.5])
const WALL = { tex: TEX.concrete, col: 0x55544f, rough: .92, age: .85 }, PALE = { ...WALL, col: 0x85837b }, TOP = { tex: TEX.concrete, col: 0x6a6862, rough: .9, age: .7 }, IN = 1.42, OUT = 1.62, HIGH = .95
/** Railings, metres along: seen on the south side from about 100 m west to 165 m east, on the north side beside the station; gaps at side streets, stairs, bus stops. */
export const RAILS: readonly (readonly [side: 1 | -1, a: number, b: number])[] = [[1, -72, -40], [1, -36, 40], [1, 44, 96], [1, 130, 146], [1, 158, 166], [-1, -47, -38], [-1, -28, -1], [-1, 7, 46], [-1, 58, 74]]
const STEP = 6
const cut = (a: number, b: number) => { const o: [number, number][] = []; let s = a; for (const [p, q] of OPEN) if (q > a && p < b) { if (p > s) o.push([s, p]); s = q } if (s < b) o.push([s, b]); return o }
const steps = (a: number, b: number, d = STEP) => { const n = Math.max(1, Math.round((b - a) / d)); return Array.from({ length: n }, (_, i): [number, number] => [a + (b - a) * i / n, a + (b - a) * (i + 1) / n]) }
const R = (n: number) => { const y = Math.sin(n * 127.1 + 3.1) * 43758.5453; return y - Math.floor(y) }
export function median(q: Stretch): Landmark {
  const c = (q.a + q.b) / 2, at = spot(c, axis(c)) as [number, number], low = (g: Ground, s: number, v: number) => { const p = spot(s, v); return g.base(p[0], p[1]) }
  const P = (g: Ground, y: number, s: number, v: number, h: number): [number, number, number] => { const p = off(s, v); return [p[0] - at[0], low(g, s, axis(s)) + h - y, p[1] - at[1]] }
  const walls = (m: Mesher, g: Ground, y: number, far: boolean) => {
    for (const [a, b] of cut(q.a, q.b)) {
      for (const [s, t] of steps(a, b, far ? 18 : STEP)) {
        // Blocks of old black and white paint, faded to two greys (Mapillary 1064371380718833, 10 November 2018). guess: 1.5 m long, along the whole divider.
        for (const [i, [e, f]] of (far ? [[s, t] as [number, number]] : steps(s, t, 1.5)).entries()) { m.look(far || i % 2 ? WALL : PALE); m.quad(P(g, y, e, OUT, 0), P(g, y, f, OUT, 0), P(g, y, f, OUT, HIGH), P(g, y, e, OUT, HIGH)); m.quad(P(g, y, f, -OUT, 0), P(g, y, e, -OUT, 0), P(g, y, e, -OUT, HIGH), P(g, y, f, -OUT, HIGH)) } m.look(TOP)
        if (far) { m.look(q.bare ? { tex: TEX.soil_red, rough: 1 } : { tex: TEX.lawn, rough: 1, age: 0 }); m.quad(P(g, y, s, OUT, HIGH), P(g, y, t, OUT, HIGH), P(g, y, t, -OUT, HIGH), P(g, y, s, -OUT, HIGH)); continue }
        for (const [v0, v1] of [[IN, OUT], [-OUT, -IN]]) m.quad(P(g, y, s, v1, HIGH), P(g, y, t, v1, HIGH), P(g, y, t, v0, HIGH), P(g, y, s, v0, HIGH)); m.look({ tex: TEX.soil_red, rough: 1 }); m.quad(P(g, y, s, IN, .6), P(g, y, t, IN, .6), P(g, y, t, -IN, .6), P(g, y, s, -IN, .6))
      }
      m.look(WALL); for (const [s, d] of [[a, -1], [b, 1]]) { const l = P(g, y, s, d * OUT, 0), r = P(g, y, s, -d * OUT, 0), l1 = P(g, y, s, d * OUT, HIGH), r1 = P(g, y, s, -d * OUT, HIGH); m.quad(l, r, r1, l1) }
    }
  }
  /** One half of the clipped hedge between the walls: a long dark body with a flat uneven top, lighter where the young leaves are, with a few thin places. guess: 0.6 to 0.85 m over the wall's foot of soil. */
  const hedge = (m: Mesher, g: Ground, y: number, k: 1 | -1) => { if (!q.bare) for (const [a, b] of cut(q.a, q.b)) { const n = steps(a + .3, b - .3, .8), high = (s: number) => { const c = Math.round((s - q.a) / .8); return R(Math.floor(c / 9) * 3 + 5) < .1 ? .72 : 1.18 + R(c) * .16 + R(Math.floor(c / 6)) * .14 }, out = (s: number) => 1.24 + R(Math.round(s * 1.25) + k * 7) * .14
    for (const [i, [s, t]] of n.entries()) { const hs = high(s), ht = high(t), vs = k * out(s), vt = k * out(t), P0 = (at: number, v: number, h: number) => P(g, y, at, v, h), f = (A: [number, number, number], B: [number, number, number], C: [number, number, number], D: [number, number, number]) => k > 0 ? m.quad(A, B, C, D) : m.quad(B, A, D, C)
      const c = [0x34452a, 0x3d4f2b, 0x2f3f26, 0x465731][Math.floor(R(i * 3 + k) * 4)]; m.look({ tex: TEX.lawn, tri: true, col: c, rough: 1, age: 0 }); f(P0(s, vs, .5), P0(t, vt, .5), P0(t, vt * .97, ht - .14), P0(s, vs * .97, hs - .14)); m.look({ tex: TEX.lawn, tri: true, col: c + 0x0c0e06, rough: 1, age: 0 }); f(P0(s, vs * .97, hs - .14), P0(t, vt * .97, ht - .14), P0(t, vt * .7, ht), P0(s, vs * .7, hs)); f(P0(s, vs * .7, hs), P0(t, vt * .7, ht), P0(t, 0, ht - .05), P0(s, 0, hs - .05)) }
    m.look({ tex: TEX.lawn, tri: true, col: 0x34452a, rough: 1, age: 0 }); for (const [s, d] of [[a + .3, -1], [b - .3, 1]]) { const v = 1.24, l = P(g, y, s, d * v, .5), r = P(g, y, s, -d * v, .5); m.quad(l, r, P(g, y, s, -d * v, 1.1), P(g, y, s, d * v, 1.1)) } } }
  const mine = RAILS.map(([k, a, b]) => [k, Math.max(a, q.a), Math.min(b, q.b)] as const).filter(([, a, b]) => b - a > 1)
  const rails = (m: Mesher, g: Ground, y: number) => { for (const [k, a, b] of mine) for (const [s, t] of steps(a, b, 2.4)) {
    const v = k * (EDGE + .35), T = (x: number, h: number): [number, number, number] => { const p = spot(x, axis(x) + v); return [p[0] - at[0], g.base(p[0], p[1]) + .16 + h - y, p[1] - at[1]] }
    m.look({ tex: PATTERN.bars, pitch: .13, fill: .16, col: 0x8b9296 }, BUCKET.CUT); m.quad(T(s, .12), T(t, .12), T(t, 1.02), T(s, 1.02)); m.quad(T(t, .12), T(s, .12), T(s, 1.02), T(t, 1.02)); m.look(L.steel); m.bar(T(s, 1.05), T(t, 1.05), .028, .028, 5).bar(T(s, .1), T(t, .1), .018, .018, 4).bar(T(s, 0), T(s, 1.12), .035, .035, 6) } }
  const ends: P2[] = [spot(q.a, axis(q.a)), spot(q.b, axis(q.b))]
  return {
    id: 'dilsukhnagar-median-' + q.id, name: 'Divider of NH 65, ' + q.id, at, r: Math.hypot(ends[1][0] - ends[0][0], ends[1][1] - ends[0][1]) / 2 + 12, reach: 160, closeReach: 60,
    far(m, x, y) { walls(m, x.ground, y, true) }, near(m, x, y) { walls(m, x.ground, y, false) }, parts: [(m, x, y) => hedge(m, x.ground, y, 1), (m, x, y) => hedge(m, x.ground, y, -1), (m, x, y) => rails(m, x.ground, y)],
    solids(s, x) {
      const put = (a: number, va: number, b: number, vb: number, h: number) => { const p = off(a, va), r = off(b, vb), y = Math.min(x.ground.base(p[0], p[1]), x.ground.base(r[0], r[1])); s.addWall(p[0], p[1], r[0], r[1], y - 1, y + h) }
      for (const [a, b] of cut(q.a, q.b)) { for (const [c0, c1] of steps(a, b, 30)) for (const v of [OUT, -OUT]) put(c0, v, c1, v, HIGH + .2); put(a, -OUT, a, OUT, HIGH); put(b, -OUT, b, OUT, HIGH) }
      for (const [k, a, b] of mine) for (const [c0, c1] of steps(a, b, 20)) put(c0, k * (EDGE + .35), c1, k * (EDGE + .35), 1.3)
    },
  }
}
