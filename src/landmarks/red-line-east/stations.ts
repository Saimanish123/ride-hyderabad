import type { Mesher } from '../../core/mesh'
import { STOPS, RED_EAST, type Stop } from '../../areas/dilsukhnagar/transit'
import { across, sign, word } from '../metro-stations/boards'
import { adBoard, end, endWall, type EndHole } from '../metro-stations/ends'
import { farArm } from '../metro-stations/far'
import { bx, LOOK, p3 } from '../metro-stations/shape'
import { even, run } from '../metro-stations/access'
import type { Spec } from '../metro-stations/spec'
import type { Station } from '../metro-stations/station'
import { arm, armSolid, door, entrance, type Arm } from '../metro-stations/street'
import { typical } from '../metro-stations/walls'
import { NAMES } from './names'
/**
 * The three stations of the Red Line. Facts and guesses: docs/research/areas/dilsukhnagar.md.
 * Known: place, length and width of the boxes (OpenStreetMap), and where six of the stairs stand (their roofs in the outlines taken from satellite pictures).
 * guess: the measures of the body. It is the kit measured at the Blue Line's stations, which the same company built in the same years. A photo of 2018 shows the same body at Dilsukhnagar: the curved roof,
 * plain walls with rows of small square windows, the belly over the road.
 * Seen: the eastern end of Musarambagh (Mapillary, Poorna06, 20 October 2024: 1604103753838274), the western end of Dilsukhnagar (baddu, 10 November 2018: 802605707326307), an end wall, gate A and the platforms of
 * Chaitanyapuri (Commons, Adbh266 2022, Rajasekhar1961 2022, Rupturestriker 2023). guess: which end of Chaitanyapuri is the pictured one, so both carry it; the western end of Musarambagh, like its eastern one; which stair is
 * B, C or D; that the platforms of the other two look like those of Chaitanyapuri.
 */
const NAVY = { col: 0x2d3350, rough: 0.45, age: 0.15 }, SHEET = { tex: LOOK.sheet.tex, col: 0xc9cdcb, rough: 0.6, metal: 0.2, age: 0.45 }
/** A stair: side of the line (-1 north, 1 south), its cheeks in metres from the line, head and foot in metres along the station from its middle. */
type Way = readonly [k: 1 | -1, v0: number, v1: number, head: number, foot: number, flights: number]
export const WAYS: Record<Stop['id'], readonly Way[]> = {
  // Outlines, along and across: 43.8 to 74.8 at 15.6 to 20.5 north; -46.4 to -28.6 at 11.5 to 19.4 north; 44.0 to 69.2 at 16.4 to 20.4 south; -57.1 to -44.3 at 16.2 to 20.9 south. guess: the two short ones go on
  // as far as a stair of this height needs, for the pictures show only part of their roofs.
  musarambagh: [[-1, 15.9, 20.1, 47, 74.8, 3], [-1, 13.6, 17.6, -43.2, -22.5, 2], [1, 16.5, 20.3, 47.2, 69.2, 2], [1, 16.6, 20.5, -47.5, -68, 2]],
  // The north-western stair: two outlines, -96 to -69 and -68 to -57 at 13 to 18 (21) north, and street photos of 14 July 2025 (Mapillary 1439004724102467, 1096470162334632). The other three are in the photos of
  // 2025 and 2026 without an outline: sides, directions and where they end against the houses behind them, +-3 m. guess: how far they stand from the road.
  dilsukhnagar: [[-1, 12.7, 16.3, 45.8, 18, 2], [-1, 13.2, 17.4, -59, -92, 3], [1, 15.8, 19.4, 42.2, 71, 2], [1, 13.7, 17.1, -42.2, -66, 2]],
  // Outlines: 34.6 to 65.5 at 12.1 to 16.5 south; -45.6 to -26.7 at 11.6 to 17.1 south. guess: the northern two, mirrored; that there are four ways out, A to D, stands on the signs inside.
  chaitanyapuri: [[1, 12.4, 16.4, 37.8, 65.5, 3], [1, 12.4, 16.4, -42.4, -22.5, 2], [-1, 12.4, 16.4, 37.8, 65.5, 3], [-1, 12.4, 16.4, -42.4, -22.5, 2]],
}
/** Board under the eave of each platform, facing the track. */
const hung = (id: Stop['id']) => (S: Spec) => (m: Mesher) => {
  const s = (S.hall[0] + S.hall[1]) / 2 - 9, te = NAMES[`${id}_te`], en = NAMES[`${id}_en`]
  for (const k of [1, -1]) { m.look({ col: 0xe9e6dd, glow: 0.45, rough: 0.5, age: 0.15 }); bx(m, k, s - 1.75, s + 1.75, 9.02, 9.2, 2.42, 3.04); m.look(LOOK.steel); for (const d of [-0.95, 0.95]) bx(m, k, s + d - 0.03, s + d + 0.03, 9.08, 9.14, 3.04, 3.4, 'tb')
    m.push().move(k * 9.015, 2.42, -s).turn(k > 0 ? 90 : 270); m.look(NAVY); word(m, te, -1.55, 0.36, 0, 0.21, 0.004, 'front'); word(m, en, -1.55, 0.12, 0, 0.19, 0.004, 'front'); m.pop() }
}
/** The eastern end at Dilsukhnagar, from the photo of 2018. Read off with the box itself as the measure (20 m wide, wall 7.5 m high; both give 42 pixels a metre), +-0.4 m: six small square windows on the north
 * half, a wide opening on the south half, and a tower on the northern corner that stands 2.6 m over the platform with two windows more. guess: that the wide opening goes on behind the pier that hides its
 * middle, and that the tower is 3 m deep. No picture shows the other five ends: they stay plain. */
const small = (v: number, h: number): EndHole => [v - 0.3, v + 0.3, h - 0.3, h + 0.3, 'dark']
const EAST: { left: EndHole[]; right: EndHole[] } = { left: [[2.1, 9.6, -5.5, -3.9, 'dark']], right: [...[2.5, 3.7, 4.9, 7, 8.2].map(v => small(v, -4.85)), [8.5, 9.25, -3.2, -2.8, 'dark']] }
const TOWER = { v0: 5.5, v1: 10, deep: 3, high: 2.6 }
const tower = (windows: boolean) => (S: Spec) => (m: Mesher) => {
  const s = S.f.L / 2, L = S.wall ?? LOOK.wall, { v0, v1, deep, high } = TOWER
  m.look(L); bx(m, -1, s - deep, s, v0, v1, 0, high, windows ? 'zb' : 'b'); if (windows) endWall(m, s, 1, -v1, -v0, 0, high, [small(-8.3, 1.8), small(-6.5, 1.8)], L)
}
/** Two bays of the ticket hall behind a rail, a cream post between them, as at Musarambagh; two dark openings under the name, as at Dilsukhnagar. */
const BAYS: EndHole[] = [[1.7, 5.4, -6.55, -3.8, 'open'], [5.85, 9.5, -6.55, -3.8, 'open']], PAIR: EndHole[] = [[2.2, 5.5, -5.9, -4, 'dark'], [6, 9.4, -5.9, -4, 'dark']], ROW: EndHole[] = [...[2.5, 3.7, 4.9, 7, 8.2].map(v => small(v, -4.85)), ...[7, 8.2, 9.2].map(v => small(v, -6.1))]
/** Which end wall is which: from the outside, left and right. */
const ENDS: Record<Stop['id'], Record<-1 | 1, { left: EndHole[]; right: EndHole[]; name: boolean; board: boolean }>> = {
  musarambagh: { [-1]: { left: [], right: BAYS, name: true, board: true }, 1: { left: [], right: BAYS, name: true, board: true } },
  dilsukhnagar: { [-1]: { left: PAIR, right: ROW, name: true, board: false }, 1: { ...EAST, name: false, board: false } },
  chaitanyapuri: { [-1]: { left: ROW, right: ROW, name: true, board: false }, 1: { left: ROW, right: ROW, name: true, board: false } },
}
/** The name in dark blue letters on the wall beside the girder, Telugu over English, with a plain round plate before it. */
const LETTERS = { col: 0x27478c, rough: 0.4, age: 0.15 }
const plate = (m: Mesher, x: number, y: number, r: number) => { const fan = (R: number, z: number, col: number) => { m.look({ col, rough: 0.4, age: 0.1 }); const c = m.v(x, y, z, 0, 0, 1, 0, 0), at = (i: number) => m.v(x + Math.cos(i / 24 * Math.PI * 2) * R, y + Math.sin(i / 24 * Math.PI * 2) * R, z, 0, 0, 1, 0, 0); for (let i = 0; i < 24; i++) m.tri(c, at(i), at(i + 1)) }
  fan(r, 0.05, 0x27478c); fan(r * 0.8, 0.06, 0xe4e7e6); for (const [a, col] of [[100, 0xc23a34], [220, 0x2f6fb8], [340, 0x3a9a4c]] as const) { m.look({ col, rough: 0.4, age: 0.1 }); const c = Math.cos(a * Math.PI / 180), n = Math.sin(a * Math.PI / 180), w = r * 0.13, q = r * 0.62; m.quad([x + n * w, y - c * w, 0.07], [x + c * q + n * w, y + n * q - c * w, 0.07], [x + c * q - n * w, y + n * q + c * w, 0.07], [x - n * w, y + c * w, 0.07]) } }
const nameWall = (id: Stop['id'], dir: 1 | -1, part: 'front' | 'sides') => (S: Spec) => (m: Mesher) => across(m, dir * (S.f.L / 2 + 0.01), dir, dir * 7.32, 0, () => {
  const te = NAMES[`${id}_te`], en = NAMES[`${id}_en`], E = Math.min(0.62, 3950 / en.w); m.look(LETTERS); word(m, te, -1.6, -1.35, 0, 0.68, 0.08, part); word(m, en, -1.6, -2.3, 0, E, 0.08, part); if (part === 'front') plate(m, -2.18, -1.05, 0.4) })
/** Before a stair: the letter of the gate on a white plate with three stripes, a strip of chequered tiles, a middle rail, a blue bin. Gate A at Chaitanyapuri, photo of 10 December 2023. */
const gate = (A: Arm, letter: string) => (S: Spec) => (m: Mesher) => {
  const F = A.F, w = F.way, d = Math.sign(w[w.length - 1][0] - w[0][0]) as 1 | -1, P = run(S, F), e = P[P.length - 1], c = (F.v0 + F.v1) / 2, W = F.v1 - F.v0, top = (F.flat ? P[P.length - 2][1] : e[1]) + 2.75
  across(m, e[0] + d * 0.64, d, F.k * c, 0, () => { const x = -d * F.k * 0 + W / 2 - 0.1; sign(m, x, top - 0.62, 0.02, 0.62, 0.62, [[letter, 0.42]], 0xf0f1ee, 0x1b2a52, 0.3, false); for (const [i, col] of [0xc23a34, 0x3a9a4c, 0x2f6fb8].entries()) { m.look({ col, rough: 0.5, glow: 0.2, age: 0.1 }); m.box(x + 0.37 + i * 0.1, top - 0.62, 0.02, 0.1, 0.62, 0.12, '') } })
  const n = Math.round(W / 0.45), t = W / n; for (let i = 0; i < (Math.abs(e[0]) > 85 ? 2 : 5); i++) for (let j = 0; j < n; j++) { const a = e[0] + d * (0.35 + i * 0.45), b = a + d * 0.45, v = F.v0 + j * t, y = (s: number, q: number) => S.f.low(s, F.k * q) + 0.025, q = [p3(a, F.k * v, y(a, v)), p3(b, F.k * v, y(b, v)), p3(b, F.k * (v + t), y(b, v + t)), p3(a, F.k * (v + t), y(a, v + t))]; m.look({ tex: 6, col: [0x8c3b30, 0x8b8d8c, 0xb7a98a][(i + j) % 3], rough: 0.8, age: 0.6 }); const f = d * F.k > 0 ? q : [q[1], q[0], q[3], q[2]]; m.quad(f[0], f[1], f[2], f[3]) }
  m.look(LOOK.rail); for (let i = 0; i + 1 < P.length; i++) for (const h of [0.55, 0.95]) m.bar(p3(P[i][0], F.k * c, P[i][1] + h), p3(P[i + 1][0], F.k * c, P[i + 1][1] + h), 0.022, 0.022, 5); for (const q of P) m.bar(p3(q[0], F.k * c, q[1]), p3(q[0], F.k * c, q[1] + 0.95), 0.025, 0.025, 5)
  const s = e[0] - d * 0.2, v = F.k * (F.v1 + 0.4), g = S.f.low(s, v); m.look({ col: 0x2a62a8, rough: 0.5, age: 0.4 }); bx(m, F.k, s - 0.2, s + 0.2, F.v1 + 0.2, F.v1 + 0.6, g, g + 0.8, 'b')
}
/** Platforms as at Chaitanyapuri: the name on yellow boards in red frames that stand on two posts, the lift in a red case with a yellow band. */
const platforms = (id: Stop['id']) => (S: Spec) => (m: Mesher) => {
  const te = NAMES[`${id}_te`], en = NAMES[`${id}_en`], mid = (S.hall[0] + S.hall[1]) / 2, H = S.f.L / 2, RED = { col: 0xa8261f, rough: 0.5, age: 0.2 }
  for (const k of [1, -1]) {
    for (const s of [-H * 0.55, H * 0.55]) { m.look(LOOK.steelDark); for (const o of [-1.25, 1.25]) bx(m, k, s + o - 0.04, s + o + 0.04, 9.3, 9.38, 0, 2.35, 'b'); m.look(RED); bx(m, k, s - 1.4, s + 1.4, 9.26, 9.4, 1.4, 2.4); m.look({ col: 0xf0bd22, rough: 0.5, glow: 0.12, age: 0.15 }); bx(m, k, s - 1.32, s + 1.32, 9.24, 9.42, 1.48, 2.32)
      m.push().move(k * 9.235, 1.48, -s).turn(k > 0 ? 270 : 90); m.look({ col: 0x1c1d20, rough: 0.5, age: 0 }); word(m, te, -1.15, 0.47, 0, Math.min(0.3, 2300 / te.w), 0.006, 'front'); word(m, en, -1.15, 0.16, 0, Math.min(0.3, 2300 / en.w), 0.006, 'front'); m.pop() }
    const s = mid + 5; m.look(RED); bx(m, k, s - 1.42, s + 1.42, 6.16, 8.84, 0.02, 3.06, 'b'); m.look({ col: 0xf0bd22, rough: 0.5, age: 0.2 }); bx(m, k, s - 1.45, s + 1.45, 6.13, 8.87, 1.9, 2.12); m.look(LOOK.black); for (const o of [-1.44, 1.42]) bx(m, k, s + o, s + o + 0.02, 6.95, 8.05, 0.02, 2.15)
  }
}
/** Grey concrete of the stairs at Dilsukhnagar, unpainted in the photos of 2025, beside the cream box. */
const BARE = { ...LOOK.concrete, col: 0x8f8c86 }
const bare = (d: (S: Spec) => (m: Mesher) => void) => (S: Spec) => d({ ...S, wall: BARE })
function station(q: Stop): Station {
  const H = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]) / 2, words = q.name.toUpperCase() + ' METRO STATION'
  const ARMS: Arm[] = WAYS[q.id].map(([k, v0, v1, head, foot, n]) => ({ board: words, F: { k, v0, v1, way: even(head, foot, n), roof: 'bent', sheet: SHEET } })), of = (k: number) => ARMS.filter(a => a.F.k === k).map(door)
  // The hall lies open between the doors to the stairs.
  const D = ARMS.map(door), HALL: [number, number] = [Math.max(-H + 33, ...D.filter(d => d[1] < 0).map(d => d[1] + 0.6)), Math.min(H - 33, ...D.filter(d => d[0] > 0).map(d => d[0] - 0.6))]
  const seen = q.id === 'dilsukhnagar'
  return {
    site: { id: 'metro-' + q.id, name: q.name + ' metro station', a: q.a, b: q.b, platform: q.platform, line: RED_EAST }, ways: ARMS.map(a => a.F), drains: [[-H + 16, H - 16], [-H + 16, H - 16]],
    spec: f => ({ f, bays: 24, hall: HALL, sides: [typical(H, HALL, of(-1)), typical(H, HALL, of(1))] }),
    near: [...([-1, 1] as const).flatMap((dir): ((S: Spec) => (m: Mesher) => void)[] => { const E = ENDS[q.id][dir]; return [S => end(S, { dir, left: E.left, right: E.right }), ...(E.name ? [nameWall(q.id, dir, 'front')] : []), ...(E.board ? [(S: Spec) => adBoard(S, dir, dir * 5.2, 9.4, -7.35, -4.35, 5)] : [])] }), platforms(q.id), ...(seen ? [tower(true)] : []), ...ARMS.flatMap(arm).map(d => seen ? bare(d) : d)],
    close: [hung(q.id), ...ARMS.map(entrance), ...ARMS.map((A, i) => gate(A, 'ABCD'[i])), ...([-1, 1] as const).flatMap(dir => ENDS[q.id][dir].name ? [nameWall(q.id, dir, 'sides')] : [])],
    far: [S => m => { for (const A of ARMS) { farArm(S, A.F)(m); const [a, b] = door(A); m.look(S.wall ?? LOOK.wall); bx(m, A.F.k, a, b, 9.9, A.F.v1, -8.2, -6.35, 'i') } }, ...(seen ? [tower(false)] : [])],
    solids(S, s) { for (const A of ARMS) armSolid(S, s, A) },
  }
}
export const STATIONS: readonly Station[] = STOPS.map(station)
