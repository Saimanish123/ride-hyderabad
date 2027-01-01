import type { Landmark, Part } from '..'
import { AT, HOUSES, before, type House } from './site'
import { bodies, jc, kamala, roofs, rs, saree, siddhartha, signs } from './fronts'

const steps = (h: House, a: number, b: number, out: number) => [before(h, a, 0), before(h, a, out), before(h, b, out), before(h, b, 0)] as const
/** J.C. Brothers, Saree Niketan, KLM, R.S. Brothers, Sri Kamala Hospitals and the Siddhartha and Ideal colleges. */
const row: Landmark = {
  id: 'dilsukhnagar-row', name: 'Shops at Dilsukhnagar', at: AT, r: 93, reach: 380, closeReach: 90,
  far(m, _, y) { bodies(m, y, true); for (const f of [jc, saree, rs, kamala, siddhartha]) f(m, y, true) },
  near(m, _, y) { bodies(m, y, false) },
  parts: [...[jc, saree, rs, kamala, siddhartha].map((f): Part => (m, _, y) => f(m, y, false)), (m, _, y) => roofs(m, y)],
  closeParts: [(m, _, y) => signs(m, y, 'sides')],
  solids(s) {
    for (const h of Object.values(HOUSES)) h.ring.forEach((p, i) => { const q = h.ring[(i + 1) % h.ring.length]; s.addWall(p[0], p[1], q[0], q[1], h.y - 3, h.y + h.top) })
    for (const [h, a, b, out] of [[HOUSES.rs, 3.7, 8.9, 1.5], [HOUSES.kamala, 5, 9, 1.4]] as const) { const c = steps(h, a, b, out); for (let i = 0; i < 3; i++) s.addWall(c[i][0], c[i][1], c[i + 1][0], c[i + 1][1], h.y - 2, h.y + 1.1) }
  },
}
export default row
