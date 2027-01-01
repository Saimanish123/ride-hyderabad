// The Red Line through Dilsukhnagar, in metres of the one map (x east, z south). No imports: the ground, the traffic and the models all read it.
/** Name of the viaduct in world/areas/dilsukhnagar/decks.json */
export const RED_EAST = 'Hyderabad Metro Red Line'
type P = [number, number]
export interface Stop { id: 'musarambagh' | 'dilsukhnagar' | 'chaitanyapuri'; name: string; /** ends of the box along its middle */ a: P; b: P; /** middle of the platforms */ x: number; z: number; /** platform floor, metres above 560, used only while the viaduct is missing */ platform: number }
const stop = (id: Stop['id'], name: string, a: P, b: P, platform: number): Stop => ({ id, name, a, b, x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, platform })
/** From west to east. Musarambagh and Dilsukhnagar: the short sides of the station outlines in OpenStreetMap (ways 635386167 and 635386168, 137 and 138 m long).
 *  Chaitanyapuri has no outline there: guess: as long as the other two, round its station node 11738179197. */
export const STOPS: readonly Stop[] = [
  stop('musarambagh', 'Musarambagh', [13638.8, 7370.1], [13757.9, 7438.5], -45.2),
  stop('dilsukhnagar', 'Dilsukhnagar', [15088.8, 7684.6], [15227.2, 7686.3], -57.9),
  stop('chaitanyapuri', 'Chaitanyapuri', [16174.7, 7713.6], [16313.3, 7717], -58.9),
]
/** Traffic signals seen on street photos, which OpenStreetMap does not have (pipeline/dilsukhnagar/facts.py, SIGNALS). */
export const DILSUKHNAGAR_SIGNALS: P[] = [[14006.5, 7535.6], [14016.8, 7535.7], [14006.7, 7550.6], [14015.3, 7552.1], [15078, 7692]]
