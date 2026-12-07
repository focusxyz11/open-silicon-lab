// How true is each thing (#325, src/data/fidelity.js, docs/SYSTEM.md "How true"): every lab, every lens's measure at
// the block, every level of the dive and every claim of a machine says how far the lab's picture of it goes (an idea
// drawn, real numbers, computed, checked against the real thing), and none goes without; a mark that says "computed"
// names an engine that exists, one that says "real numbers" a figure with its source, and one that says "checked"
// runs here against what was measured.
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { FIDS, rankOf, STATUS_MAX, ENGINES, LABS, KINDS, labFid, LEVELS, LENSES, PAIRS, FRONTS, GUESSES, WORLD_GUESSES, TIERS_GUESSES, LISTEN_GUESSES, CIM_GUESSES, VOTE_GUESSES, ADC_GUESSES, GRID } from '../src/data/fidelity.js';
import { CELLS } from '../src/data/levels.js';
import { CHALLENGES } from '../src/v2/game.js';
import { WORLDS } from '../src/data/weave.js';
import { MODELS } from '../src/engines/lens.js';
import { MEETS } from '../src/data/frame.js';
import { paints, paintsPair } from '../src/v2/lenspaint.js';
import { MATTERS, STATUS } from '../src/data/inventions.js';
import { LIQUIDS } from '../src/data/liquid.js';
import { FABS } from '../src/data/fabs.js';
import { mark, claimFid, glyph } from '../src/v2/fid.js';
import { readWords } from '../scripts/words.mjs';
import { useTexts } from '../src/core/i18n.js';
import { settled } from '../src/engines/ledger.js';
import { markOf, checkedBy, designOf } from '../src/engines/reality.js';

const root = new URL('..', import.meta.url);
const FACTS = Object.fromEntries(JSON.parse(readFileSync(new URL('src/data/facts.json', root), 'utf8')).facts.map(f => [f.id, f]));
const EN = readWords();
useTexts(EN);

/* a record says what it rests on, and nothing it does not */
function valid(rec, where) {
  assert.ok(rec && FIDS.includes(rec.f), where + ': no mark, or not one of ' + FIDS.join(', '));
  if (rec.f === 'computed' || rec.f === 'checked') {
    assert.ok(rec.by && ENGINES[rec.by], where + ': ' + rec.f + ' names no engine of ENGINES');
  } else assert.ok(!rec.by, where + ': an ' + rec.f + ' is not run by an engine');
  /* checked rests on what was measured (a fact), or on a tool from outside the lab that agreed (#666: an entry of the ledger,
     src/engines/reality.js), which must exist and agree */
  if (rec.f === 'checked' && rec.reality) {
    const W = settled(), e = W.byId[rec.reality.id];
    assert.ok(e && e.ok && e.kind === 'reality' && e.agrees === true, where + ': checked by ' + rec.reality.id + ', which is no agreeing reality entry of the ledger');
    assert.ok(!rec.fact, where + ': checked by a tool, not by a figure');
  } else if (rec.f === 'figures' || rec.f === 'checked') assert.ok(rec.fact && FACTS[rec.fact], where + ': ' + rec.f + ' rests on no figure of facts.json (' + rec.fact + ')');
  /* an idea may name where it comes from (a guess's source): it is still drawn, not measured */
}

test('the four marks, from least to most true, and every engine a mark names exists', () => {
  assert.deepEqual(FIDS, ['idea', 'figures', 'computed', 'checked']);
  assert.ok(rankOf('idea') < rankOf('figures') && rankOf('figures') < rankOf('computed') && rankOf('computed') < rankOf('checked'));
  for (const [id, file] of Object.entries(ENGINES)) assert.ok(existsSync(new URL(file, root)), id + ': ' + file + ' does not exist');
});

test('every lab says how true it is', () => {
  for (const c of CHALLENGES) valid(labFid(c), 'challenge ' + c.id);
  /* the challenges the ledger makes: a design kept, to be broken */
  valid(labFid({ id: 'break:x', kind: 'break' }), 'a break');
  valid(labFid({ id: 'job:x', kind: 'design', need: 'x' }), 'a job of the Lab');
  /* and nothing is marked that is not a challenge */
  const ids = new Set(CHALLENGES.map(c => c.id));
  assert.deepEqual(Object.keys(LABS).filter(id => !ids.has(id)), [], 'marks for challenges that do not exist');
  Object.entries(KINDS).forEach(([k, r]) => valid(r, 'kind ' + k));
});

/* a design is checked only when a tool from outside the lab agreed (#666): the challenge's mark, as the player draws it */
test('a challenge on a job of the bench is checked only when an outside tool agreed on the lab\'s answer', () => {
  const W = settled(); let lifted = 0;
  for (const c of CHALLENGES.filter(x => x.kind === 'design' && x.p)) {
    const M = markOf(W, c.p, labFid(c)); valid(M.rec, 'challenge ' + c.id + ' (with the ledger)');
    if (M.rec.f === 'checked') { lifted++; assert.equal(M.rec.reality.id, checkedBy(W, designOf(c.p).part.id).id, c.id); }
    else assert.equal(M.rec, labFid(c), c.id + ': not lifted, the lab\'s own mark');
  }
  assert.ok(lifted >= 1, 'the half adder is checked by Yosys');
  /* the table itself marks no design checked: only the ledger lifts one */
  for (const c of CHALLENGES.filter(x => x.kind === 'design')) assert.notEqual(labFid(c).f, 'checked', c.id);
  /* the mark carries the entry, the tool and its version, for the line a tap says */
  const h = mark(markOf(W, 'half', LABS.half).rec);
  assert.match(h, /class="fid f-checked"/); assert.match(h, /data-fidreal="\d{4}-\d{2}-\d{2}-reality-half"/); assert.match(h, /data-fidtool="yosys"/);
});

test('every level of the dive says how true its picture is', () => {
  const dives = WORLDS.filter(w => !w.line).flatMap(w => w.depths);
  for (const d of new Set(dives)) valid(LEVELS[d], 'level ' + d);
  assert.deepEqual(Object.keys(LEVELS).filter(d => !dives.includes(d)), [], 'marks for levels the dive does not have');
});

test('every lens\'s measure at the block says how true it is, and so does every pair held there', () => {
  const at = Object.keys(MODELS).filter(q => paints(q, 'block'));
  assert.ok(at.length >= 6, 'the block\'s lenses paint: ' + at.join(', '));
  for (const q of Object.keys(MODELS)) valid(LENSES[q], 'lens ' + q);
  assert.deepEqual(Object.keys(LENSES).filter(q => !MODELS[q]), [], 'marks for lenses with no model');
  /* a pair is drawn as one model's (a front, a chain, memory that computes) or as its two lenses side by side */
  let held = 0;
  for (const m of MEETS) {
    if (!paintsPair(m.a, m.b, 'block')) continue; held++;
    const k = m.a + '.' + m.b;
    if (m.shape === 'front' || m.shape === 'chain' || m.fork) valid(PAIRS[k], 'pair ' + k);
    else { valid(LENSES[m.a], 'pair ' + k + ', ' + m.a); valid(LENSES[m.b], 'pair ' + k + ', ' + m.b); }
  }
  assert.ok(held >= 3, 'pairs held at the block: ' + held);
  for (const k of Object.keys(PAIRS)) assert.ok(MEETS.some(m => m.a + '.' + m.b === k), k + ' is not a pair of MEETS');
  /* a front is drawn only where one model computes both its measures */
  for (const m of MEETS.filter(x => x.shape === 'front')) assert.equal(PAIRS[m.a + '.' + m.b].f, 'computed', m.a + '.' + m.b);
  valid(FRONTS.machines, 'the machine\'s front');
});

test('every claim of a machine says how the lab knows it, and a guess is never more than an idea drawn', () => {
  const claims = [];
  MATTERS.forEach(m => m.claims.forEach(c => claims.push(['invent ' + c.id, c])));
  LIQUIDS.forEach(L => { claims.push(['liquid ' + L.id + ' energy', L.energy], ['liquid ' + L.id + ' reshape', L.reshape]); L.notes.forEach(n => claims.push(['liquid ' + n.id, n])); });
  FABS.forEach(f => f.claims.forEach(c => claims.push(['fab ' + c.id, c])));
  assert.ok(claims.length >= 35, claims.length + ' claims');
  for (const [where, c] of claims) {
    assert.ok(STATUS.includes(c.status), where + ': status');
    const r = claimFid(c); valid(r, where);
    assert.ok(rankOf(r.f) <= rankOf(STATUS_MAX[c.status]), where + ': a ' + c.status + ' cannot be ' + r.f);
    if (r.f === 'computed') assert.ok(c.engine, where + ': computed, but by no engine');
    if (c.engine && c.status !== 'guess') assert.equal(r.f, 'computed', where + ': an engine runs it, so it is computed');
  }
});

/* "checked" means the engine, run here, gives what was measured */
const near = (a, b, tol, msg) => assert.ok(Math.abs(a / b - 1) <= tol, msg + ': ' + a + ' against ' + b);
const CHECKS = {
  /* the fab's days per layer, against the industry's cycle time: about a day a layer (40 days for 40–50 layers at 28 nm,
     80–85 days for 80–85 layers at 7 nm) */
  'fab-cycle-time': async () => {
    assert.match(FACTS['fab-cycle-time'].value, /40–50 layers, about 40 days/); assert.match(FACTS['fab-cycle-time'].value, /80–85 layers, 80–85 days/);
    const { model, START } = await import('../src/engines/chip.js'), d = model(START).perLayer;
    assert.ok(d >= 0.8 && d <= 1.5, 'days a layer: ' + d);
  },
  /* the EUV scanner at today's 600 W prints what the real one is sold for */
  'euv-throughput': async () => {
    assert.match(FACTS['euv-throughput'].value, /230 wafers per hour/);
    const { euv } = await import('../src/engines/litho.js'); near(euv().wph, 230, 0.02, 'wafers an hour');
  },
  /* the errors engine's stops in a training run, against Llama 3's 419 in 54 days on 16,384 GPUs */
  'llama3-interruptions': async () => {
    assert.match(FACTS['llama3-interruptions'].value, /419 unexpected interruptions in 54 days on 16,384 GPUs/);
    const X = await import('../src/engines/errors.js'), r = X.errors('datacentre', {}), h = X.ENVIRONMENTS.datacentre.seconds / 3600;
    near(r.bySource.crash.raw / 1e9 / h * 54 * 24 * 16384, 419, 0.05, 'stops in the training run');
  }
};
test('every mark that says checked is checked here, against what was measured', async () => {
  const all = Object.entries(LABS).concat(Object.entries(LEVELS), Object.entries(LENSES), Object.entries(PAIRS), Object.entries(FRONTS)).filter(([, r]) => r.f === 'checked');
  assert.ok(all.length >= 3, 'things checked: ' + all.length);
  for (const [id, r] of all) { assert.ok(CHECKS[r.fact], id + ': checked against ' + r.fact + ', but no check runs it'); await CHECKS[r.fact](); }
});

test('every mark has its words, and is drawn as a mark that can be tapped', () => {
  for (const f of FIDS) { assert.ok(EN['fid.' + f + '.t'], 'fid.' + f + '.t'); assert.ok(EN['fid.' + f + '.line'], 'fid.' + f + '.line'); }
  for (const id of Object.keys(ENGINES)) assert.ok(EN['fid.by.' + id], 'fid.by.' + id);
  for (const s of STATUS) assert.ok(EN['invent.status.' + s + '.line'], 'invent.status.' + s + '.line');
  const h = mark(LABS.months);
  assert.match(h, /^<button type="button" class="fid f-checked"/); assert.match(h, /data-fidby="chip"/); assert.match(h, /data-fidfact="fab-cycle-time"/);
  assert.ok(h.includes(EN['fid.checked.t']));
  assert.equal(mark(null), ''); assert.equal(mark({ f: 'sure' }), '');
  /* the glyph: four steps, as many filled as the mark is true */
  FIDS.forEach((f, i) => assert.equal((glyph(f).match(/<rect /g) || []).length - (glyph(f).match(/class="o"/g) || []).length, i + 1, f));
  /* a claim's engine is named by its file */
  assert.equal(claimFid(MATTERS.find(m => m.id === 'cim').claims[0]).by, 'paradigms');
});

/* your stack's grain comes from each rung's mark (#574, src/v2/fid.js grainOf): every rung of every carrier has one */
test('every rung of your stack says how true it is, so its grain has a mark to come from', async () => {
  const { carry, A } = await import('../src/v2/stack/model.js'), { EXAMPLE, RUNGS } = await import('../src/data/path.js');
  for (const c of A.OPTIONS.carrier) { const R = carry(EXAMPLE, Object.assign({}, A.TODAY, { carrier: c }), 'any'); for (const r of RUNGS) if (R.rungs[r].hands) assert.ok(R.rungs[r].fid && FIDS.includes(R.rungs[r].fid.f), c + ' ' + r + ': no mark'); }
});

/* the tiers model's guesses (#817) are marked in a table of their own, each held to a range the engine's value lies in */
test('the tiers\' guesses WRITES, HBM_W, MEM_CORE and R_TWO are marked, each by tiers, with its value inside its range', async () => {
  const T = await import('../src/engines/tiers.js'), { ASSUMES } = await import('../src/engines/path.js');
  assert.deepEqual(Object.values(TIERS_GUESSES).map(g => g.at).sort(), ['HBM_W', 'MEM_CORE', 'R_TWO', 'WRITES']);
  for (const [id, g] of Object.entries(TIERS_GUESSES)) {
    assert.equal(g.status, 'guess', id); assert.equal(g.by, 'tiers', id); assert.ok(ENGINES[g.by], id + ': an engine of ENGINES');
    assert.equal(typeof T[g.at], 'number', id + ': ' + g.at + ' is an export of tiers.js');
    assert.ok(g.range[0] < g.range[1] && T[g.at] >= g.range[0] && T[g.at] <= g.range[1], id + ': the value lies in its range');
    assert.ok(!(id in GUESSES) && !(id in WORLD_GUESSES) && !ASSUMES.includes(id), id + ': in no other table');
  }
});

/* Listen's guess (#878): the block's degrees a watt is marked in a table of its own, by listen, its value in its range,
   and voices() takes it as a what-if held to that range */
test('Listen\'s THETA is a guess of its own, in its range, taken as a what-if', async () => {
  const L = await import('../src/engines/listen.js'), { ASSUMES } = await import('../src/engines/path.js');
  assert.deepEqual(Object.keys(LISTEN_GUESSES), ['listen-theta']);
  const g = LISTEN_GUESSES['listen-theta'];
  assert.equal(g.status, 'guess'); assert.equal(g.by, 'listen'); assert.ok(ENGINES[g.by]); assert.equal(g.at, 'THETA');
  assert.ok(g.range[0] < L.THETA && L.THETA < g.range[1], 'the value lies in its range');
  assert.ok(!(g.at in GUESSES) && !('listen-theta' in GUESSES) && !('listen-theta' in WORLD_GUESSES) && !('listen-theta' in TIERS_GUESSES) && !ASSUMES.includes('listen-theta'), 'in no other table');
  assert.equal(L.voices('hot').assumed, null, 'no what-if, nothing assumed');
  assert.deepEqual(L.voices('hot', 'block', { 'listen-theta': 99 }).assumed, { 'listen-theta': g.range[1] }, 'held to its range');
  assert.ok(L.voices('hot', 'block', { 'listen-theta': g.range[0] }).hum.celsius < L.voices('hot').hum.celsius, 'a cooler block, as a what-if');
});

/* the analog array's guess (#909): how far each cell starts off its weight at room temperature, in a table of its own,
   by lens, its value in its range; physics() takes it as a what-if (tests/lens.test.mjs holds the rest) */
test('the analog array\'s room error is a guess of its own, by lens, in its range', async () => {
  const L = await import('../src/engines/lens.js'), { ASSUMES } = await import('../src/engines/path.js');
  assert.deepEqual(Object.keys(CIM_GUESSES), ['cim-room']);
  const g = CIM_GUESSES['cim-room'];
  assert.equal(g.status, 'guess'); assert.equal(g.by, 'lens'); assert.ok(ENGINES[g.by]); assert.equal(typeof L[g.at], 'number', g.at + ' is an export of lens.js');
  assert.ok(g.range[0] < L[g.at] && L[g.at] < g.range[1], 'the value lies in its range');
  for (const T of [GUESSES, WORLD_GUESSES, TIERS_GUESSES, LISTEN_GUESSES]) assert.ok(!('cim-room' in T), 'in no other table');
  assert.ok(!ASSUMES.includes('cim-room'), 'not a parameter of the carry');
});

/* the fabs' guesses (#928): a line's figure no source gives, in a table of its own, by machine, its value an export of the
   engine and inside its range, and named by the fab claim that leans on it */
test('the fabs\' guesses are marked, by machine, each named by its line and its value in its range', async () => {
  const F = await import('../src/data/fidelity.js'), M = await import('../src/engines/machine.js'), { ASSUMES } = await import('../src/engines/path.js');
  const FG = F.FAB_GUESSES, lines = FABS.flatMap(f => f.claims.filter(c => c.kind === 'line'));
  assert.ok(Object.keys(FG).length >= 1);
  for (const [id, g] of Object.entries(FG)) {
    assert.equal(g.status, 'guess', id); assert.equal(g.f, 'idea', id); assert.equal(g.by, 'machine', id); assert.ok(ENGINES[g.by], id);
    assert.equal(typeof M[g.at], 'number', id + ': ' + g.at + ' is an export of machine.js');
    assert.ok(g.range[0] < g.range[1] && M[g.at] >= g.range[0] && M[g.at] <= g.range[1], id + ': the value lies in its range');
    assert.ok(lines.some(c => c.guess === id && c.status === 'guess'), id + ': a line leans on it, marked a guess');
    for (const T of [GUESSES, WORLD_GUESSES, TIERS_GUESSES, LISTEN_GUESSES, CIM_GUESSES, VOTE_GUESSES]) assert.ok(!(id in T), id + ': in no other table');
    assert.ok(!ASSUMES.includes(id), id + ': not a parameter of the carry');
  }
  lines.filter(c => c.guess).forEach(c => assert.ok(FG[c.guess], c.id + ' names a guess FAB_GUESSES holds'));
});

/* the voter's cost (#932): the guess behind voterCost is marked in a table of its own, by vote, its value in its range,
   and voterCost still reads (k + 1) / 2 */
test('the voter\'s cost per input is a guess of its own, by vote, in its range', async () => {
  const V = await import('../src/engines/vote.js'), F = await import('../src/data/fidelity.js'), { ASSUMES } = await import('../src/engines/path.js');
  assert.deepEqual(Object.keys(VOTE_GUESSES), ['vote-voter']);
  const g = VOTE_GUESSES['vote-voter'];
  assert.equal(g.status, 'guess'); assert.equal(g.by, 'vote'); assert.ok(ENGINES[g.by]); assert.equal(typeof V[g.at], 'number', g.at + ' is an export of vote.js');
  assert.ok(g.range[0] < g.range[1] && V[g.at] >= g.range[0] && V[g.at] <= g.range[1], 'the value lies in its range');
  for (const T of [GUESSES, WORLD_GUESSES, TIERS_GUESSES, LISTEN_GUESSES, CIM_GUESSES, F.FAB_GUESSES]) assert.ok(!('vote-voter' in T), 'in no other table');
  assert.ok(!ASSUMES.includes('vote-voter'));
  for (const k of [1, 2, 3, 5, 7]) assert.equal(V.voterCost(k), (k + 1) / 2, 'voterCost ' + k + ' unchanged');
});

/* the converter's figure of merit (#960): one home, src/data/converter.js, read by analog.js and spec.js; marked a guess
   in a table of its own, by analog, its value in its range (tests/spec.test.mjs checks the two engines agree) */
test('the converter\'s figure of merit is a guess of its own, by analog, in its range, read by both engines', async () => {
  const D = await import('../src/data/converter.js'), A = await import('../src/engines/analog.js'), S = await import('../src/engines/spec.js');
  const F = await import('../src/data/fidelity.js'), { ASSUMES } = await import('../src/engines/path.js');
  assert.deepEqual(Object.keys(ADC_GUESSES), ['adc-fom']);
  const g = ADC_GUESSES['adc-fom'];
  assert.equal(g.status, 'guess'); assert.equal(g.f, 'idea'); assert.equal(g.by, 'analog'); assert.ok(ENGINES[g.by]);
  assert.equal(typeof D[g.at], 'number', g.at + ' is an export of src/data/converter.js');
  assert.ok(g.range[0] < D[g.at] && D[g.at] < g.range[1], 'the value lies in its range');
  assert.equal(A.CONST.fom, D[g.at], 'analog.js reads it'); assert.equal(S.FOM, D[g.at], 'spec.js reads it');
  for (const T of [GUESSES, WORLD_GUESSES, TIERS_GUESSES, LISTEN_GUESSES, CIM_GUESSES, VOTE_GUESSES, F.FAB_GUESSES, F.POSTER_GUESSES]) assert.ok(!('adc-fom' in T), 'in no other table');
  assert.ok(!ASSUMES.includes('adc-fom'), 'not a parameter of the carry');
});

test('every level the level view draws says how true it is (#876)', () => {
  for (const [thing, row] of Object.entries(CELLS)) for (const [level, cell] of Object.entries(row)) {
    const own = Object.values(cell).some(a => a && a.startsWith('#/level/'));
    assert.equal(!!(GRID[thing] && GRID[thing][level]), own, thing + ' at ' + level + (own ? ': drawn by the level view with no mark' : ': marked, but the level view does not draw it'));
    if (own) valid(GRID[thing][level], 'the grid ' + thing + '/' + level);
  }
});
