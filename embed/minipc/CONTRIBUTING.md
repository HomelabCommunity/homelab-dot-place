# Contributing

## Wrong figure, missing machine, or measured a "No test" model?

[Open an issue on DragonDrew/homelab-mini-pcs](https://github.com/DragonDrew/homelab-mini-pcs/issues) with the model, the figure, and a source or how you measured it: the maker's spec sheet, or a reading at the wall for idle power.

Please don't edit the figures here. They are copied from that repo's spreadsheet by a script, so a change made here is lost at the next update.

## Bringing this page up to date

After the spreadsheet changes, anyone can update the page (Node 20+), from the repo root:

```sh
npm ci
node embed/minipc/update.mjs    # fetches the latest spreadsheet and lists what changed
npm run build -- minipc         # writes dist/embed/minipc/: index.html and card.png
```

Look at `card.png` and `index.html`, then open a pull request against the **`dev`** branch with the list of changes and a screenshot of `card.png`. If the update stops with an error, nothing has been changed: open an issue on DragonDrew's repo with the message.

## Changing the wording

The title, Discord description, credit lines and notes are in [`content.mjs`](content.mjs), and its comments say where each one appears. `**bold**` works in the notes. The image font covers standard Latin text only, so emoji and most symbols won't show.

## Changing the design

Read the design rules in [AGENTS.md](AGENTS.md#design-rules) first, and keep design changes in a separate pull request from data updates.
