// The wording of the page and the Discord image. The machines, picks, dates and sources are in data.json, which update.mjs
// writes from the spreadsheet in https://github.com/DragonDrew/homelab-mini-pcs (CC BY 4.0). Never edit data.json by hand.
// Inline markup: **bold**. Links ([text](<url>)) only in meta.contribute, meta.description and meta.source.
import { readFile } from 'node:fs/promises';

const data = JSON.parse(await readFile(new URL('data.json', import.meta.url), 'utf8'));

export const meta = {
  title: 'Homelab Mini PCs',
  // Line under the title
  contribute: 'Data by [DragonDrew](<https://github.com/DragonDrew/homelab-mini-pcs>). Found a mistake, or can measure a "No test" model? [Open an issue](<https://github.com/DragonDrew/homelab-mini-pcs/issues>)',
  // Linked under the title, page only
  spreadsheet: 'https://github.com/DragonDrew/homelab-mini-pcs',
  // Discord embed description (og:description), one entry per line
  description: [
    'Mini PCs commonly used in homelabs, compared: CPU, RAM, Quick Sync streams, networking, storage and idle power.',
    'Click the image for quick info. Click the link to see full details and sources.',
  ],
  // Extra text after the contribution line, image only
  imageNote: 'See the main link and repo for details.',
  // Added after the source line, image only (the page has the Sources panel)
  imageCredit: `Stream data: quicksync.ktz.me by ironicbadger, ${data.dates.streams}. Specs checked ${data.dates.specs}.`,
  source: '[Homelab mini PCs](<https://github.com/DragonDrew/homelab-mini-pcs>) by DragonDrew, [CC BY 4.0](<https://creativecommons.org/licenses/by/4.0/>). Restyled for homelab.place; the data is unchanged.',
};

// The sentences at the top: "If you want <want>, get <get>."
export const headlines = data.headlines;
export const office = { title: 'Office minis, mostly bought used', models: data.office }; // main table, grouped by CPU
export const consumer = { title: 'Consumer and enthusiast minis', models: data.consumer }; // right-hand panel, grouped by section
export const cpus = data.cpus;
export const sources = data.sources; // the fold-out Sources panel, page only

// Notes: the first list goes under the main table, the second in its own panel on the right.
export const notes = [
  {
    title: 'Reading the numbers',
    items: [
      '**Streams:** how many same-resolution transcodes run at once in real time: 1080p H.264, 1080p HEVC (8-bit) and 4K H.264. **Not a 4K-to-1080p Plex or Jellyfin limit.**',
      'Each figure is the median for that iGPU, from i5 and Ultra 5 chips where tested. **10+** means the test stopped at 10. An asterisk (*) means one tester only, so a rough guide.',
      'The H.264 tests decode on the CPU, so CPU speed affects them. The HEVC test uses Quick Sync for both. Ultra 5 235T figures come from the 65 W Ultra 5 235, which has the same iGPU.',
      '**Idle:** measured at the wall by reviewers, sometimes with a different CPU. "No test" means no reliable figure was found.',
    ],
  },
  {
    title: 'Before you buy',
    items: [
      '**Sold with several CPU generations:** the row shows one typical chip. Another generation can have a different iGPU and stream count, so check the listing.',
      '**DDR4/5:** sold with either, so check the unit before buying RAM. HP 600 G9 DDR4 versions have one RAM slot, a 16 GB maximum and no 2.5" drive.',
      'Risers, drive brackets and 2.5 GbE options are often sold separately. RAM is the official maximum.',
      '**Cores:** C / T = cores / threads. P, E and LP = performance, efficient and low-power cores. GHz = max boost.',
      '**Not from official spec sheets:** the M90q Gen 2 PCIe slot, the PCIe card taking the 2.5" bay on the M90q Gen 2 to Gen 4, AV1 on N-series and Core Ultra, and EU / Xe core counts.',
    ],
  },
];
