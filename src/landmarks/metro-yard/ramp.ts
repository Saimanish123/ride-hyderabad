// The lead comes down from its deck to the level of the yard. The pair of
// tracks next to it follows the same slope; curve.json gives it to the train.
import { runout } from '../../areas/miyapur/depot-lead.ts'
import { OZ } from '../../areas/miyapur/frame.ts'

const PAIR=[436410993,1178109302]
/** Height in the world of the ramp beside a point of one of the two tracks; elsewhere far below. */
export function ramp(id:number,x:number,z:number) {
  if(!PAIR.includes(id)||z<-470+OZ)return -1e9
  let best=1e9,y=0
  for(let i=1;i<runout.length;i++){
    const a=runout[i-1],b=runout[i],u=b[0]-a[0],w=b[2]-a[2],t=Math.max(0,Math.min(1,((x-a[0])*u+(z-a[2])*w)/(u*u+w*w||1))),d=Math.hypot(a[0]+u*t-x,a[2]+w*t-z)
    if(d<best){best=d;y=a[1]+(b[1]-a[1])*t}
  }
  return y
}
