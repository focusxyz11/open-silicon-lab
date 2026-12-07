/* Cells (#1021, src/engines/cells.js): a ring of cells with local rules asked to agree on the start's majority (the
   density task). Seeded, pure; the rules are what they say (GKL at reach 3, relay is Fuks's two elementary rules), the
   fan says how often, and the numbers stand against the field's (facts.json density-*). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as C from '../src/engines/cells.js';
import { next } from '../src/engines/automaton.js';
import { range } from '../src/engines/together.js';

const FACT = Object.fromEntries(JSON.parse(readFileSync(new URL('../src/data/facts.json', import.meta.url), 'utf8')).facts.map(f => [f.id, f]));

test('the dials are held to their ranges, the ring stays odd, and a history is seeded', () => {
  assert.deepEqual(C.dialsOf({}), { n: 149, rule: 'lean', reach: 3, rounds: 2, noise: 0 });
  assert.equal(C.dialsOf({ n: 150 }).n % 2, 1);
  assert.equal(C.dialsOf({ n: 2 }).n, C.DIALS.n.min);
  assert.equal(C.dialsOf({ rule: 'nope' }).rule, 'lean');
  assert.equal(C.dialsOf({ reach: 9 }).reach, 3);
  assert.equal(C.periodsOf({ n: 49, rounds: 2 }), 98);
  const a = C.history({ n: 49 }, 5), b = C.history({ n: 49 }, 5);
  assert.deepEqual(Array.from(a.share), Array.from(b.share));
  assert.equal(a.share.length, 99);
  assert.equal(C.majorityOf(Uint8Array.from([1, 1, 0])), 1); assert.equal(C.majorityOf(Uint8Array.from([0, 1, 0])), 0);
});

test('the rules are what they say: a local vote, GKL at reach 3, and Fuks\'s two elementary rules', () => {
  const row = C.startOf(31, 7), n = 31, at = j => row[(j % n + n) % n];
  const vote = C.stepRow(row, { rule: 'vote', reach: 2 }), lean = C.stepRow(row, { rule: 'lean', reach: 3 });
  for (let i = 0; i < n; i++) {
    let c = 0; for (let d = -2; d <= 2; d++) c += at(i + d);
    assert.equal(vote[i], c >= 3 ? 1 : 0, 'vote ' + i);
    const s = row[i] ? 1 : -1;
    assert.equal(lean[i], row[i] + at(i + s) + at(i + 3 * s) >= 2 ? 1 : 0, 'GKL ' + i);
  }
  assert.deepEqual(Array.from(C.stepRow(row, { rule: 'relay' }, 0)), Array.from(next(row, 184)));
  assert.deepEqual(Array.from(C.stepRow(row, { rule: 'relay' }, C.switchAt(n))), Array.from(next(row, 232)));
  assert.deepEqual(C.readsOf({ rule: 'vote', reach: 1 }, row, 0), [-1, 0, 1]);
  const one = row.indexOf(1), zero = row.indexOf(0);
  assert.deepEqual(C.readsOf({ rule: 'lean', reach: 3 }, row, one), [0, 1, 3]);
  assert.deepEqual(C.readsOf({ rule: 'lean', reach: 3 }, row, zero), [0, -1, -3]);
});

test('the challenge: a local vote never agrees, GKL agrees about as often as the field says, two rules always do', () => {
  assert.equal(C.agree({ n: 149, rule: 'vote', reach: 3, rounds: 2 }, { k: 40 }).agreed, 0, 'blocks freeze where they meet');
  const g = C.agree({ n: 149, rule: 'lean', reach: 3, rounds: 2 }), r = range(g.agreed, 100);
  /* GKL's measured rate (0.816 over 10,000 starts) inside the range a hundred histories allow */
  assert.ok(r.lo <= 0.816 && r.hi >= 0.816, 'GKL ' + g.agreed + ' of 100');
  assert.ok(g.agreed + g.wrongWay >= 95, 'GKL nearly always settles one way or the other');
  assert.ok(g.median.length === C.periodsOf({ n: 149, rounds: 2 }) + 1);
  /* the field's numbers are in the facts as the view's data says */
  assert.match(FACT['density-best'].value, /89 in 100/); assert.match(FACT['density-gkl'].value, /82 in 100/);
  assert.ok(FACT['density-impossible'] && FACT['density-two-rules']);
  /* two rules in turn: every start, given the rounds; and not when the ring is cut short */
  assert.equal(C.agree({ n: 149, rule: 'relay', rounds: 1 }, { k: 40 }).agreed, 40);
  assert.equal(C.agree({ n: 49, rule: 'relay', rounds: 0.5 }, { k: 20 }).agreed, 0);
  assert.ok(C.clocked({ rule: 'relay' }) && !C.clocked({ rule: 'lean' }));
});

test('noise: the two-rule relay breaks first, the GKL rule bends', () => {
  const lean = C.agree({ n: 99, rule: 'lean', reach: 3, rounds: 2, noise: 0.002 }, { k: 60 }).agreed;
  const relay = C.agree({ n: 99, rule: 'relay', rounds: 2, noise: 0.002 }, { k: 60 }).agreed;
  assert.ok(lean > relay + 15, 'GKL ' + lean + ', relay ' + relay);
  const a = C.history({ n: 49, noise: 0.01 }, 3), b = C.history({ n: 49, noise: 0.01 }, 3);
  assert.deepEqual(Array.from(a.share), Array.from(b.share), 'the noise is seeded too');
});
