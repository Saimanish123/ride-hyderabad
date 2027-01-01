export type P2 = readonly [number, number]
/**
 * The shops on the south side of NH 65 west of Dilsukhnagar station, from Venkatadri Theatre Lane to Gaddiannaram X Road.
 * Outlines: OpenStreetMap (ODbL), as built by pipeline/dilsukhnagar/buildings.py. Everything on the fronts is measured in one picture, the panorama of 16 May 2015 by DASNS143
 * (Wikimedia Commons, WP_20150516_14_13_03_Panorama.jpg, CC BY-SA 4.0): the camera was solved from eight corners of the houses (they fit within 2 degrees), heights from the street, the viaduct and the
 * horizon, +-1.5 m. Names of today: OpenStreetMap. More: docs/research/areas/dilsukhnagar.md.
 */
export interface House { /** as in buildings/all.json */ ring: readonly P2[]; /** street level there */ y: number; /** front from its east to its west end, so left to right for who looks at it */ from: P2; to: P2; top: number }
export const HOUSES = {
  jc: { ring: [[14853, 7756.4], [14864.5, 7757], [14866.8, 7712.3], [14855.3, 7711.7]], y: -67.26, from: [14866.8, 7712.3], to: [14855.3, 7711.7], top: 18.4 },
  saree: { ring: [[14822.7, 7752.5], [14847.2, 7755.5], [14852.5, 7712.9], [14828, 7709.9]], y: -66.97, from: [14852.5, 7712.9], to: [14828, 7709.9], top: 18 },
  rs: { ring: [[14806.2, 7751.1], [14821.3, 7752.7], [14825.8, 7712.2], [14810.6, 7710.6]], y: -66.43, from: [14825.8, 7712.2], to: [14810.6, 7710.6], top: 19.2 },
  kamala: { ring: [[14742.3, 7731], [14756.6, 7741.2], [14784.1, 7707.2], [14761.6, 7704.2]], y: -65.72, from: [14784.1, 7707.2], to: [14761.6, 7704.2], top: 19.8 },
  siddhartha: { ring: [[14729.1, 7723.2], [14738.8, 7731.2], [14755.1, 7711.5], [14745.4, 7703.5], [14705.1, 7702], [14705.2, 7707], [14713.8, 7713.7], [14736.5, 7714.3]], y: -64.98, from: [14745.4, 7703.5], to: [14705.1, 7702], top: 15.6 },
} as const satisfies Record<string, House>
export const AT: [number, number] = [14790, 7728]
export const near = (p: P2): P2 => [p[0] - AT[0], p[1] - AT[1]]
export const long = (h: House) => Math.hypot(h.to[0] - h.from[0], h.to[1] - h.from[1])
/** World place `x` metres along a front from its east end and `z` metres out from it. */
export const before = (h: House, x: number, z: number): P2 => { const l = long(h), a = (h.to[0] - h.from[0]) / l, b = (h.to[1] - h.from[1]) / l; return [h.from[0] + a * x - b * z, h.from[1] + b * x + a * z] }
