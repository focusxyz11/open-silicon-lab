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
     ensembleOf(m, o)     Ensemble, many copies (and over years, below): CHIPS seeded copies of the machine, each off its design by the spreads
                          of SPREADS (marked guesses, src/data/fidelity.js SPEC_GUESSES and CIM_GUESSES), times o.spread,
                          run on variant A with the settings tuned on the lab's own chip; F1 on the second half, and the
                          share that keeps F1 at least BAR_F1 (the bar: nine of ten)
     verdictsOf(m, W)     the climb's verdicts (src/engines/levels.js climb): Principle and Intuition pass where they are
                          drawn; Engineering by beats; Exact only for the core, whose ALU slice a real tool checked
                          (W, the settled ledger: reality.js exactOf on the plan's ALU), and none for a machine no real
                          tool runs yet: the frontier, an open job, never a guess; Ensemble at the guesses' own spread
                          ten years on (a dial's position never counts, #668)

     challengeOf(m, p)    Engineering's challenge, before any explanation (#1237): one setting of the machine's own grid
                          (the core's also its converter's bits, CH_BITS) for both kinds of event, run by the harness
                          on both streams (each scored on its second half). It passes when it catches both, missing
                          no event (recall 1) with few false alarms (F1 at least BAR_F1), on A and on B, for less
                          energy than today's core as the harness tuned it (by CH_EDGE at least: Engineering is right
                          in ratio, not in the last digit); why says what stopped it. No setting is best on both
                          streams (winnerOf), and a cheaper setting answers later: which trade to keep is the person's,
                          so a try is credited when no earlier passing try beats it on both energy and delay (frontOf)
     ensembleOf(m, o)     also over years (o.years, YEARS): each copy's parts stray further as they age, as the square
                          root of the years (a random walk), by the wear guesses of WEAR (SPEC_GUESSES, each with its
                          range): the array's cells drift off their weights, the neurons' gains and every comparator's
                          offset wander, the core's converter's offset too. The core's program has nothing analog to
                          drift; how far its logic slows with age is not modelled (its slack, coreSlack: it uses at
                          most 17 of its 64 cycles a tick). Year 0 is the copies as made.
                          Ensemble's verdict is at ENSEMBLE_YEARS (ten), at the guesses' own spread
     climbOf(m, p, W)     a setting of the challenge kept on the ledger as a climb (#1236), judged again from the setting
                          alone (src/engines/ledger.js climbsAt): the machine's own judges, with Engineering's the
                          challenge on your setting (challengeOf passes); Exact the machine's (the core's ALU as a real
                          tool checked it, W), asked only once the climb reaches it. Ensemble's copies run the harness's
                          own setting, never yours, so for a climb it has no judge yet: the frontier, never a guess. Null
                          when the setting is not one of the challenge's grid as written. Its measures: the energy and the
                          delay of the challenge (both lower is better), the trade the person chooses */
import { SPECS, compare, measure, runCore, runSnn, runCim, deltaEncode, cimWeights, CORE_STEPS, E_OP, E_SAMPLE, E_CELL } from './spec.js';
import { rng, gauss, K_B } from './paradigms.js';
import { CIM_ERR } from './bits.js';
import { exactOf } from './reality.js';
import { solutionOf } from './design.js';
import { climb } from './levels.js';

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

/* ---------- Engineering's challenge: one setting, both kinds of event ---------- */
/* the core's converter, from three bits to its eight: fewer bits, a cheaper conversion (FOM · 2^bits), a coarser sample */
export const CH_BITS = [3, 4, 5, 6, 7, 8];
/* how much less energy than today's core counts as less: a twentieth (Engineering is right in ratio, not in the last digit) */
export const CH_EDGE = 0.05;
/* the settings you set, in order: the machine's own grid (spec.js gridOf's keys), and the core's converter bits */
export const challengeKeys = m => Object.keys(spec[m].grid).concat(m === TODAY ? ['bits'] : []);
export const challengeValues = (m, k) => (k === 'bits' ? CH_BITS : spec[m].grid[k]);
/* where you start: the setting the harness tuned on A's first half, at the core's own eight bits */
export const challengeStart = m => Object.assign({}, engineering()[m].params, m === TODAY ? { bits: spec.bits } : {});
/* every setting of the challenge's grid */
export const settingsOf = m => challengeKeys(m).reduce((all, k) => all.flatMap(p => challengeValues(m, k).map(v => ({ ...p, [k]: v }))), [{}]);
/* the core's input through a converter of fewer bits: the lower bits dropped, the value kept on the same scale */
export const quantize = (x, bits) => (bits >= spec.bits ? x : x.map(v => (v >> (spec.bits - bits)) << (spec.bits - bits)));
const runs = new Map();
/* one setting on one stream, through the harness (spec.js measure): F1, the mean delay (ticks) and the energy (nJ) */
function runOn(m, p, v) {
  const key = m + '|' + v + '|' + challengeKeys(m).map(k => p[k]).join(',');
  if (runs.has(key)) return runs.get(key);
  const r = engineering(), bits = m === TODAY ? (p.bits ?? spec.bits) : spec.bits;
  const S = m === TODAY && bits !== spec.bits ? Object.assign({}, spec, { bits }) : spec, sig = S === spec ? r.sigs[v] : Object.assign({}, r.sigs[v], { x: quantize(r.sigs[v].x, bits) });
  const M = measure(m, S, sig, p).metrics;
  const out = { f1: M.f1.v, recall: M.recall.v, precision: M.precision.v, delay: M.latency.v, energy: totalOf(M) / 1000, io: M.ioShare.v, footprint: M.footprint.v };
  runs.set(key, out);
  return out;
}
/* a stream caught: every event found (recall 1) and few false alarms (F1 at least BAR_F1) */
const catches = r => r.recall >= 1 - 1e-9 && r.f1 >= BAR_F1 - 1e-9;
/* the bar: today's core as the harness tuned it, at its eight bits, on both streams */
export const challengeBar = () => { const p = challengeStart(TODAY), A = runOn(TODAY, p, 'A'), B = runOn(TODAY, p, 'B'); return { energy: Math.max(A.energy, B.energy), delay: Math.max(A.delay, B.delay), A, B }; };
export function challengeOf(m, p) {
  if (!MACHINES.includes(m)) return null;
  const q = {}; for (const k of challengeKeys(m)) { const vs = challengeValues(m, k); q[k] = vs.includes(p[k]) ? p[k] : challengeStart(m)[k]; }
  const A = runOn(m, q, 'A'), B = runOn(m, q, 'B'), bar = challengeBar();
  const energy = Math.max(A.energy, B.energy), delay = Math.max(A.delay, B.delay);
  const missed = !catches(A) || !catches(B) ? (A.recall < 1 - 1e-9 || B.recall < 1 - 1e-9 ? 'miss' : 'alarm') : null, cheaper = energy < bar.energy * (1 - CH_EDGE);
  return { m, p: q, A, B, energy, delay, caught: !missed, cheaper, passes: !missed && cheaper, why: missed || (cheaper ? null : 'dear'), bar };
}
/* your best, kept as a front: the passing tries that no other passing try beats on both energy and delay (a tie on
   both keeps the first) */
export function frontOf(tries) {
  const ok = tries.filter(c => c && c.passes);
  return ok.filter((c, i) => !ok.some((o, j) => j !== i && o.energy <= c.energy && o.delay <= c.delay && (o.energy < c.energy || o.delay < c.delay || j < i)));
}
/* a try is credited when it is on the front of every passing try so far, itself included */
export const credited = (c, tries) => !!c && c.passes && frontOf(tries.concat([c])).includes(c);
/* the setting that wins one stream alone: the least energy that catches its events (missing none, F1 at least BAR_F1),
   a tie to the sooner. Run over the whole grid, for the test that no setting wins both */
export function winnerOf(m, v) {
  let best = null;
  for (const p of settingsOf(m)) {
    const r = runOn(m, p, v);
    if (!catches(r)) continue;
    if (!best || r.energy < best.r.energy - 1e-12 || (Math.abs(r.energy - best.r.energy) <= 1e-12 && r.delay < best.r.delay)) best = { p, r };
  }
  return best;
}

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
export const ENSEMBLE_START = { spread: 1, years: 0 };
export const SPREAD_RANGE = [0.5, 4];
/* wear over years (#1237): how far each part strays after one year, growing as the square root of the years (a random
   walk), each a guess with its range (SPEC_GUESSES): a memory cell's weight (a share), a neuron's gain (a share), a
   comparator's offset (converter steps: the neurons' encoder, the array's readout and the core's converter). The spread
   dial multiplies these too. The years you see, and the term the verdict is taken at */
export const CELL_DRIFT = 0.01, NEURON_DRIFT = 0.01, CMP_DRIFT = 0.25;
export const WEAR = { core: ['spec-cmp-drift'], snn: ['spec-neuron-drift', 'spec-cmp-drift'], cim: ['spec-cell-drift', 'spec-cmp-drift'] };
export const YEARS = [0, 1, 2, 5, 10, 20], ENSEMBLE_YEARS = 10;
/* each copy's wear is drawn from a stream of its own, so year 0 is exactly the copy as made */
const WEAR_SEED = 7919;
/* the core's input through one copy's converter: each sample scaled and shifted, rounded, held to its bits */
export function convert(x, gain, offset, bits = spec.bits) {
  const top = 2 ** bits - 1;
  return x.map(v => Math.max(0, Math.min(top, Math.round(v * (1 + gain) + offset))));
}
const cache = new Map();
export function ensembleOf(m, o = {}) {
  const k = Math.max(SPREAD_RANGE[0], Math.min(SPREAD_RANGE[1], +(o.spread ?? 1))), y = Math.max(0, +(o.years ?? 0)), key = m + '|' + k + '|' + y;
  if (cache.has(key)) return cache.get(key);
  const r = engineering(), sig = r.sigs.A, p = r[m].params, chips = [], age = k * Math.sqrt(y);
  for (let c = 0; c < CHIPS; c++) {
    const seed = 1000 + c, w = rng(seed * WEAR_SEED + 1);
    let f1;
    if (m === 'core') {
      const g = rng(seed), gain = ADC_GAIN * k * gauss(g), off = ADC_OFFSET * k * gauss(g) + CMP_DRIFT * age * gauss(w);
      f1 = measure('core', spec, Object.assign({}, sig, { x: convert(sig.x, gain, off) }), p).metrics.f1.v;
    } else if (m === 'snn') {
      /* the copy as made, drawn as runSnn draws it, then its wear */
      const g = rng(seed), gains = spec.snn.gains.map(v => v * (1 + NEURON_GAIN * k * gauss(g))), off = [CMP_OFFSET * k * gauss(g), CMP_OFFSET * k * gauss(g)];
      f1 = measure('snn', spec, sig, p, { gains: gains.map(v => v * (1 + NEURON_DRIFT * age * gauss(w))), off: off.map(v => v + CMP_DRIFT * age * gauss(w)) }).metrics.f1.v;
    } else {
      const W = cimWeights(p, CIM_ERR * k, seed), cmp = CMP_OFFSET * k * gauss(rng(seed * 31 + 7));
      f1 = measure('cim', spec, sig, p, { w: W.w.map(v => v + Math.sign(v) * CELL_DRIFT * age * gauss(w)), cmp: cmp + CMP_DRIFT * age * gauss(w) }).metrics.f1.v;
    }
    chips.push({ seed, f1, ok: f1 >= BAR_F1 - 1e-9 });
  }
  const ok = chips.filter(c => c.ok).length, res = { m, spread: k, years: y, chips, ok, share: ok / CHIPS, passes: ok / CHIPS >= BAR_SHARE - 1e-9, worst: Math.min(...chips.map(c => c.f1)) };
  cache.set(key, res);
  return res;
}
/* the core's slack: the most cycles it used in any tick of the harness's runs, of the budget a tick */
export const coreSlack = () => { const r = engineering().core; return { used: Math.max(r.A.metrics.worstCycles.v, r.B.before.metrics.worstCycles.v, r.B.after.metrics.worstCycles.v), of: spec.core.cyclesPerTick }; };
/* the copies over the years of YEARS: each year's ensemble, and each copy's first year under the bar (null: never) */
export function wearOf(m, o = {}) {
  const at = YEARS.map(years => ensembleOf(m, Object.assign({}, o, { years })));
  return { m, years: YEARS, at, fails: at[0].chips.map((c, i) => { const j = at.findIndex(E => !E.chips[i].ok); return j < 0 ? null : YEARS[j]; }) };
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
    ensemble: ensembleOf(m, { spread: 1, years: ENSEMBLE_YEARS }).passes
  };
}

/* a climb of the ledger (#1236): the verdicts in order, each asked only once the ones before it passed; Ensemble none */
export function climbOf(m, p, W) {
  if (!MACHINES.includes(m) || !p || typeof p !== 'object' || Array.isArray(p)) return null;
  const keys = challengeKeys(m);
  if (Object.keys(p).length !== keys.length || !keys.every(k => Object.hasOwn(p, k) && challengeValues(m, k).includes(p[k]))) return null;
  const C = challengeOf(m, p), v = { principle: principleOf(m).over > 1 };
  if (v.principle) v.intuition = true;
  if (v.intuition) v.engineering = C.passes;
  if (v.engineering) { const X = m === TODAY ? coreExact(W) : null; v.exact = X && X.state === 'checked' ? true : X && X.state === 'differs' ? false : null; }
  const c = climb(v);
  return { key: m + ':' + keys.map(k => p[k]).join(','), height: c.passed.length, at: c.at, verdict: c.verdict, next: c.next || null, today: false,
    axes: [[C.energy, 'lower'], [C.delay, 'lower']], why: C.why };
}
