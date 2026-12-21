// Builds dist/embed/<folder name>/ (index.html + card.png) from content.mjs with the shared generic renderer.
import { embed } from '../../lib/site.mjs';
import { buildSimple } from '../../lib/simple.mjs';
import * as C from './content.mjs';

await buildSimple(embed(import.meta.url), C);
