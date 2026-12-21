# homelab.place

Quick-reference cards for homelab chats. Each embed is a page plus a dark-mode image: post its link in Discord and it unfurls as the image.

**Live:** https://homelab.place (home) · https://homelab.place/embed/ (all embeds)

| Embed | URL |
|---|---|
| [Dell PowerEdge Model Decoder](embed/poweredge/) | https://homelab.place/embed/poweredge/ |
| [Intel Quick Sync: What Do You Need?](embed/qsv/) | https://homelab.place/embed/qsv/ |
| [PCIe Bandwidth: What Fits Where](embed/pcie/) | https://homelab.place/embed/pcie/ |
| [Private IP Ranges (RFC 1918)](embed/rfc1918/) | https://homelab.place/embed/rfc1918/ |
| [Embed Template](embed/template/) | Copy this to start a new embed |

## Build

Node 20+.

```sh
npm ci
npm run build             # every embed + home, /embed/ and 404, into dist/
npm run build -- qsv pcie # only these embeds (site pages are always rebuilt)
```

Open `dist/embed/<name>/card.png` (the Discord image) and `dist/embed/<name>/index.html` (the page).

## Adding an embed

See [CONTRIBUTING.md](CONTRIBUTING.md). Short version: copy `embed/template/` to `embed/<name>/`, edit `content.mjs`, open a pull request against `dev`. It appears at `homelab.place/embed/<name>/` on the home page and in the Embeds list.

## Branches and deploys

- **`dev`**: all work goes here. Pushes deploy a Cloudflare Pages preview.
- **`main`**: the live site. It changes only through a pull request from `dev`; each merge deploys automatically.

Discord caches link previews, so links that were already posted keep their old preview.

## Maintenance

This repo is managed with [Claude Code](https://claude.com/claude-code). Agentic updates, meaning changes made by AI coding agents on the owner's behalf, are authorized. Expect commits co-authored by Claude.
