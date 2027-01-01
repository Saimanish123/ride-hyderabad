// Who stands before the temples, mosques, churches, theatres, restaurants and in the parks, worked out from where each of them stands. guess: how many, and at which hours. Nothing is drawn from it.
// The game reads marks.ts, which holds the outcome as plain numbers; tests/dilsukhnagar-places.test.ts compares the two. After a change run that test with MARKS=write
import type { Mark, Marks } from '../../people/marks.ts'
import { ITEMS, SITES, before, core, local, toLane, wide } from './site.ts'
const P: Record<string, Mark[]> = {}, V: Record<string, Mark[]> = {}
for (const t of ITEMS) {
  const s = SITES[t.id], w = wide(s.at), a = (s.at.to[0] - s.at.from[0]) / w, b = (s.at.to[1] - s.at.from[1]) / w, out = Math.round(Math.atan2(-b, -a) * 180 / Math.PI + 360) % 360
  /** `x` along and `z` out of the front; `turn` 0 looks away from it. Left out where a lane or no room is. */
  const put = (to: Record<string, Mark[]>, kind: string, x: number, z: number, n: number, turn: number, hours: [number, number], note: string, more: Partial<Mark> = {}) => { const q = before(s.at, x, z); if (toLane(q) < (to === V ? 1.2 : .6) || z > 0 && z > s.clear) return; (to[kind] ??= []).push({ x: Math.round(q[0] * 10) / 10, z: Math.round(q[1] * 10) / 10, h: (out + turn + 360) % 360, n, hours, note: t.name.split('|')[0] + ': ' + note, ...more }) }
  const x = w / 2
  if (t.kind === 'temple') { put(P, 'wait', x + 1.6, 3, t.form === 'grand' ? 5 : 2, 180, [6, 12], 'worshippers'); put(P, 'wait', x - 1.6, 3, t.form === 'grand' ? 6 : 3, 180, [16, 21], 'worshippers'); if (t.form === 'grand') put(P, 'exit', x, 2.6, 5, 0, [6, 21], 'out of the door') }
  if (t.kind === 'mosque') { put(P, 'exit', x, 1.6, 5, 0, [13, 15], 'after the noon prayer'); put(P, 'wait', x + 3, 2.4, 3, 180, [17, 21], 'before the evening prayer') }
  if (t.kind === 'church') put(P, 'wait', x + 2, 3, 4, 90, [8, 13], 'before the door')
  if (t.kind === 'cinema') { put(P, 'queue', x - w * .24, 1.6, 9, 180, [10, 22], 'booking office'); put(P, 'wait', x + w * .2, 3, 6, 0, [10, 23], 'before the show'); put(V, 'twoWheelers', x + w * .3, 2.6, 10, 180, [10, 23], 'parked') }
  if (t.kind === 'front') { if (t.form === 'food' || t.form === 'cafe' || t.form === 'mehfil') { put(P, 'tea', x, 2.1, 5, 180, [8, 23], 'at the tables before it'); put(P, 'riders', x + w * .3, 2.6, 2, 0, [11, 24], 'delivery riders') } else if (t.form === 'mall' || t.form === 'tanishq') { put(P, 'exit', x, 3, 5, 0, [10, 22], 'buyers'); put(P, 'work', x + 2.2, 1.6, 1, 0, [10, 22], 'guard at the door') } else put(P, 'work', x + 2, 2.6, 1, 0, [7, 23], 'guard at the door') }
  if (t.kind === 'bus') { for (const [q, z, n, h] of [[4, 1.7, 7, [6, 22]], [12, 1.7, 9, [5, 23]], [15.4, 2, 6, [7, 21]], [20, 1.8, 8, [6, 22]], [30, 2, 5, [7, 21]]] as const) put(P, 'wait', q, z, n, q % 5 ? 0 : 20, [h[0], h[1]], 'passengers with bags'); put(P, 'work', 24.6, 1.6, 2, 0, [6, 22], 'conductors') }
  if (t.kind === 'park') { const c = core(local(s)); if (c.r > 5) { put(P, 'wait', c.x + 2.8, c.z - 1, 4, 90, [6, 10], 'morning walkers'); put(P, 'wait', c.x - 2.8, c.z + 1, 5, 270, [16, 21], 'families by the swings') } }
  if (t.kind === 'ground') { const c = core(local(s)); put(P, 'wait', c.x + 6, c.z + 3, 6, 180, [6, 19], 'boys round the pitch') }
}
export const people: Marks = P
export const vehicles: Marks = V
/** The text of marks.ts. */
export const text = () => { const list = (o: Marks) => '{\n' + Object.entries(o).map(([k, v]) => `  ${k}: [\n${v.map(m => '    ' + JSON.stringify(m).replace(/"(\w+)":/g, ' $1: ').replace(/,(?=[^\]]*$|[ ])/g, ',').replace(/^{ /, '{ ').replace(/}$/, ' }')).join(',\n')},\n  ],\n`).join('') + '}'
  return `// Who stands before the temples, mosques, churches, theatres, restaurants and in the parks. Made by crowd.ts from where each of them stands; change that, not this. guess: how many, and at which hours.\nimport type { Marks } from '../../people/marks'\nexport const PEOPLE: Marks = ${list(people)}\nexport const VEHICLES: Marks = ${list(vehicles)}\n` }
