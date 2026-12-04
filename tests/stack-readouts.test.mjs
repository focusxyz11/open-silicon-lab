// Your stack shows no digits its marks cannot back (#896, docs/PATH.md "What a readout shows"): on a rung whose mark is
// below Computed, a readout is its ratio to today's computer in two figures, with today's own value once, rough (one
// significant figure); the switch (Computed) and the atom (Real numbers) keep their figures; the carry keeps the engine's
// exact values. src/v2/stack/model.js see, bound; the faces' rows through src/v2/stack/faces.js figsOf.
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { carry, see, bound, two, roughOf, roughMark, measure, X0, RUNGS, EXAMPLE, A } from '../src/v2/stack/model.js';
import { figsOf, fidOf } from '../src/v2/stack/faces.js';
import { readWords } from '../scripts/words.mjs';
import { useTexts } from '../src/core/i18n.js';

useTexts(readWords());
/* the significant figures a written number shows: digits after any leading zeros, trailing zeros of a whole number left out */
const sig = s => { const m = String(s).replace(/,/g, '').match(/\d+(\.\d+)?/); if (!m) return 0; const d = m[0].replace('.', '').replace(/^0+/, ''); return m[1] ? d.length : d.replace(/0+$/, '').length; };
const STACKS = [EXAMPLE, Object.assign({}, EXAMPLE, { V: 0.5 }), Object.assign({}, EXAMPLE, { V: 0.9, bits: 4, regs: 8, stages: 5, resist: 'dry', dose: 20 })];

test('a rung below Computed shows ratios to today\'s computer in two figures, today\'s value once and rough', () => {
  for (const F of STACKS) {
    const R = carry(F, A.TODAY, 'any'), V = see(R), E = see(R, true);
    for (const r of RUNGS) {
      const rough = roughMark(V.fid[r]);
      assert.equal(rough, !['atom', 'switch'].includes(r), r + ': the atom and the switch are the only rungs at Computed or above');
      V.fig[r].forEach((row, k) => {
        if (!rough) { assert.deepEqual(row.slice(), E.fig[r][k].slice(), r + ': its figures kept'); return; }
        if (E.fig[r][k].raw == null) { assert.equal(row[1], E.fig[r][k][1], r + ' ' + row[0] + ': a chance or a word, as it was'); return; }
        assert.match(row[1], /^×/, r + ' ' + row[0] + ': a ratio');
        assert.ok(sig(row[1]) <= 2, r + ' ' + row[0] + ': two figures at most: ' + row[1]);
        assert.ok(row.today && sig(row.today) <= 1, r + ' ' + row[0] + ': today\'s value rough: ' + row.today);
        const x0 = see(X0, true).fig[r].find(x => x.id === row.id);
        assert.ok(Math.abs(row.ratio - E.fig[r][k].raw / x0.raw) < 1e-12, r + ' ' + row[0] + ': the ratio is the engine\'s values\' own');
      });
    }
    /* the carry is untouched: the view bounds only what it shows */
    assert.deepEqual(R, carry(F, A.TODAY, 'any'));
  }
});

test('the faces bound the same way, but what the fab\'s engines compute keeps its figures', () => {
  const R = carry(STACKS[2], A.TODAY, 'any');
  for (const face of ['design', 'make']) for (const r of RUNGS) for (const k of [0, 1, 2]) {
    const rows = figsOf(R, r, face, k), keep = !roughMark(fidOf(R, r, face)) || !roughMark(R.rungs[r].fid);
    for (const row of rows) {
      if (keep || !row.rough) continue;
      assert.ok(/^×/.test(row[1]) ? sig(row[1]) <= 2 && sig(row.today) <= 1 : sig(row[1]) <= 1, face + ' ' + r + ' ' + row[0] + ': ' + row[1]);
    }
    if (face === 'make' && ['switch', 'gate', 'chip'].includes(r)) assert.ok(rows.every(x => !x.rough), r + ' as made: the fab\'s engines\' figures kept');
  }
});

test('two figures, one figure, and a measure today\'s computer has not', () => {
  assert.equal(two(1), '1.0'); assert.equal(two(0.8149), '0.81'); assert.equal(two(2.84), '2.8'); assert.equal(two(281), '280'); assert.equal(two(0), '0');
  assert.match(two(1e-6), /^10/); assert.match(two(3e5), /^10/);
  assert.equal(roughOf(7.309e8, v => (v / 1e6).toFixed(0) + ' MHz'), '700 MHz');
  assert.equal(roughOf(1.46, v => '$' + v.toFixed(2)), '$1');
  const row = measure('x.y', 'a', 3.1416, v => v.toFixed(4));
  const [lone] = bound([row], []); assert.ok(lone.rough && !lone.today && sig(lone[1]) <= 1, 'shown rough itself: ' + lone[1]);
  const [r2] = bound([row], [measure('x.y', 'a', 2, v => v.toFixed(4))]); assert.equal(r2[1], '×1.6'); assert.equal(r2.today, '2');
});
