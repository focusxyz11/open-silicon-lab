/* Predict, then reveal (#852, src/engines/calls.js): your call on every energy rung of Your stack beside what the engine
   found, the gap in decades, never a score; and the calls as your record keeps them. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CALLED, SPAN, KEEP, callFrom, revealOf, gapOf, callOf, keptOf, normalCalls } from '../src/engines/calls.js';
import { stackOf, carry, MOVED } from '../src/engines/path.js';
import * as A from '../src/engines/arch.js';
import { EXAMPLE } from '../src/data/path.js';

const R0 = carry(stackOf(A.TODAY, EXAMPLE)), at = fine => carry(stackOf(A.TODAY, Object.assign({}, EXAMPLE, fine)));
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;

test('the rungs called are the energies Your stack shows, bottom up', () => {
  assert.deepEqual(CALLED, ['gate', 'chip', 'mind']);
  for (const r of CALLED) assert.ok(MOVED.some(([x, f]) => x === r && f === 'energy'), r + ': an energy what moved most compares');
  assert.deepEqual(callFrom(null), { gate: 1, chip: 1, mind: 1 }, 'no call: no change on any rung');
  assert.deepEqual(callFrom({ gate: 1e-6, chip: 1e6, mind: -2 }), { gate: 10 ** -SPAN, chip: 10 ** SPAN, mind: 1 }, 'a call is held within its reach');
});

test('lowering the voltage from 0.70 to 0.40 V: the gate and the chip keep a third, an answer almost all (99% of it moves data)', () => {
  const R1 = at({ V: 0.4 }), rv = revealOf(R0, R1);
  assert.ok(rv.gate > 0.3 && rv.gate < 0.36 && near(rv.gate, rv.chip, 1e-6), 'the gate and the chip alike, about a third: ' + rv.gate);
  assert.ok(rv.mind > 0.97 && rv.mind < 1, 'an answer keeps almost all: ' + rv.mind);
  assert.ok(near(rv.gate, R1.rungs.gate.hands.energy / R0.rungs.gate.hands.energy), 'the carry\'s own ratio');
  /* you called the mind to fall most: the engine says the gate and the chip did */
  const c = callOf({ gate: 0.9, chip: 0.8, mind: 0.4 }, R0, R1);
  assert.equal(c.most, 'gate'); assert.deepEqual(c.top, ['gate', 'chip'], 'a tie within TIE names both');
  assert.equal(c.yours, 'mind'); assert.equal(c.same, false);
  assert.deepEqual(c.rungs.map(x => x.rung), CALLED);
  const g = c.rungs.find(x => x.rung === 'mind');
  assert.ok(near(g.gap, Math.log10(0.4 / rv.mind)) && g.gap < 0, 'the gap in decades, below 0 when you called less energy left than the engine found');
  assert.ok(c.rungs.find(x => x.rung === 'gate').gap > 0);
  assert.equal(callOf({ gate: 0.3, chip: 0.5, mind: 1 }, R0, R1).same, true, 'calling the gate to move most is calling it');
  /* never a score: nothing right or wrong, no points */
  assert.deepEqual(Object.keys(c).sort(), ['most', 'rungs', 'same', 'top', 'yours']);
  for (const x of c.rungs) assert.deepEqual(Object.keys(x).sort(), ['gap', 'guess', 'ratio', 'rung']);
});

test('a change that moves no energy reveals nothing; a wrecked carry has no figure to reveal', () => {
  assert.equal(callOf({ gate: 0.5 }, R0, R0), null);
  assert.equal(callOf({ gate: 0.5 }, R0, null), null);
  assert.equal(gapOf(0, 1), null); assert.equal(gapOf(1, 1), 0);
  const wreck = at({ V: 0.05 });
  if (wreck.broken) assert.deepEqual(Object.values(revealOf(R0, wreck)).filter(v => v != null), [], 'a wreck hands up no energy');
});

test('a call as your record keeps it: numbers and ids, the newest twenty', () => {
  const c = callOf({ gate: 0.5, chip: 0.5, mind: 0.9 }, R0, at({ V: 0.5 }));
  const k = keptOf(c, { V: [0.7, 0.5], 'g:shape': ['few', 'many'], bad: [{}, 1], 'no way': [1, 2] }, '2026-12-07T21:00:00.000Z');
  assert.deepEqual(Object.keys(k).sort(), ['at', 'change', 'guess', 'most', 'ratio', 'yours']);
  assert.deepEqual(k.change, { V: [0.7, 0.5], 'g:shape': ['few', 'many'] }, 'only plain settings, never objects');
  assert.deepEqual(JSON.parse(JSON.stringify(k)), k);
  assert.deepEqual(normalCalls([k]), [k], 'a kept call is already sound');
  assert.deepEqual(normalCalls([null, 3, { guess: {} }, { guess: { gate: 1 }, ratio: { gate: 'x' } }]), [], 'junk is left out');
  const many = Array.from({ length: KEEP + 5 }, (_, i) => Object.assign({}, k, { at: String(i) }));
  const N = normalCalls(many); assert.equal(N.length, KEEP); assert.equal(N[N.length - 1].at, String(KEEP + 4), 'the newest kept');
  assert.deepEqual(normalCalls('x'), []);
});
