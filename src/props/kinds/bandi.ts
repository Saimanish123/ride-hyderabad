// Push carts of the colony lanes: vegetables, and ironing. guess: their goods, colours and sizes, after the usual carts of Hyderabad; no photo was measured.
// Front (customers) is +z, the vendor stands behind at -z, as in stalls.ts.
import type { Kit, Shape } from '../kit'
import { meta } from '../meta'
import { G, mound, umbrella } from './parts'
import { canopy, cart, stack } from './stalls'
/** Tarkari bandi: heaps of vegetables on a wet cloth, bundles of greens, a scale. */
const veg = (k: Kit, lv: number) => {
  const w = 2.2, d = 1.2, h = 0.86, y = h + 0.02; cart(k, lv, w, d, h, 0.2); umbrella(k, 0.8, -0.45, 2.4, 1.2, 0xffffff, 0xf0ede0, 8, h)
  k.c(0x54704a, 0.95, 0, { tex: G.cloth }).box(0, h + 0.012, 0, w + 0.02, 0.012, d + 0.02, '')
  const heaps: [number, number, number, number, number][] = [[-0.82, 0.28, 0.21, 0.17, 0xc0301f], [-0.38, 0.3, 0.2, 0.15, 0x8c3a55], [0.05, 0.3, 0.2, 0.15, 0xb08a58], [0.47, 0.3, 0.18, 0.13, 0x4e8a34], [0.86, 0.28, 0.18, 0.14, 0xd9772a], [-0.8, -0.2, 0.2, 0.14, 0x4a2350], [-0.36, -0.2, 0.18, 0.12, 0x6f9a3a], [0.06, -0.2, 0.18, 0.13, 0xe6e0c4]]
  heaps.forEach(([x, z, r, a, col], i) => { k.c(col, 0.6, 0, { tex: G.clutter }); mound(k, x, z, r, a, lv ? 6 : 10, i + 1, lv ? 2 : 3, y) })
  if (lv) { k.c(0x3f7d2c, 0.8).box(0.5, y, -0.25, 0.4, 0.1, 0.3, ''); return }
  stack(k, -0.82, y + 0.12, 0.28, 3, 3, 0.036, [0xcf3a26, 0xb92a1c, 0xd8502f], 0); stack(k, -0.38, y + 0.1, 0.3, 3, 3, 0.034, [0x9a4560, 0x82334c, 0xa9586f], 0); stack(k, 0.05, y + 0.1, 0.3, 3, 3, 0.035, [0xb9945f, 0xa57f4e], 0)
  for (let i = 0; i < 5; i++) { const x = 0.36 + i * 0.09, z = -0.24 + (i % 2) * 0.05; k.c(i % 2 ? 0x3f7d2c : 0x4f9136, 0.8, 0, { tex: G.clutter }).bar([x, y + 0.05, z - 0.15], [x + 0.02, y + 0.07, z + 0.06], 0.035, 0.06, 6); k.c(0xd8d2b0, 0.8).bar([x + 0.02, y + 0.07, z + 0.06], [x + 0.025, y + 0.06, z + 0.15], 0.02, 0.014, 5) }   // greens, tied
  for (let i = 0; i < 4; i++) k.c(0x9bb86a, 0.6).bar([-0.98 + i * 0.07, y + 0.03, -0.46], [-0.52 + i * 0.07, y + 0.04, -0.42], 0.022, 0.03, 6)                                              // bottle gourds and cucumbers
  k.c(0x2a6ab0, 0.4, 0.3).box(0.88, y, -0.14, 0.26, 0.11, 0.22, ''); k.c(0xcdd0d2, 0.28, 0.9).lathe(0.88, y + 0.11, -0.14, [[0.03, 0], [0.13, 0.02], [0.15, 0.05], [0.14, 0.045], [0, 0.025]], 10)
  k.c(0xb9a27a, 0.95, 0, { tex: G.cloth }); mound(k, -0.45, 0, 0.28, 0.36, 8, 5, 3, 0.02); k.c(0xf2f2ee, 0.6).box(-1.0, y, -0.08, 0.1, 0.14, 0.16)
}
/** Istri bandi: a padded table under a tarpaulin, a coal iron, clothes pressed and waiting. */
const istri = (k: Kit, lv: number) => {
  const w = 1.9, d = 1.0, h = 0.92; cart(k, lv, w, d, h, 0.16); canopy(k, lv, w, d, h, 2.1, '', 'tarp', 0x2f62a8)
  k.c(0xd9d2c0, 0.95, 0, { tex: G.cloth }).box(-0.25, h + 0.015, 0, 1.32, 0.05, d - 0.06, ''); const t = h + 0.065, C = [0xf0efe9, 0x8fb3d6, 0xe3c08a, 0xb5485a, 0x5d7f6a, 0xd8d8e4, 0x3c4f7a, 0xc9a7c0]
  const piles: [number, number, number][] = [[0.68, 0.25, 9], [0.68, -0.2, 6]]; for (const [x, z, n] of piles) if (lv) k.c(C[n % 8], 0.9).box(x, h + 0.015, z, 0.36, n * 0.032, 0.34); else for (let i = 0; i < n; i++) k.c(C[(i * 3 + n) % 8], 0.9, 0, { tex: G.cloth }).box(x + (i % 3 - 1) * 0.008, h + 0.015 + i * 0.032, z, 0.36, 0.029, 0.34, '')
  if (lv) { k.c(0x8a6a3a, 0.4, 0.7).box(-0.05, t, 0.1, 0.13, 0.16, 0.26); return }
  k.c(0xa9c4de, 0.9, 0, { tex: G.cloth }).box(-0.45, t, 0.02, 0.62, 0.012, 0.66, '').box(-0.45, t + 0.012, 0.3, 0.3, 0.02, 0.09, '')                                                             // a shirt on the table
  k.push().move(-0.02, t, 0.12).turn(25); k.c(0x2c2a28, 0.4, 0.7).box(0, 0, 0, 0.13, 0.03, 0.25, ''); k.c(0x9a7434, 0.35, 0.85).box(0, 0.03, -0.01, 0.12, 0.085, 0.22, '').box(0, 0.115, -0.01, 0.125, 0.012, 0.225, ''); k.c(0x5a3a22, 0.7); for (const z of [-0.08, 0.07]) k.bar([0, 0.12, z], [0, 0.19, z], 0.008, 0.008, 5); k.bar([0, 0.195, -0.1], [0, 0.195, 0.09], 0.017, 0.017, 7, true); k.pop()
  k.c(0xdfe3e4, 0.3, 0.4).lathe(-0.98 + 0.12, t, -0.32, [[0.06, 0], [0.07, 0.02], [0.07, 0.13], [0.03, 0.16], [0, 0.16]], 10)                                                                      // water to sprinkle
  for (const [x, c, s] of [[-0.5, 0xb84a3a, 2], [0.1, 0x3f6f9a, 3], [0.55, 0xd9b45a, 4]] as const) { k.c(c, 0.95, 0, { tex: G.cloth }); mound(k, x, 0.05, 0.24, 0.32, 9, s, 3, 0) }                    // bundles tied in a sheet
  // Pressed, on hangers at the far end, so that whoever irons is seen.
  k.c(0x8f9598, 0.45, 0.7).bar([-w / 2, 1.95, -d / 2], [-w / 2, 1.95, d / 2], 0.01, 0.01, 4); for (let i = 0; i < 5; i++) k.c(C[(i * 5 + 1) % 8], 0.9, 0, { tex: G.cloth }).box(-w / 2 - 0.02, 1.3, -0.4 + i * 0.2, 0.025, 0.6, 0.18, '')
}
const two = (f: (k: Kit, lv: number) => void): Shape => ({ near: k => f(k, 0), mid: k => f(k, 1) })
export const bandi: Record<string, Shape> = { veg_cart: two(veg), istri_cart: two(istri) }
const box = (w: number, d: number, h: number) => ({ solid: [[-w / 2, d / 2, w / 2, d / 2, h], [w / 2, d / 2, w / 2, -d / 2, h], [w / 2, -d / 2, -w / 2, -d / 2, h], [-w / 2, -d / 2, -w / 2, d / 2, h]] as const, range: [24, 140, 141] as const })
meta({
  veg_cart: { ...box(2.2, 1.2, 1.4), hours: [6.5, 21], gone: true, tints: [0xc62828, 0x1565c0, 0x2e7d32, 0xf9a825, 0x6a1b9a], spill: [['basket', 2], ['orange', 5]] },
  istri_cart: { ...box(1.9, 1.0, 1.4), hours: [8, 20.5], tints: [0x2f6fb0, 0x3a7f47, 0x8a8a80, 0xb8432f] },
})
