/* Tried or verified (#668, docs/ONE-WORLD.md §4, Lever; src/engines/verdict.js): after a change, whether the limit you
   are up against moved and what it cost, on the lab's ghost run (THREAD, src/data/thread.js) and the package's own
   fixtures (tests/path.test.mjs, #500). And the rule's test: no challenge's win reads a dial's position alone. Every
   entry of the engines' CHECKS (src/engines/paradigms.js, src/engines/grover.js) is set against the engine's own
   measure over a sweep of states that crosses its goal; a new check with no row here fails. Written by Claude Opus 5.5
   in the nightly build of 1 December 2026. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as V from '../src/engines/verdict.js';
import * as P from '../src/engines/path.js';
import { TODAY } from '../src/engines/arch.js';
import { RUNGS } from '../src/data/path.js';
import { THREAD, targetOf } from '../src/engines/thread.js';
import * as PD from '../src/engines/paradigms.js';
import * as GR from '../src/engines/grover.js';

const C = id => P.carry(targetOf(id));
const names = list => list.map(m => m.rung + '.' + m.field).sort();
const has = (list, k) => list.some(m => m.rung + '.' + m.field === k);
const PKG = Object.assign({}, TODAY, { shape: 'stack', where: 'near' }), pkg = f => P.carry(P.stackOf(PKG, f));
const PLATE = pkg({}), WET = pkg({ sink: 'silicon' }), BUMPS = pkg({ sink: 'silicon', pitch: 20 });
const GRAPHENE = P.carry(P.stackOf(TODAY, { mat: 'graphene' }));
const forAim = (g, aim) => P.carry(P.stackOf(g, {}, aim)), FIXED = Object.assign({}, TODAY, { told: 'fixed' });

test('every moved figure says which way is better', () => {
  assert.deepEqual(Object.keys(V.BETTER).sort(), V.MOVED_KEYS.slice().sort(), 'BETTER names every figure of MOVED, and no other');
  assert.deepEqual(V.MOVED_KEYS, P.MOVED.map(([r, f]) => r + '.' + f));
  for (const [k, d] of Object.entries(V.BETTER)) assert.ok(d === 1 || d === -1, k);
});

test('the binding limit is one of four: the wreck at its rung, the machine\'s links, its heat, or none', () => {
  assert.equal(V.bindingOf(C('start')), null, 'the lab\'s example runs at full pace');
  assert.deepEqual(V.bindingOf(GRAPHENE), { rung: 'switch', by: 'clean', pace: 0, wall: null });
  const h = V.bindingOf(C('hot')), l = V.bindingOf(BUMPS);
  assert.deepEqual([h.rung, h.by, h.wall], ['machine', 'heat', P.carry(targetOf('hot')).rungs.machine.more.pack.limit]);
  assert.ok(Math.abs(h.pace - 0.59) < 0.01);
  assert.deepEqual([l.rung, l.by, l.wall], ['machine', 'links', BUMPS.rungs.machine.more.pack.linked]);
  assert.equal(V.bindingOf(null), null);
  /* for each rung, which hand limits it: null but for the machine and the broken one */
  for (const [R, at, by] of [[C('start'), null, null], [C('hot'), 'machine', 'heat'], [BUMPS, 'machine', 'links'], [GRAPHENE, 'switch', 'clean']]) {
    const L = V.limitsOf(R);
    assert.deepEqual(Object.keys(L), RUNGS);
    for (const r of RUNGS) assert.equal(L[r], r === at ? by : null, r);
  }
});

test('the ghost run: lowering the voltage moves figures, never the limit, and says what it cost', () => {
  const ids = THREAD.map(L => L.id);
  assert.deepEqual(ids, ['lower', 'edge', 'wreck', 'careful', 'hot'], 'the fixtures are the ghost run\'s links');
  const lower = V.verdictOf(C('start'), C('lower')), edge = V.verdictOf(C('lower'), C('edge')), wreck = V.verdictOf(C('edge'), C('wreck'));
  for (const [v, why] of [[lower, 'lower'], [edge, 'edge'], [wreck, 'wreck']]) {
    assert.equal(v.verdict, 'moved', why + ': figures moved');
    assert.deepEqual(v.limit, { before: null, after: null, change: 'same' }, why + ': no limit before or after');
    assert.ok(has(v.worse, 'chip.clock') && has(v.worse, 'mind.aps'), why + ': the clock and the answers a second fall');
    assert.ok(has(v.improved, 'chip.energy'), why + ': the energy an instruction falls');
    assert.equal(v.aim, null, 'no aim asked');
  }
  assert.ok(!has(lower.worse, 'gate.fail'), 'at 0.40 V a copy is still never wrong (below one in 10^18)');
  assert.ok(has(edge.worse, 'gate.fail') && has(wreck.worse, 'gate.fail'), 'at 0.35 V and below, copies go wrong: the trade-off');
  assert.ok(has(wreck.worse, 'mind.right') && !has(edge.worse, 'mind.right'), 'the mind is wrong only at 0.32 V');
  const careful = V.verdictOf(C('wreck'), C('careful'));
  assert.equal(careful.verdict, 'moved');
  assert.deepEqual(names(careful.improved), ['gate.fail', 'mind.right'], 'a careful print: fewer copies wrong, the mind more often right');
  assert.deepEqual(careful.worse, [], 'and at no cost the stack shows');
});

test('running hot: the clock doubles, a wall appears, and the machine gets slower', () => {
  const v = V.verdictOf(C('start'), C('hot'), P.aimOf(targetOf('hot')));
  assert.equal(v.verdict, 'moved', 'a figure improved, but no limit moved: a new one appeared');
  assert.equal(v.limit.before, null);
  assert.deepEqual([v.limit.after.rung, v.limit.after.by, v.limit.change], ['machine', 'heat', 'new']);
  const clock = v.improved.find(m => m.rung === 'chip' && m.field === 'clock');
  assert.ok(clock && Math.abs(clock.gain - 2.16) < 0.05, 'the clock x2.16');
  assert.ok(has(v.worse, 'machine.ips') && has(v.worse, 'mind.aps'), 'yet the machine does less: the trade-off is where it is felt');
  assert.ok(has(v.worse, 'chip.energy'));
  assert.deepEqual(v.aim, { need: 'any', was: false, now: false }, 'the aim is carried, and not met');
  assert.deepEqual(v.limits.after.machine, 'heat');
});

test('the limit moved: the wall itself, not backing away from it', () => {
  const gone = V.verdictOf(PLATE, WET), other = V.verdictOf(PLATE, BUMPS), hit = V.verdictOf(WET, BUMPS);
  assert.deepEqual([gone.verdict, gone.limit.change], ['limit', 'gone'], 'coolant in the silicon: heat no longer binds');
  assert.ok(has(gone.improved, 'machine.ips') && has(gone.worse, 'machine.power'), 'faster, and it draws more power');
  assert.deepEqual([other.verdict, other.limit.change, other.limit.after.by], ['limit', 'other', 'links'], 'the heat gave way, the links bind now');
  assert.deepEqual([hit.verdict, hit.limit.change], ['moved', 'new'], 'from full pace to waiting on links is a wall hit, not a limit moved');
  assert.ok(has(hit.worse, 'machine.ips'));
  /* the same wall, moved out: a cold plate taking 200 W a cm² (a what-if, and the verdict says so) */
  const hot = P.stackOf(TODAY, { V: 1 }), eased = V.verdictOf(P.carry(hot), P.carry(hot, { assume: { 'heat-limit': 200 } }));
  assert.deepEqual([eased.verdict, eased.limit.change, eased.limit.after.by], ['limit', 'eased', 'heat']);
  assert.equal(eased.assumed, true, 'a what-if\'s verdict is a what-if');
  assert.equal(V.verdictOf(C('start'), C('hot')).assumed, false);
  /* backing away: a lower clock makes less heat, so the pace rises against the same wall. The wall did not move */
  const back = V.verdictOf(P.carry(hot), P.carry(P.stackOf(TODAY, { V: 0.9 })));
  assert.ok(back.limit.after.pace > back.limit.before.pace * 1.05, 'the pace rose');
  assert.deepEqual([back.verdict, back.limit.change], ['moved', 'same'], 'but the limit did not move');
  assert.ok(has(back.worse, 'chip.clock'));
  /* and the other way: the wall moved in */
  const tighter = V.verdictOf(P.carry(hot, { assume: { 'heat-limit': 200 } }), P.carry(hot));
  assert.deepEqual([tighter.verdict, tighter.limit.change], ['moved', 'tighter']);
});

test('a wreck: null hands are skipped, never thrown on, and mending it moves the limit', () => {
  const broke = V.verdictOf(C('start'), GRAPHENE), mended = V.verdictOf(GRAPHENE, C('start'));
  assert.deepEqual([broke.verdict, broke.limit.change, broke.limit.after.rung], ['moved', 'new', 'switch']);
  assert.deepEqual([broke.improved, broke.worse], [[], []], 'nothing above the switch can be compared');
  for (const r of RUNGS) assert.equal(broke.limits.after[r], r === 'switch' ? 'clean' : null, r);
  assert.deepEqual([mended.verdict, mended.limit.change], ['limit', 'gone']);
  assert.equal(V.verdictOf(GRAPHENE, GRAPHENE).verdict, 'none');
  assert.equal(V.verdictOf(null, GRAPHENE), null);
});

test('four verdicts, each reached, in their order: met, limit, moved, none', () => {
  assert.deepEqual(V.VERDICTS, ['none', 'moved', 'limit', 'met']);
  const met = V.verdictOf(forAim(TODAY, 'wildfire'), forAim(FIXED, 'wildfire'), 'wildfire');
  assert.equal(met.verdict, 'met', 'a fixed-function chip meets the wildfire need');
  assert.deepEqual(met.aim, { need: 'wildfire', was: false, now: true });
  assert.equal(met.limit.change, 'same', 'met comes first, whatever the limit did');
  assert.equal(V.verdictOf(PLATE, WET).verdict, 'limit');
  assert.equal(V.verdictOf(C('start'), C('lower')).verdict, 'moved');
  assert.equal(V.verdictOf(C('start'), C('start'), 'any').verdict, 'none');
  const sink = V.verdictOf(C('start'), P.carry(P.stackOf(TODAY, { sink: 'silicon' })));
  assert.equal(sink.verdict, 'none', 'coolant in today\'s one die: a dial moved, nothing else did');
  /* the aim met already: a change does not meet it again */
  assert.equal(V.verdictOf(forAim(FIXED, 'wildfire'), forAim(FIXED, 'wildfire'), 'wildfire').verdict, 'none');
});

test('the aim is read only where the carry computed it', () => {
  const v = V.verdictOf(forAim(TODAY, 'wildfire'), forAim(FIXED, 'wildfire'), 'any');
  assert.equal(v.aim, null, 'the carry computed its figure for wildfire, not for any');
  assert.notEqual(v.verdict, 'met');
  assert.equal(V.verdictOf(forAim(TODAY, 'wildfire'), forAim(FIXED, 'wildfire')).aim, null, 'no aim, no aim met');
  const half = V.verdictOf(forAim(TODAY, 'any'), forAim(FIXED, 'wildfire'), 'wildfire');
  assert.deepEqual(half.aim, { need: 'wildfire', was: null, now: true }, 'before computed another need: unknown, not false');
  assert.equal(half.verdict, 'met');
});

test('a chance is judged by its direction and carries no ratio; a plain figure carries its better-way gain', () => {
  const v = V.verdictOf(C('edge'), C('wreck'));
  for (const m of [...v.improved, ...v.worse]) {
    if (m.chance) assert.equal(m.gain, null, m.rung + '.' + m.field);
    else assert.ok(Number.isFinite(m.gain) && (v.worse.includes(m) ? m.gain < 1 - V.WORSE : m.gain > 1), m.rung + '.' + m.field);
  }
  assert.ok(v.worse.some(m => m.chance), 'the gate\'s copies wrong is among the costs');
  assert.ok([...v.improved, ...v.worse].every(m => !('ratio' in m)));
});

/* ---- the rule: no challenge's win reads a dial's position alone ----
   One row per id of CHECKS: a sweep of states that moves its dials across the goal, and the engine's own measure of
   each state, computed here. The check must agree with the measure on every state, and the sweep must reach both
   sides. Where the engine's model is not exported (the two qubits, the p-bits, the adiabatic ramp), the measure is
   the physics written out here, from the same constants. */
const cross = (...lists) => lists.reduce((acc, l) => acc.flatMap(a => l.map(b => a.concat([b]))), [[]]);
/* two qubits, |q0 q1>, index q0 * 2 + q1, amplitudes as [re, im] */
const QG = { H: [[[Math.SQRT1_2, 0], [Math.SQRT1_2, 0]], [[Math.SQRT1_2, 0], [-Math.SQRT1_2, 0]]], X: [[[0, 0], [1, 0]], [[1, 0], [0, 0]]],
  Z: [[[1, 0], [0, 0]], [[0, 0], [-1, 0]]], S: [[[1, 0], [0, 0]], [[0, 0], [0, 1]]] };
const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], add = (a, b) => [a[0] + b[0], a[1] + b[1]];
function qubits(circuit) {
  let s = [[1, 0], [0, 0], [0, 0], [0, 0]];
  for (const col of circuit) {
    if (col[0] === 'CX' || col[0] === 'XC') { const o = s.slice(); for (let i = 0; i < 4; i++) { const a = i >> 1, b = i & 1; if (col[0] === 'CX' && a) o[2 | (1 - b)] = s[i]; if (col[0] === 'XC' && b) o[((1 - a) << 1) | 1] = s[i]; } s = o; continue; }
    for (const q of [0, 1]) { const M = QG[col[q]]; if (!M) continue; const bit = q === 0 ? 2 : 1, o = s.slice();
      for (let i = 0; i < 4; i++) if (!(i & bit)) { o[i] = add(mul(M[0][0], s[i]), mul(M[0][1], s[i | bit])); o[i | bit] = add(mul(M[1][0], s[i]), mul(M[1][1], s[i | bit])); }
      s = o; }
  }
  return s.map(a => a[0] * a[0] + a[1] * a[1]);
}
const usesH = c => c.some(col => col[0] === 'H' || col[1] === 'H');
const CIRCUITS = [[], [['X', 'X']], [['X', null], ['CX']], [['H', null], ['H', null]], [['S', 'Z']], [['H', null], ['CX']], [['H', null], ['CX'], [null, 'X']],
  [['H', 'H']], [[null, 'H'], ['XC']], [['H', null], ['Z', null], ['H', null]], [['X', null], ['H', null], ['CX'], [null, 'X']]];
/* the invertible AND of p-bits, sampled as the engine's p-bits are: each free bit leans by beta toward lower energy */
const AND_J = [[0, -1, 2], [-1, 0, 2], [2, 2, 0]], AND_H = [1, 1, -2];
function andShare({ beta, clamp, sweeps, seed }) {
  const r = PD.rng(seed), m = [0, 1, 2].map(i => (clamp[i] !== undefined ? clamp[i] : r() < 0.5 ? -1 : 1));
  let n = 0;
  for (let s = 0; s < sweeps; s++) {
    for (let i = 0; i < 3; i++) { if (clamp[i] !== undefined) continue; let I = AND_H[i]; for (let j = 0; j < 3; j++) I += AND_J[i][j] * m[j]; m[i] = Math.tanh(beta * I) > r() * 2 - 1 ? 1 : -1; }
    if (m.every(v => v > 0)) n++;
  }
  return n / sweeps;
}
/* a wire charged by a ramp of time T loses (RC / T) C V², never more than switching it at once */
const rampLoss = (Cw, Vw, Rw, T) => Math.min(0.5 * Cw * Vw * Vw, (Rw * Cw / T) * Cw * Vw * Vw);
const W4 = [[0.5, -0.3, 0.8], [-0.7, 0.2, 0.1], [0.3, 0.9, -0.4], [-0.2, -0.6, 0.6]], X4 = [0.9, 0.4, 0.7, 0.2];
const JOBS = [{ id: 'video', fit: { cpu: 1, gpu: 2, asic: 3 } }, { id: 'mail', fit: { cpu: 2, gpu: 1 } }];
const JOBS_SPLIT = [{ id: 'video', fit: { cpu: 1, gpu: 2 } }, { id: 'mail', fit: { cpu: 3 } }];
const fitOf = c => PD.dataflowParts(c).fit;
const SPATIAL = [{ layers: 2, tiles: 4 }, { layers: 8, tiles: 4 }, { layers: 4, tiles: 8 }, { layers: 3, tiles: 6 }].map(c => Object.assign({}, PD.FLOW, c));

const RULES = {
  /* the job picked is the dial; whether it has a machine fit for it is the jobs' own table */
  jobs: { states: [...cross(['video', 'mail', 'none'], [JOBS, JOBS_SPLIT]).map(([job, jobs]) => [{ job }, jobs])],
    measure: ([s, jobs]) => { const j = jobs.find(x => x.id === s.job); return !!j && Object.values(j.fit).some(v => v >= 3); } },
  'cim-bits': { states: cross([2, 4, 6, 7, 8, 9, 10, 12], [0, 0.03, 0.2]).map(([adcBits, sigma]) => [{ W: W4, x: X4, adcBits, sigma }]),
    measure: ([s]) => { const err = b => PD.crossbar(W4, X4, { sigma: s.sigma, adcBits: b }).err; return err(s.adcBits) <= PD.CIM_TOLERANCE && (s.adcBits <= 2 || err(s.adcBits - 1) > PD.CIM_TOLERANCE); } },
  'neuro-spot': { states: cross([0.5, 0.8, 1, 1.3, 2], [0, 0.2, 0.5, 0.8]).map(([threshold, leak]) => [{ threshold, leak }]),
    measure: ([s]) => { const n = p => PD.lif(PD.spikeTrains(p), PD.SNN_W, s).counts[0]; return n('A') >= 3 && n('B') + n('noise') + n('quiet') === 0; } },
  'photonic-steer': { states: cross(['bottom', 'split', 'quarter'], [0, Math.PI / 2, 2 * Math.PI / 3, Math.PI], [0, 1], [1, 0.5]).map(([goal, theta, phi, top]) => [{ goal, theta, phi, top }]),
    measure: ([s]) => Math.abs(s.top - 1) < 1e-9 && Math.abs(PD.mzi([Math.sqrt(s.top), Math.sqrt(1 - s.top)], s.theta, s.phi).power[0] - PD.PHOTONIC_TARGETS[s.goal]) < 0.03 },
  'pbits-backwards': { states: cross([0.2, 0.5, 1, 2, 3], [{ 2: 1 }, { 2: 1, 0: 1 }, { 2: -1 }], [300, 2000]).map(([beta, clamp, sweeps]) => [{ beta, clamp, sweeps, seed: 11 }]),
    measure: ([s]) => s.clamp[2] === 1 && s.clamp[0] === undefined && s.clamp[1] === undefined && andShare(s) >= 0.9 },
  'reversible-limit': { states: cross([-12, -11, -10, -9, -8, -7], [0.3, 0.7, 1]).map(([log10Time, Vw]) => [{ log10Time, V: Vw }]),
    measure: ([s]) => PD.switchLoss(PD.WIRE.C, s.V) / rampLoss(PD.WIRE.C, s.V, PD.WIRE.R, 10 ** s.log10Time) >= 100 },
  'spatial-fit': { states: [[[]], [[SPATIAL[0]]], [[SPATIAL[1]]], [[SPATIAL[0], SPATIAL[1]]], [[SPATIAL[2], SPATIAL[3]]], [SPATIAL]],
    measure: ([tried]) => tried.map(fitOf).some(f => f >= 1) && tried.map(fitOf).some(f => f < 1) },
  'qubit-one': { states: CIRCUITS.map(circuit => [{ circuit }]), measure: ([s]) => qubits(s.circuit)[3] > 0.999 },
  'qubit-back': { states: CIRCUITS.map(circuit => [{ circuit }]), measure: ([s]) => qubits(s.circuit)[0] > 0.999 && usesH(s.circuit) },
  'qubit-bell': { states: CIRCUITS.map(circuit => [{ circuit }]), measure: ([s]) => { const p = qubits(s.circuit); return Math.abs(p[0] - 0.5) < 0.01 && Math.abs(p[3] - 0.5) < 0.01; } },
  'qubit-odd': { states: CIRCUITS.map(circuit => [{ circuit }]), measure: ([s]) => { const p = qubits(s.circuit); return Math.abs(p[1] - 0.5) < 0.01 && Math.abs(p[2] - 0.5) < 0.01; } },
  /* quantum search: the chance of the prize after k steps is the engine's (grover.js chance), the box looked in the dial */
  'search-found': { states: cross([4, 8], [0, 1, 2, 3], [0, 1]).map(([N, k, looked]) => [{ looked, prize: 0, pAt: GR.chance(N, k) }]),
    measure: ([s]) => s.looked === s.prize && s.pAt > 0.995 },
  'search-step': { states: [[0, 1], [1, 2], [2, 3], [2, 4], [0, 2, 5], [3]].flatMap(ks => [8, 16].map(N => [{ N, seen: ks.map(k => GR.chance(N, k)) }])),
    measure: ([s]) => s.N === 8 && s.seen.some(p => p >= 0.94) && s.seen.some(p => p <= 0.34) },
  'search-million': { states: [0, 1e-5, 1e-4, 3e-4, 1e-3, 3e-3].map(e => [{ e }]),
    measure: ([s]) => { let b = 0; for (let k = 0; k <= 804; k += 2) b = Math.max(b, GR.noisy(GR.chance(2 ** 20, k), 2 ** 20, k, s.e)); return b >= 0.5; } },
  'search-corrected': { states: cross([1e-3, 3e-3, 5e-3, 8e-3], [3, 5, 7, 11, 15]).map(([p, d]) => [{ p, d }]),
    measure: ([s]) => s.p < GR.THRESHOLD && GR.logicalError(s.p, s.d) <= 1e-6 }
};
const checkOf = id => (id in PD.CHECKS ? PD.checkOf : GR.checkOf);

test('the rule: every challenge check agrees with its engine\'s own measure, on both sides of its goal', () => {
  for (const [id, row] of Object.entries(RULES)) {
    const seen = new Set();
    for (const args of row.states) {
      const want = !!row.measure(args), got = checkOf(id)(id, ...args);
      assert.equal(got, want, id + ': ' + JSON.stringify(args[0]));
      seen.add(want);
    }
    assert.equal(seen.size, 2, id + ': the sweep reaches both sides of the goal');
  }
});

test('the rule has a row for every check of both CHECKS, and no other', () => {
  const ids = [...Object.keys(PD.CHECKS), ...Object.keys(GR.CHECKS)];
  assert.deepEqual(Object.keys(RULES).sort(), ids.slice().sort(), 'a new check needs its row here: its engine\'s measure, and a sweep across its goal');
  assert.equal(new Set(ids).size, ids.length, 'no id in both');
});
