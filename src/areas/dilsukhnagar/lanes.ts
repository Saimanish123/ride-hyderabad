// How full the roadside of Dilsukhnagar's lanes is. guess: the open street photos show two-wheelers along most house fronts; nobody has counted them.
/** Box of the area, as in src/core/areas.json. */
const [X0, Z0, X1, Z1] = [13600, 7000, 16340, 9900]
export const packed = (x: number, z: number) => x > X0 && x < X1 && z > Z0 && z < Z1
/** Shortest lane that gets vehicles; how likely a stretch of 26 m is taken, by rank of the road (2 to 4); share of two-wheelers, and of cars after them; share of the rows that stand along the wall, one behind the other. */
export const SHORTEST = 21, TAKEN: Record<number, number> = { 2: .7, 3: .66, 4: .55 }, WHEELS2 = .78, CARS = .94, ALONG = .4
