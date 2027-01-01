// Mosques. The open photo of the one at Saroornagar (Commons, Saroornagar Mosque.jpg, Adbh266, 21 October 2022, CC BY-SA 4.0) gives the form: white flat-roofed storeys, ochre pilasters over the whole height,
// a frieze of pointed arches in ochre under the parapet, one bay closed with white lattice blocks, tall arched windows with dark grilles, a pair of patterned metal doors under a dark board with white
// letters, slender minarets with loudspeakers at the corners. guess: that the others are built alike, in white and green; domes, heights of the minarets. No open photo shows them.
import { PATTERN, type Mesher } from '../../core/mesh'
import { L, arch, archWindow, band, lattice, metal, paint, plain, rail, shell, slab, steps } from './kit'
import { along, core, local, sides, type Board, type Item, type P2, type Site } from './site'
const TINT = [{ wall: 0xd2d3cb, trim: 0x3d7a55, dome: 0x3f7f5a, board: '#14502f', ink: '#f2efe0' }, { wall: 0xd3d2cc, trim: 0x9a6334, dome: 0xd3d2cc, board: '#2a2522', ink: '#efece4' }] as const
const onion = (m: Mesher, x: number, y: number, z: number, r: number, n = 20) => m.lathe(x, y, z, [[r * .92, 0], [r * 1.04, r * .24], [r * 1.06, r * .5], [r * .94, r * .84], [r * .68, r * 1.16], [r * .34, r * 1.4], [r * .1, r * 1.58], [0, r * 1.7]], n)
const crescent = (m: Mesher, x: number, y: number, z: number, h: number) => { m.look(L.gold); m.lathe(x, y, z, [[.05 * h, 0], [.09 * h, .14 * h], [.03 * h, .26 * h], [.06 * h, .38 * h], [.02 * h, .5 * h], [.02 * h, .62 * h]], 8); for (let i = 0; i < 9; i++) { const a = (-215 + i * 28.5) * Math.PI / 180, b = (-215 + (i + 1) * 28.5) * Math.PI / 180, R = .2 * h; m.bar([x + Math.cos(a) * R, y + .8 * h + Math.sin(a) * R, z], [x + Math.cos(b) * R, y + .8 * h + Math.sin(b) * R, z], .03 * h, .03 * h, 5) } }
const storeys = (s: Site) => Math.max(1, Math.round(s.h / 3.9)), door = (s: Site) => { const w = Math.hypot(s.at.to[0] - s.at.from[0], s.at.to[1] - s.at.from[1]); return { w, x: w * .5, d: Math.min(3.2, w * .36) } }
export const boards = (t: Item, s: Site): { b: Board; z: number }[] => { if (t.form === 'lake') { const w = door(s).w; return [{ b: [w * .68, w * .92, 3.1, 3.95, '#b02734', '#f4efe6', '*KHAN|FOOT WEAR'], z: .34 }] } const T = TINT[t.paint ?? 0], q = door(s), e = Math.min(q.w * .32, 2.6); return [{ b: [q.x - e, q.x + e, 3.75, 4.6, T.board, T.ink, '*' + t.name.toUpperCase()], z: .31 }] }
/**
 * The mosque by Saroornagar Lake, at the corner of Gaddiannaram Main Road, as three street pictures show its eastern side (Mapillary 845062523030625, 2885347405053741, 195335472412775, saritha52, 11 February 2020, CC BY-SA 4.0): three storeys
 * of pale blue-white plaster, light green piers the whole height with tall arched windows in pairs between them, a closed bay with two green bands at the rounded southern corner, a row of green points along the roof, one slim minaret, no
 * dome. A shoe shop has the northern end of the ground storey. guess: the other three sides, and how high the minaret rises: the pictures cut it off.
 */
function lakeside(m: Mesher, s: Site, step: 'far' | 'walls' | 'roof' | 'front' | 'close') {
  const R = local(s), S = sides(R), H = Math.max(9, s.h), u = H / 3, far = step === 'far', wall = paint(0xc3ccd8, .55), green = 0x7f9562, q = door(s)
  if (far || step === 'walls') {
    shell(m, R, wall, -1.2, H); rail(m, R, wall, H, .55, .18); if (!far) band(m, R, plain(0x6d6a64), -1.2, 1.5, .06)
    for (const e of S) along(m, e, w => {
      const k = Math.max(1, Math.round(w / 2.9)), b = w / k, shut = (i: number) => e.front && i === 0 && k > 2; m.look(plain(green)); for (let i = 0; i <= k; i++) m.box(Math.min(w - .15, Math.max(.15, b * i)), .1, .1, .3, H + .5, .2, 'nb')
      if (far) { m.box(w / 2, H + .55, 0, w, .5, .12, 'b'); return } m.box(w / 2, H - .08, .05, w, .14, .12, 'n')
      for (let i = 0; i < k; i++) { const x = b * (i + .5); if (shut(i)) { m.look(plain(green)); for (const y of [u, u * 2 + .2]) m.box(x, y, .05, b, .18, .12, 'n'); continue } if (b < 1.6) continue; for (let j = 0; j < 3; j++) if (!(e.front && !j && e.from[0] + x > q.w * .66)) archWindow(m, x, u * j + .85, Math.min(1.6, b * .58), u - 1.25, 'round', green, 0x22262a, 0xdfe3e6) }
    })
    return
  }
  if (step === 'roof') {
    for (const e of S) along(m, e, w => { const n = Math.max(2, Math.round(w / .85)); m.look(plain(green)); for (let i = 0; i < n; i++) { const x = w * (i + .5) / n; m.box(x, H + .55, -.05, .5, .34, .14, '').box(x, H + .89, -.05, .32, .2, .14, '').box(x, H + 1.09, -.05, .12, .16, .14, '') } })
    const x = q.w * .3, z = -3.2, y = H; m.look(wall).box(x, y, z, 1.3, .9, 1.3, 'b'); for (const [a, h] of [[.9, 2.6], [3.9, 2.4], [6.7, 1.7]] as const) { m.look(wall).lathe(x, y + a, z, [[.42, 0], [.38, .1], [.36, h]], 10); m.look(plain(green)).lathe(x, y + a + h, z, [[.36, 0], [.68, .2], [.72, .26], [.72, .4], [.4, .4]], 12); for (let i = 0; i < 8; i++) { const c = i / 8 * Math.PI * 2; m.bar([x + Math.cos(c) * .4, y + a, z + Math.sin(c) * .4], [x + Math.cos(c) * .38, y + a + h, z + Math.sin(c) * .38], .035, .035, 4) } }
    m.look({ col: green, rough: .5, age: .3 }); onion(m, x, y + 8.8, z, .5, 14); crescent(m, x, y + 9.6, z, .8); m.look(metal(0x9aa0a2)); for (const a of [20, 110, 200, 290]) { m.push().move(x, y + 6.9, z).turn(a); m.bar([0, 0, .3], [0, 0, .5], .05, .06, 8); m.bar([0, 0, .5], [0, 0, .92], .07, .24, 10); m.pop() }
  }
  if (step === 'front') {
    // The shoe shop under its red board, a tin awning over it, and the closed arched door in the middle.
    const a = q.w * .67, b = q.w * .94; slab(m, plain(0x26241f), a, b, .15, 3, .12); m.look(L.steel).box((a + b) / 2, 3, .5, b - a + .4, .06, 1, ''); for (let i = 0; i < 12; i++) m.look(plain([0x7a2f2a, 0x2c2c30, 0x8a7a5c, 0x44546a][i % 4])).box(a + .3 + i % 4 * (b - a - .6) / 3, .7 + Math.floor(i / 4) * .7, .2, .34, .14, .16, '')
    m.look(plain(0x2e3a30)); arch(m, q.x, .2, 1.9, 3, .14, 'round', 8); m.look(plain(green)); for (const e of [-1, 1]) m.box(q.x + e * 1.05, .2, .1, .16, 2.9, .2, 'nb')
  }
}
export function mosque(m: Mesher, t: Item, s: Site, step: 'far' | 'walls' | 'roof' | 'front' | 'close') {
  if (t.form === 'lake') return lakeside(m, s, step)
  const T = TINT[t.paint ?? 0], R = local(s), S = sides(R), H = Math.max(5.2, s.h), n = storeys(s), q = door(s), far = step === 'far', u = H / n, c = core(R, .3)
  if (far || step === 'walls') {
    shell(m, R, paint(T.wall, .55), -1.2, H); rail(m, R, paint(T.wall, .5), H, .95, .18); if (!far) band(m, R, plain(0x6d6a64), -1.2, 1.6, .06)
    for (const e of S) along(m, e, w => {
      const k = Math.max(1, Math.round(w / 3.9)); m.look(plain(T.trim)); if (!far || S.length < 9 && t.form !== 'grand') for (let i = 0; i <= k; i++) { const x = Math.min(w - .22, Math.max(.22, w * i / k)); m.box(x, .1, .09, .44, H + .85, .18, 'nb') } m.box(w / 2, H + .86, .02, w + .2, .14, .36, 'n'); if (far) return
      m.box(w / 2, H - .32, .08, w, .09, .16, 'n'); for (let j = 1; j < n; j++) m.box(w / 2, u * j - .06, .07, w, .16, .14, 'n')
      const a = Math.max(2, Math.round(w / .72)); for (let i = 0; i < a; i++) { m.look(plain(T.trim)); arch(m, w * (i + .5) / a, H - .2, .56, .86, .012, 'point', 4); m.look(plain(T.wall)); arch(m, w * (i + .5) / a, H - .2, .38, .62, .02, 'point', 4) }
      for (let j = 0; j < n; j++) for (let i = 0; i < k; i++) { const x = w * (i + .5) / k, y = u * j; if (w / k < 1.8 || e.front && j === 0 && Math.abs(e.from[0] + x - q.x) < q.d / 2 + .9) continue
        if (e.front && i === 0 && k > 2) { slab(m, plain(0x3c3b38), x - w / k * .4, x + w / k * .4, y + .8, y + u - .5, .03); lattice(m, PATTERN.mesh, T.wall, .34, .42, x - w / k * .4, x + w / k * .4, y + .8, y + u - .5, .1); lattice(m, PATTERN.holes, T.wall, .17, .5, x - w / k * .4, x + w / k * .4, y + .8, y + u - .5, .06); continue }
        archWindow(m, x, y + 1.05, Math.min(1.5, w / k * .45), u - 1.75, 'ogee', T.trim, 0x23272a, 0x2e2b28) }
    })
  }
  if (far || step === 'roof') {
    const grand = t.form === 'grand', r = grand ? 4.3 : Math.min(3.6, Math.max(1.3, c.r * .5)), k = far ? 10 : 24; m.look(paint(T.wall, .4)); m.lathe(c.x, H, c.z, [[r * 1.02, 0], [r * 1.02, r * .55], [r * 1.12, r * .6], [r * 1.12, r * .72], [r * .98, r * .74]], far ? 8 : 16); m.look({ col: T.dome, rough: .45, age: .3 }); onion(m, c.x, H + r * .72, c.z, r, k); crescent(m, c.x, H + r * 2.36, c.z, far ? .9 : 1.3)
    if (!far) for (let i = 0; i < 8; i++) { m.push().move(c.x, H, c.z).turn(i * 45 + 22.5); m.look(plain(T.trim)); arch(m, 0, .08, r * .5, r * .5, r * 1.0, 'point', 4); m.look(plain(0x23272a)); arch(m, 0, .08, r * .36, r * .4, r * 1.012, 'point', 4); m.pop() }
    // A large one has a small dome on either side of the main one.
    if (grand) for (const e of [-1, 1]) { const x = c.x + e * (r + 2.7), q = 1.75; m.look(paint(T.wall, .4)); m.lathe(x, H, c.z, [[q * 1.05, 0], [q * 1.05, q * .5], [q * 1.15, q * .56], [q * 1.15, q * .68], [q, q * .7]], far ? 6 : 14); m.look({ col: T.dome, rough: .45, age: .3 }); onion(m, x, H + q * .68, c.z, q, far ? 6 : 18); if (!far) crescent(m, x, H + q * 2.32, c.z, .9) }
    const f = S.filter(e => e.front).sort((a, b) => b.w - a.w)[0], spots: P2[] = f ? [[f.from[0] + .7, -.7], [f.to[0] - .7, -.7]] : [[.7, -.7], [q.w - .7, -.7]]
    if (grand) for (const e of [-1, 1]) { const v = [...R].sort((a, b) => (e * b[0] - b[1]) - (e * a[0] - a[1]))[0]; spots.push([v[0] + (c.x - v[0]) * .1, v[1] + (c.z - v[1]) * .1]) }
    const h = grand ? 13 : 4.6 + Math.min(4, c.r * .5), far8 = far ? grand ? 4 : 6 : 12; for (const [x, z] of spots) {
      m.look(paint(T.wall, .4)).box(x, H, z, 1.25, 1.25, 1.25, 'b'); m.lathe(x, H + 1.25, z, [[.56, 0], [.46, .15], [.4, h * .5], [.62, h * .5 + .22], [.7, h * .5 + .26], [.7, h * .5 + .36]], far8); m.look(plain(T.trim)); m.lathe(x, H + 1.25 + h * .5 + .36, z, [[.7, 0], [.7, .5], [.64, .5]], far8); if (!far) for (const y of [.3, h * .25]) m.lathe(x, H + 1.25 + y, z, [[.43, 0], [.53, .06], [.43, .13]], 12)
      m.look(paint(T.wall, .4)); m.lathe(x, H + 1.5 + h * .5, z, [[.34, 0], [.32, h * .32], [.5, h * .34], [.52, h * .37]], far8); m.look({ col: T.dome, rough: .45, age: .3 }); onion(m, x, H + 1.5 + h * .87, z, .46, far ? grand ? 4 : 6 : 14); if (!far || !grand) crescent(m, x, H + 1.5 + h * .87 + .76, z, .8)
      if (!far) { m.look(metal(0x9aa0a2)); for (const a of [20, 110, 200, 290]) { m.push().move(x, H + 1.5 + h * .5 + 1.1, z).turn(a); m.bar([0, 0, .3], [0, 0, .5], .05, .06, 8); m.bar([0, 0, .5], [0, 0, .92], .07, .24, 10); m.pop() } }
    }
  }
  // guess: a large one has a tall frame with a pointed arch round its door.
  if (t.form === 'grand' && (far || step === 'front')) { const x = q.x; m.look(paint(T.wall, .4)); for (const e of [-1, 1]) m.box(x + e * 3.7, 0, .3, 1, H + 1.7, .6, 'nb'); m.box(x, H + .7, .3, 8.4, 1.1, .6, 'n'); if (!far) { m.look(plain(T.trim)).box(x, H + 1.8, .32, 8.7, .16, .75, 'n'); for (const e of [-1, 1]) m.box(x + e * 3.15, 0, .34, .14, H + .7, .6, 'nb'); arch(m, x, 4.95, 5.9, H - 4.5, .12, 'point', 12); m.look(plain(0x23272a)); arch(m, x, 4.95, 5.1, H - 5.1, .14, 'point', 12); m.look(plain(T.wall)); for (const e of [-1.7, -.85, 0, .85, 1.7]) m.box(x + e, 4.95, .17, .1, (H - 5.1) * (1 - Math.abs(e) / 3.4), .05, 'nb'); for (const y of [.25, .5]) m.box(x, 4.95 + (H - 5.1) * y, .17, 5.1 * (1 - y * .45), .1, .05, 'n'); m.look(plain(T.trim)); for (let i = 0; i < 9; i++) arch(m, x - 3.4 + i * .85, H + .86, .6, .75, .62, 'point', 4) } }
  if (step === 'front') {
    const x = q.x, d = q.d, b = boards(t, s)[0].b; steps(m, L.step, x, d + 1, 2, .3, .1); slab(m, plain(0x1f1d1b), x - d / 2 - .35, x + d / 2 + .35, .3, 4.7, .1); m.look(plain(T.trim)).box(x - d / 2 - .45, .3, .12, .22, 4.5, .24, 'nb').box(x + d / 2 + .45, .3, .12, .22, 4.5, .24, 'nb').box(x, 4.72, .26, d + 1.8, .14, .7, 'n')
    m.look(plain(b[4] === '#14502f' ? 0x14502f : 0x2a2522)).box(x, b[2] - .04, .15, b[1] - b[0] + .1, b[3] - b[2] + .08, .3, '')
    // Two leaves of white sheet with a pattern of small crosses, a pointed head over both.
    m.look({ col: 0xcfcfcb, rough: .4, metal: .35, age: .3 }); arch(m, x, .3, d, 3.3, .13, 'point', 8); m.look(plain(0x8d8f90)).box(x, .3, .15, .06, 3.1, .05, 'nb'); for (const e of [-1, 1]) { for (let j = 0; j < 7; j++) for (let i = 0; i < 3; i++) { m.look(plain((i + j) % 2 ? 0x9fa3a3 : 0x86706a)).box(x + e * d * (.12 + i * .13), .55 + j * .32, .14, .15, .15, .02, 'n') } m.look(L.gold).box(x + e * .16, 1.2, .18, .05, .5, .06, 'n') }
    if (s.clear > 3) { m.look(L.steel); for (const e of [-1, 1]) { m.bar([x + e * (d / 2 + .2), .3, .3], [x + e * (d / 2 + .3), 1, 1.1], .025, .025, 6); m.bar([x + e * (d / 2 + .3), -.1, 1.1], [x + e * (d / 2 + .3), 1, 1.1], .03, .03, 6) }
      // Taps to wash, and a rack for shoes.
      const w = Math.min(3.4, q.w / 2 - d / 2 - .8); if (w > 1.4) { const a = x + d / 2 + .8 + w / 2; m.look({ tex: 24, col: 0xaeb8b2, rough: .3 }).box(a, -.2, .35, w, .7, .7, 'nb'); m.look({ col: 0x8fb0ae, rough: .3 }).box(a, .5, .2, w, .7, .05, 'n'); m.look(metal(0xc0c4c4)); for (let i = 0; i < w / .6; i++) m.bar([a - w / 2 + .3 + i * .6, .85, .22], [a - w / 2 + .3 + i * .6, .82, .4], .02, .02, 5) } }
  }
}
export const solid = (_: Item, s: Site): [number, number, number, number, number][] => { const q = door(s); return [[q.x - q.d / 2, .2, q.x + q.d / 2, .2, 4]] }
export const reach = (_: Item, s: Site): P2[] => [[door(s).x, 1.6]]
