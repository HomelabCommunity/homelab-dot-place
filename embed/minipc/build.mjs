// Builds dist/embed/minipc/: index.html (with Discord/OpenGraph embed tags) and card.png (the dark-mode image Discord shows).
// Same design as embed/qsv/: headline sentences, a main table with green and blue columns, yellow CPU generation tags,
// pink headings and warnings, and a list panel on the right. The page also has filter buttons.
import { P as BASE, esc, embed, renderPng, version, writeOut, withNav } from '../../lib/site.mjs';
import * as C from './content.mjs';

const E = embed(import.meta.url);
const SITE_URL = E.url.replace(/\/$/, '');
const WIDTH = 2200;

// Discord dark theme palette (lib/site.mjs) plus this embed's roles, as in embed/qsv/
const P = {
  ...BASE,
  gen: '#FEE75C',     // CPU generation tags
  section: '#F47FB0', // sub-section headers and warnings
};

// ---------- markup helpers ----------
const segs = (s) => s.split(/(\*\*[^*]+\*\*)/).filter(Boolean)
  .map((t) => (t.startsWith('**') ? { t: t.slice(2, -2), b: true } : { t, b: false }));
const LINK = /\[([^\]]+)\]\(<?([^)>]+)>?\)/g;
const linkText = (s) => s.replace(LINK, '$1');
const linkPlain = (s) => s.replace(LINK, '$1: $2');
const md2html = (s) => segs(s).map((x) => (x.b ? `<b>${esc(x.t)}</b>` : esc(x.t))).join('')
  .replace(/\[([^\]]+)\]\(&lt;([^)]+?)&gt;\)/g, '<a href="$2">$1</a>');
const tagline = C.meta.contribute ?? `This list is not complete, you can help by [expanding it](<${E.repo}>)`;
const ogDesc = C.meta.description.map(linkPlain).join('\n');

// ---------- data shared by the image and the page ----------
const AV1 = { none: 'no AV1', decode: 'AV1 decode', both: 'AV1 decode + encode' };
const STREAMS = ['H.264', 'HEVC', '4K'];
const chips = Object.fromEntries(C.cpus.map((c) => [c.cpu, c]));
const graphics = (c) => `${c.igpu}, ${AV1[c.av1]}`;
const watts = (idle) => Number(idle.match(/([\d.]+) W$/)[1]); // upper figure: "12–15 W" -> 15

function model(m) {
  const chip = chips[m.cpu];
  if (!chip) throw new Error(`${m.name}: ${m.cpu} is not in cpus`);
  const net = `${m.net} ${m.netNote ?? ''}`;
  const brand = m.name.split(' ')[0];
  return {
    ...m, chip,
    warn: m.sold && `Sold with ${m.sold}`,
    ramWarn: m.ram.startsWith('DDR4/5') && 'Check the unit',
    netSub: m.netNote,
    brand: ['Lenovo', 'HP', 'Dell'].includes(brand) ? brand : 'Other',
    has: [
      /PCIe/.test(net) && 'pcie', /2\.5|10G/.test(net) && 'fast', chip.av1 !== 'none' && 'av1', /DDR5|DDR4\/5/.test(m.ram) && 'ddr5',
      /^[23]× M\.2/.test(m.storage) && 'm2', m.idle && watts(m.idle) <= 12 && 'idle',
    ].filter(Boolean),
  };
}
// Models with the same key become one group, in the order each key first appears: [{ key, list }]
const groupBy = (list, key) => list.reduce((out, m) => {
  const group = out.find((g) => g.key === m[key]);
  if (group) group.list.push(m); else out.push({ key: m[key], list: [m] });
  return out;
}, []);
const office = groupBy(C.office.models.map(model), 'cpu');
const years = (list) => `PCs from ${[...new Set(list.map((m) => m.year))].join(', ')}`;
const consumer = groupBy(C.consumer.models.map(model), 'section');
const total = C.office.models.length + C.consumer.models.length;

// Lines under each model in the right-hand panel: [label, value, colour role]
const sideLines = (m) => [
  ['Year', String(m.year)], ['Cores', m.chip.cores], ['iGPU', graphics(m.chip)],
  ['Streams', m.chip.streams.map((s, i) => `${s} ${STREAMS[i]}`).join(', '), 'st'],
  ['RAM', m.ram], ['Network', m.netSub ? `${m.net} (${m.netSub[0].toLowerCase()}${m.netSub.slice(1)})` : m.net, 'net'], ['Storage', m.storage], ['Idle', m.idle ?? 'No test', m.idle && 'idle'],
];

// Filter buttons on the page. Brands widen the list (Lenovo or HP); features narrow it (PCIe and AV1).
const FILTERS = {
  brand: [['Lenovo', 'Lenovo'], ['HP', 'HP'], ['Dell', 'Dell'], ['Other', 'Other brands']],
  has: [['pcie', 'PCIe slot'], ['fast', '2.5 GbE or faster'], ['m2', '2+ M.2 drives'], ['ddr5', 'DDR5'], ['av1', 'AV1'], ['idle', 'Idle 12 W or less']],
};

const headlines = C.headlines.map((x) => [
  { t: 'If you want ' }, { t: x.want, b: true, c: P.green }, { t: ', get the ' },
  ...x.get.flatMap((n, i) => [...(i ? [{ t: ' or ' }] : []), { t: n, b: true, c: P.text }]), { t: '.' },
]);

// ---------- image (satori) ----------
const glyph = (c) => (typeof c === 'string' ? c.replace(/≈/g, '~') : c);
const h = (type, style, ...children) => ({ type, props: { style, children: children.flat().filter((c) => c !== null && c !== false && c !== undefined).map(glyph) } });
const rich = (s, style = {}, boldColor = P.text) =>
  h('div', { display: 'flex', flexWrap: 'wrap', ...style },
    segs(s).flatMap((x) => x.t.split(/(?<= )/).map((w) =>
      h('span', x.b ? { fontWeight: 800, color: boldColor, whiteSpace: 'pre' } : { whiteSpace: 'pre' }, w))));
// styled segments [{t, b, c, sup}] -> wrapping text. Lines only break after a space; tags stay glued to the word before them.
const SUP = { fontSize: 14, fontWeight: 400, marginLeft: 3, marginTop: -1 };
function segText(list, style = {}) {
  const words = [];
  for (const x of list) {
    for (const w of x.sup ? [x.t] : x.t.split(/(?<= )/)) {
      const span = h('span', { whiteSpace: 'pre', ...(x.b ? { fontWeight: 800 } : {}), ...(x.c ? { color: x.c } : {}), ...(x.sup ? SUP : {}) }, w);
      const prev = words.at(-1);
      if (prev && !/\s$/.test(prev.text)) { prev.spans.push(span); prev.text += w; } else words.push({ spans: [span], text: w });
    }
  }
  return h('div', { display: 'flex', flexWrap: 'wrap', ...style },
    words.map((g) => (g.spans.length === 1 ? g.spans[0] : h('div', { display: 'flex', alignItems: 'flex-start' }, g.spans))));
}
const groupTitle = (t, pad) => h('div', { display: 'flex', padding: pad, fontSize: 21, fontWeight: 800, letterSpacing: 2, color: P.section }, t.toUpperCase());
const sectionTitle = (t, extra = {}) => h('div', { display: 'flex', fontSize: 20, fontWeight: 800, letterSpacing: 2, color: P.faint, ...extra }, t.toUpperCase());
const panel = (style, ...kids) => h('div', { display: 'flex', flexDirection: 'column', background: P.panel, borderRadius: 14, padding: 24, ...style }, ...kids);

const text = (t, size, color, style = {}) => t && h('div', { display: 'flex', fontSize: size, color, ...style }, t);
const stack = (width, ...kids) => h('div', { display: 'flex', flexDirection: 'column', gap: 2, ...(width ? { width } : { flex: 1, flexBasis: 0 }) }, ...kids);
const bullets = (items) => items.map((n) => h('div', { display: 'flex', gap: 10 }, text('•', 18, P.faint), rich(n, { flex: 1, fontSize: 18, color: P.muted }, P.text)));

// Column widths in the image (px); the model name takes the rest
const W = { cpu: 244, streams: 118, ram: 146, net: 204, storage: 248, idle: 92 };

function card() {
  const th = (t, width, color = P.faint) => h('div', { display: 'flex', ...(width ? { width } : { flex: 1, flexBasis: 0 }), fontSize: 18, fontWeight: 800, letterSpacing: 2, color }, t);
  const officeRows = office.map(({ list }) => {
    const { chip } = list[0];
    return h('div', { display: 'flex', gap: 18, borderBottom: `2px solid ${P.line}` },
      h('div', { display: 'flex', gap: 18, padding: '11px 0' },
        stack(W.cpu, segText([{ t: chip.cpu, b: true, c: P.text }, { t: chip.gen, sup: true, c: P.gen }], { fontSize: 22 }),
          text(chip.cores, 17, P.muted), text(graphics(chip), 17, P.muted), text(years(list), 17, P.faint)),
        stack(W.streams, chip.streams.map((s, k) => h('div', { display: 'flex', alignItems: 'baseline', gap: 8 },
          text(s, 21, P.green, { width: 54, fontWeight: 700 }), text(STREAMS[k], 16, P.muted))))),
      h('div', { display: 'flex', flexDirection: 'column', flex: 1 },
        list.map((m, k) => h('div', { display: 'flex', gap: 18, padding: '9px 0', ...(k ? { borderTop: `1px solid ${P.line}` } : {}) },
          stack(0, text(m.name, 21, P.text, { fontWeight: 800 }), text(m.warn, 16, P.section)),
          stack(W.ram, text(m.ram, 20, P.muted), text(m.ramWarn, 16, P.section)),
          stack(W.net, text(m.net, 20, P.link, { fontWeight: 700 }), text(m.netSub, 16, P.muted)),
          stack(W.storage, text(m.storage, 20, P.muted)),
          stack(W.idle, m.idle ? text(m.idle, 20, P.text, { fontWeight: 700 }) : text('No test', 20, P.faint))))));
  });
  const side = consumer.flatMap(({ key, list }, i) => [
    groupTitle(key, i ? '16px 0 4px' : '0 0 4px'),
    ...list.map((m) => h('div', { display: 'flex', flexDirection: 'column', padding: '6px 0', gap: 1, borderBottom: `2px solid ${P.line}` },
      segText([{ t: m.name, b: true, c: P.text }, { t: m.cpu, sup: true, c: P.gen }], { fontSize: 20 }),
      ...sideLines(m).map(([l, v, kind]) => h('div', { display: 'flex', fontSize: 17, color: P.muted, gap: 8 },
        h('div', { display: 'flex', width: 70, color: P.faint }, l),
        h('div', { display: 'flex', flex: 1, ...(kind ? { color: { st: P.green, net: P.link, idle: P.text }[kind], fontWeight: 700 } : {}) }, v))),
      text(m.warn, 16, P.section))),
  ]);
  return h('div', {
    display: 'flex', flexDirection: 'column', width: WIDTH, background: P.bg, color: P.text,
    fontFamily: 'Inter', padding: 44, gap: 24, boxSizing: 'border-box',
  },
  h('div', { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', borderLeft: `8px solid ${P.blurple}`, paddingLeft: 22 },
    h('div', { display: 'flex', flexDirection: 'column', gap: 6 },
      h('div', { display: 'flex', fontSize: 54, fontWeight: 800 }, C.meta.title),
      text(`${linkText(tagline)}. ${C.meta.imageNote}`, 22, P.faint)),
    text(E.display, 20, P.faint)),
  panel({ flexDirection: 'row', flexWrap: 'wrap', gap: 14, borderLeft: `6px solid ${P.green}` },
    ...headlines.map((x) => segText(x, { width: 1000, fontSize: 25, color: P.muted }))),
  h('div', { display: 'flex', gap: 24 },
    panel({ flex: 1 },
      sectionTitle(C.office.title, { marginBottom: 16 }),
      h('div', { display: 'flex', gap: 18, paddingBottom: 10, borderBottom: `3px solid ${P.line}` },
        th('CPU', W.cpu), th('STREAMS', W.streams, P.green), th('MINI PC', 0), th('RAM (MAX)', W.ram),
        th('NETWORK', W.net, P.link), th('STORAGE', W.storage), th('IDLE', W.idle)),
      ...officeRows,
      h('div', { display: 'flex', flexDirection: 'column', gap: 8, marginTop: 22 }, bullets(C.notes[0].items))),
    h('div', { display: 'flex', flexDirection: 'column', width: 480, gap: 24 },
      panel({}, sectionTitle(C.consumer.title, { marginBottom: 12, letterSpacing: 1 }), ...side),
      panel({ flex: 1, gap: 8 }, sectionTitle(C.notes[1].title, { marginBottom: 4 }), bullets(C.notes[1].items)))),
  rich(`${linkText(C.meta.source)} ${C.meta.imageCredit}`, { fontSize: 16, color: P.faint }));
}

// ---------- index.html ----------
function page(imgVersion) {
  const img = `${SITE_URL}/card.png?v=${imgVersion}`;
  const segHtml = (list) => list.map((x) => (x.b ? `<b style="color:${x.c}">${esc(x.t)}</b>` : esc(x.t))).join('');
  const sub = (t, cls) => (t ? `<small${cls ? ` class="${cls}"` : ''}>${esc(t)}</small>` : '');
  const attrs = (m) => `data-item data-name="${esc(m.name)}" data-brand="${m.brand}" data-has="${m.has.join(' ')}"`;
  const rows = office.map(({ list }) => {
    const { chip } = list[0];
    const shared = `<td class="cpu" rowspan="${list.length}"><b>${esc(chip.cpu)}</b><sup class="gen">${esc(chip.gen)}</sup>${sub(chip.cores)}${sub(graphics(chip))}${sub(years(list), 'yr')}</td><td class="st" rowspan="${list.length}">${chip.streams.map((s, i) => `<div><b>${esc(s)}</b> <small>${STREAMS[i]}</small></div>`).join('')}</td>`;
    return `
        <tbody data-group>${list.map((m, i) => `
          <tr ${attrs(m)}>${i ? '' : shared}<th>${esc(m.name)}${sub(m.warn, 'why')}</th><td class="nw">${esc(m.ram)}${sub(m.ramWarn, 'why')}</td><td class="net">${esc(m.net)}${sub(m.netSub)}</td><td>${esc(m.storage)}</td>${m.idle ? `<td class="idle">${esc(m.idle)}</td>` : '<td class="none">No test</td>'}</tr>`).join('')}
        </tbody>`;
  }).join('');
  const side = consumer.map(({ key, list }) => `
        <div data-group><h3>${esc(key)}</h3>
        <ul>${list.map((m) => `
          <li ${attrs(m)}><b>${esc(m.name)}</b><sup class="gen">${esc(m.cpu)}</sup>${sideLines(m).map(([l, v, kind]) => `
            <small><span class="ff">${l}</span><span${kind ? ` class="${kind}"` : ''}>${esc(v)}</span></small>`).join('')}${sub(m.warn, 'why')}</li>`).join('')}
        </ul></div>`).join('');
  const buttons = (kind) => FILTERS[kind].map(([v, label]) => `<button type="button" data-kind="${kind}" data-value="${v}" aria-pressed="false">${esc(label)}</button>`).join('');
  const notes = (n) => `<ul class="notes">${n.items.map((t) => `
          <li>${md2html(t)}</li>`).join('')}
        </ul>`;
  const linkify = (s) => esc(s).replace(/https:\/\/[^\s)]+/g, (u) => `<a href="${u}">${new URL(u).hostname.replace(/^www\./, '')}</a>`);
  const folds = C.sources.map((s) => `
    <details><summary>${esc(s.title)}</summary>
      <dl>${s.items.map(([k, v]) => `
        <div><dt>${esc(k)}</dt><dd>${linkify(v)}</dd></div>`).join('')}
      </dl>
    </details>`).join('');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(C.meta.title)}</title>
<meta name="description" content="${esc(ogDesc).replace(/\n/g, '&#10;')}">
<meta name="theme-color" content="${P.blurple}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="homelab.place">
<meta property="og:url" content="${E.url}">
<meta property="og:title" content="${esc(C.meta.title)}">
<meta property="og:description" content="${esc(ogDesc).replace(/\n/g, '&#10;')}">
<meta property="og:image" content="${img}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:alt" content="${esc(C.meta.title)}: RAM, network, storage, idle power and Quick Sync streams per model">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${img}">
<style>
  :root{--bg:${P.bg};--panel:${P.panel};--line:${P.line};--text:${P.text};--muted:${P.muted};--faint:${P.faint};
    --blurple:${P.blurple};--link:${P.link};--green:${P.green}}
  *{box-sizing:border-box}
  [hidden]{display:none!important}
  body{margin:0;background:var(--bg);color:var(--text);font:16px/1.45 "gg sans","Noto Sans",Inter,system-ui,sans-serif}
  main{max-width:1440px;margin:0 auto;padding:32px 20px 48px}
  header{border-left:6px solid var(--blurple);padding-left:18px;margin-bottom:24px}
  h1{margin:0;font-size:clamp(28px,4vw,42px);font-weight:800}
  header p{margin:4px 0 0;color:var(--faint)}
  section{background:var(--panel);border-radius:12px;padding:20px;margin-bottom:20px}
  h2{margin:0 0 10px;font-size:14px;letter-spacing:.12em;text-transform:uppercase;color:var(--faint)}
  h3{margin:16px 0 4px;font-size:15px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:${P.section}}
  .headlines{border-left:5px solid var(--green);display:grid;grid-template-columns:1fr 1fr;gap:10px 24px;font-size:18px;color:var(--muted)}
  @media (max-width:800px){.headlines{grid-template-columns:1fr}}
  .headlines p{margin:0}
  .filters{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px 20px}
  .filters button{background:var(--bg);color:var(--muted);border:0;border-radius:6px;padding:6px 12px;font-family:inherit;font-weight:700;font-size:13px;cursor:pointer}
  .filters button:hover{color:var(--text)}
  .filters button:focus-visible{outline:2px solid var(--link);outline-offset:2px}
  .filters button[aria-pressed=true]{background:var(--blurple);color:#fff}
  .filters .gap{width:2px;height:20px;background:var(--line);margin:0 6px}
  .filters output{margin-left:auto;color:var(--faint);font-size:14px}
  .filters .clear{background:none;color:var(--link)}
  .grid{display:grid;grid-template-columns:minmax(0,1fr) 350px;gap:20px;align-items:start}
  @media (max-width:1369px){.grid{grid-template-columns:minmax(0,1fr)}}
  /* Headings stay in view under the 58px nav. That can't work inside a sideways-scrolling box, so only small screens get one */
  thead th{background:var(--panel);box-shadow:inset 0 -2px var(--line)}
  @media (min-width:1000px){thead th{position:sticky;top:58px;z-index:2}}
  @media (max-width:999px){.scroll{overflow-x:auto}}
  table{width:100%;min-width:900px;border-collapse:collapse;font-size:15px}
  th,td{padding:8px 12px 8px 0;text-align:left;vertical-align:top}
  td{color:var(--muted)} th:last-child,td:last-child{padding-right:0}
  thead th{font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:var(--faint);white-space:nowrap}
  thead th.g{color:var(--green)}thead th.n{color:var(--link)}
  tbody{border-bottom:2px solid var(--line)}
  tbody tr+tr th,tbody tr+tr td{border-top:1px solid var(--line)}
  .cpu b{color:var(--text);font-size:16px}
  td.st{white-space:nowrap}td.st div{line-height:1.35}td.st b{display:inline-block;min-width:36px;color:var(--green)}td.st small{display:inline}
  .net{color:var(--link);font-weight:700}td.idle,li .idle{color:var(--text);font-weight:700}.none{color:var(--faint)}
  td.idle,.none,.nw{white-space:nowrap}
  td small,th small{display:block;color:var(--muted);font-size:13px;font-weight:400}
  td small.yr{color:var(--faint)}
  td small.why,th small.why,.side li small.why{color:${P.section}}
  .side ul{list-style:none;margin:0;padding:0}
  .side li{padding:6px 0;border-bottom:2px solid var(--line)}.side li small{display:flex;color:var(--muted)}
  .side li .st{color:var(--green);font-weight:700}.side li .net{color:var(--link)}
  .ff{flex:none;width:62px;color:var(--faint)}
  sup.gen{color:${P.gen};font-weight:400;font-size:.68em;margin-left:2px;white-space:nowrap}
  ul.notes{list-style:disc;margin:16px 0 0;padding-left:20px;font-size:14px;color:var(--muted)}h2+ul.notes{margin-top:0}.notes li{padding:3px 0}.notes li::marker{color:var(--faint)}.notes b{color:var(--text)}
  .empty{color:var(--muted)}
  details{border-top:2px solid var(--line)}summary{padding:10px 0;font-weight:700;cursor:pointer}summary:hover{color:var(--link)}
  summary:focus-visible{outline:2px solid var(--link);outline-offset:2px}
  dl{margin:0 0 14px;font-size:14px}dl div{display:grid;grid-template-columns:230px minmax(0,1fr);gap:16px;padding:6px 0;border-top:1px solid var(--line)}
  dt{color:var(--text);font-weight:700}dd{margin:0;max-width:900px;color:var(--muted);overflow-wrap:anywhere}
  @media (max-width:700px){dl div{grid-template-columns:minmax(0,1fr);gap:2px}}
  .src{color:var(--faint);font-size:14px}
  a{color:var(--link)}
</style>
</head>
<body>
<main>
  <header>
    <h1>${esc(C.meta.title)}</h1>
    <p>${md2html(tagline)}</p>
    <p>View this page <a href="card.png">as an image</a>, or see the <a href="${C.meta.spreadsheet}">original spreadsheet</a></p>
  </header>
  <section class="headlines">${headlines.map((x) => `
    <p>${segHtml(x)}</p>`).join('')}
  </section>
  <section class="filters" aria-label="Filter mini PCs" hidden>
    ${buttons('brand')}<span class="gap"></span>${buttons('has')}
    <button type="button" class="clear" hidden>Clear</button><output>${total} mini PCs</output>
  </section>
  <div class="grid">
    <section>
      <h2>${esc(C.office.title)}</h2>
      <div class="scroll" data-list>
        <table>
          <thead><tr><th>CPU</th><th class="g">Streams</th><th>Mini PC</th><th>RAM (max)</th><th class="n">Network</th><th>Storage</th><th>Idle</th></tr></thead>${rows}
        </table>
      </div>
      <p class="empty" hidden>No office mini matches these filters.</p>
      ${notes(C.notes[0])}
    </section>
    <div>
      <section class="side">
        <h2>${esc(C.consumer.title)}</h2>
        <div data-list>${side}
        </div>
        <p class="empty" hidden>No consumer mini matches these filters.</p>
      </section>
      <section>
        <h2>${esc(C.notes[1].title)}</h2>
        ${notes(C.notes[1])}
      </section>
    </div>
  </div>
  <section>
    <h2>Sources</h2>${folds}
  </section>
  <p class="src">${md2html(C.meta.source)}</p>
</main>
<script>
(() => {
  const all = (q, el = document) => [...el.querySelectorAll(q)];
  const bar = document.querySelector('.filters'), clear = bar.querySelector('.clear'), buttons = all('button[data-kind]', bar);
  const items = all('[data-item]');
  // CPU and stream cells are shared by a group of rows: keep them on its first visible row
  const shared = all('tbody').map((body) => ({ body, cells: all('td[rowspan]', body) }));
  bar.hidden = false; // the buttons need this script, so they stay hidden without it
  const update = () => {
    const on = (kind) => buttons.filter((b) => b.dataset.kind === kind && b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.value);
    const brands = on('brand'), has = on('has');
    let shown = 0;
    for (const el of items) {
      const own = el.dataset.has.split(' ');
      el.hidden = !((!brands.length || brands.includes(el.dataset.brand)) && has.every((x) => own.includes(x)));
      if (!el.hidden) shown++;
    }
    const any = (el) => el.querySelector('[data-item]:not([hidden])');
    for (const g of all('[data-group]')) g.hidden = !any(g);
    for (const { body, cells } of shared) {
      const rows = all('tr:not([hidden])', body);
      if (rows.length) { rows[0].prepend(...cells); cells.forEach((c) => { c.rowSpan = rows.length; }); }
    }
    for (const l of all('[data-list]')) { l.hidden = !any(l); l.nextElementSibling.hidden = !l.hidden; }
    clear.hidden = !brands.length && !has.length;
    bar.querySelector('output').textContent = (shown === items.length ? '' : shown + ' of ') + items.length + ' mini PCs';
  };
  bar.addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b === clear) buttons.forEach((x) => x.setAttribute('aria-pressed', 'false'));
    else b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
    update();
  });
})();
</script>
</body>
</html>
`;
}

const png = await renderPng(card(), WIDTH);
const ver = version(png);
await writeOut(E, { 'card.png': png, 'index.html': withNav(page(ver), '/embed/') });
console.log(`${E.path}: card.png v=${ver} (${png.length} B), ${E.url}`);
