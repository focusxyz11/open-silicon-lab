/* Parts acting together, the Ensemble view (#849, src/v2/together/, docs/TOGETHER.md): its levels' data agrees with
   their engines, its fan is the engines' own fan value for value, and its picture of the parts is the fan's first
   history. The shared engine's trace and range (src/engines/together.js) are checked here too. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIALS, LEVELS, LEVEL_IDS, FAN } from '../src/data/together.js';
import * as T from '../src/engines/together.js';
import * as Vote from '../src/engines/vote.js';
import * as Settle from '../src/engines/settle.js';
import * as Cells from '../src/engines/cells.js';
import { readFileSync } from 'node:fs';
import * as M from '../src/v2/together/model.js';

const run = (level, S) => { const R = M.fanRunner(level, S); let n = 0; while (!R.step(7)) n++; return { R, chunks: n + 1 }; };

test('every level names the four dials of Emergence, and every value it offers is inside its engine\'s range', () => {
  assert.deepEqual(DIALS, ['scale', 'organization', 'exchange', 'feedback']);
  assert.deepEqual(LEVEL_IDS, ['block', 'gate', 'atom']);
  for (const l of LEVEL_IDS) {
    const L = LEVELS[l];
    assert.deepEqual(Object.keys(L.dials), DIALS, l);
    for (const k of Object.values(L.dials)) assert.ok(L.grid[k] && L.grid[k].length > 1, l + ' ' + k + ' has values');
    for (const [k, v] of Object.entries(L.start)) assert.ok((L.grid[k] || L.terms[k]).some(x => String(x) === String(v)), l + ' starts at an offered ' + k);
  }
  /* the block: every value as the vote engine holds it (odd copies and inputs, its wirings, its rows) */
  for (const k of ['copies', 'inputs', 'stages']) for (const v of LEVELS.block.grid[k]) assert.equal(Vote.setting(Object.assign({ copies: 99 }, { [k]: v }))[k], v, 'block ' + k + ' ' + v);
  assert.deepEqual(LEVELS.block.grid.wiring, Vote.WIRINGS);
  for (const e of LEVELS.block.terms.error) assert.equal(Vote.setting({ error: e }).error, e);
  /* the atom: inside settle's DIALS */
  const D = Settle.DIALS;
  for (const v of LEVELS.atom.grid.n) assert.ok(v >= D.n.min && v <= D.n.max);
  assert.deepEqual(LEVELS.atom.grid.wiring, D.wiring.ids);
  for (const v of LEVELS.atom.grid.hears) assert.ok(v === 'all' || (v >= D.hears.min && v < Math.min(...LEVELS.atom.grid.n)));
  for (const v of LEVELS.atom.grid.follow) assert.ok(v >= D.follow.min && v <= D.follow.max);
  for (const v of LEVELS.atom.terms.patterns) assert.ok(v >= D.patterns.min && v <= D.patterns.max);
  for (const v of LEVELS.atom.terms.flip) assert.ok(v >= D.flip.min && v <= D.flip.max);
  /* the gate: inside cells' DIALS, held as offered (odd rings), and its challenge's bars facts that say them */
  const G = Cells.DIALS, GL = LEVELS.gate;
  for (const v of GL.grid.n) assert.equal(Cells.dialsOf({ n: v }).n, v);
  assert.deepEqual(GL.grid.rule, Cells.RULES);
  for (const v of GL.grid.reach) assert.equal(Cells.dialsOf({ reach: v }).reach, v);
  for (const v of GL.grid.rounds) assert.ok(v >= G.rounds.min && v <= G.rounds.max);
  for (const v of GL.terms.noise) assert.ok(v >= G.noise.min && v <= G.noise.max);
  const FACT = Object.fromEntries(JSON.parse(readFileSync(new URL('../src/data/facts.json', import.meta.url), 'utf8')).facts.map(f => [f.id, f])), C = GL.challenge;
  assert.ok(GL.grid.n.includes(C.n), 'the challenge is judged at an offered scale');
  assert.ok(FACT[C.bestFact].value.includes(String(Math.round(C.best * 100))), 'the best known is the fact\'s');
  assert.ok(FACT[C.classicFact].value.includes(String(Math.round(C.classic * 100))), 'the classic rule is the fact\'s');
  assert.ok(FACT[C.none] && FACT[C.clock]);
  assert.equal(GL.lab, null, 'the gate\'s challenge is the view\'s own');
});

test('the gate: the fan is the cells engine\'s own, value for value, and the parts drawn are its first history as a row', () => {
  const S = { ...LEVELS.gate.start, n: 49, rule: 'lean' }, { R, chunks } = run('gate', S), s = M.summary('gate', R), f = Cells.agree(M.settingOf('gate', S), { k: FAN.k, seed: FAN.seed });
  assert.ok(chunks > 1);
  assert.equal(s.good, f.agreed); assert.equal(s.wrongWay, f.wrongWay); assert.equal(s.periods, Cells.periodsOf(S)); assert.equal(s.clocked, false);
  R.curves.forEach((c, i) => assert.deepEqual(Array.from(c), Array.from(f.runs[i].share)));
  assert.deepEqual(Array.from(s.median), Array.from(f.median));
  assert.equal(M.barOf('gate'), 1);
  const A = M.agentsOf('gate', S), h = Cells.history(M.settingOf('gate', S), T.fanSeed(FAN.seed, 0));
  assert.equal(A.kind, 'row'); assert.equal(A.n, 49); assert.equal(A.frames.length, Cells.periodsOf(S) + 1); assert.equal(A.ok, h.agreed);
  A.frames.forEach((fr, t) => assert.ok(Math.abs(fr.reduce((a, x) => a + x, 0) / 49 - h.share[t]) < 1e-12, 'round ' + t));
  assert.deepEqual(M.readsAt(A, 0), []);
  const r1 = M.readsAt(A, 1); assert.equal(r1.length, 3); assert.equal(r1[0], 0);
  assert.equal(M.summary('gate', run('gate', { ...S, rule: 'relay' }).R).clocked, true);
});

test('the fan the view draws is the engine\'s own fan, value for value, however it is cut into chunks', () => {
  for (const S of [LEVELS.block.start, { copies: 3, wiring: 'ring', inputs: 3, stages: 2, error: 0.05 }, { copies: 1, wiring: 'random', inputs: 1, stages: 0, error: 0.02 }]) {
    const { R, chunks } = run('block', S), s = M.summary('block', R), f = Vote.fan(S, FAN.k, FAN.seed);
    assert.ok(chunks > 1, 'run in chunks');
    assert.equal(s.n, FAN.k); assert.equal(s.good, f.right); assert.equal(s.bare, f.bareRight); assert.equal(s.cost, f.cost); assert.equal(s.bareCost, f.bareCost);
    R.curves.forEach((c, i) => { assert.equal(c[0], 1, 'every line starts right'); assert.equal(c.length, Vote.GATES + 1); assert.ok(Math.abs(c[Vote.GATES] - (1 - f.histories[i].wrong[Vote.GATES - 1])) < 1e-12); });
  }
  const S = { ...LEVELS.atom.start, n: 64, patterns: 4 }, { R } = run('atom', S), s = M.summary('atom', R), r = Settle.recall(M.settingOf('atom', S), { k: FAN.k, seed: FAN.seed });
  assert.equal(s.good, r.recalled);
  R.curves.forEach((c, i) => c.forEach((v, t) => assert.ok(Math.abs(v - (1 + r.runs[i].m[t]) / 2) < 1e-12)));
  assert.ok(Math.abs(s.median[Settle.PERIODS] - (1 + r.median[Settle.PERIODS]) / 2) < 1e-12, 'the median is the engine\'s, as a share');
  /* 'all' hears everyone; a number is held under the spins there are */
  assert.equal(M.settingOf('atom', { n: 36, hears: 'all' }).hears, 35);
  assert.equal(M.settingOf('atom', { n: 36, hears: 32 }).hears, 32);
});

test('the parts drawn are the fan\'s first history, moment by moment, and the one in the middle listens as its rule says', () => {
  const b = M.agentsOf('block', { copies: 9, wiring: 'ring', inputs: 3, stages: 1, error: 0.05 }), h = Vote.history({ copies: 9, wiring: 'ring', inputs: 3, stages: 1, error: 0.05 }, T.fanSeed(FAN.seed, 0));
  assert.equal(b.frames.length, Vote.GATES + 1); assert.equal(b.ok, h.right); assert.equal(b.side, 3);
  b.frames.slice(1).forEach((fr, t) => assert.ok(Math.abs(fr.reduce((a, x) => a + x, 0) / 9 - (1 - h.wrong[t])) < 1e-12, 'gate ' + t));
  assert.deepEqual(b.listens.sort(), [b.mid - 1, b.mid + 1].sort(), 'a ring voter reads its neighbours');
  assert.deepEqual(M.agentsOf('block', { copies: 9, stages: 0 }).listens, [], 'with no restoring row nobody listens');
  const a = M.agentsOf('atom', { n: 64, wiring: 'near', hears: 4, follow: 10, patterns: 2, flip: 0.2 });
  assert.equal(a.frames.length, Settle.PERIODS + 1); assert.equal(a.listens.length, 4);
  const side = Settle.sideOf(64), [mx, my] = [a.mid % side, Math.floor(a.mid / side)];
  for (const j of a.listens) assert.equal(Math.abs(j % side - mx) + Math.abs(Math.floor(j / side) - my), 1, 'a near spin hears the four beside it');
  assert.equal(M.agentsOf('atom', { n: 36, hears: 'all' }).listens.length, 35, 'everyone hears everyone');
});

test('the shared engine: a trace is the same history as run, and how often comes with its range', () => {
  const m = Vote.model({ copies: 5, error: 0.05, stages: 1 });
  for (const seed of [1, 2, 77]) { const tr = T.trace(m, seed, st => Uint8Array.from(st.lines)); assert.deepEqual(tr.history.wrong, T.run(m, seed).wrong); assert.equal(tr.frames.length, m.periods + 1); }
  const r = T.range(93, 100);
  assert.ok(r.lo < 0.93 && r.hi > 0.93 && r.lo > 0.85 && r.hi < 0.98);
  assert.equal(T.range(0, 100).lo, 0); assert.ok(T.range(100, 100).hi > 1 - 1e-12);
  assert.ok(T.range(50, 100).hi - T.range(50, 100).lo > T.range(500, 1000).hi - T.range(500, 1000).lo, 'more histories, a narrower range');
});
