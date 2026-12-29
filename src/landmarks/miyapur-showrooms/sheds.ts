// The tile showroom with its low white hall behind, and the long narrow shed of blue sheets west of it. Aerial pictures, December 2026, and street pictures of April 2026.
import type { Mesher } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { AT, B, block, DARK, fence, lay, on, paint, sheet, SLAB, slope, spot, STEEL, text, WHITE, type Front, type P2 } from './kit.ts'

export const TILES: Front = { a: [-1730.45, -6443.0], b: [-1756.45, -6442.4] }
const D = 37.6, /** the grey house at the east end of the front */ A = 6.5, /** eave and ridge of the hall. guess: the ridge */ E = 3.7, R = 5.1
export const tiles = (far: boolean) => (m: Mesher, c: Ctx, y: number) => on(m, TILES, c, y, L => {
  const x = (A + L) / 2, roof = sheet(0xdfe3e4, 0.35)
  m.look(WHITE); m.quad([L, -1, -0.2], [L, -1, -13], [L, E, -13], [L, E, -0.2]); m.look(sheet(0xa9adae, 0.55)).quad([L, -1, -13], [L, -1, -D], [L, E, -D], [L, E, -13]); m.look(sheet(0xb9bcbc, 0.55)).quad([A, -1, -D], [A, -1, 0], [A, E, 0], [A, E, -D]).quad([L, -1, -D], [A, -1, -D], [A, E, -D], [L, E, -D])
  { const v = [[L, E, -D], [A, E, -D], [x, R, -D]].map(p => m.v(p[0], p[1], p[2], 0, 0, -1, p[0], p[1])); m.tri(v[0], v[1], v[2]); m.look(WHITE); const w = [[A, E, -0.9], [L, E, -0.9], [x, R, -0.9]].map(p => m.v(p[0], p[1], p[2], 0, 0, 1, p[0], p[1])); m.tri(w[0], w[1], w[2]) }
  m.look(roof); slope(m, A - 0.35, E - 0.05, x, R, -D - 0.3, -0.6); slope(m, x, R, L + 0.35, E - 0.05, -D - 0.3, -0.6)
  // The house at the east end: plain below, a dark band above, flat roof.
  m.look({ ...WHITE, col: 0xc6c2ba, age: 0.7 }); B(m, 0, A, -1, 2.5, -9, 0, 'bt'); m.look(paint(0x55585a, 0.6, 0.4)); B(m, -0.05, A, 2.5, 3.95, -9, 0.12, far ? 'b' : ''); if (far) { m.look(paint(0xecedea)); B(m, A, L, 2.55, 3.95, -0.4, 0.3, ''); m.look(DARK); m.quad([A, 0, -0.35], [L, 0, -0.35], [L, 2.55, -0.35], [A, 2.55, -0.35]); return }
  // Boards over the whole front: white with the name, and a higher coloured one at the west end.
  const s = 18.6; m.look(paint(0xeeefec, 0.5, 0.3)); B(m, A, s, 2.7, 3.95, -0.5, 0.3, ''); m.look(paint(0xb9a184, 0.5, 0.4)); B(m, s, L, 3.55, 4.35, -0.5, 0.34, ''); m.look(paint(0xd07a3e, 0.5, 0.3)); B(m, s, L, 3.1, 3.55, -0.5, 0.34, 't'); m.look(paint(0x5f83a0, 0.5, 0.3)); B(m, s, L, 2.6, 3.1, -0.5, 0.34, 't')
  m.look(paint(0x2f6f8f, 0.5)); B(m, A + 0.1, s - 0.1, 2.58, 2.7, -0.5, 0.26, ''); m.look(STEEL); for (let i = 0; i < 6; i++) m.bar([s + 0.6 + i * 1.4, 4.3, -0.45], [s + 0.6 + i * 1.4, 3.6, -1.6], 0.03, 0.03, 4)
  // Glass below, 1.4 m back under them, on a brick plinth with a white sill; a door at its east end.
  const z = -1.4, d = A + 3.2; m.look(paint(0x3a3d3f, 0.8)); m.quad([A, 2.65, z], [L, 2.65, z], [L, 2.6, 0.2], [A, 2.6, 0.2]); m.quad([L - 0.03, -0.5, z], [L - 0.03, -0.5, 0], [L - 0.03, 2.65, 0], [L - 0.03, 2.65, z]).quad([A + 0.03, -0.5, 0], [A + 0.03, -0.5, z], [A + 0.03, 2.65, z], [A + 0.03, 2.65, 0]); m.look({ tex: TEX.granite_clad, col: 0x8e8b86, rough: 0.6, age: 0.5 }); B(m, A, L, -0.8, 0.38, z - 0.1, 0.05)
  m.look(DARK).quad([A, -0.3, z - 0.05], [L, -0.3, z - 0.05], [L, 2.65, z - 0.05], [A, 2.65, z - 0.05]); m.glass(0x33414a, 0.35, 0.85, 7, { joints: 0 }).quad([d, 0.75, z], [L - 0.1, 0.75, z], [L - 0.1, 2.62, z], [d, 2.62, z], 0, 0, 6, 1); m.glass(0x33414a, 0.3, 0.9, 3, { joints: 0 }).quad([A + 0.3, 0.4, z], [d - 0.3, 0.4, z], [d - 0.3, 2.62, z], [A + 0.3, 2.62, z], 0, 0, 2, 1); m.look(paint(0x26292b, 0.4)); for (let i = 0; i <= 9; i++) B(m, d + (L - d - 0.1) * i / 9 - 0.035, d + (L - d - 0.1) * i / 9 + 0.035, 0.7, 2.65, z, z + 0.07, 'btn'); for (const q of [A + 0.3, (A + d) / 2, d - 0.3]) B(m, q - 0.04, q + 0.04, 0.38, 2.65, z, z + 0.08, 'btn')
  m.look({ tex: TEX.brick, rough: 0.9, age: 0.4 }); B(m, d, L, 0.1, 0.62, z + 0.05, 0.1); m.look(WHITE); B(m, d - 0.05, L + 0.05, 0.62, 0.74, z + 0.02, 0.16, ''); m.look(SLAB); for (let i = 0; i < 3; i++) B(m, A + 0.2, d, -0.6, 0.26 - i * 0.13, 0.05 + i * 0.3, 0.35 + i * 0.3)
  // Tiles on show leaning in the window, pots on the sill.
  const T = [0xc9b79a, 0x7b8a91, 0xd9d5cc, 0x9a6a4a, 0xb9c2c0, 0x5c5148]; for (let i = 0; i < 12; i++) { m.look({ col: T[i * 5 % 6], rough: 0.25, age: 0.05 }); const q = d + 0.8 + i * (L - d - 1.6) / 11; m.quad([q - 0.45, 0.78, z + 0.06], [q + 0.45, 0.78, z + 0.06], [q + 0.45, 1.68, z + 0.02], [q - 0.45, 1.68, z + 0.02]) }
  for (let i = 0; i < 6; i++) { const q = d + 1.2 + i * 2.6; m.look(paint(0xa4553a, 0.8)); m.bar([q, 0.74, -0.03], [q, 0.98, -0.03], 0.09, 0.13, 7); m.look(paint(0x41693a, 0.85)); m.lathe(q, 0.96, -0.03, [[0.05, 0], [0.2, 0.12], [0.16, 0.3], [0, 0.42]], 6) }
  // Windows of the house, seams and a ridge on the roof.
  m.look(DARK); for (const q of [1.5, 2.3]) m.quad([q, 1.1, 0.012], [q + 0.4, 1.1, 0.012], [q + 0.4, 1.75, 0.012], [q, 1.75, 0.012]); m.look(paint(0x6b7173, 0.5)); m.quad([4.1, 0, 0.012], [5.2, 0, 0.012], [5.2, 2.1, 0.012], [4.1, 2.1, 0.012]); m.look(sheet(0xeef0f0, 0.2)); for (const u of [-1, 1]) { const w = x + u * (L - A) / 4, h = (E + R) / 2 + 0.01; m.look(paint(0xf0f1ef, 0.5, 0.2)); B(m, w - 0.12, w + 0.12, h - 0.04, h + 0.05, -D - 0.2, -0.7) } B(m, x - 0.2, x + 0.2, R - 0.05, R + 0.05, -D - 0.3, -0.6)
  text(m, { col: 0x4a4e50, rough: 0.6, age: 0.1, glow: 0.25 }, 'Tiles Studio', A + 4.6, 3.06, 0.31, 0.62, 6.6, { d: 0.04 }); text(m, { col: 0x5c6063, rough: 0.6, age: 0.1 }, 'WALL AND FLOOR TILES', A + 9.8, 2.92, 0.305, 0.2, 2.4); text(m, { col: 0x3a3029, rough: 0.6, age: 0.1 }, 'TILES  BATHROOMS  KITCHENS', (s + L) / 2, 3.76, 0.345, 0.34, 6.4); text(m, { col: 0xd5d8d8, rough: 0.6, age: 0.1 }, 'OFFICE', 3.2, 3.02, 0.125, 0.4, 2.6)
})
/** Chequered paving from the showroom to the lane. */
export const paving = (m: Mesher, c: Ctx, y: number) => lay(m, c, y, [spot(TILES, 10.4, 0.15), spot(TILES, 26, 0.15), spot(TILES, 26, 2.2), spot(TILES, 10.4, 2.2)], 26, 4, 0.045, (i, j) => ({ tex: TEX.ceramic_tile, col: (i + j) % 2 ? 0x6d6a66 : 0xcfccc4, rough: 0.7, age: 0.6 }))

/** Corners in the order a walk round it from the north-east takes: the lane of the map keeps its width, so the shed stands 3 m further west than in the pictures. */
export const BLUE: P2[] = [[-1768.2, -6442.3], [-1777.4, -6441.8], [-1774.2, -6398.4], [-1768.2, -6398.8]]
const HI = 3.6, LO = 3.05, SKY = 0x6fb0d4, NAVY = 0x3a6f94
export const blue = (far: boolean) => (m: Mesher, c: Ctx, y: number) => {
  const H = [HI, LO, LO, HI], g = Math.min(...BLUE.map(p => c.ground.base(...p))) - y, top = c.ground.base(-1773, -6430) - y, P = (i: number, t: number, h: number, o = 0) => { const a = BLUE[i], b = BLUE[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = (b[0] - a[0]) / L, w = (b[1] - a[1]) / L; return [a[0] + u * L * t - w * o - AT[0], h, a[1] + w * L * t + u * o - AT[1]] as const }
  for (let i = 0; i < 4; i++) for (const [t0, t1, col] of i === 1 ? [[0, 0.24, SKY], [0.24, 1, NAVY]] : [[0, 1, i ? 0x5e86a0 : SKY]]) { const h = (t: number) => top + H[i] + (H[(i + 1) % 4] - H[i]) * t; m.look(sheet(col, 0.45)).quad(P(i, t0, top + 0.55), P(i, t1, top + 0.55), P(i, t1, h(t1)), P(i, t0, h(t0))); m.look({ tex: TEX.brick, rough: 0.9, age: 0.7 }).quad(P(i, t0, g - 0.6, 0.06), P(i, t1, g - 0.6, 0.06), P(i, t1, top + 0.58, 0.06), P(i, t0, top + 0.58, 0.06)) }
  const Q = (i: number, o: number, e: number) => { const p = BLUE[i]; return [p[0] + o - AT[0], top + H[i] + 0.04, p[1] + e - AT[1]] as const }; m.look(sheet(0x6289a0, 0.5)).quad(Q(1, -0.3, -0.35), Q(2, -0.3, 0.3), Q(3, 0.2, 0.3), Q(0, 0.2, -0.35)); if (far) return
  m.look(paint(0x86a3b3, 0.6, 0.5)); for (const [i, n] of [[0, 1], [1, 8]] as const) for (let k = 0; k < n; k++) { const a = P(i, k / n, top + H[i] - 0.08, 0.3), b = P(i, (k + 1) / n, top + H[i] + (H[i + 1] - H[i]) * (k + 1) / n - 0.08, 0.3); m.bar(a, b, 0.05, 0.05, 4) }
  // Laps of the sheets, a patch of another blue, the gate on the lane's side.
  m.look(paint(0x2f5b7b, 0.6, 0.5)); for (let k = 1; k < 14; k++) m.quad(P(1, k / 14 - 0.0012, top + 0.6, 0.012), P(1, k / 14 + 0.0012, top + 0.6, 0.012), P(1, k / 14 + 0.0012, top + LO - 0.02, 0.012), P(1, k / 14 - 0.0012, top + LO - 0.02, 0.012)); m.look(sheet(0x8fc0da, 0.7)).quad(P(1, 0.43, top + 0.7, 0.02), P(1, 0.49, top + 0.7, 0.02), P(1, 0.49, top + 2.7, 0.02), P(1, 0.43, top + 2.7, 0.02))
  m.look(sheet(0x3b5f78, 0.6)).quad(P(0, 0.2, top + 0.05, 0.08), P(0, 0.62, top + 0.05, 0.08), P(0, 0.62, top + 2.7, 0.08), P(0, 0.2, top + 2.7, 0.08)); m.look(STEEL); for (const t of [0.19, 0.41, 0.63]) m.bar(P(0, t, top - 0.2, 0.12), P(0, t, top + 2.8, 0.12), 0.05, 0.05, 5); m.bar(P(0, 0.18, top + 2.78, 0.12), P(0, 0.64, top + 2.78, 0.12), 0.05, 0.05, 5)
}
export const solids = (s: Ctx['solids'], c: Ctx) => { fence(s, c, block(TILES, D), 4); fence(s, c, BLUE, 3.4) }
