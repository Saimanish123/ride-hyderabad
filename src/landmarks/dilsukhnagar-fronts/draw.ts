import { GLASS, ROOMS, type Look, type Mesher } from '../../core/mesh'
import type { Board, Front, Kind } from './facts'
import { L, WALL, hex } from './looks'
import { DEEP, dummy, shop, trade } from './shop'
import { BLOCKS, FRONTS, HOUSES, house, on, street, type Id, type P2 } from './site'
import type { Ground } from '../../core/ground'
/** A slab on the wall from (x0, y0) to (x1, y1), from `z0` to `z` out. Its back is left out. */
export const slab = (m: Mesher, k: Look, x0: number, x1: number, y0: number, y1: number, z: number, z0 = 0, skip = 'n') => m.look(k).box((x0 + x1) / 2, y0, (z + z0) / 2, x1 - x0, y1 - y0, z - z0, skip)
export const pane = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, u = Math.max(1, Math.round((x1 - x0) / 1.4)), v = 1) => m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], 0, 0, u, v)
/** Paint of a shutter as it looks after some years of sun and dust. */
const dim = (c = '#8b8f92') => { const v = hex(c), g = 0x6c; return [16, 8, 0].reduce((o, s) => o | Math.round((v >> s & 255) * .5 + g * .32) << s, 0) }
const R = (n: number) => { const y = Math.sin(n * 127.1 + 11.7) * 43758.5453; return y - Math.floor(y) }
/** How far a board hangs before the wall: later ones over earlier ones. */
export const out = (i: number) => .24 + i * .006
/** The boards over the shops stand on the edge of the slab above them, as nearly everywhere in the photos. */
const LEDGE = .5
/** How far the panel behind a board stands out, for the board hangs on it. */
export const lift = (f: Front, b: Board) => { let z = 0; for (const [k, x0, x1, y0, y1, o = .15] of f.panel ?? []) if (b[1] > x0 + .05 && b[0] < x1 - .05 && b[3] > y0 + .05 && b[2] < y1 - .05) z = Math.max(z, o + (k === 'slats' ? .1 : 0) - .1); if (!b[4]) for (const [k, x0, x1, y0, y1] of f.open ?? []) if (k === 'show' && b[1] > x0 && b[0] < x1 && b[3] > y0 && b[2] < y1) return .82; const H = f.shopH ?? 2.8; return z < .3 && f.shops.length && b[2] >= H - .15 && b[2] < H + .9 ? LEDGE : z }
/** The board without its words: they come as a picture (signs.ts). A board without a colour is letters alone: on a frame on the roof, or before a display window. */
export function board(m: Mesher, b: Board, i: number, k = 1, z = 0) {
  const [x0, x1, y0, y1, bg] = b; if (!bg) return
  m.look({ col: hex(bg), rough: .55, age: .4, glow: .12 }).box((x0 + x1) / 2 * k, y0, z + out(i) / 2 + .02, (x1 - x0) * k, y1 - y0, out(i) - .04, 'n')
}
function wallOf(m: Mesher, kind: Kind, x0: number, x1: number, y0: number, y1: number, z: number, far: boolean) {
  slab(m, kind === 'slats' ? { ...WALL.slats, col: 0x4a3b31 } : WALL[kind], x0, x1, y0, y1, z)
  if (kind === 'slats' && !far) { m.look(WALL.slats); const n = Math.round((x1 - x0) / .42); for (let i = 0; i < n; i++) m.box(x0 + (x1 - x0) * (i + .5) / n, y0, z + .06, .16, y1 - y0, .12, 'nbt') }
}
const TINT = { glass: GLASS.grey, blue: GLASS.blue, black: GLASS.black } as const
function openings(m: Mesher, f: Front, k: number, seed: number, far: boolean) {
  for (const [j, [kind, a, b, y0, y1, n = 1]] of (f.open ?? []).entries()) {
    const x0 = a * k, x1 = b * k, s = seed + j * 13
    if (kind === 'glass' || kind === 'blue' || kind === 'black') {
      const [tint, mirror] = TINT[kind]; m.glass(tint, mirror, .4, s, { rooms: ROOMS.office, spandrel: 0, joints: 2 }); pane(m, x0, x1, y0, y1, .1, Math.max(n, 1), Math.max(1, Math.round((y1 - y0) / 1.6)))
      if (!far) { m.look(L.frame); for (const y of [y0, y1 - .06]) m.box((x0 + x1) / 2, y, .08, x1 - x0, .07, .14, 'n') }
    } else if (kind === 'louvre') { slab(m, L.deep, x0, x1, y0, y1, .06); if (!far) { m.look(L.white); const c = Math.round((y1 - y0) / .32); for (let i = 0; i < c; i++) m.box((x0 + x1) / 2, y0 + (y1 - y0) * i / c, .12, x1 - x0, .1, .16, 'nb') } }
    else if (kind === 'show') {
      slab(m, L.deep, x0, x1, y0, y1, .012); slab(m, L.frame, x0, x1, y0 - .12, y0, .8); slab(m, L.frame, x0, x1, y1, y1 + .1, .8); if (!far) { for (let i = 0; i < n; i++) dummy(m, x0 + (x1 - x0) * (i + .5) / n, y0, .36, s + i * 7); m.look(L.steel); const c = Math.round((x1 - x0) / 2.4); for (let i = 0; i <= c; i++) m.box(x0 + .03 + (x1 - x0 - .06) * i / c, y0, .76, .05, y1 - y0, .05, 'tb') }
    } else if (kind === 'win') {
      const w = (x1 - x0) / n, ww = Math.min(1.5, w * .62), rows = kind === 'win' && y1 - y0 > 4 ? n : 1
      for (let r = 0; r < rows; r++) for (let i = 0; i < (rows > 1 ? 1 : n); i++) {
        const c = rows > 1 ? (x0 + x1) / 2 : x0 + w * (i + .5), W = rows > 1 ? x1 - x0 : ww, h0 = rows > 1 ? y0 + (y1 - y0) * r / rows : y0, h1 = rows > 1 ? h0 + 1.3 : y1
        m.glass(GLASS.black[0], .45, .4, s + i * 7 + r, { rooms: ROOMS.flat, spandrel: 0, joints: 2 }); pane(m, c - W / 2, c + W / 2, h0, h1, .035, 2); if (far) continue
        m.look(L.ledge); m.box(c, h1 + .06, .25, W + .35, .07, .5, 'n'); m.look(L.white); m.box(c, h0 - .07, .05, W + .14, .07, .1, 'n')
        if (R(s + i * 3.1) < .3) { m.look(L.unit); m.box(c + (R(s + i) - .5) * .4, h0 - .72, .22, .8, .55, .34, 'n') } // guess: which windows have an air conditioner
      }
    } else { // open corridors and shells of floors
      slab(m, L.deep, x0, x1, y0, y1, .012); if (far) continue; const w = (x1 - x0) / n, W = WALL[f.wall]
      m.look(W); for (let i = 0; i <= n; i++) m.box(Math.min(x1 - .13, Math.max(x0 + .13, x0 + w * i)), y0, .1, .26, y1 - y0, .2, 'nbt'); if (f.wall !== 'concrete') { slab(m, W, x0, x1, y0, y0 + .85, .14); slab(m, L.ledge, x0, x1, y1, y1 + .12, .55) }
      for (let i = 0; i < n; i++) { const c = x0 + w * (i + .5); if (f.wall === 'concrete') continue; m.glass(GLASS.black[0], .3, .5, s + i, { rooms: ROOMS.flat, spandrel: 0, joints: 2 }); pane(m, c - w * .28, c + w * .28, y0 + .9, y1 - .15, .02, 2) }
    }
  }
}
/** An open way through a house: dark sides, daylight at its end. */
function passage(m: Mesher, l: number, r: number, H: number, d: number) {
  m.look({ col: 0x6f6a60, rough: .9, age: .7 }); m.quad([l, 0, 0], [l, 0, -d], [l, H, -d], [l, H, 0]); m.quad([r, 0, -d], [r, 0, 0], [r, H, 0], [r, H, -d]); m.quad([l, H, -d], [r, H, -d], [r, H, 0], [l, H, 0]); m.look({ ...L.step, col: 0x7d786e }).quad([l, .02, 0], [r, .02, 0], [r, .02, -d], [l, .02, -d]); m.look({ col: d > 5 ? 0xc9cdcb : 0x35322e, rough: .9, glow: d > 5 ? .12 : 0 }).quad([l, 0, -d], [r, 0, -d], [r, H, -d], [l, H, -d])
}
function shops(m: Mesher, f: Front, W: number, seed: number, far: boolean) {
  const H = f.shopH ?? 2.8, sum = f.shops.reduce((s, q) => s + q[0], 0); if (!sum) return; let x = 0; const wall = WALL[f.wall]
  if (far) { slab(m, L.void, 0, W, 0, H, .02); for (const [w, k, c] of f.shops) { const w1 = w * W / sum; if (k === 'shut') slab(m, { ...L.shut, col: dim(c) }, x + .15, x + w1 - .15, .1, H - .1, .05); x += w1 } return }
  for (const [i, [w, k, c]] of f.shops.entries()) {
    const a = x, b = x += w * W / sum, p = .14
    if (k === 'wall') { slab(m, wall, a, b, 0, H, .16); continue }
    slab(m, wall, a, a + p, 0, H, .16); slab(m, wall, b - p, b, 0, H, .16); const l = a + p, r = b - p
    if (k === 'pass') { passage(m, l, r, H, 9); continue }
    if (k === 'shut') { slab(m, { ...L.shut, col: dim(c) }, l, r, .12, H, .03); slab(m, L.step, l, r, 0, .12, .12); m.look(L.steel).box((l + r) / 2, .12, .05, r - l, .08, .06, 'n'); m.look(L.frame).box((l + r) / 2, H - .32, .1, r - l, .32, .2, 'n') }
    else if (k === 'open') {
      shop(m, trade(f, (a / W) * f.w, (b / W) * f.w), l, r, H, seed + i * 17); slab(m, L.step, l, r, 0, .18, .35); m.look(L.frame).box((l + r) / 2, H - .3, .08, r - l, .28, .16, 'n')
    } else if (k === 'stair') { passage(m, l, r, H, DEEP); m.look(L.step); for (let j = 0; j < 9; j++) m.box((l + r) / 2, .17 * j, -.15 - j * .28, r - l, .17, .28, 'nb') }
    else { m.glass(GLASS.clear[0], .2, 1, seed + i * 5, { rooms: ROOMS.lobby, spandrel: 0, joints: 2 }); pane(m, l, r, .32, H, .02, Math.max(2, Math.round((r - l) / 1.2))); m.look(L.step); for (let j = 0; j < 2; j++) m.box((l + r) / 2, 0, .45 - j * .16, r - l, .16 * (j + 1), .9 - j * .32, 'nb'); m.look(L.steel); for (const q of [l + .1, r - .1]) m.box(q, 0, .08, .08, H, .12, 'n') }
  }
  slab(m, L.ledge, 0, W, H - .02, H + .1, .82)
}
/** The front of one house. */
export function front(m: Mesher, id: Id, at: P2, y: number, g: Ground, far: boolean) {
  const f = FRONTS[id]; if (!f) return; const p = house(id), foot = street(g, p), top = HOUSES[id].y + HOUSES[id].h - foot, seed = parseInt(id.slice(-4), 36) % 211
  on(m, p, at, y, foot, W => {
    const k = W / f.w
    for (const [kind, x0, x1, y0, y1, z = .15] of f.panel ?? []) wallOf(m, kind, x0 * k, x1 * k, y0, Math.min(y1, top + .6), z, far)
    openings(m, f, k, seed, far); shops(m, f, W, seed, far); for (const [i, b] of f.boards.entries()) board(m, b, i, k, lift(f, b))
    for (const [i, b] of (f.crown ?? []).entries()) { board(m, b, i, k, -.7); if (far) continue; m.look(L.rust); const n = Math.max(2, Math.round((b[1] - b[0]) * k / 2.5)); for (let j = 0; j <= n; j++) { const x = (b[0] + (b[1] - b[0]) * j / n) * k; m.box(x, top - .9, -.75, .07, b[3] - top + .9, .07, 'b').bar([x, top - .5, -2], [x, b[3] - .2, -.8], .03, .03, 4) } if (!b[4]) for (const h of [b[2], b[3] - .1]) m.box((b[0] + b[1]) / 2 * k, h, -.75, (b[1] - b[0]) * k, .06, .06) }
    if (far) return
    // guess: pipes, and wires along the ledges.
    m.look(L.pipe); for (const x of [.12, W - .12]) m.bar([x, .1, .3], [x, top - .4, .3], .05, .05, 5)
  })
}
/** Walls and roofs of a block, the boundary of each roof, and small windows on the sides. */
export function bodies(m: Mesher, ids: readonly Id[], at: P2, y: number, far: boolean, g?: Ground) {
  for (const id of ids) {
    const h = HOUSES[id], f = FRONTS[id], side = WALL[f?.side ?? f?.wall ?? 'old'], face = f ? WALL[f.wall === 'slats' ? 'brown' : f.wall] : side, r = h.p.map(p => [p[0] - at[0], p[1] - at[1]] as const), a = h.y - y, t = a + h.h
    let area = 0; r.forEach((p, i) => { const q = r[(i + 1) % r.length]; area += p[0] * q[1] - q[0] * p[1] }); const ring = area > 0 ? [...r].reverse() : r
    const [b0, b1] = h.at.map(q => [q[0] - at[0], q[1] - at[1]]), is = (p: readonly number[], q: readonly number[]) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) < .1
    m.look(L.roof).cap(r, t - .9)
    ring.forEach((p, i) => {
      const q = ring[(i + 1) % ring.length], w = Math.hypot(q[0] - p[0], q[1] - p[1]); if (w < .05) return; const main = is(p, b0) && is(q, b1) || is(p, b1) && is(q, b0)
      m.look(main ? face : side)
      // The shop floor is left open here: the shops (shop.ts) have rooms behind their doors.
      const foot = main && !far && g && f?.shops.length ? street(g, house(id)) - y : NaN, H = f?.shopH ?? 2.8
      for (const [lo, hi] of foot === foot ? [[a - 3, foot], [foot + H, t]] : [[a - 3, t]]) m.quad([p[0], lo, p[1]], [q[0], lo, q[1]], [q[0], hi, q[1]], [p[0], hi, p[1]]); m.quad([q[0], t - .9, q[1]], [p[0], t - .9, p[1]], [p[0], t, p[1]], [q[0], t, q[1]])
      if (far || main) return
      // guess: the windows of the sides and backs; the photos show such walls only at a slant, with few windows.
      if (w < 6) return; const n = Math.floor(w / 5); m.push().move(p[0], a, p[1]).turn(Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI); m.look(L.ledge)
      for (let s = 1; 3.4 * s + 2 < h.h - .6; s++) for (let j = 0; j < n; j++) { if (R(i * 9 + s * 5 + j) < .25) continue; const c = w * (j + .5) / n; m.glass(GLASS.black[0], .4, .35, i * 30 + s * 9 + j, { rooms: ROOMS.flat, spandrel: 0, joints: 2 }); pane(m, c - .6, c + .6, 3.4 * s + .9, 3.4 * s + 2.1, .03, 2); m.look(L.ledge).box(c, 3.4 * s + 2.18, .2, 1.5, .07, .4, 'n') } m.pop()
    })
    if (far) { continue } m.look(L.ledge); ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], w = Math.hypot(q[0] - p[0], q[1] - p[1]); if (w > .3) m.push().move((p[0] + q[0]) / 2, t, (p[1] + q[1]) / 2).turn(Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI).box(0, 0, 0, w, .06, .2).pop() })
  }
}
/** guess: stair heads and water tanks, as on nearly every roof here. */
export function roofs(m: Mesher, ids: readonly Id[], at: P2, y: number, g: Ground) {
  for (const [i, id] of ids.entries()) { const h = HOUSES[id], p = house(id); if (id === 'xframe' || id === 'xjoyalukkas' || id === 'w1571408306') continue
    on(m, p, at, y, h.y + h.h, W => { if (W < 7) return; const x = W * (.3 + R(i) * .4), k = R(i * 3) > .5 ? 1 : -1; m.look(WALL.old).box(x, -.9, -6.5, 3, 3.3, 3.6, 'b'); m.look(L.tank); for (const d of [0, 1.7]) m.lathe(x + k * (3 + d), -.9, -5 - R(i + d) * 2, [[.7, 0], [.75, .2], [.75, 1.2], [.3, 1.5], [0, 1.52]], 10) }) }
}
