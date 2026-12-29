// What draws people in Miyapur, besides its shops: the two cinemas and the park beside the school. Positions from OpenStreetMap.
import { PLACE } from '../../people/day.ts'
import { moved } from './frame.ts'

export const MIYAPUR_PULL:{x:number;z:number;r:number;place:number;w:number;name:string}[]=moved([
  { x:-916, z:-45, r:72, place:PLACE.MALL, w:.68, name:'Cine Town' },
  { x:-239, z:-51, r:52, place:PLACE.MALL, w:.55, name:'Sai Ranga' },
  { x:605, z:124, r:65, place:PLACE.LAKE, w:.35, name:'Matrusri Nagar park' },
])
