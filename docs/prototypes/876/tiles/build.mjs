// Build the style tiles page: inline data.json into index.src.html. Run from the repository root:
//   node docs/prototypes/876/tiles/data.mjs && node docs/prototypes/876/tiles/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const here = new URL('.', import.meta.url);
const data = readFileSync(new URL('data.json', here), 'utf8');
const html = readFileSync(new URL('index.src.html', here), 'utf8').replace('/*DATA*/', () => 'window.DATA = ' + data.replace(/</g, '\\u003c') + ';');
writeFileSync(new URL('index.html', here), html); console.log('index.html', (html.length / 1024).toFixed(0) + ' KB');
