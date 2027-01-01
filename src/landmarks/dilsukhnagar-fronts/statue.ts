// Standing statues. Their places are mapped (places.ts); no free photo shows them, so the bodies follow the usual form of such statues in Hyderabad: a guess. Faces are left smooth.
import type { Look, Mesher } from '../../core/mesh'
type Ring = readonly [h: number, w: number, d: number, z?: number]
type P3 = [number, number, number]
/** Rings of [height, half width, half depth, how far forward], with a smooth skin. */
export function oval(m: Mesher, P: readonly Ring[], n: number) {
  const row = (i: number) => Array.from({ length: n + 1 }, (_, j) => { const [h, w, d, z = 0] = P[i], a = -j / n * Math.PI * 2, q = P[Math.min(P.length - 1, i + 1)], o = P[Math.max(0, i - 1)], up = (o[1] - q[1]) / ((q[0] - o[0]) || 1); return m.v(Math.cos(a) * w, h, z + Math.sin(a) * d, Math.cos(a) * d / Math.max(w, d), up, Math.sin(a) * w / Math.max(w, d), 0, 0) })
  let a = row(0); for (let i = 1; i < P.length; i++) { const b = row(i); for (let j = 0; j < n; j++) m.tri(a[j], a[j + 1], b[j + 1]).tri(a[j], b[j + 1], b[j]); a = b }
}
export interface Figure { /** sari and shawl fall to the feet; a suit has legs; a tunic ends over the knee */ dress: 'sari' | 'dhoti' | 'suit' | 'tunic'; body: Look; skin?: Look; hair?: Look; glasses?: boolean; /** arm to the viewer's left and right: elbow and hand, for a body of 1.75 m */ arms: readonly [P3, P3, P3, P3]; staff?: boolean; book?: Look; /** half sleeves */ bare?: boolean; sword?: boolean; turban?: Look }
/** A figure of height `h` standing at x, y; it looks to +z. */
export function person(m: Mesher, x: number, y: number, h: number, f: Figure) {
  const N = 18, skin = f.skin ?? f.body, u = h / 1.75, S = (p: P3): P3 => [p[0] * u, p[1] * u, p[2] * u], O = (P: readonly Ring[], n = N) => oval(m, P.map(([a, b, c, z = 0]) => [a * u, b * u, c * u, z * u] as const), n)
  m.push().move(x, y, 0)
  if (f.dress === 'sari') { m.look(f.body); O([[0, .2, .17], [.05, .215, .18], [.4, .185, .15], [.75, .185, .15], [.95, .165, .13], [1.05, .15, .115], [1.2, .175, .13, .02], [1.33, .19, .115, .01], [1.42, .15, .09], [1.47, .07, .065]]) }
  else {
    m.look(f.dress === 'dhoti' ? f.body : f.body); for (const k of [-1, 1]) { m.push().move(k * .1 * u, 0, k * .05 * u); if (f.dress === 'dhoti') { m.look(skin); O([[0, .05, .1, .03], [.06, .045, .06], [.35, .06, .065], [.5, .06, .06]], 10); m.look(f.body); O([[.42, .11, .11], [.6, .12, .12], [.92, .12, .12]], 12) } else { O([[0, .05, .13, .05], [.07, .05, .11, .03], [.09, .055, .065], [.45, .07, .075], [.92, .09, .1]], 12) } m.pop() }
    if (f.dress === 'suit') O([[.72, .19, .14], [.9, .185, .14], [1.08, .165, .125], [1.25, .195, .135], [1.36, .215, .12], [1.43, .17, .095], [1.47, .075, .07]]); else if (f.dress === 'tunic') O([[.5, .25, .2], [.75, .215, .17], [1, .165, .13], [1.2, .195, .14], [1.36, .215, .125], [1.43, .16, .095], [1.47, .075, .07]])
    else { O([[.86, .17, .13], [1.02, .15, .115]]); m.look(skin); O([[1, .15, .11], [1.15, .165, .115], [1.3, .19, .115], [1.4, .17, .095], [1.45, .08, .07]]); m.look(f.body); for (let i = 0; i < 6; i++) m.bar(S([-.17 + i * .03, 1.42 - i * .012, .07]), S([.1 + i * .02, .92 - i * .02, .15]), .022 * u, .02 * u, 6) }
  }
  m.look(skin); O([[1.44, .055, .06], [1.52, .053, .058], [1.545, .06, .075, .01], [1.6, .073, .092, .012], [1.67, .078, .098, .006], [1.73, .07, .088], [1.77, .042, .055, -.005], [1.785, .004, .004, -.005]], 16); m.bar(S([0, 1.665, .1]), S([0, 1.63, .118]), .009 * u, .015 * u, 6)
  if (f.hair) { m.look(f.hair); O([[1.58, .06, .05, -.055], [1.66, .083, .07, -.035], [1.73, .078, .082, -.018], [1.79, .045, .055, -.012], [1.8, .004, .004, -.012]], 16) }
  if (f.turban) { m.look(f.turban); O([[1.68, .095, .11, -.005], [1.73, .11, .125, -.005], [1.79, .09, .105, -.01], [1.84, .03, .04, -.01], [1.85, .004, .004, -.01]], 16); m.bar(S([.02, 1.78, .1]), S([.03, 1.95, .08]), .012 * u, .003 * u, 5) }
  if (f.glasses) { m.look({ col: 0x1a1a1a, rough: .4 }); for (const k of [-1, 1]) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, b = (i + 1) / 8 * Math.PI * 2; m.bar(S([k * .033 + Math.cos(a) * .023, 1.672 + Math.sin(a) * .02, .106]), S([k * .033 + Math.cos(b) * .023, 1.672 + Math.sin(b) * .02, .106]), .003 * u, .003 * u, 4) } }
  const sleeve = f.dress === 'dhoti' ? skin : f.body; for (const [k, e, w] of [[-1, f.arms[0], f.arms[1]], [1, f.arms[2], f.arms[3]]] as const) { m.look(sleeve).bar(S([k * .185, 1.375, 0]), S(e), .055 * u, .043 * u, 9, true); m.look(f.bare ? skin : sleeve).bar(S(e), S([(e[0] + w[0] * 4) / 5, (e[1] + w[1] * 4) / 5, (e[2] + w[2] * 4) / 5]), .043 * u, .034 * u, 9, true); m.look(skin).bar(S([(e[0] + w[0] * 4) / 5, (e[1] + w[1] * 4) / 5, (e[2] + w[2] * 4) / 5]), S(w), .03 * u, .024 * u, 8, true) }
  if (f.staff) { const q = f.arms[3]; m.look({ col: 0x4a3524, rough: .7 }).bar(S([q[0] + .06, 0, q[2] + .12]), S([q[0], 1.35, q[2]]), .014 * u, .014 * u, 6, true) }
  if (f.book) { const q = f.arms[3]; m.look(f.book).box(q[0] * u, (q[1] - .1) * u, (q[2] + .03) * u, .16 * u, .23 * u, .05 * u, '') }
  if (f.sword) { const q = f.arms[1]; m.look({ col: 0xb9bcc0, rough: .25, metal: .8 }).bar(S(q), S([q[0] - .1, q[1] - .75, q[2] + .25]), .014 * u, .005 * u, 5); m.look({ col: 0xb08a35, rough: .3, metal: .6 }).bar(S([q[0] - .06, q[1] - .03, q[2]]), S([q[0] + .06, q[1] - .03, q[2]]), .012 * u, .012 * u, 6) }
  m.pop()
}
