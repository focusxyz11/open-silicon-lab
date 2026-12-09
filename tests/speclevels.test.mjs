/* The flagship's three machines at their levels (#1201, src/engines/speclevels.js, src/data/levels.js, docs/SPECS.md):
   each a row of the grid, climbing the same five judges on the same task; Engineering reads the one harness run; an
   Intuition figure feeds no other level; a machine with no real tool stops at Exact, open, never filled; Ensemble's
   spreads are marked guesses in their ranges, its verdict at the guesses' own spread. */
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as SL from '../src/engines/speclevels.js';
import * as S from '../src/engines/spec.js';
import { THING_IDS, CELLS, LEVEL_IDS, PART_IDS, MACHINE_THINGS, levelAddress } from '../src/data/levels.js';
import { GRID, SPEC_GUESSES, CIM_GUESSES, ENGINES, GUESSES } from '../src/data/fidelity.js';
import { climb } from '../src/engines/levels.js';
import { settled } from '../src/engines/ledger.js';
import { CIM_ERR } from '../src/engines/bits.js';
import { ASSUMES } from '../src/engines/path.js';

const W = settled();

test('three rows of the grid, one per machine of the spec, every cell drawn by the level view or open', () => {
  assert.deepEqual(MACHINE_THINGS, SL.MACHINES); assert.deepEqual(SL.MACHINES, S.IMPLS, 'the rows are the harness\'s machines');
  for (const m of MACHINE_THINGS) {
    assert.ok(THING_IDS.includes(m), m);
    for (const l of LEVEL_IDS) for (const p of PART_IDS) {
      const a = CELLS[m][l][p];
      assert.ok(a === null || a === levelAddress(m, l, p), m + '/' + l + '/' + p + ': ' + a);
      /* every drawn level carries its mark; an open one has none (nothing to be true about) */
      assert.equal(!!(GRID[m] && GRID[m][l]), a !== null, m + ' at ' + l);
    }
  }
  /* only the core has a real tool: the others' Exact is open, the frontier */
  assert.ok(PART_IDS.every(p => CELLS.core.exact[p]));
  for (const m of ['snn', 'cim']) assert.ok(PART_IDS.every(p => CELLS[m].exact[p] === null), m);
  /* Intuition is an idea drawn, whatever runs under it; Ensemble too: its spreads are guesses */
  for (const m of MACHINE_THINGS) { assert.equal(GRID[m].intuition.f, 'idea'); assert.equal(GRID[m].ensemble.f, 'idea'); assert.equal(GRID[m].engineering.by, 'spec'); }
});

test('Principle: closed forms; the core pays every tick, the neurons for each spike, the array for its cells', () => {
  const [c0, c1] = [SL.principleOf('core', { a: 0 }), SL.principleOf('core', { a: 1 })];
  assert.equal(c0.e, c1.e, 'the core works out every sample, busy or not');
  assert.ok(Math.abs(c0.e - (S.CORE_STEPS.quiet * S.E_OP + S.E_SAMPLE(8))) < 1e-12);
  assert.ok(SL.principleOf('core', { bits: 4 }).e < c0.e, 'fewer bits, a cheaper converter');
  const s0 = SL.principleOf('snn', { a: 0 }), s1 = SL.principleOf('snn', { a: 1 });
  assert.ok(Math.abs(s0.e - 2 * S.E_SAMPLE(1)) < 1e-12, 'a quiet input costs the neurons only their comparators');
  assert.ok(s1.e > s0.e);
  assert.equal(SL.principleOf('cim', { a: 0 }).e, SL.principleOf('cim', { a: 1 }).e, 'the array reads its cells every tick');
  for (const m of SL.MACHINES) assert.ok(SL.principleOf(m).over > 1, m + ': above the floor of one decision');
  assert.equal(SL.principleOf('quark'), null);
});

test('Engineering: one harness run, the same input for all three; today\'s core is the bar', () => {
  const r = SL.engineering();
  assert.equal(r, SL.engineering(), 'run once');
  for (const m of SL.MACHINES) { assert.equal(r[m].A.input, r.sigs.A.x, m + ' saw the same array'); assert.equal(r[m].B.before.input, r.sigs.B.x); }
  assert.equal(SL.beats('core', r), true, 'the bar clears itself');
  /* the neurons and the array beat it on this stream: right often enough, for less energy, work and input together */
  for (const m of ['snn', 'cim']) {
    assert.ok(SL.totalEnergy(r[m].A.metrics) < SL.totalEnergy(r.core.A.metrics), m);
    assert.equal(SL.beats(m, r), true, m);
  }
  /* a machine that misses half the events does not beat today, however cheap */
  const worse = { ...r, cim: { ...r.cim, A: { ...r.cim.A, metrics: { ...r.cim.A.metrics, f1: { ...r.cim.A.metrics.f1, v: 0.5 } } } } };
  assert.equal(SL.beats('cim', worse), false);
});

test('an Intuition figure feeds no other level: painting every event changes no result', () => {
  const before = JSON.stringify(SL.MACHINES.map(m => [SL.verdictsOf(m, W), SL.principleOf(m), SL.ensembleOf(m).chips.map(c => c.f1)]));
  for (const m of SL.MACHINES) for (let k = 0; k < 15; k++) {
    const T = SL.traceOf(m, k);
    assert.ok(T.x.length === SL.TRACE.before + SL.TRACE.after && T.on >= T.lo && T.on < T.hi, m + ' ' + k);
    T.x.fill(0);   /* even a picture that scribbles on what it was given */
  }
  assert.equal(JSON.stringify(SL.MACHINES.map(m => [SL.verdictsOf(m, W), SL.principleOf(m), SL.ensembleOf(m).chips.map(c => c.f1)])), before);
  assert.notEqual(SL.engineering().sigs.A.x[0], 0, 'the stream itself untouched');
  /* and only the picture reads it: no other function of the engine calls traceOf */
  const src = readFileSync(new URL('../src/engines/speclevels.js', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.equal((src.match(/traceOf\(/g) || []).length, 1, 'traceOf is defined, never called inside the engine');
});

test('Exact: the core\'s ALU as a real tool checked it; the others stop there, open, never filled with a guess', () => {
  const X = SL.coreExact(W);
  assert.equal(X.state, 'checked'); assert.equal(X.entry.tool, 'yosys'); assert.equal(X.entry.agrees, true);
  assert.equal(SL.verdictsOf('core', W).exact, true);
  assert.equal(SL.verdictsOf('core', null).exact, null, 'without the ledger, no judge');
  for (const m of ['snn', 'cim']) {
    const v = SL.verdictsOf(m, W);
    assert.equal(v.exact, null, m);
    assert.deepEqual(climb(v), { at: 'engineering', verdict: 'open', next: 'exact', passed: ['principle', 'intuition', 'engineering'] }, m);
  }
  assert.equal(climb(SL.verdictsOf('core', W)).verdict, 'yes', 'today\'s core climbs all five');
});

test('Ensemble: seeded copies, the spreads marked guesses in their ranges, the verdict at the guesses\' own spread', () => {
  for (const m of SL.MACHINES) {
    const a = SL.ensembleOf(m), b = SL.ensembleOf(m, { spread: 1 });
    assert.equal(a.chips.length, SL.CHIPS); assert.deepEqual(a.chips.map(c => c.f1), b.chips.map(c => c.f1), m + ': the same copies each time');
    assert.ok(a.chips.every(c => c.f1 >= 0 && c.f1 <= 1));
  }
  /* the array is the most sensitive: four times the spread breaks most copies; the core's converter barely matters */
  assert.ok(SL.ensembleOf('cim', { spread: 4 }).ok < SL.ensembleOf('cim').ok);
  assert.ok(SL.ensembleOf('cim', { spread: 4 }).share < 0.5);
  assert.equal(SL.ensembleOf('core', { spread: 4 }).ok, SL.CHIPS);
  /* a dial's position never counts (#668): the verdict is the guesses' own spread */
  const v = SL.verdictsOf('cim', W).ensemble;
  SL.ensembleOf('cim', { spread: 4 });
  assert.equal(SL.verdictsOf('cim', W).ensemble, v);
  /* every spread is a guess with its range, by an engine, its value an export inside it; the dial keeps them inside */
  for (const m of SL.MACHINES) for (const id of SL.SPREADS[m]) assert.ok(SPEC_GUESSES[id] || CIM_GUESSES[id], m + ': ' + id + ' is no marked guess');
  for (const [id, g] of Object.entries(SPEC_GUESSES)) {
    const E = g.by === 'spec' ? S : SL;
    assert.equal(g.status, 'guess'); assert.equal(g.f, 'idea'); assert.ok(ENGINES[g.by], id);
    assert.equal(typeof E[g.at], 'number', id + ': ' + g.at + ' is no export of its engine');
    assert.ok(g.range[0] < E[g.at] && E[g.at] < g.range[1], id + ': in its range');
    if (g.by === 'speclevels') for (const k of SL.SPREAD_RANGE) assert.ok(E[g.at] * k >= g.range[0] && E[g.at] * k <= g.range[1], id + ' ×' + k + ' leaves its range');
    assert.ok(!(id in GUESSES) && !(id in CIM_GUESSES) && !ASSUMES.includes(id), id + ': a table of its own, not the carry\'s');
  }
  const room = CIM_GUESSES['cim-room'];
  for (const k of SL.SPREAD_RANGE) assert.ok(CIM_ERR * k >= room.range[0] && CIM_ERR * k <= room.range[1], 'the cells\' spread ×' + k);
});

/* #1237: a challenge at the machines' Engineering, before any explanation, judged by the harness; and wear over years at
   Ensemble, each wear a marked guess with its range */
test('Engineering\'s challenge: the harness judges one setting on both streams; each machine starts short of it, for its own reason', () => {
  const bar = SL.challengeBar(), r = SL.engineering();
  assert.ok(Math.abs(bar.A.energy - SL.totalEnergy(r.core.A.metrics) / 1000) < 1e-9, 'the bar is today\'s core as the harness tuned it');
  for (const m of SL.MACHINES) {
    assert.deepEqual(SL.challengeKeys(m).slice(0, 3), Object.keys(S.SPECS.event[m].grid), m + ': the machine\'s own grid');
    const c = SL.challengeOf(m, SL.challengeStart(m));
    assert.equal(c.passes, false, m + ': the start leaves something to face');
    /* the verdict is the harness's: the same run as measure, on both streams */
    const A = S.measure(m, S.SPECS.event, r.sigs.A, c.p).metrics;
    if (m !== 'core') assert.equal(c.A.f1, A.f1.v, m);
  }
  assert.equal(SL.challengeOf('core', SL.challengeStart('core')).why, 'dear', 'the core catches both, at its own cost');
  assert.equal(SL.challengeOf('snn', SL.challengeStart('snn')).why, 'miss');
  assert.equal(SL.challengeOf('cim', SL.challengeStart('cim')).why, 'miss', 'the array tuned on short events misses slow ones');
  /* fewer bits make the core cheaper; a value off the grid falls back to where you began */
  const few = SL.challengeOf('core', { ...SL.challengeStart('core'), bits: 4 });
  assert.ok(few.energy < bar.energy * (1 - SL.CH_EDGE) && few.passes, 'four bits: cheaper, still catching both');
  assert.equal(SL.challengeOf('cim', { n: 3, g: 2, th: 40 }).p.n, SL.challengeStart('cim').n);
  assert.equal(SL.challengeOf('quark', {}), null);
});

test('no single setting wins both streams, and a cheaper setting answers later: the choice is a person\'s', () => {
  for (const m of SL.MACHINES) {
    const a = SL.winnerOf(m, 'A'), b = SL.winnerOf(m, 'B');
    assert.ok(a && b, m);
    assert.notDeepEqual(a.p, b.p, m + ': the best on short events is not the best on slow ones');
    /* among every setting that passes, more than one is on the front of energy against delay */
    const all = SL.settingsOf(m).map(p => SL.challengeOf(m, p)), F = SL.frontOf(all);
    assert.ok(F.length >= 2, m + ': ' + F.length + ' on the front');
    const byE = [...F].sort((x, y) => x.energy - y.energy);
    for (let i = 1; i < byE.length; i++) assert.ok(byE[i].delay < byE[i - 1].delay, m + ': dearer only if sooner');
    /* a dial's position never counts (#668): the climb's Engineering is the harness's, whatever you set */
    const v = SL.verdictsOf(m, W).engineering;
    SL.challengeOf(m, byE[0].p);
    assert.equal(SL.verdictsOf(m, W).engineering, v);
  }
  /* your best is a front: a try is credited when nothing tried before beats it on both */
  const F = SL.frontOf(SL.settingsOf('cim').map(p => SL.challengeOf('cim', p))).sort((x, y) => x.energy - y.energy);
  assert.equal(SL.credited(F[0], []), true);
  assert.equal(SL.credited(F[1], [F[0]]), true, 'sooner, though dearer: a new best');
  assert.equal(SL.credited(SL.challengeOf('cim', F[0].p), [F[0], F[1]]), false, 'the same again: nothing new');
  assert.equal(SL.credited(SL.challengeOf('cim', SL.challengeStart('cim')), []), false, 'a failing try is never credited');
});

test('Ensemble over years: the copies as made at year 0, their parts straying further as they age, each wear a marked guess', () => {
  for (const m of SL.MACHINES) {
    assert.deepEqual(SL.ensembleOf(m, { years: 0 }).chips.map(c => c.f1), SL.ensembleOf(m).chips.map(c => c.f1), m + ': year 0 is the copies as made');
    for (const id of SL.WEAR[m]) assert.ok(SPEC_GUESSES[id], m + ': ' + id + ' is no marked guess');
  }
  assert.equal(SL.YEARS[0], 0); assert.ok(SL.YEARS.includes(SL.ENSEMBLE_YEARS));
  /* the core's program does not wear and its converter's drift cancels in its two averages; the array's cells drift */
  const W0 = SL.wearOf('cim', { spread: 2 });
  assert.deepEqual(W0.years, SL.YEARS);
  assert.ok(W0.at[W0.at.length - 1].ok < W0.at[0].ok, 'the array loses copies as its cells drift');
  assert.ok(W0.fails.some(y => y !== null && y > 0));
  assert.equal(SL.ensembleOf('core', { years: SL.ENSEMBLE_YEARS }).ok, SL.CHIPS);
  const slack = SL.coreSlack();
  assert.ok(slack.used > 0 && slack.used < slack.of, 'the core has cycles to spare: ' + slack.used + ' of ' + slack.of);
  /* the verdict is taken ten years on, at the guesses' own spread, whatever you set (#668) */
  for (const m of SL.MACHINES) {
    const v = SL.verdictsOf(m, W).ensemble;
    assert.equal(v, SL.ensembleOf(m, { spread: 1, years: SL.ENSEMBLE_YEARS }).passes, m);
    SL.ensembleOf(m, { spread: 4, years: 20 });
    assert.equal(SL.verdictsOf(m, W).ensemble, v, m);
  }
  for (const id of ['spec-cell-drift', 'spec-neuron-drift', 'spec-cmp-drift']) assert.equal(SPEC_GUESSES[id].by, 'speclevels', id);
});
