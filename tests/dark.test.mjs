/* The dark silicon budget, the engine (#1163): src/engines/dark.js. The search tries every layout, so nothing here is
   random and no seed is needed. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as D from '../src/engines/dark.js';
import { HEAT_LIMIT } from '../src/engines/path.js';

const SRC = readFileSync(new URL('../src/engines/dark.js', import.meta.url), 'utf8');
const FACTS = JSON.parse(readFileSync(new URL('../src/data/facts.json', import.meta.url), 'utf8'));

test('six blocks, three needs, a die of 1 cm² under the cold plate\'s limit read from path.js', () => {
  assert.deepEqual(D.BLOCKS.map(b => b.id), ['core', 'vector', 'matrix', 'codec', 'sensor', 'cache']);
  assert.deepEqual(D.NEEDS.map(n => n.id), ['camera', 'language', 'sensor']);
  assert.equal(D.DIE_MM2, 100); assert.equal(D.LIMIT, HEAT_LIMIT);
  assert.ok(!/=\s*14[57]\b/.test(SRC), 'the limit is imported, not restated');
  for (const b of D.BLOCKS) for (const k of D.KINDS) assert.ok(b.speed[k] >= 0, b.id + ' ' + k);
  assert.ok(D.ALL.length > 1000 && D.ALL.length < 20000, 'every layout can be tried: ' + D.ALL.length);
  assert.ok(D.ALL.every(l => D.areaOf(l) <= D.DIE_MM2 && l.core >= 1));
});

test('pure: no randomness, no DOM, no words, nothing of the views', () => {
  assert.ok(!/Math\.random|document\.|window\.|from '\.\.\/v2|i18n/.test(SRC));
});

test('more lit blocks raise the power and the hottest density', () => {
  const L = { core: 4, matrix: 2, cache: 2 };
  let last = null;
  for (const lit of [{ core: 1 }, { core: 2 }, { core: 4 }, { core: 4, matrix: 1 }, { core: 4, matrix: 2, cache: 2 }]) {
    const d = D.dieOf(L, lit);
    if (last) { assert.ok(d.power > last.power, 'power rises'); assert.ok(d.hottest >= last.hottest, 'hottest rises'); assert.ok(d.litArea > last.litArea); }
    last = d;
  }
  assert.equal(D.dieOf(L, {}).power, 0, 'all dark draws nothing');
});

test('past the limit the clock steps down until the power fits', () => {
  const L = { core: 1, matrix: 4 }, lit = { matrix: 4 }, ref = D.dieOf(L, lit);
  assert.ok(!ref.ok && ref.hottest > HEAT_LIMIT, 'four matrix units lit at the reference clock are over the limit');
  const c = D.clockOf(L, lit);
  assert.ok(c && c.stepped && c.f < D.REFERENCE.f, 'the clock falls');
  assert.ok(c.die.hottest <= HEAT_LIMIT + 1e-9 && c.die.power < ref.power, 'and the power fits');
  assert.ok(c.v < D.REFERENCE.v, 'the voltage falls with it');
  const faster = D.dieOf(L, lit, Math.round((c.f + 0.05) * 100) / 100);
  assert.ok(!faster.ok, 'one step faster is over the limit: the fastest clock that fits');
  assert.equal(D.clockOf({ core: 1 }, { core: 1 }).f, D.REFERENCE.f, 'one core alone, ringed by dark silicon, runs at full clock');
});

test('a run returns time, energy, lit, hottest, clock, ok', () => {
  const r = D.runNeed({ core: 2, codec: 2, sensor: 2, cache: 1 }, 'camera');
  for (const k of ['time', 'energy', 'lit', 'hottest', 'clock']) assert.ok(Number.isFinite(r[k]) && r[k] > 0, k);
  assert.equal(r.ok, true); assert.equal(r.score, r.time * r.energy);
  assert.ok(r.phases.find(p => p.kind === 'video').by === 'codec' && r.phases.find(p => p.kind === 'scalar').by === 'core');
  assert.ok(r.hottest <= HEAT_LIMIT + 1e-9);
});

test('the three needs have different winners; specialists beat the generalist for the camera and the sensor', () => {
  const B = D.NEEDS.map(n => D.best(n.id));
  assert.equal(new Set(B.map(b => D.keyOf(b.layout))).size, 3, 'three different winners');
  for (const id of ['camera', 'sensor']) { const b = D.best(id); assert.equal(b.kind, 'specialist', id); assert.ok(b.margin > 1, id); }
  const lm = D.best('language'); assert.ok(['specialist', 'generalist'].includes(lm.kind) && lm.margin >= 1);
  /* the generalist is a die of cores, lit together, slowed by its own heat; the winners leave much of their die dark */
  for (const b of B) { assert.equal(D.kindOf(b.generalist.layout), 'generalist'); assert.ok(b.run.dark > 0.3, b.need + ' leaves a share dark'); }
});

test('no layout wins all three', () => {
  const bestOf = Object.fromEntries(D.NEEDS.map(n => [n.id, D.best(n.id).score]));
  for (const l of D.ALL) assert.ok(!D.NEEDS.every(n => D.scoreOf(l, n.id) <= bestOf[n.id] + 1e-12), D.keyOf(l));
});

test('the search is deterministic and exact', () => {
  const a = D.best('language'), again = D.best('language');
  assert.equal(D.keyOf(a.layout), D.keyOf(again.layout));
  const scores = D.ALL.map(l => D.scoreOf(l, 'language'));
  assert.equal(Math.min(...scores), a.score, 'nothing beats the best');
  assert.equal(D.scoreOf(a.layout, 'language'), a.score);
});

test('the score is time x energy; a dial\'s position is never read', () => {
  assert.ok(!/position|slider|dial/.test(SRC.replace(/\/\*[\s\S]*?\*\//g, '')));
  assert.equal(D.runNeed({ core: 1, vector: 9, matrix: -2 }, 'sensor').score, D.runNeed({ core: 1, vector: 4 }, 'sensor').score, 'out-of-range counts are clamped');
  assert.equal(D.runNeed({ core: 4, matrix: 4, cache: 4 }, 'camera').ok, false, 'a layout over the die does not run');
});

test('credit says beats your best and beats the field', () => {
  assert.deepEqual(D.credit(10, null, null).ids, ['first', 'beats-field']);
  assert.deepEqual(D.credit(10, 12, 20).ids, ['beats-mine', 'beats-field']);
  assert.deepEqual(D.credit(10, 12, 8).ids, ['beats-mine']);
  assert.deepEqual(D.credit(10, 9, 8).ids, []);
  assert.deepEqual(D.credit(10, 10, 10).ids, [], 'a tie beats nothing');
  assert.equal(D.credit(Infinity, null, null).beatsField, false, 'a layout that cannot run earns nothing');
  assert.equal(D.credit(10, 20, 30).againstMine, 2);
});

test('each challenge: beat today\'s bar, the best generalist', () => {
  for (const n of D.NEEDS) {
    const c = D.CHALLENGES[n.id], b = D.best(n.id);
    assert.equal(c.need, n.id);
    assert.equal(c.check(b.layout), b.kind === 'specialist');
    assert.equal(c.check(b.generalist.layout), false);
  }
});

test('every fact named exists in facts.json with its source, date verified and kind', () => {
  const byId = Object.fromEntries(FACTS.facts.map(f => [f.id, f]));
  for (const id of D.FIGURES) {
    const f = byId[id];
    assert.ok(f, id);
    assert.ok(f.source && f.url && /^\d{4}-\d{2}-\d{2}$/.test(f.verified) && FACTS.kinds[f.kind], id);
  }
  assert.equal(new Set(FACTS.facts.map(f => f.id)).size, FACTS.facts.length, 'fact ids are unique');
  assert.match(byId['dark-silicon-share'].value, /21%.*22 nm.*50%.*8 nm/);
  assert.deepEqual(D.DARK_SHARE.map(x => x.dark), [0.21, 0.5]);
  /* the specialists stay under the custom chip's gap (asic-vs-cpu, about 500x) and the densities under the hotspots
     measured with coolant on the silicon (heat-direct-si, about 1,460 W a cm²) */
  const core = D.blockOf('core');
  for (const b of D.BLOCKS) {
    assert.ok(b.density < 1460, b.id);
    for (const k of D.KINDS) if (b.speed[k]) assert.ok((core.density * core.area) / (b.density * b.area) * b.speed[k] < 500, b.id + ' ' + k);
  }
});
