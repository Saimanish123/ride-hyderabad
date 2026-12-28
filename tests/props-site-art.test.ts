import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { PROP0, PROPS } from '../src/core/kinds.ts'
import { Packed } from '../src/props/pack.ts'
import { RECT } from '../src/props/atlas-layout.ts'
import { sitePicture } from '../src/props/site-art.ts'
import './props-loader.mjs'
const { META } = await import('../src/props/meta.ts')
await import('../src/props/kinds/index.ts')

test('local artwork is limited to two existing masts and one shelter across both maps', () => {
  for (const miyapur of [false, true]) {
    const data = gunzipSync(readFileSync(miyapur ? 'public/miyapur/world/scatter/props.bin' : 'public/world/scatter/props.bin'))
    const pack = new Packed(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength))
    const hits: string[] = []
    for (const key of pack.tiles.keys()) for (const [id, x, , z, , , seed, , index] of pack.rows(key)) {
      const kind = PROPS[id - PROP0], pics = META[kind]?.pics
      if (!pics) continue
      // The pack can select a design by index or leave it to the seed.
      const s = Math.sin((seed + 0.37) * 127.1) * 43758.5453
      const usual = pics[(index ?? Math.floor((s - Math.floor(s)) * 997)) % pics.length]
      assert.ok(!usual.startsWith('nerv'))
      const pic = sitePicture(miyapur, kind, x, z, usual)
      if (pic === usual) continue
      hits.push(pic)
      const [, , w, h] = RECT[pic]
      assert.equal(w / h, kind === 'hoarding_uni' ? 2 : 2 / 3)
      assert.equal(sitePicture(miyapur, kind, x, z, 'film2'), 'film2')
      assert.equal(sitePicture(!miyapur, kind, x, z, usual), usual)
    }
    assert.deepEqual(hits, miyapur ? ['nervTall'] : ['nervWide', 'nervWide'])
  }
})
