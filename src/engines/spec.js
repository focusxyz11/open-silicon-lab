/* One spec, many architectures (#667, docs/SPECS.md): a task set once, solved by machines built on different
   principles, all run on the same input through the same harness and measured the same way. Pure logic, no DOM, no
   words; tests in tests/spec.test.mjs.

   The first spec is `event` (src/data/specs/event.js): a synthetic sensor stream, seeded, with labelled events.
   Three implementations so far:
     core  a program for the lab's RISC-V core (riscv.js), every add, subtract, compare and branch through 32 copies of
           the ALU slice (alu.js, the plan's right slice from design.js). It takes one sample every tick from the
           converter's register, keeps a fast and a slow running average, and reports an event when the two part by
           more than a threshold. Its instructions and cycles are counted by the simulator.
     snn   a send-on-delta encoder (two comparators: a spike up or down when the signal has moved a step since the
           last spike) feeding six leaky integrate-and-fire neurons (paradigms.js lif) that differ only in their gain,
           and one readout neuron that fires when enough of them fire together. Its spikes are counted.
     cim   compute in memory (#1200): the sensor's samples held on a delay line and weighed by one column of memory
           cells, the currents adding on a wire (the weighted sum is the array's physics), read by two comparators.
           Its cell reads are counted. Picked by evidence over p-bits (docs/SPECS.md, "The third machine"; the p-bits'
           prototype is kept on the branch claude/proto-flagship-pbit).

   The harness measures, with NeuroBench's split of correctness and complexity: precision, recall and F1 against the
   labels; latency from onset to detection (ticks, and the core's cycles inside the tick); footprint (bytes),
   operations and activation sparsity; energy (operations times the lab's energy per operation, E16 in paradigms.js);
   the cost of input and output (conversions and the converter's energy, FOM below); adaptability (what
   has to change when the event's shape changes, variant B, and the F1 before and after).

   Every figure carries its mark of how true it is ({ f, by, fact? }, src/data/fidelity.js): the signal is an idea
   (synthetic), the runs are computed by their engines, the energies by the lab's model of each part. The rule: each
   implementation is tuned on the first half of variant A only and scored on the second half, never on what it was
   tuned on. */
import RV from './riscv.js';
import { buildSlice, makeALU } from './alu.js';
import { solutionOf } from './design.js';
import { rng, gauss, lif, E16 } from './paradigms.js';
import { SPECS } from '../data/specs/event.js';
import { ADC_FOM } from '../data/converter.js';
import { CIM_ERR } from './bits.js';

export { SPECS };

/* ---------- the input: one seeded signal, the same for every implementation ---------- */
/* the onsets and heights of the events, drawn once from the seed (the same for every variant) */
function eventsOf(spec) {
  const r = rng(spec.seed), half = spec.length / 2, H = spec.halves, out = [];
  for (const start of [0, half]) {
    let t = start + H.lead;
    while (t <= start + half - H.tail) {
      out.push({ at: t, amp: spec.amp[0] + r() * (spec.amp[1] - spec.amp[0]) });
      t += H.gap[0] + Math.floor(r() * (H.gap[1] - H.gap[0] + 1));
    }
  }
  return out;
}
/* the stream for a variant: { x: values 0..2^bits-1, one per tick, labels: the onsets (ticks), half } */
export function signalOf(spec, variant = 'A') {
  const V = spec.variants[variant], N = spec.length, ev = eventsOf(spec), top = 2 ** spec.bits - 1;
  const r = rng(spec.seed * 7919 + 1), s = new Float64Array(N);
  for (let t = 0; t < N; t++) s[t] = spec.baseline + spec.drift.amp * Math.sin(2 * Math.PI * t / spec.drift.period) + spec.noise * gauss(r);
  for (const e of ev) for (let t = e.at; t < N; t++) {
    const k = t - e.at, h = k < V.rise ? e.amp * (k + 1) / V.rise : e.amp * Math.exp(-(k - V.rise + 1) / V.decay);
    if (k >= V.rise && h < 0.01) break;
    s[t] += h;
  }
  const x = Array.from(s, v => Math.max(0, Math.min(top, Math.round(v))));
  return { x, labels: ev.map(e => e.at), amps: ev.map(e => e.amp), half: N / 2, window: V.window, variant };
}

/* ---------- correctness: each detection matches at most one label, the earliest unmatched one it can ---------- */
/* a detection d finds onset L when L <= d <= L + window */
export function score(detections, labels, window) {
  const used = new Set(), pairs = [];
  for (const d of [...detections].sort((a, b) => a - b)) {
    const L = labels.find(l => !used.has(l) && l <= d && d <= l + window);
    if (L !== undefined) { used.add(L); pairs.push([L, d]); }
  }
  const tp = pairs.length, fp = detections.length - tp, fn = labels.length - tp;
  const precision = detections.length ? tp / detections.length : 0, recall = labels.length ? tp / labels.length : 0;
  const f1 = precision + recall ? 2 * precision * recall / (precision + recall) : 0;
  return { tp, fp, fn, precision, recall, f1, pairs };
}
/* the score on one part of the stream: labels from lo to hi, and the detections from lo to hi plus a window */
function scorePart(dets, sig, lo, hi) {
  return score(dets.filter(d => d >= lo && d < hi + sig.window), sig.labels.filter(l => l >= lo && l < hi), sig.window);
}

/* ---------- implementation 1: a program on the lab's RISC-V core ---------- */
let ALU = null;
/* the core's ALU: the plan's right slice, 32 copies chained carry to carry */
export const coreALU = () => ALU || (ALU = makeALU(buildSlice(solutionOf('alu')).table));
/* the program, its settings written in: th the threshold, kf and kb the shifts of the fast and slow averages (each
   average is kept scaled by 2^k, so it loses nothing: A += x - (A >> k)). It waits for each sample with ebreak, which
   the harness takes as "wait for the next tick" (the simulator has no wfi). The first sample sets both averages; after
   a detection it waits until the averages come back within half the threshold before it can detect again. */
export function coreSource(p, C) {
  return [
    'li s0, ' + C.adc, 'li s1, ' + C.mail, 'li s2, ' + p.th, 'li s3, ' + (p.th >> 1), 'li s4, 0', 'li s5, 1',
    'ebreak',
    'lbu t0, 0(s0)', 'slli s6, t0, ' + p.kf, 'slli s7, t0, ' + p.kb,
    'loop:', 'ebreak', 'addi s4, s4, 1', 'lbu t0, 0(s0)',
    'srai t1, s6, ' + p.kf, 'sub s6, s6, t1', 'add s6, s6, t0',
    'srai t1, s7, ' + p.kb, 'sub s7, s7, t1', 'add s7, s7, t0',
    'srai t1, s6, ' + p.kf, 'srai t2, s7, ' + p.kb, 'sub t3, t1, t2',
    'beqz s5, rearm', 'blt t3, s2, loop', 'sw s4, 0(s1)', 'li s5, 0', 'j loop',
    'rearm:', 'blt t3, s3, arm', 'j loop',
    'arm:', 'li s5, 1', 'j loop'
  ].join('\n');
}
/* steps before the first sample, on the first tick, and on a tick when nothing happens (worked out by hand from the
   program above: li of the mailbox is two instructions, every other li one; each tick ends on the next ebreak) */
export const CORE_STEPS = { setup: 8, first: 4, quiet: 14 };
function stepToHalt(m, prog, limit) {
  const out = [];
  for (let i = 0; !m.halted && i < limit; i++) { const r = RV.step(m, prog); if (!r) break; out.push(r); }
  return out;
}
export function runCore(x, p, spec) {
  const C = spec.core, P = RV.assemble(coreSource(p, C), {});
  if (P.errs.length) throw new Error('spec core: ' + P.errs[0].m);
  const m = RV.machine(P.prog, null, { alu: coreALU() }), limit = C.cyclesPerTick * 16;
  stepToHalt(m, P.prog, limit);
  const dets = [], cyclesIn = [], perTick = [];
  let mem = 0;
  for (let k = 0; k < x.length; k++) {
    RV.st(m, C.adc, 1, x[k]); m.halted = false;
    const c0 = m.cycles;
    for (const r of stepToHalt(m, P.prog, limit)) {
      if (r.act.mem) mem++;
      if (r.act.mem === 'w' && r.memA === C.mail) { dets.push(k); cyclesIn.push(m.cycles - c0); if (r.b !== k) throw new Error('spec core: wrong tick in the mailbox'); }
    }
    if (m.err) throw new Error('spec core: ' + m.err.m);
    perTick.push(m.cycles - c0);
  }
  const regs = new Set();
  for (const e of P.prog) for (const f of ['rd', 'rs1', 'rs2']) if (e[f]) regs.add(e[f]);
  return {
    dets, cyclesIn, perTick, steps: m.steps, cycles: m.cycles, aluOps: m.aluOps, mem, counts: { ...m.counts },
    words: P.prog.map(e => e.word), footprint: P.prog.length * 4 + regs.size * 4,
    overrun: perTick.filter(c => c > C.cyclesPerTick).length, worst: Math.max(...perTick)
  };
}

/* ---------- implementation 2: a population of spiking neurons ---------- */
/* send-on-delta: a spike up (or down) when the signal has moved `delta` steps above (below) the level of the last
   spike, at most one a tick on each channel; two comparators decide every tick */
export function deltaEncode(x, delta, off = [0, 0]) {
  let ref = x[0], spikes = 0;
  const up = [], down = [], du = delta + off[0], dd = delta + off[1];
  for (const v of x) {
    let u = 0, d = 0;
    if (v - ref >= du) { u = 1; ref += delta; } else if (ref - v >= dd) { d = 1; ref -= delta; }
    up.push(u); down.push(d); spikes += u + d;
  }
  return { trains: [up, down], spikes, comparisons: 2 * x.length };
}
/* chip: { seed, gain, cmp } a copy of the design (Ensemble's): each neuron's gain off by a share drawn once, each
   comparator off by steps drawn once; none given, the lab's own chip, exactly as designed. Or { gains, off }: a copy's
   gains and its two comparators' offsets given whole (Ensemble's copies over years, speclevels.js ensembleOf) */
export function runSnn(x, p, spec, chip = {}) {
  const S = spec.snn, n = S.gains.length, r = chip.seed ? rng(chip.seed) : null;
  const gains = chip.gains || (r ? S.gains.map(g => g * (1 + (chip.gain || 0) * gauss(r))) : S.gains);
  const enc = deltaEncode(x, p.delta, chip.off || (r ? [(chip.cmp || 0) * gauss(r), (chip.cmp || 0) * gauss(r)] : undefined));
  /* the population: each neuron adds its gain for a spike up and takes it away for a spike down */
  const pop = lif(enc.trains, gains.map(g => [g, -g]), { threshold: 1, leak: p.leak });
  /* the readout: one neuron that hears every neuron of the population, and fires when k of them fire close together */
  const ro = lif(pop.S, [S.gains.map(() => 1)], { threshold: p.k, leak: S.readoutLeak });
  const dets = [];
  ro.S[0].forEach((s, t) => { if (s && (!dets.length || t - dets[dets.length - 1] >= S.dead)) dets.push(t); });
  /* 16-bit numbers: the weights (population and readout), the potentials, the encoder's level, and the settings
     (delta, leak, k, the readout's leak and rest) */
  const numbers = 2 * n + n + (n + 1) + 1 + 5;
  return {
    dets, enc, pop, ro, events: pop.events + ro.events, dense: pop.dense + ro.dense,
    popSpikes: pop.counts.reduce((a, b) => a + b, 0), footprint: numbers * 2
  };
}

/* ---------- implementation 3: compute in memory, an analog array ---------- */
/* The sensor's voltage is held, tick by tick, on a row of sample-and-hold cells (a delay line of charges); a column of
   memory cells, one per held sample, weighs each by its conductance, and the currents add on one wire (Ohm's law, then
   Kirchhoff's): the weighted sum is the array's physics, not a program. The weights are +1 on the newest n samples and
   -1 on the n samples g ticks before them (a box difference: the recent level against the earlier), so every weight is
   one cell on the plus or the minus line and the sum is zero on a flat line. Each cell is off its weight by a share drawn
   once per chip (the lab's 2%, bits.js CIM_ERR, a guess with its range: fidelity.js CIM_GUESSES cim-room), the same
   mismatch model as paradigms.js crossbar. Two comparators against reference currents read the column every tick: one
   detects when the difference passes n times the threshold, one re-arms it when the difference falls back under half.
   No converter at the input: the array takes the voltage as it is (the stream's 8-bit values stand in for it; their
   rounding, 0.3 steps rms, is small beside the noise). Left out: the held charge's droop, the column's own noise, the
   wires' resistance. chip: { seed, sigma, cmp } overrides the lab's chip (Ensemble's copies): the cells' spread, and
   the comparators' offset in converter steps; chip.w gives a copy's weights whole (its cells years on, speclevels.js) */
/* pJ a cell read (or a held sample written), the array's figure in paradigms.js cimEnergy (0.01 a cell), a guess of the
   lab: fidelity.js CIM_GUESSES cim-cell, with its range */
export const E_CELL = 0.01;
export function cimWeights(p, sigma, seed) {
  const r = rng(seed), w = [], lag = [];
  for (let i = 0; i < p.n; i++) { w.push(1 + sigma * gauss(r)); lag.push(i); }
  for (let i = 0; i < p.n; i++) { w.push(-(1 + sigma * gauss(r))); lag.push(p.n + p.g + i); }
  return { w, lag };
}
export function runCim(x, p, spec, chip = {}) {
  const C = spec.cim, sigma = chip.sigma ?? CIM_ERR, cmp = chip.cmp || 0;
  const W = chip.w ? { w: chip.w, lag: cimWeights(p, 0, 1).lag } : cimWeights(p, sigma, chip.seed ?? C.chip);
  const rows = W.w.length, span = 2 * p.n + p.g, ref = p.n * p.th, dets = [], out = new Float64Array(x.length);
  let armed = true;
  for (let t = 0; t < x.length; t++) {
    /* the delay line starts full of the first sample */
    let sum = 0; for (let i = 0; i < rows; i++) sum += W.w[i] * x[Math.max(0, t - W.lag[i])];
    out[t] = sum / p.n;
    if (armed && sum > ref + cmp * p.n) { dets.push(t); armed = false; } else if (!armed && sum < ref / 2 + cmp * p.n) armed = true;
  }
  const N = x.length;
  /* numbers kept: the cells, the held samples and the three settings, each counted at 2 bytes as the network's are,
     though a cell holds one weight of 1 and a held sample is a charge */
  return { dets, out, reads: rows * N, writes: N, ops: rows * N + N, comparisons: 2 * N, rows, span, footprint: (rows + span + 3) * 2 };
}

/* ---------- the harness ---------- */
const GRID_KEYS = { core: ['th', 'kf', 'kb'], snn: ['delta', 'leak', 'k'], cim: ['n', 'g', 'th'] };
const RUN = { core: runCore, snn: runSnn, cim: runCim };
/* how each implementation is counted: its engine (the mark's by), its operations, its conversions at the input and the
   output, and their energy */
const KIND = {
  core: { by: 'riscv', ops: r => r.steps, conv: (r, N) => N, io: (r, N, spec) => N * E_SAMPLE(spec.bits), sparsity: () => 0 },
  snn: { by: 'paradigms', ops: r => r.events, conv: r => r.enc.comparisons, io: r => r.enc.comparisons * E_SAMPLE(1), sparsity: r => 1 - r.events / r.dense },
  cim: { by: 'paradigms', ops: r => r.ops, conv: r => r.comparisons, io: r => r.comparisons * E_SAMPLE(1), sparsity: () => 0 }
};
export const IMPLS = Object.keys(RUN);
/* every setting of an implementation's grid, in order */
export function gridOf(impl, spec) {
  const G = spec[impl].grid;
  return GRID_KEYS[impl].reduce((all, key) => all.flatMap(p => G[key].map(v => ({ ...p, [key]: v }))), [{}]);
}
/* tune on the first half of a variant only: the setting with the best F1 there (a tie goes to the fewer operations,
   then to the first in the grid) */
export function tune(impl, spec, variant = 'A', sig = signalOf(spec, variant)) {
  let best = null;
  for (const p of gridOf(impl, spec)) {
    const r = RUN[impl](sig.x, p, spec), f1 = scorePart(r.dets, sig, 0, sig.half).f1, ops = KIND[impl].ops(r);
    if (!best || f1 > best.f1 + 1e-12 || (Math.abs(f1 - best.f1) <= 1e-12 && ops < best.ops)) best = { p, f1, ops };
  }
  return { params: best.p, f1: best.f1 };
}
/* the energy of one counted operation, in pJ: a register (or local memory) access and an add (E16, 45 nm, 16-bit) */
export const E_OP = E16.rf + E16.add;
/* the converter: one conversion of `bits` bits costs FOM · 2^bits (joules); a comparator decides one bit. FOM is the
   lab's figure of merit for a converter, from its one home src/data/converter.js (ADC_FOM, a marked guess), which the
   analog lab's engine reads too (analog.js CONST.fom); tests/spec.test.mjs checks the two engines' energies agree */
export const FOM = ADC_FOM;
export const E_SAMPLE = bits => FOM * 2 ** bits * 1e12;
const mark = (v, by, fact) => (fact ? { v, f: 'computed', by, fact } : { v, f: 'computed', by });
const mean = a => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0);

/* every metric of one implementation on one stream, with its settings; correctness on the second half (never tuned on),
   the counts over the whole stream */
export function measure(impl, spec, sig, params, chip) {
  const K = KIND[impl], r = RUN[impl](sig.x, params, spec, chip), by = K.by, N = sig.x.length;
  const sc = scorePart(r.dets, sig, sig.half, spec.length), lat = sc.pairs.map(([L, d]) => d - L);
  const ops = K.ops(r), energy = ops * (impl === 'cim' ? E_CELL : E_OP);
  const conversions = K.conv(r, N), io = K.io(r, N, spec);
  const M = {
    precision: mark(sc.precision, by), recall: mark(sc.recall, by), f1: mark(sc.f1, by),
    latency: mark(mean(lat), by), latencyMax: mark(lat.length ? Math.max(...lat) : 0, by),
    footprint: mark(r.footprint, by), ops: mark(ops, by), opsPerTick: mark(ops / N, by),
    sparsity: mark(K.sparsity(r), by),
    /* the array's energy rests on the lab's guess of a cell's (cim-cell): marked so, by the engine that counts it */
    energy: impl === 'cim' ? { v: energy, f: 'computed', by, guess: 'cim-cell' } : mark(energy, 'paradigms', 'energy-moving-data'),
    conversions: mark(conversions, by), ioEnergy: mark(io, 'analog'), ioShare: mark(io / (io + energy), 'analog'),
    outputs: mark(r.dets.length, by)
  };
  if (impl === 'core') {
    const inHalf = r.dets.map((d, i) => [d, r.cyclesIn[i]]).filter(([d]) => sc.pairs.some(pr => pr[1] === d)).map(([, c]) => c);
    Object.assign(M, { latencyCycles: mark(mean(inHalf), by), cycles: mark(r.cycles, by), aluOps: mark(r.aluOps, by), worstCycles: mark(r.worst, by), overrun: mark(r.overrun, by) });
  } else if (impl === 'snn') {
    Object.assign(M, { spikesIn: mark(r.enc.spikes, by), spikesOut: mark(r.popSpikes, by) });
  } else Object.assign(M, { cells: mark(r.rows, by), reads: mark(r.reads, by) });
  return { impl, variant: sig.variant, params, input: sig.x, dets: r.dets, score: sc, metrics: M, run: r };
}
/* what has to change when the event's shape changes: the core counts the program's instruction words that differ, the
   spiking population the settings that differ */
function changes(impl, spec, a, b) {
  if (impl === 'core') {
    const wa = RV.assemble(coreSource(a, spec.core), {}).prog.map(e => e.word), wb = RV.assemble(coreSource(b, spec.core), {}).prog.map(e => e.word);
    return { changed: wa.filter((w, i) => w !== wb[i]).length, of: wa.length, unit: 'words' };
  }
  if (impl === 'cim') {
    /* the array: the cells whose weight differs (a cell of a longer window, or one that moved with the gap, is written
       again), of the cells the larger of the two uses, beside the settings that differ */
    const A = cimWeights(a, 0, 1), B = cimWeights(b, 0, 1), cell = W => new Map(W.lag.map((l, i) => [l, Math.sign(W.w[i])]));
    const ca = cell(A), cb = cell(B), lags = new Set([...ca.keys(), ...cb.keys()]);
    return { changed: [...lags].filter(l => ca.get(l) !== cb.get(l)).length, of: lags.size, unit: 'cells' };
  }
  const keys = GRID_KEYS.snn;
  return { changed: keys.filter(k => a[k] !== b[k]).length, of: keys.length + spec.snn.gains.length + 2, unit: 'settings' };
}
/* one implementation through the whole harness: tuned on A's first half, measured on A, then on B as it is, then tuned
   again on B's first half and measured */
export function runImpl(impl, spec, sigs = { A: signalOf(spec, 'A'), B: signalOf(spec, 'B') }) {
  const t = tune(impl, spec, 'A', sigs.A), A = measure(impl, spec, sigs.A, t.params);
  const before = measure(impl, spec, sigs.B, t.params), tb = tune(impl, spec, 'B', sigs.B), after = measure(impl, spec, sigs.B, tb.params);
  const ch = changes(impl, spec, t.params, tb.params), by = KIND[impl].by;
  return {
    impl, params: t.params, A, B: { before, after, params: tb.params },
    adapt: { f1Before: mark(before.metrics.f1.v, by), changed: mark(ch.changed, by), of: mark(ch.of, by), unit: ch.unit, f1After: mark(after.metrics.f1.v, by) }
  };
}
/* the spec, every implementation on the same two streams (each made once) */
export function compare(spec = SPECS.event) {
  const sigs = { A: signalOf(spec, 'A'), B: signalOf(spec, 'B') };
  const out = { spec: spec.id, signal: { f: 'idea' }, sigs, labels: sigs.A.labels.length };
  for (const impl of IMPLS) out[impl] = runImpl(impl, spec, sigs);
  return out;
}
