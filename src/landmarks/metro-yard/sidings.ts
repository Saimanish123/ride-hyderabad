// Every track that is mapped at ground level: 45 ways of OpenStreetMap, each
// with its two rails on concrete sleepers in grey ballast. Portals of the
// overhead line stand where the picture from above of December 2026 shows them;
// the wire hangs at the height of the trains' pantographs (src/traffic/train.ts).
import type { Mesher, V3 } from '../../core/mesh.ts'
import type { Landmark } from '../index.ts'
import { TEX } from '../../core/texindex.ts'
import { concrete, dense, inWorld, inYard, layout, local, mast, tracks, world, type Level, type Track } from './site.ts'
import type { Point } from '../../areas/miyapur/geometry.ts'
import { ramp } from './ramp.ts'
import { SINK } from '../../areas/miyapur/stabled.ts'
import { here, OX } from '../../areas/miyapur/frame.ts'

const bed={tex:TEX.stone_rubble,col:0x75736f,rough:.96,bump:.5,age:.3}, sleeper={tex:TEX.concrete,col:0x89857c,rough:.92,age:.5}
const web={col:0x4b3a30,rough:.85,age:.4}, head={col:0xa5a4a0,metal:.65,rough:.3,age:.2}, wire={col:0x4a4643,rough:.6,metal:.4}
/** A track's height is that of the trains' line; the top of its rails is RAIL above it, as on the viaducts. On open ground the ballast lies 8 cm proud; on a floor or a road the rails lie level with it. */
export const RAIL=.34, OPEN=-SINK, FLUSH=-.32, WIRE=5
const GAUGE=.755
/** Broken stone of 3 to 5 cm: the texture of the stone walls, drawn a sixth of its size. */
function ballast(m:Mesher,q:readonly V3[]) {
  const w=[-2.1,-1.55,1.55,2.1],y=[-.2,.165,.165,-.2],k=6;let s=0
  const side=(i:number)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[2]-a[2])||1;return [(b[0]-a[0])/l,(b[2]-a[2])/l] as const}
  const row=(i:number)=>{const [x,z]=side(i);return w.map((d,j):V3=>[q[i][0]-z*d,q[i][1]+y[j],q[i][2]+x*d])}
  let last=row(0)
  for(let i=1;i<q.length;i++){const r=row(i),l=Math.hypot(q[i][0]-q[i-1][0],q[i][2]-q[i-1][2]);for(let j=0;j<3;j++)m.quad(last[j],last[j+1],r[j+1],r[j],w[j]*k,s*k,w[j+1]*k,(s+l)*k);last=r;s+=l}
}
/** One track along its line. Rails are open below: nobody sees them from there. `sunk` tells how far a point is let into a floor, 0 to 1. */
export function track(m:Mesher,p:V3[],sunk:readonly number[]=[],lift=0) {
  const out=p.map((_,i)=>(sunk[i]??0)>.55)
  // Ballast and sleepers end where a floor or a road begins.
  for(let i=0;i<p.length;){
    if(out[i]){i++;continue}
    let j=i;while(j+1<p.length&&!out[j+1])j++
    if(j>i){
      const q=p.slice(i,j+1)
      m.look(bed);ballast(m,q)
      m.look(sleeper);let s=.3
      for(let k=1;k<q.length;k++){
        const [a,b,c]=q[k-1],[d,e,f]=q[k],l=Math.hypot(d-a,f-c),x=(d-a)/l,z=(f-c)/l
        for(;s<l;s+=.65){
          const t=s/l,P=(u:number,v:number):V3=>[a+(d-a)*t+x*u-z*v,b+(e-b)*t+.176+lift,c+(f-c)*t+z*u+x*v]
          m.quad(P(-.12,1.28),P(.12,1.28),P(.12,-1.28),P(-.12,-1.28))
        }
        s-=l
      }
    }
    i=j+1
  }
  for(const d of [-GAUGE,GAUGE]){
    m.look(web).sweep(p,[[d-.07,.17],[d-.036,RAIL-.01],[d+.036,RAIL-.01],[d+.07,.17]],false)
    m.look(head).sweep(p,[[d-.036,RAIL],[d+.036,RAIL]],false)
  }
}
// Long tracks belong to both halves of the yard: each draws its own side of x = SPLIT.
const SPLIT=1172+OX
function runs(t:Track,west:boolean,d:number):Point[][] {
  const out:Point[][]=[];let run:Point[]=[]
  const q=dense(t.p,d)
  for(let i=1;i<q.length;i++){
    if(((q[i-1][0]+q[i][0])/2<SPLIT)===west){if(!run.length)run.push(q[i-1]);run.push(q[i])}
    else if(run.length){out.push(run);run=[]}
  }
  if(run.length)out.push(run)
  return out
}
// Where a road or a concrete floor crosses the tracks the rails lie level with it.
const roads=layout.roads.map(r=>[r.p as Point[],r.w/2+.25] as const),floors=layout.slabs
const yards=layout.yards.map(y=>y.p as Point[])
const inside=(p:Point[],x:number,y:number)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[d,e]=p[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c}
export function paved(x:number,z:number) {
  const [u,v]=local(x,z)
  if(yards.some(p=>inside(p,u,v)))return true
  if(floors.some(([a,b,c,d])=>u>a&&u<b&&v>c&&v<d))return true
  return roads.some(([p,w])=>p.some((b,i)=>{
    if(!i)return false
    const a=p[i-1],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)))
    return Math.hypot(a[0]+dx*t-x,a[1]+dz*t-z)<w
  }))
}
/** A run with its heights: level where it crosses a floor, five metres of slope to either side. Corners only where something changes. */
function laid(t:Track,r:Point[],h:Level,y:number):[V3[],number[]] {
  const hard=r.map(q=>paved(...q)),s=[0];for(let i=1;i<r.length;i++)s.push(s[i-1]+Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]))
  const far=r.map(()=>1e9);let k=-1e9
  for(let i=0;i<r.length;i++){if(hard[i])k=s[i];far[i]=s[i]-k}
  k=1e9;for(let i=r.length-1;i>=0;i--){if(hard[i])k=s[i];far[i]=Math.min(far[i],k-s[i])}
  const sunk=far.map(d=>1-Math.min(1,d/5)),line=r.map(([x,z],i):V3=>[x,Math.max(h(x,z)+OPEN+(FLUSH-OPEN)*sunk[i],ramp(t.id,x,z)-y),z])
  const P:V3[]=[line[0]],S=[sunk[0]];let last=0
  for(let i=1;i+1<line.length;i++){
    const a=P[P.length-1],b=line[i],c=line[i+1],l=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.hypot(c[0]-b[0],c[2]-b[2])||1
    const bend=Math.abs((b[0]-a[0])*(c[2]-b[2])-(b[2]-a[2])*(c[0]-b[0]))/(l*n||1),up=Math.abs((b[1]-a[1])/(l||1)-(c[1]-b[1])/n)
    if(bend>.008||up>.012||i-last>=12||sunk[i]>.55!==sunk[i+1]>.55||sunk[i]>.55!==sunk[i-1]>.55){P.push(b);S.push(sunk[i]);last=i}
  }
  P.push(line[line.length-1]);S.push(sunk[sunk.length-1]);return [P,S]
}
/** Under the roofs: whole in the two open sheds, in the hall only as far as one sees in. */
const shown=(t:Track):Track=>{
  if(!t.in)return t
  const q=t.p.map(p=>local(...p)).sort((a,b)=>a[0]-b[0]),v=q[0][1]
  return v<0?t:{...t,p:[world([53,v]),world([q[1][0],q[1][1]])]}
}
const rails=(west:boolean,part:number,of:number)=>(m:Mesher,h:Level,y:number)=>{
  tracks.map(shown).forEach((t,i)=>{if(i%of===part)for(const r of runs(t,west,2))track(m,...laid(t,r,h,y),(i%5)*.004)})
}
/** From afar: a darker band in the ballast. */
const strips=(west:boolean)=>(m:Mesher,h:Level)=>{m.look({tex:TEX.concrete,col:0x6f6a64,rough:.95,age:.6});for(const t of tracks)if(!t.in)for(const r of runs(t,west,90))m.sweep(r.map(([x,z]):V3=>[x,h(x,z)+.16,z]),[[-.85,0],[.85,0]],false)}
const half=(id:number,west:boolean)=>tracks.filter(t=>t.id===id).flatMap(t=>runs(t,west,24))

/** Portal over several tracks between two feet, in the frame of the sheds: slim double posts on white blocks, a flat lattice beam. */
function portal(m:Mesher,[a,b,c,d]:readonly number[],h:Level) {
  const l=Math.hypot(c-a,d-b),g=Math.min(h(a,b),h(c,d)),y=7.15
  m.push().move((a+c)/2,g,(b+d)/2).turn(Math.atan2(d-b,c-a)*180/Math.PI)
  for(const e of [-l/2,l/2]){
    m.look({...concrete,col:0xd6d3ca}).box(e,-.3,0,.8,.62,.8)
    m.look(mast);for(const s of [-.13,.13])m.box(e,.2,s,.16,y+.4,.06,'b');for(let k=1;k<8;k++)m.box(e,k*.92,0,.1,.06,.24,'')
  }
  m.look(mast);for(const s of [y-.28,y+.24])m.box(0,s,0,l,.07,.2,'')
  const n=Math.max(2,Math.round(l/1.15));for(let k=0;k<n;k++){const p=-l/2+l*k/n,q=-l/2+l*(k+1)/n;m.bar(k%2?[p,y+.26,0]:[p,y-.24,0],k%2?[q,y-.24,0]:[q,y+.26,0],.022,.022,3)}
  m.pop()
}
/** Contact wire and the carrying wire above it, along a track; the carrying wire sags between its posts. guess: posts 40 m apart where none is seen. */
function wires(m:Mesher,p:readonly Point[],h:Level,up=(_x:number,_z:number)=>-1e9) {
  m.look(wire);const q=dense(p,20)
  for(let i=1;i<q.length;i++){
    const [a,b]=q[i-1],[c,d]=q[i],e=Math.max(h(a,b)+OPEN,up(a,b))+RAIL+WIRE,f=Math.max(h(c,d)+OPEN,up(c,d))+RAIL+WIRE,s=(k:number)=>k%2?.75:1.15
    m.bar([a,e,b],[c,f,d],.013,.013,3);m.bar([a,e+s(i-1),b],[c,f+s(i),d],.013,.013,3)
    if(i%2)m.bar([c,f,d],[c,f+s(i),d],.008,.008,3)
  }
}
/** Single post with a bracket over one track. */
export function wirePost(m:Mesher,x:number,y:number,z:number,dx:number,dz:number) {
  m.look({...concrete,col:0xd6d3ca}).box(x,y-.3,z,.75,.6,.75);m.look(mast).box(x,y+.2,z,.2,7.2,.2)
  m.bar([x,y+6.7,z],[x+dx*2.8,y+6.45,z+dz*2.8],.03,.03,4);m.bar([x,y+5.5,z],[x+dx*2.8,y+6.4,z+dz*2.8],.03,.03,4);m.bar([x+dx*2.8,y+6.45,z+dz*2.8],[x+dx*2.6,y+5.3,z+dz*2.6],.02,.02,3)
}
/** Posts beside a line at even distances. */
export function posts(m:Mesher,p:readonly Point[],side:number,gap:number,h:Level,from=12) {
  let s=-from
  for(let i=1;i<p.length;i++){
    const [a,b]=p[i-1],[c,d]=p[i],l=Math.hypot(c-a,d-b),dx=(c-a)/l,dz=(d-b)/l
    while(s+gap<l){s+=gap;const x=a+dx*s-dz*side,z=b+dz*s+dx*side;if(s>=0&&!paved(x,z))wirePost(m,x,h(x,z),z,dz*Math.sign(side),-dx*Math.sign(side))}
    s-=l
  }
}
/** West end of the stabling tracks: buffer stops, behind them a row of posts that hold the wires, each with a stay to a white block. */
const ENDS=tracks.filter(t=>!t.in).flatMap(t=>[t.p[0],t.p[t.p.length-1]]).map(q=>local(...q)).filter(([u,v])=>u<-85&&u>-88&&v<-15).map(q=>q[1])
export const STOP=-77.5, HOLD=-89.1
function ends(m:Mesher,h:Level) {
  for(const v of ENDS){
    const g=h(STOP,v)+OPEN+RAIL
    m.look({col:0xc9c6bd,rough:.7,age:.6});for(const s of [-GAUGE,GAUGE]){m.box(STOP,g-.05,v+s,.14,1.05,.12);m.bar([STOP,g+.95,v+s],[STOP-1.5,g,v+s],.05,.05,4)}
    m.box(STOP+.12,g+.68,v,.16,.34,2.3,'');m.look({col:0x9c2f28,rough:.6,age:.5}).box(STOP+.21,g+.74,v,.02,.22,.5,'')
    const e=h(HOLD,v);m.look({...concrete,col:0xd6d3ca}).box(HOLD,e-.3,v,.7,.6,.7);m.box(HOLD-6,h(HOLD-6,v)-.3,v,.9,.62,.9)
    m.look(mast).box(HOLD,e+.2,v,.18,6.9,.18);m.bar([HOLD,e+6.7,v],[HOLD-6,h(HOLD-6,v)+.3,v],.018,.018,3)
  }
}
/** Wires end at the posts in the west; the four tracks below the roof have them as well. */
const COVERED=tracks.filter(t=>t.in).map(t=>t.p.map(q=>local(...q))).filter(q=>q[0][1]<-15&&q[0][1]>-36)

const P=layout.portals, atWest=world([60,-20])
export const sidings:Landmark={
  id:'miyapur-sidings',name:'Depot sidings',at:atWest,r:350,reach:300,
  far:inWorld(atWest,strips(true)),
  near:inWorld(atWest,rails(true,0,4)),
  parts:[1,2,3].map(k=>inWorld(atWest,rails(true,k,4))).concat([
    inYard(atWest,(m,h)=>P.slice(0,18).forEach(p=>portal(m,p,h))),inYard(atWest,(m,h)=>P.slice(18).forEach(p=>portal(m,p,h))),
    inYard(atWest,ends),
    inYard(atWest,(m,h)=>{for(const q of COVERED)wires(m,q,h);for(const v of ENDS)wires(m,[[HOLD,v],[-85.8,v]],h)}),
    inWorld(atWest,(m,h)=>{for(const t of tracks)if(!t.in)for(const r of runs(t,true,24))wires(m,r,h)}),
    inWorld(atWest,(m,h)=>{for(const p of half(1178110359,true))posts(m,p,2.6,48,h)})]),
}
const atEast:Point=here(1240,-540)
export const throat:Landmark={
  id:'miyapur-throat',name:'Depot approach tracks',at:atEast,r:356,reach:300,
  far:inWorld(atEast,strips(false)),
  near:inWorld(atEast,rails(false,0,3)),
  parts:[1,2].map(k=>inWorld(atEast,rails(false,k,3))).concat([
    // Concrete duct for cables beside the inner road.
    inYard(atEast,(m,h)=>{m.look({...concrete,col:0x7a766e,age:.6}).sweep(dense(layout.duct as Point[],6).map(([u,v]):V3=>[u,h(u,v),v]),[[-.3,-.05],[-.3,.24],[.3,.24],[.3,-.05]],false)}),
    inWorld(atEast,(m,h,y)=>{for(const t of tracks)if(!t.in)for(const r of runs(t,false,24))wires(m,r,h,(x,z)=>ramp(t.id,x,z)-y)}),
    inWorld(atEast,(m,h)=>{for(const p of [...half(1178109302,false),...half(1178110359,false)])posts(m,p,2.7,46,h);for(const p of half(1178118760,false))posts(m,p,-2.7,46,h)})]),
}
