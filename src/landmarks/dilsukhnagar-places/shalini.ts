// Shalini, now a Miraj house, from the highway side (Mapillary, saritha53, 11 February 2020, CC BY-SA 4.0: 482093856182040, 1161180360974109, 876172936295246): a cream block of five storeys behind a wall with bars, upright
// piers, long bands of glass between cream parapets, a lower box set back on the roof. The wall by the road is in dilsukhnagar-fronts/places.ts. guess: how many piers, the entrance (wall and boards hide it), the other sides;
// the name on the building, which no picture shows.
import { GLASS, ROOMS, type Mesher } from '../../core/mesh'
import { L, band, metal, paint, plain, rail, roofTop, shell, sheetOf, slab, steps } from './kit'
import { along, local, sides, wide, type Board, type Item, type P2, type Site } from './site'
const CREAM = 0xc9b48c, PIER = 0xd3c19c, FLOORS = 5, OUT = 1.6
export const boards = (t: Item, s: Site): { b: Board; z: number }[] => { const w = wide(s.at), x = w / 2; return [{ b: [x - 6, x + 6, s.h - 2.6, s.h - .5, '#17181c', '#ffffff', `${t.te ? t.te + '|' : ''}*${t.name.toUpperCase()}`], z: .82 }, { b: [x - 3.4, x + 3.4, 3.3, 4, '', '#f4efe2', t.extra ?? ''], z: OUT + .1 }] }
export function shalini(m: Mesher, _: Item, s: Site, step: 'far' | 'walls' | 'roof' | 'front' | 'close') {
  const R = local(s), W = wide(s.at), H = s.h, u = H / FLOORS, far = step === 'far', wall = paint(CREAM, .7)
  if (far || step === 'walls') {
    shell(m, R, wall, -1.2, H); rail(m, R, wall, H, .9, .2); if (!far) band(m, R, plain(0x6b655a, .8), -1.2, 1.9, .05)
    for (const e of sides(R)) along(m, e, w => { if (w < 6) return; m.glass(...GLASS.black, .5, 11, { rooms: ROOMS.lobby }); for (let i = 1; i < FLOORS; i++) if (e.front || i % 2) sheetOf(m, .6, w - .6, i * u + 1.15, i * u + u - .35, .04, Math.round(w / 1.8), 1); if (far) return
      for (let i = 1; i <= FLOORS; i++) m.look(paint(PIER, .6)).box(w / 2, i * u - .35, .22, w, .3, .44, 'n').box(w / 2, i * u + .95, .14, w, .16, .28, 'n'); const k = e.front ? 6 : Math.max(2, Math.round(w / 7)); m.look(paint(PIER, .6)); for (let i = 0; i <= k; i++) m.box(Math.min(w - .4, Math.max(.4, w * i / k)), -1.2, .34, .8, H + 1.9, .68, 'nb')
      m.look(metal(0x4a4d50)); for (let i = 1; i < FLOORS; i++) if (e.front || i % 2) for (let j = 1; j < w / 1.8; j++) m.box(j * 1.8, i * u + 1.12, .06, .06, u - 1.45, .06, 'nb'); m.look(L.pipe); m.bar([1.2, 0, .1], [1.2, H, .1], .07, .07, 6) })
  }
  if (far || step === 'roof') { const X = R.map(p => p[0]), Z = R.map(p => p[1]), x = (Math.min(...X) + Math.max(...X)) / 2, z = (Math.min(...Z) + Math.max(...Z)) / 2; m.look(wall).box(x, H, z, W * .56, 3.1, 12, 'b').box(x + 3, H + 3.1, z, W * .26, 2.1, 7, 'b'); m.look(paint(PIER, .6)).box(x, H + 3, z, W * .56 + .5, .22, 12.5, ''); if (!far) { roofTop(m, R, H, 7, CREAM); m.look(L.unit); for (let i = 0; i < 4; i++) m.box(x - 6 + i * 2.6, H + 3.22, z - 3.8, 1.9, 1.4, 1.3, 'b') } }
  if (step === 'front') {
    const x = W / 2; steps(m, L.step, x, 11, 3, .45, .5); m.look(L.granite).box(x, -.8, .5, 11.4, 1.25, 1, 'nb'); m.glass(...GLASS.clear, .9, 3, { rooms: ROOMS.lobby }); sheetOf(m, x - 4.6, x + 4.6, .45, 3, .72, 6, 1); m.look(metal(0x8d9296)); for (let i = 0; i <= 6; i++) m.box(x - 4.6 + 9.2 * i / 6, .45, .75, .07, 2.6, .08, 'nb')
    m.look(paint(PIER, .5)).box(x, 3.05, OUT / 2, 11.6, .2, OUT, 'n'); m.look(plain(0x8e1f2a)).box(x, 3.2, OUT, 11.6, .9, .14, ''); m.look({ col: 0xf6f0dc, rough: .4, glow: .8 }); for (let i = 0; i < 5; i++) m.box(x - 4.4 + i * 2.2, 3.02, OUT / 2, .5, .03, .18, 't')
    const b = boards(_, s)[0].b; m.look(plain(0x17181c)).box(x, b[2] - .08, .74, b[1] - b[0] + .2, b[3] - b[2] + .16, .14, ''); m.look(L.rust); for (let i = 0; i < 4; i++) m.box(b[0] + 1.5 + i * 3, b[2], .4, .1, b[3] - b[2], .7, 'n')
  }
  if (step === 'close') { for (let i = 0; i < 4; i++) { const x = W * [.1, .2, .8, .9][i]; slab(m, plain(0x2a2a2a), x - .8, x + .8, .9, 3, .76, .68); for (let k = 0; k < 2; k++) slab(m, { col: [0x8c2f26, 0x2f4a6e, 0xc58a2e, 0x3f6a4a, 0x5a2f5e, 0xb7ab92, 0x7c2a24, 0x2c4a70][i * 2 + k], rough: .5 }, x - .72, x + .72, .98 + k, 1.92 + k, .79, .76) } }
}
export const reach = (_: Item, s: Site): P2[] => [[wide(s.at) / 2, OUT + 1.2]]
