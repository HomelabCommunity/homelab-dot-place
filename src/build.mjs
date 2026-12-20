// Builds dist/: index.html (with Discord/OpenGraph embed tags) and card.png (the dark-mode image Discord shows).
import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import * as C from './content.mjs';

const require = createRequire(import.meta.url);
const root = new URL('../', import.meta.url);
const dist = new URL('dist/', root);
// Absolute base for og:image. Production (branch main) and local builds use PROD_URL. Pages preview builds (branch dev)
// use their own deployment URL, so a dev link previews the dev image. Dashboard env vars are ignored because wrangler.toml exists.
const PROD_URL = 'https://qsv.embed.homelab.place';
const preview = process.env.CF_PAGES_BRANCH && process.env.CF_PAGES_BRANCH !== 'main' ? process.env.CF_PAGES_URL : '';
const SITE_URL = (process.env.SITE_URL || preview || PROD_URL).replace(/\/$/, '');

// Discord dark theme palette
const P = {
  bg: '#313338', panel: '#2B2D31', line: '#1E1F22',
  text: '#F2F3F5', muted: '#B5BAC1', faint: '#949BA4',
  blurple: '#5865F2', link: '#A5ACFF',
  green: '#57F287', yellow: '#FEE75C', orange: '#F0B232', red: '#FF6B6E',
};

// ---------- markup helpers ----------
const segs = (s) => s.split(/(\*\*[^*]+\*\*)/).filter(Boolean)
  .map((t) => (t.startsWith('**') ? { t: t.slice(2, -2), b: true } : { t, b: false }));
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const LINK = /\[([^\]]+)\]\(<?([^)>]+)>?\)/g;
const linkText = (s) => s.replace(LINK, '$1');
const linkPlain = (s) => s.replace(LINK, '$1: $2');
const md2html = (s) => segs(s).map((x) => (x.b ? `<b>${esc(x.t)}</b>` : esc(x.t))).join('')
  .replace(/\[([^\]]+)\]\(&lt;([^)]+?)&gt;\)/g, '<a href="$2">$1</a>');
const tagline = C.meta.description.find((l) => LINK.test(l)) ?? C.meta.description.at(-1); // the contribution line
LINK.lastIndex = 0;
const ogDesc = C.meta.description.map(linkPlain).join('\n');

// ---------- rules: "you need X or newer", worked out from the platform table ----------
const has = (p, codec, cap) => (cap === 'encode' ? p.s[codec] === 'full' : ['full', 'dec'].includes(p.s[codec]));

// -> { text, from } for one platform line, or null if nothing in that line supports it
function rule(codec, cap, line) {
  const list = C.platforms.filter((p) => p.line === line);
  const runs = [];
  list.forEach((p, i) => {
    if (!has(p, codec, cap)) return;
    const last = runs[runs.length - 1];
    if (last && last.end === i - 1) last.end = i; else runs.push({ start: i, end: i });
  });
  if (!runs.length) return null;
  const parts = runs.map(({ start, end }) => {
    const a = list[start].short, b = list[end].short;
    if (end === list.length - 1) return line === 'arc' && start === 0 ? 'all' : `${a} or newer`;
    return start === end ? `${a} only` : `${a} – ${b}`;
  });
  return { text: parts.join(', '), from: list[runs[0].start], open: runs.at(-1).end === list.length - 1 && runs.length === 1 };
}
const rules = C.codecs.map((c) => ({
  ...c,
  encode: Object.fromEntries(Object.keys(C.lines).map((l) => [l, rule(c.id, 'encode', l)])),
  decode: Object.fromEntries(Object.keys(C.lines).map((l) => [l, rule(c.id, 'decode', l)])),
}));
const R = Object.fromEntries(rules.map((r) => [r.id, r]));

// "If you want to encode **HEVC**, you need **Kaby Lake** or newer, or any **Arc** card."
function headline(h) {
  const r = R[h.codec][h.cap], core = r.core, arc = r.arc;
  let need = core ? core.text.replace(/^([^,]+?)( or newer| only| –)/, '**$1**$2') : '';
  if (arc) need += `${need ? ', or ' : ''}${arc.text === 'all' ? 'any **Arc** card' : `an **Arc ${arc.text}**`}`;
  return `If you want to ${h.cap} **${h.label}**, you need ${need}.`;
}
const headlines = C.headlines.map((h) => ({ text: headline(h), aside: h.aside }));

// ---------- image (satori) ----------
const glyph = (c) => (typeof c === 'string' ? c.replace(/≈/g, '~') : c);
const h = (type, style, ...children) => ({ type, props: { style, children: children.flat().filter((c) => c !== null && c !== false && c !== undefined).map(glyph) } });
const rich = (s, style = {}, boldColor = P.text) =>
  h('div', { display: 'flex', flexWrap: 'wrap', ...style },
    segs(s).flatMap((x) => x.t.split(/(?<= )/).map((w) =>
      h('span', x.b ? { fontWeight: 800, color: boldColor, whiteSpace: 'pre' } : { whiteSpace: 'pre' }, w))));
const sectionTitle = (t, extra = {}) => h('div', { display: 'flex', fontSize: 20, fontWeight: 800, letterSpacing: 2, color: P.faint, ...extra }, t.toUpperCase());
const panel = (style, ...kids) => h('div', { display: 'flex', flexDirection: 'column', background: P.panel, borderRadius: 14, padding: 24, ...style }, ...kids);

function cell(r, cap) {
  const x = r[cap];
  if (!x.core && !x.low && !x.arc) return h('div', { display: 'flex', flex: 1, fontSize: 20, color: P.faint }, 'Not supported');
  const color = cap === 'encode' ? P.green : P.link;
  const extras = [x.low && `Low-power: ${x.low.text}`, x.arc && `Arc: ${x.arc.text}`].filter(Boolean).join('  ·  ');
  return h('div', { display: 'flex', flexDirection: 'column', flex: 1, gap: 2 },
    h('div', { display: 'flex', fontSize: 22, fontWeight: 700, color: x.core ? color : P.faint }, x.core ? x.core.text : 'No Core CPU'),
    extras && h('div', { display: 'flex', fontSize: 17, color: P.muted }, extras));
}

function card() {
  const rows = [];
  for (const r of rules) {
    if (r.group) rows.push(h('div', { display: 'flex', padding: '18px 0 6px' }, sectionTitle(r.group, { fontSize: 16 })));
    rows.push(h('div', { display: 'flex', alignItems: 'baseline', gap: 18, padding: '9px 0', borderBottom: `2px solid ${P.line}` },
      h('div', { display: 'flex', width: 190, fontSize: 22, fontWeight: 800, color: P.text }, r.name),
      cell(r, 'encode'), cell(r, 'decode')));
  }
  const plat = [];
  for (const [line, label] of Object.entries(C.lines)) {
    plat.push(h('div', { display: 'flex', padding: plat.length ? '14px 0 4px' : '0 0 4px' }, sectionTitle(label, { fontSize: 16 })));
    for (const p of C.platforms.filter((x) => x.line === line)) {
      plat.push(h('div', { display: 'flex', flexDirection: 'column', padding: '5px 0', borderBottom: `2px solid ${P.line}` },
        h('div', { display: 'flex', fontSize: 19, fontWeight: 700, color: P.text }, p.name),
        h('div', { display: 'flex', fontSize: 16, color: P.muted }, p.cpus)));
    }
  }
  return h('div', {
    display: 'flex', flexDirection: 'column', width: 1600, background: P.bg, color: P.text,
    fontFamily: 'Inter', padding: 44, gap: 24, boxSizing: 'border-box',
  },
  h('div', { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', borderLeft: `8px solid ${P.blurple}`, paddingLeft: 22 },
    h('div', { display: 'flex', flexDirection: 'column', gap: 6 },
      h('div', { display: 'flex', fontSize: 54, fontWeight: 800 }, C.meta.title),
      h('div', { display: 'flex', fontSize: 22, color: P.faint }, linkText(tagline))),
    h('div', { display: 'flex', fontSize: 20, color: P.faint }, SITE_URL.replace(/^https?:\/\//, ''))),
  // headlines
  panel({ flexDirection: 'row', flexWrap: 'wrap', gap: 14, borderLeft: `6px solid ${P.green}` },
    ...headlines.map((x) => h('div', { display: 'flex', flexDirection: 'column', width: 710 },
      rich(x.text, { fontSize: 25, color: P.muted }, P.text),
      x.aside && h('div', { display: 'flex', fontSize: 18, color: P.faint }, `(${x.aside})`)))),
  h('div', { display: 'flex', gap: 24 },
    panel({ flex: 1 },
      h('div', { display: 'flex', gap: 18, paddingBottom: 10, borderBottom: `3px solid ${P.line}` },
        h('div', { display: 'flex', width: 190, fontSize: 18, fontWeight: 800, letterSpacing: 2, color: P.faint }, 'CODEC'),
        h('div', { display: 'flex', flex: 1, fontSize: 18, fontWeight: 800, letterSpacing: 2, color: P.green }, 'TO ENCODE, YOU NEED'),
        h('div', { display: 'flex', flex: 1, fontSize: 18, fontWeight: 800, letterSpacing: 2, color: P.link }, 'TO DECODE, YOU NEED')),
      ...rows),
    panel({ width: 470 }, sectionTitle('Which platform is my CPU?', { marginBottom: 12 }), ...plat)),
  panel({ gap: 6 },
    ...C.notes.map((n) => rich(`•  ${n}`, { fontSize: 19, color: P.muted }, P.text)),
    h('div', { display: 'flex', fontSize: 16, color: P.faint, marginTop: 6 }, `Data: ${C.meta.source.name} (${C.meta.source.license}).`)));
}

async function font(pkg, file) {
  return readFile(require.resolve(`@fontsource/${pkg}/files/${file}`));
}
async function renderPng() {
  const fonts = [
    { name: 'Inter', data: await font('inter', 'inter-latin-400-normal.woff'), weight: 400 },
    { name: 'Inter', data: await font('inter', 'inter-latin-700-normal.woff'), weight: 700 },
    { name: 'Inter', data: await font('inter', 'inter-latin-800-normal.woff'), weight: 800 },
    { name: 'Mono', data: await font('jetbrains-mono', 'jetbrains-mono-latin-700-normal.woff'), weight: 700 },
  ];
  const svg = await satori(card(), { width: 1600, fonts });
  return new Resvg(svg, { background: P.bg, fitTo: { mode: 'original' } }).render().asPng();
}

// ---------- index.html ----------
function page(imgVersion) {
  const img = `${SITE_URL}/card.png?v=${imgVersion}`;
  const cellHtml = (r, cap) => {
    const x = r[cap];
    if (!x.core && !x.low && !x.arc) return '<td class="none">Not supported</td>';
    const extras = [x.low && `Low-power: ${esc(x.low.text)}`, x.arc && `Arc: ${esc(x.arc.text)}`].filter(Boolean).join(' · ');
    return `<td><span class="main ${cap}">${x.core ? esc(x.core.text) : 'No Core CPU'}</span>${extras ? `<small>${extras}</small>` : ''}</td>`;
  };
  const ruleRows = rules.map((r) => `${r.group ? `
        <tr class="group"><td colspan="3">${esc(r.group)}</td></tr>` : ''}
        <tr><th>${esc(r.name)}</th>${cellHtml(r, 'encode')}${cellHtml(r, 'decode')}</tr>`).join('');
  const platList = Object.entries(C.lines).map(([line, label]) => `
        <h3>${esc(label)}</h3>
        <ul>${C.platforms.filter((p) => p.line === line).map((p) => `
          <li><b>${esc(p.name)}</b><small>${esc(p.cpus)}</small></li>`).join('')}
        </ul>`).join('');
  const SYM = { full: ['E+D', 'full'], dec: ['D', 'dec'], hyb: ['hyb', 'hyb'] };
  const matrix = `
        <table class="matrix">
          <tr><th>Platform</th><th>GPU gen</th>${C.codecs.map((c) => `<th>${esc(c.name)}</th>`).join('')}</tr>${C.platforms.map((p) => `
          <tr><th>${esc(p.name)}</th><td>${esc(p.gpu)}</td>${C.codecs.map((c) => {
    const v = SYM[p.s[c.id]];
    return v ? `<td class="${v[1]}">${v[0]}</td>` : '<td class="no">·</td>';
  }).join('')}</tr>`).join('')}
        </table>`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(C.meta.title)}</title>
<meta name="description" content="${esc(ogDesc).replace(/\n/g, '&#10;')}">
<meta name="theme-color" content="${P.blurple}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Quick Sync Decoder">
<meta property="og:url" content="${SITE_URL}/">
<meta property="og:title" content="${esc(C.meta.title)}">
<meta property="og:description" content="${esc(ogDesc).replace(/\n/g, '&#10;')}">
<meta property="og:image" content="${img}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:alt" content="${esc(C.meta.title)}: minimum Intel platform to encode and decode each codec">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${img}">
<style>
  :root{--bg:${P.bg};--panel:${P.panel};--line:${P.line};--text:${P.text};--muted:${P.muted};--faint:${P.faint};
    --blurple:${P.blurple};--link:${P.link};--yellow:${P.yellow};--red:${P.red};--green:${P.green}}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--text);font:16px/1.45 "gg sans","Noto Sans",Inter,system-ui,sans-serif}
  main{max-width:1240px;margin:0 auto;padding:32px 20px 48px}
  header{border-left:6px solid var(--blurple);padding-left:18px;margin-bottom:24px}
  h1{margin:0;font-size:clamp(28px,4vw,42px);font-weight:800}
  header p{margin:4px 0 0;color:var(--faint)}
  section{background:var(--panel);border-radius:12px;padding:20px;margin-bottom:20px}
  h2{margin:0 0 10px;font-size:14px;letter-spacing:.12em;text-transform:uppercase;color:var(--faint)}
  h3{margin:14px 0 4px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--faint)}
  .headlines{border-left:5px solid var(--green);display:grid;grid-template-columns:1fr 1fr;gap:10px 24px;font-size:18px;color:var(--muted)}
  @media (max-width:800px){.headlines{grid-template-columns:1fr}}
  .headlines p{margin:0}.headlines b{color:var(--text)}.headlines small{display:block;color:var(--faint);font-size:14px}
  .grid{display:grid;grid-template-columns:1fr 360px;gap:20px;align-items:start}
  @media (max-width:950px){.grid{grid-template-columns:1fr}}
  table{width:100%;border-collapse:collapse}
  .rules th,.rules td{padding:8px 12px 8px 0;border-bottom:2px solid var(--line);text-align:left;vertical-align:baseline}
  .rules thead th{font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:var(--faint)}
  .rules thead th.encode{color:var(--green)}.rules thead th.decode{color:var(--link)}
  .rules tbody th{white-space:nowrap}
  .main{font-weight:700}.main.encode{color:var(--green)}.main.decode{color:var(--link)}
  .rules small{display:block;color:var(--muted);font-size:13px}
  .rules td.none{color:var(--faint)}
  .rules tr.group td{padding-top:18px;font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--faint)}
  ul{list-style:none;margin:0;padding:0}
  li{padding:5px 0;border-bottom:2px solid var(--line)}li b{display:block}li small{color:var(--muted)}
  .notes p{margin:0 0 6px;color:var(--muted)}.notes b{color:var(--text)}
  details summary{cursor:pointer;font-weight:700}
  .scroll{overflow-x:auto;margin-top:12px}
  .matrix{font-size:13px}.matrix th,.matrix td{padding:5px 6px;border-bottom:1px solid var(--line);text-align:center;white-space:nowrap}
  .matrix tr th:first-child{text-align:left}
  .matrix .full{color:var(--green);font-weight:700}.matrix .dec{color:var(--link);font-weight:700}.matrix .hyb,.matrix .no{color:var(--faint)}
  .src{color:var(--faint);font-size:14px}
  a{color:var(--link)}
</style>
</head>
<body>
<main>
  <header>
    <h1>${esc(C.meta.title)}</h1>
    <p>${md2html(tagline)}</p>
    <p>View this page <a href="card.png">as an image</a></p>
  </header>
  <section class="headlines">${headlines.map((x) => `
    <p>${md2html(x.text)}${x.aside ? `<small>(${esc(x.aside)})</small>` : ''}</p>`).join('')}
  </section>
  <div class="grid">
    <section>
      <table class="rules">
        <thead><tr><th>Codec</th><th class="encode">To encode, you need</th><th class="decode">To decode, you need</th></tr></thead>
        <tbody>${ruleRows}
        </tbody>
      </table>
    </section>
    <section>
      <h2>Which platform is my CPU?</h2>${platList}
    </section>
  </div>
  <section class="notes">
    ${C.notes.map((n) => `<p>${md2html(n)}</p>`).join('\n    ')}
  </section>
  <section>
    <details open>
      <summary>Full table by platform</summary>
      <p class="src">E+D = encode and decode · D = decode only · hyb = Linux hybrid driver only · · = none</p>
      <div class="scroll">${matrix}
      </div>
    </details>
  </section>
  <p class="src">Data: <a href="${C.meta.source.url}">${esc(C.meta.source.name)}</a>, ${esc(C.meta.source.license)}.</p>
</main>
</body>
</html>
`;
}

await mkdir(dist, { recursive: true });
const png = await renderPng();
const ver = createHash('sha256').update(png).digest('hex').slice(0, 10);
await Promise.all([
  writeFile(new URL('card.png', dist), png),
  writeFile(new URL('index.html', dist), page(ver)),
  copyFile(new URL('public/_headers', root), new URL('_headers', dist)),
]);
console.log(`dist/ built: card.png v=${ver} (${png.length} B), SITE_URL=${SITE_URL}`);
