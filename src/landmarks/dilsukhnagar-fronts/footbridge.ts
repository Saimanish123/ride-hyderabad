import type { Landmark } from '..'
import { BUCKET, PATTERN, type Look, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ground } from '../../core/ground'
import { L } from './looks'
/**
 * Footbridge over NH 65 before Bajaj Electronics and Siddhartha College. Read off street photos (Mapillary, ph4ni: 713707264704033, 773047648390029 and 4069219376669048 of 14 July 2025 from the south, 1640706550298597,
 * 1444954783650192, 748373301365535 and 914247924617053 of 7 February 2026 from the north): on each footpath a tower clad in bands of pinkish grey and brown with a way through its eastern half, struts that carry a wide deck of
 * dark steel, and a stair of three flights with two landings towards the east under a sheet roof. The northern tower and the roof of its stair are an outline of Overture (v49961b0b57); the southern one stands
 * opposite, before the east end of the college. guess: heights +-0.5 m, how deep the southern tower is, the rails and the roof over the road, that no post stands on the divider, and that this roof stops where the viaduct passes close above.
 */
type V3 = [number, number, number]
const at: [number, number] = [14759.8, 7676.4], HALF = 2.8, STEEL: Look = { col: 0x43484d, rough: .55, metal: .35, age: .5 }, PINK: Look = { tex: TEX.acp_panel, col: 0x9c8c8d, rough: .55, age: .5 }, BROWN: Look = { tex: TEX.acp_panel, col: 0x57504a, rough: .55, age: .5 }
const SHEET: Look = { tex: TEX.corrugated, col: 0x8b8f92, rough: .6, metal: .3, age: .6 }, BARS: Look = { tex: PATTERN.bars, pitch: .13, fill: .2, col: 0x4b5055 }
/** Both ends: z of the tower's face to the road, how deep it is and which way is away from the road, the middle of the stair. */
const ENDS = [{ face: -16.6, back: -21.2, k: -1, stair: -19.9 }, { face: 16.9, back: 21.4, k: 1, stair: 20.0 }] as const
const GATE = [.1, 2.15, 2.75] as const, WIDE = 1.2, LAND = 1.35, GO = .3, FLOOR = .32
/** Lowest steel over the road. The viaduct leaves about 7.9 m, so the deck hangs as low as the rules allow. */
const CLEAR = 5.5
/** The deck keeps this far from the line of the viaduct with its roof. */
const LINE = 6.4
export const deckOf = (g: Ground) => { let y = -1e9; for (let z = -15.5; z <= 15.6; z += 1) for (const x of [-HALF, HALF]) y = Math.max(y, g.base(at[0] + x, at[1] + z)); return y + CLEAR }
const low = (g: Ground, x: number, z: number) => g.base(at[0] + x, at[1] + z)
/** A sheet seen from both sides. */
const both = (m: Mesher, a: V3, b: V3, c: V3, d: V3, u: number, v: number) => m.quad(a, b, c, d, 0, 0, u, v).quad(b, a, d, c, 0, 0, u, v)
/** The stair from the deck down to the footpath: its corners from the top, flights and landings in turn. */
function flights(g: Ground, z: number) {
  const top = deckOf(g) + FLOOR; let n = 38, end = 0, rise = 0
  for (let i = 0; i < 4; i++) { end = HALF + n * GO + 2 * LAND; rise = top - low(g, end, z) - .1; n = Math.round(rise / .165) }
  const r = rise / n, a = Math.round(n / 3), q: [number, number, number][] = [[HALF, top, 0]]; let x = HALF, y = top
  for (const [i, k] of [a, a, n - 2 * a].entries()) { x += k * GO; y -= k * r; q.push([x, y, k]); if (i < 2) { x += LAND; q.push([x, y, 0]) } }
  return { q, r }
}
function stair(m: Mesher, g: Ground, y0: number, z: number, far: boolean) {
  const { q, r } = flights(g, z), S = [-1, 1].map(k => z + k * WIDE)
  for (let i = 0; i + 1 < q.length; i++) {
    const [a, ya] = q[i], [b, yb, k] = q[i + 1], A = ya - y0, B = yb - y0
    m.look(STEEL); for (const s of S) { const p = s - .06, e = s + .06, t = .06, d = .3; m.quad([a, A - d, e], [b, B - d, e], [b, B + t, e], [a, A + t, e]).quad([b, B - d, p], [a, A - d, p], [a, A + t, p], [b, B + t, p]).quad([a, A + t, e], [b, B + t, e], [b, B + t, p], [a, A + t, p]).quad([a, A - d, p], [b, B - d, p], [b, B - d, e], [a, A - d, e]) }
    m.look(L.ledge); if (k && !far) for (let j = 0; j < k; j++) m.box(a + (j + .5) * GO, A - (j + 1) * r - .05, z, GO + .02, .05, 2 * WIDE, '')
    else both(m, [a, A, z + WIDE], [b, B, z + WIDE], [b, B, z - WIDE], [a, A, z - WIDE], b - a, 2 * WIDE)
    // Bars with a rail on both sides.
    for (const s of S) { m.look(BARS, BUCKET.CUT); both(m, [a, A + .1, s], [b, B + .1, s], [b, B + 1.05, s], [a, A + 1.05, s], b - a, .95); m.look(STEEL).bar([a, A + 1.08, s], [b, B + 1.08, s], .04, .04, far ? 3 : 5) }
  }
  // Posts under both landings and at the foot, on boxes of dark stone; the lower pair is braced. The sheet roof hangs on them, 2.5 m over the steps.
  const posts: [number, number][] = [[(q[1][0] + q[2][0]) / 2, q[1][1]], [(q[3][0] + q[4][0]) / 2, q[3][1]], [q[5][0] - .2, q[5][1]]]
  for (const [i, [x, y]] of posts.entries()) {
    const f = low(g, x, z) - y0, Y = y - y0; for (const s of S) { const w = s + Math.sign(s - z) * .16; m.look(STEEL).box(x, f - .4, w, .22, Y - f + 2.9, .22, 'b'); if (i < 2) m.look(L.granite).box(x, f - .3, w, .8, .95, .6, 'b') }
    m.look(STEEL); if (i < 2) m.box(x, Y - .42, z, .24, .2, 2 * WIDE + .3, ''); if (i === 1) { const h = f + .65, t = Y - .45; m.bar([x, h, S[0]], [x, t, S[1]], .06, .06, 4).bar([x, h, S[1]], [x, t, S[0]], .06, .06, 4) }
  }
  const e = q[5], R0: V3 = [HALF, q[0][1] - y0 + 2.75, z], R1: V3 = [e[0] + .5, e[1] - y0 + 2.6, z], w = WIDE + .55
  m.look(SHEET); both(m, [R0[0], R0[1], z + w], [R1[0], R1[1], z + w], [R1[0], R1[1], z - w], [R0[0], R0[1], z - w], R1[0] - R0[0], 2 * w); if (far) return
  m.look(STEEL); for (const s of S) m.bar([R0[0], R0[1] - .1, s], [R1[0], R1[1] - .1, s], .07, .07, 4); for (let i = 0; i <= 8; i++) { const t = i / 8; m.box(R0[0] + (R1[0] - R0[0]) * t, R0[1] + (R1[1] - R0[1]) * t - .12, z, .08, .1, 2 * w, '') }
}
function towerAt(m: Mesher, g: Ground, y0: number, q: typeof ENDS[number], far: boolean) {
  const D = deckOf(g) - y0, f = Math.min(...[-HALF, HALF].map(x => low(g, x, q.face))) - y0 - .3, z = (q.face + q.back) / 2, d = Math.abs(q.back - q.face), top = D + .02, [g0, g1, gh] = GATE, F = Math.max(...[-HALF, HALF].map(x => low(g, x, q.face))) - y0
  // Bands from the foot up: a pinkish base, then brown and pinkish grey in turn, two rows of plates each, brown under the deck.
  const n = [F + .55, F + 1.65, F + 2.75, F + 3.85, F + 4.95, top]; let y = f
  for (const [i, t] of n.entries()) {
    const k = i % 2 ? BROWN : PINK; m.look(i ? k : { ...PINK, col: 0x8f8283 }); if (t <= F + gh + .01) { m.box((g0 - HALF) / 2, y, z, g0 + HALF, t - y, d, 'b'); m.box((g1 + HALF) / 2, y, z, HALF - g1, t - y, d, 'b') } else m.box(0, y, z, 2 * HALF, t - y, d, i === 3 ? '' : 'b')
    if (!far) { m.look(STEEL); for (const e of [q.face - q.k * .012, q.back + q.k * .012]) if (t < top) m.box(t <= F + gh ? (g0 - HALF) / 2 : 0, t - .012, e, t <= F + gh ? g0 + HALF : 2 * HALF, .024, .02, 'b') }
    y = t
  }
  if (far) return
  // Bills stuck at eye level; struts from the face up to the edge of the deck.
  for (let i = 0; i < 7; i++) { const x = -2.5 + i * .37, h = .26 + (i * 7 % 5) * .05; m.look({ col: [0xd8d4c6, 0x5aa0c8, 0xc9b9a0, 0xb8433a, 0xe6e2d6, 0xcfc7b0, 0x9fb8c4][i], rough: .9, age: .6 }).box(x, F + 1.35 + (i * 3 % 4) * .06, q.face - q.k * .02, .24, h, .02, '') }
  for (const x of [-HALF + .2, 0, HALF - .2]) { const a: V3 = [x, D - 1.25, q.face - q.k * .1], b: V3 = [x, D - .05, q.face - q.k * 1.7]; m.look(STEEL).bar(a, b, .11, .11, 6, true).box(x, D - 1.42, q.face - q.k * .12, .3, .3, .26, '') }
}
function deck(m: Mesher, g: Ground, y0: number, far: boolean) {
  const D = deckOf(g) - y0, a = ENDS[0].back, b = ENDS[1].back, l = b - a, c = (a + b) / 2, n = 14, F = D + FLOOR
  m.look(STEEL).box(0, D, c, 2 * HALF + .1, FLOOR - .04, l, ''); m.look(L.ledge); m.quad([-HALF, F, b], [HALF, F, b], [HALF, F, a], [-HALF, F, a])
  // Under the floor stand beams with a cross in each bay, as the photos show from below.
  if (!far) for (let i = 0; i <= n; i++) { const z = a + l * i / n; m.look(STEEL).box(0, D - .1, z, 2 * HALF, .12, .12, 't'); if (i < n && z > ENDS[0].face && z + l / n < ENDS[1].face) m.bar([-HALF, D - .05, z], [HALF, D - .05, z + l / n], .05, .05, 4).bar([HALF, D - .05, z], [-HALF, D - .05, z + l / n], .05, .05, 4) }
  for (const k of [-1, 1]) {
    const x = k * HALF; for (const [z0, z1] of k < 0 ? [[a, b]] : [[a, ENDS[0].stair - WIDE], [ENDS[0].stair + WIDE, ENDS[1].stair - WIDE], [ENDS[1].stair + WIDE, b]]) {
      if (z1 - z0 < .05) continue; m.look(BARS, BUCKET.CUT); both(m, [x, F + .05, z0], [x, F + .05, z1], [x, F + 1.2, z1], [x, F + 1.2, z0], z1 - z0, 1.15); m.look(STEEL).box(x, F + 1.2, (z0 + z1) / 2, .08, .07, z1 - z0, '')
    }
  }
  for (const z of [a, b]) { m.look(BARS, BUCKET.CUT); both(m, [-HALF, F + .05, z], [HALF, F + .05, z], [HALF, F + 1.2, z], [-HALF, F + 1.2, z], 2 * HALF, 1.15); m.look(STEEL).box(0, F + 1.2, z, 2 * HALF, .07, .08, '') }
  for (const [z0, z1] of [[a - .4, -LINE], [LINE, b + .4]]) {
    const h = F + 2.75; m.look(SHEET); for (const k of [-1, 1]) { const e = k * (HALF + .35), P = (x: number, y: number, z: number): V3 => [x, y, z]; both(m, P(e, h, z0), P(e, h, z1), P(0, h + .35, z1), P(0, h + .35, z0), z1 - z0, 3) }
    const s = Math.round((z1 - z0) / 3); m.look(STEEL); for (let i = 0; i <= s; i++) { const z = z0 + .4 + (z1 - z0 - .8) * i / s; for (const x of [-HALF, HALF]) m.box(x, F, z, .14, 2.75, .14, 'b'); if (!far) m.box(0, h - .12, z, 2 * HALF, .12, .1, '') }
  }
}
export const footbridge: Landmark = {
  id: 'dilsukhnagar-footbridge', name: 'Footbridge at Siddhartha College', at, r: 30, reach: 330, closeReach: 70,
  far(m, c, y) { deck(m, c.ground, y, true); for (const q of ENDS) { towerAt(m, c.ground, y, q, true); stair(m, c.ground, y, q.stair, true) } },
  near(m, c, y) { deck(m, c.ground, y, false) },
  parts: ENDS.flatMap(q => [(m: Mesher, c: { ground: Ground }, y: number) => towerAt(m, c.ground, y, q, false), (m: Mesher, c: { ground: Ground }, y: number) => stair(m, c.ground, y, q.stair, false)]),
  solids(s, c) {
    const wall = (x0: number, z0: number, x1: number, z1: number, h: number) => { const y = Math.min(low(c.ground, x0, z0), low(c.ground, x1, z1)); s.addWall(at[0] + x0, at[1] + z0, at[0] + x1, at[1] + z1, y - 1, y + h) }, ring = (x0: number, z0: number, x1: number, z1: number, h: number) => { wall(x0, z0, x1, z0, h); wall(x1, z0, x1, z1, h); wall(x1, z1, x0, z1, h); wall(x0, z1, x0, z0, h) }
    for (const q of ENDS) {
      ring(-HALF, q.back, GATE[0], q.face, 5.4); ring(GATE[1], q.back, HALF, q.face, 5.4); const { q: p } = flights(c.ground, q.stair), foot = p[5][0]
      for (const x of [(p[1][0] + p[2][0]) / 2, (p[3][0] + p[4][0]) / 2]) for (const k of [-1, 1]) { const z = q.stair + k * (WIDE + .16); ring(x - .4, z - .3, x + .4, z + .3, 1) }
      ring(foot - 3.4, q.stair - WIDE, foot, q.stair + WIDE, 1.6)
    }
  },
}
