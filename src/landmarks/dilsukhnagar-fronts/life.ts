// What stands and hangs before the houses in nearly every street photo: rows of parked two-wheelers, black cables from house to house. guess: which machine stands where, and the way of each cable.
import LANES from './lanes.json' with { type: 'json' }
import type { Ground } from '../../core/ground'
import type { Mesher } from '../../core/mesh'
import { PLACES } from './places'
import { A0, EDGE, FRONTS, UX, UZ, axis, before, house, street, wide, type Id, type P2 } from './site'
const R = (n: number) => { const y = Math.sin(n * 127.1 + 11.7) * 43758.5453; return y - Math.floor(y) }
const PAINT = [0x1b1c1f, 0x1b1c1f, 0x7d1f22, 0xc9c9c6, 0x26427a, 0x5b5f63, 0x8f8d86, 0x3a2a2a], TYRE = { col: 0x161617, rough: .9, age: .5 }, CHROME = { col: 0x8f9498, rough: .3, metal: .7, age: .4 }
const wheel = (m: Mesher, z: number, r: number) => { m.look(TYRE).bar([-.05, r, z], [.05, r, z], r, r, 11, true); m.look(CHROME).bar([-.055, r, z], [.055, r, z], r * .42, r * .42, 7, true) }
/** A parked scooter or motorcycle, 1.8 m long, front to +z. No maker's name. */
export function parked(m: Mesher, x: number, y: number, z: number, turn: number, seed: number) {
  const q = R(seed), P = { col: PAINT[Math.floor(q * 997) % 8], rough: .3, age: .45 }, S = { col: 0x1c1b1b, rough: .8, age: .5 }; m.push().move(x, y, z).turn(turn).roll(-7)
  if (R(seed * 1.7) < .55) {
    wheel(m, .62, .22); wheel(m, -.58, .22); m.look(P).box(0, .24, .05, .3, .07, .6, ''); m.push().move(0, .3, .42).tilt(-14).box(0, 0, 0, .4, .62, .07, '').pop(); m.box(0, .3, -.52, .3, .36, .78, 'b'); m.box(0, .36, .66, .16, .1, .4, ''); m.look(S).box(0, .66, -.46, .28, .1, .76, 'b')
    m.look(P).box(0, .92, .36, .24, .16, .16, ''); m.look(S).bar([-.33, 1.02, .28], [.33, 1.02, .28], .02, .02, 5).bar([0, .4, .5], [0, 1, .34], .03, .03, 5); m.look({ col: 0xe8e4d6, rough: .2 }).box(0, .94, .445, .15, .09, .02, 'n'); m.look({ col: 0x8f1d1a, rough: .3 }).box(0, .5, -.92, .16, .07, .03, 's')
  } else {
    wheel(m, .68, .3); wheel(m, -.62, .3); m.look(P).box(0, .68, .16, .26, .24, .5, ''); m.box(0, .5, -.5, .12, .18, .5, ''); m.look(S).box(0, .74, -.42, .24, .1, .72, 'b'); m.look({ col: 0x3b3d40, rough: .5, metal: .4, age: .5 }).box(0, .28, .05, .24, .36, .36, '')
    m.look(CHROME).bar([.13, .3, .2], [.15, .34, -.8], .035, .045, 6).bar([-.06, .32, .68], [-.06, .98, .42], .022, .022, 5).bar([.06, .32, .68], [.06, .98, .42], .022, .022, 5); m.look(S).bar([-.34, 1.02, .36], [.34, 1.02, .36], .018, .018, 5); m.look({ col: 0xe8e4d6, rough: .2 }).box(0, .84, .56, .18, .18, .06, ''); m.look(P).box(0, .58, .7, .12, .03, .4, '')
  }
  m.pop()
}
const along = (p: P2): [number, number] => { const x = p[0] - A0[0], z = p[1] - A0[1]; return [x * UX + z * UZ, z * UX - x * UZ] }
/** Carriageways near the fronts, from public/world/areas/dilsukhnagar/roads.json: a line and half the width. The service lanes run between the footpath and the shops. */
const nearLanes = LANES as readonly (readonly number[])[]
/** Metres from a wall to the kerb of the highway or to the lane before it, whichever comes first. */
export const toKerb = (p: P2) => { const [s, v] = along(p); let d = Math.abs(v - axis(s)) - EDGE
  for (const [ax, az, bx, bz, half] of nearLanes) { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - az) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(ax + dx * t - p[0], az + dz * t - p[1]) - half) }
  return d }
const things = PLACES.map(t => [...[0, .5, 1].map(k => before(t.p, wide(t.p) * k, 0))])
/** Where the two-wheelers of a house stand: place and heading in its own frame. A row on the footpath with gaps, none before a gate or a stair. */
export function stands(id: Id): { x: number; z: number; turn: number; seed: number }[] {
  const f = FRONTS[id]; if (!f || !f.shops.length) return []; const p = house(id), W = wide(p), seed = parseInt(id.slice(-4), 36) % 977, shut: [number, number][] = []; let x = 0; const sum = f.shops.reduce((s, q) => s + q[0], 0)
  for (const [w, kind] of f.shops) { const a = x; x += w * W / sum; if (kind === 'gate' || kind === 'stair') shut.push([a - .3, x + .3]) }
  const out: { x: number; z: number; turn: number; seed: number }[] = []; for (let i = 0, c = 1; c < W - .8; i++, c += .72 + R(seed + i) * .3) {
    if (Math.sin(c * .55 + seed) < -.35 || R(seed + i * 5.3) < .16 || shut.some(([a, b]) => c > a && c < b)) continue
    const d = toKerb(before(p, c, 0)); if (d < 2.7) continue; const z = d < 12 ? d - 1.25 : 3.4, q = before(p, c, z); if (toKerb(q) < 1 || things.some(t => t.some(b => Math.hypot(b[0] - q[0], b[1] - q[1]) < 3.4))) continue
    out.push({ x: c, z, turn: (R(seed + i * 9) < .5 ? 0 : 180) + (R(seed + i * 2.7) - .5) * 30 + 18, seed: seed + i * 13 })
  } return id === 'w357310900' ? out.filter(o => o.x > 9.5) : out     // nothing stands before Indriya's arch (photo)
}
/** Bundles of cable that sag along the front between the boards, with loops and drops. */
export function cables(m: Mesher, id: Id, fine: boolean) {
  const p = house(id), W = wide(p), seed = parseInt(id.slice(-4), 36) % 577, n = fine ? 7 : 3; m.look({ col: 0x141414, rough: .8, age: .3 })
  for (let i = 0; i < n; i++) { const q = R(seed + i * 3.7 + (fine ? 50 : 0)), y = 3.9 + q * 2.4, z = .75 + R(seed + i * 1.9) * 1.1, sag = .25 + q * .5, r = fine ? .009 : .02, c = Math.max(3, Math.round(W / 4)); let a: [number, number, number] | undefined
    for (let j = 0; j <= c; j++) { const t = j / c, wave = Math.sin(t * Math.PI * Math.max(1, Math.round(W / 14))), b: [number, number, number] = [W * t, y - Math.abs(wave) * sag, z]; if (a) m.bar(a, b, r, r, 3); a = b } }
  if (fine) for (let i = 0; i < Math.round(W / 5); i++) { const x = W * R(seed + i * 8.3), y = 4 + R(seed + i) * 2; m.bar([x, y, .9], [x + R(i) - .5, y - .8 - R(seed + i * 4) * .9, .35], .008, .008, 3) }
}
export const height = (g: Ground, id: Id, x: number, z: number) => { const q = before(house(id), x, z), h = g.at(q[0], q[1]); return h.y - street(g, house(id)) }
