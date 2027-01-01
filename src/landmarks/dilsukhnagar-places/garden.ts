// What the open photos of Priyadarshini Park at Saroornagar Lake show (Wikimedia Commons, Saroornagar lake and Priyadarshini Park pictures, CC BY-SA 4.0): groups of carved stone pillars on round floors, clipped hedges beside the
// paths, round bushes, a planted mound, one tall lamp. guess: where in the park each of them stands, how many pillars, the sizes; the pattern on the mound, which shows a face in the photo, is rings of plants here.
import type { Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { L, metal, plain } from './kit'
import { rnd, toEdge, type P2 } from './site'
type Lie = (x: number, z: number) => number
const LEAF = [0x34452a, 0x3d4f2b, 0x465731], green = (m: Mesher, i: number) => m.look({ tex: TEX.lawn, tri: true, col: LEAF[i % 3], rough: 1, age: 0 })
/** Pillar circles from the middle of the park: across, back, pillars. */
const RINGS = [[-12, 26, 6], [14, -30, 4], [-6, 38, 4]] as const
/** Circles no tree may stand in: across, back, radius. */
export const BEDS: readonly (readonly [number, number, number])[] = [...RINGS.map(([x, z]) => [x, z, 4.8] as const), [9, 16, 5.8], [-16, -8, 2.2]]
/** A square shaft with cut bands, an eight-sided middle, a pot under a wide bracket. */
function pillar(m: Mesher, x: number, h: number, z: number, H: number) {
  m.look({ ...L.granite, col: 0x8b8478 }).box(x, h - .3, z, .62, .62, .62, 'b').box(x, h + .32, z, .46, H * .24, .46, 'b'); m.lathe(x, h + .32 + H * .24, z, [[.22, 0], [.26, .04], [.2, .1], [.19, H * .2], [.26, H * .22], [.2, H * .26], [.19, H * .36], [.28, H * .41], [.31, H * .46], [.2, H * .52]], 8); m.box(x, h + .32 + H * .76, z, .5, .1, .5, '').box(x, h + .42 + H * .76, z, .86, .16, .3, '').box(x, h + .42 + H * .76, z, .3, .16, .86, '')
  m.look({ ...L.granite, col: 0x6f695f }); for (const k of [.36, .58, .8]) m.box(x, h + .32 + H * .24 * k, z, .5, .05, .5, '')
}
export function garden(m: Mesher, R: readonly P2[], path: readonly P2[], c: { x: number; z: number; r: number }, y: Lie) {
  const put = (dx: number, dz: number, room: number, f: (x: number, h: number, z: number) => void) => { const x = c.x + dx, z = c.z + dz; if (toEdge(R, x, z) > room) f(x, y(x, z), z) }
  for (const [dx, dz, n] of RINGS) put(dx, dz, 5, (x, h, z) => { m.look({ tex: TEX.paver_zigzag, col: 0x9a6a58, rough: .9, age: .5 }); m.lathe(x, h - .2, z, [[3.4, 0], [3.4, .32], [0, .33]], 20); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + .4; pillar(m, x + Math.cos(a) * 2.5, h + .13, z + Math.sin(a) * 2.5, 2.7) } })
  // The mound: grass, two rings of red and yellow plants, a crown of white ones.
  put(9, 16, 6, (x, h, z) => { green(m, 1); m.lathe(x, h - .1, z, [[4.6, 0], [4.1, .5], [3, 1.05], [1.6, 1.4], [0, 1.5]], 22); for (const [r, up, n, col] of [[3.7, .7, 30, 0xa8382c], [2.4, 1.18, 20, 0xc99a2e], [1.1, 1.42, 10, 0xd8d3c4]] as const) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; m.look({ col, rough: .9, age: 0 }).lathe(x + Math.cos(a) * r, h + up - .1, z + Math.sin(a) * r, [[.16, 0], [.2, .1], [0, .24]], 5) } })
  put(-16, -8, 3, (x, h, z) => { m.look(L.step).box(x, h - .3, z, 1, .6, 1, 'b'); m.look(metal(0x9aa0a2)).bar([x, h, z], [x, h + 12, z], .13, .07, 8); m.look(metal(0x4a4e50)).lathe(x, h + 11.7, z, [[.75, 0], [.8, .08], [.1, .3]], 14); m.look({ col: 0xf6f2e0, glow: .8, rough: .4 }); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; m.box(x + Math.cos(a) * .72, h + 11.55, z + Math.sin(a) * .72, .34, .16, .34, 't') } })
  // Beside the walk: a hedge in stretches of 6 m and a round bush in every opening.
  let n = 0; for (let i = 0; i < path.length; i++) { const a = path[i], b = path[(i + 1) % path.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, s = toEdge(R, (a[0] + b[0]) / 2 - dz * 2, (a[1] + b[1]) / 2 + dx * 2) > toEdge(R, (a[0] + b[0]) / 2 + dz * 2, (a[1] + b[1]) / 2 - dx * 2) ? 1 : -1
    for (let t = 2; t < l - 7 && n < 90; t += 8.4, n++) { const P = (q: number, h: number, o: number): [number, number, number] => { const x = a[0] + dx * q - dz * s * (3.1 + o), z = a[1] + dz * q + dx * s * (3.1 + o); return [x, y(x, z) + h, z] }; if (toEdge(R, P(t, 0, .6)[0], P(t, 0, .6)[2]) < 2 || toEdge(R, P(t + 6, 0, .6)[0], P(t + 6, 0, .6)[2]) < 2) continue
      green(m, n); for (let k = 0; k < 3; k++) m.bar(P(t + k * 2, .32, 0), P(t + k * 2 + 2, .32, 0), .46, .46, 4, k === 0 || k === 2); const [x, h, z] = P(t + 7.1, 0, .1), r = .55 + rnd(n) * .2; green(m, n + 1); m.lathe(x, h - .05, z, [[r * .6, 0], [r, r * .5], [r * .95, r], [r * .6, r * 1.5], [0, r * 1.7]], 9) } }
  m.look(plain(0xb9b2a0))
}
