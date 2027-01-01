import type { Ground } from '../../core/ground'
import { stationLamps } from '../metro-stations/station-lamps'
import { STATIONS } from './stations'
export const lamps = (g: Ground) => stationLamps(g, STATIONS)
