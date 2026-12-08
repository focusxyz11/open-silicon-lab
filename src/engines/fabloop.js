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
import { ROUTES } from './litho.js';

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
   or wider line carries the fab's fixed costs over more wafers. The cost is said against today's line (×) and in
   dollars at a 5 nm wafer's price (stations.js NODES, wafer-price), as the Test station says it.
   goodDie(sum, sum0, size)   { side (mm), area (cm²), specks, dies, yield, pace, cost (wafers), ratio, usd }: the chip
                              engine's die, where a tool more is counted free (the Test station's, kept as it is)

   Tools cost something (#1060): a tool has a price (TOOLS, millions, each from its fact; read at its midpoint), and the
   fab's fixed share of a wafer's cost (the chip engine's FIXED, the tools' money paid off over their life among it)
   scales with the line's tool money against today's line:
       wafer = 1 − FIXED + FIXED × (toolCost ÷ toolCost of today's line) ÷ pace
   So today's line stays ×1 exactly; a tool more raises the money by its price and the pace only if it moves the wall,
   and past the wall it is money for nothing. The utilisation is how full you run the line (the load dial), the life is
   the chip engine's (inside FIXED); neither is a price per wafer, so tools are shown as a share and a ratio only.
   TOOLS            { group: { usd: [lo, hi] (millions), facts, guess? } }; the scanner's price by how the finest layers
                    print (litho.js ROUTES: single for EUV, high for High-NA; DUV immersion its own fact); a group with
                    no published price is priced as a deposition tool is, a guess (guess: true, said in the words)
   toolCost(L)      the line's tool money, millions
   toolDie(L, sum, sum0, size)   goodDie's die with the tools' money: + { wafer, toolShare (the fixed share of a wafer's
                    cost, which the tools' money scales), money (× today's line's tool money) }
   bindingTool(L, sum, layers)   the group that binds the cost: the wall when a tool more there lowers the cost of a good die,
                    else the group whose last tool buys least (the dearest past the wall)
   toolsBar(layers) the field's best: today's tools on any route at any load, every layer in a day and a half
   toolsPass(sum, die, bar)   the challenge's judge: every layer in a day and a half and a good die cheaper than the bar
   dieCurve(L, layers, size, points)   the cost of a good die (tools counted) and the days a layer takes as the line
                    fills: [{ load, ratio, daysPerLayer }] */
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
/* ---- tools cost something (#1060) ---- */
/* the chip engine's fixed share of a wafer's cost, read back from its die model (chip.js keeps FIXED its own) */
export const FIXED = dieAt(1, 0, 0.5).wafer - 1;
const mid = r => (r[0] + r[1]) / 2;
const GUESS = { usd: [2, 12], facts: ['fab-depo-price'], guess: true };
export const TOOLS = {
  depo: { usd: [4, 12], facts: ['fab-depo-price'] },
  litho: { euv: { usd: ROUTES.find(r => r.id === 'single').tool.slice(), facts: ['litho-na-specs'] }, highna: { usd: ROUTES.find(r => r.id === 'high').tool.slice(), facts: ['litho-na-specs', 'high-na-price'] },
    duv: { usd: [79, 79], facts: ['duv-immersion-price'] } },
  etch: GUESS, clean: GUESS, implant: GUESS, anneal: GUESS, cmp: GUESS, metro: GUESS
};
export const toolPrice = (id, print = 'euv') => { const T = id === 'litho' ? TOOLS.litho[print] || TOOLS.litho.euv : TOOLS[id]; return T ? mid(T.usd) : 0; };
export const toolCost = L => L.reduce((s, g) => s + g.tools * toolPrice(g.id, L.print), 0);
export const TODAY_PRINT = 'euv';
const COST0 = toolCost(fabLine({}, { print: TODAY_PRINT }));
export const DAYS_LIMIT = 1.5;
export function toolDie(L, sum, sum0, size = DIE_START) {
  const d = goodDie(sum, sum0, size), money = toolCost(L) / COST0, fixed = FIXED * money / Math.max(d.pace, 1e-9), wafer = 1 - FIXED + fixed;
  const d0 = dieAt(d.area, SPECKS, 1), good = d.dies * d.yield, cost = good > 0 ? wafer / good : Infinity;
  return Object.assign({}, d, { wafer, money, toolShare: fixed / wafer, cost, ratio: cost / d0.cost, usd: cost * WAFER_NODES[0].usd[0] });
}
/* the line with one tool more (or fewer) at a group */
const withTool = (L, id, k = 1) => fabLine(Object.fromEntries(L.map(g => [g.id, g.id === id ? g.tools + k : g.tools])), { print: L.print });
export function bindingTool(L, sum, layers, size = DIE_START) {
  const s0 = today(layers), load = sum.load, r = M => toolDie(M, summary(M, layers, load * capacity(M, layers)), s0, size).ratio, here = r(L);
  /* the wall binds while a tool more there makes a good die cheaper */
  if (r(withTool(L, sum.bottleneck)) < here - 1e-12) return sum.bottleneck;
  /* else the group whose last tool buys least: taking it away saves the most */
  let best = null;
  for (const g of L) if (g.tools > 1) { const v = here - r(withTool(L, g.id, -1)); if (!best || v > best.v + 1e-12) best = { id: g.id, v }; }
  return best ? best.id : sum.bottleneck;
}
const LOADS = Array.from({ length: 69 }, (_, i) => 0.3 + i * 0.01);
export function toolsBar(layers, size = DIE_START) {
  const s0 = today(layers); let bar = Infinity;
  for (const print of ['duv', 'euv', 'highna']) { const L = fabLine({}, { print }), c = capacity(L, layers);
    for (const load of LOADS) { const s = summary(L, layers, load * c); if (s.daysPerLayer <= DAYS_LIMIT) bar = Math.min(bar, toolDie(L, s, s0, size).ratio); } }
  return bar;
}
export const toolsPass = (sum, die, bar) => Number.isFinite(sum.daysPerLayer) && sum.daysPerLayer <= DAYS_LIMIT && die.ratio < bar - 1e-9;
export function dieCurve(L, layers, size = DIE_START, points = 40, maxLoad = 0.98) {
  const cap = capacity(L, layers), s0 = today(layers), out = [];
  for (let i = 1; i <= points; i++) { const load = maxLoad * i / points, s = summary(L, layers, load * cap); out.push({ load, ratio: toolDie(L, s, s0, size).ratio, daysPerLayer: s.daysPerLayer }); }
  return out;
}
