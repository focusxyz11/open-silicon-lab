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
import * as Chip from '../src/engines/together-chip.js';
import * as Mach from '../src/engines/together-machine.js';
import * as Mind from '../src/engines/together-mind.js';
import * as Wld from '../src/engines/together-world.js';
import * as World from '../src/engines/world.js';
import { readFileSync } from 'node:fs';
import * as M from '../src/v2/together/model.js';

const run = (level, S) => { const R = M.fanRunner(level, S); let n = 0; while (!R.step(7)) n++; return { R, chunks: n + 1 }; };

test('every level names the four dials of Emergence, and every value it offers is inside its engine\'s range', () => {
  assert.deepEqual(DIALS, ['scale', 'organization', 'exchange', 'feedback']);
  assert.deepEqual(LEVEL_IDS, ['world', 'mind', 'machine', 'chip', 'block', 'gate', 'switch', 'atom']);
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
  /* the chip: inside its engine's DIALS, held as offered */
  const CL = LEVELS.chip, CD = Chip.DIALS;
  for (const k of ['cores', 'depth', 'check', 'n']) for (const v of CL.grid[k] || CL.terms[k]) assert.equal(Chip.dialsOf({ [k]: v })[k], v, 'chip ' + k + ' ' + v);
  assert.deepEqual(CL.grid.share, Chip.SHARES);
  assert.ok(CL.grid.cores.every(v => v >= CD.cores.min && v <= CD.cores.max));
  /* the machine: every team of the part's own forms, held as offered (in order of cost), its other dials inside the engine's */
  const ML = LEVELS.machine, MD = Mach.DIALS, U = Mach.unitsOf({});
  for (const v of ML.grid.forms) { const f = v.split(','); assert.ok(f.length <= Mach.TEAM && f.every(x => U.forms[x] && U.forms[x].keeps), v); assert.deepEqual(Mach.dialsOf({ forms: v }).forms, f, v + ' is held in order of cost'); }
  assert.deepEqual(ML.grid.rule.slice().sort(), Mach.RULES.slice().sort());
  for (const [k, vals] of Object.entries({ trust: ML.grid.trust, check: ML.grid.check, hard: ML.terms.hard, bar: ML.terms.bar })) for (const v of vals) { assert.ok(v >= MD[k].min && v <= MD[k].max, k + ' ' + v); assert.equal(Mach.dialsOf({ [k]: v })[k], v); }
  /* the mind: inside its engine's DIALS, held as offered */
  const NL = LEVELS.mind, ND = Mind.DIALS;
  for (const k of ['k', 'exchange', 'agree', 'hard', 'small']) for (const v of NL.grid[k] || NL.terms[k]) assert.equal(Mind.dialsOf({ [k]: v })[k], v, 'mind ' + k + ' ' + v);
  assert.deepEqual(NL.grid.org, Mind.ORGS); assert.deepEqual(NL.terms.small, Mind.SIZES);
  assert.ok(NL.grid.k.every(v => v >= ND.k.min && v <= ND.k.max));
  /* the world: inside its engine's DIALS; its organization the engine's rules and your own split */
  const WL = LEVELS.world, WD = Wld.DIALS;
  for (const k of ['tries', 'exchange', 'rounds']) for (const v of WL.grid[k]) assert.equal(Wld.dialsOf({ [k]: v })[k], v, 'world ' + k + ' ' + v);
  assert.deepEqual(WL.grid.rule, Wld.RULES.concat(['split']));
  assert.ok(WL.grid.tries.every(v => v > WD.tries.min && v <= WD.tries.max));
  /* all four are judged by their engines at the setting your best is kept by, a setting they hold */
  for (const l of ['world', 'mind', 'chip', 'machine']) { assert.equal(LEVELS[l].lab, null); for (const k of LEVELS[l].challenge.at) assert.ok(k in LEVELS[l].terms || k in LEVELS[l].grid, l + ' keeps a best by ' + k); }
  assert.equal(M.higherOf('world'), true); assert.equal(M.higherOf('mind'), false); assert.equal(M.higherOf('chip'), false);
  for (const l of ['chip', 'machine']) { assert.equal(LEVELS[l].lab, null); for (const k of LEVELS[l].challenge.at) assert.ok(k in LEVELS[l].terms, l + ' keeps a best by ' + k); }
  assert.equal(LEVELS.machine.back, '#/machines/hearing');
  assert.equal(LEVELS.world.back, '#/stack/field'); assert.equal(LEVELS.mind.back, '#/stack/mind');
});

/* the chip (#1061): the view's costs are the engine's own job by job, its picture the first job's ring, and the judge
   the engine's; it opens where the split does not pay, and the split an engineer finds beats the field */
test('the chip: the costs the view reads are the engine\'s, the parts are its first job\'s ring, and the judge is the engine\'s', () => {
  const S = { ...LEVELS.chip.start, n: 149, cores: 8 }, { R, chunks } = run('chip', S), s = M.summary('chip', R), c = Chip.cost(M.settingOf('chip', S));
  assert.ok(chunks > 1);
  assert.equal(s.same, c.same); assert.ok(Math.abs(s.time - c.time) <= 1e-12 * c.time); assert.ok(Math.abs(s.energy - c.energy) <= 1e-12 * c.energy);
  for (const g of ['time', 'energy']) for (const p of Object.keys(c.parts[g])) assert.ok(Math.abs(s.parts[g][p] - c.parts[g][p]) <= 1e-9 * (c.parts[g][p] || 1), g + ' ' + p);
  const one = Chip.cost({ n: 149, cores: 1, share: 'halo', depth: 1, check: 1 });
  assert.ok(Math.abs(s.one - one.product) <= 1e-12 * one.product);
  /* a curve runs from the start to every cell holding the answer, never down past the start's share, once it agrees */
  R.curves.forEach((cv, i) => { assert.equal(cv.length, M.CURVE + 1); if (c.runs[i].answer != null) assert.ok(cv[cv.length - 1] <= 1 + 1e-12); });
  assert.equal(M.barOf('chip'), 1);
  const A = M.agentsOf('chip', S), h = Chip.history(M.settingOf('chip', S), T.fanSeed(FAN.seed, 0));
  assert.equal(A.kind, 'cores'); assert.equal(A.n, 8); assert.equal(A.ok, h.same);
  assert.equal(A.frames.length, Chip.endOf(149, 1) + 1, 'a frame before the first window and after each');
  assert.equal(A.stretch.reduce((a, [x, y]) => a + y - x, 0), 149, 'the stretches cover the ring');
  if (h.answer != null) assert.ok(A.frames[A.frames.length - 1].every(v => v === 1), 'agreed: every core in line at the end');
  assert.deepEqual(A.listens.slice().sort((a, b) => a - b), [A.mid - 1, A.mid + 1], 'the middle core hears its two neighbours round the ring');
  /* the mesh: neighbours round the ring sit side by side */
  const G = M.meshOf(32); for (let i = 1; i < 32; i++) assert.equal(Math.abs(G.at[i][0] - G.at[i - 1][0]) + Math.abs(G.at[i][1] - G.at[i - 1][1]), 1);
  /* the judge is the engine's: it opens where the split does not pay; an exchange every 4 rounds and a check every 16
     beats the field's best */
  const J0 = M.judgeOf('chip', LEVELS.chip.start), J1 = M.judgeOf('chip', { ...LEVELS.chip.start, depth: 4, check: 16 });
  assert.equal(J0.verdict, 'loses'); assert.equal(J0.verdict, Chip.judge(M.settingOf('chip', LEVELS.chip.start)).verdict);
  assert.equal(J1.verdict, 'beats'); assert.ok(J1.credited && J1.ratio < J1.fieldRatio);
  assert.equal(M.judgeOf('chip', { ...LEVELS.chip.start, depth: 4, check: 16 }, J1.score).beatsOwn, false, 'the same split does not beat itself');
  assert.equal(M.bestAt('chip', M.settingOf('chip', S)), '149');
});

/* the machine (#1062): the fan is the engine's own sound for sound, the picture its first stream, and the judge the
   engine's; it opens where acting together loses, and the hand-off beats the field */
test('the machine: the fan is the engine\'s own, the parts are its first stream, and the judge is the engine\'s', () => {
  const S = { ...LEVELS.machine.start, rule: 'handoff' }, { R, chunks } = run('machine', S), s = M.summary('machine', R), c = Mach.cost(M.settingOf('machine', S));
  assert.ok(chunks > 1);
  assert.equal(s.right, c.right); assert.equal(s.sounds, c.sounds); assert.ok(Math.abs(s.energy - c.energy) <= 1e-12 * c.energy);
  assert.deepEqual(s.accuracy, c.accuracy);
  for (const f of Object.keys(c.uses)) assert.ok(Math.abs(s.uses[f] - c.uses[f]) < 1e-12, f);
  R.curves.forEach((cv, i) => { assert.equal(cv.length, Mach.SOUNDS + 1); assert.ok(Math.abs(cv[Mach.SOUNDS] - c.runs[i].right / Mach.SOUNDS) < 1e-12); assert.equal(R.ok[i], c.runs[i].right / Mach.SOUNDS >= 0.99); });
  assert.equal(M.barOf('machine', M.settingOf('machine', S)), 0.99); assert.deepEqual(M.yOf('machine'), { lo: 0.9, hi: 1 });
  const A = M.agentsOf('machine', S), h = Mach.history(M.settingOf('machine', S), T.fanSeed(FAN.seed, 0));
  assert.equal(A.kind, 'blocks'); assert.equal(A.frames.length, Mach.SOUNDS + 1); assert.equal(A.frames[Mach.SOUNDS].right, h.right);
  assert.equal(A.part, 'filter'); assert.deepEqual(A.forms.map(x => x.form), ['matter:cim', 'liquid:fpga']);
  assert.equal(A.frames.slice(1).filter(x => x.by[1]).length / Mach.SOUNDS, h.uses['liquid:fpga'], 'the fabric lit exactly when it computed');
  /* the judge is the engine's: the opening vote loses, the hand-off beats the field's best */
  const J0 = M.judgeOf('machine', LEVELS.machine.start), J1 = M.judgeOf('machine', S);
  assert.equal(J0.verdict, 'loses'); assert.equal(J1.verdict, 'beats'); assert.ok(J1.credited && J1.score < J1.field.energy);
  assert.equal(M.bestAt('machine', M.settingOf('machine', S)), '0.2|0.99');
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

test('the switch: its dials inside the p-bit engine, the textbook\'s bar the engine\'s, its fan the engine\'s own, the parts its first history', async () => {
  const P = await import('../src/engines/pbitnet.js'), L = LEVELS.switch, D = P.DIALS;
  for (const v of L.grid.n) assert.equal(P.dialsOf({ n: v }).n, v);
  assert.deepEqual(L.grid.order.slice().sort(), P.ORDERS.slice().sort());
  for (const v of L.grid.beta) assert.ok(v >= D.beta.min && v <= D.beta.max);
  for (const v of L.grid.sweeps) assert.equal(P.dialsOf({ sweeps: v }).sweeps, v);
  for (const v of L.terms.spread) assert.ok(v >= D.spread.min && v <= D.spread.max);
  assert.ok(L.grid.n.includes(L.challenge.n));
  /* the textbook's bar, at each scale offered, is what the engine works out over the grid */
  for (const n of L.grid.n) assert.equal(P.textbook(n, L.grid).ticks, L.challenge.textbook[n], 'the textbook at ' + n);
  const FACT = Object.fromEntries(JSON.parse(readFileSync(new URL('../src/data/facts.json', import.meta.url), 'utf8')).facts.map(f => [f.id, f]));
  for (const id of L.challenge.logic.concat([L.challenge.energy, L.challenge.colour])) assert.ok(FACT[id], id);
  /* the view opens where the obvious parallel order rarely finds it */
  assert.ok(P.sample(M.settingOf('switch', L.start)).found < P.PASS);
  const S = { ...L.start, n: 12, sweeps: 25, order: 'colour', beta: 1 }, { R, chunks } = run('switch', S), s = M.summary('switch', R), f = P.sample(M.settingOf('switch', S));
  assert.ok(chunks > 1);
  assert.equal(s.good, f.found); assert.equal(s.bare, f.blind); assert.equal(s.ticks, P.ticksOf(S)); assert.equal(s.pass, P.PASS);
  assert.deepEqual(Array.from(s.median), Array.from(f.median));
  assert.equal(M.barOf('switch'), 1);
  const A = M.agentsOf('switch', S), h = P.history(M.settingOf('switch', S), T.fanSeed(FAN.seed, 0)), G = P.graphOf(12);
  assert.equal(A.kind, 'graph'); assert.equal(A.frames.length, 26); assert.equal(A.ok, h.found);
  A.sides.forEach((m, i) => assert.equal(P.cutOf(G, m), h.cut[i], 'sweep ' + i));
  A.frames.forEach((fr, i) => fr.forEach((v, j) => assert.equal(v, 2 * G.nb[j].filter(k => A.sides[i][k] !== A.sides[i][j]).length > 3 ? 1 : 0)));
  assert.deepEqual(A.listens, G.nb[0]);
  assert.equal(M.switchOf(S).textbook, L.challenge.textbook[12]);
});

/* the mind (#1063): the fan is the engine's own, question for question; the picture its first history; the judge the
   engine's. It opens at a vote of fifteen of the largest small models, which costs more energy than it earns (more joules
   than the big model alone, fewer right); a cascade of fifteen of the smallest, standing when three quarters agree,
   beats the field's best. Judged on energy and accuracy together, never accuracy alone */
test('the mind: the fan is the engine\'s own, the parts its first history, and the judge the engine\'s, energy and accuracy together', () => {
  const W = { ...LEVELS.mind.start, org: 'cascade', small: 1e9, agree: 0.75 };
  for (const S of [LEVELS.mind.start, W]) {
    const { R, chunks } = run('mind', S), s = M.summary('mind', R), c = Mind.cost(M.settingOf('mind', S));
    assert.ok(chunks > 1);
    for (const k of ['right', 'bigRight', 'asked', 'up']) assert.equal(s[k], c[k], k);
    for (const k of ['joules', 'bigJoules', 'perRight', 'bigPerRight']) assert.ok(Math.abs(s[k] - c[k]) <= 1e-9 * c[k], k);
    assert.deepEqual(s.often, c.often); assert.deepEqual(s.ran, c.ran);
    /* each curve ends at that history's energy a right answer against the big model alone's (held under the axis' top) */
    R.curves.forEach((cv, i) => { const h = c.runs[i]; assert.equal(cv.length, Mind.QUESTIONS + 1);
      const r = (h.joules / h.right) / (h.bigJoules / h.bigRight); assert.ok(Math.abs(cv[Mind.QUESTIONS] - Math.min(M.MIND_TOP, r)) < 1e-9, 'history ' + i);
      assert.equal(R.ok[i], h.right >= h.bigRight && r < 1); });
    const A = M.agentsOf('mind', S), h = Mind.history(M.settingOf('mind', S), T.fanSeed(FAN.seed, 0)), end = A.frames[Mind.QUESTIONS];
    assert.equal(A.kind, 'models'); assert.equal(A.n, S.k); assert.equal(A.frames.length, Mind.QUESTIONS + 1);
    assert.equal(end.right, h.right); assert.equal(end.bigRight, h.bigRight);
    assert.ok(Math.abs(end.joules - h.joules) <= 1e-9 * h.joules && Math.abs(end.bigJoules - h.bigJoules) <= 1e-9 * h.bigJoules);
    A.frames.slice(1).forEach(fr => { assert.ok(fr.last.answers.length <= S.k); if (S.org === 'vote') assert.equal(fr.last.big, 0); });
  }
  assert.equal(M.barOf('mind'), 1); assert.deepEqual(M.yOf('mind'), { lo: 0, hi: 2, x: true });
  /* the judge is the engine's: the opening costs more energy than the big model alone and gets fewer right */
  const J0 = M.judgeOf('mind', LEVELS.mind.start), E0 = Mind.judge(M.settingOf('mind', LEVELS.mind.start));
  assert.equal(J0.verdict, 'worse'); assert.equal(J0.verdict, E0.verdict); assert.equal(J0.credited, false);
  assert.ok(J0.joules > J0.bigJoules && J0.right < J0.bigRight, 'the ensemble costs more energy than it earns: ' + (J0.joules / J0.bigJoules).toFixed(2) + 'x the joules');
  /* sending up alone pays nothing: as right, dearer */
  assert.equal(M.judgeOf('mind', { ...LEVELS.mind.start, org: 'cascade' }).verdict, 'loses');
  /* the smallest models alone: cheaper, and fewer right (the trade-off a person weighs) */
  const J1 = M.judgeOf('mind', { ...LEVELS.mind.start, org: 'cascade', small: 1e9 }); assert.equal(J1.verdict, 'worse'); assert.ok(J1.ratio < 1);
  const J2 = M.judgeOf('mind', W);
  assert.equal(J2.verdict, 'beats'); assert.ok(J2.credited && J2.ratio < J2.fieldRatio && J2.right >= J2.bigRight);
  assert.equal(M.judgeOf('mind', W, J2.score).beatsOwn, false, 'the same team does not beat itself');
  assert.equal(M.bestAt('mind', M.settingOf('mind', W)), '0.3');
});

/* the world (#1064): the fan is the engine's own; the curves end above the floor exactly when a new kind lived; the
   picture is its first history, carrier by carrier; your split sums to the budget; the judge the engine's. It opens at
   today's habit (every try on today's computer), which keeps no new kind alive; twenty tries on p-bits and twelve on
   superconducting logic beat the field's best at thirty-two */
test('the world: the fan is the engine\'s own, the parts its first history, the split sums to the budget, and the judge is the engine\'s', () => {
  const W = { ...LEVELS.world.start, rule: 'split', split: { pbit: 20, superconducting: 12 } }, F = M.worldField();
  assert.deepEqual(F, Wld.fieldOf([]));
  assert.deepEqual(M.splitOf(LEVELS.world.start), { charge: 32 }, 'today\'s habit');
  for (const S of [LEVELS.world.start, { ...LEVELS.world.start, rule: 'gaps', tries: 16 }, W, { ...W, tries: 8, rounds: 2, exchange: 1 }]) {
    const sp = M.splitOf(S); assert.equal(Object.values(sp).reduce((a, b) => a + b, 0), S.tries, JSON.stringify(S));
  }
  assert.deepEqual(M.splitOf(W), { pbit: 20, superconducting: 12 });
  for (const S of [LEVELS.world.start, W]) {
    const { R, chunks } = run('world', S), s = M.summary('world', R), o = Wld.outcome(M.settingOf('world', S), { k: FAN.k, seed: FAN.seed, field: F });
    assert.ok(chunks > 1);
    assert.equal(s.good, o.alive); assert.equal(s.won, o.won); assert.deepEqual(s.range, o.range);
    for (const c of Wld.NEW) assert.equal(s.by[c] / FAN.k, o.by[c], c);
    R.curves.forEach((cv, i) => { assert.equal(cv.length, World.PERIODS + 1); assert.equal(R.ok[i], o.runs[i].alive);
      assert.equal(cv[World.PERIODS] > Math.sqrt(World.FLOOR_SHARE), o.runs[i].alive, 'history ' + i + ' ends above the floor exactly when a new kind lived'); });
    const A = M.agentsOf('world', S), h = Wld.history(M.settingOf('world', S), T.fanSeed(FAN.seed, 0), F);
    assert.equal(A.kind, 'carriers'); assert.deepEqual(A.rows.map(r => r.c), Wld.CARRIERS); assert.equal(A.frames.length, World.PERIODS + 1); assert.equal(A.ok, h.alive);
    assert.equal(A.step, S.tries / 8);
    A.rows.forEach((r, i) => { const k = h.by[r.c]; assert.equal(r.mine, k.mine); assert.equal(r.tries, k.tries); assert.equal(r.field + r.mine, k.tries); assert.equal(r.survived, k.survived);
      assert.equal(r.plan, M.splitOf(S)[r.c] || 0);
      if (r.share) assert.equal(A.frames[World.PERIODS][i] > World.FLOOR_SHARE, k.survived, r.c + ': its bar ends above the floor exactly when it lived'); else assert.equal(A.frames[World.PERIODS][i], 0); });
  }
  assert.equal(M.barOf('world'), Math.sqrt(World.FLOOR_SHARE)); assert.deepEqual(M.yOf('world'), { lo: 0, hi: 1, sq: true });
  /* the judge is the engine's: today's habit adds nothing; the split beats the field's best */
  const J0 = M.judgeOf('world', LEVELS.world.start);
  assert.equal(J0.verdict, 'loses'); assert.equal(J0.verdict, Wld.judge(M.settingOf('world', LEVELS.world.start)).verdict); assert.equal(J0.credited, false);
  const J1 = M.judgeOf('world', W);
  assert.equal(J1.verdict, 'beats'); assert.ok(J1.credited && J1.score > J1.field.share);
  assert.equal(M.judgeOf('world', W, J1.score).beatsOwn, false, 'the same split does not beat itself');
  /* spreading evenly helps, but not past the field's best (which weighs spreading too) */
  assert.equal(M.judgeOf('world', { ...LEVELS.world.start, rule: 'spread' }).verdict, 'pays');
  assert.equal(M.bestAt('world', M.settingOf('world', W)), '32');
});
