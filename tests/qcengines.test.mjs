/* The core question cards' pictures on the lab's engines (#550): every measure a card shows comes from an engine, and
   no formula an engine has is written again in a picture's module. One test for each function moved or opened for
   them: wire() and misread() (Digital meets physical, the formula of digital() and cleanOne()), wafer() and lateAt()
   (Perfect fails), sumsTwoWays() (Fight or use physics), sheet() (Geometry), rebound() and jevons() with its
   elasticity (Efficiency fuels use), blockOk() and the voter read by the card from the vote's engine (Whole beats
   parts), the blind search (Compute beats cleverness) and the thousand (Only humans). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as L from '../src/engines/lens.js';
import * as B from '../src/engines/bet.js';
import * as R from '../src/engines/redundancy.js';
import { SRCH } from '../src/engines/nandsearch.js';
import { thousand, PEOPLE } from '../src/engines/thousand.js';
import { CARDS } from '../src/data/cards.js';

const close = (a, b, e = 1e-12) => assert.ok(Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), a + ' is not ' + b);

test('misread and wire: the tail of the noise past half the swing, and energy as the square of the swing', () => {
  assert.equal(L.misread(0), 0);
  close(L.erfc(0), 1, 1e-7);
  close(L.misread(0.5), 0.5 * L.erfc(1 / Math.SQRT2));
  assert.ok(L.misread(0.1) < 1e-6 && L.misread(0.1) > 1e-7, 'five sigmas of margin: about one bit in three million');
  const W = L.wire(0.13, 0.5);
  close(W.noise, 0.26); close(W.wrong, L.misread(0.26)); close(W.energy, 0.25);
  /* the lens's own chain reads the same function */
  const C = L.cleanOne(undefined, 65, 1.5);
  close(C.measures.misread, L.misread(C.noise)); close(C.measures.energy, 2.25);
  assert.equal(L.digital({ parts: [] }, 0.2).measures.wrong, L.misread(0.2));
});

test('wafer and lateAt: copies on the disc of a wafer, slower toward its edge, late after the tick', () => {
  let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const W = L.wafer(r, 14);
  assert.ok(W.length > 120 && W.length < 196, 'only the copies on the disc');
  for (const k of W) { const x = (k.i + 0.5) / 7 - 1, y = (k.j + 0.5) / 7 - 1; assert.ok(x * x + y * y <= L.WAFER.rim); }
  const M = L.lateAt(W, 10), N = L.lateAt(W, 0);
  assert.equal(M.late, 0); assert.equal(N.late, W.length); assert.equal(M.of, W.length);
  const d = W.map(k => k.d); close(M.spread, (Math.max(...d) - Math.min(...d)) / L.WAFER.typical);
  /* the edge is slower, on average */
  const rim = W.filter(k => Math.hypot((k.i + 0.5) / 7 - 1, (k.j + 0.5) / 7 - 1) > 0.7), mid = W.filter(k => Math.hypot((k.i + 0.5) / 7 - 1, (k.j + 0.5) / 7 - 1) < 0.4);
  const avg = a => a.reduce((x, k) => x + k.d, 0) / a.length;
  assert.ok(avg(rim) > avg(mid));
});

test('sumsTwoWays: exact bits right until suddenly wrong; physics always a little off', () => {
  const quiet = L.sumsTwoWays(0.02), loud = L.sumsTwoWays(0.5);
  assert.ok(quiet.flip < 1e-15 && quiet.drift > 0.01, 'quiet: exact is exact, physics is off by its noise');
  assert.ok(loud.flip > 0.1, 'loud: bits flip');
  close(loud.drift, 0.5 * Math.sqrt(2 / Math.PI));
  close(L.sumsTwoWays(0.3).flip, L.misread(0.3));
});

test('sheet: a trip grows with the sheet, the heat with the parts under it', () => {
  const T = L.sheet(L.SHEET.spacing, L.SHEET.n); close(T.trip, 1); close(T.heat, 1);
  const far = L.sheet(1.4, 330), many = L.sheet(0.98, 600);
  assert.ok(far.trip > 1 && far.heat < 1, 'apart: longer trips, cooler');
  assert.ok(many.trip > 1 && many.heat > 1, 'more parts: longer trips and hotter');
  close(L.sheet(0.7, 600).trip, 0.7 * Math.sqrt(600) / (0.98 * Math.sqrt(330)));
});

test('rebound and jevons: the bet\'s formula with its elasticity freed, the bet keeping 1.5', () => {
  assert.equal(B.ASK, 1.5);
  for (let e = 0; e < B.EFF.length; e++) for (let c = 0; c < B.CAP.length; c++) {
    const J = B.jevons(e, c), K = B.rebound(B.EFF[e], B.CAP[c]);
    for (const k of ['asked', 'answers', 'energy', 'turbines', 'waiting']) assert.equal(J[k], K[k]);
  }
  /* an appetite of 1: the saving and the growth cancel; below 1 the energy falls, above it rises */
  close(B.rebound(1 / 8, Infinity, 1).energy, 1);
  assert.ok(B.rebound(1 / 8, Infinity, 0.5).energy < 1 && B.rebound(1 / 8, Infinity, 1.75).energy > 1);
  close(B.jevons(3, B.CAP.length - 1, 1.25).energy, Math.pow(1 / 8, -0.25));
});

test('Whole beats parts reads the vote\'s engine: copies help good parts and harm bad ones', () => {
  assert.equal(R.VOTER.p, 0.003);
  for (const n of [3, 5, 7, 9]) {
    assert.ok(1 - R.blockOk(0.01, n) < 0.01, n + ' copies of good parts beat one');
    assert.ok(1 - R.blockOk(0.6, n) > 0.6, n + ' copies of bad parts lose to one');
  }
  close(R.blockOk(0.1, 1), 0.9);
});

test('the blind search: seeded, it runs only as far as it is given, and finds a full adder', () => {
  const plain = SRCH.evalG(SRCH.PLAIN);
  assert.equal(plain.right, SRCH.FULL, 'the plain way is right on all sixteen answers');
  assert.equal(plain.gates, 13);
  const a = SRCH.make(8 * 7919), b = SRCH.make(8 * 7919);
  SRCH.step(a, 2000); SRCH.step(b, 1000); SRCH.step(b, 2000);
  assert.equal(a.tried, b.tried); assert.deepEqual(a.best, b.best, 'the same seed and computing give the same circuit, in steps or at once');
  const runs = [1, 2, 3, 4, 5, 6, 7, 9, 10].map(s => { const x = SRCH.make(s * 7919); SRCH.step(x, 2e5); return x; });
  assert.ok(runs.some(x => x.first), 'some search finds a whole full adder within two hundred thousand tries');
  for (const x of runs.filter(x => x.first)) assert.equal(SRCH.evalG(x.best).right, SRCH.FULL);
});

test('Only humans reads the lab\'s thousand: designs that all pass, each leaning toward five people', () => {
  const D = thousand('phone');
  assert.equal(D.length, 1000);
  assert.equal(PEOPLE.length, 5);
  for (const d of D.slice(0, 50)) for (const p of PEOPLE) assert.ok(d.lean[p] >= -2 && d.lean[p] <= 2);
});

test('no formula an engine has is written again in a picture\'s module', () => {
  const src = [1, 2, 3].map(n => readFileSync(new URL('../src/v2/qcpics' + n + '.js', import.meta.url), 'utf8')).join('\n') + readFileSync(new URL('../src/v2/qckit.js', import.meta.url), 'utf8');
  for (const [what, re] of [['erfc', /erfc\s*[=(]/], ['blockOk', /function blockOk|blockOk\s*=/], ['choose', /const choose/], ['a search', /function evalG|function step/],
    ['the rebound', /Math\.pow\(e, -a\)|e \*\* -/], ['the sheet', /Math\.sqrt\(N0\)/], ['the drift', /Math\.sqrt\(2 \/ Math\.PI\)/], ['stand-in designs', /S\.d = Array\.from\(\{ length: 1000/]])
    assert.ok(!re.test(src), what + ' is written in a picture\'s module');
  for (const [id, C] of Object.entries(CARDS)) assert.notEqual(C.engine, 'here', id + ': its measures computed in its picture\'s module');
});
