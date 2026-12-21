// Starter embed. Copy this folder to embed/<your-name>/, edit this file, run `npm run build -- <your-name>`.
// The folder name becomes the URL: https://homelab.place/embed/<your-name>/
// Inline markup: **bold** (highlighted). Links [text](<url>) work in meta.description and on the page.

export const meta = {
  title: 'Embed Template',
  // Discord embed description (og:description), one entry per line. Plain text in Discord.
  description: [
    'A starting point for a new homelab.place embed.',
    'Click the image for quick info. Click the link to see full details.',
  ],
  // Line under the title (page + image). Leave it out for the default "This list is not complete ..." link to this folder.
  // contribute: '...',
  // Optional: footer (sources, licence), accent colour, image width (px), [left, right] column ratio, page width (px)
  footer: 'Source: wherever the data comes from.',
  // accent: '#5865F2', width: 1400, split: [1, 1], pageWidth: 1100,
  unlisted: true, // keep the template off the home page and the Embeds list
};

// Sections stack top to bottom. side: 'right' puts a section in a second column; side: 'top' spans the full width above both.
// Each section can have: title, text, table { cols, rows }, bullets.
// Column kinds: text (default, grey), key (white bold), code (blue mono), num (yellow bold), good (green bold).
// A column can also set width (px in the image; the page uses the same proportions) or grow (relative width), and align: 'right'.
export const sections = [
  {
    title: 'A table',
    table: {
      cols: [{ name: 'Name', kind: 'code', width: 160 }, { name: 'Value', kind: 'num', width: 140 }, 'Notes'],
      rows: [
        ['alpha', '1', 'Plain text, with **bold** highlights.'],
        ['beta', '2', 'Long notes wrap onto more lines in the image.'],
      ],
    },
  },
  {
    title: 'A list',
    side: 'right',
    bullets: [
      'One point per line. Keep them short.',
      '**Bold** works here too.',
    ],
  },
  {
    title: 'Plain text',
    side: 'right',
    text: 'A paragraph, for anything that is not a table or a list.',
  },
];
