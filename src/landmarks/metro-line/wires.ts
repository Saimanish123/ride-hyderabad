// Wires as ribbons that always look at the eye and are never thinner than about a pixel: thinner ones fade instead of flickering, as in src/props/cables.ts. One draw for each piece of a line.
import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, MeshBasicNodeMaterial } from 'three/webgpu'
import { Fn, attribute, cameraPosition, cross, float, length, max, mix, modelWorldMatrix, normalize, uniform, varyingProperty, vec3, vec4 } from 'three/tsl'
import type { Ctx } from '../../core/types.ts'
import type { Wire } from './way.ts'

const px = uniform(0.001); let mat: MeshBasicNodeMaterial | null = null
/** Half a pixel at a metre: once a frame is enough, whichever piece asks. */
export const sharpen = (c: Ctx) => { px.value = 0.45 * 2 * Math.tan(c.camera.fov * Math.PI / 360) / Math.max(400, c.renderer.domElement.height) }
function material(ctx: Ctx) {
  if (mat) return mat; const m = mat = new MeshBasicNodeMaterial(), fade: any = varyingProperty('float', 'olFade'); m.name = 'overhead line'; m.transparent = true; m.depthWrite = false; m.side = DoubleSide
  m.positionNode = Fn(() => { const p: any = attribute('position', 'vec3'), T: any = attribute('along', 'vec3'), w: any = attribute('wide', 'vec2'), V: any = (cameraPosition as any).sub((modelWorldMatrix as any).mul(vec4(p, 1)).xyz), d = length(V), half = max(w.y, d.mul(px)); fade.assign(w.y.div(half)); return p.add(normalize((cross as any)(T, V)).mul(half).mul(w.x)) })()
  m.colorNode = mix(vec3(0.022, 0.021, 0.02), vec3(0.004), ctx.env.u.night as any); m.opacityNode = (float as any)(fade).clamp(0, 1).mul(0.95); return m
}
export function wires(ctx: Ctx, list: readonly Wire[], at: readonly [number, number], y: number): Mesh {
  const P: number[] = [], T: number[] = [], W: number[] = [], I: number[] = []
  for (const q of list) { const n = q.sag ? 8 : 1, d = [q.b[0] - q.a[0], q.b[1] - q.a[1], q.b[2] - q.a[2]]; for (let i = 0; i <= n; i++) { const t = i / n, o = P.length / 3, dy = d[1] - 4 * q.sag * (1 - 2 * t), l = Math.hypot(d[0], dy, d[2]) || 1
    for (const s of [-1, 1]) { P.push(q.a[0] + d[0] * t - at[0], q.a[1] + d[1] * t - 4 * q.sag * t * (1 - t) - y, q.a[2] + d[2] * t - at[1]); T.push(d[0] / l, dy / l, d[2] / l); W.push(s, q.r) } if (i) I.push(o - 2, o - 1, o + 1, o - 2, o + 1, o) } }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('along', new BufferAttribute(new Float32Array(T), 3)); g.setAttribute('wide', new BufferAttribute(new Float32Array(W), 2)); g.setIndex(I); g.computeBoundingSphere()
  const k = new Mesh(g, material(ctx)); k.name = 'overhead line'; k.renderOrder = 3; return k
}
