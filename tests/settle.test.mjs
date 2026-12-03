// Settle (src/engines/settle.js, #803): coupled spins that settle store memories and recall them (Hopfield 1982), on
// the shared machinery of src/engines/together.js. Seeded and reproducible. The check against something known: with
// everyone wired to everyone and little noise, recall collapses near 0.14 patterns per spin (Amit, Gutfreund and
// Sompolinsky 1985; Hopfield 1982 estimated about 0.15 from his simulations).
//
// What the model finds (seed 1, follow 10, a tenth of the cue flipped, 20 sweeps, 100 histories, "collapse" = the
// first count of patterns at which fewer than half of the histories end with an overlap of 0.9 or more):
//   100 spins: 18 patterns, 0.180 per spin     144 spins: 24, 0.167     256 spins: 40, 0.156
//   400 spins: 63 patterns, 0.158 per spin     576 spins: 83, 0.144
// It falls towards 0.14 as the spins grow: small networks hold a little more than the large-network limit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as S from '../src/engines/settle.js';
import * as T from '../src/engines/together.js';

test('seeded and reproducible: no Math.random, and it leans only on together.js', () => {
  const o = { n: 100, patterns: 10, follow: 4 };
  const a = S.history(o, 7), b = S.history(o, 7), c = S.history(o, 8);
  assert.deepEqual(Array.from(a.m), Array.from(b.m));
  assert.notDeepEqual(Array.from(a.m), Array.from(c.m));
  assert.deepEqual(Array.from(S.history(o, 3).m), Array.from(T.run(S.model(o), 3).m), 'a history is together.run of the model');
  const f1 = S.recall(o, { k: 10, seed: 2 }), f2 = S.recall(o, { k: 10, seed: 2 });
  assert.deepEqual(f1.runs.map(h => Array.from(h.m)), f2.runs.map(h => Array.from(h.m)));
  const src = readFileSync(new URL('../src/engines/settle.js', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!/Math\.random/.test(src), 'no Math.random');
  const imports = src.match(/^import .* from '(.*)';$/gm) || [];
  assert.ok(imports.length && imports.every(l => l.includes("'./together.js'")), 'imports only together.js');
});

test('the quick field (from the patterns\' overlaps) is the couplings\' field, value for value', () => {
  for (const o of [{ n: 64, patterns: 6, follow: 2 }, { n: 100, patterns: 15, follow: 10, flip: 0.3 }, { n: 49, patterns: 9, follow: 0.6 }])
    for (let seed = 1; seed <= 4; seed++)
      assert.deepEqual(Array.from(S.history(o, seed).m), Array.from(S.history(o, seed, { slow: true }).m), JSON.stringify(o) + ' seed ' + seed);
});

test('the dials are filled in and held to their ranges', () => {
  const d = S.dialsOf();
  assert.equal(d.n, S.DIALS.n.def); assert.equal(d.hears, d.n - 1, 'everyone hears everyone by default');
  assert.equal(d.wiring, 'all'); assert.equal(d.follow, S.DIALS.follow.def);
  const e = S.dialsOf({ n: 5, hears: 999, wiring: 'nowhere', follow: -3, patterns: 0, flip: 2 });
  assert.equal(e.n, S.DIALS.n.min); assert.equal(e.hears, e.n - 1); assert.equal(e.wiring, 'all');
  assert.equal(e.follow, S.DIALS.follow.min); assert.equal(e.patterns, 1); assert.equal(e.flip, S.DIALS.flip.max);
});

test('who hears whom: everyone, a random few, or the nearest on the grid', () => {
  const n = 100, side = S.sideOf(n);
  const full = S.neighbours({ n });
  assert.equal(full.length, n * (n - 1));
  for (let i = 0; i < n; i++) { const set = new Set(full.slice(i * (n - 1), (i + 1) * (n - 1))); assert.equal(set.size, n - 1); assert.ok(!set.has(i)); }
  for (const wiring of ['all', 'near']) {
    const hears = 8, nb = S.neighbours({ n, wiring, hears }, 3);
    assert.equal(nb.length, n * hears);
    for (let i = 0; i < n; i++) {
      const mine = Array.from(nb.slice(i * hears, (i + 1) * hears));
      assert.equal(new Set(mine).size, hears, 'no one twice'); assert.ok(!mine.includes(i), 'not itself');
      if (wiring === 'near') for (const j of mine) {
        let dx = Math.abs(i % side - j % side), dy = Math.abs(((i / side) | 0) - ((j / side) | 0));
        dx = Math.min(dx, side - dx); dy = Math.min(dy, side - dy);
        assert.ok(dx <= 1 && dy <= 1, 'the eight round it');
      }
    }
  }
  assert.deepEqual(Array.from(S.neighbours({ n, hears: 8 }, 5)), Array.from(S.neighbours({ n, hears: 8 }, 5)));
});

test('the patterns are drawn one after another: storing more never changes the first ones', () => {
  const a = S.patternsOf(50, 3, 9), b = S.patternsOf(50, 7, 9);
  assert.deepEqual(Array.from(a), Array.from(b.slice(0, 150)));
  assert.ok(Array.from(b).every(v => v === 1 || v === -1));
});

test('few patterns and little noise: every history recalls, from a damaged cue', () => {
  const f = S.recall({ n: 144, patterns: 5, follow: 10, flip: 0.2 });
  assert.equal(f.runs.length, T.HISTORIES);
  assert.equal(f.recalled, 100);
  assert.ok(f.median[0] < 0.7, 'the cue starts damaged (a fifth flipped: overlap near 0.6)');
  assert.equal(f.median[S.PERIODS], 1, 'and settles back to the stored pattern');
});

test('too much noise: the spins do not follow one another, and nothing is recalled', () => {
  const f = S.recall({ n: 144, patterns: 1, follow: 0.5, flip: 0 }, { k: 20 });
  assert.equal(f.recalled, 0);
  assert.ok(Math.abs(f.median[S.PERIODS]) < 0.3, 'the memory melts, as a magnet does above its Curie point');
});

test('capacity: with everyone wired and little noise, recall collapses near 0.14 patterns per spin', () => {
  const at400 = S.collapse({ n: 400, follow: 10 }, { from: 48 });
  const at576 = S.collapse({ n: 576, follow: 10 }, { from: 69 });
  assert.equal(at400.P, 63); assert.equal(at576.P, 83);          // the figures stated at the top
  assert.ok(at400.load > 0.13 && at400.load < 0.17, 'at 400 spins: ' + at400.load);
  assert.ok(at576.load > 0.13 && at576.load < 0.16, 'at 576 spins: ' + at576.load);
  assert.ok(at576.load < at400.load, 'nearer 0.14 with more spins');
  const counts = at400.counts.map(c => c.got);
  assert.ok(counts[0] >= 85 && counts.at(-1) < 50, 'from most histories recalling to fewer than half');
});

test('the challenge: 90 of 100 histories recall; neighbours-only wiring costs patterns', () => {
  const full = S.capacity({ n: 144 });
  assert.equal(full.held, 16); assert.ok(full.counts.slice(0, -1).every(c => c >= 90) && full.counts.at(-1) < 90);
  const near = S.capacity({ n: 144, wiring: 'near', hears: 8 });
  const wide = S.capacity({ n: 144, wiring: 'near', hears: 48 });
  assert.ok(near.held >= 1 && near.held < wide.held && wide.held < full.held,
    `eight neighbours ${near.held}, forty-eight ${wide.held}, everyone ${full.held}`);
});
