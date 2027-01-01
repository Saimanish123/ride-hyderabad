import type { Ground } from '../../core/ground'
import type { Lamp } from '../../props/lightgrid'
import { HOUSES, before } from './site'
/** Light from the shop windows on the footpath. guess: all of it. */
export const lamps = (g: Ground): Lamp[] => ([['jc', 3.5], ['jc', 10], ['saree', 4], ['saree', 18], ['rs', 2], ['rs', 6.3], ['rs', 11], ['kamala', 3], ['kamala', 7], ['kamala', 14]] as const).map(([h, s]) => {
  const [x, z] = before(HOUSES[h], s, 1.6), y = g.base(x, z) + 3.6; return { x, z, y, h: 3.6, p: .5, long: 1.1, along: 0, rgb: [1, .9, .74] }
})
