// Builds the whole site into dist/:
//   dist/embed/<name>/   one folder per embed/<name>/build.mjs
//   dist/index.html      homelab.place front page listing the embeds (+ its own card.png)
//   dist/_headers        from public/
// `npm run build -- qsv pcie` builds only those embeds (the front page and _headers are always rebuilt).
import { readdir, copyFile, mkdir, writeFile, access } from 'node:fs/promises';
import { BASE_URL, REPO, root, dist } from './lib/site.mjs';
import { buildSimple } from './lib/simple.mjs';

const embedDir = new URL('embed/', root);
const names = [];
for (const d of (await readdir(embedDir, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
  try { await access(new URL(`${d}/build.mjs`, embedDir)); names.push(d); } catch { /* not an embed */ }
}
const only = process.argv.slice(2);
const unknown = only.filter((n) => !names.includes(n));
if (unknown.length) throw new Error(`No embed/${unknown.join(', embed/')}/build.mjs. Embeds: ${names.join(', ')}`);

for (const n of names) {
  if (only.length && !only.includes(n)) continue;
  await import(new URL(`${n}/build.mjs`, embedDir)); // each build writes dist/embed/<n>/ at import (top-level await)
}

// ---------- front page ----------
const embeds = [];
for (const n of names) {
  const { meta } = await import(new URL(`${n}/content.mjs`, embedDir));
  embeds.push({ name: n, meta });
}
const listed = embeds.filter((e) => !e.meta.unlisted);
const home = {
  meta: {
    title: 'homelab.place',
    description: [
      'Quick-reference cards for homelab chats. Post a link in Discord and it shows as an image.',
      ...listed.map((e) => `${e.name}: ${e.meta.title}`),
    ],
    contribute: `Post a link in Discord and it shows as an image. [Add or fix one](<${REPO}>).`,
    width: 1400,
    unlisted: true,
  },
  sections: [
    {
      title: 'Embeds',
      table: {
        cols: [{ name: 'Link', kind: 'code', width: 300 }, { name: 'What it shows', kind: 'key', width: 520 }, { name: 'Description' }],
        rows: listed.map((e) => [`[/embed/${e.name}/](</embed/${e.name}/>)`, e.meta.title, e.meta.description[0]]),
      },
    },
    {
      title: 'Make your own',
      bullets: [
        `Copy **embed/template/** to **embed/<name>/**, edit its content.mjs, and open a pull request. It appears at homelab.place/embed/<name>/.`,
      ],
    },
  ],
};
const E = { name: '', path: '/', url: `${BASE_URL}/`, display: BASE_URL.replace(/^https?:\/\//, ''), out: dist, repo: REPO };
await buildSimple(E, home);

// /embed/ itself has no page: send it to the front page
await mkdir(new URL('embed/', dist), { recursive: true });
await writeFile(new URL('embed/index.html', dist),
  '<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=/"><link rel="canonical" href="/"><title>homelab.place</title><a href="/">homelab.place</a>\n');
await copyFile(new URL('public/_headers', root), new URL('_headers', dist));
console.log(`dist/ done: ${only.length ? only.join(', ') : names.join(', ')} + front page, base ${BASE_URL}`);
