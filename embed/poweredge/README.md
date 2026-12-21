# Dell PowerEdge Model Decoder

A quick reference for buying used Dell PowerEdge servers: which generations are worth it and what the model numbers mean. Post the link in Discord and it shows as a dark-mode image card.

**Live:** https://homelab.place/embed/poweredge/

## Updating the content

All content lives in [`content.mjs`](content.mjs). See [CONTRIBUTING.md](CONTRIBUTING.md) for how to edit it. Agents: see [AGENTS.md](AGENTS.md) and the repo-level [AGENTS.md](../../AGENTS.md).

```sh
npm ci                     # at the repo root
npm run build -- poweredge   # writes dist/embed/poweredge/: index.html, card.png (the Discord image), discord.md (paste-able message)
```

Part of [homelab.place](../../README.md): see the repo [CONTRIBUTING.md](../../CONTRIBUTING.md) for branches and deploys.
Discord caches link previews, so links that were already posted keep their old preview.
