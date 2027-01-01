// Where each board lies on the one picture that carries all words. Pure numbers, tested without a browser.
import { BLOCKS, FRONTS, type Board, type Id } from './facts'
import { PLACES } from './places'
/** `key` is `<house or place>/<number>`; the boards on a roof follow after those on the wall. */
export interface Rect { x: number; y: number; w: number; h: number; b: Board }
export const SIZE = 2048
const lines = (b: Board) => b[6].split('|').reduce((n, l) => n + (l.startsWith('*') ? 1.8 : 1), 0)
export const all = (): [string, Board][] => [...Object.values(BLOCKS).flatMap(q => q.ids).flatMap(id => [...FRONTS[id as Id]?.boards ?? [], ...FRONTS[id as Id]?.crown ?? []].map((b, i): [string, Board] => [`${id}/${i}`, b])), ...PLACES.flatMap(p => p.boards.map((b, i): [string, Board] => [`${p.id}/${i}`, b]))].filter(([, b]) => b[6])
/** Every line gets about the same number of pixels, so small boards are as sharp as large ones; then all shrink together until they fit. */
export function layout(list: readonly [string, Board][]) {
  for (let k = 1.5; k > .2; k *= .97) {
    const R = list.map(([key, b]) => { const w = b[1] - b[0], h = b[3] - b[2], d = Math.min(68, Math.max(20, lines(b) * 30 / h, 150 / w)) * k; return { key, b, w: Math.min(SIZE - 4, Math.ceil(w * d)), h: Math.ceil(h * d) } }).sort((p, q) => q.h - p.h || q.w - p.w)
    const at = new Map<string, Rect>(), shelf: { x: number; y: number; h: number }[] = []; let y = 2, ok = true
    for (const r of R) { let s = shelf.find(s => s.h >= r.h && s.h <= r.h * 1.35 + 6 && s.x + r.w + 2 <= SIZE); if (!s) { s = { x: 2, y, h: r.h }; y += r.h + 4; shelf.push(s) } if (s.y + s.h > SIZE - 2) { ok = false; break } at.set(r.key, { x: s.x, y: s.y, w: r.w, h: r.h, b: r.b }); s.x += r.w + 4 }
    if (ok) return { at, scale: k }
  }
  throw new Error('the boards do not fit on one picture')
}
let kept: ReturnType<typeof layout> | undefined
export const sheet = () => kept ??= layout(all())
