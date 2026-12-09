/* A way of making, held across the factory row's levels, and the judges it climbs (#1209, #1210; docs/SYSTEM.md §4,
   "The fab, at every level"). Pure, no DOM; tests in tests/fabway.test.mjs; drawn by src/v2/fab5/view.js.

   A way of making is an idea made only of choices the engines already read, so nothing is judged that no engine
   computes: the chip (src/engines/fab.js PRODUCTS: its layers; fabloop.js PITCH: its finest wiring), how its layers are
   printed (fab.js PRINT: today's scanners, and X-rays, a stamp or a writing beam), how many wafers travel together
   (fab.js flowOf), and the line Engineering sets (pattern, load, tools, die). Today's line (EUV, lots of 25, today's
   tools, run 85% full) is the bar at every step. It is held in one place, the view's state (WAY0's keys), its chip, print
   and lot said in the address (?way=, wayParam / wayFrom), so every level of the row reads the same way.

   runOf(way)       { layers, L, sum, die (fabloop.js toolDie, against today's line), turn (fab.js turnaround: the days
                    of a try and the tries a year) }: the one turnaround model, the same for every level
   physicsOf(way)   Principle's check: the chip's half pitch against the light's finest single print (fabloop.js
                    singleHalfPitch): the prints a layer takes, at most MAX_SPLIT; and a try that ends
   verdictsOf(way)  the five judges' verdicts, for src/engines/levels.js climb: true (passed), false (the judge said no)
                    or missing (no judge yet). Principle: physics allows it. Intuition: you can see how (every way here
                    has its mechanism drawn). Engineering: it beats today's line in direction and ratio (more tries a
                    year, or a cheaper good die, by at least a twentieth: EDGE); today's line is the bar, cleared. Exact:
                    a real line runs every choice (REAL); where one has none, no judge yet: the frontier, drawn
                    honestly. Ensemble: not judged yet (the field and many fabs over years are its own task)
   judged(way)      { v (verdictsOf), c (climb), why: { level: { key, … } } }: the words each judge says, as keys
   FIELD            the field's ways, starting points and landmarks, never the answer: each the choices it changes, the
                    fact it rests on and the evidence that fact is (a claim drawn dashed, #706)
   climbOf(plan)    a way kept on the ledger as a climb (#1236), judged again from its setting alone (src/engines/ledger.js
                    climbsAt): null when the engine does not read the setting as written (a choice it would change), else
                    { key, height (the judges passed), at, verdict, next, axes: the tries a year and the cost of a good die,
                    each against today's line, today (today's line itself: the bar, never an idea) }
   learnAt(n, area) Ensemble's learning curve (#1209): the share of good dies after n tries, the specks a cm² falling
                    from LEARN.start by LEARN.keep a try to today's line's (fabloop.js SPECKS). An idea drawn: how much a
                    try teaches is a guess (src/data/fidelity.js FAB_WAY_GUESSES) */
import { PRODUCTS, PRINT, LOT, lotOf, summary, capacity, turnaround, TODAY_LOAD, WAFERS, WAFER0 } from './fab.js';
import { lineOf, today, toolDie, PITCH, kindOfLayers, singleHalfPitch, DIE_START, DIE_SIZES, PATTERNS, SPECKS, RUNS, runNeed } from './fabloop.js';
import { SIDES, diesOn } from './chip.js';
import { climb } from './levels.js';

export const PRINTS = Object.keys(PRINT);
export const PRODUCT_IDS = Object.keys(PRODUCTS);
export const WAFER_IDS = Object.keys(WAFERS);
export { RUNS };
export const WAY0 = { product: 'phone', print: 'euv', pattern: 'le', lot: LOT, load: TODAY_LOAD, tools: {}, die: DIE_START, wafer: WAFER0, run: null };
/* the most prints a layer can be split over (MAX_SPLIT, 4: SAQP's quartered pitch) and the least a ratio must move to
   count as beating today's line (EDGE, a twentieth): choices of the judges, guesses with their ranges in
   src/data/fidelity.js FAB_WAY_GUESSES */
export const MAX_SPLIT = 4;
export const EDGE = 0.05;
/* the least wafers a real line moves together: fewer than that runs only on a pilot line so far (a guess with its range,
   FAB_WAY_GUESSES) */
export const REAL_LOT = 5;
/* the ways of printing a real line runs, each with the fact it rests on; the others have no line making chips yet */
export const REAL = { duv: 'duv-immersion-price', euv: 'euv-throughput', highna: 'litho-na-specs' };
/* the wafers a real line runs for these chips: 300 mm (today's line); a 200 mm line making them has no source filed here,
   and the half-inch line's finest gate is 1 µm (facts.json minimal-fab-gate), far coarser than any chip here */
export const REAL_WAFER = { w300: 'fab-cycle-time' };
export const HALF_FINEST = { nm: 1000, fact: 'minimal-fab-gate' };

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export function wayOf(w) {
  const o = Object.assign({}, WAY0, w || {});
  const wafer = WAFERS[o.wafer] ? o.wafer : WAY0.wafer;
  return { product: PRODUCTS[o.product] ? o.product : WAY0.product, print: PRINT[o.print] ? o.print : WAY0.print, pattern: PATTERNS.includes(o.pattern) ? o.pattern : WAY0.pattern,
    lot: WAFERS[wafer].lot || lotOf(o.lot), load: clamp(+o.load || WAY0.load, 0.3, 0.98), tools: Object.assign({}, o.tools || {}), die: DIE_SIZES.includes(+o.die) ? +o.die : WAY0.die,
    wafer, run: runNeed(o.run) };
}
/* today's line, whatever the run: the run is what you need, not how the line is made */
export const isToday = w => { const o = wayOf(w); return o.print === WAY0.print && o.lot === LOT && o.wafer === WAFER0 && o.pattern === WAY0.pattern && Math.abs(o.load - WAY0.load) < 1e-9 && !Object.keys(o.tools).length; };

export function runOf(w) {
  const o = wayOf(w), layers = PRODUCTS[o.product].layers, L = lineOf(o.tools, { print: o.print, pattern: o.pattern, lot: o.lot, wafer: o.wafer }, layers);
  const sum = summary(L, layers, o.load * capacity(L, layers));
  return { way: o, layers, L, sum, die: toolDie(L, sum, today(layers), o.die, o.run), turn: turnaround(sum, o.print, o.wafer) };
}
/* today's line for the way's chip, die and run: the bar */
export const todayOf = w => { const o = wayOf(w); return runOf({ product: o.product, die: o.die, run: o.run }); };

/* Principle's check: the light against the chip's half pitch, and the die against the wafer (the dies that fit on it,
   counted: chip.js diesOn) */
export function physicsOf(w) {
  const o = wayOf(w), P = PITCH[kindOfLayers(PRODUCTS[o.product].layers)], single = singleHalfPitch(o.print), half = P ? P.nm / 2 : null;
  const prints = half ? Math.max(1, Math.ceil(single / half - 1e-9)) : 1, side = SIDES[o.die], dies = diesOn(side, WAFERS[o.wafer].mm);
  return { half, single, prints, side, mm: WAFERS[o.wafer].mm, dies, ok: prints <= MAX_SPLIT && dies >= 1 };
}

/* the choices of a way no real line runs yet (Exact's frontier; also what its bay says, src/engines/fabbay.js) */
export function unrealOf(w) {
  const o = wayOf(w), none = [];
  if (!REAL[o.print]) none.push(o.print);
  if (!REAL_WAFER[o.wafer]) none.push(o.wafer);
  if (o.lot < REAL_LOT && !WAFERS[o.wafer].lot) none.push('lot');
  return none;
}
export function verdictsOf(w) { return judged(w).v; }
export function judged(w) {
  const o = wayOf(w), ph = physicsOf(o), v = {}, why = {};
  const r = runOf(o), r0 = todayOf(o), ends = Number.isFinite(r.turn.days);
  v.principle = ph.ok && ends;
  why.principle = ph.dies < 1 ? { key: 'fit', side: ph.side, mm: ph.mm } : !ph.ok ? { key: 'light', single: ph.single, half: ph.half, prints: ph.prints } : !ends ? { key: 'full' } : { key: 'ok', single: ph.single, half: ph.half, prints: ph.prints };
  if (v.principle) { v.intuition = true; why.intuition = { key: o.print }; }
  if (v.intuition) {
    const tries = r.turn.tries / r0.turn.tries, cost = r.die.ratio, today = isToday(o);
    const wins = [], loses = [];
    if (tries > 1 + EDGE) wins.push('tries'); else if (tries < 1 - EDGE) loses.push('tries');
    if (cost < 1 - EDGE) wins.push('cost'); else if (cost > 1 + EDGE) loses.push('cost');
    v.engineering = today || wins.length > 0;
    why.engineering = { key: today ? 'bar' : wins.length ? (loses.length ? 'niche' : 'beats') : 'no', tries, cost, wins, loses, days: r.turn.days, days0: r0.turn.days };
  }
  if (v.engineering) {
    const none = unrealOf(o);
    if (!none.length) v.exact = true;
    why.exact = { key: none.length ? 'frontier' : isToday(o) ? 'bar' : 'real', none };
  }
  return { v, c: climb(v), why, run: r, today: r0 };
}

/* the field's ways: starting points and landmarks (#1210), each the choices it changes on today's line for an AI chip;
   fact: the entry of src/data/facts.json it rests on, whose kind is the evidence drawn (rapidus-single-wafer and
   canon-nil come with #1214: until then the view says no source is filed yet; expects is the kind the fact is filed
   as, and tests/fabway.test.mjs checks the two agree once the fact is in) */
export const FIELD = [
  { id: 'substrate', kind: 'light', way: { product: 'ai', print: 'xray' }, fact: 'xray-litho', expects: 'claim' },
  { id: 'canon', kind: 'light', way: { product: 'ai', print: 'stamp' }, fact: 'canon-nil', expects: 'claim' },
  { id: 'rapidus', kind: 'flow', way: { product: 'ai', lot: 1 }, fact: 'rapidus-single-wafer', expects: 'claim' },
  /* Minimal Fab: half-inch wafers in sealed shuttles, no cleanroom, written by a beam with no mask (minimal-fab-gate); a
     28 nm-class chip on the smallest die, the only one a half-inch wafer holds */
  { id: 'minimal', kind: 'size', way: { product: 'mature', print: 'write', wafer: 'half', die: 0 }, fact: 'minimal-fab', expects: 'claim' }
];

/* Ensemble's learning curve: specks a cm² on a new process, start, the share left after each try, falling to today's
   line's (the chip engine's specks, fabloop.js SPECKS): a guess, an idea drawn */
export const LEARN = { start: 0.5, keep: 0.6 };
export const specksAt = n => Math.max(SPECKS, LEARN.start * Math.pow(LEARN.keep, Math.max(0, n)));
export const learnAt = (n, area) => Math.exp(-specksAt(n) * area);

/* the way in the address (?way=<chip>.<print>.<lot>[.<wafer>[.<run>]]): the choices that make it a way of making, the
   wafer and the run said only where they are not today's (300 mm, a mask set's life); the line Engineering sets
   (pattern, load, tools, die) stays in the view's state. Empty for today's choices */
export function wayParam(w) {
  const o = wayOf(w), tail = o.run ? [o.wafer, o.run] : o.wafer !== WAY0.wafer ? [o.wafer] : [];
  return o.product === WAY0.product && o.print === WAY0.print && o.lot === WAY0.lot && !tail.length ? '' : [o.product, o.print, o.lot].concat(tail).join('.');
}
export function wayFrom(s) {
  const m = /^([a-z]+)\.([a-z]+)\.(\d+)(?:\.([a-z0-9]+))?(?:\.(\d+))?$/.exec(String(s || ''));
  if (!m || !PRODUCTS[m[1]] || !PRINT[m[2]] || (m[4] && !WAFERS[m[4]])) return null;
  const wafer = m[4] || WAY0.wafer;
  return { product: m[1], print: m[2], lot: WAFERS[wafer].lot || lotOf(+m[3]), wafer, run: runNeed(m[5]) };
}

/* Intuition's picture of a way (#1221): how one layer is printed and how wafers travel, as the view draws them, rough and
   larger than life. It reads the way's choices and the prints a layer takes (physicsOf) and gives back only what to
   draw: no figure of it reaches another level's result (tests/fabway.test.mjs).
     optic   lens (deep UV through a lens), mirrors (EUV and High-NA: no lens lets the light through), none
     mask    far (a scanner's mask, its pattern shrunk four times), close (an X-ray mask held near the wafer, full size),
             stamp (a template pressed in), none (a beam writes)
     prints  the prints a layer takes (a split layer: every k-th line a print)
     travel  lot (wafers waiting for each other at every tool), one (a wafer at a time), shuttle (a half-inch wafer
             sealed in its own shuttle, no cleanroom); lot: the wafers together */
const OPTIC = { duv: 'lens', euv: 'mirrors', highna: 'mirrors', xray: 'none', stamp: 'none', write: 'none' };
const MASK = { duv: 'far', euv: 'far', highna: 'far', xray: 'close', stamp: 'stamp', write: 'none' };
export function seenOf(w) {
  const o = wayOf(w), ph = physicsOf(o);
  return { print: o.print, optic: OPTIC[o.print], mask: MASK[o.print], prints: Math.min(MAX_SPLIT, ph.prints), travel: WAFERS[o.wafer].open ? 'shuttle' : o.lot === 1 ? 'one' : 'lot', lot: o.lot, wafer: o.wafer };
}

/* a way as the ledger keeps a climb (#1236): every choice of it, the line's tools by group (the groups fabloop.js TOOLS
   prices, at least one tool each); read back exactly, or not at all */
const TOOL_GROUPS = ['depo', 'litho', 'etch', 'clean', 'implant', 'anneal', 'cmp', 'metro'];
export const wayKey = w => { const o = wayOf(w); return JSON.stringify(Object.assign({}, o, { tools: Object.fromEntries(Object.keys(o.tools).sort().map(k => [k, o.tools[k]])) })); };
export function climbOf(plan) {
  if (!plan || typeof plan !== 'object' || Array.isArray(plan) || Object.keys(plan).some(k => !Object.hasOwn(WAY0, k))) return null;
  const T = plan.tools;
  if (T != null && (typeof T !== 'object' || Array.isArray(T) || Object.entries(T).some(([k, n]) => !TOOL_GROUPS.includes(k) || !Number.isInteger(n) || n < 1 || n > 99))) return null;
  const o = wayOf(plan);
  if (Object.keys(plan).some(k => k !== 'tools' && plan[k] !== o[k])) return null;
  const J = judged(o);
  return { key: wayKey(o), height: J.c.passed.length, at: J.c.at, verdict: J.c.verdict, next: J.c.next || null, today: isToday(o),
    axes: [[J.run.turn.tries / J.today.turn.tries, 'higher'], [J.run.die.ratio, 'lower']] };
}
