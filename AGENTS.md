# AGENTS.md

Instructions for AI coding agents updating this repo. Agentic updates are authorized (see README).

## What this is

homelab.place: quick-reference material for homelabbers, one Cloudflare Pages site. Sections: Discord embeds (each a static page with OpenGraph tags plus a dark-mode image, `card.png`, that Discord shows when the link is posted), a Hardware resources page, and a link to the separate Docs site.

- Repo: `HomelabCommunity/homelab-dot-place` (moved from `rebrch/homelab-dot-place`, now archived). Cloudflare Pages project `homelab-dot-place`, Git integration, custom domain `homelab.place` (the only domain).
- Every embed is served at `https://homelab.place/embed/<name>/`, where `<name>` is its folder under `embed/`.
- Site pages: home `/` (tiles, always in alphabetical order by title: `homePage()` sorts them), the embeds index `/embed/`, the hardware resources page `/hardware/` (`hardwarePage()`, add links to its `resources`) and `404.html`, all from `lib/pages.mjs`. Every page, embeds included, carries the shared nav bar (`NAV` / `withNav()` in `lib/site.mjs`).

## Branches and deploys

- **`dev`**: work on a short-lived branch and open a pull request to `dev`. Merging deploys a preview (`dev.homelab-dot-place.pages.dev`).
- **`main`**: the live site. Open a pull request from `dev` to `main`. Merging deploys in about a minute.
- Direct pushes, force-pushes and deletion are blocked on both. Merging needs the `build` check to pass (`.github/workflows/build.yml`: `npm ci && npm run build`). Merge to `main` only when the owner says so.

## Layout

| Path | Purpose |
|---|---|
| `build.mjs` | Runs every `embed/*/build.mjs`, then builds the home page, the embeds index, the hardware page (each with a `card.png` link preview), `404.html` and `dist/_headers` |
| `lib/site.mjs` | Shared: `PROD_URL`, preview-URL logic, `embed()` (name, URLs, output folder from the embed's folder), palette `P`, fonts, `renderPng()`, `version()`, `writeOut()`, nav bar (`NAV`, `nav()`, `navCss`, `withNav()`) |
| `lib/pages.mjs` | Site pages: `shell()` (head, OG tags, nav), `homePage()`, `embedsPage()`, `hardwarePage()`, `notFoundPage()` |
| `lib/simple.mjs` | `buildSimple()` / `renderCard()`: the generic layout (tables, bullets, text; optional right column and full-width top sections) |
| `embed/<name>/content.mjs` | The embed's content |
| `embed/<name>/build.mjs` | Builds `dist/embed/<name>/`. Usually three lines calling `buildSimple()`; `minipc`, `poweredge` and `qsv` have custom layouts |
| `embed/template/` | Starter embed for contributors to copy. Keep it minimal and `unlisted: true` |
| `.github/workflows/build.yml` | The `build` check that pull requests to `dev` and `main` must pass |
| `public/_headers` | Cloudflare Pages headers, copied into `dist/` |
| `wrangler.toml` | Pages config (`pages_build_output_dir = "dist"`) |

## Rules

- Content changes go in the embed's `content.mjs`, except `minipc`, whose figures are generated from a spreadsheet by `update.mjs`. Read the embed's own `AGENTS.md` if it has one.
- Never hard-code the domain. URLs come from `embed()` in `lib/site.mjs`. Production and local builds use `PROD_URL`; Pages preview builds use `CF_PAGES_URL`, so a preview link shows the preview image. Cloudflare **ignores dashboard environment variables** because `wrangler.toml` exists. `SITE_URL=... npm run build` overrides for local tests.
- An embed's `meta.description` is the Discord description (one entry per line, plain text in Discord). The contribution line (`meta.contribute`, or the default "This list is not complete…" linking to the embed's folder) goes on the page and image, not in the description.
- The docs portal https://docs.homelab.place (Homelab Guides, MkDocs) is a separate site and repo; it stays separate. This repo only links to it (`DOCS_URL` in `lib/site.mjs`).
- Changes to `lib/` affect every embed: rebuild everything and look at every `card.png`.
- New embed: copy `embed/template/`, remove `unlisted`, add it to the table in `CONTRIBUTING.md`. The README stays a short overview of the whole site; embed details belong in `CONTRIBUTING.md`. Listed embeds appear on the home page and `/embed/` automatically.
- New top-level section: add it to `NAV` in `lib/site.mjs` and build its page with `shell()` from `lib/pages.mjs`.
- Content based on someone else's work keeps its license: credit it on the page and list it in `LICENSING.md`. Never mix Wikipedia (CC BY-SA) text into CC BY-NC-SA content.
- Embed pages must keep `withNav(page, '/embed/')` so the nav bar stays on every page.

## Build and check

```sh
npm ci
npm run build            # all
npm run build -- <name>  # one embed + front page
```

- Look at `dist/embed/<name>/card.png` after every change; the build doesn't check the layout.
- Satori gotchas: every element with children needs `display: 'flex'`; the padded root needs `boxSizing: 'border-box'`; use `flexBasis: 0` for equal-width columns; the bundled Inter font is Latin-only, so emoji and symbols like ⚠ or ✓ won't render.
- Discord caches previews per URL. The `?v=<hash>` on `og:image` changes when the image changes, but already-posted links keep the old preview. To check a deploy, fetch the page with a Discordbot user agent and a cache-busting query string.

## Commits

- Author as `rebrch <30938747+rebrch@users.noreply.github.com>`. **Never commit a personal email address**; the repo is public.
- Add a `Co-Authored-By` trailer for the agent.
- Commit to a short-lived branch and open a pull request to `dev`, then one from `dev` to `main` to release. Don't force-push unless the owner asks.
