// Every ordinary house of Dilsukhnagar: none in a carriageway, none in another house, none taller than its floors, the photo-placed ones in their places.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
const DIR = 'public/world/areas/dilsukhnagar/', read = (f: string) => JSON.parse(readFileSync(f, 'utf8'))
type P2 = [number, number]; interface House { id: string; p: P2[]; h: number; lv: number; src: string; /** drawn by a landmark's own model */ lm?: string; /** open yards in it */ holes?: P2[][] }
const B = read(DIR + 'buildings/all.json') as House[], E = (read(DIR + 'roads.json') as { edges: { cls: string; w: number; bridge?: unknown; tunnel?: unknown; pts: number[][] }[] }).edges
const inside = (p: readonly P2[], x: number, z: number) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c }
const depth = (p: readonly P2[], x: number, z: number) => { let d = 1e9; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const X = p[i][0] - p[j][0], Z = p[i][1] - p[j][1], t = Math.max(0, Math.min(1, ((x - p[j][0]) * X + (z - p[j][1]) * Z) / (X * X + Z * Z || 1))); d = Math.min(d, Math.hypot(p[j][0] + X * t - x, p[j][1] + Z * t - z)) } return d }
const C = 24, cell = new Map<number, House[]>(), key = (x: number, z: number) => Math.floor(x / C) * 4096 + Math.floor(z / C)
for (const b of B) { const X = b.p.map(q => q[0]), Z = b.p.map(q => q[1]); for (let x = Math.floor(Math.min(...X) / C); x <= Math.floor(Math.max(...X) / C); x++) for (let z = Math.floor(Math.min(...Z) / C); z <= Math.floor(Math.max(...Z) / C); z++) { const k = x * 4096 + z, l = cell.get(k); if (l) l.push(b); else cell.set(k, [b]) } }
test('the houses that the height map shows are all there, each once', () => { assert.ok(B.length > 21000, String(B.length)); assert.equal(new Set(B.map(b => b.id)).size, B.length); assert.ok(B.filter(b => b.id[0] === 'h').length > 2500) })
test('no house stands in a carriageway', () => {
  const bad = new Set<string>(); for (const e of E) { if (e.cls === 'foot' || e.bridge || e.tunnel) continue
    for (let i = 0; i + 1 < e.pts.length; i++) { const a = e.pts[i], b = e.pts[i + 1], X = b[0] - a[0], Z = b[2] - a[2], l = Math.hypot(X, Z); if (l < .1) continue; for (let s = 0; s <= l; s += 2) for (const o of [0, -e.w / 2, e.w / 2]) { const x = a[0] + X * s / l - Z / l * o, z = a[2] + Z * s / l + X / l * o; for (const h of cell.get(key(x, z)) ?? []) if (inside(h.p, x, z) && depth(h.p, x, z) > .4) bad.add(h.id) } } }
  assert.deepEqual([...bad].slice(0, 9), [], bad.size + ' houses')
})
test('no house stands in another', () => { const bad = new Set<string>(); for (const b of B) { const x = b.p.reduce((a, q) => a + q[0], 0) / b.p.length, z = b.p.reduce((a, q) => a + q[1], 0) / b.p.length; if (inside(b.p, x, z) && !b.holes) for (const h of cell.get(key(x, z)) ?? []) if (h !== b && inside(h.p, x, z) && !h.holes?.some(o => inside(o, x, z)) && depth(h.p, x, z) > .5) bad.add(`${b.id} in ${h.id}`) } assert.deepEqual([...bad].slice(0, 9), [], bad.size + ' houses') })
test('heights fit the floors', () => { for (const b of B) { assert.ok(b.h >= 2.5 && b.h < 80, `${b.id} ${b.h} m`); assert.ok(b.src === 'dossier' || b.h / b.lv < 9 && b.h / b.lv > 2, `${b.id}: ${b.h} m in ${b.lv} floors`) } })
test('what street photos place has not moved', () => { const at = (id: string, x: number, z: number) => { const b = B.find(q => q.id === id); assert.ok(b, id); const X = b.p.map(q => q[0]), Z = b.p.map(q => q[1]); assert.ok(Math.hypot((Math.min(...X) + Math.max(...X)) / 2 - x, (Math.min(...Z) + Math.max(...Z)) / 2 - z) < .6, id) }
  for (const [id, h] of Object.entries(read('src/landmarks/dilsukhnagar-fronts/houses.json') as Record<string, { p: P2[] }>)) { const X = h.p.map(q => q[0]), Z = h.p.map(q => q[1]); at(id, (Math.min(...X) + Math.max(...X)) / 2, (Math.min(...Z) + Math.max(...Z)) / 2) } at('w206633094', 15014.2, 7760.8) })
test('the TV Tower is a lattice, not a block of flats', () => { assert.ok(!B.some(b => b.id === 'w629998450')); assert.ok(!B.some(b => inside(b.p, 13816.9, 7577))); /* but for the 13-storey tower in bare concrete on the cleared fruit market, which photos show */ assert.deepEqual(B.filter(b => b.h >= 40).map(b => b.id), ['xmarketbase']) })
test('no plain house stands before a front that photos show open to the highway', () => {
  const bad: string[] = []; for (const [id, h] of Object.entries(read('src/landmarks/dilsukhnagar-fronts/houses.json') as Record<string, { p: P2[]; at: [P2, P2] }>)) { const [a, b] = h.at, w = Math.hypot(b[0] - a[0], b[1] - a[1]); let nx = (b[1] - a[1]) / w, nz = (a[0] - b[0]) / w; if (inside(h.p, (a[0] + b[0]) / 2 + nx * .5, (a[1] + b[1]) / 2 + nz * .5)) nx = -nx, nz = -nz
    for (let t = .2; t < .81; t += .1) for (let d = 1; d < 12; d += 1) { const x = a[0] + (b[0] - a[0]) * t + nx * d, z = a[1] + (b[1] - a[1]) * t + nz * d; for (const o of cell.get(key(x, z)) ?? []) if (!o.lm && inside(o.p, x, z)) bad.push(`${o.id} before ${id}`) } }
  assert.deepEqual([...new Set(bad)], [])
})
