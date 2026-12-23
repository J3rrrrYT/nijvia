export const fixtures = [
  {
    cargo: [
      [1, 'Pearls', 'Coral', 80],
      [2, 'Spices', 'Mist', 35],
      [3, 'Gold', 'Coral', 150],
      [4, 'Silk', 'Reef', 65],
      [5, 'Jade', 'Mist', 120],
      [6, 'Tea', 'Reef', 20],
      [7, 'Silver', 'Coral', 95],
      [8, 'Salt', 'Mist', 15],
    ],
    ports: [
      ['Coral', 'India', '2026-01-01'],
      ['Mist', 'Japan', '2026-01-19'],
      ['Reef', 'Italy', '2026-02-01'],
      ['Bay', null, '2026-04-30'],
      ['Lake', 'India', '2026-06-08'],
    ],
  },
  {
    cargo: [
      [1, 'Salt', 'Mist', 81],
      [2, 'Sugar', 'Reef', 95],
      [3, 'Lime', 'Mist', 35],
      [4, 'Ink', 'Coral', 12],
      [6, 'Steel', 'Coral', 95],
      [7, ' Wool ', 'Reef', 100],
      [8, 'Tea', 'Mist', 100],
      [10, 'Sage', 'Reef', 80],
      [11, 'Oil', 'Bay', 35],
    ],
    ports: [
      ['Coral', 'Chile', '2026-02-27'],
      ['Mist', null, '2026-03-01'],
      ['Reef', 'Japan', '2026-06-30'],
      ['Bay', 'Chile', '2026-09-01'],
    ],
  },
  {
    cargo: [
      [1, 'Tea', 'Coral', 27],
      [2, 'Mint', 'Mist', 29],
      [3, 'Sap', 'Reef', 77],
      [4, 'Iron', 'Coral', 102],
      [5, 'Oil', 'Mist', 102],
      [6, 'Ink', 'Mist', 102],
    ],
    ports: [
      ['Reef', 'Japan', '2027-10-01'],
      ['Coral', null, '2026-12-30'],
      ['Mist', 'Japan', '2026-03-03'],
      ['Haven', null, '2026-01-19'],
      ['Fog', 'India', '2026-01-02'],
      ['Hill', 'India', '2027-11-10'],
    ],
  },
]
export const fields = { cargo: ['id', 'item', 'port', 'coins'], ports: ['port', 'country', 'arrival'] }
