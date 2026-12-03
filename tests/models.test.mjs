// Model cards (#669, docs/SYSTEM.md 4b): every engine has a card or is listed as not having one yet; a card's
// sensitivity and band are computed by nudging its inputs through the engine, never typed; and the rival pair, energy
// per answer for one person against a served batch, is computed both ways, with the served side kept near the
// measurement it was fitted to. The carry (path.js) and the switch (switch.js) change as the lab grows, so their
// checks are about shape and rules; the numbers are pinned on the budget engine only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CARDS, RIVALS, NOT_YET, NUDGE } from '../src/data/models.js';
import { ENGINES } from '../src/data/fidelity.js';
import { sensitivityOf, nudged, modelOf, rivalOf, RUNS } from '../src/engines/sensitivity.js';
import { budget, JOB, PLAN } from '../src/engines/budget.js';
import { readWords } from '../scripts/words.mjs';

const EN = readWords();
const FACTS = JSON.parse(readFileSync(new URL('../src/data/facts.json', import.meta.url), 'utf8'));
const factOf = id => FACTS.facts.find(f => f.id === id);

test('every engine has a card or is listed as not yet having one, never both, and a card names a real engine', () => {
  const cards = Object.keys(CARDS);
  for (const id of Object.keys(ENGINES)) assert.ok(cards.includes(id) !== NOT_YET.includes(id), id + ': ' + (cards.includes(id) ? 'has a card and is listed as not yet' : 'has no card and is not in NOT_YET (src/data/models.js)'));
  for (const id of cards.concat(NOT_YET)) assert.ok(ENGINES[id], id + ' is not an engine of fidelity.js ENGINES');
  assert.equal(new Set(NOT_YET).size, NOT_YET.length, 'NOT_YET names an engine twice');
  for (const id of ['path', 'switch', 'budget']) assert.ok(CARDS[id], id + ' has a card');
});

test('a card holds its assumptions, where it holds and its inputs, each said in words, and a runner for its engine', () => {
  for (const [id, C] of Object.entries(CARDS)) {
    assert.ok(C.assumes.length, id + ' assumes something');
    for (const w of C.assumes.concat(C.holds)) assert.ok(w in EN, id + ': ' + w + ' has no words');
    assert.ok(C.keys.length && C.out.length, id + ' nudges inputs and ranks outputs');
    assert.ok(Array.isArray(C.fixed), id + ' says which inputs are choices, not nudged');
    for (const k of C.keys) assert.ok(!C.fixed.includes(k), id + ': ' + k + ' is both nudged and fixed');
    const R = RUNS[id]; assert.ok(R, id + ' has a runner');
    const base = R.base();
    for (const k of C.keys) assert.ok(k in base, id + ': ' + k + ' is not an input of its runner');
    if (C.rival) assert.ok(RIVALS[C.rival] && RIVALS[C.rival].engine === id, id + ': its rival ' + C.rival + ' is a pair of its own engine');
  }
  for (const R of Object.values(RIVALS)) assert.ok(R.why in EN, R.why + ' has no words');
});

test('a nudge is a tenth either way, held to its range, and a whole number moves at least one whole step', () => {
  assert.equal(NUDGE, 0.1);
  assert.deepEqual(nudged(10, 1, null), { at: 11, by: 0.1, clamped: false });
  assert.ok(Math.abs(nudged(10, -1, null).at - 9) < 1e-12);
  assert.deepEqual(nudged(1, -1, [1, 4096], true), { at: 1, by: 0, clamped: true }, 'a batch of one cannot go lower');
  assert.deepEqual(nudged(1, 1, [1, 4096], true), { at: 2, by: 1, clamped: false }, 'a whole number moves a whole step, and says it moved all of one');
  assert.equal(nudged(0.95, 1, [0, 1]).at, 1); assert.equal(nudged(0.95, 1, [0, 1]).clamped, true);
  const set = nudged({ far: 0.6, in: 0.08 }, 1, [0, 0.9]);
  assert.ok(Math.abs(set.at.far - 0.66) < 1e-12 && Math.abs(set.at.in - 0.088) < 1e-12, 'a set of numbers moves together');
});

test('sensitivity is ranked output by output, a refused side is no answer, and the band spans what the nudges reached', () => {
  /* a toy: y = 3a + b, z = b only, refused when a is over 1.05 */
  const run = x => (x.a > 1.05 ? null : { y: 3 * x.a + x.b, z: x.b });
  const S = sensitivityOf(run, { a: 1, b: 1 }, ['a', 'b'], ['y', 'z']);
  assert.deepEqual(S.base, { y: 4, z: 1 });
  assert.equal(S.rank.y[0].key, 'a', 'a moves y most even with one side refused');
  assert.equal(S.rank.y[0].hi, null, 'the side the run refused is no answer');
  assert.equal(S.rank.z[0].key, 'b'); assert.equal(S.rank.z[1].swing, 0, 'a leaves z where it is: a zero, ranked last');
  assert.ok(Math.abs(S.band.y[0] - 3.7) < 1e-12 && Math.abs(S.band.y[1] - 4.1) < 1e-12, 'the band of y: ' + S.band.y);
});

test('the budget card: the batch moves an answer\'s energy most, the converters not at all, and its band is computed', () => {
  const M = modelOf('budget'), r = M.sensitivity.rank.total, b0 = budget(JOB, PLAN).total;
  assert.ok(Math.abs(M.sensitivity.base.total - b0) / b0 < 1e-9, 'the card starts from today\'s plan');
  assert.equal(r[0].key, 'batch', 'sharing each reading of the weights moves it most: ' + r.map(x => x.key));
  assert.equal(r[0].by, 1, 'the batch moved one whole person, and the card says so');
  assert.equal(r.find(x => x.key === 'adcBits').swing, 0, 'the converters cost nothing when nothing computes in memory');
  const volt = M.sensitivity.nudges.find(n => n.key === 'volt');
  assert.equal(volt.lo.out, null, 'a voltage a tenth lower cannot run today\'s clock: no answer on that side');
  const pue = r.find(x => x.key === 'pue');
  assert.ok(Math.abs(pue.swing - 0.2) < 0.02, 'the overhead of the hall scales every joule: ' + pue.swing);
  assert.ok(M.band.total[0] < b0 && M.band.total[1] > b0, 'the band brackets today\'s answer');
  assert.deepEqual(M.ranges.batch, [1, 4096]);
});

test('the carry and the switch have cards whose sensitivity runs through their engines', () => {
  for (const id of ['path', 'switch']) {
    const M = modelOf(id);
    assert.ok(M && M.sensitivity, id + ' computes');
    for (const out of M.out) {
      const r = M.sensitivity.rank[out];
      assert.ok(r.length >= 1, id + '.' + out + ' ranks its inputs');
      for (let i = 1; i < r.length; i++) assert.ok(r[i - 1].swing >= r[i].swing, id + '.' + out + ' is ranked, most first');
      for (const x of r) assert.ok(Number.isFinite(x.swing) && x.swing >= 0, id + '.' + out + ': ' + x.key);
      const [a, b] = M.band[out]; assert.ok(a <= M.sensitivity.base[out] && M.sensitivity.base[out] <= b, id + '.' + out + ' band holds the base');
    }
    for (const k of M.keys) assert.ok(M.ranges[k], id + ': ' + k + ' has a range from its engine');
  }
  /* the carry: the gate's wire moves where the mind's energy goes, never how much (rank per output, #669 pre-run) */
  const P = modelOf('path').sensitivity.rank, gw = o => P[o].find(x => x.key === 'gate-wire');
  assert.ok(gw('energy').swing < 1e-9, 'a nudge of the gate\'s wire leaves the mind\'s energy where it is');
  assert.ok(gw('moving').swing > 0, 'and moves its share spent moving bits');
  /* the switch: the traps start at their least, so a lower side is held there */
  const dit = modelOf('switch').sensitivity.nudges.find(n => n.key === 'dit');
  assert.equal(dit.lo.clamped, true);
});

test('the energy pair: one person at a time against a served batch, both computed, apart by the batch alone', () => {
  const R = RIVALS.energy, p = rivalOf('energy');
  assert.equal(p.differs, 'batch');
  assert.ok(Math.abs(p.alone - budget(JOB, { ...PLAN, ...R.alone }).total) < 1e-6, 'alone is the engine\'s answer');
  assert.ok(Math.abs(p.served - budget(JOB, { ...PLAN, ...R.served }).total) < 1e-6, 'served is the engine\'s answer');
  assert.ok(p.ratio > 5, 'the two disagree by much: ' + p.ratio);
  assert.equal(modelOf('budget').rival.served, p.served, 'the budget card carries its rival');
  /* the served side was fitted to one measurement: it stays within a tenth of it, and its batch is the nearest */
  const f = factOf(R.fact), wh = +/([\d.]+)\s*Wh/.exec(f.value)[1], J = wh * 3600;
  assert.ok(Math.abs(p.served - J) / J < 0.1, 'served ' + p.served.toFixed(0) + ' J against the measured ' + J + ' J (' + R.fact + ')');
  const at = b => Math.abs(budget(JOB, { ...PLAN, batch: b }).total - J), n = R.served.batch;
  assert.ok(at(n) <= at(n - 1) && at(n) <= at(n + 1), 'the served batch is the whole number nearest the measurement');
});

test('the engines your chip is designed and made by have cards, each key nudged through its engine and every output ranked', () => {
  for (const id of ['design', 'chip', 'litho', 'fabline', 'tiers', 'mesh']) {
    assert.ok(CARDS[id] && !NOT_YET.includes(id), id + ' has a card and has left NOT_YET');
    const M = modelOf(id), S = M && M.sensitivity;
    assert.ok(S, id + ' computes from the lab\'s example');
    for (const k of M.keys) {
      const n = S.nudges.find(x => x.key === k);
      assert.ok(n && (n.lo.out || n.hi.out), id + ': ' + k + ' is nudged through the engine and answered');
      assert.ok([n.lo, n.hi].some(s => s.at !== M.base[k]), id + ': ' + k + ' moved');
    }
    for (const out of M.out) {
      const r = S.rank[out];
      assert.equal(r.length, M.keys.length, id + '.' + out + ' ranks every input');
      for (let i = 1; i < r.length; i++) assert.ok(r[i - 1].swing >= r[i].swing, id + '.' + out + ' is ranked, most first');
      assert.ok(r[0].swing > 0, id + '.' + out + ': some input moves it');
      const [a, b] = M.band[out]; assert.ok(a <= S.base[out] && S.base[out] <= b, id + '.' + out + ' band holds the base');
    }
  }
  /* what each engine is known to do, so a card that stops running its engine breaks */
  const R = id => modelOf(id).sensitivity.rank;
  assert.equal(R('design').slack[0].key, 'period', 'the clock moves the slack');
  assert.equal(R('litho').noisePct[0].key, 'dose', 'only the dose moves the photons\' noise');
  assert.equal(R('litho').noisePct[1].swing, 0);
  assert.equal(R('fabline').perM3[0].key, 'size', 'the specks counted depend on the size counted alone');
  assert.equal(R('chip').dies[0].key, 'area', 'a larger die fits fewer times');
  assert.equal(R('tiers').need[0].key, 'rate', 'the links needed follow the bits a bond carries');
  assert.equal(R('tiers').rise.find(x => x.key === 'rate').swing, 0, 'and the heat does not');
  assert.equal(modelOf('litho').sensitivity.nudges.find(n => n.key === 'mirrors').hi.at, 12, 'the mirrors move one whole mirror');
});

test('the light mesh has a card: a quieter phase and a smaller mesh keep the table nearer the one asked for', () => {
  const M = modelOf('mesh'), r = M.sensitivity.rank.fidelity;
  assert.ok(!NOT_YET.includes('mesh') && M.keys.join() === 'noise,n');
  assert.deepEqual(r.map(x => x.key).sort(), ['n', 'noise'], 'both inputs are ranked');
  const lo = M.sensitivity.nudges.find(x => x.key === 'noise');
  assert.ok(lo.lo.out.fidelity > M.sensitivity.base.fidelity && M.sensitivity.base.fidelity > lo.hi.out.fidelity, 'less noise, nearer');
});
