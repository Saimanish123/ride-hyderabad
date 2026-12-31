import { here, OX, OZ, places, rows } from './frame.ts'

// OSM station n11737669097 and stop positions n4343036182, n10944314449.
// Average of the two tracks at the platform ends in ways 1178126882,
// 1178126884, 1178126885 and 1263323657. Written in Miyapur's own metres (frame.ts).
export const TERMINAL = { name:'Miyapur', x:1171+OX, z:-170.3+OZ }
export const PLATFORM: [number,number,number,number] = [...here(1099.72,-170.47),...here(1241.12,-169.4)]
export const MIYAPUR_SIGNALS: [number,number][] = places([[-52.1,-189.9],[-12.7,-182.7],[-31.2,-216.9]])
export const MIYAPUR_STOPS: [number,number][] = places([
  [-1733.5,-11.8],[-1303.4,135.2],[-406.4,-117.9],[-422.9,-71.4],[135.5,-193.1],[77,-154.9],[938.7,-140.2],
])
// Estimated event rates. The school and colony have a quieter soundscape.
export const MIYAPUR_HORNS = rows<[number,number,number,number]>([
  [554,159,116,1],[-39,-190,138,31],[-1150,102,112,24],[1171,-170,162,19],[458,134,298,4],
])
