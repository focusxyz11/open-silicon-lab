/* The fab at Principle and the figures its Exact level stands on (#895, src/engines/fabloop.js): the yield is each
   step's yield to the power of the steps, a closed form that never feeds the chip engine's die model; Principle's
   challenge is judged by it; every figure Exact shows is a number read back in its fact's words; Engineering's good die
   is the chip engine's die model, never the loop. And the factory's row of the grid: all five levels drawn. */
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as FL from '../src/engines/fabloop.js';
import { LOOP_STEPS, VIA } from '../src/engines/fabline.js';
import { CELLS, NEAR, PART_IDS } from '../src/data/levels.js';
import { cellOf } from '../src/engines/levels.js';
import { GRID } from '../src/data/fidelity.js';
import { dieAt } from '../src/engines/stations.js';
import { line, summary, capacity } from '../src/engines/fab.js';

const FACT = Object.fromEntries(JSON.parse(readFileSync(new URL('../src/data/facts.json', import.meta.url), 'utf8')).facts.map(f => [f.id, f]));
const STATIONS = readFileSync(new URL('../src/engines/stations.js', import.meta.url), 'utf8');

test('Principle: the yield is each step\'s yield to the power of the steps', () => {
  assert.equal(FL.STEPS_PER_LOOP, LOOP_STEPS.length);
  assert.equal(FL.loopYield(0, 0.9), 1);
  assert.ok(Math.abs(FL.loopYield(2, 0.9) - 0.81) < 1e-12);
  const a = FL.loopOf(40, 0.999), b = FL.loopOf(100, 0.999);
  assert.equal(a.steps, 400); assert.ok(Math.abs(a.yield - Math.pow(0.999, 400)) < 1e-12);
  assert.ok(b.yield < a.yield, 'more layers, fewer good wafers');
  assert.ok(FL.loopOf(100, 0.9999).yield > b.yield, 'a better step, more good wafers');
  assert.ok(Math.abs(a.after(40) - a.yield) < 1e-12 && a.after(1) > a.after(2));
  assert.ok(Math.abs(FL.loopYield(a.half, 0.999) - 0.5) < 1e-9, 'half are lost after half steps');
  /* the yield a step needs, read back */
  const y = FL.perStepFor(0.5, 1000); assert.ok(Math.abs(FL.loopYield(1000, y) - 0.5) < 1e-9);
  assert.ok(Math.abs(FL.perStepOfNines(3) - 0.999) < 1e-12);
});

test('Principle\'s challenge is judged by the closed form, never by where a dial stands', () => {
  const need = FL.perStepFor(FL.PRINCIPLE_GOAL.yield, FL.PRINCIPLE_GOAL.layers * FL.STEPS_PER_LOOP);
  assert.ok(FL.principlePasses(100, need + 1e-6)); assert.ok(!FL.principlePasses(100, need - 1e-5));
  assert.ok(!FL.principlePasses(99, 0.99999), 'fewer layers than the challenge asks');
  /* a hundred layers of ten steps is the thousand steps an advanced chip takes */
  assert.equal(FL.PRINCIPLE_GOAL.layers * FL.STEPS_PER_LOOP, FL.STEPS_REAL.steps);
});

test('Principle never feeds the chip engine\'s die model (another level\'s model)', () => {
  assert.ok(!/fabloop/.test(STATIONS), 'src/engines/stations.js reads fabloop');
  assert.ok(!/fabloop/.test(readFileSync(new URL('../src/engines/chip.js', import.meta.url), 'utf8')), 'src/engines/chip.js reads fabloop');
});

test('Exact shows only figures read back in their facts\' words', () => {
  for (const N of FL.NODES) {
    const v = FACT[N.fact].value; assert.ok(v, N.fact);
    for (const x of N.layers.concat(N.days || [])) assert.ok(v.includes(String(x)), N.id + ': ' + x + ' is not in ' + N.fact + ': ' + v);
    assert.ok(v.includes(N.id.slice(1) + ' nm'), N.id + ' is not a node of ' + N.fact);
  }
  assert.match(FACT[FL.SCANNER.fact].value, new RegExp('\\b' + FL.SCANNER.wph + '\\b'));
  assert.match(FACT[FL.STEPS_REAL.fact].value, /1,000/);
  assert.equal(GRID.fab.exact.fact, 'fab-cycle-time');
  assert.equal(GRID.fab.exact.f, 'figures');
});

test('the factory\'s row: all five levels drawn by the level view', () => {
  for (const l of ['principle', 'intuition', 'engineering', 'exact', 'ensemble']) for (const p of PART_IDS) assert.equal(cellOf('fab', l, p).address, '#/level/fab/' + l + '/' + p);
  /* today's line and stations mix goals: neighbours, never cells */
  assert.ok(NEAR.fab.intuition.includes('#/line/print') && NEAR.fab.engineering.includes('#/fab/print'));
  for (const l of ['principle', 'intuition', 'engineering', 'exact', 'ensemble']) assert.ok(GRID.fab[l], 'the fab at ' + l + ' carries its mark');
  assert.equal(GRID.fab.ensemble.f, 'idea', 'Ensemble counts cases on assumptions: an idea drawn');
  assert.ok(!Object.values(CELLS.fab).some(c => Object.values(c).includes('#/line/print')));
});

test('Engineering\'s good die is the chip engine\'s die model at the line\'s pace, never the loop', () => {
  const s0 = FL.today(80), d0 = FL.goodDie(s0, s0, FL.DIE_START);
  assert.equal(d0.ratio, 1, 'today\'s line is the measure');
  const ref = dieAt(d0.area, FL.SPECKS, 1);
  assert.equal(d0.yield, ref.yield); assert.equal(d0.cost, ref.cost);
  /* a bigger die: fewer good ones in a share, each dearer */
  const big = FL.goodDie(s0, s0, FL.DIE_SIZES.length - 1);
  assert.ok(big.yield < d0.yield && big.cost > d0.cost);
  /* a fuller line carries its fixed costs over more wafers: the die is cheaper, the layer slower */
  const L = line({}, { print: 'euv' }), c = capacity(L, 80), lo = summary(L, 80, 0.5 * c), hi = summary(L, 80, 0.95 * c);
  assert.ok(FL.goodDie(hi, s0).ratio < FL.goodDie(lo, s0).ratio && hi.daysPerLayer > lo.daysPerLayer);
  const C = FL.dieCurve(L, 80, FL.DIE_START, 20);
  assert.ok(C.every((p, i) => i === 0 || p.ratio <= C[i - 1].ratio + 1e-12), 'the cost falls as the line fills');
  /* the yield is the specks on the die's area, whatever the loop's closed form says */
  assert.ok(Math.abs(d0.yield - Math.exp(-FL.SPECKS * d0.area)) < 1e-12);
  assert.ok(Math.abs(d0.usd - d0.cost * 16988) < 1e-6, 'in dollars at a 5 nm wafer\'s price (wafer-price)');
  assert.match(FACT[d0.fact].value, /16,988/);
});

/* Tools cost something (#1060): the fab's fixed share of a wafer scales with the line's tool money against today's line,
   so a tool past the wall is money for nothing and the best line is a trade-off, judged by the engine, never a dial */
const GROUP_IDS = ['depo', 'litho', 'etch', 'clean', 'implant', 'anneal', 'cmp', 'metro'];
const at = (tools, layers = 80, print = 'euv', load = FL.PACE0_LOAD) => { const L = line(tools, { print }), s = summary(L, layers, load * capacity(L, layers)); return { L, s, d: FL.toolDie(L, s, FL.today(layers)) }; };
const countsOf = L => Object.fromEntries(L.map(g => [g.id, g.tools]));

test('tools cost something: today\'s line stays ×1, and a tool past the wall raises the cost of a good die', () => {
  const T = at({});
  assert.ok(Math.abs(T.d.ratio - 1) < 1e-12, 'today\'s line is the measure, tools counted');
  assert.equal(FL.goodDie(T.s, T.s).ratio, 1, 'the chip engine\'s die is unchanged');
  assert.ok(Math.abs(FL.FIXED - 0.6) < 1e-9, 'the chip engine\'s fixed share, read back');
  /* seeded: today's line and the starting die; every group but the wall, one to three tools more */
  const base = countsOf(T.L);
  for (const id of GROUP_IDS.filter(g => g !== T.s.bottleneck)) for (const k of [1, 2, 3]) {
    const M = at(Object.assign({}, base, { [id]: base[id] + k }));
    assert.equal(M.s.outWafers, T.s.outWafers, id + ' +' + k + ' moved the wall');
    assert.ok(M.d.ratio > T.d.ratio, id + ' +' + k + ' past the wall did not raise the cost of a good die');
  }
  /* the wall's own tool, the scanner, is dear: alone it costs more than the wafers it adds */
  assert.equal(T.s.bottleneck, 'litho');
  assert.ok(at({ litho: base.litho + 1 }).d.ratio > 1);
});

test('tools cost something: a real optimum, neither the fewest tools nor the most', () => {
  const fitted = at({ litho: 4, depo: 5, clean: 3 }), full = at(Object.fromEntries(GROUP_IDS.map(g => [g, line({})[GROUP_IDS.indexOf(g)].tools + 3])));
  assert.ok(fitted.d.ratio < 1, 'a line fitted round its wall makes a cheaper good die than today\'s: ' + fitted.d.ratio);
  assert.ok(full.d.ratio > 1, 'every group three tools more is dearer: ' + full.d.ratio);
  assert.ok(fitted.d.toolShare > 0 && fitted.d.toolShare < 1 && fitted.d.money > 1);
});

test('every tool price is read back in its fact\'s words, and a guess is marked', () => {
  const prices = [];
  for (const [id, T] of Object.entries(FL.TOOLS)) for (const P of (id === 'litho' ? Object.values(T) : [T])) prices.push([id, P]);
  for (const [id, P] of prices) {
    assert.ok(P.facts.length, id + ' has no fact');
    for (const f of P.facts) assert.ok(FACT[f], id + ': no fact ' + f);
    /* the value, or the detail where a range's other end is said (litho-na-specs: up to $235 million) */
    const words = P.facts.map(f => FACT[f].value + ' ' + FACT[f].detail).join(' ');
    for (const x of P.usd) assert.match(words, new RegExp('[$€~]' + x + '(?![\\d,.])|\\$\\d+–' + x + '(?![\\d,.])'), id + ': ' + x + ' is not in ' + P.facts.join(', '));
    if (P.guess) assert.ok(/guess/.test(P.facts.map(f => FACT[f].detail).join(' ')), id + ': a guess its fact does not call one');
  }
  assert.equal(FL.toolPrice('litho', 'highna') > FL.toolPrice('litho', 'euv'), true);
  assert.ok(FL.toolPrice('litho', 'euv') > FL.toolPrice('litho', 'duv'));
  for (const f of ['duv-immersion-price', 'fab-depo-price']) assert.equal(FACT[f].kind, 'estimate');
});

test('the binding tool: the wall while a tool there pays, else the tool that buys least; deterministic', () => {
  const T = at({});
  /* at today's line the scanner is the wall but too dear to add: the binding tool is one whose last tool buys least */
  const b = FL.bindingTool(T.L, T.s, 80);
  assert.equal(b, FL.bindingTool(T.L, T.s, 80));
  assert.ok(GROUP_IDS.includes(b));
  /* with the scanner and deposit added, clean is the wall and a tool there pays: it binds */
  const M = at({ litho: 4, depo: 5 });
  assert.equal(M.s.bottleneck, 'clean');
  assert.ok(at({ litho: 4, depo: 5, clean: 3 }).d.ratio < M.d.ratio);
  assert.equal(FL.bindingTool(M.L, M.s, 80), 'clean');
});

test('the challenge\'s judge: every layer in a day and a half and a good die cheaper than the field\'s best, never a dial', () => {
  const bar = FL.toolsBar(80);
  assert.ok(bar < 1 && bar > 0.3, 'the field\'s best: today\'s tools on its best route and load: ' + bar);
  /* today's tools never beat the field's best, wherever the load and the route */
  for (const print of ['duv', 'euv', 'highna']) for (const load of [0.5, 0.7, 0.85, 0.9, 0.95]) { const X = at({}, 80, print, load); assert.ok(!FL.toolsPass(X.s, X.d, bar), print + ' at ' + load); }
  /* too slow fails, however cheap the die */
  const slow = at({}, 80, 'duv', 0.98); assert.ok(slow.s.daysPerLayer > FL.DAYS_LIMIT); assert.ok(!FL.toolsPass(slow.s, Object.assign({}, slow.d, { ratio: 0 }), bar));
  /* tools fitted round the wall beat it */
  const win = at({ depo: 5 }, 80, 'duv');
  assert.ok(FL.toolsPass(win.s, win.d, bar), 'a deposit tool more on a DUV line: ' + win.d.ratio + ' against ' + bar);
});

/* A second pattern pays its masks, its steps and its overlay (#1118): a route that prints a fine layer twice pays a mask
   and the steps for it and loses dies to overlay, so DUV wins only where its pitch allows; today's line stays ×1 */
const atP = (tools, layers = 80, print = 'euv', load = FL.PACE0_LOAD) => { const L = FL.lineOf(tools, { print }, layers), s = summary(L, layers, load * capacity(L, layers)); return { L, s, d: FL.toolDie(L, s, FL.today(layers)) }; };
const best = (tools, layers, print) => { const L = FL.lineOf(tools, { print }, layers), c = capacity(L, layers), s0 = FL.today(layers); let b = Infinity;
  for (let i = 0; i <= 68; i++) { const s = summary(L, layers, (0.3 + i * 0.01) * c); if (s.daysPerLayer <= FL.DAYS_LIMIT) b = Math.min(b, FL.toolDie(L, s, s0).ratio); } return b; };

test('a second pattern: today\'s line stays ×1; its masks, steps and overlay are counted against it', () => {
  for (const layers of [45, 80, 100]) { const T = atP({}, layers); assert.ok(Math.abs(T.d.ratio - 1) < 1e-12, layers + ' layers'); assert.equal(T.d.extraMasks, 0); assert.ok(T.d.maskShare === 0); }
  const P = FL.patternOf(atP({}, 100, 'duv').s, 'duv'), E = FL.patternOf(atP({}, 100).s, 'euv'), H = FL.patternOf(atP({}, 100, 'highna').s, 'highna');
  /* every exposure is a mask; the line's split layers are its scanner visits past one a layer, each split over as many
     masks as the light needs (litho.js's imaging model): DUV's single exposure stops near 37 nm half pitch, so a 28 nm
     pitch (14 nm half pitch) takes three, a 40 nm pitch two; EUV's split layers take the line's two */
  assert.ok(FL.singleHalfPitch('duv') > 28 && FL.singleHalfPitch('duv') < 42 && FL.singleHalfPitch('euv') < 14);
  assert.deepEqual([FL.exposuresFor('duv', 28), FL.exposuresFor('duv', 40), FL.exposuresFor('euv', 28)], [3, 2, 2]);
  assert.deepEqual([P.masks, P.extra, P.exposures, P.more, E.masks, E.extra, E.more, H.masks, H.extra], [220, 60, 3, 120, 115, 15, 15, 100, 0]);
  /* a third exposure's visits (deposit, print and etch again) are the line's: its time slows the line too */
  const plain = summary(line({}, { print: 'duv' }), 100, 0.1), third = atP({}, 100, 'duv').s;
  for (const g of ['depo', 'litho', 'etch']) assert.equal(third.groups.find(x => x.id === g).n, plain.groups.find(x => x.id === g).n + 60, g);
  assert.ok(capacity(FL.lineOf({}, { print: 'duv' }, 100), 100) < capacity(line({}, { print: 'duv' }), 100));
  for (const [layers, print] of [[80, 'duv'], [100, 'euv'], [100, 'highna'], [45, 'duv']]) assert.equal(capacity(FL.lineOf({}, { print }, layers), layers), capacity(line({}, { print }), layers), 'two exposures or fewer: the line is fab.js\'s');
  assert.equal(P.steps, third.groups.reduce((a, g) => a + g.n, 0));
  assert.ok(P.lost > 0 && P.lost < 0.02 && Math.abs(P.lost - E.lost) < 1e-15, 'one spread for every scanner');
  assert.ok(P.overlay < E.overlay && E.overlay < H.overlay && H.overlay === 1, 'more second exposures, fewer dies kept');
  /* a relaxed pitch hardly loses a die to overlay; a chip whose every layer prints once loses none */
  const phone = FL.patternOf(atP({}, 80, 'duv').s, 'duv');
  assert.equal(phone.pitch, 40); assert.ok(phone.overlay > 0.99 && phone.lost < P.lost / 10, 'a 7 nm-class pitch: ' + phone.overlay);
  assert.equal(FL.patternOf(atP({}, 45, 'duv').s, 'duv').overlay, 1);
  /* High-NA prints the 5 nm-class chip with fewer masks than today's line, and keeps more dies */
  const h = atP({}, 100, 'highna'); assert.equal(h.d.extraMasks, -15); assert.ok(h.d.overlay > atP({}, 100).d.overlay);
  /* the die's yield is the specks' and the overlay's together */
  const d = atP({}, 100, 'duv').d; assert.ok(Math.abs(d.yield - Math.exp(-FL.SPECKS * d.area) * P.overlay) < 1e-12);
});

test('a second pattern: at a 5 nm-class pitch EUV beats DUV on a good die; at a relaxed pitch DUV wins', () => {
  /* seeded: the same wafers out a day (today's line's for the chip), each route given the tools it needs to make them at
     most 85% full (a tool more at its wall, one at a time) */
  const fitTo = (layers, print) => { const out = FL.today(layers).starts; let T = {};
    for (let i = 0; i < 40; i++) { const L = FL.lineOf(T, { print }, layers);
      if (out / capacity(L, layers) <= FL.PACE0_LOAD) { const s = summary(L, layers, out); return { s, d: FL.toolDie(L, s, FL.today(layers)) }; }
      T = Object.fromEntries(L.map(g => [g.id, g.tools])); T[summary(L, layers, 0).bottleneck]++; } };
  const ai = { duv: fitTo(100, 'duv'), euv: fitTo(100, 'euv'), highna: fitTo(100, 'highna') }, mat = { duv: fitTo(45, 'duv'), euv: fitTo(45, 'euv') };
  assert.ok(Math.abs(ai.duv.s.outWafers - ai.euv.s.outWafers) < 1e-9 && Math.abs(mat.duv.s.outWafers - mat.euv.s.outWafers) < 1e-9, 'the same output');
  assert.ok(ai.euv.d.ratio < ai.duv.d.ratio && ai.euv.d.ratio < ai.highna.d.ratio, '5 nm-class: EUV ' + ai.euv.d.ratio + ', DUV ' + ai.duv.d.ratio + ', High-NA ' + ai.highna.d.ratio);
  assert.ok(ai.duv.s.daysPerLayer <= FL.DAYS_LIMIT && ai.euv.s.daysPerLayer <= FL.DAYS_LIMIT);
  assert.ok(mat.duv.d.ratio < mat.euv.d.ratio, 'a relaxed pitch: DUV ' + mat.duv.d.ratio + ' against EUV ' + mat.euv.d.ratio);
  /* and each at its best load, every layer in a day and a half */
  assert.ok(best({}, 100, 'euv') < best({}, 100, 'duv') && best({}, 100, 'euv') < best({}, 100, 'highna'));
  assert.ok(best({}, 45, 'duv') < best({}, 45, 'euv'));
  /* a 7 nm-class chip (a 40 nm pitch) is where DUV's cheaper scanners still outweigh its second pattern */
  assert.ok(best({}, 80, 'duv') < best({}, 80, 'euv'));
  /* the verdicts hold across the overlay guess's range */
  const sigma = FL.OVERLAY.sigma;
  try { for (const g of FL.OVERLAY.range) { FL.OVERLAY.sigma = g;
    assert.ok(best({}, 100, 'euv') < best({}, 100, 'duv'), 'σ ' + g + ': 5 nm-class'); assert.ok(best({}, 80, 'duv') < best({}, 80, 'euv'), 'σ ' + g + ': 7 nm-class'); } }
  finally { FL.OVERLAY.sigma = sigma; }
});

test('a second pattern: the 5 nm-class challenge is won with EUV and fitted tools, never with DUV', () => {
  const bar = FL.toolsBar(100);
  assert.ok(Math.abs(bar - best({}, 100, 'euv')) < 1e-12, 'the field\'s best is today\'s EUV line');
  /* DUV with tools fitted round its wall: a deposit tool, then more, never under the bar */
  for (const tools of [{ depo: 5 }, { depo: 6, etch: 5 }, { depo: 6, etch: 5, clean: 3, cmp: 4 }]) assert.ok(best(tools, 100, 'duv') > bar, JSON.stringify(tools));
  /* EUV with a scanner, a deposit, an etch and a clean tool more, run nine tenths full: credited */
  const L = FL.lineOf({ depo: 5, litho: 4, etch: 5, clean: 3 }, { print: 'euv' }, 100), s = summary(L, 100, 0.9 * capacity(L, 100)), d = FL.toolDie(L, s, FL.today(100));
  assert.ok(FL.toolsPass(s, d, bar), 'EUV fitted: ' + d.ratio + ' against ' + bar);
});

test('a second pattern\'s figures are read back in their facts\' words, and its guesses are marked', () => {
  assert.match(FACT['mask-set-price'].value, new RegExp('5 nm: \\$' + FL.MASK.set[0] + 'M to \\$' + FL.MASK.set[1] + 'M'));
  assert.match(FACT['fab-cycle-time'].value, new RegExp('about ' + FL.MASK.layers + ' layers'));
  assert.equal(FL.MASK_USD, 90000);
  assert.match(FACT['metal-pitch-node'].value, new RegExp('7 nm: ' + FL.PITCH.phone.nm + ' nm.*5 nm: ' + FL.PITCH.ai.nm + ' nm'));
  assert.match(FACT['duv-overlay'].value, /matched-machine overlay 1\.3 nm/);
  assert.ok(FL.OVERLAY.sigma === 1.3 && FL.OVERLAY.sigma >= FL.OVERLAY.range[0] && FL.OVERLAY.sigma <= FL.OVERLAY.range[1]);
  assert.ok(FL.MASK_WAFERS.wafers >= FL.MASK_WAFERS.range[0] && FL.MASK_WAFERS.wafers <= FL.MASK_WAFERS.range[1]);
  for (const G of [FL.MASK_WAFERS, FL.OVERLAY]) { assert.equal(G.guess, true); assert.ok(/guess/.test(G.facts.map(f => FACT[f].detail).join(' '))); }
  /* the budget is the overlay lab's: a via may miss by 4.2 nm on a 28 nm pitch */
  assert.equal(FL.EDGE, VIA.limitNm / VIA.pitchNm);
  for (const f of ['mask-set-price', 'metal-pitch-node', 'duv-overlay']) assert.ok(FACT[f] && FACT[f].status === 'new');
});
