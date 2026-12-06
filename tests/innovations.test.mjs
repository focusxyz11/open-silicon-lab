// Innovations on every rung (#693, src/data/inventions.js INNOVATIONS, src/engines/machine.js): one home for what an
// innovation changes. Every entry says which carry numbers it moves and on what evidence (measured and claimed kept as
// two numbers), an entry that moves none is a note (the filter), and every entry is reachable from a place the lab
// already has (connect, don't add: an orphan fails). Backside power at the chip is the worked example outside the
// machine's blocks, run through the carry's own engine.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { INNOVATIONS, ENTRIES, MATTERS, innovationOf, innovationsAt, KINDS } from '../src/data/inventions.js';
import * as M from '../src/engines/machine.js';
import { RUNGS, FACE_OF, EXAMPLE } from '../src/data/path.js';
import { MATTERS as COLUMNS, LAYERS } from '../src/data/lattice.js';
import { STOPS, TRIED } from '../src/data/weave.js';
import { STEPS } from '../src/data/chiprecord.js';
import { QUESTIONS } from '../src/data/frame.js';
import { BOND } from '../src/engines/stations.js';
import { ROUTES, RESISTS } from '../src/engines/litho.js';
import { X0, carry, stackOf, guessNow } from '../src/engines/path.js';
import { TODAY } from '../src/engines/arch.js';

const facts = JSON.parse(readFileSync(new URL('../src/data/facts.json', import.meta.url), 'utf8')).facts;
const factOf = id => facts.find(f => f.id === id);
const STATIONS = STEPS.concat(BOND.id);
const QIDS = QUESTIONS.map(q => q.id);
const clone = o => JSON.parse(JSON.stringify(o));

test('one home: every innovation has one id, the kinds of new matter among them, unchanged for the machines view', () => {
  const ids = INNOVATIONS.map(e => e.id);
  assert.equal(new Set(ids).size, ids.length, 'no id twice');
  assert.deepEqual(INNOVATIONS.slice(0, MATTERS.length), MATTERS, 'the kinds of new matter first, the same objects');
  assert.deepEqual(MATTERS.map(m => m.id), ['cim', 'light', 'spikes', 'reversible', 'living', 'pbit', 'superconducting', 'switch'], 'today\'s inventions still load, p-bits and superconducting logic among them (#926)');
  for (const e of INNOVATIONS) {
    assert.ok(RUNGS.includes(e.rung) || /^line:/.test(e.rung), e.id + ': its rung ' + e.rung);
    if (/^line:/.test(e.rung)) assert.ok(STATIONS.includes(e.rung.slice(5)), e.id + ': its station on the line ' + e.rung);
    if (e.station) assert.ok(STATIONS.includes(e.station), e.id + ': the station it forces ' + e.station);
  }
  assert.ok(ENTRIES.some(e => e.rung !== 'machine'), 'at least one entry outside the machine rung');
});

test('the filter: every change moves a carry number on its evidence, and an entry that moves none is a note', () => {
  for (const e of INNOVATIONS) assert.deepEqual(M.problemsOf(e), [], e.id + ' passes the filter');
  /* it fails as expected on a bad entry */
  const catalogue = { id: 'shiny', rung: 'chip', changes: [{ kind: 'note', fact: 'tsmc-a16' }] };
  assert.ok(M.problemsOf(catalogue).some(p => p.rule === 'filter'), 'an entry that moves nothing and is not a note');
  assert.deepEqual(M.problemsOf(Object.assign({ kind: 'note' }, catalogue)), [], 'is fine once it says it is a note');
  const loud = { id: 'loud', rung: 'chip', kind: 'note', changes: [{ at: 'chip.clock', kind: 'gain', claimed: { value: 2, fact: 'bspdn-a16-gains' } }] };
  assert.ok(M.problemsOf(loud).some(p => p.rule === 'filter'), 'a note may not move a number');
  const quiet = { id: 'quiet', rung: 'chip', changes: [{ at: 'chip.clock', kind: 'gain' }] };
  assert.ok(M.problemsOf(quiet).some(p => p.rule === 'note'), 'a gain that moves nothing');
  const nowhere = { id: 'nowhere', rung: 'chip', changes: [{ at: 'chip.happiness', kind: 'gain', guess: 2 }] };
  assert.ok(M.problemsOf(nowhere).some(p => p.rule === 'at'), 'a change that lands on no carry number');
  const bare = { id: 'bare', rung: 'chip', changes: [{ at: 'chip.clock', kind: 'gain', claimed: { value: 2 } }] };
  assert.ok(M.problemsOf(bare).some(p => p.rule === 'evidence'), 'a claimed number without its fact');
  const matter = clone(MATTERS[0]); matter.claims.push({ id: 'cimLoud', status: 'lab', fid: 'figures', kind: 'note', energy: 0.5 });
  assert.ok(M.problemsOf(matter).some(p => p.rule === 'note'), 'the same filter holds for new matter\'s claims');
});

test('evidence: measured rests on a measurement, claimed on a claim, estimate or projection, never one for the other', () => {
  for (const e of ENTRIES) for (const c of e.changes) {
    if (c.measured) assert.equal(factOf(c.measured.fact)?.kind, 'reported', e.id + ' ' + c.at + ': measured on ' + c.measured.fact);
    if (c.claimed) assert.ok(['claim', 'estimate', 'projection'].includes(factOf(c.claimed.fact)?.kind), e.id + ' ' + c.at + ': claimed on ' + c.claimed.fact);
    for (const f of [c.fact, ...(c.facts || [])].filter(Boolean)) assert.ok(factOf(f), e.id + ': fact ' + f);
    assert.ok(KINDS.includes(c.kind), e.id + ': kind ' + c.kind);
  }
});

test('connect, don\'t add: every innovation is reachable from a place the lab already has; an orphan fails', () => {
  const real = S => {
    const out = [];
    if (S.rung && RUNGS.includes(S.rung)) out.push({ rung: S.rung });
    if (S.face) { const f = FACE_OF[S.rung] && FACE_OF[S.rung][S.face]; assert.ok(f && !f.none, 'a face the rung has: ' + S.rung + ' ' + S.face); out.push({ face: [S.rung, S.face] }); }
    for (const k of S.cells || []) { const [m, l] = k.split('.'); assert.ok(COLUMNS.includes(m) && LAYERS.includes(l), 'a lattice cell: ' + k); out.push({ cell: k }); }
    if (S.stop) { assert.ok(STOPS[S.stop] && TRIED.includes(S.stop), 'a stop that names what people are trying: ' + S.stop); out.push({ stop: S.stop }); }
    if (S.station) { assert.ok(STATIONS.includes(S.station), 'a station of the line: ' + S.station); out.push({ station: S.station }); }
    for (const q of S.questions || []) { assert.ok(QIDS.includes(q), 'a core question: ' + q); out.push({ question: q }); }
    return out;
  };
  for (const e of INNOVATIONS) {
    assert.ok(e.shows, e.id + ' says where it shows');
    const places = real(e.shows);
    assert.ok(places.some(p => innovationsAt(p).includes(e)), e.id + ' is pointed to by a place');
    assert.ok((e.shows.questions || []).length, e.id + ' is filed under a core question');
  }
  /* an entry nothing points to */
  const orphan = { id: 'orphan', rung: 'chip', shows: {} };
  assert.equal(real(orphan.shows).filter(p => innovationsAt(p).includes(orphan)).length, 0, 'an orphan is reached from nowhere');
  /* the line's entries are read by the line's engines */
  const read = ROUTES.map(r => r.entry).concat(RESISTS.map(r => r.entry)).filter(Boolean);
  for (const e of ENTRIES.filter(x => x.rung === 'line:print')) assert.ok(read.includes(e.id), e.id + ' is a route or a resist of litho.js');
  for (const id of read) assert.ok(innovationOf(id), 'litho.js reads ' + id + ' from the one home');
  assert.deepEqual(innovationsAt({ station: 'bond' }).map(e => e.id), ['bspdn'], 'backside power passes through the bond');
});

test('backside power at the chip: its changes run through the engine, measured and claimed as two numbers', () => {
  const B = innovationOf('bspdn'), h = X0.rungs.chip.hands;
  assert.equal(B.rung, 'chip');
  assert.deepEqual(M.waysOf(B), ['speed', 'power'], 'faster or less power: one or the other');
  const cs = M.innovate('chip', h, B), cp = M.innovate('chip', h, B, { way: 'power' }), ms = M.innovate('chip', h, B, { side: 'measured' });
  assert.ok(Math.abs(cs.hands.clock / h.clock - 1.08) < 1e-9, 'claimed: 8% faster (the cautious end of 8 to 10%)');
  assert.equal(cs.hands.energy, h.energy, 'faster, so not also less power');
  assert.ok(Math.abs(cp.hands.energy / h.energy - 0.85) < 1e-9 && cp.hands.clock === h.clock, 'or 15% less power at the same clock');
  assert.ok(Math.abs(cs.hands.area / h.area - 1 / 1.07) < 1e-9, 'denser either way');
  assert.ok(Math.abs(ms.hands.clock / h.clock - 1.05) < 1e-9, 'measured: the test chip\'s 5%, kept apart');
  assert.equal(ms.hands.area, h.area, 'nothing measured for the area, so the measured side leaves it');
  assert.equal(cs.hands.cost, h.cost, 'the wafer-cost guess counts only when guesses do');
  assert.ok(M.innovate('chip', h, B, { guesses: true }).hands.cost > h.cost, 'and then it costs more');
  assert.equal(M.innovate('machine', X0.rungs.machine.hands, B).applied.length, 0, 'it changes the chip rung, no other');
  /* the heat catch is a what-if of the carry: a lower heat limit for the same cooler, run by the carry as it is */
  const A = M.assumeOf(B, 'claimed', guessNow);
  assert.ok(A['heat-limit'] < guessNow('heat-limit'), 'hotter hotspots, a lower heat limit');
  assert.equal(M.assumeOf(B, 'measured', guessNow), null, 'nothing measured for it');
  const st = stackOf(TODAY, EXAMPLE, 'any'), hot = carry(st, { assume: A });
  assert.equal(hot.assumed['heat-limit'], A['heat-limit'], 'the carry ran the catch');
  assert.ok(hot.rungs.machine.more.pack.limit < carry(st).rungs.machine.more.pack.limit, 'and the machine may shed less');
});

test('an innovation a fine setting takes names a real choice, and the carry reads its numbers from the one home', async () => {
  const { CHOICES } = await import('../src/data/path.js');
  const { innovationFor } = await import('../src/data/inventions.js');
  const { metalOf, hotOf } = await import('../src/engines/path.js');
  for (const e of ENTRIES.filter(x => x.choice)) {
    assert.ok((CHOICES[e.choice.fine] || []).includes(e.choice.value), e.id + ': ' + e.choice.fine + ' takes ' + e.choice.value);
    assert.equal(innovationFor(e.choice.fine, e.choice.value), e, e.id + ': the one entry for that choice');
  }
  for (const m of CHOICES.metal) assert.ok(m === 'cu' ? metalOf(m) === null : metalOf(m).r * metalOf(m).c < 1, m + ': copper is today\'s, every other metal cuts R or C');
  assert.ok(Math.abs(hotOf(innovationOf('bspdn')) - 89 / 75) < 1e-12, 'backside power\'s heat catch is its hotspot factor');
  assert.equal(hotOf(innovationOf('ru-airgap')), 1, 'an entry with no heat catch leaves the hotspots');
  for (const s of CHOICES.sink.filter(k => k !== 'plate')) assert.ok(innovationFor('sink', s), s + ': each cooler above the plate is an innovation with its evidence');
  /* the print route and the resist (#824): each of the four print entries is a choice of the line, and each choice other
     than today's is one of them */
  assert.deepEqual(['multipattern', 'high-na', 'dry-resist', 'dsa'].map(id => innovationOf(id).choice), [{ fine: 'print', value: 'multi' }, { fine: 'print', value: 'high' }, { fine: 'resist', value: 'dry' }, { fine: 'resist', value: 'dsa' }]);
  for (const [f, today] of [['print', 'single'], ['resist', 'car']]) for (const v of CHOICES[f]) assert.equal(!!innovationFor(f, v), v !== today, f + ' ' + v);
});

/* measured against claimed in the machines' verdict (#700): a gain measured with a maker's claim beside it counts the claim
   only if the guesses hold; the verdict (if they fail, what the agent counts by default) runs on the measured one.
   Written by Claude Opus 5.5, 1 December 2026 */
test('the machines\' verdict runs on what was measured; a claim beside it counts only if the guesses hold', () => {
  const rev = MATTERS.find(m => m.id === 'reversible'), chip = rev.claims.find(c => c.id === 'revChip');
  assert.ok(chip.claimed && chip.claimed.value < chip.energy && factOf(chip.claimed.fact).kind !== 'reported', 'a road map beside the test chip');
  assert.deepEqual(M.problemsOf(rev), []);
  const c = M.costOf('matter:reversible', null);
  /* the verdict: the measured recovery, as before (seasons 1 and 2) */
  assert.ok(Math.abs(c.high - Math.max(1 / 1.41, M.floorOf(rev))) < 1e-12);
  /* a lone claimed gain: high on measured, low on the claim */
  const save = rev.claims; rev.claims = [chip];
  try { const k = M.costOf('matter:reversible', null); assert.ok(Math.abs(k.high - 1 / 1.41) < 1e-12 && k.low === Math.max(1 / 4000, M.floorOf(rev)) && k.low < k.high); } finally { rev.claims = save; }
});
