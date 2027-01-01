// The TGSRTC bus station of Dilsukhnagar. Read off six pictures taken from the highway (Mapillary, ph4ni, 14 July 2025, CC BY-SA 4.0: 1439004724102467, 1240162054039640, 624233406846377, 1041063617766689, 1096470162334632, 2418697057426641):
// a long low hall, cream with a dusty pink band under the parapet and a strip of small dark windows below it, thin pink pilasters with a floodlight on the roof edge; right of the middle a tall gable with a stepped top, pink
// edges and a tall screen of white pierced blocks under a pink arch with a keystone; left of it the name board, blue and red on white in a blue frame, that stands half over the parapet; a tin lean-to and shutters at the right.
// Measured against the eye height and the buses, +-0.5 m; the length is the mapped outline. guess: what stands behind the buses (the open counters), the back, and which buses wait where.
import { PATTERN, type Look, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { L, band, lattice, metal, paint, plain, rail, shell, slab } from './kit'
import { along, core, local, rnd, sides, wide, type Board, type Item, type P2, type Site } from './site'
const CREAM = 0xc4ad95, PINK = 0xa8685c, PALE = 0xb58478, LOW = 4.9
/** Left end and width of the gable, and the board, metres from the left end of the front. */
const GABLE = { x0: 21.8, w: 5.7, h: 8.7 }, SIGN = { x0: 16.8, x1: 21.5, y0: 3.95, y1: 5.35 }
export const boards = (t: Item, _: Site): { b: Board; z: number }[] => [
  { b: [SIGN.x0, SIGN.x1, SIGN.y0, SIGN.y1, '#e9e6dc', '#b3231f', 'టి.యస్. ఆర్.టి.సి|*' + (t.te ?? '')], z: .26 }, { b: [2.2, 9.2, 2.05, 2.75, '#1e4c8f', '#ffffff', '*' + t.name.toUpperCase()], z: .5 }, { b: [31.6, 33.9, 2.15, 2.75, '#27408c', '#ffffff', '*ATM'], z: .3 }]
interface Livery { body: number; band: number; wave: number; word: string }
const LIVERY: readonly Livery[] = [{ body: 0xe4e3dc, band: 0x23407e, wave: 0xa58b4a, word: '' }, { body: 0xdedbd8, band: 0x53357e, wave: 0x8a7cb4, word: '' }, { body: 0xc4224a, band: 0xe6e1d8, wave: 0xe6e1d8, word: '' }, { body: 0xa9c62c, band: 0x1e2224, wave: 0xa9c62c, word: '' }]
/** Where buses wait before the hall: x along, z out, heading (0 along the front, to the right), livery. */
export const BUSES: readonly (readonly [number, number, number, number])[] = [[7.8, 7.7, 0, 0], [19.4, 9.9, 0, 1], [8.4, 11.7, 2, 2]]
/** A coach or city bus of 11 m, nose to +x: ribbed body, a row of windows, a band and a sweep of colour, wheels, doors, mirrors. No maker's mark. */
export function bus(m: Mesher, x: number, z: number, turn: number, k: Livery, full: boolean) {
  const P: Look = { col: k.body, rough: .38, age: .5 }, B: Look = { col: k.band, rough: .4, age: .4 }, W = 2.55, N = 11
  m.push().move(x, 0, z).turn(turn); m.look(P).box(0, .42, 0, N, 2.62, W, ''); if (!full) { m.look(L.void).box(0, 1.5, 0, N - .5, .85, W + .03, ''); m.pop(); return }
  m.look(P).box(-.1, 3.04, 0, N - .7, .14, W - .5, 'b'); m.look(L.void).box(0, .3, 0, N - .4, .3, W - .3, '')
  for (const s of [1, -1]) {
    m.look(B).box(0, .74, s * W / 2, N, .26, .03, ''); m.look({ col: k.wave, rough: .4, age: .4 }); for (let i = 0; i < 9; i++) m.box(-4.4 + i * .5, 1 + Math.sin(i / 8 * Math.PI) * .3, s * W / 2, .52, .1, .03, '')
    m.look(L.void).box(-.2, 1.52, s * W / 2, N - 1.7, .86, .03, ''); m.look(plain(0x9aa3a6, .3)); for (let i = 0; i <= 8; i++) m.box(-5 + i * 1.18, 1.5, s * (W / 2 + .01), .07, .9, .04, ''); m.look(metal(0x9fa6a8)); for (const y of [1.62, 1.78]) m.box(-.2, y, s * (W / 2 + .03), N - 1.8, .025, .025, '')
    for (const w of [-3.1, 3.3]) { m.look(L.void).box(w, .3, s * (W / 2 - .02), 1.3, .72, .09, ''); m.look({ col: 0x161617, rough: .9, age: .5 }).bar([w, .5, s * (W / 2 - .24)], [w, .5, s * (W / 2 + .04)], .5, .5, 14, true); m.look(metal(0xa9adad)).bar([w, .5, s * (W / 2 + .04)], [w, .5, s * (W / 2 + .06)], .26, .26, 10, true) }
    m.look(P).bar([5.3, 2.5, s * (W / 2 - .1)], [5.75, 2.3, s * (W / 2 + .2)], .025, .025, 5); m.look(L.void).box(5.78, 1.85, s * (W / 2 + .22), .08, .5, .2, '')
  }
  m.look(L.void).box(N / 2, 1.35, 0, .04, 1.25, W - .22, '').box(-N / 2, 1.7, 0, .04, .8, W - .7, '').box(4.75, .55, W / 2 + .005, .85, 1.9, .03, ''); m.look({ col: 0x2a2b2d, rough: .6 }).box(N / 2 + .015, 2.62, 0, .04, .32, 1.7, ''); m.look({ col: 0xe7a23a, glow: .5 }).box(N / 2 + .04, 2.7, 0, .02, .16, 1.4, '')
  for (const s of [1, -1]) { m.look({ col: 0xefece2, rough: .2, glow: .15 }).box(N / 2 + .02, .82, s * .92, .05, .2, .34, ''); m.look({ col: 0x8f1d1a, rough: .3 }).box(-N / 2 - .02, 1, s * 1.1, .05, .34, .18, '') } m.look(B).box(N / 2 + .03, .42, 0, .1, .26, W, '').box(-N / 2 - .03, .42, 0, .1, .26, W, ''); m.look(plain(0xd9c23a)).box(N / 2 + .09, .48, 0, .02, .14, .6, '')
  m.pop()
}
/** The stepped top of the gable, as slices from the middle outwards. */
const TOP = [[1, .72], [.84, .86], [.66, 1]] as const
export function busStation(m: Mesher, _t: Item, s: Site, step: 'far' | 'walls' | 'roof' | 'front' | 'close') {
  const R = local(s), S = sides(R), W = wide(s.at), far = step === 'far', g = GABLE, a = g.x0, b = a + g.w, c = (a + b) / 2, up = g.h - LOW
  if (far || step === 'walls') {
    shell(m, R, paint(CREAM, .8), -1.2, LOW); band(m, R, paint(PALE, .7), LOW - 1.2, .45, .04)
    // The gable stands on the front wall and runs back over the hall as a short roof storey.
    for (const [k, h] of TOP) m.look(paint(CREAM, .8)).box(c, LOW - .01, -2.2, g.w * k, up * h, 4.4 - (1 - k), 'b')
    slab(m, paint(CREAM, .8), a, b, -1.2, LOW, .1); slab(m, paint(PINK, .7), a - .12, a + .36, -1.2, LOW + up * .72, .2); slab(m, paint(PINK, .7), b - .36, b + .12, -1.2, LOW + up * .72, .2)
    if (far) { slab(m, plain(0xcfc8ba), c - .8, c + .8, 2.2, 6.9, .16); slab(m, plain(0xe9e6dc), SIGN.x0, SIGN.x1, SIGN.y0, SIGN.y1, .2); for (const [x, z, t, k] of BUSES) bus(m, x, z, t, LIVERY[k], false) }
    else {
      rail(m, R, paint(CREAM, .8), LOW, .3, .16); band(m, R, plain(0x6b655a, .8), -1.2, 1.7, .04)
      for (const e of S) if (!e.front) along(m, e, w => { const n = Math.max(1, Math.round(w / 5)); for (let i = 0; i < n; i++) { const x = w * (i + .5) / n; if (w / n < 2.6) continue; slab(m, L.void, x - 1.1, x + 1.1, 2.85, 3.35, .02); lattice(m, PATTERN.bars, 0x4a4540, .12, .16, x - 1.1, x + 1.1, 2.85, 3.35, .06) } m.look(paint(PINK, .7)); for (let i = 0; i <= n; i++) m.box(Math.min(w - .16, Math.max(.16, w * i / n)), -1.2, .07, .26, LOW + 1.35, .14, 'nb') })
    }
  }
  if (step === 'roof') {
    // Tin roof on posts, seen over the right part, water tanks, floodlights at the roof edge.
    m.look({ tex: TEX.corrugated, col: 0x6d6a66, rough: .7, age: .8 }).box((b + W) / 2 + 1.5, LOW + 1.35, -4.5, 9, .06, 4.4, ''); m.look(L.rust); for (const x of [-4, 0, 4]) for (const z of [-2.6, -6.4]) m.box((b + W) / 2 + 1.5 + x, LOW, z, .07, 1.36, .07, 'b')
    const q = core(R, .9); for (let i = 0; i < 3; i++) { const x = 6 + i * 1.6; m.look(L.ledge).box(x, LOW, q.z, 1.3, .5, 1.3, 'b'); m.look(L.tank); m.lathe(x, LOW + .5, q.z, [[.55, 0], [.6, .1], [.6, .42], [.57, .45], [.6, .9], [.3, 1.12], [0, 1.16]], 14) }
    for (const x of [13.4, 21.3, 33.2, W - 1]) { m.look(L.pipe).bar([x, LOW, -.1], [x, LOW + 1.1, .1], .03, .03, 6); m.look(L.unit).box(x, LOW + 1.02, .22, .5, .34, .22, ''); m.look({ col: 0xf4efdc, glow: .35, rough: .3 }).box(x, LOW + 1.06, .335, .4, .24, .01, 'n') }
  }
  if (step === 'front') {
    // Pierced screen in its arch: a round head with a keystone, ears where the arch begins.
    const w = 1.62, y0 = 1.9, y1 = 6.15, r = w / 2 + .16, A = paint(PINK, .65); slab(m, L.void, c - w / 2, c + w / 2, y0, y1, .12); lattice(m, PATTERN.holes, 0xd8d2c4, .21, .5, c - w / 2, c + w / 2, y0, y1, .17)
    slab(m, A, c - w / 2 - .3, c - w / 2, y0 - .2, y1, .22); slab(m, A, c + w / 2, c + w / 2 + .3, y0 - .2, y1, .22); m.look(A).box(c, y0 - .3, .16, w + .8, .14, .34, 'n'); m.look(paint(CREAM, .8)); { const v = (x: number, y: number) => m.v(c + x, y1 + y, .19, 0, 0, 1, x, y), o = v(0, .1); for (let i = 0; i < 12; i++) { const p = i / 12 * Math.PI, q = (i + 1) / 12 * Math.PI; m.tri(o, v(Math.cos(p) * w / 2, Math.sin(p) * w / 2), v(Math.cos(q) * w / 2, Math.sin(q) * w / 2)) } }
    m.look(A); for (let i = 0; i < 14; i++) { const p = i / 14 * Math.PI, q = (i + 1) / 14 * Math.PI, P = (t: number, k: number, z: number): [number, number, number] => [c + Math.cos(t) * k, y1 + Math.sin(t) * k, z]; m.quad(P(p, r - .16, .26), P(p, r + .16, .26), P(q, r + .16, .26), P(q, r - .16, .26)).quad(P(p, r + .16, .26), P(p, r + .16, .1), P(q, r + .16, .1), P(q, r + .16, .26)) }
    m.box(c, y1 + r - .06, .2, .42, .42, .28, 'n'); for (const e of [-1, 1]) m.box(c + e * (r + .3), y1 - .75, .16, .34, .95, .2, 'n').box(c + e * (r + .3), y1 - .98, .13, .2, .26, .14, 'n')
    // Name board in its blue frame, on two posts behind the parapet.
    const n = SIGN; m.look(plain(0x1f62a8, .4)).box((n.x0 + n.x1) / 2, n.y0 - .1, .14, n.x1 - n.x0 + .24, n.y1 - n.y0 + .2, .18, ''); m.look(plain(0xe9e6dc, .5)).box((n.x0 + n.x1) / 2, n.y0, .235, n.x1 - n.x0, n.y1 - n.y0, .02, 'n')
    // Pilasters, the strip of small windows, and under it the counters behind the buses.
    m.look(paint(PINK, .7)); const posts = [.25, 5.6, 11, 16.4, 33.2, W - .3]; for (const x of posts) m.box(x, -1.2, .08, .34, LOW + 1.65, .2, 'nb')
    for (const [x0, x1] of [[.7, 5.2], [6, 10.6], [11.4, 16], [b + .8, 32.6], [33.8, W - .7]]) { const k = Math.max(1, Math.round((x1 - x0) / 2.3)), u = (x1 - x0) / k; for (let i = 0; i < k; i++) { const p = x0 + u * i + .12, q = x0 + u * (i + 1) - .12; slab(m, plain(0x8f8578), p - .07, q + .07, 2.83, 3.4, .05); slab(m, L.void, p, q, 2.9, 3.33, .07); lattice(m, PATTERN.bars, 0x57524b, .14, .14, p, q, 2.9, 3.33, .1) } }
    m.look(L.unit); for (const x of [8.2, 14.6]) m.box(x, 2.2, .3, .85, .55, .4, 'n')
    for (const [x0, x1, open] of [[1, 5.2, 1], [6.1, 10.5, 1], [11.5, 15.9, 1], [17, 21.2, 0]] as const) { slab(m, open ? L.void : L.shut, x0, x1, .1, 1.98, .03); if (open) { m.look(plain(0x7d8a86)).box((x0 + x1) / 2, .1, .3, x1 - x0, .95, .4, 'nb'); m.look(L.granite).box((x0 + x1) / 2, 1.05, .34, x1 - x0 + .1, .06, .56, ''); lattice(m, PATTERN.bars, 0x8d9296, .11, .14, x0, x1, 1.1, 1.98, .5) } }
    m.look(L.step).box(W / 2, -.9, .9, W, 1, 1.9, 'nb'); m.look(plain(0x1e4c8f)).box(5.7, 2, .25, 7.4, .8, .46, 'n')
    // Tin lean-to right of the gable, then shutters.
    m.look({ tex: TEX.corrugated, col: 0x7c7870, rough: .75, age: .9 }); m.quad([b + .3, 1.95, 2.6], [32.9, 1.95, 2.6], [32.9, 2.4, .1], [b + .3, 2.4, .1]).quad([32.9, 1.94, 2.6], [b + .3, 1.94, 2.6], [b + .3, 2.39, .1], [32.9, 2.39, .1]); m.look(L.rust); for (let i = 0; i < 4; i++) m.box(b + .4 + i * (32.4 - b) / 3, 0, 2.55, .06, 1.95, .06, 'b'); slab(m, L.void, b + .5, 31.2, .1, 1.9, .03)
    slab(m, L.shut, 31.6, 33, .1, 2.1, .06); slab(m, plain(0x27408c), 31.5, 34, 2.1, 2.8, .28); for (const x of [34.6, 37.2]) { slab(m, L.shut, x, x + 2.2, .1, 2.2, .06); m.look(plain(0xb9b2a2, .8)).box(x + 1.1, 2.24, .3, 2.5, .07, .6, 'n') }
    for (const [x, z, t, k] of BUSES) bus(m, x, z, t, LIVERY[k], true)
  }
  if (step === 'close') {
    // Benches, a water drum and flower pots by the counters; conduits on the wall.
    for (let i = 0; i < 4; i++) { const x = 3 + i * 5; m.look(metal(0x9fa4a4)); for (let k = 0; k < 4; k++) m.box(x - .8 + k * .52, .52, 1.35, .44, .05, .42, '').box(x - .8 + k * .52, .56, 1.15, .44, .42, .05, ''); m.box(x, .3, 1.35, 2.1, .06, .06, ''); for (const e of [-.9, .9]) m.box(x + e, .1, 1.35, .05, .42, .4, 'b') }
    m.look(plain(0x2f6fb0)); m.lathe(16.3, .1, 1.3, [[.28, 0], [.3, .3], [.28, .6], [.3, .85], [.27, .88], [0, .88]], 14); m.look(L.pipe).bar([b + .6, .1, .08], [b + .6, LOW - .2, .08], .05, .05, 6).bar([a - .5, .1, .08], [a - .5, LOW - .2, .08], .05, .05, 6); m.look({ col: 0x151515, rough: .8 }); for (let i = 0; i < 9; i++) m.bar([a - 4 + i, LOW + .8 - rnd(i) * .5, .4], [a - 3 + i, LOW + .8 - rnd(i + 1) * .5, .4], .012, .012, 3)
  }
}
export const reach = (_t: Item, _s: Site): P2[] => [[2, 11], [16, 11]]
/** The buses: four walls each. */
export const solid = (_t: Item, _s: Site): [number, number, number, number, number][] => BUSES.flatMap(([x, z, t]) => { const a = t * Math.PI / 180, P = (u: number, v: number): [number, number] => [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)], C = [P(-5.5, -1.3), P(5.5, -1.3), P(5.5, 1.3), P(-5.5, 1.3)]; return C.map((p, i): [number, number, number, number, number] => [...p, ...C[(i + 1) % 4], 3.1]) })
