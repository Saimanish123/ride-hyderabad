// The train of Hyderabad Metro as a model: cab car, middle car, their door leaves and what is written on them. Pure: numbers in, meshes out.
// Published: 2.9 m wide, 22 m cars, cab-middle-cab, two doors that slide along the outside of the wall, two air conditioners on every roof and a
// small one for the cab, bare steel with vinyl. Outlines of the nose, windows, doors and boxes on the roof are read off photographs by scale from
// the width of 2.9 m (about +-4 cm on the nose, +-15 cm along the car): docs/research/landmarks/metro-train.md. What is guessed says so.
import { KIND, type Geo } from './glb.ts'

export const CAR = { /** 22 m published for the car; gap: a second source gives 22.6 m from coupler to coupler; bogie: guess: 14.8 m between bogies */ L: 22, W: 2.9, H: 3.85, gap: 0.6, bogie: 7.4 }, LIT = 7
export type V3 = [number, number, number]
type P2 = readonly [number, number]
interface Look { c: V3; /** kind of surface, glb.ts */ k?: number; rough?: number; metal?: number; ao?: number }
const rgb = (h: number): V3 => [((h >> 16) / 255) ** 2.2, ((h >> 8 & 255) / 255) ** 2.2, ((h & 255) / 255) ** 2.2]
const paint = (h: number, rough = 0.42, metal = 0, ao = 1): Look => ({ c: rgb(h), rough, metal, ao }), dim = (l: Look, ao: number): Look => ({ ...l, ao: (l.ao ?? 1) * ao })
const BODY = paint(0xcdcfce, 0.34, 0.34), LOWER = paint(0xc4c6c4, 0.36, 0.34), DOOR = paint(0x9b9fa5, 0.36, 0.34), STEEL = paint(0xb7babb, 0.3, 0.5), RUBBER = paint(0x0e1012, 0.75), SEAM = paint(0x82868a, 0.6, 0.2)
const BLUE = paint(0x2683cd, 0.2), RED = paint(0xd02428, 0.27), GREEN = paint(0x43ab38, 0.27), SILVER = paint(0xcfd2d3, 0.27, 0.12), MASK = paint(0x10151d, 0.13), HAIR = paint(0x25292e, 0.6)
const ROOF = paint(0xaeb1b0, 0.55, 0.25), COWL = paint(0xb7b4ab, 0.7, 0.05), BOX = paint(0x7d7871, 0.75, 0.05), DEEP = paint(0x24262a, 0.85), UNDER = paint(0x2c2f33, 0.85), KIT = paint(0x54585c, 0.75, 0.15), BRONZE = paint(0x4a2f22, 0.35)
const CABGLASS: Look = { c: rgb(0x1c2a2c), k: KIND.GLASS, rough: 0.05 }
/** Panes of the saloon: dark by day, and by night as bright as `b` says (src/traffic/draw.ts multiplies the colour). */
const lit = (b: number): Look => ({ c: [0.031 * b, 0.034 * b, 0.036 * b], k: LIT, rough: 0.07 })
/** Surfaces inside the car: `ao` is how much of its light reaches them. */
const room = (h: number, ao: number): Look => ({ c: rgb(h), k: LIT, rough: 0.55, ao: Math.min(0.985, ao) })

class Sheet {
  p: number[] = []; n: number[] = []; c: number[] = []; l: number[] = []; i: number[] = []
  v(p: V3, n: V3, q: Look) {
    const L = Math.hypot(...n) || 1; this.p.push(...p); this.n.push(...n.map(e => Math.round(e / L * 32000)))
    this.c.push(...q.c.map(e => Math.round(Math.sqrt(Math.min(1, e)) * 255)), Math.round((q.ao ?? 1) * 255)); this.l.push(0, q.k ?? KIND.TRIM, Math.round((q.rough ?? 0.42) * 255), Math.round((q.metal ?? 0) * 255)); return this.p.length / 3 - 1
  }
  /** Turned so that its front is where its first corner's normal looks. */
  tri(a: number, b: number, c: number) {
    const P = this.p, N = this.n, e = (i: number, j: number, k: number) => P[i * 3 + k] - P[j * 3 + k], ux = e(b, a, 0), uy = e(b, a, 1), uz = e(b, a, 2), vx = e(c, a, 0), vy = e(c, a, 1), vz = e(c, a, 2), x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx
    if (x * x + y * y + z * z < 1e-14) return
    let d = 0; for (const q of [a, b, c]) d += x * N[q * 3] + y * N[q * 3 + 1] + z * N[q * 3 + 2]; if (d >= 0) this.i.push(a, b, c); else this.i.push(a, c, b)
  }
  /** Flat outline without dents; `n` = where it looks. */
  flat(q: readonly V3[], n: V3, look: Look) { const o = q.map(p => this.v(p, n, look)); for (let k = 1; k + 1 < o.length; k++) this.tri(o[0], o[k], o[k + 1]) }
  /** Rows of points with normals, joined to one skin. */
  skin(rows: readonly (readonly (readonly [V3, V3])[])[], look: Look | ((r: number) => Look)) {
    const id = rows.map((r, k) => r.map(([p, n]) => this.v(p, n, typeof look === 'function' ? look(k) : look))); for (let r = 0; r + 1 < id.length; r++) for (let k = 0; k + 1 < id[r].length; k++) { this.tri(id[r][k], id[r][k + 1], id[r + 1][k + 1]); this.tri(id[r][k], id[r + 1][k + 1], id[r + 1][k]) }
  }
  /** `skip`: faces nobody sees, of l r (left, right) b t (bottom, top) f k (front, back). */
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, look: Look, skip = '') {
    const f = (k: string, n: V3, ...q: V3[]) => { if (!skip.includes(k)) this.flat(q, n, k === 'b' ? dim(look, 0.6) : k === 't' ? look : dim(look, 0.88)) }
    f('r', [1, 0, 0], [x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]); f('l', [-1, 0, 0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]); f('t', [0, 1, 0], [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1])
    f('b', [0, -1, 0], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]); f('f', [0, 0, -1], [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]); f('k', [0, 0, 1], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1])
  }
  /** Round bar through points; r may change from point to point (insulators). */
  bar(q: readonly V3[], r: number | readonly number[], look: Look, sides = 6) {
    const R = (k: number) => typeof r === 'number' ? r : r[k], rows = q.map((p, k) => { const a = q[Math.max(0, k - 1)], b = q[Math.min(q.length - 1, k + 1)], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d) || 1, t = d.map(e => e / L), u0 = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], u = [u0[1] * t[2] - u0[2] * t[1], u0[2] * t[0] - u0[0] * t[2], u0[0] * t[1] - u0[1] * t[0]], ul = Math.hypot(...u), v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]]
      return Array.from({ length: sides + 1 }, (_, i): [V3, V3] => { const A = i / sides * Math.PI * 2, n = [0, 1, 2].map(j => (u[j] * Math.cos(A) + v[j] * Math.sin(A)) / ul) as V3; return [[p[0] + n[0] * R(k), p[1] + n[1] * R(k), p[2] + n[2] * R(k)], n] }) }); this.skin(rows, look)
  }
  /** Round plate that looks sideways (axis 0), up (1) or along the car (2); `w` = its thickness towards the inside. */
  disc(c: V3, r: number, axis: 0 | 1 | 2, dir: number, look: Look, n = 12, w = 0, rim = look) {
    const at = (k: number, d: number): V3 => { const a = k / n * Math.PI * 2, u = Math.cos(a) * r, v = Math.sin(a) * r; return axis === 0 ? [c[0] - d * dir, c[1] + v, c[2] + u] : axis === 1 ? [c[0] + u, c[1] - d * dir, c[2] + v] : [c[0] + u, c[1] + v, c[2] - d * dir] }, N: V3 = [0, 0, 0]; N[axis] = dir
    this.flat(Array.from({ length: n }, (_, k) => at(k, 0)), N, look); if (w) this.skin([0, w].map(d => Array.from({ length: n + 1 }, (_, k): [V3, V3] => { const p = at(k, d), m: V3 = [p[0] - c[0], p[1] - c[1], p[2] - c[2]]; m[axis] = 0; return [p, m] })), rim)
  }
  geo(): Geo { return { pos: Float32Array.from(this.p), nrm: Int16Array.from(this.n), col: Uint8Array.from(this.c), look: Uint8Array.from(this.l), idx: Uint32Array.from(this.i) } as Geo }
}

// --- measures
const HALF = CAR.L / 2, NOSE = 1.05, /** where the straight body begins behind the nose */ Z0 = -HALF + NOSE
const WALL = 1.385, LEAF = 1.445, FLOOR = 0.95, SOFFIT = 2.93, /** middles of the four double doors: 5.16 m apart on every car, half a doorway */ DOORS = [-7.74, -2.58, 2.58, 7.74], DW = 0.7
/** Edge of the roof in section, from the wall to the middle: the blue shoulder, then the ribbed sheets. */
const SHOULDER: P2[] = [[1.452, SOFFIT], [1.455, 3.03], [1.44, 3.15], [1.395, 3.27], [1.31, 3.38], [1.19, 3.47], [1.08, 3.525]], CROWN = 3.665
const roofY = (x: number) => CROWN - (CROWN - 3.525) * (Math.abs(x) / 1.08) ** 2
const from = (cab: boolean) => cab ? Z0 : -HALF

/** Smooth line through points that never overshoots them. */
function line(q: readonly P2[]) {
  const n = q.length, h: number[] = [], s: number[] = [], m: number[] = []; for (let k = 0; k + 1 < n; k++) { h.push(q[k + 1][0] - q[k][0]); s.push((q[k + 1][1] - q[k][1]) / h[k]) }
  for (let k = 0; k < n; k++) m.push(k === 0 ? s[0] : k === n - 1 ? s[n - 2] : s[k - 1] * s[k] <= 0 ? 0 : 3 * (h[k - 1] + h[k]) / ((2 * h[k] + h[k - 1]) / s[k - 1] + (h[k] + 2 * h[k - 1]) / s[k]))
  return (x: number) => { if (x <= q[0][0]) return q[0][1]; if (x >= q[n - 1][0]) return q[n - 1][1]; let k = 0; while (x > q[k + 1][0]) k++; const t = (x - q[k][0]) / h[k], u = 1 - t; return q[k][1] * (1 + 2 * t) * u * u + m[k] * h[k] * t * u * u + q[k + 1][1] * t * t * (3 - 2 * t) - m[k + 1] * h[k] * t * t * u }
}
/** The nose: half its width and its depth in front of Z0 at every height. */
const wide = line([[0.25, 1.24], [0.5, 1.335], [0.75, 1.385], [0.97, 1.4], [1.5, 1.405], [2.9, 1.42], [3.05, 1.42], [3.2, 1.385], [3.33, 1.3], [3.45, 1.17], [3.55, 1.02], [3.65, 0.8], [3.72, 0.62], [3.77, 0.46], [3.8, 0.34], [3.83, 0.17], [3.84, 0.05]])
const deep = line([[0.25, 0.97], [0.6, NOSE], [1.5, NOSE], [1.8, 1.03], [2, 1.005], [2.5, 0.93], [3, 0.835], [3.12, 0.8], [3.3, 0.69], [3.5, 0.53], [3.65, 0.39], [3.72, 0.31], [3.77, 0.24], [3.8, 0.18], [3.83, 0.09], [3.84, 0.03]])
const N = 3
/** Point of the nose seen from the front at (x, y), `off` metres above its skin, and the normal there. */
function face(x: number, y: number, off = 0): [V3, V3] {
  const W = wide(y), D = deep(y), e = 0.004, dW = (wide(y + e) - wide(y - e)) / (2 * e), dD = (deep(y + e) - deep(y - e)) / (2 * e), u = Math.min(1, Math.abs(x) / W), t = (1 - u ** N) ** (1 / N)
  const n: V3 = [u ** (N - 1) / W * Math.sign(x), -(u ** N * dW / W + t ** N * dD / D), -(t ** (N - 1)) / D], L = Math.hypot(...n) || 1; for (const k of [0, 1, 2]) n[k] /= L
  return [[Math.sign(x) * u * W + n[0] * off, y + n[1] * off, Z0 - D * t + n[2] * off], n]
}
// Lines of the livery on the right half of the front, from the top round to the middle below; equal numbers lie side by side. Read off photographs.
const M: P2[] = [[0, 3.835], [0.42, 3.765], [0.75, 3.645], [1.04, 3.455], [1.175, 3.25], [1.215, SOFFIT], [1.155, 2.42], [1.1, 2.15], [1.045, 2.07], [0.945, 2.02], [0.87, 2.01], [0.66, 2.01], [0.44, 2.01], [0, 2.01]]
const at9 = (k: number, ...q: P2[]) => [...M.slice(0, k), ...q]
const WHITE_END = at9(11, [0.7, 1.845], [0.43, 1.8], [0, 1.8]), GREEN_END = at9(10, [0.885, 1.9], [0.74, 1.76], [0.45, 1.7], [0, 1.7]), RED_END = at9(9, [0.995, 1.915], [0.89, 1.73], [0.7, 1.617], [0.44, 1.577], [0, 1.575])
const BAND: P2[] = [[0, 3.836], [0.44, 3.769], [0.775, 3.65], [1.12, 3.465], [1.29, 3.28], [1.345, SOFFIT], [1.265, 2.42], [1.2, 2.15], [1.155, 1.96], [1.09, 1.74], [0.985, 1.5], [0.77, 1.31], [0.44, 1.255], [0, 1.255]]
const EDGE = [3.84, 3.773, 3.655, 3.475, 3.3, SOFFIT, 2.42, 2.1, 1.75, 1.35, 0.97]
/** Points on a line of the livery, `m` to every pair; where it runs along the mask it has the mask's own points, so nothing gapes. */
function run(q: readonly P2[], m: number): P2[] {
  const o: P2[] = [], one = (q: readonly P2[], j: number, t: number): P2 => { const a = q[j - 1] ?? [-q[1][0], q[1][1]], b = q[j], c = q[j + 1], d = q[j + 2] ?? [-q[j][0], q[j][1]], f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3); return [Math.max(0, f(0)), f(1)] }
  for (let j = 0; j + 1 < q.length; j++) for (let i = 0; i < m; i++) o.push(one(q[j] === M[j] && q[j + 1] === M[j + 1] ? M : q, j, i / m)); o.push(q[q.length - 1]); return o
}
function rim(m: number): P2[] { const o: P2[] = [], J = 13; for (let k = 0; k <= J * m; k++) { const j = Math.min(J - 1, Math.floor(k / m)), t = k / m - j; if (j < 10) { const y = EDGE[j] + (EDGE[j + 1] - EDGE[j]) * t; o.push([wide(y), y]) } else o.push([wide(0.97) * (1 - (k / m - 10) / 3), 0.97]) } return o }

/** Front of the cab. detail 2 close, 1 middle, 0 far. */
function nose(S: Sheet, detail: number) {
  const m = detail === 2 ? 3 : 1, keep = (q: P2[]) => detail ? q : [0, 2, 4, 5, 7, 9, 10, 12, 13].map(k => q[k]), J = detail ? undefined : [0, 2, 4, 5, 7, 9, 10, 12, 13]
  const mask = keep(run(M, m)), white = keep(run(WHITE_END, m)), green = keep(run(GREEN_END, m)), red = keep(run(RED_END, m)), band = keep(run(BAND, m)), out = keep(rim(m)), j = (k: number) => J ? J[k] : k / m
  const inner = band.map(([x, y], k): P2 => { const [a, b] = red[k], d = Math.hypot(a - x, b - y) || 1, t = Math.min(1, 0.026 / d); return [x + (a - x) * t, y + (b - y) * t] })
  for (const s of [1, -1]) {
    const ring = (A: P2[], B: P2[], f: readonly number[], look: (j: number) => Look | null) => { for (let k = 0; k + 1 < A.length; k++) { const q = look(j(k)); if (!q) continue; const row = (i: number) => f.map(t => face(s * Math.max(1e-6, A[i][0] + (B[i][0] - A[i][0]) * t), A[i][1] + (B[i][1] - A[i][1]) * t)); S.skin([row(k), row(k + 1)], q) } }
    const mid = mask.map((): P2 => [0, 2.75]); ring(mid, mask, detail === 2 ? [0, 0.3, 0.55, 0.78, 1] : detail ? [0, 0.55, 1] : [0, 1], () => MASK)
    if (detail) { ring(mask, white, [0, 1], k => k >= 9 ? SILVER : null); ring(white, green, [0, 1], k => k >= 9 ? GREEN : null); ring(green, red, [0, 1], k => k >= 8 ? RED : null) } else { ring(mask, green, [0, 1], k => k >= 9 ? GREEN : null); ring(green, red, [0, 1], k => k >= 7 ? RED : null) }
    ring(red, inner, detail === 2 ? [0, 0.5, 1] : [0, 1], k => k >= 9 && k < 12 ? SILVER : BLUE); if (detail) ring(inner, band, [0, 1], () => BLUE)
    ring(detail ? band : inner, out, detail === 2 ? [0, 0.3, 0.56, 0.76, 0.9, 0.975, 1] : detail ? [0, 0.45, 0.8, 1] : [0, 0.7, 1], k => k < 5 ? BLUE : SILVER)
    // the skirt goes on down on both sides of the coupler
    const leg = detail === 2 ? [0, 0.25, 0.5, 0.72, 0.88, 0.97, 1] : [0, 0.5, 0.85, 1], hs = detail === 2 ? [1, 0.88, 0.75, 0.6, 0.45, 0.33, 0.25] : [1, 0.6, 0.25]; S.skin(hs.map(y => leg.map(t => face(s * (0.94 + (wide(y) - 0.94) * t), y, y === 1 ? -0.006 : 0))), dim(SILVER, 0.93))
    S.flat([...hs.map((y): V3 => face(s * 0.94, y)[0]), [s * 0.94, 0.25, Z0 - 0.3], [s * 0.94, 0.97, Z0 - 0.3]], [-s, 0, 0], dim(UNDER, 0.7))
  }
  S.flat([[-0.94, 0.25, Z0 - 0.45], [0.94, 0.25, Z0 - 0.45], [0.94, 0.97, Z0 - 0.45], [-0.94, 0.97, Z0 - 0.45]], [0, 0, -1], dim(DEEP, 0.5))
  // The dome goes on over the roof as far as the first air conditioner.
  const back = Z0 + 0.32, dome = [3.2, 3.33, 3.45, 3.55, 3.65, 3.72, 3.77, 3.81, 3.84].filter((_, k) => detail === 2 || k % 2 === 0), arch = [...dome.map((y): P2 => [wide(y), y]), ...dome.slice(0, -1).reverse().map((y): P2 => [-wide(y), y])]
  S.skin([Z0, back].map(z => arch.map(([x, y]): [V3, V3] => [[x, y, z], [x / 1.6, 1.1 * (y - 2.6), 0]])), MASK); S.flat(arch.map(([x, y]): V3 => [x, y, back]), [0, 0, 1], dim(DEEP, 0.7))
  // --- laid on the skin
  const patch = (q: (u: number, v: number) => P2, nu: number, nv: number, off: number, look: Look) => S.skin(Array.from({ length: nv + 1 }, (_, v) => Array.from({ length: nu + 1 }, (_, u) => face(...q(u / nu, v / nv), off))), look)
  const up = detail === 2 ? 0.006 : 0.03, brim = line([[2.07, 1.0], [2.42, 1.085], [2.97, 1.135]]), g = detail === 2 ? 5 : 2
  if (!detail) { patch((u, v) => [-1.02 + 2.04 * u, 2.1 + 0.85 * v], 2, 1, 0.05, CABGLASS); return }
  for (const s of [1, -1]) patch((u, v) => { const y = 2.075 + 0.9 * v; return [s * (0.5 + (brim(y) - 0.5) * u), y] }, g, g, up, CABGLASS); patch((u, v) => [-0.365 + 0.73 * u, 2.075 + 0.965 * v], 2, g, up, CABGLASS)
  const spot = (x: number, y: number, r: number, off: number, look: Look, n = 16) => { const c = S.v(...face(x, y, off), look), q = Array.from({ length: n }, (_, k) => S.v(...face(x + Math.cos(k / n * 6.28319) * r, y + Math.sin(k / n * 6.28319) * r, off), look)); q.forEach((a, k) => S.tri(c, a, q[(k + 1) % n])) }
  const CLEAR: Look = { c: rgb(0xd9dcdc), rough: 0.1 }, u2 = detail === 2 ? 0.01 : 0.03, sides = detail === 2 ? 16 : 6
  for (const s of [1, -1]) { spot(s * 0.88, 1.515, 0.098, u2 * 0.6, KIT, sides); spot(s * 0.88, 1.515, 0.08, u2, { ...CLEAR, k: KIND.TAIL }, sides); spot(s * 0.88, 1.515, 0.055, u2 * 1.5, { ...CLEAR, k: KIND.HEAD }, sides); spot(s * 0.665, 1.42, 0.095, u2 * 0.6, KIT, sides); spot(s * 0.665, 1.42, 0.078, u2, { c: rgb(0xc2bfae), rough: 0.12, k: KIND.HEAD }, sides) }
  const strip = (y0: number, y1: number, look: Look) => { for (const s of [1, -1]) S.skin([y0, y1].map(y => { let a = 1.09; for (let k = 5; k + 1 < BAND.length; k++) if (y <= BAND[k][1] && y >= BAND[k + 1][1]) { a = BAND[k][0] + (BAND[k + 1][0] - BAND[k][0]) * (BAND[k][1] - y) / (BAND[k][1] - BAND[k + 1][1]); break } return [0, 0.3, 0.56, 0.76, 0.9, 0.975, 1].map(t => face(s * (a - 0.01 + (wide(y) - a + 0.01) * t), y, up * 0.7)) }), look) }
  strip(1.815, 1.885, BLUE); strip(1.68, 1.765, RED)
  // Coupler, the ribbed blocks that lock into another train in a crash, hoses.
  for (const s of [1, -1]) { S.box(s * 0.795 - 0.135, s * 0.795 + 0.135, 0.69, 0.965, -10.9, -10.5, paint(0x9a9d9e, 0.6, 0.2), 'k'); for (let k = 0; k < (detail === 2 ? 4 : 0); k++) S.box(s * 0.795 - 0.115, s * 0.795 + 0.115, 0.715 + k * 0.062, 0.745 + k * 0.062, -10.912, -10.89, DEEP, 'k') }
  const CP = paint(0xb4b1a6, 0.55, 0.2); S.box(-0.26, 0.26, 0.57, 0.88, -11.12, -10.86, CP, 'k'); S.box(-0.1, 0.1, 0.62, 0.8, -10.86, -10.35, UNDER, 'fk'); S.box(-0.62, 0.62, 0.42, 0.5, -10.72, -10.6, KIT); if (detail < 2) return
  S.disc([-0.12, 0.73, -11.125], 0.11, 2, -1, DEEP, 14); S.disc([0.12, 0.73, -11.21], 0.055, 2, -1, STEEL, 12, 0.09, paint(0x8a7a62, 0.5, 0.3)); S.disc([0.12, 0.73, -11.13], 0.11, 2, -1, paint(0x9c8b70, 0.5, 0.2), 14); S.box(-0.2, 0.2, 0.88, 0.95, -11.08, -10.8, CP, 'k'); S.bar([[0.02, 0.57, -11.05], [-0.1, 0.43, -11.1], [-0.17, 0.37, -11.08]], 0.018, CP, 5)
  for (const s of [1, -1]) { S.bar([[s * 0.2, 0.62, -11], [s * 0.3, 0.44, -11.05], [s * 0.27, 0.38, -10.95], [s * 0.36, 0.55, -10.6]], 0.016, RUBBER, 5); S.bar([[s * 0.55, 0.95, -10.6], [s * 0.57, 0.55, -10.65]], 0.02, KIT, 5) } S.disc([0.7, 0.45, -10.75], 0.09, 2, -1, DEEP, 12, 0.2, KIT)
  // Emergency door in the middle of the front: joints all round it.
  const stroke = (q: P2[], w: number, off: number, look: Look, closed = false) => { const L = q.length; for (let k = 0; k + (closed ? 0 : 1) < L; k++) { const a = q[k], b = q[(k + 1) % L], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / d * w / 2, y = (b[0] - a[0]) / d * w / 2; S.skin([[face(a[0] + x, a[1] + y, off), face(b[0] + x, b[1] + y, off)], [face(a[0] - x, a[1] - y, off), face(b[0] - x, b[1] - y, off)]], look) } }
  const rows = [1.05, 1.4, 1.7, 2.01], high = [2.01, 2.3, 2.6, 2.9, 3.13]; for (const s of [1, -1]) { stroke(rows.map((y): P2 => [s * 0.445, y]), 0.011, 0.005, HAIR); stroke(high.map((y): P2 => [s * 0.445, y]), 0.014, 0.005, paint(0x4c545c, 0.4)); stroke([[0, 1.05], [s * 0.445, 1.05]], 0.011, 0.005, HAIR); stroke([[0, 3.13], [s * 0.445, 3.13]], 0.014, 0.005, paint(0x4c545c, 0.4)) }
  spot(0, 1.92, 0.066, 0.006, paint(0x8c9195, 0.3, 0.4)); spot(0, 1.92, 0.054, 0.011, paint(0xe4e6e6, 0.3))
  // A narrow frame round the panes, the glass of the destination board, red reflectors beside the lamps.
  const FR = paint(0x2f363c, 0.35); for (const s of [1, -1]) { const o = [2.075, 2.3, 2.55, 2.8, 2.975]; stroke([[s * 0.5, 2.075], ...o.map((y): P2 => [s * brim(y), y]), [s * 0.5, 2.975]], 0.016, 0.009, FR, true); stroke([[s * 0.965, 1.662], [s * 1.045, 1.712], [s * 1.005, 1.583]], 0.013, 0.007, RED, true); stroke([[s * 0.992, 1.658], [s * 1.02, 1.675], [s * 1.005, 1.63]], 0.009, 0.007, RED, true) } stroke([[-0.365, 2.075], [0.365, 2.075], [0.365, 3.04], [-0.365, 3.04]], 0.016, 0.009, FR, true)
  patch((u, v) => [-0.69 + 1.38 * u, 3.2 + 0.31 * v], 8, 4, 0.005, paint(0x1b1f24, 0.2)); stroke([[-0.69, 3.2], [-0.35, 3.2], [0, 3.2], [0.35, 3.2], [0.69, 3.2], [0.69, 3.35], [0.69, 3.51], [0.35, 3.51], [0, 3.51], [-0.35, 3.51], [-0.69, 3.51], [-0.69, 3.35]], 0.012, 0.009, FR, true)
  // The cab behind the glass, as far as one makes it out: desk, seats, blinds; the driver sits on the left.
  const see = (h: number): Look => ({ c: rgb(h), k: KIND.GLASS, rough: 0.07 }), shape = (q: P2[], h: number) => { const c: P2 = [q.reduce((a, b) => a + b[0], 0) / q.length, q.reduce((a, b) => a + b[1], 0) / q.length], look = see(h), o = S.v(...face(c[0], c[1], 0.011), look), e = q.map(p => S.v(...face(p[0], p[1], 0.011), look)); e.forEach((a, k) => S.tri(o, a, e[(k + 1) % e.length])) }
  shape([[-0.98, 2.09], [-0.52, 2.09], [-0.52, 2.19], [-0.75, 2.23], [-0.99, 2.2]], 0x3b4144); shape([[0.98, 2.09], [0.52, 2.09], [0.52, 2.17], [0.98, 2.2]], 0x363c3e); shape([[-0.98, 2.23], [-0.96, 2.42], [-0.87, 2.5], [-0.72, 2.5], [-0.63, 2.41], [-0.62, 2.23]], 0x3d566d); shape(Array.from({ length: 9 }, (_, k): P2 => [-0.795 + Math.cos(k * 0.698) * 0.075, 2.6 + Math.sin(k * 0.698) * 0.1]), 0x4a3324)
  shape([[-0.52, 2.8], [-1.1, 2.8], [-1.12, 2.965], [-0.52, 2.965]], 0x0c0f10); shape([[0.52, 2.86], [1.11, 2.86], [1.12, 2.965], [0.52, 2.965]], 0x0c0f10); shape([[-0.33, 2.1], [0.33, 2.1], [0.33, 2.32], [-0.33, 2.36]], 0x283234)
  // Wipers rest beside the door; round white cameras look back along both sides.
  for (const s of [1, -1]) { const w = (x: number, y: number, o: number) => face(s * x, y, o)[0]; S.bar([w(0.84, 1.945, 0.03), w(0.68, 2.2, 0.05), w(0.565, 2.47, 0.05)], 0.011, RUBBER, 5); S.bar([w(0.8, 1.93, 0.03), w(0.64, 2.18, 0.05), w(0.55, 2.4, 0.05)], 0.008, RUBBER, 5); S.bar([w(0.56, 2.2, 0.022), w(0.56, 2.55, 0.024), w(0.565, 2.9, 0.022)], 0.01, RUBBER, 4); spot(s * 0.83, 1.94, 0.03, 0.02, RUBBER, 8)
    S.bar([[s * 1.4, 3.02, Z0 - 0.1], [s * 1.5, 3.02, Z0 - 0.1]], 0.025, KIT, 6); S.disc([s * 1.53, 3.02, Z0 - 0.16], 0.062, 2, -1, paint(0xdfe0dd, 0.35), 12, 0.13); S.disc([s * 1.53, 3.02, Z0 - 0.03], 0.062, 2, 1, paint(0x33383c, 0.2), 12) }
}

/** The body in section at one end of the car, right side up from the sill. */
const section = (k = 1): P2[] => { const r: P2[] = [[WALL * k, FLOOR - 0.08], [WALL * k, SOFFIT], ...SHOULDER.slice(1).map(([x, y]): P2 => [x * k, FLOOR + (y - FLOOR) * (k + 1) / 2]), [0.6 * k, FLOOR + (roofY(0.6) - FLOOR) * (k + 1) / 2]]; return [...r, [0, FLOOR + (CROWN - FLOOR) * (k + 1) / 2], ...r.slice().reverse().map(([x, y]): P2 => [-x, y])] }
/** End wall and half of the folded gangway between two cars; n = 1 at the back, -1 at the front of a car. */
function end(S: Sheet, z: number, n: number, folds: number) {
  const q = section(); S.flat(q.map(([x, y]): V3 => [x, y, z]), [0, 0, n], paint(0x8a8e90, 0.6, 0.2, 0.75)); if (!folds) return
  const A = section(0.955), B = section(0.9), look = [paint(0x74787a, 0.8), paint(0x35383b, 0.9)]; for (let k = 0; k < folds; k++) { const d = CAR.gap / 2 / folds, z0 = z + n * k * d, z1 = z0 + n * d * 0.55, z2 = z0 + n * d; S.skin([z0, z1].map(v => A.map(([x, y]): [V3, V3] => [[x, y, v], [x, y - 2.2, 0]])), look[0]); S.skin([[A, z1], [B, z1], [B, z2]].map(([Q, v]) => (Q as P2[]).map(([x, y]): [V3, V3] => [[x, y, v as number], [x, y - 2.2, n]])), dim(look[1], 0.7)) }
}
/** Plates on the wall of side s between z and z1. */
const plate = (S: Sheet, s: number, z: number, z1: number, y: number, y1: number, look: Look, x = WALL) => S.flat([[x * s, y, z], [x * s, y, z1], [x * s, y1, z1], [x * s, y1, z]], [s, 0, 0], look)
/** Upright pane with round corners; `look` from its height, 0 below to 1 above. */
function pane(S: Sheet, s: number, x: number, z: number, y: number, w: number, h: number, r: number, look: (v: number) => Look) {
  const rows: P2[] = [], c = [0, 0.13, 0.5, 1]; for (const k of c) rows.push([-h / 2 + r * k, w / 2 - r + r * Math.sqrt(1 - (1 - k) ** 2)]); rows.push([-h * 0.12, w / 2], [h * 0.2, w / 2]); for (const k of c.slice().reverse()) rows.push([h / 2 - r * k, w / 2 - r + r * Math.sqrt(1 - (1 - k) ** 2)])
  S.skin(rows.map(([v, u]) => [-u, u].map((q): [V3, V3] => [[x * s, y + v, z + q], [s, 0, 0]])), k => look(rows[k][0] / h + 0.5))
}
/** What the panes show at night: light from the ceiling, straps, people. By day all of it is nearly black. guess: who stands where */
const WINDOW = (v: number) => lit(v > 0.86 ? 1 : 0.42 + 0.42 * v)
function riders(S: Sheet, s: number, z: number, y: number, w: number, h: number, seed: number) {
  const x = (WALL + 0.013) * s, dark = lit(0.1), rnd = (k: number) => { const v = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) }, low = y - h / 2 + 0.02; if (w > 1) for (let q = -w / 2 + 0.2; q < w / 2 - 0.1; q += 0.26) S.flat([[x, y + h / 2 - 0.05, z + q], [x, y + h / 2 - 0.05, z + q + 0.02], [x, y + h / 2 - 0.2, z + q + 0.035], [x, y + h / 2 - 0.2, z + q - 0.015]], [s, 0, 0], dark)
  const n = w > 1 ? 1 + Math.floor(rnd(1) * 3.4) : rnd(1) > 0.6 ? 1 : 0; for (let k = 0; k < n; k++) { const sits = w > 1 && rnd(k + 5) > 0.5, q = z + (w > 1 ? (k + 0.5) / n - 0.5 + (rnd(k + 9) - 0.5) * 0.12 : 0) * (w - 0.5), top = sits ? low + 0.36 + rnd(k + 3) * 0.06 : low + 0.62 + rnd(k + 3) * 0.13, wd = w > 1 ? 0.22 : 0.15
    S.flat([[x, low, q - wd], [x, low, q + wd], [x, top - 0.27, q + wd], [x, top - 0.2, q + 0.09], [x, top - 0.2, q - 0.09], [x, top - 0.27, q - wd]], [s, 0, 0], dark); S.flat(Array.from({ length: 9 }, (_, i): V3 => [x, top - 0.11 + Math.sin(i * 0.698) * 0.115, q + Math.cos(i * 0.698) * 0.085]), [s, 0, 0], dark) }
}
/** One leaf outside the wall of side s, from z = a to b; `e` = the edge that meets the other leaf, with its rubber. */
function leaf(S: Sheet, s: number, a: number, b: number, e: number, seed: number, sign = false) {
  const X = LEAF, m = (a + b) / 2, y0 = FLOOR - 0.02, y1 = SOFFIT - 0.05; plate(S, s, a, b, y0, 1.2, dim(DOOR, 0.9), X); plate(S, s, a, b, 1.2, y1, DOOR, X); plate(S, s, e - 0.016, e + 0.016, y0, y1, RUBBER, X + 0.004)
  pane(S, s, X + 0.004, m, 2.39, 0.47, 0.97, 0.13, () => RUBBER); pane(S, s, X + 0.009, m, 2.39, 0.4, 0.9, 0.1, WINDOW); const h = e + (m - e) * 0.24; pane(S, s, X + 0.004, h, 1.72, 0.045, 0.13, 0.02, () => SEAM)
  if (sign) { pane(S, s, X + 0.004, m, 1.62, 0.17, 0.17, 0.02, () => paint(0x1f55a5, 0.4)); S.disc([(X + 0.009) * s, 1.595, m], 0.04, 0, s, paint(0xe8eaec, 0.5), 8); plate(S, s, m - 0.012, m + 0.012, 1.63, 1.68, paint(0xe8eaec, 0.5), X + 0.009) }
  for (const z of [a, b]) S.flat([[X * s, y0, z], [(X - 0.045) * s, y0, z], [(X - 0.045) * s, y1, z], [X * s, y1, z]], [0, 0, z === a ? -1 : 1], RUBBER)
}
/** The four leaves of one side that slide the same way: k = -1 towards the front of the car, 1 towards its end. */
function leaves(cab: boolean, s: number, k: number): Geo { const S = new Sheet(); DOORS.forEach((m, i) => leaf(S, s, k < 0 ? m - DW - 0.01 : m, k < 0 ? m : m + DW + 0.01, m, i * 7 + k, cab && i === 0)); return S.geo() }

/** Air conditioner: a low hood with grilles on its sloping sides and two fans on top. */
function cooler(S: Sheet, z0: number, z1: number, fine: boolean, dome = false) {
  const b = 1.1, t = 0.76, y0 = 3.5, y1 = 3.94, e = dome ? 0.1 : 0.35, zf = z0 + e, zb = z1 - 0.35; S.flat([[-t, y1, zf], [t, y1, zf], [t, y1, zb], [-t, y1, zb]], [0, 1, 0], COWL); S.flat([[-b, y0, z0], [b, y0, z0], [t, y1, zf], [-t, y1, zf]], [0, 0.6, -1], COWL); S.flat([[-b, y0, z1], [b, y0, z1], [t, y1, zb], [-t, y1, zb]], [0, 0.6, 1], COWL)
  for (const s of [1, -1]) {
    const nx: V3 = [0.79 * s, 0.61, 0], P = (u: number, v: number, o = 0): V3 => { const a = z0 + (zf - z0) * v, c = z1 + (zb - z1) * v; return [(b + (t - b) * v) * s + nx[0] * o, y0 + (y1 - y0) * v + nx[1] * o, a + (c - a) * u] }, q = (u: number, u1: number, v: number, v1: number, o: number, l: Look) => S.flat([P(u, v, o), P(u1, v, o), P(u1, v1, o), P(u, v1, o)], nx, l); q(0, 1, 0, 1, 0, BOX); if (!fine) continue
    const n = Math.round((z1 - z0) / 0.95); for (let k = 0; k < n; k++) { const u = 0.03 + k * 0.94 / n, u1 = u + 0.94 / n - 0.035; q(u, u1, 0.2, 0.86, 0.006, DEEP); for (let j = 0; j < 4; j++) q(u + 0.008, u1 - 0.008, 0.26 + j * 0.155, 0.33 + j * 0.155, 0.016, dim(BOX, 0.85)); S.box(...((x: number): [number, number] => [x - 0.03, x + 0.03])(P(0, 0.1)[0]), y0 + 0.02, y0 + 0.16, P(u, 0)[2] - 0.05, P(u, 0)[2] + 0.02, KIT, 'b') }
  }
  if (!fine) return; for (const k of [0.3, 0.7]) { const z = zf + (zb - zf) * k; S.disc([0, y1 + 0.03, z], 0.36, 1, 1, DEEP, 18, 0.03, KIT); S.disc([0, y1 + 0.036, z], 0.09, 1, 1, KIT, 10); for (let a = 0; a < 4; a++) { const c = Math.cos(a * 0.785), d = Math.sin(a * 0.785); S.flat([[c * 0.35 - d * 0.01, y1 + 0.034, z + d * 0.35 + c * 0.01], [c * 0.35 + d * 0.01, y1 + 0.034, z + d * 0.35 - c * 0.01], [-c * 0.35 + d * 0.01, y1 + 0.034, z - d * 0.35 - c * 0.01], [-c * 0.35 - d * 0.01, y1 + 0.034, z - d * 0.35 + c * 0.01]], [0, 1, 0], KIT) } }
  for (let z = zf + 0.5; z < zb; z += 0.9) S.flat([[-t, y1 + 0.006, z], [t, y1 + 0.006, z], [t, y1 + 0.006, z + 0.02], [-t, y1 + 0.006, z + 0.02]], [0, 1, 0], SEAM)
}
/** Single-arm pantograph on four ribbed insulators, folded (up = 0) or against the wire. guess: the lengths of its arms; the wire 5.0 m above the rails. */
export const WIRE = 5
function pantograph(S: Sheet, z: number, way: number, up: boolean, fine: boolean) {
  const y = 4.0, F = paint(0x5d6063, 0.5, 0.4), n = fine ? 6 : 4; if (fine) for (const x of [-0.55, 0.55]) for (const d of [-0.7, 0.7]) { const q: V3[] = [], r: number[] = []; for (let k = 0; k <= 8; k++) { q.push([x, 3.6 + k * 0.045, z + d]); r.push(k & 1 ? 0.075 : 0.045) } S.bar(q, r, BRONZE, 8) }
  for (const x of [-0.55, 0.55]) S.bar([[x, y, z - 0.75], [x, y, z + 0.75]], 0.03, F, n); for (const d of [-0.75, 0, 0.75]) S.bar([[-0.55, y, z + d], [0.55, y, z + d]], 0.026, F, n)
  const top = up ? WIRE : 4.22, knee: V3 = up ? [0, 4.52, z - 1.02 * way] : [0, 4.12, z - 1.0 * way], head: V3 = [0, top - 0.09, z + (up ? 0.12 : 0.45) * way]; S.bar([[0, y + 0.03, z + 0.55 * way], knee], 0.045, F, n); S.bar([[0.12, y + 0.03, z + 0.35 * way], [0.08, knee[1] - 0.05, knee[2]]], 0.016, F, 4); for (const x of [-1, 1]) S.bar([knee, [x * 0.38, head[1], head[2]]], 0.022, F, n); S.bar([[-0.4, head[1], head[2]], [0.4, head[1], head[2]]], 0.02, F, n)
  for (const d of [-0.16, 0.16]) S.bar([[-0.8, top - 0.2, head[2] + d], [-0.68, top - 0.06, head[2] + d], [-0.52, top - 0.012, head[2] + d], [0.52, top - 0.012, head[2] + d], [0.68, top - 0.06, head[2] + d], [0.8, top - 0.2, head[2] + d]], 0.016, paint(0x34373a, 0.5, 0.3), 4)
}
/** Two axles in a frame. guess: wheels 0.86 m across, 2.3 m apart */
function bogie(S: Sheet, z: number, fine: boolean) {
  const r = 0.43, F = paint(0x4d5154, 0.75, 0.15); if (!fine) { S.box(-1.08, 1.08, 0.2, 0.7, z - 1.5, z + 1.5, UNDER, 'b'); return }
  for (const s of [1, -1]) {
    for (const d of [-1.15, 1.15]) { S.disc([s * 0.82, r, z + d], r, 0, s, paint(0x4a423b, 0.7, 0.2), 18, 0.13, paint(0x9b9a97, 0.3, 0.7)); S.disc([s * 0.826, r, z + d], r - 0.07, 0, s, paint(0x322d29, 0.8), 14); S.disc([s * 0.832, r, z + d], 0.2, 0, s, KIT, 12); S.box(...((a: number, b: number): [number, number] => a < b ? [a, b] : [b, a])(s * 0.84, s * 1.12), r - 0.13, r + 0.13, z + d - 0.16, z + d + 0.16, F); S.disc([s * 1.125, r, z + d], 0.1, 0, s, KIT, 10); for (const e of [-0.24, 0.24]) S.bar([[s * 0.98, r - 0.02, z + d + e], [s * 0.98, r + 0.24, z + d + e]], 0.07, RUBBER, 8) }
    const X = (a: number, b: number): [number, number] => s > 0 ? [a, b] : [-b, -a]; S.box(...X(0.88, 1.08), 0.62, 0.76, z - 1.5, z + 1.5, F); S.box(...X(0.88, 1.08), 0.46, 0.62, z - 0.62, z + 0.62, F, 't'); S.disc([s * 0.95, 0.9, z], 0.27, 1, 1, RUBBER, 14, 0.14); S.bar([[s * 1.13, 0.56, z - 0.5], [s * 1.13, 0.86, z - 0.5]], 0.035, KIT, 6)
  }
  S.box(-0.88, 0.88, 0.5, 0.74, z - 0.3, z + 0.3, F, 'lr'); for (const d of [-1.15, 1.15]) S.bar([[-0.8, r, z + d], [0.8, r, z + d]], 0.08, KIT, 8); for (const d of [-0.7, 0.7]) S.box(-0.45, 0.45, 0.28, 0.6, z + d - 0.22, z + d + 0.22, UNDER)
}
/** Ribbed roof sheets, what stands on them, and the blue shoulders. */
function top(S: Sheet, cab: boolean, fine: boolean, up: boolean) {
  const z0 = from(cab), h = HALF; for (const s of [1, -1]) {
    const q = fine ? SHOULDER : [0, 2, 4, 6].map(k => SHOULDER[k]), nrm = q.map((_, k): V3 => { const a = q[Math.max(0, k - 1)], b = q[Math.min(q.length - 1, k + 1)]; return [(b[1] - a[1]) * s, a[0] - b[0], 0] }); S.skin(q.map(([x, y], k) => [z0, h].map((z): [V3, V3] => [[x * s, y, z], nrm[k]])), BLUE)
    S.flat([[WALL * s, SOFFIT, z0], [1.452 * s, SOFFIT, z0], [1.452 * s, SOFFIT, h], [WALL * s, SOFFIT, h]], [0, -1, 0], dim(BLUE, 0.5)); if (cab) S.flat([[WALL * s, SOFFIT, z0 - 0.002], ...SHOULDER.map(([x, y]): V3 => [x * s, y, z0 - 0.002])], [0, 0, -1], dim(BLUE, 0.6))
    if (!fine) { S.skin([[1.08, 3.525], [0.6, roofY(0.6)], [0, CROWN]].map(([x, y]) => [z0, h].map((z): [V3, V3] => [[x * s, y, z], [x * s * 0.2, 1, 0]])), ROOF); continue }
    const w = 0.12, n = 9; for (let k = 0; k < n; k++) { const x = 1.08 - k * w, E: P2[] = [[x, 0], [x - 0.045, 0], [x - 0.06, 0.02], [x - 0.105, 0.02], [x - 0.12, 0]]; for (let j = 0; j < 4; j++) { const [a, i] = E[j], [b, l] = E[j + 1], ya = roofY(a) + i, yb = roofY(b) + l; S.flat([[a * s, ya, z0], [a * s, ya, h], [b * s, yb, h], [b * s, yb, z0]], [(yb - ya) * s, a - b, 0], j === 0 ? dim(ROOF, 0.82) : ROOF) } }
    for (const m of DOORS) S.disc([1.478 * s, 3.05, m], 0.042, 0, s, { c: rgb(0xc8741e), k: KIND.IND, rough: 0.3 }, 10, 0.03, KIT)
  }
  if (cab) { cooler(S, Z0 + 0.33, -4.5, fine, true); cooler(S, 5.5, 9.8, fine) } else for (const s of [1, -1]) { cooler(S, Math.min(s * 2.2, s * 6.5), Math.max(s * 2.2, s * 6.5), fine); pantograph(S, s * 8.55, s, up && s > 0, fine) }
  if (!fine) return; const PIPE = paint(0xa85a58, 0.45); if (cab) { S.box(-0.35, 0.35, 3.66, 3.78, 1.2, 2.1, COWL, 'b'); S.bar([[0.3, 3.68, -1.5], [0.3, 3.86, -1.5]], 0.012, KIT, 5); S.box(-0.6, -0.1, 3.64, 3.74, -2.8, -2.2, COWL, 'b') }
  else { S.box(-0.6, 0.6, 3.62, 3.86, -1.5, 1.5, BOX, 'b'); for (let z = -1.3; z < 1.3; z += 0.26) for (const s of [1, -1]) plate(S, s, z, z + 0.13, 3.68, 3.82, DEEP, 0.606); for (const s of [1, -1]) { S.bar([[0.72, 3.98, s * 8.0], [0.86, 3.72, s * 7.4], [0.98, 3.64, s * 6.6], [0.98, 3.64, s * 1.9], [0.6, 3.72, s * 1.4]], 0.028, PIPE, 6); const q: V3[] = [], r: number[] = []; for (let k = 0; k <= 10; k++) { q.push([0.82, 3.6 + k * 0.04, s * 7.15]); r.push(k & 1 ? 0.085 : 0.05) } S.bar(q, r, BRONZE, 8) } }
}
/** Sill, boxes of the equipment and the bogies below the floor. guess: which box hangs where */
function below(S: Sheet, cab: boolean, fine: boolean) {
  const z0 = from(cab), h = HALF; for (const s of [1, -1]) { plate(S, s, z0, h, 0.87, FLOOR, dim(DEEP, 0.9), WALL - 0.01); plate(S, s, z0, h, 0.72, 0.87, dim(UNDER, 0.8), 1.16) } S.flat([[-1.2, 0.8, z0], [1.2, 0.8, z0], [1.2, 0.8, h], [-1.2, 0.8, h]], [0, -1, 0], dim(UNDER, 0.6)); for (const z of [-CAR.bogie, CAR.bogie]) bogie(S, z, fine)
  if (!fine) { S.box(-1.24, 1.24, 0.3, 0.8, -5, 5, UNDER, 'bt'); return }
  for (const [a, b, y, w, c] of [[-5.2, -3.9, 0.36, 1.2, 0x5c6063], [-3.7, -1.5, 0.28, 1.28, 0x6a6e70], [-1.3, 0.9, 0.32, 1.26, 0x5a5e61], [1.1, 1.9, 0.42, 1.1, 0x44484b], [2.1, 4.1, 0.28, 1.28, 0x65696c], [4.3, 5.2, 0.4, 1.15, 0x4d5154]] as const) { const l = paint(c, 0.7, 0.12); S.box(-w, w, y, 0.8, a, b, l, 't'); for (const s of [1, -1]) { const n = Math.max(1, Math.round((b - a) / 0.75)), d = (b - a) / n; for (let k = 0; k < n; k++) { if (k) plate(S, s, a + k * d - 0.006, a + k * d + 0.006, y + 0.02, 0.78, DEEP, w + 0.004); plate(S, s, a + k * d + d / 2 - 0.04, a + k * d + d / 2 + 0.04, 0.6, 0.63, STEEL, w + 0.006) } if (b - a > 2) for (let k = 0; k < 5; k++) plate(S, s, a + 0.12, a + 0.62, y + 0.1 + k * 0.05, y + 0.125 + k * 0.05, DEEP, w + 0.005) } }
  S.bar([[1.0, 0.5, 1.15], [1.0, 0.5, 1.85]], 0.13, KIT, 10); S.bar([[-1.0, 0.5, 1.15], [-1.0, 0.5, 1.85]], 0.13, KIT, 10)
}
/** The inside as one sees it through the open doors of side s: floor, ceiling with its lights, rails with straps, the far wall with doors, windows and steel benches. */
function saloon(S: Sheet, s: number, z0: number, z1: number) {
  const a = (WALL - 0.02) * s, b = -(WALL - 0.1) * s, C = 2.85, W = room(0xdadcdb, 0.72), q = (n: V3, l: Look, ...p: V3[]) => S.flat(p, n, l), far = (z: number, z9: number, y: number, y1: number, l: Look, x = b) => q([s, 0, 0], l, [x, y, z], [x, y, z9], [x, y1, z9], [x, y1, z])
  q([0, 1, 0], room(0x5d6966, 0.6), [a, FLOOR, z0], [a, FLOOR, z1], [b, FLOOR, z1], [b, FLOOR, z0]); q([0, -1, 0], room(0xe2e4e3, 0.85), [a, C, z0], [a, C, z1], [b, C, z1], [b, C, z0]); for (const x of [-0.55, 0.55]) q([0, -1, 0], { c: [1, 1, 1], k: LIT, ao: 0.985 }, [x - 0.08, C - 0.012, z0], [x + 0.08, C - 0.012, z0], [x + 0.08, C - 0.012, z1], [x - 0.08, C - 0.012, z1]); q([0, -1, 0], room(0x6b7072, 0.5), [-0.12, C - 0.01, z0], [0.12, C - 0.01, z0], [0.12, C - 0.01, z1], [-0.12, C - 0.01, z1])
  far(z0, z1, FLOOR, 1.8, W); far(z0, z1, 1.8, C, room(0xdfe1e0, 0.85)); for (const z of [z0, z1]) q([0, 0, z === z0 ? 1 : -1], W, [a, FLOOR, z], [b, FLOOR, z], [b, C, z], [a, C, z])
  const STEELY = (o: number) => room(0xb4b8b9, o), BLUEEND = room(0x27498c, 0.8), P = 0.018; for (const m of DOORS) { for (const k of [-1, 1]) { const c = m + k * 0.35; far(c - 0.34, c + 0.34, FLOOR + 0.02, C - 0.05, room(0xa9adb0, 0.7), b + 0.012 * s); far(c - 0.2, c + 0.2, 1.94, 2.8, room(0x4b5a66, 0.9), b + 0.02 * s) } far(m - 0.012, m + 0.012, FLOOR, C, room(0x14171a, 0.8), b + 0.02 * s); S.bar([[0, FLOOR, m], [0, C, m]], P, STEELY(0.95), 6) }
  const gaps = [z0, ...DOORS.flatMap(m => [m - 0.86, m + 0.86]), z1]; for (let k = 0; k < gaps.length; k += 2) {
    const u = gaps[k], v = gaps[k + 1], x = b + 0.46 * s, w = Math.min(1.7, v - u - 0.4); if (v - u < 0.5) continue; if (w > 0.35) far((u + v - w) / 2, (u + v + w) / 2, 1.87, 2.76, room(0x4b5a66, 0.95), b + 0.01 * s)
    q([0, 1, 0], STEELY(0.85), [b, 1.4, u], [b, 1.4, v], [x, 1.38, v], [x, 1.38, u]); q([s, 0, 0], STEELY(0.45), [x, 1.02, u], [x, 1.02, v], [x, 1.38, v], [x, 1.38, u]); q([s, 0.2, 0], STEELY(0.7), [b + 0.1 * s, 1.4, u], [b + 0.1 * s, 1.4, v], [b + 0.04 * s, 1.84, v], [b + 0.04 * s, 1.84, u]); for (let z = u + 0.46; z < v - 0.2; z += 0.46) q([0, 1, 0], STEELY(0.5), [b, 1.404, z - 0.01], [b, 1.404, z + 0.01], [x, 1.384, z + 0.01], [x, 1.384, z - 0.01])
    for (const z of [u, v]) { q([0, 0, z === u ? -1 : 1], BLUEEND, [b, 1.0, z], [x, 1.0, z], [x, 1.9, z], [b, 1.9, z]); S.bar([[x, FLOOR, z], [x, C, z]], P, STEELY(0.95), 6) }
    S.bar([[x, 2.62, u], [x, 2.62, v]], P, STEELY(0.9), 5); for (let z = u + 0.3; z < v - 0.2; z += 0.42) { q([s, 0, 0], room(0x20242a, 0.8), [x, 2.6, z - 0.012], [x, 2.6, z + 0.012], [x, 2.42, z + 0.012], [x, 2.42, z - 0.012]); q([s, 0, 0], room(0xd8dadb, 0.8), [x, 2.42, z - 0.05], [x, 2.42, z + 0.05], [x, 2.36, z + 0.06], [x, 2.36, z - 0.06]) }
  }
}
/** Posts, ceiling and sill of an open doorway, and the bent grab rails beside it. */
function doorway(S: Sheet, s: number, z: number) {
  const x = WALL * s, i = (WALL - 0.14) * s, P = room(0xd4d6d6, 0.7); for (const k of [-1, 1]) { S.flat([[x, FLOOR, z + DW * k], [i, FLOOR, z + DW * k], [i, 2.86, z + DW * k], [x, 2.86, z + DW * k]], [0, 0, -k], P); const X = (WALL - 0.2) * s; S.bar([[i, 1.55, z + (DW + 0.02) * k], [X, 1.62, z + (DW + 0.02) * k], [X, 2.4, z + (DW + 0.02) * k], [i, 2.47, z + (DW + 0.02) * k]], 0.017, room(0xb4b8b9, 0.95), 6) }
  S.flat([[x, 2.86, z - DW], [i, 2.86, z - DW], [i, 2.86, z + DW], [x, 2.86, z + DW]], [0, -1, 0], P); S.flat([[1.47 * s, FLOOR + 0.006, z - DW], [1.47 * s, FLOOR + 0.006, z + DW], [i, FLOOR + 0.006, z + DW], [i, FLOOR + 0.006, z - DW]], [0, 1, 0], STEEL)
}
/** Panes of one side: middle, half width, narrow or wide. The narrow ones stand at the ends. */
const panes = (cab: boolean) => [...cab ? [] : [-9.78], -5.16, 0, 5.16, 9.78].map(z => ({ z, w: Math.abs(z) > 9 ? 0.42 : 1.7 }))
/** Door of the driver in the wall behind the nose, with a handrail on each side. */
const CREW = [-9.82, -9.22] as const

/** One car as seen from close by. `open` = 1 or -1: the doorways of that side stand open and one looks into the car; its leaves are shapes of their own. */
function fine(cab: boolean, open: number): Geo {
  const S = new Sheet(), z0 = from(cab); for (const s of [1, -1]) {
    let a = z0; for (const m of [...DOORS, HALF + DW]) { const b = Math.min(HALF, m - DW); plate(S, s, a, b, FLOOR, 1.2, dim(LOWER, 0.88)); plate(S, s, a, b, 1.2, 1.795, LOWER); plate(S, s, a, b, 1.795, 1.81, SEAM); plate(S, s, a, b, 1.81, SOFFIT, BODY); a = m + DW
      if (m < HALF) { plate(S, s, m - DW, m + DW, 2.86, SOFFIT, BODY); for (const k of [-1, 1]) plate(S, s, m + k * (DW + 0.045) - 0.04, m + k * (DW + 0.045) + 0.04, FLOOR, SOFFIT, RUBBER, WALL + 0.004); if (s === open) doorway(S, s, m); else { plate(S, s, m - DW, m + DW, FLOOR, 2.86, RUBBER, WALL - 0.02); const i = DOORS.indexOf(m); leaf(S, s, m - DW - 0.01, m, m, i * 7 - 1, cab && i === 0); leaf(S, s, m, m + DW + 0.01, m, i * 7 + 1) } S.box(...((x: number): [number, number] => [Math.min(x, x + 0.03 * s), Math.max(x, x + 0.03 * s)])(WALL * s), FLOOR - 0.06, FLOOR - 0.03, m - 1.42, m + 1.42, STEEL, 'fk') } }
    plate(S, s, z0, HALF, 2.885, 2.905, RUBBER, WALL + 0.03)
    panes(cab).forEach(({ z, w }, k) => { pane(S, s, WALL + 0.004, z, 2.31, w + 0.09, 1.01, 0.14, () => RUBBER); pane(S, s, WALL + 0.0085, z, 2.31, w, 0.92, 0.1, WINDOW); riders(S, s, z, 2.31, w, 0.92, k * 3 + (s > 0 ? 1 : 20) + (cab ? 40 : 0)) })
    pane(S, s, WALL + 0.0125, 0, 2.66, 0.86, 0.15, 0.01, () => paint(0x0a0c0e, 0.3)); plate(S, s, -0.17, 0.17, 1.3, 1.42, paint(0xc9b88a, 0.5), WALL + 0.004); S.box(...((x: number): [number, number] => [Math.min(x, x + 0.05 * s), Math.max(x, x + 0.05 * s)])(1.44 * s), 3.04, 3.16, -0.09, 0.09, paint(0xdedfdd, 0.4)); plate(S, s, 10.45, 10.75, 1.0, 1.06, SEAM, WALL + 0.004)
    if (cab) crew(S, s)
  }
  top(S, cab, true, true); below(S, cab, true); end(S, HALF, 1, 3); if (cab) nose(S, 2); else end(S, z0, -1, 3); if (open) saloon(S, open, z0 + 0.35, HALF - 0.12); return S.geo()
}
/** Side of the cab: door, handrails and the coloured lines that run back from the nose and curl up. */
function crew(S: Sheet, s: number) {
  const [a, b] = CREW, x = WALL + 0.004, tail = (q: P2[], w: number, l: Look) => { for (let k = 0; k + 1 < q.length; k++) { const [u, v] = [q[k], q[k + 1]], d = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, W = (i: number) => w * (1 - 0.75 * i / (q.length - 1)) / 2, n = [-(v[1] - u[1]) / d, (v[0] - u[0]) / d]; S.flat([[u[0], u[1], k], [v[0], v[1], k + 1]].flatMap(([z, y, i], j) => (j ? [-1, 1] : [1, -1]).map((e): V3 => [(x + 0.004) * s, y + n[1] * e * W(i), z + n[0] * e * W(i)])), [s, 0, 0], l) } }
  plate(S, s, a - 0.03, b + 0.03, FLOOR, 2.88, RUBBER, x); plate(S, s, a, b, FLOOR + 0.02, 2.85, LOWER, x + 0.005); pane(S, s, x + 0.01, (a + b) / 2, 2.36, 0.42, 0.9, 0.09, () => RUBBER); pane(S, s, x + 0.014, (a + b) / 2, 2.36, 0.36, 0.84, 0.07, () => ({ c: rgb(0x141c1f), rough: 0.06 })); plate(S, s, b - 0.13, b - 0.05, 1.5, 1.56, STEEL, x + 0.012)
  for (const [y, y1, l] of [[1.815, 1.885, BLUE], [1.68, 1.765, RED]] as const) plate(S, s, Z0, -9.1, y, y1, l, x + 0.012); const c = (y0: number, y1: number, z1: number): P2[] => Array.from({ length: 8 }, (_, k) => { const t = k / 7; return [-9.1 + (z1 + 9.1) * t, y0 + (y1 - y0) * t * t * (1.6 - 0.6 * t)] })
  tail(c(1.722, 2.14, -8.58), 0.085, RED); tail(c(1.85, 1.98, -8.72), 0.07, BLUE); tail(c(1.72, 1.36, -8.6), 0.07, GREEN); for (const z of [a - 0.06, b + 0.07]) { const X = (WALL + 0.075) * s; S.bar([[WALL * s, 1.0, z], [X, 1.04, z], [X, 2.02, z], [WALL * s, 2.06, z]], 0.016, STEEL, 6) }
}
/** The plainer levels: 1 = the shape and every pane and door as flat plates, 2 = far away. */
function plain(cab: boolean, far: boolean): Geo {
  const S = new Sheet(), z0 = from(cab), W = CAR.W / 2 - 0.02, view = lit(0.62); for (const s of [1, -1]) {
    // columns from front to back: wall, window with wall above and below, door
    const cut = [...panes(cab).map(p => ({ a: p.z - p.w / 2, b: p.z + p.w / 2, door: false })), ...DOORS.map(m => ({ a: m - DW, b: m + DW, door: true }))].sort((p, q) => p.a - q.a); if (far) { plate(S, s, z0, HALF, FLOOR, 1.85, BODY, W); plate(S, s, z0, HALF, 2.77, SOFFIT, BODY, W) }
    let z = z0; for (const { a, b, door } of cut) { plate(S, s, z, a, far ? 1.85 : FLOOR, far ? 2.77 : SOFFIT, BODY, W); z = b
      if (far) { plate(S, s, a, b, 1.85, 2.77, view, W); if (door) plate(S, s, a, b, FLOOR, 1.85, DOOR, W + 0.05) } else if (!door) { plate(S, s, a, b, FLOOR, 1.85, BODY, W); plate(S, s, a, b, 1.85, 2.77, view, W); plate(S, s, a, b, 2.77, SOFFIT, BODY, W) }
      else { const m = (a + b) / 2, X = LEAF + 0.01; plate(S, s, a, b, FLOOR, 1.94, DOOR, X); plate(S, s, a, b, 2.84, SOFFIT, DOOR, X); for (const [q, r] of [[a, a + 0.15], [m - 0.15, m + 0.15], [b - 0.15, b]]) plate(S, s, q, r, 1.94, 2.84, DOOR, X); for (const c of [m - 0.35, m + 0.35]) plate(S, s, c - 0.2, c + 0.2, 1.94, 2.84, view, X); plate(S, s, b, b + 0.09, FLOOR, SOFFIT, RUBBER, W + 0.03) } }
    plate(S, s, z, HALF, far ? 1.85 : FLOOR, far ? 2.77 : SOFFIT, BODY, W); if (cab) { plate(S, s, CREW[0], CREW[1], FLOOR, 2.85, KIT, W + 0.03); if (!far) { plate(S, s, Z0, -9.0, 1.815, 1.885, BLUE, W + 0.05); plate(S, s, Z0, -9.0, 1.68, 1.765, RED, W + 0.05) } }
  }
  if (far) { for (const s of [1, -1]) { S.skin([SHOULDER[0], SHOULDER[4], SHOULDER[6], [0, CROWN] as P2].slice(0, 3).map(([x, y]) => [z0, HALF].map((z): [V3, V3] => [[x * s, y, z], [s * (y < 3.4 ? 1 : 0.4), y < 3 ? 0 : 1, 0]])), BLUE); S.flat([[1.08 * s, 3.525, z0], [1.08 * s, 3.525, HALF], [0, CROWN, HALF], [0, CROWN, z0]], [0.1 * s, 1, 0], ROOF); plate(S, s, z0, HALF, 0.3, FLOOR, UNDER, 1.2) } for (const [a, b] of cab ? [[Z0 + 0.33, -4.5], [5.5, 9.8]] : [[-6.5, -2.2], [2.2, 6.5]]) cooler(S, a, b, false); if (!cab) pantograph(S, 8.55, 1, true, false) } else { top(S, cab, false, true); below(S, cab, false) }
  end(S, HALF, 1, far ? 0 : 1); if (cab) nose(S, far ? 0 : 1); else end(S, z0, -1, far ? 0 : 1); return S.geo()
}

// --- what is written on a train: lamps of the destination board and the number of the set
/** 5 x 7 lamps a letter, rows from the top, as such boards have them. */
const LAMPS: Record<string, string> = { A: '0e11111f111111', B: '1e11111e11111e', D: '1e11111111111e', E: '1f10101e10101f', G: '0e11101713110f', I: '0e04040404040e', L: '1010101010101f', M: '111b1515111111', N: '11191513111111', O: '0e11111111110e', P: '1e11111e101010', R: '1e11111e141211', U: '1111111111110e', Y: '11110a04040404', ' ': '00000000000000' }
/** Where trains go: Blue Line towards Nagole and Raidurg, Red Line towards L B Nagar and Miyapur, as LINES in places.ts and `dir` count. */
export const GOING = ['NAGOLE', 'RAIDURG', 'L B NAGAR', 'MIYAPUR'] as const
/** Sets seen on photographs carry numbers up to 62. */
export const SETS = [50, 52, 49, 31, 24, 17] as const
const DIGIT: Record<string, P2[]> = (() => { const arc = (cx: number, cy: number, rx: number, ry: number, a: number, b: number, n = 9): P2[] => Array.from({ length: n + 1 }, (_, k) => { const t = (a + (b - a) * k / n) * Math.PI / 180; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry] })
  return { 0: [...arc(0.5, 0.72, 0.44, 0.28, 0, 180), ...arc(0.5, 0.28, 0.44, 0.28, 180, 360), [0.94, 0.72]], 1: [[0.2, 0.78], [0.58, 1], [0.58, 0]], 2: [...arc(0.5, 0.71, 0.42, 0.29, 170, -30), [0.06, 0], [0.96, 0]], 3: [...arc(0.48, 0.75, 0.4, 0.25, 160, -80), ...arc(0.48, 0.27, 0.45, 0.27, 85, -160)], 4: [[0.74, 0], [0.74, 1], [0.04, 0.3], [0.98, 0.3]], 5: [[0.9, 1], [0.16, 1], [0.1, 0.54], ...arc(0.48, 0.32, 0.45, 0.32, 125, -155)], 7: [[0.05, 1], [0.94, 1], [0.38, 0]], 9: [...arc(0.5, 0.69, 0.42, 0.31, 0, 360, 12), ...arc(0.38, 0.5, 0.54, 0.5, 20, -80, 6)] } })()
const AMBER: Look = { c: rgb(0xff9a1f), k: LIT, rough: 0.5, ao: 0.985 }
function lamps(S: Sheet, text: string, put: (u: number, v: number) => [V3, V3], pitch: number, bold: number) {
  const n = text.length * 6 - 1; [...text].forEach((ch, i) => { const g = LAMPS[ch]; for (let r = 0; r < 7; r++) { const bits = parseInt(g.slice(r * 2, r * 2 + 2), 16); for (let c = 0; c < 5; c++) if (bits >> 4 - c & 1) { const u = (i * 6 + c - (n - 1) / 2) * pitch, v = (3 - r) * pitch, d = pitch * bold / 2; S.skin([[put(u - d, v - d), put(u + d, v - d)], [put(u - d, v + d), put(u + d, v + d)]], AMBER) } } })
}
/** Boards of one car: over the windscreen of a cab, and in the middle window of both sides. */
function boards(cab: boolean, text: string): Geo {
  const S = new Sheet(); for (const s of [1, -1]) lamps(S, text, (u, v) => [[(WALL + 0.0175) * s, 2.66 + v, -u * s], [s, 0, 0]], 0.0145, 0.8); if (cab) lamps(S, text, (u, v) => face(-u, 3.355 + v, 0.012), 0.0235, 0.8); return S.geo()
}
/** Number of the set, red, below the lamps on the driver's side. */
function number(set: number): Geo {
  const S = new Sheet(), h = 0.185, w = 0.098, t = 0.026; [...String(set)].forEach((d, i) => { const q = DIGIT[d].map(([u, v]): P2 => [-(0.52 + i * (w + 0.035) + u * w), 1.055 + v * h]), side = q.map((_, k): P2 => { const a = q[Math.max(0, k - 1)], b = q[Math.min(q.length - 1, k + 1)], x = b[0] - a[0], y = b[1] - a[1], L = Math.hypot(x, y) || 1; return [-y / L * t / 2, x / L * t / 2] }); if (d === '1' || d === '4' || d === '7') { for (let k = 0; k + 1 < q.length; k++) { const a = q[k], b = q[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), x = -(b[1] - a[1]) / L * t / 2, y = (b[0] - a[0]) / L * t / 2; S.skin([[1, -1].map(e => face(a[0] + x * e, a[1] + y * e, 0.006)), [1, -1].map(e => face(b[0] + x * e, b[1] + y * e, 0.006))], RED) } } else S.skin(q.map((p, k) => [1, -1].map(e => face(p[0] + side[k][0] * e, p[1] + side[k][1] * e, 0.006))), RED) }); return S.geo()
}

const none = { L: CAR.L, W: CAR.W, H: CAR.H }, one = (g: Geo) => [g, g, g]
/** All shapes for the library: the shut cars in three levels, cars with one side open, their leaves, and what is written on them: `metro-to-<way>` on the middle car, `metro-to-<way>-cab` on a cab, `metro-no-<n>` the n-th number. */
export const metroShapes = () => [
  ...[1, -1].flatMap(s => { const n = s > 0 ? 'r' : 'l'; return [{ id: 'metro-cab-' + n, lods: one(fine(true, s)), shape: none }, ...[-1, 1].map(k => ({ id: `metro-cab-${n}${k < 0 ? 'a' : 'b'}`, lods: one(leaves(true, s, k)), shape: none }))] }), { id: 'metro-mid-r', lods: one(fine(false, 1)), shape: none }, ...[-1, 1].map(k => ({ id: `metro-mid-r${k < 0 ? 'a' : 'b'}`, lods: one(leaves(false, 1, k)), shape: none })),
  { id: 'metro-cab', lods: [fine(true, 0), plain(true, false), plain(true, true)], shape: none }, { id: 'metro-mid', lods: [fine(false, 0), plain(false, false), plain(false, true)], shape: none },
  ...GOING.flatMap((q, k) => [{ id: 'metro-to-' + k, lods: one(boards(false, q)), shape: none }, { id: `metro-to-${k}-cab`, lods: one(boards(true, q)), shape: none }]), ...SETS.map((n, k) => ({ id: 'metro-no-' + k, lods: one(number(n)), shape: none }))]
