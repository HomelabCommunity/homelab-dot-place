// Single source of truth. The page, the Discord image and discord.md are all built from this.
// The "you need X or newer" sentences are worked out from `platforms` automatically: edit the table, not the sentences.
// Inline markup: **bold**. Links ([text](<url>)) only in meta.description.

export const meta = {
  title: 'Intel Quick Sync: What Do You Need?',
  repo: 'https://github.com/rebrch/homelab-discord-embeds/tree/qsv',
  description: [
    'The minimum Intel CPU or Arc GPU for hardware encoding and decoding each codec with Quick Sync.',
    'Encoding HEVC needs Kaby Lake or newer. Encoding AV1 needs Meteor Lake or an Arc card.',
    'This list is not complete, you can help by [expanding it](<https://github.com/rebrch/homelab-discord-embeds/tree/qsv>)',
  ],
  source: {
    name: 'Wikipedia: Intel Quick Sync Video, hardware decoding and encoding',
    url: 'https://en.wikipedia.org/w/index.php?title=Intel_Quick_Sync_Video&oldid=1375324355#Hardware_decoding_and_encoding',
    license: 'CC BY-SA 4.0',
  },
};

// Platform lines. "X or newer" is only ever said within one line.
export const lines = {
  core: 'Core',
  low: 'Low-power',
  arc: 'Arc GPU',
};

// Codecs, in display order. `group` puts a divider before less common codecs.
export const codecs = [
  { id: 'h264', name: 'H.264 (AVC)' },
  { id: 'hevc8', name: 'HEVC 8-bit' },
  { id: 'hevc10', name: 'HEVC 10-bit' },
  { id: 'hevc12', name: 'HEVC 12-bit' },
  { id: 'vp9_8', name: 'VP9 8-bit' },
  { id: 'vp9_10', name: 'VP9 10-bit' },
  { id: 'vp9_12', name: 'VP9 12-bit' },
  { id: 'av1', name: 'AV1' },
  { id: 'vvc', name: 'VVC (H.266)' },
  { id: 'h264_10', name: 'H.264 10-bit', group: 'Less common' },
  { id: 'mpeg2', name: 'MPEG-2' },
  { id: 'vc1', name: 'VC-1' },
  { id: 'jpeg', name: 'JPEG / MJPEG' },
  { id: 'vp8', name: 'VP8' },
];

// The headline sentences at the top: "If you want to <cap> <label>, you need ...".
export const headlines = [
  { cap: 'encode', codec: 'h264', label: 'H.264' },
  { cap: 'encode', codec: 'hevc10', label: 'HEVC', aside: '8-bit only: Skylake' },
  { cap: 'encode', codec: 'av1', label: 'AV1' },
  { cap: 'decode', codec: 'av1', label: 'AV1' },
];

// One row per platform, oldest first within each line.
// s = support per codec id: 'full' = encode + decode, 'dec' = decode only,
// 'hyb' = Linux hybrid driver only (counted as not supported). Leave a codec out for no support.
export const platforms = [
  { id: 'snb', name: 'Sandy Bridge', short: 'Sandy Bridge', line: 'core', gpu: '6', cpus: 'Core 2nd gen (i5-2500) · Xeon E3 v1',
    s: { h264: 'full', mpeg2: 'dec', vc1: 'dec' } },
  { id: 'ivb', name: 'Ivy Bridge', short: 'Ivy Bridge', line: 'core', gpu: '7', cpus: 'Core 3rd gen (i5-3470) · Xeon E3 v2',
    s: { h264: 'full', mpeg2: 'full', vc1: 'dec', jpeg: 'dec' } },
  { id: 'hsw', name: 'Haswell', short: 'Haswell', line: 'core', gpu: '7.5', cpus: 'Core 4th gen (i5-4570) · Xeon E3 v3',
    s: { h264: 'full', mpeg2: 'full', vc1: 'dec', jpeg: 'dec', vp8: 'hyb' } },
  { id: 'hswr', name: 'Haswell Refresh', short: 'Haswell Refresh', line: 'core', gpu: '7.5', cpus: 'Core 4th gen refresh (i7-4790)',
    s: { h264: 'full', vp9_8: 'hyb', mpeg2: 'full', vc1: 'dec', jpeg: 'dec', vp8: 'hyb' } },
  { id: 'bdw', name: 'Broadwell', short: 'Broadwell', line: 'core', gpu: '8', cpus: 'Core 5th gen (i5-5250U) · Xeon E3 v4',
    s: { h264: 'full', vp9_8: 'hyb', mpeg2: 'full', vc1: 'dec', jpeg: 'dec', vp8: 'dec' } },
  { id: 'skl', name: 'Skylake', short: 'Skylake', line: 'core', gpu: '9', cpus: 'Core 6th gen (i5-6500) · Xeon E3 v5',
    s: { h264: 'full', hevc8: 'full', vp9_8: 'hyb', mpeg2: 'full', vc1: 'dec', jpeg: 'full', vp8: 'full' } },
  { id: 'kbl', name: 'Kaby / Coffee / Comet / Whiskey Lake', short: 'Kaby Lake', line: 'core', gpu: '9.5', cpus: 'Core 7th–10th gen (i5-8500) · Xeon E3 v6, E-2100/2200',
    s: { h264: 'full', hevc8: 'full', hevc10: 'full', vp9_8: 'dec', vp9_10: 'dec', mpeg2: 'full', vc1: 'dec', jpeg: 'full', vp8: 'full' } },
  { id: 'icl', name: 'Ice Lake', short: 'Ice Lake', line: 'core', gpu: '11', cpus: 'Core 10th gen mobile (i7-1065G7)',
    s: { h264: 'full', hevc8: 'full', hevc10: 'full', vp9_8: 'full', vp9_10: 'full', mpeg2: 'full', vc1: 'dec', jpeg: 'full', vp8: 'full' } },
  { id: 'tgl', name: 'Tiger Lake', short: 'Tiger Lake', line: 'core', gpu: '12 (Xe)', cpus: 'Core 11th gen mobile (i5-1135G7)',
    s: { h264: 'full', hevc8: 'full', hevc10: 'full', hevc12: 'full', vp9_8: 'full', vp9_10: 'full', vp9_12: 'dec', av1: 'dec', mpeg2: 'full', vc1: 'dec', jpeg: 'full', vp8: 'dec' } },
  { id: 'rkl', name: 'Rocket Lake', short: 'Rocket Lake', line: 'core', gpu: '12 (Xe)', cpus: 'Core 11th gen desktop (i5-11400) · Xeon E-2300',
    s: { h264: 'full', hevc8: 'full', hevc10: 'full', hevc12: 'full', vp9_8: 'full', vp9_10: 'full', vp9_12: 'dec', av1: 'dec', mpeg2: 'full', vc1: 'dec', jpeg: 'full' } },
  { id: 'adl', name: 'Alder Lake / Raptor Lake', short: 'Alder/Raptor Lake', line: 'core', gpu: '12.2', cpus: 'Core 12th–14th gen (i5-12500) · N100, N150, N305',
    s: { h264: 'full', hevc8: 'full', hevc10: 'full', hevc12: 'full', vp9_8: 'full', vp9_10: 'full', vp9_12: 'dec', av1: 'dec', mpeg2: 'full', vc1: 'dec', jpeg: 'full' } },
  { id: 'mtl', name: 'Meteor Lake / Arrow Lake', short: 'Meteor Lake', line: 'core', gpu: '12.7', cpus: 'Core Ultra Series 1 (155H) · Core Ultra 200S/H',
    s: { h264: 'full', hevc8: 'full', hevc10: 'full', hevc12: 'dec', vp9_8: 'full', vp9_10: 'full', vp9_12: 'dec', av1: 'full', mpeg2: 'dec', jpeg: 'full', vp8: 'dec' } },
  { id: 'lnl', name: 'Lunar Lake', short: 'Lunar Lake', line: 'core', gpu: 'Xe 2', cpus: 'Core Ultra 200V',
    s: { h264: 'full', hevc8: 'full', hevc10: 'full', hevc12: 'dec', vp9_8: 'full', vp9_10: 'full', vp9_12: 'dec', av1: 'full', vvc: 'dec', mpeg2: 'dec', jpeg: 'full', vp8: 'dec' } },
  { id: 'ptl', name: 'Panther Lake', short: 'Panther Lake', line: 'core', gpu: 'Xe 3', cpus: 'Core Ultra Series 3',
    s: { h264: 'full', h264_10: 'dec', hevc8: 'full', hevc10: 'full', hevc12: 'dec', vp9_8: 'full', vp9_10: 'full', vp9_12: 'dec', av1: 'full', vvc: 'dec', mpeg2: 'dec', jpeg: 'full', vp8: 'dec' } },
  { id: 'bsw', name: 'Braswell / Cherry Trail', short: 'Braswell', line: 'low', gpu: '8', cpus: 'Celeron/Pentium N3000–N3710 · Atom x5/x7',
    s: { h264: 'full', hevc8: 'dec', vp9_8: 'hyb', mpeg2: 'full', vc1: 'dec', jpeg: 'full', vp8: 'full' } },
  { id: 'apl', name: 'Apollo Lake', short: 'Apollo Lake', line: 'low', gpu: '9', cpus: 'Celeron J3455, N3450 · Pentium N4200',
    s: { h264: 'full', hevc8: 'full', hevc10: 'dec', vp9_8: 'dec', mpeg2: 'full', vc1: 'dec', jpeg: 'full', vp8: 'full' } },
  { id: 'glk', name: 'Gemini Lake', short: 'Gemini Lake', line: 'low', gpu: '9.5', cpus: 'Celeron J4125, N4100 · Pentium Silver J5005',
    s: { h264: 'full', hevc8: 'full', hevc10: 'dec', vp9_8: 'dec', vp9_10: 'dec', mpeg2: 'full', vc1: 'dec', jpeg: 'full', vp8: 'full' } },
  { id: 'jsl', name: 'Jasper Lake', short: 'Jasper Lake', line: 'low', gpu: '11', cpus: 'Celeron N5105, N4500 · Pentium Silver N6005',
    s: { h264: 'full', hevc8: 'full', hevc10: 'full', vp9_8: 'full', vp9_10: 'full', mpeg2: 'dec', vc1: 'dec', jpeg: 'full', vp8: 'dec' } },
  { id: 'acm', name: 'Arc Alchemist', short: 'Alchemist', line: 'arc', gpu: '12.7', cpus: 'Arc A310, A380, A580, A750, A770',
    s: { h264: 'full', hevc8: 'full', hevc10: 'full', hevc12: 'dec', vp9_8: 'full', vp9_10: 'full', vp9_12: 'dec', av1: 'full', mpeg2: 'dec', vc1: 'dec', jpeg: 'full' } },
  { id: 'bmg', name: 'Arc Battlemage', short: 'Battlemage', line: 'arc', gpu: 'Xe 2', cpus: 'Arc B570, B580',
    s: { h264: 'full', hevc8: 'full', hevc10: 'full', hevc12: 'dec', vp9_8: 'full', vp9_10: 'full', vp9_12: 'dec', av1: 'full', mpeg2: 'dec', jpeg: 'full', vp8: 'dec' } },
];

export const notes = [
  'No integrated graphics, no Quick Sync: Core **F** models and most Xeons (every multi-socket Xeon) need an Arc card instead.',
  'Up to Gemini Lake, HEVC and VP9 are 4:2:0 only. Panther Lake adds AV1 4:4:4.',
  'Some older chips get extra VP8/VP9 support on Linux through a hybrid (partly software) driver; it is not counted here.',
];
