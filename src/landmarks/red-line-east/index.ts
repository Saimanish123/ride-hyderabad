import type { Landmark } from '..'
import { STATIONS } from './stations'
import { landmark, together } from '../metro-stations/station'
/** Musarambagh, Dilsukhnagar and Chaitanyapuri on the Red Line. Each loads for itself; the default holds all of them for tools/accuracy.mjs. */
export const each: Landmark[] = STATIONS.map(landmark)
export default together('red-line-east', 'Red Line stations of Dilsukhnagar', STATIONS)
