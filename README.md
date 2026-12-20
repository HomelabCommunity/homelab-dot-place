# Dell PowerEdge Model Decoder

Static page for Cloudflare Pages that unfurls in Discord as a large dark-mode image card.

- `src/content.mjs`: the content (single source of truth; `**bold**` inline markup)
- `src/build.mjs`: builds `dist/`
  - `index.html`: page + OpenGraph/Twitter tags (`summary_large_image`, `og:image` = `card.png?v=<hash>`)
  - `card.png`: 1600 px wide render on Discord's dark background (#313338), via satori + resvg (no browser)
  - `discord.md`: the same info as a paste-able Discord message (build warns if over 2000 chars)

```sh
npm ci
npm run build                     # -> dist/
SITE_URL=https://example.com npm run build   # absolute og:image base (default https://poweredge.embed.homelab.place)
npm run preview                   # wrangler pages dev
npm run deploy                    # wrangler pages deploy (direct upload)
```

Cloudflare Pages project `homelab-embed-poweredge` (Git integration, production branch `poweredge`, previews off): build `npm run build`, output `dist`.
Because `wrangler.toml` exists, Pages ignores dashboard env vars: the default `SITE_URL` in `src/build.mjs` is the hosted URL: https://poweredge.embed.homelab.place (custom domain on the Pages project; homelab-embed-poweredge.pages.dev also works).
Discord caches embeds; the `?v=` hash changes whenever the card changes, but an already-posted link keeps its old preview.
