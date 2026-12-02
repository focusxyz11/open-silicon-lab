// Together (src/engines/together.js, #801): the shared machinery of the lab's agent-based models. Seeded agents that
// act each period, a fan of histories, a check of the fan's shape and a two-step search, for any model at any level of
// the stack. Seeded and reproducible: the same seed gives the same history, value for value, whatever order a fan's
// histories are run in.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as T from '../src/engines/together.js';

/* a toy model: a crowd of n agents, each taking a thing with a chance that grows with how many took it last period */
const toy = (n = 30, periods = 50) => ({
  periods,
  start: seed => ({ seed, took: new Float64Array(periods), last: 0 }),
  step(st, t, r) { const q = 0.02 + 0.9 * st.last; st.last = T.takers(r, n, Math.min(0.99, q)) / n; st.took[t] = st.last; },
  end: st => ({ seed: st.seed, curve: st.took })
});

test('the generator is seeded and never Math.random, and the engine imports nothing', () => {
  const a = T.rng(42), b = T.rng(42), c = T.rng(43);
  const xs = Array.from({ length: 1000 }, a), ys = Array.from({ length: 1000 }, b), zs = Array.from({ length: 1000 }, c);
  assert.deepEqual(xs, ys); assert.notDeepEqual(xs, zs);
  for (const x of xs) assert.ok(x >= 0 && x < 1);
  assert.ok(Math.abs(xs.reduce((s, x) => s + x, 0) / xs.length - 0.5) < 0.05, 'spread evenly');
  assert.equal(T.rng(0)(), T.rng(1)(), 'seed 0 is held to 1 (xorshift never leaves zero)');
  const src = readFileSync(new URL('../src/engines/together.js', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!/Math\.random/.test(src), 'no Math.random');
  assert.ok(!/^import /m.test(src), 'the shared engine imports nothing: a model brings its own');
});

test('takers: n agents each drawing once, in order, from the generator', () => {
  const r = T.rng(5), s = T.rng(5);
  const k = T.takers(r, 20, 0.3);
  let by = 0; for (let i = 0; i < 20; i++) if (s() < 0.3) by++;
  assert.equal(k, by);
  assert.equal(r(), s(), 'exactly n draws');
  assert.equal(T.takers(T.rng(1), 50, 0), 0); assert.equal(T.takers(T.rng(1), 50, 1), 50);
});

test('a run: start, a step each period with the history\'s own generator, end; the same seed, the same history', () => {
  const h = T.run(toy(), 7);
  assert.equal(h.curve.length, 50); assert.equal(h.seed, 7);
  assert.deepEqual(h, T.run(toy(), 7));
  assert.notDeepEqual(h.curve, T.run(toy(), 8).curve, 'another seed, another history');
  let steps = 0;
  const bare = T.run({ periods: 9, start: () => ({ n: 0 }), step(st, t) { assert.equal(t, steps++); st.n++; } }, 1);
  assert.deepEqual(bare, { n: 9 }, 'with no end the state is the history');
});

test('a fan: k histories, each from its own seed, value for value the same whatever order they are run in', () => {
  const m = toy(), F = T.fan(m, T.HISTORIES, 3);
  assert.equal(F.length, 100);
  assert.deepEqual(F, T.fan(m, 100, 3), 'reproducible');
  /* run backwards, and shuffled (by a seeded order), each history alone: the same, history by history */
  const back = []; for (let i = 99; i >= 0; i--) back[i] = T.run(m, T.fanSeed(3, i));
  assert.deepEqual(back, F);
  const r = T.rng(11), order = Array.from({ length: 100 }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const mixed = []; for (const i of order) mixed[i] = T.run(m, T.fanSeed(3, i));
  assert.deepEqual(mixed, F);
  /* a smaller fan is the start of the bigger one, and another fan seed is another fan */
  assert.deepEqual(T.fan(m, 10, 3), F.slice(0, 10));
  assert.notDeepEqual(T.fan(m, 10, 4).map(h => h.curve), F.slice(0, 10).map(h => h.curve));
  assert.equal(new Set(F.map(h => h.seed)).size, 100, 'no two histories share a seed');
});

test('the median of each period across curves', () => {
  const m = T.median([[1, 5], [3, 2], [2, 9]], 2);
  assert.deepEqual(Array.from(m), [2, 5]);
  assert.deepEqual(Array.from(T.median([[1, 0], [4, 1]], 2)), [2.5, 0.5], 'an even count: the mean of the middle two');
});

test('a shape: a long wait under low, then past high within the rise', () => {
  const S = { low: 0.05, high: 0.5, wait: 0.6, rise: 0.15 }, N = 100;
  const curve = (t5, t50) => Array.from({ length: N }, (_, t) => (t < t5 ? 0.01 : t < t50 ? 0.2 : 0.9));
  assert.deepEqual(T.shapeOf(curve(70, 80), S), { wait: 0.7, rise: 0.1, has: true, miss: 0 });
  assert.equal(T.shapeOf(curve(70, 85), S).has, true, 'exactly the rise is in');
  assert.ok(Math.abs(T.shapeOf(curve(40, 50), S).miss - 0.2) < 1e-12, 'too short a wait: short by a fifth');
  assert.equal(T.shapeOf(curve(70, 95), S).has, false, 'too slow');
  const flat = T.shapeOf(Array(N).fill(0.01), S);
  assert.equal(flat.rise, null); assert.ok(Math.abs(flat.miss - 1.49) < 1e-12, 'never rising: off by how short it fell');
  /* the shape is the model's: a looser one lets a curve in */
  assert.equal(T.shapeOf(curve(40, 50), { ...S, wait: 0.4 }).has, true);
});

test('the two-step search: seeded, rare among the samples, found by the walk, confirmed before it counts', () => {
  /* a small target in a 3-number box: inside it the shape is had (miss 0); outside, miss is the distance to it */
  const target = [0.83, 0.12, 0.55], d = u => Math.max(...u.map((x, i) => Math.abs(x - target[i])));
  const score = u => ({ has: d(u) < 0.04, miss: Math.max(0, d(u) - 0.04) });
  let confirmed = 0;
  const confirm = u => { confirmed++; return { at: d(u) }; };
  const S = T.search({ dims: 3, score, confirm, samples: 100, walk: 200, seed: 2 });
  assert.deepEqual(S, T.search({ dims: 3, score, confirm, samples: 100, walk: 200, seed: 2 }), 'it always looks in the same places');
  assert.ok(S.found, 'found');
  assert.ok(d(S.found.u) < 0.04 && S.found.at === d(S.found.u), 'what it found has the shape, with what confirm said');
  assert.ok(S.rare < 0.05 && S.tried > S.samples, 'rare among the samples: found by the walk');
  for (const x of S.found.u) assert.ok(x >= 0 && x <= 1, 'inside the box');
  /* nothing confirms: it says so, with how close it came */
  const none = T.search({ dims: 3, score, confirm: () => null, samples: 50, walk: 50, seed: 2 });
  assert.equal(none.found, null); assert.equal(none.tried, 100); assert.ok(none.miss >= 0);
  /* common in the box: found among the samples, with no walk */
  const easy = T.search({ dims: 2, score: () => ({ has: true, miss: 0 }), confirm: () => ({}), samples: 10, walk: 10 });
  assert.equal(easy.tried, 10); assert.equal(easy.rare, 1);
  assert.ok(confirmed > 0);
});
