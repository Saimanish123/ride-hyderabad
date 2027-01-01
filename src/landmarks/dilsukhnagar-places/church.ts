// Churches. guess: all of their form; only the points and the outlines are mapped and no open photo shows one. The larger two get a nave with a tiled roof and a bell tower, one a plain hall with a
// raised front, and the three that meet in ordinary houses a cross and a name board on the house, no more.
import { TEX } from '../../core/texindex'
import { PATTERN, type Mesher } from '../../core/mesh'
import { L, arch, archWindow, band, doors, lattice, paint, plain, rail, roofTop, rows, shell, slab, steps } from './kit'
import { along, local, room, seed, sides, wide, type Board, type Item, type P2, type Site } from './site'
const W = 0xd0ccc0, T = 0x9a9486, TILE = { tex: TEX.corrugated, col: 0x8c4632, rough: .85, age: .75 }
const stone = (s: Site) => { const x = wide(s.at) * .8, z = room(s, x - .9, x + .9, 5, 0) - 1; return s.clear > 5 && z > 2 ? z : 0 }
const cross = (m: Mesher, x: number, y: number, z: number, h: number, col = 0xe8e6de) => { m.look(plain(col, .15)).box(x, y, z, h * .13, h, h * .13, '').box(x, y + h * .58, z, h * .62, h * .13, h * .13, '') }
const hall = (t: Item, s: Site) => t.form === 'nave' ? s.h * .58 : t.form === 'hall' ? Math.min(s.h, 7.4) : s.h
export const boards = (t: Item, s: Site): { b: Board; z: number }[] => {
  const w = wide(s.at), n = t.name.split('|').length + (t.te ? 1 : 0), e = Math.min(w * .42, 3.4), txt = [...(t.te ? [t.te] : []), '*' + t.name.split('|')[0], ...t.name.split('|').slice(1)].join('|'), y = t.form === 'rooms' ? 3.5 : 3.75
  return [{ b: [w / 2 - e, w / 2 + e, y, y + .42 * n + .3, t.form === 'rooms' ? '#1f3f7a' : '#e9e4d4', t.form === 'rooms' ? '#ffffff' : '#6b1d22', txt], z: t.form === 'nave' ? .42 : .2 }]
}
export function church(m: Mesher, t: Item, s: Site, step: 'far' | 'walls' | 'roof' | 'front' | 'close') {
  const R = local(s), S = sides(R), w = wide(s.at), h = hall(t, s), far = step === 'far', sd = seed(t.id), nave = t.form === 'nave', x = w / 2
  if (far || step === 'walls') {
    shell(m, R, paint(t.form === 'rooms' ? 0xb9ab8c : W, .55), -1.2, h, undefined, nave ? TILE : undefined)
    if (!far) { band(m, R, plain(0x7d7467), -1.2, 1.75, .07); if (t.form === 'rooms') { rail(m, R, paint(0xb9ab8c), h, .9); const n = Math.max(1, Math.round(h / 3.3)); for (const e of S) along(m, e, k => { rows(m, k, e.front ? h / n : 0, h, e.front ? n - 1 : n, sd + e.w, 0xa79a80); for (let j = 1; j <= n; j++) m.look(plain(0x9a8c70)).box(k / 2, h / n * j - .1, .12, k, .14, .24, 'n') }) }
      else for (const e of S) if (!e.front) along(m, e, k => { const c = Math.max(1, Math.round(k / 3.6)); for (let i = 0; i < c; i++) { archWindow(m, k * (i + .5) / c, 1.5, 1.05, h - 2.5, 'point', 0xa9a190, [0x34506e, 0x5d3140, 0x3c5a48][i % 3], 0x4a4a48) } for (let i = 0; i <= c; i++) { const q = Math.min(k - .25, Math.max(.25, k * i / c)); m.look(paint(W, .6)).box(q, -1, .26, .5, h * .72 + 1, .52, 'nb'); m.look(plain(T)).box(q, h * .72, .2, .6, .12, .6, 'n') } }) }
  }
  if ((far || step === 'roof') && nave) {
    // The gable stands over the front; the ridge runs back over the outline. Depth: the far side of the outline behind the front.
    const d = Math.min(...R.map(p => p[1])), X0 = Math.min(...R.map(p => p[0])), X1 = Math.max(...R.map(p => p[0])), c = (X0 + X1) / 2, y = h, H = s.h - h + 1.2, o = .45
    m.look(TILE); for (const z of [0]) { m.quad([X0 - o, y - .15, z + .3], [c, y + H, z + .3], [c, y + H, d], [X0 - o, y - .15, d]); m.quad([c, y + H, z + .3], [X1 + o, y - .15, z + .3], [X1 + o, y - .15, d], [c, y + H, d]) }
    m.look(paint(W, .5)); for (const [z, k] of [[.05, 1], [d + .05, -1]] as const) { const a = m.v(X0, y, z, 0, 0, k, X0, 0), b = m.v(X1, y, z, 0, 0, k, X1, 0), e = m.v(c, y + H - .12, z, 0, 0, k, c, H); k > 0 ? m.tri(a, b, e) : m.tri(b, a, e) }
    if (!far) { m.look(plain(0x6f3626)).bar([c, y + H + .03, .3], [c, y + H + .03, d], .12, .12, 8); m.look(plain(T)); m.bar([X0 - o, y - .1, .32], [c, y + H + .05, .32], .1, .1, 6).bar([c, y + H + .05, .32], [X1 + o, y - .1, .32], .1, .1, 6) }
    // Bell tower at the left of the front.
    const a = Math.min(3.4, w * .26), q = X0 + a / 2, top = s.h * 1.28; m.look(paint(W, .5)).box(q, -1.2, -a / 2 + .35, a, top + 1.2, a, 'b'); m.look(plain(T)).box(q, top, -a / 2 + .35, a + .5, .25, a + .5, '').box(q, h, -a / 2 + .35, a + .24, .16, a + .24, ''); m.look(TILE); const b = a / 2 + .15, P = (sx: number, sz: number) => [q + sx * b, top + .25, -a / 2 + .35 + sz * b] as const, tip = [q, top + .25 + a * 1.25, -a / 2 + .35] as const
    for (const [u, v] of [[P(-1, 1), P(1, 1)], [P(1, 1), P(1, -1)], [P(1, -1), P(-1, -1)], [P(-1, -1), P(-1, 1)]] as const) m.quad(u, v, tip, tip); cross(m, q, top + .2 + a * 1.25, -a / 2 + .35, 1.5); cross(m, c, y + H - .05, .15, 1.3)
    if (!far) for (const r of [0, 90, 180, 270]) { m.push().move(q, 0, -a / 2 + .35).turn(r); archWindow(m, 0, top - 2.6, a * .46, 2.1, 'point', T, 0x1d1f22); lattice(m, PATTERN.slats, T, .18, .55, -a * .2, a * .2, top - 2.55, top - 1.1, a / 2 + .1); archWindow(m, 0, h - 1.4 + .9, a * .3, 1.5, 'point', T, 0x34506e, 0x4a4a48); m.pop() }
  }
  if ((far || step === 'roof') && t.form === 'hall') { m.look(paint(W, .5)); const p = Math.min(w, 11), y1 = h + 3.1; m.box(x, h - .2, -.14, p, 1.2, .3, 'b').box(x, h + 1, -.14, p * .62, 1.1, .3, 'b').box(x, h + 2.1, -.14, p * .3, 1, .3, 'b'); m.look(plain(0x7a1f28)).box(x, h + 1, -.1, p + .3, .12, .5, '').box(x, h + 2.1, -.1, p * .62 + .3, .12, .5, '').box(x, y1, -.1, p * .3 + .3, .12, .5, ''); cross(m, x, y1 + .1, -.14, 1.9); if (!far) roofTop(m, R, h, sd, 0xb7b1a2) }
  if ((far || step === 'roof') && t.form === 'rooms') { cross(m, x, h + .9, -.3, 1.6, 0xd9d6cc); if (!far) roofTop(m, R, h, sd, 0xb9ab8c) }
  if (step === 'front') {
    const b = boards(t, s)[0]; m.look(plain(t.form === 'rooms' ? 0x1f3f7a : 0xe0dac8)).box(x, b.b[2] - .05, b.z - .08, b.b[1] - b.b[0] + .1, b.b[3] - b.b[2] + .1, .14, 'n')
    if (t.form === 'rooms') { for (const e of [-1, 1]) { doors(m, x + e * w * .2, .15, Math.min(2.2, w * .24), 2.3, .02, plain(0x8a7a5e), 0x6a4a30) } m.look(plain(0x9a8c70)).box(x, 2.9, .5, w * .82, .12, 1, 'n'); steps(m, L.step, x, w * .7, 1, .15, .05); cross(m, b.b[0] - .5, b.b[2] - .1, .2, 1.4, 0xf0efe8); return }
    steps(m, L.step, x, Math.min(w * .55, 6), 3, .5, .3); m.look(plain(T)); arch(m, x, .5, 3.1, 3.7, .06, 'point'); m.look(plain(0x3a2418)); arch(m, x, .5, 2.4, 3.1, .09, 'point'); m.look(plain(0x24160e)).box(x, .5, .1, .05, 2.9, .04, 'nb'); m.look(L.gold); for (const e of [-1, 1]) m.box(x + e * .16, 1.5, .12, .04, .35, .06, 'n')
    const y = b.b[3] + .35, g = (nave ? s.h : h + .9) - y; if (g > 1.4) { m.push().move(0, 0, nave ? .07 : .02); for (const e of [-1, 0, 1]) archWindow(m, x + e * 1.25, y, .85, Math.min(g - .2, e ? 2 : 2.5), 'point', T, [0x34506e, 0x6a2f3a, 0x3c5a48][e + 1], 0x4a4a48); m.pop() } for (const e of [-1, 1]) if (w > 9) archWindow(m, x + e * w * .33, 1.5, 1, Math.max(1.4, h - 3), 'point', T, 0x34506e, 0x4a4a48)
    const z = stone(s); if (z) { m.look(L.ashlar).box(x + w * .3, -.4, z, 1.4, .9, 1.4, 'b').box(x + w * .3, .5, z, .9, .6, .9, 'b'); cross(m, x + w * .3, 1.1, z, 2.4) }
  }
}
export const reach = (_: Item, s: Site): P2[] => [[wide(s.at) * .8, Math.max(stone(s) + .8, 1.6)]]
export const solid = (t: Item, s: Site): [number, number, number, number, number][] => { const x = wide(s.at) * .8, z = stone(s); return t.form === 'rooms' || !z ? [] : [[x - .7, z, x + .7, z, 3], [x, z - .7, x, z + .7, 3]] }
export const tops = (t: Item, s: Site) => hall(t, s)
