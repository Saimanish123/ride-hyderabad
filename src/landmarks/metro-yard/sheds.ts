// The workshop with its office annex, the stabling shed and the washing shed.
// Heights, posts, vents and openings are solved from the two pictures m11.png
// (from the east) and m12.png (from the west), to about 0.3 m.
import type { Mesher, V3 } from '../../core/mesh.ts'
import type { Point } from '../../areas/miyapur/geometry.ts'
import { TEX } from '../../core/texindex.ts'
import { brick, cell, cladding, concrete, dark, fascia, flat, glow, pillar, plaster, ribbed, rim, sheds, shutter, steel } from './site.ts'

const [STABLE,WASH,SHOP]=sheds
const [W,E,,S]=SHOP
/** The wide part begins here; the annex lies in the corner north of it. */
export const STEP=-18.5, INNER=23.35, N=6.15
export const RIDGE=39, TOP=13.7
/** Height of the workshop's roof across it. */
export const roofAt=(v:number)=>v>RIDGE?TOP-(v-RIDGE)*.041:TOP-(RIDGE-v)*.064
const FLOOR=.05

/** Upright rectangle facing +v (d=1) or -v (d=-1), from u0 to u1. */
const front=(m:Mesher,u0:number,u1:number,y0:number,y1:number,v:number,d:1|-1)=>
  d>0?m.quad([u0,y0,v],[u1,y0,v],[u1,y1,v],[u0,y1,v]):m.quad([u1,y0,v],[u0,y0,v],[u0,y1,v],[u1,y1,v])
/** The same facing +u or -u, with a sloping upper edge. */
const gable=(m:Mesher,v0:number,v1:number,y0:number,top:(v:number)=>number,u:number,d:1|-1)=>
  d>0?m.quad([u,y0,v1],[u,y0,v0],[u,top(v0),v0],[u,top(v1),v1]):m.quad([u,y0,v0],[u,y0,v1],[u,top(v1),v1],[u,top(v0),v0])

/** Solar modules on a sloping surface: frame colour below, dark cells with gaps above. */
export function modules(m:Mesher,u0:number,u1:number,v0:number,v1:number,h:(v:number)=>number,nu:number,nv:number,lift=.14) {
  const e=.06,y=(v:number)=>h(v)+lift
  m.look(rim).quad([u0,y(v1),v1],[u1,y(v1),v1],[u1,y(v0),v0],[u0,y(v0),v0])
  if(!nu)return
  m.look(cell)
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
    const a=u0+(u1-u0)*i/nu+e,b=u0+(u1-u0)*(i+1)/nu-e,c=v0+(v1-v0)*j/nv+e,d=v0+(v1-v0)*(j+1)/nv-e
    m.quad([a,y(d)+.012,d],[b,y(d)+.012,d],[b,y(c)+.012,c],[a,y(c)+.012,c])
  }
}

const BAY=(E-W)/18
/** Columns of modules across the roof: v from, to, from which u on. */
const SOLAR:[number,number,number][]=[[47.6,51.8,W],[40.8,43.4,W],[34.2,38,W],[26.2,28.9,STEP],[22.6,25.4,STEP],[18.4,21.6,STEP],[9.4,13.4,STEP]]
/** Rows of roof vents: v, from which u on. */
const VENTS:[number,number][]=[[45.6,W],[31.2,W],[15.5,STEP]]

export function roofs(m:Mesher,far=false) {
  m.look(ribbed)
  const slab=(u0:number,u1:number,v0:number,v1:number)=>{m.quad([u0,roofAt(v1),v1],[u1,roofAt(v1),v1],[u1,roofAt(v0),v0],[u0,roofAt(v0),v0])}
  slab(W-.4,E+.3,RIDGE,S+.5);slab(W-.4,E+.3,INNER-.3,RIDGE);slab(STEP-.3,E+.3,N-.5,INNER-.3)
  m.look(steel)
  m.box((W+E)/2,roofAt(S+.5)-.42,S+.5,E-W+.7,.42,.22,'');m.box((STEP+E)/2,roofAt(N-.5)-.42,N-.5,E-STEP+.6,.42,.22,'')
  if(far){
    for(const [a,b,u] of SOLAR)modulesFar(m,Math.max(u,W)+1,E-1.4,a,b)
    return
  }
  m.look(rim).box((W+E)/2,TOP-.06,RIDGE,E-W,.14,.7)
}
const modulesFar=(m:Mesher,u0:number,u1:number,a:number,b:number)=>{m.look(cell).quad([u0,roofAt(b)+.2,b],[u1,roofAt(b)+.2,b],[u1,roofAt(a)+.2,a],[u0,roofAt(a)+.2,a])}

const vent={...cladding,col:0x8a8d8b}
export function roofPlant(m:Mesher) {
  for(let i=0;i<18;i++){
    const u=W+4.4+i*BAY
    for(const [a,b,from] of SOLAR){
      if(u-3<from)continue
      const nv=Math.round((b-a)/1.02)
      // One long and one short block between two frames of the roof.
      modules(m,u-3.2,u+2.1,a,b,roofAt,3,nv)
      modules(m,u+3.1,u+5.2,a+(b-a>3?1:0),b,roofAt,1,nv-(b-a>3?1:0))
    }
    for(const [v,from] of VENTS){
      if(u<from)continue
      const y=roofAt(v)
      // A grey box with a sloping lid, open to the east.
      const w=1.05,l=1.25,lo=y-.12,hi=y+1.15
      m.look(vent).quad([u-l,lo,v-w],[u-l,lo,v+w],[u-l,y+.55,v+w],[u-l,y+.55,v-w])
      for(const s of [-1,1]){const p=[[u-l,lo,v+s*w],[u+l,lo,v+s*w],[u+l,hi,v+s*w],[u-l,y+.55,v+s*w]] as V3[];if(s>0)m.quad(p[0],p[1],p[2],p[3]);else m.quad(p[1],p[0],p[3],p[2])}
      m.quad([u-l-.12,y+.56,v+w+.12],[u+l+.25,hi+.06,v+w+.12],[u+l+.25,hi+.06,v-w-.12],[u-l-.12,y+.56,v-w-.12])
      m.look(dark).quad([u+l-.05,lo,v+w],[u+l-.05,lo,v-w],[u+l-.05,hi,v-w],[u+l-.05,hi,v+w]);m.quad([u-l-.12,y+.54,v-w-.12],[u+l+.25,hi+.04,v-w-.12],[u+l+.25,hi+.04,v+w+.12],[u-l-.12,y+.54,v+w+.12])
    }
  }
}

/** Pillars of the east front at the ground, solved one by one. */
export const PILLARS=[6.9,14.9,24.9,32.1,39.2,46.4,53.2]
export const SOFFIT=5.8
const pale={...cladding,col:0xc4c6c1,age:.6}, sash={col:0x5f7389,rough:.35,metal:.2,age:.5}
/** Grey sheets between two frames of the hall, below the eave a long band of blue-grey panes. */
function bay(m:Mesher,i:number,v:number,d:1|-1,foot:number,band:boolean) {
  const u0=W+i*BAY,u1=u0+BAY,top=roofAt(v)
  m.look(cladding);front(m,u0,u1,foot,top,v,d)
  if(!band)return
  m.look(sash);front(m,u0+1.65,u1-1.65,top-2.8,top-1.2,v+.05*d,d)
  m.look(pillar);m.box((u0+u1)/2,top-2.92,v+.07*d,BAY-3.1,.12,.14,'');m.box((u0+u1)/2,top-1.2,v+.07*d,BAY-3.1,.12,.14,'')
  for(let k=1;k<4;k++)m.box(u0+1.65+(BAY-3.3)*k/4,top-2.8,v+.07*d,.07,1.6,.05,'tb')
}
const frame=(m:Mesher,u:number,v:number,d:1|-1,foot:number)=>m.look(pillar).box(u,foot,v+.14*d,.42,roofAt(v)-.35-foot,.34)
export function walls(m:Mesher,far=false) {
  const low=2.1,mid=Math.round((STEP-W)/BAY)
  m.look(brick);front(m,W,E,0,low,S,1);front(m,STEP,E,0,low,N,-1)
  if(far){m.look(cladding);front(m,W,E,low,roofAt(S),S,1);front(m,STEP,E,low,roofAt(N),N,-1);front(m,W,STEP,5.8,roofAt(INNER),INNER,-1)}
  else for(let i=0;i<18;i++){
    bay(m,i,S,1,low,true)
    if(i>=mid)bay(m,i,N,-1,low,true);else bay(m,i,INNER,-1,i<3?5.6:9.2,i<3)
  }
  // The west gable and the piece over the offices are white sheets.
  m.look(pale);gable(m,INNER,RIDGE,FLOOR,roofAt,W,-1);gable(m,RIDGE,S,FLOOR,roofAt,W,-1);gable(m,N,INNER,9.2,roofAt,STEP,-1)
  // East front: a deep apron of blue-grey sheet over the open bays.
  m.look(fascia);gable(m,N,RIDGE,SOFFIT,roofAt,E,1);gable(m,RIDGE,S,SOFFIT,roofAt,E,1)
  m.look(dark);gable(m,N,S,0,()=>SOFFIT,E-9,1)
  m.quad([E-9,SOFFIT,N],[E,SOFFIT,N],[E,SOFFIT,S],[E-9,SOFFIT,S])
  m.look(posts);for(const v of PILLARS)m.box(E-.35,-.1,v,.55,SOFFIT+.1,.7)
  if(far){m.look(shutter);gable(m,24.4,31.9,0,()=>6.2,W-.05,-1);m.look(dark);gable(m,46.4,53,0,()=>5,W-.05,-1);return}
  m.look(concrete);m.box(E-4.5,-.06,(N+S)/2,9,.09,S-N)
  m.look(cladding);front(m,E-9,E,0,SOFFIT,N+.25,1);front(m,E-9,E,0,SOFFIT,S-.25,-1)
  for(let i=0;i<=18;i++){
    const u=W+i*BAY
    frame(m,Math.min(E-.2,Math.max(W+.2,u)),S,1,0)
    if(i>=mid)frame(m,Math.min(E-.2,Math.max(STEP+.2,u)),N,-1,0);else if(i)frame(m,u,INNER,-1,i<3?5.6:9.2)
    if(i===18)continue
    m.look(steel).bar([u,8.1,S+.3],[u,8.5,S+1.3],.05,.05,4)
    m.look(glow).box(u,8.36,S+1.38,.5,.14,.5,'')
  }
  // West gable: a wide roller door, a low opening, and the tall one the covered train comes out of.
  m.look(shutter);gable(m,24.4,31.9,0,()=>6.2,W-.05,-1);m.look(steel).box(W-.12,6.2,28.15,.3,.55,7.9,'')
  m.look(dark);gable(m,43.1,45.3,0,()=>2.4,W-.05,-1);gable(m,46.4,53,0,()=>5,W-.05,-1)
  m.look(pillar);for(const v of [46.3,53.1])m.box(W-.06,0,v,.16,5.1,.2);m.box(W-.06,5,49.7,.16,.2,7,'')
  m.look(glow);for(const v of [28.15,49.7])m.box(W-.3,6.95,v,.3,.16,.9,'')
  m.look(brick);for(const [a,b] of [[INNER,24.3],[32,43],[45.4,46.2]] as const)gable(m,a,b,0,()=>1.3,W-.03,-1)
  // Six tracks come out of the open front; dull lamps burn inside, four small ones hang on the apron.
  m.look(glow);for(const v of [10.9,19.9,28.5,35.6,42.8,49.8])m.box(E-6,SOFFIT-.18,v,2.6,.1,.25,'')
  m.look(dark);for(const v of [11.1,22,32,46.2])m.bar([E,8.1,v],[E+.2,8.1,v],.16,.16,8,true)
  m.look(steel);m.box(E+.04,SOFFIT-.1,(N+S)/2,.12,.22,S-N)
}

/** The offices in the corner north of the hall: four blocks between the frames of the hall, each with its own height, and a stair tower.
 *  From, to, top of the wall. Solved from two pictures against the known corners of the hall, to about 0.4 m. */
export const BLOCKS:[number,number,number][]=[[-79.1,STEP,10],[-89.2,-79.1,10.2],[-109.3,-89.2,6.4],[W,-109.3,7.4]]
export const TOWER=[-79.1,-74.2,13.3,13] as const
const lime={...plaster,col:0xcfd0ca,age:.65}
/** Window in the north wall: frame, pane and the concrete shade over it. */
function sashed(m:Mesher,u:number,y:number,w:number,h:number,shade=true) {
  m.look(dark).box(u,y,N-.02,w+.14,h+.12,.06,'');m.glass(0x2c3a44,.3,.35,u);front(m,u-w/2,u+w/2,y+.06,y+h+.04,N-.06,-1)
  m.look(pillar).box(u,y+.06,N-.075,.05,h-.02,.03,'');if(shade)m.look(lime).box(u,y+h+.14,N-.24,w+.5,.1,.52,'')
}
const roller=(m:Mesher,u:number,w:number,h:number,hood=true)=>{m.look(shutter);front(m,u-w/2,u+w/2,.05,h,N-.05,-1);m.look(steel).box(u,h,N-.1,w+.15,.34,.24,'');if(hood)m.look(lime).box(u,h+.55,N-.5,w+.9,.12,1,'')}
const leaf=(m:Mesher,u:number,w:number,col:number)=>{m.look({col,rough:.6,age:.5});front(m,u-w/2,u+w/2,.05,2.15,N-.05,-1);m.look(lime).box(u,2.35,N-.3,w+.6,.1,.6,'')}
export function annex(m:Mesher,far=false) {
  for(const [a,b,h] of BLOCKS){
    m.look(lime);front(m,a,b,0,h,N,-1)
    m.look(flat).quad([a,h-.5,INNER],[b,h-.5,INNER],[b,h-.5,N],[a,h-.5,N])
    m.look(lime);m.box((a+b)/2,h-.5,N+.1,b-a,.5,.2,'b')
  }
  // Walls that show where one block stands higher than its neighbour.
  m.look(lime);gable(m,N,INNER,0,()=>7.4,W,-1);gable(m,N,INNER,5.9,()=>10.2,-89.2,-1);m.box(W+.1,6.9,(N+INNER)/2,.2,.5,INNER-N)
  m.box(-89.1,9.7,(N+INNER)/2,.2,.5,INNER-N);gable(m,N,INNER,5.9,()=>7.4,-109.3,1);m.box(-109.4,6.9,(N+INNER)/2,.2,.5,INNER-N)
  { const [a,b,e,h]=TOWER; m.box((a+b)/2,0,(N+e)/2,b-a,h,e-N);m.look(flat).box((a+b)/2,h-.02,(N+e)/2,b-a-.5,.04,e-N-.5) }
  m.look(brick);front(m,W,STEP,0,1.15,N-.04,-1);gable(m,N,INNER,0,()=>1.15,W-.04,-1)
  if(far)return
  // The cross painted on the roof, one long arm and a broad short one.
  m.look({...plaster,col:0xa6a59e});for(const [a,b,c,d] of [[-65.9,-32.7,13.1,16.5],[-49,-36.2,9.1,17.7]])m.quad([a,9.53,d],[b,9.53,d],[b,9.53,c],[a,9.53,c])
  m.look(lime);for(let i=1;i<10;i++)if(i!==4){const u=W+i*BAY,h=(BLOCKS.find(q=>u>=q[0]-.1&&u<q[1]-.1)??BLOCKS[0])[2];m.box(u,0,N-.04,.3,h-.05,.1)}
  // Upper floor: read off one by one, places to about 0.5 m.
  for(const [u,w] of [[-21,1.3],[-23.8,.6],[-47,1.3],[-51.9,1.2],[-55,1.2],[-58,1.2],[-63.4,1.2],[-66.4,1.2],[-70.5,1.2],[-74,1.2],[-80.6,1.2],[-84.3,.5],[-87,.5],[-88.3,.5]])sashed(m,u,5.6,w,1.15)
  for(const y of [3.9,7.1,10.2])sashed(m,-76.6,y,1.2,1)
  for(const [u,w] of [[-24,.6],[-64,1],[-66.8,1],[-84.4,.5],[-87,.5],[-88.3,.5],[-92.2,1.2],[-100.2,.8],[-110.8,.8]])sashed(m,u,1.4,w,1)
  for(const [u,w,h] of [[-32.9,3.5,3.1],[-41.2,2,2.7],[-47.6,3.3,3.1],[-52,3.4,3.1],[-58.2,2,2.7],[-61.1,2,2.7],[-71.7,3.4,3.1],[-104,3.2,3],[-112.8,2.6,3],[-117,3.2,3]])roller(m,u,w,h,w>3)
  for(const [u,w,c] of [[-21.6,1.1,0x3a4247],[-38.5,1.3,0x3a4247],[-74.6,1,0x7d8486],[-77.6,1,0xb9bdba],[-81.6,1.9,0x24292c],[-95,1.8,0x9ea3a1]])leaf(m,u,w,c)
  // Two windows one above the other and a hatch in the west wall.
  for(const y of [1.6,4.4]){m.look(dark).box(W-.05,y,9.6,.06,1.3,1.2,'');m.glass(0x2c3a44,.3,.35,y);gable(m,9.05,10.15,y+.08,()=>y+1.22,W-.09,-1);m.look(lime).box(W-.24,y+1.42,9.6,.5,.1,1.7,'')}
  // Tanks, coolers and pipes, from the pictures; their size is a guess.
  m.look({col:0x3b7fc0,rough:.5,age:.3}).bar([-21.9,9.5,17.5],[-21.9,11,17.5],.6,.6,10,true);m.look(steel).box(-23.4,9.5,19,1.8,.9,1.2,'')
  m.look({col:0xe7e9e6,rough:.5,age:.3}).bar([-82.6,9.7,9.2],[-82.6,11.3,9.2],.8,.8,10,true);m.look({col:0x7fa6c4,rough:.5,age:.4}).box(-84.6,9.7,10,1.2,1.1,1.2,'')
  const cool={col:0xe0e2de,rough:.55,metal:.15,age:.4},row=(a:number,b:number,n:number,v:number,y:number,big=false)=>{for(let i=0;i<n;i++){const u=a+(b-a)*(i+.5)/n;m.look(cool).box(u,y+.12,v,big?1:.85,big?1.5:.7,big?.8:.4,'');m.look(dark).box(u,y+(big?.95:.25),v-(big?.41:.21),big?.7:.5,.5,.02,'tb')}}
  row(-37,-28.5,6,21.8,9.5);row(-45.5,-39,5,21.6,9.5,true);row(-62,-55.2,6,21.8,9.5);row(-57.5,-51.7,5,7.4,9.5);row(-68.4,-64.2,4,7.4,9.5);row(-101,-94,5,20.4,5.9,true)
  m.look(cool);for(const u of [-90.6,-107.9])m.box(u,4.3,N-.35,.95,.8,.5,'')
  m.look({tex:TEX.rust,col:0x7c4c34,rough:.85,age:.6});m.bar([-79.4,9.95,22.4],[-60,9.95,22.4],.09,.09,5);m.look(steel);for(const u of [-26.5,-68.7,-90.2])m.bar([u,.1,N-.12],[u,9.4>6&&u<-89?6:9.6,N-.12],.05,.05,5)
}

/** Stabling shed: a nearly flat roof on slim posts, open on all sides. The trains below are those of the line (src/traffic). */
export const STABLE_H=8.8, FRAMES=14
/** The roof is made of two halves with a joint between them. */
const JOINT=-6.2
const bare:[number,number,number,number][]=[[-60,-51,-34,-26.5],[19,28,-34,-26.5]]
const posts={tex:TEX.plaster_clean,col:0x87929c,rough:.6,metal:.15,age:.45}, edge={tex:TEX.corrugated,col:0x6f777d,rough:.6,metal:.2,age:.5}
export function stabling(m:Mesher,far=false) {
  const [a,b,c,d]=STABLE,h=STABLE_H,v=(c+d)/2,y=(q:number)=>h+.35-Math.abs(q-v)*.03
  m.look(ribbed)
  m.quad([a,y(d),d],[b,y(d),d],[b,y(v),v],[a,y(v),v]);m.quad([a,y(v),v],[b,y(v),v],[b,y(c),c],[a,y(c),c])
  m.look(dark).quad([a,h-.9,c],[b,h-.9,c],[b,h-.9,d],[a,h-.9,d])
  m.look(edge);front(m,a,b,h-1,y(d),d,1);front(m,a,b,h-1,y(c),c,-1);gable(m,c,d,h-1,()=>h+.1,b,1);gable(m,c,d,h-1,()=>h+.1,a,-1)
  if(far)modulesFlat(m,a+1,b-1,c+.8,d-.8,y)
  else{
    // Seven strips along the shed; gangways between, two places left free.
    for(let i=0;i<24;i++){
      const u0=a+1.2+i*((b-a-2)/24),u1=u0+(b-a-2)/24-.55-(i%8===7?1.2:0)
      for(let j=0;j<7;j++){
        const v0=c+.7+j*2.68,v1=v0+2.05
        if(bare.some(q=>u1>q[0]&&u0<q[1]&&v1>q[2]&&v0<q[3]))continue
        modules(m,u0,u1,v0,v1,y,3,2,.2)
      }
    }
    m.look(steel).box(JOINT,h+.02,v,.5,.42,d-c+.1,'')
    m.box((a+b)/2,h-.1,c-.12,b-a+.3,.2,.26,'');m.box((a+b)/2,h-.1,d+.12,b-a+.3,.2,.26,'')
  }
  for(let i=0;i<=FRAMES;i++){
    const u=a+.35+(b-a-.7)*i/FRAMES
    m.look(posts);for(const q of [c+.3,d-.3])m.box(u,0,q,.3,h-.95,.42)
    if(far)continue
    // A frame across, haunched at both posts.
    m.box(u,h-1.35,v,.22,.5,d-c-.6,'');for(const [q,s] of [[c+.5,1],[d-.5,-1]])m.quad([u,h-2.6,q],[u,h-1.35,q+s*2.4],[u,h-1.3,q],[u,h-2.6,q]).quad([u,h-2.6,q],[u,h-1.3,q],[u,h-1.35,q+s*2.4],[u,h-2.6,q])
    m.look(concrete);for(const q of [c+.3,d-.3])m.box(u,-.2,q,.75,.5,.85)
  }
  if(far)return
  m.look(glow);for(let u=a+8;u<b;u+=14)for(const q of [-31.6,-24.2,-18.2])m.box(u,h-1.5,q,1.3,.09,.18,'')
}
const modulesFlat=(m:Mesher,u0:number,u1:number,a:number,b:number,y:(v:number)=>number)=>{m.look(cell).quad([u0,y(b)+.3,b],[u1,y(b)+.3,b],[u1,y(a)+.3,a],[u0,y(a)+.3,a])}

/** Washing shed: a narrow roof on pairs of white posts along the south side, blinds hang between them. */
export function washing(m:Mesher,far=false) {
  const [a,b,c,d]=WASH,h=7.7
  m.look(ribbed).quad([a,h,d],[b,h,d],[b,h+.35,c],[a,h+.35,c])
  m.look(dark).quad([a,h-.3,c],[b,h-.3,c],[b,h-.3,d],[a,h-.3,d])
  m.look(pillar);front(m,a,b,h-.45,h,d,1);gable(m,c,d,h-.45,()=>h+.1,b,1);gable(m,c,d,h-.45,()=>h+.1,a,-1)
  const n=far?9:18
  for(let i=0;i<=n;i++){
    const u=a+.4+(b-a-.8)*i/n
    m.look(pillar).box(u,0,d-.35,.5,h-.4,.5)
    if(far)continue
    m.box(u,0,c+.4,.36,h-.4,.36)
    if(i<n){m.look(fascia).box(u+(b-a)/n/2,3.2,d-.4,1.5,h-3.7,.1,'');m.look(pillar).box(u+1.3,0,d-.35,.3,h-.4,.3)}
  }
  m.look(brick);front(m,a,b,0,.9,d+.02,1)
}

/** Behind the west gable a train stands under blue tarpaulins, half out of the hall. guess: what is below them, and that it is two cars. */
export const COVERED=[-170,-121.4,46.8,50.4,3.9] as const
export function covered(m:Mesher,h:(u:number,v:number)=>number,far=false) {
  const [a,b,c,d,H]=COVERED,v=(c+d)/2,w=(d-c)/2,g=h((a+b)/2,v)
  if(far){m.look({col:0x2e527a,rough:.6,age:.6}).box((a+b)/2,g+.6,v,b-a,H-.6,d-c);return}
  const wob=(k:number,s:number)=>Math.sin(k*1.7+s*2.1)*.07+Math.sin(k*.63+s)*.06
  const ring=(u:number,k:number):V3[]=>[[-w-.02,.75],[-w+wob(k,1)*.8,1.9],[-w+.05+wob(k,2),2.95],[-w*.66,H-.22+wob(k,3)],[0,H+wob(k,4)*.5],[w*.66,H-.22+wob(k,5)],[w-.05+wob(k,6),2.95],[w+wob(k,7)*.8,1.9],[w+.02,.75]].map(([q,y])=>[u,g+y,v+q])
  for(const [p,q] of [[a,a+23.4],[a+24.8,b]]){
    const n=13;let last=ring(p,p)
    for(let i=1;i<=n;i++){
      const u=p+(q-p)*i/n,r=ring(u,u);m.look({tex:TEX.tarpaulin,col:[0x2b4f78,0x335777,0x274a72,0x46667f][(i*5+Math.round(p))%4&3],rough:.6,age:.75})
      for(let k=0;k+1<r.length;k++)m.quad(r[k],last[k],last[k+1],r[k+1])
      m.look({col:0x23303c,rough:.8});if(i<n&&i%2){for(const s of [2,6])m.bar(r[s===2?1:7],r[s],.014,.014,3);m.bar(r[3],r[5],.014,.014,3)}
      last=r
    }
    m.look({tex:TEX.tarpaulin,col:0x2b4f78,rough:.6,age:.75});for(const [u,e] of [[p,-1],[q,1]])m.box(u-e*.03,g+.75,v,.06,2.6,2*w-.1,'tb')
    m.look(dark).box((p+q)/2,g+.45,v,q-p-1,.35,2.3);for(const o of [3.4,5.6,q-p-5.6,q-p-3.4])for(const s of [-.75,.75])m.bar([p+o,g+.42,v+s-.06],[p+o,g+.42,v+s+.06],.42,.42,10,true)
  }
  // Small yellow and blue shunter at its end. guess: its make.
  m.look({col:0x2f5f9d,rough:.55,age:.5}).box(a-3.4,g+.45,v,3.6,.9,2);m.look({col:0xd2a21f,rough:.5,age:.5}).box(a-2.6,g+1.35,v,1.6,1.1,1.8);m.look(dark).box(a-2.6,g+1.7,v,1.64,.55,1.84,'tb')
}
export type { V3 }
