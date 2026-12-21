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
export const REPO = 'https://github.com/HomelabCommunity/homelab-dot-place';
export const DOCS_URL = 'https://docs.homelab.place'; // Docs portal (separate site)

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

// ---------- site chrome (every HTML page) ----------
// Top navigation. Add entries here as the site grows; `active` is the href of the current section.
export const NAV = [
  { href: '/embed/', label: 'Embeds' },
  { href: '/hardware/', label: 'Hardware' },
];
// Self-contained styles (prefixed .site-), so pages with their own CSS variables can include it as is.
export const navCss = `
  .site-nav{position:sticky;top:0;z-index:10;background:${P.panel};border-bottom:2px solid ${P.line}}
  .site-nav .in{max-width:1440px;margin:0 auto;padding:0 20px;height:56px;display:flex;align-items:center;gap:28px}
  .site-nav a{color:${P.muted};text-decoration:none;font-weight:600}
  .site-nav a:hover{color:${P.text}}
  .site-nav .brand{display:flex;align-items:center;gap:10px;color:${P.text};font-weight:800;font-size:18px;margin-right:auto}
  .site-nav .brand::before{content:"";width:6px;height:22px;border-radius:2px;background:${P.blurple}}
  .site-nav .links{display:flex;gap:22px}
  .site-nav .links a{padding:16px 0;border-bottom:3px solid transparent}
  .site-nav .links a.on{color:${P.text};border-bottom-color:${P.blurple}}
`;
export const nav = (active = '') => `<nav class="site-nav"><div class="in">
  <a class="brand" href="/">homelab.place</a>
  <div class="links">${NAV.map((n) => `<a href="${n.href}"${n.href === active ? ' class="on" aria-current="page"' : ''}>${esc(n.label)}</a>`).join('')}</div>
</div></nav>`;
// Insert the nav into a finished page: styles before </style>, bar right after <body>.
export const withNav = (html, active) => html
  .replace('</style>', `${navCss}</style>`)
  .replace('<body>', `<body>\n${nav(active)}`);
