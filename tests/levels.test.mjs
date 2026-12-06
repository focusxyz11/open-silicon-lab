/* Levels × parts (src/data/levels.js, src/engines/levels.js, docs/ONE-WORLD.md §4, #980): five levels by five parts
   for each thing; the Level move keeps the thing and the part; the judge an idea climbs stops at the first level that
   says no, and an idea with no real tool at Engineering; every cell names a real address of src/engines/focus.js, or
   says it has none. */
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LEVELS, LEVEL_IDS, PARTS, PART_IDS, THINGS, THING_IDS, CELLS, SITUATIONS } from '../src/data/levels.js';
import { cellOf, moveLevel, climb, levelBySituation } from '../src/engines/levels.js';
import { focusOf, addressOf, RUNGS } from '../src/engines/focus.js';
import { whereOf, stepsOf } from '../src/engines/way.js';
import { challengeOf } from '../src/v2/loop.js';
import { WORLDS } from '../src/data/weave.js';
import { readWords } from '../scripts/words.mjs';

const EN = readWords();
const FOCUS = readFileSync(new URL('../src/engines/focus.js', import.meta.url), 'utf8');
/* the views src/engines/focus.js reads by name (focusOf's `k === '<view>'`), and its reading pages */
const DECLARED = new Set([...FOCUS.matchAll(/\bk === '(\w+)'/g)].map(m => m[1])
  .concat(JSON.parse(/const READING = (\[[^\]]*\])/.exec(FOCUS)[1].replace(/'/g, '"'))));
const ADDRESSES = THING_IDS.flatMap(x => LEVEL_IDS.flatMap(l => PART_IDS.map(p => CELLS[x][l][p]))).filter(a => a != null);

test('five levels in the order an idea climbs, five parts, each with its words', () => {
  assert.deepEqual(LEVEL_IDS, ['principle', 'intuition', 'engineering', 'exact', 'ensemble']);
  assert.deepEqual(PART_IDS, ['looks', 'concept', 'mechanism', 'model', 'set']);
  for (const L of LEVELS) for (const k of ['name', 'goal', 'gives', 'judge']) assert.ok(L[k] in EN, L.id + ': ' + L[k] + ' is not a word in src/i18n/en/');
  for (const P of PARTS) assert.ok(P.name in EN, P.id + ': ' + P.name);
  for (const X of THINGS) assert.ok(X.name in EN, X.id + ': ' + X.name);
  for (const L of LEVELS) assert.match(EN[L.judge], /\?$/, L.id + "'s judge asks a question");
});

test('the transistor and the fab: every level holds the same five parts, each an address or null', () => {
  assert.deepEqual(Object.keys(CELLS).sort(), THING_IDS.slice().sort());
  assert.ok(THING_IDS.includes('transistor') && THING_IDS.includes('fab'));
  for (const x of THING_IDS) {
    assert.deepEqual(Object.keys(CELLS[x]), LEVEL_IDS, x);
    for (const l of LEVEL_IDS) {
      assert.deepEqual(Object.keys(CELLS[x][l]), PART_IDS, x + ' at ' + l);
      for (const p of PART_IDS) { const a = CELLS[x][l][p]; assert.ok(a === null || (typeof a === 'string' && a.startsWith('#/')), x + '/' + l + '/' + p + ': ' + a); }
    }
  }
  /* a cell with no place says so: the edges are thin today, and stay null until a view is built */
  assert.ok(PART_IDS.every(p => cellOf('transistor', 'exact', p).open && cellOf('fab', 'exact', p).open));
  assert.equal(cellOf('transistor', 'engineering', 'model').address, '#/do/transistor');
  assert.equal(cellOf('transistor', 'engineering', 'model').open, false);
});

test('every address in CELLS is a declared route of src/engines/focus.js, and real', () => {
  assert.ok(ADDRESSES.length > 0);
  const journey = WORLDS.find(w => w.id === 'journey').depths, depthsOf = id => (WORLDS.find(w => w.id === id) || { depths: [] }).depths;
  for (const a of ADDRESSES) {
    const f = focusOf(a), v = f.camera.view, W = whereOf(a);
    assert.ok(DECLARED.has(a.replace(/^#\//, '').split(/[/?]/)[0]), a + ': no view focus.js declares');
    assert.equal(addressOf(f), a, a + ' does not read back unchanged');
    if (v === 'hold') assert.ok('hd.card.' + f.thing + '.1' in EN, a + ': no block of Hold');
    else if (v === 'do') { assert.ok(challengeOf(f.thing), a + ': no challenge'); assert.ok(W.level, a + ': no level'); }
    else if (v === 'dive') assert.ok(depthsOf(W.world).includes(W.level), a + ': ' + W.level + ' is not a depth of the dive ' + W.world);
    else if (v === 'line') assert.ok(stepsOf('line').includes(W.level), a + ': no step of the line');
    else if (v === 'fab') assert.ok(journey.includes(W.step) && !f.camera.level, a + ': no station of the line');
    else if (v === 'stack') assert.ok(RUNGS.includes(W.level), a + ': no rung');
    else assert.fail(a + ': a view this test does not check yet (' + v + ')');
  }
});

test('the Level move keeps the thing and the part, for every pair of levels', () => {
  for (const thing of THING_IDS) for (const part of PART_IDS) for (const level of LEVEL_IDS) for (const to of LEVEL_IDS) {
    const c = moveLevel({ thing, level, part }, to);
    assert.deepEqual([c.thing, c.part, c.level], [thing, part, to], thing + '/' + part + ' ' + level + '→' + to);
    assert.equal(c.address, CELLS[thing][to][part]);
    assert.equal(c.open, CELLS[thing][to][part] == null);
  }
  /* never leaves the thing, never invents a level */
  assert.equal(moveLevel({ thing: 'transistor', level: 'intuition', part: 'model' }, 'real'), null);
  assert.equal(moveLevel({ thing: 'gate', level: 'intuition', part: 'model' }, 'exact'), null);
  assert.equal(moveLevel({ thing: 'fab', level: 'intuition', part: 'colour' }, 'exact'), null);
  assert.equal(moveLevel(null, 'exact'), null);
  assert.equal(cellOf('toString', 'exact', 'model'), null);
});

test('climb stops at the first level whose judge says no', () => {
  assert.deepEqual(climb({ principle: false }), { at: 'principle', verdict: 'no', passed: [] });
  assert.deepEqual(climb({ principle: true, intuition: true, engineering: false, exact: true }), { at: 'engineering', verdict: 'no', passed: ['principle', 'intuition'] });
  for (let i = 0; i < LEVEL_IDS.length; i++) {
    const v = Object.fromEntries(LEVEL_IDS.map((l, j) => [l, j !== i]));
    assert.equal(climb(v).at, LEVEL_IDS[i]); assert.equal(climb(v).verdict, 'no');
  }
  assert.deepEqual(climb(Object.fromEntries(LEVEL_IDS.map(l => [l, true]))), { at: 'ensemble', verdict: 'yes', passed: LEVEL_IDS });
});

test('an idea with no real tool yet stops honestly at Engineering, the empty step open', () => {
  const c = climb({ principle: true, intuition: true, engineering: true, exact: null, ensemble: true });
  assert.deepEqual(c, { at: 'engineering', verdict: 'open', next: 'exact', passed: ['principle', 'intuition', 'engineering'] });
  assert.deepEqual(climb({ principle: true, intuition: true, engineering: true }).at, 'engineering');
  assert.deepEqual(climb({}), { at: null, verdict: 'open', next: 'principle', passed: [] });
});

test('by situation: what the visitor is doing opens one cell', () => {
  assert.deepEqual(levelBySituation('challenge'), { level: 'engineering', part: 'model' });
  assert.deepEqual(levelBySituation('why'), { level: 'principle', part: 'concept' });
  assert.deepEqual(levelBySituation('show'), { level: 'intuition', part: 'mechanism' });
  assert.deepEqual(levelBySituation('check'), { level: 'exact', part: 'model' });
  assert.deepEqual(levelBySituation('all'), { level: 'ensemble', part: 'model' });
  assert.deepEqual(levelBySituation('stopped', { principle: true, intuition: false }), { level: 'intuition', part: 'concept' });
  /* nothing stopped it (still climbing, or open at a step with no judge): no level said no */
  assert.equal(levelBySituation('stopped', { principle: true, intuition: true, engineering: true }), null);
  assert.equal(levelBySituation('dance'), null);
  for (const [k, S] of Object.entries(SITUATIONS)) { assert.ok(S.level === null || LEVEL_IDS.includes(S.level), k); assert.ok(PART_IDS.includes(S.part), k); }
});
