// The frame of the distant view: which tiles hold map, whose picture shows them, and how far the country round them reaches. Pure, for far.ts and tests/ground-far.test.ts; the same rule in Python: ../bake/ring_box.py.
import { AREAS, TILE } from '../../core/geo.ts'
/** metres of country past every border: the camera sees 7000 m, and the haze has nearly all of the last kilometre */
export const REACH = 5960
/** lattice of the country's ground */ export const RS = 128
const B = AREAS.map(a => a.box), lo = (k: number) => Math.floor((Math.min(...B.map(b => b[k])) - REACH) / TILE) * TILE, hi = (k: number) => Math.ceil((Math.max(...B.map(b => b[k])) + REACH) / TILE) * TILE
export const RING = { x0: lo(0), z0: lo(1), x1: hi(2), z1: hi(3) }
/** `area`: whose picture shows the tile: the first in the list that touches it. */
export interface MapTile { i: number; j: number; area: number }
export const TILES: readonly MapTile[] = (() => {
  const seen = new Set<string>(), out: MapTile[] = []
  AREAS.forEach((a, area) => { if (a.planned) return; const b = a.box; for (let j = Math.floor(b[1] / TILE); j < Math.ceil(b[3] / TILE); j++) for (let i = Math.floor(b[0] / TILE); i < Math.ceil(b[2] / TILE); i++) { const k = i + '_' + j; if (!seen.has(k)) { seen.add(k); out.push({ i, j, area }) } } })   // only a baked area holds map: the corridors wait for their bake, the country picture stands in
  return out
})()
/** The rectangle of tiles that an area's picture covers, in tiles: [i0, j0, i1, j1), or null if others show all of it. */
export const pictured = (area: number): [number, number, number, number] | null => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const t of TILES) if (t.area === area) { a = Math.min(a, t.i); b = Math.min(b, t.j); c = Math.max(c, t.i + 1); d = Math.max(d, t.j + 1) } return c > a ? [a, b, c, d] : null }
/** Metres to the nearest area; 0 inside. */
export const away = (x: number, z: number) => { let m = 1e18; for (const b of B) m = Math.min(m, Math.max(b[0] - x, 0, x - b[2]) ** 2 + Math.max(b[1] - z, 0, z - b[3]) ** 2); return Math.sqrt(m) }

export interface Country { pos: Float32Array; uv: Float32Array; index: Uint16Array | Uint32Array }
/** The country as triangles: the lattice without the tiles that hold map and without what lies too far off to be seen, and a lip along every edge of the map, which hides what is left between the lattice and the finer rim of the tiles. `near`: exact height of the ground, where it is known (NaN elsewhere); `far`: heights on the lattice in centimetres. */
export function country(near: (x: number, z: number) => number, far: Int16Array): Country {
  const { x0, z0, x1, z1 } = RING, nx = (x1 - x0) / RS, nz = (z1 - z0) / RS, W = nx + 1, on = new Set(TILES.map(t => t.i + '_' + t.j)), map = (x: number, z: number) => on.has(Math.floor(x / TILE) + '_' + Math.floor(z / TILE))
  if (far.length !== W * (nz + 1)) throw new Error('ring.bin was baked for other areas: run src/ground/bake/far_bake.py')
  const pos: number[] = [], uv: number[] = [], idx: number[] = [], id = new Int32Array(W * (nz + 1)).fill(-1), add = (x: number, y: number, z: number) => { pos.push(x, y, z); uv.push((x - x0) / (x1 - x0), (z - z0) / (z1 - z0)); return pos.length / 3 - 1 }
  const at = (i: number, j: number) => { const k = j * W + i; if (id[k] < 0) { const x = x0 + i * RS, z = z0 + j * RS, y = near(x, z); id[k] = add(x, y === y ? y : far[k] / 100, z) } return id[k] }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + (i + 0.5) * RS, z = z0 + (j + 0.5) * RS; if (map(x, z) || away(x, z) > REACH + 400) continue; const a = at(i, j), b = at(i, j + 1), c = at(i + 1, j), d = at(i + 1, j + 1); idx.push(a, b, c, c, b, d) }
  const N = TILE / 16, lip = (x: number, z: number, ux: number, uz: number, ox: number, oz: number) => { const s = pos.length / 3; for (let k = 0; k <= N; k++) { const a = x + ux * k * 16, b = z + uz * k * 16, y = near(a, b); add(a, y, b); add(a + ox * 10, y - 14, b + oz * 10) } for (let k = 0; k < N; k++) { const a = s + k * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3, a, a + 2, a + 1, a + 2, a + 3, a + 1) } }
  for (const t of TILES) { const x = t.i * TILE, z = t.j * TILE, free = (di: number, dj: number) => !on.has((t.i + di) + '_' + (t.j + dj)); if (free(0, -1)) lip(x, z, 1, 0, 0, -1); if (free(0, 1)) lip(x, z + TILE, 1, 0, 0, 1); if (free(-1, 0)) lip(x, z, 0, 1, -1, 0); if (free(1, 0)) lip(x + TILE, z, 0, 1, 1, 0) }
  return { pos: new Float32Array(pos), uv: new Float32Array(uv), index: pos.length / 3 > 65535 ? new Uint32Array(idx) : new Uint16Array(idx) }
}
/** blocks.bin: number of groups, how many boxes in each, then 14 bytes a box: x, z in metres, foot and height in decimetres, width and depth in decimetres (Int16); tone, kind (a byte each). */
export function groups(b: ArrayBuffer): { counts: Int32Array; rows: Int16Array } { const n = new Int32Array(b, 0, 1)[0]; return { counts: new Int32Array(b, 4, n), rows: new Int16Array(b, 4 + n * 4) } }
