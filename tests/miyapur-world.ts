// Miyapur as a part of the one map: its box, its own files, and a rider's start at the gate of the school.
import { AREAS } from '../src/core/geo.ts'
export { loadWorld, tags, file, where, whole } from './ride-world.ts'
export { toLat, toLon, toX, toZ } from '../src/core/geo.ts'
const [x0, z0, x1, z1] = AREAS.find(a => a.id === 'miyapur')!.box
export const BOX = { x0, z0, x1, z1 }
/** A file of this area alone, under public/world. */
export const OWN = 'areas/miyapur/'
export const start = { lat: 17.493718, lon: 78.367953, heading: 265 }
