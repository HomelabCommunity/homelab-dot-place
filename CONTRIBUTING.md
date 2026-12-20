# Contributing

Everything on the page and the Discord image comes from one file: [`src/content.mjs`](src/content.mjs).

The "you need X or newer" sentences are **worked out automatically** from the platform table. To change what they say, fix the table; don't edit the sentences.

## Quick start

1. Fork the repo and edit `src/content.mjs`. Editing in the GitHub web editor is fine.
2. Optional: preview locally (Node 20+):
   ```sh
   npm ci
   npm run build
   ```
   Then open `dist/card.png` (the Discord image) and `dist/index.html` (the page).
3. Open a pull request against the **`dev`** branch. Say what you changed and link a source: Intel's specs, the Intel media driver README, or Wikipedia.

Once merged, the site redeploys automatically in about a minute.

## Fixing or adding support data

Each platform is one entry in `platforms`:

```js
{ id: 'kbl', name: 'Kaby / Coffee / Comet / Whiskey Lake', short: 'Kaby Lake', line: 'core', cpuGen: '7th–10th', gpu: '9.5', cpus: 'Desktop · i5-7500, i5-8500, i5-10400 · Xeon E3 v6, E-2100/2200',
  s: { h264: 'full', hevc8: 'full', hevc10: 'full', vp9_8: 'dec', vp9_10: 'dec', mpeg2: 'full', vc1: 'dec', jpeg: 'full', vp8: 'full' } },
```

| Field | Meaning |
|---|---|
| `name` | Shown in "Which platform is my CPU?" |
| `short` | Used in the sentences ("Kaby Lake or newer") |
| `line` | `core`, `low` (Celeron/Pentium/Atom) or `arc` (Arc graphics cards). "Or newer" is only ever worked out within one line. |
| `cpuGen` | Core line only: the Core CPU generation, shown as the yellow badge ("Kaby Lake or newer **7th+**"). Use `–` for a range (`7th–10th`), `Ultra 1–2` for Core Ultra. A trailing `*` points to the first note. |
| `gpu` | Intel graphics generation, shown as "Graphics gen" in the full table. Not the same as the CPU generation. |
| `cpus` | Form factor, then example models, separated by ` · ` (for example `Desktop · i5-6500, i7-6700 · Xeon E3 v5`) |
| `s` | Support per codec: `'full'` = encode and decode, `'dec'` = decode only, `'hyb'` = Linux hybrid driver only (counted as not supported). Leave a codec out for no support. |

Platforms must stay **oldest first within each line**: the "or newer" logic depends on the order.

The codec ids are listed in `codecs` (`h264`, `hevc8`, `hevc10`, `hevc12`, `vp9_8`, `vp9_10`, `vp9_12`, `av1`, `vvc`, `h264_10`, `mpeg2`, `vc1`, `jpeg`, `vp8`).

### Adding a new platform

Add an entry at the end of its line (for example a new Core generation after Panther Lake). Give it a new `id`.

### Adding a codec

Add it to `codecs` with an `id` and a display `name`, then add that id to the `s` of every platform that supports it.

## Other sections

- `headlines`: the sentences at the top of the image. Each picks a codec and `encode` or `decode`; the platform in the sentence is filled in from the table.
- `notes`: the bullet points under the table. `**bold**` works here.
- `meta.description`: the text under the link in Discord. Links are written `[text](<https://example.com>)`.

## Formatting rules

- Strings use single quotes. Write an apostrophe as `\'`.
- The image font covers standard Latin text only: emoji and most symbols won't render in the image.
- Keep `cpus` short; long lines wrap in the image.
