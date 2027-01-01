import type { Ground } from '../../core/ground'
import type { Mesher } from '../../core/mesh'
import { BLOCKS, FRONTS, HOUSES, type Id } from './facts'
export type P2 = readonly [number, number]
/** Where something with a face stands: `from` is its left end for who looks at it, x runs to `to`, z comes out of it towards the viewer, y counts from the street before it. */
export interface Place { from: P2; to: P2 }
/** The middle of Dilsukhnagar station and the direction of the line, as `S_AXIS` in pipeline/dilsukhnagar/facts.py. */
const A = [15088.8, 7684.6], B = [15227.2, 7686.3], L = Math.hypot(B[0] - A[0], B[1] - A[1]), UX = (B[0] - A[0]) / L, UZ = (B[1] - A[1]) / L
/** World place `s` metres east of the middle of the station along the line and `v` metres south of the line. */
export const A0: P2 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]
export { UX, UZ }
export const spot = (s: number, v: number): P2 => [(A[0] + B[0]) / 2 + s * UX - v * UZ, (A[1] + B[1]) / 2 + s * UZ + v * UX]
/** A place beside the highway, `w` wide, that looks at it. */
export const beside = (s: number, v: number, w: number): Place => v < 0 ? { from: spot(s - w / 2, v), to: spot(s + w / 2, v) } : { from: spot(s + w / 2, v), to: spot(s - w / 2, v) }
/** The line of the viaduct against that frame, as in public/world/areas/dilsukhnagar/decks.json: metres along, metres south. */
const AXIS = [[-1590, -330.52], [-1561, -314.27], [-1534, -299.84], [-1508, -285.05], [-1482, -270.14], [-1456, -255.23], [-1430, -240.32], [-1404, -225.41], [-1378, -210.57], [-1352, -195.79], [-1326, -181.13], [-1299, -167.01], [-1272, -155.06], [-1244, -145.18], [-1215, -137.58], [-1185, -132.82], [-1155, -129.34], [-1125, -125.5], [-1096, -120.58], [-1066, -114.72], [-1037, -107.88], [-1008, -100.64], [-717, -27.21], [-688, -20.12], [-659, -14.01], [-629, -9.11], [-599, -6.91], [-569, -6.05], [-519, -5.54], [-459, -4.94], [-399, -4.33], [-339, -3.37], [-279, -2.41], [-219, -1.44], [-159, -.46], [-99, .51], [-39, 1.1], [21, 1.51], [81, 2.29], [141, 3.04], [201, 3.79], [262, 4.53], [322, 5.27], [382, 6.03], [442, 6.85], [502, 7.66], [562, 8.47], [622, 9.29], [682, 10.1], [751, 11.12], [841, 12.62], [1021, 15.69], [1051, 16.17], [1171, 17.53], [1200, 17.86]] as const
export const axis = (s: number) => { let i = 0; while (i < AXIS.length - 2 && AXIS[i + 1][0] < s) i++; const [a, va] = AXIS[i], [b, vb] = AXIS[i + 1]; return va + (vb - va) * (s - a) / (b - a) }
/** The place `v` metres off the axis at `s`, square to it (the line bends at Musarambagh). */
export const off = (s: number, v: number): P2 => { const k = (axis(s + 4) - axis(s - 4)) / 8, l = Math.hypot(1, k); return spot(s - k * v / l, axis(s) + v / l) }
/** Outer edge of the carriageways beside the axis: 1.83 m of median and three lanes (pipeline/dilsukhnagar/roads.py). */
export const EDGE = 12.03
/** A place `d` metres behind the kerb, north (-1) or south (1) of the highway. */
export const kerb = (s: number, side: 1 | -1, d: number, w: number): Place => beside(s, side < 0 ? Math.min(-.01, axis(s) - EDGE - d) : axis(s) + EDGE + d, w)
export const wide = (p: Place) => Math.hypot(p.to[0] - p.from[0], p.to[1] - p.from[1])
/** World place `x` metres along and `z` metres before a place. */
export const before = (p: Place, x: number, z: number): P2 => { const l = wide(p), a = (p.to[0] - p.from[0]) / l, b = (p.to[1] - p.from[1]) / l; return [p.from[0] + a * x - b * z, p.from[1] + b * x + a * z] }
export const house = (id: Id): Place => ({ from: HOUSES[id].at[0], to: HOUSES[id].at[1] })
/** The street before a place: the higher end, so that no door lies in the ground. */
export const street = (g: Ground, p: Place) => { const w = wide(p); return Math.max(...[0.1, 0.5, 0.9].map(t => { const q = before(p, w * t, 0.6); return g.base(q[0], q[1]) })) + 0.12 }
/** Draws in the frame of a place; `at` is the middle of the landmark and `y` its height. */
export const on = (m: Mesher, p: Place, at: P2, y: number, foot: number, f: (w: number) => void) => { m.push().move(p.from[0] - at[0], foot - y, p.from[1] - at[1]).turn(Math.atan2(p.to[1] - p.from[1], p.to[0] - p.from[0]) * 180 / Math.PI); f(wide(p)); m.pop() }
/** Middle and radius of a block. */
export const extent = (pts: readonly P2[]): { at: [number, number]; r: number } => { const X = pts.map(p => p[0]), Z = pts.map(p => p[1]), at: [number, number] = [(Math.min(...X) + Math.max(...X)) / 2, (Math.min(...Z) + Math.max(...Z)) / 2]; return { at, r: Math.max(...pts.map(p => Math.hypot(p[0] - at[0], p[1] - at[1]))) + 2 } }
export const ringOf = (id: Id): readonly P2[] => HOUSES[id].p
export { BLOCKS, FRONTS, HOUSES, type Id }
