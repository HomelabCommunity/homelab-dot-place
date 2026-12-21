// Builds the whole site into dist/:
//   dist/embed/<name>/   one folder per embed/<name>/build.mjs
//   dist/index.html      home page (+ card.png for its link preview)
//   dist/embed/index.html  embeds index (+ card.png)
//   dist/hardware/index.html  hardware resources (+ card.png)
//   dist/404.html        not-found page (without it, Pages serves the home page for unknown paths)
//   dist/_headers        from public/
// `npm run build -- qsv pcie` builds only those embeds (site pages and _headers are always rebuilt).
import { readdir, copyFile, mkdir, writeFile, access } from 'node:fs/promises';
import { BASE_URL, REPO, root, dist } from './lib/site.mjs';
import { renderCard } from './lib/simple.mjs';
import { homePage, embedsPage, hardwarePage, notFoundPage } from './lib/pages.mjs';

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

// ---------- site pages ----------
const embeds = [];
for (const n of names) {
  const { meta } = await import(new URL(`${n}/content.mjs`, embedDir));
  if (!meta.unlisted) embeds.push({ name: n, meta });
}
const site = (path, out) => ({ name: '', path, url: BASE_URL + path, display: (BASE_URL + path).replace(/^https?:\/\//, '').replace(/\/$/, ''), out, repo: REPO });

// Link-preview images for the two site pages, drawn with the generic embed layout
const homeE = site('/', dist);
const home = await renderCard(homeE, {
  meta: { title: 'homelab.place', contribute: 'Reference material for homelabbers.', width: 1400 },
  sections: [{ title: 'Embeds: quick-reference cards for Discord', bullets: embeds.map((e) => `**${e.meta.title}**: ${e.meta.description[0]}`) }],
});
const listE = site('/embed/', new URL('embed/', dist));
const list = await renderCard(listE, {
  meta: { title: 'Embeds', contribute: 'Post any of these links in Discord and it shows as an image.', width: 1400 },
  sections: [{
    table: {
      cols: [{ name: 'Link', kind: 'code', width: 300 }, { name: 'What it shows', kind: 'key', width: 520 }, { name: 'Description' }],
      rows: embeds.map((e) => [`/embed/${e.name}/`, e.meta.title, e.meta.description[0]]),
    },
  }],
});
const hwE = site('/hardware/', new URL('hardware/', dist));
const hw = await renderCard(hwE, {
  meta: { title: 'Hardware', contribute: 'Hardware resources for homelabbers.', width: 1400 },
  sections: [{ title: 'Resources', bullets: ['**Awesome Mini PC** (awesomeminipc.com): a catalog of mini PCs and SBCs for homelabbers and self-hosters, with filters and side-by-side compare.'] }],
});

await mkdir(listE.out, { recursive: true });
await mkdir(hwE.out, { recursive: true });
await Promise.all([
  writeFile(new URL('card.png', dist), home.png),
  writeFile(new URL('index.html', dist), homePage({ url: homeE.url, img: home.img, embeds })),
  writeFile(new URL('card.png', listE.out), list.png),
  writeFile(new URL('index.html', listE.out), embedsPage({ url: listE.url, img: list.img, base: BASE_URL, embeds })),
  writeFile(new URL('card.png', hwE.out), hw.png),
  writeFile(new URL('index.html', hwE.out), hardwarePage({ url: hwE.url, img: hw.img })),
  writeFile(new URL('404.html', dist), notFoundPage()),
  copyFile(new URL('public/_headers', root), new URL('_headers', dist)),
]);
console.log(`dist/ done: ${only.length ? only.join(', ') : names.join(', ')} + home, /embed/, /hardware/, 404, base ${BASE_URL}`);
