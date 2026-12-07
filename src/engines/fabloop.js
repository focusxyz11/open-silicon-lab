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
   fab-steps). tests/fabloop.test.mjs reads each number back in its fact's words. */
import { LOOP_STEPS } from './fabline.js';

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
