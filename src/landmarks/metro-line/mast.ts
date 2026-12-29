// A mast of the overhead line on its bracket outside the parapet, with the arms that hold the wires. Local frame: x from the mast towards the line, y over the deck, z along the line.
// Form after photos of the Blue Line on viaducts (data/raw/photos/metro: hyderabad_metro_blue_line_14042019, hyderabad_metro_at_uppal_01 and others): rolled steel mast on a concrete bracket, an arm of two
// tubes with insulators at the mast, a short arm at the head with one more wire, a small yellow number plate. guess: all sizes but the height, which is measured (aerial pictures, December 2026).
import type { Look, Mesher, V3 } from '../../core/mesh.ts'
import { TEX } from '../../core/texindex.ts'
import { words, wordsWidth } from '../../build/letters.ts'
import { CARRY, CONTACT, EARTH, HEAD, OUT, PARAPET, type Arm, type Mast } from './way.ts'

export const STEEL: Look = { tex: TEX.galvanised, col: 0x868a88, rough: 0.6, metal: 0.3, age: 0.45 }, TUBE: Look = { col: 0x7e8281, rough: 0.5, metal: 0.35, age: 0.3 }, CLAY: Look = { col: 0x5a3a30, rough: 0.35, age: 0.1 }, BLOCK: Look = { tex: TEX.concrete, rough: 0.92, age: 0.55 }
export const place = (m: Mesher, q: Pick<Mast, 'x' | 'y' | 'z' | 'ix' | 'iz'>, at: readonly [number, number], y: number) => m.push().move(q.x - at[0], q.y - y, q.z - at[1]).turn(Math.atan2(q.iz, q.ix) * 180 / Math.PI)

/** Concrete bracket on the outside of the parapet: flat on top, drawn in below. */
function bracket(m: Mesher, z: number, w = 1.5) {
  const a = -0.42, b = OUT, t = PARAPET, h = t - 0.24, k = t - 0.85, l = w / 2; m.look(BLOCK).quad([a, t, z + l], [b, t, z + l], [b, t, z - l], [a, t, z - l]).quad([a, h, z - l], [a, h, z + l], [a, t, z + l], [a, t, z - l]).quad([b, k, z - l], [b, k, z + l], [a, h, z + l], [a, h, z - l])
  for (const s of [-1, 1]) { const p: V3[] = [[b, k, z + s * l], [b, t, z + s * l], [a, t, z + s * l], [a, h, z + s * l]]; if (s > 0) m.quad(p[0], p[1], p[2], p[3]); else m.quad(p[3], p[2], p[1], p[0]) }
}
/** Two tubes from a post to the wires over a track, a third that steadies the contact wire. `n` sides. */
function arm(m: Mesher, a: Arm, n: number, ribs: boolean) {
  const d = Math.sign(a.to - a.from), R = Math.abs(a.to - a.from), X = (r: number, y: number): V3 => [a.from + d * r, y, 0], foot = CONTACT + 0.1, top = CARRY + 0.22, r1 = Math.max(0.9, R - 0.6), on = (r: number) => foot + (CARRY + 0.08 - foot) * (r - 0.1) / (r1 - 0.1), r0 = Math.min(0.95, R * 0.4)
  if (!ribs) { m.look(TUBE).bar(X(0.1, top), X(R + 0.12, CARRY + 0.03), 0.03, 0.03, n).bar(X(0.1, foot), X(r1, on(r1)), 0.03, 0.03, n).bar(X(r0, on(r0)), X(R + 0.4, CONTACT + 0.27), 0.022, 0.022, n).bar(X(R + 0.4, CONTACT + 0.27), X(R, CONTACT + 0.015), 0.014, 0.014, 3).look(CLAY).bar(X(0.14, top), X(0.52, top - 0.03), 0.06, 0.06, 5).bar(X(0.14, on(0.14)), X(0.46, on(0.46)), 0.06, 0.06, 5); return }
  // The sheds of the insulators, the hinges on the post, the clamp on the wire: seen from the road below only close by.
  m.look(CLAY); for (const [y0, y1, e] of [[top, top - 0.03, 0.52], [on(0.14), on(0.46), 0.46]] as const) for (let i = 0; i < 4; i++) { const t = (i + 0.5) / 4, x = 0.14 + (e - 0.14) * t, y = y0 + (y1 - y0) * t; m.bar(X(x - 0.014, y), X(x + 0.014, y), 0.1, 0.085, 6, true) }
  m.look(STEEL); for (const y of [top, foot]) m.box(a.from + d * 0.1, y - 0.07, 0, 0.12, 0.14, 0.16, ''); m.box(a.to, CONTACT + 0.01, 0, 0.05, 0.07, 0.1, '').box(a.to, CARRY - 0.03, 0, 0.07, 0.12, 0.12, '')
}
/** Rolled steel post: two flanges and the web between them. */
function post(m: Mesher, x: number, y0: number, y1: number, w = 0.2, skip = 'b') { const h = y1 - y0; m.look(STEEL).box(x - w / 2, y0, 0, 0.018, h, w, skip).box(x + w / 2, y0, 0, 0.018, h, w, skip).box(x, y0, 0, w - 0.018, h, 0.014, skip + 'ew') }

export function near(m: Mesher, q: Mast) {
  bracket(m, 0); for (const z of q.spare) bracket(m, z, 1.1); post(m, 0, PARAPET, HEAD); m.box(0, PARAPET, 0, 0.42, 0.03, 0.42)
  m.look(STEEL).box(0.3, HEAD - 0.18, 0, 0.62, 0.09, 0.09, ''); m.look(CLAY).bar([0.5, HEAD - 0.18, 0], [0.5, EARTH + 0.02, 0], 0.045, 0.045, 5)
  if (q.beam) { // two chords, a zigzag on both faces
    const L = q.beam, n = Math.round(L / 1.1), b = HEAD - 0.62, t = HEAD - 0.08; m.look(STEEL); for (const y of [b, t]) for (const z of [-0.2, 0.2]) m.box(L / 2, y, z, L, 0.07, 0.07, 'ew'); for (let i = 0; i < n; i++) for (const z of [-0.2, 0.2]) m.bar([L * i / n, i % 2 ? t : b, z], [L * (i + 1) / n, i % 2 ? b : t, z], 0.022, 0.022, 4)
    for (const x of q.hung!) post(m, x, CONTACT - 0.05, b, 0.14, 't') }
  for (const a of q.arms) arm(m, a, 4, false)
  if (q.last) { // the wires end here: weights keep them tight whatever the weather. guess
    m.look(STEEL).box(-0.02, HEAD - 1.05, 0.22, 0.1, 0.34, 0.26, ''); for (const z of [0.12, 0.42]) m.box(0, PARAPET, z, 0.05, 3.4, 0.05); m.look({ col: 0x6a6d6b, rough: 0.8, age: 0.6 }).box(0, PARAPET + 0.75, 0.27, 0.34, 1.3, 0.22, ''); m.look(TUBE).bar([0, PARAPET + 2.05, 0.27], [0, HEAD - 0.9, 0.27], 0.012, 0.012, 3).bar([0, CARRY, 0], [-0.2, PARAPET + 0.02, 3.2], 0.018, 0.018, 4).bar([0, CONTACT, 0], [-0.2, PARAPET + 0.02, 3.2], 0.018, 0.018, 4) ; bracket(m, 3.2, 0.9)
    m.look(CLAY); for (const y of [CARRY, CONTACT]) m.bar([0.12, y, 0], [0.2, y, 0], 0.06, 0.06, 5) }
}
export function close(m: Mesher, q: Mast) {
  m.look(STEEL); for (const x of [-0.16, 0.16]) for (const z of [-0.16, 0.16]) m.bar([x, PARAPET + 0.02, z], [x, PARAPET + 0.1, z], 0.016, 0.016, 4, true); for (const s of [-1, 1]) m.quad([0.01 * s, PARAPET + 0.03, 0.1 * s], [0.01 * s, PARAPET + 0.03, 0.2 * s], [0.01 * s, PARAPET + 0.05, 0.2 * s], [0.01 * s, PARAPET + 0.24, 0.1 * s])
  for (const a of q.arms) arm(m, a, 6, true)
  m.look(CLAY); for (let i = 0; i < 3; i++) { const y = HEAD - 0.25 - i * 0.05; m.bar([0.5, y, 0], [0.5, y - 0.018, 0], 0.075, 0.075, 6, true) }
  // Number plate on the side of the track: black on yellow.
  const y = PARAPET + 1.2; m.push().move(0.122, y, 0).turn(90); m.look({ col: 0xf0b321, rough: 0.5, age: 0.25 }).box(0, -0.13, 0, 0.36, 0.26, 0.012, ''); m.look({ col: 0x16181a, rough: 0.6, age: 0 }); const h = 0.13; words(m, q.no, 0, -h / 2, 0.009, h * Math.min(1, 0.3 / wordsWidth(q.no, h, 0.14)), { w: 0.15, mid: true }); m.pop()
}
