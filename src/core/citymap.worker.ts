// Bakes the map for reflections away from the main thread, block by block, as the rider comes along: see citymap.ts. It holds the houses, trees and landmark walls of all areas and lives as long as the page.
import { BLOCK, CityPlan, STEP, type Heights, type Model, type Piece } from './citymap.ts'
import { dated } from './dated.ts'
import { joined } from './join.ts'
import { open, openJson } from './pack.ts'
export interface City { t: 'city'; base: string; g: Heights; models: Model[]; natural: number[][] }
export interface Ask { t: 'ask'; i: number; j: number }
export type Answer = { t: 'looks'; looks: Uint8Array; n: number; ms: Record<string, number> } | { t: 'block'; i: number; j: number; piece: Piece; ms: number } | { t: 'error'; error: string }
const missing: string[] = []
/** A list of plants with nothing in it, on the lattice of all others. */
const bare = () => { const b = new ArrayBuffer(24 + 2 + 4), v = new DataView(b); v.setUint32(0, 0x33544c50, true); v.setFloat32(16, 32, true); v.setFloat32(20, 32, true); return b }
/** An area may not have all its files: then there is simply nothing to mirror. */
const from = (base: string) => async (path: string, kind: 'json' | 'bin'): Promise<any> => {
  const r = await fetch(base + dated(path)).catch(() => null); if (r?.ok && !(r.headers.get('content-type') ?? '').startsWith('text/html')) { const b = await r.arrayBuffer(); return kind === 'bin' ? open(b) : openJson(b) }
  missing.push(path); return kind === 'bin' ? bare() : path.endsWith('towers.json') ? { towers: [] } : []
}
const say = (m: Answer, move: ArrayBufferLike[] = []) => (postMessage as any)(m, move)
async function gather(m: City): Promise<CityPlan> {
  const t0 = performance.now(), get = from(m.base), [houses, towers, veg] = await Promise.all([joined('world/buildings/all.json', get), joined('world/towers.json', get), joined('world/scatter/plants_all.bin', get).catch(() => null)])
  if (missing.length) console.warn('[glass] nothing to mirror from', missing.join(' ')); const t1 = performance.now(), p = new CityPlan(houses, towers.towers, veg, m.g, m.models, m.natural); say({ t: 'looks', looks: p.looks, n: p.nLooks, ms: { files: Math.round(t1 - t0), ...p.ms, gather: Math.round(performance.now() - t1) } }); return p
}
let plan: Promise<CityPlan>; const wrong = (x: unknown) => say({ t: 'error', error: String((x as Error)?.stack ?? x) })
onmessage = (e: MessageEvent<City | Ask>) => {
  const m = e.data; if (m.t === 'city') { plan = gather(m); plan.catch(wrong); return }
  void plan.then(p => { const t = performance.now(), n = BLOCK / STEP, piece = p.piece(m.i * n, m.j * n, n, n); say({ t: 'block', i: m.i, j: m.j, piece, ms: performance.now() - t }, [piece.map.buffer, piece.stack.buffer, piece.roofs.buffer]) }).catch(wrong)
}
