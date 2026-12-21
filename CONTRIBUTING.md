# Contributing

homelab.place is one static site on Cloudflare Pages, built from this repo by `npm run build` into `dist/`. It has three kinds of pages:

- **Site pages:** the home page (`/`), the embeds index (`/embed/`), the hardware resources page (`/hardware/`) and `404.html`, all in [`lib/pages.mjs`](lib/pages.mjs).
- **Embeds:** one folder per embed under [`embed/`](embed/), served at `homelab.place/embed/<name>/`. Each is a page plus a dark-mode image (`card.png`) that Discord shows when the link is posted.
- **Docs:** https://docs.homelab.place is a separate MkDocs site in its own repo, [HomelabCommunity/guides-mkdocs](https://github.com/HomelabCommunity/guides-mkdocs). This site only links to it.

## Embeds

| Embed | URL |
|---|---|
| [Dell PowerEdge Model Decoder](embed/poweredge/) | https://homelab.place/embed/poweredge/ |
| [Homelab Mini PCs](embed/minipc/) | https://homelab.place/embed/minipc/ |
| [Intel Quick Sync: What Do You Need?](embed/qsv/) | https://homelab.place/embed/qsv/ |
| [PCIe Bandwidth: What Fits Where](embed/pcie/) | https://homelab.place/embed/pcie/ |
| [Private IP Ranges (RFC 1918)](embed/rfc1918/) | https://homelab.place/embed/rfc1918/ |
| [Embed Template](embed/template/) | Copy this to start a new embed (unlisted) |

When you add an embed, add a row here.

## Build

Node 20+.

```sh
npm ci
npm run build             # every embed + home, /embed/, /hardware/ and 404, into dist/
npm run build -- qsv pcie # only these embeds (site pages are always rebuilt)
```

Open `dist/embed/<name>/card.png` (the Discord image) and `dist/embed/<name>/index.html` (the page).

## Branches and deploys

- **`dev`**: open pull requests against this branch. Each merge deploys a [preview](https://dev.homelab-dot-place.pages.dev).
- **`main`**: the live site. It is updated by a pull request from `dev`; each merge deploys automatically.

Both branches only accept pull requests that pass the `build` check, which runs `npm run build`. For contributors outside the HomelabCommunity organization, a maintainer has to approve the test run first. The check only catches a build that fails, so still look at the page and image yourself.

## Embed content

An embed's text comes from its `content.mjs`: to fix or add information, edit that file. The exception is [Homelab Mini PCs](embed/minipc/CONTRIBUTING.md), whose figures come from DragonDrew's spreadsheet and are fixed there. Embed-specific notes are in each folder's `CONTRIBUTING.md`, where there is one.

### Fixing an existing embed

1. Fork the repo and edit `embed/<name>/content.mjs`. Editing in the GitHub web editor is fine.
2. Optional: preview locally (Node 20+):
   ```sh
   npm ci
   npm run build -- <name>
   ```
   Then open `dist/embed/<name>/card.png` (the Discord image) and `dist/embed/<name>/index.html` (the page).
3. Open a pull request against the **`dev`** branch. Say what you changed and, for factual changes, where it comes from.

### Adding a new embed

1. Copy `embed/template/` to `embed/<name>/`. The folder name becomes the URL, `homelab.place/embed/<name>/`: keep it short, lowercase, letters, digits and `-`.
2. Edit `content.mjs`: the title, the Discord description lines, and the sections. Each section is a table, a bullet list or a paragraph; the comments in the template explain every option.
3. Remove `unlisted: true` so it shows on the home page and in the Embeds list (`/embed/`), and add it to the [table above](#embeds).
4. Build, look at `dist/embed/<name>/card.png`, and open a pull request against `dev` with a screenshot of the image.

An embed that needs a custom layout can have its own `build.mjs` instead of the shared one: see `embed/minipc/`, `embed/poweredge/` and `embed/qsv/`.

### Formatting rules

- **Bold:** `**double asterisks**`. Bold text is highlighted.
- **Links:** `[text](<https://example.com>)`, in the description, footer and page text. The image shows only the link text.
- **Quotes:** strings use single quotes. Write an apostrophe as `\'`, or wrap that string in double quotes.
- **Symbols:** the image font covers standard Latin text only. Emoji and most symbols (⚠, ✓) won't render in the image. `≈` becomes `~` and `→` becomes `->`.

## Adding a hardware resource

The Hardware page lists links worth knowing when picking gear. Each entry is an object in the `resources` list of `hardwarePage()` in [`lib/pages.mjs`](lib/pages.mjs): a title, the link, its host name and a one-paragraph description. Add yours, build, check `dist/hardware/index.html`, and open a pull request against `dev` saying why it's useful.

## Licensing

By opening a pull request you agree to license your code under [MIT](LICENSE) and your content under [CC BY-NC-SA 4.0](LICENSES/CC-BY-NC-SA-4.0.txt). If your content comes from somewhere else, such as Wikipedia, name the source and its license, and add it to [LICENSING.md](LICENSING.md).

## Things to know

- Discord caches link previews. A link that was already posted keeps its old preview; new posts pick up the change.
- Shared code lives in [`lib/`](lib/): `site.mjs` (URLs, fonts, palette, rendering) and `simple.mjs` (the table/list layout most embeds use). Changes there affect every embed: include before/after screenshots of each.
