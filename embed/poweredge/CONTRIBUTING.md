# Contributing

All the text on the page, the Discord embed image and the Discord message comes from one file: [`content.mjs`](content.mjs). To fix or add information, edit that file. You don't need to touch anything else.

## Quick start

1. Fork [the repo](https://github.com/HomelabCommunity/homelab-dot-place) and edit `embed/poweredge/content.mjs`. Editing in the GitHub web editor is fine.
2. Optional: preview locally (Node 20+), from the repo root:
   ```sh
   npm ci
   npm run build -- poweredge
   ```
   Then open `dist/embed/poweredge/card.png` (the Discord image) and `dist/embed/poweredge/index.html` (the page).
3. Open a pull request against the **`dev`** branch. Say what you changed and, for factual changes, where it comes from.

Once merged, it goes live with the next release from `dev` to `main`.

## What's in `content.mjs`

| Export | What it controls |
|---|---|
| `meta` | Page title, repo link, the embed description shown under the link in Discord (one entry per line) and the contribution line (`contribute`) |
| `generations` | The generation list (13th to 17th Gen) |
| `preGen` | The line about anything older than 13th Gen |
| `naming` | The notes explaining the `X` digit and the `R` / `T` prefixes |
| `models` | The R2X0 to R9X0 table |
| `variants` | The XD / XS / XA / XR / OEMR list |
| `ram` | The RAM compatibility list (DDR type per generation range) |
| `amd` | The AMD model-number rule and the warning |

### Generations

```js
{ gen: '14th', intel: 'Skylake / Cascade Lake', amd: 'EPYC Naples', tier: 'good', price: 'Affordable', note: 'Skylake super cheap, Cascade Lake getting cheap fast.' },
```

- `amd`: set it to `null` if there is no AMD option. The AMD line is then left out.
- `note`: use `''` for no note.
- `tier` sets the colour of the generation number and the price pill:

  | tier | colour |
  |---|---|
  | `good` | green |
  | `pricey` | yellow |
  | `expensive` | orange |
  | `new` | red |

### Models and variants

```js
{ code: 'R7X0', size: '2U', sockets: '2S', note: 'SFF or LFF configs. Plenty of PCIe & RAM capacity.' },
{ code: 'XA', note: 'GPU-focused systems.' },
```

Rows appear in the order they're listed. Keep `code`, `size` and `sockets` short: they sit in narrow columns.

## Formatting rules

- **Bold:** wrap text in `**double asterisks**`. This works in `note`, `preGen`, `naming` and `amd.rule`. Bold text is highlighted in colour on the page and image.
- **Links:** only the embed description (`meta.description`) supports links, written Discord-style: `[text](<https://example.com>)`.
- **Quotes:** strings use single quotes. Write an apostrophe as `\'`, or wrap that string in double quotes instead.
- **Symbols:** the image font covers standard Latin text only. Emoji and most symbols (⚠, ✓, →) won't render in the image. `≈` is turned into `~` automatically.
- **Length:** the Discord message version must stay under 2000 characters. `npm run build -- poweredge` prints the count and warns if it goes over. Keep notes short; long notes wrap onto extra lines in the image.

## Things to know

- Discord caches link previews. A link that was already posted keeps its old preview; new posts pick up the change.
- The layout and colours live in `build.mjs`. Changes there are welcome too, but please include a before/after screenshot of `dist/embed/poweredge/card.png`.
