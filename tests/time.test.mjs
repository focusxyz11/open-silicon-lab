// The question on time's engine (src/engines/time.js, #627): every pace is a fact that says it, the five-minute rule
// gives the two papers' own answers, and the memory wall grows as two paces drift apart.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PACES, DAY, YEAR, fits, spanAt, uOf, RULES, breakEven, keep, wall, CPU_A_YEAR, MEM_A_YEAR } from '../src/engines/time.js';

const FACTS = Object.fromEntries(JSON.parse(readFileSync(new URL('../src/data/facts.json', import.meta.url), 'utf8')).facts.map(f => [f.id, f]));

test('every pace is a fact that says it, shortest first', () => {
  const says = { tick: /3\.8 GHz/, keep: /400 seconds/, make: /about 40 days/, learn: /54 days/, double: /every two years/, car: /15 years/ };
  for (const p of PACES) { const f = FACTS[p.fact]; assert.ok(f, p.id + ': no fact ' + p.fact); assert.match(f.value, says[p.id], p.id + ' is what ' + p.fact + ' says'); }
  for (let i = 1; i < PACES.length; i++) assert.ok(PACES[i].s > PACES[i - 1].s, PACES[i].id + ' is slower than ' + PACES[i - 1].id);
  assert.ok(Math.abs(PACES.find(p => p.id === 'make').s - 40 * DAY) < 1 && Math.abs(PACES.find(p => p.id === 'car').s - 15 * YEAR) < 1);
});

test('what fits in a span of the world\'s time: everything in thirty years, only the tick in a nanosecond', () => {
  assert.ok(Math.abs(spanAt(0) - 1e-9) < 1e-18 && Math.abs(spanAt(1) / 1e9 - 1) < 1e-12 && Math.abs(uOf(spanAt(0.37)) - 0.37) < 1e-12);
  assert.equal(fits(spanAt(1)).follow, PACES.length);
  const ns = fits(1e-9); assert.equal(ns.follow, 1); assert.ok(Math.abs(ns.by.tick.n - 3.8) < 1e-9);
  const day = fits(DAY); assert.ok(day.by.keep.fits && !day.by.make.fits); assert.ok(day.by.make.n < 0.03);
  assert.ok(Math.abs(fits(1).by.tick.n / 3.8e9 - 1) < 1e-12, 'a second holds 3.8 billion ticks');
});

test('the five-minute rule: 400 seconds for a kilobyte in 1986, about 266 for 8 KB pages in 1997', () => {
  assert.ok(Math.abs(breakEven(RULES[1986]) - 400) < 1e-9);
  assert.ok(Math.abs(breakEven(RULES[1997]) - 266.67) < 0.01);
  assert.match(FACTS[RULES[1986].fact].value, /400/); assert.match(FACTS[RULES[1997].fact].value, /266/);
  assert.ok(keep(60, RULES[1986]) && !keep(3600, RULES[1986]));
  /* memory ten times cheaper: worth keeping ten times longer */
  assert.ok(Math.abs(breakEven(Object.assign({}, RULES[1997], { mbPrice: 1.5 })) / breakEven(RULES[1997]) - 10) < 1e-9);
});

test('the memory wall: two paces at 80% and 7% a year drift apart every year', () => {
  assert.match(FACTS['memory-wall'].value, /80%.*7%/);
  assert.equal(wall(0).gap, 1);
  const w10 = wall(10); assert.ok(Math.abs(w10.gap - Math.pow(CPU_A_YEAR / MEM_A_YEAR, 10)) < 1e-9); assert.ok(w10.gap > 150 && w10.gap < 200);
  for (let y = 1; y <= 10; y++) assert.ok(wall(y).gap > wall(y - 1).gap && wall(y).mem > 1, 'the gap grows even though memory gets faster too');
  assert.equal(MEM_A_YEAR, 1.07);
});

/* the time lens (#627): its model at the block from the block's facts, its paint with no words, its legend and words */
test('the time lens paints the block with the memory wall: more ticks waited each year, no words on the picture', async () => {
  await import('./ledger.setup.mjs');
  const { factsOf } = await import('../src/data/partfacts.js');
  const { MODELS, timeLens } = await import('../src/engines/lens.js');
  const { PAINT, KEYS, paints } = await import('../src/v2/lenspaint.js');
  const { LENSES } = await import('../src/data/fidelity.js');
  const { readWords } = await import('../scripts/words.mjs');
  const EN = readWords(), F = factsOf('block'), M = MODELS.time;
  assert.ok(paints('time', 'block') && LENSES.time && LENSES.time.by === 'time');
  const a = timeLens(F, M.control.values[0]), b = timeLens(F, M.control.values.at(-1));
  assert.equal(a.measures.gap, 1); assert.ok(b.measures.gap > 100 && b.measures.cpu > b.measures.mem && b.measures.mem > 1);
  assert.ok(b.ticks > a.ticks && b.ticks <= 40); assert.equal(a.trips.length, a.rows.length, 'a trip from every row of logic to the edge');
  for (const v of M.control.values) { const svg = PAINT.time(F, timeLens(F, v)); assert.match(svg, /<circle\b/); assert.doesNotMatch(svg, /<text\b/); }
  for (const [, id] of KEYS.time) assert.ok(('lp.time.key.' + id) in EN, id);
  for (const k of ['ctl', 'lo', 'hi', 'at', ...M.measures.map(id => 'm.' + id)]) assert.ok(('lp.time.' + k) in EN, k);
});
