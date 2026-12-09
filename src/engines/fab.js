/* A fab you run: a wafer fab as a re-entrant line. Pure logic, no DOM; tests in tests/weave.test.mjs.
   From the earlier site (src/engines/fabline.js there), without its lot-by-lot drawing.

   Three things a fab does that a straight assembly line does not, and that this model keeps true:
   1. Wafers go round. Every layer sends a lot back through the same tool groups (deposit, print,
      etch, clean, polish, measure, and for the first layers implant and anneal), so a chip with 80
      layers visits the scanners 80 times.
   2. One group sets the pace. Output can never exceed what the busiest group can do; adding tools
      anywhere else changes nothing.
   3. Full is slow. Lots wait in queues, and the wait grows without bound as a group nears 100% busy.

   The steady-state numbers come from standard factory physics (Hopp and Spearman): utilization
   u = arrivals × visits × time per visit ÷ (tools × availability), and the wait in a queue of m tools
   from the Kingman–Sakasegawa approximation
       Wq ≈ (ca² + cs²) / 2 · u^(√(2(m+1)) − 1) / (m (1 − u)) · te.
   Times per visit are illustrative, chosen so a line loaded to about 85% takes about 1 to 1.5 days
   per layer, as the industry reports (fact fab-cycle-time); tools are up about 90% of the time, as
   fabs expect. A lot is 25 wafers.

   The numbers shown to a reader come from summary(). Here your chip's layers (src/engines/chip.js) set
   how many times a wafer goes round, and how full you run the fab sets how long it waits.

   How fast it learns (#1209): one turnaround model. A try is one turn of the loop from a finished design to a tested
   part: the masks are made, the wafers go round the line (summary's days), and the parts are tested. Its days give the
   tries a year, the pace at which a fab learns; the factory row (src/v2/fab5/view.js) and Machines' fab kinds
   (src/data/fabs.js, the giant fab's days a try) read the same number.
     turnaround(sum, print, wafer)  { mask, make, test, days, tries }: the days of each part of a try and the tries a
                             year (a half-inch line tests in its own days, WAFERS.half.test)
     MASK_DAYS               days to make a set of masks (a stamp's template; none for a beam that writes), guesses
     TEST                    final assembly and test, 4 to 8 weeks (fab-cycle-time), read at its middle
   And how wafers travel (#1210, a way of making): a lot of 25 waits at every tool until all its wafers are done; a
   smaller lot waits less. opts.lot of line() is the wafers that travel together (1 to 25):
     flowOf(lot)             { days, pace }: the share of a full lot's days a layer the line takes, and of its wafers a
                             day. A lone wafer keeps FLOW_KEEP of the days (batch tools, holds and moves that do not
                             shrink with the lot: a guess, to be set against Rapidus's claimed
                             single-wafer line once its fact is filed, #1214) and runs FLOW_PACE of the wafers a day (every wafer handled on its own);
                             between, in proportion to the lot. Both guesses, with their ranges in src/data/fidelity.js
                             FAB_WAY_GUESSES. */

export const LOT = 25;   /* wafers per lot (one FOUP) */
/* The wafer (#1210, a way of making): its size, and a cleanroom or none. Today's line runs 300 mm wafers in a cleanroom;
   an older line 200 mm; Minimal Fab (AIST, facts.json minimal-fab, a claim) half-inch (12.5 mm) wafers, each sealed in
   its own shuttle, so no cleanroom and one wafer at a time. Each reads:
     mm      the diameter, so the dies that fit (src/engines/chip.js diesOn) and a writing beam's hours (a beam writes the
             wafer's area: WRITE_HOURS scales with it, computed)
     cost    what a wafer costs against a 300 mm one, its tools' share and its steps alike (a guess: older lines' wafers
             are cheaper; Minimal Fab claims a hundredth to a thousandth of a fab's cost)
     keep    the share of a full lot's days a layer the line takes (a half-inch line's tools are small and quick, a
             wafer at a time: a guess, against Minimal Fab's claimed few days); lot: the wafers that travel together
     test    days to test a part (a half-inch line probes its few dies at once: a guess, in place of TEST's 4 to 8 weeks)
     specks  specks a cm² on a line with no cleanroom, the shuttle keeping most dust out (a guess)
   Every guess with its range in src/data/fidelity.js FAB_WAY_GUESSES. */
export const WAFERS = {
  w300: { mm: 300 },
  w200: { mm: 200, cost: 0.55 },
  half: { mm: 12.5, cost: 0.004, keep: 0.07, lot: 1, test: 3, specks: 0.3, open: true }
};
export const WAFER0 = 'w300';
export const waferOf = id => (WAFERS[id] ? id : WAFER0);
/* a beam writes the wafer's area: its hours against a 300 mm wafer's */
export const areaOf = id => Math.pow(WAFERS[waferOf(id)].mm / WAFERS[WAFER0].mm, 2);
/* how full today's line runs: the factory row's starting load, and the load the giant fab's try is counted at */
export const TODAY_LOAD = 0.85;
export const FLOW_KEEP = 0.42, FLOW_PACE = 0.8;
export const lotOf = v => Math.max(1, Math.min(LOT, Math.round(+v || LOT)));
export function flowOf(lot) {
  const f = (lotOf(lot) - 1) / (LOT - 1);
  return { days: FLOW_KEEP + (1 - FLOW_KEEP) * f, pace: FLOW_PACE + (1 - FLOW_PACE) * f };
}

/* Tool groups, in the order a lot meets them on each layer. hours: raw time per lot per visit;
   tools: how many in the starting line; avail: share of time a tool is up (the rest is maintenance);
   share: the share of layers that visit the group. Implant and anneal shape the transistors, so only
   the first quarter of the layers (front end) needs them; the rest are wiring (back end). */
const GROUPS = [
  { id: 'depo', hours: 2.4, tools: 4, avail: 0.9, share: 1 },      /* deposit a film */
  { id: 'litho', hours: 2.0, tools: 3, avail: 0.88, share: 1 },    /* coat, expose in the scanner, develop */
  { id: 'etch', hours: 2.0, tools: 4, avail: 0.9, share: 1 },      /* cut the pattern into the film */
  { id: 'clean', hours: 1.2, tools: 2, avail: 0.95, share: 1 },    /* strip the resist, wash */
  { id: 'implant', hours: 1.5, tools: 1, avail: 0.9, share: 0.25 },/* fire dopant ions (front end only) */
  { id: 'anneal', hours: 1.5, tools: 1, avail: 0.95, share: 0.25 },/* heat to switch the dopants on */
  { id: 'cmp', hours: 1.5, tools: 3, avail: 0.92, share: 1 },      /* polish flat */
  { id: 'metro', hours: 1.0, tools: 2, avail: 0.95, share: 1 }     /* measure and inspect */
];
/* Does layer i (0-based) of n visit group g? Front-end groups take the first layers. */
const visits = (g, i, n) => g.share >= 1 || i < Math.round(g.share * n);

/* Products: layers sets how many times a lot goes round. Layer counts follow ECIA's figures by node. */
export const PRODUCTS = {
  mature: { layers: 45 },   /* a 28 nm-class chip: 40 to 50 mask layers */
  phone: { layers: 80 },    /* a 7 nm-class chip: 80 to 85 layers */
  ai: { layers: 100 }       /* a 5 nm-class chip and beyond: about 100 layers */
};

/* Squared coefficients of variation of arrivals and of process times. Real lines are bumpy: lots
   arrive in clumps, tools break, recipes differ, so both are above the 1 of a purely random process. */
const VAR = { ca2: 1.5, cs2: 1.5 };
/* With AI in scheduling, inspection and maintenance, flow is modeled as smoother: fewer surprises, so
   shorter queues. Fabs are adding such tools (fact ai-in-fabs on the earlier site); the size of the effect is illustrative. */
const VAR_AI = { ca2: 1.0, cs2: 1.0 };

/* How the finest layers are printed. Without EUV, a fine layer needs a second pattern (deposit,
   print and etch again: double patterning); standard EUV prints most layers in one pass, but the very
   finest layers of the newest chips still need two; High-NA EUV prints those in one. extra: the share
   of layers that need the second pass, by chip; hours: scanner time per visit. Illustrative values.
   The ways of printing no line runs yet (#1210, a way of making), each finer in one print than any chip here asks
   (src/engines/fabloop.js singleHalfPitch), so none needs a second pass: X-rays from an accelerator, a mask held close
   (a claim, facts.json xray-litho), and a stamp pressed into liquid resist, given an EUV scanner's time a visit (both
   guesses); a beam that writes the pattern with no mask, WRITE_HOURS a wafer (a guess: days a wafer, not hours a lot) */
export const WRITE_HOURS = 72;
export const PRINT = {
  duv: { hours: 1.5, extra: { mature: 0, phone: 0.3, ai: 0.6 } },
  euv: { hours: 2.0, extra: { mature: 0, phone: 0, ai: 0.15 } },
  highna: { hours: 2.0, extra: { mature: 0, phone: 0, ai: 0 } },
  xray: { hours: 2.0, extra: { mature: 0, phone: 0, ai: 0 } },
  stamp: { hours: 2.0, extra: { mature: 0, phone: 0, ai: 0 } },
  write: { hours: WRITE_HOURS * LOT, extra: { mature: 0, phone: 0, ai: 0 } }
};
export const PRINTS = Object.keys(PRINT);
/* days to make a set of masks: a scanner's (a guess: no source gives it), an X-ray mask held close to the wafer at full
   size, a stamp's template (guesses); a beam that writes needs none */
export const MASK_DAYS = { duv: 21, euv: 21, highna: 21, xray: 30, stamp: 40, write: 0 };
export const TEST = { days: [28, 56], fact: 'fab-cycle-time' };
export const YEAR_DAYS = 365;
export function turnaround(sum, print = 'euv', wafer = WAFER0) {
  const mask = MASK_DAYS[print] ?? MASK_DAYS.euv, make = sum ? sum.days : Infinity, test = WAFERS[waferOf(wafer)].test ?? (TEST.days[0] + TEST.days[1]) / 2, days = mask + make + test;
  return { mask, make, test, days, tries: Number.isFinite(days) && days > 0 ? YEAR_DAYS / days : 0 };
}
const kindOf = layers => layers >= 95 ? 'ai' : layers >= 70 ? 'phone' : 'mature';
/* Layers that need a second pass: the finest ones, at the bottom of the stack. */
const extraLayers = (L, layers) => Math.round(PRINT[L.print || 'euv'].extra[kindOf(layers)] * layers);
const REPEAT = ['depo', 'litho', 'etch'];   /* what a second pattern repeats */
/* Hours per layer that are neither waiting at a tool nor processing: moving between bays, holds,
   waiting for a measurement result. */
const MOVE = 1.0;

/* A line: its tool groups, how it prints (opts.print: duv, euv or highna), whether AI runs it, the wafers that travel
   together (opts.lot) and the wafer (opts.wafer, WAFERS: a half-inch line moves one wafer, at its own pace). */
export function line(tools = {}, opts = {}) {
  const print = PRINT[opts.print] ? opts.print : 'euv', wafer = waferOf(opts.wafer), W = WAFERS[wafer];
  const L = GROUPS.map(g => Object.assign({}, g, { tools: Math.max(1, tools[g.id] ?? g.tools) }, g.id === 'litho' ? { hours: PRINT[print].hours * (print === 'write' ? areaOf(wafer) : 1) } : {}));
  L.print = print; L.ai = !!opts.ai; L.wafer = wafer; L.lot = W.lot || lotOf(opts.lot); L.flow = W.keep ? { days: W.keep, pace: FLOW_PACE } : flowOf(L.lot);
  return L;
}
/* the share of a lot line's wafers a day this line's flow keeps (1 for a lot of 25) */
const paceOf = L => (L.flow ? L.flow.pace : 1);
/* Visits a lot makes to group g over the whole chip. */
const visitsOf = (L, g, layers) => Math.round(g.share * layers) + (REPEAT.includes(g.id) ? extraLayers(L, layers) : 0);

/* Lots one group could finish per day, counting every visit a lot makes to it. */
const groupCapacity = (L, g, layers) => g.tools * g.avail * 24 * paceOf(L) / (g.hours * Math.max(1, visitsOf(L, g, layers)));

/* The most lots per day the line can start and finish: the bottleneck's capacity. */
export function capacity(L, layers) {
  return Math.min(...L.map(g => groupCapacity(L, g, layers)));
}
export function bottleneck(L, layers) {
  let best = null;
  for (const g of L) { const c = groupCapacity(L, g, layers); if (!best || c < best.c) best = { id: g.id, c }; }
  return best.id;
}

/* Waiting time in hours at a group of m tools with utilization u and effective process time te. */
export function wait(u, m, te, v = VAR) {   /* v: VAR, or VAR_AI for a line run with AI */
  if (u >= 1) return Infinity;
  return (v.ca2 + v.cs2) / 2 * Math.pow(u, Math.sqrt(2 * (m + 1)) - 1) / (m * (1 - u)) * te;
}

/* Steady state for `starts` lots per day. */
export function summary(L, layers, starts) {
  const cap = capacity(L, layers);
  const groups = L.map(g => {
    const te = g.hours / g.avail;                       /* availability stretches each visit */
    const n = visitsOf(L, g, layers);
    const u = starts * n * g.hours / (g.tools * g.avail * 24 * paceOf(L));
    const wq = wait(u, g.tools, te, L.ai ? VAR_AI : VAR);
    return { id: g.id, u, wq, te, n, total: n * (wq + te) };
  });
  /* a smaller lot waits less: its share of a full lot's days (flowOf) */
  const keep = L.flow ? L.flow.days : 1;
  const raw = keep * L.reduce((s, g) => s + visitsOf(L, g, layers) * g.hours, 0) / 24;   /* days, never waiting */
  const days = keep * (groups.reduce((s, g) => s + g.total, 0) + layers * MOVE) / 24;
  const stable = starts < cap;
  return {
    starts, capacity: cap, load: starts / cap, bottleneck: bottleneck(L, layers),
    groups, raw, days: stable ? days : Infinity, daysPerLayer: stable ? days / layers : Infinity,
    xFactor: stable ? days / raw : Infinity,
    wip: stable ? starts * days : Infinity,              /* Little's law: lots in the fab */
    outWafers: Math.min(starts, cap) * LOT               /* wafers a day out of the fab, at steady state */
  };
}

/* Cycle time across loads, for the curve: [{ load, days }]. */
export function curve(L, layers, points = 40, maxLoad = 0.98) {
  const cap = capacity(L, layers), out = [];
  for (let i = 1; i <= points; i++) { const load = maxLoad * i / points; out.push({ load, days: summary(L, layers, load * cap).days }); }
  return out;
}
