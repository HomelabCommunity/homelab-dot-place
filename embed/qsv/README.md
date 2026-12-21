# Intel Quick Sync: What Do You Need?

For each video codec, the oldest Intel platform that can hardware encode or decode it with Quick Sync. For example, "If you want to encode HEVC, you need Kaby Lake or newer." Post the link in Discord and it shows as a dark-mode image card.

**Live:** https://homelab.place/embed/qsv/

## Updating the content

All content lives in [`content.mjs`](content.mjs). See [CONTRIBUTING.md](CONTRIBUTING.md) for how to edit it. Agents: see [AGENTS.md](AGENTS.md) and the repo-level [AGENTS.md](../../AGENTS.md).

```sh
npm ci                     # at the repo root
npm run build -- qsv   # writes dist/embed/qsv/: index.html and card.png (the Discord image)
```

Part of [homelab.place](../../README.md): see the repo [CONTRIBUTING.md](../../CONTRIBUTING.md) for branches and deploys.
Discord caches link previews, so links that were already posted keep their old preview.

Data comes from [Wikipedia: Intel Quick Sync Video](https://en.wikipedia.org/wiki/Intel_Quick_Sync_Video#Hardware_decoding_and_encoding) (CC BY-SA 4.0). The table it was taken from is saved in [`docs/wikipedia-table.wiki`](docs/wikipedia-table.wiki).
