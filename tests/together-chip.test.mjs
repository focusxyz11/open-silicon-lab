/* Together at the chip (#1057, src/engines/together-chip.js): one job (the density task) split over many cores, judged
   by time x energy at the same answer. Seeded and pure; the split is exact (its halos give the one core's ring), the
   costs are the carry's chip and marked guesses, and the judge is honest both ways: a small job split over many cores
   does not pay, a large one split with deep halos and rare checks beats the field's best. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as T from '../src/engines/together-chip.js';
import { run, fanSeed, HISTORIES } from '../src/engines/together.js';
import { carry, stackOf } from '../src/engines/path.js';

test('the dials are held to their ranges, the job stays odd, and the core is the carry\'s chip', () => {
  assert.deepEqual(T.dialsOf({}), { cores: 8, share: 'halo', depth: 1, check: 1, n: 599 });
  assert.equal(T.dialsOf({ n: 150 }).n % 2, 1);
  assert.equal(T.dialsOf({ cores: 999, depth: 0, share: 'nope' }).cores, 64);
  assert.equal(T.dialsOf({ depth: 0 }).depth, 1);
  assert.equal(T.dialsOf({ share: 'nope' }).share, 'halo');
  const h = carry(stackOf()).rungs.chip.hands, c = T.chipOf();
  assert.deepEqual(c, { clock: h.clock, cpi: h.cpi, energy: h.energy, area: h.area }, 'today\'s stack\'s chip');
  assert.equal(T.chipOf({ chip: { clock: 1e9, cpi: 1, energy: 1e-12, area: 0.05 } }).clock, 1e9, 'your chip, when given');
});

test('seeded, no Math.random, on the shared engine; every guess is in the registry, in its range, and a part names it', () => {
  const o = { n: 149, cores: 4, depth: 2, check: 2 };
  assert.deepEqual(T.history(o, 7), T.history(o, 7));
  const src = readFileSync(new URL('../src/engines/together-chip.js', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!/Math\.random/.test(src), 'no Math.random');
  assert.ok(/from '\.\/together\.js'/.test(src), 'on the shared engine');
  for (const [id, g] of Object.entries(T.GUESSES)) {
    assert.equal(g.status, 'guess'); assert.equal(g.f, 'idea'); assert.equal(g.by, 'together-chip');
    assert.equal(typeof T[g.at], 'number', id + ': ' + g.at + ' is an export');
    assert.ok(g.range[0] < g.range[1] && T[g.at] >= g.range[0] && T[g.at] <= g.range[1], id + ': in its range');
    assert.ok(Object.values(T.PARTS).some(l => l.includes(id)), id + ': a part leans on it');
  }
  for (const l of Object.values(T.PARTS)) for (const id of l) assert.ok(T.GUESSES[id], id + ' is in the registry');
});

test('the split is exact: cell by cell, halos give the one core\'s ring, answer and rounds; stale halos may not', () => {
  for (const o of [{ n: 99, cores: 4, depth: 1, check: 1 }, { n: 99, cores: 7, depth: 5, check: 3 }, { n: 49, cores: 16, depth: 8, check: 2 }]) {
    for (let i = 0; i < 6; i++) {
      const seed = fanSeed(1, i), m = run(T.model(o), seed), h = T.history(o, seed), a = T.answerOf(o.n, seed, o.depth * o.check);
      assert.equal(m.answer, a.answer, JSON.stringify(o) + ' seed ' + seed); assert.equal(m.rounds, a.rounds);
      assert.equal(h.answer, a.answer); assert.equal(h.rounds, a.rounds); assert.ok(h.same);
    }
  }
  const stale = T.cost({ n: 149, cores: 8, depth: 1, check: 4, share: 'stale' });
  assert.ok(stale.same < HISTORIES, 'a window-old edge changes some answers: ' + stale.same);
  assert.equal(T.judge({ n: 149, cores: 8, depth: 1, check: 4, share: 'stale' }).verdict, 'wrong');
});

test('the costs add up and move the right way: one core runs no sync, idle or reduction; deeper halos recompute more', () => {
  const one = T.history({ n: 149, cores: 1 }, 3);
  assert.equal(one.parts.energy.sync, 0); assert.equal(one.parts.energy.idle, 0); assert.equal(one.parts.time.sync, 0);
  for (const h of [one, T.history({ n: 149, cores: 8, depth: 4, check: 2, share: 'shared' }, 3)]) {
    const s = o => Object.values(o).reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(s(h.parts.time) - h.time) <= 1e-12 * h.time); assert.ok(Math.abs(s(h.parts.energy) - h.energy) <= 1e-12 * h.energy);
  }
  /* on the same rounds, a deeper halo does more work (its recomputed edge) in fewer exchanges */
  const a = T.history({ n: 599, cores: 16, depth: 1, check: 8 }, 3), b = T.history({ n: 599, cores: 16, depth: 8, check: 1 }, 3);
  assert.equal(a.rounds, b.rounds);
  assert.ok(b.parts.energy.compute > a.parts.energy.compute && b.parts.energy.sync < a.parts.energy.sync);
});

test('a split that does not pay: a small job over sixteen cores waits on its messages, worse than one core', () => {
  const j = T.judge({ n: 49, cores: 16, share: 'halo', depth: 1, check: 1 });
  assert.equal(j.k, HISTORIES); assert.equal(j.same, HISTORIES, 'the same answers');
  assert.equal(j.verdict, 'loses'); assert.equal(j.credited, false);
  assert.ok(j.product > 10 * j.one, 'time x energy ' + (j.product / j.one).toFixed(1) + ' times one core\'s');
  assert.ok(j.parts.energy.idle > j.parts.energy.compute, 'the cores mostly wait');
  assert.equal(j.field.cores, 1, 'at this size the field\'s best is not to split');
  /* credit is also against your own best (#755): a worse best of your own is beaten, though the split still loses */
  const own = T.judge({ n: 49, cores: 16 }, { own: j.product * 2 });
  assert.equal(own.verdict, 'loses'); assert.ok(own.beatsOwn && own.credited && !own.beatsField);
});

test('a split that pays: a large job over 32 cores, deep halos and rare checks, beats the field\'s best', () => {
  const f = T.field(599);
  assert.ok(f.cores > 1, 'the field splits a large job (' + f.cores + ' cores)');
  const textbook = T.judge({ n: 599, cores: 32, share: 'halo', depth: 1, check: 1 });
  assert.equal(textbook.credited, false, 'the textbook at 32 cores is no better than the field: ' + textbook.verdict);
  const j = T.judge({ n: 599, cores: 32, share: 'halo', depth: 4, check: 16 });
  assert.equal(j.same, HISTORIES); assert.equal(j.verdict, 'beats'); assert.ok(j.credited && j.beatsField);
  assert.ok(j.product < f.product / 2, 'under half the field\'s time x energy: ' + (j.product / f.product).toFixed(2));
  assert.ok(j.product < j.one / 4, 'and under a quarter of one core\'s');
  /* your own best is a bar too, and a result no better than it is credited only for beating the field */
  const again = T.judge({ n: 599, cores: 32, share: 'halo', depth: 4, check: 16 }, { own: j.product });
  assert.equal(again.beatsOwn, false); assert.equal(again.credited, true);
});
