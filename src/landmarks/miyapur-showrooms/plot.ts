// The empty plot of dug red earth between the blue shed and the yard of Good Vibes, behind a low fence of blue and faded sheets. Aerial pictures, December 2026.
// The real plot lies lower than the street. The ground of the game is not dug: the earth lies on it in low heaps. guess: number, place and height of the heaps, what stands in the yard.
import type { Look, Mesher } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { AT, fence, lay, paint, sheet, SLAB, STEEL, type P2 } from './kit.ts'

const NE: P2 = [-1777.9, -6442.7], NW: P2 = [-1801.2, -6443.2], SW: P2 = [-1798.3, -6398], SE: P2 = [-1774.7, -6398.1]
/** x, z, radius, height */
const HEAPS = [[-1781.5, -6411, 5.5, 1.5], [-1788, -6404.5, 6, 1.9], [-1794.6, -6409, 4, 0.8], [-1784, -6424, 5, 0.7], [-1792, -6421.5, 4.5, 0.55], [-1796.4, -6431, 3.4, 0.6], [-1786, -6434.5, 4, 0.35]] as const
const heap = (x: number, z: number) => { let h = 0; for (const [a, b, r, t] of HEAPS) { const d = Math.hypot(x - a, z - b) / r; if (d < 1) h += t * (1 - d * d) ** 2 * (1 + 0.18 * Math.sin(x * 2.1 + z * 1.3)) } return h + 0.05 + 0.04 * Math.max(0, Math.sin(x * 0.9) * Math.sin(z * 0.7 + x * 0.3)) }
/** Pale where it is dry and driven on, brown and damp in the hollows and along the shed. */
const tone = (x: number, z: number) => { const n = Math.sin(x * 0.42 + z * 0.13) * Math.sin(z * 0.31 - x * 0.17) + 0.5 * Math.sin(x * 1.1 - z * 0.8), d = Math.max(0, 1 + (x + 1782) / 4), k = Math.min(1, Math.max(0, 0.72 + 0.22 * n + 0.12 * Math.min(1, heap(x, z)) - 0.35 * d)), f = (a: number, b: number) => Math.round(a + (b - a) * k); return f(0x5c, 0xb8) << 16 | f(0x48, 0x76) << 8 | f(0x3b, 0x56) }
export function earth(m: Mesher, c: Ctx, y: number) {
  const nu = 20, nv = 32, id: number[] = [], P = (u: number, v: number) => [(NE[0] * (1 - u) + NW[0] * u) * (1 - v) + (SE[0] * (1 - u) + SW[0] * u) * v, (NE[1] * (1 - u) + NW[1] * u) * (1 - v) + (SE[1] * (1 - u) + SW[1] * u) * v], H = (x: number, z: number) => c.ground.base(x, z) + heap(x, z)
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const edge = i === 0 || j === 0 || i === nu || j === nv, [x, z] = P(i / nu, j / nv), h = edge ? c.ground.base(x, z) + 0.012 : H(x, z), e = 0.5, t = tone(x, z); m.look({ tex: TEX.soil_red, col: t, rough: 1, age: 0.2 }); id.push(m.v(x - AT[0], h - y, z - AT[1], H(x - e, z) - H(x + e, z), 2 * e, H(x, z - e) - H(x, z + e), x, z)) }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = id[j * (nu + 1) + i], b = a + 1, d = a + nu + 1, e = d + 1; m.tri(a, b, e).tri(a, e, d) }
}
/** Darker, damp earth along the foot of the shed, pale rubble at the open front. */
export function dirt(m: Mesher, c: Ctx, y: number) {
  const wet: Look = { tex: TEX.soil_red, col: 0x5a463b, rough: 1, age: 0.3 }; lay(m, c, y, [[-1778.1, -6438], [-1780.4, -6437], [-1777.6, -6402], [-1775.2, -6401.6]], 2, 14, 0.115, () => wet)
  const stone: Look = { tex: TEX.stone_rubble, rough: 0.92, age: 0.4 }; lay(m, c, y, [[-1793, -6443.1], [-1800.8, -6443.2], [-1800.2, -6438.4], [-1795.5, -6440]], 5, 3, 0.1, () => stone)
  for (let i = 0; i < 26; i++) { const r = (k: number) => Math.abs(Math.sin(i * 12.9 + k * 78.2) * 43758.5) % 1, x = -1794.5 - r(1) * 5.8, z = -6442.8 + r(2) * 3.6, s = 0.14 + r(3) * 0.3; m.look({ tex: TEX.stone_rubble, col: i % 3 ? 0xc9c4ba : 0x9b8a7c, rough: 0.92, age: 0.3 }); m.push().move(x - AT[0], c.ground.base(x, z) - y + 0.08, z - AT[1]).turn(r(4) * 90).tilt(r(5) * 30 - 15); m.box(0, -0.05, 0, s * 1.4, s * 0.8, s); m.pop() }
}
const F0: P2 = [-1801.9, -6443.2], F1: P2 = [-1798.9, -6398]
/** Sheets of 1.1 m on steel posts, no two of one colour beside each other for long. */
export const boards = (far: boolean) => (m: Mesher, c: Ctx, y: number) => {
  const L = Math.hypot(F1[0] - F0[0], F1[1] - F0[1]), u = (F1[0] - F0[0]) / L, w = (F1[1] - F0[1]) / L, n = far ? 4 : 41, C = [0x7fa9c4, 0xc3c9cb, 0x6f9dbd, 0xb4bcc0, 0x86aec6, 0x9fb4c0]
  for (let i = 0; i < n; i++) { const a = [F0[0] + u * L * i / n, F0[1] + w * L * i / n], b = [F0[0] + u * L * (i + 1) / n, F0[1] + w * L * (i + 1) / n], g = c.ground.base(a[0], a[1]) - y, e = c.ground.base(b[0], b[1]) - y, h = 2.15 + (far ? 0 : (i * 7 % 5) * 0.03), A = [a[0] - AT[0], a[1] - AT[1]], Q = [b[0] - AT[0], b[1] - AT[1]]
    m.look(sheet(far ? 0x93b0c2 : C[(i * 5 + (i >> 2)) % 6], 0.65)).quad([A[0], g - 0.1, A[1]], [Q[0], e - 0.1, Q[1]], [Q[0], e + h, Q[1]], [A[0], g + h, A[1]]).quad([Q[0], e - 0.1, Q[1]], [A[0], g - 0.1, A[1]], [A[0], g + h, A[1]], [Q[0], e + h, Q[1]]); if (!far && i % 2 === 0) { m.look(STEEL); m.box(A[0] + 0.07, g - 0.2, A[1], 0.06, h + 0.25, 0.06) } }
}
/** The yard behind the fence: two old containers and a flat shed along it, a white sloping sheet roof against the side of Good Vibes. */
const BOX = [[-1804.6, -6431.5, 2.44, 6.06, 2.6, 0x4d5a5e], [-1804.2, -6424.4, 2.44, 6.06, 2.6, 0x6d5148], [-1803.6, -6413.5, 3.6, 11, 2.5, 0x5e6163]] as const, TURN = 3.8
const ROOF: { p: P2; h: number }[] = [{ p: [-1810.6, -6436.2], h: 3.4 }, { p: [-1817.7, -6436.4], h: 4.9 }, { p: [-1816.7, -6419.5], h: 5.3 }, { p: [-1811.2, -6420], h: 4.1 }]
export const yard = (far: boolean) => (m: Mesher, c: Ctx, y: number) => {
  for (const [x, z, w, d, h, col] of BOX) { const g = c.ground.base(x, z) - y; m.push().move(x - AT[0], g, z - AT[1]).turn(-TURN); m.look(sheet(col, 0.8)).box(0, -0.3, 0, w, h + 0.3, d, 'bt'); m.look(sheet(0x9a9c9a, 0.8)).box(0, h, 0, w + 0.1, 0.08, d + 0.1, ''); if (!far && d < 7) { m.look(paint(0x2e3336, 0.7)); for (const q of [-0.6, 0.6]) m.box(q, 0.1, -d / 2 - 0.02, 0.05, h - 0.3, 0.05, ''); for (const q of [-0.3, 0.3]) m.bar([q, 0.15, -d / 2 - 0.06], [q, h - 0.2, -d / 2 - 0.06], 0.025, 0.025, 4) } m.pop() }
  const q = ROOF.map(r => [r.p[0] - AT[0], c.ground.base(...r.p) - y + r.h, r.p[1] - AT[1]] as const); m.look(sheet(0xe4e7e7, 0.35)).quad(q[1], q[2], q[3], q[0]); m.look(sheet(0xb6baba, 0.5)).quad(q[0], q[3], q[2], q[1]); if (far) return
  m.look(paint(0xd9dcdb, 0.5)); for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; m.bar([a[0], a[1] - 0.09, a[2]], [b[0], b[1] - 0.09, b[2]], 0.09, 0.09, 4) } m.look(STEEL); for (const a of q) m.bar([a[0], a[1] - 0.1, a[2]], [a[0], c.ground.base(a[0] + AT[0], a[2] + AT[1]) - y - 0.2, a[2]], 0.06, 0.06, 6); m.look(SLAB); lay(m, c, y, [[-1807, -6439.5], [-1817.6, -6440], [-1816.9, -6420], [-1807, -6420]], 3, 5, 0.04, (i, j) => ({ ...SLAB, col: 0xb0a99e + ((i * 3 + j) % 3) * 0x050505 }))
}
export const solids = (s: Ctx['solids'], c: Ctx) => {
  fence(s, c, [F0, F1], 2.2, false); const a = TURN * Math.PI / 180
  for (const [x, z, w, d, h] of BOX) fence(s, c, [[w, d], [-w, d], [-w, -d], [w, -d]].map(([p, q]): P2 => [x + (p * Math.cos(a) + q * Math.sin(a)) / 2, z + (q * Math.cos(a) - p * Math.sin(a)) / 2]), h)
  for (const r of ROOF) { const g = c.ground.base(...r.p); s.addCircle(r.p[0], r.p[1], 0.08, g - 0.3, g + r.h) } for (const [x, z, r, h] of HEAPS) if (h > 0.5) { const g = c.ground.base(x, z); s.addCircle(x, z, r * 0.55, g - 0.3, g + h) }
}
