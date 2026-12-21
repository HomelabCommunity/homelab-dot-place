// Site pages that are not embeds: home (/), the embeds index (/embed/), hardware (/hardware/) and 404.html.
// Same palette and design language as the embeds (Discord dark, panels, blurple accent).
import { P, esc, nav, navCss, REPO, DOCS_URL } from './site.mjs';

// Page shell: head with OpenGraph tags, nav bar, <main>.
export function shell({ title, description, url, img, active = '', body, css = '', robots }) {
  const desc = esc(description);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="${P.blurple}">${robots ? `\n<meta name="robots" content="${robots}">` : ''}${url ? `
<meta property="og:type" content="website">
<meta property="og:site_name" content="homelab.place">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${desc}">` : ''}${img ? `
<meta property="og:image" content="${img}">
<meta property="og:image:type" content="image/png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${img}">` : ''}
<style>
  :root{--bg:${P.bg};--panel:${P.panel};--line:${P.line};--text:${P.text};--muted:${P.muted};--faint:${P.faint};
    --blurple:${P.blurple};--link:${P.link};--green:${P.green};--yellow:${P.yellow};--section:${P.section}}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--text);font:16px/1.5 "gg sans","Noto Sans",Inter,system-ui,sans-serif}
  main{max-width:1200px;margin:0 auto;padding:40px 20px 56px}
  a{color:var(--link)}
  .head{border-left:6px solid var(--blurple);padding-left:18px;margin-bottom:28px}
  .head h1{margin:0;font-size:clamp(30px,4.5vw,46px);font-weight:800;line-height:1.15}
  .head p{margin:6px 0 0;color:var(--faint);font-size:17px}
  section{background:var(--panel);border-radius:12px;padding:22px;margin-bottom:20px}
  h2{margin:0 0 12px;font-size:14px;letter-spacing:.12em;text-transform:uppercase;color:var(--faint)}
  section p{margin:0 0 10px;color:var(--muted)} b{color:var(--text)}
  .btn{display:inline-block;background:var(--blurple);color:#fff;text-decoration:none;font-weight:700;padding:9px 16px;border-radius:8px}
  .btn:hover{filter:brightness(1.1)}
  code{font:600 14px ui-monospace,"JetBrains Mono",Consolas,monospace;color:var(--link)}
  ${navCss}${css}
</style>
</head>
<body>
${nav(active)}
<main>
${body}
</main>
</body>
</html>
`;
}

// Home page. Placeholder for now: intro plus a pointer to the embeds.
// Home page. Tiles are kept in alphabetical order by title: add new ones to `tiles` and the sort does the rest.
export function homePage({ url, img, embeds }) {
  const description = 'Reference material for homelabbers: quick-reference embeds for Discord and the Homelab Guides docs.';
  const tiles = [
    {
      title: 'Docs', cls: 'docs',
      body: `<p>Homelab Guides: guides and write-ups for building and running a homelab. A separate site, built with MkDocs.</p>`,
      action: `<a class="btn" href="${DOCS_URL}" target="_blank" rel="noopener">Go to docs.homelab.place</a>`,
    },
    {
      title: 'Embeds',
      body: `<p>Quick-reference cards for homelab chats. Post a link in Discord and it unfurls as an image.</p>
      <ul>${embeds.map((e) => `<li><a href="/embed/${e.name}/" target="_blank" rel="noopener">${esc(e.meta.title)}</a></li>`).join('')}</ul>`,
      action: `<a class="btn" href="/embed/">Browse embeds</a>`,
    },
    {
      title: 'Hardware', cls: 'hw',
      body: `<p>Picking gear for your lab. Start with <a href="${MINIPC_URL}" target="_blank" rel="noopener">Awesome Mini PC</a>, a searchable catalog of mini PCs and SBCs.</p>`,
      action: `<a class="btn" href="/hardware/">Browse hardware</a>`,
    },
    {
      title: 'More soon', cls: 'soon',
      body: `<p>This site is just getting started. Ideas and pull requests are welcome on <a href="${REPO}" target="_blank" rel="noopener">GitHub</a>.</p>`,
    },
  ].sort((a, b) => a.title.localeCompare(b.title));
  return shell({
    title: 'homelab.place', description, url, img, active: '/',
    css: `
  .tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:20px}
  .tile{display:flex;flex-direction:column;gap:6px;margin:0;border-top:4px solid var(--blurple)}
  .tile p{flex:1}
  .tile ul{margin:0 0 14px;padding-left:20px;color:var(--muted)} .tile li::marker{color:var(--blurple)}
  .soon{border-top-color:var(--line)} .soon h2{color:var(--faint)}
  .tile.docs{border-top-color:var(--green)} .tile.docs .btn{background:var(--green);color:#111}
  .tile.hw{border-top-color:var(--yellow)} .tile.hw .btn{background:var(--yellow);color:#111}`,
    body: `  <div class="head">
    <h1>homelab.place</h1>
    <p>Reference material for homelabbers.</p>
  </div>
  <div class="tiles">${tiles.map((t) => `
    <section class="tile${t.cls ? ` ${t.cls}` : ''}">
      <h2>${esc(t.title)}</h2>
      ${t.body}${t.action ? `
      <div>${t.action}</div>` : ''}
    </section>`).join('')}
  </div>`,
  });
}

// /embed/: every listed embed as a card with its image, description and a copy-link button.
export function embedsPage({ url, img, base, embeds }) {
  const description = 'Post any of these links in Discord and it shows as an image. Click through for the full page.';
  const cards = embeds.map((e) => {
    const link = `${base}/embed/${e.name}/`;
    return `
    <article class="emb">
      <a class="thumb" href="/embed/${e.name}/"><img src="/embed/${e.name}/card.png" alt="${esc(e.meta.title)}"></a>
      <div class="body">
        <h3><a href="/embed/${e.name}/">${esc(e.meta.title)}</a></h3>
        <p>${esc(e.meta.description[0])}</p>
        <div class="link"><code>${esc(link.replace(/^https?:\/\//, ''))}</code><button type="button" data-copy="${esc(link)}">Copy link</button></div>
      </div>
    </article>`;
  }).join('');
  return shell({
    title: 'Embeds · homelab.place', description, url, img, active: '/embed/',
    css: `
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:20px;margin-bottom:20px}
  .emb{display:flex;flex-direction:column;background:var(--panel);border-radius:12px;overflow:hidden}
  .thumb{display:block;aspect-ratio:16/9;background:var(--line);overflow:hidden;border-bottom:2px solid var(--line)}
  .thumb img{width:100%;height:100%;object-fit:cover;object-position:top;display:block;transition:transform .2s}
  .thumb:hover img{transform:scale(1.02)}
  .emb .body{display:flex;flex-direction:column;gap:8px;padding:16px 18px 18px;flex:1}
  .emb h3{margin:0;font-size:19px;line-height:1.25} .emb h3 a{color:var(--text);text-decoration:none} .emb h3 a:hover{color:var(--link)}
  .emb p{margin:0;color:var(--muted);flex:1}
  .link{display:flex;align-items:center;justify-content:space-between;gap:10px;background:var(--bg);border-radius:8px;padding:6px 6px 6px 12px}
  .link code{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .link button{flex:none;background:var(--blurple);color:#fff;border:0;border-radius:6px;padding:6px 12px;font-family:inherit;font-weight:700;font-size:13px;cursor:pointer}
  .link button.ok{background:var(--green);color:#111}`,
    body: `  <div class="head">
    <h1>Embeds</h1>
    <p>${esc(description)}</p>
  </div>
  <div class="grid">${cards}
  </div>
  <section>
    <h2>Make your own</h2>
    <p>Copy <code>embed/template/</code> to <code>embed/&lt;name&gt;/</code>, edit its <code>content.mjs</code> and open a pull request. It appears at <code>homelab.place/embed/&lt;name&gt;/</code>. See <a href="${REPO}/blob/main/CONTRIBUTING.md">CONTRIBUTING.md</a>.</p>
  </section>
<script>
document.addEventListener('click', async (ev) => {
  const b = ev.target.closest('button[data-copy]'); if (!b) return;
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; b.classList.add('ok'); }
  catch { b.textContent = 'Copy failed'; }
  setTimeout(() => { b.textContent = 'Copy link'; b.classList.remove('ok'); }, 1500);
});
</script>`,
  });
}

// /hardware/: links to hardware resources for homelabbers. Add new resources to `resources`.
const MINIPC_URL = 'https://awesomeminipc.com/';
export function hardwarePage({ url, img }) {
  const description = 'Hardware resources for homelabbers: where to look when picking gear for your lab.';
  const resources = [
    {
      title: 'Awesome Mini PC', href: MINIPC_URL, host: 'awesomeminipc.com',
      body: `<p>A catalog of mini PCs and SBCs for homelabbers and self-hosters: hundreds of devices you can filter by brand, CPU, memory, storage, networking, ports, expansion and size, then compare side by side. Maintained by muffn_.</p>`,
    },
  ];
  return shell({
    title: 'Hardware · homelab.place', description, url, img, active: '/hardware/',
    css: `
  .res{border-top:4px solid var(--yellow)}
  .res h3{margin:0 0 8px;font-size:21px} .res h3 a{color:var(--text);text-decoration:none} .res h3 a:hover{color:var(--link)}
  .res .host{color:var(--faint);font-size:14px;margin:0 0 10px}
  .res .btn{background:var(--yellow);color:#111}`,
    body: `  <div class="head">
    <h1>Hardware</h1>
    <p>${esc(description)}</p>
  </div>${resources.map((r) => `
  <section class="res">
    <h3><a href="${r.href}">${esc(r.title)}</a></h3>
    <p class="host">${esc(r.host)}</p>
    ${r.body}
    <div><a class="btn" href="${r.href}">Open ${esc(r.host)}</a></div>
  </section>`).join('')}
  <section>
    <h2>Suggest a resource</h2>
    <p>Know a good hardware resource? Open an issue or pull request on <a href="${REPO}">GitHub</a>.</p>
  </section>`,
  });
}

export function notFoundPage() {
  return shell({
    title: 'Not found · homelab.place', description: 'Page not found.', robots: 'noindex',
    body: `  <div class="head">
    <h1>Page not found</h1>
    <p>Nothing lives at this address. Try the <a href="/">home page</a> or the <a href="/embed/">embeds</a>.</p>
  </div>`,
  });
}
