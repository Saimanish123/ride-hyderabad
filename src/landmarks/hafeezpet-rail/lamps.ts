import type { Ground } from '../../core/ground.ts'
import type { Ctx } from '../../core/types.ts'
import type { Lamp } from '../../props/lightgrid.ts'
import { ANGLE, edgeAt, world, type Side } from './site.ts'
import { lampsAt, lampV, ROOFS } from './platforms.ts'

/** The posts on the platforms with two heads each, and the tubes under the platform roofs. The light falls on the platform's floor, so heights count from there. */
export function lamps(ground: Ground): Lamp[] {
  const ctx = { ground } as Ctx, along = ANGLE * Math.PI / 180, out: Lamp[] = []
  const put = (side: Side, u: number, v: number, h: number, p: number, long: number) => { const [x, z] = world([u, v]); out.push({ x, z, y: edgeAt(ctx, side, u).y + h, h, p, long, along, rgb: [.94, .97, 1] }) }
  for (const side of [-1, 1] as Side[]) for (const u of lampsAt(side)) put(side, u, lampV(side, ctx, u), 6.1, .8, 1.2)
  for (const [side, a, b, v0, v1] of ROOFS) { const n = Math.max(1, Math.round((b - a) / 12)); for (let i = 0; i < n; i++) put(side as Side, a + (b - a) * (i + .5) / n, (v0 + v1) / 2, 4.3, .5, 1.8) }
  return out
}
