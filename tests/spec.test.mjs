// One spec, many architectures (#667, docs/SPECS.md): the event spec's input is seeded and the same for every
// implementation, the harness scores and counts honestly, and each figure of the first run is pinned within 5%.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as S from '../src/engines/spec.js';
import { E16 } from '../src/engines/paradigms.js';
import { CONST, capture } from '../src/engines/analog.js';
import { ADC_FOM } from '../src/data/converter.js';
import { buildCore, TESTS } from '../src/engines/core.js';
import { solutionOf } from '../src/engines/design.js';
import { FIDS, ENGINES, SPEC_GUESSES } from '../src/data/fidelity.js';

const spec = S.SPECS.event;
const FACTS = new Set(JSON.parse(readFileSync(new URL('../src/data/facts.json', import.meta.url), 'utf8')).facts.map(f => f.id));
let R = null;
const all = () => R || (R = S.compare(spec));

test('the input: seeded, reproducible, labelled inside the stream, the same events in both variants', () => {
  const a = S.signalOf(spec, 'A'), again = S.signalOf(spec, 'A'), other = S.signalOf({ ...spec, seed: spec.seed + 1 }, 'A'), b = S.signalOf(spec, 'B');
  assert.deepEqual(a.x, again.x, 'same seed, same signal');
  assert.deepEqual(a.labels, again.labels);
  assert.notDeepEqual(a.x, other.x, 'another seed, another signal');
  assert.equal(a.x.length, spec.length);
  assert.ok(a.x.every(v => Number.isInteger(v) && v >= 0 && v < 2 ** spec.bits), 'values are the converter\'s 8 bits');
  assert.ok(a.labels.length >= 20, 'enough events to score');
  assert.ok(a.labels.every(l => l > 0 && l < spec.length - spec.variants.B.window), 'every onset inside the stream');
  /* no event straddles the halves: each half's last onset leaves room for its window */
  assert.ok(a.labels.every(l => l >= a.half || l + spec.variants.B.window < a.half));
  assert.deepEqual(b.labels, a.labels, 'the variants share the onsets');
  assert.notDeepEqual(b.x, a.x, 'only the shape changes');
});

test('the score: an oracle is perfect, a silent detector scores 0 (not NaN), and a detection finds one label at most', () => {
  const { labels, window } = S.signalOf(spec, 'A');
  const oracle = S.score(labels, labels, window);
  assert.deepEqual([oracle.precision, oracle.recall, oracle.f1], [1, 1, 1]);
  const silent = S.score([], labels, window);
  assert.deepEqual([silent.precision, silent.recall, silent.f1, silent.fn], [0, 0, 0, labels.length]);
  const twice = S.score([labels[0], labels[0] + 1], [labels[0]], window);
  assert.deepEqual([twice.tp, twice.fp], [1, 1]);
  const late = S.score([labels[0] + window + 1], [labels[0]], window);
  assert.equal(late.tp, 0, 'a detection after the window finds nothing');
  const early = S.score([labels[0] - 1], [labels[0]], window);
  assert.equal(early.tp, 0, 'nor one before the onset');
});

test('the core: a real core (the plan\'s slice passes every test program), and its steps as worked out by hand', () => {
  assert.equal(buildCore(solutionOf('alu'), 'li a0, 1', null).passed, TESTS.length);
  const N = 50, flat = Array(N).fill(spec.baseline), r = S.runCore(flat, { th: 24, kf: 1, kb: 4 }, spec);
  assert.deepEqual(r.dets, [], 'a flat line has no events');
  assert.equal(r.steps, S.CORE_STEPS.setup + S.CORE_STEPS.first + (N - 1) * S.CORE_STEPS.quiet);
  assert.equal(r.cycles, r.steps, 'one cycle an instruction');
  assert.ok(r.aluOps > 0 && r.aluOps < r.steps, 'the arithmetic goes through the slice; shifts and jumps do not');
  /* a step up is detected on its own tick, and the tick the program writes is the harness's own */
  const step = flat.map((v, t) => (t >= 30 ? v + 80 : v)), s = S.runCore(step, { th: 24, kf: 1, kb: 4 }, spec);
  assert.deepEqual(s.dets, [30]);
  /* an overrun is reported, never hidden: with a budget below the quiet tick, every tick but the first overruns */
  const tight = S.runCore(flat, { th: 24, kf: 1, kb: 4 }, { ...spec, core: { ...spec.core, cyclesPerTick: 10 } });
  assert.equal(tight.overrun, N - 1);
});

test('the spiking population: one event per spike that arrives at a neuron and per spike sent', () => {
  const { x } = S.signalOf(spec, 'A'), p = { delta: 12, leak: 0.2, k: 1 }, r = S.runSnn(x, p, spec), n = spec.snn.gains.length;
  const enc = S.deltaEncode(x, p.delta);
  assert.equal(r.enc.spikes, enc.trains.flat().reduce((a, b) => a + b, 0));
  assert.equal(r.pop.events, n * r.enc.spikes + r.popSpikes, 'population: every input spike reaches every neuron, plus its own spikes');
  assert.equal(r.ro.events, r.popSpikes + r.ro.counts[0], 'readout: the population\'s spikes, plus its own');
  assert.equal(r.events, r.pop.events + r.ro.events);
  assert.equal(r.enc.comparisons, 2 * x.length, 'two comparators decide every tick');
  assert.ok(r.dets.every((d, i) => i === 0 || d - r.dets[i - 1] >= spec.snn.dead), 'the readout rests after it fires');
  assert.deepEqual(S.runSnn(Array(100).fill(spec.baseline), p, spec).dets, [], 'a flat line sends no spikes');
});

/* the third machine (#1200): compute in memory, the weighted sum the array's own physics; picked by evidence over p-bits,
   whose prototype is kept on the branch claude/proto-flagship-pbit (docs/SPECS.md, "The third machine") */
test('compute in memory: the cells weigh the held samples, a flat line sums to nothing, each cell off by its spread', () => {
  assert.deepEqual(S.IMPLS, ['core', 'snn', 'cim'], 'three machines, p-bits not among them');
  const flat = Array(200).fill(spec.baseline), p = { n: 2, g: 2, th: 24 };
  /* an ideal array: weights exactly +1 and -1, the sum zero on a flat line */
  const ideal = S.runCim(flat, p, spec, { sigma: 0 });
  assert.deepEqual(ideal.dets, []); assert.ok(ideal.out.every(v => Math.abs(v) < 1e-9));
  assert.equal(ideal.reads, 4 * flat.length, 'every cell read every tick'); assert.equal(ideal.comparisons, 2 * flat.length);
  /* the lab's chip: each cell off its weight by the lab's 2% (bits.js CIM_ERR), a flat line now leaks a little through */
  const W = S.cimWeights(p, 0.02, spec.cim.chip);
  assert.equal(W.w.length, 4); assert.deepEqual(W.lag, [0, 1, 4, 5]);
  assert.ok(W.w.slice(0, 2).every(w => w > 0.9 && w < 1.1) && W.w.slice(2).every(w => w < -0.9 && w > -1.1));
  const lab = S.runCim(flat, p, spec);
  assert.ok(lab.out.some(v => Math.abs(v) > 1e-6) && lab.out.every(v => Math.abs(v) < 4), 'a small offset, far under the threshold');
  /* a step up is found on its own tick, once, and the comparator re-arms when the difference falls back */
  const step = flat.map((v, t) => (t >= 100 ? v + 80 : v)), s = S.runCim(step, p, spec, { sigma: 0 });
  assert.deepEqual(s.dets, [100]);
  /* a copy whose comparator is off by a whole threshold misses it */
  assert.deepEqual(S.runCim(step, p, spec, { sigma: 0, cmp: 80 }).dets, []);
});

test('tuning sees only the first half: change the second half and the chosen settings stay', () => {
  const sig = S.signalOf(spec, 'A'), h = sig.half;
  const cut = { ...sig, x: sig.x.map((v, t) => (t < h ? v : spec.baseline)), labels: sig.labels.filter(l => l < h) };
  for (const impl of S.IMPLS) assert.deepEqual(S.tune(impl, spec, 'A', cut).params, all()[impl].params, impl);
});

test('both implementations run on the identical input through one harness, and every figure carries its mark', () => {
  const r = all();
  for (const v of ['A']) assert.equal(r.core[v].input, r.snn[v].input, 'the same array, made once');
  assert.equal(r.core.B.before.input, r.snn.B.before.input);
  assert.equal(r.core.A.input, r.sigs.A.x);
  assert.deepEqual(r.signal, { f: 'idea' }, 'the signal is synthetic: an idea, said plainly');
  const check = (rec, where) => {
    assert.ok(rec && FIDS.includes(rec.f), where + ': no mark');
    if (rec.f === 'computed') assert.ok(ENGINES[rec.by], where + ': ' + rec.by + ' is not an engine of ENGINES');
    if (rec.fact) assert.ok(FACTS.has(rec.fact), where + ': ' + rec.fact + ' is not in facts.json');
    assert.ok(Number.isFinite(rec.v), where + ': not a number');
  };
  for (const impl of S.IMPLS) {
    for (const m of [r[impl].A, r[impl].B.before, r[impl].B.after]) for (const [k, rec] of Object.entries(m.metrics)) check(rec, impl + '.' + m.variant + '.' + k);
    for (const k of ['f1Before', 'changed', 'of', 'f1After']) check(r[impl].adapt[k], impl + '.adapt.' + k);
  }
});

test('energy is operations times the lab\'s figures; the converter\'s cost is fom times 2^bits a conversion', () => {
  const r = all(), op = E16.rf + E16.add;
  assert.ok(Math.abs(S.E_OP - op) < 1e-12);
  assert.equal(S.FOM, CONST.fom, 'the converter\'s figure is analog.js\'s own');
  assert.equal(S.FOM, ADC_FOM, 'from its one home, src/data/converter.js');
  for (const impl of ['core', 'snn']) {
    const M = r[impl].A.metrics;
    assert.ok(Math.abs(M.energy.v - M.ops.v * op) < 1e-6, impl);
    assert.equal(M.energy.fact, 'energy-moving-data');
  }
  /* the array's: its cell reads and held samples written times the lab's guess of a cell's energy, marked so */
  const C = r.cim.A.metrics;
  assert.ok(Math.abs(C.energy.v - C.ops.v * S.E_CELL) < 1e-6);
  assert.equal(C.energy.guess, 'cim-cell'); assert.equal(SPEC_GUESSES['cim-cell'].at, 'E_CELL');
  assert.ok(Math.abs(C.ioEnergy.v - 2 * spec.length * CONST.fom * 2 * 1e12) < 1e-6, 'two comparators a tick, no converter at the input');
  assert.ok(Math.abs(r.core.A.metrics.ioEnergy.v - spec.length * CONST.fom * 2 ** 8 * 1e12) < 1e-6, '5.12 pJ a sample at 8 bits');
  assert.ok(Math.abs(r.snn.A.metrics.ioEnergy.v - 2 * spec.length * CONST.fom * 2 * 1e12) < 1e-6, 'a comparator decides one bit');
  assert.equal(r.core.A.metrics.ops.v, r.core.A.run.steps, 'the core\'s operations are its instructions');
  assert.equal(r.snn.A.metrics.ops.v, r.snn.A.run.events, 'the population\'s are its events');
});

/* the converter's figure of merit has one home (#960, src/data/converter.js ADC_FOM, a marked guess): the analog lab's
   chain and the spec's harness read it, and a conversion costs the same in both, the results unchanged (20 fJ a step) */
test('the converter\'s energy is one figure: analog\'s and spec\'s agree, sample by sample', () => {
  assert.equal(ADC_FOM, 20e-15, 'unchanged: 20 fJ a conversion step');
  assert.equal(CONST.fom, ADC_FOM); assert.equal(S.FOM, ADC_FOM);
  assert.ok(Math.abs(S.E_SAMPLE(8) - 5.12) < 1e-9, '5.12 pJ an 8-bit sample, as before');
  assert.ok(Math.abs(S.E_SAMPLE(1) - 0.04) < 1e-12, '40 fJ a comparator, as before');
  for (const [kind, bits, rate] of [['heartbeat', 8, 200], ['temperature', 12, 1], ['voice', 16, 8000], ['vibration', 4, 3000], ['heartbeat', 1, 100]]) {
    const adc = capture(kind, { gain: 100, bits, rate }).power.adc;   // watts: samples a second times joules a sample
    const perSample = adc / rate * 1e12;                               // pJ a sample, spec's unit
    assert.ok(Math.abs(perSample - S.E_SAMPLE(bits)) <= 1e-9 * S.E_SAMPLE(bits), kind + ' ' + bits + ' bits: ' + perSample + ' pJ against ' + S.E_SAMPLE(bits));
  }
});

/* the first run's figures (1 December 2026), each within 5%; a zero or a count of settings exactly */
const PIN = {
  core: {
    params: { th: 16, kf: 1, kb: 3 },
    A: { precision: 1, recall: 1, f1: 1, latency: 0.6667, latencyMax: 1, footprint: 176, ops: 56303, sparsity: 0, energy: 16890.9, conversions: 4000, ioEnergy: 20480, ioShare: 0.548, latencyCycles: 17, worstCycles: 17, overrun: 0 },
    adapt: { f1Before: 1, changed: 0, of: 32, f1After: 1 },
    B: { latency: 5.2667 }
  },
  snn: {
    params: { delta: 12, leak: 0.2, k: 1 },
    A: { precision: 1, recall: 0.8667, f1: 0.9286, latency: 1.8462, latencyMax: 2, footprint: 62, ops: 6689, sparsity: 0.9071, energy: 2006.7, conversions: 8000, ioEnergy: 320, ioShare: 0.1375, spikesIn: 1087, spikesOut: 57 },
    adapt: { f1Before: 0.9286, changed: 2, of: 11, f1After: 0.9655 },
    B: { latency: 7.7143 }
  },
  /* the third machine (#1200, 9 December 2026) */
  cim: {
    params: { n: 1, g: 2, th: 40 },
    A: { precision: 0.8824, recall: 1, f1: 0.9375, latency: 0.4667, latencyMax: 1, footprint: 18, ops: 12000, sparsity: 0, energy: 120, conversions: 8000, ioEnergy: 320, ioShare: 0.7273, cells: 2, reads: 8000 },
    adapt: { f1Before: 0.6429, changed: 7, of: 8, f1After: 1 },
    B: { latency: 5.0667 }
  }
};
const near = (got, want, where) => (want === 0 ? assert.equal(got, 0, where) : assert.ok(Math.abs(got - want) <= 0.05 * Math.abs(want), where + ': ' + got + ' is not within 5% of ' + want));

test('each figure of the first run, pinned within 5%', () => {
  const r = all();
  for (const [impl, P] of Object.entries(PIN)) {
    assert.deepEqual(r[impl].params, P.params, impl + ': the tuned settings');
    for (const [k, v] of Object.entries(P.A)) near(r[impl].A.metrics[k].v, v, impl + '.A.' + k);
    for (const [k, v] of Object.entries(P.adapt)) (k === 'changed' || k === 'of' ? assert.equal(r[impl].adapt[k].v, v, impl + '.adapt.' + k) : near(r[impl].adapt[k].v, v, impl + '.adapt.' + k));
    for (const [k, v] of Object.entries(P.B)) near(r[impl].B.after.metrics[k].v, v, impl + '.B.' + k);
  }
});
