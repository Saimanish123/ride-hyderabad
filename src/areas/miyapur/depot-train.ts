import type { Deck } from '../../core/ground.ts'
import { Metro, PLAN, type Train } from '../../traffic/metro.ts'
import { fork, runout } from './depot-lead.ts'
import { frame } from './geometry.ts'
import { SINK, STABLED } from './stabled.ts'
import site from '../../landmarks/metro-yard/site.json' with {type:'json'}

// One three-car train moves between the empty reversing track west of
// the station and the workshop. This is an animation, not a timetable.
// It stays on the northern road of the turnout on both legs.
/** Where the middle of the train stands on the reversing track: its nose then stops 1.2 m before the buffer stops, 22.7 to 27.2 m from the end of the deck. */
const REST=62
export class DepotTrain extends Metro {
  private car:Train={id:92001,x:0,y:0,z:0,v:0,dir:1,station:-1,doors:false,left:0,open:0,s:0}
  private static speed=9.4
  private static accel=.74
  private duration:number
  private distance:number

  constructor(main:Deck,depot:Deck) {
    const {start,route}=fork(main,depot)
    const line=[...main.pts.slice(0,start),...route.slice(0,-1),...depot.pts,...runout.slice(1)]
    const [x,y,z]=line[line.length-1]
    // Straight into the shed, so the leading cab is never clipped.
    line.push([x-67.54,y,z-18.53])
    super(line)
    this.distance=this.len-38-REST
    this.duration=this.distance/DepotTrain.speed+DepotTrain.speed/DepotTrain.accel
  }

  override side(){return -PLAN.track}
  override update(time:number,hour:number){
    const vmax=DepotTrain.speed,a=DepotTrain.accel,t0=vmax/a,T=this.duration
    const q=(time+59)%(2*T+94)
    const inbound=q<=T+52
    const t=Math.max(0,Math.min(T,inbound?q:q-T-52))
    const d=t<t0 ? a*t*t/2 : t>T-t0 ? this.distance-a*(T-t)**2/2 : vmax*(t-t0/2)
    const sleeping=hour<PLAN.first || hour>=PLAN.last
    const c=this.car
    c.v=sleeping?0:Math.min(vmax,a*t,a*(T-t))
    c.s=REST+(sleeping?this.distance:inbound?d:this.distance-d)
    c.dir=inbound?1:-1
    const p=this.point(c.s,this.side())
    c.x=p.x;c.y=p.y;c.z=p.z
    this.trains[0]=c
    return this.trains
  }
}

/** A train of the stabling shed (stabled.ts): it never moves, and its doors stay shut. */
export class StabledTrain extends Metro {
  constructor(a:readonly number[],b:readonly number[],id:number) {
    super([a,b]);const p=this.point(this.len/2,0)
    this.trains=[{id,x:p.x,y:p.y,z:p.z,v:0,dir:1,station:-1,doors:false,left:0,open:0,s:this.len/2,rest:true}]
  }
  override side(){return 0}
  override update(){return this.trains}
}
export function stabled(base:(x:number,z:number)=>number) {
  const {world}=frame(site.at as [number,number],site.angle)
  return STABLED.map(([u,v],i)=>{
    const end=(k:number)=>{const [x,z]=world([u+k*50,v]);return [x,base(...world([u,v]))-SINK,z]}
    return new StabledTrain(end(-1),end(1),93001+i)
  })
}
