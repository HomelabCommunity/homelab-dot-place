// PCIe bandwidth by generation and lane count, and what common homelab cards need.
// Inline markup: **bold** (highlighted). Links [text](<url>) in meta.description and meta.footer.

export const meta = {
  title: 'PCIe Bandwidth: What Fits Where',
  description: [
    'PCIe bandwidth per generation and lane count, and the slot each common homelab card needs.',
    'Click the image for quick info. Click the link to see full details.',
  ],
  footer: 'GB/s per direction (PCIe is full duplex), after line encoding; real throughput is a little lower. Source: [Wikipedia: PCI Express](<https://en.wikipedia.org/wiki/PCI_Express>) (CC BY-SA 4.0).',
  accent: '#57F287',
  width: 1600,
  split: [1, 1],
  pageWidth: 1200,
};

const gb = (s) => `${s} GB/s`;

export const sections = [
  {
    title: 'Bandwidth per direction',
    side: 'top',
    table: {
      cols: [
        { name: 'Gen', kind: 'code', width: 90 }, { name: 'Rate', kind: 'key', width: 120 },
        { name: 'x1', kind: 'num' }, { name: 'x4', kind: 'num' }, { name: 'x8', kind: 'num' }, { name: 'x16', kind: 'num' },
        { name: 'Where you find it', grow: 2.6 },
      ],
      rows: [
        ['1.0', '2.5 GT/s', '0.25', '1', '2', '4', 'Pre-2007 boards.'],
        ['2.0', '5 GT/s', '0.5', '2', '4', '8', 'Older NICs and HBAs (Intel X520, LSI 9211).'],
        ['3.0', '8 GT/s', '0.98', '3.9', '7.9', '15.8', 'PowerEdge **12th–14th Gen**; Intel desktop to 10th Gen; AMD AM4 before Zen 2.'],
        ['4.0', '16 GT/s', '2', '7.9', '15.8', '31.5', 'PowerEdge **15th Gen**; Intel 11th Gen; AMD Zen 2 (X570) and EPYC Rome+.'],
        ['5.0', '32 GT/s', '3.9', '15.8', '31.5', '63', 'PowerEdge **16th Gen**; Intel 12th Gen+ (x16 slot); AMD AM5.'],
        ['6.0', '64 GT/s', '7.6', '30', '61', '121', 'Data centre only, newest platforms.'],
        ['7.0', '128 GT/s', '15', '61', '121', '242', 'Specification only (2025).'],
      ].map(([g, r, ...rest]) => [g, r, ...rest.slice(0, 4).map(gb), rest[4]]),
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
