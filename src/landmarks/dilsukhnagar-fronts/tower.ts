import type { Landmark } from '..'
import type { Ground } from '../../core/ground'
import type { Mesher } from '../../core/mesh'
import { PATTERN, BUCKET } from '../../core/mesh'
import { L } from './looks'
/**
 * The TV Tower at Moosarambagh, Doordarshan's, on the air since 1977. Known: its base (OpenStreetMap way 629998450, 29 by 29 m, tagged as a lattice tower), 150 m high, of iron, on four legs without guy wires, put up
 * storey by storey (Telangana Today, 4 August 2026). guess: how its width shrinks with the height, the bracing, the red and white bands, the platforms, the aerials and the fence.
 */
type V3 = [number, number, number]
const at: [number, number] = [13816.9, 7577], TURN = Math.atan2(10.9, 27.4), TOP = 150, MAST = 122, N = 18
const RED = { col: 0xb5392c, rough: .6, metal: .3, age: .45 }, WHITE = { col: 0xe3e1d8, rough: .6, metal: .3, age: .45 }, DARK = { col: 0x3b3e40, rough: .6, metal: .5, age: .4 }
/** Half the width at a height. */
const half = (h: number) => { const t = Math.min(1, h / MAST); return 1.25 + 12.85 * (1 - t) ** 2.35 }
/** Heights of the storeys: tall ones below, low ones above. */
const FLOOR = Array.from({ length: N + 1 }, (_, i) => MAST * (1 - (1 - i / N) ** 1.35))
const C = Math.cos(TURN), S = Math.sin(TURN), P = (x: number, h: number, z: number): V3 => [x * C - z * S, h, x * S + z * C]
const leg = (k: number, h: number): V3 => { const w = half(h); return P(k === 0 || k === 3 ? -w : w, h, k < 2 ? -w : w) }
const mid = (a: V3, b: V3, t = .5): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const foot = (g: Ground, y: number) => Math.max(...[0, 1, 2, 3].map(k => { const p = leg(k, 0); return g.base(at[0] + p[0], at[1] + p[2]) })) - y
function frame(m: Mesher, y0: number, far: boolean) {
  const up = (p: V3): V3 => [p[0], p[1] + y0, p[2]], bar = (a: V3, b: V3, r: number, n = 4) => m.bar(up(a), up(b), r, r, n), F = far ? FLOOR.filter((_, i) => i % 2 === 0) : FLOOR
  for (let i = 0; i + 1 < F.length; i++) {
    const h = F[i], t = F[i + 1], w = half(h), r = far ? .16 + w * .02 : .07 + w * .014; m.look((far ? i : i >> 1) % 2 ? WHITE : RED)
    for (let k = 0; k < 4; k++) {
      const a = leg(k, h), b = leg((k + 1) % 4, h), c = leg(k, t), d = leg((k + 1) % 4, t); bar(a, c, r * 1.7, far ? 3 : 4); bar(c, d, r * .8, far ? 3 : 4); bar(a, d, r * .75, 3); bar(b, c, r * .75, 3)
      if (!far && w > 2.6) { const x = mid(mid(a, d), mid(b, c)), l = mid(a, c), q = mid(b, d); bar(l, x, r * .45, 3); bar(x, q, r * .45, 3); bar(mid(a, d, .25), mid(a, c, .25), r * .4, 3); bar(mid(b, c, .25), mid(b, d, .25), r * .4, 3); bar(mid(c, b, .25), mid(c, a, .25), r * .4, 3); bar(mid(d, a, .25), mid(d, b, .25), r * .4, 3) }
    }
    if (!far) { bar(leg(0, t), leg(2, t), r * .5, 3); bar(leg(1, t), leg(3, t), r * .5, 3) }
  }
  // The aerial mast: a slim square lattice, then the rods.
  const J = far ? 3 : 10; for (let i = 0; i < J; i++) { const h = MAST + (TOP - 8 - MAST) * i / J, t = MAST + (TOP - 8 - MAST) * (i + 1) / J, q = .62; m.look(i % 2 ? WHITE : RED); for (let k = 0; k < 4; k++) { const f = (n: number, e: number) => P(n === 0 || n === 3 ? -q : q, e, n < 2 ? -q : q), a = f(k, h), c = f(k, t), d = f((k + 1) % 4, t); bar(a, c, far ? .12 : .06, 3); bar(a, d, far ? .08 : .035, 3); if (!far) bar(c, d, .035, 3) } }
  m.look(RED).bar(up(P(0, TOP - 8, 0)), up(P(0, TOP, 0)), .2, .06, far ? 4 : 8)
}
export const tower: Landmark = {
  id: 'malakpet-tv-tower', name: 'TV Tower', at, r: 22, reach: 420, closeReach: 90,
  far(m, c, y) { frame(m, foot(c.ground, y), true) },
  near(m, c, y) {
    const y0 = foot(c.ground, y), up = (p: V3): V3 => [p[0], p[1] + y0, p[2]]; frame(m, y0, false)
    for (let k = 0; k < 4; k++) { const p = leg(k, 0); m.look(L.ledge).box(p[0], y0 - 1.6, p[2], 2.2, 2.1, 2.2, 'b') }
    // Platforms with rails, panels of aerials on each face, two dishes, the ladder in a corner, red lamps.
    for (const h of [FLOOR[8], FLOOR[13], MAST]) { const w = half(h) + .9; m.look(DARK); m.quad(up(P(-w, h, w)), up(P(w, h, w)), up(P(w, h, -w)), up(P(-w, h, -w))).quad(up(P(-w, h, -w)), up(P(w, h, -w)), up(P(w, h, w)), up(P(-w, h, w))); for (let k = 0; k < 4; k++) { const f = (n: number, e: number): V3 => P(n === 0 || n === 3 ? -w : w, e, n < 2 ? -w : w); for (const e of [.55, 1.1]) m.bar(up(f(k, h + e)), up(f((k + 1) % 4, h + e)), .03, .03, 3); for (let i = 0; i < 4; i++) m.bar(up(mid(f(k, h), f((k + 1) % 4, h), i / 4)), up(mid(f(k, h + 1.1), f((k + 1) % 4, h + 1.1), i / 4)), .03, .03, 3) } m.look({ col: 0xd8301f, glow: 1.2, rough: .4 }); for (const e of [-1, 1]) { const p = up(P(e * w, h + 1.2, e * w)); m.lathe(p[0], p[1], p[2], [[.14, 0], [.16, .15], [0, .3]], 8) } }
    m.look({ col: 0xc9ccca, rough: .5, age: .3 }); for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) { const h = MAST + 1.6 + i * 2.9, a = k * Math.PI / 2, x = Math.cos(a) * .95, z = Math.sin(a) * .95, p = up(P(x, h, z)); m.push().move(p[0], p[1], p[2]).turn(TURN * 180 / Math.PI + k * 90).box(0, 0, 0, .3, 2.2, 1, '').pop() }
    m.look(WHITE); for (const [k, h, r] of [[0, FLOOR[8] + 2.6, 1.3], [2, FLOOR[13] + 2.2, .9]] as const) { const w = half(h) + .6, a = up(P(k ? w : -w, h, 0)), b = up(P(k ? w + .5 : -w - .5, h, 0)); m.bar(a, b, .12, r, 14, true) }
    m.look(DARK); for (const e of [-.22, .22]) for (let i = 0; i < N; i++) { const f = (h: number) => { const w = half(h); return up(P(-w + .5 + e, h, -w + .3)) }; m.bar(f(FLOOR[i]), f(FLOOR[i + 1]), .025, .025, 3) }
    m.look({ col: 0xd8301f, glow: 1.4, rough: .4 }); m.lathe(0, y0 + TOP, 0, [[.16, 0], [.2, .2], [0, .42]], 8)
  },
  close(m, c, y) {
    // Wire fence round the foot, 2 m high, on posts.
    const w = 15.1, Q: V3[] = [P(-w, 0, -w), P(w, 0, -w), P(w, 0, w), P(-w, 0, w)], n = 11; for (let k = 0; k < 4; k++) for (let i = 0; i < n; i++) {
      const a = mid(Q[k], Q[(k + 1) % 4], i / n), b = mid(Q[k], Q[(k + 1) % 4], (i + 1) / n), ya = c.ground.base(at[0] + a[0], at[1] + a[2]) - y, yb = c.ground.base(at[0] + b[0], at[1] + b[2]) - y; m.look(L.ledge).box(a[0], ya - .4, a[2], .14, 2.5, .14, 'b'); if (k === 2 && i === 5) continue
      m.look({ tex: PATTERN.chain, pitch: .07, fill: .16, col: 0x8a9092, rough: .6 }, BUCKET.CUT); const l = Math.hypot(b[0] - a[0], b[2] - a[2]); m.quad([a[0], ya, a[2]], [b[0], yb, b[2]], [b[0], yb + 2, b[2]], [a[0], ya + 2, a[2]], 0, 0, l, 2).quad([b[0], yb, b[2]], [a[0], ya, a[2]], [a[0], ya + 2, a[2]], [b[0], yb + 2, b[2]], 0, 0, l, 2)
    }
  },
  solids(s, c) { for (let k = 0; k < 4; k++) { const p = leg(k, 0), x = at[0] + p[0], z = at[1] + p[2], y = c.ground.base(x, z); s.addWall(x - 1.1, z - 1.1, x + 1.1, z + 1.1, y - 1, y + 9); s.addWall(x - 1.1, z + 1.1, x + 1.1, z - 1.1, y - 1, y + 9) } },
}
