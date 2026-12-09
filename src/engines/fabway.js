/* A way of making, held across the factory row's levels, and the judges it climbs (#1209, #1210; docs/ONE-WORLD.md §4,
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
   learnAt(n, area) Ensemble's learning curve (#1209): the share of good dies after n tries, the specks a cm² falling
                    from LEARN.start by LEARN.keep a try to today's line's (fabloop.js SPECKS). An idea drawn: how much a
                    try teaches is a guess (src/data/fidelity.js FAB_WAY_GUESSES) */
import { PRODUCTS, PRINT, LOT, lotOf, summary, capacity, turnaround, TODAY_LOAD } from './fab.js';
import { lineOf, today, toolDie, PITCH, kindOfLayers, singleHalfPitch, DIE_START, DIE_SIZES, PATTERNS, SPECKS } from './fabloop.js';
import { climb } from './levels.js';

export const PRINTS = Object.keys(PRINT);
export const PRODUCT_IDS = Object.keys(PRODUCTS);
export const WAY0 = { product: 'phone', print: 'euv', pattern: 'le', lot: LOT, load: TODAY_LOAD, tools: {}, die: DIE_START };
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

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export function wayOf(w) {
  const o = Object.assign({}, WAY0, w || {});
  return { product: PRODUCTS[o.product] ? o.product : WAY0.product, print: PRINT[o.print] ? o.print : WAY0.print, pattern: PATTERNS.includes(o.pattern) ? o.pattern : WAY0.pattern,
    lot: lotOf(o.lot), load: clamp(+o.load || WAY0.load, 0.3, 0.98), tools: Object.assign({}, o.tools || {}), die: DIE_SIZES.includes(+o.die) ? +o.die : WAY0.die };
}
export const isToday = w => { const o = wayOf(w); return o.print === WAY0.print && o.lot === LOT && o.pattern === WAY0.pattern && Math.abs(o.load - WAY0.load) < 1e-9 && !Object.keys(o.tools).length; };

export function runOf(w) {
  const o = wayOf(w), layers = PRODUCTS[o.product].layers, L = lineOf(o.tools, { print: o.print, pattern: o.pattern, lot: o.lot }, layers);
  const sum = summary(L, layers, o.load * capacity(L, layers));
  return { way: o, layers, L, sum, die: toolDie(L, sum, today(layers), o.die), turn: turnaround(sum, o.print) };
}
/* today's line for the way's chip and die: the bar */
export const todayOf = w => runOf({ product: wayOf(w).product, die: wayOf(w).die });

export function physicsOf(w) {
  const o = wayOf(w), P = PITCH[kindOfLayers(PRODUCTS[o.product].layers)], single = singleHalfPitch(o.print), half = P ? P.nm / 2 : null;
  const prints = half ? Math.max(1, Math.ceil(single / half - 1e-9)) : 1;
  return { half, single, prints, ok: prints <= MAX_SPLIT };
}

export function verdictsOf(w) { return judged(w).v; }
export function judged(w) {
  const o = wayOf(w), ph = physicsOf(o), v = {}, why = {};
  const r = runOf(o), r0 = todayOf(o), ends = Number.isFinite(r.turn.days);
  v.principle = ph.ok && ends;
  why.principle = !ph.ok ? { key: 'light', single: ph.single, half: ph.half, prints: ph.prints } : !ends ? { key: 'full' } : { key: 'ok', single: ph.single, half: ph.half, prints: ph.prints };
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
    const none = [];
    if (!REAL[o.print]) none.push(o.print);
    if (o.lot < REAL_LOT) none.push('lot');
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
  { id: 'canon', kind: 'light', way: { product: 'ai', print: 'stamp' }, fact: 'canon-nil', expects: 'product' },
  { id: 'rapidus', kind: 'flow', way: { product: 'ai', lot: 1 }, fact: 'rapidus-single-wafer', expects: 'claim' }
];

/* Ensemble's learning curve: specks a cm² on a new process, start, the share left after each try, falling to today's
   line's (the chip engine's specks, fabloop.js SPECKS): a guess, an idea drawn */
export const LEARN = { start: 0.5, keep: 0.6 };
export const specksAt = n => Math.max(SPECKS, LEARN.start * Math.pow(LEARN.keep, Math.max(0, n)));
export const learnAt = (n, area) => Math.exp(-specksAt(n) * area);

/* the way in the address (?way=<chip>.<print>.<lot>): the choices that make it a way of making; the line Engineering
   sets (pattern, load, tools, die) stays in the view's state. Empty for today's choices */
export function wayParam(w) {
  const o = wayOf(w);
  return o.product === WAY0.product && o.print === WAY0.print && o.lot === WAY0.lot ? '' : [o.product, o.print, o.lot].join('.');
}
export function wayFrom(s) {
  const m = /^([a-z]+)\.([a-z]+)\.(\d+)$/.exec(String(s || ''));
  return m && PRODUCTS[m[1]] && PRINT[m[2]] ? { product: m[1], print: m[2], lot: lotOf(+m[3]) } : null;
}
