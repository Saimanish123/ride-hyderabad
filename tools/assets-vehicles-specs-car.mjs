// The player's hatchback: built from the same primitives as the other machines (no scraped source),
// in the node names src/bike/load.ts agrees with: body, steer, wheel_f, wheel_r. The front wheels sit
// under `steer` (they turn about a raked axis) and spin in their own node, both wheels of an axle
// together, for the axle line is one straight line. Run: node tools/assets-vehicles-build-car.mjs
import * as L from './assets-vehicles-lib.mjs'
const { C, V, M, col, rbox, lathe, tube, fan, xform, xf, both, box, mesh } = L
const g3 = v => +v.toFixed(3), P3 = v => ({ x: g3(v[0]), y: g3(v[1]), z: g3(v[2]) })

const W = { R: .275, track: .66, w: .17, zf: -1.16, zr: 1.30 }

export default {
  player_car: {
    player: true, kind: 'hatch', paint: ['#c2c8cc', '#26424f', '#7a1616', '#1c2a33'],
    src: [{ uid: 'primitives', changes: 'A small hatchback drawn from boxes, lathes and wheels of the kit: shell, cabin, glass, bumpers, lamps, plates, seats, handwheel and mirrors, split into the moving nodes the rider model agrees with.' }],
    async build() {
      const body = [], steer = [], wf = [], wr = []
      // shell: floor pan, lower body, cabin, roof
      body.push(rbox([0, .34, .12], [1.5, .3, 3.4], C.dark, .06))
      body.push(rbox([0, .56, .1], [1.56, .5, 3.52], C.paint, .1))
      body.push(rbox([0, .99, .28], [1.5, .5, 2.16], C.paint, .12))
      body.push(rbox([0, 1.245, .28], [1.44, .06, 2.0], C.paint, .06))
      // glass: windscreen, rear window, two sides
      body.push(xform(rbox([0, 0, 0], [1.4, .46, .05], C.glass, .01), M.mul(M.t(0, .99, -.6), M.rx(.5))))
      body.push(xform(rbox([0, 0, 0], [1.36, .42, .05], C.glass, .01), M.mul(M.t(0, 1.0, 1.3), M.rx(-.55))))
      body.push(rbox([-.745, 1.0, .3], [.05, .36, 1.86], C.glass, .01), rbox([.745, 1.0, .3], [.05, .36, 1.86], C.glass, .01))
      // pillars
      body.push(rbox([-.72, .78, -.52], [.07, .5, .1], C.paint, .02), rbox([.72, .78, -.52], [.07, .5, .1], C.paint, .02), rbox([-.72, .78, 1.34], [.07, .5, .1], C.paint, .02), rbox([.72, .78, 1.34], [.07, .5, .1], C.paint, .02))
      // bumpers, skirt, grille
      body.push(rbox([0, .42, -1.74], [1.58, .24, .18], C.dark, .05), rbox([0, .42, 1.98], [1.58, .24, .18], C.dark, .05), rbox([0, .3, .1], [1.62, .12, 3.2], C.dark, .04))
      body.push(rbox([0, .68, -1.68], [1.0, .14, .05], C.dark, .02))
      // lamps and plates
      body.push(rbox([-.52, .7, -1.72], [.3, .13, .05], C.head, .02), rbox([.52, .7, -1.72], [.3, .13, .05], C.head, .02))
      body.push(rbox([-.55, .76, 1.98], [.32, .15, .05], C.tail, .02), rbox([.55, .76, 1.98], [.32, .15, .05], C.tail, .02))
      body.push(rbox([-.78, .62, -1.7], [.05, .09, .06], C.ind, .01), rbox([.78, .62, -1.7], [.05, .09, .06], C.ind, .01), rbox([-.79, .7, 1.96], [.05, .09, .06], C.ind, .01), rbox([.79, .7, 1.96], [.05, .09, .06], C.ind, .01))
      body.push(rbox([0, .55, -1.77], [.34, .13, .015], C.plateY, .005), rbox([0, .6, 1.99], [.34, .13, .015], C.plateW, .005))
      // mirrors
      body.push(rbox([-.82, .95, -.5], [.12, .09, .07], C.paint, .02), rbox([.82, .95, -.5], [.12, .09, .07], C.paint, .02))
      // interior: floor, seats, dash, handwheel, gear
      body.push(rbox([0, .42, .25], [1.34, .05, 1.9], C.dark, .02))
      body.push(rbox([-.38, .62, .42], [.44, .12, .5], C.seat, .05), rbox([-.38, .82, .58], [.44, .5, .12], C.seat, .05))
      body.push(rbox([.38, .62, .42], [.44, .12, .5], C.seat, .05), rbox([.38, .82, .58], [.44, .5, .12], C.seat, .05))
      body.push(rbox([.36, .82, -.5], [1.0, .1, .3], C.dark, .03))
      body.push(xform(lathe([[.09, 0], [.15, 0], [.15, .035], [.09, .035]], 22, C.dark), M.mul(M.t(.36, .88, -.38), M.rx(1.15))))
      body.push(xform(tube([[0, 0, 0], [0, -.08, .05]], .016, C.dark, 6), M.t(.36, .8, -.34)))
      // the front axle turns about a raked axis at its middle; the handwheel stays where it is
      steer.push(rbox([0, W.R, W.zf], [W.track * 2 + .1, .06, .07], C.dark, .02))
      // wheels: both of an axle in one node, for the axle is one line
      for (const s of [-1, 1]) { const w = L.wheels([{ x: s * W.track, y: W.R, z: W.zf }], { r: W.R, w: W.w, rimC: C.alu }, 0); wf.push(...w); const r = L.wheels([{ x: s * W.track, y: W.R, z: W.zr }], { r: W.R, w: W.w, rimC: C.alu }, 0); wr.push(...r) }
      const nodes = [
        { name: 'body', parts: body, t: [0, 0, 0], max: 9000 },
        { name: 'steer', parts: steer, t: [0, W.R, W.zf], axis: V.norm([0, .3, 1]), max: 900 },
        { name: 'wheel_f', parts: wf, t: [0, W.R, W.zf], parent: 'steer', max: 2600 },
        { name: 'wheel_r', parts: wr, t: [0, W.R, W.zr], max: 2600 },
      ]
      const rd = { seat: P3([.36, .6, .32]), gripL: P3([.22, .88, -.38]), gripR: P3([.5, .88, -.38]), pegL: P3([.2, .3, -.42]), pegR: P3([.52, .3, -.42]) }
      return { nodes, wheels: [{ x: -W.track, y: W.R, z: W.zf, r: W.R }, { x: W.track, y: W.R, z: W.zf, r: W.R }, { x: -W.track, y: W.R, z: W.zr, r: W.R }, { x: W.track, y: W.R, z: W.zr, r: W.R }], rider: rd, seats: [{ ...rd.seat, role: 'driver' }], lights: L.lamps(L.merge(nodes.flatMap(n => n.parts))), plate: { rear: { x: 0, y: .6, z: 1.99, w: .34, h: .13 }, colour: 'white' } }
    },
  },
}
