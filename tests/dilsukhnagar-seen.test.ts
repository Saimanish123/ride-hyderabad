// What street photos show along the highway is in the baked files: every house and board of seen.txt, no name that nobody read or mapped, shops in the whole area, the signals and the five shelters at Moosarambagh.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { PROP0, PROPS } from '../src/core/kinds.ts'
import { Packed } from '../src/props/pack.ts'
import { DILSUKHNAGAR_SIGNALS } from '../src/areas/dilsukhnagar/transit.ts'
const DIR = 'public/world/areas/dilsukhnagar/', FROM = 'pipeline/dilsukhnagar/', text = (f: string) => readFileSync(f, 'utf8').replace(/\r/g, ''), read = (f: string) => JSON.parse(text(f))
/** A shop at street level or a board upstairs. bc: its colours, which only boards read off photos have; a name without them comes from the map (label() in pipeline/bake_buildings.py). */
interface Shop { trade: string; name?: string; bc?: number }
interface House { id: string; shop?: Shop[]; boards?: Shop[] }
const B = read(DIR + 'buildings/all.json') as House[], by = new Map(B.map(b => [b.id, b])), shops = (b: House) => [...b.shop ?? [], ...b.boards ?? []]
// seen.txt as street.py reads it: '= house ...', then its boards 'from-to | storey | name | Telugu | trade | colours'; '-' is a board that cannot be read.
const SEEN = new Map<string, string[]>()
{ let names: string[] = []; for (const line of text(FROM + 'seen.txt').split('\n').map(l => l.trim())) { if (!line || /^(#|==)/.test(line)) continue; if (line.startsWith('= ')) { const id = line.slice(2).split(/\s+/)[0]; assert.ok(!SEEN.has(id), id + ' twice in seen.txt'); SEEN.set(id, names = []) } else { const q = line.split('|'); assert.equal(q.length, 6, line); names.push(q[2].trim()) } } }
const signals = (read(DIR + 'roads.json') as { nodes: number[][] }).nodes.filter(n => n[3] === 1), nearest = (x: number, z: number) => Math.min(...signals.map(n => Math.hypot(n[0] - x, n[2] - z)))
test('every house of seen.txt is baked', () => { assert.ok(SEEN.size >= 15, `only ${SEEN.size} houses read from seen.txt`); assert.deepEqual([...SEEN.keys()].filter(id => !by.has(id)), [], 'not in all.json: new in seen.txt since the last bake, or lost') })
test('the boards read off photos hang on their houses', t => {
  let all = 0; const lost: string[] = []; for (const [id, names] of SEEN) { const have = shops(by.get(id) ?? { id }).map(q => q.name); for (const n of names) { if (n === '-') continue; all++; const k = have.indexOf(n); if (k < 0) lost.push(`${n} on ${id}${by.has(id) ? '' : ' (house not baked)'}`); else have.splice(k, 1) } }
  t.diagnostic(`${all} boards, ${lost.length} missing${lost.length ? ': ' + lost.join('; ') : ''}`); assert.ok(all >= 50, String(all)); assert.ok(lost.length <= all / 20, `${lost.length} of ${all} missing: ${lost.join('; ')}`)
})
test('no shop is made up on a house that photos show', t => {
  const bad: string[] = [], mapped: string[] = []; for (const [id, names] of SEEN) { const Q = shops(by.get(id) ?? { id }), blank = Q.filter(q => !q.name).length, dashes = names.filter(n => n === '-').length; if (blank > dashes) bad.push(`${id}: ${blank} shops without a name, ${dashes} in seen.txt`)
    for (const q of Q) if (q.name && !names.includes(q.name)) (q.bc === undefined ? mapped : bad).push(`${q.name} on ${id}`) }
  t.diagnostic(`names from the map on these houses: ${mapped.join('; ') || 'none'}`); assert.deepEqual(bad, [])
})
test('the area has its shops', t => { const n = B.reduce((a, b) => a + (b.shop?.length ?? 0), 0), houses = B.filter(b => b.shop?.length).length; t.diagnostic(`${n} shops in ${houses} buildings`); assert.ok(n >= 5000, `${n} shops`); assert.ok(houses >= 1500, `${houses} buildings with shops`) })
test('the junctions with signals on photos have signal nodes, and traffic knows them', t => {
  const part = text(FROM + 'facts.py').match(/^SIGNALS = \[\n([\s\S]*?)^\]/m)?.[1] ?? '', S = [...part.matchAll(/^\s*\(\(([\d.]+), ([\d.]+)\), ([\d.]+), '([^:']*)/gm)].map(m => ({ x: +m[1], z: +m[2], r: +m[3], name: m[4] })); assert.ok(S.length >= 2, 'SIGNALS in facts.py not understood'); assert.equal(S.length, part.trim().split('\n').length, 'a line of SIGNALS not understood')
  for (const s of S) { const d = nearest(s.x, s.z); t.diagnostic(`${s.name}: ${d.toFixed(1)} m`); assert.ok(d <= s.r, `${s.name}: the nearest signal node is ${d.toFixed(1)} m away, not within ${s.r}`) }
  for (const [x, z] of DILSUKHNAGAR_SIGNALS) assert.ok(nearest(x, z) <= 3, `transit.ts ${x}, ${z}: ${nearest(x, z).toFixed(1)} m to the nearest signal node`)
  for (const s of S) assert.ok(DILSUKHNAGAR_SIGNALS.some(([x, z]) => Math.hypot(x - s.x, z - s.z) <= s.r), `transit.ts has no signal at ${s.name}`)
})
// kerb.py gives metres east on the road itself; the road runs askew there, so 8 m beside it a shelter stands 2 m farther east.
test('the shelters of the photos stand by the north kerb', () => {
  const X = (text(FROM + 'kerb.py').match(/^SHELTERS_NORTH = \(([^)]*)\)/m)?.[1] ?? '').split(',').map(s => s.trim()).filter(Boolean).map(Number); assert.ok(X.length >= 5 && X.every(Number.isFinite), 'SHELTERS_NORTH in kerb.py not understood')
  let u = readFileSync(DIR + 'scatter/props.bin'); if (u[0] === 0x1f && u[1] === 0x8b) u = gunzipSync(u); const P = new Packed(u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength) as ArrayBuffer), have = [...P.tiles.keys()].flatMap(k => P.rows(k)).filter(r => PROPS[r[0] - PROP0] === 'bus_shelter' && r[3] > 7540 && r[3] < 7600)
  for (const x of X) { const k = have.findIndex(r => Math.abs(r[1] - x) <= 3.5); assert.ok(k >= 0, `no shelter at ${x}; left: ${have.map(r => r[1].toFixed(1)).join(' ')}`); have.splice(k, 1) }
})
