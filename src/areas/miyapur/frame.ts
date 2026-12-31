// Where the short numbers written in the files of this area become metres of the one map (docs/AREAS.md).
// Miyapur was measured in metres east and south of 17.495 N, 78.362 E. Those numbers are easier to read and to compare with the notes in docs/research/landmarks,
// so tables may keep them; what a file hands to the game is metres of the map. The JSON files hold metres of the map already. The same for the bakes: pipeline/miyapur/frame.py.
import type { Ground } from '../../core/ground.ts'
import type { Point } from './geometry.ts'

export const OX=-2230.452, OZ=-6308.076
export const here=(x:number,z:number):Point=>[x+OX,z+OZ]
export const places=(p:readonly (readonly [number,number])[]):Point[]=>p.map(([x,z])=>here(x,z))
/** Rows of a table that begin with a place. */
export const rows=<R extends readonly [number,number,...unknown[]]>(table:readonly R[]):R[]=>table.map(([x,z,...rest])=>[x+OX,z+OZ,...rest] as unknown as R)
/** Records with a place in them. */
export const moved=<T extends {x:number;z:number}>(list:readonly T[]):T[]=>list.map(q=>({...q,x:q.x+OX,z:q.z+OZ}))
/** The ground, asked for in Miyapur's own numbers. */
export const near=(g:Pick<Ground,'base'>)=>({base:(x:number,z:number)=>g.base(x+OX,z+OZ)}) as Ground
