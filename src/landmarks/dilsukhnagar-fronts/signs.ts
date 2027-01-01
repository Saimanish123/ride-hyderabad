// The words on the boards, painted on one canvas: plain letters in the colours of the photos, no firm's own lettering and no pictures. The boards are thin boxes (draw.ts); this lays their faces over them.
import { BufferAttribute, BufferGeometry, CanvasTexture, Group, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshStandardNodeMaterial, SRGBColorSpace } from 'three/webgpu'
import { texture } from 'three/tsl'
import type { Ctx } from '../../core/types'
import type { Board } from './facts'
import { out } from './draw'
import { sheet, SIZE, type Rect } from './sheet'
import { before, wide, type P2, type Place } from './site'
/** One face with words: in a place, `foot` high, its numbers stretched by `k`, `z` before the wall. */
export interface Face { key: string; p: Place; foot: number; b: Board; i: number; k: number; z: number }
const FONT = 'InEn, InTe, "Noto Sans Telugu", "Nirmala UI", "Noto Sans Devanagari", sans-serif'
async function fonts(ctx: Ctx) { const have = new Set<string>(); document.fonts.forEach(f => have.add(f.family.replace(/"/g, ''))); await Promise.all([['InTe', 'te.woff2', '400 800'], ['InEn', 'en.woff2', '400 900']].filter(f => !have.has(f[0])).map(async ([n, f, w]) => { try { const q = new FontFace(n, `url(${ctx.assets.url('assets/props/' + f)})`, { weight: w }); await q.load(); (document.fonts as any).add(q) } catch (e) { console.warn('[dilsukhnagar-fronts] font', n, e) } })) }
function paint(g: CanvasRenderingContext2D, r: Rect, q: number, seed: number) {
  const [, , , , bg, fg, words] = r.b, x = r.x * q, y = r.y * q, w = r.w * q, h = r.h * q; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip()
  if (bg) { g.fillStyle = bg; g.fillRect(x, y, w, h); const s = g.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, 'rgba(255,255,255,.10)'); s.addColorStop(.6, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(60,45,30,.20)'); g.fillStyle = s; g.fillRect(x, y, w, h); if (seed % 3 === 0 && w > 40) { g.strokeStyle = fg; g.globalAlpha = .7; g.lineWidth = Math.max(1, h * .025); const e = h * .05; g.strokeRect(x + e, y + e, w - 2 * e, h - 2 * e); g.globalAlpha = 1 } }
  const L = words.split('|').map(t => t.startsWith('*') ? { t: t.slice(1).replace('*', ''), n: 1.8 } : { t: t.replace('*', ''), n: 1 }), sum = L.reduce((n, l) => n + l.n, 0), pad = bg ? .1 : 0; let c = y + h * pad; const H = h * (1 - 2 * pad)
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg
  for (const l of L) {
    const box = H * l.n / sum, te = /[\u0c00-\u0c7f]/.test(l.t); let em = box * (te ? .66 : .86); g.font = `${l.n > 1 ? 800 : 700} ${em}px ${FONT}`; const m = g.measureText(l.t).width, room = w * .92
    g.save(); g.translate(x + w / 2, c + box * (te ? .54 : .52)); if (m > room) { const s = room / m, sx = Math.max(s, .62); if (s < .62) { em *= s / .62; g.font = `${l.n > 1 ? 800 : 700} ${em}px ${FONT}` } g.scale(sx, 1) } g.fillText(l.t, 0, 0); g.restore(); c += box
  }
  if (bg) { g.fillStyle = 'rgba(80,65,45,.08)'; for (let i = 0; i < w / 40; i++) { const a = Math.sin(seed * 12.9 + i * 78.2) * 43758.5, t = a - Math.floor(a); g.fillRect(x + t * w, y, 1 + t * 2, h * (.3 + t * .7)) } } g.restore()
}
/** Painted once and kept: the parts of a place come and go with the rider, the picture must not. A few boards a frame, so that the ride does not halt. */
export type Sheet = () => { at: Map<string, Rect> }
const papers = new Map<Sheet, Promise<MeshStandardNodeMaterial>>()
async function material(ctx: Ctx, sheet: Sheet) {
  await fonts(ctx); await document.fonts.ready; const q = ctx.quality.small ? .5 : 1, cv = document.createElement('canvas'); cv.width = cv.height = SIZE * q; const g = cv.getContext('2d')!; let n = 0, t0 = performance.now()
  for (const r of sheet().at.values()) { paint(g, r, q, n++); if (performance.now() - t0 > 4) { await new Promise<void>(f => requestAnimationFrame(() => f())); t0 = performance.now() } }
  const t = new CanvasTexture(cv); t.colorSpace = SRGBColorSpace; t.flipY = false; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 8; t.name = 'dilsukhnagar boards'
  const m = new MeshStandardNodeMaterial(), c: any = texture(t); m.name = 'dilsukhnagar boards'; m.roughness = .5; m.alphaTest = .5; m.colorNode = c; m.emissiveNode = c.rgb.mul((ctx.env.u.night as any).mul(.55)); return m
}
export async function words(ctx: Ctx, at: P2, y: number, faces: readonly Face[], from: Sheet = sheet): Promise<Group> {
  const G = new Group(); G.name = 'dilsukhnagar-fronts:boards'; const S = faces.filter(f => f.b[6]); if (typeof document === 'undefined' || !S.length) return G
  let paper = papers.get(from); if (!paper) papers.set(from, paper = material(ctx, from).catch(e => { papers.delete(from); throw e }))
  const mat = await paper, pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = []
  for (const f of S) {
    const r = from().at.get(f.key)!, z = f.z + out(f.i) + .004, l = wide(f.p), nx = -(f.p.to[1] - f.p.from[1]) / l, nz = (f.p.to[0] - f.p.from[0]) / l, n = pos.length / 3
    for (const [x, h, u, v] of [[f.b[0], f.b[2], r.x + .5, r.y + r.h - .5], [f.b[1], f.b[2], r.x + r.w - .5, r.y + r.h - .5], [f.b[1], f.b[3], r.x + r.w - .5, r.y + .5], [f.b[0], f.b[3], r.x + .5, r.y + .5]]) { const w = before(f.p, x * f.k, z); pos.push(w[0] - at[0], f.foot + h - y, w[1] - at[1]); nor.push(nx, 0, nz); uv.push(u / SIZE, v / SIZE) }
    idx.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  const geo = new BufferGeometry(); geo.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); geo.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3)); geo.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); geo.setIndex(idx)
  const mesh = new Mesh(geo, mat); mesh.name = 'dilsukhnagar boards'; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; G.add(mesh); return G
}
