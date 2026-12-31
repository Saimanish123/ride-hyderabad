// Prints where the game asks the rider to stop for a customer in Miyapur, [[x, z], ...], so that no stall is put there. Uses the game's own code on the roads of this area.
import { readFileSync } from 'node:fs'
const at = p => new URL('../../' + p, import.meta.url), src = p => import(at('src/' + p).href), json = p => JSON.parse(readFileSync(at(p), 'utf8'))
const { RoadGraph } = await src('core/roads.ts'), { Atlas } = await src('game/atlas.ts'), { Router } = await src('game/route.ts')
const roads = new RoadGraph(); roads.load(json('public/world/areas/miyapur/roads.json'))
const mine = new Set(json('src/areas/miyapur/places.json').map(p => p.id)), halts = Atlas.of(roads, new Router(roads)).halts
console.log(JSON.stringify([...halts].filter(([id]) => mine.has(id)).map(([, h]) => [+h.mx.toFixed(2), +h.mz.toFixed(2)])))
