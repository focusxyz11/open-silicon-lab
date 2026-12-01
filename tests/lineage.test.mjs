/* Lineage (#665, src/engines/lineage.js, docs/CHIP.md "Lineage"): every part has an id, what it was made from, and the
   evidence about it. One change, every view: change your switch, and every carried figure that comes from it changes
   and names the new switch's id. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/engines/lineage.js';
import * as R from '../src/engines/chiprecord.js';
import * as P from '../src/engines/path.js';
import { solutionOf, starterOf } from '../src/engines/design.js';
import { checkEntry, settle, draft, society, builtOn, evidenceOn } from '../src/engines/ledger.js';
import { PART as GUARD_PART, ENTRY as GUARD_ENTRY } from '../scripts/ledger-guard.mjs';
import { readWords } from '../scripts/words.mjs';

const EN = readWords();

test('a part\'s id is a hash of its content alone: kind, what it is and what it was made from, never who made it', () => {
  const a = L.partOf({ kind: 'switch', of: { mat: 'si' } });
  assert.match(a.id, L.PART); assert.ok(L.isPart(a.id));
  assert.equal(L.partOf({ kind: 'switch', of: 'si/fin/therm' }).id, a.id, 'a spec and its short word are one switch');
  assert.equal(L.partOf({ kind: 'switch', of: { mat: 'si', shape: 'fin', mech: 'therm', V: 0.7 } }).id, a.id, 'fine settings beyond the switch do not count');
  assert.notEqual(L.partOf({ kind: 'switch', of: { mat: 'gan' } }).id, a.id);
  assert.equal(L.partOf({ kind: 'switch', of: 'si/fin/therm', by: 'Ada', made: 'person' }).id, a.id, 'whoever made it');
  assert.equal(L.idOf('chip', { b: 1, a: { d: 2, c: 3 } }), L.idOf('chip', { a: { c: 3, d: 2 }, b: 1 }), 'keys in any order');
  assert.equal(L.idOf('chip', null, ['p-000000000002', 'p-000000000001']), L.idOf('chip', null, ['p-000000000001', 'p-000000000002']), 'its parts in any order');
  assert.notEqual(L.idOf('chip', { a: 1 }), L.idOf('machine', { a: 1 }), 'the kind counts');
  assert.notEqual(L.idOf('chip', { a: 1 }), L.idOf('chip', { a: 1 }, ['p-000000000001']), 'what it was made from counts');
  /* an id written in the ledger must name the same part for good: the hash never changes */
  assert.equal(a.id, 'p-2c4f78070682', 'silicon\'s fin switch keeps its id');
  assert.equal(L.idOf('chip', { a: 1 }), 'p-' + L.hash48('{"from":[],"kind":"chip","of":{"a":1}}'));
  /* 48 bits: a thousand different parts, a thousand ids */
  const ids = new Set(); for (let i = 0; i < 1000; i++) ids.add(L.idOf('program', { code: 'li a0, ' + i })); assert.equal(ids.size, 1000);
  assert.equal(L.partOf({ kind: 'nothing' }), null); assert.equal(L.partOf(null), null);
});

test('the same part is one part in every view: the bench\'s ALU is the core\'s slice, and the core is made of it', () => {
  const alu = L.partOf({ kind: 'design', of: { p: 'alu', code: starterOf('alu') } });
  assert.equal(alu.kind, 'slice');
  const D = L.designParts({ p: 'core' });
  assert.equal(D.design.kind, 'core'); assert.equal(D.slice.id, alu.id, 'the core copies the same slice the bench made');
  assert.deepEqual(D.design.from, [alu.id]); assert.equal(D.program.kind, 'program');
  const other = L.designParts({ p: 'core', slice: solutionOf('alu') });
  assert.notEqual(other.design.id, D.design.id, 'another slice, another core'); assert.equal(other.program.id, D.program.id, 'the same program');
  const half = L.designParts({ p: 'half' });
  assert.equal(half.design.kind, 'design'); assert.equal(half.slice, null); assert.equal(half.program, null);
  assert.deepEqual(L.designParts(null), { design: null, slice: null, program: null });
});

test('lineageOf walks down to the atom and usersOf up, each part once; a part made elsewhere is named, not known', () => {
  const sw = L.partOf({ kind: 'switch', of: 'si/fin/therm' }), D = L.designParts({ p: 'core' });
  const chip = L.partOf({ kind: 'chip', of: { n: 1 }, from: [sw.id, D.design.id, D.program.id] });
  const down = L.lineageOf(chip.id).map(p => p.id);
  assert.deepEqual(new Set(down), new Set([sw.id, D.design.id, D.program.id, D.slice.id]));
  assert.equal(down.length, 4, 'each once');
  assert.ok(down.indexOf(D.slice.id) > down.indexOf(D.design.id), 'nearest first');
  assert.ok(L.usersOf(D.slice.id).some(p => p.id === chip.id), 'the slice is in the chip');
  assert.ok(L.usersOf(sw.id).some(p => p.id === chip.id));
  assert.deepEqual(L.lineIds(chip.id).slice(0, 1), [chip.id]);
  /* a book of one's own */
  const book = [chip];
  assert.deepEqual(L.lineageOf(chip.id, book).map(p => p.kind), [null, null, null], 'named, made elsewhere');
  assert.deepEqual(L.usersOf(sw.id, book).map(p => p.id), [chip.id]);
  assert.deepEqual(L.lineageOf('p-ffffffffffff'), []); assert.deepEqual(L.usersOf(42), []);
});

/* the "one change, every view" test of #665 */
test('one change, every view: change your switch, and every carried figure that comes from it changes and names it', () => {
  const design = { p: 'half', code: solutionOf('half') };
  const A = P.stackOf(), B = P.stackOf(undefined, { mat: 'gan' });
  const swA = L.partOf({ kind: 'switch', of: { mat: 'si' } }).id, swB = L.partOf({ kind: 'switch', of: { mat: 'gan' } }).id;
  assert.equal(P.carry(B).broken, null, 'a GaN switch carries to the mind');
  const FA = R.figuresOf(A, design), FB = R.figuresOf(B, design);
  assert.deepEqual([...new Set(FB.map(f => f.rung))], ['atom', 'switch', 'gate', 'block', 'chip', 'machine', 'mind'], 'every rung hands up figures');
  let moved = 0; const rungs = new Set();
  for (const f of FB) {
    const a = FA.find(x => x.rung === f.rung && x.field === f.field); assert.ok(a, f.rung + '.' + f.field + ' in both');
    assert.ok(a.lineage.includes(swA) && !a.lineage.includes(swB), 'before: ' + f.rung + '.' + f.field + ' names silicon');
    if (a.value === f.value) continue;
    moved++; rungs.add(f.rung);
    assert.ok(f.lineage.includes(swB), f.rung + '.' + f.field + ' moved and names the new switch');
    assert.ok(!f.lineage.includes(swA), f.rung + '.' + f.field + ' no longer names the old one');
  }
  assert.ok(moved >= 20, moved + ' figures moved');
  assert.deepEqual([...rungs], ['atom', 'switch', 'gate', 'block', 'chip', 'machine', 'mind'], 'the change reaches every rung');
  /* the record: as designed names the switch and the design; as used reads the same parts */
  const rA = R.recordOf(A, design), rB = R.recordOf(B, design);
  assert.equal(rA.designed.from.switch, swA); assert.equal(rB.designed.from.switch, swB);
  assert.equal(rA.designed.from.design, rB.designed.from.design, 'the design did not change: the same part');
  assert.notEqual(rA.designed.part, rB.designed.part, 'the chip did');
  assert.equal(R.partsOf(B, design).chip.id, rB.designed.part, 'the chip\'s id is the same however it is reached');
  assert.ok(R.figuresOf(B, design, rB.used).every(f => f.lineage.includes(swB)), 'the record\'s carry names the switch too');
  assert.ok(L.usersOf(swB).some(p => p.id === rB.designed.part), 'and the switch knows the chip made of it');
  /* the switch's part is the switch the carry built */
  assert.equal(L.partById(swB).of.sw, P.carry(B).rungs.switch.more.spec);
});

test('a carrier that replaces the switch makes figures that name no switch', () => {
  for (const carrier of ['light', 'spikes', 'living']) {
    const st = P.stackOf({ carrier }), parts = R.partsOf(st, { p: 'half' }), F = R.figuresOf(st, { p: 'half' });
    assert.equal(parts.switch, null, carrier + ': no switch');
    assert.ok(F.length > 0, carrier + ' hands up figures');
    assert.ok(!F.some(f => f.rung === 'atom' || f.rung === 'switch'), carrier + ': the atom and the switch hand up nothing');
    assert.ok(F.every(f => f.lineage.every(id => { const p = L.partById(id); return p && p.kind !== 'switch'; })), carrier + ': no figure names a switch');
    assert.equal(R.designedOf(st, { p: 'half' }).from.switch, null);
  }
});

test('the ids are derived, never kept: a kept record holds none and makes the same ids again', () => {
  const r = R.recordOf(P.stackOf(undefined, { mat: 'ge' }), { p: 'core' });
  const k = R.keepOf(r);
  assert.ok(!JSON.stringify(k).includes('p-'), 'no id is kept'); assert.deepEqual(Object.keys(k), ['kind', 'v', 'recipe', 'fine', 'aim', 'design', 'care']);
  assert.deepEqual(R.fromKept(k), r);
  assert.ok(r.designed.from.slice && r.designed.from.program, 'a core names its slice and its program');
  assert.ok(L.lineIds(r.designed.part).includes(r.designed.from.slice));
  /* the line's care is the chip's: another care, another chip of the same parts */
  const r0 = R.recordOf(P.stackOf(undefined, { mat: 'ge' }), { p: 'core' }, 0);
  assert.notEqual(r0.designed.part, r.designed.part); assert.deepEqual(r0.designed.from, r.designed.from);
});

test('the ledger\'s guard and the lineage read a part\'s id and an entry\'s id the same way', () => {
  assert.equal(GUARD_PART.source, L.PART.source);
  const cases = ['p-2c4f78070682', 'p-2C4F78070682', 'p-2c4f7807068', 'p-2c4f780706820', 'q-2c4f78070682', ' p-2c4f78070682', 'p-2c4f7807068g', '', 'constructor'];
  for (const s of cases) assert.equal(GUARD_PART.test(s), L.isPart(s), s);
  for (const s of ['2026-12-01-design-ada-half-1a2b', '2026-12-01-question-x', 'p-2c4f78070682', '2026-12-1-try-x']) assert.ok(!(GUARD_ENTRY.test(s) && GUARD_PART.test(s)), 'an id is never both: ' + s);
  assert.ok(GUARD_ENTRY.test('2026-12-01-design-ada-half-1a2b') && !GUARD_ENTRY.test('p-2c4f78070682'));
});

test('the ledger: from names a design or any part; on names an entry that stands or a part; both are replayed', () => {
  const day = '2026-11-20', sw = L.partOf({ kind: 'switch', of: 'gan/fin/therm' }).id;
  const q = draft({ kind: 'question', at: 'gate', q: 'Why does a gate need two kinds of switch?', by: 'Ada', made: 'person' }, 'gate', '2026-11-19');   /* the day before: the ledger replays in order */
  const W0 = settle([q]);
  const des = o => draft(Object.assign({ kind: 'design', piece: 'half', title: 'Half adder', by: 'Bo', made: 'person', code: 'sum = a ^ b;\ncarry = a & b;' }, o), 'bo half', day);
  assert.equal(checkEntry(des({ from: sw }), W0).ok, true, 'built on a part');
  assert.equal(checkEntry(des({ on: q.id }), W0).ok, true, 'evidence about an entry');
  assert.equal(checkEntry(des({ on: sw }), W0).ok, true, 'evidence about a part');
  for (const bad of ['p-123', 'P-2C4F78070682', '2026-11-20-question-nobody', 42, ['p-2c4f78070682'], { id: sw }, 'constructor', '__proto__']) {
    assert.equal(checkEntry(des({ on: bad }), W0).reason, 'on', 'on ' + JSON.stringify(bad));
    assert.equal(checkEntry(des({ from: bad }), W0).reason, 'from', 'from ' + JSON.stringify(bad));
  }
  /* on is a field of a design, a break, a try and a question; a report or a fix has none */
  const qa = draft({ kind: 'question', at: 'gate', q: 'Does the GaN switch really turn off cleanly?', by: 'Cy', made: 'person', on: sw }, 'gan', day);
  assert.equal(checkEntry(qa, W0).ok, true);
  const rep = Object.assign(draft({ kind: 'report', at: '#/dive/gate', say: 'wrong', words: 'The gate is drawn the wrong way round.', by: 'Cy', made: 'person' }, 'r', day), { on: sw });
  assert.equal(checkEntry(rep, W0).reason, 'fields');
  const swTry = draft({ kind: 'try', sw: 'gan/fin/therm', by: 'Di', made: 'person', on: sw }, 'sw', day);
  assert.equal(checkEntry(swTry, W0).ok, true, 'an attempt at a switch says which part it is about');
  /* a refused entry is nothing to be evidence about */
  const badQ = draft({ kind: 'question', at: 'nowhere', q: 'Is this a question at all, then?', by: 'Ed', made: 'person' }, 'bad', day);
  assert.equal(checkEntry(des({ on: badQ.id }), settle([badQ])).reason, 'on');
  /* replayed: what is built on a part, and what is evidence about an entry or a part */
  const d1 = des({ from: sw, on: q.id }), W = settle([q, d1, qa]);
  assert.deepEqual(builtOn(W, sw).map(e => e.id), [d1.id]);
  assert.deepEqual(evidenceOn(W, q.id).map(e => e.id), [d1.id]);
  assert.deepEqual(evidenceOn(W, sw).map(e => e.id), [qa.id]);
  assert.deepEqual(evidenceOn(W, 'constructor'), []); assert.deepEqual(builtOn(W, null), []);
  assert.ok(society(W).find(m => m.by === 'Bo'), 'built on a part, its maker is in the society (no design behind it to credit)');
  assert.ok(EN['ledger.no.on'] && EN['ledger.no.from']);
});
