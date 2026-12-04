/* Machines that build machines (#865, src/engines/generations.js): a row of NAND gates builds a copy of itself from its
   description, the copy's copy and so on; how rich each is, the jobs it does, is computed, never drawn. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../src/engines/generations.js';

const J = id => G.JOBS.find(j => j.id === id);

test('the twelve jobs: different truth tables, in the order of the fewest gates each needs', () => {
  assert.equal(G.JOBS.length, 12);
  assert.equal(new Set(G.JOBS.map(j => j.f)).size, 12, 'no job twice');
  for (const j of G.JOBS) assert.ok(j.f > 0 && j.f < 255 && !Object.values(G.INPUTS).includes(j.f), j.id + ': a job no input already is');
  const n = G.JOBS.map(j => G.NANDS[j.id]);
  assert.deepEqual(n, n.slice().sort((a, b) => a - b), 'easiest first');
  assert.equal(J('xor').f, 0x3C); assert.equal(J('equ').f, 0xC3); assert.equal(J('par').f, 0x96); assert.equal(J('maj').f, 0xE8);
});

test('the fewest NAND gates each job needs is what a search over every circuit that small finds', () => {
  for (const j of G.JOBS) if (G.NANDS[j.id] <= 6) assert.equal(G.fewest(j.f, 6), G.NANDS[j.id], j.id);
  /* the parity of three: none of six does it, and eight do (two XORs of four gates each) */
  assert.equal(G.fewest(J('par').f, 6), null);
  const par = [[0, 1], [0, 3], [1, 3], [4, 5], [6, 2], [6, 7], [2, 7], [8, 9]];
  assert.equal(G.tables(par).at(-1), J('par').f);
  assert.equal(par.length, G.NANDS.par);
});

test('the first machine is a person\'s design: seven jobs on nine gates, fifteen spare', () => {
  assert.equal(G.FIRST.length, G.SIZE);
  assert.equal(G.richOf(G.FIRST), 7);
  const did = G.jobsOf(G.FIRST);
  assert.deepEqual(G.JOBS.filter((j, i) => did[i] >= 0).map(j => j.id).sort(), ['and', 'nand', 'nor', 'not', 'or', 'orn', 'xor']);
  assert.ok(did.every(k => k < 9), 'every job on its first nine gates');
  for (const [k, [x, y]] of G.FIRST.entries()) assert.ok(x < 3 + k && y < 3 + k, 'a gate reads only what comes before it');
});

test('building: without a mistake the child is its parent; with mistakes it reads only earlier things', () => {
  const r = () => 0.5;
  assert.deepEqual(G.build(G.FIRST, 0, r), G.FIRST);
  let s = 7; const rr = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const c = G.build(G.FIRST, 1, rr);
  for (const [k, [x, y]] of c.entries()) assert.ok(Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < 3 + k && y < 3 + k);
  assert.deepEqual(G.line(0, 1, 3).map(g => g.rich), Array(G.GENS + 1).fill(7), 'copied perfectly, every generation is the first');
});

test('the same hands give the same picture: seeded runs', () => {
  assert.deepEqual(G.line(0.03, 4, 2).map(g => g.rich), G.line(0.03, 4, 2).map(g => g.rich));
  const L = G.law(0.03, 4);
  assert.equal(L, G.law(0.03, 4), 'asked again, kept');
  assert.equal(L.runs.length, G.RUNS); assert.equal(L.richer + L.poorer + L.same, G.RUNS);
  assert.deepEqual(L.runs[0], L.one.map(g => g.rich), 'the run drawn whole is the first of the law');
  assert.ok(L.runs.every(x => x.length === G.GENS + 1 && x[0] === 7));
});

test('what the row shows: no test, poorer; a test and few mistakes, richer; too many mistakes, poorer even with a test', () => {
  const none = G.law(0.02, 1), tested = G.law(0.02, 8), flood = G.law(0.3, 8);
  assert.ok(none.poorer >= G.RUNS - 1 && none.mean < 5, 'copies with mistakes and no test lose what the person drew');
  assert.ok(tested.richer >= G.RUNS - 1 && tested.mean > 8, 'a test among eight copies builds machines richer than the first');
  assert.ok(flood.poorer > G.RUNS / 2 && flood.mean < tested.mean, 'three mistakes in ten: the test cannot hold it');
  assert.ok(G.law(0, 16).same === G.RUNS, 'no mistakes: nothing new, whatever the test');
});

test('the card\'s two hands: from no mistakes to three in ten, from one copy (no test) to sixteen', () => {
  assert.equal(G.errAt(0), 0); assert.equal(G.errAt(1), 0.3);
  assert.equal(G.chooseAt(0), 1); assert.equal(G.chooseAt(1), 16);
  assert.deepEqual(G.ERRS, G.ERRS.slice().sort((a, b) => a - b));
});
