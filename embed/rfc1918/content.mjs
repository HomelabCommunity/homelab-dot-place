// RFC 1918 private IPv4 ranges, the other special ranges to keep off your LAN, and a subnet size cheat sheet.
// Inline markup: **bold** (highlighted). Links [text](<url>) in meta.description and meta.footer.

export const meta = {
  title: 'Private IP Ranges (RFC 1918)',
  description: [
    'Which IP ranges are private, which special ranges to avoid, and how big each subnet size is.',
    'Click the image for quick info. Click the link to see full details.',
  ],
  footer: 'Sources: [RFC 1918](<https://www.rfc-editor.org/rfc/rfc1918>), [RFC 6890](<https://www.rfc-editor.org/rfc/rfc6890>) (special-purpose registry), [RFC 4193](<https://www.rfc-editor.org/rfc/rfc4193>) (IPv6 ULA).',
  accent: '#A5ACFF',
  width: 1600,
  split: [1.3, 1],
  pageWidth: 1200,
};

const R = (first, last) => `${first} – ${last}`;

export const sections = [
  {
    title: 'Private ranges: use these for your LAN',
    side: 'top',
    table: {
      cols: [
        { name: 'Block', kind: 'code', width: 210 }, { name: 'Range', kind: 'key', width: 380 },
        { name: 'Mask', kind: 'key', width: 160 }, { name: 'Addresses', kind: 'num', width: 150 }, { name: 'Notes' },
      ],
      rows: [
        ['10.0.0.0/8', R('10.0.0.0', '10.255.255.255'), '255.0.0.0', '16,777,216', 'The most room: 65,536 /24 subnets.'],
        ['172.16.0.0/12', R('172.16.0.0', '172.31.255.255'), '255.240.0.0', '1,048,576', 'Only **172.16 – 172.31**, not all of 172.x. Docker uses 172.17+ by default.'],
        ['192.168.0.0/16', R('192.168.0.0', '192.168.255.255'), '255.255.0.0', '65,536', 'Consumer routers usually default to 192.168.0.x or 192.168.1.x.'],
      ],
    },
  },
  {
    title: 'Special ranges: not meant for LAN, use with caution',
    side: 'top',
    table: {
      cols: [{ name: 'Block', kind: 'code', width: 210 }, { name: 'Range', kind: 'key', width: 380 }, { name: 'What it is' }],
      rows: [
        ['100.64.0.0/10', R('100.64.0.0', '100.127.255.255'), '**CGNAT** (carrier-grade NAT) shared space, RFC 6598. Tailscale uses this.'],
        ['169.254.0.0/16', R('169.254.0.0', '169.254.255.255'), '**APIPA / link-local**: self-assigned when no DHCP server answers. Usually a sign of a DHCP problem.'],
        ['127.0.0.0/8', R('127.0.0.0', '127.255.255.255'), '**Loopback**: the machine itself.'],
        ['192.0.2.0/24', R('192.0.2.0', '192.0.2.255'), '**Documentation** (TEST-NET-1, RFC 5737): for examples only, never routed.'],
        ['198.51.100.0/24', R('198.51.100.0', '198.51.100.255'), '**Documentation** (TEST-NET-2, RFC 5737): for examples only, never routed.'],
        ['203.0.113.0/24', R('203.0.113.0', '203.0.113.255'), '**Documentation** (TEST-NET-3, RFC 5737): for examples only, never routed.'],
        ['198.18.0.0/15', R('198.18.0.0', '198.19.255.255'), '**Benchmarking** (RFC 2544): for network device testing.'],
        ['224.0.0.0/4', R('224.0.0.0', '239.255.255.255'), '**Multicast**.'],
      ],
    },
  },
  {
    title: 'Tips',
    bullets: [
      'Avoid **192.168.0.x, 192.168.1.x and 10.0.0.x** at home: they clash with hotel, office and friends\' networks when you VPN in.',
      'Pick a **random second octet** in 10.0.0.0/8 instead (for example 10.37.x.x): another network you connect to is unlikely to use the same one.',
      'A simple plan: **10.<random>.<VLAN>.0/24**, one /24 per VLAN with the VLAN ID as the third octet.',
      'Private addresses aren\'t routed on the internet: you need NAT, a VPN or a tunnel to reach in or out.',
    ],
  },
  {
    title: 'IPv6',
    table: {
      cols: [{ name: 'Block', kind: 'code', width: 150 }, { name: 'What it is' }],
      rows: [
        ['fd00::/8', '**Private** (ULA, RFC 4193). Generate a random /48 inside it.'],
        ['fe80::/10', '**Link-local**: every interface has one.'],
      ],
    },
  },
  {
    title: 'Subnet sizes',
    side: 'right',
    table: {
      cols: [{ name: 'CIDR', kind: 'code', width: 66 }, { name: 'Mask', kind: 'key', width: 178 }, { name: 'Addresses', kind: 'num', align: 'right', width: 112 }, { name: 'Hosts', kind: 'good', align: 'right' }],
      rows: [
        ['/16', '255.255.0.0', '65,536', '65,534'],
        ['/20', '255.255.240.0', '4,096', '4,094'],
        ['/22', '255.255.252.0', '1,024', '1,022'],
        ['/23', '255.255.254.0', '512', '510'],
        ['/24', '255.255.255.0', '256', '254'],
        ['/25', '255.255.255.128', '128', '126'],
        ['/26', '255.255.255.192', '64', '62'],
        ['/27', '255.255.255.224', '32', '30'],
        ['/28', '255.255.255.240', '16', '14'],
        ['/29', '255.255.255.248', '8', '6'],
        ['/30', '255.255.255.252', '4', '2'],
        ['/31', '255.255.255.254', '2', '2 (point-to-point)'],
        ['/32', '255.255.255.255', '1', '1 (single host)'],
      ],
    },
  },
];
