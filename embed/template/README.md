# Embed Template

A starting point for a new homelab.place embed.

1. Copy this folder to `embed/<name>/`. The folder name becomes the URL: `homelab.place/embed/<name>/`.
2. Edit [`content.mjs`](content.mjs). The comments explain every option; `build.mjs` needs no changes.
3. Remove `unlisted: true` from `meta` so the embed shows on the home page and in the Embeds list (`/embed/`).
4. From the repo root: `npm ci`, then `npm run build -- <name>`. Look at `dist/embed/<name>/card.png`.
5. Open a pull request against `dev`. See the repo [CONTRIBUTING.md](../../CONTRIBUTING.md).
