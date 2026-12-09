/* The path: the carry from matter to mind (docs/PATH.md; the rungs, their contracts and faces: src/data/path.js). Pure
   logic, no DOM, no words (ids only); tests in tests/path.test.mjs. Ported from the Your stack prototype by Claude Fable
   5.2 (docs/prototypes/stack/src/model.js), written for the lab by Claude Opus 5.5 in the nightly build; the model's
   numbers are the prototype's, with sums and memory as two parts of the block and the core a part of the chip.

   A stack is { aim, rungs: { <rung>: { genes, fine } } }: each rung holds the genes of the recipe that choose it (the
   gene-to-rung table, GENE_RUNGS) and its fine settings (FINE_OF). stackOf(recipe, fine, aim) lays a recipe of the
   architecture engine (src/engines/arch.js, four genes) and fine settings out on the rungs; recipeOf(stack) reads the
   recipe back (a gene from the first rung that chooses it); fineOf(stack) the fine settings.

   carry(stack) builds it from the atom up. Each rung is made of the contract the rungs below hand up (HANDS), and hands
   up its own: { hands, more, forks, fork, passed, broken, fid } per rung, and the stack's figure against today's
   computer for its need (against). The simplifications, written down so they can be argued with:
   - The atom is a material of the switch engine's table (src/engines/switch.js MATERIALS, each with its source), and the
     switch is that engine's switchOf, unchanged: its numbers are the switch rung's.
   - The line (#455): the line's care (CARE) is a setting of the fab's engines, and what it does comes up the stack.
     The spread of the copies is the switch engine's on today's line, scaled as the print's photon noise (litho.js
     euv: the noise goes as one over the root of the photons a feature catches, so as one over the root of the dose);
     the threshold stays where the design put it, so a wider spread raises the lowest clean voltage (three spreads
     above it, as the switch engine sets it) and more copies of a gate fail at your voltage. Specks on the wafer go as
     the specks in the air (fabline.js isoLimit, against the typical cleanroom), from the chip engine's defects for
     today's process (chip.js defectsOf), and a share of them as the print's dose against its resist's sweet spot
     (stations.js printSpecks, #862); the dose is the care's or the one you set (the fine setting dose, #885). A die is its gates' switches at a 5 nm line's density (DENSITY) plus the
     pads and edges every chip has (bet.js AREA_FIXED); the chip engine counts the dies a wafer holds, the share no
     speck lands on (yield) and what a good one costs (chip.js dieOf), against the lab's example (cost). The scanner
     sets the line's pace: a higher dose, fewer wafers an hour (litho.js euv), and the fab's fixed costs shared over
     fewer of them. The line's numbers and their marks are carry().fab.
     The line is the record's (#505, docs/CHIP.md): the stations of src/engines/stations.js, every machine a function,
     run in order. The carry reads what they made (fabOf: the print's spread and pace, the air's specks, the die Test
     found): carryWith(stack, made) reads a record's made part (src/engines/chiprecord.js); carry(stack), with no
     record, runs the line itself and asks the Test station for its die (dieAt). The chip's die says what a billion of
     its transistors cost (more.die.perBillion, #749), the Test station's own figure, in dollars.
   - The gate: today's silicon gate is T0 ps and EG0 fJ at VREF (0.70 V), an idea drawn. At a voltage V, its delay goes
     as V over the switch's current there (a smooth turn-on at the switch's swing above its threshold), its energy as
     V squared, four times more without both carriers (no CMOS pair: current flows while it holds a 0). Its copies'
     thresholds spread by the switch's sigma: a gate fails when its voltage does not clear a copy's threshold, the tail
     of a normal spread (Q), one in about a billion at the switch's lowest clean voltage, a half at three spreads below
     the threshold. A richer library is slower and hungrier per gate, but needs fewer gates for a full adder.
   - The block: an ALU slice copied 32 times (a full adder of 9 NAND gates or 5 rich ones, and 6 gates of logic per
     bit), its carry rippling through every bit or looked ahead in a tree; a vote of three copies, if chosen, outvotes
     one wrong copy. A register file of your gates: its read crosses log2(registers) levels of gates, plus wires growing
     as the square root of its gates. A quarter of the gates switch on an operation.
   - The chip: one core, made of that block and 1,200 gates of control. Its clock is the slowest path (read, decode,
     add, write back) split into pipeline stages, each paying six gates of overhead, never faster than twelve gates a
     tick; deeper pipelines lose a little to stalls (cycles an instruction). It goes wrong when any of its gates does.
     Told another way than a program (a graph, events, learning, wired for one job), it runs in one stage.
   - The machine: its units of that chip (the shape's own number, CARRY in arch.js), each instruction missing on chip
     one time in a hundred and waiting for memory (far: 80 ns away, else 3 ns); a fetch from memory costs twice a 45 nm
     DRAM access (paradigms.js E16), so most of a small core's energy goes on moving data.
   - The mind: a small network (8 x 8 pixels in, 16 hidden, 10 digits out: MACS multiply-adds) run by instructions on
     cores with no multiplier (IPM instructions a multiply-add at each width of weights), its weights fetched from
     memory. How often it is right: the share a network of that width gets on such a task (ACC, an idea drawn), lower
     where the recipe is less exact (fewer bits in effect), and falling towards a guess (10%) as wrong instructions
     pile up in one answer.
   - A fork (a gene other than today's): a forked rung hands up the same fields as the rung it replaces, with its energy
     divided by the architecture engine's own factor for that option (arch.js forkEnergy, from EFFECT) and the option's
     carry contract (arch.js CARRY): a new carrier replaces the atom, the switch and the gate together and hands up
     today's example gate, its delay times the carrier's, failing never (its inexactness counts at the mind); a carrier
     that skips rungs (living cells: CARRY skips) passes them by, handing up today's example contract at the last of
     them, slowed by its delay and with the energy of every gene whose rungs it passed; a way of being told divides the
     chip's energy an instruction; where it computes divides the energy of moving data and sets the memory's distance;
     a shape divides the machine's energy and sets its units. Every fork's contract is a guess until a fact backs it,
     and every rung built on a guess is marked a guess too.
   - Moving bits and heat (#494): every rung hands up moving, the share of its energy spent moving bits, and heat, its
     power over its own area (W a cm²). The atom and the switch make a bit and move none, and nothing switches there
     yet (0 and 0). The gate: GATE_WIRE of today's gate charges the wire to the next gates, a guess (src/data/fidelity.js
     GUESSES), its wire growing as the root of its area (a stacked pair's shorter); its heat if it switched as fast as
     it can, a quarter of its switches every TICK of its own delays, over its switches at the line's density: a gate
     can always burn more than a chip can shed, which is why most of a chip waits. The block: its gates' wires, and the
     trip between the memory and the sums, the share of a register read spent on the wires between them, set by where
     it computes (TRIP, a guess: shorter as memory moves near, almost nothing computing in it); its heat at its own
     pace. The chip: the same split over its instruction's energy, its heat at its clock over its logic's area. The
     machine: memory far or near (the carry's fetches) on top of the chip's own; its heat through one footprint, its
     chips busy as much as memory lets them, as many tiers on one another as its shape stacks (TIERS: the stack shape
     is the tiers lab's four tiers of logic, src/engines/tiers.js SHAPE_AT). The mind: its thinking's share as the chip's,
     and its weights fetched; it runs on the machine's heat. A forked rung hands up today's, its heat less by its
     energy's factor and its slowness. HEAT_LIMIT, about what a cold plate takes off a chip, is a guess too; coolant
     inside the silicon takes up to three times as much (facts.json in-chip-cooling).
   - The package (#500): the line's Package station (src/engines/stations.js packageOf, the tiers model of
     src/engines/tiers.js) bonds the machine's tiers at your pitch and cools them by a cold plate or by coolant in the
     silicon: two fine settings of the machine (pitch, sink). The machine's heat is what it makes at full pace; its
     package sheds HEAT_LIMIT times what the tiers model says that footprint sheds against one die under a cold plate
     (shed), and its tiers' bonds carry a share of the signals between them (linked). It runs at the lower of the two
     (pace, never above one): its instructions a second and its power follow, and the mind's answers a second with
     them. One die has no tiers to join, and today's machine sheds all it makes: neither setting changes it.
   - Against today's computer: one number, the architecture engine's (arch.js scoreOf): what the recipe could become for
     the need once as polished as today's computer (could), and, given a state grown in it, where it stands now (now).
     The stack computes no second one.

   - Each tier its own matter (#692): the block's memory may be a tier built on the logic, of a material of the switch
     engine (tier) and built in place or bonded on (route), judged by the tiers model (src/engines/tiers.js tierOf: in
     place only under the back end's 400 °C). One that can be made is the near place built (its trip, distance and
     energy, a guess, so marked one from the block up); bonded, its join lowers the chip's yield and its bond adds to
     every fetch. One that cannot be made is left out and R.refused says why. The tiers, bottom first: machine more.stack.

   - Heat, wires, power and memory devices (#695, #696, #697; docs/PATH.md): the machine's heat is its average; its
     hotspots run HOT times it (src/engines/tiers.js), hotter with power from the back (the innovation bspdn, a fine
     setting of the chip that also speeds and shrinks it) and with a memory tier in the heat's path (memOver), and the
     package's cooler (sink, a ladder: tiers.js COOLERS) takes an average and a hotspot flux; the machine runs at the
     lower of the two. The gate's wire metal (metal) changes its wire's capacitance (energy, moving) and resistance
     (delay); the memory tier's device (cell) is judged for where it is made, its wear and its heat (tiers.js deviceOf).
     Every one of them reads its numbers from its innovation (src/data/inventions.js, by choice).

   - What if (#572, docs/ONE-WORLD.md §4): a guess the model leans on (src/data/fidelity.js GUESSES: the gate's wire,
     gate-wire; the block's trip, block-trip; the heat limit, heat-limit; the bits a second one bond carries between
     stacked tiers, bond-rate, #618) is a parameter of the carry, never a setting:
     carry(stack, { assume }) and carryWith(stack, made, { assume }) take any of them by its id, held to its range
     (GUESSES range; block-trip one share wherever it computes, or one for each place it can, by its name: far, near,
     in, flow), and
     everything else is today's. The answer is the engine's own, and says so: R.assumed holds the guesses it set, and
     the record (src/engines/chiprecord.js) and the ledger (src/engines/ledger.js) refuse a result that holds one. With
     no assume (or none it takes), the carry is exactly today's and holds no assumed. A fork's contract under a what-if
     is today's example carried under the same what-if.

   The faces (#454): faceOf(rung, face) and alongTo(rung, stage), along the chip's life holding the rung (a gate as
   designed, as made, as used); a face a rung does not have says why. */
import * as A from './arch.js';
import * as SW from './switch.js';
import { E16 } from './paradigms.js';
import { runLine, bareChip, fabOf, dieAt, packageOf, STATION_FNS } from './stations.js';
import { routeOf, ROUTE0, RESIST0 } from './litho.js';
import { AREA_FIXED } from './bet.js';
import { BOND_RATE, memTierOf, tiersOf, FETCH_BITS, coolerOf, HOT, memOver, bondOf, wholeOf } from './tiers.js';
import { innovate, factorOf } from './machine.js';
import { innovationFor } from '../data/inventions.js';
import { RUNGS, HANDS, BY, FID, FORK_BY, GENE_RUNGS, FINE_OF, CHOICES, V_RANGE, EXAMPLE, AIM, FACES, FACE_OF, FACE_STAGE, CARE, DENSITY, LAYER, FORMATS, ANSWER_WH } from '../data/path.js';
import { PLACED } from '../data/lattice.js';
import { GUESSES, LINKS } from '../data/fidelity.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---- a stack, a recipe and fine settings ---- */
/* fine settings made whole: the switch engine's spec for the material, its shape and way of switching (an invented
   material keeps its dials, own), the voltage within its range, every other setting one of its choices */
export function normalFine(F) {
  const f = Object.assign({}, EXAMPLE, F || {}), spec = SW.normal({ mat: f.mat, shape: f.shape, mech: f.mech, own: f.own });
  const V = Number.isFinite(+f.V) ? clamp(+f.V, V_RANGE[0], V_RANGE[1]) : EXAMPLE.V;
  const out = { mat: spec.mat, shape: spec.shape, mech: spec.mech, V };
  if (spec.own) out.own = Object.assign({}, spec.own);
  for (const k of Object.keys(CHOICES)) out[k] = CHOICES[k].find(c => c === f[k] || String(c) === String(f[k])) ?? EXAMPLE[k];
  /* the memory tier's matter: none, or a known material of the switch engine (an invented one has no making heat) */
  out.tier = f.tier !== 'none' && SW.materialOf(f.tier) ? f.tier : EXAMPLE.tier;
  return out;
}
export function stackOf(recipe, fine, aim) {
  const g = A.normal(recipe), F = normalFine(fine), rungs = {};
  for (const r of RUNGS) rungs[r] = { genes: {}, fine: {} };
  for (const [gene, rs] of Object.entries(GENE_RUNGS)) for (const r of rs) rungs[r].genes[gene] = g[gene];
  for (const r of RUNGS) for (const k of FINE_OF[r]) rungs[r].fine[k] = F[k];
  if (F.own) rungs.atom.fine.own = Object.assign({}, F.own);
  return { aim: A.NEEDS.includes(aim) ? aim : AIM, rungs };
}
const rungOf = (stack, r) => (stack && stack.rungs && stack.rungs[r]) || {};
export const recipeOf = stack => A.normal(Object.fromEntries(A.GENES.map(k => [k, (rungOf(stack, GENE_RUNGS[k][0]).genes || {})[k]])));
export const fineOf = stack => normalFine(Object.assign({}, ...RUNGS.map(r => rungOf(stack, r).fine || {})));
export const aimOf = stack => (stack && A.NEEDS.includes(stack.aim) ? stack.aim : AIM);
/* the genes that fork a rung: those choosing it that differ from today's computer */
export const forksAt = (g, rung) => A.GENES.filter(k => GENE_RUNGS[k].includes(rung) && A.isFork(k, g[k]));

/* ---- the model's constants (an idea drawn: the header says what each stands for) ---- */
export const T0 = 15, EG0 = 1, VREF = 0.70;                 // ps and fJ, one gate of today's silicon fin at 0.70 V
export const MACS = 64 * 16 + 16 * 10;                     // a small network: 8 x 8 pixels, 16 hidden, 10 digits
export const IPM = { 1: 0.15, 2: 0.6, 4: 1.5, 6: 2.5, 8: 3.5 };   // instructions a multiply-add, with no multiplier (6: a format's, #700, between)
export const ACC = [[1, 0.86], [2, 0.93], [4, 0.965], [8, 0.972]];   // how often right, at each width of weights
export const MISS = 0.01, CTRL = 1200, CPI = { 1: 1, 3: 1.12, 5: 1.25 };
export const FA = { nand: [9, 9], rich: [5, 8] };          // gates of a full adder, and gates switching in one
/* moving bits and heat (#494): the gate's wire share and the block's trip are guesses (src/data/fidelity.js GUESSES),
   as is the heat a cold plate takes off a chip, W a cm²; the tiers each shape stacks on one footprint */
export const GATE_WIRE = 0.3, TRIP = { far: 0.6, near: 0.35, in: 0.08, flow: 0.25 }, ACT = 0.25, TICK = 12, HEAT_LIMIT = 150;
export const TIERS = { few: 1, grid: 1, stack: 4, swarm: 1 };   // the stack: the tiers lab's SHAPE_AT (a test keeps them one)
/* the guesses as the carry takes them (#572): today's, and a what-if's. assume sets any guess the carry takes by its id
   (ASSUMES), each held to its range in GUESSES; anything else is today's. A what-if keeps what it set (assumed), and
   its forks stand on today's example carried under it (base), cached by what it set */
export const ASSUMES = ['gate-wire', 'block-trip', 'heat-limit', 'bond-rate'];
/* a wire metal's layer change, { r, c } against copper, from its innovation (src/data/inventions.js layer), or null for
   today's copper (#696) */
export const metalOf = m => { const e = innovationFor('metal', m); return e && e.layer ? { r: e.layer.r ?? 1, c: e.layer.c ?? 1, id: e.id } : null; };
/* the hotspot factor an innovation's heat catch gives (its claimed heat limit against today's, turned over): backside
   power's 75/89 is hotspots 89/75 as hot against the same budget */
export const hotOf = e => { const c = ((e && e.changes) || []).find(x => x.at === 'assume:heat-limit' && x.kind === 'catch' && x.claimed); return c ? 1 / factorOf(c.claimed.value, 'catch') : 1; };
export const GUESSED = { gateWire: GATE_WIRE, trip: TRIP, heatLimit: HEAT_LIMIT, bondRate: BOND_RATE, assumed: null, base: null };
/* the value a guess has today, by its id */
export const guessNow = id => ({ 'gate-wire': GATE_WIRE, 'block-trip': Object.assign({}, TRIP), 'heat-limit': HEAT_LIMIT, 'bond-rate': BOND_RATE })[id];
const held = (id, v) => { const r = GUESSES[id] && GUESSES[id].range; return Number.isFinite(v) && r ? clamp(v, r[0], r[1]) : null; };
const BASES = new Map();
export function guessesOf(assume) {
  if (!assume || typeof assume !== 'object' || Array.isArray(assume)) return GUESSED;
  const set = {};
  for (const id of ASSUMES) {
    if (!Object.hasOwn(assume, id)) continue;
    const v = assume[id];
    if (id === 'block-trip' && v && typeof v === 'object' && !Array.isArray(v)) {
      const by = {}; for (const w of Object.keys(TRIP)) { const x = Object.hasOwn(v, w) ? held(id, +v[w]) : null; if (x != null) by[w] = x; }
      if (Object.keys(by).length) set[id] = by;
    } else { const x = typeof v === 'number' ? held(id, v) : null; if (x != null) set[id] = x; }
  }
  if (!Object.keys(set).length) return GUESSED;
  const key = JSON.stringify(ASSUMES.map(id => set[id] ?? null));
  if (BASES.has(key)) return BASES.get(key);
  if (BASES.size >= 64) BASES.clear();   /* a port asked many what-ifs: keep the cache small */
  /* a share of the trip, given as one number, is the trip wherever the stack computes */
  const bt = set['block-trip'], trip = bt == null ? TRIP : typeof bt === 'number' ? Object.fromEntries(Object.keys(TRIP).map(w => [w, bt])) : Object.assign({}, TRIP, bt);
  const Gs = { gateWire: set['gate-wire'] ?? GATE_WIRE, trip, heatLimit: set['heat-limit'] ?? HEAT_LIMIT, bondRate: set['bond-rate'] ?? BOND_RATE, assumed: set, base: null };
  Gs.base = carryOf(A.TODAY, normalFine(EXAMPLE), AIM, REF_COST, null, Object.assign({}, Gs, { assumed: null }));
  BASES.set(key, Gs);
  return Gs;
}
const cm2 = (gates, G) => gates * G.switches * G.area / DENSITY.perMm2 / 100;
export const LIB = { nand: { delay: 1, energy: 1, switches: 4 }, rich: { delay: 1.15, energy: 1.1, switches: 6 } };
/* the switch's current at V against its own scale: a smooth turn-on, quadratic above the threshold */
export function Irel(sw, V) {
  const s = sw.swing / 1000 / Math.LN10, h = (V - sw.vt) / (2 * s), l = h > 30 ? h : Math.log1p(Math.exp(h));
  return sw.ion * l * l;
}
const IREF = Irel(SW.SILICON, VREF);
/* the tail of a normal spread beyond z spreads */
export function Q(z) {
  if (z > 3) { const z2 = z * z; return Math.exp(-z2 / 2) / (z * Math.sqrt(2 * Math.PI)) * (1 - 1 / z2 + 3 / (z2 * z2)); }
  if (z < -3) return 1 - Q(-z);
  const u = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2), y = u * (0.254829592 + u * (-0.284496736 + u * (1.421413741 + u * (-1.453152027 + u * 1.061405429)))) * Math.exp(-z * z / 2);
  return z >= 0 ? y / 2 : 1 - y / 2;
}
/* the chance that any of n copies fails, each with chance p */
const fails = (p, n) => (n * p < 1e-6 ? n * p : 1 - Math.pow(1 - Math.min(p, 1), n));
function baseAcc(b) {
  const x = Math.log2(clamp(b, 1, 8));
  for (let i = 1; i < ACC.length; i++) { const x0 = Math.log2(ACC[i - 1][0]), x1 = Math.log2(ACC[i][0]); if (x <= x1) return ACC[i - 1][1] + (ACC[i][1] - ACC[i - 1][1]) * (x - x0) / (x1 - x0); }
  return ACC[ACC.length - 1][1];
}

/* ---- the line: what the fab hands up (#455) ---- */
/* the line run with a care (CARE): the spread of the copies against today's line (from the print's photon noise), its
   pace against today's (the scanner's wafers an hour), the specks a cm² (from the cleanroom's air), each with the
   engine behind it and its mark */
/* the print route and its resist your stack asks of the line (#824): the plan's route and resist, read from the fine
   settings print and resist (src/data/path.js CHOICES; the fine route is the memory tier's, not the print's). Today's
   (litho.js ROUTE0, RESIST0) is left out, so a plan that asks nothing new is today's to the byte; the record's line
   (src/engines/chiprecord.js) and the carry's (lineOf) read the same. The dose (#885): the fine setting dose, a dose in
   mJ/cm² set apart from the care; none (null) is the care's own, left out of the plan like today's route and resist */
export const PRINT_FINE = { route: 'print', resist: 'resist', dose: 'dose' };
const PRINT0 = { route: ROUTE0, resist: RESIST0, dose: null };
export function printOf(fine) {
  const F = fine || {}, out = {};
  for (const [k, f] of Object.entries(PRINT_FINE)) if (CHOICES[f] && F[f] != null && CHOICES[f].includes(F[f]) && F[f] !== PRINT0[k]) out[k] = F[f];
  return out;
}
/* the line your stack runs on with no record: its care, and the print route, resist and dose it asks for (#824, #885), up to the
   wires; the same stations the record's line runs, so its print's spread and pace are the route's and the resist's */
const LINES = new Map();
export function lineOf(care, fine) {
  const c = CHOICES.care.includes(care) ? care : EXAMPLE.care, pr = printOf(fine), k = c + '|' + (pr.route || '') + '|' + (pr.resist || '') + '|' + (pr.dose || '');
  if (!LINES.has(k)) LINES.set(k, fabOf(runLine(bareChip(pr), c, 'wires'), c).fab);
  return LINES.get(k);
}
/* the area of a die of n gates of s switches each, cm²: its switches at the line's density, each gate taking k of a fin
   gate's area (the switch's shape: a stacked pair about half, #499), and its pads and edges */
export const areaOf = (n, s, k = 1) => (n * s * k / DENSITY.perMm2 + AREA_FIXED) / 100;

/* the Test station's report on a die of this area cut on this line, with no record (#749): its die, its dollars and
   what a billion of its transistors cost (stations.js test, the same function the record's line runs) */
/* A route chosen at Print (#824) is priced as the record's line prices it: Print's route at this die's area (a large die
   stitched at High-NA, more slowly) and its pace, which Test turns into the scanner's hours by the tool's price and the
   steps it adds */
function testAt(area, line) {
  const R0 = line.route || null, Rt = R0 ? routeOf(R0.id, area) : null, pace = Rt ? line.pace / R0.pace * Rt.pace : line.pace;
  return STATION_FNS.test(Object.assign({ plan: { area, late: false }, specks: line.defects, pace, cells: [], done: [], stopped: null }, Rt ? { route: Rt } : {})).chip.test;
}

/* ---- the carry ---- */
/* the links (#1199, src/data/fidelity.js LINKS): every figure a rung hands up holds in a range, where the model that
   computes it was built to hold. outsideOf(R) lists those carried outside it, from the atom up, each { rung, field,
   value, range }: still carried, never clamped, the model's extrapolation rather than its answer. A yes or no, a rung
   with nothing to hand (passed, broken above the break) and a field with none (null: a material with no holes) are not
   read; a figure that is no number is outside, except at the rung that broke (a switch that never runs clean has no
   lowest clean voltage). The carry keeps the list as R.outside, only when it holds one, so a carry inside every range
   is exactly today's */
export function outsideOf(R) {
  const out = [];
  for (const r of RUNGS) {
    const h = R && R.rungs && R.rungs[r] && R.rungs[r].hands;
    if (!h) continue;
    for (const [k] of HANDS[r]) {
      const L = LINKS[r + '.' + k], v = h[k];
      if (!L || !L.range || typeof v !== 'number' || (!Number.isFinite(v) && R.broken === r)) continue;
      if (!(v >= L.range[0] && v <= L.range[1])) out.push({ rung: r, field: k, value: v, range: L.range.slice() });
    }
  }
  return out;
}
const flagged = R => { const o = outsideOf(R); if (o.length) R.outside = o; return R; };
/* a forked rung's contract: today's example rung, its energy divided by factor, its time multiplied by slow, failing
   never (a fork's inexactness counts at the mind, through the recipe's exact trait) */
function forkHands(rung, factor, slow, ref) {
  const base = (ref || X0).rungs[rung].hands, out = {};
  for (const [k, u] of HANDS[rung]) {
    const v = base[k];
    out[k] = u === 'J' ? v / factor : u === 's' ? v * slow : u === 'Hz' || u === 'per s' ? v / slow : u === 'W' || u === 'W/cm2' ? v / factor / slow : u === 'p' ? 0 : v;
  }
  return out;
}
function carryOf(g, F, aim, ref, made, Gs = GUESSED) {
  const L = made ? fabOf(made, F.care) : { fab: lineOf(F.care, F), die: null }, line = L.fab, R = { recipe: g, fine: F, aim, broken: null, traits: A.traitsOf(g, aim), rungs: {}, fab: line };
  const e = k => A.forkEnergy(k, g[k], aim), e2 = (k, o) => A.forkEnergy(k, o, aim), eC = e('carrier'), eW = e('where'), eT = e('told'), eS = e('shape');
  const C = A.CARRY.carrier[g.carrier], charge = !A.isFork('carrier', g.carrier), skips = C.skips || [];
  /* power fed from the back (#696): the innovation the chip's power setting takes (src/data/inventions.js bspdn) */
  const BP = F.power === 'back' ? innovationFor('power', 'back') : null;
  /* the memory tier (#692): a tier of memory built on the logic, of its own matter, bonded on or built in place
     (tiers.js tierOf). One that can be made puts the memory a short trip from the sums: a stack computing far from its
     memory now computes near it, with the near place's trip, distance and energy (TRIP, arch.js CARRY.where and
     forkEnergy: a tier and the where gene share one factor, a guess, so every rung from the block up is marked one). One
     that cannot be made is refused and left out, and the carry says why (R.refused); the rest carries as without it */
  /* the device it holds (#697, tiers.js deviceOf): one made where the tier cannot be, or that wears out as working memory,
     or loses its data below the chip's limit, is refused the same way (why 'stage', 'wear', 'unknown' or 'hot') */
  const TR = F.tier && F.tier !== 'none' ? memTierOf(F.tier, F.route, F.cell) : null, memOn = !!(TR && TR.ok), place = memOn && g.where === 'far' ? 'near' : g.where;
  /* the memory beside the chip (#1164, the machine's fine setting mem): HBM that does sums inside the memory (hbm-pim, read
     on its measured side, one workload: so the machine and the mind are marked a guess) or memory bonded on the
     accelerator (zhbm, a maker's claim: counted only when the claims are, Gs.claims; otherwise it stands beside, in more).
     Only while the memory stands beside the chip: with a tier made on the logic, or computing near or in the memory, the
     memory already sits on the logic, so the choice is refused (why 'placed') and nothing is counted twice */
  const ME = F.mem && F.mem !== 'hbm' ? innovationFor('mem', F.mem) : null, meBy = ME && (memOn || g.where !== 'far') ? 'placed' : null;
  if (TR && !TR.ok) R.refused = Object.assign({ rung: 'block', part: 'memory', mat: TR.mat, route: TR.route, why: TR.why, make: TR.make, limit: TR.limit },
    TR.cell !== 'gain' ? { cell: TR.cell, cycles: TR.device.cycles, need: TR.device.need, life: TR.device.life } : {});
  let guessed = false;
  const put = (r, hands, more, how = {}) => {
    const forks = forksAt(g, r);
    if (forks.length) guessed = true;
    const fid = how.fid || (forks.length ? { f: 'idea', by: FORK_BY, status: 'guess' } : guessed ? { f: 'idea', by: BY[r], status: 'guess' } : { f: FID[r], by: BY[r] });
    R.rungs[r] = { id: r, hands, more: more || {}, forks, fork: forks.length > 0, passed: !!how.passed, broken: !!how.broken, fid };
    return hands;
  };
  const cannot = from => { for (const r of RUNGS.slice(RUNGS.indexOf(from) + 1)) put(r, null, {}, { broken: true, fid: { f: 'idea', by: BY[r] } }); };

  /* atom, switch, gate: the switch engine's, or the carrier's fork */
  let G;
  if (charge) {
    const spec = SW.normal({ mat: F.mat, shape: F.shape, mech: F.mech, own: F.own }), sw = SW.switchOf(spec), M = sw.mat;
    put('atom', { gap: M.eg, electrons: M.me, holes: M.mh, traps: M.dit, moving: 0, heat: 0 }, { mat: M.id },
      { fid: M.own ? { f: 'idea', by: 'switch', status: 'guess' } : { f: 'figures', by: 'switch', fact: M.fact } });
    /* the switch as made on your line: its copies spread as the print's noise, its lowest clean voltage three spreads
       above the threshold the design set (today's line: the switch engine's own numbers) */
    const sigma = sw.sigma * line.spread, vmin = line.spread === 1 ? sw.vmin : sw.clean ? sw.vt + 3 * sigma / 1000 : NaN;
    const S = put('switch', { vmin, vt: sw.vt, swing: sw.swing, sigma, ion: sw.ion, pair: sw.pair, survives: sw.survives, moving: 0, heat: 0 },
      { spec: SW.specKey(spec), clean: sw.clean, status: sw.status, designed: { sigma: sw.sigma, vmin: sw.vmin }, care: line.care }, { fid: sw.own ? { f: 'idea', by: 'switch', status: 'guess' } : { f: 'computed', by: 'switch' } });
    if (sw.own) guessed = true;
    if (!sw.clean) { R.broken = 'switch'; cannot('switch'); R.against = againstOf(g, aim); if (Gs.assumed) R.assumed = Object.assign({}, Gs.assumed); return flagged(R); }
    /* the gate, made of the switch's contract at your voltage */
    const V = F.V, L = LIB[F.lib], vtb = S.vt - 3 * S.sigma / 1000, z = 6 * (V - vtb) / (S.vmin - vtb);
    const p = V <= vtb ? 0.5 : Math.min(0.5, Q(z)), d = (V / VREF) * IREF / Math.max(Irel(S, V), 1e-30), en = Math.pow(V / VREF, 2);
    let gd = T0 * d * L.delay * 1e-12, ge = EG0 * en * (S.pair ? 1 : 4) * L.energy * 1e-15, w = Gs.gateWire * Math.sqrt(sw.area);
    /* the wire metal (#696): its layer's capacitance scales the wire's share of the energy and of the moving, its
       resistance times capacitance the wire's share of the delay (the same share, a guess); copper is today's */
    const MT = metalOf(F.metal);
    if (MT) { const lo = 1 - Gs.gateWire, wc = w * MT.c; ge = ge * (lo + wc) / (lo + w); gd = gd * (lo + wc * MT.r) / (lo + w); w = wc; }
    G = put('gate', { delay: gd, energy: ge, fail: p, switches: L.switches, area: sw.area, moving: w / (w + 1 - Gs.gateWire), heat: ge * ACT / (TICK * gd) / cm2(1, { switches: L.switches, area: sw.area }) }, { lib: F.lib, V, metal: F.metal });
  } else {
    put('atom', null, { matter: C.matter });
    if (!skips.length) { put('switch', null, { matter: C.matter }); G = put('gate', forkHands('gate', eC, C.delay, Gs.base), { matter: C.matter }); }
  }

  /* a carrier that skips rungs passes them by, handing up today's contract at the last, slowed, with the energy of every
     gene whose rungs it passed */
  const last = skips[skips.length - 1];
  for (const r of skips) {
    const folded = A.GENES.filter(k => k !== 'carrier' && GENE_RUNGS[k].every(x => skips.includes(x))).reduce((f, k) => f * e(k), eC);
    put(r, r === last ? forkHands(r, folded, C.delay, Gs.base) : null, { matter: C.matter }, { passed: true });
  }

  /* the block: an ALU of your gates and a register file of them */
  let B, K;
  if (!skips.includes('block')) {
    const tg = G.delay * 1e12, Eg = G.energy * 1e15, p = G.fail, lib = charge ? F.lib : EXAMPLE.lib, [faG, faE] = FA[lib];
    let addG = 32 * faG; const addD = F.adder === 'ripple' ? 2 * 32 + 3 : 2 * 5 + 4;
    if (F.adder === 'look') addG += 32 * 5 * 3;
    let aluG = addG + 32 * 6, aluD = (addD + 2) * tg, aluE = (32 * faE + (F.adder === 'look' ? 480 : 0) + 192) * 0.25 * Eg, Pw = fails(p, aluG * 0.5);
    if (F.vote) { const pv = fails(p, 32 * 4); Pw = Math.min(1, 3 * Pw * Pw + pv); aluG = aluG * 3 + 128; aluD += 2 * tg; aluE = aluE * 3 + 128 * 0.25 * Eg; }
    const RG = F.regs, fileG = RG * 32 * 10 + 2 * 32 * (RG - 1), lg = Math.log2(RG), wire = 0.02 * Math.sqrt(fileG) * tg, readD = (2 * lg + 2) * tg + wire;
    const readE = (32 * lg * 2 + 32 * 10 * 0.1) * 0.25 * Eg + Math.sqrt(fileG) * 0.04 * Eg, Pr = fails(p, 32 * lg * 2 * 0.5);
    /* moving bits: the gates' own wires, and the trip between the memory and the sums (where it computes sets it) */
    if (place !== g.where) guessed = true;
    const tr = Gs.trip[place] ?? Gs.trip.far, gw = G.moving, bMove = gw * (aluE + 3 * readE * (1 - tr)) + 3 * readE * tr;
    B = put('block', { aluDelay: aluD * 1e-12, aluEnergy: aluE * 1e-15, aluWrong: Pw, readDelay: readD * 1e-12, readEnergy: readE * 1e-15, readWrong: Pr, wireShare: wire / readD, gates: aluG + fileG,
      moving: bMove / (aluE + 3 * readE), heat: (aluE + readE) * 1e-3 / Math.max(aluD, readD) / cm2(aluG + fileG, G) },
      { sums: { gates: aluG, adder: F.adder, vote: F.vote }, memory: { gates: fileG, regs: RG }, tier: TR, place });

    /* the chip: one core of that block and its control, told what to do one way or another */
    const SG = A.CARRY.told[g.told].stages ? F.stages : 1, path = readD + 6 * tg + aluD + 2 * tg, period = Math.max(SG === 1 ? path : path / SG + 6 * tg, 12 * tg);
    const pipeG = SG > 1 ? SG * 128 * 10 : 0, coreG = aluG + fileG + CTRL + pipeG;
    const Eall = aluE + 3 * readE + CTRL * 0.1 * Eg + pipeG * 0.25 * Eg + 2000 * 0.05 * Eg * (SG > 1 ? 1 : 0.6), Ei = Eall / eT;
    /* the chance an instruction goes wrong: the same product as 1 - (1 - Pw)(1 - Pr)^2(1 - control's), kept exact when it is
       tiny (log1p and expm1, so one wrong copy in 10^40 does not round to never: Perfect fails reads it, #449) */
    const q = Math.min(1, -Math.expm1(Math.log1p(-Math.min(Pw, 1 - 1e-16)) + 2 * Math.log1p(-Math.min(Pr, 1 - 1e-16)) + Math.log1p(-Math.min(fails(p, CTRL * 0.1), 1 - 1e-16))));
    /* its die, cut from a wafer of your line: how many come out whole, and what a good one costs */
    const area = areaOf(coreG, G.switches, G.area), T = L.die && Math.abs(L.die.area - area) <= 1e-12 * area ? L.die : null;
    /* what a billion of its transistors cost, in dollars (#749): the Test station's figure for the die it made (the
       record's), or, with no record, the Test station's on the die your stack makes (testAt); never computed here. Kept
       with the die, not in the hands: the hands are the contract the rungs above are made of (HANDS), and none reads a
       price */
    const T2 = T || (line.route ? testAt(area, line) : null);
    const die = Object.assign(T2 ? { area: T2.area, defects: line.defects, dies: T2.dies, yield: T2.yield, wafer: T2.wafer, cost: T2.cost } : dieAt(area, line.defects, line.pace),
      { perBillion: (T2 || testAt(area, line)).perBillion });
    /* a memory tier bonded on holds with the bond's join: fewer chips whole, each good one dearer */
    const join = memOn ? TR.join : 1;
    let ch = { clock: 1e12 / period, cpi: CPI[SG], energy: Ei * 1e-15, wrong: q, gates: coreG, area: die.area, yield: die.yield * join, cost: die.cost / join / (ref || die.cost),
      moving: (bMove + gw * (Eall - aluE - 3 * readE)) / Eall, heat: Ei * 1e-15 * (1e12 / period) / CPI[SG] / cm2(coreG, G) };
    /* power fed from the back (#696, the innovation bspdn, read through machine.js innovate as claimed, faster): its
       clock, its area and the wafer-cost guess (so the chip and every rung above are marked a guess); its heat follows,
       the same energy at a faster clock on less silicon */
    if (BP) { const I = innovate('chip', ch, BP, { guesses: true }).hands; I.heat = ch.heat * (I.clock / ch.clock) * (I.energy / ch.energy) * (ch.area / I.area); ch = I; guessed = true; }
    K = put('chip', ch, { core: { stages: SG, period: period * 1e-12 }, die, power: F.power });
  } else K = R.rungs.chip.hands;

  /* the machine: units of that chip, and memory near or far */
  /* memory on a tier is as far as its place (near, once a tier is made) and its fetches cross the tier's bond, if any */
  const units = A.CARRY.shape[g.shape].units[F.ui], lat = A.CARRY.where[place].latency, fq = K.clock, eP = place === g.where ? eW : e2('where', place);
  const stall = MISS * lat * fq, full = units * fq / (K.cpi + stall), Ef = 2 * E16.dram * 1e-12, Eb = memOn ? FETCH_BITS * TR.pj * 1e-12 : 0;
  const think = K.energy / eS, move = MISS * (Ef / (eP * eS) + Eb), Emi = think + move, tiers = TIERS[g.shape] || 1;
  /* the package (#500): the line's Package station, or (with no record) the same function for your stack's settings. Its
     tiers run as fast as their links carry their signals and their cooling sheds their heat, the lower of the two. A
     what-if on the bond's rate packages the same tiers again at that rate (the line's record holds today's) */
  const packed = L.pack && L.pack.tiers === tiers, rate = Gs.bondRate ?? BOND_RATE;
  const heat = K.heat * K.cpi / (K.cpi + stall) / eS * tiers, pk = packed && rate === BOND_RATE ? L.pack : packageOf(packed ? L.pack : { pitch: F.pitch, sink: F.sink, tiers }, rate);
  /* average and hotspot (#695): the cooler takes hotRatio times its average where the chip's hotspots run fHot times its
     own: today's HOT, hotter with power from the back (#696) and with a memory tier in the logic's heat path (#697).
     With today's chip and cooler they match (hs is one) and only the average binds; heatBy names the one met first */
  const fHot = HOT * (BP ? hotOf(BP) : 1) * (memOn ? memOver(TR.route === 'bond' ? F.pitch : 0) : 1);
  const limit = Gs.heatLimit * pk.shed, CO = coolerOf(pk.sink), hs = CO.hotRatio / fHot, heatAt = limit / heat * Math.min(1, hs);
  const pace = Math.min(1, pk.linked, heatAt), ips = full * pace;
  /* the bond route (#698, tiers.js bondOf): die-to-wafer unless the pitch is finer than a die is placed. Its stacks of
     the machine's tiers (and a memory tier bonded on) come out whole as the tiers model says (wholeOf): tested dies lose
     only to their joins, wafers joined untested compound. Held in more, so the chip below is never changed by it */
  const BR = bondOf(pk.pitch), nPieces = tiers + (memOn && TR.route === 'bond' ? 1 : 0), whole = wholeOf(K.yield, nPieces, BR.route);
  let mh = { ips, energy: Emi, power: ips * Emi, moveShare: move / Emi, fetch: Ef * 0.25 / (eP * eS) + Eb, wrong: K.wrong, moving: (move + think * K.moving) / Emi, heat }, mem = null;
  if (ME) {
    const claims = { id: ME.id, changes: ME.changes.filter(c => c.claimed && !c.measured) }, applied = [];
    if (!meBy) { let I = innovate('machine', mh, ME, { side: 'measured' }); applied.push(...I.applied);
      if (Gs.claims) { I = innovate('machine', I.hands, claims, { side: 'claimed' }); applied.push(...I.applied); }
      if (applied.length) { mh = Object.assign(I.hands, { power: I.hands.ips * I.hands.energy }); guessed = true; } }
    mem = { choice: F.mem, entry: ME.id, refused: meBy, applied, beside: Gs.claims && !meBy ? [] : claims.changes.map(c => ({ at: c.at, value: c.claimed.value, fact: c.claimed.fact })) };
  }
  const Mh = put('machine', mh, { units, latency: lat, think, move, tiers, place, mem,
    stack: tiersOf(F.mat, tiers, TR ? { mat: TR.mat, route: TR.route, cell: TR.cell } : null),
    pack: { pitch: pk.pitch, sink: pk.sink, links: pk.links, linked: pk.linked, shed: pk.shed, limit, pace, full, by: pace >= 1 ? null : pk.linked <= heatAt ? 'links' : 'heat',
      hot: heat * fHot, hotLimit: limit * CO.hotRatio, heatBy: hs < 1 ? 'hotspot' : 'average', bond: BR.route, whole } });

  /* the mind: a small network on that machine */
  /* its number format (#700, FORMATS): plain integers at bits (today's), or a format that sets its own width and adds its
     block's shared scale to every weight fetched; how often it is right follows the format's rule (full: as at full
     width; fp8: as at eight bits; collapse: a direct cast falls to a guess) */
  const FM = FORMATS[F.format] || FORMATS.int, bits = FM.bits || F.bits, wbits = bits + FM.scale / FM.block, instr = MACS * IPM[bits] + 200, fetches = Math.ceil(MACS * wbits / 32);
  const Ea1 = instr * Mh.energy * (1 - Mh.moveShare), Ea = Ea1 + fetches * Mh.fetch, lam = Mh.wrong * instr, exactBits = Math.log2(R.traits.exact);
  const bEff = Math.max(1, (FM.rule === 'full' || FM.rule === 'fp8' ? 8 : bits) + exactBits), acc = FM.rule === 'collapse' ? 0.1 : baseAcc(bEff);
  put('mind', { aps: Mh.ips / instr, energy: Ea, right: 0.1 + (acc - 0.1) * Math.exp(-lam / 8), moving: (Ea1 * K.moving + fetches * Mh.fetch) / Ea, heat: Mh.heat },
    Object.assign({ bits, instructions: instr, lam, bitsInEffect: bEff }, F.format && F.format !== 'int' ? { format: F.format, rule: FM.rule, after: FM.after || null, collapsed: FM.rule === 'collapse', weightBits: wbits } : {},
      { boundary: { chips: Ea, system: Ea * ANSWER_WH.system / ANSWER_WH.chips } }));
  R.against = againstOf(g, aim);
  if (Gs.assumed) R.assumed = Object.assign({}, Gs.assumed);
  return flagged(R);
}
/* today's computer, the lab's example, carried: the contract every fork replaces, and the good die every chip's cost
   is set against */
const REF_COST = carryOf(A.TODAY, normalFine(EXAMPLE), AIM, null).rungs.chip.more.die.cost;
export const X0 = carryOf(A.TODAY, normalFine(EXAMPLE), AIM, REF_COST);
/* opts: { assume (a what-if on the guesses), claims (count the makers' claims too, #1164: memory bonded on the accelerator) } */
export const carryWith = (stack, made, opts) => { const G0 = guessesOf(opts && opts.assume), Gs = opts && opts.claims ? Object.assign({}, G0, { claims: true }) : G0;
  return carryOf(recipeOf(stack), fineOf(stack), aimOf(stack), REF_COST, made || null, Gs); };
export const carry = (stack, opts) => carryWith(stack, null, opts);

/* ---- against today's computer: one number, the architecture engine's ---- */
function againstOf(g, need, st) {
  const s = st && A.keyOf(A.normal(st.g)) === A.keyOf(g) ? st : A.start(g), sc = A.scoreOf(s)[need];
  return { need, now: sc.now, could: sc.could, can: sc.can, wins: sc.wins, year: s.year };
}
/* the stack's figure for a need (its own, if none is given): what its recipe could become once polished, and where a
   state grown in that recipe stands now (st, a state of arch.js; without one, a new start) */
export const againstToday = (stack, need, st) => againstOf(recipeOf(stack), A.NEEDS.includes(need) ? need : aimOf(stack), st);

/* ---- the faces: the same rung as designed, as made, as used ---- */
export const faceOf = (rung, face) => (FACE_OF[rung] && FACE_OF[rung][face]) || null;
export const hasFace = (rung, face) => { const f = faceOf(rung, face); return !!f && !f.none; };
/* along the chip's life from a rung: the face it turns to at a stage of the loop, holding the rung. A stage with no
   face (open, test, ship) keeps the rung and turns nothing (face null); a face the rung does not have says why (none) */
export function alongTo(rung, stage) {
  if (!RUNGS.includes(rung) || typeof stage !== 'string') return null;
  const face = FACES.find(f => FACE_STAGE[f] === stage) || null;
  if (!face) return { rung, stage, face: null };
  const F = faceOf(rung, face);
  return F.none ? { rung, stage, face, none: F.none } : { rung, stage, face, home: F.home, steps: F.steps ? F.steps.map(s => s.id) : [] };
}

/* ---- the challenges as stepping stones on their rungs (#451) ----
   Each challenge sits on one rung: the rung of the layer the lattice places it in (src/data/lattice.js PLACED,
   'ch:<id>'; the rungs and layers are one ladder, LAYER), so where a challenge stands is written once. A challenge won
   inks its plate's edge; one of arch.js STONES also raises its direction once (broughtOf), never winning a need alone */
const RUNG_OF_LAYER = Object.fromEntries(Object.entries(LAYER).map(([r, l]) => [l, r]));
export const rungOfChallenge = id => { const p = PLACED.find(x => x[0] === 'ch:' + id); return (p && RUNG_OF_LAYER[p[2]]) || null; };

/* ---- what moved most (#576, docs/ONE-WORLD.md §5): the thread is a diff ----
   After a change, the figures of two carries compared. MOVED is the figures the stack shows on its rungs, each once: a
   chance is named where it starts (a gate's copies wrong; above it, how often the mind is right says what it did), and
   each figure is { rung, field, ratio, from, to, score }. How far a figure moved is its ratio on a log scale (decades);
   a chance by its decades over six (CHANCE_SCALE), held between one in 10^18 (the stack's "never") and one, so a chance
   that stays below never has not moved. movedMost(Ra, Rb, n) ranks them: first the one that moved most (the cause),
   then the mind's that moved most if it moved at all (where every change lands, the vital sign), then the rest by how
   far, one a rung. Never more than n (two on the stack). stillOf(Ra, Rb): a figure a visitor would expect to follow
   another and that barely moved (STILL, a short table of such pairs), with why, or null. Pure: ids and numbers only. */
export const MOVED = [['gate', 'delay'], ['gate', 'energy'], ['gate', 'fail', 'p'], ['chip', 'clock'], ['chip', 'energy'],
  ['machine', 'ips'], ['machine', 'power'], ['mind', 'right'], ['mind', 'energy'], ['mind', 'aps']];
export const NEVER = 1e-18, CHANCE_SCALE = 6, MOVED_MIN = 0.004;
const figOf = (R, rung, f) => { const h = R && R.rungs && R.rungs[rung] && R.rungs[rung].hands; return h && Number.isFinite(h[f]) ? h[f] : null; };
const decades = (a, b, p) => (p ? Math.log10(clamp(b, NEVER, 1)) - Math.log10(clamp(a, NEVER, 1)) : Math.log10(b / a));
export function movesOf(Ra, Rb) {
  const out = [];
  for (const [rung, field, p] of MOVED) {
    const a = figOf(Ra, rung, field), b = figOf(Rb, rung, field);
    if (!(a > 0) || !(b > 0)) continue;
    const d = decades(a, b, p), score = Math.abs(d) / (p ? CHANCE_SCALE : 1);
    out.push({ rung, field, chance: !!p, ratio: b / a, from: a, to: b, score });
  }
  return out.sort((x, y) => y.score - x.score);
}
/* what the line moved (#824): a print route or a resist let go changes the line, and often none of MOVED (the contract
   between the rungs is the same at a working voltage): the copies' spread (the switch's sigma) and what a billion
   transistors cost (the die's figure, kept beside the hands). Scored as movesOf scores them, both better lower; only
   those that moved */
export const MADE_MOVED = [['switch', 'sigma'], ['chip', 'perBillion']];
const madeFig = (R, rung, f) => { const d = f === 'perBillion' && R && R.rungs && R.rungs.chip && R.rungs.chip.more && R.rungs.chip.more.die; return f === 'perBillion' ? (d && Number.isFinite(d.perBillion) ? d.perBillion : null) : figOf(R, rung, f); };
export function madeMoves(Ra, Rb) {
  const out = [];
  for (const [rung, field] of MADE_MOVED) {
    const a = madeFig(Ra, rung, field), b = madeFig(Rb, rung, field);
    if (!(a > 0) || !(b > 0)) continue;
    const score = Math.abs(Math.log10(b / a));
    if (score >= MOVED_MIN) out.push({ rung, field, chance: false, ratio: b / a, from: a, to: b, score, better: b < a });
  }
  return out.sort((x, y) => y.score - x.score);
}
export function movedMost(Ra, Rb, n = 2) {
  const all = movesOf(Ra, Rb).filter(m => m.score >= MOVED_MIN), out = [];
  if (!all.length || n < 1) return out;
  out.push(all[0]);
  const mind = all[0].rung === 'mind' ? null : all.find(m => m.rung === 'mind');
  if (mind && out.length < n) out.push(mind);
  for (const m of all) { if (out.length >= n) break; if (!out.some(o => o.rung === m.rung)) out.push(m); }
  return out;
}
/* the pairs: when the first falls or rises by at least a share (moved) and the second by less than another (still);
   why, an id the view words, with the share of the second's energy that goes to moving numbers (the machine's). A pair
   is named only on a calm change: no chance moved and the mind as often right (within RIGHT_CALM), or a break, which
   matters more, is what moved most */
export const STILL = [{ moved: ['chip', 'energy'], still: ['mind', 'energy'], over: 0.3, under: 0.1, why: 'moving', share: ['machine', 'moveShare'] }];
export const RIGHT_CALM = 0.01;
export function stillOf(Ra, Rb) {
  const all = movesOf(Ra, Rb), at = ([r, f]) => all.find(m => m.rung === r && m.field === f), right = at(['mind', 'right']);
  if (all.some(m => m.chance && m.score >= MOVED_MIN) || !right || Math.abs(right.ratio - 1) >= RIGHT_CALM) return null;
  for (const s of STILL) {
    const a = at(s.moved), b = at(s.still);
    if (!a || !b || Math.abs(a.ratio - 1) < s.over || Math.abs(b.ratio - 1) >= s.under) continue;
    return { moved: a, still: b, why: s.why, share: figOf(Rb, ...s.share) };
  }
  return null;
}
