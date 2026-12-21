# Contributing

Each embed lives in its own folder under [`embed/`](embed/). All of an embed's text comes from its `content.mjs`: to fix or add information, edit that file. Embed-specific notes are in each folder's `CONTRIBUTING.md`, where there is one.

## Fixing an existing embed

1. Fork the repo and edit `embed/<name>/content.mjs`. Editing in the GitHub web editor is fine.
2. Optional: preview locally (Node 20+):
   ```sh
   npm ci
   npm run build -- <name>
   ```
   Then open `dist/embed/<name>/card.png` (the Discord image) and `dist/embed/<name>/index.html` (the page).
3. Open a pull request against the **`dev`** branch. Say what you changed and, for factual changes, where it comes from.

## Adding a new embed

1. Copy `embed/template/` to `embed/<name>/`. The folder name becomes the URL, `homelab.place/embed/<name>/`: keep it short, lowercase, letters, digits and `-`.
2. Edit `content.mjs`: the title, the Discord description lines, and the sections. Each section is a table, a bullet list or a paragraph; the comments in the template explain every option.
3. Remove `unlisted: true` so it shows on the home page and in the Embeds list (`/embed/`).
4. Build, look at `dist/embed/<name>/card.png`, and open a pull request against `dev` with a screenshot of the image.

An embed that needs a custom layout can have its own `build.mjs` instead of the shared one: see `embed/poweredge/` and `embed/qsv/`.

## Formatting rules

- **Bold:** `**double asterisks**`. Bold text is highlighted.
- **Links:** `[text](<https://example.com>)`, in the description, footer and page text. The image shows only the link text.
- **Quotes:** strings use single quotes. Write an apostrophe as `\'`, or wrap that string in double quotes.
- **Symbols:** the image font covers standard Latin text only. Emoji and most symbols (⚠, ✓) won't render in the image. `≈` becomes `~` and `→` becomes `->`.

## Things to know

- Discord caches link previews. A link that was already posted keeps its old preview; new posts pick up the change.
- Shared code lives in [`lib/`](lib/): `site.mjs` (URLs, fonts, palette, rendering) and `simple.mjs` (the table/list layout most embeds use). Changes there affect every embed: include before/after screenshots of each.
