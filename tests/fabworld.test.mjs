/* The fab at Ensemble (#895, src/engines/fabworld.js): every case is made of sourced figures, each number read back in
   its fact's words; a plan is counted over many cases, never one history; waiting saves budget and costs time; the
   challenge is judged by the count, never by where a dial stands. */
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as W from '../src/engines/fabworld.js';

const FACT = Object.fromEntries(JSON.parse(readFileSync(new URL('../src/data/facts.json', import.meta.url), 'utf8')).facts.map(f => [f.id, f]));
const has = (id, x) => assert.ok(FACT[id] && FACT[id].value.replace(/,(?=\d{3})/g, '').includes(String(x)), x + ' is not in ' + id + ': ' + (FACT[id] && FACT[id].value));

test('every figure of a case is read back in its fact', () => {
  for (const R of W.REGIONS) { assert.equal(R.fact, 'fab-build-region'); has(R.fact, R.days); }
  has(W.WORLD.fact, W.WORLD.days);
  for (const x of W.MODULE.usd) has(W.MODULE.fact, x);
  has(W.MODULE.fact, W.MODULE.wpm);
  for (const x of W.BUDGET.usd) has(W.BUDGET.fact, x);
  assert.match(FACT[W.CYCLE.fact].detail, /1 to 1\.5 days per layer/);
  assert.match(FACT[W.LAYERS.fact].value, /5 nm: about 100 layers/);
  assert.match(FACT[W.TARGET.fact].value, /two years/);
  for (const k of ['tw', 'us']) for (const x of W.SHARES[k]) has(W.SHARES.fact, x + '%');
  for (const y of W.SHARES.years) has(W.SHARES.fact, y);
  assert.equal(W.restOf(0) + W.SHARES.tw[0] + W.SHARES.us[0], 100);
  const F = FACT['fab-build-region'];
  assert.ok(F.source && /^https:\/\//.test(F.url) && /^\d{4}-\d{2}-\d{2}$/.test(F.verified) && F.kind === 'reported');
  /* the spread one fab is given is the regions' own: the fastest's and slowest's average against the world's */
  assert.ok(W.SPREAD[0] < 1 && W.SPREAD[1] > 1);
});

test('a plan is many cases: how often, never one history', () => {
  const P = W.planOf(W.ENS_START);
  assert.ok(P.cases.length >= 100);
  assert.ok(P.out[1] > P.out[0], 'the first wafers come out over a spread of dates');
  assert.ok(P.cases.every(c => c.out > P.start), 'nothing comes out before the building starts');
  assert.equal(P.wpm, W.MODULE.wpm);
  assert.deepEqual(P.cost, W.MODULE.usd);
  assert.ok(P.ok >= 0 && P.ok <= 1 && P.ok <= P.fits && P.ok <= P.inTime);
});

test('a slower region is later; waiting saves budget and costs time; more modules fit in fewer cases', () => {
  const at = (region, modules, start) => W.planOf({ region, modules, start });
  assert.ok(at('sea', 1, 2027).out[0] > at('jp', 1, 2027).out[0]);
  assert.ok(at('tw', 3, 2028).fits > at('tw', 3, 2027).fits, 'a year more set aside');
  assert.ok(at('tw', 1, 2029).inTime < at('tw', 1, 2027).inTime, 'a year later');
  assert.ok(at('tw', 4, 2028).fits < at('tw', 3, 2028).fits);
  /* unknown ids fall back to Taiwan; the modules are whole */
  assert.equal(W.planOf({ region: 'atlantis', modules: 1.4, start: 2027 }).region, 'tw');
  assert.equal(W.planOf({ region: 'tw', modules: 1.4, start: 2027 }).modules, 1);
});

test('the challenge is judged by the count: nine cases of ten, the most wafers a month', () => {
  assert.ok(W.passes(W.planOf(W.ENS_START)), 'the start can be met');
  /* the most the count allows is more than the start, and needs a choice of when, where and how many */
  let best = null;
  for (const R of W.REGIONS) for (let s = W.LIMITS.start[0]; s <= W.LIMITS.start[1]; s++) for (let m = W.LIMITS.modules[0]; m <= W.LIMITS.modules[1]; m++) {
    const P = W.planOf({ region: R.id, modules: m, start: s }); if (W.passes(P) && (!best || P.wpm > best.wpm)) best = P;
  }
  assert.ok(best.wpm > W.planOf(W.ENS_START).wpm);
  assert.ok(!W.passes(W.planOf({ region: 'sea', modules: best.modules, start: best.start })), 'where you build matters at the best');
  assert.ok(!W.passes(W.planOf({ region: best.region, modules: best.modules + 1, start: best.start })), 'one module more is too many');
});
