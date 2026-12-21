// Updates this embed's data from the latest spreadsheet in https://github.com/DragonDrew/homelab-mini-pcs
//   node embed/minipc/update.mjs               fetch the latest published spreadsheet
//   node embed/minipc/update.mjs <file.xlsx>   use a local file instead, to try a change before it is published
// Checks everything first, then writes data.json, docs/homelab-mini-pcs.xlsx and docs/update-log.md. If a check fails,
// it says why and writes nothing. It never touches the design (build.mjs) or the wording (content.mjs).
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { inflateRawSync } from 'node:zlib';

const REPO = 'DragonDrew/homelab-mini-pcs';
const FILE = 'homelab-mini-pcs.xlsx';
const here = (p) => new URL(p, import.meta.url);

// Parts of the Sources tab the page doesn't show: nothing here is rated by colour, and `notes` in content.mjs covers the rest
const SKIP_SECTIONS = ['Colour rules'];
const SKIP_ENTRIES = ['Not confirmed', '235T streams', 'Mixed generations'];
const AV1 = { 'No AV1': 'none', 'AV1 decode': 'decode', 'AV1 decode + encode': 'both' };

// Thrown, not process.exit(): exiting straight after a fetch can crash Node on Windows
class Stop extends Error {}
const stop = (problems) => { throw new Stop([problems].flat().map((p) => `  - ${p}`).join('\n')); };

// ---------- read the spreadsheet (an .xlsx is a zip of XML files) ----------
function unzip(buf) {
  const end = buf.lastIndexOf(Buffer.from('PK\x05\x06', 'latin1'));
  if (end < 0) stop('The file is not an .xlsx spreadsheet.');
  const files = {};
  for (let i = 0, at = buf.readUInt32LE(end + 16); i < buf.readUInt16LE(end + 10); i++) {
    const [method, size, nameLen, extra, comment, start] = [buf.readUInt16LE(at + 10), buf.readUInt32LE(at + 20), buf.readUInt16LE(at + 28),
      buf.readUInt16LE(at + 30), buf.readUInt16LE(at + 32), buf.readUInt32LE(at + 42)];
    const from = start + 30 + buf.readUInt16LE(start + 26) + buf.readUInt16LE(start + 28);
    const data = buf.subarray(from, from + size);
    files[buf.toString('utf8', at + 46, at + 46 + nameLen)] = () => (method ? inflateRawSync(data) : data).toString('utf8');
    at += 46 + nameLen + extra + comment;
  }
  return files;
}
const unxml = (s) => s.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (_, hex, dec, name) =>
  (name ? { lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' }[name] : String.fromCodePoint(hex ? parseInt(hex, 16) : Number(dec))));
const attr = (tag, name) => tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1];
const textOf = (xml) => [...xml.matchAll(/<t(?:\s[^>]*)?>([^<]*)<\/t>/g)].map((m) => unxml(m[1])).join('');

// { tab name: rows }, each row an array of trimmed strings ('' = empty)
function readTabs(buf) {
  const files = unzip(buf);
  const shared = [...(files['xl/sharedStrings.xml']?.() ?? '').matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => textOf(m[1]));
  const targets = Object.fromEntries([...files['xl/_rels/workbook.xml.rels']().matchAll(/<Relationship\s[^>]*>/g)]
    .map(([t]) => [attr(t, 'Id'), attr(t, 'Target').replace(/^\/?(xl\/)?/, 'xl/')]));
  return Object.fromEntries([...files['xl/workbook.xml']().matchAll(/<sheet\s[^>]*>/g)].map(([t]) => {
    const rows = [...files[targets[attr(t, 'r:id')]]().matchAll(/<row[\s>][\s\S]*?<\/row>/g)].map(([row]) => {
      const cells = [];
      for (const [, tag, body = ''] of row.matchAll(/<c(\s[^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const col = [...attr(tag, 'r').replace(/\d/g, '')].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;
        const v = body.match(/<v>([^<]*)<\/v>/)?.[1] ?? '';
        cells[col] = (attr(tag, 't') === 's' ? shared[Number(v)] : attr(tag, 't') === 'inlineStr' ? textOf(body) : unxml(v)).trim();
      }
      return Array.from(cells, (c) => c ?? '');
    });
    return [unxml(attr(t, 'name')), rows];
  }));
}

// ---------- turn it into this embed's data, collecting every problem ----------
function convert(tabs) {
  const problems = [];
  for (const t of ['Page data', 'Sources']) if (!tabs[t]) problems.push(`The spreadsheet has no "${t}" tab.`);
  if (problems.length) stop(problems);

  const [head, ...body] = tabs['Page data'];
  const COLS = ['Group', 'Heading', 'Model', 'Year', 'CPU', 'Gen', 'Cores', 'iGPU', 'AV1', '1080p H.264', '1080p HEVC 8-bit', '4K H.264',
    'RAM', 'Network', 'Network note', 'Storage', 'Idle', 'Sold with'];
  const missing = COLS.filter((c) => !head.includes(c));
  if (missing.length) stop(`"Page data" is missing columns: ${missing.join(', ')}`);
  const rows = body.filter((r) => r.some(Boolean)).map((r) => Object.fromEntries(COLS.map((c) => [c, r[head.indexOf(c)] ?? ''])));
  for (const r of rows) if (!['Office', 'Consumer', 'Pick', 'Date'].includes(r.Group)) problems.push(`Unknown group "${r.Group}" (${r.Model})`);

  const cpus = {}, seen = new Set();
  const model = (r) => {
    const bad = (why) => problems.push(`${r.Model || 'A row with no model name'}: ${why}`);
    const need = ['Model', 'Year', 'CPU', 'Cores', 'iGPU', 'RAM', 'Network', 'Storage', 'Idle', r.Group === 'Office' ? 'Gen' : 'Heading'];
    for (const c of need) if (!r[c]) bad(`"${c}" is empty`);
    if (seen.has(r.Model)) bad('listed twice');
    seen.add(r.Model);
    if (!/^\d{4}$/.test(r.Year)) bad(`year "${r.Year}" is not a year`);
    if (!AV1[r.AV1]) bad(`AV1 "${r.AV1}" is not one of: ${Object.keys(AV1).join(', ')}`);
    if (!/^DDR/.test(r.RAM)) bad(`RAM "${r.RAM}" should start with DDR`);
    if (/\dx /.test(`${r.Network} ${r.Storage}`)) bad('use × in network and storage, not the letter x');
    if (r.Idle !== 'No test' && !/[\d.]+ W$/.test(r.Idle)) bad(`idle "${r.Idle}" should end in a number and " W", or be "No test"`);
    const streams = [r['1080p H.264'], r['1080p HEVC 8-bit'], r['4K H.264']];
    if (streams.some((s) => !/^\d+\+?\*?$/.test(s))) bad(`streams "${streams.join(' / ')}" should be numbers, with + or * after if needed`);
    const cpu = { cpu: r.CPU, ...(r.Gen && { gen: r.Gen }), cores: r.Cores, igpu: r.iGPU, av1: AV1[r.AV1], streams };
    const known = cpus[r.CPU] ??= cpu;
    for (const k of ['cores', 'igpu', 'av1', 'streams']) if (String(known[k]) !== String(cpu[k])) bad(`${r.CPU} has a different "${k}" on another row`);
    if (!known.gen && cpu.gen) known.gen = cpu.gen;
    return {
      ...(r.Group === 'Consumer' && { section: r.Heading }), name: r.Model, year: Number(r.Year), cpu: r.CPU, ram: r.RAM, net: r.Network,
      ...(r['Network note'] && { netNote: r['Network note'] }), storage: r.Storage, idle: r.Idle === 'No test' ? null : r.Idle, ...(r['Sold with'] && { sold: r['Sold with'] }),
    };
  };
  const of = (g) => rows.filter((r) => r.Group === g);
  const office = of('Office').map(model), consumer = of('Consumer').map(model);
  if (!office.length || !consumer.length) problems.push('There must be at least one Office and one Consumer model.');

  const headlines = [];
  for (const { Heading: want, Model: get } of of('Pick')) {
    if (![...seen].some((n) => n === get || n.startsWith(`${get} `))) problems.push(`The pick for "${want}" is ${get}, which is no longer in the table. DragonDrew has to choose a new one.`);
    const same = headlines.find((x) => x.want === want);
    if (same) same.get.push(get); else headlines.push({ want, get: [get] });
  }
  if (!headlines.length) problems.push('There are no picks.');
  const date = (k) => of('Date').find((r) => r.Heading === k)?.Model || void problems.push(`The "${k}" date is missing.`);
  const dates = { streams: date('Stream data'), specs: date('Specs checked') };

  const sources = [];
  for (const [label, text = ''] of tabs.Sources) {
    if (label && !text) sources.push({ title: label, items: [] });
    else if (label && !sources.length) problems.push('The Sources tab should start with a section heading.');
    else if (label && !SKIP_ENTRIES.includes(label)) sources.at(-1).items.push([label, text]);
  }
  if (problems.length) stop(problems);
  return { dates, headlines, office, consumer, cpus: Object.values(cpus), sources: sources.filter((s) => s.items.length && !SKIP_SECTIONS.includes(s.title)) };
}

// ---------- what changed, in words ----------
function compare(old, now) {
  const flat = (d) => new Map([...d.office, ...d.consumer].map((m) => {
    const { cpu, ...chip } = d.cpus.find((c) => c.cpu === m.cpu);
    return [m.name, { ...m, ...chip }];
  }));
  const a = flat(old), b = flat(now), show = (v) => (v === null ? 'No test' : v === undefined ? 'nothing' : [v].flat().join(' / '));
  const out = [];
  for (const [n, m] of b) if (!a.has(n)) out.push(`Added: ${n} (${m.cpu})`);
  for (const n of a.keys()) if (!b.has(n)) out.push(`Removed: ${n}`);
  for (const [n, m] of b) {
    if (!a.has(n)) continue;
    const was = a.get(n);
    for (const k of new Set([...Object.keys(was), ...Object.keys(m)])) if (show(was[k]) !== show(m[k])) out.push(`Changed: ${n}, ${k}: ${show(was[k])} -> ${show(m[k])}`);
  }
  for (const [k, label] of [['headlines', 'the picks at the top'], ['dates', 'the dates'], ['sources', 'the Sources panel']]) {
    if (JSON.stringify(old[k]) !== JSON.stringify(now[k])) out.push(`Changed: ${label}`);
  }
  if (!out.length && JSON.stringify(old) !== JSON.stringify(now)) out.push('Changed: the order of the models');
  return out;
}

// One model, CPU or source per line, so a pull request shows exactly what changed
const list = (items, pad) => `[\n${items.map((x) => `${pad}  ${JSON.stringify(x)}`).join(',\n')}\n${pad}]`;
const toJson = (version, d) => `{
  "version": ${JSON.stringify(version)},
  "dates": ${JSON.stringify(d.dates)},
  "headlines": ${list(d.headlines, '  ')},
  "office": ${list(d.office, '  ')},
  "consumer": ${list(d.consumer, '  ')},
  "cpus": ${list(d.cpus, '  ')},
  "sources": [
${d.sources.map((s) => `    { "title": ${JSON.stringify(s.title)}, "items": ${list(s.items, '    ')} }`).join(',\n')}
  ]
}
`;

// ---------- run ----------
async function get(url) {
  const r = await fetch(url, { headers: { 'user-agent': 'homelab-dot-place' } }).catch((e) => stop(`Could not reach ${url}: ${e.cause?.message ?? e.message}`));
  if (!r.ok) stop(`${url} answered ${r.status}.`);
  return r;
}
async function run() {
  const local = process.argv[2];
  let file, version = 'local file, not published';
  if (local) file = await readFile(local).catch((e) => stop(e.message));
  else {
    const [commit] = await (await get(`https://api.github.com/repos/${REPO}/commits?path=${FILE}&per_page=1`)).json();
    if (!commit) stop(`There is no ${FILE} in https://github.com/${REPO}. Was it renamed?`);
    version = commit.sha.slice(0, 7);
    file = Buffer.from(await (await get(`https://raw.githubusercontent.com/${REPO}/${commit.sha}/${FILE}`)).arrayBuffer());
  }

  const now = convert(readTabs(file));
  const { version: oldVersion, ...old } = JSON.parse(await readFile(here('data.json'), 'utf8').catch(() => 'null')) ?? {};
  const changes = old.office ? compare(old, now) : ['First version'];
  if (!changes.length && (oldVersion === version || /^[\da-f]{7}$/.test(oldVersion))) {
    console.log(`Nothing to update: the page already matches the latest spreadsheet (${version}).`);
    return;
  }
  if (!changes.length) changes.push('No data changes');

  const LOG = '# Update log\n\nWritten by `update.mjs`, newest first. Versions are commits of https://github.com/DragonDrew/homelab-mini-pcs.\n';
  const log = await readFile(here('docs/update-log.md'), 'utf8').catch(() => LOG);
  const entry = `\n## ${new Date().toISOString().slice(0, 10)}, version ${version}\n\n${changes.map((c) => `- ${c}`).join('\n')}\n`;
  await mkdir(here('docs/'), { recursive: true });
  await writeFile(here(`docs/${FILE}`), file);
  await writeFile(here('data.json'), toJson(version, now));
  await writeFile(here('docs/update-log.md'), LOG + entry + log.replace(/\r\n/g, '\n').slice(LOG.length));

  console.log(`Updated to ${version}: ${now.office.length} office and ${now.consumer.length} consumer minis.\n${changes.map((c) => `  - ${c}`).join('\n')}`);
  if (changes.some((c) => c.startsWith('Removed'))) console.log('Check whether `notes` in content.mjs mentions a removed model.');
  console.log('Next: npm run build -- minipc, then look at card.png and the page.');
}

await run().catch((e) => {
  if (!(e instanceof Stop)) throw e;
  console.error(`STOPPED, nothing was changed:\n${e.message}`);
  process.exitCode = 1;
});
