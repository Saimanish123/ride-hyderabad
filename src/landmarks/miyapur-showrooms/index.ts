// South side of the highway at the end of the Red Line, from Kajaria in the east to Good Vibes Liquors in the west: what the plain houses of the district cannot show. Facts: docs/research/landmarks/miyapur-showrooms.json.
import type { Landmark } from '../index.ts'
import { AT } from './kit.ts'
import * as houses from './houses.ts'
import * as plot from './plot.ts'
import * as sheds from './sheds.ts'

const row: Landmark = {
  id: 'miyapur-showrooms', name: 'Showrooms at the end of the Red Line', at: AT, r: 95, reach: 260, closeReach: 60,
  far(m, c, y) { sheds.tiles(true)(m, c, y); sheds.blue(true)(m, c, y); plot.boards(true)(m, c, y); plot.yard(true)(m, c, y); plot.earth(m, c, y); houses.vibes(true)(m, c, y); houses.kajaria(true)(m, c, y); houses.ward(true)(m, c, y) },
  near: sheds.tiles(false),
  parts: [sheds.blue(false), sheds.paving, plot.earth, plot.dirt, plot.boards(false), plot.yard(false), houses.vibes(false), houses.face, houses.names, houses.kajaria(false), houses.ward(false), houses.court, houses.forecourt],
  solids(s, c) { sheds.solids(s, c); plot.solids(s, c); houses.solids(s, c) },
}
export default row
