// The first page's four fronts (#755) and the leak wall's ruled-out side (#734), read from the engines: a front moves
// only when a result of the visitor's beats the field's or their own best, never for trying; and what is ruled out
// is the engine's own answer, the same every time.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const noop = () => {};
Object.assign(globalThis, { addEventListener: noop, localStorage: { getItem: () => null, setItem: noop, removeItem: noop }, matchMedia: () => ({ matches: false, addEventListener: noop }) });
globalThis.window = globalThis;
globalThis.document = globalThis.document || { documentElement: { dataset: {}, lang: 'en' }, addEventListener: noop, querySelector: () => null, getElementById: () => null, createElement: () => ({ style: {}, setAttribute: noop, appendChild: noop }) };

const { frontOf } = await import('../src/v2/holdfronts.js');
const { sweep, ruled } = await import('../src/v2/holdruled.js');
const SW = await import('../src/engines/switch.js');

/* a world with only switch attempts: [id, swing, energy against silicon, a guess?] in the order kept */
const switches = list => ({ switches: list.map(a => a[0]), byId: Object.fromEntries(list.map(([id, x, y, g]) => [id, { id, by: id, made: 'person', sw: id, facts: { swing: x, energy: y, guess: !!g, steep: x < 59.5 } }])) });

test('a front moves when your switch stands on the ledger\'s front, not when it is only tried', () => {
  const W = switches([['field', 50, 0.6], ['mine1', 55, 0.7], ['mine2', 52, 0.5]]);
  const before = frontOf('leak', switches([['field', 50, 0.6], ['mine1', 55, 0.7]]), new Set(['mine1']));
  assert.equal(before.moved, false, 'a switch the field beats on both counts moves nothing');
  assert.equal(before.you, 1); assert.equal(before.yours, 55); assert.equal(before.field, 1); assert.equal(before.best, 50);
  const after = frontOf('leak', W, new Set(['mine1', 'mine2']));
  assert.equal(after.moved, true, 'a switch nothing beats on both counts moves the front');
  assert.equal(after.yours, 52, 'your best: your steepest');
});

test('a front moves when you beat your own best, even behind the field; a guess never moves it', () => {
  const own = frontOf('leak', switches([['field', 40, 0.3], ['a', 70, 1], ['b', 65, 0.9]]), new Set(['a', 'b']));
  assert.equal(own.moved, true, 'a later switch better on both counts than an earlier one of yours');
  const worse = frontOf('leak', switches([['field', 40, 0.3], ['a', 65, 0.9], ['b', 70, 1]]), new Set(['a', 'b']));
  assert.equal(worse.moved, false, 'a worse second try moves nothing');
  const guess = frontOf('leak', switches([['g', 20, 0.1, true]]), new Set(['g']));
  assert.equal(guess.moved, false); assert.equal(guess.you, 0, 'a guess is not a fair attempt');
  assert.equal(frontOf('leak', switches([]), new Set()).best, null, 'an empty field says nobody yet');
});

test('an architecture moves its front only by winning a need first, or by winning more than your last', () => {
  const arch = list => ({ arch: list.map(a => a[0]), byId: Object.fromEntries(list.map(([id, state, wins]) => [id, { id, made: 'person', state, facts: { wins } }])) });
  assert.equal(frontOf('price', arch([['f', 'first', ['a']], ['m', 'won', ['a']]]), new Set(['m'])).moved, false);
  assert.equal(frontOf('price', arch([['f', 'first', ['a']], ['m', 'marks', ['b']]]), new Set(['m'])).moved, true);
  const more = frontOf('price', arch([['m1', 'tried', []], ['m2', 'won', ['a']]]), new Set(['m1', 'm2']));
  assert.equal(more.moved, true); assert.equal(more.yours, 1, 'your best: the most needs won');
});

test('ruled out by sweep is the switch engine\'s answer over every case it knows, the same every time', () => {
  const A = sweep(), B = sweep();
  assert.deepEqual(A, B, 'no randomness');
  let of = 0, n = 0;
  for (const mat of SW.MATERIAL_IDS) for (const shape of SW.shapesFor(SW.materialOf(mat))) for (const mech of SW.MECH_IDS) { of++; if (!SW.switchOf({ mat, shape, mech }).clean) n++; }
  assert.equal(A.of, of); assert.equal(A.n, n); assert.ok(A.n > 0 && A.n < A.of, 'some cases leak, most do not');
  assert.equal(A.rows.reduce((s, r) => s + r.n, 0), A.n);
  assert.ok(A.rows.some(r => r.mat === 'graphene' && r.n === r.all), 'graphene, with no band gap, never turns off cleanly');
});

test('ruled out by physics is the 60 mV line itself; tried and failed is what the ledger kept and others beat', () => {
  const R = ruled({ version: 1, switches: [], byId: {} });
  assert.equal(R.physics.mv, SW.swingLimit()); assert.ok(Math.abs(R.physics.mv - 59.5) < 0.2); assert.equal(R.physics.T, SW.T_ROOM);
  assert.deepEqual(R.tried, [], 'nothing made up when the ledger has none');
  const T = ruled(Object.assign(switches([['a', 50, 0.6], ['b', 55, 0.7], ['g', 30, 0.2, true]]), { version: 2 }));
  assert.deepEqual(T.tried.map(a => [a.id, a.state]), [['b', 'beaten'], ['g', 'guess']]); assert.equal(T.season, 2);
});
