// The metro train against the published figures (docs/research/landmarks/metro-train.md) and its budget.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CAR, GOING, metroShapes, SETS } from '../src/traffic/train.ts'

const shapes = metroShapes() as { id: string; lods: { pos: ArrayLike<number>; idx: ArrayLike<number> }[] }[], of = (id: string) => shapes.find(s => s.id === id)!
/** Widest place between two heights. */
const wide = (g: { pos: ArrayLike<number> }, from: number, to: number) => { let w = 0; for (let i = 0; i < g.pos.length; i += 3) if (g.pos[i + 1] >= from && g.pos[i + 1] < to) w = Math.max(w, 2 * Math.abs(g.pos[i])); return w }
const box = (g: { pos: ArrayLike<number> }) => { const lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; for (let i = 0; i < g.pos.length; i++) { const k = i % 3; lo[k] = Math.min(lo[k], g.pos[i]); hi[k] = Math.max(hi[k], g.pos[i]) } return { lo, hi } }

test('train: published length and width, wheels on the rails', () => {
  assert.equal(CAR.L, 22); assert.equal(CAR.W, 2.9)
  for (const id of ['metro-cab', 'metro-mid']) for (const [k, g] of of(id).lods.entries()) {
    const { lo, hi } = box(g), what = `${id}, level ${k}: `
    // Body, doors and the handrails of the driver's door pass the platform; over 2.95 m hang the door lamps and, on the cab, the cameras that look back. Far off the doors lie 3 cm before the wall so that they do not flicker.
    const body = wide(g, 0, 2.95), over = wide(g, 2.95, 9)
    assert.ok(body <= CAR.W + (k ? 0.07 : 0.05) && body > CAR.W - 0.1, what + 'body ' + body.toFixed(3)); assert.ok(over <= 3.2, what + 'lamps and cameras ' + over.toFixed(3))
    assert.ok(hi[2] - lo[2] <= CAR.L + CAR.gap + 0.1 && hi[2] - lo[2] > CAR.L - 0.3, what + 'length ' + (hi[2] - lo[2]).toFixed(3))
    assert.ok(lo[1] > -0.01 && lo[1] < (k ? 0.35 : 0.03), what + 'lowest point ' + lo[1].toFixed(3))
  }
})
test('train: every number is finite and every index has its corner', () => {
  for (const s of shapes) for (const g of new Set(s.lods)) { const n = g.pos.length / 3; for (let i = 0; i < g.pos.length; i++) assert.ok(Number.isFinite(g.pos[i]), s.id); for (let i = 0; i < g.idx.length; i++) assert.ok(g.idx[i] < n, s.id) }
})
test('train: each level costs clearly less than the one before', () => {
  for (const id of ['metro-cab', 'metro-mid']) { const n = of(id).lods.map(g => g.idx.length / 3); assert.ok(n[1] < n[0] * 0.5 && n[2] < n[1], `${id} ${n.join(' / ')}`) }
})
test('train: lettering for every way and every number of a set', () => {
  GOING.forEach((_, k) => { assert.ok(of('metro-to-' + k)); assert.ok(of(`metro-to-${k}-cab`)) }); SETS.forEach((_, k) => assert.ok(of('metro-no-' + k)))
})
