/* The fab at Principle and the figures its Exact level stands on (#895, src/engines/fabloop.js): the yield is each
   step's yield to the power of the steps, a closed form that never feeds the chip engine's die model; Principle's
   challenge is judged by it; every figure Exact shows is a number read back in its fact's words; Engineering's good die
   is the chip engine's die model, never the loop. And the factory's row of the grid: all five levels drawn. */
import './ledger.setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as FL from '../src/engines/fabloop.js';
import { LOOP_STEPS } from '../src/engines/fabline.js';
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
