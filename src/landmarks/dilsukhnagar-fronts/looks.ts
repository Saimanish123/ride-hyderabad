import { type Look } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Kind } from './facts'
// Colours are read off the photos by eye, in daylight. guess: roughness and age.
export const WALL: Record<Kind, Look> = {
  ash: { tex: TEX.acp_panel, col: 0x8f928f, rough: .7, age: .95 },
  white: { tex: TEX.plaster_stained, col: 0xaaa79c, rough: .9, age: .95 }, grey: { tex: TEX.plaster_stained, col: 0x858682, rough: .92, age: .95 }, dark: { tex: TEX.acp_panel, col: 0x35383b, rough: .4, age: .3 }, steel: { tex: TEX.acp_panel, col: 0x74777a, rough: .5, metal: .1, age: .75 },
  cream: { tex: TEX.plaster_stained, col: 0xafa48c, rough: .92, age: .95 }, old: { tex: TEX.plaster_old, col: 0x8f8674, rough: .94, age: 1 }, gold: { tex: TEX.plaster_stained, col: 0x9a7f58, rough: .92, age: .95 }, pink: { tex: TEX.plaster_stained, col: 0xa3807d, rough: .9, age: .9 },
  magenta: { tex: TEX.acp_panel, col: 0x9c2560, rough: .5, age: .4 }, brown: { tex: TEX.acp_panel, col: 0x5f4c40, rough: .5, age: .35 }, red: { tex: TEX.plaster_clean, col: 0x97382f, rough: .75, age: .45 }, maroon: { tex: TEX.acp_panel, col: 0x5e1a2c, rough: .4, age: .25 }, yellow: { tex: TEX.plaster_clean, col: 0xc2a552, rough: .85, age: .5 },
  orange: { tex: TEX.acp_panel, col: 0xa8804c, rough: .5, age: .35 }, slats: { tex: TEX.acp_panel, col: 0x75665a, rough: .55, age: .3 }, blue: { tex: TEX.corrugated, col: 0x2f4f78, rough: .6, age: .65 }, teal: { tex: TEX.acp_panel, col: 0x3a8c8a, rough: .45, age: .3 },
  charcoal: { tex: TEX.acp_panel, col: 0x26282b, rough: .4, age: .25 }, brick: { tex: TEX.brick, col: 0x7d5a48, rough: .85, age: .45 }, concrete: { tex: TEX.concrete, col: 0x9a968d, rough: .92, age: .6 },
}
export const L = {
  void: { col: 0x17191c, rough: .85, age: .1 }, deep: { col: 0x2a2826, rough: .9, age: .2 }, roof: { tex: TEX.concrete, rough: .95, age: .9 }, shut: { tex: TEX.shutter, rough: .55, metal: .25, age: .6 }, steel: { tex: TEX.galvanised, col: 0x8d9296, rough: .5, metal: .5, age: .5 },
  frame: { col: 0x45484b, rough: .5, metal: .3, age: .3 }, white: { col: 0xe6e4dc, rough: .6, age: .3 }, ledge: { tex: TEX.concrete, col: 0xa29d92, rough: .9, age: .8 }, step: { tex: TEX.granite_clad, col: 0x6d7073, rough: .4, age: .5 }, rust: { col: 0x6b5a50, rough: .8, metal: .2, age: .6 },
  tank: { col: 0x1d1f22, rough: .7, age: .5 }, unit: { col: 0xd2d2cc, rough: .6, age: .5 }, pipe: { col: 0xb9bab4, rough: .6, age: .6 }, tin: { tex: TEX.corrugated, col: 0x8f9698, rough: .6, metal: .3, age: .7 }, granite: { tex: TEX.granite_clad, col: 0x1c1d20, rough: .2, age: .2 },
  bronze: { col: 0x5b4327, rough: .35, metal: .7, age: .35 }, gold: { col: 0xc79a2e, rough: .28, metal: .75, age: .15 }, stone: { tex: TEX.stone_rubble, col: 0x8d877a, rough: .92, age: .8 }, ashlar: { tex: TEX.plaster_old, col: 0x8b877d, rough: .93, age: .9 }, bamboo: { col: 0x8a744c, rough: .85, age: .5 },
} satisfies Record<string, Look>
export const hex = (c: string) => parseInt(c.slice(1), 16)
