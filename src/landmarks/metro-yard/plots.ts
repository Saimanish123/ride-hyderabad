// The open land between the bus park and the depot: an old housing plot with
// low kerbs in rows, concrete plinths that never carried a house, the white
// wall along the edge of the wood. From m10.png and m24.png.
import type { Mesher } from '../../core/mesh.ts'
import type { Landmark } from '../index.ts'
import type { Point } from '../../areas/miyapur/geometry.ts'
import { concrete, dense, inWorld, layout, plaster, type Level } from './site.ts'
import { here, OX, OZ, places } from '../../areas/miyapur/frame.ts'

const WHITE:Point[]=places([[742,-526],[948,-522],[954,-530],[954,-600]]), GREY:Point[]=places([[954,-600],[951,-690]])
const HIGH=2.3
const low={...concrete,col:0xb5afa4,age:.7}
function kerbs(m:Mesher,h:Level) {
  m.look(low)
  for(const [x0,x1,z0,z1] of layout.plot){
    const n=Math.round((z1-z0)/3.2)
    for(let i=0;i<=n;i++){
      const z=z0+(z1-z0)*i/n
      for(let k=0;k<2;k++){const a=x0+(x1-x0)*k/2,b=x0+(x1-x0)*(k+1)/2,x=(a+b)/2;if((i*5+k*3)%11===0)continue;m.box(x,h(x,z)-.2,z,b-a-.3,.42,.22)}
    }
  }
}
function plinths(m:Mesher,h:Level) {
  m.look(low)
  for(const [x0,x1,z0,z1,nz,nx] of layout.plinths){
    const w=(x1-x0)/nx,d=(z1-z0)/nz
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      if((i*3+j*7)%17===5)continue
      const x=x0+w*(i+.5),z=z0+d*(j+.5);m.box(x,h(x,z)-.2,z,w-.7,.5,d-.7)
    }
  }
  // A square of ground beams with a cross, open inside, and strips beside it.
  const [u,v]=here(1180,-548),g=h(u,v)
  for(const o of [-6,0,6]){m.box(u+o,g-.2,v,.6,.8,12.6);m.box(u,g-.2,v+o,12.6,.79,.6)}
  for(let i=0;i<5;i++)m.box(1198+OX,h(...here(1198,-550))-.2,-558+i*3.6+OZ,11,.5,1)
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){const [x,z]=here(801+i*7,-502+j*5);m.box(x,h(x,z)-.2,z,5.6,.45,3.8)}
}
function walls(m:Mesher,h:Level,far=false) {
  for(const [p,look] of [[WHITE,{...plaster,col:0xdad8cf,age:.6}],[GREY,{...concrete,age:.8}]] as const)
    m.look(look).sweep(dense(p,far?40:11).map(([x,z])=>[x,h(x,z),z]),[[-.12,-.4],[-.12,HIGH],[.12,HIGH],[.12,-.4]],false)
}
const at:Point=here(980,-450)
export const plots:Landmark={
  id:'miyapur-old-plot',name:'Old plot and plinths',at,r:285,reach:120,
  far:inWorld(at,(m,h)=>{kerbs(m,h);plinths(m,h);walls(m,h,true)}),
  near:inWorld(at,(m,h)=>{kerbs(m,h);plinths(m,h);walls(m,h)}),
  solids(s,ctx) {
    for(const p of [WHITE,GREY]){const q=dense(p,12);for(let i=1;i<q.length;i++){const [a,b]=q[i-1],[c,d]=q[i],y=ctx.ground.base(a,b),e=ctx.ground.base(c,d);s.addWall(a,b,c,d,Math.min(y,e)-.4,Math.max(y,e)+HIGH)}}
  },
}
