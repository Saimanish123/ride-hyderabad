// Temples as they are built in Hyderabad today: a hall on the mapped outline, a painted stepped tower over the shrine, a row of small shrines along the roof, a porch on turned pillars.
// Read off the only open photo of a temple of this section (Commons, Mahalaxmi Temple saroornagar.jpg, Adbh266, CC BY-SA 4.0): plain painted walls, grilled windows, the roof edge striped in colours
// with shrines and figures under horseshoe arches on it, a gilded flag mast. guess: form, colours and door of every other temple; no open photo shows them.
import { TEX } from '../../core/texindex'
import type { Look, Mesher } from '../../core/mesh'
import { L, archWindow, band, doors, lattice, metal, paint, plain, pole, rail, shell, slab, steps, strung } from './kit'
import { PATTERN } from '../../core/mesh'
import { HALL, shrine as sanctum } from './shrine'
import { along, core, local, rnd, room, seed, sides, type Board, type Item, type P2, type Site } from './site'
interface Tint { wall: number; trim: number; line: number; board: string; ink: string; tower: readonly number[] }
export const TINT: readonly Tint[] = [
  { wall: 0xcfc6ac, trim: 0xa4502f, line: 0xc28e2c, board: '#7c1f1a', ink: '#f3dc8e', tower: [0xc0b592, 0x578892, 0xa65a48, 0xbd9a50, 0x789060, 0x9c6886] },
  { wall: 0xb98a5a, trim: 0x82382c, line: 0xb99a5c, board: '#8c2b12', ink: '#ffe9a8', tower: [0xb98652, 0xa3543c, 0xc0a566, 0x55828a, 0xae7052, 0x75906a] },
  { wall: 0xbda566, trim: 0x8e3a3a, line: 0x3f7f62, board: '#9c1c2c', ink: '#fff0b8', tower: [0xbea465, 0xa24f60, 0x55836c, 0xb37444, 0x547c94, 0xa86f8a] },
  { wall: 0xc7c3b6, trim: 0x7a5a2c, line: 0xb98f34, board: '#23366c', ink: '#f6e3a0', tower: [0xc2b794, 0xae9a62, 0x7f9d96, 0xc0a258, 0xb37c5a, 0x8d9a74] },
  { wall: 0xbfb193, trim: 0x5f3a24, line: 0xb48a3a, board: '#3c2416', ink: '#f1cf7a', tower: [0xb8a57c, 0x7d4a2e, 0xa8883e, 0x5d7a5c, 0x8d5a3a, 0x9c8a64] },
  { wall: 0xd2d1cb, trim: 0x8b8a86, line: 0xa9a7a0, board: '#3c2416', ink: '#f1cf7a', tower: [0x9a9892, 0x8b8984, 0xa5a39c, 0x827f7a, 0x94918a, 0x8f8d87] },
]
/** The one temple whose inside is known from open photos: its door stands open. */
const OPEN = 'sai-baba'
const clay = (col: number): Look => ({ tex: TEX.plaster_clean, col, rough: .8, age: .5 })
/** A seated or standing figure of painted plaster, no face: seen from the street these are shapes of colour. */
function figure(m: Mesher, x: number, y: number, z: number, h: number, sd: number, T: Tint) {
  const c = T.tower[Math.floor(rnd(sd) * 6)], s = h / .8; m.look(clay(c)); m.lathe(x, y, z, [[.2 * s, 0], [.22 * s, .1 * s], [.12 * s, .24 * s], [.11 * s, .3 * s], [.15 * s, .46 * s], [.05 * s, .53 * s]], 7)
  m.look(clay([0xb98a68, 0x6f8fae, 0xc9a27c][Math.floor(rnd(sd * 3) * 3)])); m.lathe(x, y + .5 * s, z, [[.04 * s, 0], [.075 * s, .06 * s], [.06 * s, .15 * s], [.02 * s, .16 * s]], 7); m.look(L.gold); m.lathe(x, y + .63 * s, z, [[.075 * s, 0], [.05 * s, .08 * s], [0, .19 * s]], 7)
}
export const kalasam = (m: Mesher, x: number, y: number, z: number, h: number, n = 8) => { m.look(L.gold); m.lathe(x, y, z, [[.14 * h, 0], [.05 * h, .1 * h], [.21 * h, .32 * h], [.17 * h, .48 * h], [.05 * h, .58 * h], [.1 * h, .66 * h], [.04 * h, .76 * h], [0, h]], n) }
/** The horseshoe arch behind a figure or on the end of a barrel roof. */
function horseshoe(m: Mesher, x: number, y: number, z: number, r: number, col: number, edge: number) {
  for (const [k, c, o] of [[1.22, edge, 0], [1, col, .02]] as const) { m.look(clay(c)); const v = (a: number) => m.v(x + Math.sin(a) * r * k, y + (.45 - Math.cos(a)) * r * k + r * .3, z + o, 0, 0, 1, a, 0), mid = m.v(x, y + r * .75, z + o, 0, 0, 1, 0, 0); let p = v(-2.55 + Math.PI); for (let i = 1; i <= 10; i++) { const q = v(-2.55 + Math.PI + i * .51 - 0); m.tri(mid, p, q); p = q } }
  m.look(clay(edge)); m.lathe(x, y + r * 1.98, z, [[r * .16, 0], [r * .2, r * .12], [0, r * .38]], 6)
}
/** One small shrine of the row on the roof: a niche with a figure, a moulded lid and a dome or a barrel. */
function shrine(m: Mesher, x: number, y: number, z: number, w: number, k: number, T: Tint, full: boolean) {
  const c = T.tower[k % 6], e = T.tower[(k + 3) % 6]; m.look(clay(c)).box(x, y, z, w, w * .72, w * .6, 'b'); m.look(clay(e)).box(x, y + w * .72, z, w * 1.18, w * .1, w * .8, '').box(x, y - .02, z, w * 1.12, w * .1, w * .74, '')
  if (full) { m.look(clay(0x2f3f58)).box(x, y + w * .1, z + w * .305, w * .5, w * .56, .02, 'nb'); figure(m, x, y + w * .09, z + w * .36, w * .56, k * 7 + x, T); for (const s of [-1, 1]) { m.look(clay(T.tower[(k + 1) % 6])).bar([x + s * w * .36, y + w * .08, z + w * .34], [x + s * w * .36, y + w * .72, z + w * .34], w * .05, w * .05, 6) } }
  if (k % 2) { m.look(clay(c)); m.lathe(x, y + w * .82, z, [[w * .34, 0], [w * .46, w * .14], [w * .4, w * .32], [w * .16, w * .48], [0, w * .52]], full ? 8 : 5); if (full) kalasam(m, x, y + w * 1.32, z, w * .34, 6) }
  else { m.look(clay(c)); const r = w * .36; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI, b = (i + 1) / 6 * Math.PI, y0 = y + w * .82; m.quad([x - w * .5, y0 + Math.sin(a) * r, z + Math.cos(a) * r], [x + w * .5, y0 + Math.sin(a) * r, z + Math.cos(a) * r], [x + w * .5, y0 + Math.sin(b) * r, z + Math.cos(b) * r], [x - w * .5, y0 + Math.sin(b) * r, z + Math.cos(b) * r]) } if (full) { horseshoe(m, x, y + w * .78, z + r + .02, w * .26, e, T.line); for (const s of [-.3, 0, .3]) kalasam(m, x + s * w, y + w * 1.16, z, w * .3, 5) } }
}
/** The southern tower: storeys that grow smaller, each with a lid and a row of shrines. `gate`: long, with a barrel on top, over a door; else square, with a dome. */
export function tower(m: Mesher, x: number, y: number, z: number, w: number, d: number, n: number, H: number, T: Tint, gate: boolean, full: boolean) {
  const top = gate ? .2 : .3, u = H * (1 - top) / n; let h = y
  for (let i = 0; i < n; i++) {
    const t = 1 - i * (gate ? .5 : .56) / n, W = w * t, D = d * t, c = T.tower[(i * 2) % 6], e = T.tower[(i * 2 + 3) % 6]
    m.look(clay(c)).box(x, h, z, W, u, D, 'b'); m.look(clay(e)).box(x, h + u * .8, z, W + u * .3, u * .12, D + u * .3, ''); m.look(clay(T.line)).box(x, h + u * .92, z, W + u * .16, u * .08, D + u * .16, 'b').box(x, h, z, W + u * .16, u * .1, D + u * .16, 'b')
    if (full) for (const [L0, P, rot] of [[W, D, 0], [D, W, 90], [W, D, 180], [D, W, 270]] as const) { m.push().move(x, h, z).turn(rot); const k = Math.max(1, Math.min(7, Math.round(L0 / (u * .95)))), s = L0 / k
      for (let j = 0; j < k; j++) { const q = -L0 / 2 + s * (j + .5), mid = gate && rot % 180 === 0 && Math.abs(q) < s * .3; if (mid) { m.look(clay(0x24262b)).box(q, u * .1, P / 2 + .01, s * .5, u * .62, .04, 'nb'); m.look(clay(T.line)).box(q - s * .29, u * .1, P / 2 + .03, s * .09, u * .66, .08, 'nb').box(q + s * .29, u * .1, P / 2 + .03, s * .09, u * .66, .08, 'nb') } else { m.look(clay(T.tower[(i + j + 1) % 6])).box(q, u * .12, P / 2 + .04, s * .62, u * .6, .1, 'nb'); figure(m, q, u * .14, P / 2 + .12, u * .62, i * 31 + j * 7 + rot, T) }
        m.look(clay(T.line)).bar([q - s / 2 + .03, u * .1, P / 2 + .05], [q - s / 2 + .03, u * .8, P / 2 + .05], u * .05, u * .05, 5) }
      m.pop() }
    h += u
  }
  const t = 1 - n * (gate ? .5 : .56) / n + (gate ? .06 : .1), W = w * t, D = d * t
  if (gate) { const r = Math.min(D / 2 + .1, H * top * .75); m.look(clay(T.tower[0])).box(x, h, z, W * .94, H * top * .22, D * .9, 'b'); h += H * top * .22; m.look(clay(T.tower[3])); for (let i = 0; i < 9; i++) { const f = (j: number) => { const a = j / 9 * Math.PI; return [h + Math.sin(a) ** .85 * r, z + Math.cos(a) * r * 1.08] as const }, [y0, z0] = f(i), [y1, z1] = f(i + 1); m.quad([x - W / 2, y0, z0], [x + W / 2, y0, z0], [x + W / 2, y1, z1], [x - W / 2, y1, z1]) }
    for (const [s, a] of [[1, -90], [-1, 90]] as const) { m.push().move(x + s * W / 2, h - r * .3, z).turn(-a * -1); horseshoe(m, 0, 0, .02, r * .8, T.tower[1], T.line); m.pop() } const k = full ? 5 : 3; for (let i = 0; i < k; i++) kalasam(m, x + W * ((i + .5) / k - .5) * .9, h + r * .96, z, H * .085 + .25, full ? 8 : 5) }
  else { const r = Math.min(W, D) * .52, q = H * top / 1.3; m.look(clay(T.tower[4])); m.lathe(x, h, z, [[r * .86, 0], [r * .8, q * .1], [r * .8, q * .34], [r * 1.02, q * .38]], 8); m.look(clay(T.tower[0])); m.lathe(x, h + q * .38, z, [[r * 1.08, 0], [r * 1.16, q * .1], [r * 1.02, q * .34], [r * .62, q * .56], [r * .24, q * .64], [r * .26, q * .7], [0, q * .74]], full ? 16 : 8)
    if (full) for (let i = 0; i < 4; i++) { m.push().move(x, h + q * .3, z).turn(i * 90); horseshoe(m, 0, 0, r * 1.12, r * .34, T.tower[1], T.line); m.pop() } kalasam(m, x, h + q * 1.08, z, H * .1 + .35, full ? 10 : 5) }
}
/** The northern tower: a curved spire with ribs, smaller spires leaning on it, a ribbed disc and a pot. */
export function spire(m: Mesher, x: number, y: number, z: number, w: number, H: number, T: Tint, full: boolean) {
  const n = full ? 14 : 5, curve = (t: number) => 1 - .72 * t ** 2.1 - .06 * t, one = (cx: number, cy: number, cz: number, W: number, h: number, k: number) => {
    for (let i = 0; i < k; i++) { const t = i / k, a = W * curve(t), b = W * curve((i + 1) / k); for (let s = 0; s < 4; s++) { m.push().move(cx, cy, cz).turn(s * 90); m.look(clay(i % 2 ? T.wall : T.tower[0])); m.quad([-a / 2, t * h, a / 2], [a / 2, t * h, a / 2], [b / 2, (t + 1 / k) * h, b / 2], [-b / 2, (t + 1 / k) * h, b / 2]); if (full) { m.look(clay(T.trim)); m.quad([-a * .16, t * h, a / 2 + .1], [a * .16, t * h, a / 2 + .1], [b * .16, (t + 1 / k) * h, b / 2 + .1], [-b * .16, (t + 1 / k) * h, b / 2 + .1]); m.look(clay(T.line)).box(0, t * h, a / 2 + .02, a * 1.02, h / k * .22, .1, 'n') } m.pop() } } }
  m.look(clay(T.trim)).box(x, y, z, w * 1.1, H * .05, w * 1.1, 'b'); one(x, y + H * .05, z, w, H * .72, n); if (full) for (let s = 0; s < 4; s++) { m.push().move(x, y + H * .05, z).turn(s * 90); one(0, 0, w * .42, w * .42, H * .36, 7); m.look(L.gold); m.lathe(0, H * .36, w * .42, [[.1, 0], [.16, .12], [0, .4]], 7); m.push().move(0, H * .06, w * .64); horseshoe(m, 0, 0, 0, w * .09, T.tower[1], T.line); m.pop(); m.pop() }
  const r = w * .2, h = y + H * .77; m.look(clay(T.trim)); m.lathe(x, h, z, [[r * .7, 0], [r * .7, H * .02], [r * 1.25, H * .035], [r * 1.35, H * .055], [r * 1.2, H * .075], [r * .5, H * .085], [0, H * .09]], full ? 20 : 8); kalasam(m, x, h + H * .085, z, H * .12, full ? 10 : 5); if (full) pole(m, x + r * .7, h, z, H * .16, 0xd2691e)
}
/** The Kerala roof of an Ayyappa temple: tiles on two storeys of eaves, gables, wooden boards. */
export function tiled(m: Mesher, x: number, y: number, z: number, w: number, d: number, H: number, T: Tint, full: boolean) {
  const tile: Look = { tex: TEX.corrugated, col: 0x8a4630, rough: .85, age: .8 }; let h = y; for (const [k, u, over] of [[1, .42, 1.0], [.6, .58, .7]] as const) {
    const W = w * k, D = d * k, wall = H * u * .36, roof = H * u * .64, a = W / 2 + over, b = D / 2 + over, c = W * (k < .7 ? .02 : .32), e = D * (k < .7 ? .02 : .32); m.look(paint(T.wall)).box(x, h, z, W, wall, D, 'b'); if (full) { for (const s of [0, 90, 180, 270]) { m.push().move(x, h, z).turn(s); const l = s % 180 ? D : W, p = s % 180 ? W : D; lattice(m, PATTERN.bars, 0x4a2c1a, .16, .45, -l / 2 + .15, l / 2 - .15, .12, wall - .1, p / 2 + .03); m.pop() } }
    m.look(clay(0x4a2c1a)).box(x, h + wall - .06, z, a * 2, .12, b * 2, ''); m.look(tile); const t = h + wall + .06, q = t + roof; m.quad([x - a, t, z + b], [x + a, t, z + b], [x + c, q, z + e], [x - c, q, z + e]).quad([x + a, t, z - b], [x - a, t, z - b], [x - c, q, z - e], [x + c, q, z - e]).quad([x + a, t, z + b], [x + a, t, z - b], [x + c, q, z - e], [x + c, q, z + e]).quad([x - a, t, z - b], [x - a, t, z + b], [x - c, q, z + e], [x - c, q, z - e]); h = q - roof * .25 }
  kalasam(m, x, h + H * .58 * .64 * .24, z, .9, full ? 10 : 5)
}
/** The gilded mast before a temple, with its three crossbars and bells, on a stepped base. */
export function mast(m: Mesher, x: number, z: number, h: number) {
  m.look(L.granite).box(x, -.4, z, 1.7, .7, 1.7, 'b').box(x, .3, z, 1.2, .35, 1.2, 'b'); m.look(L.gold); m.lathe(x, .65, z, [[.5, 0], [.55, .12], [.3, .24], [.24, .4], [.15, .5], [.13, h * .5], [.11, h - 1]], 14); for (let i = 1; i < 9; i++) m.lathe(x, .65 + i * (h - 1.4) / 9, z, [[.14, 0], [.19, .04], [.14, .08]], 12)
  for (let i = 0; i < 3; i++) { m.box(x + .55, h - .75 + i * .3, z, 1.2 - i * .12, .1, .16, ''); for (const e of [.35, .75, 1.05]) m.lathe(x + e, h - .92 + i * .3, z, [[.05, 0], [.03, .1], [0, .13]], 6) } m.lathe(x, h - .35, z, [[.12, 0], [.2, .2], [.08, .4], [0, .7]], 10)
}
export interface Form { hall: number; storeys: number; x: number; door: number; porch: number; peak: number; c: { x: number; z: number; r: number } }
/** The sizes that follow from outline and height. */
export function form(t: Item, s: Site): Form {
  const R = local(s), w = Math.hypot(s.at.to[0] - s.at.from[0], s.at.to[1] - s.at.from[1]), big = s.h > 10.5, hall = Math.max(3.3, Math.min(big ? 7.6 : 4.3, s.h * (big ? .5 : .56))), c = core(R, .8), door = Math.min(2.4, w * .4), porch = Math.min(w * .92, t.form === 'grand' ? 8.6 : 5.4)
  // The height raster holds a mean over a cell of several metres, so a thin tower stands higher than it says.
  return { hall, storeys: hall > 5.4 ? 2 : 1, x: w / 2, door, porch, peak: Math.max(s.h, hall + Math.min(8.5, c.r * 1.5)), c }
}
export function boards(t: Item, s: Site): { b: Board; z: number }[] {
  const T = TINT[t.paint ?? 0], f = form(t, s), n = t.name.split('|').length + (t.te ? t.te.split('|').length : 0), w = f.porch * .86, h = Math.min(1.5, .3 * n + .2)
  return [{ b: [f.x - w / 2, f.x + w / 2, f.hall + .38, f.hall + .38 + h, T.board, T.ink, [...(t.te ? t.te.split('|').map((q, i) => i ? q : '*' + q) : []), ...t.name.split('|')].join('|')], z: out(t, s) + .28 }]
}
const out = (t: Item, s: Site) => { const w = Math.hypot(s.at.to[0] - s.at.from[0], s.at.to[1] - s.at.from[1]), p = Math.min(w * .92, t.form === 'grand' ? 8.6 : 5.4); return room(s, w / 2 - p / 2, w / 2 + p / 2, 2.6, .35 + .9) - .9 }
/** Where the mast stands, 0 for no room. */
const flag = (t: Item, s: Site) => { const O = out(t, s), x = Math.hypot(s.at.to[0] - s.at.from[0], s.at.to[1] - s.at.from[1]) / 2, z = room(s, x - 1, x + 1, O + 4.4, 0) - 1; return s.clear > 6 && z > O + 2.2 ? z : 0 }
export function temple(m: Mesher, t: Item, s: Site, step: 'far' | 'walls' | 'roof' | 'front' | 'close') {
  const T = TINT[t.paint ?? 0], f = form(t, s), R = local(s), sd = seed(t.id), far = step === 'far', O = out(t, s), S = sides(R)
  if (far || step === 'walls') {
    const open = !far && t.id === OPEN; shell(m, R, paint(T.wall), -1.2, f.hall, open ? { x0: f.x - HALL.half, x1: f.x + HALL.half, h: .54 + HALL.high } : undefined, { ...L.roof, col: 0xa29a88 }); band(m, R, L.granite, -1.2, 1.65, .12); band(m, R, plain(T.trim), f.hall - .32, .26, .3); band(m, R, plain(T.line), f.hall - .06, .16, .62); rail(m, R, paint(T.wall), f.hall + .1, .5)
    if (!far) for (const q of S) along(m, q, w => {
      for (let i = 0; i < w / .36; i++) { m.look(i % 2 ? plain(0xc9c2b2, .7) : plain(0x8f2a22, .7)); const a = i * .36, b = Math.min(w, a + .36); if (open && q.front && b > f.x - HALL.half && a < f.x + HALL.half) continue; m.quad([a, .46, .02], [b, .46, .02], [b, 1.05, .02], [a, 1.05, .02]) }
      const k = Math.max(1, Math.round(w / 3.1)); m.look(plain(T.trim)); for (let i = 0; i <= k; i++) { const x = Math.min(w - .16, Math.max(.16, w * i / k)); m.look(plain(T.line)).box(x, 1.05, .07, .32, f.hall - 1.4, .14, 'nb'); m.look(plain(T.trim)).box(x, 1.05, .1, .42, .2, .2, 'nb').box(x, f.hall - .62, .1, .46, .3, .24, 'n') }
      if (f.storeys > 1) m.look(plain(T.line)).box(w / 2, f.hall / 2 + .1, .12, w, .2, .24, 'n')
      for (let j = 0; j < f.storeys; j++) for (let i = 0; i < k; i++) { const x = w * (i + .5) / k; if (w / k < 1.9 || q.front && Math.abs(q.from[0] + x - f.x) < f.porch / 2 + .2) continue; const y = f.hall / f.storeys * j + (j ? .75 : 1.45), h = f.hall / f.storeys * (j + 1) - y - (f.storeys > 1 ? .7 : .95); archWindow(m, x, y, Math.min(1.3, w / k * .5), Math.max(.9, h), j ? 'round' : 'ogee', T.trim, 0x272b30, 0x6e5a44); if (!j) m.look(plain(T.line)).box(x, y + Math.max(.9, h) + .26, .16, Math.min(1.3, w / k * .5) + .5, .08, .34, 'n') }
    })
  }
  if (far || step === 'roof') {
    const c = f.c, y = f.hall + .1, H = f.peak - f.hall, w = Math.min(c.r * 1.5, 7.5), k = t.form ?? ''
    if (k === 'north') spire(m, c.x, y, c.z, w * .86, Math.max(H, w * 1.25), T, !far); else if (k === 'kerala') tiled(m, c.x, y, c.z, w, w, Math.max(3.2, H * .9), T, !far); else tower(m, c.x, y, c.z, w, w, H > 6 ? 4 : H > 3.6 ? 3 : 2, Math.max(2.6, H), T, false, !far)
    if (k === 'grand' || k === 'south' && s.h > 7.4) { const g = Math.min(f.porch * (k === 'grand' ? .95 : .8), 7.6), G = Math.min(k === 'grand' ? 9 : 5.4, H * 1.05); tower(m, f.x, f.hall + .1, -g * .27 - .3, g, g * .46, k === 'grand' ? 4 : 3, G, T, true, !far) }
  }
  if (step === 'close') for (const q of S) along(m, q, w => { const k = Math.floor(w / 2.6); for (let i = 0; i < k; i++) { const x = w * (i + .5) / k, X = q.from[0] + (q.to[0] - q.from[0]) * x / w; if (q.front && Math.abs(X - f.x) < f.porch / 2 + .5) continue; shrine(m, x, f.hall + .6, -.42, .95, sd + i, T, true) } m.look(clay(T.tower[1])); for (let i = 0; i < w / .5; i++) { m.look(clay(T.tower[i % 6])).box(Math.min(w - .1, .25 + i * .5), f.hall + .1, .02, .26, .34, .06, 'nb') } })
  if (far) { slab(m, paint(T.wall), f.x - f.porch / 2, f.x + f.porch / 2, f.hall - .4, f.hall + .3, O + .25, 0); return }
  if (step === 'front') {
    const p = f.porch, h = Math.min(3.9, f.hall - .55), x = f.x, base = .54; steps(m, L.step, x, p * .7, 3, base, O + .1); m.look(L.granite).box(x, -.8, O / 2, p + .3, .8 + base, O + .3, 'nb')
    if (t.id === OPEN) sanctum(m, x, base); else { doors(m, x, base, f.door, Math.min(2.7, h - .7), .02, plain(T.line)); m.look(clay(T.tower[2])); horseshoe(m, x, base + Math.min(2.7, h - .7) + .12, .1, .34, T.tower[1], T.line); figure(m, x, base + Math.min(2.7, h - .7) + .26, .2, .5, sd, T) }
    const n = p > 7 ? 6 : p > 4.4 ? 4 : 2; for (let i = 0; i < n; i++) { const q = x - p / 2 + .25 + (p - .5) * i / (n - 1), z = O - .12, H = h - base; m.look(clay(T.trim)).box(q, base, z, .46, .5, .46, 'b').box(q, h - .34, z, .62, .16, .62, ''); m.look(clay(T.wall)); m.lathe(q, base + .5, z, [[.2, 0], [.23, .08], [.17, .18], [.16, H * .3], [.21, H * .34], [.16, H * .38], [.15, H - .95], [.22, H - .88]], 12); m.look(clay(T.line)).box(q, h - .18, z, .9, .18, .36, '') }
    m.look(paint(T.wall)).box(x, h, O / 2, p + .3, f.hall + .3 - h, O + .3, 'n'); // Between the pillars' lintel and the roof edge of a two-storeyed hall: a row of niches with figures.
    if (f.hall - h > 2.1) { const k = Math.max(3, Math.round(p / 1.5)), H = f.hall - h - .75; for (let i = 0; i < k; i++) { const q = x + p * ((i + .5) / k - .5); m.push().move(0, 0, O + .15); archWindow(m, q, h + .42, Math.min(.95, p / k * .6), H - .35, i % 2 ? 'round' : 'ogee', T.trim, i % 2 ? 0x2b3037 : T.tower[(i + 1) % 6]); if (!(i % 2)) figure(m, q, h + .44, .16, Math.min(1.5, H * .62), sd + i * 5, T); m.pop() } }
    m.look(plain(T.trim)).box(x, h + .05, O / 2 + .06, p + .5, .16, O + .5, 'n').box(x, f.hall + .24, O / 2 + .06, p + .5, .12, O + .5, 'n'); m.look(plain(T.line)).box(x, f.hall + .1, O / 2 + .2, p + .9, .14, O + .8, 'n')
    const y = boards(t, s)[0].b, z = O + .25; m.look(plain(T.line)).box(x, y[2] - .06, z - .12, y[1] - y[0] + .2, y[3] - y[2] + .12, .24, 'b'); for (const e of [-1, 1]) { shrine(m, x + e * (p / 2 - .1), f.hall + .4, O * .5, .8, 1, T, true) } horseshoe(m, x, y[3] + .02, z - .06, .4, T.tower[1], T.line); figure(m, x, y[3] + .14, z + .05, .62, sd + 3, T)
    strung(m, [x - p / 2, h - .02, O + .16], [x, h - .02, O + .18], [0xd98a1c, 0xe0b62c, 0xc8541c], .09, .3, true); strung(m, [x, h - .02, O + .18], [x + p / 2, h - .02, O + .16], [0xd98a1c, 0xe0b62c, 0xc8541c], .09, .3, true)
    m.look(L.gold); m.bar([x + f.door * .8, h, O * .5], [x + f.door * .8, h - .75, O * .5], .012, .012, 4); m.lathe(x + f.door * .8, h - 1.1, O * .5, [[.2, 0], [.17, .08], [.11, .26], [.03, .34]], 12)
    pole(m, Math.max(.4, f.x - p / 2 - .7), f.hall + .1, -.8, 3.2, 0xd2691e); if (t.form !== 'north') pole(m, f.c.x + f.c.r * .8, f.hall + .1, f.c.z, 2.6, 0xc8541c, -1)
    if (flag(t, s)) mast(m, x, flag(t, s), f.hall + 3.2)
    // Shoes and coconuts: what stands beside the steps of every temple.
    if (s.clear > 2.6) { const q = x + p / 2 + .9; m.look(metal(0x6d7478)); for (let i = 0; i < 3; i++) m.box(q, .25 + i * .38, .3, 1.4, .03, .4, ''); for (const e of [-.7, .7]) m.box(q + e, 0, .3, .04, 1.2, .4, 'b'); for (let i = 0; i < 12; i++) { m.look({ col: [0x2c2420, 0x5a3a28, 0x223044, 0x7a2c2c][i % 4], rough: .8 }).box(q - .58 + (i % 6) * .22, .28 + Math.floor(i / 6) * .38, .32, .09, .07, .25, 'b') } }
  }
}
export const reach = (t: Item, s: Site): P2[] => { const f = form(t, s); return [[f.x, Math.max(flag(t, s) + 1, out(t, s) + 1.2)], [f.x + f.porch / 2 + 1.7, .6]] }
/** Walls for the rider: porch and mast. */
export const solid = (t: Item, s: Site): [number, number, number, number, number][] => { const f = form(t, s), O = out(t, s), a = f.x - f.porch / 2, b = f.x + f.porch / 2, q: [number, number, number, number, number][] = [[a, 0, a, O, f.hall], [a, O, b, O, f.hall], [b, O, b, 0, f.hall]]; const z = flag(t, s); if (z) { q.push([f.x - .8, z, f.x + .8, z, 3], [f.x, z - .8, f.x, z + .8, 3]) } return q }
