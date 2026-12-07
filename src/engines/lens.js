/* The lenses at a level, as models (#304): each of the core questions, seen at a level, is a rule over the facts its
   parts carry (src/data/partfacts.js), with one control and the measures it moves. Every number comes from an
   engine of the lab or from the parts' own geometry, never written here: the energies of a sum and a fetch from
   src/engines/paradigms.js (E16, after Horowitz's 45 nm table, facts.json energy-moving-data), an AI answer's energy
   from src/engines/budget.js, the rebound from Jevons' bet (src/engines/bet.js), copies that drift from Brain or copy
   (src/engines/mortal.js), the memory array adding with currents from compute in memory (src/engines/paradigms.js),
   and layouts a program draws from the bench's place-and-route (src/engines/bench.js), the seeing of Body and world
   (src/engines/body.js), the gates of Emergence (src/engines/emerge.js) and the memory wall of the question on time
   (src/engines/time.js). Pure, no DOM; drawn by
   src/v2/lenspaint.js; tests in tests/lens.test.mjs.
   Each model: (facts, control) -> { measures: { id: value }, ...what its paint needs }. */
import { E16, crossbar, cimEnergy, rng, gauss } from './paradigms.js';
import { budget, JOB, PLAN } from './budget.js';
import { RIVALS } from '../data/models.js';
import { jevons, EFF, CAP } from './bet.js';
import { evaluate, fleet, rng as mrng, SHARES } from './mortal.js';
import { CIM_ERR } from './bits.js';
import { CIM_TOLERANCE } from './paradigms.js';
import { ni } from './dope.js';
import { CIM_GUESSES } from '../data/fidelity.js';
import * as Bench from './bench.js';
import { model as chipModel, START as CHIP, CLOCKS } from './chip.js';
import { build, solutionOf } from './design.js';
import { factsOf } from '../data/partfacts.js';
import { sense } from './body.js';
import { latch, widest, GATES_PER_ADDER } from './emerge.js';
import { wall } from './time.js';

const parts = (F, kind) => F.parts.filter(p => p.kind === kind);
const rectsOf = (F, kind) => parts(F, kind).flatMap(p => p.rects);
const pathLen = p => p.slice(1).reduce((s, q, i) => s + Math.abs(q[0] - p[i][0]) + Math.abs(q[1] - p[i][1]), 0);
/* the shortest way along wires (across, then down) from a point to a rectangle */
const toRect = ([x, y], [rx, ry, rw, rh]) => Math.max(rx - x, 0, x - rx - rw) + Math.max(ry - y, 0, y - ry - rh);
const round = (v, d = 2) => Number(v.toPrecision(d));

/* ---- Geometry: distance and heat. Control: where the logic sits, from spread out (0) to packed beside the memory
   (1). Packing shortens every trip to memory and crowds the same work into less room: the same heat in less area. */
const PACK_SQUEEZE = 0.6;   /* packed, the logic keeps 40% of its room: it is the same cells, closer together */
export function geometry(F, pack = 0) {
  const mem = rectsOf(F, 'memory')[0], logic = parts(F, 'logic').filter(p => p.by === 'program').flatMap(p => p.rects);
  const right = mem[0] - 36, keep = 1 - PACK_SQUEEZE * pack;
  /* packed, each row shrinks to the room it keeps from its far end, its near end sliding up to the memory's edge */
  const placed = logic.map(([x, y, w, h]) => { const end = x + w + (right - (x + w)) * pack, w2 = w * keep; return [end - w2, y, w2, h]; });
  /* every trip: from points along each row of logic to the nearest edge of the memory, along the wires */
  const trips = placed.flatMap(([x, y, w, h]) => Array.from({ length: 8 }, (_, i) => { const p = [x + w * (i + 0.5) / 8, y + h / 2]; return { from: p, len: toRect(p, mem) }; }));
  const avg = trips.reduce((s, t) => s + t.len, 0) / trips.length;
  const wires = parts(F, 'wire').flatMap(p => p.paths).map(p => ({ p, len: pathLen(p) }));
  return { placed, trips, wires, mem, measures: { trip: round(avg * F.um, 2), heat: round(1 / keep, 2) } };
}

/* ---- Efficiency fuels use: an AI answer's energy (the budget engine's, for today's chip), each answer made cheaper
   again, step by step (Jevons' bet's steps), and the world asking more as the price falls (its rebound). Control:
   how many times each answer has been made cheaper (0 to 5 halvings). */
const EFF_STEPS = EFF.length - 1;
export function efficiency(F, step = 0) {
  const J = jevons(Math.max(0, Math.min(EFF_STEPS, step)), CAP.length - 1), base = budget(JOB, PLAN);
  /* where today's answer goes at this level: moving numbers against computing with them */
  const blk = base.levels.block || { move: 0, compute: 0 }, moving = blk.move / Math.max(1e-30, blk.move + blk.compute);
  return { step, moving, measures: { energy: round(base.total * J.e, 2), answers: round(J.answers, 2), power: round(J.energy, 2) },
    /* what the picture carries: a fetch from memory is a big pulse, a sum a small spark, about as many as there are answers */
    pulses: Math.min(40, Math.round(6 * Math.sqrt(J.answers))),
    /* the rival model (#669, src/data/models.js RIVALS.energy): the same answer served together, the prompts of several
       people sharing each reading of the weights. Kept beside the main measure, which stays one person at a time (the
       owner's choice, docs/STATUS.md): its energy, made cheaper by the same steps, how many share each reading (batch),
       and the line between the two, the energy of an answer at each batch from one person to that many */
    served: servedOf(J.e) };
}
const RIVAL = RIVALS.energy;
/* the line at today's price, run once: the budget does not change with the steps, which scale every answer alike */
let LINE = null;
function servedOf(e) {
  const batch = RIVAL.served[RIVAL.differs];
  LINE = LINE || Array.from({ length: batch }, (_, i) => budget(JOB, { ...PLAN, ...RIVAL.alone, [RIVAL.differs]: i + 1 }).total);
  return { energy: round(LINE[batch - 1] * e, 2), batch, why: RIVAL.why, line: LINE.map((j, i) => ({ batch: i + 1, energy: j * e })) };
}

/* ---- Brain or copy: where memory lives. Control: the share of the network's numbers kept inside the logic as analog
   cells (learned there, on this chip), against bits in the memory array; then the block copied to a new chip. */
const COPY_SHARES = SHARES;
export function brainCopy(F, share = 0) {
  const o = { share, learn: 'chip', calibrate: false }, r = evaluate(o), R = mrng(7);
  return { share, fleet: fleet(o, 24, R), measures: { energy: round(r.energy, 2), own: r.own, copied: r.copied } };
}

/* ---- Digital meets physical: one wire's voltage, read against the line where 1 begins (half the swing). Control: the
   noise on the wire, as a share of the swing. Measure: bits read wrong, of every bit sent. */
export const NOISE = [0, 0.05, 0.1, 0.15, 0.2, 0.3, 0.4];
/* the complementary error function (Numerical Recipes' fit): the tail of the noise past a line */
export const erfc = x => { const t = 1 / (1 + 0.5 * Math.abs(x)), y = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? y : 2 - y; };
/* the share of bits read wrong when the noise on a wire (as a share of its swing) carries a level over the line where
   1 begins, half the swing */
export const misread = noise => (noise > 0 ? 0.5 * erfc(0.5 / (noise * Math.SQRT2)) : 0);
/* one wire: its noise (in volts, against today's swing of 1) and the swing asked for; the bits read wrong, and the
   energy to send one bit, which goes with the square of the swing (the card Digital meets physical, src/v2/qcpics1.js) */
export function wire(sigma, swing = 1) { const noise = sigma / swing; return { noise, wrong: misread(noise), energy: swing * swing }; }
export const BITS = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0];
export function digital(F, noise = 0) {
  /* each bit's level plus noise, read at its middle; wrong where the noise carried it over the line */
  const r = rng(11), wrong = misread(noise);
  const reads = BITS.map(b => { const v = b + noise * gauss(r); return { bit: b, v, read: v >= 0.5 ? 1 : 0 }; });
  const wires = parts(F, 'wire').flatMap(p => p.paths), wire = wires.slice().sort((a, b) => pathLen(b) - pathLen(a))[0] || null;
  return { noise, reads, wire, measures: { wrong } };
}

/* ---- Fight or use physics: the same sums done two ways as the block runs hotter. Fight: digital sums with check bits
   on every word (72 bits kept for 64), the margins hold, no answer is off. Use: the memory array adds with currents
   (compute in memory), far cheaper per sum, but every cell is a little off its weight, and heat spreads them further
   (cimSigma, below). Control: how hot it runs (°C). */
export const HOT = [25, 45, 65, 85, 105];
const ARRAY = 16, ADC = 8, CHECK = 72 / 64, ROOM = 298.15;

/* The analog array's error with heat (#909). It once grew as the drawn noise does (the lab's compute-in-memory error
   grown with silicon's own carriers, dope.js ni: about twelve times by 105 °C), a drawing's exaggeration read as a
   result. Now, as for the clean-1 chain (#878, docs/ONE-WORLD.md §4: an Intuition picture never feeds a result):
   - heat: a resistive memory cell's conductance moves with temperature, R(T) = R0 (1 + Tα (T − T0)), and no two cells
     move alike. In a measured HfOx RRAM array the cells of the low conductance range share Tα ≈ −0.004 per kelvin,
     spread between cells by a coefficient of variation of 5.48% (Xu et al. 2021, facts.json leak2-rram-tc). The shift
     they share is the same for every cell, so one scale for the whole array takes it out (Boybat-Kara et al., IEDM
     2021, for phase-change arrays, leak2-array-scale; Xu et al. compensate it by a current): what heat leaves is the
     spread, σ_Tα × ΔT, about a fifth of a percent of each weight for every ten degrees.
   - at room temperature each cell starts a little off its weight (programming and relaxation): the lab's own 2%
     (CIM_ROOM, bits.js CIM_ERR), a marked guess with a range (src/data/fidelity.js CIM_GUESSES cim-room), taken as a
     what-if.
   The two are independent, so their squares add. Hotter, a few more answers are off; it is the room's error, not the
   heat, that puts most of them off, and the cells' shared shift would put every one off without the array's scale. */
export const CIM_TC = 0.004, CIM_TC_CV = 0.0548, CIM_ROOM = CIM_ERR;
export const CIM_FACTS = ['leak2-rram-tc', 'leak2-array-scale'];
const heldCim = v => { const r = CIM_GUESSES['cim-room'].range; return Number.isFinite(v) ? Math.max(r[0], Math.min(r[1], v)) : null; };
/* each cell's error, as a share of its weight, at a temperature: the room's and the heat's spread, with each part, the
   spread a kelvin adds (perK), the shift the array's scale takes out (a share of every weight) and what was assumed */
export function cimSigma(celsius = 25, assume = {}) {
  const set = heldCim(assume && assume['cim-room']), room = set ?? CIM_ROOM, dT = celsius - (ROOM - 273.15), perK = CIM_TC * CIM_TC_CV;
  const heat = perK * Math.abs(dT);
  return { sigma: Math.sqrt(room * room + heat * heat), room, heat, perK, shift: CIM_TC * Math.abs(dT), assumed: set == null ? null : { 'cim-room': set } };
}
export function physics(F, celsius = 25, assume = {}) {
  const S = cimSigma(celsius, assume), sigma = S.sigma, E = cimEnergy(ARRAY, ARRAY, ADC), sums = ARRAY * ARRAY;
  /* answers off: of 40 products through the array, the share off by more than the lab's tolerance */
  const r = rng(5), W = Array.from({ length: ARRAY }, () => Array.from({ length: 8 }, () => r() * 2 - 1));
  let off = 0; for (let k = 0; k < 40; k++) { const x = Array.from({ length: ARRAY }, () => r()); if (crossbar(W, x, { sigma, adcBits: ADC, seed: k + 1 }).err > CIM_TOLERANCE) off++; }
  return { celsius, sigma, cim: S, facts: CIM_FACTS, assumed: S.assumed, measures: { fight: round(E.digital / sums * CHECK, 2), use: round(E.analog / sums, 2), off: off / 40 } };
}

/* ---- Only humans: who made each part. A program draws layouts of your design, every one right (the same cells, the
   same answers, routed again), as many as you ask for; which one goes on the chip is a person's choice. Control: draw
   another layout. Measures: how many drawn, how many pass, and the shortest and longest wire among them. */
export function humans(F, drawn = 1, design = 'full') {
  const B = build({ p: design, code: solutionOf(design) }), rows0 = Bench.rowsOf(B.PL), R = rng(23), layouts = [];
  for (let n = 0; n < Math.max(1, drawn); n++) {
    /* the k-th layout: the cells of each row in an order of the program's own */
    const rows = n ? rows0.map(row => row.map(c => [R(), c]).sort((a, b) => a[0] - b[0]).map(x => x[1])) : rows0;
    const m = Bench.measure(B.M, rows, B.PL);
    layouts.push({ rows, wire: m.wl, vias: m.vias, pass: m.failed === 0 && B.ok });
  }
  const wires = layouts.map(l => l.wire);
  const by = Object.fromEntries(['program', 'person', 'open'].map(k => [k, F.parts.filter(p => p.by === k).map(p => p.key)]));
  return { layouts, by, measures: { drawn: layouts.length, pass: layouts.filter(l => l.pass).length, shortest: Math.min(...wires), longest: Math.max(...wires) } };
}

/* ---- Perfect fails: copies that differ. The cells are copies of a few designs, but no two come out the same: their
   paths spread between half and all of the slowest (your chip's model, src/engines/chip.js), and every one longer than
   a tick of the clock is late. Control: the clock, against today's. Measure: the share of signals that arrive late. */
export function perfect(F, clock = 1) {
  const m = chipModel(Object.assign({}, CHIP, { clock }));
  return { clock, path: m.path, tick: m.tick, measures: { late: m.late } };
}

/* ---- the core question cards' pictures (src/v2/qcpics1.js to 3, #550): small pure models beside the lenses', each
   moved by the card's own controls. Round numbers, a model, not industry figures. ---- */

/* Perfect fails: one wafer of copies of one drawing (n across, the disc of the wafer only), each with the time its
   slowest signal takes against the tick the design was signed for (1): a little slower toward the wafer's edge, and
   spread at random (r, a seeded random source). lateAt: how many arrive after a tick, and the spread between the
   fastest copy and the slowest, against a typical copy's time */
export const WAFER = { mean: 0.845, spread: 0.05, edge: 0.07, typical: 0.9, rim: 0.94 };
export function wafer(r, n = 14) {
  const out = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i + 0.5) / n * 2 - 1, y = (j + 0.5) / n * 2 - 1, rr = x * x + y * y; if (rr > WAFER.rim) continue;
    out.push({ i, j, d: WAFER.mean + WAFER.spread * gauss(r) + WAFER.edge * rr });
  }
  return out;
}
export function lateAt(copies, tick) {
  const d = copies.map(k => k.d), late = d.filter(v => v > tick).length;
  return { late, of: d.length, spread: (Math.max(...d) - Math.min(...d)) / WAFER.typical };
}

/* Fight or use physics: the same sum kept exact or left to physical law, under noise sigma (a share of a bit's swing).
   Exact: each bit flips when the noise crosses half its swing (misread), so it is right until suddenly very wrong.
   Physics: the whole answer drifts with the noise, on average by its mean size, sigma times the root of 2 over pi */
export function sumsTwoWays(sigma) { return { flip: misread(sigma), drift: sigma * Math.sqrt(2 / Math.PI) }; }

/* Geometry: a sheet of n parts wired to each other at a spacing (against today's sheet of 330 parts at 0.98): a trip
   grows with the sheet's width, the spacing times the root of n; the heat at the centre with the parts per area under
   it, the root of n over the spacing */
export const SHEET = { n: 330, spacing: 0.98 };
export function sheet(spacing, n) {
  const w = Math.sqrt(n / SHEET.n);
  return { trip: spacing / SHEET.spacing * w, heat: SHEET.spacing / spacing * w };
}

/* ---- Body and world (#567): where the first work on what comes in is done, in the logic or at the block's edge (its
   ports, the io of its facts). What comes in is the seeing of src/engines/body.js: a camera's frame, or only what
   changed. Control: the share of that first work moved out to the edge (0 to 1). Measures: the data carried in from
   the ports to the logic each frame, the energy of a frame (a bit carried in costed as a sixteenth of a 16-bit read of
   the block's own memory, an operation as a 16-bit add, E16; a model), and the share of the scene the logic never
   sees. The trips: from the ports to the middle of each row of logic, along the wires, in micrometres. */
export const EDGE = [0, 0.25, 0.5, 0.75, 1];
export function bodyWorld(F, edge = 0) {
  const ports = rectsOf(F, 'io')[0], rows = parts(F, 'logic').filter(p => p.by === 'program').flatMap(p => p.rects), raw = sense('inside'), done = sense('sensor');
  const from = r => [ports[0] + ports[2], r[1] + r[3] / 2], trips = rows.map(r => ({ from: from(r), to: [r[0] + r[2] / 2, r[1] + r[3] / 2], len: toRect(from(r), [r[0] + r[2] / 2, r[1], 1, r[3]]) }));
  const bits = raw.sent * (1 - edge) + done.sent * edge, ops = raw.ops.inside * (1 - edge) + (done.ops.edge + done.ops.inside) * edge;
  const move = bits * E16.sram32k / 16, compute = ops * E16.add;
  return { edge, ports, rows, trips, bits, raw: raw.sent, moving: move / (move + compute), trip: round(trips.reduce((s, x) => s + x.len, 0) / trips.length * F.um, 2),
    measures: { data: Math.round(bits), nj: round((move + compute) / 1000, 2), unseen: round(done.lost * edge, 2) } };
}

/* ---- Emergence (#567): what parts do together that none does alone, simulated gate by gate (src/engines/emerge.js).
   Control: how many full adders are chained, carry into carry (scale). The loop: whether each pair of gates in the
   memory feeds its output back into the other (feedback). Measures: the largest number the chain adds right (one
   adder adds two bits), and the bits the memory still holds once let go (each closed loop holds one; open, none). */
export const SCALE = [1, 2, 4, 8, 16, 32];
export function emergence(F, k = 4, loop = true) {
  const L = latch(loop);
  return { k, loop, trace: L.trace, measures: { sum: widest(k), held: L.held ? k : 0, gates: k * GATES_PER_ADDER } };
}

/* ---- Time (#627): the memory wall at the block. Its logic quickens about 80% a year and the far memory it reaches
   through its edge (its ports, the io of its facts) about 7% (Wulf and McKee, 1995; src/engines/time.js wall,
   facts.json memory-wall), so every fetch from a row of logic out past the edge waits more of the logic's ticks each
   year, though both got faster. Control: years after 1995. Measures: how much faster the logic is, how much faster the
   far memory, and how many times more ticks one fetch waits than in 1995. The trips: from each row of logic to the
   ports, with the ticks waited drawn along them (2 in 1995, more with every doubling of the gap, at most 40) */
export const YEARS = [0, 2, 4, 6, 8, 10];
export function timeLens(F, years = 0) {
  const ports = rectsOf(F, 'io')[0], rows = parts(F, 'logic').filter(p => p.by === 'program').flatMap(p => p.rects), W = wall(years);
  const trips = rows.map(r => ({ from: [r[0], r[1] + r[3] / 2], to: [ports[0] + ports[2], r[1] + r[3] / 2] }));
  return { years, ports, rows, trips, ticks: Math.min(40, 2 + Math.round(5 * Math.log2(W.gap))),
    measures: { cpu: round(W.cpu, 2), mem: round(W.mem, 2), gap: round(W.gap, 2) } };
}

/* A measure at the precision its level claims (#877, docs/ONE-WORLD.md §4): a lens is opened on the dive, an Intuition
   view, where a figure shows only rough and marked so, never as the engine's exact readout. Three ways, by measure:
     order   to its order of magnitude, the power of ten nearest it (a figure that spans many: a length, an energy, a
             one-in-so-many; nearest as the eye reads a log scale): orderOf(300) = 100, orderOf(400) = 1000
     rough   to one figure (a share or a ratio near one, whose order says nothing: 37% is about 40%, ×1.8 about ×2)
     keep    as it is: a count of what the picture itself draws (the layouts, the bits held), which you can count there
   The exact figure is one Level move away, at Engineering (src/data/levels.js CELLS); the raw value stays on the page
   for checks (data-lpv, src/v2/lenspaint.js). */
export function orderOf(v) {
  if (!Number.isFinite(v) || v === 0) return v;
  return Math.sign(v) * Math.pow(10, Math.round(Math.log10(Math.abs(v))));
}
export const roughOf = (v, how) => (!Number.isFinite(v) || v === 0 || how === 'keep' ? v : how === 'order' ? orderOf(v) : Number((+v).toPrecision(1)));

/* each lens's model, its control (the values it takes, and where it starts), its measures, and how each is rounded on
   an Intuition view (rough, above), by the core question */
export const MODELS = {
  geo: { run: geometry, control: { values: [0, 0.25, 0.5, 0.75, 1], start: 0 }, measures: ['trip', 'heat'], rough: { trip: 'order', heat: 'rough' } },
  eff: { run: efficiency, control: { values: Array.from({ length: EFF_STEPS + 1 }, (_, i) => i), start: 0 }, measures: ['energy', 'answers', 'power'], rough: { energy: 'order', answers: 'order', power: 'rough' } },
  copy: { run: brainCopy, control: { values: COPY_SHARES, start: 0.3 }, measures: ['energy', 'own', 'copied'], rough: { energy: 'rough', own: 'rough', copied: 'rough' } },
  perfect: { run: perfect, control: { values: CLOCKS, start: 1 }, measures: ['late'], rough: { late: 'rough' } },
  dig: { run: digital, control: { values: NOISE, start: 0.1 }, measures: ['wrong'], rough: { wrong: 'order' } },
  physics: { run: physics, control: { values: HOT, start: 25 }, measures: ['fight', 'use', 'off'], rough: { fight: 'order', use: 'order', off: 'rough' } },
  human: { run: humans, control: { values: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], start: 1 }, measures: ['drawn', 'pass', 'shortest', 'longest'], rough: { drawn: 'keep', pass: 'keep', shortest: 'keep', longest: 'keep' } },
  /* the two lenses added on 28 November (#567). Body and world paints the block wherever it is opened on it; Emergence
     lives at the block (Hopfield's question, #564) */
  body: { run: bodyWorld, control: { values: EDGE, start: 0 }, measures: ['data', 'nj', 'unseen'], rough: { data: 'order', nj: 'order', unseen: 'rough' } },
  /* its second control, the loop, is a switch in its instrument (src/v2/lenspaint.js): run(F, k, loop) */
  emerge: { run: emergence, control: { values: SCALE, start: 4 }, measures: ['sum', 'held'], rough: { sum: 'keep', held: 'keep' } },
  /* the question on time (#627): it lives at the clean room, the deposition chamber, the implanter, the wires and the
     logic, none with its parts' facts yet, so it paints the block, the level with the closest facts, wherever it is
     opened on it, as Body and world does */
  time: { run: timeLens, control: { values: YEARS, start: 0 }, measures: ['cpu', 'mem', 'gap'], rough: { cpu: 'order', mem: 'order', gap: 'order' } }
};

/* ---- where two lenses meet (#315, MEETS in src/data/frame.js): the engines of the pairs held at a level ---- */

/* A front: Geometry and Efficiency fuels use at the block, "moving data costs the energy". Both measures from one
   model: the energy the block spends on one answer (the budget engine's answer at the block: its sums, and its fetches
   from the block's memory, each fetch's energy scaled by the length of its trip) and the hottest patch (the same work
   in the room the logic keeps). Only the block's own share moves: the rest of the answer (the far memory, the board,
   the building) is the same whatever the block does, so the front is drawn in the block's joules, and `whole` is the
   answer's (#326: it once scaled the whole answer by the block's trips, a thousand times the block's share).
   p: where the logic sits (0 spread out, 1 packed beside the memory); n: an innovation, the memory moved into the rows
   of logic in slices (0 today, 1 all of it), so a fetch goes to the slice beside it. line(n) is today's best
   compromises for that n, at(p, n) your design. */
const SLICES = 4;   /* slices of memory in each row of logic, when it moves in */
export function geoEffFront(F = defaultFacts()) {
  const base = budget(JOB, PLAN), blk = base.levels.block || { move: 0, compute: 1 }, m = blk.move / Math.max(1e-30, blk.move + blk.compute), here = blk.move + blk.compute;
  const mem = rectsOf(F, 'memory')[0], area = r => r[2] * r[3], logic0 = parts(F, 'logic').filter(p => p.by === 'program').flatMap(p => p.rects).reduce((s, r) => s + area(r), 0);
  const t0 = geometry(F, 0).measures.trip / F.um;
  const at = (p, n) => {
    const g = geometry(F, p), w = g.placed[0][2], toSlice = w / (4 * SLICES);
    const trip = (1 - n) * g.measures.trip / F.um + n * toSlice;
    const room = g.placed.reduce((s, r) => s + area(r), 0) + n * area(mem);
    return { p, n, energy: here * ((1 - m) + m * trip / t0), heat: logic0 / room, trip: trip * F.um };
  };
  const line = n => Array.from({ length: 21 }, (_, i) => { const r = at(i / 20, n); return { p: r.p, x: r.energy, y: r.heat }; });
  return { at, line, moving: m, today: at(0, 0), whole: base.total };
}
function defaultFacts() { return factsOf('block'); }

/* A fork: Brain or copy and Fight or use physics at the block, "memory that computes". The same block built two
   ways: exact bits in an array, sums done by gates with check bits; or the numbers kept in the cells themselves,
   sums made by currents meeting on a wire. Both from the engines: energy per sum and answers off (physics), and how
   well a copy on a new chip answers (Brain or copy, all of the memory in the cells). Control: how hot it runs. Its
   answers off are physics()'s, so its error with heat is a measured array's spread on a guessed room error (cimSigma,
   #909), never the drawn noise; cim says which part is which. */
export function memoryFork(F = defaultFacts(), celsius = 25, assume = {}) {
  const P = physics(F, celsius, assume), C0 = brainCopy(F, 0), C1 = brainCopy(F, 1);
  return { celsius, cim: P.cim, facts: P.facts, assumed: P.assumed, exact: { energy: P.measures.fight, off: 0, copied: C0.measures.copied }, computes: { energy: P.measures.use, off: P.measures.off, copied: C1.measures.copied } };
}

/* A chain: Fight or use physics and Digital meets physical, "making a clean 1". Heat shakes the charge on a wire, the
   shaking carries a bit over the line where 1 begins (the noise's tail), and a word with two bits wrong gets past its
   check bits (72 kept for 64 correct one). A bigger swing on the wire buys margin, at the square of its voltage in
   energy. Controls: how hot it runs, and the swing against today's. Each step lights once it is past its threshold.

   Drawing and computing are kept apart (#878, docs/ONE-WORLD.md §4: an Intuition picture never feeds a result):
   - the result is a real wire's (realNoise): the jiggle heat gives the charge on a wire, √(kT/C) (Johnson and Nyquist,
     facts.json leak-ktc), on the block's wire that shakes most (the shortest: least charge to jiggle; its length from
     the block's plan, at 0.2 fF a µm, leak-wire-cap; the gate at its end only adds charge, so this is the most it can
     shake), against today's supply (0.65 V, the roadmap's for 2025, leak-vdd). It is about a thousandth of the swing,
     so at any heat a chip survives no step past the first lights: the margin is the lesson.
   - the picture keeps its exaggeration (drawnNoise): the earlier model's noise, the lab's compute-in-memory error at
     room temperature grown with silicon's own carriers (dope.js ni), tens to hundreds of times a real wire's. It is
     drawn, marked so (lp.chain.drawn), and never read by a result: only the paint (src/v2/lenspaint.js) and Listen's
     sound (src/engines/listen.js) take it. */
export const SWING = [1, 1.25, 1.5, 1.75, 2];
const CHAIN_LIT = { heat: 25, shake: 0.05, misread: 1e-15, kept: 1e-12 };
/* Boltzmann's constant, J/K (exact, by the SI's definition) */
export const K_BOLTZMANN = 1.380649e-23;
/* a real wire: its capacitance, F a µm of length (facts.json leak-wire-cap), and today's supply, V (leak-vdd) */
export const WIRE_CAP = 0.2e-15, VDD = 0.65;
export const REAL_FACTS = ['leak-ktc', 'leak-wire-cap', 'leak-vdd'];
/* the wire of a level's plan that shakes most: the shortest, in µm (null where the plan has no wire) */
export function shakiest(F = defaultFacts()) {
  const lens = parts(F, 'wire').flatMap(p => p.paths || []).map(pathLen).filter(l => l > 0);
  return lens.length && F.um ? Math.min(...lens) * F.um : null;
}
/* the noise on a real wire at a temperature, as a share of today's swing (√(kT/C) / VDD), with its volts, its
   capacitance and its length; a plan with no wire is read as the block's */
export function realNoise(F = defaultFacts(), celsius = 25) {
  const um = shakiest(F) ?? shakiest(defaultFacts()), C = WIRE_CAP * um, volts = Math.sqrt(K_BOLTZMANN * (celsius + 273.15) / C);
  return { um, farads: C, volts, share: volts / VDD };
}
/* the picture's noise, drawn larger than life (never a result), as a share of today's swing */
export const drawnNoise = (celsius = 25) => CIM_ERR * Math.sqrt(ni(celsius + 273.15) / ni(298.15));
export function cleanOne(F = defaultFacts(), celsius = 25, swing = 1) {
  const R = realNoise(F, celsius), W = wire(R.share, swing), noise = W.noise, wrong = W.wrong, q = 1 - wrong;
  const kept = Math.max(0, 1 - Math.pow(q, 72) - 72 * wrong * Math.pow(q, 71));
  const steps = [['heat', celsius > CHAIN_LIT.heat], ['shake', noise > CHAIN_LIT.shake], ['misread', wrong > CHAIN_LIT.misread], ['kept', kept > CHAIN_LIT.kept]].map(([id, lit]) => ({ id, lit }));
  /* drawn: the picture's noise against this swing, and how many times a real wire's it is drawn */
  const drawn = drawnNoise(celsius) / swing;
  return { celsius, swing, noise, drawn, larger: drawn / noise, real: R, facts: REAL_FACTS, steps, measures: { noise, misread: wrong, kept, energy: W.energy } };
}
