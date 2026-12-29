// The road graph of every area: a node number stands for one place. Traffic turns from edge to edge by these numbers, and the bake levels all edges of a node to one height.
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'

type Edge = { a: number; b: number; pts: [number, number, number][]; name?: string; cls: string; bridge?: boolean }
const world = new URL('../public/world/', import.meta.url), load = (dir: string) => { const f = new URL(dir + 'roads.json', world); return existsSync(f) ? (JSON.parse(readFileSync(f, 'utf8')) as { edges: Edge[] }).edges : null }

for (const [area, dir] of [['hitec', ''], ['kondapur', 'areas/kondapur/'], ['miyapur', 'areas/miyapur/']] as const) {
  const E = load(dir), skip = E ? false : 'not baked'
  test(`${area}: every node of the roads is one place`, { skip }, () => {
    const at = new Map<number, [number, number, number]>(), bad: string[] = []
    // 2 m: slip roads of HITEC City end beside the middle line that they join.
    for (const e of E!) for (const [n, p] of [[e.a, e.pts[0]], [e.b, e.pts[e.pts.length - 1]]] as const) { const q = at.get(n); if (!q) at.set(n, p); else if (Math.hypot(p[0] - q[0], p[2] - q[2]) > 2 || Math.abs(p[1] - q[1]) > 0.05) bad.push(`${n}: ${p} and ${q} (${e.name ?? e.cls})`) }
    assert.deepEqual(bad, [])
  })
}
test('Hafeezpet Flyover: no ramp steeper than 8 %', { skip: load('areas/kondapur/') ? false : 'not baked' }, () => {
  const bad: string[] = []; let n = 0
  for (const e of load('areas/kondapur/')!) if (e.name === 'Hafeezpet Flyover') { n++; for (let i = 1; i < e.pts.length; i++) { const [a, b] = [e.pts[i - 1], e.pts[i]], d = Math.hypot(b[0] - a[0], b[2] - a[2]); if (d > 1 && Math.abs(b[1] - a[1]) / d > 0.08) bad.push(`${(100 * (b[1] - a[1]) / d).toFixed(1)} % at ${a}`) } }
  assert.ok(n >= 8, n + ' pieces'); assert.deepEqual(bad, [])
})
