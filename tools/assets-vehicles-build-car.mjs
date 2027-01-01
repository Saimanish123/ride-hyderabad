// Bakes the player's hatchback into public/assets/vehicles/player_car.glb and prints the fragment
// that goes into public/assets/vehicles/vehicles.json. Same shaping as bakePlayer in
// assets-vehicles.mjs, without the scraped sources: the parts are the kit's own primitives.
import * as L from './assets-vehicles-lib.mjs'
const { V, box } = L
import spec from './assets-vehicles-specs-car.mjs'
const OUT = new URL('../public/assets/vehicles/', import.meta.url).pathname
const r3 = v => +v.toFixed(3)

const id = Object.keys(spec)[0], s = spec[id]
const v = await s.build()
const all = L.merge(v.nodes.flatMap(n => n.parts)), byName = {}, roots = [], done = []
for (const n of v.nodes) { let m = L.merge(n.parts); m = L.cull(m, L.views(m, { n: 90, res: 800, minY: -1 }), { min: 1 }); m = L.simplify(m, n.max || 6000, { err: .02, nw: .4 }); done.push(...L.unmerge({ ...m, pos: m.pos.slice() }))
  const p = m.pos; for (let i = 0; i < p.length; i += 3) { p[i] -= n.t[0]; p[i + 1] -= n.t[1]; p[i + 2] -= n.t[2] }
  const par = n.parent ? v.nodes.find(q => q.name === n.parent).t : [0, 0, 0]; const node = byName[n.name] = { name: n.name, mesh: m, t: V.sub(n.t, par), children: [] }; n.parent ? byName[n.parent].children.push(node) : roots.push(node) }
const b = box([all]), bytes = await L.write(OUT + id + '.glb', roots, { paint: s.paint[0], meta: { id } })
const frag = { id, kind: s.kind, file: id + '.glb', player: true, length: r3(b.size[2]), width: r3(b.size[0]), height: r3(b.size[1]), wheelbase: r3(Math.abs(v.wheels[0].z - v.wheels[2].z)), wheels: v.wheels.map(q => ({ x: r3(q.x), y: r3(q.y), z: r3(q.z), r: r3(q.r) })), lods: [done.reduce((n, p) => n + p.idx.length / 3, 0)], paintable: true, paints: s.paint, seats: v.seats, plate: v.plate, lights: v.lights, nodes: v.nodes.map(n => ({ name: n.name, pivot: n.t.map(r3), parent: n.parent || null, ...(n.axis ? { axis: n.axis.map(r3) } : {}) })), rider: v.rider, bytes, src: s.src }
console.log(JSON.stringify(frag))
