// The dark house of Good Vibes Liquors with its restaurant and the blue sheet roof on top, the low showroom of Kajaria, and the bronze front of the hospital between Kajaria and Canara Bank.
// Aerial pictures, December 2026 (heights +-1 m); storeys and boards also from street pictures of April 2026. guess: backs, eastern windows, what stands on the roofs beyond what the picture shows.
import type { Look, Mesher } from '../../core/mesh.ts'
import type { Ctx } from '../../core/types.ts'
import { TEX } from '../../core/texindex.ts'
import { B, block, DARK, fence, GREY, lay, on, paint, sheet, SLAB, slope, spot, STEEL, text, WHITE, type Front } from './kit.ts'

export const VIBES: Front = { a: [-1819.9, -6434.9], b: [-1835.7, -6434.1] }
const VD = 36.5, FLAT = 16.3, TOP = 16.95, COAL: Look = { tex: TEX.acp_panel, col: 0x4a4a48, rough: 0.5, age: 0.4 }, RUST: Look = { tex: TEX.acp_panel, col: 0x4e2f27, rough: 0.55, age: 0.35 }, ASH: Look = { tex: TEX.plaster_stained, col: 0x7b776f, rough: 0.9, age: 0.7 }, SAND: Look = { tex: TEX.plaster_stained, col: 0x9d9184, rough: 0.9, age: 0.6 }
/** Shell: side and back walls, flat roof with its parapet, the blue roof on posts. */
export const vibes = (far: boolean) => (m: Mesher, c: Ctx, y: number) => on(m, VIBES, c, y, L => {
  m.look(ASH); m.quad([0, -1.2, -VD], [0, -1.2, 0], [0, TOP, 0], [0, TOP, -VD]).quad([L, -1.2, 0], [L, -1.2, -VD], [L, TOP, -VD], [L, TOP, 0]).quad([L, -1.2, -VD], [0, -1.2, -VD], [0, TOP, -VD], [L, TOP, -VD]); m.look({ ...SLAB, col: 0xcfcac0 }).quad([0, FLAT, 0], [L, FLAT, 0], [L, FLAT, -VD], [0, FLAT, -VD])
  m.look(sheet(0x2b6da6, 0.3)); slope(m, 0.6, 19.2, L + 0.1, 19.75, -28, -7); m.look(sheet(0x4c7f9f, 0.4)).quad([0.6, 19.17, -7], [0.6, 19.17, -28], [L + 0.1, 19.72, -28], [L + 0.1, 19.72, -7]); m.look(GREY); B(m, 10.1, 15.4, FLAT, 19.35, -8.8, -2.6); B(m, 9.7, 15.7, 19.35, 19.6, -9.2, -2.1, '')
  if (far) { m.look(DARK); m.quad([0, -0.5, 0], [L, -0.5, 0], [L, TOP, 0], [0, TOP, 0]); m.look(COAL); for (const [a, b] of [[2.2, 3.5], [8.3, 9.4], [14.8, TOP]]) B(m, 0, L, a, b, 0, 0.3, ''); m.look(ASH); B(m, 0, 1.7, 0, TOP, 0, 0.35); m.look(RUST); B(m, 11.7, L, 3.6, 14.7, 0, 0.45, ''); m.look(paint(0xd8d5cd)); B(m, 1.75, 11.5, 4.8, 6.3, 0, 0.4, ''); return }
  // Parapet, upstand inside, posts and rails under the blue roof, tanks.
  m.look(ASH); for (const [a, b, d, e] of [[0, 0.15, -VD, 0], [L - 0.15, L, -VD, 0], [0, L, -VD, -VD + 0.15], [0, L, -0.15, 0]]) B(m, a, b, FLAT, TOP, d, e); m.look(STEEL); for (const z of [-7.2, -14, -21, -27.8]) { for (const x of [0.8, 5.6, 10.4, L - 0.2]) m.bar([x, FLAT, z], [x, 19.15 + (x - 0.6) * 0.036, z], 0.05, 0.05, 5); m.bar([0.7, 19.1, z], [L, 19.63, z], 0.05, 0.05, 4) } m.look(paint(0x23382f, 0.8)); m.quad([0.8, FLAT, -7.4], [10, FLAT, -7.4], [10, 18.6, -7.4], [0.8, 18.6, -7.4])
  m.look(paint(0x1d1f21, 0.5)); for (const [x, z] of [[3, -31], [4.9, -31], [3, -33]]) m.bar([x, FLAT + 0.4, z], [x, FLAT + 2, z], 0.7, 0.65, 12, true); m.look(DARK); m.quad([11, 17.4, -2.585], [12, 17.4, -2.585], [12, 18.4, -2.585], [11, 18.4, -2.585]); m.look(sheet(0x3f8f94, 0.5)).quad([10.2, 18.1, -1.6], [14.8, 18.1, -1.6], [14.8, 18.7, -2.6], [10.2, 18.7, -2.6])
})
/** The front: five storeys between a grey pier in the east and a rust-red frame round the stair in the west. */
export const face = (m: Mesher, c: Ctx, y: number) => on(m, VIBES, c, y, L => {
  const E = 1.7, W = 11.6, glass = (x0: number, x1: number, a: number, b: number, z: number, s: number, lit: number, bays: number) => m.glass(0x20282c, 0.45, lit, s, { joints: 2 }).quad([x0, a, z], [x1, a, z], [x1, b, z], [x0, b, z], 0, 0, bays, 1)
  m.look(ASH); B(m, 0, E, -1.2, TOP, 0, 0.4); m.look(COAL); B(m, 0.02, E - 0.02, 13, TOP, 0.4, 0.44, '')
  // Shop floor: set back in the dark, the name in white letters on a black band.
  m.look(DARK); m.quad([E, -0.5, -2.2], [L, -0.5, -2.2], [L, 2.4, -2.2], [E, 2.4, -2.2]).quad([E, 2.2, -2.2], [L, 2.2, -2.2], [L, 2.2, 0.4], [E, 2.2, 0.4]).quad([L - 0.02, -0.5, -2.2], [L - 0.02, -0.5, 0.3], [L - 0.02, 2.3, 0.3], [L - 0.02, 2.3, -2.2]); glass(E + 0.4, 6.8, 0.75, 2.15, -2.15, 21, 1, 4); glass(7.4, W - 0.2, 0.75, 2.15, -2.15, 22, 1, 3); m.look(SLAB); B(m, E, L, -1, 0.72, -2.2, 0.3)
  m.look(paint(0x17191b, 0.4, 0.2)); B(m, E, L, 2.2, 3.4, -0.4, 0.42, ''); m.look(paint(0x9fa2a1, 0.5)); B(m, W + 0.5, L - 0.4, 1.7, 3.05, 0.42, 0.56, ''); m.look(paint(0x5f6463, 0.8)); for (const x of [E + 0.2, 7.1, W + 0.1]) B(m, x - 0.16, x + 0.16, 0, 2.3, -0.1, 0.22, 'bt')
  // First floor: windows, the restaurant's long board over them.
  glass(E, W, 3.5, 4.8, -0.12, 31, 0.8, 7); m.look(paint(0xe2dfd6, 0.5, 0.45)); B(m, E + 0.05, W - 0.05, 4.8, 6.3, -0.1, 0.36, ''); m.look(COAL); B(m, E, W, 6.3, 6.5, -1.3, 0.2, '')
  // Two open galleries behind solid rails; the lower rail stands out and is lighter.
  for (const [a, b] of [[6.5, 8.35], [9.4, 11.15]]) { m.look(paint(0x35383a, 0.8)); m.quad([E, b, -1.3], [W, b, -1.3], [W, b, 0], [E, b, 0]).quad([E + 0.02, a, 0], [E + 0.02, a, -1.3], [E + 0.02, b, -1.3], [E + 0.02, b, 0]).quad([W - 0.02, a, -1.3], [W - 0.02, a, 0], [W - 0.02, b, 0], [W - 0.02, b, -1.3]); m.look(SLAB).quad([E, a, 0], [W, a, 0], [W, a, -1.3], [E, a, -1.3]); glass(E, W, a, b, -1.28, a | 0, 0.6, 7) } m.look(SAND); B(m, E, W, 8.35, 9.4, -0.12, 0.55, ''); m.look(COAL); B(m, E, W, 6.5, 6.95, -0.1, 0.1, '')
  m.look(paint(0xd3d3ce, 0.5, 0.5)); B(m, E, W, 11.15, 12.4, -0.15, 0.3, ''); glass(E, W, 12.4, 14.75, -0.12, 41, 0.35, 7); m.look(COAL); B(m, E, W, 14.75, TOP, -0.2, 0.32, ''); m.look(paint(0x232527, 0.5)); B(m, 4.6, W, 14.9, 16.2, 0.32, 0.36, '')
  // The frame in the west: posts and beams of rust-red panels, light rails and dark windows between.
  m.look(RUST); for (const [a, b] of [[W, W + 0.85], [L - 0.75, L]]) B(m, a, b, 3.4, 14.7, -0.1, 0.5, ''); B(m, W + 0.85, L - 0.75, 13.7, 14.7, -0.1, 0.5, ''); B(m, W + 0.85, L - 0.75, 3.4, 4.1, -0.1, 0.5, ''); m.look(GREY); B(m, W, L, 14.7, TOP, -0.2, 0.3, ''); for (let i = 0; i < 3; i++) { const a = 4.1 + i * 3.2; glass(W + 0.85, L - 0.75, a, a + 2.05, 0.02, 50 + i, 0.5, 2); m.look(paint(0x8e8c86, 0.6, 0.5)); B(m, W + 0.85, L - 0.75, a + 2.05, a + 3.2, -0.1, 0.22, '') }
  // Windows on the side of the plot.
  for (let f = 0; f < 5; f++) for (let k = 0; k < 6; k++) { const z = -4 - k * 5.4, a = 1.4 + f * 3.25; m.look(DARK).quad([-0.012, a, z - 0.65], [-0.012, a, z + 0.65], [-0.012, a + 1.3, z + 0.65], [-0.012, a + 1.3, z - 0.65]); m.look(ASH).box(-0.2, a + 1.36, z, 0.42, 0.07, 1.7, '') }
  // Broad dark steps, white cheeks, pots in a row on the low wall.
  m.look({ tex: TEX.granite_clad, col: 0x5d5b58, rough: 0.6, age: 0.6 }); for (let i = 0; i < 5; i++) B(m, E - 0.4, W - 1.2, -1, 0.6 - i * 0.14, 0.3 + i * 0.34, 0.64 + i * 0.34, 'bn'); m.look({ ...WHITE, age: 0.8 }); for (const x of [E - 0.62, W - 1]) { m.quad([x + 0.11, -0.8, 0.3], [x + 0.11, -0.8, 2.6], [x + 0.11, 0.3, 2.6], [x + 0.11, 1.35, 0.3]).quad([x - 0.11, -0.8, 2.6], [x - 0.11, -0.8, 0.3], [x - 0.11, 1.35, 0.3], [x - 0.11, 0.3, 2.6]).quad([x - 0.11, 0.3, 2.6], [x + 0.11, 0.3, 2.6], [x + 0.11, 1.35, 0.3], [x - 0.11, 1.35, 0.3]).quad([x - 0.11, -0.8, 2.6], [x + 0.11, -0.8, 2.6], [x + 0.11, 0.3, 2.6], [x - 0.11, 0.3, 2.6]) }
  m.look(SLAB); B(m, W - 0.5, L, -1, 0.95, 0.9, 1.15); for (let i = 0; i < 5; i++) { const x = W + i * 0.92; m.look(paint(0xa4553a, 0.8)); m.bar([x, 0.95, 1.02], [x, 1.2, 1.02], 0.1, 0.14, 7); m.look(paint(i % 2 ? 0x3f6636 : 0x517a3c, 0.85)); m.lathe(x, 1.18, 1.02, [[0.06, 0], [0.24, 0.16], [0.18, 0.4], [0, 0.55]], 6) }
})
export const names = (m: Mesher, c: Ctx, y: number) => { on(m, VIBES, c, y, () => {
  text(m, { col: 0xf2f3f0, rough: 0.5, age: 0.1, glow: 0.6 }, 'GOOD VIBES LIQUORS', 6.1, 2.5, 0.44, 0.62, 8.3, { w: 0.2, d: 0.05 }); text(m, { col: 0xa2261d, rough: 0.5, age: 0.1, glow: 0.35 }, 'Dine China', 4.6, 5.25, 0.375, 0.78, 4.8, { w: 0.19 }); text(m, { col: 0x6b6a35, rough: 0.5, age: 0.1, glow: 0.3 }, 'CHINESE RESTAURANT', 9.3, 5.4, 0.375, 0.36, 3.9)
  text(m, { col: 0xeceeec, rough: 0.5, age: 0.1, glow: 0.5 }, 'TONE', 6.9, 15.05, 0.37, 0.95, 3.6, { w: 0.2, d: 0.06 }); text(m, { col: 0x4b4e50, rough: 0.5, age: 0.1 }, 'BANQUET HALL', 6.6, 11.5, 0.315, 0.55, 6)
}); on(m, KAJARIA, c, y, () => {
  text(m, { col: 0xf0f1ef, rough: 0.5, age: 0.1, glow: 0.5 }, 'Kajaria', 4.6, 4.35, 0.34, 1.05, 5, { d: 0.05 }); text(m, { col: 0xe4e6e4, rough: 0.5, age: 0.1, glow: 0.35 }, 'ETERNITY WORLD', 13.4, 4.85, 0.315, 0.4, 4.6); text(m, { col: 0xe4e6e4, rough: 0.5, age: 0.1, glow: 0.35 }, 'TILES AND BATHWARE', 13.4, 4.3, 0.315, 0.28, 4.6)
}); on(m, WARD, c, y, () => { text(m, { col: 0x23658f, rough: 0.5, age: 0.1, glow: 0.45 }, 'HOSPITAL', 8.6, 14.6, 0.56, 0.95, 5.4, { d: 0.04 }) }) }

export const KAJARIA: Front = { a: [-1674.85, -6444.78], b: [-1691.95, -6444.08] }
const KD = 38, BROWN: Look = { tex: TEX.acp_panel, col: 0x6e4c36, rough: 0.5, age: 0.5 }
export const kajaria = (far: boolean) => (m: Mesher, c: Ctx, y: number) => on(m, KAJARIA, c, y, L => {
  const H = 4.9; m.look(GREY).quad([0, -1, -KD], [0, -1, 0], [0, H, 0], [0, H, -KD]).quad([L, -1, 0], [L, -1, -KD], [L, H, -KD], [L, H, 0]).quad([L, -1, -KD], [0, -1, -KD], [0, H, -KD], [L, H, -KD]); m.look({ ...SLAB, col: 0x8d8a85 }).quad([0, H - 0.2, 0], [L, H - 0.2, 0], [L, H - 0.2, -KD], [0, H - 0.2, -KD]); m.look({ tex: TEX.acp_panel, col: 0x5b5e5f, rough: 0.5, age: 0.35 }); B(m, -0.1, L + 0.1, 3.3, 6.25, -0.5, 0.3, '')
  if (far) { m.look(DARK).quad([0, -0.5, 0.01], [L, -0.5, 0.01], [L, 3.3, 0.01], [0, 3.3, 0.01]); return }
  m.look(sheet(0x4b8cc0, 0.4)); B(m, 0, L, H - 0.02, H + 0.12, -KD, -KD + 0.4, ''); m.look(paint(0x3f7fb4, 0.5)); B(m, 0, 0.25, H - 0.05, H + 0.1, -KD, -0.5, ''); B(m, L - 0.25, L, H - 0.05, H + 0.1, -KD, -0.5, '')
  // Shop windows between grey piers, a long sheet awning on ribs, the blue porch in the middle.
  m.look(DARK); m.quad([0, 3.3, -0.7], [L, 3.3, -0.7], [L, 3.3, 0], [0, 3.3, 0]); m.glass(0x2a3940, 0.4, 0.9, 61, { joints: 2 }).quad([0.2, 0.35, -0.6], [L - 0.2, 0.35, -0.6], [L - 0.2, 3.3, -0.6], [0.2, 3.3, -0.6], 0, 0, 7, 1); m.look(SLAB); B(m, 0, L, -1, 0.35, -0.7, 0.35); m.look(paint(0x6a6d6d, 0.6)); for (let i = 0; i <= 5; i++) { const x = 0.3 + i * (L - 0.6) / 5; B(m, x - 0.3, x + 0.3, -0.5, 3.3, -0.6, 0.1, 'bt') }
  m.look(sheet(0x8c9091, 0.4)).quad([-0.1, 2.75, 1.65], [L + 0.1, 2.75, 1.65], [L + 0.1, 3.4, 0.3], [-0.1, 3.4, 0.3]); m.look(paint(0x4b4e4f, 0.7)).quad([L + 0.1, 2.72, 1.65], [-0.1, 2.72, 1.65], [-0.1, 3.36, 0.3], [L + 0.1, 3.36, 0.3]); m.look(paint(0xc3c6c5, 0.5)); for (let i = 0; i <= 14; i++) { const x = L * i / 14; m.bar([x, 3.42, 0.3], [x, 2.77, 1.66], 0.035, 0.035, 4) } m.bar([-0.1, 2.74, 1.66], [L + 0.1, 2.74, 1.66], 0.05, 0.05, 5)
  m.look(paint(0x2f86bd, 0.45, 0.2)); for (const x of [7.1, 9.9]) B(m, x - 0.16, x + 0.16, -0.6, 3, 0.35, 1.9, 'b'); B(m, 6.94, 10.06, 2.9, 3.35, 0.35, 1.95, '')
  // The west side as far as the forecourt: white foot, brown panels in a white frame.
  m.look({ ...WHITE, age: 0.7 }).quad([L + 0.03, -1, 0.25], [L + 0.03, -1, -15], [L + 0.03, 1.5, -15], [L + 0.03, 1.5, 0.25]); m.look(BROWN).quad([L + 0.03, 1.5, 0], [L + 0.03, 1.5, -15], [L + 0.03, 4.3, -15], [L + 0.03, 4.3, 0]); m.look(paint(0xe6e5e0, 0.6)); B(m, L, L + 0.14, 4.3, 5, -15, 0, 'w'); for (const z of [-0.2, -5, -10, -14.9]) B(m, L, L + 0.12, 1.5, 4.3, z - 0.22, z + 0.22, 'wbt'); B(m, L, L + 0.16, 1.4, 1.62, -15, 0.1, 'w')
})

/** North front of the hospital; the house behind it is a plain one of the district. */
export const WARD: Front = { a: [-1696, -6441.7], b: [-1708.5, -6441] }
const HT = 17.15
export const ward = (far: boolean) => (m: Mesher, c: Ctx, y: number) => on(m, WARD, c, y, L => {
  m.look({ ...WHITE, col: 0xd9d6cf, age: 0.6 }); B(m, -0.1, L + 0.1, 13, HT, -0.6, 0.52, ''); m.look(paint(0x8f7a66, 0.5)); if (far) { B(m, 0, L, 3.9, 13, -0.1, 0.46, ''); return }
  m.glass(0x5a4636, 0.7, 0.2, 71, { joints: 1 }).quad([0, 3.9, 0.46], [L, 3.9, 0.46], [L, 13, 0.46], [0, 13, 0.46], 0, 0, 7, 3); m.look(paint(0x6a5646, 0.4)); B(m, -0.06, 0.1, 3.9, 13, -0.1, 0.5, 't'); B(m, L - 0.1, L + 0.06, 3.9, 13, -0.1, 0.5, 't'); B(m, 0, L, 3.75, 3.95, -0.1, 0.52, ''); m.look(paint(0xefeeea, 0.5, 0.2)); B(m, 5.4, 11.8, 14.2, 16.1, 0.5, 0.55, '')
})
/** Forecourt of the hospital: a flat lattice of steel on posts over the parked cars, a white planter before it. */
export const court = (m: Mesher, c: Ctx, y: number) => on(m, WARD, c, y, () => {
  const x0 = -0.4, x1 = 8.2, z0 = 0.9, z1 = 5, h = 3.3; m.look(STEEL); for (const x of [x0, (x0 + x1) / 2, x1]) for (const z of [z0, z1]) m.bar([x, -0.6, z], [x, h, z], 0.06, 0.06, 6); for (const z of [z0, z1]) B(m, x0 - 0.2, x1 + 0.2, h, h + 0.16, z - 0.05, z + 0.05, ''); m.look(paint(0xb9bdbc, 0.5)); for (let i = 0; i <= 18; i++) { const x = x0 + (x1 - x0) * i / 18; B(m, x - 0.03, x + 0.03, h + 0.16, h + 0.24, z0 - 0.3, z1 + 0.3, '') } for (let i = 0; i <= 5; i++) { const z = z0 + (z1 - z0) * i / 5; B(m, x0 - 0.2, x1 + 0.2, h + 0.1, h + 0.15, z - 0.025, z + 0.025, '') }
  m.look({ ...WHITE, age: 0.8 }); B(m, 8.8, 12.6, -0.6, 0.85, 3.9, 4.9); m.look({ tex: TEX.soil_red, rough: 0.95 }); B(m, 8.95, 12.45, 0.85, 0.87, 4.05, 4.75, 'b')
})
/** Reddish pavers in a chequer between the steps of Good Vibes and the lane. */
export const forecourt = (m: Mesher, c: Ctx, y: number) => { lay(m, c, y, [spot(VIBES, 0.5, 2.2), spot(VIBES, 15.8, 2.2), spot(VIBES, 15.8, 8.2), spot(VIBES, 0.5, 8.2)], 24, 9, 0.045, (i, j) => ({ tex: TEX.paver_zigzag, col: (i + j) % 2 ? 0xd9c3b0 : 0xa58674, rough: 0.9, age: 0.6 })) }
export const solids = (s: Ctx['solids'], c: Ctx) => { fence(s, c, block(VIBES, VD), 17); fence(s, c, block(KAJARIA, KD), 6); for (const x of [-0.4, 3.9, 8.2]) for (const z of [0.9, 5]) { const p = spot(WARD, x, z), g = c.ground.base(...p); s.addCircle(p[0], p[1], 0.08, g - 0.3, g + 3.3) } fence(s, c, [[8.8, 3.9], [12.6, 3.9], [12.6, 4.9], [8.8, 4.9]].map(q => spot(WARD, q[0], q[1])), 0.85); for (const x of [1.08, 10.6]) { const a = spot(VIBES, x, 0.3), b = spot(VIBES, x, 2.6); fence(s, c, [a, b], 1, false) } }
