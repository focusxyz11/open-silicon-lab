/* P-bit networks (#1022, src/engines/pbitnet.js): the switch's level of parts acting together. The graph and its
   biggest cut are what they say, a history is seeded and the same whatever order the fan runs in, and the model shows
   what the view says it shows: p-bits that take turns find the biggest cut, all at once they swing, and a blind search
   on the same tries rarely does. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../src/engines/pbitnet.js';
import { fanSeed } from '../src/engines/together.js';

test('every scale\'s graph gives each p-bit three bonds, and its colouring never gives neighbours one colour', () => {
  for (const n of [8, 12, 16, 20]) {
    const G = P.graphOf(n);
    assert.equal(G.edges.length, 3 * n / 2);
    assert.ok(G.nb.every(l => l.length === 3 && new Set(l).size === 3), n + ': three different neighbours each');
    for (const [a, b] of G.edges) assert.notEqual(G.colours[a], G.colours[b]);
    assert.equal(G.groups.flat().length, n);
    assert.equal(P.graphOf(n), G, 'cached: the same graph at a scale');
  }
  assert.equal(P.dialsOf({ n: 15 }).n, 16, 'even');
  assert.equal(P.dialsOf({ order: 'nonsense' }).order, P.DIALS.order.def);
  assert.equal(P.dialsOf({ beta: 99 }).beta, P.DIALS.beta.max);
});

test('the biggest cut is the biggest: no split cuts more, and one that cuts it is counted', () => {
  for (const n of [8, 12]) {
    const G = P.graphOf(n), B = P.bestOf(n); let top = 0, ways = 0;
    for (let s = 0; s < 1 << n; s++) { const m = Array.from({ length: n }, (_, i) => (s >> i & 1 ? 1 : -1)), c = P.cutOf(G, m); if (c > top) { top = c; ways = 1; } else if (c === top) ways++; }
    assert.equal(B.cut, top); assert.equal(B.ways, ways);
    assert.ok(B.ways % 2 === 0, 'a split and its mirror cut the same');
  }
});

test('a history is seeded, and the cut it reports is the cut of its p-bits', () => {
  const o = { n: 12, order: 'turn', beta: 1, sweeps: 25 }, a = P.history(o, 5), b = P.history(o, 5), G = P.graphOf(12), B = P.bestOf(12);
  assert.deepEqual(Array.from(a.cut), Array.from(b.cut));
  assert.equal(a.cut.length, 26);
  assert.equal(a.cut[25], P.cutOf(G, a.m));
  assert.equal(a.best, Math.max(...a.cut));
  assert.equal(a.found, a.best === B.cut);
  if (a.found) assert.equal(a.cut[a.at], B.cut);
  assert.ok(Array.from(a.cut).every(c => c <= B.cut));
  /* the fan's histories come from their own seeds */
  const f = P.sample(o, { k: 10 });
  f.runs.forEach((h, i) => assert.deepEqual(Array.from(h.cut), Array.from(P.history(o, fanSeed(1, i)).cut)));
});

test('the clock: one at a time a sweep is n ticks, by colour as many as colours, all at once one', () => {
  assert.equal(P.ticksOf({ n: 16, order: 'turn', sweeps: 10 }), 160);
  assert.equal(P.ticksOf({ n: 16, order: 'colour', sweeps: 10 }), 10 * P.graphOf(16).k);
  assert.equal(P.ticksOf({ n: 16, order: 'all', sweeps: 10 }), 10);
});

test('what the view says: taking turns finds it, all at once swings, too hot freezes, a blind search rarely finds it', () => {
  const base = { n: 16, beta: 1, sweeps: 50 };
  const turn = P.sample({ ...base, order: 'turn' }), colour = P.sample({ ...base, order: 'colour' }), all = P.sample({ ...base, order: 'all' });
  assert.ok(turn.found >= P.PASS, 'one at a time: ' + turn.found);
  assert.ok(colour.found >= P.PASS, 'by colour, as the textbook: ' + colour.found);
  assert.ok(all.found < 50, 'all at once: ' + all.found);
  assert.ok(turn.blind < 10, 'blind search: ' + turn.blind);
  assert.ok(P.sample({ ...base, order: 'turn', beta: 4 }).found < turn.found, 'too strong a pull freezes in a split that is not the best');
  assert.ok(P.sample({ ...base, order: 'colour', beta: 2, spread: 1 }).found < P.sample({ ...base, order: 'colour', beta: 2 }).found, 'mismatch hurts');
  assert.ok(turn.median[50] > 0.8 && turn.median[50] <= 1, 'the median cut as a share of the biggest');
});
