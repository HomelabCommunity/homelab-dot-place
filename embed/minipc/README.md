# Homelab Mini PCs

Mini PCs commonly used in homelabs, compared: CPU, RAM, Quick Sync streams, networking, storage and idle power.

**Live:** https://homelab.place/embed/minipc/

Data by [DragonDrew](https://github.com/DragonDrew/homelab-mini-pcs), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), restyled for this site with the data unchanged. The spreadsheet it came from is saved in [`docs/homelab-mini-pcs.xlsx`](docs/homelab-mini-pcs.xlsx), and [`docs/update-log.md`](docs/update-log.md) lists its version and what changed.

Report wrong figures [upstream](https://github.com/DragonDrew/homelab-mini-pcs/issues) so both copies stay the same.

## Updating

```sh
node embed/minipc/update.mjs   # from the repo root; fetches the latest spreadsheet and lists what changed
npm run build -- minipc        # writes dist/embed/minipc/
```

The machines are in `data.json`, which the update writes, so don't edit it by hand. The wording is in [`content.mjs`](content.mjs) and the layout is in [`build.mjs`](build.mjs).

See [CONTRIBUTING.md](CONTRIBUTING.md) for details. Agents: see [AGENTS.md](AGENTS.md).
