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
  /* a job nobody checked from outside keeps the lab's own mark (found, not named: the exact-verdict job checks the
     ledger's designs every day, so a job named here once, parity, was checked on 9 December 2026, #1223) */
  const unchecked = CHECKABLE.find(j => !checkedBy(W, designOf(j).part.id) && !realityOf(W, designOf(j).part.id).differ.length);
  if (unchecked) assert.deepEqual(markOf(W, unchecked, { f: 'computed', by: 'design' }).rec, { f: 'computed', by: 'design' });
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

/* ---- your design at Exact (#879): sent through the ledger, checked by the port, the verdict read back ---- */
import { pieceOf, exactOf, pendingOf, designsOn } from '../src/engines/reality.js';
import { guard, ENTRY } from '../scripts/ledger-guard.mjs';
import { readFileSync } from 'node:fs';

test('a job\'s design is sent as its piece of the shared computer', () => {
  assert.deepEqual(Object.fromEntries(CHECKABLE.map(p => [p, pieceOf(p)])), { half: 'half', vote: 'safety', full: 'full', add2: 'adder2', seg: 'display', alu: 'slice', select: 'select', parity: 'check' });
  assert.equal(pieceOf('count'), 'timer');
  assert.equal(pieceOf('core'), null);
  assert.equal(pieceOf('nope'), null);
});

test('where a design stands at Exact is read from the ledger, never computed by a tool', () => {
  const W = settled();
  /* the lab's ALU slice: checked by Yosys, in the ledger since 1 December 2026 */
  const alu = exactOf(W, 'alu', solutionOf('alu'));
  assert.equal(alu.state, 'checked'); assert.equal(alu.lab, true); assert.equal(alu.entry.id, '2026-12-01-reality-alu');
  assert.equal(alu.part, designOf('alu').part.id);
  /* an AI's voter, sent to the ledger as a design and checked by the port from it (scripts/reality.mjs --ledger) */
  const fable = 'y = ~(~(a & b) & ~(c & (a | b)));', V = exactOf(W, 'vote', fable);
  assert.equal(V.state, 'checked'); assert.equal(V.lab, false);
  assert.equal(V.design.id, '2026-11-14-design-claude-fable-5-2-voter-from-inve-z688');
  assert.equal(V.entry.on, V.part); assert.equal(V.entry.tool, 'yosys'); assert.equal(V.entry.agrees, true);
  /* in the ledger with no verdict yet: waiting */
  const P = exactOf(W, 'parity', 'odd = a ^ b ^ c ^ d;');
  if (!realityOf(W, P.part).agree.length) { assert.equal(P.state, 'waiting'); assert.equal(P.design.id, '2026-11-12-design-parity-checker'); assert.equal(P.entry, null); }
  /* a right design nobody sent: open, the way to send it */
  const mine = exactOf(W, 'vote', 'y = (a & (b | c)) | (b & c);');
  assert.equal(mine.state, 'open'); assert.equal(mine.design, null); assert.equal(mine.entry, null); assert.equal(mine.piece, 'safety');
  /* a clock, the core, a design that does not read or is wrong */
  assert.equal(exactOf(W, 'count', solutionOf('count')).state, 'cannot');
  assert.equal(exactOf(W, 'core', '').state, 'cannot');
  assert.equal(exactOf(W, 'vote', 'y = a &&& b;').state, 'unread');
  assert.equal(exactOf(W, 'vote', 'y = a & b;').state, 'unread');
  assert.equal(exactOf(W, 'vote', '').state, 'unread');
  /* a disagreement on your design is shown, never hidden: it wins over an agreement */
  const no = { id: '2026-12-04-reality-vote-differs', kind: 'reality', on: mine.part, part: 'vote', code: 'y = (a & (b | c)) | (b & c);', tool: 'yosys', version: '0.69', agrees: false, lab: 4, outside: 4, delta: 1, by: 'Someone', made: 'person' };
  const W2 = settle(ledger().concat(no));
  const D = exactOf(W2, 'vote', no.code); assert.equal(D.state, 'differs'); assert.equal(D.entry.id, no.id);
});

test('the port finds the design entries with no verdict, once a part, and each would make a valid entry', () => {
  const W = settled(), todo = pendingOf(W);
  const seen = new Set();
  for (const d of todo) {
    assert.ok(checkable(d.p), d.id);
    assert.equal(W.byId[d.id].kind, 'design');
    assert.equal(d.on, partIdOf(d.p, d.code), d.id);
    assert.equal(realityOf(W, d.on).agree.length + realityOf(W, d.on).differ.length, 0, d.id + ' has no verdict');
    assert.ok(!seen.has(d.on), 'once a part'); seen.add(d.on);
    assert.ok(designsOn(W, d.p, d.on).some(e => e.id === d.id));
    /* the entry scripts/reality.mjs --ledger writes for it, with a made-up result: the ledger takes it, and so does CI's guard */
    const id = '2026-12-04-reality-' + d.p + '-' + d.on.slice(2);
    assert.match(id, ENTRY);
    const e = { id, kind: 'reality', on: d.on, part: d.p, code: d.code, tool: 'yosys', version: '0.69+9', agrees: true, lab: 3, outside: 3, delta: 1, by: 'Reality Port', github: 'focusxyz11', made: 'program', ai: 'Run by scripts/reality.mjs; a test.', words: 'Checks the design entry ' + d.id + '.' };
    assert.ok(checkEntry(e, W).ok, id + ': ' + checkEntry(e, W).reason);
    const g = guard({ changes: [{ status: 'A', path: 'community/ledger/' + id + '.json', from: null }], author: 'focusxyz11', opened: '2026-12-04T08:00:00Z', entry: e });
    assert.ok(g.ok, id + ': ' + g.why);
  }
  /* a design checked already is not asked again; the lab's own answers (no design entry) are CI's, not the ledger's */
  assert.ok(!todo.some(d => d.id === '2026-11-14-design-claude-fable-5-2-voter-from-inve-z688'));
  assert.ok(!todo.some(d => !W.byId[d.id] || W.byId[d.id].kind !== 'design'));
  /* a clocked design is never asked */
  assert.ok(!todo.some(d => ['count', 'regbit'].includes(d.p)));
});

test('the studio shows Exact from the ledger: its words, and no tool in the page', () => {
  const src = readFileSync(new URL('../src/v2/studio/exact.js', import.meta.url), 'utf8');
  assert.match(src, /exactOf/);
  assert.doesNotMatch(src, /yowasp|runYosys|from '[^']*scripts\//i, 'the page never runs the tool');
  for (const s of ['checked', 'differs', 'waiting', 'drafted', 'open', 'lab', 'cannot', 'unread']) assert.ok(EN['sd.x.state.' + s], s);
  for (const s of ['agrees', 'differs', 'waiting', 'drafted', 'open', 'lab', 'cannot', 'unread', 'cells', 'cellsAria', 'cellsNote', 'labWho', 'recorded', 'send', 'k']) assert.ok(EN['sd.x.' + s], s);
});

/* #969: a design's part has one home, lineage.js designParts; partIdOf (the commons, the port, the ledger's outside checks)
   asks it, and the studio's record (chiprecord.js partsOf) names your design by it. The same design gets the same id by
   every route: the designs the site makes (each job's starter and the lab's own answer) and every design in the ledger */
import { designParts } from '../src/engines/lineage.js';
import { partsOf } from '../src/engines/chiprecord.js';
import { starterOf } from '../src/engines/design.js';
import { NEEDS } from '../src/data/build.js';

test('a design\'s part id has one home: the commons, the port and the studio give the same design the same id', () => {
  const W = settled(), seen = [];
  const same = (p, code, what) => {
    const id = partIdOf(p, code), home = designParts({ p, code }).design;
    assert.ok(home && /^p-[0-9a-f]{12}$/.test(home.id), what);
    if (!checkable(p)) { assert.equal(id, null, what + ': no outside tool checks ' + p); return; }
    if (build({ p, code }).errs.length) { assert.equal(id, null, what + ': does not read'); return; }
    assert.equal(id, home.id, what); seen.push(id);
  };
  for (const p of PROJECTS) { same(p, starterOf(p), p + ' starter'); same(p, solutionOf(p), p + ' answer'); }
  /* the studio's record: your design's part is the one the commons and the port name */
  for (const p of CHECKABLE) assert.equal(partsOf(null, { p, code: solutionOf(p) }).design.id, partIdOf(p, solutionOf(p)), p + ' in the record');
  /* the ledger: every design on a piece of logic, and every verdict's part, found from the one home */
  const designs = W.entries.filter(e => e.ok && e.kind === 'design'), verdicts = W.entries.filter(e => e.ok && e.kind === 'reality');
  for (const e of designs) { const N = NEEDS.find(x => x.id === e.piece && x.engine === 'logic'); if (N) same(N.project, e.code, e.id); }
  for (const e of verdicts) { same(e.part, e.code, e.id); assert.equal(designParts({ p: e.part, code: e.code }).design.id, e.on, e.id + ' is found'); }
  assert.ok(verdicts.length >= 1 && seen.length >= CHECKABLE.length, 'the routes were compared on real designs');
  /* who made it never moves the id */
  assert.equal(designParts({ p: 'vote', code: solutionOf('vote') }, { by: 'Someone', made: 'ai' }).design.id, partIdOf('vote', solutionOf('vote')));
});
