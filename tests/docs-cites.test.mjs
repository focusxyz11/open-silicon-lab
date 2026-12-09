/* The documents the code cites exist, and so do the sections it cites in them (#1203): a comment that says
   docs/<file>.md, docs/<file>.md §<n> (or "4b", "§1 to §3", "§3 and §5"), docs/<file>.md#<anchor> or
   docs/<file>.md, "<a heading>" points at something a reader can find. A section number is a heading that starts
   with it (## 4b. How true…); a quoted name is found in the document's words (a heading, a bold lead such as
   **Lenses.**, or a phrase), ignoring case, emphasis and line breaks. When a document moves, its old name stays a
   pointer with the same headings (docs/ONE-WORLD.md, docs/INTERACTION.md, docs/FRAME.md), so a citation never
   dangles. Read from src/, tests/ and scripts/. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SCAN = ['src', 'tests', 'scripts'];
const EXT = /\.(m?js|css|json|html)$/;
const walk = dir => readdirSync(dir).flatMap(n => { const p = join(dir, n); return statSync(p).isDirectory() ? walk(p) : EXT.test(n) ? [p] : []; });

/* every citation: the file it is in, the document, and what of it is cited */
const CITE = /docs\/([A-Za-z0-9_./-]+?\.md)(#[a-z0-9-]+)?((?:,? ?§ ?\d+[a-z]?(?:,? (?:to|and) §\d+[a-z]?)?)| \d+[a-z]?(?![\w.]))?(?:,? ?"([^"\n]{2,80})")?/g;
const cites = [];
for (const top of SCAN) for (const f of walk(join(ROOT, top))) {
  const s = readFileSync(f, 'utf8');
  for (const m of s.matchAll(CITE)) cites.push({ in: relative(ROOT, f), doc: m[1], anchor: m[2] ? m[2].slice(1) : null, sec: m[3] ? (m[3].match(/\d+[a-z]?/g) || []) : [], name: m[4] || null });
}

const docs = new Map();
const docOf = d => { if (!docs.has(d)) { const p = join(ROOT, 'docs', d); docs.set(d, existsSync(p) ? readFileSync(p, 'utf8') : null); } return docs.get(d); };
const headings = s => s.split('\n').filter(l => /^#{1,6}\s/.test(l)).map(l => l.replace(/^#{1,6}\s+/, ''));
const slug = h => h.toLowerCase().replace(/[`*_]/g, '').replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s/g, '-');
const plain = s => s.replace(/[*`_]/g, '').replace(/\s+/g, ' ').toLowerCase();

test('the code cites documents, sections and anchors that exist', () => {
  assert.ok(cites.length > 100, 'the citations are read (' + cites.length + ')');
  const bad = [];
  for (const c of cites) {
    const s = docOf(c.doc);
    if (s == null) { bad.push(c.in + ': docs/' + c.doc + ' does not exist'); continue; }
    const H = headings(s);
    for (const n of c.sec) if (!H.some(h => new RegExp('^§?' + n + '[.:\\s]').test(h))) bad.push(c.in + ': docs/' + c.doc + ' has no section ' + n);
    if (c.anchor && !H.some(h => slug(h) === c.anchor)) bad.push(c.in + ': docs/' + c.doc + ' has no anchor #' + c.anchor);
    if (c.name && !plain(s).includes(plain(c.name))) bad.push(c.in + ': docs/' + c.doc + ' never says "' + c.name + '"');
  }
  assert.deepEqual([...new Set(bad)], []);
});

test('no shape document says another one wins or is newer: one rulebook (docs/SYSTEM.md)', () => {
  for (const d of ['SYSTEM.md', 'ONE-WORLD.md', 'INTERACTION.md', 'FRAME.md', 'WORLD.md', 'README.md', 'CONCEPT.md']) {
    const s = docOf(d);
    assert.ok(s, d);
    assert.doesNotMatch(s, /(is the newer|newer than SYSTEM|which wins|wins where (they|it and))/i, d);
  }
});
