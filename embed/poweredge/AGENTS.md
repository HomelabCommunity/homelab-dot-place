# AGENTS.md

Instructions for AI coding agents updating this embed. Read the repo-level [AGENTS.md](../../AGENTS.md) first: branches, deploys, commits and shared build code are described there.

## What this is

A static page plus a Discord embed image: a quick reference for buying used Dell PowerEdge servers (generations, model numbers, variants, RAM, AMD warning). The image (`card.png`) is what Discord shows; the page has the same content; `discord.md` is a paste-able Discord message version.

Live at https://homelab.place/embed/poweredge/ (part of the homelab.place Pages project).

## Layout

| Path | Purpose |
|---|---|
| `content.mjs` | All content |
| `build.mjs` | Builds `dist/embed/poweredge/index.html`, `dist/embed/poweredge/card.png` (satori + resvg, no browser) and `dist/embed/poweredge/discord.md` |
| `docs/original-input.md` | The owner's original text, verbatim. Don't edit. |

## Rules

- Content changes go in `content.mjs` only. `**bold**` is the only inline markup; links only in `meta.description`, written `[text](<url>)`.
- `discord.md` must stay under 2000 characters (Discord's message limit). The build prints the count and warns.
- `meta.description` is the text under the link in Discord, one entry per line. `meta.contribute` is the contribution line on the page, the image and `discord.md` (not in the Discord description).
- URLs come from `embed()` in `lib/site.mjs`; never hard-code the domain here.

## Build and check

```sh
npm ci            # once, at the repo root
npm run build -- poweredge
```

- Look at `dist/embed/poweredge/card.png` after every change; the build doesn't check the layout. The image is 1600 px wide and grows in height.
- Satori gotchas: every element with children needs `display: 'flex'`; the padded root needs `boxSizing: 'border-box'`; the bundled Inter font is Latin-only, so emoji and symbols like ⚠ or ✓ won't render (`≈` is mapped to `~`).
- Discord caches previews per URL. The `?v=<hash>` on `og:image` changes when the image changes, but already-posted links keep the old preview.
