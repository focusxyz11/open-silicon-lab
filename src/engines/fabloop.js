/* The fab at Principle, and the figures its Exact level stands on (#895, docs/ONE-WORLD.md §4, "The fab, at every
   level"). Pure, no DOM; tests in tests/fabloop.test.mjs; drawn by src/v2/fab5/view.js.

   Principle: no factory. One wafer goes round the same loop of steps (src/engines/fabline.js LOOP_STEPS: clean,
   deposit, coat, expose, develop, etch, strip, fill, polish, inspect) once for every layer of the chip. A wafer comes
   out good only if every step worked, so the yield is each step's yield to the power of the steps:
       Y = y^S,   S = layers × steps a loop
   A closed form you push (the layers, the yield of one step); it keeps Principle's fidelity and never feeds the chip
   engine's die model (src/engines/stations.js dieOf), which counts specks on a die's area: another level's model.
   About a hundred layers of ten steps is the thousand steps an advanced chip takes (facts.json fab-steps).

   loopYield(steps, perStep)   y^S, the share of wafers that come out good
   loopOf(layers, perStep)     { layers, steps, perStep, yield, half (steps after which half are left), after(k) the
                               share left after k loops }
   perStepFor(target, steps)   the yield every step needs for a share `target` to come out of S steps: target^(1/S)
   PRINCIPLE_GOAL              Principle's challenge: a hundred-layer chip with at least half its wafers good

   Exact: a real line's figures, each a number from a fact of src/data/facts.json, never computed here (NODES, the layers
   and days in the fab by node, fab-cycle-time; SCANNER, an EUV scanner's wafers an hour, euv-throughput; STEPS_REAL,
   fab-steps). tests/fabloop.test.mjs reads each number back in its fact's words.

   Engineering's good die (goodDie, dieCurve, at the end) reads the chip engine's die model, never the loop. */
import { LOOP_STEPS } from './fabline.js';
import { dieAt, NODES as WAFER_NODES } from './stations.js';
import { defectsOf, SIDES, START as CHIP0 } from './chip.js';
import { line as fabLine, summary, capacity } from './fab.js';

export const STEPS_PER_LOOP = LOOP_STEPS.length;
const clamp01 = v => Math.min(1, Math.max(0, +v || 0));

export const loopYield = (steps, perStep) => Math.pow(clamp01(perStep), Math.max(0, +steps || 0));
export const perStepFor = (target, steps) => Math.pow(clamp01(target), 1 / Math.max(1, steps));
export function loopOf(layers, perStep) {
  const L = Math.max(1, Math.round(layers)), y = clamp01(perStep), steps = L * STEPS_PER_LOOP;
  return { layers: L, steps, perStep: y, yield: loopYield(steps, y), half: y >= 1 ? Infinity : y <= 0 ? 0 : Math.log(0.5) / Math.log(y), after: k => loopYield(k * STEPS_PER_LOOP, y) };
}
/* what you set at Principle: the layers (loops round), and how good each step is, as its nines (2 is 99%, 3 is 99.9%) */
export const PRINCIPLE_START = { layers: 40, nines: 3 };
export const perStepOfNines = n => 1 - Math.pow(10, -n);
export const PRINCIPLE_GOAL = { layers: 100, yield: 0.5 };
export const principlePasses = (layers, perStep) => layers >= PRINCIPLE_GOAL.layers && loopYield(layers * STEPS_PER_LOOP, perStep) >= PRINCIPLE_GOAL.yield;

/* ---- Exact: a real line's figures, each from its fact ---- */
export const NODES = [
  { id: 'n28', layers: [40, 50], days: [40, 40], fact: 'fab-cycle-time' },
  { id: 'n7', layers: [80, 85], days: [80, 85], fact: 'fab-cycle-time' },
  { id: 'n5', layers: [100, 100], days: null, fact: 'fab-cycle-time' }
];
export const SCANNER = { wph: 230, fact: 'euv-throughput' };
export const STEPS_REAL = { steps: 1000, fact: 'fab-steps' };
export const nodeOf = id => NODES.find(n => n.id === id) || NODES[1];

/* ---- Engineering: the yield and the cost of a good die (#895), from the chip engine's die model as the line's Test
   station reads it (src/engines/stations.js dieAt: chip.js dieOf), never from Principle's loop above (another level's
   model, another fidelity). The die's side is one of the chip engine's (chip.js SIDES); the specks a cm² are today's
   line's (chip.js defectsOf at its starting generation); the line's pace is the wafers a day your line puts out
   (src/engines/fab.js summary) against today's line for the same chip (as built, EUV, PACE0_LOAD full), so a fuller
   or wider line carries the fab's fixed costs over more wafers (a tool more is counted free: the die model has no
   price for tools). The cost is said against today's line (×) and in dollars at a 5 nm wafer's price (stations.js
   NODES, wafer-price), as the Test station says it.
   goodDie(sum, sum0, size)   { side (mm), area (cm²), specks, dies, yield, pace, cost (wafers), ratio, usd }
   dieCurve(L, layers, size, points)   the cost of a good die and the days a layer takes as the line fills: [{ load,
                              ratio, daysPerLayer }] */
export const PACE0_LOAD = 0.85;
export const DIE_SIZES = SIDES.map((_, i) => i);
export const DIE_START = CHIP0.size;
export const SPECKS = defectsOf(CHIP0.gen);
export const today = layers => { const L = fabLine({}, { print: 'euv' }); return summary(L, layers, PACE0_LOAD * capacity(L, layers)); };
export function goodDie(sum, sum0, size = DIE_START) {
  const side = SIDES[Math.max(0, Math.min(SIDES.length - 1, Math.round(size)))], area = side * side / 100;
  const pace = sum0 && sum0.outWafers > 0 ? sum.outWafers / sum0.outWafers : 1, d = dieAt(area, SPECKS, pace), d0 = dieAt(area, SPECKS, 1);
  return { side, area, specks: SPECKS, dies: d.dies, yield: d.yield, pace, cost: d.cost, ratio: d.cost / d0.cost, usd: d.cost * WAFER_NODES[0].usd[0], fact: 'wafer-price' };
}
export function dieCurve(L, layers, size = DIE_START, points = 40, maxLoad = 0.98) {
  const cap = capacity(L, layers), s0 = today(layers), out = [];
  for (let i = 1; i <= points; i++) { const load = maxLoad * i / points, s = summary(L, layers, load * cap); out.push({ load, ratio: goodDie(s, s0, size).ratio, daysPerLayer: s.daysPerLayer }); }
  return out;
}
