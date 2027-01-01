// Pieces that several kinds of places share: walls on the mapped outline, windows, steps, doors, letters on a frame, what stands on a roof.
import { BUCKET, GLASS, PATTERN, ROOMS, type Look, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { L } from '../dilsukhnagar-fronts/looks'
import { along, core, rnd, sides, type P2, type Side } from './site'
export { L }
export const paint = (col: number, age = .6): Look => ({ tex: TEX.plaster_stained, col, rough: .9, age })
/** Painted plaster or board that has seen some years of sun, rain and dust. */
export const plain = (col: number, age = .55): Look => ({ tex: TEX.plaster_clean, col, rough: .82, age })
export const metal = (col: number): Look => ({ col, rough: .45, metal: .5, age: .3 })
export const slab = (m: Mesher, k: Look, x0: number, x1: number, y0: number, y1: number, z: number, z0 = 0, skip = 'n') => m.look(k).box((x0 + x1) / 2, y0, (z + z0) / 2, x1 - x0, y1 - y0, z - z0, skip)
export const sheetOf = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, u = Math.max(1, Math.round((x1 - x0) / 1.4)), v = 1) => m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], 0, 0, u, v)
/** Bars, mesh or a lattice over an opening. */
export const lattice = (m: Mesher, k: number, col: number, pitch: number, fill: number, x0: number, x1: number, y0: number, y1: number, z: number) => { m.look({ tex: k, pitch, fill, col, rough: .6 }, BUCKET.CUT); m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], 0, 0, x1 - x0, y1 - y0) }
/** The walls of an outline from y0 to y1 with a flat roof, one piece of the front left open from x0 to x1 below `h`. */
export function shell(m: Mesher, R: readonly P2[], k: Look, y0: number, y1: number, open?: { x0: number; x1: number; h: number }, roof: Look = { ...L.roof, col: 0x8f8b82 }) {
  for (const s of sides(R)) along(m, s, w => { m.look(k); if (!open || !s.front) { m.quad([0, y0, 0], [w, y0, 0], [w, y1, 0], [0, y1, 0]); return }
    m.quad([0, open.h, 0], [w, open.h, 0], [w, y1, 0], [0, y1, 0]); if (open.x0 > .02) m.quad([0, y0, 0], [open.x0, y0, 0], [open.x0, open.h, 0], [0, open.h, 0]); if (open.x1 < w - .02) m.quad([open.x1, y0, 0], [w, y0, 0], [w, open.h, 0], [open.x1, open.h, 0]) })
  m.look(roof).cap(R, y1)
}
/** A band round the whole outline, `out` metres before the wall; the ends meet at the corners. */
export const band = (m: Mesher, R: readonly P2[], k: Look, y: number, h: number, out: number, skip = '') => { for (const s of sides(R)) along(m, s, w => m.look(k).box(w / 2, y, out / 2, w + out * 2, h, out, 'n' + skip)) }
export const rail = (m: Mesher, R: readonly P2[], k: Look, y: number, h: number, t = .14) => { for (const s of sides(R)) along(m, s, w => m.look(k).box(w / 2, y, -t / 2, w, h, t, 'b')) }
/** An arch: a panel from x-w/2 to x+w/2 whose top is `kind`, as a fan of triangles at depth z. */
export function arch(m: Mesher, x: number, y: number, w: number, h: number, z: number, kind: 'round' | 'point' | 'ogee', n = 8) {
  const r = w / 2, rise = kind === 'round' ? r : kind === 'point' ? r * 1.35 : r * 1.25, s = h - rise, P: [number, number][] = [[-r, 0], [r, 0], [r, s]]
  for (let i = 1; i < n * 2; i++) { const t = i / n, a = t <= 1 ? t : 2 - t, X = kind === 'round' ? Math.cos(i / (n * 2) * Math.PI) * r : (t <= 1 ? 1 : -1) * r * (kind === 'point' ? Math.cos(a * Math.PI / 2 * .98) ** .75 : 1 - a ** 1.5 * (1 - .28 * Math.sin(a * Math.PI))), Y = kind === 'round' ? Math.sin(i / (n * 2) * Math.PI) * r : rise * (kind === 'point' ? Math.sin(a * Math.PI / 2) ** .9 : a ** .8); P.push([X, s + Y]) }
  P.push([-r, s]); const c: [number, number] = [0, s * .5]; const v = (q: [number, number]) => m.v(x + q[0], y + q[1], z, 0, 0, 1, q[0], q[1]); for (let i = 0; i < P.length; i++) { const a = v(c), b = v(P[i]), e = v(P[(i + 1) % P.length]); m.tri(a, b, e) }
}
/** An arched window or door with a raised frame round it. */
export function archWindow(m: Mesher, x: number, y: number, w: number, h: number, kind: 'round' | 'point' | 'ogee', frame: number, glass: number, bars = 0) {
  m.look(plain(frame)); arch(m, x, y - .08, w + .28, h + .24, .035, kind); m.look({ col: glass, rough: .25, age: .2 }); arch(m, x, y, w, h, .05, kind)
  m.look(plain(frame)); m.box(x, y - .14, .1, w + .4, .1, .2, 'n'); if (bars) { m.look(plain(bars)); const n = Math.max(2, Math.round(w / .16)); for (let i = 1; i < n; i++) { const t = i / n * 2 - 1; m.box(x + t * w / 2, y, .07, .018, h * (1 - .42 * t * t) - .1, .02, 'nb') } for (let q = .35; q < h * .62; q += .4) m.box(x, y + q, .072, w, .02, .02, 'n') }
}
/** A house window: frame, two panes, bars, a concrete sunshade and sometimes an air conditioner under it. */
export function sash(m: Mesher, x: number, y: number, w: number, h: number, o: { shade?: number; bars?: boolean; unit?: boolean; frame?: number; seed?: number } = {}) {
  const f = o.frame ?? 0xc9c6bd; m.look(plain(f)).box(x, y - .06, .03, w + .16, h + .12, .06, 'n'); m.glass(GLASS.grey[0], .45, .35, o.seed ?? 1, { rooms: ROOMS.flat }); sheetOf(m, x - w / 2, x + w / 2, y, y + h, .066, 2, 1)
  m.look(plain(f)).box(x, y, .075, .05, h, .02, 'nb'); if (o.bars) lattice(m, PATTERN.bars, 0x3a3532, .13, .14, x - w / 2, x + w / 2, y, y + h, .1)
  if (o.shade !== 0) m.look(plain(o.shade ?? 0xb9b2a2, .8)).box(x, y + h + .1, .24, w + .4, .07, .48, 'n'); if (o.unit) { m.look(L.unit).box(x + w * .1, y - .75, .22, .8, .55, .32, 'n'); m.look(L.void); m.lathe(x + w * .1 - .12, y - .7, .36, [[.02, 0], [.02, .01]], 4) }
}
/** Rows of windows over a side that is not the front. */
export function rows(m: Mesher, w: number, y0: number, y1: number, n: number, sd: number, shade?: number, frame?: number) {
  if (w < 2.2) return; const k = Math.max(1, Math.floor(w / 3.4)), H = (y1 - y0) / n
  for (let j = 0; j < n; j++) for (let i = 0; i < k; i++) { const q = rnd(sd + i * 7.7 + j * 3.1); if (q < .1) continue; sash(m, w * (i + .5) / k, y0 + H * j + H * .3, q > .75 ? .75 : 1.35, q > .75 ? .7 : 1.3, { shade, frame, bars: j < 2, unit: q > .3 && q < .46, seed: sd + i }) }
  m.look(L.pipe); for (let i = 0; i <= k; i += 2) { const x = Math.min(w - .25, Math.max(.25, w * i / k + .2)); m.bar([x, .1, .08], [x, y1, .08], .055, .055, 6) }
}
/** Steps up to a door, `n` of them, coming out to z. */
export const steps = (m: Mesher, k: Look, x: number, w: number, n: number, h: number, z0: number, run = .3) => { for (let i = 0; i < n; i++) m.look(k).box(x, -.3, z0 + (n - i) * run / 2, w + (n - i - 1) * .12, .3 + h * (i + 1) / n, (n - i) * run, 'nb') }
/** Doors of dark wood with brass on them, inside a painted frame. */
export function doors(m: Mesher, x: number, y: number, w: number, h: number, z: number, frame: Look, wood = 0x5a3520) {
  m.look(frame); m.box(x - w / 2 - .12, y, z + .06, .24, h + .24, .22, 'nb').box(x + w / 2 + .12, y, z + .06, .24, h + .24, .22, 'nb').box(x, y + h, z + .06, w, .24, .22, 'n')
  for (const s of [-1, 1]) { m.look({ col: wood, rough: .55, age: .4 }).box(x + s * w / 4, y, z, w / 2 - .02, h, .06, 'nb'); for (let r = 0; r < 4; r++) { m.look({ col: 0x47291a, rough: .5 }); m.box(x + s * w / 4, y + h * (r + .12) / 4, z + .035, w / 2 - .22, h * .19, .02, 'n'); m.look(L.gold); for (const e of [-1, 1]) m.lathe(x + s * w / 4 + e * (w / 4 - .1), y + h * (r + .22) / 4, z + .05, [[.035, 0], [.035, .03], [0, .05]], 6) } }
}
/** Two pennants, a string of paper flags, or marigolds between two points. */
export function strung(m: Mesher, a: readonly [number, number, number], b: readonly [number, number, number], cols: readonly number[], size: number, sag: number, balls = false) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(3, Math.round(l / (size * (balls ? 1.1 : 1.6)))), P = (t: number): [number, number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t], dx = (b[0] - a[0]) / l, dz = (b[2] - a[2]) / l
  for (let i = 0; i < n; i++) { const p = P((i + .5) / n); m.look({ col: cols[i % cols.length], rough: .85, age: .1 }); if (balls) m.box(p[0], p[1] - size / 2, p[2], size, size, size, ''); else for (const s of [1, -1]) { const h = size / 2, N: [number, number, number] = [dz * -s, 0, dx * s], v = (x: number, y: number) => m.v(p[0] + dx * x, p[1] + y, p[2] + dz * x, ...N, x, y); const q = [v(-h * s, 0), v(0, -size * 1.3), v(h * s, 0)]; m.tri(q[0], q[1], q[2]) } }
}
export const pole = (m: Mesher, x: number, y: number, z: number, h: number, col: number, dir = 1) => { m.look(metal(0xb9bab4)).bar([x, y, z], [x, y + h, z], .035, .025, 6); m.look({ col, rough: .85, age: .1 }); for (const s of [1, -1]) { const v = (a: number, b: number, c: number) => m.v(x + a * dir, y + h - b, z + c, 0, 0, s, a, b), q = [v(.02, .05, 0), v(.02, .95, 0), v(1.15, .62, .12)]; s * dir > 0 ? m.tri(q[0], q[1], q[2]) : m.tri(q[0], q[2], q[1]) } }
/** What stands on nearly every flat roof here: the stairhead, black water tanks on a stand, a dish and pipes. */
export function roofTop(m: Mesher, R: readonly P2[], y: number, sd: number, wall: number) {
  const c = core(R, 1); if (c.r < 2.2) return; m.look(paint(wall)).box(c.x + c.r * .3, y, c.z - c.r * .2, 2.8, 2.5, 3.4, 'b'); m.look(L.roof).box(c.x + c.r * .3, y + 2.5, c.z - c.r * .2, 3.2, .14, 3.8, ''); m.look(L.rust).box(c.x + c.r * .3, y, c.z - c.r * .2 + 1.72, .9, 2, .05, 'n')
  for (let i = 0; i < 2 + sd % 2; i++) { const x = c.x - c.r * .45 + i * 1.5, z = c.z + (rnd(sd + i) - .5) * c.r * .5; m.look(L.ledge).box(x, y, z, 1.3, .5, 1.3, 'b'); m.look(L.tank); m.lathe(x, y + .5, z, [[.55, 0], [.6, .1], [.6, .42], [.57, .45], [.6, .5], [.6, 1], [.45, 1.2], [.2, 1.26], [.2, 1.36], [0, 1.38]], 12) }
  m.look(L.white); m.lathe(c.x + c.r * .1, y + .9, c.z + c.r * .4, [[.05, 0], [.3, .12], [.42, .3]], 10); m.look(L.pipe).bar([c.x + c.r * .1, y, c.z + c.r * .4], [c.x + c.r * .1, y + .95, c.z + c.r * .4], .03, .03, 5)
}
export type { Side }
