// The labels that sit in a tight box (the first page's round button, its plates' titles and counters, the rail,
// the choices on a picture, the Map's names of places, levels and stages) must still fit when a language words
// them. The browser test finds a label cut off, but only in CI's fonts and minutes later; this finds a label grown
// too long in seconds. tests/fit.json gives each such label a width: its longest wording in any language when it
// was measured, with a little room (a character of Chinese, Japanese or Korean counts two, tags count nothing, a
// {name} counts two). A label over its width may still fit: look at it on a desktop and a phone, then raise its
// width in tests/fit.json. A new tight label gets a line there too.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const FIT = JSON.parse(readFileSync(new URL('tests/fit.json', root), 'utf8'));
const LANGS = readdirSync(new URL('src/i18n/', root), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name);
const words = lang => Object.assign({}, ...readdirSync(new URL('src/i18n/' + lang + '/', root)).filter(f => f.endsWith('.json'))
  .map(f => JSON.parse(readFileSync(new URL('src/i18n/' + lang + '/' + f, root), 'utf8'))));
const wide = c => /[ᄀ-ᅟ⺀-〾ぁ-㏿㐀-䶿一-鿿가-힣豈-﫿︰-﹏＀-｠￠-￦]/.test(c);
export const width = s => [...s.replace(/<[^>]+>/g, '').replace(/\{\w+\}/g, '00')].reduce((a, c) => a + (wide(c) ? 2 : 1), 0);

test('every label in tests/fit.json exists in English', () => {
  const en = words('en');
  assert.deepEqual(Object.keys(FIT).filter(k => !(k in en)), [], 'tests/fit.json names labels that are gone: remove them');
});

test('every tight label fits its box in every language', () => {
  const over = [];
  for (const lang of LANGS) { const W = words(lang);
    for (const [k, max] of Object.entries(FIT)) if (k in W && width(W[k]) > max) over.push(lang + ' ' + k + ': "' + W[k] + '" is ' + width(W[k]) + ' wide, its box takes ' + max); }
  assert.deepEqual(over, [], 'These labels are longer than their box (shorten them, or check they fit on a desktop and a phone and raise their width in tests/fit.json):\n' + over.join('\n'));
});
