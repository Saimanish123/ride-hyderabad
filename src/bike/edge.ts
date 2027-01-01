// The edge of the map. No wall and no jump back: the machine slows down by itself as it nears the border, stops short of it and can turn round.
import { clamp, reach, toEnd } from '../core/geo.ts'
/** Riding on ends TURN metres from the border. Between TURN and STOP only walking pace with the bars turned: room for a U-turn.
A four-wheel machine (I.wide) turns wider and never tips, so its band is bigger: a hatchback needs some twelve metres to come about. */
const STOP = 3, TURN = 10, WALK = 2.2 /* m/s */, SLOW = 3.5 /* m/s2, half of what dry brakes give, and enough in the wet */
const band = (wide: boolean) => wide ? { stop: 6, turn: 18 } : { stop: STOP, turn: TURN }
/** Metres to the nearest border, and the highest speed at which one may go on towards it (Infinity when riding along it or away). */
export const edge = { d: 1e9, max: Infinity }
export function nearEdge(x: number, z: number, vx: number, vz: number, hx: number, hz: number, turning = false, wide = false) {
  const { stop: STOP, turn: TURN } = band(wide); edge.d = toEnd(x, z); edge.max = Infinity
  const side = (d: number, v: number, h: number) => { if (d > 200 || (v < 0.05 && h < 0.05)) return; const share = Math.max(v / Math.max(Math.hypot(vx, vz), 0.5), h, 0.05), m = Math.max(turning && d > STOP ? WALK : 0, Math.sqrt(2 * SLOW * Math.max(0, d - TURN) / share)) /* the way to the border is longer on a slant */; edge.max = Math.min(edge.max, m) }
  side(reach(x, z, false, false), -vx, -hx); side(reach(x, z, false, true), vx, hx); side(reach(x, z, true, false), -vz, -hz); side(reach(x, z, true, true), vz, hz); return edge
}
/** Takes back throttle and adds brake where the rider is too fast for the border. True while it does. */
export function holdBack(I: { throttle: number; brake: number; sprint: number; steer: number; wide?: boolean }, x: number, z: number, vx: number, vz: number, heading: number) {
  const e = nearEdge(x, z, vx, vz, Math.sin(heading), -Math.cos(heading), Math.abs(I.steer) > 0.35, I.wide === true); if (e.max === Infinity) return false
  const over = Math.hypot(vx, vz) - e.max; if (over < -1.5) return false
  I.sprint = 0; I.throttle = Math.min(I.throttle, clamp(-over / 1.5, 0, 1)); if (over > 0) I.brake = Math.max(I.brake, clamp(0.22 + over * 0.4, 0, 0.8)); return over > 0
}
