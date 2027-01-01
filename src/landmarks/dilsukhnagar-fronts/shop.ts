// Inside the open shops and before them: what the street photos of 14 July 2025 and 7 February 2026 show through the doors. Which trade a shop has follows from the words on its own board.
// guess: the single goods and their colours, and how deep a shop is.
import { ROOMS, GLASS, type Look, type Mesher } from '../../core/mesh'
import type { Board, Front } from './facts'
import { L } from './looks'
export const DEEP = 2.7
const R = (n: number) => { const y = Math.sin(n * 127.1 + 11.7) * 43758.5453; return y - Math.floor(y) }
// Darker than the goods are: the daylight outside does not reach the back of a shop, and in the photos the rooms look dim beside the street.
const CLOTH = [0x6f262b, 0x26395f, 0x8a7030, 0x2f5840, 0x98948a, 0x563057, 0x1d1f23, 0x8a4a30, 0x4f7381, 0x804c5b], BOXES = [0x7d6140, 0x98948a, 0x70302a, 0x25446b, 0x99803a, 0x3a5c3a, 0x24272b, 0x875338]
export type Trade = 'wear' | 'phone' | 'shoes' | 'works' | 'food' | 'gold' | 'any'
const KINDS: readonly (readonly [Trade, RegExp])[] = [['shoes', /FOOT|SHOE|BATA|KHADIM|SPARX|STEPS|STRIKE/i], ['phone', /MOBILE|SAMSUNG|VIVO|OPPO|CELL|WATCH|ELECTRONIC/i], ['gold', /JEWEL|GOLD|BANGLE/i], ['works', /HARDWARE|PLY|PAINT|CEMENT|TIMBER|WHOLE SALE|ENTERPRISES|MATTRESS|HOME|PLASTIC|BAG|LUGGAGE|TOURISTER/i],
  ['food', /TEA|SODA|SWEET|RESTAURANT|MESS|PAN |PAN$|MAHAL|BIRYANI|JUICE|ICE|FOODS|GHEE|మిల్క్/i], ['wear', /WEAR|DRESS|TEXTILE|FASHION|KIDS|SAREE|SUIT|JEANS|ETHNIC|HOSIERY|JOCKEY|DENIM|MEN|COLLECTION|OPTICAL|TILLU|LOVABLE/i]]
/** The trade on the board over the middle of a shop. */
export function trade(f: Front, x0: number, x1: number): Trade {
  const c = (x0 + x1) / 2, H = f.shopH ?? 2.8, over = (b: Board) => b[0] <= c + .3 && b[1] >= c - .3 && b[2] < H + 1.6, b = f.boards.filter(over).sort((p, q) => p[2] - q[2])[0]
  return b ? KINDS.find(([, r]) => r.test(b[6]))?.[0] ?? 'any' : 'any'
}
/** A dressmaker's figure without a face, about 1.75 m. */
export function dummy(m: Mesher, x: number, y: number, z: number, seed: number, skin = 0xd9d3c6) {
  const c = CLOTH[Math.floor(R(seed) * 97) % 10], long = R(seed * 3.1) < .5; m.look({ col: 0x7d7a74, rough: .5, metal: .4 }).box(x, y, z, .3, .03, .3, '')
  m.look({ col: long ? c : CLOTH[Math.floor(R(seed * 7) * 97) % 10], rough: .85, age: .1 }); m.lathe(x, y + .1, z, [[.1, 0], [long ? .23 : .13, .1], [.17, .8]], 7)
  m.look({ col: c, rough: .85, age: .1 }); m.lathe(x, y + .85, z, [[.17, 0], [.15, .2], [.21, .48], [.18, .56], [.06, .62]], 7); for (const k of [-1, 1]) m.bar([x + k * .2, y + 1.38, z], [x + k * .25, y + .86, z + .05], .05, .035, 5)
  m.look({ col: skin, rough: .45, age: .1 }); m.lathe(x, y + 1.45, z, [[.05, 0], [.05, .06], [.09, .14], [.1, .22], [.06, .31], [0, .33]], 7)
}
const inside = (m: Mesher, k: Look, l: number, r: number, y0: number, y1: number, d: number) => {
  m.look(k).quad([l, y0, -d], [r, y0, -d], [r, y1, -d], [l, y1, -d]); m.quad([l, y0, 0], [l, y0, -d], [l, y1, -d], [l, y1, 0]); m.quad([r, y0, -d], [r, y0, 0], [r, y1, 0], [r, y1, -d]); m.quad([l, y1, -d], [r, y1, -d], [r, y1, 0], [l, y1, 0])
  m.look({ ...L.step, col: 0x5a564f }).quad([l, y0, 0], [r, y0, 0], [r, y0, -d], [l, y0, -d])
}
/** Shelves on the back wall, each with a row of goods as flat fronts. */
function shelves(m: Mesher, l: number, r: number, y0: number, y1: number, z: number, seed: number, C: readonly number[], rows: number, each: number) {
  const H = (y1 - y0) / rows, n = Math.max(2, Math.floor((r - l) / each)), w = (r - l) / n
  for (let j = 0; j < rows; j++) { m.look({ col: 0x8d8a82, rough: .6 }).box((l + r) / 2, y0 + H * j, z, r - l, .03, .3, 'nb')
    for (let i = 0; i < n; i++) { const q = R(seed + j * 31 + i * 7.3); if (q < .12) continue; m.look({ col: C[Math.floor(q * 997) % C.length], rough: .75, age: .15 }); const h = H * (.5 + q * .35), x = l + w * i + .02; m.quad([x, y0 + H * j + .03, z + .1], [x + w - .04, y0 + H * j + .03, z + .1], [x + w - .04, y0 + H * j + h, z + .1], [x, y0 + H * j + h, z + .1]) } }
}
/** One open shop between l and r, H high. */
export function shop(m: Mesher, t: Trade, l: number, r: number, H: number, seed: number) {
  const w = r - l, y = .18, d = DEEP, pale = { wear: 0x5d574e, phone: 0x868d90, shoes: 0x6b675f, works: 0x413d37, food: 0x69624f, gold: 0x7d6a48, any: 0x57534c }[t]
  inside(m, { col: pale, rough: .85, age: .4 }, l, r, y, H, d)
  // tube lights: lit by day as well, as in the photos
  m.look({ col: 0xf4f6f2, rough: .4, glow: .9 }); for (let i = 0; i < Math.max(1, Math.round(w / 2.4)); i++) m.box(l + w * (i + .5) / Math.max(1, Math.round(w / 2.4)), H - .1, -d * .45, .9, .05, .06, 't')
  if (t === 'wear') {
    shelves(m, l + .1, r - .1, .9, H - .35, -d + .2, seed, CLOTH, 6, .21)
    for (const s of [l + .28, r - .28]) { m.look(L.steel).bar([s, H - .6, -d + .4], [s, H - .6, -.25], .015, .015, 4); for (let j = 0; j < 7; j++) { m.look({ col: CLOTH[Math.floor(R(seed + j * 3 + s) * 97) % 10], rough: .9 }); m.box(s, H - 1.6 - R(seed + j) * .3, -d + .6 + j * .27, .42, .95 + R(seed + j) * .3, .07, 'tb') } }
    const n = Math.min(3, Math.floor(w / 1.5)); for (let i = 0; i < n; i++) dummy(m, l + w * (i + .5) / n + (n === 1 ? w * .25 : 0), y, .1, seed + i * 11)
    m.look(L.steel).bar([l + .1, H - .25, .3], [r - .1, H - .25, .3], .015, .015, 4); for (let j = 0; j < Math.floor(w / .34); j++) { const q = R(seed + j * 5.7); if (q < .35) continue; m.look({ col: CLOTH[Math.floor(q * 997) % 10], rough: .9, age: .2 }); m.box(l + .3 + j * .33, H - .95 - q * .25, .3, .26, .65 + q * .25, .05, 'tb') }
  } else if (t === 'phone') {
    m.look({ col: 0xe9eef0, rough: .4, glow: .35 }).box((l + r) / 2, 1.3, -d + .06, w - .3, H - 1.6, .06, 'nb'); shelves(m, l + .3, r - .3, 1.35, H - .4, -d + .22, seed, [0x2d5a94, 0x1d1f23, 0xe8e6e0, 0x8a3fa0, 0x2f8a5a], 3, .26)
    m.look({ col: 0xdadfe0, rough: .3 }).box((l + r) / 2, y, -.75, w - .9, .95, .5, 'b'); m.look({ col: [0x1b4fa0, 0x3a2a78, 0x0d7a4a][seed % 3], rough: .5, glow: .1 }).box((l + r) / 2, y + .1, -.49, w - 1, .7, .03, 'nb')
  } else if (t === 'shoes') { for (const [a, b] of [[l + .1, r - .1]] as const) shelves(m, a, b, .7, H - .3, -d + .2, seed, BOXES, 7, .2); m.look({ col: 0x7a2f2c, rough: .8 }).box((l + r) / 2, y, -1.2, Math.min(1.8, w * .5), .42, .45, 'b'); shelves(m, l + .15, l + 1.1, .25, 1.5, -.35, seed + 5, BOXES, 4, .3) }
  else if (t === 'works') {
    shelves(m, l + .1, r - .1, .3, H - .3, -d + .2, seed, BOXES, 7, .24); for (let i = 0; i < Math.floor(w / .7); i++) { const q = R(seed + i * 3.3); if (q < .3) continue; m.look({ col: q < .6 ? 0xd9d6cd : BOXES[Math.floor(q * 997) % 8], rough: .7, age: .3 }); if (q < .6) for (let j = 0; j < 2 + Math.floor(q * 4); j++) m.lathe(l + .4 + i * .7, y + j * .36, .02, [[.15, 0], [.17, .34], [.16, .36], [0, .36]], 9); else m.box(l + .4 + i * .7, y, -.1, .5, .5 + q * .7, .4, 'b') }
  } else if (t === 'food') {
    m.look({ col: 0xb9bcbd, rough: .35, metal: .5 }).box((l + r) / 2, y, -.35, w - .8, .92, .55, 'b'); for (let i = 0; i < Math.floor(w / .34); i++) { const q = R(seed + i * 9.1); if (q < .3) continue; m.look({ col: [0xc98a2c, 0xa3401f, 0xe0d8b8, 0x7f8f3a, 0xd0b060][Math.floor(q * 97) % 5], rough: .25 }); m.lathe(l + .55 + i * .32, y + .92, -.3, [[.1, 0], [.11, .2], [.07, .25], [.07, .29], [0, .3]], 7) }
    shelves(m, l + .3, r - .3, 1.4, H - .4, -d + .2, seed, [0xc0392b, 0xe0a030, 0x2f7a50, 0xe8e2d0, 0x2d5a94], 3, .22)
  } else if (t === 'gold') { m.look({ col: 0xd8b568, rough: .5, glow: .3 }).box((l + r) / 2, 1.1, -d + .06, w - .4, H - 1.5, .06, 'nb'); m.look({ col: 0x5a3322, rough: .4 }).box((l + r) / 2, y, -1, w - 1.2, .95, .5, 'b'); m.glass(GLASS.clear[0], .12, .9, seed, { rooms: ROOMS.shop, spandrel: 0, joints: 2 }); m.quad([l, y, -.06], [r, y, -.06], [r, H, -.06], [l, H, -.06], 0, 0, Math.max(2, Math.round(w / 1.3)), 1) }
  else { shelves(m, l + .2, r - .2, 1, H - .4, -d + .2, seed, BOXES, 5, .26); m.look({ col: 0x6d5136, rough: .7 }).box((l + r) / 2, y, -1.2, w * .5, .78, .6, 'b') }
}
