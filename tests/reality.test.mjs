// The Reality Port, first step (#666, src/engines/reality.js): a design of the bench checked by a tool from outside the
// lab, and the difference brought back as a ledger entry. The tool itself (Yosys, scripts/reality.mjs) never runs here: CI
// has no network and the replay never runs the tool again. What runs is the pure part: the reference written from the
// truth table, the reading of what Yosys printed (fixtures below, saved from a real run), the comparison, and the entry.
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHECKABLE, checkable, referenceOf, cellsOf, cellTypesOf, provedOf, compare, designOf, partIdOf, realityOf, checkedBy, markOf } from '../src/engines/reality.js';
import { build, solutionOf, PROJECTS } from '../src/engines/design.js';
import { partOf } from '../src/engines/lineage.js';
import { settle, settled, checkEntry, ledger } from '../src/engines/ledger.js';
import { readWords } from '../scripts/words.mjs';

const EN = readWords();

/* real output of Yosys 0.70+188 (@yowasp/yosys 0.71.188-dev.1267), saved on 1 December 2026 from scripts/reality.mjs: the
   lab's ALU slice after `synth -top alu; stat` */
const STAT_ALU = `
3. Printing statistics.

=== alu ===

        +----------Local Count, excluding submodules.
        |
       21 wires
       21 wire bits
        8 public wires
        8 public wire bits
        8 ports
        8 port bits
       15 cells
        3   $_AND_
        6   $_NAND_
        1   $_NOR_
        2   $_OR_
        1   $_XNOR_
        2   $_XOR_
`;
/* real output of the same run's proofs: the lab's half adder (it holds) and a wrong one, carry = a | b (it does not) */
const SAT_OK = 'Solving problem with 114 variables and 302 clauses..\nSAT proof finished - no model found: SUCCESS!\n';
const SAT_FAIL = 'Import show expression: \\gold_carry\nSAT proof finished - model found: FAIL!\n  \\gate_carry                0         0             0\n  \\gold_carry                1         1             1\n';
/* NOT real output: the form older Yosys releases (before 0.4x) print, written by hand to keep both forms read */
const STAT_OLD = '=== half ===\n\n   Number of wires:                  4\n   Number of cells:                  2\n     $_AND_                          1\n     $_XOR_                          1\n';

test('the jobs an outside tool can check: a truth table and no clock, never the core', () => {
  assert.deepEqual(CHECKABLE, ['half', 'vote', 'full', 'add2', 'seg', 'alu', 'select', 'parity']);
  for (const p of ['core', 'regbit', 'count', 'free', 'nope', null]) assert.equal(checkable(p), false, String(p));
  assert.ok(CHECKABLE.every(p => PROJECTS.includes(p)));
});

test('the reference is the truth table alone, and the lab reads it as the job', () => {
  for (const p of CHECKABLE) {
    const B = build({ p, code: solutionOf(p) }), ref = referenceOf(B.rows.map(r => ({ v: r.v, e: r.e })), B.ins, B.outs);
    assert.match(ref, /^module reference \(/, p);
    assert.ok(ref.trim().endsWith('endmodule'), p);
    B.ins.forEach(i => assert.ok(ref.includes('input  wire ' + i), p + ' ' + i));
    /* its assigns, in the lab's own language (the same operators), do the job on every input: the reference is right */
    const body = ref.split('\n').filter(l => l.startsWith('  assign ')).map(l => l.replace(/^  assign /, '').replace(/;$/, ';')).join('\n');
    const R = build({ p, code: body });
    assert.deepEqual(R.errs, [], p + ': the reference reads');
    assert.ok(R.ok, p + ': the reference does the job');
  }
  const H = build({ p: 'half', code: solutionOf('half') });
  assert.match(referenceOf(H.rows, H.ins, H.outs), /assign carry = \(a & b\);/);
  /* not the whole table: no reference */
  assert.equal(referenceOf(H.rows.slice(1), H.ins, H.outs), '');
  assert.equal(referenceOf(H.rows.slice(1).concat(H.rows[1]), H.ins, H.outs), '', 'a row twice and one missing');
  assert.equal(referenceOf(null, H.ins, H.outs), '');
});

test('what Yosys printed: its cells, by type, and whether the proof held', () => {
  assert.equal(cellsOf(STAT_ALU), 15);
  assert.equal(cellsOf(STAT_OLD), 2);
  assert.equal(cellsOf('nothing here'), null);
  const T = cellTypesOf(STAT_ALU);
  assert.deepEqual(T, { $_AND_: 3, $_NAND_: 6, $_NOR_: 1, $_OR_: 2, $_XNOR_: 1, $_XOR_: 2 });
  assert.equal(Object.values(T).reduce((a, b) => a + b, 0), 15);
  assert.deepEqual(cellTypesOf(STAT_OLD), { $_AND_: 1, $_XOR_: 1 });
  assert.equal(provedOf(SAT_OK), true);
  assert.equal(provedOf(SAT_FAIL), false);
  assert.equal(provedOf('ERROR: no model'), null);
});

test('the comparison: only a difference in function is a disagreement; size is a ratio', () => {
  const same = compare({ tool: 'yosys', version: '0.70+188', part: 'half', labRight: true, outsideRight: true, lab: 2, outside: 2 });
  assert.deepEqual(same, { tool: 'yosys', version: '0.70+188', part: 'half', agrees: true, lab: 2, outside: 2, delta: 1 });
  /* the ALU slice: Yosys's library has more kinds of gate, so fewer cells; still agrees */
  const alu = compare({ tool: 'yosys', version: '0.70+188', part: 'alu', labRight: true, outsideRight: true, lab: 22, outside: 15 });
  assert.equal(alu.agrees, true); assert.equal(alu.delta, 0.68);
  /* unequal in function: a disagreement, whatever the sizes */
  assert.equal(compare({ tool: 'yosys', version: 'x', part: 'half', labRight: true, outsideRight: false, lab: 2, outside: 2 }).agrees, false);
  /* both say wrong: they agree (on the verdict) */
  assert.equal(compare({ tool: 'yosys', version: 'x', part: 'half', labRight: false, outsideRight: false, lab: 2, outside: 2 }).agrees, true);
  assert.equal(compare({ tool: 'yosys', version: 'x', part: 'half', labRight: true, outsideRight: true, lab: 0, outside: 2 }).delta, null);
});

test('the design a check is about, and its part', () => {
  const D = designOf('half');
  assert.equal(D.code, solutionOf('half'));
  assert.equal(D.part.id, partOf({ kind: 'design', of: { p: 'half', code: solutionOf('half') } }).id);
  assert.equal(partIdOf('half', solutionOf('half')), D.part.id);
  /* the ALU's part is the slice the core copies */
  assert.equal(designOf('alu').part.kind, 'slice');
  assert.equal(designOf('core'), null);
  assert.equal(partIdOf('half', 'sum = a ^^ b;'), null);
});

/* an entry as scripts/reality.mjs writes it; its version is made up (not the real run's 0.70+188), so the ledger's real
   full-adder entry never makes it 'same' */
const entry = (over = {}) => Object.assign({ id: '2026-12-02-reality-test', kind: 'reality', on: designOf('full').part.id, part: 'full', code: solutionOf('full'), tool: 'yosys', version: '0.69+1',
  agrees: true, lab: 5, outside: 5, delta: 1, by: 'Reality Port', made: 'program', ai: 'Run by scripts/reality.mjs; a test.', words: 'A test entry.' }, over);

test('the ledger keeps a check from outside by its shape, and never runs the tool', () => {
  const W = settled();
  assert.ok(checkEntry(entry(), W).ok);
  const bad = [
    [{ part: 'count' }, 'reality'], [{ part: 'core' }, 'reality'], [{ tool: 'vivado' }, 'reality'], [{ version: '' }, 'reality'], [{ version: 'a b' }, 'reality'],
    [{ agrees: 'yes' }, 'reality'], [{ lab: 0, delta: 0 }, 'reality'], [{ lab: 5.5 }, 'reality'], [{ outside: -1 }, 'reality'], [{ delta: 2 }, 'reality'], [{ delta: NaN }, 'reality'],
    [{ code: 5 }, 'reality'], [{ on: designOf('half').part.id }, 'realityOn'], [{ code: 'sum = a ^ b ^ cin;\ncout = (a & b) | (cin & (a ^ b));' }, 'realityOn'],
    [{ on: undefined }, 'realityOn'], [{ words: 'see https://x.y' }, 'words'], [{ made: 'program', ai: '' }, 'sayAI'], [{ q: 'what?' }, 'fields']
  ];
  for (const [o, why] of bad) assert.equal(checkEntry(entry(o), W).reason, why, JSON.stringify(o));
  /* every refusal has its words, and every standing too */
  for (const k of ['reality', 'realityOn']) assert.ok(EN['ledger.no.' + k], k);
  for (const k of ['agrees', 'differs']) assert.ok(EN['ledger.state.' + k], k);
  for (const k of ['ledger.kind.reality', 'ledger.rec.reality', 'ledger.rec.realityNot', 'fid.checked.reality', 'fid.disagree.line', 'fid.tool.yosys']) assert.ok(EN[k], k);
  /* the same tool and version on the same part once */
  const W2 = settle(ledger().concat(entry()));
  assert.equal(W2.byId['2026-12-02-reality-test'].state, 'agrees');
  assert.equal(checkEntry(entry({ id: '2026-12-03-reality-again' }), W2).reason, 'same');
  assert.ok(checkEntry(entry({ id: '2026-12-03-reality-again', version: '0.71' }), W2).ok, 'another version may say it again');
});

test('the half adder is checked by Yosys in the ledger, and a disagreement is never hidden', () => {
  const W = settled(), half = designOf('half').part.id;
  const kept = W.entries.filter(e => e.kind === 'reality');
  assert.ok(kept.length >= 1, 'a reality entry in the ledger');
  for (const e of kept) { assert.ok(checkable(e.part)); assert.equal(e.on, partIdOf(e.part, e.code)); assert.ok(e.ai.trim()); }
  const by = checkedBy(W, half);
  assert.ok(by && by.tool === 'yosys' && by.agrees, 'the lab\'s half adder is checked');
  const M = markOf(W, 'half', { f: 'computed', by: 'design' });
  assert.equal(M.rec.f, 'checked'); assert.equal(M.rec.reality.id, by.id); assert.equal(M.differ, null);
  /* a job nobody checked from outside keeps the lab's own mark */
  assert.deepEqual(markOf(W, 'parity', { f: 'computed', by: 'design' }).rec, { f: 'computed', by: 'design' });
  assert.deepEqual(markOf(W, 'count', { f: 'computed', by: 'design' }).rec, { f: 'computed', by: 'design' });
  /* one tool that disagrees, and the design is not checked: the disagreement is shown beside the lab's own mark */
  const no = { id: '2026-12-02-reality-half-differs', kind: 'reality', on: half, part: 'half', code: solutionOf('half'), tool: 'yosys', version: '0.71', agrees: false, lab: 2, outside: 3, delta: 1.5, by: 'Someone', made: 'person' };
  const W2 = settle(ledger().concat(no));
  assert.equal(W2.byId[no.id].state, 'differs');
  assert.equal(checkedBy(W2, half), null);
  assert.equal(realityOf(W2, half).differ.length, 1);
  const M2 = markOf(W2, 'half', { f: 'computed', by: 'design' });
  assert.equal(M2.rec.f, 'computed'); assert.equal(M2.differ.id, no.id);
});
