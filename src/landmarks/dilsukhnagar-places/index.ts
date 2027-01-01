import type { Landmark, Part } from '..'
import type { Ground } from '../../core/ground'
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { layout } from '../dilsukhnagar-fronts/sheet'
import { words, type Face } from '../dilsukhnagar-fronts/signs'
import * as bus from './bus'
import * as church from './church'
import * as cinema from './cinema'
import * as front from './front'
import * as land from './land'
import * as mosque from './mosque'
import * as temple from './temple'
import { ITEMS, SITES, before, extent, local, on, sides, street, type Board, type Item, type P2, type Site } from './site'
export type Step = 'far' | 'walls' | 'roof' | 'front' | 'close'
const LAND = new Set(['park', 'ground', 'graves'])
const draw = (m: Mesher, t: Item, s: Site, step: Step, g: Ground, foot: number) => t.kind === 'temple' ? temple.temple(m, t, s, step) : t.kind === 'mosque' ? mosque.mosque(m, t, s, step) : t.kind === 'church' ? church.church(m, t, s, step) : t.kind === 'cinema' ? cinema.cinema(m, t, s, step) : t.kind === 'bus' ? bus.busStation(m, t, s, step) : t.kind === 'front' ? front.front(m, t, s, step) : land.land(m, t, s, land.lie(g, s, foot), step)
const kit = (t: Item) => LAND.has(t.kind) ? { ...land, solid: land.walls } : ({ temple, mosque, church, cinema, front, bus } as const)[t.kind as 'temple']
export const boardsOf = (t: Item): { b: Board; z: number }[] => kit(t).boards(t, SITES[t.id])
/** A figure on a roof stands out of its outline by this much at most; the porch adds what `reach` says. */
const MORE = 2.6
/** All names on pictures: places of worship on one, all others on a second. */
const pages = [0, 1].map(k => { let kept: ReturnType<typeof layout> | undefined; return () => kept ??= layout(ITEMS.filter(t => page(t) === k).flatMap(t => boardsOf(t).map((q, i): [string, Board] => [`${t.id}/${i}`, q.b])).filter(q => q[1][6])) })
export const page = (t: Item) => t.kind === 'temple' || t.kind === 'mosque' || t.kind === 'church' ? 0 : 1
export const sheets = pages
function place(t: Item): Landmark {
  const s = SITES[t.id], reach: P2[] = kit(t).reach(t, s).map(q => before(s.at, q[0], q[1])), { at, r } = extent([...s.p, ...reach], MORE), ground = LAND.has(t.kind)
  // A park lies as its middle does; a house stands on the street before its door.
  const part = (step: Step): Part => (m, c, y) => { const foot = street(c.ground, s); on(m, s.at, at, y, foot, () => draw(m, t, s, step, c.ground, foot)) }
  return {
    id: 'dilsukhnagar-place-' + t.id, name: t.name.replace(/\|/g, ' ') || 'Burial ground', at, r, reach: ground ? 190 : 300, closeReach: 85,
    far: part('far'), near: part('walls'), parts: [part('roof'), part('front')], closeParts: [part('close')],
    extra: (c: Ctx, y: number) => { const foot = street(c.ground, s); return words(c, at, y, boardsOf(t).map((q, i): Face => ({ key: `${t.id}/${i}`, p: s.at, foot, b: q.b, i, k: 1, z: q.z - .24 - i * .006 })), pages[page(t)]) },
    solids(S, c) {
      const y = street(c.ground, s), w = kit(t).solid(t, s); if (!ground) s.p.forEach((p, i) => { const q = s.p[(i + 1) % s.p.length]; S.addWall(p[0], p[1], q[0], q[1], y - 3, y + s.h) })
      for (const [x0, z0, x1, z1, h] of w) { const a = before(s.at, x0, z0), b = before(s.at, x1, z1), Y = ground ? Math.min(c.ground.base(a[0], a[1]), c.ground.base(b[0], b[1])) : y; S.addWall(a[0], a[1], b[0], b[1], Y - 1, Y + h) }
    },
  }
}
export const each: Landmark[] = ITEMS.map(place)
const whole = extent(ITEMS.flatMap(t => SITES[t.id].p), MORE)
/** Every body in one, for the outlines and heights in tools/accuracy.mjs; never drawn in the game. */
const HOUSES = ITEMS.filter(t => !LAND.has(t.kind))
const all: Landmark = { id: 'dilsukhnagar-places', name: 'Temples, mosques, churches, theatres, shops, hotels and parks round Dilsukhnagar', at: whole.at, r: whole.r, far(m, c, y) { for (const t of HOUSES) { const s = SITES[t.id]; m.push().move(-whole.at[0], street(c.ground, s) - y, -whole.at[1]); m.look({ col: 0xb0a890 }).prism(s.p, -1, s.h); m.pop() } }, near(m, c, y) { all.far(m, c, y) } }
export default all
void local; void sides
