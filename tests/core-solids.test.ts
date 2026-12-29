import assert from 'node:assert/strict'
import { test } from 'node:test'
import { grown, Solids } from '../src/core/solids.ts'
test('the table grows without losing an item, and a large one never stands more than a quarter empty', () => {
  let n = 4096; while (n < 2e6) { const m = grown(n); assert.ok(Number.isInteger(m) && m > n && (n < 131072 || m <= n * 1.25 + 1)); n = m }
  const s = new Solids(), many = 9000; for (let i = 0; i < many; i++) s.addCircle(i * 20, 5, 1 + i % 3, 0, 2); assert.equal(s.count, many)
  for (const i of [0, 4095, 4096, 8191, 8192, many - 1]) { const q = s.query(i * 20, 5, 1); assert.equal(q.n, 1); const o = q.idx[0] * 10; assert.equal(s.data[o + 1], i * 20); assert.equal(s.data[o + 5], 1 + i % 3) }
})
