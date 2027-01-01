// Temples, mosques, churches, theatres, malls, hotels, restaurants, parks and grounds round Dilsukhnagar: triangle limits, names on one picture each, nothing in a carriageway.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadWorld } from './ride-world.ts'
import type { Ctx } from '../src/core/types.ts'
const { ground } = await loadWorld(), ctx = { ground, params: new URLSearchParams() } as unknown as Ctx
const { Mesher } = await import('../src/core/mesh.ts'), { each, sheets, boardsOf, page } = await import('../src/landmarks/dilsukhnagar-places/index.ts'), { SIZE } = await import('../src/landmarks/dilsukhnagar-fronts/sheet.ts')
const { ITEMS, SITES, toLane, before, wide } = await import('../src/landmarks/dilsukhnagar-places/site.ts'), list = (await import('../src/landmarks/dilsukhnagar-places/list.json', { with: { type: 'json' } })).default as { id: string; skip?: number }[]
test('every listed place stands somewhere', () => { for (const l of list) if (!l.skip) assert.ok(SITES[l.id], l.id); assert.equal(each.length, ITEMS.length); assert.equal(ITEMS.length, list.filter(l => !l.skip).length); assert.ok(ITEMS.length > 120) })
test('every place keeps to the triangle limits and to its circle', t => {
  let far = 0; for (const l of each) for (const [name, most, parts] of [['far', 1500, [l.far]], ['near', 45000, [l.near, ...l.parts ?? []]], ['close', 25000, l.closeParts ?? []]] as const) {
    const m = new Mesher(), y = ground.base(...l.at); for (const p of parts) p.call(l, m, ctx, y); let r = 0, bad = 0; for (const b of m.b) for (let i = 0; i < b.nv; i++) { r = Math.max(r, Math.hypot(b.pos[i * 3], b.pos[i * 3 + 2])); if (!Number.isFinite(b.pos[i * 3 + 1])) bad++ }
    if (name === 'far') far += m.tris; t.diagnostic(`${l.id} ${name} ${m.tris} triangles, ${r.toFixed(0)} of ${l.r.toFixed(0)} m`); assert.equal(bad, 0, l.id); assert.ok((m.tris > 0 || name !== 'near') && m.tris <= most, `${l.id} ${name}: ${m.tris}`); assert.ok(r <= l.r + 1, `${l.id} ${name}: ${r} m of ${l.r}`)
  } t.diagnostic(`all massings ${far}`); assert.ok(far < 90000)
})
test('all names lie on their picture, none over another', t => {
  for (const [k, sheet] of sheets.entries()) { const R = [...sheet().at.values()]; assert.equal(R.length, ITEMS.filter(i => page(i) === k).flatMap(boardsOf).filter(q => q.b[6]).length); t.diagnostic(`${R.length} boards, scale ${sheet().scale.toFixed(2)}`); assert.ok(sheet().scale > .5)
    for (const [i, a] of R.entries()) { assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.w <= SIZE && a.y + a.h <= SIZE); for (const b of R.slice(i + 1)) assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${a.b[6]} over ${b.b[6]}`) } }
  for (const i of ITEMS) for (const { b } of boardsOf(i)) assert.ok(b[0] < b[1] && b[2] < b[3] && b[1] - b[0] <= wide(SITES[i.id].at) + 2.6, `${i.id} ${b}`)
})
test('porches, masts, pillars and park walls keep off every lane', () => {
  for (const l of each) { const W: number[][] = []; l.solids?.({ addWall: (...a: number[]) => { W.push(a) } } as never, ctx, ground.base(...l.at)); assert.ok(W.length, l.id); for (const [ax, az, bx, bz] of W) for (let i = 0; i <= 4; i++) { const d = toLane([ax + (bx - ax) * i / 4, az + (bz - az) * i / 4]); assert.ok(d > -.2, `${l.id} stands ${(-d).toFixed(1)} m in a lane`) } } void before
})
// Data for the crowd: written with MARKS=write, else compared.
test('people stand where the doors are, off every lane', async () => {
  const { text } = await import('../src/landmarks/dilsukhnagar-places/crowd.ts'), { readFileSync, writeFileSync } = await import('node:fs'), f = 'src/landmarks/dilsukhnagar-places/marks.ts'; if (process.env.MARKS === 'write') writeFileSync(f, text())
  assert.equal(readFileSync(f, 'utf8').replace(/\r/g, ''), text(), 'run this test again with MARKS=write'); const { PEOPLE } = await import('../src/landmarks/dilsukhnagar-places/marks.ts'); let n = 0
  for (const [kind, list] of Object.entries(PEOPLE)) for (const q of list) { n += q.n; assert.ok(toLane([q.x, q.z]) >= .5, `${kind}: ${q.note}`) } assert.ok(n > 200)
})
// Circles for pipeline/dilsukhnagar/streets.py: written with MARKS=write, else compared with the parks and with the baked plants.
test('no tree stands in a shelter, a plaything or a pillar circle of a park', async () => {
  const { keep } = await import('../src/landmarks/dilsukhnagar-places/land.ts'), { readFileSync, writeFileSync } = await import('node:fs'), { gunzipSync } = await import('node:zlib'), { PLANTS } = await import('../src/core/kinds.ts'), f = 'src/landmarks/dilsukhnagar-places/keep.json', K = ITEMS.flatMap(t => keep(t, SITES[t.id])), text = '[\n' + K.map(k => JSON.stringify(k)).join(',\n') + '\n]\n'
  if (process.env.MARKS === 'write') { writeFileSync(f, text); return } assert.equal(readFileSync(f, 'utf8').replace(/\r/g, ''), text, 'run this test again with MARKS=write'); assert.ok(K.length > 20)
  let raw = readFileSync('public/world/areas/dilsukhnagar/scatter/plants_all.bin'); if (raw[0] === 0x1f) raw = gunzipSync(raw); const v = new DataView(raw.buffer, raw.byteOffset, raw.length), n = v.getUint32(4, true), x0 = v.getFloat32(8, true), z0 = v.getFloat32(12, true), C = 32, nx = Math.round(v.getFloat32(16, true) / C), cells = nx * Math.round(v.getFloat32(20, true) / C), P = (k: number, i: number) => raw[24 + 2 * cells + k * n + i]
  let i = 0; for (let c = 0; c < cells; c++) for (const end = i + v.getUint16(24 + 2 * c, true); i < end; i++) { const p = PLANTS[P(4, i) - 1]; if (!p.tree) continue; const x = x0 + c % nx * C + (P(0, i) + .5) / 8, z = z0 + Math.floor(c / nx) * C + (P(1, i) + .5) / 8; for (const [a, b, r] of K) assert.ok(Math.hypot(x - a, z - b) > r - .2, `${p.key} at ${x.toFixed(0)}, ${z.toFixed(0)}`) }
})
