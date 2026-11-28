/* Build the "one square, one wreck" prototype into one self-contained page: the sources in src/ bundled with the lab's
   own engines (src/engines/path.js and what it runs, src/engines/frame.js whenOf) and words (src/i18n/en/). A prototype
   to learn from (docs/ONE-WORLD.md), not part of the site. Run from the repository's root:
   npm install --no-save esbuild && node docs/prototypes/one-world/build.mjs [--min] */
import { readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
const here = dirname(fileURLToPath(import.meta.url));
const esbuild = await import('esbuild');
/* only the words and facts the page reads: the questions' names and texts, what they say on a rung, the numbers' words,
   and the sources the pinned figures name (so the page carries a few kilobytes of the lab's words, not all of them) */
const KEEP = /^(frame\.q\.|field\.perfect\.q$|home\.q\.|sk\.here\.|sk\.num\.)/, FACTS = new Set(['mat-si']);
const trim = { name: 'trim', setup(b) { b.onLoad({ filter: /(i18n[\\/]en[\\/].*|facts)\.json$/ }, a => { const j = JSON.parse(readFileSync(a.path, 'utf8'));
  const out = a.path.endsWith('facts.json') ? { facts: j.facts.filter(f => FACTS.has(f.id)) } : Object.fromEntries(Object.entries(j).filter(([k]) => KEEP.test(k)));
  return { contents: JSON.stringify(out), loader: 'json' }; }); } };
const out = await esbuild.build({ entryPoints: [join(here, 'src/app.js')], bundle: true, format: 'iife', minify: process.argv.includes('--min'), write: false, target: 'es2020', legalComments: 'none', plugins: [trim] });
const js = out.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const html = readFileSync(join(here, 'src/index.src.html'), 'utf8').replace('/*CSS*/', () => readFileSync(join(here, 'src/style.css'), 'utf8')).replace('/*JS*/', () => js);
writeFileSync(join(here, 'index.html'), html);
console.log('index.html', (html.length / 1024).toFixed(0) + ' KB');
