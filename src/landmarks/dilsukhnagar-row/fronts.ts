import { GLASS, ROOMS, type Look, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { word } from '../metro-stations/boards'
import { NAMES } from './names'
import { HOUSES, long, near, type House } from './site'
// On a front: x from its left end, y over the street, z out from the wall, all in metres. Numbers without a remark are measured in the panorama (site.ts); the storeys behind the viaduct cannot be seen in
// it. guess: whatever stands between about 4 and 9 m over the street, the backs and the sides, and every surface's roughness and age. The big pictures of saris and jewels are left as plain panels.
const L = {
  plaster: { tex: TEX.plaster_stained, col: 0xb9b3a6, rough: .92, age: .75 }, grey: { tex: TEX.plaster_clean, col: 0x9c9d9a, rough: .9, age: .55 }, roof: { tex: TEX.concrete, rough: .95, age: .9 },
  cream: { tex: TEX.ceramic_tile, col: 0xc9c6bd, rough: .5, age: .45 }, tile: { tex: TEX.acp_panel, col: 0xb9bdb8, rough: .5, metal: .1, age: .5 }, red: { tex: TEX.acp_panel, col: 0xb3182c, rough: .45, age: .3 },
  board: { col: 0xa81c30, rough: .5, age: .3, glow: .12 }, sheet: { tex: TEX.corrugated, col: 0xb01f2e, rough: .55, metal: .1, age: .35 }, blue: { tex: TEX.acp_panel, col: 0x2f6fae, rough: .5, age: .35 },
  yellow: { tex: TEX.acp_panel, col: 0xc9a45c, rough: .5, age: .35 }, white: { col: 0xe9e7df, rough: .6, age: .3, glow: .15 }, dark: { tex: TEX.acp_panel, col: 0x3f4749, rough: .45, age: .3 }, teal: { col: 0x5f8f86, rough: .4, age: .2 },
  picture: { col: 0xc4bcc0, rough: .6, age: .35 }, void: { col: 0x1b1d20, rough: .8, age: .1 }, steel: { tex: TEX.galvanised, col: 0x8d9296, rough: .5, metal: .5, age: .5 }, rust: { col: 0x6b5a50, rough: .8, metal: .2, age: .6 },
  brown: { col: 0x3a2a2c, rough: .45, age: .15 }, letter: { col: 0xf1efe9, rough: .4, age: .1, glow: .35 }, gold: { col: 0xe2b64a, rough: .4, age: .1, glow: .3 }, navy: { col: 0x26304e, rough: .45, age: .15 }, step: { tex: TEX.granite_clad, col: 0x5e6266, rough: .4, age: .5 },
  mint: { tex: TEX.plaster_clean, col: 0xa9bfae, rough: .9, age: .5 }, trim: { tex: TEX.plaster_clean, col: 0xdcdcd2, rough: .85, age: .4 }, lilac: { tex: TEX.plaster_clean, col: 0xa48bb0, rough: .9, age: .45 }, pale: { tex: TEX.plaster_clean, col: 0xd8d0da, rough: .9, age: .4 }, sign: { col: 0xd8b93a, rough: .5, age: .25, glow: .12 },
} satisfies Record<string, Look>
/** Draws in the frame of a front. */
const on = (m: Mesher, y: number, h: House, f: (w: number) => void) => { const [x, z] = near(h.from); m.push().move(x, h.y - y, z).turn(Math.atan2(h.to[1] - h.from[1], h.to[0] - h.from[0]) * 180 / Math.PI); f(long(h)); m.pop() }
/** A slab on the wall from (x0, y0) to (x1, y1), `z` thick. Its back is left out. */
const slab = (m: Mesher, k: Look, x0: number, x1: number, y0: number, y1: number, z: number, z0 = 0) => m.look(k).box((x0 + x1) / 2, y0, (z + z0) / 2, x1 - x0, y1 - y0, z - z0, 'n')
const pane = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, u = Math.max(1, Math.round((x1 - x0) / 1.4)), v = 1) => m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], 0, 0, u, v)
/** Shop windows behind glass at the foot of a front. */
const shop = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, seed: number) => { m.glass(GLASS.clear[0], .2, .95, seed, { rooms: ROOMS.shop, spandrel: 0, joints: 2 }); pane(m, x0, x1, y0, y1, z) }

/** Walls and flat roofs of all houses; the walls that face no street carry rows of windows. */
export function bodies(m: Mesher, y: number, far: boolean) {
  for (const h of Object.values(HOUSES) as House[]) {
    const r = h.ring.map(near), a = h.y - y, end = (p: readonly number[]) => [h.from, h.to].some(e => e[0] === p[0] && e[1] === p[1])
    m.look(L.plaster).prism(r, a - 3, a + h.top - .9, false); m.look(L.roof).cap(r, a + h.top - .9)
    let area = 0; r.forEach((p, i) => { const q = r[(i + 1) % r.length]; area += p[0] * q[1] - q[0] * p[1] })
    // The parapet, seen from the roof.
    m.look(L.plaster); r.forEach((p, i) => { const q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); m.push().move((p[0] + q[0]) / 2, a + h.top - .9, (p[1] + q[1]) / 2).turn(Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI).box(0, 0, 0, l, .9, .16).pop() })
    if (far) continue
    // guess: windows of the sides and backs.
    h.ring.forEach((p, i) => {
      const q = h.ring[(i + 1) % h.ring.length], [s, e] = area > 0 ? [q, p] : [p, q], l = Math.hypot(e[0] - s[0], e[1] - s[1]); if (l < 5 || end(p) && end(q)) return
      const [x, z] = near(s); m.push().move(x, a, z).turn(Math.atan2(e[1] - s[1], e[0] - s[0]) * 180 / Math.PI); const k = Math.max(1, Math.floor(l / 4.2))
      for (let f = 1; 3.4 * f + 2 < h.top - 1; f++) for (let j = 0; j < k; j++) { const c = l * (j + .5) / k; m.glass(GLASS.black[0], .5, .35, i * 40 + f * 9 + j, { spandrel: 0, joints: 0 }); pane(m, c - .75, c + .75, 3.4 * f + .9, 3.4 * f + 2.2, .02, 2); m.look(L.grey).box(c, 3.4 * f + 2.3, .2, 1.8, .08, .4) } m.pop()
    })
  }
}
/** J.C. Brothers in pale tiles, and beside it the narrow blue front that reaches over the gap to the next house. */
export function jc(m: Mesher, y: number, far: boolean) {
  on(m, y, HOUSES.jc, () => {
    slab(m, L.cream, 0, 7.3, 4.2, 19.4, .3); slab(m, L.blue, 7.3, 13, 3.9, 21, .45, -1.5); slab(m, L.picture, .5, 5.8, 10, 15.9, .38); slab(m, L.picture, 7.8, 12.1, 16.5, 20.3, .53)
    slab(m, L.void, 9.1, 11.2, 9.5, 15.9, .48); slab(m, L.white, 7.6, 12.5, 21, 22.3, .5, .3); if (far) { slab(m, L.void, 0, 13, 0, 4, .1); return }
    for (const [a, b, c, d] of [[.3, 6.1, 9.8, 10], [.3, 6.1, 15.9, 16.1], [.3, .5, 10, 15.9], [5.8, 6, 10, 15.9]]) slab(m, L.steel, a, b, c, d, .44); slab(m, L.cream, .3, 6.7, 16.9, 18.9, .42)
    // Steel lattice in the tall opening: one diagonal per storey field, to and fro.
    m.look(L.white); for (const x of [9.25, 11.05]) m.box(x, 9.5, .52, .14, 6.4, .1); for (let i = 0; i < 6; i++) { const a = 9.5 + i * 6.4 / 6, b = a + 6.4 / 6, s = i % 2 ? -1 : 1; m.bar([10.15 - s * .85, a, .52], [10.15 + s * .85, b, .52], .05, .05, 4); m.box(10.15, a, .52, 1.8, .09, .08) }
    slab(m, L.cream, 0, 7.3, 3.4, 4.2, .9); shop(m, .3, 7, .4, 3.4, .12, 11); shop(m, 7.6, 12.7, .4, 3.7, .12, 12); slab(m, L.step, 0, 13, 0, .4, .5)
  })
  if (!far) signs(m, y, 'front', 'jc')
}
/** Saree Niketan in a yellow frame, an open stair bay, and the dark front of KLM, Kalamandir until the name changed. */
export function saree(m: Mesher, y: number, far: boolean) {
  on(m, y, HOUSES.saree, w => {
    slab(m, L.yellow, -1.4, 9.1, 11.7, 20.7, .4); slab(m, L.white, -1.3, 9, 18, 20.2, .5); slab(m, L.picture, -.9, 8.1, 12.1, 17.6, .48); slab(m, L.white, -1.4, 9.1, 11.3, 11.7, .8); slab(m, L.trim, -1.4, 9.1, 4.4, 11.3, .3)
    slab(m, L.dark, 13.3, w - 1.6, 4.4, 18.4, .3); slab(m, L.plaster, w - 1.6, w, 0, 18, .12); slab(m, L.board, 16.8, 19.2, 14.9, 17.1, .42); slab(m, L.teal, 14.1, 22, 13.1, 13.9, .5); slab(m, L.void, 9.1, 13.3, .3, 18.6, .02); if (far) { slab(m, L.void, -1.4, w - 1.6, 0, 4.2, .1); return }
    shop(m, 14.3, 21.8, 10.1, 13.1, .34, 21); slab(m, L.trim, -1.4, 9.1, 3.8, 4.4, 1); shop(m, -1, 8.8, .5, 3.8, .12, 22); shop(m, 13.7, w - 1.9, .5, 4.2, .12, 23); slab(m, L.step, -1.4, w - 1.6, 0, .5, .6)
    // The stair bay: floors with railings, blank boards, a flat arch on top.
    for (let f = 0; f < 5; f++) { const h = 3.6 + f * 3.4; slab(m, L.grey, 9.1, 13.3, h, h + .3, .25); m.look(L.steel); for (const r of [.55, 1]) m.box(11.2, h + .3 + r, .2, 4.1, .05, .05); if (f > 1) slab(m, L.white, 9.5, 12.9, h + 1.5, h + 2.7, .27, .22) }
    m.look(L.grey); for (let i = 0; i < 10; i++) { const t = (j: number): [number, number] => [11.2 - Math.cos(j / 10 * Math.PI) * 2.1, 18.4 + Math.sin(j / 10 * Math.PI) * 1.2], [a, b] = [t(i), t(i + 1)]; m.quad([a[0], 17.6, .34], [b[0], 17.6, .34], [b[0], b[1], .34], [a[0], a[1], .34]) }
    slab(m, L.brown, 13.28, 13.5, 4.42, 18.42, .36); slab(m, L.brown, w - 1.8, w - 1.58, 4.42, 18.42, .36)
  })
  if (!far) signs(m, y, 'front', 'saree')
}
/** R.S. Brothers: pale panels between four red strips, the sign on the roof, wide steps to the door. */
export function rs(m: Mesher, y: number, far: boolean) {
  on(m, y, HOUSES.rs, w => {
    slab(m, L.tile, 0, 13, 4.6, 19.3, .35); for (const [a, b] of [[0, .6], [3.2, 3.7], [8.9, 9.4]]) slab(m, L.red, a, b, .5, 19.5, .5); slab(m, L.red, 13, w, .5, 19.9, .5); slab(m, L.board, 0, 13.8, 20.1, 22, .55, .25); if (far) { slab(m, L.void, .6, 13, 0, 4.4, .1); return }
    // Joints of the panels, every second one a hand deeper, as in the picture.
    m.look(L.grey); for (const [a, b, n] of [[.6, 3.2, 2], [3.7, 8.9, 4], [9.4, 13, 3]]) for (let i = 1; i < n; i++) m.box(a + (b - a) * i / n, 4.6, .36, .05, 14.7, .03); for (let h = 6.4; h < 19; h += 1.85) m.box(6.5, h, .36, 13, .04, .03)
    for (const [a, b, s] of [[.7, 3.1, 31], [9.5, 12.9, 32]]) shop(m, a, b, 1.2, 4.4, .15, s); slab(m, L.board, 3.7, 8.9, 3.7, 4.6, .7); m.glass(GLASS.clear[0], .15, 1, 33, { rooms: ROOMS.lobby, spandrel: 0, joints: 2 }); pane(m, 3.8, 8.8, 1.1, 3.7, .1); slab(m, L.step, .6, 13, 0, 1.1, .2)
    m.look(L.step); for (let i = 0; i < 6; i++) m.box(6.3, 0, .75 - i * .125, 5.2, .18 * (i + 1), 1.5 - i * .25, 'bn'); m.look(L.rust); for (let i = 0; i < 6; i++) { const x = .6 + i * 2.5; m.box(x, 18.4, -.15, .1, 3.5, .1).bar([x, 18.6, -2], [x, 21.6, -.1], .04, .04, 4) }
  })
  if (!far) signs(m, y, 'front', 'rs')
}
/** Sri Kamala Hospitals: a blue glass wall in a red line, a grey tower on the corner with a red box on top. */
export function kamala(m: Mesher, y: number, far: boolean) {
  on(m, y, HOUSES.kamala, w => {
    m.glass(GLASS.blue[0], .75, .3, 41, { rooms: ROOMS.office, spandrel: .1 }); m.quad([0, 12.2, .3], [19.9, 12.2, .3], [19.9, 20, .3], [0, 20, .3], 0, 0, 14, 2); slab(m, L.red, 0, 19.9, 20, 20.4, .5); slab(m, L.red, 0, 19.9, 11.1, 12.2, .5)
    slab(m, L.grey, 19.9, w, 0, 22.5, .35, -4); m.look(L.sheet).box(w - 1.9, 22.5, -1.6, 5.6, 3, 5.2, ''); slab(m, L.grey, 0, 19.9, 4.4, 11.1, .25); slab(m, L.steel, 1.2, 19.8, 22, 22.15, .3, -9); if (far) { slab(m, L.void, 0, 19.9, 0, 4.2, .1); return }
    // The red ring on the glass.
    m.look(L.red); for (let i = 0; i < 28; i++) { const p = (j: number, r: number): [number, number] => [17 + Math.cos(j / 28 * Math.PI * 2) * r * .9, 15.7 + Math.sin(j / 28 * Math.PI * 2) * r], a = p(i, 2), b = p(i + 1, 2), c = p(i + 1, 2.2), d = p(i, 2.2); m.quad([a[0], a[1], .36], [d[0], d[1], .36], [c[0], c[1], .36], [b[0], b[1], .36]) }
    for (const x of [1.4, 5.2, 9, 12.8, 16.6, 19.6]) m.look(L.red).box(x, 18.9, .2, .14, 3.1, .14); for (let f = 0; f < 5; f++) { m.glass(GLASS.black[0], .5, .4, 50 + f, { spandrel: 0 }); pane(m, 20.9, 22, 6 + f * 3.3, 7.6 + f * 3.3, .37, 1) }
    for (const f of [5.4, 8.5]) { m.glass(GLASS.blue[0], .6, .5, 60 + f, { rooms: ROOMS.office, spandrel: 0, joints: 2 }); pane(m, .8, 19, f, f + 1.9, .27) }
    for (const [a, b, s] of [[.4, 5, 71], [9, 19.5, 72]]) shop(m, a, b, .6, 4.2, .12, s); m.glass(GLASS.clear[0], .15, 1, 73, { rooms: ROOMS.lobby, spandrel: 0, joints: 2 }); pane(m, 5, 9, 1, 4.2, .1); slab(m, L.step, 0, 19.9, 0, .6, .3); m.look(L.step); for (let i = 0; i < 5; i++) m.box(7, 0, .7 - i * .14, 4, .2 * (i + 1), 1.4 - i * .28, 'bn')
  })
  if (!far) signs(m, y, 'front', 'kamala')
}
/** Two colleges in one house: pale green with three gables, then lilac with white uprights. guess: the seam between them stands 11.4 m from the corner. */
export function siddhartha(m: Mesher, y: number, far: boolean) {
  on(m, y, HOUSES.siddhartha, w => {
    slab(m, L.mint, 0, 11.4, 4, 16.4, .25); slab(m, L.lilac, 11.4, w, 4, 15.9, .25); slab(m, L.sign, 19.95, 26.47, 13.2, 15.6, .62, .3); if (far) { slab(m, L.void, 0, w, 0, 3.8, .1); return }
    for (const [c, h] of [[2, 16.2], [5.7, 18], [9.4, 16.2]]) { m.look(L.mint); m.quad([c - 1.75, 15.2, .4], [c + 1.75, 15.2, .4], [c + 1.75, h, .4], [c - 1.75, h, .4]); const t = m.v(c - 1.75, h, .4, 0, 0, 1, 0, 0), u = m.v(c + 1.75, h, .4, 0, 0, 1, 3.5, 0), v = m.v(c, h + 1.3, .4, 0, 0, 1, 1.7, 1.3); m.tri(t, u, v); m.look(L.trim).bar([c - 1.9, h - .05, .42], [c, h + 1.4, .42], .1, .1, 4).bar([c, h + 1.4, .42], [c + 1.9, h - .05, .42], .1, .1, 4)
      for (const f of [5, 8.6, 12.2]) { slab(m, L.trim, c - 1.05, c + 1.05, f, f + 2, .34); m.glass(GLASS.grey[0], .5, .5, 80 + c * f, { spandrel: 0, joints: 2 }); pane(m, c - .85, c + .85, f + .2, f + 1.8, .36, 2) } }
    m.look(L.pale); for (let x = 12.2; x < w; x += 1.6) m.box(x, 4, .4, .4, 11.9, .3); slab(m, L.pale, 11.4, w, 15.9, 16.2, .6); for (const f of [5, 8.6, 12.2]) for (let x = 12.6; x + 1 < w; x += 3.2) { if (f > 12 && x > 18 && x < 26.5) continue; m.glass(GLASS.grey[0], .5, .5, 90 + x * f, { spandrel: 0, joints: 0 }); pane(m, x, x + 1, f, f + 1.7, .27, 1) }
    for (let x = .4, i = 0; x + 3.2 < w; x += 3.6, i++) { shop(m, x, x + 3.2, .3, 3, .12, 100 + i); slab(m, L.grey, x + 3.2, x + 3.6, 0, 3.9, .25) } slab(m, L.trim, 0, w, 3.6, 4, .9); slab(m, L.step, 0, w, 0, .3, .5)
  })
  if (!far) signs(m, y, 'front', 'siddhartha')
}
/** On the roofs: the red sheet board of KLM on its lattice, sheds, tanks. */
export function roofs(m: Mesher, y: number) {
  on(m, y, HOUSES.saree, () => { m.look(L.sheet).box(20.7, 22.2, -1, 6.3, 3.8, .12, ''); m.look(L.rust); for (let i = 0; i < 4; i++) { const x = 17.8 + i * 1.93; m.box(x, 17.1, -1.15, .1, 8.6, .1).box(x, 17.1, -3, .1, 5, .1).bar([x, 17.4, -1.15], [x, 22, -3], .04, .04, 4).bar([x, 22, -3], [x, 25, -1.15], .04, .04, 4); if (i < 3) for (const h of [17.3, 19.7]) m.bar([x, h, -1.15], [x + 1.93, h + 2.3, -1.15], .04, .04, 4) } for (const h of [19.6, 22]) m.box(20.7, h, -1.15, 6, .08, .08) })
  // guess: water tanks and stair heads, as on nearly every roof here.
  for (const [h, x, z, w, d, t] of [[HOUSES.rs, 9, -24, 4, 5, 2.6], [HOUSES.saree, 6, -20, 4.5, 4, 2.6], [HOUSES.jc, 5, -22, 4, 4.6, 2.6], [HOUSES.kamala, 9, -14, 5, 4, 2.7]] as const) on(m, y, h, () => { m.look(L.plaster).box(x, h.top - .9, z, w, t + .9, d, ''); m.look({ col: 0x1d1f22, rough: .7, age: .5 }).lathe(x, h.top + t, z, [[.75, 0], [.8, .2], [.8, 1.2], [.3, 1.5], [0, 1.52]], 12) })
}
type Which = keyof typeof HOUSES
/** All names on the fronts: their faces, or the sides of the letters. */
export function signs(m: Mesher, y: number, part: 'front' | 'sides', only?: Which) {
  const put = (h: Which, k: Look, n: keyof typeof NAMES, x: number, at: number, z: number, em: number, d = .08) => { if (only && only !== h) return; on(m, y, HOUSES[h], () => { m.look(k); word(m, NAMES[n], x - NAMES[n].w * em / 2000, at, z, em, d, part) }) }
  put('jc', L.brown, 'jc', 3.5, 17.5, .42, .95); put('saree', L.brown, 'saree', 3.85, 18.95, .5, 1.12); put('saree', L.navy, 'mall', 3.85, 18.25, .5, .5); put('saree', L.letter, 'klm', 18, 15.7, .42, .95); put('saree', L.letter, 'klm', 20.7, 23.2, -.94, 2.3)
  put('rs', L.letter, 'rs', 6.9, 20.75, .55, 1.35); put('rs', L.gold, 'mega', 6.9, 20.25, .55, .42); put('kamala', L.letter, 'kamala', 9.9, 11.35, .5, .85); put('siddhartha', L.navy, 'siddhartha', 5.7, 11.45, .25, .6, .05); put('siddhartha', L.navy, 'ideal', 23.2, 14.35, .62, 1.25); put('siddhartha', L.navy, 'junior', 23.2, 13.5, .62, .62)
}
