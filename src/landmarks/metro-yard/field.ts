// Ground solar tables and what is kept in the west of the depot: precast
// concrete in stacks, cable drums, cabins, two low houses, two building pits in
// the throat. Places one by one from the pictures of December 2026 (layout.json).
import type { Mesher, V3 } from '../../core/mesh.ts'
import type { Landmark } from '../index.ts'
import { covered } from './sheds.ts'
import { TEX } from '../../core/texindex.ts'
import type { Point } from '../../areas/miyapur/geometry.ts'
import { brick, cell, concrete, dark, dense, flat, inYard, layout, mast, plaster, rim, shutter, steel, world, type Level } from './site.ts'

const HALF=2.25, LOW=.7, HIGH=1.9
function table(m:Mesher,[u0,v0,u1,v1]:number[],h:Level,far=false) {
  const l=Math.hypot(u1-u0,v1-v0),g=h((u0+u1)/2,(v0+v1)/2)
  m.push().move((u0+u1)/2,g,(v0+v1)/2).turn(Math.atan2(v1-v0,u1-u0)*180/Math.PI)
  const a=-l/2,b=l/2
  m.look(far?cell:rim).quad([a,LOW,HALF],[b,LOW,HALF],[b,HIGH,-HALF],[a,HIGH,-HALF])
  if(!far){
    m.look(dark).quad([b,LOW-.06,HALF],[a,LOW-.06,HALF],[a,HIGH-.06,-HALF],[b,HIGH-.06,-HALF])
    m.look(rim).quad([a,LOW-.1,HALF],[b,LOW-.1,HALF],[b,LOW,HALF],[a,LOW,HALF]).quad([b,HIGH-.1,-HALF],[a,HIGH-.1,-HALF],[a,HIGH,-HALF],[b,HIGH,-HALF])
    // Four rows of modules, each quad three modules long.
    const n=Math.max(1,Math.round(l/3.05)),y=(t:number)=>LOW+(HIGH-LOW)*t+.015,z=(t:number)=>HALF-2*HALF*t
    m.look(cell)
    for(let i=0;i<n;i++)for(let j=0;j<4;j++){
      const p=a+l*i/n+.05,q=a+l*(i+1)/n-.05,s=j/4+.012,t=(j+1)/4-.012
      m.quad([p,y(s),z(s)],[q,y(s),z(s)],[q,y(t),z(t)],[p,y(t),z(t)])
    }
    m.look(mast)
    const k=Math.max(1,Math.round(l/4.2))
    for(let i=0;i<=k;i++){const x=a+.4+(l-.8)*i/k;m.box(x,-.3,HALF-.7,.09,1.3,.09,'tb');m.box(x,-.3,-HALF+.7,.09,2,.09,'tb')}
  }
  m.pop()
}
const T=layout.tables, G=layout.girders
const rnd=(k:number)=>{const s=Math.sin(k*127.1+11.7)*43758.5453;return s-Math.floor(s)}
/** Precast pieces: a slab on two webs, hollow between them, one to three on top of each other. Rows, lengths and heights are measured; the section is a guess from the shadows. */
function girders(m:Mesher,h:Level,far=false) {
  let id=0
  for(const [u0,u1,v0,v1,H,dir,long] of G){
    const g=h((u0+u1)/2,(v0+v1)/2)
    if(far){m.look({...concrete,col:0x66635c,age:.5}).box((u0+u1)/2,g,(v0+v1)/2,u1-u0,H*.8,v1-v0);continue}
    const across=dir?v1-v0:u1-u0,l=dir?u1-u0:v1-v0,n=Math.max(1,Math.round(across/2.2)),k=Math.max(1,Math.round(l/long)),w=Math.min(2.15,across/n-.12),L=l/k-.18
    const layers=Math.max(1,Math.round(H/.85)),t=H/layers
    for(let i=0;i<n;i++)for(let j=0;j<k;j++)for(let q=0;q<layers;q++){
      const r=rnd(++id),s=rnd(id+.37),o=rnd(id+.71)
      if(q&&r<.16)break
      const x=(i+.5)*across/n,y=(j+.5)*l/k+(o-.5)*.35
      m.push();if(dir)m.move(u0+y,h(u0+y,v0+x)+q*t,v0+x).turn((s-.5)*2.4);else m.move(u0+x,h(u0+x,v0+y)+q*t,v0+y).turn(90+(s-.5)*2.4)
      m.look({...concrete,col:[0x6d6a63,0x625f59,0x77746b,0x595751][Math.floor(r*4)],age:.5})
      const e=Math.min(.22,t*.3);m.box(0,t-e-.03,0,L,e,w,'')
      for(const z of [-w*.31,w*.31])m.box(0,q?0:.06,z,L-.1,t-e-.03-(q?0:.06),.34,'tb')
      if(!q){m.look({col:0x5b4a38,rough:.95,age:.7});for(const z of [-L*.36,L*.36])m.box(z,-.12,0,.16,.2,w-.1)}
      m.pop()
    }
  }
}
const hut=(m:Mesher,u0:number,u1:number,v0:number,v1:number,H:number,g:number,plinth=false,roof=flat)=>{
  const u=(u0+u1)/2,v=(v0+v1)/2
  m.look(plaster).box(u,g-.4,v,u1-u0,H+.4,v1-v0,'bt');m.look(roof).box(u,g+H-.32,v,u1-u0-.4,.05,v1-v0-.4,'')
  m.look(plaster);for(const s of [v0+.1,v1-.1])m.box(u,g+H-.3,s,u1-u0,.3,.2);for(const s of [u0+.1,u1-.1])m.box(s,g+H-.3,v,.2,.3,v1-v0)
  if(plinth)m.look(brick).box(u,g-.4,v,u1-u0+.06,1.3,v1-v0+.06,'tb')
}
/** Cable drum on its rims: two flanges and what is wound between them. */
function drum(m:Mesher,u:number,v:number,h:Level,i:number,blue:boolean) {
  const r=blue?1.15:1.2,w=1.05,g=h(u,v)+r-.04,a=(rnd(i+3)-.5)*.7,c=Math.cos(a),s=Math.sin(a),P=(d:number):V3=>[u-s*d,g,v+c*d]
  m.look(blue?{col:0x28527c,rough:.6,age:.6}:{col:rnd(i)<.4?0x2d4a67:0x2b2e30,rough:.7,age:.6});for(const d of [-1,1])m.bar(P(d*w/2-.04),P(d*w/2+.04),r,r,16,true)
  m.look(rnd(i+9)<.6?{col:0x202326,rough:.6,age:.5}:{col:0x6e5a41,rough:.9,age:.6}).bar(P(-w/2),P(w/2),r*(.55+.3*rnd(i+5)),r*(.55+.3*rnd(i+5)),12)
}
function stores(m:Mesher,h:Level) {
  layout.drums.black.forEach(([u,v],i)=>drum(m,u,v,h,i,false));layout.drums.blue.forEach(([u,v],i)=>drum(m,u,v,h,i+40,true))
  for(const [u0,u1,v0,v1,H] of layout.beams)for(let k=0;k<9;k++){const v=v0+(v1-v0)*(k+.5)/9,u=(u0+u1)/2+(rnd(k)-.5)*1.4;m.push().move(u,h(u,v)+.05,v).turn((rnd(k+8)-.5)*3).look({...concrete,col:k%3?0x47443f:0x56524b,age:.6}).box(0,0,0,(u1-u0)*(.8+.2*rnd(k+4)),H,.62);m.pop()}
  for(const [u0,u1,v0,v1,H] of layout.rust){m.look({tex:TEX.rust,col:0x6e4630,rough:.9,age:.7});for(let k=0;k<26;k++){const u=u0+(u1-u0)*rnd(k),v=(v0+v1)/2+(rnd(k+.5)-.5)*5,g=h(u,v)+H*rnd(k+2)*.8;m.bar([u-1.2*rnd(k+7),g,v-(v1-v0)*.33],[u+1.2*rnd(k+6),g+.06,v+(v1-v0)*.33],.07,.07,4)}}
  // Cabins: a white one with windows, a blue one with a rusty roof, a white one in the solar field.
  for(const [u0,u1,v0,v1,kind] of layout.cabins){
    const u=(u0+u1)/2,v=(v0+v1)/2,g=h(u,v)+.25,W=u1-u0,D=v1-v0
    m.look(kind?{tex:TEX.corrugated,col:0x5c7488,rough:.6,age:.6}:{col:0xdcdfdc,rough:.5,age:.45}).box(u,g,v,W,2.45,D,'')
    m.look(kind?{tex:TEX.rust,col:0x5e4638,rough:.85,age:.8}:{col:0xc9ccc8,rough:.6,age:.6}).box(u,g+2.45,v,W+.25,.1,D+.25,'')
    m.look(dark);for(const s of [-1,1]){m.box(u+s*W*.24,g+1,v-D/2,1.1,.9,.05,'');m.box(u+s*W*.24,g+1,v+D/2,1.1,.9,.05,'');m.box(u+s*W*.36,g-.3,v,.3,.3,D)}
    m.look(steel).box(u,g+.05,v-D/2,.85,2,.05,'')
  }
  // West house: three wide shutters between blue-grey pillars, a recessed door and another shutter, two ramps down to the road.
  { const u0=-217.3,u1=-180.8,v0=5.4,v1=14.4,H=5.2,g=h(-199,10);hut(m,u0,u1,v0,v1,H,g,true)
    m.look({...plaster,col:0x66788b});for(const u of [-181.1,-187.6,-194.1,-200.6])m.box(u,g,v0,.55,H-.1,.3)
    m.look({...shutter,col:0x5a6c7f});for(const u of [-184.35,-190.85,-197.35])m.box(u,g+1.3,v0-.02,5.9,2.9,.1,'')
    m.look(dark).box(-205.4,g+.1,v0,5.4,2.9,.12,'');m.look(shutter).box(-213.2,g+.1,v0-.02,3.4,3,.12,'');m.look(plaster);for(const u of [-205.4,-213.2])m.box(u,g+3.2,v0-.6,6,.14,1.4,'')
    m.look(concrete);for(const [u,w] of [[-205,4],[-213.2,4.2]])m.quad([u-w/2,g+.12,v0],[u-w/2,h(u,v0-8)+.06,v0-8],[u+w/2,h(u,v0-8)+.06,v0-8],[u+w/2,g+.12,v0])
    for(let u=-213;u<-183;u+=6)m.glass(0x2d3a44,.3,.3,u).box(u,g+2,v1,1.4,1.1,.1) }
  // House by the garden: plain white walls, a grey door in the north wall. guess: its windows.
  { const g=h(-30,98);hut(m,-40.8,-19.4,93.7,102.1,5.4,g,true);m.look(steel).box(-37.6,g+.05,93.68,1.5,2.4,.1,'');m.look(dark).box(-19.38,g+.05,98,.1,2.2,1.2,'')
    for(const u of [-34,-28,-22.6])m.glass(0x2d3a44,.3,.4,u).box(u,g+3.3,102.1,1.4,1,.1) }
}
/** Lattice mast before the west wall of the offices, a slim white one beside the hall. Heights from the pictures, to about 1.5 m. */
function masts(m:Mesher,h:Level) {
  { const u=-123.5,v=11,H=29,g=h(u,v),w=(t:number)=>1.05*(1-t*.72)
    m.look(mast);for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])m.bar([u+a*w(0),g,v+b*w(0)],[u+a*w(1),g+H,v+b*w(1)],.07,.045,4)
    for(let k=0;k<16;k++){const p=k/16,q=(k+1)/16,f=k%2?1:-1;for(const s of [-1,1]){m.bar([u-f*w(p),g+p*H,v+s*w(p)],[u+f*w(q),g+q*H,v+s*w(q)],.028,.028,3);m.bar([u+s*w(p),g+p*H,v-f*w(p)],[u+s*w(q),g+q*H,v+f*w(q)],.028,.028,3)}}
    m.look({col:0xd9dcda,rough:.5,age:.3});for(const [y,a] of [[25.5,.3],[25.5,2.4],[25.5,4.5],[21,1.2]])m.push().move(u,g+y,v).turn(a*57.3).box(0,0,-.75,.32,1.9,.14,'').pop()
    m.look(concrete).box(u,g-.3,v,3,.6,3) }
  { const u=-14.8,v=4,H=30,g=h(u,v);m.look(concrete).box(u,g-.3,v,1.2,.7,1.2);m.look({col:0xd5d7d4,rough:.5,age:.4}).bar([u,g+.3,v],[u,g+14,v],.19,.15,8).bar([u,g+14,v],[u,g+H,v],.13,.06,6);m.look(mast);for(let y=2;y<H-1;y+=.9)m.box(u+.2,g+y,v,.28,.03,.05,'') }
}
/** What lies a hand above the ground: strips of red paving, and the walls and heaps of two building pits. */
function low(m:Mesher,h:Level) {
  for(const s of layout.red){const w=s.w/2;m.look({tex:TEX.paver_zigzag,col:0x9a5044,rough:.9,age:.6}).sweep(dense(s.p as Point[],4).map(([u,v]):V3=>[u,h(u,v),v]),[[-w,-.05],[-w,.09],[w,.09],[w,-.05]],false)}
  layout.pits.forEach((p,i)=>{
    const ring=dense([...p,p[0]] as Point[],5).map(([u,v]):V3=>[u,h(u,v),v]);m.look({...concrete,col:0x827d74,age:.7}).sweep(ring,[[-.12,-.2],[-.12,.95],[.12,.95],[.12,-.2]],false)
    const at=(a:number,b:number):Point=>{const [A,B,C,D]=p;return [(A[0]*(1-a)+B[0]*a)*(1-b)+(D[0]*(1-a)+C[0]*a)*b,(A[1]*(1-a)+B[1]*a)*(1-b)+(D[1]*(1-a)+C[1]*a)*b]}
    for(const [a,b,r,c] of [[.78,.42,2.6,0x7d5a42],[.6,.68,1.9,0x86694f],[.42,.3,1.6,0x7a7268]] as const){const [u,v]=at(a,b);m.look({tex:c===0x7a7268?TEX.stone_rubble:TEX.soil_red,col:c,rough:.97,bump:1.3,tri:true}).lathe(u,h(u,v),v,[[r,-.1],[r*.7,r*.3],[r*.3,r*.5],[0,r*.56]],11)}
    // Black water tanks and folded sheets at the end near the sheds. guess: how many.
    m.look({col:0x1b1d1f,rough:.45,age:.4});for(let k=0;k<4;k++){const [u,v]=at(.06+.045*k,.25+.5*rnd(k+i*5));m.bar([u,h(u,v),v],[u,h(u,v)+1.25,v],.62,.62,12,true)}
    m.look({tex:TEX.tarpaulin,col:i?0x4f7faa:0x5c6166,rough:.7,age:.7});for(let k=0;k<3;k++){const [u,v]=at(.24+.06*k,.2+.55*rnd(k+30+i));m.push().move(u,h(u,v),v).turn(rnd(k+i)*90).box(0,-.05,0,2.2,.3+.3*rnd(k+2),1.5);m.pop()}
    m.look({tex:TEX.rust,col:0x6e4630,rough:.9});for(let k=0;k<12;k++){const [u,v]=at(.86+.006*k,.5);m.bar([u,h(u,v)+.12,v-2.6],[u+.2,h(u,v)+.12,v+2.6],.03,.03,3)}
  })
}
const at=world([-95,0])
export const field:Landmark={
  id:'miyapur-solar-field',name:'Depot solar field',at,r:300,reach:260,
  far:inYard(at,(m,h)=>{for(const t of T)table(m,t,h,true);covered(m,h,true);girders(m,h,true);m.look(plaster).box(-199,h(-199,10)-.4,9.9,36.5,5.6,9).box(-30,h(-30,98)-.4,97.9,21.4,5.8,8.4)}),
  near:inYard(at,(m,h)=>{for(const t of T.slice(0,24))table(m,t,h)}),
  parts:[inYard(at,(m,h)=>{for(const t of T.slice(24,48))table(m,t,h)}),inYard(at,(m,h)=>{for(const t of T.slice(48))table(m,t,h)}),
    inYard(at,(m,h)=>girders(m,h)),inYard(at,stores),inYard(at,(m,h)=>{masts(m,h);covered(m,h)}),inYard(at,low)],
}
