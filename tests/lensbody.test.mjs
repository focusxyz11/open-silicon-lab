// The two lenses added on 28 November repaint the block from its parts' facts (#567): Body and world by where the work
// is done, in the logic or at the block's edge (its ports, io); Emergence by what the parts do together, adders chained
// and loops that remember. Each has a model of an engine (src/engines/lens.js), a paint with no words and its legend
// (src/v2/lenspaint.js), and its words.
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { factsOf } from '../src/data/partfacts.js';
import { MODELS, bodyWorld, emergence } from '../src/engines/lens.js';
import { PAINT, KEYS, paints } from '../src/v2/lenspaint.js';
import { LENSES } from '../src/data/fidelity.js';
import { readWords } from '../scripts/words.mjs';
import { useTexts } from '../src/core/i18n.js';

const EN = readWords(); useTexts(EN);
const F = factsOf('block');

test('both lenses paint the block, every value of their control, with no words on the picture', () => {
  assert.ok(F.parts.some(p => p.kind === 'io' && p.rects.length), 'the block has an edge to paint: its ports');
  for (const q of ['body', 'emerge']) {
    /* switched on: a model in MODELS, a mark of how true, and the registry paints the block with it */
    const M = MODELS[q]; assert.ok(M && M.control.values.includes(M.control.start), q);
    assert.ok(LENSES[q], q + ' says how true its measure is'); assert.ok(paints(q, 'block'), q + ' repaints the block');
    for (const v of M.control.values) {
      const m = M.run(F, v);
      for (const id of M.measures) assert.ok(Number.isFinite(m.measures[id]), q + ' at ' + v + ': ' + id);
      const svg = PAINT[q](F, m);
      assert.match(svg, /<(rect|path|circle)\b/); assert.doesNotMatch(svg, /<text\b/);
    }
    for (const w of ['ctl', 'lo', 'hi', 'at'].map(k => 'lp.' + q + '.' + k).concat(M.measures.map(id => 'lp.' + q + '.m.' + id))) assert.ok(w in EN, w);
    assert.ok(KEYS[q] && KEYS[q].length >= 2, q + ': its legend says what the marks mean');
    for (const [, id] of KEYS[q]) assert.ok('lp.' + q + '.key.' + id in EN, 'lp.' + q + '.key.' + id);
  }
  for (const k of ['lp.emerge.open', 'lp.emerge.close', 'lp.bits', 'lp.nj']) assert.ok(k in EN, k);
});

test('Body and world: work moved out to the edge carries less data in, for less energy, and the logic sees less', () => {
  const a = bodyWorld(F, 0), b = bodyWorld(F, 1);
  assert.ok(b.measures.data < a.measures.data / 10); assert.ok(b.measures.nj < a.measures.nj);
  assert.equal(a.measures.unseen, 0); assert.ok(b.measures.unseen > 0.9);
  assert.equal(a.trips.length, a.rows.length, 'a trip from the edge to every row of logic');
});

test('Emergence: chained adders add what one cannot; the memory holds only with its loops closed', () => {
  assert.equal(emergence(F, 1).measures.sum, 1); assert.equal(emergence(F, 8).measures.sum, 255);
  assert.equal(emergence(F, 8, true).measures.held, 8); assert.equal(emergence(F, 8, false).measures.held, 0);
  assert.notEqual(PAINT.emerge(F, emergence(F, 8, true)), PAINT.emerge(F, emergence(F, 8, false)), 'the loop open is painted otherwise');
});
