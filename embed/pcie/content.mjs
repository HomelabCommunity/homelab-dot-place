// PCIe bandwidth by generation and lane count, and what common homelab cards need.
// Inline markup: **bold** (highlighted). Links [text](<url>) in meta.description and meta.footer.

export const meta = {
  title: 'PCIe Bandwidth: What Fits Where',
  description: [
    'PCIe bandwidth per generation and lane count, and the slot each common homelab card needs.',
    'Click the image for quick info. Click the link to see full details.',
  ],
  footer: 'GB/s = gigabytes per second, per direction (PCIe is full duplex), after encoding. Real throughput is a little lower because of protocol overhead. Source: [Wikipedia: PCI Express](<https://en.wikipedia.org/wiki/PCI_Express>) (CC BY-SA 4.0).',
  accent: '#57F287',
  width: 1600,
  split: [1, 1],
  pageWidth: 1200,
};

// Usable bandwidth per direction is worked out from the line rate and the encoding: GT/s × lanes × efficiency ÷ 8.
// Edit `gens` and `encodings`; the speed table is generated from them.
export const encodings = {
  '8b/10b': { signal: 'NRZ', label: '8b/10b', eff: 8 / 10, usable: '80%' },
  '128b/130b': { signal: 'NRZ', label: '128b/130b', eff: 128 / 130, usable: '~98.5%' },
  flit: { signal: 'PAM4 (2 bits per symbol)', label: 'FLIT (242 of 256 bytes)', eff: 242 / 256, usable: '~94.5%' },
};

export const gens = [
  { gen: '1.0', year: 2003, gt: 2.5, enc: '8b/10b', where: 'Pre-2007 boards.' },
  { gen: '2.0', year: 2007, gt: 5, enc: '8b/10b', where: 'Older NICs and HBAs (Intel X520, LSI 9211).' },
  { gen: '3.0', year: 2010, gt: 8, enc: '128b/130b', where: 'PowerEdge **12th–14th Gen**; Intel desktop to 10th Gen; AMD AM4 before Zen 2.' },
  { gen: '4.0', year: 2017, gt: 16, enc: '128b/130b', where: 'PowerEdge **15th Gen**; Intel 11th Gen; AMD Zen 2 (X570) and EPYC Rome+.' },
  { gen: '5.0', year: 2019, gt: 32, enc: '128b/130b', where: 'PowerEdge **16th Gen**; Intel 12th Gen+ (x16 slot); AMD AM5.' },
  { gen: '6.0', year: 2022, gt: 64, enc: 'flit', where: 'Data centre only, newest platforms.' },
  { gen: '7.0', year: 2025, gt: 128, enc: 'flit', where: 'Specification only.' },
];

const LANES = [1, 4, 8, 16];
const usable = (g, lanes) => (g.gt * lanes * encodings[g.enc].eff) / 8; // GB/s per direction
const fmt = (n) => `${n.toFixed(2)} GB/s`;

export const sections = [
  {
    title: 'Link speed: usable bandwidth per direction',
    side: 'top',
    table: {
      cols: [
        { name: 'Gen', kind: 'code', width: 80 }, { name: 'Year', kind: 'text', width: 80 }, { name: 'Per lane', kind: 'key', width: 120 },
        ...LANES.map((l) => ({ name: `x${l}`, kind: 'num', width: l === 16 ? 160 : 140 })),
        { name: 'Where you find it', grow: 1 },
      ],
      rows: gens.map((g) => [g.gen, String(g.year), `${g.gt} GT/s`, ...LANES.map((l) => fmt(usable(g, l))), g.where]),
    },
  },
  {
    title: 'Encoding overhead',
    side: 'right',
    text: 'Part of every transfer is encoding, not data. **Usable GB/s = GT/s × lanes × usable share ÷ 8**. Figures above already include it.',
    table: {
      cols: [{ name: 'Version', kind: 'code', width: 190 }, { name: 'Encoding' }, { name: 'Usable', kind: 'good', width: 90, align: 'right' }],
      rows: Object.entries(encodings).map(([id, e]) => [
        gens.filter((g) => g.enc === id).map((g) => g.gen).join(' / '),
        `**${e.label}**, ${e.signal}`,
        e.usable,
      ]),
    },
  },
  {
    title: 'What a card needs',
    table: {
      cols: [{ name: 'Card', kind: 'key', grow: 1.25 }, { name: 'Needs', kind: 'num', width: 120 }, { name: 'Minimum link', kind: 'good', grow: 1.1 }],
      rows: [
        ['1 / 2.5 GbE NIC', '0.3 GB/s', '2.0 x1'],
        ['10 GbE, 1 port', '1.25 GB/s', '3.0 x2 or 2.0 x4'],
        ['10 GbE, 2 ports', '2.5 GB/s', '3.0 x4 or 2.0 x8'],
        ['25 GbE, 2 ports', '6.25 GB/s', '3.0 x8 or 4.0 x4'],
        ['40 GbE, 1 port', '5 GB/s', '3.0 x8'],
        ['100 GbE, 1 port', '12.5 GB/s', '3.0 x16 or 4.0 x8'],
        ['NVMe SSD, Gen3', '3.5 GB/s', '3.0 x4'],
        ['NVMe SSD, Gen4', '7 GB/s', '4.0 x4'],
        ['HBA, 8 hard drives', '2 GB/s', '3.0 x4 or 2.0 x8'],
        ['GPU for transcoding', 'Low', 'x4 is plenty'],
      ],
    },
  },
  {
    title: 'Rules of thumb',
    side: 'right',
    bullets: [
      'A link runs at the **lower** generation and the **fewer** lanes of the card and the slot. A 4.0 card in a 3.0 slot runs at 3.0.',
      'Slot size is not wiring: a full-length x16 slot is often wired **x4** or **x8**. Check the manual for "x16 (x4 mode)".',
      'Chipset slots and M.2 share **one uplink** to the CPU, and some share lanes with each other: filling one can disable another.',
      'Cards fit **larger** slots. An open-ended slot also takes a longer card, at the slot\'s lane count.',
      '**Bifurcation** splits an x16 slot into x4/x4/x4/x4 for multi-NVMe adapters. The BIOS must support it; otherwise use a card with a PCIe switch (PLX).',
      'Old cards still work in new slots: PCIe is backward and forward compatible.',
    ],
  },
];
