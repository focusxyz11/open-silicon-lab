/* The flagship's machines at their levels (#1201, docs/SPECS.md "The three machines at their levels", docs/ONE-WORLD.md §4):
   the three machines of the event spec (src/engines/spec.js: the RISC-V core, the spiking neurons, compute in memory),
   each a row of the grid of levels (src/data/levels.js), climbing the same five judges on the same task with today's
   computer, the core, as the bar. Pure logic, no DOM, no words; the view is src/v2/levels/machines.js, the tests
   tests/speclevels.test.mjs.

     principleOf(m, o)    Principle, no chip shape: the closed form of one tick's energy by the machine's mechanism, against
                          how busy the input is (o.a, spikes a tick on a send-on-delta channel) and the converter's bits
                          (o.bits, the core's): the core works out every sample, the spiking neurons pay for each spike, the
                          array reads its cells every tick; beside the floor of one decision, kT ln 2. pJ a tick
     traceOf(m, k)        Intuition, larger than life: one event of the stream (the k-th of the first half of variant A),
                          the machine's inner signals as its engine runs them (the core's two averages, the spikes and the
                          neurons that fire, the column's current), for painting only: rough, and never fed to another level
     engineering()        Engineering, the head-to-head: the spec harness's results, all three on the same input
                          (spec.js compare), made once
     beats(m, R)          Engineering's judge: today's core is the bar; another machine beats it when its F1 on both
                          variants (retuned on B) is within BEAT_F1 of the core's and its energy, work and input together,
                          is lower
     ensembleOf(m, o)     Ensemble, many copies: CHIPS seeded copies of the machine, each off its design by the spreads
                          of SPREADS (marked guesses, src/data/fidelity.js SPEC_GUESSES and CIM_GUESSES), times o.spread,
                          run on variant A with the settings tuned on the lab's own chip; F1 on the second half, and the
                          share that keeps F1 at least BAR_F1 (the bar: nine of ten)
     verdictsOf(m, W)     the climb's verdicts (src/engines/levels.js climb): Principle and Intuition pass where they are
                          drawn; Engineering by beats; Exact only for the core, whose ALU slice a real tool checked
                          (W, the settled ledger: reality.js exactOf on the plan's ALU), and none for a machine no real
                          tool runs yet: the frontier, an open job, never a guess; Ensemble at the guesses' own spread
                          (a dial's position never counts, #668)

   Wear over years is left out: no machine's wear has a figure here yet (an open job, said by the view). */
import { SPECS, compare, measure, runCore, runSnn, runCim, deltaEncode, CORE_STEPS, E_OP, E_SAMPLE, E_CELL } from './spec.js';
import { rng, gauss, K_B } from './paradigms.js';
import { CIM_ERR } from './bits.js';
import { exactOf } from './reality.js';
import { solutionOf } from './design.js';

export const MACHINES = ['core', 'snn', 'cim'];
export const TODAY = 'core';
const spec = SPECS.event;

/* ---------- Principle: closed forms ---------- */
export const PRINCIPLE_START = { a: 0.25, bits: 8 };
export const PRINCIPLE_RANGE = { a: [0, 1], bits: [1, 12] };
/* the floor of one decision at room temperature (Landauer, kT ln 2), pJ */
export const FLOOR = K_B * 300 * Math.LN2 * 1e12;
export const CIM_CELLS = 2;   /* the smallest box difference: one cell on the plus line, one on the minus */
export function principleOf(m, o = {}) {
  const a = Math.max(0, Math.min(1, o.a ?? PRINCIPLE_START.a)), bits = Math.round(o.bits ?? PRINCIPLE_START.bits), n = spec.snn.gains.length;
  let work, io, decisions;
  if (m === 'core') { work = CORE_STEPS.quiet * E_OP; io = E_SAMPLE(bits); decisions = 1; }
  else if (m === 'snn') { work = 2 * a * n * E_OP; io = 2 * E_SAMPLE(1); decisions = 2; }
  else if (m === 'cim') { work = (CIM_CELLS + 1) * E_CELL; io = 2 * E_SAMPLE(1); decisions = 2; }
  else return null;
  const e = work + io;
  return { m, a, bits, work, io, e, floor: FLOOR * decisions, over: e / (FLOOR * decisions) };
}
/* the curve of a machine's energy a tick against the activity, k points from 0 to 1 */
export const principleCurve = (m, bits, k = 41) => Array.from({ length: k }, (_, i) => principleOf(m, { a: i / (k - 1), bits }).e);

/* ---------- Engineering: the harness, once ---------- */
let R = null;
export const engineering = () => R || (R = compare(spec));
export const BEAT_F1 = 0.1;
const totalOf = M => M.energy.v + M.ioEnergy.v;
export function beats(m, r = engineering()) {
  if (m === TODAY) return true;
  const me = r[m], bar = r[TODAY];
  if (!me) return false;
  const f1 = me.A.metrics.f1.v >= bar.A.metrics.f1.v - BEAT_F1 && me.B.after.metrics.f1.v >= bar.B.after.metrics.f1.v - BEAT_F1;
  return f1 && totalOf(me.A.metrics) < totalOf(bar.A.metrics);
}
export const totalEnergy = totalOf;

/* ---------- Intuition: one event, larger than life ---------- */
export const TRACE = { before: 16, after: 56 };
export function traceOf(m, k = 2) {
  const r = engineering(), sig = r.sigs.A, first = sig.labels.filter(l => l < sig.half);
  const i = Math.max(0, Math.min(first.length - 1, Math.round(k))), on = first[i], lo = on - TRACE.before, hi = on + TRACE.after;
  const p = r[m].params, x = sig.x.slice(lo, hi), out = { m, k: i, of: first.length, on, lo, hi, x, params: p };
  if (m === 'core') {
    /* the program's two averages, scaled back (coreSource: A += x - (A >> k)) */
    let f = sig.x[0] << p.kf, s = sig.x[0] << p.kb; const fast = [], slow = [];
    for (let t = 1; t < hi; t++) { f += sig.x[t] - (f >> p.kf); s += sig.x[t] - (s >> p.kb); if (t >= lo) { fast.push(f >> p.kf); slow.push(s >> p.kb); } }
    const run = runCore(sig.x, p, spec);
    Object.assign(out, { fast, slow, th: p.th, dets: run.dets.filter(d => d >= lo && d < hi), perTick: run.steps / sig.x.length });
  } else if (m === 'snn') {
    const run = runSnn(sig.x, p, spec), enc = deltaEncode(sig.x, p.delta);
    Object.assign(out, { up: enc.trains[0].slice(lo, hi), down: enc.trains[1].slice(lo, hi), fired: Array.from({ length: hi - lo }, (_, j) => run.pop.S.reduce((c, S) => c + S[lo + j], 0)),
      dets: run.dets.filter(d => d >= lo && d < hi), perTick: run.enc.spikes / sig.x.length, neurons: spec.snn.gains.length });
  } else {
    const run = runCim(sig.x, p, spec);
    Object.assign(out, { col: Array.from(run.out.slice(lo, hi)), th: p.th, dets: run.dets.filter(d => d >= lo && d < hi), cells: run.rows, span: run.span, perTick: run.reads / sig.x.length });
  }
  return out;
}

/* ---------- Ensemble: many copies ---------- */
/* each machine's spread from its design, a copy at a time: the core's converter (its offset in steps and its gain's error,
   the core itself copies exactly), each neuron's gain and each comparator's offset (steps), each memory cell's weight
   (the lab's 2%, cim-room) and its comparators. Each a guess with its range (fidelity.js SPEC_GUESSES, CIM_GUESSES) */
export const ADC_OFFSET = 1, ADC_GAIN = 0.01, NEURON_GAIN = 0.05, CMP_OFFSET = 1;
export const SPREADS = { core: ['spec-adc-offset', 'spec-adc-gain'], snn: ['spec-neuron-gain', 'spec-cmp-offset'], cim: ['cim-room', 'spec-cmp-offset'] };
export const CHIPS = 24, BAR_F1 = 0.9, BAR_SHARE = 0.9;
export const ENSEMBLE_START = { spread: 1 };
export const SPREAD_RANGE = [0.5, 4];
/* the core's input through one copy's converter: each sample scaled and shifted, rounded, held to its bits */
export function convert(x, gain, offset, bits = spec.bits) {
  const top = 2 ** bits - 1;
  return x.map(v => Math.max(0, Math.min(top, Math.round(v * (1 + gain) + offset))));
}
const cache = new Map();
export function ensembleOf(m, o = {}) {
  const k = Math.max(SPREAD_RANGE[0], Math.min(SPREAD_RANGE[1], +(o.spread ?? 1))), key = m + '|' + k;
  if (cache.has(key)) return cache.get(key);
  const r = engineering(), sig = r.sigs.A, p = r[m].params, chips = [];
  for (let c = 0; c < CHIPS; c++) {
    const seed = 1000 + c;
    let f1;
    if (m === 'core') {
      const g = rng(seed), gain = ADC_GAIN * k * gauss(g), off = ADC_OFFSET * k * gauss(g);
      f1 = measure('core', spec, Object.assign({}, sig, { x: convert(sig.x, gain, off) }), p).metrics.f1.v;
    } else if (m === 'snn') f1 = measure('snn', spec, sig, p, { seed, gain: NEURON_GAIN * k, cmp: CMP_OFFSET * k }).metrics.f1.v;
    else f1 = measure('cim', spec, sig, p, { seed, sigma: CIM_ERR * k, cmp: CMP_OFFSET * k * gauss(rng(seed * 31 + 7)) }).metrics.f1.v;
    chips.push({ seed, f1, ok: f1 >= BAR_F1 - 1e-9 });
  }
  const ok = chips.filter(c => c.ok).length, res = { m, spread: k, chips, ok, share: ok / CHIPS, passes: ok / CHIPS >= BAR_SHARE - 1e-9, worst: Math.min(...chips.map(c => c.f1)) };
  cache.set(key, res);
  return res;
}

/* ---------- the climb ---------- */
/* the core's Exact: the plan's ALU slice, the arithmetic every instruction goes through, as a real tool (Yosys) checked it
   on the ledger; the program and the converter no tool checks */
export const coreExact = W => (W ? exactOf(W, 'alu', solutionOf('alu')) : null);
export function verdictsOf(m, W) {
  if (!MACHINES.includes(m)) return {};
  const X = m === TODAY ? coreExact(W) : null;
  return {
    principle: principleOf(m).over > 1,
    intuition: true,
    engineering: beats(m),
    exact: m === TODAY ? (X && X.state === 'checked' ? true : X && X.state === 'differs' ? false : null) : null,
    ensemble: ensembleOf(m, ENSEMBLE_START).passes
  };
}
