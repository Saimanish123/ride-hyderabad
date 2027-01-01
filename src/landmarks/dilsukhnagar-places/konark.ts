// Konark theatre as Konark Theatre Road shows it (Mapillary, baddu, 10 November 2018, CC BY-SA 4.0: 1468841866792262, 834612677143378): the long side to the road is the front. An upper floor hangs over the ground floor, its underside
// slanting like the balcony behind it; cream wall, a wide band of dusty pink with nine tall slots between cream fins, a pilaster, plain pink after it; a coral coping that steps down to the north, where the red letters KONARK
// stand; the bare steel of a hoarding on the roof. The name is on the northern third, as the picture shows. Heights: the mapped one, parted as in the picture, +-0.5 m.
// guess: the ground floor (sheds and boards hide it), what stands left of the slots, the other three sides. The Commons photo "Konark Theatre.jpg" (Adbh266) shows the hall inside: red ceiling and red seats, not drawn.
import { PATTERN, GLASS, ROOMS, type Mesher } from '../../core/mesh'
import { L, band, lattice, metal, paint, plain, rail, roofTop, shell, sheetOf, slab, steps } from './kit'
import { along, local, rnd, sides, wide, type Board, type Item, type P2, type Site } from './site'
const CREAM = 0xc6b497, PINK = 0xa5655c, CORAL = 0xb0553f, OUT = 1.25
const Y = { hang: 4.3, lip: 5.1, band0: 6.2, band1: 9.4 }
const split = (W: number) => W * .52
export const boards = (t: Item, s: Site): { b: Board; z: number }[] => { const W = wide(s.at), x = split(W); return [{ b: [x + 1, Math.min(W - .6, x + 10.4), s.h - 1.9, s.h - .1, '', '#a63a28', '*KONARK'], z: OUT + .2 },
  { b: [W * .3, W * .7, 3.1, 3.95, '#7a1f1a', '#ffe9b0', `${t.te ?? ''}  ${t.extra ?? ''}`], z: .22 }, { b: [W * .16, W * .16 + 3, 2.72, 3.1, '#e9e4d6', '#7a1a1a', 'BOOKING OFFICE'], z: .08 }] }
export function konark(m: Mesher, _t: Item, s: Site, step: 'far' | 'walls' | 'roof' | 'front' | 'close') {
  const R = local(s), W = wide(s.at), H = s.h, x1 = split(W), far = step === 'far', h1 = H + .5, h2 = H - .5
  if (far || step === 'walls') {
    shell(m, R, paint(CREAM, .85), -1.2, H - .6); if (!far) { rail(m, R, paint(CREAM, .85), H - .6, .5, .2); band(m, R, plain(0x6b655a, .8), -1.2, 2, .05) }
    // The upper floor, its slanting underside and its two ends.
    const k = paint(CREAM, .75); for (const [a, b, h] of [[0, x1, h1], [x1, W, h2]] as const) { m.look(k); m.quad([a, Y.lip, OUT], [b, Y.lip, OUT], [b, h, OUT], [a, h, OUT]).quad([a, Y.hang, .01], [b, Y.hang, .01], [b, Y.lip, OUT], [a, Y.lip, OUT]).quad([a, h, OUT], [b, h, OUT], [b, h, -.4], [a, h, -.4]).quad([b, H - .7, -.4], [a, H - .7, -.4], [a, h, -.4], [b, h, -.4]) }
    for (const [x, h, o] of [[0, h1, 0], [W, h2, 1], [x1, h1, 1]] as const) { m.look(k); const P: [number, number, number][] = [[x, Y.hang, 0], [x, Y.lip, OUT], [x, h, OUT], [x, h, -.4], [x, Y.hang, -.4]]; const v = P.map(p => m.v(...p, o ? 1 : -1, 0, 0, p[2], p[1])); for (let i = 1; i < 4; i++) o ? m.tri(v[0], v[i + 1], v[i]) : m.tri(v[0], v[i], v[i + 1]) }
    slab(m, paint(PINK, .6), 0, W, Y.band0, Y.band1, OUT + .05, OUT); slab(m, paint(CORAL, .5), -.05, x1 + .05, h1 - .55, h1 + .02, OUT + .12, OUT); if (far) return
    for (const e of sides(R)) if (!e.front) along(m, e, w => { if (w < 4) return; const n = Math.max(1, Math.round(w / 4.6)); m.look(paint(PINK, .7)).box(w / 2, H - 1.4, .05, w, .5, .1, 'n'); m.look(paint(0xb3a285, .85)); for (let i = 0; i <= n; i++) m.box(Math.min(w - .25, Math.max(.25, w * i / n)), -1.2, .12, .45, H + .3, .24, 'nb')
      for (let i = 0; i < n; i++) { const x = w * (i + .5) / n; slab(m, L.void, x - .7, x + .7, H - 2.7, H - 2, .02); lattice(m, PATTERN.slats, 0x8d8a80, .16, .6, x - .7, x + .7, H - 2.7, H - 2, .06); if (i % 3 === 1) { m.look(plain(0x4a5a52, .7)).box(x, .1, .06, 1.6, 2.3, .08, 'nb'); m.look(L.ledge).box(x, 2.5, .3, 2, .08, .6, 'n') } } })
  }
  if (step === 'roof') {
    roofTop(m, R, H - .6, 5, CREAM); const x = W - 4, z = -3, w = 9, y = H - .6; m.look(L.rust); for (let i = 0; i <= 5; i++) { const q = x - w / 2 + w * i / 5; m.box(q, y, z, .09, 6.2, .09, 'b').bar([q, y, z - 2.4], [q, y + 4.6, z], .035, .035, 4) } for (let i = 1; i <= 5; i++) m.box(x, y + i * 1.18, z, w, .07, .07, ''); for (let i = 0; i < 5; i++) { const a = x - w / 2 + w * i / 5; m.bar([a, y + 1.2, z], [a + w / 5, y + 5.8, z], .025, .025, 4) }
    m.look(L.pipe); for (const q of [3.2, 8.4, x1 - .4]) m.bar([q, h1, .9], [q, h1 + 2.2, .9], .03, .03, 5); m.look(L.unit); for (let i = 0; i < 3; i++) m.box(4 + i * 2.4, H - .5, -9, 1.9, 1.3, 1.3, 'b')
  }
  if (step === 'front') {
    // Nine slots with cream fins between them, then the pilaster.
    const u = .62, a = x1 - .9 - 9 * u; for (let i = 0; i < 9; i++) slab(m, L.void, a + i * u, a + i * u + .3, Y.band0 + .55, Y.band1 - .5, OUT + .07, OUT + .05); m.look(paint(0xd2c3a8, .5)); for (let i = 0; i <= 9; i++) m.box(a + i * u - .16, Y.band0 + .45, OUT + .13, .14, Y.band1 - Y.band0 - .85, .2, 'n')
    m.look(paint(PINK, .6)).box(x1 - .3, Y.band0 - .1, OUT + .1, .42, Y.band1 - Y.band0 + .3, .22, 'n'); slab(m, paint(0xb8a488, .7), 0, W, Y.band0 - .16, Y.band0, OUT + .12, OUT); slab(m, paint(0xb8a488, .7), 0, W, Y.band1, Y.band1 + .14, OUT + .12, OUT)
    // Posts of the letters.
    m.look(L.rust); for (let i = 0; i < 6; i++) m.box(x1 + 1.8 + i * 1.55, H - 2, OUT + .1, .06, 1.9, .16, 'n')
    // Ground floor: columns under the lip, doors in the middle, ticket windows, frames with the week's films, no real ones.
    m.look(paint(0xb8a488, .8)); for (let i = 0; i <= 6; i++) m.box(.3 + (W - .6) * i / 6, -1.2, .16, .5, Y.hang + 1.2, .34, 'nb'); steps(m, L.step, W / 2, W * .5, 2, .3, .1); m.glass(...GLASS.clear, .9, 5, { rooms: ROOMS.lobby }); sheetOf(m, W * .36, W * .64, .3, 2.75, .06, 6, 1); m.look(metal(0x8d9296)); for (let i = 0; i <= 6; i++) m.box(W * .36 + W * .28 * i / 6, .3, .09, .07, 2.5, .08, 'nb')
    slab(m, paint(PINK, .6), W * .3 - .15, W * .7 + .15, 3, 4.05, .18); slab(m, plain(0xe0dac8), W * .16 - .1, W * .16 + 3.1, 2.68, 3.14, .06)
    for (const x of [W * .16 + .7, W * .16 + 2.3]) { slab(m, L.void, x - .5, x + .5, 1.1, 2, .04); lattice(m, PATTERN.bars, 0x8d9296, .1, .16, x - .5, x + .5, 1.1, 2, .08); m.look(L.granite).box(x, 1, .18, 1.2, .08, .32, 'n') }
    for (let i = 0; i < 5; i++) { const x = W * .73 + i * 1.5; if (x > W - .8) break; slab(m, plain(0x2a2a2a), x - .62, x + .62, .9, 2.8, .08); for (let k = 0; k < 3; k++) slab(m, { col: [0x8c2f26, 0xc58a2e, 0x2f4a6e, 0x3f6a4a, 0x5a2f5e, 0xb7ab92][Math.floor(rnd(i * 5 + k) * 6)], rough: .5 }, x - .55, x + .55, .96 + k * .6, 1.54 + k * .6, .1, .08) }
  }
  if (step === 'close') {
    // Rails for the queue and pipes down the wall.
    m.look(L.steel); for (const z of [1.1, 1.9]) { const a = W * .16 - .6, b = a + 4.6; for (const y of [.5, 1]) m.bar([a, y, z], [b, y, z], .025, .025, 6); for (let i = 0; i <= 4; i++) m.bar([a + (b - a) * i / 4, .02, z], [a + (b - a) * i / 4, 1, z], .025, .025, 6) }
    m.look(L.pipe); for (const x of [.8, x1 + .3, W - .8]) m.bar([x, 0, .08], [x, Y.hang, .08], .05, .05, 6)
  }
}
export const reach = (_: Item, s: Site): P2[] => [[wide(s.at) / 2, OUT + 1]]
