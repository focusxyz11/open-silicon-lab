// How much of the core is built from your designs (#670): the number in docs/CHIP.md stays true.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { coverageOfCore } from '../src/engines/core.js';
import { solutionOf, starterOf } from '../src/engines/design.js';

test('the core is mostly built from your designs, and the share follows the designs', () => {
  const C = coverageOfCore(solutionOf('alu'));
  assert.deepEqual(C.built.map(p => p.id), ['alu', 'regbit', 'select']);
  assert.equal(C.built[0].copies, 32); assert.equal(C.built[1].copies, 1024);
  assert.equal(C.builtTr, C.built.reduce((a, p) => a + p.tr, 0));
  assert.ok(C.share > 0.85 && C.share < 0.95, 'about nine tenths of the core\'s transistors (docs/CHIP.md says 90%): ' + C.share);
  assert.equal(Math.round(C.share * 100), 90);
  /* a slice that does not read counts for nothing, so the share falls */
  assert.ok(coverageOfCore(starterOf('alu')).share <= C.share);
});
