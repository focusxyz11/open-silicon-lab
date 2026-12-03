/* Sensitivity, computed (#669, docs/SYSTEM.md 4b "What a model card holds"): which input moves a model's answer most.
   Every input of a card (src/data/models.js) that is a number is nudged by a tenth either way through its engine, and
   the outputs are ranked one by one by how far the nudges moved them. Nothing here is typed: the ranking, the band (the
   least and most each output reached under the nudges) and a rival model's answers all come from running the engine.
   Pure, no DOM, no words; tests in tests/models.test.mjs.

   The rules of a nudge:
   - a side the engine refuses (budget's problem(): a volt too low for the clock), or answers with a number that is not
     finite (a switch that never turns off), is no answer on that side, not a failure;
   - a value is held inside its range (the engine's own: path's V_RANGE and fidelity.js GUESSES, switch's OWN_RANGE,
     budget's RANGE) and the side says it was held (clamped);
   - a whole number (budget's batch and converter bits) moves at least one whole step, and the side says how far it
     really moved (by: the share it moved, 0.1 or more);
   - an input that is a set of numbers (path's block-trip, a share for each place the stack can compute) moves all of
     them by the same share;
   - outputs are ranked each on its own (a nudge of the gate's wire leaves the mind's energy where it is and moves only
     its share spent moving bits), never in one list for all.

   The runners, one per card (RUNS): the engine run from where the card starts (base), the range of each input, which
   are whole numbers, and run(inputs) -> { <out>: number } or null when refused. They call the engines' exported
   functions only (path's carry, switch's switchOf, budget's budget; design's build and timing's timeDesign, litho's
   euv, fabline's overlay and isoLimit, chip's dieOf, tiers' heat and links), so they follow the engines as they
   change. */
import { NUDGE, CARDS, RIVALS } from '../data/models.js';
import { budget, JOB, PLAN, RANGE } from './budget.js';
import { lowestSafe } from './clockpower.js';
import * as SW from './switch.js';
import * as P from './path.js';
import * as A from './arch.js';
import { EXAMPLE, V_RANGE, CARE } from '../data/path.js';
import { GUESSES } from '../data/fidelity.js';
import { build as buildDesign, START_DESIGN } from './design.js';
import { timeDesign } from './timing.js';
import { clocksOf, CLOCK_EXAMPLE } from './placer.js';
import { euv, EUV_DEFAULTS, EUV_RANGE } from './litho.js';
import { overlay, isoLimit, OVERLAY_DEFAULTS, OVERLAY_RANGE } from './fabline.js';
import { dieOf } from './chip.js';
import * as T from './tiers.js';
import { meshFidelity } from './mesh.js';
import { rad } from './paradigms.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const isNum = v => typeof v === 'number' && Number.isFinite(v);

/* one input nudged to one side (-1 or +1): { at (the value given), by (the share it really moved), clamped } */
export function nudged(value, side, range, whole = false, step = NUDGE) {
  if (value && typeof value === 'object') {
    const parts = Object.entries(value).map(([k, v]) => [k, nudged(v, side, range, whole, step)]);
    return { at: Object.fromEntries(parts.map(([k, n]) => [k, n.at])), by: Math.max(...parts.map(([, n]) => n.by)), clamped: parts.some(([, n]) => n.clamped) };
  }
  let at = value * (1 + side * step);
  if (whole) at = side > 0 ? Math.max(Math.round(at), value + 1) : Math.min(Math.round(at), value - 1);
  let clamped = false;
  if (range) { const c = clamp(at, range[0], range[1]); clamped = c !== at; at = c; }
  return { at, by: value ? Math.abs(at - value) / Math.abs(value) : Math.abs(at - value), clamped };
}

/* The sensitivity of a run: run(inputs) -> { <out>: number } or null; base: the inputs where it starts; keys: the inputs
   nudged; outs: the outputs ranked; o.range(key) and o.whole(key). Returns { base: { <out> }, nudges: [{ key, lo, hi }]
   (each side { at, by, clamped, out: { <out> } or null when no answer }), rank: { <out>: [{ key, swing, by, lo, hi }] }
   (swing: the spread the two sides made, over the base, most first; by: the most a side that answered moved, so a whole
   number's step is never mistaken for a tenth; a key with no answer either side is left out),
   band: { <out>: [least, most] } (over the base and every side answered) } */
export function sensitivityOf(run, base, keys, outs, o = {}) {
  const at0 = run(base);
  if (!at0) return null;
  const range = o.range || (() => null), whole = o.whole || (() => false);
  const answer = r => (r && outs.every(k => isNum(r[k])) ? Object.fromEntries(outs.map(k => [k, r[k]])) : null);
  const b = answer(at0);
  if (!b) return null;
  const nudges = keys.map(key => {
    const side = s => { const n = nudged(base[key], s, range(key), whole(key)); return { ...n, out: n.at === base[key] ? null : answer(run({ ...base, [key]: n.at })) }; };
    return { key, lo: side(-1), hi: side(1) };
  });
  const rank = {}, band = {};
  for (const out of outs) {
    rank[out] = nudges.filter(n => n.lo.out || n.hi.out).map(n => {
      const vals = [n.lo.out, n.hi.out].filter(Boolean).map(r => r[out]).concat(b[out]);
      return { key: n.key, swing: (Math.max(...vals) - Math.min(...vals)) / Math.max(1e-300, Math.abs(b[out])), by: Math.max(n.lo.out ? n.lo.by : 0, n.hi.out ? n.hi.by : 0),
        lo: n.lo.out ? n.lo.out[out] : null, hi: n.hi.out ? n.hi.out[out] : null };
    }).sort((x, y) => y.swing - x.swing);
    const all = nudges.flatMap(n => [n.lo.out, n.hi.out]).filter(Boolean).map(r => r[out]).concat(b[out]);
    band[out] = [Math.min(...all), Math.max(...all)];
  }
  return { base: b, nudges, rank, band };
}

/* ---- the runners, one per card ---- */

/* the carry: today's computer (the lab's example) and its supply voltage, the guesses set as a what-if (never kept: a
   result that holds one is refused by the record and the ledger, path.js) */
const PATH_GUESSES = ['gate-wire', 'block-trip', 'heat-limit', 'bond-rate'];
const pathRun = {
  base: () => Object.assign({ V: EXAMPLE.V }, Object.fromEntries(PATH_GUESSES.map(id => [id, P.guessNow(id)]))),
  range: k => (k === 'V' ? V_RANGE : GUESSES[k] ? GUESSES[k].range : null),
  whole: () => false,
  run: x => {
    const R = P.carry(P.stackOf(A.TODAY, { ...EXAMPLE, V: x.V }), { assume: Object.fromEntries(PATH_GUESSES.map(id => [id, x[id]])) });
    return R && R.rungs && R.rungs.mind ? R.rungs.mind.hands : null;
  }
};

/* the switch: an invented material in today's shape and way of switching, its dials from where they start */
const switchRun = {
  base: () => ({ ...SW.OWN_START }),
  range: k => SW.OWN_RANGE[k] || null,
  whole: () => false,
  run: x => SW.switchOf({ mat: 'own', shape: SW.START.shape, mech: SW.START.mech, own: x })
};

/* the energy of one answer: today's plan, its voltage the lowest that runs at its clock (as budget.js sets it) */
const budgetRun = {
  base: () => ({ ...PLAN, volt: lowestSafe(PLAN.clock) }),
  range: k => RANGE[k] || null,
  whole: k => k === 'batch' || k === 'adcBits',
  run: x => { const r = budget(JOB, x); return r.ok ? r : null; }
};

/* ---- the engines your chip is designed and made by (#828), each from the lab's example ---- */
const once = f => { let v; return () => (v === undefined ? (v = f()) : v); };
/* the design: the lab's example design, built once (its text is a choice, not a number) and timed against a clock: the
   lab's example clock to start (placer.js, x1.12 of its hand placement's delay); slack is what is left of the period */
const EX_DESIGN = once(() => buildDesign(START_DESIGN));
const designRun = {
  base: () => ({ period: clocksOf(EX_DESIGN())[CLOCK_EXAMPLE] }),
  range: () => null,
  whole: () => false,
  run: x => { const r = timeDesign(EX_DESIGN(), x.period); return r ? { slack: r.slack } : null; }
};
/* the print: today's EUV scanner at the line's dose (the care of the lab's example), its mirrors a whole number */
const lithoRun = {
  base: () => ({ ...EUV_DEFAULTS, dose: CARE.dose[EXAMPLE.care] }),
  range: k => EUV_RANGE[k] || null,
  whole: k => k === 'mirrors',
  run: x => euv(x)
};
/* the line's own steps: a via landing on the wire below it (the chance one misses it), and the specks a cubic
   metre of the cleanroom's air holds at the size counted (micrometres), in the class the lab's example's care sets */
const fablineRun = {
  base: () => ({ ...OVERLAY_DEFAULTS, size: 0.1 }),
  range: k => OVERLAY_RANGE[k] || null,
  whole: () => false,
  run: x => ({ p: overlay(x).p, perM3: isoLimit(CARE.clean[EXAMPLE.care], x.size) })
};
/* the die at Test: today's computer's die as the carry hands it, on the line it is made on (its specks and pace) */
const EX_LINE = once(() => { const R = P.carry(P.stackOf(A.TODAY, EXAMPLE)); return { area: R.rungs.chip.hands.area, defects: R.fab.defects, pace: R.fab.pace }; });
const chipRun = {
  base: () => ({ ...EX_LINE() }),
  range: () => null,
  whole: () => false,
  run: x => { const d = dieOf(x.area, x.defects, x.pace); return { dies: d.dies, yield: d.yield, cost: d.cost }; }
};
/* the package: the stacked shape (tiers.js SHAPE_AT) at the lab's example package. The hottest tier's rise over the
   coolant, solved again with a bond layer's and the board's resistances nudged (tiers.js heat, the powers its build
   gives), and the links the busiest pair of tiers needs at the job's pace for the bits a bond carries (a guess) */
const EX_PACK = once(() => { const S = T.packSetting(T.SHAPE_AT.tiers, T.PACK0.pitch, T.PACK0.sink), B = T.build(S);
  return { S, B, powers: (B.memTier ? [B.memW] : []).concat(new Array(B.s.tiers).fill(B.logicW / B.s.tiers)) }; });
const tiersRun = {
  base: () => ({ rb: T.bondR(T.PACK0.pitch), rd: T.R_BOARD, rate: T.BOND_RATE }),
  range: k => (k === 'rate' ? GUESSES['bond-rate'].range : null),
  whole: () => false,
  run: x => { const E = EX_PACK(), hot = Math.max(...T.heat(E.powers, E.B.footprint, E.B.s.cool, E.B.pack.sink, x.rb, x.rd)); return { rise: hot - T.T_COOL, need: T.links(E.S, x.rate).need }; }
};

/* the light mesh (#844): the lab's 4-input mesh at 2 degrees of phase noise, the size a whole number and the noise in
   degrees (the light lab's steps, mesh.js LIGHT_NOISES), its mean fidelity over the lab's 200 passes; its table and seed are choices */
const meshRun = {
  base: () => ({ noise: 2, n: 4 }),
  range: k => (k === 'noise' ? [0, 10] : [2, 8]),
  whole: k => k === 'n',
  run: x => ({ fidelity: meshFidelity({ n: x.n, noise: rad(x.noise) }) })
};

export const RUNS = { path: pathRun, switch: switchRun, budget: budgetRun, design: designRun, litho: lithoRun, fabline: fablineRun, chip: chipRun, tiers: tiersRun, mesh: meshRun };

/* A rival pair (models.js RIVALS): both sides run through the engine. Returns { alone, served, ratio (alone over
   served), differs, why, fact, at: { alone, served } (the values of the input that differs) } */
export function rivalOf(id) {
  const R = RIVALS[id], E = R && RUNS[R.engine];
  if (!E) return null;
  const base = E.base(), a = E.run({ ...base, ...R.alone }), s = E.run({ ...base, ...R.served });
  if (!a || !s) return null;
  return { alone: a[R.out], served: s[R.out], ratio: a[R.out] / s[R.out], differs: R.differs, why: R.why, fact: R.fact,
    at: { alone: R.alone[R.differs], served: R.served[R.differs] } };
}

/* A card computed: the card's data with each input's range (the engine's), the sensitivity and band of its outputs, and
   its rival's answers. Returns null for an engine with no card */
export function modelOf(engine) {
  const C = CARDS[engine], E = RUNS[engine];
  if (!C || !E) return null;
  const base = E.base(), S = sensitivityOf(E.run, base, C.keys, C.out, E);
  return { engine, ...C, ranges: Object.fromEntries(C.keys.map(k => [k, E.range(k)])), base, sensitivity: S, band: S ? S.band : null, rival: C.rival ? rivalOf(C.rival) : null };
}
