// Emergence (src/engines/emerge.js): a field of parts joined by chance, whose way across appears at half the links and
// more sharply the bigger it is; a loop of two gates that remembers only when closed; adders that add only chained.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { field, threshold, chance, step, links, latch, adder, widest, GATES_PER_ADDER } from '../src/engines/emerge.js';

test('a field only grows as the share of links rises, and spans from its threshold on', () => {
  for (const n of [2, 5, 12]) {
    const th = threshold(n, 3);
    let was = -1;
    for (let k = 0; k <= 20; k++) {
      const p = k / 20, F = field(n, p, 3), on = F.h.reduce((s, x) => s + x, 0) + F.v.reduce((s, x) => s + x, 0);
      assert.ok(on >= was, n + ': links only added as p rises'); was = on;
      assert.equal(F.spans, th < p, n + ' at ' + p + ': spans exactly past its threshold ' + th);
    }
    assert.equal(field(n, 0, 3).spans, false, 'no links, no way across');
    assert.equal(field(n, 1, 3).spans, true, 'every link, a way across');
    assert.equal(field(n, 1, 3).share, 1, 'every link: one group');
    assert.equal(field(n, 0, 3).bigSize, 1, 'no links: every part alone');
  }
  assert.equal(links(6, 2).h.length, 30); assert.deepEqual(links(6, 2), links(6, 2), 'seeded: the same field every visit');
});

test('the step is at a half, and the bigger the field the sharper it is (Kesten 1980)', () => {
  const s4 = step(4), s40 = step(40);
  assert.ok(Math.abs(s40.mid - 0.5) < 0.02, 'forty across: half the fields span by half the links (' + s40.mid + ')');
  assert.ok(s40.hi - s40.lo < (s4.hi - s4.lo) / 3, 'forty across steps far more sharply than four');
  assert.ok(chance(40, 0.4) < 0.05 && chance(40, 0.6) > 0.95, 'big: almost never below, almost always above');
  assert.ok(chance(4, 0.4) > 0.15 && chance(4, 0.6) < 0.95, 'small: a matter of luck either side');
  for (let k = 1; k <= 10; k++) assert.ok(chance(16, k / 10) >= chance(16, (k - 1) / 10), 'more links, never less often across');
});

test('two gates remember only in a loop; adders add numbers only chained', () => {
  assert.equal(latch(true).held, true, 'the loop closed: set, let go, still 1');
  assert.equal(latch(false).held, false, 'the loop open: it forgets once let go');
  assert.deepEqual(latch(true).trace.slice(0, 3), latch(false).trace.slice(0, 3), 'while set, both say 1');
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) assert.equal(adder(1, a, b), a + b, 'one adder adds two bits');
  assert.equal(adder(8, 200, 100), 300); assert.equal(adder(32, 2 ** 32 - 1, 1), 2 ** 32);
  assert.deepEqual([1, 2, 4, 8, 16, 32].map(widest), [1, 3, 15, 255, 65535, 2 ** 32 - 1], 'k chained add up to 2^k - 1');
  assert.equal(GATES_PER_ADDER, 9);
});
