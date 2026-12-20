# Dell PowerEdge Model Decoder

A quick reference for buying used Dell PowerEdge servers: which generations are worth it and what the model numbers mean. Post the link in Discord and it shows as a dark-mode image card.

**Live:** https://poweredge.embed.homelab.place

## Updating the content

All content lives in [`src/content.mjs`](src/content.mjs). See [CONTRIBUTING.md](CONTRIBUTING.md) for how to edit it. Agents: see [AGENTS.md](AGENTS.md).

```sh
npm ci
npm run build   # writes dist/: index.html, card.png (the Discord image), discord.md (paste-able message)
```

Work happens on `dev`, which deploys a preview to https://dev.discord-embed-poweredge.pages.dev. `main` is the live site: it changes only through a pull request from `dev`, and each merge deploys automatically to Cloudflare Pages.
Discord caches link previews, so links that were already posted keep their old preview.

## Maintenance

This repo is managed with [Claude Code](https://claude.com/claude-code). Agentic updates, meaning changes made by AI coding agents on the owner's behalf, are authorized. Expect commits co-authored by Claude.
