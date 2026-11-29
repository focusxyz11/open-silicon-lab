// Two gates that remember (src/engines/latch.js): two NOR gates in a loop keep the last button pressed; cut the loop
// and they forget; a loop joined again with both outputs at 1 races, and one gate wins.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/engines/latch.js';

test('a NOR gate gives 1 only when both its inputs are 0', () => {
  assert.deepEqual([[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => M.nor(a, b)), [1, 0, 0, 0]);
});

test('joined in a loop, the pair keeps what was pressed last; neither gate alone does', () => {
  let s = M.start();
  assert.deepEqual([s.q, s.qb, s.stable], [0, 1, true]);
  s = M.press(s, 's', 1);
  assert.deepEqual([s.q, s.qb], [1, 0]);
  assert.equal(s.steps, 2, 'Set reaches the lamp through both gates: two gate delays');
  s = M.press(s, 's', 0);
  assert.deepEqual([s.q, s.qb], [1, 0], 'let go, the 1 stays');
  assert.equal(M.shows(s), 'kept1');
  s = M.press(M.press(s, 'r', 1), 'r', 0);
  assert.deepEqual([s.q, s.qb], [0, 1], 'let go, the 0 stays');
  assert.equal(M.shows(s), 'kept0');
  assert.equal(M.remembers(true), true);
});

test('with the loop cut, each gate only turns its own button around, and nothing is remembered', () => {
  let s = M.cut(M.start(), false);
  assert.deepEqual([s.q, s.qb], [1, 1]);
  s = M.press(s, 'r', 1);
  assert.equal(s.q, 0, 'while Reset is down the lamp is 0');
  s = M.press(s, 'r', 0);
  assert.equal(s.q, 1, 'let go, it is back to 1');
  assert.equal(M.shows(s), 'lost');
  assert.equal(M.remembers(false), false);
});

test('both buttons down is no memory, and a loop joined again on two 1s races until one gate wins', () => {
  const both = M.press(M.press(M.start(), 's', 1), 'r', 1);
  assert.deepEqual([both.q, both.qb], [0, 0]);
  assert.equal(M.shows(both), null);
  const race = M.cut(M.cut(M.start(), false), true);
  assert.equal(race.stable, false);
  assert.ok(race.q !== race.qb, 'one gate won');
  assert.equal(race.trace.length, M.MAX + 2);
});

test('the challenge is won once a 1 and a 0 are kept and the cut loop forgets', () => {
  assert.equal(M.checkOf({}), false);
  assert.equal(M.checkOf({ kept1: 1, kept0: 1 }), false);
  assert.equal(M.checkOf({ kept1: 1, kept0: 1, lost: 1 }), true);
});
