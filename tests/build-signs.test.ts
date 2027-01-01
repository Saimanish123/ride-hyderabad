// The lettering atlas holds every real name of all joined areas: no board falls back to an invented name, no two names share a place.
import assert from 'node:assert/strict'
import test from 'node:test'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { lettering } from '../src/build/names.ts'
import { AW, BOARD, FIXED, HUES, MAX_H, atlas, nearPair, pairOf, realCell, realFace, setReal } from '../src/build/signs.ts'
import type { BuildingRec } from '../src/build/styles.ts'
const files = ['public/world/buildings/all.json', ...readdirSync('public/world/areas').map(a => `public/world/areas/${a}/buildings/all.json`)].filter(f => existsSync(f)), recs = files.flatMap(f => JSON.parse(readFileSync(f, 'utf8')) as BuildingRec[])
/** No two cells of one channel overlap, and all lie below the fixed part and inside the texture. */
const apart = (n: number) => { const seen = new Set<string>(); for (let i = 0; i < n; i++) { const c = realCell(i); assert.ok(c, `no cell for ${i}`); assert.ok(c.x >= 0 && c.x + c.w <= AW && c.y >= FIXED && c.y + c.h <= atlas.h && atlas.h <= MAX_H, String(i)); for (let y = c.y; y < c.y + c.h; y += 4) for (let x = c.x; x < c.x + c.w; x += 4) { const k = `${c.ch} ${x >> 2} ${y >> 2}`; if (x % 4 === 0 && y % 4 === 0) { assert.ok(!seen.has(k), `${i} over another`); seen.add(k) } } } }
test('every real name of the joined areas has its place', t => { const l = lettering(recs); t.diagnostic(`${l.real.length} names of ${files.length} areas, step ${atlas.f}, ${atlas.h} rows`); assert.equal(l.over, 0); apart(l.real.length); l.real.forEach((n, i) => { const f = realFace(i, n.strip); assert.ok(f && f.uv.every(v => v >= 0 && v <= 1) && f.uv[3] > f.uv[1] && f.asp! > 3.5, n.en) }) })
test('few names stand large, many a step smaller, none is lost', () => { assert.equal(setReal(500, 100), 0); assert.equal(atlas.f, 1); apart(600); assert.equal(setReal(4000, 300), 0); assert.ok(atlas.f < 1); apart(4300) })
test('boards read off photos keep both their colours; far away the nearest of the sixteen pairs stands for them', () => {
  const H = Object.values(HUES), at = (g: string, l: string) => 64 + 32 * Object.keys(HUES).indexOf(g) + Object.keys(HUES).indexOf(l); assert.ok(H.length <= 32)
  assert.deepEqual(pairOf(at('dark grey', 'white')), [HUES['dark grey'], HUES.white]); assert.deepEqual(pairOf(3), BOARD[3]); assert.equal(nearPair(at('green', 'white')), 3); assert.equal(nearPair(at('red', 'white')), 0)
  let n = 0; for (const r of recs) for (const q of [...r.shop ?? [], ...r.boards ?? []]) if (q.bc !== undefined) { n++; const p = pairOf(q.bc); assert.ok(p.every(Number.isInteger), `${r.id} ${q.bc}`); assert.ok(nearPair(q.bc) < 16) } assert.ok(n > 500, String(n))
})
