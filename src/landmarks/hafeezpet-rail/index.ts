import type { Landmark } from '../index.ts'
import type { Point } from '../../areas/miyapur/geometry.ts'
import { inStation, world } from './site.ts'
import * as track from './track.ts'
import * as line from './wires.ts'
import * as train from './wagons.ts'
import * as road from './road.ts'
import * as plat from './platforms.ts'
import * as bridge from './bridges.ts'
import * as house from './houses.ts'

const X = [-3069.4, -2460, -1760, -1282.6] as const
const atWest: Point = [-2765, -4950], atMid: Point = [-2110, -4932], atEast: Point = [-1521, -4884], atStation: Point = world([20, -10]), atTrain: Point = world([130, 0]), atRoad: Point = [-2381.5, -4955]
const west: Landmark = { id: 'hafeezpet-tracks-west', name: 'Railway west of Hafeezpet', at: atWest, r: 308, reach: 300, far: track.far(atWest, X[0], X[1], 'cdas'), near: track.near(atWest, X[0], X[1], 'c')[0], parts: [...track.near(atWest, X[0], X[1], 'das'), line.masts(atWest, true), line.wires(atWest, X[0], X[1], 'cd')], solids: (s, ctx) => { track.bank(s, ctx, X[0], X[1], 'cdas'); line.mastFeet(s, ctx, true) } }
const middle: Landmark = { id: 'hafeezpet-tracks', name: 'Railway at Hafeezpet', at: atMid, r: 352, reach: 300, far: track.far(atMid, X[1], X[2], 'abcde'), near: track.near(atMid, X[1], X[2], 'a')[0], parts: track.near(atMid, X[1], X[2], 'bcde'), solids: (s, ctx) => track.bank(s, ctx, X[1], X[2], 'abcde') }
const overhead: Landmark = { id: 'hafeezpet-wires', name: 'Overhead line at Hafeezpet', at: atMid, r: 462, reach: 260, far: line.portalsFar(atMid), near: line.portals(atMid, 0, 5), parts: [line.portals(atMid, 5, 9), line.portals(atMid, 9, 13), ...[...'abcde'].map(k => line.wires(atMid, X[1], X[2], k))], solids: (s, ctx) => line.feet(s, ctx) }
const east: Landmark = { id: 'hafeezpet-tracks-east', name: 'Railway east of Hafeezpet', at: atEast, r: 242, reach: 300, far: track.far(atEast, X[2], X[3], 'abcdef'), near: track.near(atEast, X[2], X[3], 'a')[0], parts: [...track.near(atEast, X[2], X[3], 'bcdef'), line.masts(atEast, false), line.wires(atEast, X[2], X[3], 'cdf')], solids: (s, ctx) => { track.bank(s, ctx, X[2], X[3], 'abcdef'); line.mastFeet(s, ctx, false) } }
const goods: Landmark = { id: 'hafeezpet-goods-train', name: 'Goods train at Hafeezpet', at: atTrain, r: 312, reach: 160, far: train.far(atTrain), near: train.near(atTrain, 0, 7), parts: [1, 2, 3, 4, 5, 6].map(k => train.near(atTrain, k, 7)), solids: (s, ctx) => train.solids(s, ctx) }
const station: Landmark = { id: 'hafizpet-station', name: 'Hafizpet railway station', at: atStation, r: 430, reach: 260, closeReach: 60,
  far: inStation(atStation, (m, ctx) => { plat.slabs(m, ctx); plat.roofs(m, ctx, true); bridge.far(m, ctx); house.hall(m, ctx, true); house.signs(m, ctx, true); house.behind(m, ctx, true); house.old(m, ctx, true) }),
  near: inStation(atStation, (m, ctx) => plat.slabs(m, ctx)),
  parts: [plat.roofs, plat.furniture, plat.fences, bridge.hall, bridge.legs, house.hall, house.signs, house.behind, house.old].map(f => inStation(atStation, (m, ctx) => f(m, ctx))).concat([0, 1, 2, 3].map(k => inStation(atStation, (m, ctx) => bridge.stairs(m, ctx, k))), [inStation(atStation, (m, ctx) => { plat.boards(m, ctx, false); plat.boards(m, ctx, true) }), bridge.tube(atStation, true)]),
  solids: (s, ctx) => { plat.solids(s, ctx); bridge.solids(s, ctx); house.solids(s, ctx) } }
const farStation = station.far, tube = bridge.tube(atStation, false); station.far = (m, ctx, y) => { farStation(m, ctx, y); tube(m, ctx, y) }
const walls: Landmark = { id: 'hafeezpet-flyover-walls', name: 'Walls of the Hafeezpet flyover', at: atRoad, r: 42, reach: 220, closeReach: 45, far: road.far(atRoad), near: road.near(atRoad), close: road.close(atRoad), solids: s => road.solids(s) }
export const each: Landmark[] = [middle, station, walls, goods, overhead, west, east]
