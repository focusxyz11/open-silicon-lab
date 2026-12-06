/* Build up, not out (#482; docs/IDEAS.md 4): as shrinking slows, much of the progress comes from stacking tiers of logic
   and memory on one another and from splitting big chips into chiplets. Pure logic, no DOM and no words (ids only);
   tests in tests/tiers.test.mjs; played by src/v2/labs/tiers.js. The physical layers are called tiers here, in words
   and in code, so they never clash with Your stack (the stack of rungs).

   The job: a large model run at a fixed pace, JOB_OPS operations a second, on LOGIC mm² of logic (the split bet's chip,
   src/engines/bet.js). Its energy, per operation:
     switching   E_OP, the same however the logic is arranged
     wires       E_WIRE1 on one tier. Split the logic over n tiers and each tier's side is 1/sqrt(n) as long, and so is
                 the distance an average signal crosses: the wires' energy falls as 1/sqrt(n). Signals between tiers go
                 through bonds a few microns apart (facts.json hybrid-bond-pitch), whose own energy is tiny next to a wire's
                 (hybrid-bond-pjbit), and is counted as part of the wire.
     memory      MEM_BITS bits from memory per operation. Beside the chip (high-bandwidth memory) each bit costs
                 MEM_BESIDE (facts.json hbm-pjbit); with memory stacked as a tier under the logic, the bit skips the
                 trip off the chip: MEM_CORE for the memory array itself, plus a bond (hybrid-bond-pjbit).
     links       split into k chiplets side by side, LINK_BITS bits per operation cross from one to another, scaled by
                 the share that has to (1 - 1/k), each costing LINK_PJ (facts.json ucie-pjbit, on an interposer).
     pumps       coolant pumped between the tiers costs PUMP of the heat it carries away.
   The heat (steady state, one cell per tier): each tier's power spreads over the footprint (the area of one tier); heat
   passes between neighbouring tiers through a bond layer (R_BOND, per mm²), up from the top tier through the cold plate
   to the coolant (R_SINK), and weakly down through the package to the board (R_BOARD). Coolant pumped between tiers
   adds a path from every tier to the coolant (R_IC). Solved exactly (a chain of cells is a tridiagonal system). The
   limit is T_MAX at the hottest tier (facts.json junction-limit).
   The good chips: a piece of silicon is good when no speck of dust lands on it (the split bet's middle line, CLEAN[2]
   of bet.js, counted here by formula: e^(-specks per cm² x area)); pieces are tested before they are joined, and every
   join holds with the split bet's JOIN. A chip of k chiplets of n tiers is k x n pieces of LOGIC/(k n) mm² each (plus
   LINK mm² of links on a chiplet). good: the share of the silicon made that ends in working chips.
   Simplifications, so they can be argued with: one cell per tier (no hot spots inside a tier; the carry takes them as
   a factor on the average, HOT below, #695), heat spreading ignored,
   the memory tier always at the bottom, power independent of temperature (no leakage feedback), every number below
   that is not a fact a choice of the model. */
import { CLEAN, JOIN, LOGIC, LINK } from './bet.js';
import { CHOICES, EXAMPLE } from '../data/path.js';
import { materialOf, switchOf, makeOf } from './switch.js';
import { heatAfter } from './fabline.js';
import { innovationFor, innovationOf } from '../data/inventions.js';

export const JOB_OPS = 1e15;                         // operations a second: a large model served at a steady pace
export const E_OP = 0.25, E_WIRE1 = 0.25;            // pJ an operation: switching, and wires on one tier
export const MEM_BITS = 0.04;                        // bits from memory an operation
export const MEM_BESIDE = 7, MEM_CORE = 2, BOND_PJ = 0.02;   // pJ a bit: beside the chip (hbm-pjbit), the array alone (a guess, TIERS_GUESSES), a bond (hybrid-bond-pjbit)
export const LINK_BITS = 0.5, LINK_PJ = 0.29;        // bits an operation crossing between chiplets, pJ a bit (ucie-pjbit; the ladder's interposer, LINKS)
export const PUMP = 0.05;                            // pumping coolant between tiers, as a share of the heat it carries
export const T_COOL = 35, T_MAX = 110;               // °C: the coolant, and the hottest a tier may run (junction-limit)
export const R_SINK = 50, R_BOND = 8, R_BOARD = 400, R_IC = 160;  // K·mm²/W: cold plate, a bond layer, to the board, coolant between tiers
export const TIERS = [1, 2, 3, 4, 5, 6, 8], CHIPLETS = [1, 2, 4, 8];
export const FACTS = { limit: 'junction-limit', pitch: 'hybrid-bond-pitch', link: 'ucie-pjbit', bond: 'hybrid-bond-pjbit', beside: 'hbm-pjbit', bump: 'imec-interposer-kit', cooling: 'in-chip-cooling', memory: 'memory-on-logic',
  /* MEM_BESIDE's independent anchor (ETH's model, reported) and its maker's claim, kept apart (#697); MEM_CORE stays a guess */
  besideModel: 'mem-hbm4-eth', besideClaim: 'mem-hbm4-hynix', channel: 'mem-channel' };
/* the package's choices (#500): the bonds' pitch in µm and the cooling, kept as fine settings of your stack */
export const PITCHES = CHOICES.pitch, SINKS = CHOICES.sink;
/* ---- the bond route, the pitch's evidence and the link ladder (#698; docs/PATH.md, "The package: bond route, link
   ladder and substrate") ----
   The pitch is the machine rung's main dial: bonds a mm² grow as one over its square. Each pitch rests on its own fact
   (PITCH_FACTS): microbumps at 20 µm (imec's open kit; products run 36 to 45 µm, pack-microbump), hybrid bonds at 9 and
   6 µm in products and 4.5 µm on TSMC's roadmap (hybrid-bond-pitch), 1 µm die-to-wafer and 0.2 µm wafer-to-wafer in labs
   (pack-lab-pitch; each an innovation of src/data/inventions.js, the pitch's choice).
   Two routes join the tiers (BONDS, pack-bond-route):
     d2w   die-to-wafer: dies tested first (known-good dies) are placed on a wafer one by one. A bad die is thrown away
           before it is joined, so a stack is lost only when a join fails (the split bet's JOIN). No die is placed
           finer than 1 µm yet (finest).
     w2w   wafer-to-wafer: two whole wafers joined untested, at the finest pitch (0.2 µm). One bad die ruins the pair, so
           yield compounds: a stack of N pieces is whole with the chance a piece is whole to the N (yᴺ: 14 parts at 95%,
           about 49%, derived), times its joins.
   The route is die-to-wafer unless asked, or unless the pitch is finer than any die is placed (then only wafers can be
   joined); a pitch finer than the route reaches is held at its finest (bondOf). The lab's example (9 µm, d2w) is today's.
   LINKS, the ladder of a bit's energy across a link, pJ (LINK_PJ, the chiplets' link, is its interposer rung): an
   organic substrate 0.52 and a silicon interposer 0.29 (ucie-pjbit, measured), UCIe 3.0 under 0.5 to 0.75 (the
   cautious end read), a fan-out bridge 0.24 (a lab), a hybrid bond 0.02 (BOND_PJ, hybrid-bond-pjbit); co-packaged
   optics has no pJ a bit from any source, only an interface cut from about 30 W to 9 W (a claim: x, the factor on an
   interface). The innovations' numbers live in their entries (src/data/inventions.js link), read here. */
export const PITCH_FACTS = { 20: ['imec-interposer-kit', 'pack-microbump'], 9: ['hybrid-bond-pitch'], 6: ['hybrid-bond-pitch'], 4.5: ['hybrid-bond-pitch'], 1: ['pack-lab-pitch'], 0.2: ['pack-lab-pitch'] };
export const BONDS = { d2w: { finest: 1, tested: true, fact: 'pack-bond-route' }, w2w: { finest: 0.2, tested: false, fact: 'pack-bond-route' } };
export const BOND0 = 'd2w';
/* the route a pitch is bonded by (asked, or by the pitch) and the pitch it reaches */
export function bondOf(pitch, asked) {
  const p = Number.isFinite(+pitch) && +pitch > 0 ? +pitch : EXAMPLE.pitch, route = BONDS[asked] ? asked : p < BONDS[BOND0].finest ? 'w2w' : BOND0;
  return { route, pitch: Math.max(p, BONDS[route].finest), tested: BONDS[route].tested };
}
/* a stack of n pieces whole by route: tested dies lose only to their joins; untested wafers compound (yᴺ) */
export const wholeOf = (piece, n, route = BOND0, join = JOIN) => (BONDS[route] && !BONDS[route].tested ? Math.pow(piece, n) : piece) * Math.pow(join, Math.max(0, n - 1));
const pjOf = v => (Array.isArray(v) ? Math.max(...v) : v);
export const LINK_LADDER = ['substrate', 'interposer', 'ucie-3', 'fo-bridge', 'bond', 'cpo'];
const LINK_TODAY = { substrate: { pj: 0.52, fact: 'ucie-pjbit' }, interposer: { pj: LINK_PJ, fact: 'ucie-pjbit' }, bond: { pj: BOND_PJ, fact: 'hybrid-bond-pjbit' } };
/* one rung of the ladder: { id, pj (null where no source gives one), x (a factor on an interface), fact, entry } */
export function linkOf(id) {
  const k = LINK_LADDER.includes(id) ? id : 'interposer', T = LINK_TODAY[k];
  if (T) return { id: k, pj: T.pj, x: null, fact: T.fact, entry: null };
  const e = innovationOf(k), L = (e && e.link) || {}, note = ((e && e.changes) || []).find(c => c.fact);
  return { id: k, pj: L.pj == null ? null : pjOf(L.pj), x: L.x ?? null, fact: note ? note.fact : null, entry: e ? e.id : null };
}
export const IN_SILICON = 3;                         // coolant in the silicon against a cold plate (in-chip-cooling, up to)
/* heat: average and hotspot, and a ladder of coolers (#695; docs/PATH.md, "Heat: average and hotspot"). The heat a chip
   makes is not even: TSMC's direct-to-silicon test held a reticle die at 320 W a cm² on average with hotspots near
   1,460 (facts.json heat-direct-si), so a chip's hotspots run about HOT times its average flux (derived). A cooler
   takes an average flux and a hotspot flux off a chip at the tiers model's budget (the hottest tier at T_MAX over
   coolant at T_COOL); COOLERS, the package's cooling (src/data/path.js CHOICES.sink), each { x, hot, between, phase,
   fact }: x its average against a lidded cold plate's PLATE W a cm² (so its resistance to the coolant is R_SINK / x);
   hot the hotspot flux it takes where a source gives one (else x PLATE HOT: a cooler measured on ordinary chips takes
   their hotspots); between, coolant flows through every tier (the silicon's channels, as the model's coolant between
   tiers); phase, single-phase coolers are held under OCP's ceiling for one (CAP, an estimate). The ladder in W a cm²:
   plate 150 (Lightmatter measured 147) · best single-phase 200 · two-phase 300 · direct-to-silicon 320 / 1,460 ·
   in-chip channels three times a plate (the claim; measured, its resistance 0.40 to 0.49 times the plate's) ·
   two-phase immersion 1,500 (a survey's estimate). */
export const PLATE = 150, HOT = 4.6, CAP = 470;      // W/cm²: a lidded cold plate (heat-cooler-plate); hotspot over average (heat-direct-si); single-phase ceiling (heat-ocp-cap, 4 kW a reticle die)
export const COOLERS = {
  plate: { x: 1, phase: 1, fact: 'heat-cooler-plate' },
  single: { x: 200 / PLATE, phase: 1, fact: 'heat-cooler-ladder' },
  twophase: { x: 300 / PLATE, phase: 2, fact: 'heat-cooler-ladder' },
  direct: { x: 320 / PLATE, hot: 1460, phase: 1, fact: 'heat-direct-si' },
  silicon: { x: IN_SILICON, between: true, phase: 1, fact: 'in-chip-cooling' },
  immerse: { x: 1500 / PLATE, phase: 2, fact: 'heat-immersion' }
};
/* a cooler read safely: its average and hotspot flux (W a cm²), its resistance to the coolant (K·mm²/W) and the ratio
   of the two fluxes it takes (hotRatio: HOT itself where no source gives a hotspot) */
export function coolerOf(id) {
  const k = COOLERS[id] ? id : 'plate', c = COOLERS[k], x = c.phase === 1 ? Math.min(c.x, CAP / PLATE) : c.x;
  return { id: k, x, avg: PLATE * x, hot: c.hot ?? PLATE * x * HOT, hotRatio: c.hot ? c.hot / (PLATE * x) : HOT, r: R_SINK / x, between: !!c.between, phase: c.phase, fact: c.fact };
}
/* the bond layer by its kind: hybrid bonds (9 µm and finer, the lab's R_BOND) conduct heat better than microbumps
   joined by thermocompression (20 µm), whose stack Samsung measured 19 to 29% more resistive (heat-hybrid-bond: the
   cautious end, 19%) */
export const HYBRID_CUT = 0.19, BUMP_PITCH = 10;
export const R_TC = R_BOND / (1 - HYBRID_CUT);
export const bondR = pitch => (pitch >= BUMP_PITCH ? R_TC : R_BOND);
export const BOND_RATE = 1e9;                        // bits a second one bond carries: a guess (src/data/fidelity.js GUESSES)
export const PACK0 = { pitch: EXAMPLE.pitch, sink: EXAMPLE.sink };   // the lab's example: hybrid bonds at 9 µm, a cold plate

const DEFECTS = CLEAN[2];                            // specks per cm²: the split bet's middle line
export const START = { tiers: 1, memOn: false, cool: false, chiplets: 1 };
/* a setting as the lab and its checks hold it, read safely */
export function normal(o) {
  const x = o || {};
  return { tiers: TIERS.includes(x.tiers) ? x.tiers : START.tiers, memOn: !!x.memOn, cool: !!x.cool, chiplets: CHIPLETS.includes(x.chiplets) ? x.chiplets : START.chiplets };
}

/* the package's choices, read safely */
export function packOf(o) {
  const x = o || {}, B = bondOf(PITCHES.find(p => String(p) === String(x.pitch)) ?? PACK0.pitch, x.bond);
  return { pitch: B.pitch, sink: SINKS.includes(x.sink) ? x.sink : PACK0.sink, bond: B.route };
}
const footprintOf = s => LOGIC / s.tiers + (s.chiplets > 1 ? s.chiplets * LINK : 0);
/* the links between tiers: bonds a mm² at the pitch, those a tier's footprint offers, those the busiest pair of
   neighbouring tiers needs at the job's pace, and the share of its signals they carry (1 with no tiers to join). rate:
   the bits a second one bond carries, BOND_RATE unless a what-if gives another (src/engines/path.js ASSUMES, #618) */
export function links(o, rate = BOND_RATE) {
  const s = normal(o), k = packOf(o), perMm2 = 1e6 / (k.pitch * k.pitch), have = footprintOf(s) * perMm2, r = rate > 0 ? rate : BOND_RATE;
  const joins = s.tiers - 1 + (s.memOn ? 1 : 0), need = joins ? (s.tiers > 1 ? LINK_BITS : MEM_BITS) * JOB_OPS / r : 0;
  return { pitch: k.pitch, perMm2, have, need, joins, share: joins ? Math.min(1, have / need) : 1 };
}

/* energy of one operation, part by part, in pJ */
/* the chiplets' link a rung of the ladder (o.link, LINKS; the interposer's LINK_PJ unless named; one with no pJ a bit
   from any source, co-packaged optics, keeps the interposer's) */
export function energy(o) {
  const s = normal(o), L = linkOf(o && o.link), wire = E_WIRE1 / Math.sqrt(s.tiers), mem = MEM_BITS * (s.memOn ? MEM_CORE + BOND_PJ : MEM_BESIDE), link = LINK_BITS * (1 - 1 / s.chiplets) * (L.pj ?? LINK_PJ);
  return { op: E_OP, wire, mem, link, chip: E_OP + wire + link, total: E_OP + wire + mem + link };
}

/* the steady temperature of every tier, bottom first: heat in each tier, conductances between them, solved exactly; the
   cooler on top (coolerOf), rb a bond layer's resistance (bondR: hybrid unless told), rd the path down (the board) */
export function heat(powers, footprint, cool, sink, rb = R_BOND, rd = R_BOARD) {
  const m = powers.length, gb = footprint / rb, gs = footprint / coolerOf(sink).r, gd = footprint / rd, gc = cool ? footprint / R_IC : 0;
  /* the system: for tier i, (sum of its conductances) T_i - g T_{i-1} - g T_{i+1} = P_i + (its paths to the coolant) T_COOL */
  const a = new Array(m).fill(0), b = new Array(m).fill(0), c = new Array(m).fill(0), d = new Array(m).fill(0);
  for (let i = 0; i < m; i++) {
    const down = i > 0 ? gb : gd, up = i < m - 1 ? gb : gs, side = i < m - 1 ? gc : 0;
    a[i] = i > 0 ? -gb : 0; c[i] = i < m - 1 ? -gb : 0; b[i] = down + up + side;
    d[i] = powers[i] + (i === 0 ? gd * T_COOL : 0) + (i === m - 1 ? gs * T_COOL : 0) + side * T_COOL;
  }
  /* the Thomas algorithm */
  for (let i = 1; i < m; i++) { const w = a[i] / b[i - 1]; b[i] -= w * c[i - 1]; d[i] -= w * d[i - 1]; }
  const T = new Array(m); T[m - 1] = d[m - 1] / b[m - 1];
  for (let i = m - 2; i >= 0; i--) T[i] = (d[i] - c[i] * T[i + 1]) / b[i];
  return T;
}

/* the good chips: the share of the silicon made that ends in working chips */
/* by the bond route (#698, packOf: die-to-wafer unless asked or the pitch is finer than a die is placed): tested dies
   lose only to their joins, wafers joined untested compound (wholeOf) */
export function yieldOf(o) {
  const s = normal(o), bond = packOf(o).bond, pieces = s.chiplets * s.tiers, area = LOGIC / pieces + (s.chiplets > 1 ? LINK : 0);
  const piece = Math.exp(-DEFECTS * area / 100), joins = Math.pow(JOIN, pieces - 1);
  return { pieces, area, piece, joins, bond, good: wholeOf(piece, pieces, bond) };
}

/* one setting, whole: its energy, power, tiers and their temperatures, footprint, wires, operations per watt, good chips */
export function build(o) {
  const s = normal(o), k = packOf(o), E = energy(Object.assign({ link: o && o.link }, s)), logicW = JOB_OPS * E.chip * 1e-12, memW = JOB_OPS * E.mem * 1e-12;
  /* the footprint: the logic split over its tiers, each chiplet with its links; the memory tier, when on logic, as wide */
  const footprint = footprintOf(s);
  const powers = (s.memOn ? [memW] : []).concat(new Array(s.tiers).fill(logicW / s.tiers));
  const T = heat(powers, footprint, s.cool, k.sink, bondR(k.pitch)), hot = Math.max(...T), heatW = logicW + (s.memOn ? memW : 0), pumpW = s.cool ? PUMP * heatW : 0;
  /* memory beside the chip is its own package, cooled on its own: its power counts, its heat is not in the tiers */
  const watts = logicW + memW + pumpW, Y = yieldOf(Object.assign({}, s, { pitch: k.pitch, bond: k.bond }));
  return { s, E, watts, logicW, memW, pumpW, footprint, density: heatW / footprint, T, hot, hotAt: T.indexOf(hot), memTier: s.memOn,
    wire: 1 / Math.sqrt(s.tiers), topsPerW: JOB_OPS / watts / 1e12, good: Y.good, Y, ok: hot <= T_MAX, pack: k, links: links(o) };
}

/* the heat a tier may carry under the limit (#500): every tier's power scaled at once until the hottest reaches T_MAX
   (the temperatures above the coolant are linear in the powers); W a logic tier, and W a mm² of the footprint */
export function most(o) {
  const B = build(o), f = (T_MAX - T_COOL) / (B.hot - T_COOL), heatW = B.logicW + (B.memTier ? B.memW : 0);
  return { tierW: f * B.logicW / B.s.tiers, perMm2: f * heatW / B.footprint, hot: B.hot, scale: f };
}
/* n tiers packaged (#500): the stacked shape's setting (SHAPE_AT: logic on a tier of memory) with n tiers, or one die
   (START); coolant in the silicon flows through every tier, so it is the model's coolant between tiers too (cool), and a
   cold plate alone has none. The setting the package's figures are read at */
export const packSetting = (n, pitch, sink) => {
  const k = packOf({ pitch, sink });
  return Object.assign({}, n > 1 ? SHAPE_AT : START, n > 1 ? { tiers: TIERS.includes(n) ? n : SHAPE_AT.tiers, cool: coolerOf(k.sink).between } : {}, k);
};
/* the heat a footprint of n tiers may shed with this cooling, against one die under a cold plate */
export const shedOf = (n, sink) => most(packSetting(n, PACK0.pitch, sink)).perMm2 / most(START).perMm2;
/* the links of n tiers at a pitch, each bond carrying rate bits a second (BOND_RATE unless given) */
export const linksOf = (n, pitch, rate) => links(packSetting(n, pitch, PACK0.sink), rate);

/* the challenge: operations per watt for the large model, under the temperature limit, with at least half the silicon in
   working chips */
export const GOAL = { topsPerW: 2, good: 0.5 };
export const met = o => { const B = build(o); return B.ok && B.topsPerW >= GOAL.topsPerW && B.good >= GOAL.good; };
/* why a setting misses, the first reason in the order the player meets them */
export function whyNot(o) { const B = build(o); return !B.ok ? 'hot' : B.topsPerW < GOAL.topsPerW ? 'energy' : B.good < GOAL.good ? 'yield' : null; }
/* every setting the dials reach, for the tests and for a hint */
export const ALL = TIERS.flatMap(tiers => [false, true].flatMap(memOn => [false, true].flatMap(cool => CHIPLETS.map(chiplets => ({ tiers, memOn, cool, chiplets })))));

/* what this model says of the stacked shape of the architecture engine (src/engines/arch.js EFFECT.shape.stack):
   a stack of SHAPE_AT (four tiers of logic on a tier of memory, cooled between) against one flat chip with its memory
   beside it: its energy as operations per watt against the flat chip's, and its ruggedness as the share of the flat
   chip's temperature headroom it keeps (a hot stack has less margin for faults and harsh places). The architecture
   engine's numbers since season 2 (#480, #482; arch.js STACK_EFFECT, rounded to two places): ×1.63 and 0.18, where the
   guesses before were 1.4 and 0.6. tests/arch.test.mjs pins them to this: a change here that moves them changes the
   field's scores, so it opens a new season */
export const SHAPE_AT = { tiers: 4, memOn: true, cool: true, chiplets: 1 };
export function stackShape() {
  const flat = build(START), st = build(SHAPE_AT);
  return { energy: st.topsPerW / flat.topsPerW, rugged: Math.max(0, (T_MAX - st.hot) / (T_MAX - flat.hot)), at: st.s };
}

/* ---- each tier its own matter (#692; docs/PATH.md, "Each tier its own matter") ----
   A tier is a layer of switches of one matter (src/engines/switch.js MATERIALS), made one of two ways (ROUTES):
     mono   monolithic: built in place on the finished chip, above its wiring. Every step of it must stay under the back
            end's limit (BACK_HEAT, fabline.js heatAfter('back'), facts.json beol-heat: 400 °C), or it cooks the wiring
            and the switches below. Silicon needs its 1,050 °C anneal, so it is refused; a sheet, tubes or an oxide made
            cold can go. No bond: nothing to join, nothing lost in joining.
     bond   bonded: made on a wafer of its own (any matter, at any heat) and joined on: a bond layer in the heat's path
            (R_BOND), BOND_PJ for every bit that crosses it (facts.json hybrid-bond-pjbit) and one join that holds with the
            split bet's JOIN.
   A tier must also switch: a matter whose switch never turns off (graphene) makes no tier, whichever the route. A matter
   no source gives a making heat for cannot be judged monolithic (unknown) and is refused that way, never let through.
   tierOf(mat, route) -> { mat, route, ok, why, make, limit, join, pj }: why is null, 'heat', 'unknown', 'off' or 'mat'.
   FETCH_BITS: the bits a fetch from memory carries across the bond (a 32-bit word, as the carry's mind counts them). */
export const ROUTES = ['bond', 'mono'];
export const BACK_HEAT = heatAfter('back');
export const FETCH_BITS = 32;
export function tierOf(mat, route) {
  const M = materialOf(mat), r = ROUTES.includes(route) ? route : ROUTES[0], make = makeOf(M), bond = r === 'bond';
  const out = { mat: M ? M.id : null, route: r, make, limit: bond ? null : BACK_HEAT, join: bond ? JOIN : 1, pj: bond ? BOND_PJ : 0, ok: false, why: null };
  if (!M) out.why = 'mat';
  else if (!switchOf({ mat: M.id }).clean) out.why = 'off';
  else if (!bond && make == null) out.why = 'unknown';
  else if (!bond && make > BACK_HEAT) out.why = 'heat';
  else out.ok = true;
  return out;
}
/* a whole stack of tiers, bottom first: the logic's tiers, of the matter the switch engine judged (the first made at the
   front end, any more bonded on, as this lab bonds them), and a memory tier, if one is named (mem: { mat, route }), judged
   here. ok when every tier can be made; refused: those that cannot, each with why; join: the share of stacks whose
   joins all hold */
export function tiersOf(logic, n = 1, mem = null) {
  const list = [];
  for (let i = 0; i < Math.max(1, n); i++) list.push({ role: 'logic', mat: logic, route: i ? 'bond' : 'front', join: i ? JOIN : 1, pj: i ? BOND_PJ : 0, ok: true, why: null });
  if (mem && mem.mat) list.push(Object.assign(memTierOf(mem.mat, mem.route, mem.cell), { role: 'memory' }));
  const refused = list.filter(x => !x.ok);
  return { list, ok: !refused.length, refused, join: list.filter(x => x.ok).reduce((j, x) => j * x.join, 1) };
}

/* ---- the check: imec's HBM on a GPU (#695; facts.json heat-hbm-on-gpu, a projection) ----
   imec simulated high-bandwidth memory stacked straight on a GPU: about four times the bandwidth, but the GPU ran at
   141.7 °C against just under 70 °C with its memory beside it; halving the clock and cooling from both sides (two of
   seven mitigations) brought it back to 70.8 °C. The same solver (heat) runs it, a column of cells a mm² wide:
     beside   the GPU alone under a cold plate, its power a mm² set so it runs at IMEC_FLAT (the case's own start);
     stacked  HBM_DIES dies of memory and their base die on it, each joined by microbumps (R_TC), each making HBM_W (a
              guess: about 13 W a stack of 100 mm²); the GPU's heat crosses the whole stack to the plate;
     eased    half the clock (half the GPU's power, half the memory's traffic) and a second plate under the package,
              reached through it (R_TWO, a guess: three times the top plate's path).
   The stacked case is a check (nothing in it is fitted to 141.7); the eased case leans on R_TWO's guess. */
export const IMEC_FLAT = 70, HBM_DIES = 12, HBM_W = 0.01, R_TWO = 150;
export function hbmOnGpu() {
  const q = (IMEC_FLAT - T_COOL) * (1 / R_SINK + 1 / R_BOARD), mem = f => new Array(HBM_DIES + 1).fill(HBM_W * f);
  const beside = heat([q], 1, false, 'plate')[0], stacked = heat([q].concat(mem(1)), 1, false, 'plate', R_TC);
  const eased = heat([q / 2].concat(mem(0.5)), 1, false, 'plate', R_TC, R_TWO);
  return { gpu: q, beside, stacked: stacked[0], eased: eased[0], top: stacked[stacked.length - 1] };
}

/* ---- memory devices and a placement curve (#697; docs/PATH.md, "Memory devices and where memory sits") ----
   A memory tier holds a memory device (src/data/inventions.js, each with device: where it is made, the writes it
   survives, the hottest it keeps its data at). deviceOf(cell, route, use) judges one, the way the switch engine refuses
   graphene that never turns off:
     stage  a device made in the crystal (front: SRAM) cannot be built in place above the wiring, nor one made on a
            wafer of its own (bonded: 4F² DRAM, its periphery bonded under it); built in place, only a back-end device;
     wear   as working memory near the sums (use 'cache') each cell is written about WRITES times a second (a guess) for
            LIFE, five years (the target the IGZO cell is held to, mem-igzo-2t0c): a device that wears out first is
            refused (STT-MRAM's 10⁶ writes last minutes); one no source gives the writes for is refused as unknown, never
            let through; kept as a store (use 'store', written seldom) wear does not bind;
     hot    the tier runs up to the package's limit T_MAX: a device that loses its data below it is refused.
   'gain', the default, is the tier's own switches as a gain cell, as the carry drew it before (no device judged).
   deviceOf -> { cell, ok, why, stage, cycles, need, life, tmax, limit }: why null, 'stage', 'wear', 'unknown' or 'hot'. */
export const CELLS_DEFAULT = 'gain', WRITES = 1e3, LIFE = 5 * 3.156e7;
export function deviceOf(cell, route = 'bond', use = 'cache') {
  const e = cell && cell !== CELLS_DEFAULT ? innovationFor('cell', cell) : null, D = e && e.device;
  const out = { cell: D ? cell : CELLS_DEFAULT, entry: e ? e.id : null, ok: true, why: null, stage: D ? D.stage : null, cycles: D ? D.cycles : null, need: use === 'cache' ? WRITES * LIFE : 0, life: null, tmax: D ? D.tmax ?? T_MAX : T_MAX, limit: T_MAX };
  if (!D) return out;
  out.life = D.cycles == null ? null : D.cycles / WRITES;
  if (route === 'mono' && D.stage !== 'back') { out.ok = false; out.why = 'stage'; }
  else if (use === 'cache' && D.cycles == null) { out.ok = false; out.why = 'unknown'; }
  else if (use === 'cache' && D.cycles < out.need) { out.ok = false; out.why = 'wear'; }
  else if (out.tmax < T_MAX) { out.ok = false; out.why = 'hot'; }
  return out;
}
/* a memory tier whole: its matter judged (tierOf), then the device it holds (deviceOf), the first refusal said */
export function memTierOf(mat, route, cell) {
  const T = tierOf(mat, route), D = deviceOf(cell, T.route);
  return Object.assign(T, { cell: D.cell, device: D }, T.ok && !D.ok ? { ok: false, why: D.why } : {});
}
/* a memory tier on the logic, in the heat's path (#697): how much hotter the logic's hotspots run against no tier, its
   heat crossing the tier's bond layer (bondR at its pitch; built in place, the back end's layer, taken as a hybrid
   bond's) with the tier's own heat (HBM_W) added, at the package's limit: the logic's rise over the coolant with the
   tier against without (one cell a mm², as hbmOnGpu) */
export function memOver(pitch = PACK0.pitch) {
  const q = (T_MAX - T_COOL) * (1 / R_SINK + 1 / R_BOARD);
  return (heat([q, HBM_W], 1, false, 'plate', bondR(pitch))[0] - T_COOL) / (T_MAX - T_COOL);
}
/* the placement curve: the distance from the logic to its memory (mm) against the energy of a bit and the logic's
   heat. A bit's energy grows with the wire it crosses: MEM_CORE for the array alone (a guess), MEM_BESIDE across a
   standard interposer channel of CHANNEL mm (Marvell's 6.5, mem-channel; 7 pJ, within 4 to 12% of ETH's independent
   6.24 to 6.73, mem-hbm4-eth), straight between. Within the footprint (closer than ON_TOP mm: a tier) the memory is in
   the logic's heat path (memOver); beside it, in a package of its own, it is not. Marvell's custom channel of 1.5 mm
   and a tier a bond away are points on it. The far, near and in places of the where gene (src/engines/arch.js CARRY)
   keep their own numbers; this is the curve they sit on, for the views and the port. */
export const CHANNEL = 6.5, CUSTOM = 1.5, ON_TOP = 0.05;
export function placeOf(mm, pitch = PACK0.pitch) {
  const d = Math.min(CHANNEL * 2, Math.max(0, Number.isFinite(+mm) ? +mm : CHANNEL));
  return { mm: d, pj: MEM_CORE + (MEM_BESIDE - MEM_CORE) * d / CHANNEL, over: d < ON_TOP ? memOver(pitch) : 1 };
}
