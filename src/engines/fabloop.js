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
import { LOOP_STEPS, erfc, VIA } from './fabline.js';
import { dieAt, NODES as WAFER_NODES } from './stations.js';
import { defectsOf, SIDES, START as CHIP0, diesOn } from './chip.js';
import { line as fabLine, summary, capacity, TODAY_LOAD, WAFERS, WAFER0 } from './fab.js';
import { ROUTES, litho, sourceOf, naOf } from './litho.js';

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
   toolsBar(layers) the field's best: today's tools on any route (a scanner, and since #1131 litho-etch or spacers for
                    its split layers) at any load, every layer in a day and a half
   toolsPass(sum, die, bar)   the challenge's judge: every layer in a day and a half and a good die cheaper than the bar
   dieCurve(L, layers, size, points)   the cost of a good die (tools counted) and the days a layer takes as the line
                    fills: [{ load, ratio, daysPerLayer }]

   A second pattern pays its masks and its overlay (#1118). Where a route cannot print a chip's finest layers in one
   exposure, the line prints them twice (src/engines/fab.js: deposit, print and etch again). Its time was counted (the
   visits slow the line); now its other links are too, each against today's line, so today's line stays ×1 exactly:
   - masks: every exposure is a mask (the chip's masks are its scanner visits); a mask is priced as a 5 nm mask set
     over its layers (MASK: facts.json mask-set-price, fab-cycle-time), paid off over the wafers a set prints
     (MASK_WAFERS, a guess);
   - steps: every step costs the same (as litho.js routeOf prices a route's steps), so the variable share of a wafer
     (1 − FIXED) grows with the visits a wafer makes;
   - exposures: a layer finer than the route's light prints in one exposure (litho.js's imaging model: singleHalfPitch)
     is split over k masks, each printing k times the pitch, so k = ceil(single ÷ half pitch), at least two (the line's);
     DUV splits a 5 nm-class chip's finest layers over three, a 7 nm-class chip's over two. fab.js's line prints a split
     layer twice; lineOf adds a third exposure's visits (deposit, print and etch again), so its time slows the line too;
   - overlay: each further exposure is placed against the first, never exactly; a die is lost when it lands further off
     than the budget, a share of the pitch (EDGE: the overlay lab's own, src/engines/fabline.js VIA, 4.2 nm on a 28 nm
     pitch), the error spread as a normal curve (OVERLAY: a die's spread, the scanner's matched overlay taken as one
     sigma, a guess; facts.json duv-overlay). Lost each exposure: erfc(budget ÷ (σ √2)); dies kept: (1 − lost)^(further
     exposures). The pitch is the chip's finest wiring (PITCH: facts.json metal-pitch-node).
   So a fine pitch printed twice loses dies quickly (a 5 nm-class chip on DUV), a relaxed one hardly at all (a 7 nm-class
   chip), and a chip whose every layer prints once loses nothing: DUV wins where its pitch allows, EUV where it does not.
   lineOf(tools, opts, layers)   fab.js's line with every exposure a split layer takes (the Engineering level's line);
                    opts.pattern 'sa' prints its split layers with spacers instead (#1131, below lineOf)
   patternOf(sum, print, pattern)   of a lineOf line's summary: { layers, masks, extra (layers split), exposures (k for
                    each; 1 on a spacer line), more (further exposures: litho-etch's masks past the first, a spacer
                    line's cut masks), steps (visits), pitch (nm or null), budget (nm), lost (a die's chance per further
                    exposure), overlay (the share of dies the overlay keeps), pattern, passes (spacer passes), cuts }
   toolDie adds: masks, extraMasks (against today's line), maskShare (of a wafer), overlay; its yield is the specks' and
   the overlay's together, and its ratio is against today's line with its own masks and overlay */
export const PACE0_LOAD = TODAY_LOAD;
export const DIE_SIZES = SIDES.map((_, i) => i);
export const DIE_START = CHIP0.size;
export const SPECKS = defectsOf(CHIP0.gen);
export const today = layers => { const L = lineOf({}, { print: 'euv' }, layers); return summary(L, layers, PACE0_LOAD * capacity(L, layers)); };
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
/* the printing tools no line runs yet (#1210, a way of making): no published price, so each a guess (millions, its range
   in src/data/fidelity.js FAB_WAY_GUESSES): an X-ray tool fed by an accelerator (Substrate claims a tenth of EUV's cost:
   a claim, facts.json xray-litho), a stamp (nanoimprint), a beam that writes with no mask */
export const NEW_TOOLS = { xray: { usd: [15, 40], guess: true, facts: ['xray-litho'] }, stamp: { usd: [30, 60], guess: true }, write: { usd: [20, 60], guess: true } };
export const toolPrice = (id, print = 'euv') => { const T = id === 'litho' ? TOOLS.litho[print] || NEW_TOOLS[print] || TOOLS.litho.euv : TOOLS[id]; return T ? mid(T.usd) : 0; };
export const toolCost = L => L.reduce((s, g) => s + g.tools * toolPrice(g.id, L.print), 0);
export const TODAY_PRINT = 'euv';
const COST0 = toolCost(fabLine({}, { print: TODAY_PRINT }));
export const DAYS_LIMIT = 1.5;
/* ---- a second pattern pays its masks and its overlay (#1118) ---- */
/* the chip's finest wiring, by the kind of chip its layers make it (as src/engines/fab.js reads a chip's layers) */
export const PITCH = { phone: { nm: 40, fact: 'metal-pitch-node' }, ai: { nm: 28, fact: 'metal-pitch-node' } };
export const kindOfLayers = layers => layers >= 95 ? 'ai' : layers >= 70 ? 'phone' : 'mature';
/* a mask: a 5 nm mask set's price (millions, read at its middle) over its about 100 layers */
export const MASK = { set: [6, 12], layers: 100, facts: ['mask-set-price', 'fab-cycle-time'] };
export const MASK_USD = mid(MASK.set) * 1e6 / MASK.layers;
/* the wafers one mask set prints before the product ends or the set is made again: a guess, across its range */
export const MASK_WAFERS = { wafers: 10000, range: [1000, 100000], guess: true, facts: ['mask-set-price'] };
/* the budget: how far a second exposure may land from the first, as a share of the pitch (the overlay lab's: a via may
   miss its line by 4.2 nm on a 28 nm pitch, fabline.js VIA) */
export const EDGE = VIA.limitNm / VIA.pitchNm;
/* a die's overlay spread (nm, one sigma): the scanner's matched-machine overlay (1.3 nm, facts.json duv-overlay) taken
   as a die's one-sigma spread, the same for every scanner. A guess: a maker's figure is a three-sigma one, and a real
   product lands worse than the machine; the two are taken to cancel. Its range is where the guess stays sensible (the
   normal curve's tail is steep: much past it, today's own line would lose most of its dies) */
export const OVERLAY = { sigma: 1.3, range: [1, 1.6], guess: true, facts: ['duv-overlay'] };
/* the finest half pitch a route's light prints in one exposure (litho.js's own imaging model, at its largest NA and its
   best lighting, dipole), nm; a layer finer than it is split over k masks, each printing k times the pitch:
   k = ceil(single ÷ half pitch), at least the two the line prints (fab.js) */
const SRC = { duv: 'arf-imm', euv: 'euv', highna: 'high-na' }, singleCache = {};
/* the ways of printing litho.js does not image (#1210), their finest half pitch in one print, nm: X-rays 12 (Substrate's
   claimed features, facts.json xray-litho, a claim), a stamp 14 and a writing beam 5 (guesses, FAB_WAY_GUESSES) */
export const NEW_SINGLE = { xray: 12, stamp: 14, write: 5 };
export function singleHalfPitch(print) {
  if (NEW_SINGLE[print]) return NEW_SINGLE[print];
  if (singleCache[print]) return singleCache[print];
  const src = SRC[print] || SRC.euv, NA = naOf(sourceOf(src), 9); let best = Infinity;
  for (let hp = 60; hp >= 4; hp -= 0.25) if (litho({ src, na: NA, hp, dose: 0.86, illum: 'dipole', dp: false }).status !== 'bad') best = hp;
  return (singleCache[print] = best);
}
export const exposuresFor = (print, pitch) => pitch ? Math.max(2, Math.ceil(singleHalfPitch(print) / (pitch / 2) - 1e-9)) : 2;
const nOf = (sum, id) => { const g = sum.groups.find(x => x.id === id); return g ? g.n : 0; };
/* The line, with every exposure a split layer takes: fab.js prints a split layer twice (deposit, print and etch again);
   where the light needs a third (exposuresFor), its visits are added to the groups a second pattern repeats, through
   their share of the layers, so its time slows the line as the second's does. A self-aligned line (opts.pattern 'sa',
   #1131) prints each split layer's mandrel once and adds, for every spacer pass and every cut mask, the visits SA_VISITS
   names, in place of litho-etch's further exposures */
const REPEAT = ['depo', 'litho', 'etch'];   /* what a second pattern repeats, as fab.js's REPEAT */
export function lineOf(tools = {}, opts = {}, layers = 0) {
  const L = fabLine(tools, opts); L.pattern = opts.pattern === 'sa' ? 'sa' : 'le'; if (!(layers > 0)) return L;
  const s = summary(L, layers, 0), extra = Math.max(0, nOf(s, 'litho') - nOf(s, 'clean')), P = PITCH[kindOfLayers(layers)];
  if (!extra) return L;
  /* the visits a split layer makes to each repeated group past the one every layer makes (fab.js counts one more) */
  const k = exposuresFor(L.print, P && P.nm), add = L.pattern === 'sa' ? saVisits(spacerPasses(L.print, P && P.nm)) : { depo: k - 1, litho: k - 1, etch: k - 1 };
  for (const g of L) if (REPEAT.includes(g.id) && add[g.id] !== 1) g.share = 1 + extra * (add[g.id] - 1) / layers;
  return L;
}
/* ---- self-aligned patterning (#1131): a spacer halves the pitch ----
   A line printed once (the mandrel) is coated with a thin film that lies on its sides as well as on top (the spacer,
   deposited atom layer by atom layer), etched back so only the sidewalls stay, and the mandrel is pulled out: two spacer
   lines stand where one line stood, at half the pitch. Done again on those (SAQP), the pitch is quartered. So p passes
   divide the pitch by 2^p, and the mandrel needs printing only at 2^p times the chip's pitch: p = ceil(log2(single half
   pitch ÷ half pitch)), at least one (the line's split layers are split). The lines are placed by the film's thickness,
   never by a second exposure, so nothing overlays line to line; but a spacer makes every line a closed loop round its
   mandrel, and the lines must be cut where the circuit wants them to end: a cut mask, printed and placed against the
   lines, so the cut masks overlay. Each costs, every split layer:
   - a spacer pass: one deposition (the spacer film) and two etches (back to the sidewalls; the mandrel pulled out);
   - a cut mask: one print and one etch (CUTS: one a split layer, a guess; up to four, sourced: facts.json saqp-masks).
   Line-edge roughness and pitch walk (the spacer lines' spacing drifts with the mandrel's width) are not counted: the
   model counts only what the overlay loses, so a spacer route's yield is if anything counted a little high.
   PATTERNS          the ways a split layer is printed: le (litho-etch, a mask an exposure, today's line) and sa
   spacerPasses(print, pitch)   the spacer passes a route's light needs for a pitch (1: SADP, 2: SAQP)
   saVisits(p, cuts) the visits past one a split layer makes to deposit, print and etch */
export const PATTERNS = ['le', 'sa'];
export const CUTS = { masks: 1, range: [1, 4], guess: true, facts: ['saqp-masks'] };
export const SA_VISITS = { pass: { depo: 1, etch: 2 }, cut: { litho: 1, etch: 1 } };
export const spacerPasses = (print, pitch) => pitch ? Math.max(1, Math.ceil(Math.log2(singleHalfPitch(print) / (pitch / 2)) - 1e-9)) : 1;
export const saVisits = (p, cuts = CUTS.masks) => ({ depo: p * SA_VISITS.pass.depo, litho: cuts * SA_VISITS.cut.litho, etch: p * SA_VISITS.pass.etch + cuts * SA_VISITS.cut.etch });
/* the summary of a line built by lineOf: every scanner visit past one a layer is a further exposure (litho-etch's
   further masks; a self-aligned line's cut masks), each placed against the first */
export function patternOf(sum, print = 'euv', pattern = 'le') {
  const layers = nOf(sum, 'clean'), masks = nOf(sum, 'litho'), more = Math.max(0, masks - layers), P = PITCH[kindOfLayers(layers)];
  const sa = pattern === 'sa' && more > 0, k = more ? (sa ? 1 : exposuresFor(print, P && P.nm)) : 1, steps = sum.groups.reduce((s, g) => s + g.n, 0);
  const budget = P ? EDGE * P.nm : Infinity, lost = P ? erfc(budget / (OVERLAY.sigma * Math.SQRT2)) : 0;
  return { layers, masks, extra: sa ? more / CUTS.masks : more / Math.max(1, k - 1), exposures: k, more, steps, pitch: P ? P.nm : null, budget, lost, overlay: Math.pow(1 - lost, more),
    pattern: sa ? 'sa' : 'le', passes: sa ? spacerPasses(print, P && P.nm) : 0, cuts: sa ? CUTS.masks : 0 };
}
/* a stamp touches the wafer: the specks a cm² its contact adds to the line's (a guess, FAB_WAY_GUESSES); a beam that
   writes needs no mask (#1210) */
export const STAMP_SPECKS = 0.1;
const masksOf = (P, print) => (print === 'write' ? 0 : P.masks);
/* The wafer and the run (#1210, a way of making). A wafer of another size (L.wafer, fab.js WAFERS) holds the dies counted
   on it (chip.js diesOn) against a 300 mm wafer's count, costs its share of a 300 mm wafer (W.cost) and, with no
   cleanroom, carries its own specks (W.specks). The run is the good chips you need (run, or none: a mask set's life,
   MASK_WAFERS): the masks are paid over the wafers the run takes (run ÷ the good dies a wafer), for your line and for
   today's line alike, so a first run of a hundred chips pays a whole set of masks while a beam that writes pays none.
   A wafer's price already holds today's masks over a set's life; the masks are counted against that, so with no run
   today's line stays ×1 exactly and nothing else moves */
export const RUNS = [100, 1e4, 1e6, 1e8];
export const runNeed = r => (RUNS.includes(+r) ? +r : null);
export function toolDie(L, sum, sum0, size = DIE_START, run = null) {
  const d = goodDie(sum, sum0, size), money = toolCost(L) / COST0, fixed = FIXED * money / Math.max(d.pace, 1e-9);
  const W = WAFERS[L.wafer] || WAFERS[WAFER0], fit = L.wafer && L.wafer !== WAFER0 ? diesOn(d.side, W.mm) / Math.max(1, diesOn(d.side, WAFERS[WAFER0].mm)) : 1;
  const P = patternOf(sum, L.print, L.pattern), P0 = patternOf(sum0 || sum, TODAY_PRINT), usd0 = WAFER_NODES[0].usd[0], mk = masksOf(P, L.print);
  const stamp = L.print === 'stamp' ? Math.exp(-STAMP_SPECKS * d.area) : 1, open = W.specks ? Math.exp(-(W.specks - SPECKS) * d.area) : 1;
  const d0 = dieAt(d.area, SPECKS, 1), dies = d.dies * fit, y = d.yield * P.overlay * stamp * open, good = dies * y, good0 = d0.dies * d0.yield * P0.overlay;
  const R = runNeed(run), per = (n, g) => n * MASK_USD / ((R ? R / Math.max(g, 1e-9) : MASK_WAFERS.wafers) * usd0), base = P0.masks * MASK_USD / (MASK_WAFERS.wafers * usd0);
  const masks = per(mk, good) - base * (W.cost ?? 1), wafer = (W.cost ?? 1) * ((1 - FIXED) * P.steps / P0.steps + fixed - base) + per(mk, good);
  const cost = good > 0 ? wafer / good : Infinity, cost0 = (1 + per(P0.masks, good0) - base) * d0.cost / P0.overlay;
  return Object.assign({}, d, { dies, wafer, money, toolShare: fixed / wafer, masks: mk, extraMasks: mk - P0.masks, maskShare: masks / wafer, overlay: P.overlay,
    yield: y, cost, ratio: cost / cost0, usd: cost * usd0, run: R, wafers: R && good > 0 ? R / good : null });
}
/* the line with one tool more (or fewer) at a group */
const withTool = (L, layers, id, k = 1) => lineOf(Object.fromEntries(L.map(g => [g.id, g.id === id ? g.tools + k : g.tools])), { print: L.print, pattern: L.pattern, lot: L.lot, wafer: L.wafer }, layers);
export function bindingTool(L, sum, layers, size = DIE_START, run = null) {
  const s0 = today(layers), load = sum.load, r = M => toolDie(M, summary(M, layers, load * capacity(M, layers)), s0, size, run).ratio, here = r(L);
  /* the wall binds while a tool more there makes a good die cheaper */
  if (r(withTool(L, layers, sum.bottleneck)) < here - 1e-12) return sum.bottleneck;
  /* else the group whose last tool buys least: taking it away saves the most */
  let best = null;
  for (const g of L) if (g.tools > 1) { const v = here - r(withTool(L, layers, g.id, -1)); if (!best || v > best.v + 1e-12) best = { id: g.id, v }; }
  return best ? best.id : sum.bottleneck;
}
const LOADS = Array.from({ length: 69 }, (_, i) => 0.3 + i * 0.01);
export function toolsBar(layers, size = DIE_START, run = null) {
  const s0 = today(layers); let bar = Infinity;
  /* every route the field prints with: each scanner, its split layers by litho-etch or by spacers (#1131) */
  for (const print of ['duv', 'euv', 'highna']) for (const pattern of PATTERNS) { const L = lineOf({}, { print, pattern }, layers), c = capacity(L, layers);
    for (const load of LOADS) { const s = summary(L, layers, load * c); if (s.daysPerLayer <= DAYS_LIMIT) bar = Math.min(bar, toolDie(L, s, s0, size, run).ratio); } }
  return bar;
}
export const toolsPass = (sum, die, bar) => Number.isFinite(sum.daysPerLayer) && sum.daysPerLayer <= DAYS_LIMIT && die.ratio < bar - 1e-9;
export function dieCurve(L, layers, size = DIE_START, points = 40, maxLoad = 0.98, run = null) {
  const cap = capacity(L, layers), s0 = today(layers), out = [];
  for (let i = 1; i <= points; i++) { const load = maxLoad * i / points, s = summary(L, layers, load * cap); out.push({ load, ratio: toolDie(L, s, s0, size, run).ratio, daysPerLayer: s.daysPerLayer }); }
  return out;
}
