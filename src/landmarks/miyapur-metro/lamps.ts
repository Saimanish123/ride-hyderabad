import type { Ground } from '../../core/ground.ts'
import { stationLamps } from '../metro-stations/station-lamps.ts'
import { miyapur } from './index.ts'

export const lamps = (g:Ground) => stationLamps(g,[miyapur])
