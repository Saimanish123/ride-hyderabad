import type { Marks } from '../../people/marks'
// Feet of the stairs, platforms and autos of the three stations. Places come from WAYS in stations.ts and STOPS in areas/dilsukhnagar/transit.ts, written out with
// y = platform floor (deck of decks.json + 1.32). guess: all numbers and hours, taken over from the Blue Line's stations.
export const PEOPLE: Marks = {
  exit: [
    { x: 13773.6, z: 7426.7, h: 120, n: 7, note: 'Musarambagh: foot of the NE stair' },
    { x: 13688.0, z: 7380.4, h: 120, n: 7, note: 'Musarambagh: foot of the NW stair' },
    { x: 13750.6, z: 7455.5, h: 120, n: 7, note: 'Musarambagh: foot of the SE stair' },
    { x: 13628.8, z: 7385.7, h: 300, n: 7, note: 'Musarambagh: foot of the SW stair' },
    { x: 15177.6, z: 7671.9, h: 271, n: 7, note: 'Dilsukhnagar: foot of the NE stair' },
    { x: 15154.3, z: 7671.7, h: 91, n: 7, note: 'Dilsukhnagar: foot of the NW stair' },
    { x: 15225.4, z: 7703.9, h: 91, n: 7, note: 'Dilsukhnagar: foot of the SE stair' },
    { x: 15090.2, z: 7701.3, h: 271, n: 7, note: 'Dilsukhnagar: foot of the SW stair' },
    { x: 16310.7, z: 7731.3, h: 91, n: 7, note: 'Chaitanyapuri: foot of the SE stair' },
    { x: 16222.8, z: 7729.2, h: 91, n: 7, note: 'Chaitanyapuri: foot of the SW stair' },
    { x: 16311.4, z: 7702.5, h: 91, n: 7, note: 'Chaitanyapuri: foot of the NE stair' },
    { x: 16223.5, z: 7700.4, h: 91, n: 7, note: 'Chaitanyapuri: foot of the NW stair' },
  ],
  wait: [
    { x: 13666.4, z: 7395.7, h: 30, n: 5, y: -45.17, hours: [6, 23], gap: 1.1, row: 120, note: 'Musarambagh: platform, before the yellow line' },
    { x: 13694.0, z: 7411.9, h: 30, n: 6, y: -45.17, hours: [6, 23], gap: 1.1, row: 120, note: 'Musarambagh: platform, before the yellow line' },
    { x: 13721.6, z: 7428.2, h: 30, n: 4, y: -45.18, hours: [6, 23], gap: 1.1, row: 120, note: 'Musarambagh: platform, before the yellow line' },
    { x: 13671.6, z: 7386.7, h: 210, n: 5, y: -45.17, hours: [6, 23], gap: 1.1, row: 120, note: 'Musarambagh: platform, before the yellow line' },
    { x: 13699.1, z: 7402.9, h: 210, n: 6, y: -45.17, hours: [6, 23], gap: 1.1, row: 120, note: 'Musarambagh: platform, before the yellow line' },
    { x: 13726.7, z: 7419.1, h: 210, n: 4, y: -45.18, hours: [6, 23], gap: 1.1, row: 120, note: 'Musarambagh: platform, before the yellow line' },
    { x: 15125.9, z: 7691.4, h: 1, n: 5, y: -57.91, hours: [6, 23], gap: 1.1, row: 91, note: 'Dilsukhnagar: platform, before the yellow line' },
    { x: 15157.9, z: 7691.9, h: 1, n: 6, y: -57.92, hours: [6, 23], gap: 1.1, row: 91, note: 'Dilsukhnagar: platform, before the yellow line' },
    { x: 15189.9, z: 7692.7, h: 1, n: 4, y: -57.92, hours: [6, 23], gap: 1.1, row: 91, note: 'Dilsukhnagar: platform, before the yellow line' },
    { x: 15126.1, z: 7681.0, h: 181, n: 5, y: -57.91, hours: [6, 23], gap: 1.1, row: 91, note: 'Dilsukhnagar: platform, before the yellow line' },
    { x: 15158.0, z: 7681.5, h: 181, n: 6, y: -57.92, hours: [6, 23], gap: 1.1, row: 91, note: 'Dilsukhnagar: platform, before the yellow line' },
    { x: 15190.0, z: 7682.3, h: 181, n: 4, y: -57.92, hours: [6, 23], gap: 1.1, row: 91, note: 'Dilsukhnagar: platform, before the yellow line' },
    { x: 16211.9, z: 7719.8, h: 1, n: 5, y: -58.88, hours: [6, 23], gap: 1.1, row: 91, note: 'Chaitanyapuri: platform, before the yellow line' },
    { x: 16243.9, z: 7720.6, h: 1, n: 6, y: -58.87, hours: [6, 23], gap: 1.1, row: 91, note: 'Chaitanyapuri: platform, before the yellow line' },
    { x: 16275.9, z: 7721.3, h: 1, n: 4, y: -58.87, hours: [6, 23], gap: 1.1, row: 91, note: 'Chaitanyapuri: platform, before the yellow line' },
    { x: 16212.1, z: 7709.4, h: 181, n: 5, y: -58.88, hours: [6, 23], gap: 1.1, row: 91, note: 'Chaitanyapuri: platform, before the yellow line' },
    { x: 16244.1, z: 7710.2, h: 181, n: 6, y: -58.87, hours: [6, 23], gap: 1.1, row: 91, note: 'Chaitanyapuri: platform, before the yellow line' },
    { x: 16276.1, z: 7710.9, h: 181, n: 4, y: -58.87, hours: [6, 23], gap: 1.1, row: 91, note: 'Chaitanyapuri: platform, before the yellow line' },
  ],
}
