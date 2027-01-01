import type { Landmark, Part } from '..'
import type { Ground } from '../../core/ground'
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { board, bodies, front, lift, roofs } from './draw'
import { cables, height, parked, stands } from './life'
import { lake } from './lake'
import { MEDIAN, median } from './median'
import { fuel } from './fuel'
import { footbridge } from './footbridge'
import { switchyard } from './switchyard'
import { terrace } from './terrace'
import { tower } from './tower'
import { PLACES, PLACE_BLOCKS, type Thing } from './places'
import { BLOCKS, FRONTS, HOUSES, before, extent, house, on, ringOf, street, wide, type Id, type P2 } from './site'
import { words, type Face } from './signs'
/** The boards of houses and things with words, for the picture that is laid over them. */
const faces = (g: Ground, ids: readonly Id[], things: readonly Thing[]): Face[] => [
  ...ids.flatMap(id => { const f = FRONTS[id]; if (!f) return []; const p = house(id), foot = street(g, p), k = wide(p) / f.w; return [...f.boards.map((b, i) => ({ key: `${id}/${i}`, p, foot, b, i, k, z: lift(f, b) })), ...(f.crown ?? []).map((b, i) => ({ key: `${id}/${f.boards.length + i}`, p, foot, b, i, k, z: -.7 }))] }),
  ...things.flatMap(t => { const foot = street(g, t.p); return t.boards.map((b, i) => ({ key: `${t.id}/${i}`, p: t.p, foot, b, i, k: 1, z: t.z ?? 0 })) })]
const thing = (m: Mesher, t: Thing, at: P2, y: number, g: Ground, far: boolean) => on(m, t.p, at, y, street(g, t.p), w => { t.draw(m, w, far); for (const [i, b] of t.boards.entries()) board(m, b, i, 1, t.z ?? 0) })
function block(id: string, name: string, ids: readonly Id[]): Landmark {
  const things = PLACES.filter(t => t.block === id), { at, r } = extent([...ids.flatMap(ringOf), ...ids.flatMap(i => stands(i).flatMap(b => [before(house(i), b.x - 1, b.z + 1), before(house(i), b.x + 1, b.z + 1)])), ...things.flatMap(t => [t.p.from, t.p.to, before(t.p, 0, -3), before(t.p, wide(t.p), -3), before(t.p, 0, 3), before(t.p, wide(t.p), 3), ...(t.solid ?? []).flatMap(q => [before(t.p, q[0], q[1]), before(t.p, q[2], q[3])])])])
  return {
    id: 'dilsukhnagar-' + id, name, at, r, reach: 320, closeReach: 90,
    far(m, c, y) { bodies(m, ids, at, y, true); for (const i of ids) front(m, i, at, y, c.ground, true); for (const t of things) thing(m, t, at, y, c.ground, true) },
    near(m, c, y) { bodies(m, ids, at, y, false, c.ground) },
    parts: [...ids.map((i): Part => (m, c, y) => front(m, i, at, y, c.ground, false)), ...things.map((t): Part => (m, c, y) => thing(m, t, at, y, c.ground, false)), (m, c, y) => roofs(m, ids, at, y, c.ground), (m, c, y) => { for (const i of ids) if (FRONTS[i]) on(m, house(i), at, y, street(c.ground, house(i)), () => cables(m, i, false)) }],
    close(m, c, y) { for (const i of ids) { if (!FRONTS[i]) continue; const p = house(i), foot = street(c.ground, p); on(m, p, at, y, foot, () => { cables(m, i, true); for (const b of stands(i)) parked(m, b.x, height(c.ground, i, b.x, b.z), b.z, b.turn, b.seed) }) } },
    extra: (c: Ctx, y: number) => words(c, at, y, faces(c.ground, ids, things)),
    solids(s, c) {
      for (const i of ids) { const h = HOUSES[i]; h.p.forEach((p, k) => { const q = h.p[(k + 1) % h.p.length]; s.addWall(p[0], p[1], q[0], q[1], h.y - 3, h.y + h.h) }) }
      for (const i of ids) for (const b of stands(i)) { const p = house(i), y = street(c.ground, p), a = Math.sin(b.turn * Math.PI / 180) * .6, e = Math.cos(b.turn * Math.PI / 180) * .6, f = before(p, b.x - a, b.z - e), t = before(p, b.x + a, b.z + e); s.addWall(f[0], f[1], t[0], t[1], y - 1, y + 1) }
      for (const t of things) { const y = street(c.ground, t.p); for (const [x0, z0, x1, z1, h] of t.solid ?? []) { const a = before(t.p, x0, z0), b = before(t.p, x1, z1); s.addWall(a[0], a[1], b[0], b[1], y - 1, y + h) } }
    },
  }
}
/** Each stretch loads for itself. */
export const each: Landmark[] = [...Object.entries(BLOCKS).map(([id, b]) => block(id, b.name, b.ids)), ...Object.entries(PLACE_BLOCKS).map(([id, name]) => block(id, name, [])), ...MEDIAN.map(median), ...lake, tower, footbridge, terrace, switchyard, ...fuel]
const ALL = Object.values(BLOCKS).flatMap(b => b.ids), whole = extent(ALL.flatMap(ringOf))
/** Walls, roofs and boards of all houses in one, for the outlines and heights in tools/accuracy.mjs; never drawn in the game. The size of each stretch in full is in tests/dilsukhnagar-fronts.test.ts. */
const all: Landmark = { id: 'dilsukhnagar-fronts', name: 'Shops along NH 65 at Dilsukhnagar', at: whole.at, r: whole.r, far(m, c, y) { bodies(m, ALL, whole.at, y, true) }, near() {}, parts: [...Object.values(BLOCKS).map((b): Part => (m, c, y) => bodies(m, b.ids, whole.at, y, false, c.ground)), ...ALL.map((i): Part => (m, c, y) => front(m, i, whole.at, y, c.ground, true))] }
export default all
