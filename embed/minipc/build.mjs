// Builds dist/embed/minipc/: index.html (full table, notes, sources) and card.png (the image Discord shows).
import { P, esc, embed, renderPng, version, writeOut, withNav } from '../../lib/site.mjs';
import * as C from './content.mjs';

const E = embed(import.meta.url);
const W = C.meta.width;
const ACCENT = C.meta.accent;

// Colour roles. Ratings follow the spreadsheet's green / yellow / orange / grey.
const RATE = { good: P.green, mid: P.yellow, low: P.amd, none: P.faint };
const RAM = { DDR4: P.section, DDR5: P.link };
const LEGEND = [['Strong', RATE.good], ['Middle', RATE.mid], ['Limited', RATE.low], ['No data', RATE.none], ['DDR4', RAM.DDR4], ['DDR5', RAM.DDR5]];

const streamRate = (v, i) => {
  const n = parseInt(v, 10);
  return n >= C.streamCols[i].green ? 'good' : n >= C.streamCols[i].yellow ? 'mid' : 'low';
};
// 'DDR4 or DDR5 §' -> [text, colour | null] parts, each RAM type in its own colour
const ramParts = (s) => s.split(/(DDR[45])/).filter(Boolean).map((t) => [t, RAM[t] || null]);
// '10+*' -> ['10+', '*'], 'Lenovo M710q ‡' -> ['Lenovo M710q', '‡']
const splitMark = (s) => { const m = s.match(/^(.*?)\s*([*‡§])$/); return m ? [m[1], m[2]] : [s, '']; };

const LINK = /\[([^\]]+)\]\(<([^>]+)>\)/g;
const plain = (s) => s.replace(LINK, '$1');

// ---------- image (satori) ----------
const h = (type, style, ...children) => ({
  type, props: { style, children: children.flat().filter((c) => c !== null && c !== false && c !== undefined && c !== '') },
});
const line = (style, ...c) => h('div', { display: 'flex', whiteSpace: 'nowrap', ...style }, ...c);
// The bundled Inter has no ‡, so the image draws it
const DDAGGER = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 16"><path d="M4 1v14M1 5h6M1 11h6" stroke="${P.faint}" stroke-width="1.6" fill="none"/></svg>`)}`;
const ddagger = () => ({ type: 'img', props: { src: DDAGGER, width: 7, height: 14, style: { marginLeft: 5, marginTop: 3 } } });
const mark = (m) => m && (m === '‡' ? ddagger() : h('span', { color: P.faint, fontWeight: 400, marginLeft: 4 }, m));

// Column widths in the image (px). They add up to the panel's inner width.
const COLS = [
  { name: 'Mini PC', w: 425 }, { name: 'CPU', w: 285 }, { name: 'RAM', w: 168 }, { name: 'iGPU', w: 215 },
  { w: 92 }, { w: 92 }, { w: 92 }, // streams
  { name: 'Network / PCIe', w: 160 }, { name: 'Storage', w: 165 }, { name: 'Idle power' }, // takes the rest
];
const TABLE_W = W - 88 - 48;
COLS[9].w = TABLE_W - COLS.reduce((n, c) => n + (c.w || 0), 0);
const box = (i, style = {}) => ({ display: 'flex', flexDirection: 'column', boxSizing: 'border-box', width: COLS[i].w, flexShrink: 0, paddingRight: i < 9 ? 14 : 0, ...style });

const SUB = { fontSize: 16, color: P.faint, fontWeight: 400 };
const cardRow = (r) => h('div', { display: 'flex', alignItems: 'center', padding: '7px 0', borderBottom: `2px solid ${P.line}`, fontSize: 19 },
  h('div', box(0, { fontWeight: 700 }),
    r.models.map((m, i) => { const [t, k] = splitMark(m); return line({}, t, mark(k), i === r.models.length - 1 && h('span', { ...SUB, marginLeft: 10, paddingTop: 3 }, String(r.year))); })),
  h('div', box(1), line({ fontWeight: 700 }, r.cpu), line(SUB, r.cores)),
  h('div', box(2),
    line({ fontWeight: 700 }, ramParts(r.ram).map(([t, c]) => h('span', { whiteSpace: 'pre', color: c || P.faint, ...(c ? {} : { fontWeight: 400 }) }, t))),
    line(SUB, r.ramMax)),
  h('div', box(3), line({}, r.igpu), line(SUB, r.av1)),
  r.streams.map((v, i) => { const [t, k] = splitMark(v); return h('div', box(4 + i), line({ fontSize: 23, fontWeight: 800, color: RATE[streamRate(v, i)] }, t, mark(k))); }),
  h('div', box(7, { color: RATE[r.netRate], fontSize: 17 }), r.net.map((t) => line({}, t))),
  h('div', box(8, { color: RATE[r.storageRate], fontSize: 17 }), r.storage.map((t) => line({}, t))),
  h('div', box(9, { color: RATE[r.idleRate], fontWeight: r.idleRate === 'none' ? 400 : 700 }), line({}, r.idle)));

const HEAD = { fontSize: 15, fontWeight: 700, letterSpacing: 1, color: P.faint };
const cardHead = h('div', { display: 'flex', alignItems: 'flex-end', paddingBottom: 8, borderBottom: `2px solid ${P.line}`, ...HEAD },
  COLS.slice(0, 4).map((c, i) => h('div', box(i), line({}, c.name.toUpperCase()))),
  h('div', { display: 'flex', flexDirection: 'column', width: COLS[4].w * 3, flexShrink: 0, gap: 4 },
    line({}, 'QSV STREAMS (BY IGPU)'),
    h('div', { display: 'flex', fontSize: 13, letterSpacing: 0 }, C.streamCols.map((c, i) => h('div', box(4 + i), h('div', { display: 'flex', flexWrap: 'wrap' }, c.name))))),
  COLS.slice(7).map((c, i) => h('div', box(7 + i), line({}, c.name.toUpperCase()))));

const KEY = [
  'QSV streams: typical number of simultaneous same-resolution transcodes at real-time speed, by iGPU. Not a 4K-to-1080p Plex or Jellyfin limit. 10+ means the test stopped at 10.',
  ['* Results from one tester only.', h('div', { display: 'flex', marginLeft: 18 }, ddagger(), h('span', { marginLeft: 6 }, 'Sold with more than one CPU generation; the row shows one typical chip.')),
    h('span', { marginLeft: 18 }, '§ DDR4 or DDR5 depending on the configuration.')],
  `Idle power is measured at the wall. RAM is the official maximum. Full notes and sources: ${E.display}`,
  C.notes.at(-1).replace(' Corrections welcome.', ' CC BY 4.0, restyled.'),
];

const card = h('div', { display: 'flex', flexDirection: 'column', width: W, background: P.bg, color: P.text, fontFamily: 'Inter', padding: 44, gap: 24, boxSizing: 'border-box' },
  h('div', { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', borderLeft: `8px solid ${ACCENT}`, paddingLeft: 22 },
    h('div', { display: 'flex', flexDirection: 'column', gap: 6 },
      line({ fontSize: 54, fontWeight: 800 }, C.meta.title),
      line({ fontSize: 22, color: P.faint }, plain(C.meta.contribute))),
    line({ fontSize: 20, color: P.faint }, E.display)),
  h('div', { display: 'flex', gap: 20 }, C.best.map((b) =>
    h('div', { display: 'flex', flexDirection: 'column', flex: 1, flexBasis: 0, gap: 4, background: P.panel, borderRadius: 14, padding: '16px 20px' },
      line({ fontSize: 16, fontWeight: 800, letterSpacing: 1, color: P.faint }, `BEST FOR: ${b.use.toUpperCase()}`),
      line({ fontSize: 20, fontWeight: 700, color: P.green }, b.pick)))),
  h('div', { display: 'flex', flexDirection: 'column', background: P.panel, borderRadius: 14, padding: 24 },
    h('div', { display: 'flex', gap: 24, paddingBottom: 18, fontSize: 17, color: P.muted }, LEGEND.map(([t, c]) =>
      h('div', { display: 'flex', alignItems: 'center', gap: 8 }, h('div', { display: 'flex', width: 14, height: 14, borderRadius: 4, background: c }), t))),
    cardHead,
    C.groups.map((g) => [line({ fontSize: 20, fontWeight: 800, color: P.section, padding: '18px 0 6px' }, g.title), g.rows.map(cardRow)])),
  h('div', { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 18, color: P.faint }, KEY.map((t) => h('div', { display: 'flex' }, t))));

const png = await renderPng(card, W);
const ver = version(png);
const img = `${E.url}card.png?v=${ver}`;

// ---------- index.html ----------
const ext = (url, text) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>`;
const md = (s) => { let out = '', at = 0; for (const m of s.matchAll(LINK)) { out += esc(s.slice(at, m.index)) + ext(m[2], m[1]); at = m.index + m[0].length; } return out + esc(s.slice(at)); };
// Bare URLs in source text become links; trailing punctuation stays outside
const autolink = (s) => s.split(/(https?:\/\/[^\s)]+)/).map((t, i) => (i % 2 ? ext(t, t) : esc(t))).join('');
const sup = (s) => { const [t, k] = splitMark(s); return esc(t) + (k ? `<sup>${k}</sup>` : ''); };
const br = (list) => list.map(esc).join('<br>');

const htmlRow = (r) => `
        <tr><th scope="row">${r.models.map(sup).join('<br>')}<small>${r.year}</small></th><td><b>${esc(r.cpu)}</b><small>${esc(r.cores)}</small></td><td>${ramParts(r.ram).map(([t, c]) => (c ? `<b class="${t.toLowerCase()}">${t}</b>` : esc(t).replace(/ ?§/, '<sup>§</sup>'))).join('')}<small>${esc(r.ramMax)}</small></td><td>${esc(r.igpu)}<small>${esc(r.av1)}</small></td>${r.streams.map((v, i) => `<td class="n ${streamRate(v, i)}">${sup(v)}</td>`).join('')}<td class="${r.netRate}">${br(r.net)}</td><td class="${r.storageRate}">${br(r.storage)}</td><td class="${r.idleRate}">${esc(r.idle)}</td></tr>`;

const desc = esc(C.meta.description.join('\n')).replace(/\n/g, '&#10;');
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(C.meta.title)}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="${ACCENT}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="homelab.place">
<meta property="og:url" content="${E.url}">
<meta property="og:title" content="${esc(C.meta.title)}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${img}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:alt" content="${esc(C.meta.title)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${img}">
<style>
  :root{--bg:${P.bg};--panel:${P.panel};--line:${P.line};--text:${P.text};--muted:${P.muted};--faint:${P.faint};--accent:${ACCENT};--link:${P.link};
    --good:${RATE.good};--mid:${RATE.mid};--low:${RATE.low};--none:${RATE.none};--section:${P.section}}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--text);font:16px/1.45 "gg sans","Noto Sans",Inter,system-ui,sans-serif}
  main{max-width:1440px;margin:0 auto;padding:32px 20px 48px}
  header{border-left:6px solid var(--accent);padding-left:18px;margin-bottom:24px}
  h1{margin:0;font-size:clamp(28px,4vw,42px);font-weight:800}
  header p{margin:4px 0 0;color:var(--faint)}
  a{color:var(--link)} b{color:var(--text)}
  section{background:var(--panel);border-radius:12px;padding:20px;margin-bottom:20px}
  h2{margin:0 0 10px;font-size:14px;letter-spacing:.12em;text-transform:uppercase;color:var(--faint)}
  .best{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-bottom:20px}
  .best section{margin:0;padding:16px 20px} .best h2{margin-bottom:4px;font-size:13px;letter-spacing:.06em} .best p{margin:0;font-weight:700;color:var(--good)}
  .legend{display:flex;flex-wrap:wrap;gap:6px 20px;margin:0 0 14px;padding:0;list-style:none;color:var(--muted);font-size:14px}
  .legend i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:7px;vertical-align:-1px}
  table{width:100%;border-collapse:separate;border-spacing:0}
  th,td{text-align:left;padding:8px 14px 8px 0;border-bottom:2px solid var(--line);vertical-align:middle}
  thead{position:sticky;top:56px;z-index:2}
  thead th{background:var(--panel);font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--faint);vertical-align:bottom;padding-top:8px}
  thead th.span{border-bottom:0;padding-bottom:0}
  thead tr+tr th{letter-spacing:0;text-transform:none;padding-top:2px}
  .main td{font-size:15px;white-space:nowrap} .main tbody th[scope=row]{font-weight:700;min-width:215px}
  .main td:last-child{padding-right:0}
  tr.group th{color:var(--section);font-size:17px;font-weight:800;padding-top:20px}
  small{display:block;font-size:13px;font-weight:400;color:var(--faint)} sup{color:var(--faint);font-weight:400;font-size:.8em;margin-left:3px;line-height:0}
  .main .n{font-size:19px;font-weight:800}
  .good{color:var(--good)} .mid{color:var(--mid)} .low{color:var(--low)} .none{color:var(--none)}
  .ddr4{color:${RAM.DDR4}} .ddr5{color:${RAM.DDR5}}
  tbody tr:not(.group):hover>*{background:var(--bg)}
  .notes p{margin:0 0 10px;color:var(--muted)} .notes p:last-child{margin:0}
  details{border-top:2px solid var(--line);padding:10px 0} details:last-child{padding-bottom:0}
  summary{cursor:pointer;font-weight:700} summary:hover{color:var(--link)}
  .src{margin-top:8px} .src th,.src td{vertical-align:top;font-size:15px;color:var(--muted);overflow-wrap:anywhere} .src th{width:230px;color:var(--text)}
  footer{color:var(--faint);font-size:14px}
  /* Narrower than the table: scroll it sideways (a scrolling box can't have a header that sticks to the window) */
  @media (max-width:1340px){.scroll{overflow-x:auto} thead{position:static}}
  @media (max-width:600px){.src th{width:120px}}
</style>
</head>
<body>
<main>
  <header>
    <h1>${esc(C.meta.title)}</h1>
    <p>${md(C.meta.contribute)}</p>
    <p>View this page <a href="card.png">as an image</a>, or see the ${ext(C.source.repo, 'original spreadsheet')}</p>
  </header>
  <div class="best">${C.best.map((b) => `
    <section><h2>Best for: ${esc(b.use)}</h2><p>${esc(b.pick)}</p></section>`).join('')}
  </div>
  <section>
    <ul class="legend">${LEGEND.map(([t, c]) => `<li><i style="background:${c}"></i>${t}</li>`).join('')}</ul>
    <div class="scroll">
      <table class="main">
        <thead>
        <tr>${COLS.slice(0, 4).map((c) => `<th rowspan="2">${c.name}</th>`).join('')}<th colspan="3" class="span">Typical QSV streams (by iGPU)</th>${COLS.slice(7).map((c) => `<th rowspan="2">${c.name}</th>`).join('')}</tr>
        <tr>${C.streamCols.map((c) => `<th>${c.name}</th>`).join('')}</tr>
        </thead>
        <tbody>${C.groups.map((g) => `
        <tr class="group"><th colspan="10">${esc(g.title)}</th></tr>${g.rows.map(htmlRow).join('')}`).join('')}
        </tbody>
      </table>
    </div>
  </section>
  <section class="notes">
    <h2>Notes</h2>${C.notes.map((n) => `
    <p>${esc(n)}</p>`).join('')}
  </section>
  <section>
    <h2>Sources</h2>${C.sources.map((s) => `
    <details><summary>${esc(s.title)}</summary>
      <table class="src">${s.rows.map(([k, v]) => `
        <tr><th scope="row">${esc(k)}</th><td>${autolink(v)}</td></tr>`).join('')}
      </table>
    </details>`).join('')}
  </section>
  <footer>${ext(C.source.repo, 'Homelab mini PCs')} by ${esc(C.source.author)}, ${ext(C.source.license, 'CC BY 4.0')}. Restyled for homelab.place; the data is unchanged.</footer>
</main>
</body>
</html>
`;

await writeOut(E, { 'card.png': png, 'index.html': withNav(html, '/embed/') });
console.log(`${E.path}: card.png v=${ver} (${png.length} B), ${E.url}`);
