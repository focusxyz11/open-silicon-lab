// Vote (src/engines/vote.js, #802): how can a whole be more reliable than its parts? A chain of noisy gates, copied
// into bundles restored by noisy majority voters (von Neumann 1956), on the shared engine (together.js, #801).
// Seeded and reproducible. The test finds the threshold von Neumann's result says must exist and checks it: copying
// saves the whole only while each part's error is below it. If the model showed no threshold it would be wrong.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../src/engines/vote.js';

const big = { copies: 99, wiring: 'random', inputs: 3, stages: 1 };

test('seeded: the same seed gives the same history and fan, value for value; no Math.random', () => {
  const o = { error: 0.04, copies: 15, inputs: 3, stages: 1 };
  assert.deepEqual(V.history(o, 7), V.history(o, 7));
  assert.notDeepEqual(V.history(o, 7).wrong, V.history(o, 8).wrong);
  const a = V.fan(o, 30, 3), b = V.fan(o, 30, 3);
  assert.equal(a.right, b.right); assert.equal(a.bareRight, b.bareRight);
  const src = readFileSync(new URL('../src/engines/vote.js', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!/Math\.random/.test(src), 'no Math.random');
  assert.ok(/from '\.\/together\.js'/.test(src), 'on the shared engine');
});

test('the dials are held to their ranges: odd copies and inputs, never more inputs than lines', () => {
  const s = V.setting({ copies: 4, inputs: 12, stages: 9, wiring: 'nope', error: 2 });
  assert.equal(s.copies, 5); assert.equal(s.inputs, 5); assert.equal(s.stages, V.MAX_STAGES);
  assert.equal(s.wiring, 'random'); assert.equal(s.error, 0.5);
  assert.equal(V.setting({ copies: 1, inputs: 3 }).inputs, 1);
  assert.equal(V.fan({}, 1).histories.length, 1);
  assert.equal(V.fan({}).k, V.HISTORIES);
});

test('the bare chain is right as often as an even number of failures says', () => {
  for (const e of [0.01, 0.02, 0.05]) {
    const want = (1 + (1 - 2 * e) ** V.GATES) / 2, f = V.fan({ error: e }, 400, 2);
    assert.equal(f.right, f.bareRight, 'one line is the bare chain');
    assert.ok(Math.abs(f.right / 400 - want) < 0.07, `${e}: ${f.right / 400} against ${want.toFixed(3)}`);
  }
  assert.equal(V.fan({ error: 0 }).right, 100, 'perfect parts, a perfect chain');
});

test('cost: copies times (a gate and its voters) for every gate, and the output voter', () => {
  assert.equal(V.cost({ copies: 1 }), V.GATES);
  assert.equal(V.cost({ copies: 9, inputs: 3, stages: 2 }), V.GATES * 9 * (1 + 2 * 2) + 5);
  assert.equal(V.cost({ copies: 9, stages: 0 }), V.GATES * 9 + 5);
  assert.ok(V.cost({ copies: 99, inputs: 9, stages: 4 }) > V.cost({ copies: 9, inputs: 3, stages: 1 }));
});

test('the large bundle: its threshold where the slope at half wrong is 1, and the limit of noisy majority voting', () => {
  // the limit as the rows grow: 1/2 - 2^(k-2) / (k C(k-1, (k-1)/2)); 1/6 for three inputs (the literature's value for
  // noisy 3-input majority, Hajek and Weller 1991; the k-input formula, Evans and Schulman 2003)
  assert.ok(Math.abs(V.limit(3) - 1 / 6) < 1e-12);
  assert.ok(Math.abs(V.limit(5) - 0.5 + 8 / 30) < 1e-12);
  for (const k of [3, 5, 7, 9]) {
    assert.ok(Math.abs(V.slope({ ...big, inputs: k, error: V.threshold({ ...big, inputs: k }) }) - 1) < 1e-9);
    let last = 0;
    for (let R = 1; R <= V.MAX_STAGES; R++) {
      const t = V.threshold({ ...big, inputs: k, stages: R });
      assert.ok(t > last && t < V.limit(k), `k ${k}, ${R} rows: ${t} rises toward ${V.limit(k)}`); last = t;
    }
    if (k > 3) assert.ok(V.limit(k) > V.limit(k - 2), 'reading more lines raises the limit');
  }
  assert.ok(Math.abs(V.threshold(big) - 0.0918) < 0.001, 'three inputs, one row: about 0.092');
  // the curve: below the threshold it settles low; above it, it goes to half wrong
  const t = V.threshold(big), lo = V.meanField({ ...big, error: t * 0.6, gates: 400 }), hi = V.meanField({ ...big, error: t * 1.15, gates: 4000 });
  assert.ok(lo[399] < 0.25, `below: settles at ${lo[399]}`);
  assert.ok(hi[3999] > 0.47, `above: ${hi[3999]}`);
  assert.equal(V.threshold({ ...big, stages: 0 }), 0, 'no rows, nothing restored');
});

test('the threshold: the fan finds it, just under the large bundle\'s, and closer as copies grow', () => {
  const t = V.threshold(big), f = V.found(big);
  assert.ok(f.at !== null, 'the model shows a threshold');
  assert.ok(f.at <= t + 0.005 && f.at >= t - 0.02, `found at ${f.at}, the large bundle's ${t.toFixed(4)}`);
  assert.equal(f.at, 0.085, 'three inputs, one row, 99 copies: 0.085 (seed 1)');
  const at = [9, 27, 99].map(copies => V.found({ ...big, copies }).at);
  assert.ok(at[0] < at[1] && at[1] < at[2], `closer as copies grow: ${at}`);
  // more rows and more inputs move it, as the large bundle says
  assert.ok(V.found({ ...big, stages: 2 }).at > f.at);
  assert.ok(V.found({ ...big, inputs: 5 }).at > f.at);
});

test('below the threshold copies save the whole; above it no number of copies does', () => {
  const below = [1, 9, 27, 99].map(copies => V.fan({ ...big, copies, error: 0.04 }).right);
  assert.ok(below[3] >= 95 && below[3] > below[0] + 30, `below: ${below}`);
  assert.ok(below[1] > below[0], `copies help: ${below}`);
  for (const error of [0.13, 0.2]) {
    const f = V.fan({ ...big, error });
    assert.ok(f.right <= 65 && f.bareRight <= 65, `above (${error}): ${f.right} with 99 copies, ${f.bareRight} bare`);
  }
});

test('organization matters: shared voters are one vote copied, so scale stops helping', () => {
  const at = Object.fromEntries(V.WIRINGS.map(w => [w, V.found({ ...big, wiring: w }).at]));
  assert.ok(at.random > at.ring && at.ring > at.shared, JSON.stringify(at));
  const sh = [9, 99].map(copies => V.fan({ ...big, wiring: 'shared', copies, error: 0.04 }).right);
  assert.ok(Math.abs(sh[1] - sh[0]) <= 10, `shared, 9 or 99 copies: ${sh}`);
});

test('the challenge: 90 of 100 at the lowest cost, with parts failing one use in fifty; the engine gives the verdict', () => {
  const v = V.verdict({ error: V.CHALLENGE_ERROR, copies: 1 });
  assert.equal(v.won, false, 'the bare chain does not win');
  const c = V.cheapest(V.CHALLENGE_ERROR);
  assert.equal(c.won, true);
  assert.ok(c.right >= V.GOAL && c.cost > V.GATES && c.bareRight < V.GOAL);
  assert.deepEqual(c, V.cheapest(V.CHALLENGE_ERROR), 'reproducible');
  assert.equal(V.verdict(c.setting).won, true);
  assert.equal(V.verdict({ ...big, error: 0.2 }).won, false, 'above the threshold, no win');
});
