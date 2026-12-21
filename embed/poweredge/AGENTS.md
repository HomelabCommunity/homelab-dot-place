# AGENTS.md

Instructions for AI coding agents updating this project. Agentic updates are authorized (see README).

## What this is

A static page plus a Discord embed image: a quick reference for buying used Dell PowerEdge servers (generations, model numbers, variants, RAM, AMD warning). The image (`card.png`) is what Discord shows; the page has the same content; `discord.md` is a paste-able Discord message version.

Hosting: Cloudflare Pages project `discord-embed-poweredge`, Git integration.

## Branches and deploys

- Repo: `rebrch/discord-embed-poweredge`. One embed per repo; other embeds live in their own `discord-embed-*` repos.
- **`dev`**: all work goes here. Pushes deploy a preview to https://dev.discord-embed-poweredge.pages.dev.
- **`main`**: the live site, https://poweredge.embed.homelab.place. Direct pushes are blocked: open a pull request from `dev` to `main`. Merging deploys in about a minute.
- Never force-push or delete `main`; the repo rules block both.

## Layout

| Path | Purpose |
|---|---|
| `src/content.mjs` | All content |
| `src/build.mjs` | Builds `dist/index.html`, `dist/card.png` (satori + resvg, no browser) and `dist/discord.md` |
| `docs/original-input.md` | The owner's original text, verbatim. Don't edit. |
| `public/_headers` | Cloudflare Pages headers, copied into `dist/` |
| `wrangler.toml` | Pages config (`pages_build_output_dir = "dist"`) |

## Rules

- Content changes go in `src/content.mjs` only. `**bold**` is the only inline markup; links only in `meta.description`, written `[text](<url>)`.
- `discord.md` must stay under 2000 characters (Discord's message limit). The build prints the count and warns.
- `meta.description` is the text under the link in Discord: three lines, the last one the contribution link to this repo.
- `PROD_URL` in `build.mjs` is the production URL. Cloudflare **ignores dashboard environment variables** because `wrangler.toml` exists, so change it there if the domain changes.

## Build and check

```sh
npm ci
npm run build
```

- Look at `dist/card.png` after every change; the build doesn't check the layout. The image is 1600 px wide and grows in height.
- Satori gotchas: every element with children needs `display: 'flex'`; the padded root needs `boxSizing: 'border-box'`; the bundled Inter font is Latin-only, so emoji and symbols like ⚠ or ✓ won't render (`≈` is mapped to `~`).
- Discord caches previews per URL. The `?v=<hash>` on `og:image` changes when the image changes, but already-posted links keep the old preview.

## Commits

- Author as `rebrch <30938747+rebrch@users.noreply.github.com>`. **Never commit a personal email address**; the repo is public.
- Add a `Co-Authored-By` trailer for the agent.
- Commit and push to `dev`, then open a pull request to `main`. Don't force-push unless the owner asks.
