import type { Landmark } from '..'
import { BUCKET, PATTERN, type Look, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ground } from '../../core/ground'
import { L } from './looks'
/**
 * Retaining wall south of NH 65 between Gaddiannaram Main Road and the lane at x 14231: the service road behind it lies about 3.5 m above the highway. Read off street photos (Mapillary, ph4ni, 7 February 2026: 681666134959268,
 * 4177811262533654, 928514576496748, 1583770766288938, 1836073580441722, 1951941922867600, 1548370726277179, 1700604014250898): a straight wall painted in fields, a rail of three pipes on it, a fenced strip with areca palms before
 * it, a stair along the wall with its foot in the west. Along +-3 m. guess: how far the wall stands from the kerb, the breadth of the stair. The words painted on it are in places.ts.
 */
type P2 = [number, number]; type V3 = [number, number, number]
/** The kerb of the highway, x and z, west to east, and the wall this far behind it. */
const K0: P2 = [14240, 7611.5], K1: P2 = [14385, 7650], OFF = 4.1, LEN = Math.hypot(K1[0] - K0[0], K1[1] - K0[1]), UX = (K1[0] - K0[0]) / LEN, UZ = (K1[1] - K0[1]) / LEN
/** World place `s` metres along the wall, `v` metres before it towards the road. */
const spot = (s: number, v: number): P2 => [K0[0] + UX * s + UZ * (v - OFF), K0[1] + UZ * s - UX * (v - OFF)]
const along = (x: number) => (x - K0[0]) / UX, mid = spot(LEN / 2, 0)
const up = (g: Ground, s: number) => { const p = spot(s, -3.6); return g.base(p[0], p[1]) }, low = (g: Ground, s: number) => { const p = spot(s, OFF - .4); return g.base(p[0], p[1]) }
const PAINT: readonly (readonly [number, number])[] = [[14240, 0xc9a23a], [14284, 0x9a958a], [14294, 0x4f8a5c], [14308, 0xd8b23c], [14334, 0x4a8a58], [14343, 0xd9b544], [14361, 0x4d7fa8], [14370, 0x8f9290]]
const tint = (x: number) => { let c = PAINT[0][1]; for (const [a, k] of PAINT) if (x >= a) c = k; return c }
const STAIR: P2 = [along(14284), along(14294)], RAIL: Look = { col: 0x6f7a80, rough: .5, metal: .35, age: .5 }
const steps = (a: number, b: number, d: number) => { const n = Math.max(1, Math.round((b - a) / d)); return Array.from({ length: n }, (_, i): P2 => [a + (b - a) * i / n, a + (b - a) * (i + 1) / n]) }
export const terrace: Landmark = {
  id: 'dilsukhnagar-terrace', name: 'Retaining wall by Konark Towers', at: mid, r: LEN / 2 + 8, reach: 300, closeReach: 70,
  far(m, c, y) { wall(m, c.ground, y, true) },
  near(m, c, y) { wall(m, c.ground, y, false) },
  parts: [(m, c, y) => rail(m, c.ground, y), (m, c, y) => strip(m, c.ground, y)],
  solids(s, c) {
    for (const [a, b] of steps(0, LEN, 12)) { const p = spot(a, .15), q = spot(b, .15); s.addWall(p[0], p[1], q[0], q[1], low(c.ground, a) - 1, up(c.ground, a) + 1.1); const f = spot(a, 1.75), h = spot(b, 1.75); if (b < STAIR[0] || a > STAIR[1]) s.addWall(f[0], f[1], h[0], h[1], low(c.ground, a) - 1, low(c.ground, a) + 1) }
  },
}
const T = (y0: number, s: number, v: number, h: number): V3 => { const p = spot(s, v); return [p[0] - mid[0], h - y0, p[1] - mid[1]] }
/** A box between two stations, sloping with them: v0..v1 across, feet and heads at both ends. */
function beam(m: Mesher, y0: number, a: number, b: number, v0: number, v1: number, fa: number, fb: number, ha: number, hb: number, ends = false) {
  const P = (s: number, v: number, h: number) => T(y0, s, v, h)
  // Seen from the road, which lies north, east is on the left.
  m.quad(P(b, v1, fb), P(a, v1, fa), P(a, v1, ha), P(b, v1, hb)).quad(P(a, v0, fa), P(b, v0, fb), P(b, v0, hb), P(a, v0, ha)).quad(P(b, v1, hb), P(a, v1, ha), P(a, v0, ha), P(b, v0, hb))
  if (ends) m.quad(P(a, v1, fa), P(a, v0, fa), P(a, v0, ha), P(a, v1, ha)).quad(P(b, v0, fb), P(b, v1, fb), P(b, v1, hb), P(b, v0, hb))
}
function wall(m: Mesher, g: Ground, y0: number, far: boolean) {
  const cuts = [0, ...PAINT.slice(1).map(([x]) => along(x)), LEN]
  for (let k = 0; k + 1 < cuts.length; k++) for (const [a, b] of steps(cuts[k], cuts[k + 1], far ? 12 : 4)) {
    const c = tint(K0[0] + UX * (a + b) / 2), fa = low(g, a) - .5, fb = low(g, b) - .5, ha = up(g, a) + .22, hb = up(g, b) + .22
    m.look({ tex: TEX.plaster_stained, col: c, rough: .92, age: .75 }); beam(m, y0, a, b, -.25, .1, fa, fb, ha, hb, k === 0 || b === LEN); if (far) continue
    // A darker foot and a coping; west of the stair the upper part is dark.
    m.look({ tex: TEX.plaster_stained, col: 0x5b5a56, rough: .95, age: .9 }); beam(m, y0, a, b, .1, .125, fa, fb, fa + .85, fb + .85); if (k === 0) beam(m, y0, a, b, .1, .125, ha - .9, hb - .9, ha - .1, hb - .1)
    m.look(L.ledge); beam(m, y0, a, b, -.32, .18, ha, hb, ha + .1, hb + .1)
  }
}
function rail(m: Mesher, g: Ground, y0: number) {
  for (const [a, b] of steps(0, LEN, 2.4)) {
    const A = up(g, a) + .3, B = up(g, b) + .3; m.look(RAIL); if (a < STAIR[1] - .1 && b > STAIR[1] - 2.2) continue
    for (const h of [.35, .68, 1]) m.bar(T(y0, a, -.08, A + h), T(y0, b, -.08, B + h), .028, .028, 5); m.bar(T(y0, a, -.08, A - .05), T(y0, a, -.08, A + 1.03), .035, .035, 6)
  }
  // The stair: from the footpath in the west up to the service road in the east, along the wall.
  const [a, b] = STAIR, f = low(g, a) + .1, h = up(g, b) + .3, n = Math.round((h - f) / .165), go = (b - a - 1.2) / n; m.look(L.ledge)
  for (let i = 0; i < n; i++) beam(m, y0, a + i * go, a + (i + 1) * go, .1, 1.5, f - .5, f - .5, f + (i + 1) * (h - f) / n, f + (i + 1) * (h - f) / n, true)
  beam(m, y0, b - 1.2, b, -.3, 1.5, f - .5, f - .5, h, h, true); m.look(RAIL); const e = b - 1.2
  for (const r of [.5, .95]) { m.bar(T(y0, a, 1.45, f + r), T(y0, e, 1.45, h + r), .028, .028, 5); m.bar(T(y0, e, 1.45, h + r), T(y0, b, 1.45, h + r), .028, .028, 5); m.bar(T(y0, b, 1.45, h + r), T(y0, b, .1, h + r), .028, .028, 5) }
  for (let i = 0; i <= 6; i++) { const t = i / 6, s = a + (e - a) * t, k = f + (h - f) * t; m.bar(T(y0, s, 1.45, k), T(y0, s, 1.45, k + .97), .032, .032, 6) }
}
function strip(m: Mesher, g: Ground, y0: number) {
  // Before the wall a bed behind a low brick edge and a fence of upright bars, 1 m high.
  for (const [a, b] of steps(2, LEN - 2, 2.6)) {
    if (b > STAIR[0] - .8 && a < STAIR[1] + .5) continue
    const A = low(g, a), B = low(g, b); m.look({ tex: TEX.lawn, tri: true, col: 0x5a5236, rough: 1, age: .2 }); beam(m, y0, a, b, .1, 1.7, A - .4, B - .4, A + .32, B + .32)
    m.look({ tex: TEX.brick, col: 0x8a5a46, rough: .9, age: .6 }); beam(m, y0, a, b, 1.7, 1.86, A - .4, B - .4, A + .38, B + .38)
    m.look({ tex: PATTERN.bars, pitch: .14, fill: .16, col: 0x6f7a80 }, BUCKET.CUT); const q = [T(y0, b, 1.78, B + .38), T(y0, a, 1.78, A + .38), T(y0, a, 1.78, A + 1.2), T(y0, b, 1.78, B + 1.2)] as const; m.quad(q[0], q[1], q[2], q[3], 0, 0, b - a, .82).quad(q[1], q[0], q[3], q[2], 0, 0, b - a, .82)
    m.look(RAIL); m.bar(T(y0, a, 1.78, A + 1.2), T(y0, b, 1.78, B + 1.2), .025, .025, 4)
  }
}
