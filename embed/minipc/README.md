# Homelab Mini PCs

Mini PCs commonly used in homelabs, compared: CPU, RAM, Quick Sync streams, networking, storage and idle power.

**Live:** https://homelab.place/embed/minipc/

Data by [DragonDrew](https://github.com/DragonDrew/homelab-mini-pcs), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), restyled for this site with the data unchanged. The spreadsheet it came from (commit `05f7cf0`) is saved in [`docs/homelab-mini-pcs.xlsx`](docs/homelab-mini-pcs.xlsx).

Report wrong figures [upstream](https://github.com/DragonDrew/homelab-mini-pcs/issues) so both copies stay the same.

## Updating

All content lives in [`content.mjs`](content.mjs): `groups` is the table, `notes` and `sources` are the spreadsheet's notes and Sources tab. The layout is in [`build.mjs`](build.mjs).

In the spreadsheet, the `*` and `+` marks on stream counts are cell number formats, not text, so a plain CSV export loses them.

```sh
npm run build -- minipc   # from the repo root; writes dist/embed/minipc/
```
