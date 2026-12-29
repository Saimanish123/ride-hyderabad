import type { Mark, Marks } from '../../people/marks.ts'
import { ANGLE, world, type Side } from './site.ts'

// People who wait for a train on the two platforms of Hafizpet, most of them under the roofs. guess: how many; the station is a halt of the suburban trains, busy in the morning and in the evening.
// The floor is a model, not part of the ground, so its height stands here in metres over the sea. tests/hafeezpet-rail.test.ts compares it with the platform that is drawn.
const at = (side: Side, u: number, v: number, y: number, n: number, gap: number, hours: [number, number], note: string): Mark => { const [x, z] = world([u, v]); return { x, z, y, h: side < 0 ? 180 + ANGLE : ANGLE, n, row: 90 + ANGLE, gap, hours, note } }
export const PEOPLE: Marks = {
  wait: [
    at(-1, 28, -15.2, 29.38, 5, 1.15, [5, 23], 'Under the roof by the new hall'),
    at(-1, 55, -14.7, 29.31, 4, 1.35, [6, 22], 'Under the same roof, farther east'),
    at(-1, 140, -14.9, 29.18, 5, 1.2, [6, 23], 'East of the old footbridge'),
    at(-1, 205, -15.4, 28.93, 3, 1.6, [7, 21], 'East end of the long roof'),
    at(-1, -92, -16.1, 29.42, 3, 1.5, [7, 21], 'In the open, west of the new footbridge'),
    at(1, 30, 15, 29.83, 5, 1.2, [5, 23], 'Under the south roof'),
    at(1, 52, 14.8, 29.84, 4, 1.3, [6, 22], 'Beside the old building'),
    at(1, 145, 15, 29.65, 5, 1.15, [6, 23], 'South side, east of the old footbridge'),
    at(1, 215, 15.4, 29.45, 3, 1.7, [7, 21], 'East end of the south roof'),
  ],
}
