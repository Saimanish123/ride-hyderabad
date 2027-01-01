import type { Landmark } from '..'
import type { Ground } from '../../core/ground'
import { PATTERN, type Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { L } from './looks'
/**
 * The electricity substation between Saidabad and Moosarambagh: OpenStreetMap way 1467558696 (power=substation), whose outline gives the wall. No open photo shows it, and the open height map shows no house in the yard.
 * guess: everything inside the wall, after the usual 33/11 kV yard of the city: gravel, two portals, two transformers on plinths with a fire wall between them, rows of insulator posts, a control room, the gate to the lane in the east.
 */
type P2 = [number, number]; type V3 = [number, number, number]
const YARD: readonly P2[] = [[14081.3, 8179.7], [14121.2, 8168.8], [14126.2, 8193.7], [14116.2, 8197.7], [14120.4, 8212], [14117.7, 8215.7], [14120.5, 8223.8], [14104.5, 8228.2], [14091.2, 8227.2]]
const at: P2 = [14103, 8198], TURN = 15.3, C = Math.cos(TURN * Math.PI / 180), N = Math.sin(TURN * Math.PI / 180), H = 2.3, GATE: P2 = [.42, .62]
/** World place: u metres east along the yard, v metres south, from its middle. */
const spot = (u: number, v: number): P2 => [at[0] + u * C + v * N, at[1] - u * N + v * C]
const PORTALS = [-20, -8], POSTS = [-16.5, -12.5, -4], UNITS: readonly P2[] = [[-5, 5], [5, 5]], ROOM = { u: 1, v: 20, w: 13, d: 6.5, h: 3.9 }
const sides = YARD.map((a, i): [P2, P2] => [a, YARD[(i + 1) % YARD.length]])
/** Pieces of the wall, the gate left open. */
const pieces = sides.flatMap(([a, b], i): [P2, P2][] => { const p = (t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; return i === 1 ? [[a, p(GATE[0])], [p(GATE[1]), b]] : [[a, b]] })
const inYard = (x: number, z: number) => { let o = false; for (const [a, b] of sides) if (a[1] > z !== b[1] > z && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) o = !o; return o }
const near = (x: number, z: number) => Math.min(...sides.map(([a, b]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) }))
function wall(m: Mesher, g: Ground, far: boolean) {
  for (const [a, b] of pieces) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = far ? 1 : Math.max(1, Math.round(l / 4)), nx = (b[1] - a[1]) / l * .1, nz = -(b[0] - a[0]) / l * .1
    for (let i = 0; i < n; i++) {
      const p = (t: number, y: number, s: number): V3 => { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; return [x + nx * s, g.base(x, z) + y, z + nz * s] }, t = i / n, e = (i + 1) / n
      m.look(L.ashlar).quad(p(e, -.5, 1), p(t, -.5, 1), p(t, H, 1), p(e, H, 1)).quad(p(t, -.5, -1), p(e, -.5, -1), p(e, H, -1), p(t, H, -1)).quad(p(t, H, -1), p(e, H, -1), p(e, H, 1), p(t, H, 1))
      if (!far) { const q = p(t, H, 0); m.look(L.steel).box(q[0], q[1], q[2], .06, .6, .06, 'b'); for (const y of [.25, .5]) m.bar(p(t, H + y, 0), p(e, H + y, 0), .012, .012, 3) }
    }
  }
}
function gravel(m: Mesher, g: Ground) {
  m.look({ tex: TEX.dust_gravel, col: 0x8f8a80, rough: .97, age: .6 }); const y = (x: number, z: number): V3 => [x, g.base(x, z) + .05, z]
  for (let x = 14080; x < 14128; x += 2) for (let z = 8168; z < 8230; z += 2) if (inYard(x + 1, z + 1) && near(x + 1, z + 1) > 1.3) m.quad(y(x, z + 2), y(x + 2, z + 2), y(x + 2, z), y(x, z))
}
const set = (m: Mesher, g: Ground, u: number, v: number, f: () => void) => { const [x, z] = spot(u, v); m.push().move(x, g.base(x, z), z).turn(TURN); f(); m.pop() }
function portal(m: Mesher, far: boolean) {
  for (const x of [-14, 0, 14]) { m.look(L.steel); if (far) { m.box(x, 0, 0, .4, 8, .4, 'b'); continue }
    for (const s of [-.3, .3]) for (const t of [-.3, .3]) m.box(x + s, -.2, t, .07, 8.4, .07, 'tb')
    for (let k = 0; k < 6; k++) for (const t of [-.3, .3]) m.bar([x - .3, k * 1.33, t], [x + .3, (k + 1) * 1.33, t], .02, .02, 3)
    m.look(L.ledge).box(x, -.3, 0, 1, .5, 1) }
  m.look(L.steel).box(0, 7.5, 0, 28, .08, .5, '').box(0, 8.1, 0, 28, .08, .5, ''); if (far) return
  for (let x = -14; x < 14; x += 1.4) m.bar([x, 7.5, .22], [x + .7, 8.1, .22], .02, .02, 3).bar([x + .7, 8.1, -.22], [x + 1.4, 7.5, -.22], .02, .02, 3)
  m.look(L.rust); for (const x of [-11, -7, -3, 3, 7, 11]) m.bar([x, 7.5, 0], [x, 6.3, 0], .1, .1, 6)
}
function posts(m: Mesher) {
  for (let x = -12; x <= 12; x += 3) { m.look(L.steel).box(x, -.2, 0, .18, 2.6, .18, 'tb'); m.look({ col: 0x5d3a2c, rough: .35, age: .2 }).bar([x, 2.4, 0], [x, 3.8, 0], .12, .09, 6); m.look(L.steel).box(x, 3.8, 0, .28, .07, .28, '') }
  m.look(L.steel); for (const k of [-12, 3]) m.bar([k, 3.9, 0], [k + 9, 3.9, 0], .03, .03, 4)
}
function unit(m: Mesher) {
  m.look(L.ledge).box(0, -.3, 0, 4.4, .8, 3.2); m.look({ col: 0xa9aeac, rough: .55, metal: .2, age: .5 }).box(0, .5, 0, 3.2, 2.3, 1.7)
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) m.box(-1.35 + i * .45, .8, s * 1.15, .07, 1.7, .6, '')
  m.bar([-1.1, 3.5, .2], [1.1, 3.5, .2], .32, .32, 10, true); m.look({ col: 0x6d3d2c, rough: .4 }); for (const i of [-1, 0, 1]) m.bar([i * .9, 2.8, -.4], [i * 1.1, 4, -.7], .1, .06, 6)
}
function room(m: Mesher, far: boolean) {
  const { w, d, h } = ROOM; m.look({ tex: TEX.plaster_stained, col: 0xbfae82, rough: .9, age: .7 }).box(0, -.6, 0, w, h + .6, d, 'bt'); m.look(L.roof).box(0, h, 0, w + .9, .22, d + .9, ''); if (far) return
  const q = (x: number, y: number, a: number, b: number) => m.quad([x + a, y, -d / 2 - .03], [x, y, -d / 2 - .03], [x, y + b, -d / 2 - .03], [x + a, y + b, -d / 2 - .03])
  m.look({ col: 0x3b4a5c, rough: .6, age: .5 }); q(-.7, 0, 1.4, 2.3); m.look(L.void); for (const x of [-5.4, -3, 1.6, 4]) q(x, 1.1, 1.5, 1.2)
  m.look({ tex: PATTERN.bars, pitch: .12, fill: .14, col: 0x45484b, rough: .6 }); for (const x of [-5.4, -3, 1.6, 4]) q(x, 1.1, 1.5, 1.2)
}
const world = (f: (m: Mesher, g: Ground) => void) => (m: Mesher, c: { ground: Ground }, y: number) => { m.push().move(-at[0], -y, -at[1]); try { f(m, c.ground) } finally { m.pop() } }
const inside = (m: Mesher, g: Ground, far: boolean) => {
  for (const v of PORTALS) set(m, g, 1, v, () => portal(m, far)); set(m, g, ROOM.u, ROOM.v, () => room(m, far))
  for (const [u, v] of UNITS) set(m, g, u, v, () => far ? m.look(L.unit).box(0, 0, 0, 3.2, 2.8, 2) : unit(m)); set(m, g, 0, 5, () => m.look(L.ledge).box(0, -.4, 0, .3, 5, 4.6, 'b')); if (!far) for (const v of POSTS) set(m, g, 1, v, () => posts(m))
}
export const switchyard: Landmark = {
  id: 'dilsukhnagar-substation', name: 'Electricity substation, Moosarambagh', at, r: 40, reach: 260, closeReach: 0,
  far: world((m, g) => { wall(m, g, true); inside(m, g, true) }), near: world((m, g) => { wall(m, g, false); gravel(m, g) }), parts: [world((m, g) => inside(m, g, false))],
  solids(s, c) {
    const g = c.ground; for (const [a, b] of pieces) { const p = g.base(...a), q = g.base(...b); s.addWall(a[0], a[1], b[0], b[1], Math.min(p, q) - .5, Math.max(p, q) + H) }
    for (const [u, v, r] of [...UNITS.map(([u, v]) => [u, v, 1.9]), ...PORTALS.flatMap(v => [-13, 1, 15].map(u => [u, v, .5]))]) { const p = spot(u, v), y = g.base(...p); s.addCircle(p[0], p[1], r, y - .5, y + 4) }
    const R = ROOM, k: P2[] = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([a, b]) => spot(R.u + a * R.w / 2, R.v + b * R.d / 2)), y = g.base(...spot(R.u, R.v)); k.forEach((a, i) => { const b = k[(i + 1) % 4]; s.addWall(a[0], a[1], b[0], b[1], y - 1, y + R.h) })
  },
}
