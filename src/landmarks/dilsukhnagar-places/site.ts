// Where each place stands. Outlines and heights: sites.json, made by pipeline/dilsukhnagar/places.py from OpenStreetMap (ODbL) and Overture. Names and sources: list.json, by hand.
import type { Mesher } from '../../core/mesh'
import type { Ground } from '../../core/ground'
import type { Board } from '../dilsukhnagar-fronts/facts'
import { before, on, wide, type P2, type Place } from '../dilsukhnagar-fronts/site'
import list from './list.json' with { type: 'json' }
import sites from './sites.json' with { type: 'json' }
import lanes from './lanes.json' with { type: 'json' }
export { before, on, wide, type P2, type Place, type Board }
export type Kind = 'temple' | 'mosque' | 'church' | 'cinema' | 'bus' | 'front' | 'park' | 'ground' | 'graves'
export interface Item { id: string; kind: Kind; b: string | null; name: string; te?: string; /** which of the forms of its kind; a guess unless `src` names a photo */ form?: string; paint?: number; extra?: string; src: string; at?: number[]; size?: number[]; h?: number; skip?: number }
export interface Site { p: readonly P2[]; /** height above the street */ h: number; /** the side with the door, left to right for who looks at it */ at: Place; /** metres free before it */ clear: number; b?: string }
const raw = sites as unknown as Record<string, { p: P2[]; h: number; at: P2[]; clear: number; b?: string }>
export const SITES: Record<string, Site> = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, { p: v.p, h: v.h, at: { from: v.at[0], to: v.at[1] }, clear: v.clear, b: v.b }]))
export const ITEMS = (list as Item[]).filter(l => SITES[l.id])
/** Metres from a point to the nearest carriageway; below 0 inside one. */
export const toLane = (p: P2) => { let d = 99; for (const [ax, az, bx, bz, h] of lanes as number[][]) { const X = bx - ax, Z = bz - az, t = Math.max(0, Math.min(1, ((p[0] - ax) * X + (p[1] - az) * Z) / (X * X + Z * Z || 1))); d = Math.min(d, Math.hypot(p[0] - ax - X * t, p[1] - az - Z * t) - h) } return d }
/** How far something from x0 to x1 may come out before a front: at most `most`, and clear of every lane. */
export const room = (s: Site, x0: number, x1: number, most: number, least: number) => { let z = Math.min(most, Math.max(least, s.clear - .4)); while (z > least && [x0, (x0 + x1) / 2, x1].some(x => toLane(before(s.at, x, z)) < .35)) z -= .15; return Math.max(least, z) }
/** An outline in the frame of its front: x along it, z out of it, so the house lies at z < 0. */
export const local = (s: Site): P2[] => { const l = wide(s.at), a = (s.at.to[0] - s.at.from[0]) / l, b = (s.at.to[1] - s.at.from[1]) / l; return s.p.map(q => { const x = q[0] - s.at.from[0], z = q[1] - s.at.from[1]; return [x * a + z * b, z * a - x * b] }) }
export interface Side { from: P2; to: P2; w: number; front: boolean }
/** The walls of an outline, each from left to right for who stands outside. */
export function sides(R: readonly P2[]): Side[] {
  let a = 0; R.forEach((p, i) => { const q = R[(i + 1) % R.length]; a += p[0] * q[1] - q[0] * p[1] })
  return R.map((p, i) => { const q = R[(i + 1) % R.length], [from, to] = a > 0 ? [q, p] : [p, q], w = Math.hypot(q[0] - p[0], q[1] - p[1]); return { from, to, w, front: Math.abs(from[1]) < .3 && Math.abs(to[1]) < .3 && w > 2.5 } }).filter(s => s.w > .3)
}
/** Draws in the frame of one wall: x along it, z out of it. */
export const along = (m: Mesher, s: Side, f: (w: number, s: Side) => void) => { m.push().move(s.from[0], 0, s.from[1]).turn(Math.atan2(s.to[1] - s.from[1], s.to[0] - s.from[0]) * 180 / Math.PI); f(s.w, s); m.pop() }
const inside = (R: readonly P2[], x: number, z: number) => { let k = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) if ((R[i][1] > z) !== (R[j][1] > z) && x < (R[j][0] - R[i][0]) * (z - R[i][1]) / (R[j][1] - R[i][1]) + R[i][0]) k = !k; return k }
export const toEdge = (R: readonly P2[], x: number, z: number) => { let d = 1e9; R.forEach((p, i) => { const q = R[(i + 1) % R.length], X = q[0] - p[0], Z = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * X + (z - p[1]) * Z) / (X * X + Z * Z || 1))); d = Math.min(d, Math.hypot(x - p[0] - X * t, z - p[1] - Z * t)) }); return inside(R, x, z) ? d : -d }
/** The roomiest point of an outline and the radius free around it; `back` draws it away from the front. */
export function core(R: readonly P2[], back = 0): { x: number; z: number; r: number } {
  const X = R.map(p => p[0]), Z = R.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z); let b = { x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: .5 }, s = -1e9
  for (let i = 1; i < 24; i++) for (let j = 1; j < 24; j++) { const x = x0 + (x1 - x0) * i / 24, z = z0 + (z1 - z0) * j / 24, r = toEdge(R, x, z), v = r - back * (z - z0) / (z1 - z0) * r * .5 - .02 * Math.abs(x - (x0 + x1) / 2); if (r > 0 && v > s) { s = v; b = { x, z, r } } }
  return b
}
/** The street before a place; for one outline on a slope the higher end, so that no door lies in the ground. */
export const street = (g: Ground, s: Site) => { const w = wide(s.at); return Math.max(...[.1, .5, .9].map(t => { const q = before(s.at, w * t, .6); return g.base(q[0], q[1]) })) + .1 }
export const extent = (pts: readonly P2[], more: number): { at: [number, number]; r: number } => { const X = pts.map(p => p[0]), Z = pts.map(p => p[1]), at: [number, number] = [(Math.min(...X) + Math.max(...X)) / 2, (Math.min(...Z) + Math.max(...Z)) / 2]; return { at, r: Math.max(...pts.map(p => Math.hypot(p[0] - at[0], p[1] - at[1]))) + more } }
/** A steady number from 0 to 1 for a place. */
export const rnd = (n: number) => { const y = Math.sin(n * 127.1 + 11.7) * 43758.5453; return y - Math.floor(y) }
export const seed = (id: string) => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 9973; return h }
