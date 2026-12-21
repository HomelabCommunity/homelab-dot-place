// Generic embed: builds index.html + card.png from a content.mjs made of tables and bullet lists.
// Used by embed/template (copy it to start a new embed) and the simpler embeds. See embed/template/content.mjs for the format.
import { P, esc, renderPng, version, writeOut, withNav } from './site.mjs';

// ---------- markup: **bold**, [text](<url>) ----------
const segs = (s) => String(s).split(/(\*\*[^*]+\*\*)/).filter(Boolean)
  .map((t) => (t.startsWith('**') ? { t: t.slice(2, -2), b: true } : { t, b: false }));
const LINK = /\[([^\]]+)\]\(<?([^)>]+)>?\)/g;
const linkText = (s) => s.replace(LINK, '$1');      // image: no URLs
const linkPlain = (s) => s.replace(LINK, '$1: $2'); // OG tags: Discord shows embed descriptions as plain text
const md2html = (s) => segs(s).map((x) => (x.b ? `<b>${esc(x.t)}</b>` : esc(x.t))).join('')
  .replace(/\[([^\]]+)\]\(&lt;([^)]+?)&gt;\)/g, '<a href="$2">$1</a>');

// Column kinds: how a table column looks in the image and on the page
const KIND = {
  text: { color: P.muted, weight: 400 },
  key: { color: P.text, weight: 700 },
  code: { color: P.link, weight: 700, mono: true },
  num: { color: P.yellow, weight: 700 },
  good: { color: P.green, weight: 700 },
};
const col = (c) => (typeof c === 'string' ? { name: c } : c);
const kindOf = (c) => KIND[col(c).kind || 'text'];

// ---------- image (satori) ----------
const glyph = (c) => (typeof c === 'string' ? c.replace(/≈/g, '~').replace(/→/g, '->') : c);
const h = (type, style, ...children) => ({
  type, props: { style, children: children.flat().filter((c) => c !== null && c !== false && c !== undefined).map(glyph) },
});
// Wrapping text: breaks only after spaces; **bold** in boldColor
const rich = (s, style = {}, boldColor = P.text) => h('div', { display: 'flex', flexWrap: 'wrap', ...style },
  segs(linkText(s)).flatMap((x) => x.t.split(/(?<= )/).map((w) =>
    h('span', x.b ? { fontWeight: 800, color: boldColor, whiteSpace: 'pre' } : { whiteSpace: 'pre' }, w))));

function cardTable(t, accent) {
  const cols = t.cols.map(col);
  const cell = (c, i, isHead) => {
    const k = kindOf(c);
    return {
      display: 'flex', ...(c.width ? { width: c.width } : { flex: c.grow ?? 1, flexBasis: 0 }),
      justifyContent: c.align === 'right' ? 'flex-end' : 'flex-start',
      ...(isHead ? {} : { color: k.color, fontWeight: k.weight, ...(k.mono ? { fontFamily: 'Mono' } : {}) }),
      paddingRight: i < cols.length - 1 ? 16 : 0,
    };
  };
  return h('div', { display: 'flex', flexDirection: 'column' },
    h('div', { display: 'flex', fontSize: 17, fontWeight: 700, letterSpacing: 1, color: P.faint, paddingBottom: 8, borderBottom: `2px solid ${P.line}` },
      cols.map((c, i) => h('div', cell(c, i, true), c.name.toUpperCase()))),
    t.rows.map((r) => h('div', { display: 'flex', alignItems: 'baseline', fontSize: 21, padding: '9px 0', borderBottom: `2px solid ${P.line}` },
      r.map((v, i) => rich(v ?? '', cell(cols[i], i, false), accent)))));
}

const cardBullets = (list, accent) => h('div', { display: 'flex', flexDirection: 'column', gap: 8 },
  list.map((b) => h('div', { display: 'flex', fontSize: 20, color: P.muted },
    h('div', { display: 'flex', width: 22, color: accent }, '•'), rich(b, { flex: 1 }, P.text))));

function cardSection(s, accent) {
  return h('div', { display: 'flex', flexDirection: 'column', background: P.panel, borderRadius: 14, padding: 24, gap: 14 },
    s.title && h('div', { display: 'flex', fontSize: 22, fontWeight: 800, letterSpacing: 2, color: P.faint }, s.title.toUpperCase()),
    s.text && rich(s.text, { fontSize: 20, color: P.muted }, P.text),
    s.table && cardTable(s.table, accent),
    s.bullets && cardBullets(s.bullets, accent));
}

function card(C, E, tagline) {
  const accent = C.meta.accent || P.blurple;
  const width = C.meta.width || 1400;
  const top = C.sections.filter((s) => s.side === 'top');
  const left = C.sections.filter((s) => !s.side || s.side === 'left');
  const right = C.sections.filter((s) => s.side === 'right');
  const column = (list, style) => h('div', { display: 'flex', flexDirection: 'column', gap: 24, ...style }, list.map((s) => cardSection(s, accent)));
  return h('div', {
    display: 'flex', flexDirection: 'column', width, background: P.bg, color: P.text,
    fontFamily: 'Inter', padding: 44, gap: 28, boxSizing: 'border-box',
  },
  h('div', { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', borderLeft: `8px solid ${accent}`, paddingLeft: 22, gap: 24 },
    h('div', { display: 'flex', flexDirection: 'column', gap: 6, flex: 1 },
      h('div', { display: 'flex', fontSize: 54, fontWeight: 800 }, C.meta.title),
      tagline && rich(tagline, { fontSize: 22, color: P.faint })),
    h('div', { display: 'flex', fontSize: 20, color: P.faint }, E.display)),
  top.length > 0 && column(top),
  right.length
    ? h('div', { display: 'flex', gap: 28 }, column(left, { flex: C.meta.split?.[0] ?? 1, flexBasis: 0 }), column(right, { flex: C.meta.split?.[1] ?? 1, flexBasis: 0 }))
    : column(left),
  C.meta.footer && rich(C.meta.footer, { fontSize: 18, color: P.faint }));
}

// ---------- index.html ----------
// tableWidth: the table's width in the image (px). Fixed image column widths become the same share of the page table,
// so columns line up as they do in the image; flexible (grow) columns share the rest.
function htmlSection(s, tableWidth) {
  const table = s.table && (() => {
    const cols = s.table.cols.map(col);
    const colgroup = cols.map((c) => (c.width ? `<col style="width:${((c.width / tableWidth) * 100).toFixed(1)}%">` : '<col>')).join('');
    // Narrow screens: keep the image proportions and scroll sideways instead of squeezing (fixed columns at 70%, 24em per flexible column)
    const minw = `calc(${Math.round(cols.reduce((n, c) => n + (c.width || 0), 0) * 0.7)}px + ${cols.filter((c) => !c.width).length * 24}em)`;
    return `<table style="--minw:${minw}">
        <colgroup>${colgroup}</colgroup>
        <tr>${cols.map((c) => `<th${c.align === 'right' ? ' class="r"' : ''}>${esc(c.name)}</th>`).join('')}</tr>${s.table.rows.map((r) => `
        <tr>${r.map((v, i) => `<td class="${cols[i].kind || 'text'}${cols[i].align === 'right' ? ' r' : ''}">${md2html(v ?? '')}</td>`).join('')}</tr>`).join('')}
      </table>`;
  })();
  return `
    <section>
      ${s.title ? `<h2>${esc(s.title)}</h2>` : ''}
      ${s.text ? `<p>${md2html(s.text)}</p>` : ''}
      ${table || ''}
      ${s.bullets ? `<ul>${s.bullets.map((b) => `<li>${md2html(b)}</li>`).join('')}</ul>` : ''}
    </section>`;
}

function page(C, E, tagline, img) {
  const accent = C.meta.accent || P.blurple;
  const desc = esc(C.meta.description.map(linkPlain).join('\n')).replace(/\n/g, '&#10;');
  const top = C.sections.filter((s) => s.side === 'top');
  const left = C.sections.filter((s) => !s.side || s.side === 'left');
  const right = C.sections.filter((s) => s.side === 'right');
  // Table widths in the image, matching card(): 44 px page padding, 24 px panel padding, 28 px column gap
  const inner = (C.meta.width || 1400) - 88;
  const [sl, sr] = [C.meta.split?.[0] ?? 1, C.meta.split?.[1] ?? 1];
  const wTop = inner - 48;
  const wLeft = right.length ? ((inner - 28) * sl) / (sl + sr) - 48 : wTop;
  const wRight = ((inner - 28) * sr) / (sl + sr) - 48;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(C.meta.title)}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="${accent}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(C.meta.siteName || 'homelab.place')}">
<meta property="og:url" content="${E.url}">
<meta property="og:title" content="${esc(C.meta.title)}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${img}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:alt" content="${esc(C.meta.title)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${img}">
<style>
  :root{--bg:${P.bg};--panel:${P.panel};--line:${P.line};--text:${P.text};--muted:${P.muted};--faint:${P.faint};
    --accent:${accent};--link:${P.link};--yellow:${P.yellow};--green:${P.green}}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--text);font:16px/1.45 "gg sans","Noto Sans",Inter,system-ui,sans-serif}
  main{max-width:${C.meta.pageWidth || 1100}px;margin:0 auto;padding:32px 20px 48px}
  header{border-left:6px solid var(--accent);padding-left:18px;margin-bottom:24px}
  h1{margin:0;font-size:clamp(28px,4vw,42px);font-weight:800}
  header p{margin:4px 0 0;color:var(--faint)}
  .grid{display:grid;grid-template-columns:${right.length ? `${C.meta.split?.[0] ?? 1}fr ${C.meta.split?.[1] ?? 1}fr` : '1fr'};gap:20px;align-items:start}
  @media (max-width:900px){.grid{grid-template-columns:1fr} table{min-width:var(--minw)}}
  section{background:var(--panel);border-radius:12px;padding:20px;margin-bottom:20px;overflow-x:auto}
  h2{margin:0 0 10px;font-size:14px;letter-spacing:.12em;text-transform:uppercase;color:var(--faint)}
  section p{margin:0 0 10px;color:var(--muted)} b{color:var(--text)}
  table{width:100%;border-collapse:collapse}
  th{text-align:left;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--faint);padding:0 16px 6px 0;border-bottom:2px solid var(--line);white-space:nowrap;vertical-align:bottom}
  td{padding:8px 16px 8px 0;border-bottom:2px solid var(--line);color:var(--muted);vertical-align:baseline}
  td.key{color:var(--text);font-weight:700} td.num{color:var(--yellow);font-weight:700} td.good{color:var(--green);font-weight:700}
  td.code{font:700 15px ui-monospace,"JetBrains Mono",Consolas,monospace;color:var(--link);white-space:nowrap}
  td.r,th.r{text-align:right}
  td.key,td.num,td.good{white-space:nowrap}
  th:last-child,td:last-child{padding-right:0}
  ul{margin:0;padding-left:20px;color:var(--muted)} li{margin:4px 0} li::marker{color:var(--accent)}
  footer{color:var(--faint);font-size:14px}
  a{color:var(--link)}
</style>
</head>
<body>
<main>
  <header>
    <h1>${esc(C.meta.title)}</h1>
    ${tagline ? `<p>${md2html(tagline)}</p>` : ''}
    <p>View this page <a href="card.png">as an image</a></p>
  </header>
  ${top.map((s) => htmlSection(s, wTop)).join('')}
  <div class="grid">
    <div>${left.map((s) => htmlSection(s, wLeft)).join('')}
    </div>${right.length ? `
    <div>${right.map((s) => htmlSection(s, wRight)).join('')}
    </div>` : ''}
  </div>
  ${C.meta.footer ? `<footer>${md2html(C.meta.footer)}</footer>` : ''}
</main>
</body>
</html>
`;
}

// Render just the image. Returns the PNG, its version hash and the absolute og:image URL.
export async function renderCard(E, C) {
  const tagline = C.meta.contribute ?? `This list is not complete, you can help by [expanding it](<${E.repo}>)`;
  const png = await renderPng(card(C, E, tagline), C.meta.width || 1400);
  const ver = version(png);
  return { png, ver, tagline, img: `${E.url.replace(/\/$/, '')}/card.png?v=${ver}` };
}

// E: from embed(import.meta.url) in lib/site.mjs. C: the embed's content.mjs module.
export async function buildSimple(E, C) {
  const { png, ver, tagline, img } = await renderCard(E, C);
  await writeOut(E, { 'card.png': png, 'index.html': withNav(page(C, E, tagline, img), '/embed/') });
  console.log(`${E.path}: card.png v=${ver} (${png.length} B), ${E.url}`);
}
