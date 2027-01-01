// The shop fronts, statues and dividers at Dilsukhnagar: triangle limits, boards on their own walls, words that fit on one picture, nothing in the carriageways of the highway.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { loadWorld } from './ride-world.ts'
import type { Ctx } from '../src/core/types.ts'
const { ground } = await loadWorld(), ctx = { ground, params: new URLSearchParams() } as unknown as Ctx
const { Mesher } = await import('../src/core/mesh.ts'), { each } = await import('../src/landmarks/dilsukhnagar-fronts/index.ts')
const { BLOCKS, FRONTS, HOUSES } = await import('../src/landmarks/dilsukhnagar-fronts/facts.ts'), { PLACES } = await import('../src/landmarks/dilsukhnagar-fronts/places.ts'), { sheet, SIZE, all } = await import('../src/landmarks/dilsukhnagar-fronts/sheet.ts')
const { axis, spot, EDGE } = await import('../src/landmarks/dilsukhnagar-fronts/site.ts')
const { fuel } = await import('../src/landmarks/dilsukhnagar-fronts/fuel.ts'), { switchyard } = await import('../src/landmarks/dilsukhnagar-fronts/switchyard.ts')
test('every stretch keeps to the triangle limits and to its circle', t => {
  for (const l of each) for (const [name, most, parts] of [['far', 3000, [l.far]], ['near', 45000, [l.near, ...l.parts ?? []]], ...(l.close ? [['close', 25000, [l.close]]] as const : [])] as const) {
    const m = new Mesher(), y = ground.base(...l.at); for (const p of parts) p.call(l, m, ctx, y); let r = 0; for (const b of m.b) for (let i = 0; i < b.nv; i++) { r = Math.max(r, Math.hypot(b.pos[i * 3], b.pos[i * 3 + 2])); assert.ok(Number.isFinite(b.pos[i * 3 + 1]), l.id) }
    t.diagnostic(`${l.id} ${name} ${m.tris} triangles, ${r.toFixed(0)} of ${l.r.toFixed(0)} m`); assert.ok((m.tris > 0 || name === 'close') && m.tris <= most, `${l.id} ${name}: ${m.tris}`); assert.ok(r <= l.r + 1, `${l.id} ${name}: ${r} m`)
  }
})
test('every house has a front, and its boards hang on its wall', () => {
  const ids = Object.values(BLOCKS).flatMap(b => b.ids); assert.deepEqual([...ids].sort(), Object.keys(HOUSES).sort())
  for (const id of ids) { const f = FRONTS[id]; if (!f) { assert.equal(id, 'w1571408306'); continue } for (const b of f.boards) assert.ok(b[0] >= 0 && b[1] <= f.w + .01 && b[0] < b[1] && b[2] < b[3] && b[3] < HOUSES[id].h + 1.2, `${id} ${b[6]}`) }
})
test('all words lie on one picture, none over another', t => {
  const R = [...sheet().at.values()]; assert.equal(R.length, all().length); t.diagnostic(`${R.length} boards, scale ${sheet().scale.toFixed(2)}`); assert.ok(sheet().scale > .6)
  for (const [i, a] of R.entries()) { assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.w <= SIZE && a.y + a.h <= SIZE); for (const b of R.slice(i + 1)) assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${a.b[6]} over ${b.b[6]}`) }
})
// The temple at 133 m west stands right on the kerb, as in the photo: 0.25 m from the lane, whose edge lies 0.4 m nearer to the axis there than EDGE says.
test('walls stand clear of the carriageways', () => {
  const W: number[][] = [], s = { addWall: (...a: number[]) => { W.push(a) }, addCircle: (x: number, z: number, r: number) => { W.push([x - r, z, x + r, z]) } }; for (const l of each) l.solids?.(s as never, ctx, ground.base(...l.at)); assert.ok(W.length > 300)
  const O = spot(0, 0), u = spot(1, 0), ux = u[0] - O[0], uz = u[1] - O[1]
  for (const [ax, az, bx, bz] of W) for (let i = 0; i <= 8; i++) { const x = ax + (bx - ax) * i / 8 - O[0], z = az + (bz - az) * i / 8 - O[1], k = x * ux + z * uz; if (k < -455 || k > 600) continue; const d = Math.abs(z * ux - x * uz - axis(k)); if (Math.abs(z) < 60) assert.ok(d < 1.83 || d > EDGE - .4, `a wall ${d.toFixed(1)} m from the axis at ${k.toFixed(0)} m`) }
  assert.ok(PLACES.length > 25)
})
// The service lanes run between the footpath and the shops, and side streets cut through the row.
test('bikes, people, statues and gates keep off every lane', async () => {
  const { stands, toKerb } = await import('../src/landmarks/dilsukhnagar-fronts/life.ts'), { house, before } = await import('../src/landmarks/dilsukhnagar-fronts/site.ts'), { PEOPLE } = await import('../src/landmarks/dilsukhnagar-fronts/marks.ts')
  let bikes = 0; for (const id of Object.keys(HOUSES) as (keyof typeof HOUSES)[]) for (const b of stands(id)) { bikes++; assert.ok(toKerb(before(house(id), b.x, b.z)) >= .9, `a bike before ${id} at ${b.x.toFixed(1)}`) }
  assert.ok(bikes > 200)
  for (const [kind, list] of Object.entries(PEOPLE)) for (const q of list ?? []) assert.ok(toKerb([q.x, q.z]) >= .3, `${kind}: ${q.note}`)
  for (const p of PLACES) for (const [a, b, c, d] of p.solid ?? []) for (let i = 0; i <= 4; i++) { const k = toKerb(before(p.p, a + (c - a) * i / 4, b + (d - b) * i / 4)); assert.ok(k > -.15, `${p.id} stands ${(-k).toFixed(1)} m in a lane`) }
})
test('pumps, pillars and offices of the petrol stations and the substation stand off every lane', () => {
  const edges = JSON.parse(readFileSync(new URL('../public/world/areas/dilsukhnagar/roads.json', import.meta.url), 'utf8')).edges as { pts: number[][]; w: number; br?: number }[], bad: string[] = []
  for (const l of [...fuel, switchyard]) { const W: number[][] = []; l.solids!({ addWall: (...a: number[]) => { W.push(a) }, addCircle: (x: number, z: number) => { W.push([x, z, x, z]) } } as never, ctx, 0); assert.ok(W.length > 12, l.id)
    for (const e of edges) for (let i = 0; i + 1 < e.pts.length; i++) { const a = e.pts[i], b = e.pts[i + 1]; if (Math.hypot(a[0] - l.at[0], a[2] - l.at[1]) > 60) continue; const dx = b[0] - a[0], dz = b[2] - a[2], n = dx * dx + dz * dz || 1
      for (const [ax, az, bx, bz] of W) for (let k = 0; k <= 4; k++) { const x = ax + (bx - ax) * k / 4, z = az + (bz - az) * k / 4, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / n)), d = Math.hypot(x - a[0] - dx * t, z - a[2] - dz * t) - e.w / 2; if (d < .2) bad.push(`${l.id}: ${d.toFixed(1)} m at ${x.toFixed(0)}, ${z.toFixed(0)}`) } } }
  assert.deepEqual([...new Set(bad)].slice(0, 12), [])
})
