# Intel Quick Sync: What Do You Need?

For each video codec, the oldest Intel platform that can hardware encode or decode it with Quick Sync. For example, "If you want to encode HEVC, you need Kaby Lake or newer." Post the link in Discord and it shows as a dark-mode image card.

**Live:** https://qsv.embed.homelab.place

## Updating the content

All content lives in [`src/content.mjs`](src/content.mjs). See [CONTRIBUTING.md](CONTRIBUTING.md) for how to edit it. Agents: see [AGENTS.md](AGENTS.md).

```sh
npm ci
npm run build   # writes dist/: index.html and card.png (the Discord image)
```

Work happens on `dev`, which deploys a preview to https://dev.discord-embed-qsv.pages.dev. `main` is the live site: it changes only through a pull request from `dev`, and each merge deploys automatically to Cloudflare Pages.
Discord caches link previews, so links that were already posted keep their old preview.

Data comes from [Wikipedia: Intel Quick Sync Video](https://en.wikipedia.org/wiki/Intel_Quick_Sync_Video#Hardware_decoding_and_encoding) (CC BY-SA 4.0). The table it was taken from is saved in [`docs/wikipedia-table.wiki`](docs/wikipedia-table.wiki).

## Maintenance

This repo is managed with [Claude Code](https://claude.com/claude-code). Agentic updates, meaning changes made by AI coding agents on the owner's behalf, are authorized. Expect commits co-authored by Claude.
