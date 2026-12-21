// Shared by every embed build: site URL, output paths, fonts, image rendering, Discord palette.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const require = createRequire(import.meta.url);

// Absolute base for og:url / og:image. Production (branch main) and local builds use PROD_URL. Pages preview builds
// (other branches) use their own deployment URL, so a preview link shows the preview image. Dashboard env vars are
// ignored because wrangler.toml exists: change PROD_URL here if the domain changes. SITE_URL overrides both.
export const PROD_URL = 'https://homelab.place';
const preview = process.env.CF_PAGES_BRANCH && process.env.CF_PAGES_BRANCH !== 'main' ? process.env.CF_PAGES_URL : '';
export const BASE_URL = (process.env.SITE_URL || preview || PROD_URL).replace(/\/$/, '');
export const REPO = 'https://github.com/rebrch/homelab-dot-place';

export const root = new URL('../', import.meta.url);
export const dist = new URL('dist/', root);

// Discord dark theme palette
export const P = {
  bg: '#313338', panel: '#2B2D31', line: '#1E1F22',
  text: '#F2F3F5', muted: '#B5BAC1', faint: '#949BA4',
  blurple: '#5865F2', link: '#A5ACFF',
  green: '#57F287', yellow: '#FEE75C', orange: '#F0B232', red: '#FF6B6E', amd: '#FF8A65',
  section: '#F47FB0',
};

// Paths and URLs for the embed whose build.mjs calls this: the folder name is the embed name.
//   const E = embed(import.meta.url)  ->  E.url = https://homelab.place/embed/<name>/
export function embed(buildUrl) {
  const name = basename(dirname(fileURLToPath(buildUrl)));
  const path = `/embed/${name}/`;
  const url = BASE_URL + path;
  return {
    name, path, url,
    display: url.replace(/^https?:\/\//, '').replace(/\/$/, ''), // shown in the image header
    out: new URL(`embed/${name}/`, dist),
    repo: `${REPO}/tree/main/embed/${name}`,
  };
}

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const font = (pkg, file) => readFile(require.resolve(`@fontsource/${pkg}/files/${file}`));
// Inter + JetBrains Mono, Latin only: emoji and most symbols won't render.
export async function fonts() {
  return [
    { name: 'Inter', data: await font('inter', 'inter-latin-400-normal.woff'), weight: 400 },
    { name: 'Inter', data: await font('inter', 'inter-latin-700-normal.woff'), weight: 700 },
    { name: 'Inter', data: await font('inter', 'inter-latin-800-normal.woff'), weight: 800 },
    { name: 'Mono', data: await font('jetbrains-mono', 'jetbrains-mono-latin-700-normal.woff'), weight: 700 },
  ];
}

// satori element tree -> PNG buffer
export async function renderPng(node, width) {
  const svg = await satori(node, { width, fonts: await fonts() });
  return new Resvg(svg, { background: P.bg, fitTo: { mode: 'original' } }).render().asPng();
}

// Short content hash for og:image?v=, so Discord fetches a changed image for new posts.
export const version = (buf) => createHash('sha256').update(buf).digest('hex').slice(0, 10);

// Write { 'index.html': ..., 'card.png': ... } into dist/embed/<name>/
export async function writeOut(E, files) {
  await mkdir(E.out, { recursive: true });
  await Promise.all(Object.entries(files).map(([f, data]) => writeFile(new URL(f, E.out), data)));
}
